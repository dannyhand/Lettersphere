// The scenes of Castle and Treasure, as shapes for js/lowpoly.js: a castle by
// day, and a dragon asleep on its gold by night. All our own drawing: nothing in them
// comes from any other game.
//
// Each scene is a function of `wide` (0 on a phone held upright, up to 1 on a
// wide window, where there's more to fill at the sides), which returns:
//   view    where it's looked at from, for camera()
//   light   for paint()
//   draw    (s, cam) draws what never moves on s (Shapes)
//   parts   the things that move, each with the frames of its movement:
//             { name, n: how many frames, draw(s, k): frame k,
//               from, to: corners of a box it never leaves,
//               free: nothing of the scene is ever in front of it (the page may move it about) }
//   spots   points the page draws things at itself (smoke, sparkles, fire), and
//           the ways that things go which it moves (the ducks, the mouse)
//
// The sky isn't in them: the page draws it (js/backgrounds-retro.js), with
// its clouds, stars and fireworks, behind the scene.
//
// js/painting.js paints a scene once: a picture of what's still, and a sheet
// of all the frames of its parts. layout() says where each frame is, on the
// sheet and on the screen; the painting and the page both ask it.

import { Shapes, camera, blank, paint, blend, shade, clamp, ease, cloudy } from './lowpoly.js';
import { seeded, between, pick } from './bg-kit.js';

/** Turn (0 to 1 is all the way round) as an up-and-down number from -1 to 1. */
const wave = (t) => Math.sin(t * Math.PI * 2);

/**
 * The ground as square tiles, `step` wide, from z0 (near) to z1 (far off), each
 * corner at height(x, z) in colour(x, z). Only as wide at each distance as the
 * camera can see.
 */
function ground(s, cam, z0, z1, step, height, colour) {
  for (let z = z0; z < z1; z += step) {
    const reach = Math.ceil(((z + step - cam.eye[2]) * cam.wide * 1.1 + 2) / step) * step;
    for (let x = -reach; x < reach; x += step) {
      // the point of the ground at (a, b)
      const corner = (a, b) => [a, height(a, b), b];
      const [a, b] = [corner(x, z), corner(x + step, z)];
      const [c, d] = [corner(x + step, z + step), corner(x, z + step)];
      const tints = [a, b, c, d].map((p) => colour(p[0], p[2]));
      s.tri(a, d, c, [tints[0], tints[3], tints[2]]);
      s.tri(a, c, b, [tints[0], tints[2], tints[1]]);
    }
  }
}

// ======================================================================
// The castle
// ======================================================================
const STONE = { light: '#bdb7a8', mid: '#a8a294', dark: '#8a8578' };
const CASTLE_AT = [0, 3.3, 33]; // where the castle stands
const RIVER_Z = 13; // how far off the river is, about

/** Draw something on s at the castle's own place. */
function atCastle(s, draw) {
  s.push(...CASTLE_AT);
  draw();
  s.pop();
}
/** A row of battlements along a wall's top, from `from` to `to` across (or deep). */
function battlements(s, from, to, y, at, deep = false) {
  for (let q = from; q <= to + 0.01; q += 0.9)
    if (deep) s.box(at, y, q, 0.5, 0.55, 0.5, STONE.light);
    else s.box(q, y, at, 0.5, 0.55, 0.5, STONE.light);
}
// the corner towers: [x, z, height], and every flag: [x, top, z, length, colour]
const TOWERS = [
  [-5.6, -3.6, 5.6],
  [5.6, -3.6, 5.6],
  [-5.6, 3.6, 6.4],
  [5.6, 3.6, 6.4],
];
const FLAGS = [...TOWERS.map(([x, z, h]) => [x, h + 4.2, z, 1.4, '#d23a2c']), [0, 14.5, 1.6, 1.9, '#e6b52e']];
const WINDOWS = [
  [-1.5, 5.4],
  [0, 5.4],
  [1.5, 5.4],
  [-1.5, 3.9],
  [1.5, 3.9],
];

/** Walls, gatehouse, towers and keep: all but the flags and the gate. */
function castleWalls(s) {
  const { mid, dark, light } = STONE;
  const blue = ['#2f5fa8', '#28528f'];
  s.box(0, 0, 3.5, 11, 3.6, 0.9, dark);
  s.box(-5.5, 0, 0, 0.9, 3.6, 8, dark);
  s.box(5.5, 0, 0, 0.9, 3.6, 8, mid);
  for (const x of [-3.45, 3.45]) s.box(x, 0, -3.5, 4.3, 3.6, 0.9, mid);
  battlements(s, -5.2, -1.6, 3.6, -3.75);
  battlements(s, 1.6, 5.2, 3.6, -3.75);
  // the gatehouse, with its dark doorway
  for (const x of [-1.35, 1.35]) s.box(x, 0, -3.7, 1.1, 5, 1.7, mid, { top: light });
  s.box(0, 3, -3.7, 1.8, 2, 1.5, mid, { top: light });
  battlements(s, -1.7, 1.75, 5, -4.3);
  s.box(0, 0, -3.4, 1.7, 3, 0.2, '#241c14');
  for (const [x, z, h] of TOWERS) {
    s.drum(x, 0, z, 1.5, 1.35, h, 8, mid, { cols: [mid, dark, mid] });
    s.drum(x, h, z, 1.73, 1.73, 0.45, 8, light);
    s.drum(x, h + 0.45, z, 1.96, 0, 2.7, 8, blue[0], { cols: blue });
    s.box(x, h + 3, z, 0.08, 1.25, 0.08, '#6b5a3c');
  }
  // the keep and its turret
  s.box(0, 0, 1.2, 5, 7.6, 3.6, mid, { top: light });
  battlements(s, -2.2, 2.3, 7.6, -0.4);
  for (const x of [-2.3, 2.3]) battlements(s, -0.3, 2.7, 7.6, x, true);
  s.drum(0, 7.6, 1.6, 1.25, 1.15, 2.6, 8, dark, { cols: [mid, dark] });
  s.drum(0, 10.2, 1.6, 1.75, 0, 3, 8, blue[0], { cols: blue });
  s.box(0, 13, 1.6, 0.09, 1.55, 0.09, '#6b5a3c');
  for (const [x, y] of WINDOWS) s.box(x, y, -0.62, 0.42, 0.85, 0.1, '#2a2430');
  // a long banner on each side of the gate
  for (const x of [-3.4, 3.4]) {
    s.quad([x - 0.6, 3.1, -4], [x + 0.6, 3.1, -4], [x + 0.6, 0.9, -4], [x - 0.6, 0.9, -4], '#a92b25');
    s.tri([x - 0.6, 0.9, -4], [x + 0.6, 0.9, -4], [x, 0.35, -4], '#a92b25');
    s.tri([x, 2.6, -4.05], [x + 0.35, 2, -4.05], [x - 0.35, 2, -4.05], '#e6b93a');
    s.tri([x, 1.4, -4.05], [x + 0.35, 2, -4.05], [x - 0.35, 2, -4.05], '#d3a42c');
  }
}
/** Flag i of the castle, k (0 to 5) of the 6 frames of its waving. */
function castleFlag(s, i, k) {
  const [x, y, z, long, c] = FLAGS[i];
  /** How far a point `t` along the flag is lifted, and swung back, by the wind. */
  const lift = (t) => wave(k / 6 + i * 0.37 - t * 0.8) * 0.22 * t;
  for (let q = 0; q < 3; q++) {
    const [a, b] = [q / 3, (q + 1) / 3];
    /** The flag's top edge (up: 1) or bottom one (-1), t along it. */
    const edge = (t, up) => [x + long * t, y - 0.4 + up * 0.4 * (1 - t * 0.85) + lift(t), z - lift(t) * 1.4];
    s.quad(edge(a, -1), edge(a, 1), edge(b, 1), edge(b, -1), q % 2 ? shade(c, 0.86) : c, { lit: 1 });
  }
}
/** The bars of the castle's gate, `up` (0 shut, to 2.5) off the ground. */
function gateBars(s, up) {
  for (let x = -0.6; x < 0.7; x += 0.4) s.box(x, 0.1 + up, -4.3, 0.1, 2.9 - up, 0.09, '#5a5145');
  for (let y = 0.6 + up; y < 3; y += 0.6) s.box(0, y, -4.3, 1.6, 0.1, 0.09, '#5a5145');
}

