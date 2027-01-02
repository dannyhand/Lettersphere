/*! Seaside Station, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A tiny station right beside the sea, at midday in summer, in pixel art:
// you're standing on its platform, looking along the track to where it comes
// out of a tunnel. Clouds drift over the glittering water, gulls sit on the
// wall and glide by, the grass sways, and a cat sleeps on the bench. It's
// painted dot by dot, by a script, on small canvases.
//
// To use it in a project of your own, copy this file and seaside-station.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="seaside-station.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, cat } from './seaside-station.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = cat(200); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, train, cat, gulls, shelter, lighthouseOnRocks,
// drinks, tunnelMouth, gull, flowers, clouds, boat, stationSign.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. (Put on a page, it's painted and then played: see <seaside-station-view> below.) */
export const background = (W, H) =>
  `<div class="seaside-station seaside-station-scene" style="width:${fx(W)}px;height:${fx(H)}px">${view('scene', W, H, clamp(Math.round(H / LINES), 2, 8))}</div>`;

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. A little train of
 * two cars comes out of the tunnel, stops for a moment and goes on past us,
 * while the gulls scatter and the cat looks up.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  return place.querySelector('seaside-station-view')?.celebrate() ?? false;
}

const WIN_MS = 4000;

/** Does the device, or the page, ask for less motion? */
const still = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches || !!document.querySelector('.reduce-motion');

// ---------------- one thing at a time ----------------

/** The little train, seen from in front with the bear that drives it, `size` px high. Its own win: it flashes its lamps. */
export const train = (size) => model('train', size);
/** The cat on its bench, `size` px across. It breathes, and its tail twitches; its own win: it looks up. */
export const cat = (size) => box(size, size, view('cat', size, size, clamp(Math.round(size / 70), 2, 7)));
/** The sea with gulls over it, filling a box of `w` x `h` px. Its own win: a whole flock goes up. */
export const gulls = (w, h) => filling('gulls', w, h, 120);
/** The wooden shelter with its drinks machine, filling a box of `w` x `h` px. */
export const shelter = (w, h) => filling('shelter', w, h, 130);
/** The lighthouse, `size` px high. Its own win: its light goes round. */
export const lighthouseOnRocks = (size) => model('lighthouse', size);
/** The drinks machine, `size` px high. Its own win: its drinks light up one after another. */
export const drinks = (size) => model('drinks', size);
/** The tunnel in the green headland, filling a box of `w` x `h` px. Its own win: the train comes out of it. */
export const tunnelMouth = (w, h) => filling('tunnel', w, h, 130);
/** A gull on a post, `size` px across: it looks round, and pecks at its feathers. Its own win: it flies a round. */
export const gull = (size) => box(size, size, view('gull', size, size, clamp(Math.round(size / 26), 2, 16)));
/** A pot of flowers, `size` px across. n: 0 for yellow ones, 1 for blue. */
export const flowers = (size, n = 1) => model(n ? 'blue' : 'yellow', size);
/** Big summer clouds, filling a box of `w` x `h` px. */
export const clouds = (w, h) => filling('clouds', w, h, 110);
/** A little sailing boat, `size` px across, rocking on the water. */
export const boat = (size) => box(size, size, view('boat', size, size, clamp(Math.round(size / 28), 2, 14)));
/** The station's sign, `size` px across. */
export const stationSign = (size) => model('sign', size);

// ---------------- how they're drawn ----------------

/**
 * The sky of a view, onto the dots of a picture where the map has nothing: paint(dots, t) paints it if its
 * clouds have moved by a dot since the last time.
 */
function daySky(v, map, list, layers) {
  const rows = Math.min(v.h, v.line + 1);
  const blank = []; // the dots of the sky: [its place, column, row, its colour without clouds]
  for (let k = 0, j = 0; j < rows; j++)
    for (let i = 0; i < v.w; i++, k += 4)
      if (!map?.[k]) blank.push([k, i, j, shade(list, 0.04 + 0.96 * (j / v.line) ** 1.25, i, j, 1)]);
  let last = '';
  /** Paint it, if its clouds have moved. */
  return (dots, t) => {
    const on = layers.map(({ speed, from }) => Math.floor(t * speed) + from); // how far they have drifted
    if (String(on) === last) return false;
    last = String(on);
    for (const [k, i, j, blue] of blank) {
      let c = blue;
      for (let n = layers.length - 1; n >= 0; n--) {
        const { pic } = layers[n];
        if (j >= pic.h) continue;
        const at = (j * DRIFT + ((i + on[n]) % DRIFT)) * 4;
        if (!pic.dots[at + 3]) continue;
        dots[k] = pic.dots[at];
        dots[k + 1] = pic.dots[at + 1];
        dots[k + 2] = pic.dots[at + 2];
        c = null;
        break;
      }
      if (c) {
        dots[k] = c[0];
        dots[k + 1] = c[1];
        dots[k + 2] = c[2];
      }
    }
    return true;
  };
}

/** The dots of the sea in a view, each with how far off it is there: [its place, column, row, z]. */
function seaIn(v, map) {
  const found = [];
  for (let j = v.line; j < v.h; j++) {
    const z = ((v.eye.y - WATER) * v.far) / (j + 0.5 - v.line);
    for (let i = 0; i < v.w; i++) {
      const k = (j * v.w + i) * 4;
      if (map[k] && map[k + 1] === SEAS) found.push([k, i, j, z]);
    }
  }
  return found;
}

/** Where the sun glitters on the sea: [column, row, when, how fast] of each spark. */
function glints(v, sea) {
  const r = seeded(4);
  const sparks = [];
  for (const [, i, j] of sea) {
    const deep = (j - v.line) / (v.h * 0.2);
    if (r() < 0.035 + 0.03 * clamp(1 - deep) && j > v.line) sparks.push([i, j, r() * 40, 0.7 + r() * 1.2]);
  }
  return sparks;
}

/** A little sailing boat far out, its middle at column i, on row j. */
function drawBoat(pic, i, j, z) {
  for (const [y, from, to, c] of [
    [0, -2, 2, RED[2]],
    [-1, -3, 3, CREAM[4]],
    [-2, -2, 2, CREAM[4]],
    [-3, -2, 2, CREAM[3]],
    [-4, -1, 2, CREAM[4]],
    [-5, -1, 1, CREAM[3]],
    [-6, 0, 1, CREAM[4]],
    [-7, 0, 0, CREAM[4]],
  ])
    for (let x = from; x <= to; x++) if (!(x === 0 && y < -1 && y > -7)) pic.put(i + x, j + y, z, c);
}

// Rows of dots: w white, s shaded, g the tips of its wings, y its beak and legs, e its eye.
const GULL = {
  // flying, seen from the side: wings up, level and down; big ones, then small ones
  big: [
    ['g.........', '.gs.....g.', '..ss..sgg.', '...swssg..', '..wwwwwws.', '.yewwwwwww', '...ssss...'],
    ['..........', '..........', 'g........g', '.ggs..ssgg', '..sswwss..', '.yewwwwwww', '...ssss...'],
    [
      '..........',
      '..........',
      '..........',
      '..........',
      '..wwwwwws.',
      '.yewwwwwww',
      '.ssswwsss.',
      'ggs....sgg',
    ],
  ],
  // (in the shade, or all that's seen of one in front of a cloud is its wing tips)
  small: [
    ['g...g', 'ss.ss', '.sws.', '.....'],
    ['.....', 'gsssg', '.sws.', '.....'],
    ['.....', '.....', 'ssssg', 'g....'],
  ],
  // sitting: looking about, and pecking at its feathers
  sit: [
    ['..www....', '.yeww....', '..wwwww..', '..wwsssgg', '...wwws..', '...y.y...'],
    ['...www...', '...wwey..', '..wwwww..', '..wwsssgg', '...wwws..', '...y.y...'],
    ['.........', '..wwww...', '.ywwwww..', '..wwsssgg', '...wwws..', '...y.y...'],
  ],
  // the same, further off
  perch: [['.ww..', 'yww..', '.wwsg', '..y..']],
};

const GULLS = {
  w: [255, 255, 255],
  s: [190, 208, 224],
  g: [78, 92, 110],
  y: [240, 170, 50],
  e: [40, 50, 66],
};

/** A gull on a picture (rows: one of GULL), its middle at (i, j), z metres off; flip: it looks right. */
function drawGull(pic, rows, i, j, z, flip = false) {
  const wide = rows[0].length;
  const [left, top] = [Math.round(i - wide / 2), Math.round(j - rows.length / 2)];
  // its dots, row by row
  rows.forEach((row, y) => {
    for (let x = 0; x < wide; x++) {
      const what = row[flip ? wide - 1 - x : x];
      if (what !== '.') pic.put(left + x, top + y, z, GULLS[what]);
    }
  });
}

/** Which way its wings are, t seconds on: it beats them a few times, then glides. */
const wings = (t, busy = 0.4) => ((t * 0.35) % 1 < busy ? [0, 1, 2, 1][Math.floor(t * 9) % 4] : 1);

/** The gulls of a view: those that sit (where), those that glide by, and the many that go up in a win. */
function gullsIn(v) {
  const r = seeded(9);
  const sitting = [];
  for (const z of [8.6, 10.4, 12.6, 16.5, 21]) sitting.push({ x: WALL - 0.15, y: BED + 0.55, z });
  for (const n of [1, 2])
    sitting.push({ x: POLES[n].x + (n === 1 ? 0.45 : -0.4), y: POLES[n].top - 0.2, z: POLES[n].z });
  for (const [n, g] of sitting.entries())
    Object.assign(g, {
      when: r() * 30,
      off: 0.35 + r() * 0.5,
      back: 3.05 + r() * 0.35,
      far: 0.5 + r() * 0.6,
      n,
    });
  // (up: how high above the horizon; from and when: so that no two do the same)
  const gliding = Array.from({ length: v.wide ? 4 : 3 }, (_, n) => ({
    up: 0.3 + r() * 0.45,
    speed: (n % 2 ? -1 : 1) * (5 + r() * 4),
    from: r() * 600,
    when: r() * 20,
    big: n === 0,
  }));
  // (from: where along the shore; way: to the left or the right; fast: how fast; beat: when its wings do)
  const many = Array.from({ length: Math.round(16 + v.w / 14) }, () => ({
    from: r(),
    when: 0.3 + r() * 1.1,
    way: r() < 0.62 ? -1 : 1,
    up: 0.35 + r() * 0.65,
    fast: 0.6 + r() * 0.7,
    beat: r() * 9,
    big: r() > 0.5,
  }));
  return { sitting, gliding, many };
}

/** Those that sit, and in a win fly up and come back. */
function drawSitting(pic, v, gulls, t, win) {
  for (const { x, y, z, when, off, back, far, n } of gulls) {
    const [i, j] = [v.sx(x, z), v.sy(y, z)];
    const small = v.far / z < 14;
    if (win == null || win < off || win > back + 0.6) {
      const s = (t + when) % 9;
      const rows = small ? GULL.perch[0] : GULL.sit[s < 5 ? 0 : s < 7.4 ? 1 : 2];
      drawGull(pic, rows, i, j - rows.length / 2 + 0.5, z, n % 2 > 0);
      continue;
    }
    // up and away to the left over the sea; and in again
    const away = win < 2 ? eased(clamp((win - off) / 1.2)) : 1 - eased(clamp((win - back) / 0.6));
    const [a, b] = [i - away * v.w * far, j - Math.sin(away * 1.6) * v.h * 0.34 * far];
    drawGull(
      pic,
      (small ? GULL.small : GULL.big)[[0, 1, 2, 1][Math.floor(win * 13 + n) % 4]],
      a,
      b,
      z,
      win > 2
    );
  }
}

/** Those that glide by over the sea. */
function drawGliding(pic, v, gulls, t) {
  for (const { up, speed, from, when, big } of gulls) {
    const across = v.w + 60;
    const i = ((((t * speed + from) % across) + across) % across) - 30;
    const j = v.line * up + Math.sin(t * 0.5 + when) * 5;
    drawGull(pic, GULL[big && v.w > 100 ? 'big' : 'small'][wings(t + when, 0.3)], i, j, 200, speed > 0);
  }
}

