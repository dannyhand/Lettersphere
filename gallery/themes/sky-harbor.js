/*! Sky Harbor, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A harbor high up in the sky, just after sunset, in pixel art: you're standing
// on a pier over a sea of clouds. Islands float there, with a town, a
// lighthouse and a windmill on them, and airships come and go. It's painted dot
// by dot, by a script, on small canvases.
//
// To use it in a project of your own, copy this file and sky-harbor.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="sky-harbor.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, airship } from './sky-harbor.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = airship(240); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, airship, town, windmill, lighthouse, friends,
// hedgehog, ship, clouds, fleet, pierLamp.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. (Put on a page, it's painted and then played: see <sky-harbor-view> below.) */
export const background = (W, H) =>
  `<div class="sky-harbor sky-harbor-scene" style="width:${fx(W)}px;height:${fx(H)}px">${view('scene', W, H, clamp(Math.round(H / LINES), 2, 8))}</div>`;

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. Every lamp comes
 * on, the balloons glow, and a whole fleet rises out of the clouds and sets
 * off, while those on the pier jump up and wave.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  return place.querySelector('sky-harbor-view')?.celebrate() ?? false;
}

const WIN_MS = 4000;

/** Does the device, or the page, ask for less motion? */
const still = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches || !!document.querySelector('.reduce-motion');

// ---------------- one thing at a time ----------------

/** The big airship with its crew of three, `size` px across. Its own win: its lamps come on, its balloon glows, and the crew wave. */
export const airship = (size) => model('airship', size);
/** The town on its island, over the clouds, filling a box of `w` x `h` px. Its own win: all its lights come on, and airships sail by. */
export const town = (w, h) => filling('town', w, h, 130);
/** A small island with a windmill and a tree in blossom, floating, `size` px across. Its own win: its lights come on. */
export const windmill = (size) => model('windmill', size);
/** The lighthouse on its island, `size` px across: its two beams go round. */
export const lighthouse = (size) => model('lighthouse', size);
/** A fox and a rabbit at the end of the pier, looking at the ships, filling a box of `w` x `h` px. Their own win: they jump up and wave. */
export const friends = (w, h) => filling('friends', w, h, 110);
/** A hedgehog with goggles, on its trunk, `size` px across. Its own win: it waves a flag. */
export const hedgehog = (size) => model('hedgehog', size);
/** A small airship by itself, `size` px across, its propellers going. which: 'pink', 'teal', 'gold' or 'plum'. Its own win: it lights up, goes off, and comes round again. */
export const ship = (size, which = 'pink') => model(which, size);
/** The sea of clouds under the stars, filling a box of `w` x `h` px. Its own win: airships rise out of it. */
export const clouds = (w, h) => filling('clouds', w, h, 120);
/** Airships of all kinds that sail by at dusk, filling a box of `w` x `h` px. Its own win: they light up. */
export const fleet = (w, h) => filling('fleet', w, h, 120);
/** A lamp on a post of the pier, filling a box of `w` x `h` px. */
export const pierLamp = (w, h) => filling('lamp', w, h, 100);

// ---------------- how they're drawn ----------------

// each from dark to light, as they are at dusk
const CANVAS = {
  cream: colours('#4f4788 #7b70ae #b0a2c8 #dccdd8 #f8ebdc'),
  indigo: colours('#1f1a5c #322c82 #4b45aa #6d69cc #9a95e6'),
  rose: colours('#4a2162 #7c377f #b05794 #d984a4 #f4b8b6'),
  teal: colours('#153c60 #21647f #389894 #6cc3b2 #b4e6ca'),
  gold: colours('#5c3256 #935250 #cb8346 #efb559 #fce09a'),
  plum: colours('#2c1753 #482578 #6d3d9c #9764bc #c597da'),
};

const PLANKS = colours('#2b1a44 #47305c #6d4a66 #9a6b6c #c99878 #ecc79a');

const LAMPS = colours('#f08a46 #ffb95e #ffdd93 #fff6d8');

const BRASS = colours('#4a2c5c #8a5060 #cc8c54 #f4cc84');

// the same canvas with a lamp in the balloon: from its far ends to right over the lamp
const ALIGHT = {
  cream: colours('#d98a54 #f5b56a #ffd88c #ffeeb8 #fffbe2'),
  indigo: colours('#4636a6 #6250d2 #8a72f0 #b598ff #dcc4ff'),
  rose: colours('#a83a78 #d9568a #ff7f92 #ffa89c #ffd2b8'),
  teal: colours('#1a7f92 #2cb0aa #5fdcbc #9ff5cf #d8ffe2'),
  gold: colours('#c0622c #ec8a34 #ffb04a #ffd06c #fff0a8'),
  plum: colours('#6a2c9c #9246c8 #ba6ce8 #dc9aff #f6ccff'),
};

const ROPE = [
  [92, 78, 128],
  [150, 112, 120],
];

const PANE = [
  [255, 196, 112],
  [255, 240, 196],
];

const PEACH = [255, 190, 160];

const SKYLIGHT = unit([-0.5, 0.78, -0.5]);

const GLOW = unit([0.82, 0.02, 0.55]);

const CLOUDS = [0, -1, 0];

/** The colour of something that faces `n` (in the scene), in the light of dusk. more: lighter than its light says. rim: how much of the sunset's light it takes. */
function atDusk(list, n, i, j, more = 0, rim = 1) {
  const v = lightOn(n, [[SKYLIGHT, 0.68], [CLOUDS, 0.16]], 0.1) + more; // prettier-ignore
  const edge = clamp(dot(n, GLOW) * 1.9 - 0.42) * rim;
  const c = shade(list, v, i, j, 0.85);
  return edge > 0 ? mix(c, PEACH, steps(edge * 0.85, i, j)) : c;
}

/**
 * The kinds of ship. nose and tail: how far its balloon reaches from its thickest part; round: how thick it is (half);
 * hull: [half its length, half its width, its depth], drop: how far its rail is below the balloon; at: how far its hull is ahead
 * of the thickest part; cabin: [from, to, high] along the hull; gores: how many strips its balloon has;
 * windows: how far apart its portholes are; engine: how far back along the hull its two engines are, and how big.
 */
const KINDS = {
  clipper: { nose: 9.5, tail: 12.5, round: 4.5, hull: [5, 1.45, 1.7], at: -0.6, drop: 1.9, cabin: [-4.1, -1.7, 1.5], gores: 16, windows: 1.15, engine: [-1.6, 1.15] }, // prettier-ignore
  tub: { nose: 5.4, tail: 6.6, round: 4.3, hull: [2.9, 1.3, 1.5], at: 0, drop: 1.5, cabin: [-1.9, 0.1, 1.4], gores: 12, windows: 1.2, engine: [-1, 0.95] }, // prettier-ignore
  liner: { nose: 13, tail: 16, round: 3.7, hull: [8, 1.3, 1.6], at: 0.8, drop: 1.1, cabin: [-5.4, 3.6, 1.35], gores: 14, windows: 1, engine: [-4, 1.05] }, // prettier-ignore
};

/** How far a point of a ship is from each of its parts at least: its balloon, its fins, its hull, its cabin, the cabin's roof, and its engines. */
function partsOf(k, x, y, z) {
  const { nose, tail, round, hull, at, drop, cabin } = k;
  const balloon = egg(x, y, z, x > 0 ? nose : tail, round, round);
  // four fins at its tail: thin plates, each with a slanting front and a slanting back
  const back = -x / tail;
  /** One that stands up by r, and is thin across `thin`. */
  const fin = (r, thin) =>
    Math.max(
      Math.abs(thin) - 0.1,
      (r - round * 1.16 + (back - 0.9) * round * 0.5) * 0.9,
      (r / round - (back - 0.44) * 2.3) * round * 0.38,
      (back - 1.02 - (r / round) * 0.07) * tail,
      -r
    );
  const fins = Math.min(fin(Math.abs(y), z), fin(Math.abs(z), y));
  // its hull: a boat, fullest at its rail, with its ends turned up
  const [a, b, deep] = hull;
  const u = (x - at) / a;
  const rail = -round - drop + 0.42 * u * u * u * u + (u > 0 ? 0.35 * u * u * u : 0);
  const up = clamp((y - rail + deep) / deep);
  const wide = b * Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 2.4)) * (0.42 + 0.58 * Math.sqrt(up));
  const foot = rail - deep * (1 - 0.55 * u * u);
  const boat = Math.max(Math.abs(z) - wide, y - rail, foot - y, (Math.abs(u) - 1) * a) * 0.62;
  const [from, to, high] = cabin;
  const floor = -round - drop - 0.1;
  const room = Math.max(Math.abs(x - at - (from + to) / 2) - (to - from) / 2, Math.abs(z) - b * 0.7, Math.abs(y - floor - high / 2) - high / 2); // prettier-ignore
  const roof = Math.max(Math.abs(x - at - (from + to) / 2) - (to - from) / 2 - 0.22, Math.abs(z) - b * 0.86, Math.abs(y - floor - high) - 0.13); // prettier-ignore
  // an engine on each side of the hull, on an arm
  const { side, high: ey, x: ex, size } = engineOf(k);
  const engines = egg(x - ex, y - ey, Math.abs(z) - side, size * 0.95, size * 0.4, size * 0.4);
  const arms = Math.max(Math.hypot(x - ex, y - ey) - 0.13, Math.abs(z) - side);
  return [balloon, fins, boat, room, roof, Math.min(engines, arms)];
}

/** Where a kind of ship has its engines: how far along, how high, how far out to each side, and how big they are. */
const engineOf = ({ engine: [back, size], hull, at, round, drop }) => ({
  x: at + back,
  high: -round - drop - hull[2] * 0.32,
  side: hull[1] + size * 1.05,
  size,
});

/** The look of a balloon at a point of it: canvas in strips, in the colours of `ship`, with hoops and a band round it. Gives its colours without and with the lamp in it. */
function canvasAt(k, ship, frame, [x, y, z], n, i, j, one) {
  const round = Math.atan2(z, y) / (Math.PI * 2) + 0.5; // once round it: 0.5 is its top
  const strip = round * k.gores;
  const u = strip - Math.floor(strip);
  const along = x > 0 ? x / k.nose : x / k.tail;
  const which = Math.floor(strip) % k.gores;
  // (each strip is a little fuller in its middle)
  const puff = (u - 0.5) * 0.5;
  const side = unit([0, -z, y]);
  const way = frame.out(unit([n[0], n[1] + side[1] * puff, n[2] + side[2] * puff]));
  const low = Math.abs(round - 0.5) * 2; // 0 at its top, 1 underneath
  let name = ship.canvas[which % ship.canvas.length];
  if (ship.belt && Math.abs(low - 0.47) < 0.075) name = ship.belt;
  if (along > 0.86 || along < -0.9) name = ship.trim;
  const c = atDusk(CANVAS[name], way, i, j, 0.02);
  const seam = one > 3 && (u < 0.5 / (one * 1.4) || Math.abs(Math.abs(along) - 0.5) < 0.35 / (one * k.nose));
  // (the lamp is over the hull, so that's where it's brightest)
  const glow = clamp(0.28 + low * 0.62 - along * along * 0.55 + Math.abs(u - 0.5) * -0.3);
  const lit = shade(ALIGHT[name], glow, i, j, 0.9);
  return seam ? [mix(c, CANVAS.indigo[0], 0.35), mix(lit, ALIGHT[name][0], 0.45)] : [c, lit];
}

/** The look of a hull at a point of it: planks, a rail, portholes, and a deck if we see it from above. */
function hullAt(k, ship, frame, [x, y], n, i, j, one) {
  const way = frame.out(n);
  const [a, , deep] = k.hull;
  const top = -k.round - k.drop;
  const down = top - y;
  const u = (x - k.at) / a;
  if (n[1] > 0.75) {
    const plank = one > 4 && Math.abs(((x * 1.6 + 40) % 1) - 0.5) > 0.44;
    return [atDusk(PLANKS, way, i, j, plank ? -0.16 : 0.04), mix(shade(PLANKS, 0.8, i, j), LAMPS[1], 0.25)];
  }
  const rim = down + 0.42 * u ** 4 + (u > 0 ? 0.35 * u ** 3 : 0) < 0.3;
  if (rim) return [atDusk(CANVAS[ship.trim], way, i, j, 0.1), mix(CANVAS[ship.trim][3], LAMPS[1], 0.3)];
  const hole = ((x - k.at + 30) % k.windows) - k.windows / 2;
  const size = Math.max(0.2, 0.55 / one);
  if (Math.abs(u) < 0.72 && Math.hypot(hole, down - deep * 0.42) < size) return PANE;
  const plank = one > 4 ? (Math.floor(down * 3.2) % 2 ? 0.05 : -0.05) : 0;
  const c = atDusk(PLANKS, way, i, j, plank);
  return [c, mix(c, LAMPS[0], 0.22)];
}

/** The look of a cabin: boards, and windows all round it. */
function cabinAt(k, ship, frame, [x, y, z], n, i, j) {
  const [from, to, high] = k.cabin;
  const up = (y + k.round + k.drop + 0.1) / high;
  const along = Math.abs(n[2]) > 0.5 ? x - k.at - from : z + 1;
  const wide = Math.abs(n[2]) > 0.5 ? to - from : 2;
  const many = Math.max(1, Math.round(wide / 0.85));
  const u = ((along / wide) * many) % 1;
  if (up > 0.38 && up < 0.82 && u > 0.2 && u < 0.8 && Math.abs(n[1]) < 0.5) return PANE;
  const c = atDusk(PLANKS, frame.out(n), i, j, 0.1);
  return [c, mix(c, LAMPS[0], 0.25)];
}

/**
 * Paint a ship. ship: { kind, at: [x, y, z] of its balloon's middle, yaw, tilt, size, canvas: the colours of its strips (of
 * CANVAS), in turn, belt: of a band along it (or null), trim: of its fins and its rail }.
 */
function paintShip(s, v, ship, what = 1) {
  const k = KINDS[ship.kind];
  const size = ship.size ?? 1;
  const frame = turned(ship.yaw ?? 0, ship.tilt ?? 0);
  const one = (v.far / ship.at[2]) * size; // dots to a metre of it
  const reach = Math.max(k.nose, k.tail * 1.1, k.round + k.drop + k.hull[2] + 3) * size;
  carve(
    s,
    v,
    { at: ship.at, frame, reach },
    what,
    (x, y, z) => Math.min(...partsOf(k, x / size, y / size, z / size)) * size,
    // (its colours: by the part of it that's nearest)
    (p, n, i, j) => {
      const q = p.map((c) => c / size);
      const parts = partsOf(k, ...q);
      const which = parts.indexOf(Math.min(...parts));
      if (which === 0) return canvasAt(k, ship, frame, q, n, i, j, one);
      if (which === 1) {
        const rib = one > 3 && Math.abs(((q[0] * 0.8 + 40) % 1) - 0.5) > 0.42;
        const c = atDusk(CANVAS[ship.trim], frame.out(n), i, j, rib ? -0.2 : 0);
        return [c, mix(c, LAMPS[1], 0.3)];
      }
      if (which === 2) return hullAt(k, ship, frame, q, n, i, j, one);
      if (which === 3) return cabinAt(k, ship, frame, q, n, i, j);
      if (which === 5) {
        const c = atDusk(BRASS, frame.out(n), i, j, 0.06);
        return [c, mix(c, LAMPS[1], 0.3)];
      }
      const c = atDusk(CANVAS[ship.trim], frame.out(n), i, j, 0.08);
      return [c, mix(c, LAMPS[1], 0.25)];
    }
  );
  // the ropes that the hull hangs by: from both sides of the balloon to both sides of the rail
  /** A place of its own, as the scene has it. */
  const place = (p) => frame.out(p.map((c) => c * size)).map((c, n) => c + ship.at[n]);
  const [a, b] = k.hull;
  for (const side of [1, -1])
    for (let n = 0; n <= 4; n++) {
      const u = (n / 4) * 1.7 - 0.85;
      const x = k.at + u * a;
      const wide = b * Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 2.4));
      const x1 = x * 1.25;
      const r = k.round * Math.sqrt(Math.max(0, 1 - (x1 / (x1 > 0 ? k.nose : k.tail)) ** 2));
      cord(s, v, place([x, -k.round - k.drop, side * wide]), place([x1, -r * 0.86, side * r * 0.5]), what, ROPE); // prettier-ignore
    }
  return { place, one, k };
}

/** What a metre of a ship's own is, in dots, at a place p of it: { to: its column and row, z: how far off, up, across and on: each [columns, rows] }. */
function spot(v, place, p) {
  const at = place(p);
  const to = [v.sx(at[0], at[2]), v.sy(at[1], at[2])];
  /** What a metre of its own that way is, in dots. */
  const metre = (d) => {
    const q = place(p.map((c, n) => c + d[n]));
    return [v.sx(q[0], q[2]) - to[0], v.sy(q[1], q[2]) - to[1]];
  };
  return { to, z: at[2], up: metre([0, 1, 0]), across: metre([0, 0, 1]), on: metre([1, 0, 0]) };
}

/** Where the propeller of a ship's near engine is, as `spot` has it, and how long its blades are (long, in metres). */
function propOf(v, place, k) {
  const { x, high, side, size } = engineOf(k);
  // (the engine on our side: the nearer one of the two)
  const near = place([x, high, -side])[2] < place([x, high, side])[2] ? -side : side;
  return { ...spot(v, place, [x - size * 1.02, high, near]), long: size * 1.25 };
}

/** A row of clouds made ready: for each of its rows of dots, are there clouds all along it? */
function rowReady({ w, h, dots }, top) {
  const now = new Uint32Array(dots.buffer, dots.byteOffset, dots.length / 4);
  const full = [];
  for (let j = 0; j < h; j++) full.push(now.subarray(j * w, (j + 1) * w).every(Boolean));
  return { h, now, full, top };
}