/** A bridge along z, 8 long: a hump of stone slabs between two low walls. */
function stoneBridge(s) {
  /** How high its arch is, k along it (-4 to 4). */
  const rise = (k) => 0.55 + 0.75 * Math.cos((k / 4) * 1.35);
  for (let i = -4; i < 4; i++) {
    const [a, b] = [rise(i), rise(i + 1)];
    s.quad([-1.1, a, i], [-1.1, b, i + 1], [1.1, b, i + 1], [1.1, a, i], i % 2 ? '#a79f8c' : '#b5ad99');
    for (const q of [-1.1, 1.1]) {
      const out = q * 1.27;
      const low = [q, -1, i + 1];
      s.quad([q, -1, i], [q, a + 0.5, i], [q, b + 0.5, i + 1], low, i % 2 ? '#8e8776' : '#9a927f');
      s.quad([out, -1, i], [out, a + 0.5, i], [out, b + 0.5, i + 1], [out, -1, i + 1], '#8e8776');
      s.quad([q, a + 0.5, i], [q, b + 0.5, i + 1], [out, b + 0.5, i + 1], [out, a + 0.5, i], '#c0b8a4');
    }
  }
  for (const x of [-1.25, 1.25])
    for (const e of [-4, 4]) s.box(x, -0.6, e, 0.55, 2.1, 0.55, '#a39b88', { top: '#c6beaa' });
}

/** A cottage with timbers and a thatched roof. */
function cottage(s) {
  s.box(0, 0, 0, 3.2, 1.9, 2.6, '#d8c9a4');
  for (const x of [-1.6, 0, 1.6]) s.box(x, 0, -1.32, 0.18, 1.9, 0.1, '#5c412a');
  s.box(0, 0.9, -1.32, 3.2, 0.16, 0.1, '#5c412a');
  s.box(0.8, 0, -1.36, 0.7, 1.35, 0.1, '#6d4a2a');
  s.box(-0.8, 1.05, -1.36, 0.6, 0.55, 0.1, '#ffd98a', { lit: 1 });
  s.roof(0, 1.85, 0, 3.8, 1.7, 3.3, '#b08a3c', '#cbb98f');
  s.box(1.1, 2.6, 0.3, 0.5, 1.4, 0.5, '#8b857a');
}
/** A windmill without its sails. */
function mill(s) {
  s.drum(0, 0, 0, 1.25, 0.85, 3.6, 6, '#d9cdb0', { cols: ['#d9cdb0', '#c4b793'] });
  s.drum(0, 3.6, 0, 1, 0, 1.1, 6, '#7a4a32', { cols: ['#7a4a32', '#6b3f2b'] });
}
/** The windmill's four sails, turned by `a` (they're 3.7 up, and 1.1 in front of its middle). */
function millSails(s, a) {
  s.push(0, 3.7, -1.1, { roll: -a });
  for (let q = 0; q < 4; q++) {
    s.push(0, 0, 0, { roll: (q * Math.PI) / 2 });
    s.box(0, 0, 0, 0.14, 2.9, 0.08, '#5c412a');
    s.quad([0.07, 0.6, 0], [0.07, 2.85, 0], [0.75, 2.85, 0], [0.6, 0.6, 0], '#f1e8d2');
    s.pop();
  }
  s.pop();
}

/** A sheep without its head, which goes at its +x end. */
function sheep(s, r) {
  s.blob(0, 0.62, 0, 0.62, 0.42, 0.42, '#efeadd', r, { lumpy: 0.1, vary: 0.1 });
  for (const x of [-0.32, 0.32]) for (const z of [-0.2, 0.2]) s.box(x, 0, z, 0.12, 0.35, 0.12, '#3b332c');
}
/** A sheep's head: up (k = 0), halfway (1) or down in the grass (2). */
function sheepHead(s, k) {
  s.push(0.55, 0.78, 0, { roll: -0.15 - k * 0.5 });
  s.box(0.22, -0.14, 0, 0.44, 0.28, 0.26, '#3f362e');
  s.box(0.05, 0.02, 0, 0.18, 0.16, 0.44, '#4a4037');
  s.pop();
}

/** A duck on the water, facing +x: a white one, or a yellow duckling half as big. k: 0 to 3, how it bobs. */
function duck(s, k, little) {
  const [white, wing] = little ? ['#f4d152', '#e0b93c'] : ['#f6f3ea', '#dcd7c8'];
  s.push(0, [0, 0.03, 0.05, 0.03][k], 0, { s: little ? 0.56 : 1, roll: [0, 0.05, 0, -0.05][k] });
  const r = seeded(3);
  s.blob(0, 0.12, 0, 0.44, 0.24, 0.27, white, r, { lumpy: 0.05 });
  s.tri([-0.34, 0.2, -0.12], [-0.62, 0.42, 0], [-0.34, 0.2, 0.12], white);
  for (const z of [-0.24, 0.24]) s.blob(-0.06, 0.2, z, 0.28, 0.13, 0.06, wing, r, { lumpy: 0.05 });
  s.drum(0.3, 0.2, 0, 0.12, 0.1, 0.3, 5, white);
  s.blob(0.34, 0.6, 0, 0.17, 0.16, 0.15, white, r, { lumpy: 0.05 });
  s.box(0.55, 0.52, 0, 0.2, 0.08, 0.13, '#f0922e');
  for (const z of [-0.15, 0.15]) s.box(0.4, 0.61, z, 0.07, 0.08, 0.02, '#20242c', { lit: 1 });
  s.pop();
  // the ripples behind it
  for (const z of [-1, 1]) {
    const [from, to] = little ? [0.3, 0.62] : [0.45, 1.05];
    s.quad([-from, 0, z * 0.12], [-from, 0, z * 0.2], [-to, 0, z * 0.42], [-to, 0, z * 0.34], '#c4e2ee', {
      lit: 1,
    });
  }
}