/** The many that go up in a win: from the sea on the left, across the sky. */
function drawMany(pic, v, gulls, win) {
  for (const { from, when, way, up, fast, beat, big } of gulls) {
    const age = (win - when) / 1.9;
    if (age <= 0 || age >= 1) continue;
    const i = v.w * (0.02 + from * 0.62) + way * age * v.w * fast * (age + 0.4);
    const j = v.line * 1.12 - (1 - (1 - age) ** 1.6) * v.line * 1.12 * up * (1 + age * 0.35);
    drawGull(
      pic,
      GULL[big && age > 0.12 ? 'big' : 'small'][[0, 1, 2, 1][Math.floor(win * 12 + beat) % 4]],
      i,
      j,
      60,
      way > 0
    );
  }
}

const LILY = [255, 214, 92];

const BLADES = colours('#2f7a55 #4c9a56 #79b95c #b3d673');

/** The tall grass on the brink above the sea, and by the track: [column, row of its foot, height in dots, z, its shade, when it sways, has it a flower?] each. */
function grassIn(v) {
  const r = seeded(12);
  const blades = [];
  /** One of them. */
  const blade = (x, y, z, tall) =>
    blades.push([
      v.sx(x, z),
      v.sy(y, z),
      Math.max(2, (tall * v.far) / z),
      z,
      0.2 + r() * 0.8,
      r() * 2,
      r() > 0.86,
    ]);
  for (let z = 34; z > 3.4; z -= 0.16 + z * 0.004) {
    blade(WALL - 0.7 - r() * 1.2, BED + 0.34, z, 0.35 + r() * 0.5);
    blade(WALL - 1.9 - r() * 1.4, BED + 0.34, z, 0.4 + r() * 0.6);
  }
  return blades;
}

/** That grass, bent by the wind. gust: how much of a train's wind there is, at a place z metres on. */
function drawGrass(pic, blades, t, gust) {
  for (const [i, j, tall, z, tone, when, flower] of blades) {
    const wind =
      noise(t * 0.55 - i * 0.02, z * 0.12, 5) * 1.2 + Math.sin(t * 1.7 + when) * 0.18 + gust(z) * 2.2;
    for (let n = 0; n <= tall; n++) {
      const f = n / tall;
      const a = Math.round(i + wind * f * f * tall * 0.42);
      const c = flower && n > tall - 1.5 ? LILY : BLADES[clamp(Math.floor(f * 2.2 + tone * 1.6), 0, 3)];
      pic.put(a, Math.round(j - n), z, c);
    }
  }
}

const FUR = colours('#b86a2c #dd8f43 #f2b468 #fbe3bd');

const PINK = [232, 140, 130];

const NIGHT = [58, 40, 40];

const LASHES = [124, 66, 34];

/**
 * The colour of the cat at a point, u metres to the right of its middle and y up from the bench, or null. up: how
 * far it has raised its head (0: asleep, 1: looking at the train); breath: 0 to 1; tail: which way its tip is; ear: does one twitch?
 * dot: how big a dot is (metres).
 */
function catAt(u, y, up, breath, tail, ear, dot = 0.03) {
  // its head, on its paws at the left; it comes up when it looks
  const [hx, hy] = [-0.27 - up * 0.02, 0.13 + up * 0.17];
  const [a, b] = [u - hx, y - hy];
  for (const side of [-1, 1]) {
    // ears
    const from = a - side * 0.085;
    const high = b - 0.075;
    if (high > 0 && high < (ear && side > 0 ? 0.05 : 0.1) && Math.abs(from) < 0.052 * (1 - high / 0.12))
      return high < 0.05 && Math.abs(from) < 0.02 ? PINK : FUR[1];
  }
  if ((a / 0.15) ** 2 + (b / 0.115) ** 2 < 1) {
    if (b < -0.02 && Math.abs(a + 0.03) < 0.075) {
      if (b > -0.055 && Math.abs(a + 0.03) < 0.024) return PINK;
      return FUR[3];
    }
    const eye = Math.min(Math.abs(a + 0.095), Math.abs(a - 0.035));
    if (up > 0.5 && eye < 0.024 && b > 0 && b < 0.05) return NIGHT;
    // (shut, they're lines, two dots long and one high)
    if (up <= 0.5 && eye < dot && Math.abs(b - 0.008) < dot / 2) return LASHES;
    if (b > 0.05 && Math.abs(a + 0.03) < 0.05 && ((a + 0.13) / 0.035) % 2 < 1) return FUR[0];
    return a < 0 || b > 0.03 ? FUR[2] : FUR[1];
  }
  // the shade round its head, which sets it off from its body
  if ((a / 0.185) ** 2 + (b / 0.15) ** 2 < 1 && a > 0 && y > 0.03 && y < 0.24 && up < 0.5) return FUR[0];
  // its neck, when its head is up
  if (up > 0.15 && u > -0.33 && u < -0.12 && y > 0.05 && y < hy) return FUR[y < 0.14 ? 3 : 1];
  // its tail, round it to the front
  const t = (u + 0.2) / 0.52;
  if (t > 0 && t < 1.05 && Math.abs(y - 0.045 - (t < 0.16 ? tail * 0.07 * (1 - t / 0.16) : 0)) < 0.045)
    return FUR[t < 0.14 ? 3 : Math.floor(t * 7) % 2 ? 0 : 1];
  // its body
  const tall = 0.225 + breath * 0.022;
  const across = (u - 0.07) / (up > 0.5 ? 0.35 : 0.33);
  if (Math.abs(across) ** 2.3 + Math.abs((y - 0.06) / tall) ** 2.3 < 1 && y > 0) {
    const over = (y - 0.06) / tall;
    if (over > 0.45 && Math.abs(((u + 0.52) % 0.15) - 0.03) < 0.026) return FUR[0]; // stripes, on its back
    return over > 0.5 && u < 0.18 ? FUR[2] : FUR[1];
  }
  return null;
}

/** The cat on its bench, `t` seconds on: it sleeps, twitches an ear, and now and then looks up, as it does for the train in a win. */
function drawCat(pic, v, t, win) {
  const [x, y, z] = [(BENCH.x0 + BENCH.x1) / 2 - 0.02, BENCH.high, BENCH.z0 + 0.55];
  const one = v.far / z;
  const s = t % 23;
  const up = win == null ? swell(s, 14, 14.4, 17.2, 17.8) : swell(win, 0.5, 0.75, 3.4, 3.9);
  const breath = 0.5 + 0.5 * Math.sin(t * 1.5);
  const tail = Math.sin(t * 2.2) > 0.2 && s > 6 && s < 12 ? 1 : 0;
  const ear = s > 3 && s < 3.2;
  const [mid, foot] = [v.sx(x, z), v.sy(y, z)];
  for (let j = Math.floor(foot - 0.55 * one); j < foot; j++)
    for (let i = Math.floor(mid - 0.5 * one); i <= mid + 0.45 * one; i++) {
      const c = catAt((i + 0.5 - mid) / one, (foot - j - 0.5) / one, up, breath, tail, ear, 1 / one);
      if (c) pic.put(i, j, z, c);
    }
}

const HALF = 1.32;

const HIGH = 3.25;

const CAR = 7.4;

const GAP = 0.45;

const LONG = CAR * 2 + GAP;

const STOP = 7;

const GLASS = colours('#3f7597 #5f9dbd #92c8dc #d3eef2');

const ROOF = colours('#6d7f8c #93a4ae #bcc9cd #dfe7e6');

const LOW = colours('#1c2b36 #30434f #51656f');

const LIGHT = [255, 250, 214];

/** Where the train's front is, `win` seconds into a win, and how fast it goes (0 to 1); or null: it isn't there. */
function trainAt(win) {
  if (win < 0.3) return null;
  if (win < 1.75) {
    const p = (win - 0.3) / 1.45;
    return { z: STOP + (MOUTH - 0.2 - STOP) * (1 - p) ** 2, fast: 1 - p };
  }
  if (win < 2.35) return { z: STOP, fast: 0 };
  const p = win - 2.35;
  const z = STOP - 11.4 * p * p;
  return z + LONG < 1 ? null : { z, fast: Math.min(1, p * 0.9) };
}

/** Who's looking out: a head with ears, u and y metres from its middle. kind: 0 a bear, 1 a rabbit, 2 a cat. */
function headAt(u, y, kind) {
  if (Math.hypot(u, y) < 0.17 || (y < 0 && Math.abs(u) < 0.2)) return true;
  const side = Math.abs(Math.abs(u) - 0.1);
  if (kind === 1) return side < 0.045 && y > 0.1 && y < 0.42;
  if (kind === 2) return y > 0.08 && y < 0.27 && side < (0.27 - y) * 0.4;
  return Math.hypot(side - 0.02, y - 0.16) < 0.065;
}

/** The colour of the train's front at a point: u metres to the right of its middle, y up from the rails; or null. */
function trainFront(u, y) {
  const side = Math.abs(u);
  if (y < 0.38) return side < 0.95 && (y > 0.14 || side > 0.4) ? LOW[y > 0.3 ? 1 : 0] : null;
  const round = y > 2.55 ? ((y - 2.55) / 0.7) ** 2.2 * 0.75 : 0;
  if (side > HALF - round || y > HIGH) return null;
  if (y > 2.86) {
    if (Math.hypot(u, (y - 2.98) * 1.1) < 0.13) return LIGHT; // its lamp
    return ROOF[y > 3.08 ? 3 : 2];
  }
  if (y < 0.5) return LOW[2];
  if (y < 1.38) {
    if (Math.hypot(side - 0.93, y - 1.02) < 0.15) return LIGHT;
    if (Math.hypot(side - 0.93, y - 1.02) < 0.2) return CREAM[2];
    if (side < 0.22 && y < 0.68) return LOW[1];
    return RED[u < -1.15 ? 3 : side < 0.34 && side > 0.3 ? 1 : 2];
  }
  if (y < 1.47) return CREAM[4];
  if (y < 1.62) return RED[2];
  if (y > 2.58 && y < 2.78 && side < 0.46)
    return y > 2.62 && y < 2.74 && side < 0.38 && (u * 16) % 2 < 1.1 ? [255, 190, 90] : LOW[0]; // where it goes
  // two windows, and one in the door between them
  const near = side < 0.34 ? side : Math.abs(side - 0.78);
  const half = side < 0.34 ? 0.2 : 0.33;
  if (near < half && y > 1.76 && y < 2.46) {
    if (headAt(u - 0.74, y - 1.98, 0)) return y > 2.1 ? [44, 62, 96] : [92, 60, 50]; // the driver, a bear in a cap
    return GLASS[(u + y * 0.8 + 4) % 0.9 < 0.2 ? 3 : y > 2.2 ? 2 : 1];
  }
  if (side > 0.32 && side < 0.36) return CREAM[1];
  return CREAM[u < -1.1 ? 4 : 3];
}

/** ...and of its side, which is in the shade: s metres behind its front, y up from the rails. open: how far its doors are open. */
function trainSide(s, y, open) {
  const at = s % (CAR + GAP);
  if (s < 0 || s > LONG || y > 2.95) return null;
  if (at > CAR) return y > 0.6 && y < 2.8 ? LOW[(at * 20) % 2 < 1 ? 0 : 1] : null;
  if (y < 0.42)
    return (at > 0.9 && at < 2.5) || (at > CAR - 2.5 && at < CAR - 0.9) ? LOW[0] : y > 0.3 ? LOW[1] : null;
  if (y > 2.75) return ROOF[1];
  const door = Math.min(Math.abs(at - 1.75), Math.abs(at - CAR + 1.75)) / 0.55;
  if (door < 1 && y < 2.5) {
    if (door < open) return y < 0.6 ? LOW[2] : mix(CREAM[2], [255, 214, 140], 0.55); // it's light inside
    if (Math.abs(door - open) < 0.12 || door > 0.94) return RED[0];
    return y > 1.6 && y < 2.36 && door - open > 0.22 && door < 0.82 ? GLASS[1] : y < 1.38 ? RED[1] : CREAM[1];
  }
  if (y < 1.38) return RED[1];
  if (y < 1.47) return CREAM[3];
  if (y < 1.62) return RED[1];
  const window = (at - 2.62) / 0.72;
  if (window > 0 && window < 3 && y > 1.74 && y < 2.46 && window % 1 < 0.84) {
    const n = Math.floor(window) + (s > CAR ? 3 : 0);
    if (n !== 1 && n !== 4 && headAt((window % 1) * 0.72 - 0.3, y - 1.94, n % 3)) return [70, 66, 84];
    return GLASS[(at + y * 0.7) % 0.8 < 0.16 ? 2 : y > 2.2 ? 1 : 0];
  }
  return CREAM[y > 2.5 ? 1 : 2];
}