/** Put a row of clouds on a picture (all: its dots as whole numbers), `on` dots along. */
function putRow(all, w, h, row, on) {
  const from = ((on % DRIFT) + DRIFT) % DRIFT;
  for (let j = Math.max(0, -row.top); j < row.h && row.top + j < h; j++) {
    const there = (row.top + j) * w;
    const own = j * DRIFT;
    if (row.full[j]) {
      // (a whole row of dots at once: it comes round again after DRIFT of them)
      for (let i = 0, at = from; i < w;) {
        const many = Math.min(w - i, DRIFT - at);
        all.set(row.now.subarray(own + at, own + at + many), there + i);
        i += many;
        at = 0;
      }
    } else
      for (let i = 0, at = from; i < w; i++) {
        const c = row.now[own + at];
        if (c) all[there + i] = c;
        if (++at === DRIFT) at = 0;
      }
  }
}

const SPEEDS = [0.25, 0.45, 0.8, 1.4, 2.5, 4.2];

const STAR = colours('#8f86d8 #bdb4ec #f4eeff');

/** The stars of a view: [column, row, how bright (0 to 2), when it twinkles]. */
function starsIn(v) {
  const r = seeded(8);
  // (more of them at the top)
  return Array.from({ length: Math.round((v.w * v.line) / 210) }, () => [
    Math.floor(r() * v.w),
    Math.floor(r() ** 1.5 * v.line * 0.62),
    r() > 0.9 ? 2 : r() > 0.5 ? 1 : 0,
    r() * 40,
  ]);
}

/** Those stars on a picture, twinkling. */
function drawStars(pic, v, stars, t) {
  for (const [i, j, bright, when] of stars) {
    const a = (0.55 + 0.45 * Math.sin(t * (0.7 + (when % 1)) + when)) * clamp(1.15 - j / (v.line * 0.62));
    pic.put(i, j, 0, STAR[bright], steps(a, i, j));
    if (bright === 2 && a > 0.75) for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) pic.put(i + x, j + y, 0, STAR[0], 0.6); // prettier-ignore
  }
}

const MOON = colours('#4a42a4 #574fb2 #c9b8dc #f2e2e4 #fff4e6');

/** The moon, a thin one: it's lit from below, where the sun has gone down; the rest of it can just be seen. */
function drawMoon(pic, v) {
  const [x, y, q] = v.wide ? [v.w * 0.585, v.h * 0.115, v.h * 0.052] : [v.w * 0.84, v.h * 0.075, v.w * 0.072];
  for (let j = Math.floor(y - q); j <= y + q; j++)
    for (let i = Math.floor(x - q); i <= x + q; i++) {
      const [a, b] = [(i + 0.5 - x) / q, (j + 0.5 - y) / q];
      if (a * a + b * b > 1) continue;
      const lit = Math.hypot(a + 0.3, b + 0.42) > 1.02;
      const sea = noise(a * 2.4 + 7, b * 2.4 + 3, 21) > 0.56;
      pic.put(i, j, 0, lit ? MOON[sea ? 3 : 4] : MOON[sea ? 0 : 1], lit ? 1 : 0.6);
    }
  halo(pic, x + q * 0.5, y + q * 0.6, q * 2.6, MOON[2], 0.28);
}

const SPRAY = colours('#8d84d4 #b9b0ea #e0d8f7 #fbf4ff');

/** A waterfall's place in a view: its column, its row, how wide and how long it is in dots. */
function fallIn(v, { at: [x, y, z], rx, rz, deep, falls }) {
  const [a, wide] = falls;
  const z1 = z - rz * Math.sqrt(1 - a * a) * 0.94;
  const one = v.far / z1;
  return {
    i: v.sx(x + a * rx, z1),
    j: v.sy(y + 0.1, z1),
    wide: Math.max(2, wide * one),
    long: deep * 1.5 * one,
  };
}

/** That waterfall on a picture, `down` dots lower than usual: streaks that fall, and turn to mist. */
function drawFall(pic, { i, j, wide, long }, t, down) {
  for (let y = 0; y < long; y++) {
    const u = y / long;
    const q = (wide / 2) * (1 + u * 1.5);
    const sway = Math.sin(t * 0.8 + y * 0.05) * u * 1.6;
    for (let x = Math.floor(i - q + sway); x <= i + q + sway; x++) {
      const side = Math.abs(x + 0.5 - i - sway) / q;
      if (side > 1) continue;
      const streak = noise(x * 0.9 + 9, (y - t * 34 * (0.7 + u * 0.5)) / 5, 13);
      const a = clamp(1.1 - u * 1.15) * (streak > 0.42 ? 0.95 : 0.5) * (1 - side * side * 0.5);
      pic.put(
        x,
        Math.round(j + y + down),
        0,
        SPRAY[streak > 0.66 ? 3 : streak > 0.4 ? 2 : 1],
        steps(a, x, y)
      );
    }
  }
}

const SAIL = colours('#6d64b4 #b7a9d2 #efdfe0');

/** The windmill's sails: four, going round slowly. */
function drawMill(pic, v, mill, t, down) {
  const one = v.far / mill.z;
  const [i0, j0] = [v.sx(mill.x, mill.z), v.sy(mill.y, mill.z) + down];
  const long = mill.long * one;
  for (let n = 0; n < 4; n++) {
    const a = t * 0.45 + (n * Math.PI) / 2;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    for (let q = 0; q <= long; q += 0.5) {
      pic.put(Math.floor(i0 + c * q), Math.floor(j0 + s * q), 0, SAIL[0]);
      if (q > long * 0.22)
        for (let b = 0.8; b < Math.max(1.2, one * 1); b += 0.7)
          pic.put(Math.floor(i0 + c * q - s * b), Math.floor(j0 + s * q + c * b), 0, SAIL[n % 2 ? 1 : 2]);
    }
  }
}

/** The lighthouse's two beams, going round. at: its lamp, [column, row]. */
function drawBeams(pic, [i0, j0], t, far) {
  const a = t * 0.55;
  for (const way of [0, Math.PI]) {
    const across = Math.cos(a + way);
    const towards = -Math.sin(a + way); // (over 0: it points at us)
    const long = Math.abs(across) * far;
    const dir = Math.sign(across);
    for (let n = 1; n < long; n++) {
      const u = n / long;
      const q = 0.6 + u * u * 2 + u * far * 0.07;
      const strong = 0.5 * (1 - u) ** 1.3 * (0.65 + 0.35 * towards);
      const i = Math.round(i0 + dir * n);
      for (let m = -Math.ceil(q); m <= q; m++) {
        const side = Math.abs(m) / q;
        if (side < 1)
          pic.put(
            i,
            Math.round(j0 + m),
            0,
            LAMPS[3],
            steps(strong * (1 - side * side), i, Math.round(j0) + m)
          );
      }
    }
    if (towards > 0.9) halo(pic, i0, j0, 9, LAMPS[3], (towards - 0.9) * 9);
  }
  halo(pic, i0, j0, 5, LAMPS[2], 0.7);
}

/** Smoke from a chimney, [x, y, z]: puffs that rise, drift off to the right and thin out. */
function drawSmoke(pic, v, [x, y, z], t, down, own) {
  const one = v.far / z;
  for (let n = 0; n < 9; n++) {
    const age = (t * 0.16 + n / 9 + own * 0.37) % 1;
    const [i, j] = [v.sx(x + age * age * 5 + Math.sin(age * 7 + own) * 0.25, z), v.sy(y + age * 6, z) + down];
    const q = Math.max(0.7, (0.25 + age * 0.9) * one);
    const a = 0.55 * swell(age, 0, 0.12, 0.35, 1);
    for (let b = Math.floor(j - q); b <= j + q; b++)
      for (let c = Math.floor(i - q); c <= i + q; c++)
        if (Math.hypot(c + 0.5 - i, b + 0.5 - j) < q) pic.put(c, b, 0, SPRAY[1], steps(a, c, b));
  }
}

/** Birds: some that circle the high island, and a few that cross the sky together now and then. */
function drawBirds(pic, v, [x, y, z], t) {
  const one = v.far / z;
  /** One of them, its wings going. */
  const bird = (i, j, n, how) =>
    BIRD[how].forEach((row, b) => [...row].forEach((c, a) => c === 'x' && pic.put(Math.round(i) + a - 2, Math.round(j) + b, 0, INDIGO))); // prettier-ignore
  for (let n = 0; n < 5; n++) {
    const a = t * (0.22 + n * 0.013) + n * 1.9;
    const beat = Math.floor(t * 6 + n * 1.3) % 9;
    bird(v.sx(x, z) + Math.cos(a) * (15 + n * 2) * one, v.sy(y - 3 - n * 1.6 + Math.sin(a * 2 + n) * 1.5, z) + Math.sin(a) * 4 * one, n, beat < 3 ? beat : 1); // prettier-ignore
  }
  const on = ((t + 16) * 7) % (v.w * 2 + 120);
  for (let n = 0; n < 7; n++) {
    const arm = n % 2 ? 1 : -1;
    const k = Math.ceil(n / 2);
    bird(on - 40 - k * 7, v.line * 0.5 + arm * k * 3.2 - on * 0.05 + Math.sin(t + n) * 1.2, n, [0, 1, 2, 1][Math.floor(t * 5 + k * 0.7) % 4]); // prettier-ignore
  }
}

const INDIGO = [44, 36, 112];

const BLADE = [
  [240, 220, 210],
  [70, 50, 110],
];

/** A propeller (see propOf), `down` dots lower and `aside` to the right of where it was. a: how far round it is; fast: is it a blur (0 to 1)? */
function drawPropeller(pic, { to, up, across, long }, aside, down, a, fast) {
  const [i, j] = [to[0] + aside, to[1] + down];
  const big = long * Math.hypot(...up);
  if (big < 1.6) return;
  /** A dot of it, q metres from its middle at an angle. */
  const at = (angle, q, c, strong) => {
    const [cos, sin] = [Math.cos(angle) * q, Math.sin(angle) * q];
    pic.put(Math.floor(i + cos * across[0] + sin * up[0]), Math.floor(j + cos * across[1] + sin * up[1]), 0, c, strong); // prettier-ignore
  };
  if (fast > 0)
    for (let n = 0; n < big * 7; n++) {
      const angle = (n / (big * 7)) * Math.PI * 2;
      at(angle, long, BLADE[0], 0.55 * fast);
      at(angle + a, long * 0.6, BLADE[0], 0.2 * fast);
    }
  for (let n = 0; n < 3; n++) {
    const angle = a + (n / 3) * Math.PI * 2;
    for (let q = 0; q <= big; q += 0.5) {
      at(angle, (q / big) * long, BLADE[0], 1 - fast * 0.5);
      if (big > 5 && q > big * 0.3) at(angle + 0.16, (q / big) * long, BLADE[0], 0.8 - fast * 0.5);
    }
  }
  pic.put(Math.floor(i), Math.floor(j), 0, BLADE[1]);
}

/** A pennant that blows out to the left from [i, j]: `long` dots, `tall` dots at its staff. */
function drawPennant(pic, [i, j], long, tall, t, colour, dark) {
  for (let n = 0; n < long; n++) {
    const u = n / long;
    const wave = Math.sin(t * 5 - n * 0.55) * u * 1.7;
    const half = (tall / 2) * (1 - u);
    for (let m = -Math.round(half); m <= Math.round(half); m++)
      pic.put(
        Math.round(i - n),
        Math.round(j + wave + m),
        0,
        Math.cos(t * 5 - n * 0.55) > 0.1 ? colour : dark
      );
  }
}

/** A rope from p to q (columns and rows), that hangs `sag` dots lower in between. */
function drawRope(pic, p, q, sag, colour) {
  const many = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) * 1.3) + 1;
  for (let n = 0; n <= many; n++) {
    const t = n / many;
    pic.put(Math.round(p[0] + (q[0] - p[0]) * t), Math.round(p[1] + (q[1] - p[1]) * t + sag * 4 * t * (1 - t)), 0, colour); // prettier-ignore
  }
}

/** All about the flagship that the player needs: where its crew stands, its propeller, its flags and its rope are. */
function flagshipIn(v, places) {
  const ship = { ...FLEET[0], ...places.flagship };
  const k = KINDS[ship.kind];
  const frame = turned(ship.yaw, 0);
  /** A place on it, as the scene has it. */
  const place = (p) => frame.out(p).map((c, n) => c + ship.at[n]);
  /** A place on it, as a column and a row. */
  const dot = (p) => {
    const [x, y, z] = place(p);
    return [v.sx(x, z), v.sy(y, z)];
  };
  const [a, b] = k.hull;
  const rail = -k.round - k.drop;
  /** A spot at its rail on our side, u from -1 (its stern) to 1 (its bow). */
  const at = (u) => dot([k.at + u * a, rail + 0.42 * u ** 4 + (u > 0 ? 0.35 * u ** 3 : 0), -b * Math.sqrt(1 - Math.abs(u) ** 2.4) * 0.9]); // prettier-ignore
  return {
    prop: propOf(v, place, k),
    one: v.far / ship.at[2],
    crew: [['bear', -0.1], ['cat', 0.24], ['goose', 0.56]].map(([who, u]) => [who, ...at(u)]), // prettier-ignore
    bow: dot([k.at + a * 0.97, rail + 0.7, 0]),
    staff: spot(v, place, [k.at + a * 0.97, rail + 0.7, 0]).up[1],
    tail: dot([-k.tail * 0.93, k.round * 1.14, 0]),
    cleat: dot([k.at + a * 0.8, rail - 0.9, -b * 0.5]),
  };
}

/** Who looks over its rail: they turn about, blink, and wave in a win. */
function drawCrew(pic, { crew, one }, t, lift, win) {
  for (const [n, [who, i, j]] of crew.entries()) {
    const rows = CREW[who][one > 6 ? 'large' : 'small'][0];
    const hop =
      win != null && win > 0.5 && win < 3.4 ? Math.max(0, Math.round(Math.sin(win * 9 + n * 2) * 1.4)) : 0;
    const flip = Math.sin(t * 0.31 + n * 2.1) > 0.3;
    const blink = (t + n * 1.3) % 4.3 < 0.16;
    const [i0, j0] = [Math.round(i - rows[0].length / 2), Math.round(j) + lift - hop - rows.length];
    // (each row of dots, mirrored if it looks the other way)
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const what = row[flip ? row.length - 1 - x : x];
        if (what !== '.') pic.put(i0 + x, j0 + y, 0, CREW_INK[what === 'k' && blink ? row[1] === 'k' ? 'w' : row[1] : what] ?? CREW_INK.w); // prettier-ignore
      }
    });
  }
}

/** The flagship on a picture (all: its dots as whole numbers), `lift` dots lower than it was painted: with its flags, its propeller and its crew. it: its cut-out; flag: see flagshipIn; on: how far its lamps are on (0 to 1). */
function drawFlagship(pic, all, it, flag, t, lift, win, on) {
  const { one, tail, bow, staff } = flag;
  drawPennant(pic, [tail[0], tail[1] + lift], one * 1.9, one * 0.5, t, CREW_INK.y, CREW_INK.o);
  putOn(all, pic.w, pic.h, it, 0, lift, on);
  drawPropeller(pic, flag.prop, 0, lift, t * 1.3, on);
  drawCrew(pic, flag, t, lift, win);
  for (let n = 0; n < -staff * 1.9; n++)
    pic.put(Math.round(bow[0]), Math.round(bow[1]) + lift - n, 0, CREW_INK.b); // (a flag at its bow, on a staff)
  drawPennant(pic, [bow[0] - 1, bow[1] + lift + staff * 1.6], one * 1.5, one * 0.55, t + 2, CREW_INK.p, CREW_INK.o); // prettier-ignore
}

/** The fox and the rabbit at the end of the pier: they watch the ships, and look at each other; in a win they jump up and wave. */
function drawPair(pic, v, t, win) {
  const z = PIER.end - 0.45;
  const one = v.far / z;
  const foot = Math.round(v.sy(0, z)) + 1;
  const up = win != null && win > 0.45 && win < 3.6 ? 1 : 0;
  const hop = up ? Math.round(Math.max(0, Math.sin(win * 8)) * one * 0.07) : 0;
  /** Something that goes from -1 to 1 and back, in a few steps. */
  const sway = (secs, when) => Math.round(Math.sin((t / secs) * 6.283 + when) * 3) / 3;
  const s = t % 19;
  const [a, b] = [s > 5 && s < 9.5 ? 1 : 0, (s > 6 && s < 11) || (s > 15 && s < 16.5) ? -1 : 0];
  const breath = Math.sin(t * 1.7) > 0 ? 1 : 0;
  /** How high an arm that waves is, in a win: 1 or -0.6 (0: it doesn't). when: so that the two don't wave at once. */
  const wave = (when) => (up ? (Math.sin(win * 11 + when) > 0 ? 1 : -0.6) : 0);
  const fox = foxSits(Math.round(one * 0.98), up ? 0 : a, sway(5, 0), up, wave(0), breath);
  const rabbit = rabbitSits(Math.round(one * 0.94), up ? 0 : b, !up && t % 13 < 2.4 ? 1 : 0, up, wave(2), 1 - breath); // prettier-ignore
  putBeast(pic, fox, Math.round(v.sx(-0.86, z)), foot - hop);
  putBeast(pic, rabbit, Math.round(v.sx(0.18, z)), foot - (up ? Math.round(Math.max(0, Math.sin(win * 8 + 1.7)) * one * 0.09) : 0)); // prettier-ignore
}

/** The hedgehog on its trunk, near us: it looks at one ship and then another, and in a win it waves its flag at them. */
function drawTraveller(pic, v, t, win) {
  const [x, z] = luggageIn(v);
  const one = v.far / (z + 0.1);
  const up = win != null && win > 0.5 && win < 3.7;
  const flag = up ? (Math.sin(win * 13) > 0 ? 1 : -1) : 0;
  const hop = up ? Math.round(Math.max(0, Math.sin(win * 8 + 0.6)) * one * 0.04) : 0;
  const dots = hedgehogSits(Math.round(one * 0.36), up || t % 11 > 5 ? 1 : 0, flag, Math.sin(t * 1.9) > 0 ? 1 : 0, (t + 1.1) % 4.1 < 0.16); // prettier-ignore
  putBeast(pic, dots, Math.round(v.sx(x + 0.05, z + 0.1)), Math.round(v.sy(TRUNK.tall, z + 0.1)) - hop);
}