/** A round tree, its leaves in colour c. */
function roundTree(s, r, c) {
  s.drum(0, 0, 0, 0.28, 0.18, 1.5, 5, '#6a4a2b');
  s.blob(0, 2.4, 0, 1.25, 1.15, 1.25, c, r, { lumpy: 0.16, vary: 0.16 });
  s.blob(0.5, 3.3, 0.2, 0.8, 0.75, 0.8, shade(c, 1.12), r, { lumpy: 0.16, vary: 0.16 });
}
/** A pine. */
function pineTree(s) {
  s.drum(0, 0, 0, 0.22, 0.18, 0.8, 5, '#5d4228');
  s.drum(0, 0.7, 0, 1.25, 0.35, 1.5, 6, '#35602f', { cols: ['#35602f', '#2d5429'] });
  s.drum(0, 1.7, 0, 1, 0.2, 1.4, 6, '#3c6b34', { cols: ['#3c6b34', '#325c2d'] });
  s.drum(0, 2.7, 0, 0.75, 0, 1.4, 6, '#457739', { cols: ['#457739', '#3a6732'] });
}
/** A bale of hay. */
const hayBale = (s) => s.box(0, 0, 0, 1.1, 0.75, 0.75, '#d5ae45', { top: '#e6c566' });

/** The castle on its hill by day: a river and a bridge, a cottage, a windmill, sheep. */
function castle(wide) {
  const r = seeded(5);
  const tight = 1 - clamp(wide / 0.25); // 1 on a phone held upright, where what's at the sides is brought in
  const bumps = cloudy(3);
  const patches = cloudy(8);
  /** The middle of the river (its z) at x. */
  const river = (x) => RIVER_Z + Math.sin(x * 0.22) * 1.6;
  /** The middle of the road (its x) at z: straight to the gate for the last of the way. */
  const road = (z) => Math.sin(z * 0.16 + 0.5) * 2.2 * (z < 24 ? 1 : Math.max(0, 1 - (z - 24) / 6));
  /** 1 in the river, 0 on land, between them on its banks. */
  const wet = (x, z) => 1 - ease(1.5, 2.7, Math.abs(z - river(x)));
  /** How high the ground is: the castle's hill, higher ones far off, and rising sides. */
  const height = (x, z) => {
    const hill = ease(18, 29, z) * 3.4 * (1 - ease(9, 20, Math.abs(x)));
    const hills = z > 38 ? ease(40, 70, z) * (5 + bumps(x * 0.12, z * 0.12) * 7) : 0;
    const sides = ease(9, 20, Math.abs(x)) * 2.2 * bumps(x * 0.2, z * 0.2);
    // (the river cuts through whatever rises at the sides)
    const w = wet(x, z);
    return (hill + hills + sides) * (1 - w) + bumps(x * 0.5, z * 0.5) * 0.35 - w * 1.5;
  };
  /** Its colour: grass in patches, the road, mud by the river. */
  const colour = (x, z) => {
    let c = blend('#5f8a33', '#8aa646', bumps(x * 0.23 + 9, z * 0.23));
    c = blend(c, '#4b7430', ease(0.55, 0.9, patches(x * 0.3, z * 0.3)) * 0.7);
    if (z < 30) c = blend(c, '#a98d5c', (1 - ease(0.75, 1.5, Math.abs(x - road(z)))) * 0.95);
    const m = wet(x, z);
    if (m > 0.05 && m < 0.75) c = blend(c, '#8d7a4e', 0.6); // the mud of the banks
    return shade(c, 1 + (patches(x * 1.7, z * 1.7) - 0.5) * 0.16);
  };

  const COTTAGE = [-6.3 + tight * 1.1, 19.1]; // where the cottage is
  /** Draw something at the cottage's place. */
  const atCottage = (s, draw) => {
    const [x, z] = COTTAGE;
    s.push(x, height(x, z), z, { turn: 0.45 });
    const out = draw();
    s.pop();
    return out;
  };
  /** Where a point of the cottage is in the scene. */
  const cottageSpot = (p) => {
    const s = new Shapes();
    return atCottage(s, () => s.place(p));
  };

  const MILL = [-12.4 + tight * 0.8, 47]; // the windmill on the hill behind
  const MILL_SIZE = 1.45;
  const SHEEP = [
    [3.6, 21.6, 0.5],
    [5, 23.2, 2.4],
    [-3.6 + tight * 0.9, 6.2, 2.8],
    [8.6, 17.4, 0.2],
  ];
  /** Where the ducks swim: `t` (0 to 1) of the way along their bit of the river, by its near bank. */
  const swim = (t) => {
    const x = -5.3 + tight * 0.6 + t * (3.6 - tight * 0.5);
    return [x, -0.55, river(x) - 0.5];
  };
  /** Draw something at sheep i's place (its head end is +x). */
  const atSheep = (s, i, draw) => {
    const [x, z, turn] = SHEEP[i];
    s.push(x, height(x, z), z, { turn, s: 0.85 });
    draw();
    s.pop();
  };

  /** Draw a tree at (x, z), k times the usual size, turned any way. */
  const plant = (s, x, z, k, draw) => {
    s.push(x, height(x, z) - 0.1, z, { turn: r() * 6, s: k });
    draw();
    s.pop();
  };

  return {
    view: { eye: [1.2, 10.5, -9], at: [0, 3.4 + wide * 2.4, 16], tall: 0.6 - wide * 0.17 },
    light: {
      ambient: [0.5, 0.52, 0.58],
      sun: { from: [-0.55, 0.75, -0.55], colour: [0.72, 0.68, 0.59] },
      mist: { colour: '#c3d6dc', from: 34, to: 78 },
    },

    /** What never moves: the land, the bridge, the buildings, the trees. */
    draw(s, cam) {
      ground(s, cam, -6, 60, 1, height, colour);
      s.push(road(river(0)), 0, river(0), { turn: -0.12 });
      stoneBridge(s);
      s.pop();
      atCastle(s, () => castleWalls(s));
      atCottage(s, () => cottage(s));
      const [mx, mz] = MILL;
      s.push(mx, height(mx, mz) - 0.4, mz, { s: MILL_SIZE });
      mill(s);
      s.pop();
      SHEEP.forEach((_, i) => atSheep(s, i, () => sheep(s, r)));
      // trees near and far (the ones off the screen cost next to nothing)
      for (const [x, z, k] of [
        [-6.6, 5.5, 1.05],
        [7, 7, 1.2],
        [-8.5, 9.5, 1.1],
        [9.5, 20, 1.1],
        [-10.4, 22, 1.2],
        [6.9, 19, 0.8],
        [13.5, 31, 1.4],
        [-7, 1, 0.9],
      ]) {
        const c = r() < 0.4 ? '#5d8a2f' : '#4c7a2c';
        plant(s, x, z, k, () => roundTree(s, r, c));
      }
      for (const [x, z, k] of [
        [10, 26, 1.3],
        [12, 24, 1.2],
        [-11.5, 28, 1.3],
        [15, 29, 1.4],
        [17, 36, 1.5],
        [11, 41, 1.5],
        [-8.3, 42, 1.2],
        [8, 43, 1.5],
      ])
        plant(s, x, z, k, () => pineTree(s));
      // a wood on either side, for wide windows
      for (let i = 0; i < 90; i++) {
        const side = i % 2 ? 1 : -1;
        const x = side * between(r, 13, 48);
        const z = between(r, 4, 54);
        const k = between(r, 1, 1.6);
        const kind = r();
        const bare = wet(x, z) > 0 || Math.abs(x) > (z - cam.eye[2]) * cam.wide * 1.1 + 3;
        const byMill = Math.hypot(x - mx, z - mz) < 6;
        if (bare || byMill) continue;
        if (kind < 0.65) plant(s, x, z, k, () => pineTree(s));
        else plant(s, x, z, k, () => roundTree(s, r, kind < 0.8 ? '#5d8a2f' : '#4c7a2c'));
      }
      // a fence and two bales of hay by the road
      for (let i = 0; i < 5; i++) {
        const x = 2.9 + i * 1.25;
        const z = 8.2 - i * 0.3;
        const y = height(x, z);
        s.box(x, y - 0.2, z, 0.16, 1.2, 0.16, '#7a5733');
        if (i === 4) break;
        s.push(x + 0.62, y + 0.55, z - 0.15, { turn: 0.235 });
        s.box(0, 0, 0, 1.3, 0.13, 0.09, '#8d6840');
        s.box(0, -0.35, 0, 1.3, 0.13, 0.09, '#8d6840');
        s.pop();
      }
      for (const [x, z, turn] of [
        [4.3, 6.2, 0.3],
        [5.4, 6, 0.9],
      ]) {
        s.push(x, height(x, z), z, { turn });
        hayBale(s);
        s.pop();
      }
      // stones and tufts of grass
      for (let i = 0; i < 34; i++) {
        const x = (r() - 0.5) * 20;
        const z = 1 + r() * 24;
        if (Math.abs(x - road(z)) < 1.6 || wet(x, z) > 0.02) continue;
        const y = height(x, z);
        if (r() < 0.4) s.blob(x, y + 0.05, z, 0.22, 0.18, 0.22, '#8c877b', r);
        else {
          s.tri([x - 0.12, y, z], [x, y + 0.45, z], [x + 0.04, y, z], '#7fae3f');
          s.tri([x + 0.05, y, z + 0.05], [x + 0.2, y + 0.38, z], [x + 0.2, y, z + 0.05], '#6d9a36');
        }
      }
    },

    parts: [
      // the river: every tile brightens and darkens in its own time
      {
        name: 'river',
        n: 8,
        from: [-60, -0.7, 9],
        to: [60, -0.4, 18],
        /** The water at frame k. */
        draw(s, k) {
          for (let x = -42; x < 42; x++)
            for (let z = 9; z < 18; z += 0.5) {
              if (Math.abs(z + 0.25 - river(x + 0.5)) > 3) continue;
              const t = 0.5 + 0.5 * wave(patches(x * 0.9, z * 1.8) * 2.5 + k / 8);
              const c = t > 0.985 ? '#d6eef5' : blend('#2f6f9e', '#5fa6c6', t);
              s.quad([x, -0.55, z], [x, -0.55, z + 0.5], [x + 1, -0.55, z + 0.5], [x + 1, -0.55, z], c);
            }
        },
      },
      // a duck and her two ducklings, painted in one place: the page moves them (see `swim`)
      ...[0, 1, 2].map((i) => {
        const [x, y, z] = swim(0.5);
        return {
          name: `duck${i}`,
          n: 8,
          free: true, // (nothing ever stands in front of them)
          from: [x - 1.1, y, z - 0.45],
          to: [x + 1.1, y + 0.9, z + 0.45],
          /** The duck at frame k: 4 of it going right, then 4 going left. */
          draw(s, k) {
            s.push(x, y, z, { turn: k < 4 ? -0.1 : Math.PI + 0.1 });
            duck(s, k % 4, i > 0);
            s.pop();
          },
        };
      }),
      // the flags, each a little out of step with the next
      ...FLAGS.map(([x, y, z, long], i) => ({
        name: `flag${i}`,
        n: 6,
        from: [CASTLE_AT[0] + x - 0.1, CASTLE_AT[1] + y - 1.1, CASTLE_AT[2] + z - 0.4],
        to: [CASTLE_AT[0] + x + long, CASTLE_AT[1] + y + 0.3, CASTLE_AT[2] + z + 0.4],
        /** The flag at frame k of its waving. */
        draw: (s, k) => atCastle(s, () => castleFlag(s, i, k)),
      })),
      // the windmill's sails: a quarter turn, and it's as it was
      {
        name: 'sails',
        n: 8,
        from: [MILL[0] - 5, 0, MILL[1] - 3],
        to: [MILL[0] + 5, 14, MILL[1] - 1],
        /** The sails at frame k. */
        draw(s, k) {
          s.push(MILL[0], height(...MILL) - 0.4, MILL[1], { s: MILL_SIZE });
          millSails(s, (k / 8) * (Math.PI / 2));
          s.pop();
        },
      },
      // the sheep's heads: up, halfway, and down in the grass
      ...SHEEP.map(([x, z], i) => ({
        name: `sheep${i}`,
        n: 3,
        from: [x - 1.1, height(x, z) - 0.1, z - 1.1],
        to: [x + 1.1, height(x, z) + 1.3, z + 1.1],
        /** The sheep's head at frame k. */
        draw: (s, k) => atSheep(s, i, () => sheepHead(s, k)),
      })),
      // the gate: its bars go up (only for a win; the page draws the light inside)
      {
        name: 'gate',
        n: 7,
        from: [CASTLE_AT[0] - 0.9, CASTLE_AT[1], CASTLE_AT[2] - 4.4],
        to: [CASTLE_AT[0] + 0.9, CASTLE_AT[1] + 3.1, CASTLE_AT[2] - 3.5],
        /** The gate at frame k: shut at 0, open at 6. */
        draw: (s, k) => atCastle(s, () => gateBars(s, (k / 6) * 2.5)),
      },
    ],

    spots: {
      chimney: cottageSpot([1.1, 4.1, 0.3]),
      windows: [
        ...WINDOWS.map(([x, y]) => [CASTLE_AT[0] + x, CASTLE_AT[1] + y + 0.42, CASTLE_AT[2] - 0.7]),
        cottageSpot([-0.8, 1.32, -1.45]),
      ],
      gate: [CASTLE_AT[0], CASTLE_AT[1], CASTLE_AT[2] - 4.4],
      swim,
    },
  };
}