/** The train on a picture, with its shadow on the platform. */
function drawTrain(pic, v, train, win) {
  const { z, fast } = train;
  const { w, h, far, line, mid, eye } = v;
  const open = eased(swell(win, 1.8, 1.98, 2.14, 2.34)) * 0.9;
  // its shadow on the platform
  for (let j = line + 2; j < h; j++) {
    const at = (eye.y * far) / (j + 0.5 - line);
    if (at < z - 0.6 || at > z + LONG - 0.6 || at > 37) continue;
    const from = Math.max(0, Math.round(v.sx(EDGE, at)));
    for (let i = from; i < Math.min(w, v.sx(EDGE + 0.62, at)); i++) {
      const k = (j * w + i) * 4;
      pic.dots[k] *= 0.7;
      pic.dots[k + 1] *= 0.78;
      pic.dots[k + 2] *= 0.88;
    }
  }
  // its side: the wall that's nearest to us
  const wall = TRACK + HALF;
  const right = Math.min(w - 1, Math.floor(v.sx(wall, Math.min(z + LONG, MOUTH))));
  for (let i = Math.max(0, z > 0.5 ? Math.floor(v.sx(wall, z)) : 0); i <= right; i++) {
    const across = (i + 0.5 - mid) / far;
    if (across >= -0.001) break;
    const at = (wall - eye.x) / across;
    if (at < z || at > z + LONG || at > MOUTH) continue;
    const [from, to] = [v.sy(BED + HIGH, at), v.sy(BED, at)];
    for (let j = Math.max(0, Math.floor(from)); j <= Math.min(h - 1, to); j++) {
      const c = trainSide(at - z, eye.y - ((j + 0.5 - line) / far) * at - BED, open);
      if (c) pic.put(i, j, at, c);
    }
  }
  if (z < 0.9) return;
  // its front
  const one = far / z;
  const [middle, foot] = [v.sx(TRACK, z), v.sy(BED, z)];
  const shake = fast > 0.05 ? Math.round(Math.sin(win * 40) * 0.012 * one) : 0;
  for (let j = Math.max(0, Math.floor(foot - HIGH * one)); j <= Math.min(h - 1, foot); j++)
    for (
      let i = Math.max(0, Math.floor(middle - HALF * one));
      i <= Math.min(w - 1, middle + HALF * one);
      i++
    ) {
      const c = trainFront((i + 0.5 - middle) / one, (foot + shake - j - 0.5) / one);
      if (c) pic.put(i, j, z, c);
    }
  // the glare of its lamps
  for (const [u, y] of [
    [-0.93, 1.02],
    [0.93, 1.02],
    [0, 2.98],
  ]) {
    const [i0, j0] = [middle + u * one, foot - y * one];
    const reach = clamp(0.5 * one, 3, 22);
    for (let j = Math.floor(j0 - reach); j <= j0 + reach; j++)
      for (let i = Math.floor(i0 - reach); i <= i0 + reach; i++)
        pic.put(i, j, z, LIGHT, steps(clamp(1 - Math.hypot(i - i0, j - j0) / reach) ** 2 * 0.75, i, j));
  }
}

/** Its lamps in the tunnel, before it comes out. */
function drawGlow(pic, v, win) {
  const a = clamp(win / 0.3);
  const [i0, j0] = [v.sx(TRACK, MOUTH), v.sy(BED + 1.6, MOUTH)];
  const reach = (1.9 * v.far) / MOUTH;
  for (let j = Math.floor(j0 - reach * 1.4); j < j0 + reach; j++)
    for (let i = Math.floor(i0 - reach); i <= i0 + reach; i++)
      if (Math.hypot(i - i0, j - j0) < reach)
        pic.put(i, j, MOUTH - 0.4, LIGHT, steps(a * (1 - Math.hypot(i - i0, j - j0) / reach) * 1.2, i, j));
}

const PETALS = colours('#e77a9c #f7b0c0 #fff0f4');

/** Petals that the train blows along the platform. */
function petalsIn(v) {
  const r = seeded(31);
  return Array.from({ length: Math.round(26 + v.w / 6) }, () => [r(), r(), r(), r()]);
}

/** Those, `win` seconds into a win. */
function drawPetals(pic, v, petals, win) {
  for (const [a, b, c, d] of petals) {
    const age = (win - 2.4 - a * 0.7) / 0.85;
    if (age <= 0 || age >= 1) continue;
    const z = 3 + b * 15;
    const x = 0.2 + c * 3.4 - age * (3.2 + d * 2);
    const y = 0.4 + d * 1.5 + Math.sin(age * 5 + a * 9) * 0.35 + age * 0.5;
    const [i, j] = [Math.round(v.sx(x, z)), Math.round(v.sy(y, z))];
    const tone = PETALS[Math.floor(win * 10 + a * 9) % 3];
    pic.put(i, j, z, tone);
    if (v.far / z > 22) pic.put(i + 1, j, z, tone);
  }
}

/** Seaside Station from its painted pictures (stationPictures), w by h dots: returns draw(ctx, t, win). over: see stationView. */
function stationPlay(w, h, [now, { dots: map }, far, near], over) {
  const v = stationView(w, h, over);
  const pic = picture(w, h, map);
  const scene = pic.dots.slice(); // the sky, the sea and the land, without what's in front of them
  const sky = daySky(v, map, SKY, [
    { pic: far, speed: 0.25, from: 60 },
    { pic: near, speed: 0.7, from: v.wide ? 20 : 46 },
  ]);
  const sea = seaIn(v, map);
  const sparks = glints(v, sea);
  const gulls = gullsIn(v);
  const blades = grassIn(v);
  const petals = petalsIn(v);
  for (let k = 0; k < map.length; k += 4)
    if (map[k]) for (let c = 0; c < 3; c++) scene[k + c] = now.dots[k + c];
  let rippled = -1; // when the sea was painted last

  /** Put it all together for a moment. */
  return (ctx, t, win) => {
    // what's still, or moves slowly, is kept in `scene`, and only painted again where it has changed
    sky(scene, t);
    const ripple = Math.floor(t * 4);
    if (ripple !== rippled) {
      rippled = ripple;
      for (const [k, i, j, z] of sea) scene.set(seaAt(v, i, j, z, ripple / 4), k);
    }
    pic.dots.set(scene);
    for (const [i, j, when, fast] of sparks) {
      const shine = Math.sin(t * fast * 2 + when);
      if (shine > 0.55) pic.put(i, j, 390, SEA[6], shine > 0.8 ? 1 : 0.6);
    }
    const out = (t * 0.55 + v.w * 0.3) % (v.w + 24);
    drawBoat(pic, Math.round(out - 12), v.line + 1, 300);
    drawGliding(pic, v, gulls.gliding, t);

    const train = win == null ? null : trainAt(win);
    /** How much of the train's wind there is, z metres on. */
    const gust = (z) =>
      train ? train.fast * clamp(1.3 - Math.max(train.z - z, z - train.z - LONG, 0) / 5) : 0;
    drawGrass(pic, blades, t, gust);
    if (win != null && win < 0.75) drawGlow(pic, v, win);
    if (win != null) drawMany(pic, v, gulls.many, win);
    if (train) drawTrain(pic, v, train, win);
    drawSitting(pic, v, gulls.sitting, t, win);
    drawCat(pic, v, t, win);
    if (win != null) drawPetals(pic, v, petals, win);
    pic.show(ctx);
  };
}

/** Random numbers from 0 to 1, always the same ones. */
function dice(seed) {
  let n = seed;
  /** The next one. */
  return () => {
    n = (n * 1664525 + 1013904223) >>> 0;
    return n / 4294967296;
  };
}

/** A number from 0 to 1 that belongs to the place (x, y), in whole numbers. s: another set of them. */
function chance(x, y, s = 0) {
  let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s + 11, 2146249080);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

/** From 0 to 1, but gentle at both ends. */
const eased = (t) => t * t * (3 - 2 * t);

/** Soft noise from 0 to 1: hills and dips about 1 wide. across: after how many it comes round again. */
function noise(x, y, s = 0, across = 0) {
  const X = Math.floor(x);
  const Y = Math.floor(y);
  const u = eased(x - X);
  const v = eased(y - Y);
  const [a, b] = across ? [X % across, (X + 1) % across] : [X, X + 1];
  return (
    (chance(a, Y, s) * (1 - u) + chance(b, Y, s) * u) * (1 - v) +
    (chance(a, Y + 1, s) * (1 - u) + chance(b, Y + 1, s) * u) * v
  );
}

/** The same with finer noise on top of it, for clouds, stains and the like. */
const cloudy = (x, y, s) =>
  noise(x, y, s) * 0.55 + noise(x * 2.1, y * 2.1, s + 1) * 0.3 + noise(x * 4.3, y * 4.3, s + 2) * 0.15;

/** A number, kept between two others. */
const clamp = (v, low = 0, high = 1) => Math.max(low, Math.min(high, v));

/** Up from 0 to 1 between a and b, and down again between c and d. */
const swell = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));

/** Colours as [red, green, blue], from "#0a1b2c #..." */
function colours(list) {
  return list.split(' ').map((c) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16)));
}

/** A colour between two: t of the way from a to b. */
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// How much light a dot needs to go up a shade: in a fixed pattern of 4 by 4, so that shades run into
// each other in dots.
const PATTERN = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

/** That much, for the dot (i, j): 0 to 1. */
const grain = (i, j) => PATTERN[(j & 3) * 4 + (i & 3)];

/** One of a list of shades: v from 0 to 1. soft: how far they run into each other. */
function shade(list, v, i, j, soft = 1) {
  const last = list.length - 1;
  return list[clamp(Math.floor(clamp(v) * last + (grain(i, j) - 0.5) * soft * 0.8 + 0.5), 0, last)];
}

/** How strong something see-through is at a dot (a: 0 to 1): in seven even steps. */
const steps = (a, i, j) => Math.floor(clamp(a) * 7 + grain(i, j) * 0.8) / 7;

/** How far off a dot is, as a map has it: 1 to 255, finer nearby. */
const packed = (z) => clamp(Math.round(Math.sqrt(z / 110) * 255), 1, 255);

/** And back: in metres. */
const unpacked = (n) => (n / 255) ** 2 * 110;

/** The nearest of some boxes ([x from, to, y from, to, z from, to, ...]) along a line from `o` in direction `d`: [how far, which face (0: x, 1: y, 2: z), the box], or null. */
function nearest(o, d, boxes) {
  let best = null;
  for (const b of boxes) {
    let into = 1e-3;
    let out = 1e9;
    let face = -1;
    for (let k = 0; k < 3; k++) {
      if (Math.abs(d[k]) < 1e-9) {
        if (o[k] < b[k * 2] || o[k] > b[k * 2 + 1]) into = 2e9;
        continue;
      }
      const a = (b[k * 2] - o[k]) / d[k];
      const c = (b[k * 2 + 1] - o[k]) / d[k];
      if (Math.min(a, c) > into) {
        into = Math.min(a, c);
        face = k;
      }
      out = Math.min(out, Math.max(a, c));
    }
    if (into <= out && face >= 0 && (!best || into < best[0])) best = [into, face, b];
  }
  return best;
}

/**
 * A picture w by h dots: { dots: red, green, blue and 255 for each, w, h }, with
 *   put(i, j, z, colour, a)   a colour on a dot, unless something nearer than z metres is there (map: see
 *                             `plate`; none: nothing is). a: how strong (left out: all of it)
 *   show(ctx)                 onto the canvas
 */
function picture(w, h, map) {
  const paper = new ImageData(w, h);
  const dots = paper.data.fill(255);
  return {
    w,
    h,
    dots,
    /** Paint a dot (see above). */
    put(i, j, z, colour, a = 1) {
      if (i < 0 || j < 0 || i >= w || j >= h || a <= 0) return;
      const k = (j * w + i) * 4;
      if (map?.[k] && unpacked(map[k]) < z) return;
      for (let n = 0; n < 3; n++) dots[k + n] += (colour[n] - dots[k + n]) * a;
    },
    /** Put it on the canvas. */
    show: (ctx) => ctx.putImageData(paper, 0, 0),
  };
}

/**
 * How a scene is seen: what's given (w and h, the picture's size in dots; far, dots to a metre one
 * metre away; line and mid, the row of the horizon and the column straight ahead; eye, where we
 * are), and where a point is on it.
 */
const viewer = (v) => ({
  ...v,
  /** The column of a point x to the right, z metres on. */
  sx: (x, z) => v.mid + ((x - v.eye.x) * v.far) / z,
  /** The row of a point y up, z metres on. */
  sy: (y, z) => v.line + ((v.eye.y - y) * v.far) / z,
});