/**
 * The ships that rise out of the clouds in a win: which of the cut-outs (SAILING), in front of which row of clouds, from which column (in parts of the
 * window), when, how far up (in parts of the sky) and how fast (in parts of the window, a second).
 */
const RISING = {
  wide: [
    { n: 2, row: 2, from: 0.3, when: 0.45, up: 0.62, fast: 0.075 },
    { n: 8, row: 1, from: 0.72, when: 0.5, up: 0.5, fast: 0.04 },
    { n: 5, row: 2, from: 0.56, when: 0.7, up: 0.78, fast: 0.05 },
    { n: 7, row: 1, from: 0.42, when: 0.8, up: 0.4, fast: 0.03 },
    { n: 3, row: 3, from: 0.5, when: 0.95, up: 0.98, fast: 0.09 },
    { n: 4, row: 3, from: 0.66, when: 1.2, up: 0.74, fast: 0.1 },
    { n: 6, row: 1, from: 0.9, when: 1.05, up: 0.66, fast: 0.03 },
    { n: 0, row: 4, from: 0.42, when: 1.45, up: 1.25, fast: 0.14 },
    { n: 1, row: 4, from: 0.06, when: 1.7, up: 0.92, fast: 0.2 },
  ],
  // (upright, the flagship is in the middle: they go up on both sides of it, and come out over it)
  upright: [
    { n: 8, row: 1, from: 0.68, when: 0.4, up: 0.36, fast: 0.05 },
    { n: 7, row: 1, from: 0.44, when: 0.55, up: 0.3, fast: 0.05 },
    { n: 5, row: 2, from: 0.72, when: 0.65, up: 1.02, fast: 0.09 },
    { n: 6, row: 2, from: 0.62, when: 0.9, up: 0.52, fast: 0.06 },
    { n: 3, row: 3, from: 0.5, when: 0.95, up: 1.18, fast: 0.12 },
    { n: 2, row: 3, from: 0.88, when: 1.15, up: 0.86, fast: 0.14 },
    { n: 0, row: 4, from: 0.3, when: 1.4, up: 1.3, fast: 0.2 },
    { n: 1, row: 4, from: 0.84, when: 1.75, up: 0.72, fast: 0.12 },
  ],
};

/** Those that are in front of a row of clouds just now: { it: the cut-out, i, j, there: how much of it is there, age }. */
function risenIn(v, rows, fleet, row, win) {
  const found = [];
  for (const { n, row: own, from, when, up, fast } of RISING[v.wide ? 'wide' : 'upright']) {
    const age = win - when;
    if (own !== row || age < 0) continue;
    const it = fleet[n];
    const way = SAILING[n][2] > 1.57 ? -1 : 1;
    const rise = 1 - (1 - clamp(age / 2.3)) ** 2.2;
    const low = rows[row + 1].top + it.h * 0.75;
    const high = v.line * (1 - up * (v.wide ? 0.86 : 0.8));
    const i = from * v.w + way * v.w * fast * (age + age * age * 0.45);
    found.push({ it, i, j: low + (high - low) * rise, there: clamp((3.95 - win) / 0.5), age, way });
  }
  return found;
}

/** One of them on the picture: its glow, itself, and the sparks it leaves. */
function drawRisen(pic, all, { it, i, j, there, age, way }, win, colour) {
  halo(pic, i, j, it.w * 0.72, colour[1], 0.42 * there);
  putOn(all, pic.w, pic.h, it, Math.round(i), Math.round(j), 1, there);
  if (it.w > 16) drawPropeller(pic, it.prop, Math.round(i), Math.round(j), win * 13, 1);
  for (let n = 0; n < 12; n++) {
    const s = (age * 0.9 + n / 12) % 1;
    if (age * 0.9 < 1 - n / 12 && age < 1) continue;
    const a = i - way * (it.w * 0.3 + s * it.w * 0.8);
    const b = j + it.h * 0.42 + s * s * 16 + Math.sin(n * 2.4 + win * 3) * 3;
    pic.put(
      Math.round(a),
      Math.round(b),
      0,
      colour[2 + (n % 3)],
      steps((1 - s) * there, Math.round(a), Math.round(b))
    );
  }
}

/** Sky Harbor from its painted pictures (harborPictures), w by h dots: returns draw(ctx, t, win). over: see harborView. */
function harborPlay(w, h, pics, over) {
  const v = harborView(w, h, over);
  const places = placesOf(v);
  const pic = picture(w, h);
  const all = new Uint32Array(pic.dots.buffer, pic.dots.byteOffset, pic.dots.length / 4);
  const room = h - v.line;
  const sky = new Uint32Array(pics[0].dots.buffer, pics[0].dots.byteOffset, pics[0].dots.length / 4);
  const rows = ROWS.map(([from], n) => rowReady(pics[1 + n], Math.round(v.line + from * room)));
  const cuts = [];
  for (let n = 1 + ROWS.length; n < pics.length; n += 2) cuts.push({ ...ready(pics[n], pics[n + 1]), prop: pics[n].prop }); // prettier-ignore
  const [far, beacon, aloft, home, flagship, pier, ...fleet] = cuts;
  const stars = starsIn(v);
  const [fallHome, fallAloft] = [places.home, places.aloft].map((p) => fallIn(v, p));
  const mill = millOf(v, places.aloft);
  const smoke = chimneysOf(places);
  const { at, rx, tall } = places.beacon;
  const lamp = [v.sx(at[0] + rx * 0.16, at[2]), v.sy(at[1] + 0.7 + tall * 1.08, at[2])];
  const flag = flagshipIn(v, places);
  const post = [
    v.sx((v.wide ? PIER.left : PIER.right) * 0.97, PIER.posts[3] + 0.1),
    v.sy(0.78, PIER.posts[3] + 0.1),
  ]; // (where the flagship's rope is tied)

  /** How far something that floats is up or down just now, in dots. */
  const float = (t, many, secs, when) => Math.round(Math.sin((t / secs) * Math.PI * 2 + when) * many);
  /** One that sails by on its way, again and again: cut-out n, `speed` dots a second, at part j of the sky. */
  const sail = (n, speed, j, when, t, on) => {
    const it = fleet[n];
    const span = w + it.w * 2.4;
    const i = Math.round((((((t + when) * speed) % span) + span) % span) - it.w * 1.2);
    const y = Math.round(j * v.line) + float(t, 1, 8 + n, n);
    putOn(all, w, h, it, i, y, on);
    if (it.w > 24) drawPropeller(pic, it.prop, i, y, t * 7, 0.5);
  };

  /** Put it all together for a moment. */
  return (ctx, t, win) => {
    const on = win == null ? 0 : eased(swell(win, 0.1, 0.75, 3.35, 3.95));
    /** A row of clouds, where it has drifted to, and in a win the ships that have come up behind the next one. */
    const clouds = (n) => {
      putRow(all, w, h, rows[n], Math.floor(t * SPEEDS[n]) + n * 97);
      if (win != null)
        for (const one of risenIn(v, rows, fleet, n, win)) drawRisen(pic, all, one, win, ALIGHT[FLEET[SAILING[fleet.indexOf(one.it)][0]].canvas[0]]); // prettier-ignore
    };
    all.set(sky.subarray(0, Math.min(sky.length, all.length)));
    drawStars(pic, v, stars, t);
    drawMoon(pic, v);
    clouds(0);
    putOn(all, w, h, far, 0, float(t, 0.8, 17, 2), on);
    sail(7, 0.8, 0.84, 30, t, on);
    clouds(1);
    const up = float(t, 1.3, 13, 1);
    drawBeams(pic, [lamp[0], lamp[1] + up], t, v.far * 0.42);
    if (on) drawBeams(pic, [lamp[0], lamp[1] + up], t + Math.PI / 1.1, v.far * 0.42 * on);
    putOn(all, w, h, beacon, 0, up, on);
    halo(pic, lamp[0], lamp[1] + up, 4, LAMPS[3], 0.9);
    const high = float(t, 1.3, 15, 4);
    drawBirds(pic, v, places.aloft.at, t);
    putOn(all, w, h, aloft, 0, high, on);
    drawFall(pic, fallAloft, t, high);
    drawMill(pic, v, mill, t, high);
    sail(1, 2.6, 0.66, 10, t, on);
    sail(6, -0.9, 0.5, 80, t, on);
    clouds(2);
    sail(0, 2.2, 0.15, v.wide ? 190 : 20, t, on);
    clouds(3);
    const down = float(t, 1.2, 14, 0);
    smoke.forEach((p, n) => drawSmoke(pic, v, p, t, down, n));
    putOn(all, w, h, home, 0, down, on);
    drawFall(pic, fallHome, t, down);
    clouds(4);
    // the flagship, tied to the pier: in a win it strains at its rope
    const strain = win == null ? 0 : Math.round(eased(swell(win, 0.5, 1.5, 2.8, 3.85)) * flag.one * 1.9);
    const lift = float(t, 1.6, 9, 3) - strain;
    if (on) halo(pic, v.sx(places.flagship.at[0], 34), v.sy(places.flagship.at[1], 34) + lift, flag.one * 15, LAMPS[1], 0.4 * on); // prettier-ignore
    drawFlagship(pic, all, flagship, flag, t, lift, win, on);
    clouds(5);
    drawRope(pic, post, [flag.cleat[0], flag.cleat[1] + lift], Math.max(0, flag.one * 1.6 - strain * 0.9), [188, 160, 184]); // prettier-ignore
    putOn(all, w, h, pier, 0, 0, on);
    for (const [x, y, z] of LAMPPOSTS) drawLamp(pic, v, [x, y, z], t, on);
    drawPair(pic, v, t, win);
    drawTraveller(pic, v, t, win);
    pic.show(ctx);
  };
}

const LEAD = [
  [46, 30, 84],
  [96, 66, 110],
];

/** A lamp on one of the pier's posts: a little house of glass with a pointed roof, and its light. */
function drawLamp(pic, v, [x, y, z], t, on) {
  const one = v.far / z;
  const [i, j] = [Math.round(v.sx(x, z)), Math.round(v.sy(y, z))];
  const [q, tall] = [Math.max(1, Math.round(one * 0.085)), Math.max(3, Math.round(one * 0.27))];
  const flicker = 0.9 + 0.1 * Math.sin(t * 7 + x * 9) * Math.sin(t * 3.1);
  halo(pic, i + 0.5, j - tall / 2, one * (1.1 + on * 0.5), LAMPS[1], (0.5 + on * 0.25) * flicker);
  for (let b = 0; b < tall; b++)
    for (let a = -q; a <= q; a++) {
      const bar = Math.abs(a) === q || (q > 2 && a === 0);
      const flame = Math.hypot(a / q, (b - tall * 0.4) / (tall * 0.5));
      pic.put(i + a, j - 1 - b, 0, bar ? LEAD[0] : LAMPS[flame < 0.45 ? 3 : flame < 0.9 ? 2 : 1]);
    }
  // its foot, its roof and a ring to carry it by
  for (let a = -q - 1; a <= q + 1; a++) {
    pic.put(i + a, j, 0, LEAD[0]);
    pic.put(i + a, j - 1 - tall, 0, LEAD[1]);
  }
  for (let b = 1; b <= q; b++)
    for (let a = b - q; a <= q - b; a++) pic.put(i + a, j - 1 - tall - b, 0, LEAD[a < 0 ? 1 : 0]);
  pic.put(i, j - 2 - tall - q, 0, LEAD[1]);
}

/**
 * A round part: its middle, half its width and height, how near it is (z: the higher, the nearer), and its shades, from dark to light. more:
 * turn (it leans to the left by so much of a full turn), dim (how much darker it is), flat (how little it's rounded: 0 to 1), edge (no
 * light on its edge: false).
 */
function ball(x, y, rx, ry, z, list, more = {}) {
  return { x, y, rx, ry, z, list, ...more };
}

/** A pointed part: its three corners ([x, y] each), for ears and beaks. */
function point(corners, z, list, more = {}) {
  return { corners, z, list, ...more };
}

/** Round parts along a smooth curve through points ([x, y] each), from r0 to r1 thick: a tail, an arm or a neck. colour(f): its shades at f of the way (or one list). */
function limb(points, r0, r1, z, colour, more = {}) {
  const parts = [];
  const last = points.length - 1;
  const many = last * 8;
  for (let n = 0; n <= many; n++) {
    const t = (n / many) * last;
    const k = Math.min(last - 1, Math.floor(t));
    const f = t - k;
    // (the points before and after this stretch bend it)
    const [p0, p1, p2, p3] = [k - 1, k, k + 1, k + 2].map((m) => points[clamp(m, 0, last)]);
    /** One of its two places at f of the way from p1 to p2. */
    const at = (c) =>
      0.5 * (2 * p1[c] + (p2[c] - p0[c]) * f + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * f * f + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * f * f * f); // prettier-ignore
    const r = typeof r1 === 'function' ? r1(n / many) * r0 : r0 + (r1 - r0) * (n / many);
    parts.push(ball(at(0), at(1), r, r, z + n * 0.0004, typeof colour === 'function' ? colour(n / many) : colour, more)); // prettier-ignore
  }
  return parts;
}

/** Is the point (x, y) in the triangle with these corners? */
function inside(x, y, [a, b, c]) {
  /** On which side of the line from p to q it is. */
  const side = (p, q) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]);
  const [d, e, f] = [side(a, b), side(b, c), side(c, a)];
  return (d >= 0 && e >= 0 && f >= 0) || (d <= 0 && e <= 0 && f <= 0);
}

/** One of a list of shades for v (0 to 1), with a little of the pattern where two meet. */
function tone(list, v, i, j) {
  return list[
    clamp(Math.floor(clamp(v) * (list.length - 1) + 0.5 + (grain(i, j) - 0.5) * 0.4), 0, list.length - 1)
  ];
}

/**
 * An animal as dots: a list of [column, row, colour], from the dot on the ground under its middle (rows go down).
 *   parts   round and pointed ones (see `ball`, `point` and `limb`)
 *   tall    how many dots high it is, if it's 1 high
 *   marks   its eyes, nose and so on: { x, y, rows, ink } each: rows of letters, with their middle at (x, y), and the colour of each letter
 *           (small: other rows for when it's under `from` dots high)
 *   light   the light on its edges: { left, right, top } (a colour each, or none), and how strong
 *   sun     where the light on all of it comes from: [x, y, how strong]
 */
function beastDots(parts, tall, { marks = [], light = {}, sun = [-0.16, 0.28], ink = [24, 18, 40] } = {}) {
  let [x0, x1, y0, y1] = [0, 0, 0, 0];
  for (const p of parts) {
    const q = p.corners ? 0 : Math.max(p.rx, p.ry);
    for (const [x, y] of p.corners ?? [
      [p.x - q, p.y - q],
      [p.x + q, p.y + q],
    ]) {
      // prettier-ignore
      [x0, x1] = [Math.min(x0, x), Math.max(x1, x)];
      [y0, y1] = [Math.min(y0, y), Math.max(y1, y)];
    }
  }
  const left = Math.ceil(-x0 * tall) + 2;
  const top = Math.ceil(y1 * tall) + 2;
  const w = left + Math.ceil(x1 * tall) + 2;
  const h = top + Math.ceil(-y0 * tall) + 2;
  const near = new Float32Array(w * h).fill(-1e9);
  const coat = new Array(w * h).fill(null);
  const soft = new Uint8Array(w * h); // (1: no light on its edge)
  for (const p of parts) {
    const q = p.corners ? 0 : Math.max(p.rx, p.ry);
    const xs = p.corners ? p.corners.map((c) => c[0]) : [p.x - q, p.x + q];
    const ys = p.corners ? p.corners.map((c) => c[1]) : [p.y - q, p.y + q];
    const [i0, i1] = [Math.floor(Math.min(...xs) * tall) + left, Math.ceil(Math.max(...xs) * tall) + left];
    const [j0, j1] = [top - Math.ceil(Math.max(...ys) * tall), top - Math.floor(Math.min(...ys) * tall)];
    const [c, s] = p.turn ? [Math.cos(p.turn * Math.PI * 2), Math.sin(p.turn * Math.PI * 2)] : [1, 0];
    for (let j = Math.max(0, j0); j <= Math.min(h - 1, j1); j++)
      for (let i = Math.max(0, i0); i <= Math.min(w - 1, i1); i++) {
        const [x, y] = [(i - left + 0.5) / tall, (top - j - 0.5) / tall];
        const k = j * w + i;
        if (p.corners) {
          if (p.z <= near[k] || !inside(x, y, p.corners)) continue;
          near[k] = p.z;
          coat[k] = tone(p.list, 0.55 + (p.more ?? 0) - (p.dim ?? 0), i, j);
          soft[k] = p.edge === false ? 1 : 0;
          continue;
        }
        const [a, b] = [((x - p.x) * c + (y - p.y) * s) / p.rx, ((y - p.y) * c - (x - p.x) * s) / p.ry];
        const d = a * a + b * b;
        if (d > 1) continue;
        const up = Math.sqrt(1 - d);
        const front = p.z + up * 0.3;
        if (front <= near[k]) continue;
        near[k] = front;
        // (the way it faces there, in the scene, if it leans)
        const [nx, ny] = [a * c - b * s, a * s + b * c];
        const round = 1 - (p.flat ?? 0);
        coat[k] = tone(p.list, 0.48 + (nx * sun[0] + ny * sun[1]) * 1.1 * round + (up - 0.5) * 0.16 * round - (p.dim ?? 0), i, j); // prettier-ignore
        soft[k] = p.edge === false ? 1 : 0;
      }
  }
  // its edges
  const lit = coat.slice();
  /** Is it there, `aside` dots from a dot in column i? */
  const has = (k, i, aside) => i + aside >= 0 && i + aside < w && coat[k + aside] !== null;
  for (let k = 0; k < w * h; k++) {
    const c = coat[k];
    if (!c || soft[k]) continue;
    const i = k % w;
    const [l, r] = [has(k, i, -1), has(k, i, 1)];
    const over = k >= w && coat[k - w];
    const under = k + w < w * h && coat[k + w];
    const thin = (!l && !has(k, i, 2)) || (!r && !has(k, i, -2)); // (a leg would be nothing but light)
    const q = (light.strong ?? 0.6) * (thin ? 0.55 : 1);
    if (!l && light.left) lit[k] = mix(c, light.left, q);
    else if (!r && light.right) lit[k] = mix(c, light.right, q);
    else if (!over && light.top) lit[k] = mix(c, light.top, q);
    else if (!under) lit[k] = mix(c, ink, 0.4);
  }
  // its face
  for (const m of marks) {
    const rows = m.small && tall < m.from ? m.small : m.rows;
    const i0 = Math.round(m.x * tall - rows[0].length / 2) + left;
    const j0 = top - Math.round(m.y * tall + rows.length / 2);
    // (its rows of letters, each letter a dot)
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const c = m.ink[row[x]];
        const k = (j0 + y) * w + i0 + x;
        if (c && i0 + x >= 0 && i0 + x < w && j0 + y >= 0 && j0 + y < h) lit[k] = c;
      }
    });
  }
  const dots = [];
  for (let k = 0; k < w * h; k++) if (lit[k]) dots.push([(k % w) - left, Math.floor(k / w) - top, lit[k]]);
  return dots;
}