// ======================================================================
// The dragon's treasure
// ======================================================================
const DRAGON = { light: '#4fae6c', mid: '#3f8f56', dark: '#347a49', wing: ['#c06a35', '#a95a2c'] };
const HORN = '#e8dfc0';
const GOLD = '#ffd84a';
const GEMS = ['#e0403a', '#3aa0e0', '#4bc46a', '#b06be0'];
export const BREATHS = 8; // the frames of its breathing: from breathed out to breathed in
export const WAKES = 7; // ...and of its waking (for a win), after those

/**
 * One of the dragon's wings, from its root through its tips ([x, y, z] each):
 * skin between long bones, its edge curving in from each to the next. k: how
 * light it is (the far one is darker).
 */
function dragonWing(s, root, tips, k) {
  const [light, deep] = DRAGON.wing.map((c) => shade(c, k));
  const inner = shade(DRAGON.wing[1], k * 0.72);
  for (let i = 0; i < tips.length - 1; i++) {
    const [a, b] = [tips[i], tips[i + 1]];
    const dip = a.map((v, q) => ((v + b[q]) / 2) * 0.84 + root[q] * 0.16);
    const edge = i % 2 ? deep : light;
    s.tri(root, a, dip, [inner, edge, deep]);
    s.tri(root, dip, b, [inner, deep, edge]);
  }
  for (const [x, y, z] of tips) {
    // a bone: thick at the root and thin at the tip, just in front of the skin
    const [rx, ry, rz] = [root[0], root[1], root[2] - 0.05];
    const long = Math.hypot(x - rx, y - ry);
    const [ox, oy] = [-(y - ry) / long, (x - rx) / long]; // (square to it)
    s.quad([rx - ox * 0.12, ry - oy * 0.12, rz], [rx + ox * 0.12, ry + oy * 0.12, rz], [x + ox * 0.04, y + oy * 0.04, z - 0.05], [x - ox * 0.04, y - oy * 0.04, z - 0.05], shade('#3b8551', k)); // prettier-ignore
  }
  const [x, y, z] = tips[0];
  s.tri(
    [x - 0.1, y - 0.06, z - 0.06],
    [x - 0.2, y + 0.42, z - 0.06],
    [x + 0.1, y - 0.02, z - 0.06],
    shade(HORN, k)
  ); // (its claw)
}