/**
 * What a scene is painted on, w by h dots: `many` pictures of it (in other light, say), and a map with
 * how far off each dot is (red: see `packed`; 0: the sky) and what it is (green). Whatever is nearest
 * is what's seen, in any order they're painted.
 */
function plate(w, h, many = 1) {
  const all = Array.from({ length: many + 1 }, () => new Uint8ClampedArray(w * h * 4));
  const map = all[many];
  const deep = new Float32Array(w * h).fill(1e9);
  return {
    w,
    h,
    pictures: all.map((dots) => ({ w, h, dots })),
    /** How far off is what's at a dot? */
    at: (i, j) => (i < 0 || j < 0 || i >= w || j >= h ? 0 : deep[j * w + i]),
    /** Paint a dot of something z metres off: its colour in each picture (or the same in all). */
    put(i, j, z, what, ...colour) {
      if (i < 0 || j < 0 || i >= w || j >= h) return;
      const n = j * w + i;
      if (z > deep[n]) return;
      deep[n] = z;
      for (let p = 0; p < many; p++) {
        all[p].set(colour[p] ?? colour[0], n * 4);
        all[p][n * 4 + 3] = 255;
      }
      map[n * 4] = packed(z);
      map[n * 4 + 1] = what;
      map[n * 4 + 3] = 255;
    },
    /** Lay a see-through colour over a dot, in every picture. */
    veil(i, j, colour, a) {
      if (i < 0 || j < 0 || i >= w || j >= h || a <= 0) return;
      const k = (j * w + i) * 4;
      for (let p = 0; p < many; p++)
        for (let c = 0; c < 3; c++) all[p][k + c] += (colour[c] - all[p][k + c]) * a;
    },
  };
}

/**
 * Paint something flat: p is one corner, a and b its two sides from there ([x, y, z] each, in metres,
 * square to each other). look(u, v, i, j, z) gives its colours at a point: u and v from 0 to 1 along the
 * two sides (null: nothing's there).
 */
function panel(s, v, p, a, b, what, look) {
  const n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const from = [p[0] - v.eye.x, p[1] - v.eye.y, p[2]];
  const top = from[0] * n[0] + from[1] * n[1] + from[2] * n[2];
  const [aa, bb] = [a, b].map((e) => e[0] ** 2 + e[1] ** 2 + e[2] ** 2);
  const corners = [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
  ].map(([f, g]) => [0, 1, 2].map((k) => p[k] + a[k] * f + b[k] * g));
  let [i0, i1, j0, j1] = [0, s.w - 1, 0, s.h - 1];
  if (corners.every((c) => c[2] > 0.4)) {
    const [is, js] = [corners.map((c) => v.sx(c[0], c[2])), corners.map((c) => v.sy(c[1], c[2]))];
    i0 = Math.max(0, Math.floor(Math.min(...is)));
    i1 = Math.min(i1, Math.ceil(Math.max(...is)));
    j0 = Math.max(0, Math.floor(Math.min(...js)));
    j1 = Math.min(j1, Math.ceil(Math.max(...js)));
  }
  for (let j = j0; j <= j1; j++)
    for (let i = i0; i <= i1; i++) {
      const [dx, dy] = [(i + 0.5 - v.mid) / v.far, (v.line - j - 0.5) / v.far];
      const under = dx * n[0] + dy * n[1] + n[2];
      if (!under) continue;
      const z = top / under;
      if (z < 0.4 || z > s.at(i, j)) continue;
      const q = [dx * z - from[0], dy * z - from[1], z - from[2]];
      const f = (q[0] * a[0] + q[1] * a[1] + q[2] * a[2]) / aa;
      const g = (q[0] * b[0] + q[1] * b[1] + q[2] * b[2]) / bb;
      if (f < 0 || g < 0 || f > 1 || g > 1) continue;
      const c = look(f, g, i, j, z);
      if (c) s.put(i, j, z, what, ...(Array.isArray(c[0]) ? c : [c]));
    }
}

/**
 * Paint a box ([x from, to, y from, to, z from, to]), the faces of it that we see. look(face, x, y, z, i, j)
 * gives its colours: face is 'front' (to us), 'top', 'under', 'left' or 'right' (the way it looks).
 */
function block(s, v, [x0, x1, y0, y1, z0, z1], what, look) {
  const [X, Y, Z] = [x1 - x0, y1 - y0, z1 - z0];
  if (z0 > 0.4)
    panel(s, v, [x0, y0, z0], [X, 0, 0], [0, Y, 0], what, (f, g, i, j) =>
      look('front', x0 + f * X, y0 + g * Y, z0, i, j)
    );
  if (v.eye.y > y1 || v.eye.y < y0) {
    const [y, face] = v.eye.y > y1 ? [y1, 'top'] : [y0, 'under'];
    panel(s, v, [x0, y, z0], [X, 0, 0], [0, 0, Z], what, (f, g, i, j) =>
      look(face, x0 + f * X, y, z0 + g * Z, i, j)
    );
  }
  if (v.eye.x < x0 || v.eye.x > x1) {
    const [x, face] = v.eye.x < x0 ? [x0, 'left'] : [x1, 'right'];
    panel(s, v, [x, y0, z0], [0, 0, Z], [0, Y, 0], what, (f, g, i, j) =>
      look(face, x, y0 + g * Y, z0 + f * Z, i, j)
    );
  }
}

const DRIFT = 800;

/**
 * Heaped clouds as a picture DRIFT dots wide and h high, that comes round again: each of `clouds` is { x, base,
 * wide, tall }, its middle, the row of its flat underside, and its size in dots. list: their shades, from dark
 * to light. The sun is up on the left. (Where there's no cloud, nothing is.) split: how much smaller the heaps of
 * a big one are, for its size, and so how many more it has (0 to 0.6). across: another width than DRIFT. A small
 * cloud can be `whole`: of more heaps and with a smoother edge, as it would have gaps in it otherwise.
 */
function heaped(h, clouds, list, seed = 3, split = 0, across = DRIFT) {
  const dots = new Uint8ClampedArray(across * h * 4);
  const r = dice(seed);
  for (const { x, base, wide, tall, whole } of clouds) {
    // a cloud is a heap of balls: small ones along its foot, big ones above them, more on one side
    const balls = [];
    const fine = 1 - clamp((wide - 50) / 220) * split;
    const many = Math.round(((16 + wide / 5) / fine) * (whole ? 2 : 1));
    const ragged = whole ? 0.45 : 1;
    const peak = 0.3 + r() * 0.4;
    for (let n = 0; n < many; n++) {
      const low = split && n % 4 === 0; // (these stand along its foot, so that there's no gap in that)
      const at = low ? (n + r() * 4) / many : r();
      const room = Math.sin(
        Math.PI * clamp(at < peak ? (at / peak) * 0.5 : 0.5 + ((at - peak) / (1 - peak)) * 0.5)
      ); // how high it can be here
      const up = low ? 0 : r() ** 0.8 * room;
      const q =
        (0.1 + 0.13 * room * (1 - up * 0.45) + r() * 0.05) * Math.min(wide * 0.62, tall * 1.25) * fine;
      balls.push([
        x + (at - 0.5) * wide * 0.92,
        base - q * 0.35 - up * Math.max(0, tall - q * 1.3),
        q,
        r() * 6 - up * 9,
        40 + (n % 9),
      ]);
    }
    const [left, right] = [Math.floor(x - wide * 0.75), Math.ceil(x + wide * 0.75)];
    for (let i = left; i <= right; i++) {
      const near = balls.filter(([bx, , q]) => Math.abs(i - bx) < q + 3);
      if (!near.length) continue;
      for (let j = Math.max(0, Math.floor(base - tall * 1.25)); j < Math.min(h, base - 1.5); j++) {
        const rough =
          ((noise(i / 3.1, j / 2.6, 31) - 0.5) * 2.2 + (noise(i / 7, j / 6, 32) - 0.5) * 3) * ragged;
        let [front, light] = [-1e9, 0];
        for (const [bx, by, q, ahead, own] of near) {
          const [a, b] = [(i - bx) / q, (j - by) / q];
          const d = a * a + b * b;
          const edge = 1 - rough / q;
          if (edge <= 0 || d > edge * edge) continue;
          const c = Math.sqrt(Math.max(0, 1 - d));
          // (where two of them meet it would be a straight line, but for the noise)
          const depth = ahead + c * q + (noise(i / 5, j / 4.4, own) - 0.5) * q * 0.55;
          if (depth < front) continue;
          front = depth;
          light = 0.5 - a * 0.3 - b * 0.42 + c * 0.16;
        }
        if (front < -1e8 || j > base - 1.5 - noise(i / 6, 3, 33) * 3) continue;
        const low = (base - j) / tall; // its foot is in its own shade
        const v = light * 0.8 + 0.1 + clamp(low * 1.3) * 0.26 - 0.1 * clamp(0.35 - low) * 3;
        dots.set(
          [...shade(list, v, i & 3, j, 0.9), 255],
          (j * across + (((i % across) + across) % across)) * 4
        );
      }
    }
  }
  return { w: across, h, dots };
}

/**
 * Leaves in a clump round the dot (x, y), rx by ry dots, z metres off: dark below, bright on the sun's side
 * (up on the left). lists: their shades, a list for each picture of the plate. own: its own noise. flowers: the
 * same for the flowers in it (left out: none). dim: how much darker it is than usual.
 */
function leafy(s, x, y, rx, ry, z, what, lists, own, { flowers = null, dim = 0 } = {}) {
  const [i0, i1] = [Math.max(0, Math.round(x - rx * 1.2)), Math.min(s.w - 1, Math.round(x + rx * 1.2))];
  const [j0, j1] = [Math.max(0, Math.round(y - ry * 1.2)), Math.min(s.h - 1, Math.round(y + ry * 1.2))];
  for (let j = j0; j <= j1; j++)
    for (let i = i0; i <= i1; i++) {
      if (s.at(i, j) < z) continue; // (something's in front of it)
      const [a, b] = [(i - x) / rx, (j - y) / ry];
      const out = Math.sqrt(a * a + b * b);
      if (out > 1.28 || out + (noise(i / 1.8, j / 1.5, own) - 0.5) * 0.55 > 1) continue;
      const v = 0.5 - a * 0.2 - b * 0.36 + (noise(i / 1.9, j / 1.3, own + 9) - 0.5) * 0.55 - dim;
      const bloom = flowers && out < 0.92 && noise(i / 2.2, j / 2, own + 21) > 0.62;
      const from = bloom ? flowers : lists;
      s.put(i, j, z, what, ...from.map((list) => shade(list, bloom ? v + 0.12 : v, i, j, bloom ? 0.6 : 0.7)));
    }
}

const LINES = 280;

/** A new canvas w by h dots, and something drawn on it: draw(ctx). */
function sketch(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'));
  return c;
}

// each from dark to light
const SKY = colours('#58b2e6 #6cbdea #83c9ee #9cd5f1 #b6e0f3 #cfeaf4 #e4f4f3');

const CLOUD = colours('#93b9d8 #aecbe3 #c9deed #e0edf5 #f3f9fc #ffffff');

const FARCLOUD = colours('#b3d3e8 #c4deed #d6e8f1 #e6f1f5 #f4f9f9');

const SEA = colours('#3b93bd #4aa3c8 #5db3d1 #75c3d8 #92d2df #b9e4e8 #f4fffc');

const STONE = colours('#737f88 #8d979b #a7aeac #bfc2ba #d5d5c9 #e7e5d8 #f5f2e8');

const GRAVEL = colours('#65605f #7b7370 #938980 #aa9f92 #c0b5a5 #d5cbba');

const GREEN = colours('#1c5148 #266950 #37855a #549f5b #7dbb60 #afd673 #dcee9c');

const FAR = colours('#4f97a0 #62a79f #79b7a0 #95c7a5 #b2d7ae');

const FARCLIFF = colours('#8fb3bb #a5c3c6 #bdd3d1 #d3e1da');

const WOOD = colours('#46362f #614a3e #80634f #a08064 #bf9f7e #dabf9d');

const TILES = colours('#2b4a66 #396283 #4b7b9d #6797b4 #8db5c9');

const YELLOW = colours('#c98f1f #e2ae2e #f3c945 #fbdf77');

const RAIL = colours('#5a4d49 #7c6d66 #a9a09a #d8d8d4 #ffffff');

const DARK = colours('#10222e #1b3442 #2a4a59');

const RED = colours('#8f2b2b #b43c33 #d2523f #e87558');