/** Keeps what's been worked out for an animal: the same few pictures come back again and again. make(how): its dots, for what it's doing (a list of numbers and words). */
function keeper(make, most = 400) {
  const kept = new Map();
  /** Its dots, worked out now or before. */
  return (...how) => {
    const key = how.join();
    let dots = kept.get(key);
    if (!dots) {
      if (kept.size > most) kept.clear();
      kept.set(key, (dots = make(...how)));
    }
    return dots;
  };
}

/** Put an animal on a picture, (i, j): the dot on the ground under its middle. flip: the other way round. a: how strong (left out: all of it). */
function putBeast(pic, dots, i, j, z = 0, { flip = false, a = 1 } = {}) {
  for (const [x, y, c] of dots) {
    const at = i + (flip ? -1 - x : x);
    const s = a < 1 ? steps(a, at, j + y) : 1;
    if (s) pic.put(at, j + y, z, c, s);
  }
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
function clamp(v, low = 0, high = 1) {
  return Math.max(low, Math.min(high, v));
}

/** Up from 0 to 1 between a and b, and down again between c and d. */
const swell = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));

/** Colours as [red, green, blue], from "#0a1b2c #..." */
function colours(list) {
  return list.split(' ').map((c) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16)));
}

/** A colour between two: t of the way from a to b. */
function mix(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

// How much light a dot needs to go up a shade: in a fixed pattern of 4 by 4, so that shades run into
// each other in dots.
const PATTERN = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

/** That much, for the dot (i, j): 0 to 1. */
function grain(i, j) {
  return PATTERN[(j & 3) * 4 + (i & 3)];
}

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

/** From b to a. */
const less = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

/** How far one goes along the other. */
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Square to both. */
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** The same way, 1 long. */
function unit(a) {
  const long = Math.hypot(...a) || 1;
  return [a[0] / long, a[1] / long, a[2] / long];
}

/**
 * Paint a flat triangle with its corners at a, b and c. look(p, i, j, n) gives its colours (see `put`) at a
 * point p; n: the way it faces, towards us. null: nothing's there.
 */
function facet(s, v, a, b, c, what, look) {
  let n = unit(cross(less(b, a), less(c, a)));
  const eye = [v.eye.x, v.eye.y, 0];
  const from = less(a, eye);
  if (dot(n, from) > 0) n = [-n[0], -n[1], -n[2]];
  const top = dot(n, from);
  const corners = [a, b, c];
  if (corners.some((p) => p[2] < 0.3)) return;
  const flat = corners.map((p) => [v.sx(p[0], p[2]), v.sy(p[1], p[2])]);
  const [is, js] = [flat.map((p) => p[0]), flat.map((p) => p[1])];
  const [i0, i1] = [Math.max(0, Math.floor(Math.min(...is))), Math.min(s.w - 1, Math.ceil(Math.max(...is)))];
  const [j0, j1] = [Math.max(0, Math.floor(Math.min(...js))), Math.min(s.h - 1, Math.ceil(Math.max(...js)))];
  /** On which side of the line from corner k to the next a dot is. */
  const side = (k, i, j) => {
    const [p, q] = [flat[k], flat[(k + 1) % 3]];
    return (q[0] - p[0]) * (j - p[1]) - (q[1] - p[1]) * (i - p[0]);
  };
  for (let j = j0; j <= j1; j++)
    for (let i = i0; i <= i1; i++) {
      const [d, e, f] = [side(0, i + 0.5, j + 0.5), side(1, i + 0.5, j + 0.5), side(2, i + 0.5, j + 0.5)];
      if (!((d >= 0 && e >= 0 && f >= 0) || (d <= 0 && e <= 0 && f <= 0))) continue;
      const ray = [(i + 0.5 - v.mid) / v.far, (v.line - j - 0.5) / v.far, 1];
      const z = top / dot(n, ray);
      if (!(z > 0.3) || z > s.at(i, j)) continue;
      const c2 = look([eye[0] + ray[0] * z, eye[1] + ray[1] * z, z], i, j, n);
      if (c2) s.put(i, j, z, what, ...(Array.isArray(c2[0]) ? c2 : [c2]));
    }
}

/** A body's own directions: it's turned by `yaw` (0: its bow is to the right, more: towards us), and its bow is up by `tilt`. Gives { out, into }: from its own places to the scene's, and back (ways only, not places). */
function turned(yaw, tilt = 0) {
  const [c, s, ct, st] = [Math.cos(yaw), Math.sin(yaw), Math.cos(tilt), Math.sin(tilt)];
  // its bow, its top and its far side, as the scene has them
  const [bow, up, far] = [
    [c * ct, st, -s * ct],
    [-c * st, ct, s * st],
    [s, 0, c],
  ];
  return {
    /** From its own way to the scene's. */
    out: ([x, y, z]) => [0, 1, 2].map((k) => bow[k] * x + up[k] * y + far[k] * z),
    /** And back. */
    into: (p) => [dot(p, bow), dot(p, up), dot(p, far)],
  };
}

/**
 * Paint a round body: f(x, y, z) says how far a point is from its surface at least (under 0: inside it). Its own places are
 * measured from `at`, `frame` is how it's turned (see `turned`), and nothing of it is further than `reach` from there.
 * look(p, n, i, j, z) gives its colours: p the place on it, n the way the surface faces there, in its own directions.
 */
function carve(s, v, { at, frame, reach }, what, f, look) {
  if (at[2] - reach < 0.5) return;
  // (the dots it can be on: round its middle, as far as its nearest side would reach)
  const [cx, cy, q] = [v.sx(at[0], at[2]), v.sy(at[1], at[2]), (reach * v.far) / (at[2] - reach)];
  const from = frame.into(less([v.eye.x, v.eye.y, 0], at));
  const tiny = 0.25 / (v.far / at[2]); // a quarter of a dot
  for (let j = Math.max(0, Math.floor(cy - q)); j <= Math.min(s.h - 1, cy + q); j++)
    for (let i = Math.max(0, Math.floor(cx - q)); i <= Math.min(s.w - 1, cx + q); i++) {
      const ray = [(i + 0.5 - v.mid) / v.far, (v.line - j - 0.5) / v.far, 1];
      const long = Math.hypot(...ray);
      const way = frame.into(ray).map((c) => c / long);
      // (from where the line of sight comes near it to where it has passed it)
      const mid = -dot(from, way);
      const miss = dot(from, from) - mid * mid;
      if (miss > reach * reach) continue;
      const half = Math.sqrt(reach * reach - miss);
      let t = mid - half;
      let hit = false;
      for (let n = 0; n < 60 && t < mid + half; n++) {
        const d = f(from[0] + way[0] * t, from[1] + way[1] * t, from[2] + way[2] * t);
        if (d < tiny) {
          hit = true;
          break;
        }
        t += Math.max(d, tiny);
      }
      if (!hit) continue;
      const z = t / long;
      if (z > s.at(i, j)) continue;
      const p = [0, 1, 2].map((k) => from[k] + way[k] * t);
      const e = tiny;
      const n = unit([
        f(p[0] + e, p[1], p[2]) - f(p[0] - e, p[1], p[2]),
        f(p[0], p[1] + e, p[2]) - f(p[0], p[1] - e, p[2]),
        f(p[0], p[1], p[2] + e) - f(p[0], p[1], p[2] - e),
      ]);
      const c = look(p, n, i, j, z);
      if (c) s.put(i, j, z, what, ...(Array.isArray(c[0]) ? c : [c]));
    }
}

/** About how far a point is from an egg with its middle at 0, `a` long (half), `b` high and `c` wide. */
function egg(x, y, z, a, b, c) {
  const near = Math.hypot(x / a, y / b, z / c);
  if (near < 1e-6) return -Math.min(a, b, c);
  return (near * (near - 1)) / Math.hypot(x / (a * a), y / (b * b), z / (c * c));
}

/** Paint a cord from a to b ([x, y, z] each), hanging `sag` metres lower between them. thick: in metres (one dot at least). */
function cord(s, v, a, b, what, colour, { sag = 0, thick = 0 } = {}) {
  const [p, q] = [a, b].map(([x, y, z]) => [v.sx(x, z), v.sy(y, z)]);
  const many = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) * (sag ? 1.6 : 1.2)) + 1;
  for (let n = 0; n <= many; n++) {
    const t = n / many;
    const z = a[2] + (b[2] - a[2]) * t;
    const y = a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t);
    const [i, j] = [v.sx(a[0] + (b[0] - a[0]) * t, z), v.sy(y, z)];
    const wide = Math.max(1, Math.round((thick * v.far) / z));
    for (let m = 0; m < wide; m++)
      s.put(Math.floor(i - wide / 2 + m + 0.5), Math.floor(j), z - 0.02, what, ...(Array.isArray(colour[0]) ? colour : [colour])); // prettier-ignore
  }
}

/** How light a surface is that faces n, in the light from `lights`: [way to it, how strong] each, over `least`. */
const lightOn = (n, lights, least = 0) =>
  lights.reduce((sum, [way, strong]) => sum + clamp(dot(n, way)) * strong, least);

/** What's been painted on a plate, cut out: a cut-out for each of its pictures. nothing: null. */
function cutOut(s) {
  const map = s.pictures.at(-1).dots;
  let [i0, i1, j0, j1] = [s.w, -1, s.h, -1];
  for (let j = 0, k = 3; j < s.h; j++)
    for (let i = 0; i < s.w; i++, k += 4) {
      if (!map[k]) continue;
      [i0, i1] = [Math.min(i0, i), Math.max(i1, i)];
      [j0, j1] = [Math.min(j0, j), Math.max(j1, j)];
    }
  if (i1 < 0) [i0, i1, j0, j1] = [0, 0, 0, 0];
  const [w, h] = [i1 - i0 + 1, j1 - j0 + 1];
  // (the same piece of each of its pictures)
  return s.pictures.slice(0, -1).map(({ dots }) => {
    const cut = new Uint8ClampedArray(w * h * 4);
    for (let j = 0; j < h; j++) {
      const from = ((j + j0) * s.w + i0) * 4;
      cut.set(dots.subarray(from, from + w * 4), j * w * 4);
    }
    return { w, h, dots: cut, x: i0, y: j0 };
  });
}

/** A cut-out made ready to be put on pictures often: its dots as whole numbers, and where on each row there are any. lit: the same thing with its lights on (or left out). */
function ready(pic, lit = pic) {
  const [now, bright] = [pic, lit].map(
    ({ dots }) => new Uint32Array(dots.buffer, dots.byteOffset, dots.length / 4)
  );
  const runs = []; // [row, from, to] of each row of dots without a gap
  for (let j = 0; j < pic.h; j++)
    for (let i = 0; i < pic.w; i++) {
      if (!now[j * pic.w + i]) continue;
      const from = i;
      while (i < pic.w && now[j * pic.w + i]) i++;
      runs.push([j, from, i]);
    }
  return { ...pic, now, bright, runs };
}

/**
 * Put one on a picture w by h dots (all: its dots as whole numbers), (aside, down) dots from where it was painted. on: how far its lights
 * are on (0 to 1): more and more of its dots are lit ones. there: how much of it is there (0 to 1), for something that comes or goes.
 */
function putOn(all, w, h, it, aside, down, on = 0, there = 1) {
  if (there <= 0) return;
  const [x, y] = [it.x + aside, it.y + down];
  const { now, bright } = it;
  for (const [j, from, to] of it.runs) {
    const row = y + j;
    if (row < 0 || row >= h) continue;
    const i0 = Math.max(from, -x);
    const i1 = Math.min(to, w - x);
    if (i1 <= i0) continue;
    const own = j * it.w;
    const to0 = row * w + x;
    if (there >= 1 && (on <= 0 || on >= 1)) {
      const all2 = on <= 0 ? now : bright;
      for (let i = i0; i < i1; i++) all[to0 + i] = all2[own + i];
    } else
      for (let i = i0; i < i1; i++) {
        const g = grain(i, j);
        if (1 - g < there || there >= 1) all[to0 + i] = (g < on ? bright : now)[own + i];
      }
  }
}