/**
 * The dragon, curled up on its gold, its head at the front. breath: 0 (out)
 * to 1 (in); wake: 0 asleep, 1 its head up and its mouth open. Returns where
 * its nose and its open mouth are.
 */
function dragon(s, breath, wake) {
  const r = seeded(77); // (the same bumps on every frame)
  const { mid, dark, light } = DRAGON;
  const skin = [mid, dark];
  const up = breath * 0.16; // how much its back rises
  s.push(0, 2.5, 13.2, { s: 1.06 });
  /** A row of spines along a neck or tail. */
  const spines = (path) => {
    for (let i = 0; i < path.length - 1; i++) {
      const [a, ra] = path[i];
      const [b, rb] = path[i + 1];
      const y = (a[1] + b[1]) / 2 + (ra + rb) / 2;
      // a point t of the way along this length, h above its top
      const at = (t, h) => [a[0] + (b[0] - a[0]) * t, y + h, a[2] + (b[2] - a[2]) * t];
      s.tri(at(0.25, -0.12), at(0.5, 0.28 + 0.15 * (ra + rb)), at(0.65, -0.12), '#d9a637');
    }
  };
  s.blob(0.3, 1.15 + up * 0.5, 0.7, 2.9 + up * 0.3, 1.75 + up, 2, mid, r, { lumpy: 0.07, vary: 0.14 });
  s.blob(2.3, 0.7 + up * 0.3, -0.2, 1.25, 1.3 + up * 0.4, 1.35, dark, r, { lumpy: 0.08, vary: 0.12 });
  const neck = [
    [[-2, 1.5 + up * 0.7, 0.7], 1.15],
    [[-3.2, 1.7 + up * 0.5 + wake * 0.7, -0.1], 0.92],
    [[-3.7 + wake * 0.3, 1.3 + up * 0.2 + wake * 1.5, -1.3], 0.74],
    [[-3.1 + wake * 0.4, 0.75 + wake * 2.1, -2.5], 0.62],
    [[-2 + wake * 0.2, 0.45 + wake * 2.2, -3.1], 0.56],
  ];
  const tail = [
    [[3, 0.6, 0.3], 0.85],
    [[4.1, 0.2, -0.9], 0.62],
    [[3.9, -0.2, -2.4], 0.46],
    [[2.6, -0.45, -3.4], 0.32],
    [[1.4, -0.6, -3.7], 0.2],
    [[0.5, -0.55, -3.6], 0.08],
  ];
  for (const path of [neck, tail]) {
    s.tube(path, skin);
    spines(path);
  }
  s.tri([0.55, -0.35, -3.62], [-0.25, -0.5, -3.2], [-0.35, -0.45, -3.95], '#d9a637'); // the tail's tip

  // the head: asleep its chin is on the gold; awake it's up, and tipped back a little
  s.push(-1.15 + wake * 0.1, 0.55 + wake * 2.1, -3.75, { turn: -0.3, s: 1.32, roll: wake * 0.38 });
  s.box(0, -0.45, 0, 1.35, 0.95, 1.15, mid, { taper: 0.78, top: light });
  const gape = ease(0.45, 1, wake) * 0.5; // how far its mouth is open
  s.push(0.5, -0.12, 0, { roll: gape * 0.4 }); // its muzzle
  s.box(0.6, -0.16, 0, 1.3, 0.46, 0.86, dark, { taper: 0.76, top: light });
  for (const z of [-0.2, 0.2]) s.box(1.12, 0.26, z, 0.12, 0.08, 0.1, '#16261b');
  for (const x of [0.25, 0.62, 1])
    s.tri([x - 0.09, -0.14, -0.45], [x, -0.36, -0.47], [x + 0.09, -0.14, -0.45], '#f4efdc');
  const nose = s.place([1.3, 0.25, -0.1]);
  s.pop();
  s.push(0.45, -0.3, 0, { roll: -gape }); // its jaw
  s.box(0.6, -0.2, 0, 1.22, 0.2, 0.8, '#c9c17a');
  if (gape > 0.05) s.box(0.6, 0, 0, 1.1, 0.05, 0.6, '#8f2f2a');
  s.pop();
  const mouth = s.place([1.75, -0.2, 0]);
  for (const z of [-1, 1]) {
    s.push(-0.42, 0.38, z * 0.36, { tip: z * -0.5, roll: 0.95 });
    s.drum(0, -0.1, 0, 0.17, 0.11, 0.6, 5, HORN, { cols: [HORN, shade(HORN, 0.86)] });
    s.drum(0, 0.5, 0, 0.11, 0, 0.65, 5, HORN, { cols: [HORN, shade(HORN, 0.86)] });
    s.pop();
    s.tri([-0.55, 0.2, z * 0.5], [-1.15, 0.5, z * 1.15], [-0.6, -0.25, z * 0.56], DRAGON.wing[0]); // an ear
  }
  // the eye on the side we see: a dark line, or open and shining
  s.box(0.3, 0, -0.55, 0.48, 0.32, 0.12, '#5cbd79');
  if (wake < 0.2) s.box(0.3, 0.04, -0.63, 0.44, 0.09, 0.05, '#16261b');
  else {
    s.box(0.3, 0.02, -0.63, 0.4, 0.26, 0.05, '#ffd23a', { lit: 1 });
    s.box(0.33, 0.02, -0.67, 0.11, 0.26, 0.04, '#16261b');
  }
  s.pop();

  // a front leg, with its paw under its chin
  s.tube(
    [
      [[-1.5, 1.1 + up * 0.4, 0], 0.62],
      [[-1.3, 0.6, -1.3], 0.42],
      [[-0.5, 0.2, -2.3], 0.36],
    ],
    skin
  );
  s.blob(-0.2, 0.15, -2.6, 0.72, 0.36, 0.5, mid, r, { lumpy: 0.08, vary: 0.12 });
  for (const z of [-0.36, -0.05, 0.26]) {
    s.push(0.36, 0.1, -2.6 + z, { roll: -1.9 });
    s.drum(0, 0, 0, 0.11, 0, 0.42, 4, HORN);
    s.pop();
  }
  // its wings, folded over its back, and opening as it wakes
  const root = [-1.2, 2.3 + up, -0.5];
  const tips = [
    [-0.6 - wake * 0.7, 4.7 + wake * 0.75, 0.4],
    [1.6, 4.35 + wake * 0.9, -0.2],
    [3.3 + wake * 0.35, 2.9 + wake * 0.75, -0.8],
    [3.9 + wake * 0.3, 1.5 + wake * 0.35, -1],
  ].map(([x, y, z], i) => [x, y + up * (1.6 - i * 0.3), z]);
  dragonWing(
    s,
    [root[0] + 0.9, root[1], 0.8],
    tips.map(([x, y, z]) => [x * 0.94 + 0.85, y * 0.94 + 0.2, z + 1.4]),
    0.62
  );
  dragonWing(s, root, tips, 1);
  s.pop();
  return { nose, mouth };
}