const CREAM = colours('#b9ab8d #d6c8a6 #ebdfc0 #f8f0d9 #fffbee');

const EDGE = -0.85;

const BACK = 4.6;

const ENDS = 38;

const BED = -1;

const TRACK = -2.4;

const MOUTH = 50;

const WALL = -4.7;

const LAND = 1;

const SEAS = 2;

const WATER = -5.5;

/** How the scene is seen on a picture w by h dots (see `viewer`). over: what's different, for a look from another spot. */
function stationView(w, h, over) {
  const wide = w > h;
  return viewer({
    w,
    h,
    wide,
    far: wide ? Math.min(w * 0.62, h * 0.92) : h * 0.57,
    line: Math.round(h * (wide ? 0.47 : 0.535)),
    mid: w * (wide ? 0.54 : 0.655),
    eye: { x: 0, y: 1.6 },
    ...over,
  });
}

const TO_SUN = [-0.5, 1, -0.42];

/** What throws a shadow on the platform: boxes, as `nearest` takes them. */
const SHELTER = { x0: 1.9, x1: BACK, z0: 10.5, z1: 16.5, high: 2.35 };

const CASTS = [
  [SHELTER.x0 - 0.5, SHELTER.x1 + 0.5, 2.3, 2.5, SHELTER.z0 - 0.6, SHELTER.z1 + 0.6],
  [0.62, 1.62, 0.36, 0.44, 7.6, 9.4], // the bench
  [0.62, 1.62, 0.44, 0.9, 9.32, 9.4],
  [1.2, 2.2, 1.3, 1.95, 20.4, 20.5], // the sign
];

/** Does the sun reach a point? */
const sunny = (x, y, z) => !nearest([x, y, z], TO_SUN, CASTS);

/** Paint the platform. */
function platform(s, v) {
  for (let j = v.line; j < s.h; j++)
    for (let i = 0; i < s.w; i++) {
      const z = v.eye.y / ((j + 0.5 - v.line) / v.far);
      const x = v.eye.x + ((i + 0.5 - v.mid) / v.far) * z;
      if (z > ENDS || x < EDGE || x > BACK) continue;
      const thin = Math.max(0.018, (z / v.far) * 0.6);
      const lit = sunny(x, 0.001, z);
      const worn = cloudy(x * 0.9, z * 0.45, 11) - 0.5;
      let light =
        0.74 + worn * 0.32 + (chance(Math.floor(x * 30), Math.floor(z * 12), 12) > 0.93 ? -0.07 : 0);
      if (!lit) light -= 0.3;
      let list = STONE;
      if (x < EDGE + 0.14)
        light += 0.16; // its edge, painted white
      else if (x > EDGE + 0.52 && x < EDGE + 0.92) {
        // the yellow strip to stay behind, with its bumps
        list = YELLOW;
        light = (lit ? 0.72 : 0.3) + worn * 0.3;
        if (z < 14) {
          const [a, b] = [((x - EDGE - 0.52) / 0.1) % 1, (z / 0.16) % 1];
          if (Math.hypot(a - 0.5, b - 0.5) < 0.3) light += 0.22;
          else if (b < 0.16) light -= 0.12;
        }
      } else if (z % 2.4 < thin * 1.4 || Math.abs(x - 1.85) < thin * 0.6) light -= 0.2; // where its slabs meet
      s.put(i, j, z, LAND, shade(list, light, i, j, 0.7));
    }
}

/** Paint the track, and the grass beyond it down to the sea; and the sea. */
function below(s, v) {
  for (let j = v.line; j < s.h; j++)
    for (let i = 0; i < s.w; i++) {
      const down = (j + 0.5 - v.line) / v.far;
      const across = (i + 0.5 - v.mid) / v.far;
      // the track
      let z = (v.eye.y - BED) / down;
      let x = v.eye.x + across * z;
      if (x > WALL && z < MOUTH + 1) {
        const off = Math.abs(x - TRACK);
        const thin = Math.max(0.035, (z / v.far) * 0.55);
        const shaded = x > EDGE - 0.28; // (close under the platform)
        if (Math.abs(off - 0.55) < thin) {
          s.put(i, j, z, LAND, shade(RAIL, 0.78 + noise(z * 0.7, 2, 21) * 0.2, i, j, 0.5));
          continue;
        }
        if (off < 1.05 && (z / 0.72) % 1 < 0.42 && z < 34) {
          const grey =
            0.42 + (chance(Math.floor(z / 0.72), 3, 22) - 0.5) * 0.2 + (noise(x * 9, z * 9, 23) - 0.5) * 0.2;
          s.put(i, j, z, LAND, shade(WOOD, grey - (shaded ? 0.2 : 0), i, j, 0.6));
          continue;
        }
        const weeds = noise(x * 1.6, z * 0.8, 24) > 0.7 && off > 0.8;
        const stone =
          0.62 +
          (chance(Math.floor(x * 14), Math.floor(z * 7), 25) - 0.5) * 0.5 * clamp(16 / z) -
          (shaded ? 0.3 : 0);
        s.put(
          i,
          j,
          z,
          LAND,
          weeds ? shade(GREEN, 0.5 + (chance(i, j, 26) - 0.5) * 0.4, i, j) : shade(GRAVEL, stone, i, j, 0.8)
        );
        continue;
      }
      // the grass: level behind the wall, then falling to the sea
      const over = across < 0 ? (WALL - 3.2 - v.eye.x) / across : 1e9; // how far off its brink is on this line
      z = (v.eye.y - BED + 0.35) / down;
      x = v.eye.x + across * z;
      if (z < over && z < 74) {
        const v0 = 0.62 + (cloudy(x * 0.8, z * 0.5, 27) - 0.5) * 0.5 + (chance(i, j, 28) - 0.5) * 0.12;
        s.put(i, j, z, LAND, shade(GREEN, v0, i, j, 0.8));
        continue;
      }
      z = (v.eye.y - WATER) / down;
      s.put(i, j, Math.min(z, 400), SEAS, SEA[3]);
    }
  // the low wall along the track
  block(s, v, [WALL - 0.3, WALL, BED, BED + 0.55, 0.5, MOUTH], LAND, (face, x, y, z, i, j) =>
    shade(
      STONE,
      (face === 'top' ? 0.86 : 0.52) + (cloudy(z * 0.8, y * 2, 29) - 0.5) * 0.3 - (z % 3 < 0.05 ? 0.2 : 0),
      i,
      j,
      0.7
    )
  );
}

/** The sea's colour at a dot, where the water is x across and z on. t: the time in seconds. */
function seaAt(v, i, j, z, t) {
  const deep = clamp((j - v.line) / (v.h * 0.2)); // 0 at the horizon
  const x = ((i + 0.5 - v.mid) / v.far) * z;
  const swell = noise(x * 0.16 + t * 0.12, z * 0.5 - t * 0.35, 41);
  const ripple = noise(x * 0.7 - t * 0.3, z * 1.7 + t * 0.5, 42);
  const light = 0.14 + deep * 0.34 + (swell - 0.5) * 0.3 + (ripple > 0.66 ? 0.12 : 0);
  return shade(SEA, Math.min(0.8, light), i, j, 0.9);
}

/** How high the headland is, x metres to the right (n: 0 its far part, 1 the near one). Below 0: it's sea there. */
const ridge = (x, n) =>
  n
    ? 19 * clamp((x + 10.5) / 15) ** 0.62 + 7 * clamp((x - 4) / 30) + noise(x / 5, 1, 51) * 3 - 2.2
    : 23 * clamp((x + 45) / 48) ** 0.85 + noise(x / 9, 2, 52) * 5 - 1.6;

const TIP = { x: -40, z: 118 };

/** Paint islands, the headland with the tunnel in it, its trees, and the lighthouse on its tip. */
function headland(s, v, r) {
  // far islands, pale
  for (const [at, wide, tall, tone] of [
    [-0.63, 0.2, 0.05, 0.3],
    [-0.42, 0.08, 0.024, 0.6],
  ])
    for (let i = 0; i < s.w; i++) {
      const u = (i - v.mid) / v.far - at;
      const top = tall * Math.max(0, 1 - (u / wide) ** 2) * (0.7 + noise(i / 7, 1, 53) * 0.5) * v.far;
      for (let j = Math.round(v.line - top); j < v.line; j++)
        s.put(i, j, 900, LAND, shade(FAR, tone + (v.line - j) / top / 3, i, j, 0.8));
    }
  // two ridges, covered in trees: row after row of clumps, the lower ones nearer
  for (const [n, z, list, size] of [
    [0, 120, FAR, 4.2],
    [1, 62, GREEN, 2.7],
  ]) {
    const side = (Math.max(v.mid, s.w - v.mid) / v.far) * z + 6;
    for (let x = Math.max(-side, n ? -10 : -44); x < side; x += size * 0.55) {
      const top = ridge(x, n);
      for (let y = top; y > (n ? -2.5 : -4.6); y -= size * 0.55) {
        if (n && Math.abs(x - TRACK) < 4 && y < 6) continue;
        const [i, j] = [v.sx(x + r() * size * 0.5, z), v.sy(y - size * 0.4 + r() * size * 0.3, z)];
        const q = ((size * v.far) / z) * (0.6 + r() * 0.5);
        const near = z - (top - y) * 0.3; // (the lower ones stand in front)
        leafy(s, i, j, q, q * (n ? 0.72 : 0.8), near, LAND, [list], Math.floor(r() * 999), { dim: n * 0.06 });
      }
    }
  }
  // cliffs and rocks at their feet, in the sea
  for (let n = 0; n < 34; n++) {
    const far = n < 14;
    const z = far ? 113 : 58 - r() * 3;
    const x = far ? -45 + n * 2.2 : -13.5 + r() * 6;
    const q = ((far ? 1.5 : 0.7 + r() * 1.3) * v.far) / z;
    const up = far ? -5.3 : WATER + 0.5 + (x > -10.5 ? (x + 10.5) * 1.1 : 0);
    leafy(s, v.sx(x, z), v.sy(up, z), q, q * 0.75, z, LAND, [far ? FARCLIFF : STONE], n + 400);
  }
  const foot = ridge(TIP.x, 0) - 1.5;
  const places = [v.sx(TIP.x, TIP.z), v.sy(foot + 10, TIP.z), v.sy(foot, TIP.z)].map(Math.round);
  lighthouse(s, ...places, v.far / TIP.z);
}

/** Paint the lighthouse: its middle at column i0, from row j0 down to j1. one: dots to a metre there. */
function lighthouse(s, i0, j0, j1, one) {
  for (let j = j0; j <= j1; j++) {
    const up = (j - j0) / (j1 - j0);
    const half = Math.max(1, Math.round(one * (0.75 + 0.55 * up)));
    for (let i = -half; i < half; i++) {
      const c =
        up < 0.1
          ? RED[2]
          : up < 0.22
            ? DARK[2]
            : up > 0.42 && up < 0.6
              ? RED[i < 0 ? 2 : 1]
              : CREAM[i < 0 ? 4 : 2];
      s.put(i0 + i, j, 100, LAND, c);
    }
  }
}

/** Paint the tunnel's mouth: a wall of cut stone with an arch in it. */
function tunnel(s, v) {
  const [half, high] = [4.1, 6.4];
  // (x and y: from the middle of its foot, in metres)
  panel(s, v, [TRACK - half, BED - 0.1, MOUTH], [half * 2, 0, 0], [0, high, 0], LAND, (f, g, i, j) => {
    const [x, y] = [(f - 0.5) * half * 2, g * high];
    const arch = y < 3 ? Math.abs(x) / 1.9 : Math.hypot(x, y - 3) / 1.9;
    if (arch < 1) return DARK[y < 0.8 + noise(x, 1, 54) ? 1 : 0];
    if (arch < 1.24) return shade(STONE, 0.86, i, j, 0.8); // the stones round it
    if (y > high - 0.7) return shade(STONE, 0.9, i, j, 0.6);
    const damp = noise(x * 1.1, y * 0.3, 55) > 0.62 ? 0.2 : 0;
    return shade(STONE, 0.5 + (cloudy(x * 1.3, y * 1.6, 56) - 0.5) * 0.5 - damp, i, j, 0.9);
  });
}