/** Lay a soft round light over a picture (see `picture`): its middle at (x, y), q dots across (half), a: how strong it is there. */
function halo(pic, x, y, q, colour, a, z = 0) {
  for (let j = Math.max(0, Math.floor(y - q)); j <= Math.min(pic.h - 1, y + q); j++)
    for (let i = Math.max(0, Math.floor(x - q)); i <= Math.min(pic.w - 1, x + q); i++) {
      const d = 1 - Math.hypot(i + 0.5 - x, j + 0.5 - y) / q;
      if (d <= 0) continue;
      const s = Math.floor(clamp(d * d * a) * 7 + grain(i, j) * 0.8) / 7;
      if (s) pic.put(i, j, z, colour, s);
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

// each from dark to light, as they are at dusk
const RUST = colours('#3f1d4a #6f2f52 #a84d4c #d9794e #f7ad74');

const SNOW = colours('#6b63a8 #978fc8 #c6bfe2 #e9e2f2 #fff8f4');

const SOOT = colours('#1a1440 #2a2154 #41346c #5c4c86');

const HAZEL = colours('#3a2a5c #5f477a #8c6d94 #b99cae #e4cfc8');

const PINK = colours('#7c4a86 #b06f98 #dc9eb0');

const WOOL = colours('#7a2a6a #ad3f7c #dd6a88 #f7a3a0');

const KNIT = colours('#1c4a78 #2f7a98 #56aeb0 #98dcc8');

const SUNSET = [255, 196, 160];

const INK = { k: [26, 18, 48], w: [255, 255, 255] };

/**
 * The fox as it sits, seen from behind. look: it turns its head (-1: to the left, 1: to the right); tail: where its tail's tip is (-1 to 1); up: it has jumped
 * up (0 or 1), wave: how far up its arm is (-1 to 1); breath: 0 or 1.
 */
function foxParts(look, tail, up, wave, breath) {
  const y = up ? 0.2 : 0;
  const b = breath * 0.012;
  const head = [0.03 * look, 0.74 + y + b];
  return [
    // its tail lies on the planks beside it, or stands up
    ...limb(
      up
        ? [[0.1, 0.24], [0.34, 0.2], [0.5 + tail * 0.05, 0.42], [0.46 + tail * 0.12, 0.72]]
        : [[0.08, 0.1], [0.36, 0.08], [0.6, 0.15 + Math.max(0, tail) * 0.03], [0.74, 0.34 + tail * 0.06]], // prettier-ignore
      0.085, (f) => 0.9 + 1.1 * Math.sin(Math.PI * clamp(f * 0.95 + 0.05)) * (f > 0.9 ? 0.75 : 1), 0.5, (f) => (f > 0.74 ? SNOW : RUST)), // prettier-ignore
    ...(up ? [ball(-0.1, 0.12, 0.075, 0.14, 0, SOOT), ball(0.1, 0.12, 0.075, 0.14, 0, SOOT)] : []),
    ball(-0.13, 0.15 + y * 0.6, 0.16, 0.15, 0.2, RUST),
    ball(0.13, 0.15 + y * 0.6, 0.16, 0.15, 0.2, RUST),
    ball(0, 0.34 + y, 0.21, 0.27, 0.3, RUST),
    ball(-0.17, 0.33 + y, 0.065, 0.19, 0.36, RUST, { turn: 0.02, dim: 0.06 }),
    ...(wave
      ? limb([[0.15, 0.46 + y], [0.32, 0.62 + y], [0.4 + wave * 0.08, 0.9 + y]], 0.06, 0.066, 0.9, (f) => (f > 0.66 ? SOOT : RUST)) // prettier-ignore
      : [ball(0.17, 0.33 + y, 0.065, 0.19, 0.36, RUST, { turn: -0.02, dim: 0.06 })]),
    // its scarf, with an end that blows about
    ball(0, 0.575 + y, 0.175, 0.07, 0.7, WOOL),
    ...limb([[-0.1, 0.56 + y], [-0.2, 0.5 + y], [-0.33 - tail * 0.03, 0.5 + y + tail * 0.03]], 0.045, 0.05, 0.75, WOOL), // prettier-ignore
    // its head, its snout where it's turned to one side, and its ears
    ball(...head, 0.215, 0.175, 0.8, RUST),
    ...(Math.abs(look) > 0.4
      ? [ball(head[0] + look * 0.2, head[1] - 0.05, 0.11, 0.065, 0.82, SNOW), ball(head[0] + look * 0.29, head[1] - 0.03, 0.032, 0.03, 1, SOOT), ball(head[0] + look * 0.13, head[1] - 0.07, 0.09, 0.08, 0.84, SNOW)] // prettier-ignore
      : []),
    ...[-1, 1].map((way) =>
      point([[head[0] + way * 0.205, head[1] + 0.05], [head[0] + way * 0.19 + look * 0.02, head[1] + 0.36], [head[0] + way * 0.04, head[1] + 0.14]], 1.2, RUST, { more: 0.06 })), // prettier-ignore
    ...[-1, 1].map((way) =>
      point([[head[0] + way * 0.2, head[1] + 0.26], [head[0] + way * 0.19 + look * 0.02, head[1] + 0.37], [head[0] + way * 0.13, head[1] + 0.25]], 1.3, SOOT)), // prettier-ignore
  ];
}

/** The rabbit, the same way. flop: how far its left ear hangs (0 to 1). */
function rabbitParts(look, flop, up, wave, breath) {
  const y = up ? 0.15 : 0;
  const b = breath * 0.012;
  const head = [0.03 * look, 0.56 + y + b];
  const ear = head[1] + 0.3;
  return [
    ...(up ? [ball(-0.09, 0.08, 0.07, 0.1, 0, HAZEL), ball(0.09, 0.08, 0.07, 0.1, 0, HAZEL)] : []),
    ball(-0.12, 0.13 + y * 0.6, 0.14, 0.13, 0.2, HAZEL),
    ball(0.12, 0.13 + y * 0.6, 0.14, 0.13, 0.2, HAZEL),
    ball(0, 0.25 + y, 0.175, 0.22, 0.3, HAZEL),
    ball(0, 0.1 + y * 0.8, 0.075, 0.07, 1, SNOW),
    ball(0.145, 0.25 + y, 0.055, 0.14, 0.36, HAZEL, { turn: -0.02, dim: 0.06 }),
    ...(wave
      ? limb([[-0.13, 0.34 + y], [-0.27, 0.48 + y], [-0.33 - wave * 0.08, 0.7 + y]], 0.05, 0.056, 0.9, HAZEL) // prettier-ignore
      : [ball(-0.145, 0.25 + y, 0.055, 0.14, 0.36, HAZEL, { turn: 0.02, dim: 0.06 })]),
    ball(0, 0.425 + y, 0.145, 0.06, 0.7, KNIT),
    ball(...head, 0.165, 0.15, 0.8, HAZEL),
    ...(Math.abs(look) > 0.4
      ? [ball(head[0] + look * 0.13, head[1] - 0.04, 0.075, 0.065, 0.84, SNOW), ball(head[0] + look * 0.195, head[1] - 0.02, 0.022, 0.02, 1.2, PINK)] // prettier-ignore
      : []),
    ball(head[0] + 0.075, ear, 0.052, 0.2, 0.9, HAZEL, { turn: -0.02 }),
    ...(flop > 0.5
      ? [ball(head[0] - 0.09, ear - 0.04, 0.05, 0.13, 0.9, HAZEL, { turn: 0.03 }), ball(head[0] - 0.16, ear + 0.03, 0.09, 0.05, 0.95, HAZEL, { turn: 0.06 })] // prettier-ignore
      : [ball(head[0] - 0.075, ear, 0.052, 0.2, 0.9, HAZEL, { turn: 0.02 })]),
  ];
}

/** An eye, for a head that's turned to us that far. */
function eye(x, y, look) {
  return Math.abs(look) > 0.4
    ? [{ x: x + look * 0.1, y, rows: ['kw', 'kk'], small: ['k'], from: 24, ink: INK }]
    : [];
}

const light = { left: SUNSET, right: SUNSET, top: SUNSET, strong: 0.5 };

/** The fox's dots, `tall` dots high, for what it's doing (see foxParts). */
const foxSits = keeper(
  (tall, look, tail, up, wave, breath) =>
  beastDots(foxParts(look, tail, up, wave, breath), tall, { light, marks: eye(0.03 * look, 0.77 + (up ? 0.2 : 0), look) }) // prettier-ignore
);

/** And the rabbit's. */
const rabbitSits = keeper(
  (tall, look, flop, up, wave, breath) =>
  beastDots(rabbitParts(look, flop, up, wave, breath), tall, { light, marks: eye(0.03 * look, 0.59 + (up ? 0.15 : 0), look) }) // prettier-ignore
);

const QUILLS = colours('#22164a #3f2a62 #67476f #96706f #c9a184');

const OAT = colours('#6f5a88 #a3879c #d6b8ac #f6dfc6');

const GOGGLES = colours('#1c6a80 #38a6a8 #8fe6d6 #effff6');

/**
 * The hedgehog that sits on its trunk, in goggles and a scarf, and looks up at the ships, to the left. look: how far up (0 to 1); flag: how high it
 * waves its little flag (-1 to 1; 0: it doesn't); breath: 0 or 1; shut: are its eyes shut?
 */
const hedgehogSits = keeper((tall, look, flag, breath, shut) => {
  const b = breath * 0.02;
  const [hx, hy] = [-0.16 - look * 0.01, 0.6 + b + look * 0.02];
  const hand = flag ? [-0.5, 0.62 + flag * 0.1] : [-0.3, 0.36 + b];
  // (from its back's foot, over its back, to its forehead)
  const quills = Array.from({ length: 11 }, (_, n) => {
    const a = ((n / 10) * 1.05 - 0.18) * Math.PI;
    const [x, y] = [0.08 + Math.cos(a) * 0.38, 0.46 + b + Math.sin(a) * 0.42];
    return point([[x + Math.sin(a) * 0.09, y - Math.cos(a) * 0.09], [0.08 + Math.cos(a) * 0.54, 0.46 + b + Math.sin(a) * 0.57], [x - Math.sin(a) * 0.09, y + Math.cos(a) * 0.09]], -0.2, QUILLS, { more: n % 2 ? -0.1 : 0.12 }); // prettier-ignore
  });
  const top = [hand[0] - 0.1 - flag * 0.14, hand[1] + 0.62];
  return beastDots(
    [
      ...quills,
      ball(0.1, 0.45 + b, 0.4, 0.42, 0, QUILLS),
      ball(-0.12, 0.3 + b, 0.25, 0.25, 0.5, OAT),
      ...[-0.3, -0.08].map((x) => ball(x, 0.06, 0.12, 0.065, 0.9, OAT)),
      ball(-0.1, 0.44 + b, 0.26, 0.07, 1.1, WOOL),
      ball(hx, hy, 0.24, 0.2, 1, OAT),
      ball(hx - 0.22, hy - 0.03 + look * 0.05, 0.11, 0.08, 1.1, OAT),
      ball(hx - 0.33, hy - 0.01 + look * 0.07, 0.045, 0.045, 1.5, SOOT),
      ball(hx + 0.13, hy + 0.13, 0.07, 0.075, 1.3, OAT, { dim: 0.12 }),
      // its goggles, pushed up on its forehead
      ...limb([[hx - 0.16, hy + 0.14], [hx, hy + 0.2], [hx + 0.2, hy + 0.13]], 0.035, 0.035, 1.35, SOOT), // prettier-ignore
      ball(hx - 0.13, hy + 0.17, 0.085, 0.085, 1.6, GOGGLES),
      ball(hx + 0.03, hy + 0.2, 0.085, 0.085, 1.55, GOGGLES),
      ...(flag
        ? [
            ...limb([[hand[0], hand[1] - 0.06], top], 0.045, 0.04, 2.2, SOOT, { flat: 1, edge: false }), // prettier-ignore
            point([top, [top[0] + 0.05, top[1] - 0.3], [top[0] + flag * 0.42, top[1] - 0.06]], 1.7, WOOL, { more: 0.16 }), // prettier-ignore
          ]
        : []),
      ...limb([[-0.14, 0.38 + b], [(hand[0] - 0.14) / 2, (hand[1] + 0.34) / 2], hand], 0.06, 0.06, 1.8, OAT, { dim: 0.1 }), // prettier-ignore
    ],
    tall,
    { light, marks: [{ x: hx - 0.08, y: hy + 0.03, rows: shut ? ['kk'] : ['kw', 'kk'], small: ['k'], from: 24, ink: INK }] } // prettier-ignore
  );
});

// Who looks over the flagship's rail, in rows of dots, for a large ship and a small one: b brown and l light brown, g grey, w white, o
// orange, p pink, n navy, y gold, k black.
const CREW_INK = {
  b: [122, 74, 96],
  l: [176, 122, 118],
  g: [128, 122, 172],
  w: [246, 238, 244],
  o: [226, 130, 84],
  p: [236, 150, 160],
  n: [52, 46, 128],
  y: [250, 200, 110],
  k: [30, 22, 54],
};

const CREW = {
  // a bear in a captain's cap, a cat, and a goose
  bear: {
    large: [['..nnnn..', '.nnyynn.', 'b.wwww.b', 'bbkbbkbb', 'bbllllbb', '.blkklb.', 'nnnllnnn', 'nynnnnyn'], ['..nnnn..', '.nnyynn.', 'b.wwww.b', 'bbkbbkbb', 'bbllllbb', '.blkklb.', 'nnnllnnn', 'nynnnnyn']], // prettier-ignore
    small: [['.nyn.', 'bwwwb', 'bkbkb', '.lkl.', 'nnnnn']],
  },
  cat: {
    large: [['o....o', 'oo..oo', 'oooooo', 'okooko', 'owppwo', '.oooo.', 'wwwwww'], ['o....o', 'oo..oo', 'oooooo', 'oooooo', 'owppwo', '.oooo.', 'wwwwww']], // prettier-ignore
    small: [['o.o', 'ooo', 'kok', 'www']],
  },
  goose: {
    large: [['.ww..', 'wwkw.', 'wwwyy', '.ww..', '.ww..', '.ww..', 'wwwww'], ['.ww..', 'wwkw.', 'wwwyy', '.ww..', '.ww..', '.ww..', 'wwwww']], // prettier-ignore
    small: [['ww.', 'wky', 'ww.', 'www']],
  },
};

// A bird far off: its wings up, level, and down.
const BIRD = [
  ['x...x', '.x.x.', '..x..'],
  ['.....', 'xx.xx', '..x..'],
  ['.....', '.xxx.', 'x...x'],
];

// each from dark to light (the sky: from its top to the horizon)
const SKY = colours(
  '#272272 #2d277f #342e8c #3d3699 #4840a5 #564bae #685ab5 #7e69ba #987bba #b48fb7 #d0a4b2 #e7baaf #f8d0b0 #ffe3bd'
);

const CLOUD = colours('#241f6b #2b267b #352f8c #413a9d #5048ae #635bbd #7c74cb #9b93d8 #beb5e5');

const LINING = colours('#8a66b8 #b07fb8 #d699b2 #f3b9a8 #ffdab4');

const ROCK = colours('#1c1850 #272163 #352e7a #48408f #6159a6 #807abd #a7a2d4');

const GRASS = colours('#1b2f5e #24476f #2f6280 #45808f #6aa39b #9dc4a8');

const LEAVES = colours('#182a58 #1f4068 #2a5a79 #3d7888 #5f9a95 #93bfa4');

const BLOOM = colours('#3f2366 #66348a #9350a6 #c077ba #e5a4c6 #fbd0cf');

const WALLS = colours('#3a357f #5650a0 #7b74bb #a59cd0 #cfc3df');

const ROOFS = [
  colours('#4a2266 #74377f #a2528e #cc7896 #efa59f'),
  colours('#221f6a #333192 #4b4ab4 #6b6bce #9693e2'),
];

/** How the scene is seen on a picture w by h dots (see `viewer`). over: what's different, for a look from another spot. */
function harborView(w, h, over) {
  const wide = w > h;
  return viewer({
    w,
    h,
    wide,
    far: wide ? Math.min(w * 0.62, h * 0.92) : h * 0.57,
    line: Math.round(h * 0.56),
    mid: w * 0.5,
    eye: { x: -0.3, y: 1.6 },
    ...over,
  });
}

/**
 * Paint a rock that hangs: its top is round [x, y, z], rx by rz metres (half), and it goes `deep` metres down to a point. grassy: how
 * thick the grass that hangs over its edge is (0: none).
 */
function rock(s, v, [x, y, z], rx, rz, deep, seed, grassy = 0) {
  const r = dice(seed);
  const around = Math.round(clamp(9 + rx * 0.5, 9, 18));
  const downs = [0, 0.09, 0.27, 0.5, 0.74, 1];
  // rings of corners, one under the other, each a bit out of place
  const lean = [(r() - 0.5) * 0.4, (r() - 0.5) * 0.3];
  const lobes = Array.from({ length: around }, () => 0.84 + r() * 0.3);
  const rings = downs.map((d, k) =>
    // (ring k, d of the way down: its corners)
    Array.from({ length: around }, (_, n) => {
      const a = ((n + (k % 2) * 0.5 + (k ? (r() - 0.5) * 0.5 : 0)) / around) * Math.PI * 2;
      const thin =
        k === downs.length - 1 ? 0 : (1 - d) ** 0.85 * (1 + 0.1 * Math.sin(d * 9 + n)) + (k === 1 ? 0.05 : 0);
      const q = thin * (k < 2 ? 1 : 0.8 + r() * 0.42) * lobes[n];
      return [
        x + Math.cos(a) * rx * q + lean[0] * d * rx,
        y - deep * d * (k && k < 5 ? 0.86 + r() * 0.28 : 1),
        z + Math.sin(a) * rz * q + lean[1] * d * rz,
      ];
    })
  );
  const one = v.far / z;
  /** Paint a facet of it, in a shade of its own. */
  const side = (a, b, c, own) =>
    facet(s, v, a, b, c, 1, (p, i, j, n) => {
      // (grass that hangs over the edge, and stone below it)
      const down = y - p[1];
      const along = Math.atan2(p[2] - z, p[0] - x) * 9;
      if (down < grassy * (0.35 + 0.9 * noise(along * 2.2, seed, 5)))
        return both(GRASS, [n[0] * 0.4, 0.75, n[2] * 0.4], i, j, 0.1 - (down / grassy) * 0.24);
      // (cracks, and layers of stone)
      const worn = cloudy(p[0] * 0.55 + seed, p[1] * 0.4, 6) - 0.5;
      const layer = one > 1.6 && noise(along * 0.5, p[1] * 1.5, seed + 3) > 0.71 ? -0.13 : 0;
      return both(
        ROCK,
        n,
        i,
        j,
        own + worn * 0.24 + layer - clamp(down / deep) * 0.1,
        0.14 * clamp(1 - down / (deep * 0.5))
      );
    });
  for (let k = 0; k < rings.length - 1; k++)
    for (let n = 0; n < around; n++) {
      const m = (n + 1) % around;
      const [a, b, c, d] = [rings[k][n], rings[k][m], rings[k + 1][n], rings[k + 1][m]];
      const own = (r() - 0.5) * 0.14;
      if (k % 2) {
        side(a, b, d, own);
        side(a, d, c, own + (r() - 0.5) * 0.1);
      } else {
        side(a, b, c, own);
        side(b, d, c, own + (r() - 0.5) * 0.1);
      }
    }
  return rings[0];
}

const LIGHT = [255, 190, 110];

/** A colour for something that faces n, as it is, and with the island's lights on. */
function both(list, n, i, j, more = 0, lamps = 0.1) {
  const c = atDusk(list, unit(n), i, j, more);
  return [c, mix(c, LIGHT, lamps)];
}

/** Paint the top of an island whose edge has these corners: grass, a little higher in its middle, with a path. */
function meadow(s, v, edge, [x, y, z], high, seed) {
  for (let n = 0; n < edge.length; n++)
    facet(s, v, edge[n], edge[(n + 1) % edge.length], [x, y + high, z], 1, (p, i, j) => {
      // (worn in some places, with tufts in others)
      const worn = cloudy(p[0] * 0.3 + seed, p[2] * 0.3, 8);
      const tuft = chance(i, j, 9) > 0.9 ? 0.16 : 0;
      return both(GRASS, [-0.2, 1, -0.2], i, j, -0.14 + (worn - 0.5) * 0.5 + tuft);
    });
}

/** Paint a house: [x, y, z] the middle of its front's foot, wide by deep metres, its walls `tall`, its roof `roof` metres more. gable: does its gable look at us? */
function house(s, v, [x, y, z], { wide, deep, tall, roof, tiles = 0, gable = true, own = 0 }) {
  const one = v.far / z;
  const [x0, x1, z1] = [x - wide / 2, x + wide / 2, z + deep];
  const many = Math.max(1, Math.round(wide / 1.5));
  const floors = Math.max(1, Math.round(tall / 2.4));
  /** Its walls, with lit windows in them. */
  const wall = (n, u, up, i, j) => {
    const [f, g] = [(u * many) % 1, ((up / tall) * floors) % 1];
    const k = Math.floor(u * many) + Math.floor((up / tall) * floors) * 7 + own * 3;
    if (up < tall && g > 0.34 && g < 0.8 && f > 0.27 && f < 0.73) {
      const lit = chance(k, own, 71) > 0.35;
      return [lit ? LAMPS[g > 0.6 ? 1 : 2] : [44, 40, 104], LAMPS[g > 0.6 ? 2 : 3]];
    }
    const post = one > 2.4 && (u * wide < 0.24 || (1 - u) * wide < 0.24);
    return both(
      post ? PLANKS : WALLS,
      n,
      i,
      j,
      0.04 + (chance(Math.floor(up * 2), k, 72) - 0.5) * 0.06,
      0.13
    );
  };
  // (how far along a wall and how high up on it a dot is)
  block(s, v, [x0, x1, y, y + tall, z, z1], 1, (face, px, py, pz, i, j) =>
    face === 'front'
      ? wall([0, 0, -1], (px - x0) / wide, py - y, i, j)
      : wall([face === 'left' ? -1 : 1, 0, 0], (pz - z) / deep, py - y, i, j)
  );
  const top = y + tall;
  const out = 0.35;
  /** A slope of its roof: rows of tiles. */
  const slope = (n) => (p, i, j) => {
    const row = one > 2.2 && ((p[1] - top) * 2.6) % 1 < 0.3 ? -0.14 : 0;
    return both(ROOFS[tiles], n, i, j, 0.06 + row, 0.12);
  };
  const ridge = top + roof;
  if (gable) {
    const [a, b] = [[x0 - out, top - 0.15], [x1 + out, top - 0.15]]; // prettier-ignore
    facet(s, v, [x0, top, z], [x1, top, z], [x, ridge - 0.1, z], 1, (p, i, j) => wall([0, 0, -1], (p[0] - x0) / wide, p[1] - y, i, j)); // prettier-ignore
    for (const [[ex, ey], way] of [
      [a, -1],
      [b, 1],
    ]) {
      // prettier-ignore
      const n = unit([way * roof, wide / 2, 0]);
      facet(s, v, [ex, ey, z - out], [ex, ey, z1 + out], [x, ridge, z1 + out], 1, slope(n));
      facet(s, v, [ex, ey, z - out], [x, ridge, z1 + out], [x, ridge, z - out], 1, slope(n));
      cord(
        s,
        v,
        [ex, ey, z - out],
        [x, ridge, z - out],
        1,
        both(ROOFS[tiles], [way * 0.5, 0.6, -0.6], 0, 0, 0.2)
      );
    }
  } else {
    const mid = z + deep / 2;
    const n = unit([0, deep / 2, -roof]);
    const [a, b, c, d] = [[x0 - out, top - 0.15, z - out], [x1 + out, top - 0.15, z - out], [x1 + out - 0.3, ridge, mid], [x0 - out + 0.3, ridge, mid]]; // prettier-ignore
    facet(s, v, a, b, c, 1, slope(n));
    facet(s, v, a, c, d, 1, slope(n));
    for (const [ex, way] of [
      [x0, -1],
      [x1, 1],
    ])
      // prettier-ignore
      facet(s, v, [ex, top, z], [ex, top, z1], [ex, ridge, mid], 1, (p, i, j) => both(WALLS, [way, 0, 0], i, j));
  }
  // a chimney
  if (one > 1.6)
    block(s, v, [x + wide * 0.18, x + wide * 0.18 + 0.5, top + roof * 0.3, ridge + 0.5, z + deep * 0.4, z + deep * 0.4 + 0.5], 1, (face, a, b, c, i, j) => both(ROOFS[0], face === 'front' ? [0, 0, -1] : [-1, 0, 0], i, j, -0.1)); // prettier-ignore
}

/** Paint a round tree, its trunk's foot at [x, y, z], `high` metres high. list: its leaves. */
function tree(s, v, r, [x, y, z], high, list = LEAVES) {
  const one = v.far / z;
  const q = high * one;
  block(s, v, [x - high * 0.035, x + high * 0.035, y, y + high * 0.5, z, z + 0.2], 1, (face, a, b, c, i, j) => both(PLANKS, [0, 0, -1], i, j, -0.06)); // prettier-ignore
  const glowing = list.map((c, n) => mix(mix(c, list[Math.min(list.length - 1, n + 1)], 0.5), LIGHT, 0.08));
  const many = Math.round(clamp(3 + q / 5, 4, 9));
  for (let n = 0; n < many; n++) {
    const up = n / (many - 1);
    const out = 0.28 * Math.sin(Math.PI * (0.2 + up * 0.7));
    const size = high * (0.25 + 0.09 * Math.sin(Math.PI * up)) * one;
    leafy(s, v.sx(x + (r() - 0.5) * 2 * out * high, z), v.sy(y + high * (0.42 + 0.44 * up), z), size, size * 0.8, z - 0.2 + r() * 0.3, 1, [list, glowing], Math.floor(r() * 999), { dim: 0.05 - up * 0.12 }); // prettier-ignore
  }
}

/**
 * A row of clouds as a picture DRIFT dots wide and h high that comes round again: heaps of round puffs about q dots across,
 * pale along their tops, where the sunset catches them, and dark below. tall: how high its highest heaps stand over its lowest, in dots;
 * thin: how far off they are (0: near us, 1: at the horizon), where they're paler.
 */
function billows(h, q, tall, seed, thin) {
  const dots = new Uint8ClampedArray(DRIFT * h * 4);
  const r = dice(seed);
  const near = new Float32Array(DRIFT * h).fill(-1e9);
  const turn = new Float32Array(DRIFT * h * 3); // which way the puff at each dot faces there
  /** Noise that comes round again after DRIFT dots: about `wide` dots to a hill. */
  const round = (x, wide, own) => {
    const many = Math.round(DRIFT / wide);
    return noise((x / DRIFT) * many, own, seed, many);
  };
  /** How high the heaps are at a column, 0 to 1. */
  const crest = (x) => clamp((round(x, q * 9, 1) - 0.3) * 1.7) * 0.72 + round(x, q * 3, 2) * 0.28;
  const puffs = [];
  for (let row = 0; row * q * 0.5 < h + q; row++)
    for (let x = r() * q; x < DRIFT; x += q * (0.42 + r() * 0.5)) {
      const foot = tall * (1 - crest(x)) + q * 0.75;
      const big = q * (row ? 0.75 + r() * 0.55 : 0.42 + r() * 0.5);
      puffs.push([x, foot + row * q * 0.5 + (r() - 0.5) * q * 0.4, big, row * q * 0.7 + r() * q * 0.5]);
    }
  for (const [x, y, big, ahead] of puffs)
    for (let j = Math.max(0, Math.floor(y - big)); j < Math.min(h, y + big); j++)
      for (let i = Math.floor(x - big); i <= x + big; i++) {
        const [a, b] = [(i + 0.5 - x) / big, (j + 0.5 - y) / big];
        const m = ((i % DRIFT) + DRIFT) % DRIFT;
        const rough = 1 + (noise(m / 2.3, j / 2.1, seed + 7) - 0.5) * Math.min(0.6, 3.4 / big);
        const d = (a * a + b * b) * rough;
        if (d > 1) continue;
        const c = Math.sqrt(1 - d);
        const n = j * DRIFT + m;
        const front = ahead + c * big * 0.8;
        if (front < near[n]) continue;
        near[n] = front;
        turn.set([a, b, c], n * 3);
      }
  // where the clouds begin in each column, and about where they do round there
  const top = Array.from({ length: DRIFT }, (_, i) => {
    let j = 0;
    while (j < h && near[j * DRIFT + i] < -1e8) j++;
    return j;
  });
  const over = Math.max(2, Math.round(q * 0.8));
  // (the mean of the columns round each)
  const about = top.map((_, i) => {
    let sum = 0;
    for (let m = -over; m <= over; m++) sum += top[(i + m + DRIFT) % DRIFT];
    return sum / (over * 2 + 1);
  });
  for (let j = 0; j < h; j++)
    for (let i = 0; i < DRIFT; i++) {
      const n = j * DRIFT + i;
      if (near[n] < -1e8) continue;
      const [a, b, c] = turn.subarray(n * 3, n * 3 + 3);
      const down = clamp((j - Math.min(about[i], top[i] + q)) / (q * 2.4 + tall * 0.5)); // 0 along the tops, 1 well below
      const shape = (-b * 0.42 - a * 0.16 + c * 0.1) * (1 - down * 0.5);
      const light = 0.56 - down * 0.5 + shape + thin * 0.24;
      const edge = clamp((-b * 0.95 + a * 0.4 - c * 0.75) * 1.5) * clamp(1.2 - down * 3.4) + thin * 0.16;
      const lined = edge > 0.2 + grain(i, j) * 0.25;
      const colour = lined ? shade(LINING, edge * 0.95, i, j, 0.8) : shade(CLOUD, light, i, j, 0.9);
      dots.set([...colour, 255], n * 4);
    }
  return { w: DRIFT, h, dots };
}

/** Paint a tower: round, its foot at [x, y, z], r metres across (half) and `tall` high. kind: 'light' (a lighthouse) or 'clock'. */
function tower(s, v, [x, y, z], r, tall, kind) {
  const one = v.far / z;
  const up = y + tall;
  /** Paint what goes round: its left and right edge at each height come from wide(u), u from 0 (its foot) to 1. look(a, u, i, j): its colours, a from -1 (left) to 1. */
  const turn = (from, to, wide, look) => {
    for (let j = Math.floor(v.sy(to, z)); j <= v.sy(from, z); j++) {
      const u = clamp((v.sy(from, z) - j) / Math.max(1, v.sy(from, z) - v.sy(to, z)));
      const q = wide(u) * one;
      for (let i = Math.round(v.sx(x, z) - q); i < Math.round(v.sx(x, z) + q); i++) {
        const c = look((i + 0.5 - v.sx(x, z)) / Math.max(q, 0.5), u, i, j);
        if (c) s.put(i, j, z, 1, ...(Array.isArray(c[0]) ? c : [c]));
      }
    }
  };
  /** The way a round wall faces, a from its left to its right edge. */
  const facing = (a) => [a, 0, -Math.sqrt(Math.max(0, 1 - a * a))];
  turn(y, up, (u) => r * (1 - u * (kind === 'light' ? 0.34 : 0.06)), (a, u, i, j) => {
    // (small windows one over the other, a clock, or red and white bands)
    const hole = Math.abs(a) < 0.3 && [0.16, 0.42, 0.68].some((at) => Math.abs(u - at) < 1.4 / (tall * one) + 0.022);
    if (hole) return [LAMPS[1], LAMPS[3]];
    if (kind === 'clock') {
      const face = Math.hypot(a * r, (u - 0.86) * tall) * one;
      if (face < r * one * 0.62) return face < 1.2 ? [CANVAS.indigo[0], CANVAS.indigo[0]] : [[238, 222, 214], LAMPS[3]];
      return both(WALLS, facing(a), i, j, 0.05 + (one > 2 && (u * tall) % 1.1 < 0.2 ? -0.1 : 0), 0.2);
    }
    const band = Math.floor(u * 5) % 2 === 1;
    return both(band ? ROOFS[0] : WALLS, facing(a), i, j, band ? 0 : 0.16, 0.16);
  }); // prettier-ignore
  if (kind === 'light') {
    // the gallery round its top, the lamp room, and its cap
    turn(up, up + tall * 0.03, () => r * 0.95, (a, u, i, j) => both(PLANKS, facing(a), i, j));
    turn(up + tall * 0.03, up + tall * 0.13, () => r * 0.55, (a) => (Math.abs(a) > 0.82 ? [PLANKS[1], PLANKS[2]] : [LAMPS[2], LAMPS[3]]));
    turn(up + tall * 0.13, up + tall * 0.22, (u) => r * 0.72 * (1 - u), (a, u, i, j) => both(ROOFS[0], facing(a), i, j, 0.05)); // prettier-ignore
  } else turn(up, up + tall * 0.42, (u) => r * 1.25 * (1 - u) ** 1.15, (a, u, i, j) => both(ROOFS[1], facing(a), i, j, 0.05 + (one > 2 && (u * tall) % 0.9 < 0.25 ? -0.12 : 0))); // prettier-ignore
}

/** Paint a wooden jetty that sticks out of an island: from [x, y, z], `long` metres to the right (or the left, under 0), on slanting beams. */
function jetty(s, v, [x, y, z], long) {
  const [x0, x1] = [Math.min(x, x + long), Math.max(x, x + long)];
  // (its planks lie across it)
  block(s, v, [x0, x1, y - 0.35, y, z, z + 2.4], 1, (face, a, b, c, i, j) => {
    const n = { front: [0, 0, -1], top: [0, 1, 0], under: [0, -1, 0], left: [-1, 0, 0], right: [1, 0, 0] }[
      face
    ];
    return both(PLANKS, n, i, j, ((a * 1.3 + 90) % 1 < 0.3 ? -0.12 : 0.04) + (face === 'top' ? 0.1 : 0), 0.3);
  });
  const many = Math.max(2, Math.round(Math.abs(long) / 2.6));
  for (let n = 1; n <= many; n++) {
    const at = x + (long * n) / many - Math.sign(long) * 0.2;
    block(s, v, [at - 0.12, at + 0.12, y, y + 1.1, z, z + 0.2], 1, (face, a, b, c, i, j) =>
      both(PLANKS, [-0.6, 0.4, -0.6], i, j, 0.1, 0.3)
    );
    cord(s, v, [at, y - 0.3, z + 0.1], [at - long * 0.34, y - 0.3 - Math.abs(long) * 0.34, z + 0.6], 1, both(PLANKS, [0, 0, -1], n, 1, -0.1), { thick: 0.16 }); // prettier-ignore
  }
  const end = x + long - Math.sign(long) * 0.2;
  lantern(s, v, [end, y + 1.1, z + 0.1], 2.1);
}

const BULBS = [LAMPS[2], [255, 150, 160], [150, 240, 214], LAMPS[3]];

/** Paint a string of small lamps from a to b ([x, y, z] each), hanging `sag` metres lower between them. */
function bulbs(s, v, a, b, sag) {
  const one = v.far / a[2];
  if (one < 3.4) return; // (on a phone there'd be more string than light)
  cord(s, v, a, b, 1, [WALLS[1], [140, 112, 150]], { sag });
  const many = Math.max(3, Math.round((Math.hypot(b[0] - a[0], b[1] - a[1]) * one) / 4.5));
  for (let n = 1; n < many; n++) {
    const t = n / many;
    const [x, y] = [0, 1].map((k) => a[k] + (b[k] - a[k]) * t);
    s.put(
      Math.round(v.sx(x, a[2])),
      Math.round(v.sy(y - sag * 4 * t * (1 - t), a[2])) + 1,
      a[2] - 0.1,
      1,
      LAMPS[n % 2],
      BULBS[n % 4]
    );
  }
}

/** Paint a lamp on a post `tall` metres high. Its light is put on when the scene is played. */
function lantern(s, v, [x, y, z], tall) {
  const one = v.far / z;
  const post = Math.max(0.07, 0.5 / one); // (never thinner than a dot)
  block(s, v, [x - post, x + post, y, y + tall, z, z + 0.1], 1, () => [PLANKS[0], PLANKS[1]]);
  const q = Math.max(0.2, 0.5 / one);
  block(s, v, [x - q, x + q, y + tall - 0.1, y + tall + q * 2.2, z - 0.1, z], 1, (face, a, b) => [b > y + tall + q ? LAMPS[2] : LAMPS[1], LAMPS[3]]); // prettier-ignore
  // (and a lid on it)
  block(s, v, [x - q * 1.4, x + q * 1.4, y + tall + q * 2.2, y + tall + q * 3, z - 0.1, z], 1, () => [
    PLANKS[0],
    PLANKS[1],
  ]);
}

/**
 * Where everything is in a view: the islands (at: the middle of its top; rx and rz: half its size across and ahead; deep: how far it
 * goes down), the ships, and the pier.
 */
function placesOf(v) {
  return v.wide
    ? {
        home: { at: [34.5, -3, 62], rx: 21, rz: 14, deep: 27, falls: [-0.62, 1.7] },
        beacon: { at: [5, 4, 128], rx: 11.5, rz: 9, deep: 28, tall: 20 },
        aloft: { at: [40, 54, 112], rx: 11, rz: 8, deep: 21, falls: [-0.3, 1.5] },
        far: [
          [-52, 26, 300, 15],
          [-182, 14, 330, 23],
          [-96, 9, 420, 26],
          [70, 108, 520, 21],
          [118, 30, 560, 24],
        ],
        flagship: { at: [-14.6, 11.4, 34], yaw: 0.42, size: 1 },
      }
    : {
        home: { at: [-15.5, -2.4, 56], rx: 16, rz: 11, deep: 25, falls: [0.72, 1.5] },
        beacon: { at: [33, 5, 108], rx: 9.5, rz: 8, deep: 28, tall: 18 },
        aloft: { at: [-33, 80, 108], rx: 10, rz: 7.5, deep: 20, falls: [0.35, 1.5] },
        far: [
          [14, 30, 300, 15],
          [-52, 12, 330, 17],
          [95, 118, 420, 22],
          [-20, 14, 560, 24],
        ],
        flagship: { at: [2.4, 18.8, 34], yaw: 0.46, size: 1 },
      };
}

// The houses of the town: how far across and ahead of the island's middle each is, in parts of its size, how high it stands, and what it's like (see `house`).
// prettier-ignore
const TOWN = [
  [0.34, 0.3, 3, { wide: 5.4, deep: 4.5, tall: 5.2, roof: 3, tiles: 0, own: 4 }],
  [-0.24, 0.3, 3, { wide: 4.6, deep: 4.5, tall: 4.4, roof: 2.7, tiles: 1, own: 6 }],
  [-0.5, -0.36, 0.5, { wide: 5.2, deep: 4.4, tall: 4.6, roof: 2.7, tiles: 0, own: 1 }],
  [-0.2, -0.24, 0.6, { wide: 4.4, deep: 4.4, tall: 6.4, roof: 2.9, tiles: 1, own: 2 }],
  [0.14, -0.3, 0.6, { wide: 6.4, deep: 4.4, tall: 4.2, roof: 2.5, tiles: 0, gable: false, own: 3 }],
  [0.5, -0.3, 0.5, { wide: 4.2, deep: 4.2, tall: 5.4, roof: 2.6, tiles: 1, own: 8 }],
  [0.74, -0.1, 0.3, { wide: 3.4, deep: 3.6, tall: 2.9, roof: 2, tiles: 0, own: 5 }],
];

/** Where smoke comes out of the town's chimneys: [x, y, z] of two of them. */
const chimneysOf = ({
  home: {
    at: [x, y, z],
    rx,
    rz,
  },
}) =>
  // (each at the far end of its roof)
  [TOWN[2], TOWN[4]].map(([a, b, high, how]) => [
    x + a * rx + how.wide * (rx / 21) * 0.18 + 0.25,
    y + high + how.tall + how.roof + 0.6,
    z + b * rz + how.deep * 0.4,
  ]);

/** Paint the island with the town and its harbour on it. */
function homeIsland(s, v, { at, rx, rz, deep }) {
  const r = dice(4);
  const [x, y, z] = at;
  const edge = rock(s, v, at, rx, rz, deep, 3, 1.7);
  // (more rocks hang under it, each down to a point of its own)
  for (const [a, b, big, down, own] of [
    [-0.42, -0.35, 0.44, 0.92, 8],
    [0.36, -0.3, 0.36, 0.72, 9],
    [0.06, -0.55, 0.3, 0.5, 12],
    [-0.74, 0, 0.24, 0.42, 21],
    [0.74, 0, 0.2, 0.3, 22],
  ])
    // prettier-ignore
    rock(s, v, [x + a * rx, y - 1.6, z + b * rz], big * rx, big * rz, down * deep, own);
  meadow(s, v, edge, at, 1.2, 4);
  // a terrace behind the first houses
  const up = y + 3;
  block(s, v, [x - rx * 0.44, x + rx * 0.56, y, up, z + 1, z + rz * 0.72], 1, (face, a, b, c, i, j) => {
    // (grass hangs over its wall of blocks)
    if (b > up - 0.5 - noise(a * 1.3, 2, 6) * 0.9) return both(GRASS, [-0.1, 0.8, -0.3], i, j, 0.05);
    const stone = (Math.floor((b - y) * 1.5) % 2 ? 0.5 : 0) + a * 0.7;
    return both(ROCK, face === 'left' ? [-1, 0, 0] : [0, 0, -1], i, j, 0.14 + (chance(Math.floor(stone), Math.floor((b - y) * 1.5), 7) - 0.5) * 0.16);
  }); // prettier-ignore
  const big = rx / 21;
  for (const [a, b, high, how] of TOWN)
    house(s, v, [x + a * rx, y + high, z + b * rz], { ...how, wide: how.wide * big });
  tower(s, v, [x + 0.06 * rx, up, z + 0.42 * rz], 1.9 * big, 10.5, 'clock');
  for (const [a, b, high, list] of [
    [-0.78, -0.2, 6.4, BLOOM],
    [0.92, 0, 6, LEAVES],
    [-0.02, -0.6, 3.6, LEAVES],
    [0.34, -0.62, 3.2, BLOOM],
    [0.62, 0.45, 8.5, LEAVES],
    [-0.44, 0.5, 7.6, BLOOM],
    [-0.66, -0.55, 2.6, LEAVES],
  ])
    tree(s, v, r, [x + a * rx, y + (b > 0.3 ? 3 : 0.3), z + b * rz], high * (0.7 + 0.3 * big), list);
  for (const a of [-0.34, 0.24, 0.54]) lantern(s, v, [x + a * rx, y + 0.3, z - 0.72 * rz], 2);
  // strings of lights from roof to roof
  for (const [a, b, c, d, sag] of [
    [-0.5, 7.9, -0.2, 10.2, 1.5],
    [-0.2, 10.2, 0.14, 7.6, 1.6],
    [0.14, 7.6, 0.5, 8.8, 1.6],
    [0.5, 8.8, 0.74, 5.4, 0.9],
  ])
    bulbs(s, v, [x + a * rx, y + b, z - rz * 0.4], [x + c * rx, y + d, z - rz * 0.4], sag);
  // its harbour: jetties on the side that's open to us
  const side = v.wide ? -1 : 1;
  jetty(s, v, [x + side * rx * 0.8, y - 0.1, z - rz * 0.45], side * 7.5);
}

/** Paint the island with the lighthouse. */
function beaconIsland(s, v, { at, rx, rz, deep, tall }) {
  const r = dice(9);
  const [x, y, z] = at;
  const edge = rock(s, v, at, rx, rz, deep, 31, 1.9);
  rock(s, v, [x - rx * 0.4, y - 1.5, z - rz * 0.3], rx * 0.42, rz * 0.4, deep * 0.66, 33);
  rock(s, v, [x + rx * 0.45, y - 1.5, z - rz * 0.3], rx * 0.36, rz * 0.4, deep * 0.5, 34);
  meadow(s, v, edge, at, 1, 6);
  tower(s, v, [x + rx * 0.16, y + 0.7, z], 2.5, tall, 'light');
  house(s, v, [x - rx * 0.36, y + 0.5, z - 1], {
    wide: 5,
    deep: 4,
    tall: 3.2,
    roof: 2.4,
    tiles: 1,
    gable: false,
    own: 11,
  });
  tree(s, v, r, [x - rx * 0.76, y + 0.2, z], 5.5, LEAVES);
  tree(s, v, r, [x + rx * 0.66, y + 0.2, z - 2], 4.6, BLOOM);
}

/** Paint the small island high up: a windmill, and a great tree in blossom. */
function highIsland(s, v, { at, rx, rz, deep }) {
  const r = dice(12);
  const [x, y, z] = at;
  const edge = rock(s, v, at, rx, rz, deep, 41, 1.9);
  rock(s, v, [x + rx * 0.35, y - 1.5, z - rz * 0.35], rx * 0.5, rz * 0.45, deep * 0.72, 43);
  rock(s, v, [x - rx * 0.5, y - 1.5, z - rz * 0.25], rx * 0.34, rz * 0.4, deep * 0.5, 44);
  meadow(s, v, edge, at, 1, 8);
  const mill = millOf(v, { at, rx });
  tower(s, v, [mill.x, y + 0.4, z], 2, 8, 'mill');
  tree(s, v, r, [x + rx * 0.42, y + 0.3, z - 1], 9.5, BLOOM);
  tree(s, v, r, [x - rx * 0.82, y + 0.1, z], 4.2, LEAVES);
}

/** Where the windmill on that island has its sails: { x, y, z } of their middle, and how long they are. */
const millOf = (v, { at: [x, y, z], rx }) => ({ x: x - rx * 0.32, y: y + 8.6, z, long: 5.6 });

/** Paint a far island, hazy: [x, y, z] the middle of its top, rx: half its size across. */
function farIsland(s, v, [x, y, z, rx], own) {
  const r = dice(60 + own);
  const edge = rock(s, v, [x, y, z], rx, rx * 0.6, rx * (1.3 + r() * 0.5), 50 + own, rx * 0.1);
  rock(s, v, [x + rx * 0.4, y - 1, z - rx * 0.3], rx * 0.45, rx * 0.4, rx * 0.8, 70 + own);
  meadow(s, v, edge, [x, y, z], rx * 0.1, own);
  for (let n = 0; n < 3; n++)
    house(s, v, [x + (n - 1 + r() * 0.5) * rx * 0.45, y, z - n], { wide: rx * 0.24, deep: 4, tall: rx * (0.24 + r() * 0.3), roof: rx * 0.16, tiles: n % 2, own: 20 + n + own }); // prettier-ignore
  tree(s, v, r, [x + rx * 0.72, y, z], rx * 0.4, own % 2 ? BLOOM : LEAVES);
  tree(s, v, r, [x - rx * 0.78, y, z], rx * 0.34, LEAVES);
}

/** The same picture as if it were further off: a good deal of the sky's colour in it. how: how much at the top and at the foot of it. */
function hazed(pics, v, how) {
  for (const { w, h, dots, y } of pics)
    for (let j = 0, k = 0; j < h; j++) {
      const air = skyAt(v, j + y);
      for (let i = 0; i < w; i++, k += 4)
        if (dots[k + 3]) for (let c = 0; c < 3; c++) dots[k + c] += (air[c] - dots[k + c]) * how;
    }
  return pics;
}

/** How light the sky is on row j: 0 at its top, 1 at the horizon. */
const skyLight = (v, j) => 0.03 + 0.72 * clamp(j / v.line) ** 2.1;

/** The colour of the sky on row j, without its pattern of dots. */
function skyAt(v, j) {
  const at = clamp(skyLight(v, j)) * (SKY.length - 1);
  const k = Math.min(SKY.length - 2, Math.floor(at));
  return mix(SKY[k], SKY[k + 1], at - k);
}

/** Paint the sky: from indigo down to the light that the sun has left behind, brightest where it went down. */
function heaven(v) {
  const h = clamp(v.line + 12, 1, v.h); // (of a view from nearby the horizon may be above the picture)
  const dots = new Uint8ClampedArray(v.w * h * 4);
  const sun = v.w * (v.wide ? 0.5 : 0.56);
  for (let j = 0, k = 0; j < h; j++)
    for (let i = 0; i < v.w; i++, k += 4) {
      const near = Math.exp(-(((i - sun) / (v.w * 0.5)) ** 2)) * clamp(j / v.line) ** 4 * 0.3;
      // (thin streaks of cloud, high up)
      const streak = clamp(cloudy(i / 70 + 3, j / 7, 90) - 0.56) * 1.5 * clamp(j / v.line) ** 0.7;
      dots.set([...shade(SKY, skyLight(v, j) + near + streak * 0.5, i, j, 1), 255], k);
    }
  return { w: v.w, h, dots };
}

const PIER = { left: -1.45, right: 1.15, end: 9.4, posts: [2.5, 4.8, 7.1, 9.2] };

/** Paint the pier that we're standing on: planks, posts with a rope between them, and lamps. */
function pier(s, v) {
  const { left, right, end, posts } = PIER;
  block(s, v, [left, right, -0.28, 0, 0.5, end], 1, (face, x, y, z, i, j) => {
    // (planks across it, each with a grain and a shade of its own)
    if (face !== 'top') return both(PLANKS, [0, 0, -1], i, j, -0.1);
    const k = Math.floor(z / 0.27);
    const gap = (z / 0.27 - k) * 0.27 * (v.far / (z * z)) * 1.6 < 1; // (a dot of shadow between two planks)
    const u = z / 0.27 - k; // (from its near edge to its far one)
    const own = (chance(k, 1, 81) - 0.5) * 0.3;
    // (its grain runs along it, in long streaks; its near edge is worn bright)
    const grains = (noise(x * 1.1 + k * 7, u * 3.4 + k * 5, 82) - 0.5) * 0.34;
    const worn = u < 0.16 ? 0.13 : 0;
    const nail = Math.abs(Math.abs(x - (left + right) / 2) - 1.12) < 0.03 && Math.abs(u - 0.5) < 0.16;
    const v0 =
      0.44 + own + grains + worn - (gap ? 0.4 : 0) - (nail ? 0.3 : 0) - clamp(Math.abs(x + 0.15) - 0.9) * 0.3;
    const c = shade(PLANKS, v0, i, j, 0.4);
    return [c, mix(c, LIGHT, 0.24)];
  });
  for (const x of [left + 0.05, right - 0.05]) {
    let last = null;
    for (const [n, z] of posts.entries()) {
      const top = 1.02;
      block(s, v, [x - 0.1, x + 0.1, -0.2, top, z, z + 0.2], 1, (face, a, b, c, i, j) => {
        // (with a turn of rope round its top)
        const n2 = { front: [-0.2, 0.1, -1], top: [0, 1, 0], left: [-1, 0, 0], right: [1, 0, 0], under: [0, -1, 0] }[face];
        if (face === 'top') return both(PLANKS, n2, i, j, 0.2, 0.35);
        const bound = b > top - 0.3 && b < top - 0.12;
        return both(bound ? CANVAS.cream : PLANKS, n2, i, j, (chance(Math.floor(a * 30), n, 84) - 0.5) * 0.14 - (bound ? 0.2 : 0.02), 0.28);
      }); // prettier-ignore
      if (last) cord(s, v, last, [x, top - 0.2, z + 0.1], 1, [[172, 144, 164], [236, 186, 150]], { sag: 0.24, thick: 0.05 }); // prettier-ignore
      last = [x, top - 0.2, z + 0.1];
    }
  }
}

/** Where the luggage on the pier is in a view: [x, z] of the middle of the trunk's front, near us. */
const luggageIn = (v) => (v.wide ? [0.62, 4] : [0.27, 2.17]);

const TRUNK = { wide: 0.56, tall: 0.25, deep: 0.34 };

const LEATHER = colours('#2c1a50 #4c2a66 #7c3f70 #aa6076 #d89284');

const STICKERS = [CANVAS.teal[3], CANVAS.gold[3], CANVAS.cream[4], CANVAS.rose[3]];

/** Paint what somebody has put down on the pier: a travel trunk with brass corners and stickers on it, a small case beside it, and a coil of rope. */
function luggage(s, v) {
  const [x, z] = luggageIn(v);
  const way = { front: [0, 0.1, -1], top: [0, 1, 0], left: [-1, 0, 0], right: [1, 0, 0], under: [0, -1, 0] };
  /** Paint a case: its middle at x0, its front z0 metres off, in a palette, with straps in another. own: which stickers it has. */
  const box = (x0, z0, { wide, tall, deep }, list, strap, own) =>
    block(s, v, [x0 - wide / 2, x0 + wide / 2, 0, tall, z0, z0 + deep], 1, (face, a, b, c, i, j) => {
      // (u: across it, from -1 to 1; up: how high up it is, in parts of it)
      const [u, up] = [((a - x0) / wide) * 2, b / tall];
      const n = way[face];
      if (face === 'top') return both(Math.abs(Math.abs(u) - 0.5) < 0.1 ? strap : list, n, i, j, 0.16, 0.3);
      if (face !== 'front') return both(list, n, i, j, -0.05, 0.3);
      const corner = Math.abs(u) > 0.86 && (up < 0.2 || up > 0.84);
      if (corner) return both(CANVAS.gold, n, i, j, 0.18, 0.3);
      if (Math.abs(up - 0.68) < 0.035) return both(list, n, i, j, -0.3, 0.3); // (where it opens)
      if (Math.abs(Math.abs(u) - 0.5) < 0.1) return both(up > 0.5 && up < 0.66 ? CANVAS.gold : strap, n, i, j, up > 0.5 && up < 0.66 ? 0.2 : 0, 0.3);
      if (Math.abs(u) < 0.13 && up > 0.56 && up < 0.78) return both(CANVAS.gold, n, i, j, 0.24, 0.3); // (its lock)
      // stickers from where it has been
      for (const [k, [su, sup, q]] of [[-0.76, 0.34, 0.13], [-0.16, 0.24, 0.15], [0.26, 0.4, 0.13], [0.74, 0.44, 0.1]].entries()) { // prettier-ignore
        const d = Math.hypot((u - su) * (wide / tall) * 0.5, up - sup);
        if (d < q && (k + own) % 3) return [STICKERS[(k + own) % 4], mix(STICKERS[(k + own) % 4], LAMPS[2], 0.4)].map((c0) => (d < q * 0.4 ? mix(c0, [60, 40, 110], 0.5) : c0)); // prettier-ignore
      }
      return both(list, n, i, j, 0.02, 0.3);
    }); // prettier-ignore
  box(x, z, TRUNK, LEATHER, CANVAS.plum, 1);
  box(x - 0.48, z + 0.12, { wide: 0.34, tall: 0.2, deep: 0.13 }, CANVAS.teal, CANVAS.indigo, 2); // prettier-ignore
  // the rope: three turns of it, one on top of the other
  const [rx, rz] = v.wide ? [-1.02, 4.1] : [-0.86, 2.3];
  const at = [rx, 0.1, rz];
  carve(s, v, { at, frame: turned(0), reach: 0.34 }, 1, (a, b, c) =>
    Math.min(...[-0.065, 0, 0.065].map((y, k) => Math.hypot(Math.hypot(a, c) - 0.2 + k * 0.012, b - y) - 0.036)),
    (p, n, i, j) => both(CANVAS.cream, n, i, j, -0.24 + (Math.floor(Math.atan2(p[2], p[0]) * 9 + p[1] * 30) % 2 ? 0.1 : -0.06), 0.3)
  ); // prettier-ignore
}

/** Where the lamps on the pier are, each [x, y, z]: on top of every other post. */
const LAMPPOSTS = [
  [PIER.left + 0.05, 1.02, PIER.posts[1] + 0.1],
  [PIER.right - 0.05, 1.02, PIER.posts[3] + 0.1],
];

// How the ships of the fleet look: what kind, and their colours. The first is the one that's moored near us.
const FLEET = [
  { kind: 'clipper', canvas: ['cream', 'cream', 'indigo'], belt: 'gold', trim: 'rose' },
  { kind: 'tub', canvas: ['rose', 'cream'], belt: null, trim: 'gold' },
  { kind: 'liner', canvas: ['teal'], belt: 'cream', trim: 'gold' },
  { kind: 'tub', canvas: ['gold', 'cream'], belt: null, trim: 'teal' },
  { kind: 'clipper', canvas: ['plum', 'rose'], belt: 'cream', trim: 'gold' },
  { kind: 'liner', canvas: ['indigo', 'plum'], belt: 'gold', trim: 'cream' },
];

/** Paint ship n of the fleet by itself, `long` dots from end to end, seen from `yaw`, and a bit from below (or above, under 0): its cut-outs. */
function shipCut(n, long, yaw, below = 0.12) {
  const how = FLEET[n];
  const real = { clipper: 22, tub: 12.5, liner: 29 }[how.kind];
  const w = Math.ceil(long * 1.3) + 6;
  const h = Math.ceil((long * 17) / real) + 8;
  const s = plate(w, h, 2);
  const z = 200;
  const far = (long / real) * z;
  const v = viewer({ w, h, far, mid: w / 2, line: h * 0.36 + below * far, eye: { x: 0, y: 0 } });
  const { place, k } = paintShip(s, v, { ...how, at: [0, below * z, z], yaw });
  const prop = propOf(v, place, k);
  const [i, j] = [Math.round(w / 2), Math.round(h * 0.36)];
  prop.to = [prop.to[0] - i, prop.to[1] - j];
  return cutOut(s).map((pic) => ({ ...pic, x: pic.x - i, y: pic.y - j, prop }));
}

// The rows of clouds: how far below the horizon each begins, how big its puffs are and how high its heaps (in parts of what's below
// the horizon), and how far off it is (see `billows`).
const ROWS = [
  [-0.035, 0.03, 0.05, 1],
  [0.0, 0.045, 0.085, 0.72],
  [0.06, 0.072, 0.14, 0.46],
  [0.17, 0.11, 0.2, 0.24],
  [0.34, 0.165, 0.28, 0.08],
  [0.6, 0.23, 0.36, 0],
];

/** Row n of a view's clouds, painted: how far down it begins, and its picture. */
function cloudRow(v, n) {
  const room = v.h - v.line;
  const [from, q, tall, thin] = ROWS[n];
  const next = ROWS[n + 1];
  const until = next ? next[0] + next[2] + next[1] * 1.6 : 1.02;
  return billows(
    Math.ceil((until - from) * room) + 2,
    Math.max(3.2, q * room),
    Math.max(4, tall * room),
    11 + n,
    thin
  );
}

/**
 * Sky Harbor's pictures, w by h dots, each { w, h, dots }: the sky, six rows of clouds, from the far one on, and then cut-outs (see
 *), each as it is and with its lights on: the far islands, the lighthouse's, the one high up, the town's, the ship that's moored,
 * the pier, and the ships that sail by. (over: see harborView)
 */
function* harborPictures(w, h, over) {
  const v = harborView(w, h, over);
  const places = placesOf(v);
  yield heaven(v);
  for (let n = 0; n < ROWS.length; n++) yield cloudRow(v, n);
  /** Paint something on a sheet of its own, and cut it out. */
  const alone = (draw) => {
    const s = plate(w, h, 2);
    draw(s);
    return cutOut(s);
  };
  yield* hazed(
    alone((s) => places.far.forEach((at, n) => farIsland(s, v, at, n))),
    v,
    0.5
  );
  yield* hazed(
    alone((s) => beaconIsland(s, v, places.beacon)),
    v,
    0.14
  );
  yield* hazed(
    alone((s) => highIsland(s, v, places.aloft)),
    v,
    0.14
  );
  yield* alone((s) => homeIsland(s, v, places.home));
  yield* alone((s) => paintShip(s, v, { ...FLEET[0], ...places.flagship }));
  // (the pier, with what's been put down on it)
  yield* alone((s) => {
    pier(s, v);
    luggage(s, v);
  });
  for (const [n, long, yaw, below] of SAILING) yield* shipCut(n, Math.max(8, long * v.far / 245), yaw, below); // prettier-ignore
}

// The ships that are painted to sail by, and for the win: which of the fleet, how long in dots (in a window where 245 dots are a metre, a metre off), from where it's seen.
const SAILING = [
  [1, 46, 0.5, 0.1],
  [2, 54, 0.16, 0.06],
  [3, 30, -0.5, 0.05],
  [4, 40, 2.7, 0.08],
  [5, 34, 0.25, 0.05],
  [1, 22, 0.35, 0.05],
  [3, 16, 2.6, 0.05],
  [4, 15, 0.3, 0.04],
  [2, 20, 2.9, 0.04],
];

// ---------------- what there is to show ----------------

/** A picture w by h dots with nothing on it: what's put on it is all that's seen. (Like `picture`, and clear() wipes it.) all: its dots as whole numbers. */
function onNothing(w, h) {
  const paper = new ImageData(w, h);
  const { data } = paper;
  return {
    w,
    h,
    all: new Uint32Array(data.buffer),
    /** Paint a dot (z isn't used here: what's painted last is in front). */
    put(i, j, z, colour, a = 1) {
      if (i < 0 || j < 0 || i >= w || j >= h || a <= 0) return;
      const k = (j * w + i) * 4;
      const there = data[k + 3] / 255;
      for (let n = 0; n < 3; n++)
        data[k + n] = there ? data[k + n] + (colour[n] - data[k + n]) * Math.max(a, 1 - there) : colour[n];
      data[k + 3] = (there + (1 - there) * a) * 255;
    },
    /** Wipe it. */
    clear: () => data.fill(0),
    /** Put it on the canvas. */
    show: (ctx) => ctx.putImageData(paper, 0, 0),
  };
}
/** How far the lights are on, `win` seconds into a win (null: none is playing). */
const lightsOn = (win) => (win == null ? 0 : eased(swell(win, 0.1, 0.75, 3.35, 3.95)));
/** How a place [x, y, z] is seen with nothing else in the picture: `one` dots to a metre, on column i and row j, from so many metres over it. */
const aimedAt = (w, h, [x, y, z], one, i, j, over) =>
  viewer({ w, h, wide: false, far: one * z, line: j - over * one, mid: i, eye: { x, y: y + over } });
/**
 * For SHOWS: an island by itself, floating. paintIt: paints it (see highIsland); place: where it is, as placesOf has it; tall: how many metres fit in
 * the height; foot: on which row its top is (in parts of the height); more(pic, v, place, t, on, down): what moves on it, `down` dots lower than it was painted.
 */
const island = (paintIt, place, tall, foot, more) => {
  /** How it's looked at: a bit from above. */
  const look = (w, h) =>
    aimedAt(w, h, place.at, Math.min(h / tall, (w / place.rx) * 0.4), w / 2, h * foot, 7);
  return {
    /** It, as it is and with its lights on. */
    paint(w, h) {
      const s = plate(w, h, 2);
      paintIt(s, look(w, h), place);
      return cutOut(s);
    },
    /** Lets it float up and down. */
    play(w, h, pics) {
      const v = look(w, h);
      const pic = onNothing(w, h);
      const it = ready(...pics);
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        pic.clear();
        const on = lightsOn(win);
        const down = Math.round(Math.sin(t * 0.55) * 1.6);
        putOn(pic.all, w, h, it, 0, down, on);
        more(pic, v, place, t, on, down);
        pic.show(ctx);
      };
    },
  };
};
/** For SHOWS: ship n of the fleet by itself, `long` of the picture's width, seen from `yaw`. */
const byItself = (n, long, yaw) => ({
  /** It, as it is and with its lamps on. */
  paint: (w) => shipCut(n, w * long, yaw, 0.06),
  /** It hangs in the air, a little up and down; for its win it goes off in a shower of sparks, and comes back. */
  play(w, h, pics) {
    const pic = onNothing(w, h);
    const it = { ...ready(...pics), prop: pics[0].prop };
    const way = yaw > 1.57 ? -1 : 1;
    /** Draw it for a moment. */
    return (ctx, t, win) => {
      pic.clear();
      const [i, j] = [w / 2, h * 0.44 + Math.sin(t * 0.8) * 1.4];
      if (win == null) {
        putOn(pic.all, w, h, it, Math.round(i), Math.round(j));
        drawPropeller(pic, it.prop, Math.round(i), Math.round(j), t * 7, 0.5);
      } else {
        // (out on one side, and in again on the other)
        const far = win < 1.9 ? clamp((win - 0.35) / 1.55) ** 2 : -((1 - clamp((win - 1.9) / 1.7)) ** 2);
        drawRisen(
          pic,
          pic.all,
          { it, i: i + way * far * w * 1.2, j: j - Math.abs(far) * h * 0.24, there: 1, age: win, way },
          win,
          ALIGHT[FLEET[n].canvas[0]]
        );
      }
      pic.show(ctx);
    };
  },
});
/** For SHOWS: the scene as it is in a wide window, seen up close. at: the place that's in the middle ([x, y, z], metres); tall: how many metres of it fit in the height; from: how far to the side we stand. */
function close([x, y, z], tall, from = -0.3) {
  /** How it's looked at. */
  const aim = (w, h) => {
    const one = h / tall; // dots to a metre there
    return {
      far: one * z,
      line: Math.round(h / 2 - (1.6 - y) * one),
      mid: w / 2 - (x - from) * one,
      eye: { x: from, y: 1.6 },
      wide: true,
    };
  };
  return {
    /** Its pictures. */
    paint: (w, h) => harborPictures(w, h, aim(w, h)),
    /** Plays it. */
    play: (w, h, pics) => harborPlay(w, h, pics, aim(w, h)),
  };
}
/**
 * For SHOWS: the open sky over the clouds, and the ships that sail by. line: where the horizon is (in parts of the height); ships: [which of the fleet, how long
 * (in parts of the height), from where it's seen, how high up (0: the top), dots a second, when], the far ones first. rises: do they only come up in a win?
 */
const openSky = (line, ships, rises) => {
  /** How it's looked at. */
  const look = (w, h) => harborView(w, h, { line: Math.round(h * line) });
  return {
    /** The sky, the rows of clouds and the ships. */
    *paint(w, h) {
      const v = look(w, h);
      yield heaven(v);
      for (let n = 0; n < ROWS.length; n++) yield cloudRow(v, n);
      for (const [n, long, yaw] of ships) yield* shipCut(n, h * long, yaw, 0.06);
    },
    /** Puts them together. */
    play(w, h, pics) {
      const v = look(w, h);
      const pic = picture(w, h);
      const all = new Uint32Array(pic.dots.buffer, pic.dots.byteOffset, w * h);
      const sky = new Uint32Array(pics[0].dots.buffer, pics[0].dots.byteOffset, pics[0].w * pics[0].h);
      const rows = ROWS.map(([from], n) => rowReady(pics[1 + n], Math.round(v.line + from * (h - v.line))));
      // (ship n, as it is and with its lamps on)
      const cuts = ships.map((_, n) => {
        const [now, lit] = pics.slice(1 + ROWS.length + n * 2);
        return { ...ready(now, lit), prop: now.prop };
      });
      const stars = starsIn(v);
      /** Draw a ship: on its way, or (see `rises`) coming up in a win. */
      const sail = (n, t, win, on) => {
        const [, , yaw, high, speed, when] = ships[n];
        const it = cuts[n];
        const way = yaw > 1.57 ? -1 : 1;
        if (rises) {
          const age = (win ?? 0) - when;
          if (age < 0) return;
          const up = eased(clamp(age / 2.2));
          const i = w * (0.5 + way * (speed + age * 0.06));
          drawRisen(pic, all, { it, i, j: rows[4].top + it.h - (rows[4].top + it.h - high * h) * up, there: clamp((3.9 - win) / 0.5), age, way }, win, ALIGHT[FLEET[ships[n][0]].canvas[0]]); // prettier-ignore
          return;
        }
        const span = w + it.w * 2.2;
        const i = Math.round(((((t * speed + when * span) % span) + span) % span) - it.w * 1.1);
        const j = Math.round(high * h + Math.sin(t * 0.7 + n) * 1.2);
        if (on) halo(pic, i, j, it.w * 0.66, ALIGHT[FLEET[ships[n][0]].canvas[0]][1], 0.4 * on);
        putOn(all, w, h, it, i, j, on);
        drawPropeller(pic, it.prop, i, j, t * 7, 0.5);
      };
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        const on = lightsOn(win);
        all.set(sky);
        drawStars(pic, v, stars, t);
        drawMoon(pic, v);
        for (let n = 0; n < rows.length; n++) {
          // (the ships are behind the near clouds)
          if (n === 4) for (let k = 0; k < ships.length; k++) sail(k, t, win, on);
          putRow(all, w, h, rows[n], Math.floor(t * SPEEDS[n]) + n * 97);
        }
        pic.show(ctx);
      };
    },
  };
};