/** An open chest of gold. */
function chest(s, r) {
  s.box(0, 0, 0, 2, 1, 1.25, '#7c4f2a', { top: '#f3c63f' });
  for (const x of [-0.8, 0, 0.8]) s.box(x, 0, 0, 0.16, 1.04, 1.32, '#c9992f');
  s.push(0, 1, 0.62, { tip: -0.95 }); // its lid, open
  s.box(0, 0, -0.62, 2, 0.55, 1.25, '#8a5a31', { taper: 0.8 });
  for (const x of [-0.8, 0, 0.8]) s.box(x, 0, -0.62, 0.16, 0.6, 1.3, '#c9992f', { taper: 0.8 });
  s.pop();
  for (let i = 0; i < 14; i++) {
    const c = r() < 0.8 ? GOLD : pick(r, GEMS);
    s.blob((r() - 0.5) * 1.6, 1.02 + r() * 0.18, (r() - 0.5) * 0.9, 0.16, 0.1, 0.16, c, r, { vary: 0.3 });
  }
}
/** A crown with points and jewels round its rim. */
function crown(s, r) {
  s.drum(0, 0, 0, 0.62, 0.68, 0.4, 10, '#f0c040', { open: true, cols: ['#f0c040', '#dba92f'] });
  for (let k = 0; k < 10; k += 2) {
    // a point of its rim, at angle a (in tenths of a turn)
    const at = (a, R, y) => [Math.cos((a / 10) * Math.PI * 2) * R, y, Math.sin((a / 10) * Math.PI * 2) * R];
    s.tri(at(k, 0.68, 0.4), at(k + 0.5, 0.74, 0.95), at(k + 1, 0.68, 0.4), '#ffd95a');
    s.blob(...at(k + 0.5, 0.68, 0.2), 0.12, 0.12, 0.12, k % 4 ? GEMS[0] : GEMS[1], r, { lumpy: 0.1 });
  }
}
/** A sword with its point in the ground. */
function sword(s, r) {
  s.box(0, -0.4, 0, 0.34, 2.5, 0.08, '#cfd5e0');
  s.box(0, 2.1, 0, 1.2, 0.2, 0.2, '#c99a35');
  s.box(0, 2.3, 0, 0.2, 0.7, 0.16, '#6b4323');
  s.blob(0, 3.1, 0, 0.18, 0.18, 0.18, GEMS[0], r, { lumpy: 0.1 });
}
/** A goblet of wine. */
function goblet(s) {
  s.drum(0, 0, 0, 0.35, 0.12, 0.14, 8, '#e3b13a');
  s.drum(0, 0.14, 0, 0.08, 0.08, 0.35, 6, '#e3b13a');
  s.drum(0, 0.48, 0, 0.16, 0.42, 0.5, 8, '#f3c94d', { top: '#7a1f2b' });
}
/** A gold coin, lying flat. */
const goldCoin = (s) => s.drum(0, 0, 0, 0.24, 0.24, 0.08, 7, GOLD, { top: '#ffe98a' });
/** A jewel in colour c. */
const jewel = (s, r, c) => s.blob(0, 0.1, 0, 0.2, 0.26, 0.2, c, r, { lumpy: 0.12, vary: 0.4 });
/** A mouse running off with a coin, going left (-x). k: 0 to 3, how its legs are. */
function mouse(s, k) {
  const r = seeded(9);
  const hop = k % 2 ? 0.05 : 0;
  s.blob(0, 0.22 + hop, 0, 0.32, 0.18, 0.18, '#c6bac4', r, { lumpy: 0.05, vary: 0.1 });
  s.blob(-0.34, 0.27 + hop, 0, 0.17, 0.14, 0.14, '#d2c7cf', r, { lumpy: 0.05 });
  for (const z of [-0.11, 0.11]) s.blob(-0.28, 0.45 + hop, z, 0.09, 0.1, 0.04, '#eab4b8', r, { lumpy: 0.05 });
  s.box(-0.53, 0.23 + hop, 0, 0.06, 0.06, 0.06, '#e58d95');
  s.box(-0.41, 0.3 + hop, -0.12, 0.06, 0.07, 0.03, '#16121a');
  const wag = [0.05, 0.14, 0.05, -0.04][k];
  const tail = [
    [[0.28, 0.2 + hop, 0], 0.045],
    [[0.55, 0.14 + wag, 0.02], 0.035],
    [[0.85, 0.26 - wag, 0], 0.02],
  ];
  s.tube(tail, ['#eab4b8', '#d99fa5'], 4);
  for (const [x, z, late] of [
    [-0.18, -0.11, 0],
    [0.16, -0.11, 2],
    [-0.18, 0.11, 2],
    [0.16, 0.11, 0],
  ])
    s.box(x + ((k + late) % 4 < 2 ? 0.07 : -0.07), 0, z, 0.08, 0.12, 0.07, '#a598a3');
  s.push(0.03, 0.42 + hop, 0, { roll: 0.12 }); // (the coin on its back)
  s.drum(0, 0, 0, 0.2, 0.2, 0.07, 8, GOLD, { top: '#ffe98a' });
  s.pop();
}
/** A stone brazier, its coals glowing. more: how much longer its foot is than usual. */
function brazier(s, more = 0) {
  s.drum(0, -0.2 - more, 0, 0.5 + more * 0.06, 0.35, 2.2 + more, 6, '#4a4450');
  s.drum(0, 2, 0, 0.4, 0.75, 0.5, 8, '#5d5563', { top: '#c9601c' });
}
/** The flames of a brazier, frame k of 6 (i: which brazier it is, as no two burn alike). */
function flames(s, i, k) {
  const flick = seeded(400 + i * 40 + k);
  for (const [dx, tall, c, near] of [
    [-0.32, 1.05, '#f2701d', 0.3],
    [0.32, 1, '#f2701d', 0.3],
    [0, 1.7, '#ff9a2a', 0.32],
    [0, 0.95, '#ffe27a', 0.36],
  ]) {
    const h = tall * between(flick, 0.72, 1.15);
    const lean = between(flick, -0.22, 0.22);
    s.tri([dx - 0.34, 2.45, -near], [dx + lean, 2.45 + h, -near], [dx + 0.34, 2.45, -near], c, { lit: 1 });
  }
}