/** Paint the shelter: a little wooden house, open to the track, with a tiled roof. */
function paintShelter(s, v) {
  const { x0, x1, z0, z1, high } = SHELTER;
  /** Its boards. */
  const boards = (base, along, y, i, j) =>
    shade(
      WOOD,
      base +
        (chance(Math.floor(along / 0.2), 2, 61) - 0.5) * 0.22 -
        ((along / 0.2) % 1 < 0.14 ? 0.2 : 0) +
        (noise(along * 9, y * 1.4, 62) - 0.5) * 0.14,
      i,
      j,
      0.7
    );
  // the side towards us, with a window in it
  panel(s, v, [x0, 0, z0], [x1 - x0, 0, 0], [0, high, 0], LAND, (f, g, i, j) => {
    const [x, y] = [f * (x1 - x0), g * high];
    const [wx, wy] = [Math.abs(x - 1.35), Math.abs(y - 1.45)];
    if (wx < 0.62 && wy < 0.42) {
      if (wx > 0.53 || wy > 0.33 || wx < 0.045) return CREAM[3];
      return shade(SKY, 0.3 + (x + y) * 0.12, i, j, 0.8);
    }
    if (y < 0.5) return shade(STONE, 0.5 + (cloudy(x * 2, y * 3, 63) - 0.5) * 0.3, i, j, 0.7);
    return boards(0.66, x, y, i, j);
  });
  // the inside, seen through its open front: the far end, the back, and a bench along it
  panel(s, v, [x0, 0, z1], [x1 - x0, 0, 0], [0, high, 0], LAND, (f, g, i, j) =>
    boards(0.3, f * 2.7, g * high, i, j)
  );
  panel(s, v, [x1, 0, z0], [0, 0, z1 - z0], [0, high, 0], LAND, (f, g, i, j) =>
    boards(0.36, f * 6, g * high, i, j)
  );
  block(s, v, [x1 - 0.7, x1 - 0.1, 0.35, 0.46, z0 + 0.3, z1 - 0.3], LAND, (face, x, y, z, i, j) =>
    boards(face === 'top' ? 0.6 : 0.3, z, y, i, j)
  );
  // the posts of its front, and the beam over them
  for (const z of [z0, (z0 + z1) / 2, z1 - 0.14])
    block(s, v, [x0 - 0.02, x0 + 0.14, 0, high, z, z + 0.14], LAND, (face, x, y, z2, i, j) =>
      shade(WOOD, face === 'front' ? 0.74 : 0.62, i, j, 0.5)
    );
  // the roof: two slopes, and the gable towards us
  const [r0, r1] = [z0 - 0.6, z1 + 0.6];
  const [e0, e1, top] = [x0 - 0.5, x1 + 0.5, high + 1.15];
  const ridgeX = (e0 + e1) / 2;
  // the slope on the track's side, row by row of tiles
  panel(s, v, [e0, high, r0], [0, 0, r1 - r0], [ridgeX - e0, top - high, 0], LAND, (f, g, i, j) => {
    const row = (g * 7) % 1;
    return shade(
      TILES,
      0.62 +
        (row < 0.22 ? -0.26 : row > 0.75 ? 0.16 : 0) +
        (chance(Math.floor(f * 26 + Math.floor(g * 7) * 0.5), Math.floor(g * 7), 64) - 0.5) * 0.2,
      i,
      j,
      0.6
    );
  });
  // the gable, with the roof's edge along it
  panel(s, v, [e0, high - 0.12, r0 + 0.1], [e1 - e0, 0, 0], [0, top - high + 0.12, 0], LAND, (f, g, i, j) => {
    const slope = 1.09 - Math.abs(f - 0.5) * 2;
    if (g > slope) return null;
    if (g > slope - 0.17) return shade(TILES, 0.4, i, j, 0.5);
    return boards(0.52, f * 3.7, g, i, j);
  });
  panel(s, v, [e0, high - 0.12, r0], [0, 0, r1 - r0], [0, 0.14, 0], LAND, (f, g, i, j) =>
    shade(TILES, 0.12, i, j, 0.4)
  );
}

const BENCH = { x0: 0.78, x1: 1.5, z0: 7.5, z1: 9.3, high: 0.45 };

/** Paint the bench that the cat sleeps on: planks on two feet, and a back. */
function bench(s, v) {
  const { x0, x1, z0, z1 } = BENCH;
  for (const z of [z0 + 0.2, z1 - 0.3])
    for (const x of [x0 + 0.06, x1 - 0.14])
      block(s, v, [x, x + 0.08, 0, 0.37, z, z + 0.08], LAND, (face) => DARK[face === 'front' ? 2 : 1]);
  block(s, v, [x0, x1, 0.37, 0.45, z0, z1], LAND, (face, x, y, z, i, j) =>
    shade(WOOD, face === 'top' ? (((x - x0) / 0.24) % 1 < 0.14 ? 0.35 : 0.84) : 0.52, i, j, 0.5)
  );
  for (const y of [0.55, 0.76])
    block(s, v, [x1 - 0.06, x1, y, y + 0.14, z0, z1], LAND, (face, x, y2, z, i, j) =>
      shade(WOOD, face === 'left' ? 0.8 : face === 'top' ? 0.95 : 0.6, i, j, 0.5)
    );
}

/** Paint the station's sign: a white board with a stripe, on two posts. */
function sign(s, v) {
  const [x0, x1, z] = [1.25, 2.55, 20.4];
  for (const x of [x0 + 0.1, x1 - 0.2]) block(s, v, [x, x + 0.1, 0, 2, z, z + 0.1], LAND, () => TILES[1]);
  panel(s, v, [x0, 1.2, z - 0.05], [x1 - x0, 0, 0], [0, 0.8, 0], LAND, (f, g) =>
    g < 0.3 ? RED[2] : g > 0.52 && g < 0.76 && f > 0.2 && f < 0.8 ? DARK[2] : CREAM[4]
  );
}

/** Paint a drinks machine, its left side at x0, z metres on. */
function drinksMachine(s, v, x0, z) {
  const [x1, y1] = [x0 + 0.95, 1.85];
  // (f and g: from 0 to 1 across its front, and up)
  block(s, v, [x0, x1, 0.05, y1, z, z + 0.7], LAND, (face, x, y, z1, i, j) => {
    if (face !== 'front') return shade(RED, face === 'left' ? 0.5 : 0.9, i, j, 0.5);
    const [f, g] = [(x - x0) / (x1 - x0), y / y1];
    if (f < 0.08 || f > 0.92 || g > 0.95 || g < 0.08) return RED[2];
    if (g > 0.5) {
      // its drinks, behind glass
      if (g > 0.9 || f > 0.86 || f < 0.14) return CREAM[4];
      const row = (g - 0.5) / 0.133;
      const col = (f - 0.14) / 0.12;
      if (row % 1 < 0.2) return CREAM[2];
      return row % 1 > 0.8 || col % 1 < 0.28
        ? CREAM[4]
        : [RED[3], SEA[1], YELLOW[2], GREEN[3], WOOD[3]][
            Math.floor(chance(Math.floor(col), Math.floor(row), 65) * 5)
          ];
    }
    if (g < 0.2 && f > 0.22 && f < 0.78) return DARK[1];
    return g > 0.3 && g < 0.42 && f > 0.68 && f < 0.82 ? DARK[2] : RED[1 + (f < 0.5)];
  });
}

const POTS = colours('#8a4b33 #b0633f #cd8155 #e2a577');

/** Paint a pot of flowers, its middle at x, z metres on. n: which of them (they're yellow and blue by turns). */
function flowerPot(s, v, x, z, n) {
  block(s, v, [x - 0.24, x + 0.24, 0, 0.36, z, z + 0.48], LAND, (face, x1, y, z1, i, j) =>
    shade(POTS, face === 'left' ? 0.75 : 0.5, i, j, 0.6)
  );
  const q = (0.36 * v.far) / z;
  leafy(s, v.sx(x, z), v.sy(0.62, z), q, q * 0.95, z - 0.02, LAND, [GREEN], 700 + n, {
    flowers: [n % 2 ? colours('#5b6fd0 #8297ea #b9c6fb') : colours('#d9a12c #f3c945 #fff0a8')],
  });
}

/** Paint what else is on the platform: a drinks machine, pots of flowers, and a white fence behind it all. */
function extras(s, v) {
  drinksMachine(s, v, SHELTER.x1 - 1.05, SHELTER.z0 - 0.75);
  for (const [n, z] of [4.6, 5.7, 6.8].entries()) flowerPot(s, v, BACK - 0.55, z, n);
  for (let z3 = 1.4; z3 < ENDS; z3 += 0.3) {
    if (z3 > SHELTER.z0 - 0.2 && z3 < SHELTER.z1) continue;
    block(s, v, [BACK - 0.06, BACK, 0, 0.9, z3, z3 + 0.14], LAND, (face) => CREAM[face === 'left' ? 4 : 2]);
  }
  for (const y of [0.25, 0.62])
    for (const [a, b] of [
      [1.4, SHELTER.z0],
      [SHELTER.z1, ENDS],
    ])
      block(s, v, [BACK - 0.03, BACK + 0.02, y, y + 0.1, a, b], LAND, () => CREAM[3]);
}

// The poles by the track.
const POLES = [9, 23, 37, 51].map((z) => ({ x: WALL - 0.75, z, top: BED + 7.6 }));

/** Paint them, and the wires on them. */
function poles(s, v) {
  for (const { x, z, top } of POLES) {
    block(s, v, [x - 0.11, x + 0.11, BED - 0.3, top, z, z + 0.2], LAND, (face, x1, y, z1, i, j) =>
      shade(WOOD, face === 'right' ? 0.36 : 0.62, i, j, 0.5)
    );
    for (const y of [top - 0.35, top - 1.15])
      block(s, v, [x - 0.8, x + 0.8, y, y + 0.13, z - 0.05, z + 0.05], LAND, () => WOOD[1]);
    for (const dx of [-0.68, 0.68])
      block(s, v, [x + dx - 0.06, x + dx + 0.06, top - 0.22, top - 0.02, z, z + 0.05], LAND, () => CREAM[4]);
  }
  const ends = [{ ...POLES[0], z: -5 }, ...POLES];
  for (let n = 1; n < ends.length; n++)
    for (const [dx, up] of [
      [-0.68, 0],
      [0.68, 0],
      [-0.68, -0.85],
      [0.68, -0.85],
    ]) {
      let last = [];
      for (let t = 0; t <= 1; t += 0.001) {
        const z = ends[n - 1].z + (ends[n].z - ends[n - 1].z) * t;
        if (z < 0.6) continue;
        const y = ends[n].top + up - Math.sin(Math.PI * t) * 0.55;
        const [i, j] = [Math.round(v.sx(ends[n].x + dx, z)), Math.round(v.sy(y, z))];
        if (i === last[0] && j === last[1]) continue;
        s.put(i, j, z, LAND, mix(DARK[2], SKY[3], clamp(z / 60)));
        last = [i, j];
      }
    }
}

/** Paint the hedge, the flowers and the trees behind the platform. */
function behind(s, v, r) {
  const FLOWERS = colours('#c74d7d #e77a9c #f7b0c0');
  for (let z = 34; z > 3; z -= 0.42) {
    const x = BACK + 0.55 + r() * 0.3;
    const q = (0.62 * v.far) / z;
    leafy(s, v.sx(x, z), v.sy(0.35 + r() * 0.2, z), q, q * 0.9, z, LAND, [GREEN], Math.floor(r() * 999), {
      flowers: r() > 0.45 ? [FLOWERS] : null,
    });
  }
  // the trees on the slope
  for (let n = 0; n < 40; n++) {
    const z = 44 - n * 0.95;
    const x = BACK + 3.4 + r() * 7;
    const high = 2.4 + r() * 3 + (x - BACK) * 0.35;
    for (let k = 0; k < 7; k++) {
      const q = ((1.1 + r() * 0.7) * v.far) / z;
      leafy(
        s,
        v.sx(x + r() * 2.6 - 1.3, z),
        v.sy(high - k * 0.75 + r() * 0.4, z),
        q,
        q * 0.75,
        z + 0.3,
        LAND,
        [GREEN],
        Math.floor(r() * 999),
        { dim: 0.04 + k * 0.03 }
      );
    }
  }
  // the bank between the hedge and the hill
  for (let j = v.line - Math.round(v.far * 0.2); j < s.h; j++)
    for (let i = Math.round(v.mid); i < s.w; i++) {
      const [across, down] = [(i + 0.5 - v.mid) / v.far, (j + 0.5 - v.line) / v.far];
      const z = (v.eye.y + BACK * 0.3) / (down + across * 0.3); // (it climbs 0.3 for each metre to the right)
      const x = across * z;
      if (z < 1 || z > 60 || x < BACK || down + across * 0.3 <= 0) continue;
      s.put(i, j, z + 0.6, LAND, shade(GREEN, 0.5 + (cloudy(x, z * 0.7, 71) - 0.5) * 0.5, i, j, 0.8));
    }
}