const SHOWS = {
  scene: { paint: harborPictures, play: harborPlay },
  // (in a function, for what painting and playing it share)
  airship: (() => {
    const places = { flagship: { at: [0, 11.4, 34], yaw: 0.42, size: 1 } };
    /** How it's looked at: from below, as from the pier. */
    const look = (w, h) =>
      aimedAt(w, h, places.flagship.at, Math.min(w / 25.5, h / 18), w * 0.53, h * 0.42, -9.8);
    return {
      /** It, as it is and with its lamps on. */
      paint(w, h) {
        const s = plate(w, h, 2);
        paintShip(s, look(w, h), { ...FLEET[0], ...places.flagship });
        return cutOut(s);
      },
      /** With its flags, its propeller and its crew. */
      play(w, h, pics) {
        const v = look(w, h);
        const pic = onNothing(w, h);
        const it = ready(...pics);
        const flag = flagshipIn(v, places);
        /** Draw it for a moment. */
        return (ctx, t, win) => {
          pic.clear();
          const on = lightsOn(win);
          const lift = Math.round(
            Math.sin(t * 0.7) * 1.6 - (win == null ? 0 : eased(swell(win, 0.5, 1.5, 2.8, 3.85)) * h * 0.05)
          );
          drawFlagship(pic, pic.all, it, flag, t, lift, win, on);
          pic.show(ctx);
        };
      },
    };
  })(),
  windmill: island(
    highIsland,
    { at: [0, 54, 112], rx: 11, rz: 8, deep: 21, falls: [-0.3, 1.5] },
    41,
    0.43,
    (pic, v, place, t, on, down) => {
      // (its waterfall, and its sails)
      drawFall(pic, fallIn(v, place), t, down);
      drawMill(pic, v, millOf(v, place), t, down);
    }
  ),
  lighthouse: island(
    beaconIsland,
    { at: [0, 4, 128], rx: 11.5, rz: 9, deep: 28, tall: 20 },
    54,
    0.52,
    (pic, v, { at, rx, tall }, t, on, down) => {
      // (its light)
      const lamp = [v.sx(at[0] + rx * 0.16, at[2]), v.sy(at[1] + 0.7 + tall * 1.08, at[2]) + down];
      drawBeams(pic, lamp, t, pic.w * 0.5);
      if (on) drawBeams(pic, lamp, t + 2.9, pic.w * 0.5 * on);
      halo(pic, ...lamp, 4, LAMPS[3], 0.9);
    }
  ),
  pink: byItself(1, 0.72, 0.5),
  teal: byItself(2, 0.86, 0.22),
  gold: byItself(3, 0.72, 2.64),
  plum: byItself(4, 0.84, 2.8),
  hedgehog: {
    /** Its trunk, and a small case beside that. */
    paint(w, h) {
      const s = plate(w, h, 2);
      luggage(s, nearTrunk(w, h));
      return s.pictures.slice(0, 2);
    },
    /** With the hedgehog on it. */
    play(w, h, [now, lit]) {
      const v = nearTrunk(w, h);
      const pic = onNothing(w, h);
      const it = ready({ ...now, x: 0, y: 0 }, lit);
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        pic.clear();
        putOn(pic.all, w, h, it, 0, 0, lightsOn(win) * 0.5);
        drawTraveller(pic, v, t, win);
        pic.show(ctx);
      };
    },
  },
  town: close([34.5, 2.6, 62], 33, 30),
  friends: close([-0.34, 0.52, 8.95], 2.3),
  lamp: close([PIER.left + 0.2, 1, PIER.posts[1] + 0.1], 1.5),
  clouds: openSky(
    0.42,
    [
      [2, 0.34, 0.25, 0.3, -0.34, 0.9],
      [3, 0.26, 2.64, 0.2, -0.3, 0.55],
      [1, 0.42, 0.5, 0.26, -0.06, 1.3],
    ],
    true
  ),
  fleet: openSky(
    0.74,
    [
      [4, 0.17, 0.3, 0.2, 1, 0.2],
      [3, 0.16, 2.6, 0.56, 0.9, 0.55],
      [2, 0.62, 0.2, 0.62, 2.6, 0.62],
      [1, 0.42, 0.5, 0.26, 4, 0.3],
      [5, 0.56, 2.9, 0.36, 3, 0.86],
    ],
    false
  ),
};
/** How the trunk on the pier is seen, big. */
function nearTrunk(w, h) {
  const [x, z] = luggageIn({ wide: false });
  const one = Math.min(w, h) / 0.78;
  return viewer({
    w,
    h,
    wide: false,
    far: one * z,
    line: h * 0.93 - 1.6 * one * 0.4,
    mid: w * 0.56 - x * one,
    eye: { x: 0, y: 1.6 * 0.4 },
  });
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
/** SVG drawn in its own units, put at (x, y) and scaled by s (sx, sy to stretch or flip). */
const put = (inner, x, y, sx, sy = sx) =>
  `<g transform="translate(${fx(x)} ${fx(y)}) scale(${+sx.toFixed(4)} ${+sy.toFixed(4)})">${inner}</g>`;

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="sky-harbor ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- showing them ----------------
// Every picture here is painted by the code above, a few hundred dots across at most, and shown
// big. That's done once, in a worker (a thread of its own, running this same file), so the page
// never waits for it. An element of this file's own, <sky-harbor-view>, then plays it for as long as it's
// on a page: a dozen times a second it puts together the pictures that were painted, and draws
// smoke, sparks and the like dot by dot. It rests while it's out of sight.

/** The HTML for something in SHOWS, `w` x `h` px, each of its dots `dot` px big. */
function view(what, w, h, dot) {
  const [across, down] = [Math.ceil(w / dot), Math.ceil(h / dot)];
  return `<sky-harbor-view data-shows="${what}" data-across="${across}" data-down="${down}" data-place="${fx(w)} ${fx(h)} ${dot}" style="left:${fx((w - across * dot) / 2)}px;width:${across * dot}px;height:${down * dot}px"></sky-harbor-view>`;
}
/** One thing from the scene, `size` px across. */
const model = (what, size) => box(size, size, view(what, size, size, clamp(Math.round(size / 90), 2, 6)));
/** Something that fills a box of `w` x `h` px, painted about `rows` dots high (more where it's upright). */
const filling = (what, w, h, rows = LINES) =>
  box(w, h, view(what, w, h, clamp(Math.round(Math.min(h, w / 1.33) / rows), 2, 8)), 'sky-harbor-cut');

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

if (typeof customElements !== 'undefined' && !customElements.get('sky-harbor-view'))
  customElements.define(
    'sky-harbor-view',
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
          this.classList.add('sky-harbor-on');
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
export const paper = 'linear-gradient(#3a3295, #8f78bb)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'airship', name: { en: 'Airship', es: 'Dirigible' }, draw: (s) => airship(s), win },
  {
    id: 'town',
    name: { en: 'Floating town', es: 'Pueblo flotante' },
    fills: true,
    wide: true,
    draw: (w, h) => town(w, h),
    win,
  },
  { id: 'windmill', name: { en: 'Windmill island', es: 'Isla del molino' }, draw: (s) => windmill(s), win },
  { id: 'hedgehog', name: { en: 'Hedgehog traveler', es: 'Erizo viajero' }, draw: (s) => hedgehog(s), win },
  {
    id: 'friends',
    name: { en: 'Friends on the pier', es: 'Amigos en el muelle' },
    fills: true,
    draw: (w, h) => friends(w, h),
    win,
  },
  {
    id: 'clouds',
    name: { en: 'Sea of clouds', es: 'Mar de nubes' },
    fills: true,
    wide: true,
    draw: (w, h) => clouds(w, h),
    win,
  },
  { id: 'small-ship', name: { en: 'Small airship', es: 'Dirigible pequeño' }, draw: (s) => ship(s), win },
  {
    id: 'lighthouse',
    name: { en: 'Lighthouse island', es: 'Isla del faro' },
    draw: (s) => lighthouse(s),
    win,
  },
  { id: 'liner', name: { en: 'Long airship', es: 'Dirigible largo' }, draw: (s) => ship(s, 'teal'), win },
  {
    id: 'fleet',
    name: { en: 'Airships at dusk', es: 'Dirigibles al anochecer' },
    fills: true,
    wide: true,
    draw: (w, h) => fleet(w, h),
    win,
  },
  {
    id: 'lamp',
    name: { en: 'Pier lamp', es: 'Farol del muelle' },
    fills: true,
    draw: (w, h) => pierLamp(w, h),
    win,
  },
  {
    id: 'striped',
    name: { en: 'Striped airship', es: 'Dirigible a rayas' },
    draw: (s) => ship(s, 'plum'),
    win,
  },
];