/** A cave full of treasure, open to the night sky, with the dragon asleep on the heap. */
function treasure(wide) {
  const r = seeded(31);
  const bumps = cloudy(15);
  const patches = cloudy(16);
  const broad = 1 + wide * 0.6; // a wide window has a wider cave
  const tight = 1 - clamp(wide / 0.25); // 1 on a phone held upright, where what's at the sides is brought in
  /** How deep the gold is. */
  const heap = (x, z) => 3.1 * Math.exp(-((x / (5.2 * broad)) ** 2 + ((z - 13) / 4.6) ** 2));
  /** How high the ground is: the gold on a bumpy floor that rises at the walls. */
  const height = (x, z) => heap(x, z) + bumps(x * 0.5, z * 0.5) * 0.4 + ease(6, 9, Math.abs(x) / broad) * 3.4;
  /** Its colour: rock, or gold where it's deep enough. */
  const colour = (x, z) => {
    const rock = blend('#4e4a5a', '#625c6c', bumps(x * 0.4, z * 0.4));
    const gold = blend('#c8901f', '#f3c63f', patches(x * 2.3, z * 2.3));
    const c = blend(rock, gold, ease(0.5, 1.1, heap(x, z) + patches(x * 0.8, z * 0.8) * 0.55));
    return shade(c, 0.88 + patches(x * 3.1, z * 3.1) * 0.26);
  };
  // the two braziers: in front of the heap on a wide window; on a tall one
  // that's off the screen, so they're behind it, and high enough to be seen
  // over the dragon
  const front = wide > 0.12;
  const taller = front ? 0 : 2;
  const braziers = [-5.7, 5.7].map((x) => {
    // (where its foot is)
    const at = front ? [x * Math.min(broad, 0.9 + wide * 0.9), 8.6] : [x * 1.06, 17.5];
    return [at[0], height(...at) + taller * 0.5, at[1]];
  });
  // coins and gems lying on the heap: [x, z, a gem's colour or none]
  const loose = [];
  for (let i = 0; i < 260; i++) {
    const x = (r() - 0.5) * 13 * broad;
    const z = 3 + r() * 13;
    if (heap(x, z) > 0.12 + r() * 0.5) loose.push([x, z, r() < 0.86 ? null : pick(r, GEMS)]);
  }

  /** Where the mouse runs: `t` (0 to 1) of the way across the cave's floor at the front, from right to left. */
  const run = (t) => {
    const x = (1 - t * 2) * (3.4 + wide * 7.5);
    return [x, height(x, 2.6), 2.6];
  };

  return {
    view: { eye: [0, 8.8, -6.5], at: [0, 3.9 + wide * 0.4, 11], tall: 0.6 - wide * 0.17 },
    light: {
      ambient: [0.36, 0.34, 0.42],
      lamps: [
        // their light (and with the braziers behind, that of two more out of sight)
        ...[-5.7, 5.7].map((x) => ({
          at: [x * broad, height(x * broad, 8.6) + 3.4, 8],
          colour: [1.5, 0.93, 0.42],
          reach: 13,
        })),
        ...(front
          ? []
          : braziers.map(([x, y, z]) => ({ at: [x, y + 3.3, z - 0.8], colour: [1.2, 0.7, 0.3], reach: 6 }))),
        { at: [0, 9, 4], colour: [0.95, 0.81, 0.57], reach: 17 + wide * 6 },
        { at: [0, 8, 22], colour: [0.5, 0.66, 1.1], reach: 16 },
      ],
      mist: { colour: '#15122a', from: 22, to: 52 },
    },

    /** What never moves: the cave, the gold and the treasure on it. */
    draw(s, cam) {
      ground(s, cam, -5, 26, 0.7, height, colour);
      // the cave: a lumpy tunnel, open at the far end
      /** A point of its wall: angle `a` round it, z along it. */
      const rock = (a, z) => {
        const R = 8.6 + bumps(a * 2 + 1, z * 0.4) * 2.6;
        return [Math.cos(a) * R * broad, Math.sin(a) * R * 1.45 - 1, z];
      };
      /** The wall's colour there. */
      const tint = (a, z) =>
        shade(blend('#5d5870', '#38344a', patches(a * 3, z * 0.6)), 0.85 + bumps(a * 7, z) * 0.3);
      const N = 16;
      for (let z = -5; z < 26; z += 1.6)
        for (let k = 0; k < N; k++) {
          const a = (k / N) * Math.PI * 1.1 - 0.16;
          const b = ((k + 1) / N) * Math.PI * 1.1 - 0.16;
          s.tri(rock(a, z), rock(b, z), rock(b, z + 1.6), tint(a, z));
          s.tri(rock(a, z), rock(b, z + 1.6), rock(a, z + 1.6), tint(b, z + 1));
        }
      const spikes = Math.round(15 + wide * 14);
      for (let i = 0; i < spikes; i++) {
        const x = (r() - 0.5) * 13 * broad;
        const z = 3 + r() * 20;
        const h = 1.6 + r() * 2.8;
        const top = 12.4 - (Math.abs(x) / broad) * 0.45;
        s.drum(x, top, z, 0.05, 0.3 + r() * 0.6, h, 5, '#544f66', { cols: ['#544f66', '#454058'] });
      }
      for (let i = 0; i < 8; i++) {
        const x = (i % 2 ? 1 : -1) * (5.6 + r() * 1.8) * broad;
        const z = 2 + i * 2.6;
        s.drum(x, height(x, z) - 0.4, z, 0.6 + r() * 0.5, 0, 2 + r() * 2.2, 5, '#5f5a73', {
          cols: ['#5f5a73', '#4c4760'],
        });
      }
      for (const [x, y, z] of braziers) {
        s.push(x, y, z);
        brazier(s, taller);
        s.pop();
      }

      // a chest of gold
      const CHEST = -3.6 + tight * 1.3;
      s.push(CHEST, height(CHEST, 6) - 0.1, 6, { turn: 0.55 });
      chest(s, r);
      s.pop();
      // a crown
      const CROWN = 3.1 - tight * 0.55;
      s.push(CROWN, height(CROWN, 6.6) + 0.1, 6.6, { turn: 0.2, s: 1.1 });
      crown(s, r);
      s.pop();
      // a sword stuck in the gold
      const SWORD = [4.6 - tight * 0.85, 10 - tight * 0.5];
      s.push(SWORD[0], height(...SWORD) + 0.2, SWORD[1], { turn: 0.3, tip: 0.18, roll: -0.22 });
      sword(s, r);
      s.pop();
      // a goblet
      const GOBLET = -1.2 + tight;
      s.push(GOBLET, height(GOBLET, 4.4), 4.4, { turn: 0.4 });
      goblet(s);
      s.pop();
      for (const [x, z, gem] of loose) {
        s.push(x, height(x, z) + 0.02, z, { turn: r() * 6, tip: (r() - 0.5) * 0.8, roll: (r() - 0.5) * 0.8 });
        if (gem) jewel(s, r, gem);
        else goldCoin(s);
        s.pop();
      }
    },

    parts: [
      // the braziers' flames (before the dragon: on a tall window they're behind it)
      ...braziers.map(([x, y, z], i) => ({
        name: `fire${i}`,
        n: 6,
        from: [x - 0.9, y + 2.3, z - 0.6],
        to: [x + 0.9, y + 4.6, z + 0.1],
        /** The flames at frame k. */
        draw(s, k) {
          s.push(x, y, z);
          flames(s, i, k);
          s.pop();
        },
      })),
      {
        name: 'dragon',
        n: BREATHS + WAKES,
        from: [-5, 1.6, 8.4],
        to: [5.6, 9.2, 16],
        /** The dragon at frame k: breathing, then waking. */
        draw(s, k) {
          if (k < BREATHS) dragon(s, k / (BREATHS - 1), 0);
          else dragon(s, 0, (k - BREATHS + 1) / WAKES);
        },
      },
      // the mouse, painted in one place: the page moves it (see `run`)
      {
        name: 'mouse',
        n: 4,
        free: true, // (nothing stands in front of it)
        from: [run(0.5)[0] - 0.7, run(0.5)[1], 2.2],
        to: [run(0.5)[0] + 1, run(0.5)[1] + 0.8, 3],
        /** The mouse at frame k. */
        draw(s, k) {
          s.push(...run(0.5));
          mouse(s, k);
          s.pop();
        },
      },
    ],

    spots: {
      nose: dragon(new Shapes(), 0, 0).nose,
      mouth: dragon(new Shapes(), 0, 1).mouth,
      // where the gold catches the light
      glints: loose.filter((_, i) => i % 5 === 0).map(([x, z]) => [x, height(x, z) + 0.15, z]),
      braziers: braziers.map(([x, y, z]) => [x, y + 2.9, z - 0.3]),
      run,
    },
  };
}