/** The clouds: big heaps over the sea, and a row of small far ones. */
function skies(v) {
  const r = dice(23);
  const h = v.line;
  const big = [];
  for (let x = 20; x < DRIFT - 40; x += 92 + r() * 60) {
    const wide = h * (0.4 + r() * 0.5);
    big.push({ x, base: h * (0.52 + r() * 0.36), wide, tall: wide * (0.42 + r() * 0.34) });
  }
  const small = [];
  for (let x = 0; x < DRIFT - 10; x += 26 + r() * 30)
    small.push({ x, base: h * (0.93 + r() * 0.05), wide: 26 + r() * 40, tall: 9 + r() * 12 });
  return [heaped(h, small, FARCLOUD, 5), heaped(h, big, CLOUD, 8, 0.55)];
}

/** Seaside Station's pictures, w by h dots, each { w, h, dots }: the scene, its map, and the clouds, far and near. (over: see stationView) */
function stationPictures(w, h, over) {
  const v = stationView(w, h, over);
  const s = plate(w, h);
  const r = dice(7);
  below(s, v);
  platform(s, v);
  headland(s, v, r);
  tunnel(s, v);
  behind(s, v, r);
  paintShelter(s, v);
  bench(s, v);
  sign(s, v);
  extras(s, v);
  poles(s, v);
  return [...s.pictures, ...skies(v)];
}

// ---------------- what there is to show ----------------

/** A picture w by h dots with nothing on it: what's put on it is all that's seen. (Like `picture`, and clear() wipes it.) */
function onNothing(w, h) {
  const paper = new ImageData(w, h);
  const { data } = paper;
  return {
    /** Paint a dot (z isn't used here: what's painted last is in front). */
    put(i, j, z, colour, a = 1) {
      if (i < 0 || j < 0 || i >= w || j >= h || a <= 0) return;
      const k = (j * w + i) * 4;
      const there = data[k + 3];
      for (let n = 0; n < 3; n++)
        data[k + n] = there ? data[k + n] + (colour[n] - data[k + n]) * a : colour[n];
      data[k + 3] = Math.max(there, a * 255);
    },
    /** Wipe it. */
    clear: () => data.fill(0),
    /** Put it on the canvas. */
    show: (ctx) => ctx.putImageData(paper, 0, 0),
  };
}
/** For SHOWS: something that's painted once, by draw(plate, w, h), and drawn over by over(picture, t, win), if there's more to it. */
const byItself = (draw, over) => ({
  /** It, on a plate of its own. */
  paint(w, h) {
    const s = plate(w, h);
    draw(s, w, h);
    return [s.pictures[0]];
  },
  /** Shows it. */
  play(w, h, [now]) {
    const still = new ImageData(now.dots, w, h);
    const pic = onNothing(w, h);
    /** Draw it for a moment. */
    return (ctx, t, win) => {
      if (!over) return ctx.putImageData(still, 0, 0);
      pic.clear();
      for (let k = 0, j = 0; j < h; j++)
        for (let i = 0; i < w; i++, k += 4)
          if (now.dots[k + 3]) pic.put(i, j, 0, now.dots.subarray(k, k + 3));
      over(pic, t, win, w, h);
      pic.show(ctx);
    };
  },
});
/** For SHOWS: the scene, looked at from another spot. look(w, h): what's different then (see stationView). */
const from = (look) => ({
  /** Its pictures. */
  paint: (w, h) => stationPictures(w, h, look(w, h)),
  /** Plays it. */
  play: (w, h, pics) => stationPlay(w, h, pics, look(w, h)),
});
/** How something x metres to the right and z on is seen when it's the only thing in the picture: `one` dots to a metre, its foot on row `foot`; from: how far to its left we stand. */
const closeUp = (w, h, x, z, one, foot, aside = 0) =>
  viewer({
    w,
    h,
    far: one * z,
    line: Math.round(foot - 1.6 * one),
    mid: w / 2 - aside * one,
    eye: { x: x - aside, y: 1.6 },
  });
/** What a view is measured by: its height, or less in one that's upright (a phone's window). */
const unit = (w, h) => Math.min(h, w * 0.95);

const SHOWS = {
  scene: { paint: (w, h) => stationPictures(w, h), play: stationPlay },
  train: {
    /** It waits with its lamps on; for its win it flashes them. */
    play(w, h) {
      const one = h / 3.7; // dots to a metre
      const foot = Math.round(h * 0.96);
      const pic = onNothing(w, h);
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        pic.clear();
        for (let j = 0; j < foot; j++)
          for (let i = 0; i < w; i++) {
            const c = trainFront((i + 0.5 - w / 2) / one, (foot - j - 0.5) / one);
            if (c) pic.put(i, j, 0, c);
          }
        const lit = win == null || Math.floor(win * 4) % 2 ? 1 : 0;
        for (const [u, y] of [
          [-0.93, 1.02],
          [0.93, 1.02],
          [0, 2.98],
        ]) {
          const [i0, j0] = [w / 2 + u * one, foot - y * one];
          const reach = one * (win == null ? 0.42 : 0.8);
          for (let j = Math.floor(j0 - reach); j <= j0 + reach; j++)
            for (let i = Math.floor(i0 - reach); i <= i0 + reach; i++) {
              const d = Math.hypot(i + 0.5 - i0, j + 0.5 - j0);
              if (!lit && d < 0.15 * one) pic.put(i, j, 0, CREAM[1]);
              if (lit) pic.put(i, j, 0, LIGHT, steps(clamp(1 - d / reach) ** 2 * 0.8, i, j));
            }
        }
        pic.show(ctx);
      };
    },
  },
  cat: {
    /** It sleeps on its bench, seen from close by. */
    play(w, h) {
      const one = w / 1.12;
      const foot = Math.round(h * 0.72);
      const pic = onNothing(w, h);
      /** The bench under it: two planks, and its feet. */
      const bench = () => {
        for (let j = foot - 1; j < h * 0.98; j++)
          for (let i = 0; i < w; i++) {
            const down = (j - foot) / one;
            if (down < 0.13)
              pic.put(
                i,
                j,
                0,
                shade(
                  PLANKS,
                  (down < 0.05 ? 0.95 : down < 0.07 ? 0.25 : 0.62) - (noise(i / 9, j / 1.2, 4) - 0.5) * 0.24,
                  i,
                  j,
                  0.5
                )
              );
            else if (Math.abs(Math.abs(i - w / 2) - w * 0.36) < w * 0.028) pic.put(i, j, 0, PLANKS[0]);
          }
      };
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        pic.clear();
        bench();
        const s = t % 11;
        const up = win == null ? 0 : swell(win, 0.2, 0.5, 3.3, 3.8);
        const tail = Math.sin(t * 2.2) > 0.2 && s > 5 ? 1 : 0;
        for (let j = 0; j < foot; j++)
          for (let i = 0; i < w; i++) {
            const c = catAt(
              (i + 0.5 - w / 2) / one,
              (foot - j - 0.5) / one,
              up,
              0.5 + 0.5 * Math.sin(t * 1.5),
              tail,
              s > 3 && s < 3.2,
              1 / one
            );
            if (c) pic.put(i, j, 0, c);
          }
        pic.show(ctx);
      };
    },
  },
  // out over the wall, along the shore
  gulls: from((w, h) => ({
    far: unit(w, h) * 1.15,
    line: Math.round(h * 0.52),
    mid: w * 0.93,
    eye: { x: -4.9, y: 2.4 },
  })),
  // the right of the platform
  shelter: from((w, h) => ({
    far: unit(w, h) * 2.1,
    line: Math.round(h * 0.6),
    mid: w * 0.5 - unit(w, h) * 0.6,
    eye: { x: 0.2, y: 1.6 },
  })),
  lighthouse: byItself(
    (s, w, h) => {
      // on rocks
      const foot = Math.round(h * 0.86);
      const r = seeded(5);
      for (let n = 0; n < 9; n++) {
        // (rocks under it, the big ones in the middle)
        const [x, q] = [
          w * (0.18 + n * 0.08),
          h * (0.07 + 0.07 * Math.sin((Math.PI * (n + 0.6)) / 9) + r() * 0.03),
        ];
        for (let j = Math.floor(foot - q); j < h; j++)
          for (let i = Math.floor(x - q * 1.3); i <= x + q * 1.3; i++) {
            const [a, b] = [(i - x) / (q * 1.2), (j - foot - h * 0.05) / q];
            if (a * a + Math.min(b, 0) ** 2 < 1 && j < h * 0.97)
              s.put(
                i,
                j,
                90 - n * 0.1,
                1,
                shade(ROCK, 0.55 - a * 0.3 - b * 0.3 + (noise(i / 2.6, j / 2, n) - 0.5) * 0.4, i, j, 0.7)
              );
          }
      }
      lighthouse(s, Math.round(w / 2), Math.round(h * 0.05), foot, h / 13);
    },
    (pic, t, win, w, h) => {
      // its light, which glows and fades
      const j0 = Math.round(h * 0.18);
      const turn = win == null ? Math.sin(t * 1.4) * 0.5 + 0.5 : 1;
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
          const [x, y] = [i + 0.5 - w / 2, j + 0.5 - j0];
          const near = clamp(1 - Math.hypot(x, y) / (h * 0.09));
          pic.put(i, j, 0, LIGHT, steps(near * (0.4 + turn * 0.6), i, j));
          if (win == null) continue;
          // its beams, which go round
          const beam = Math.cos(win * 3.2) * w * 0.6;
          const along = beam && x / beam;
          if (Math.abs(along) < 1 && Math.abs(y) < 1 + Math.abs(x) * 0.16)
            pic.put(i, j, 0, LIGHT, steps((1 - Math.abs(along)) * 0.8 * swell(win, 0, 0.3, 3.5, 3.9), i, j));
        }
    }
  ),
  drinks: byItself(
    (s, w, h) => drinksMachine(s, closeUp(w, h, 0, 6, h / 2.1, h * 0.95, 0.75), -0.48, 6),
    (pic, t, win, w, h) => {
      // the light behind its drinks; for its win it runs along them
      const one = h / 2.1;
      for (let j = Math.floor(h * 0.95 - 1.66 * one); j < h * 0.95 - 0.94 * one; j++)
        for (let i = Math.floor(w / 2 - 0.34 * one); i < w / 2 + 0.34 * one; i++) {
          const [x, y] = [(i - w / 2) / one + 0.34, (h * 0.95 - j) / one - 0.94];
          const n = Math.floor(x / 0.114) + 6 * Math.floor(3 - y / 0.246);
          const lit = win == null ? 0 : clamp(1 - Math.abs(((win * 11) % 24) - n) / 3);
          pic.put(i, j, 0, [255, 255, 230], steps(lit * 0.85, i, j));
        }
      // and the lamp by its slot blinks
      if (win != null ? Math.floor(win * 6) % 2 : Math.floor(t) % 2)
        pic.put(Math.round(w / 2 + 0.24 * one), Math.round(h * 0.95 - 0.78 * one), 0, LIGHT);
    }
  ),
  // along the track
  tunnel: from((w, h) => ({
    far: unit(w, h) * 2.5,
    line: Math.round(h * 0.62),
    mid: w * 0.6,
    eye: { x: -0.6, y: 1.6 },
  })),
  gull: {
    /** It sits on its post; for its win it flies up, round and back. */
    play(w, h) {
      const pic = onNothing(w, h);
      const top = Math.round(h * 0.66);
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        pic.clear();
        for (let j = top; j < h; j++)
          for (let i = -2; i < 2; i++)
            pic.put(Math.round(w / 2) + i, j, 0, shade(PLANKS, j === top ? 1 : i < 0 ? 0.7 : 0.4, i, j, 0.5));
        const s = t % 9;
        if (win == null || win < 0.3 || win > 3.6)
          drawGull(pic, GULL.sit[s < 4 ? 0 : s < 7 ? 1 : 2], w / 2 + 0.5, top - 3, 0);
        else {
          const p = (win - 0.3) / 3.3;
          const a = eased(p) * Math.PI * 2;
          drawGull(
            pic,
            GULL.big[[0, 1, 2, 1][Math.floor(win * 11) % 4]],
            w / 2 - Math.sin(a) * w * 0.27,
            top - 4 - (1 - Math.cos(a)) * h * 0.24,
            0,
            p > 0.25 && p < 0.75
          );
        }
        pic.show(ctx);
      };
    },
  },
  yellow: byItself((s, w, h) => flowerPot(s, closeUp(w, h, 0, 5, h / 1.25, h * 0.94, 0.5), 0, 5, 0)),
  blue: byItself((s, w, h) => flowerPot(s, closeUp(w, h, 0, 5, h / 1.25, h * 0.94, 0.5), 0, 5, 1)),
  clouds: {
    /** Far ones and near ones. */
    paint: (w, h) => skies(stationView(w, h, { line: h })),
    /** They drift over the sky. */
    play(w, h, [far, near]) {
      const pic = picture(w, h);
      const sky = daySky(stationView(w, h, { line: h }), null, SKY, [
        { pic: far, speed: 1, from: 60 },
        { pic: near, speed: 2.4, from: 30 },
      ]);
      /** Draw it for a moment. */
      return (ctx, t) => {
        sky(pic.dots, t);
        pic.show(ctx);
      };
    },
  },
  boat: {
    /** It rocks on a patch of sea. */
    play(w, h) {
      const v = stationView(w, h, { far: h * 2, line: Math.round(h * 0.6), mid: w / 2 });
      const pic = onNothing(w, h);
      /** Draw it for a moment. */
      return (ctx, t) => {
        pic.clear();
        for (let j = v.line; j < h; j++) {
          const z = ((v.eye.y - WATER) * v.far) / (j + 0.5 - v.line);
          const wide = w * 0.47 * Math.sqrt(clamp(1 - ((j - v.line - h * 0.12) / (h * 0.24)) ** 2));
          for (let i = Math.ceil(w / 2 - wide); i < w / 2 + wide; i++)
            pic.put(i, j, 0, seaAt(v, i, j, z, Math.floor(t * 4) / 4));
        }
        for (let n = 0; n < 5; n++)
          if (Math.sin(t * 2 + n * 2.3) > 0.4)
            pic.put(Math.round(w * (0.2 + n * 0.15)), v.line + 2 + ((n * 3) % 5), 0, SEA[6]);
        const [left, top] = [
          Math.round(w / 2 - 7 + Math.sin(t * 0.7) * 1.4),
          v.line + 3 - BOAT.length + Math.round(Math.sin(t * 1.3) * 0.6),
        ];
        BOAT.forEach((row, y) =>
          [...row].forEach((what, x) => what !== '.' && pic.put(left + x, top + y, 0, PAINTS[what]))
        );
        pic.show(ctx);
      };
    },
  },
  sign: byItself((s, w, h) => sign(s, closeUp(w, h, 1.9, 20.4, h / 2.2, h * 0.98))),
};
// The boat in rows of dots: w and s its sails, and their shaded side; m its mast, r its hull, d the shade under it.
const BOAT = [
  '.......m......',
  '......wm......',
  '......wms.....',
  '.....wwmss....',
  '.....wwmss....',
  '....wwwmsss...',
  '...wwwwmsss...',
  '...wwwwmssss..',
  '..wwwwwmssss..',
  '.......m......',
  'cccccccccccccc',
  '.rrrrrrrrrrrr.',
  '..rrrrrrrrrr..',
  '...dddddddd...',
];
const PAINTS = { w: CREAM[4], s: CREAM[2], m: [97, 74, 62], c: CREAM[3], r: RED[2], d: RED[0] };
const PLANKS = colours('#46362f #614a3e #80634f #a08064 #bf9f7e #dabf9d');
const ROCK = colours('#737f88 #8d979b #a7aeac #bfc2ba #d5d5c9 #e7e5d8');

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
/** SVG drawn in its own units, put at (x, y) and scaled by s (sx, sy to stretch or flip). */
const put = (inner, x, y, sx, sy = sx) =>
  `<g transform="translate(${fx(x)} ${fx(y)}) scale(${+sx.toFixed(4)} ${+sy.toFixed(4)})">${inner}</g>`;

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="seaside-station ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- showing them ----------------
// Every picture here is painted by the code above, a few hundred dots across at most, and shown
// big. That's done once, in a worker (a thread of its own, running this same file), so the page
// never waits for it. An element of this file's own, <seaside-station-view>, then plays it for as long as it's
// on a page: a dozen times a second it puts together the pictures that were painted, and draws
// smoke, sparks and the like dot by dot. It rests while it's out of sight.

