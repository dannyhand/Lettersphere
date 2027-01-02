// The airships of Sky Harbor, painted dot by dot (js/sky-harbor.js puts them in its sky): a balloon out of strips
// of canvas with fins, and a wooden boat hung under it, with a cabin, portholes, ropes and lamps.
//
// A ship's own places are in metres from the middle of its balloon: x towards its bow, y up, z to its far side.
// Each is painted twice at once: as it is, and with its lights on.
import { clamp, colours, mix, shade, steps } from './pixel-paint.js';
import { carve, cord, dot, egg, lightOn, turned, unit } from './pixel-solid.js';

// ---------------- colours ----------------
// each from dark to light, as they are at dusk
export const CANVAS = {
  cream: colours('#4f4788 #7b70ae #b0a2c8 #dccdd8 #f8ebdc'),
  indigo: colours('#1f1a5c #322c82 #4b45aa #6d69cc #9a95e6'),
  rose: colours('#4a2162 #7c377f #b05794 #d984a4 #f4b8b6'),
  teal: colours('#153c60 #21647f #389894 #6cc3b2 #b4e6ca'),
  gold: colours('#5c3256 #935250 #cb8346 #efb559 #fce09a'),
  plum: colours('#2c1753 #482578 #6d3d9c #9764bc #c597da'),
};
export const PLANKS = colours('#2b1a44 #47305c #6d4a66 #9a6b6c #c99878 #ecc79a');
export const LAMPS = colours('#f08a46 #ffb95e #ffdd93 #fff6d8');
const BRASS = colours('#4a2c5c #8a5060 #cc8c54 #f4cc84');
// the same canvas with a lamp in the balloon: from its far ends to right over the lamp
export const ALIGHT = {
  cream: colours('#d98a54 #f5b56a #ffd88c #ffeeb8 #fffbe2'),
  indigo: colours('#4636a6 #6250d2 #8a72f0 #b598ff #dcc4ff'),
  rose: colours('#a83a78 #d9568a #ff7f92 #ffa89c #ffd2b8'),
  teal: colours('#1a7f92 #2cb0aa #5fdcbc #9ff5cf #d8ffe2'),
  gold: colours('#c0622c #ec8a34 #ffb04a #ffd06c #fff0a8'),
  plum: colours('#6a2c9c #9246c8 #ba6ce8 #dc9aff #f6ccff'),
};
const ROPE = [[92, 78, 128], [150, 112, 120]]; // prettier-ignore
const PANE = [[255, 196, 112], [255, 240, 196]]; // prettier-ignore
export const PEACH = [255, 190, 160]; // the light of the sky just over the horizon

// ---------------- light ----------------
const SKYLIGHT = unit([-0.5, 0.78, -0.5]); // from high up on the left, and a bit behind us
const GLOW = unit([0.82, 0.02, 0.55]); // from where the sun went down
const CLOUDS = [0, -1, 0]; // and what the clouds throw back up

/** The colour of something that faces `n` (in the scene), in the light of dusk. more: lighter than its light says. rim: how much of the sunset's light it takes. */
export function atDusk(list, n, i, j, more = 0, rim = 1) {
  const v = lightOn(n, [[SKYLIGHT, 0.68], [CLOUDS, 0.16]], 0.1) + more; // prettier-ignore
  const edge = clamp(dot(n, GLOW) * 1.9 - 0.42) * rim;
  const c = shade(list, v, i, j, 0.85);
  return edge > 0 ? mix(c, PEACH, steps(edge * 0.85, i, j)) : c;
}

// ---------------- the ships ----------------
/**
 * The kinds of ship. nose and tail: how far its balloon reaches from its thickest part; round: how thick it is (half);
 * hull: [half its length, half its width, its depth], drop: how far its rail is below the balloon; at: how far its hull is ahead
 * of the thickest part; cabin: [from, to, high] along the hull; gores: how many strips its balloon has;
 * windows: how far apart its portholes are; engine: how far back along the hull its two engines are, and how big.
 */
export const KINDS = {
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
export const engineOf = ({ engine: [back, size], hull, at, round, drop }) => ({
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
export function airship(s, v, ship, what = 1) {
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
export function spot(v, place, p) {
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
export function propOf(v, place, k) {
  const { x, high, side, size } = engineOf(k);
  // (the engine on our side: the nearer one of the two)
  const near = place([x, high, -side])[2] < place([x, high, side])[2] ? -side : side;
  return { ...spot(v, place, [x - size * 1.02, high, near]), long: size * 1.25 };
}