// ======================================================================
// The clouds over the castle
// ======================================================================
export const CLOUDS = 4; // different clouds, side by side on their picture
/** The size of one cloud's space on their picture, for a scene h dots high. */
export const cloudSize = (h) => [Math.round(h * 0.27), Math.round(h * 0.1)];

/** The clouds' picture: heaps of white boulders, seen from the side. */
export function clouds(h) {
  const [w, tall] = cloudSize(h);
  const pic = blank(w * CLOUDS, tall);
  // seen from so far away that they look flat; 1 is a cloud's height
  const cam = camera({ eye: [0, 0, -100], at: [0, 0, 0], tall: 0.005 }, pic.w, tall);
  const light = { ambient: [0.8, 0.85, 0.93], sun: { from: [-0.5, 1, -0.6], colour: [0.24, 0.2, 0.12] } };
  for (let i = 0; i < CLOUDS; i++) {
    const r = seeded(60 + i);
    const s = new Shapes();
    const mid = ((i + 0.5 - CLOUDS / 2) * w) / tall;
    const long = (w / tall) * between(r, 0.26, 0.36); // from its middle to its ends
    const n = 6;
    for (let k = 0; k < n; k++) {
      const t = (k / (n - 1)) * 2 - 1; // -1 at one end, 1 at the other
      const size = between(r, 0.2, 0.3) * (1.15 - Math.abs(t) * 0.75);
      s.blob(mid + t * long, -0.28 + size * 0.7, r() * 0.2, size * 1.5, size, 0.3, '#ffffff', r, {
        lumpy: 0.12,
      });
    }
    paint(s, cam, light, pic);
  }
  return pic;
}

// ======================================================================
const SCENES = { castle, treasure };
const SHEET_W = 2048; // the sheet of frames is never wider than this (some phones have a limit)

/**
 * A scene for a picture w by h dots: the scene (see the top of this file), its
 * camera, and for each of its parts that can be seen, where its frames are:
 *   x, y, w, h   its place on the picture
 *   cols, top    its frames' place on the sheet: `cols` to a row, from `top` down
 * sheet is the sheet's size.
 */
export function layout(kind, w, h) {
  const wide = clamp((w / h - 0.6) / 1.2);
  const scene = SCENES[kind](wide);
  const cam = camera(scene.view, w, h);
  const parts = [];
  const sheet = { w: 1, h: 1 };
  let top = 0;
  for (const part of scene.parts) {
    // its box's eight corners on the picture, and the space they take up
    const [xs, ys] = [[], []];
    for (let i = 0; i < 8; i++) {
      const [x, y] = cam.spot([0, 1, 2].map((q) => (i & (1 << q) ? part.to[q] : part.from[q])));
      xs.push(x);
      ys.push(y);
    }
    const x = clamp(Math.floor(Math.min(...xs)) - 1, 0, w);
    const y = clamp(Math.floor(Math.min(...ys)) - 1, 0, h);
    const pw = clamp(Math.ceil(Math.max(...xs)) + 1, 0, w) - x;
    const ph = clamp(Math.ceil(Math.max(...ys)) + 1, 0, h) - y;
    if (pw < 1 || ph < 1) continue; // (off the screen)
    const cols = Math.max(1, Math.min(part.n, Math.floor(SHEET_W / pw)));
    parts.push({ part, name: part.name, n: part.n, x, y, w: pw, h: ph, cols, top });
    top += ph * Math.ceil(part.n / cols);
    sheet.w = Math.max(sheet.w, pw * cols);
    sheet.h = top;
  }
  return { scene, cam, parts, sheet };
}

/** Where frame k of a part (from layout) is on the sheet: [left, top]. */
export const frameAt = (p, k) => [(k % p.cols) * p.w, p.top + Math.floor(k / p.cols) * p.h];