/** The HTML for something in SHOWS, `w` x `h` px, each of its dots `dot` px big. */
function view(what, w, h, dot) {
  const [across, down] = [Math.ceil(w / dot), Math.ceil(h / dot)];
  return `<seaside-station-view data-shows="${what}" data-across="${across}" data-down="${down}" data-place="${fx(w)} ${fx(h)} ${dot}" style="left:${fx((w - across * dot) / 2)}px;width:${across * dot}px;height:${down * dot}px"></seaside-station-view>`;
}
/** One thing from the scene, `size` px across. */
const model = (what, size) => box(size, size, view(what, size, size, clamp(Math.round(size / 90), 2, 6)));
/** Something that fills a box of `w` x `h` px, painted about `rows` dots high. */
const filling = (what, w, h, rows = LINES) =>
  box(w, h, view(what, w, h, clamp(Math.round(h / rows), 2, 8)), 'seaside-station-cut');

/** A painted picture, as a canvas. */
const canvasOf = ({ w, h, dots }) => sketch(w, h, (ctx) => ctx.putImageData(new ImageData(dots, w, h), 0, 0));

const waiting = new Map(); // what's to be painted: its number -> { what, w, h, place, done }
let asked = 0; // how many things have been, so far
let busy = 0; // the number of the one that's being painted
let worker = null; // the thread that paints them, while there are any
let alone = false; // has it failed? Then they're painted on the page, a picture at a time
let idle = 0; // the timer that ends it

/** Have the pictures of something in SHOWS painted, w by h dots, and given to done(pics). Returns a function that calls it off. */
function havePainted(what, w, h, place, done) {
  if (!SHOWS[what].paint) {
    done([]);
    return () => {}; // (there's nothing to call off)
  }
  const n = ++asked;
  waiting.set(n, { what, w, h, place, done });
  paintNext();
  return () => waiting.delete(n); // (it's passed over, if it isn't being painted yet)
}
/** Start painting the next thing, if none is being painted. */
function paintNext() {
  if (busy) return;
  clearTimeout(idle);
  const [first] = waiting;
  if (!first) {
    idle = setTimeout(endWorker, 4000); // (its thread and memory are given back)
    return;
  }
  const [n, { what, w, h, place }] = first;
  busy = n;
  if (!worker && !alone)
    try {
      worker = new Worker(import.meta.url, { type: 'module' });
      worker.onmessage = ({ data }) => painted(data.n, data.pics); // (it has painted something)
      worker.onerror = noWorker; // (it couldn't be loaded, or doesn't know modules)
    } catch {
      alone = true; // (no workers here, or this file is from another site)
    }
  if (worker) worker.postMessage({ n, what, w, h, place });
  else paintHere(n, what, w, h, place);
}
/** Something has been painted: give it to whoever still wants it, and go on. */
function painted(n, pics) {
  const job = waiting.get(n);
  waiting.delete(n);
  busy = 0;
  job?.done(pics);
  paintNext();
}
/** End the worker. */
function endWorker() {
  worker?.terminate();
  worker = null;
}
/** Do without a worker from now on. */
function noWorker() {
  endWorker();
  alone = true;
  busy = 0;
  paintNext();
}
/** Paint something on the page, with a pause after each picture. */
async function paintHere(n, what, w, h, place) {
  const pics = [];
  for (const pic of SHOWS[what].paint(w, h, place)) {
    pics.push(pic);
    await new Promise((on) => setTimeout(on));
    if (!waiting.has(n)) break; // (it isn't wanted any more)
  }
  painted(n, pics);
}

const live = new Set(); // the views that are being played
let clock = 0; // the timer of the next picture
/** Draw each view for now, and see to the next time: sooner while a win plays. */
function tick() {
  let quick = false;
  for (const one of live) quick = one.step(performance.now()) || quick;
  clock = live.size ? setTimeout(tick, 1000 / (quick ? 24 : 12)) : 0;
}

if (typeof customElements !== 'undefined' && !customElements.get('seaside-station-view'))
  customElements.define(
    'seaside-station-view',
    class extends HTMLElement {
      /** It's on a page: have what it shows painted, then play it. */
      connectedCallback() {
        const { shows, across, down } = this.dataset;
        const canvas = sketch(+across, +down, (ctx) => (this.ctx = ctx));
        this.replaceChildren(canvas);
        const [W, H, dot] = this.dataset.place.split(' ').map(Number);
        // (when it's painted: show it, and have it played)
        this.callOff = havePainted(shows, +across, +down, { W, H, dot }, (pics) => {
          this.draw = SHOWS[shows].play(+across, +down, pics);
          this.draw(this.ctx, 1, null);
          this.classList.add('seaside-station-on');
          if (still()) return; // (it stays as it is)
          this.began = performance.now();
          this.eye = new IntersectionObserver((seen) => (this.inSight = seen.at(-1).isIntersecting));
          this.eye.observe(this);
          live.add(this);
          if (!clock) tick();
        });
      }
      /** It's gone: stop. */
      disconnectedCallback() {
        this.callOff?.();
        this.eye?.disconnect();
        live.delete(this);
      }
      /** Draw what it shows at this moment, if it can be seen. Returns whether its win is playing. */
      step(now) {
        const win = 'win' in this.dataset ? (now - this.dataset.win) / WIN_MS : null;
        if (win > 1) delete this.dataset.win;
        const hidden = document.hidden || getComputedStyle(this).visibility === 'hidden';
        if (this.inSight && !hidden)
          this.draw(this.ctx, (now - this.began) / 1000 + 1, win > 1 ? null : win && (win * WIN_MS) / 1000);
        return win != null;
      }
      /** Play its win. Returns whether it started. */
      celebrate() {
        if (!live.has(this) || 'win' in this.dataset) return false;
        this.dataset.win = performance.now();
        clearTimeout(clock);
        tick();
        return true;
      }
    }
  );

// In the worker, this file paints what it's asked for.
if (typeof WorkerGlobalScope !== 'undefined' && globalThis instanceof WorkerGlobalScope)
  /** Paint the pictures of `what` at w by h dots, and send them back as the n-th answer. */
  globalThis.onmessage = ({ data: { n, what, w, h, place } }) => {
    // (all of each, but for how far off its dots are, which only the painter needs)
    const pics = Array.from(SHOWS[what].paint(w, h, place), ({ far, ...pic }) => pic);
    postMessage({ n, pics }, [...new Set(pics.map(({ dots }) => dots.buffer))]); // (two can have the same dots)
  };

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#cfeaf4, #83c9ee)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'train', name: { en: 'Little train', es: 'Trenecito' }, draw: (s) => train(s), win },
  {
    id: 'gulls',
    name: { en: 'Gulls over the sea', es: 'Gaviotas sobre el mar' },
    fills: true,
    wide: true,
    draw: (w, h) => gulls(w, h),
    win,
  },
  { id: 'cat', name: { en: 'Cat on the bench', es: 'Gato en el banco' }, draw: (s) => cat(s), win },
  { id: 'lighthouse', name: { en: 'Lighthouse', es: 'Faro' }, draw: (s) => lighthouseOnRocks(s), win },
  {
    id: 'tunnel',
    name: { en: 'Train tunnel', es: 'Túnel del tren' },
    fills: true,
    wide: true,
    draw: (w, h) => tunnelMouth(w, h),
    win,
  },
  { id: 'drinks', name: { en: 'Drinks machine', es: 'Máquina de bebidas' }, draw: (s) => drinks(s), win },
  { id: 'gull', name: { en: 'Gull', es: 'Gaviota' }, draw: (s) => gull(s), win },
  {
    id: 'shelter',
    name: { en: 'Station shelter', es: 'Caseta de la estación' },
    fills: true,
    wide: true,
    draw: (w, h) => shelter(w, h),
    win,
  },
  { id: 'flowers', name: { en: 'Flower pot', es: 'Maceta con flores' }, draw: (s) => flowers(s) },
  { id: 'boat', name: { en: 'Sailboat', es: 'Velero' }, draw: (s) => boat(s) },
  {
    id: 'clouds',
    name: { en: 'Summer clouds', es: 'Nubes de verano' },
    fills: true,
    wide: true,
    draw: (w, h) => clouds(w, h),
  },
  { id: 'sign', name: { en: 'Station sign', es: 'Letrero de la estación' }, draw: (s) => stationSign(s) },
];
