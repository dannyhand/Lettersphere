/*! After the Rain, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A country road just after a shower, in pixel art: its puddles, the wet road
// and the flooded rice fields mirror the sky and all that stands round them.
// Clouds drift, drops still fall from the wires and send rings over the water,
// and a heron stands in the field. It's painted dot by dot, by a script, on
// small canvases.
//
// To use it in a project of your own, copy this file and after-the-rain.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="after-the-rain.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, fox } from './after-the-rain.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = fox(200); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, fox, rainbow, heron, puddle, hydrangea,
// riceFields, farmhouse, wires, road, swallow, raindrops, clouds.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. (Put on a page, it's painted and then played: see <after-the-rain-view> below.) */
export const background = (W, H) =>
  `<div class="after-the-rain after-the-rain-scene" style="width:${fx(W)}px;height:${fx(H)}px">${view('scene', W, H, clamp(Math.round(H / LINES), 2, 8))}</div>`;

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The clouds open,
 * the sun comes out and a rainbow with it, and a fox in a yellow raincoat
 * cycles through the puddles.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  return place.querySelector('after-the-rain-view')?.celebrate() ?? false;
}

const WIN_MS = 4000;

/** Does the device, or the page, ask for less motion? */
const still = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches || !!document.querySelector('.reduce-motion');

// ---------------- one thing at a time ----------------

/** The fox in its raincoat on its bicycle, `size` px high. Its own win: it splashes through a puddle, and another one. */
export const fox = (size) => box(size, size, view('fox', size, size, clamp(Math.round(size / 100), 2, 6)));
/** A rainbow over the hills, filling a box of `w` x `h` px. Its own win: it's drawn over the sky from one end to the other. */
export const rainbow = (w, h) => filling('rainbow', w, h, 130);
/** A heron in the water, `size` px high: it looks round, and pecks at something. Its own win: it catches a fish. */
export const heron = (size) =>
  box(size, size, view('heron', size, size, clamp(Math.round(size / 34), 2, 12)));
/** A puddle that mirrors the sky, with drops falling in it, filling a box of `w` x `h` px. Its own win: the sun comes out. */
export const puddle = (w, h) => filling('puddle', w, h, 130);
/** A bush of hydrangeas, `size` px across, in blue, purple or pink (0, 1, 2). Its own win, like the farmhouse's: the sun comes out. */
export const hydrangea = (size, colour = 0) => model(['blue', 'purple', 'pink'][colour], size);
/** The rice fields under water, filling a box of `w` x `h` px. Their own win: the sun comes out. */
export const riceFields = (w, h) => filling('fields', w, h, 130);
/** The farmhouse with its red roof, `size` px across. */
export const farmhouse = (size) => model('farmhouse', size);
/** The wires over the road, with drops on them, filling a box of `w` x `h` px. Their own win: the clouds open. */
export const wires = (w, h) => filling('wires', w, h, 130);
/** The road where it winds into the hills, filling a box of `w` x `h` px. Its own win: the fox comes cycling down it. */
export const road = (w, h) => filling('road', w, h, 140);
/** A swallow on a wire, `size` px across: it looks round. Its own win: it flies a round. */
export const swallow = (size) =>
  box(size, size, view('swallow', size, size, clamp(Math.round(size / 28), 2, 14)));
/** Drops that fall into water, one after another, and the rings they make, `size` px across. Its own win: a whole shower. */
export const raindrops = (size) =>
  box(size, size, view('raindrops', size, size, clamp(Math.round(size / 60), 2, 8)));
/** The clouds after a shower, filling a box of `w` x `h` px. */
export const clouds = (w, h) => filling('clouds', w, h, 110);

// ---------------- how they're drawn ----------------

// each from dark to light
const SKY = colours('#7fa9d6 #93b9df #a9cae6 #bfd9ec #d4e6ef #e6f0ee #f3f5ea');

const BLUE = colours('#4fa8e4 #66b8ea #82c8ef #a0d8f3 #bfe6f5 #dcf1f2 #f0f7ea');

const CLOUD = colours('#a3aec6 #b5bed2 #c8cfde #dadfe9 #eaedf1 #f7f7f3');

const GREEN = colours('#1f5043 #2b6a4b #3f8854 #60a55c #8cc169 #bcd982 #e2efac');

const HILL = colours('#4f8f7c #63a383 #7cb78c #9acb9a #b9dcac');

const FAR = colours('#8fb0c9 #a3c1d2 #b8d1da #cde0e1');

const ROAD = colours('#4b5563 #5a6573 #6b7684 #7f8a95 #969fa6 #b0b6b8 #cbcec9');

const LINE = colours('#aab0ae #c8cbc4 #e2e2d6 #f5f3e6');

const WOOD = colours('#443733 #5f4d44 #7d6858 #9c866f #bba68c');

const PETALS = [
  colours('#4a5fc0 #6f86dd #9db0f0 #cdd8fb'),
  colours('#7a55b8 #9d7ad4 #c2a6ea #e6d8f9'),
  colours('#b85a9a #d583b8 #edb0d3 #fadcec'),
];

const WALLS = colours('#a99a86 #cbbda5 #e6dcc6 #f7f1e0');

const TILES = colours('#8e3f35 #b2543f #cd7253 #e39a75');

const SUN = [255, 244, 204];

const HALF = 2.15;

const CLIMBS = 36;

const FIELDS = -0.42;

/** How high the ground is, z metres on. */
function rise(z) {
  const on = Math.max(0, z - CLIMBS);
  return on < 14 ? (on * on * 0.105) / 28 : 0.735 + (on - 14) * 0.105;
}

/** Where the middle of the road is, z metres on: it winds. */
function bend(z) {
  return (
    -3.6 * eased(clamp((z - 9) / 19)) +
    11 * eased(clamp((z - 27) / 21)) -
    27 * eased(clamp((z - 47) / 26)) +
    22 * eased(clamp((z - 72) / 30))
  );
}

/** How the scene is seen on a picture w by h dots (see `viewer`). over: what's different, for a look from another spot. */
function rainView(w, h, over) {
  const wide = w > h;
  return viewer({
    w,
    h,
    wide,
    far: wide ? Math.min(w * 0.62, h * 0.92) : h * 0.57,
    line: Math.round(h * (wide ? 0.49 : 0.545)),
    mid: w * 0.5,
    eye: { x: 0.35, y: 1.62 },
    ...over,
  });
}

/** The colour of something in both lights: shades of a list, under the clouds and in the sun. */
const both = (list, v0, i, j, soft = 0.8, sun = 0.16) => {
  const c = shade(list, v0, i, j, soft);
  return [c, mix(shade(list, v0 + sun, i, j, soft), SUN, 0.1)];
};

// The puddles: x and z of each one's middle, half its width and half its length.
const PUDDLES = [
  [-0.95, 2.75, 0.85, 0.5],
  [1.0, 3.7, 0.78, 0.62],
  [-0.5, 5.4, 1.15, 0.8],
  [1.05, 7.4, 0.8, 0.95],
  [-1.2, 9.3, 0.75, 1.3],
  [0.45, 12.2, 1.2, 1.5],
  [-1.0, 16.8, 0.9, 1.9],
  [0.7, 22, 1, 2.4],
];

/** How deep in a puddle a point of the road is: over 0 it's in one. off: how far from the road's middle. */
function puddleAt(off, z) {
  let deep = -1;
  for (const [x, z0, a, b] of PUDDLES) {
    const near = 1 - Math.hypot((off - x) / a, (z - z0) / b);
    if (near > -0.6) deep = Math.max(deep, near + (noise(off * 2.3, z * 1.7, 11) - 0.5) * 0.75);
  }
  return deep;
}

/** Paint the road, the grass at its sides, the rice fields and the meadow. */
function ground(s, v) {
  // which z is seen on each row: the ground is level, and then climbs. (The nearest that's met on a line of sight.)
  const seen = [];
  for (let j = 0; j < s.h; j++) {
    const down = (j + 0.5 - v.line) / v.far;
    let z = down > 0 ? v.eye.y / down : 1e9;
    if (z > CLIMBS) {
      z = 1e9;
      for (let on = CLIMBS; on < 104; on += 0.25)
        if (v.eye.y - down * on <= rise(on)) {
          z = on;
          break;
        }
    }
    seen.push(z);
  }
  for (let j = Math.max(0, v.line - Math.round(v.far * 0.12)); j < s.h; j++) {
    const z = seen[j];
    if (z > 103) continue;
    const down = (j + 0.5 - v.line) / v.far;
    for (let i = 0; i < s.w; i++) {
      const across = (i + 0.5 - v.mid) / v.far;
      const x = v.eye.x + across * z;
      const off = x - bend(z);
      const edge = HALF + (noise(z * 1.4, off > 0 ? 1 : 2, 21) - 0.5) * 0.3 * clamp(12 / z);
      if (Math.abs(off) < edge) {
        // the road: wet, with puddles, and a white line along each side
        const deep = z < 27 ? puddleAt(off, z) : -1;
        const thin = Math.max(0.05, (z / v.far) * 0.6);
        const worn = cloudy(off * 3, z * 1.3, 22);
        const line = Math.abs(Math.abs(off) - HALF + 0.32) < thin && worn > 0.34;
        let light =
          0.5 +
          (cloudy(off * 1.1, z * 0.6, 23) - 0.5) * 0.3 +
          (z < 10 ? (chance(Math.floor(x * 24), Math.floor(z * 12), 24) - 0.5) * 0.14 : 0);
        light -= clamp(0.4 + deep * 1.6) * 0.22; // (darker round the puddles)
        if (deep > 0.16) s.put(i, j, z, PUDDLE, ...both(ROAD, light - 0.12, i, j, 0.7));
        else
          s.put(
            i,
            j,
            z,
            z < 40 ? WET : LAND,
            ...(line ? both(LINE, 0.55 + (worn - 0.5) * 0.4, i, j, 0.6) : both(ROAD, light, i, j, 0.8))
          );
        continue;
      }
      const grass = Math.abs(off) - edge;
      if (off < 0 && grass > 0.75 + noise(z * 0.5, 4, 25) * 0.5 && z < CLIMBS + 2) {
        // the rice fields, lower than the road; banks of grass run between them
        const zf = (v.eye.y - FIELDS) / down;
        const xf = v.eye.x + across * zf;
        const inField = zf < CLIMBS + 1 && down > 0;
        const bank =
          Math.abs(((zf - 4.5 + xf * 0.06) % 11.5) - 0.4) < 0.42 || Math.abs(((xf + 40) % 13) - 0.35) < 0.35;
        if (inField && !bank) {
          s.put(i, j, zf, FIELD, SKY[4]);
          continue;
        }
        s.put(
          i,
          j,
          Math.min(zf > 0 ? zf : z, z + 3),
          LAND,
          ...both(GREEN, 0.5 + (cloudy(xf, zf, 26) - 0.5) * 0.4, i, j)
        );
        continue;
      }
      const tone =
        0.52 +
        (cloudy(x * 0.9, z * 0.6, 27) - 0.5) * 0.5 +
        (chance(i, j, 28) - 0.5) * 0.12 -
        (grass < 0.25 ? 0.14 : 0) +
        clamp((z - 30) / 80) * 0.18;
      const flower = z < 40 && noise(x * 1.7, z * 1.1, 29) > 0.66 && chance(i, j, 30) > 0.88;
      s.put(i, j, z, LAND, ...(flower ? [LINE[3], [255, 255, 250]] : both(GREEN, tone, i, j)));
    }
  }
}

/** Paint the far mountains, the hills, and the trees on them. */
function hills(s, v, r) {
  for (const [z, tone, high, slow, own] of [
    [900, 0.35, 0.12, 34, 41],
    [700, 0.7, 0.085, 21, 42],
  ])
    for (let i = 0; i < s.w; i++) {
      const u = (i - v.mid) / v.far;
      const top =
        v.far *
        (high * (0.45 + 0.75 * noise(u * 5.2 + 3, 1, own)) + (noise((i / slow) * 6, 2, own) - 0.5) * 0.012);
      for (let j = Math.round(v.line - top); j < v.line + 4; j++)
        s.put(i, j, z, LAND, ...both(FAR, tone - ((v.line - j) / top) * 0.35, i, j, 0.9, 0.1));
    }
  // hills covered in trees: row after row of clumps, the lower ones nearer
  /** How high the hill at a distance is, x metres to the right. */
  const tops = {
    // (the far one: the valley is open on the left, so that the fields there mirror the sky)
    150: (x) => 7 + 16 * clamp((x + 30) / 50) * clamp((95 - x) / 90) + noise(x / 15, 1, 43) * 5,
    // (the near one, higher on the right of the road)
    106: (x) => 5.8 + 18 * clamp((x - 2) / 40) + noise(x / 9, 2, 44) * (x < -6 ? 2.6 : 6),
  };
  for (const [z, list, size] of [
    [150, HILL, 5.4],
    [106, GREEN, 4.2],
  ]) {
    const side = (Math.max(v.mid, s.w - v.mid) / v.far) * z + 8;
    for (let x = -side; x < side; x += size * 0.55) {
      const top = tops[z](x);
      for (let y = top; y > (z === 106 ? 5.6 : 0); y -= size * 0.55) {
        const [i, j] = [v.sx(x + r() * size * 0.5, z), v.sy(y - size * 0.4 + r() * size * 0.3, z)];
        const q = ((size * v.far) / z) * (0.6 + r() * 0.5);
        trees(s, i, j, q, q * 0.78, z - (top - y) * 0.3, list, Math.floor(r() * 999), { dim: 0.02 });
      }
    }
  }
}

const inSun = new Map();

/** A list of shades as it is, and as it is in the sun. */
function lit(list) {
  if (!inSun.has(list))
    inSun.set(
      list,
      list.map((c, n) => mix(list[Math.min(list.length - 1, n + 1)], mix(c, SUN, 0.16), 0.5))
    );
  return [list, inSun.get(list)];
}

/** A clump of leaves in both lights (see `leafy`). */
const trees = (s, x, y, rx, ry, z, list, own, { flowers = null, dim = 0 } = {}) =>
  leafy(s, x, y, rx, ry, z, LAND, lit(list), own, { flowers: flowers && lit(flowers), dim });

/** Paint a farmhouse far off among the fields, with a red roof. */
function farm(s, v, r) {
  const [x0, x1, z] = [-17.5, -11.5, 47];
  const y0 = rise(z) - 0.4;
  // its walls, with windows on our side
  block(s, v, [x0, x1, y0, y0 + 2.7, z, z + 6], LAND, (face, x, y, z2, i, j) => {
    const [f, g] = [(x - x0) / (x1 - x0), (y - y0) / 2.7];
    if (face === 'front' && g > 0.35 && g < 0.75 && (f * 4) % 1 > 0.3 && (f * 4) % 1 < 0.7)
      return [
        [92, 116, 140],
        [130, 160, 180],
      ];
    return both(WALLS, face === 'front' ? 0.62 : 0.4, i, j, 0.6);
  });
  panel(s, v, [x0 - 0.6, y0 + 2.6, z - 0.6], [x1 - x0 + 1.2, 0, 0], [0, 2.3, 3.4], LAND, (f, g, i, j) =>
    both(TILES, (g * 5) % 1 < 0.25 ? 0.3 : 0.62, i, j, 0.7)
  );
  for (let n = 0; n < 7; n++) {
    const q = (1.6 * v.far) / 50;
    trees(
      s,
      v.sx(x0 - 2.5 + (n % 2 ? 9.6 : 0) + r() * 2, 50),
      v.sy(y0 + 1 + r() * 2.4, 50),
      q,
      q,
      50,
      GREEN,
      800 + n
    );
  }
}

// The poles along the road: x to the right of its middle, and z.
const POLES = [7.5, 20, 33, 47, 62, 78].map((z) => ({
  x: bend(z) - HALF - 0.75,
  z,
  y: rise(z),
  top: rise(z) + 7.2,
}));

const FIRST = { x: 5.2, z: -2.5, top: 7.4 };

/** The four wires between two poles: where one is, t (0 to 1) of the way. n: which. */
function wireAt(a, b, n, t) {
  const side = n % 2 ? 0.66 : -0.66;
  return [
    a.x + (b.x - a.x) * t + side,
    a.top + (b.top - a.top) * t - (n > 1 ? 0.95 : 0.12) - Math.sin(Math.PI * t) * 0.75,
    a.z + (b.z - a.z) * t,
  ];
}

const SPANS = [[FIRST, POLES[0]], ...POLES.slice(1).map((p, n) => [POLES[n], p])];

/** Paint the poles, and the wires on them. */
function poles(s, v) {
  for (const { x, z, y, top } of POLES) {
    // the pole itself, then its arms
    block(s, v, [x - 0.12, x + 0.12, y - 0.3, top, z, z + 0.2], LAND, (face, x1, y1, z1, i, j) => {
      const up = y1 - y;
      if (z < 25 && up > 1.5 && up < 1.72) return both(LINE, face === 'front' ? 0.4 : 0.8, i, j, 0.4); // a band with its number
      const split = (chance(i, Math.floor(up * 1.3), 61) - 0.5) * 0.2;
      return both(WOOD, (face === 'front' ? 0.5 : 0.74) + split, i, j, 0.4);
    });
    for (const y1 of [top - 0.3, top - 1.13])
      block(s, v, [x - 0.8, x + 0.8, y1, y1 + 0.13, z - 0.05, z + 0.05], LAND, () => [WOOD[0], WOOD[1]]);
    for (const n of [-0.66, 0.66])
      block(s, v, [x + n - 0.06, x + n + 0.06, top - 0.18, top, z, z + 0.05], LAND, () => LINE[3]);
  }
  for (const [a, b] of SPANS)
    for (let n = 0; n < 4; n++) {
      let last = [];
      for (let t = 0; t <= 1; t += 0.0009) {
        const [x, y, z] = wireAt(a, b, n, t);
        if (z < 0.7) continue;
        const [i, j] = [Math.round(v.sx(x, z)), Math.round(v.sy(y, z))];
        if (i === last[0] && j === last[1]) continue;
        s.put(i, j, z, LAND, mix(ROAD[0], SKY[4], clamp(z / 90)));
        last = [i, j];
      }
    }
}

/** A bush of hydrangeas round the dot (x, y), rx by ry dots, z metres off: leaves, and round heads of small flowers. one: dots to a metre there. */
function hydrangeas(s, r, x, y, rx, ry, z, one, list) {
  trees(s, x, y, rx, ry, z, GREEN, Math.floor(r() * 999), { dim: 0.13 });
  const q = Math.max(1.1, 0.115 * one); // the size of a head
  const many = Math.round(clamp((rx * ry) / (q * q) / 1.7, 2, 30));
  for (let n = 0; n < many; n++) {
    const a = r() * 6.3;
    const out = Math.sqrt(r()) * 0.86;
    const [cx, cy] = [x + Math.cos(a) * out * rx, y + Math.sin(a) * out * ry * 0.9 - ry * 0.08];
    const big = q * (0.78 + r() * 0.45);
    const tone = r() * 0.16 - 0.06 - ((cy - y) / ry) * 0.1;
    for (let j = Math.floor(cy - big); j <= cy + big; j++)
      for (let i = Math.floor(cx - big); i <= cx + big; i++) {
        const [u, w] = [(i + 0.5 - cx) / big, (j + 0.5 - cy) / big];
        if (u * u + w * w > 1) continue;
        const petals = big > 2.4 ? (chance(i, j, n + 60) - 0.5) * 0.34 : 0;
        s.put(
          i,
          j,
          z - 0.01 - n * 0.0002,
          LAND,
          ...both(list, 0.56 - u * 0.24 - w * 0.36 + tone + petals, i, j, 0.4, 0.12)
        );
      }
  }
}

/** Paint the hydrangeas along the right of the road, and the bushes by the fields. */
function flowers(s, v, r) {
  for (let z = 31; z > 2.2; z -= 0.62 + z * 0.014) {
    const x = bend(z) + HALF + 1.15 + r() * 0.5 + (z < 8 ? (8 - z) * 0.07 : 0);
    const q = 0.62 + r() * 0.24;
    const kind = Math.floor(noise(z * 0.3, 3, 51) * 2.99);
    for (const [aside, up, back, n] of [
      [2.5, 1.25, 1.1, 2],
      [1.15, 0.92, 0.5, 1],
      [0, 0.46, 0, 0],
    ]) {
      const z1 = z + back;
      const one = v.far / z1;
      const [i, j] = [v.sx(x + aside + (n ? r() * 0.6 : 0), z1), v.sy(up + r() * 0.2, z1)];
      hydrangeas(
        s,
        r,
        i,
        j,
        q * one * (1 + n * 0.12),
        q * one * 0.82,
        z1,
        one,
        PETALS[(kind + (r() > 0.72 ? 1 : 0) + n) % 3]
      );
    }
  }
  for (let z = 34; z > 26; z -= 1.1) {
    const q = (0.7 * v.far) / z;
    trees(s, v.sx(bend(z) - HALF - 1.7 - r(), z), v.sy(0.3, z), q, q * 0.8, z, GREEN, Math.floor(r() * 999));
  }
  // trees in the meadow on the right
  for (const [x, z, high] of [
    [13, 33, 6],
    [19, 40, 7.5],
    [25, 36, 6.5],
    [11, 52, 6],
    [33, 46, 8],
    [-44, 52, 6],
  ]) {
    const y = rise(z);
    block(s, v, [x - 0.2, x + 0.2, y, y + high * 0.5, z, z + 0.3], LAND, (face, x1, y1, z1, i, j) =>
      both(WOOD, 0.3, i, j, 0.5)
    );
    for (let n = 0; n < 11; n++) {
      const up = n / 10;
      const q = (high * (0.24 + 0.1 * Math.sin(Math.PI * up)) * v.far) / z;
      trees(
        s,
        v.sx(x + (r() - 0.5) * high * 0.62 * Math.sin(Math.PI * (0.25 + 0.65 * up)), z),
        v.sy(y + high * (0.36 + 0.55 * up), z),
        q,
        q * 0.8,
        z - 0.3 + r() * 0.2,
        GREEN,
        Math.floor(r() * 999),
        { dim: 0.06 - up * 0.08 }
      );
    }
  }
}

/** The clouds: a sky full of soft heaps with gaps between them; and the few that are left when they open. */
function skies(v) {
  const r = dice(17);
  const h = v.line;
  const [full, few] = [[], []];
  for (let n = 0; n < 5; n++)
    for (let x = r() * 60; x < DRIFT - 20; x += 62 + r() * 58) {
      const wide = h * (0.95 - n * 0.14) * (0.6 + r() * 0.6);
      full.push({ x, base: h * (0.24 + n * 0.18 + r() * 0.08), wide, tall: wide * (0.26 + r() * 0.12) });
    }
  for (let x = 30; x < DRIFT - 30; x += 100 + r() * 80) {
    const wide = h * (0.3 + r() * 0.36);
    few.push({ x, base: h * (0.4 + r() * 0.5), wide, tall: wide * (0.34 + r() * 0.2) });
  }
  return [
    heaped(h, full, CLOUD, 4),
    heaped(
      h,
      few,
      CLOUD.map((c) => mix(c, [255, 255, 255], 0.45)),
      9
    ),
  ];
}

/** After the Rain's pictures, w by h dots, each { w, h, dots }: the scene under the clouds, in the sun, its map, what its water mirrors, and the clouds, many and few. (over: see rainView) */
function rainPictures(w, h, over) {
  const v = rainView(w, h, over);
  const s = plate(w, h, 2);
  const r = dice(7);
  ground(s, v);
  hills(s, v, r);
  farm(s, v, r);
  flowers(s, v, r);
  poles(s, v);
  return [...s.pictures, mirrored(s, v, s.pictures[2].dots, FIELDS), ...skies(v)];
}

/** How much of what's above is seen in water: in puddles, in the fields, and on the wet road (more, the further off). */
const mirrors = (what, z) => (what === PUDDLE ? 0.84 : what === FIELD ? 0.88 : clamp(0.1 + z / 80, 0, 0.42));

const TINT = [70, 98, 128];

/** The drops that hang on the wires near us, and fall one after another: where each is, how long until it falls again, and what it falls on. */
function dropsIn(v) {
  const r = seeded(14);
  const drops = [];
  for (const [n, [a, b]] of SPANS.slice(0, 3).entries())
    for (let wire = 0; wire < 4; wire++)
      for (let t = 0.1 + r() * 0.05; t < 0.98; t += 0.035 + r() * 0.05) {
        const [x, y, z] = wireAt(a, b, wire, t);
        if (z < 1.6) continue;
        const off = x - bend(z);
        drops.push({
          x,
          y: y - 0.05,
          z,
          every: 5 + r() * 15,
          from: r() * 30,
          onRoad: Math.abs(off) < 2,
          low: off < -3.4 ? FIELDS : rise(z),
          n,
        });
      }
  return drops;
}

const DROP = [250, 253, 255];

/** How many seconds it takes to fall y metres. */
const FALLS = (y) => Math.sqrt(y / 4.9);

/** The drops on a picture; gives those that have just fallen in: { x, z, age, level } each. */
function drawDrops(pic, v, drops, t, shake) {
  const fell = [];
  for (const { x, y, z, every, from, low } of drops) {
    const s = (t + from) % every;
    const down = FALLS(y - low);
    const one = v.far / z;
    const i = Math.round(v.sx(x, z));
    if (s < down) {
      const h = y - 4.9 * s * s;
      const long = Math.min(5, Math.max(1, Math.round(one * 0.012 * 9.8 * s)));
      for (let n = 0; n < long; n++) pic.put(i, Math.round(v.sy(h, z)) - n, z, DROP, n ? 0.6 : 0.95);
    } else if (s < down + 1.15) fell.push({ x, z, age: s - down, level: low, big: 0.42 });
    else if (s > down + 2 && !shake) {
      // it has gathered on the wire again
      pic.put(i, Math.round(v.sy(y, z)) + (one > 14 ? 1 : 0), z, DROP, clamp((s - down - 2) / 1.5) * 0.9);
    }
  }
  return fell;
}

const RICE = colours('#3f8a52 #63aa58 #92c763 #c3e07c');

/** The rice in the fields: [column, row of its foot, height in dots, z, its shade, when it sways] of each tuft. */
function riceIn(v, map) {
  const r = seeded(6);
  const tufts = [];
  for (let z = 27; z > 3.2; z -= 0.8 + z * 0.045)
    for (let x = -40; x < 0; x += 0.5 + z * 0.03) {
      const [i, j] = [v.sx(x + r() * 0.1, z), v.sy(FIELDS, z)];
      const k = (Math.round(j) * v.w + Math.round(i)) * 4;
      if (
        i < 0 ||
        i >= v.w ||
        j >= v.h ||
        map[k + 1] !== FIELD ||
        Math.abs(unpacked(map[k]) - z) > 1.5 + z * 0.1
      )
        continue;
      tufts.push([i, j, Math.max(1, ((0.24 + r() * 0.14) * v.far) / z), z, r(), r() * 6]);
    }
  return tufts;
}

/** That rice, and its mirror image under it. */
function drawRice(pic, tufts, t, sun) {
  for (const [i, j, tall, z, tone, when] of tufts) {
    const wind = Math.sin(t * 1.1 + when * 0.3 + i * 0.05) * 0.5;
    const blades = tall > 3.4 ? [-1, 0, 1] : [0];
    for (const b of blades)
      for (let n = 0; n <= tall; n++) {
        const f = n / tall;
        const a = Math.round(i + b * f * tall * 0.36 + wind * f * f * 1.4);
        const c = RICE[clamp(Math.floor(f * 2 + tone * 1.3 + sun * 0.9), 0, 3)];
        pic.put(a, Math.round(j - n), z, c);
        if (n && n < tall * 0.8) pic.put(a, Math.round(j + n), z, RICE[0], 0.42);
      }
  }
}

// Rows of dots: w white, s its shaded side, b its beak, l its legs, e its eye.
const HERON = [
  [
    '....www....',
    '..bbewws...',
    '......ws...',
    '......ws...',
    '.....ws....',
    '....wws....',
    '....wwwww..',
    '....wwwwwws',
    '.....wwwsss',
    '......wss..',
    '......l.l..',
    '......l.l..',
    '......l.l..',
    '......l.l..',
  ],
  [
    '...........',
    '...........',
    '...........',
    '....www....',
    '..bbewws...',
    '......wws..',
    '....wwwwww.',
    '....wwwwwws',
    '.....wwwsss',
    '......wss..',
    '......l.l..',
    '......l.l..',
    '......l.l..',
    '......l.l..',
  ],
  [
    '...........',
    '...........',
    '...........',
    '...........',
    '...........',
    '...........',
    '....wwwwww.',
    '..wwwwwwwws',
    '.wws.wwwsss',
    '.ew...wss..',
    '.b....l.l..',
    'b.....l.l..',
    '......l.l..',
    '......l.l..',
  ],
];

const FEATHERS = {
  w: [255, 255, 255],
  s: [196, 208, 226],
  b: [240, 178, 60],
  l: [96, 92, 104],
  e: [48, 48, 64],
};

/** The heron in the field, and its mirror image: it stands, looks round, and now and then pecks at something. */
function drawHeron(pic, v, t, win) {
  const [x, z] = v.wide ? [-9.6, 13] : [-5.35, 15.5];
  const s = t % 17;
  const rows = HERON[win != null ? 0 : s < 8 ? 0 : s < 11.5 ? 1 : s < 12.6 ? 2 : 0];
  const [left, foot] = [Math.round(v.sx(x, z)) - 5, Math.round(v.sy(FIELDS, z)) + 1];
  const flip = s > 4 && s < 8 && win == null;
  // each dot of it, and the one that's mirrored
  rows.forEach((row, y) => {
    for (let n = 0; n < row.length; n++) {
      const what = row[flip ? row.length - 1 - n : n];
      if (what === '.') continue;
      pic.put(left + n, foot - rows.length + y, z, FEATHERS[what]);
      pic.put(left + n, foot + rows.length - 1 - y, z, FEATHERS[what], 0.5);
    }
  });
}

const GLARE = [255, 250, 240];

const BANDS = colours('#ff8f8f #ffbf7c #fff08c #a8ea9c #8ccaff #c5a6f5');

/** The dots of the sky (and the far hills) that the rainbow is on: [its place, column, row, its colour, how strongly]. */
function rainbowIn(v, map) {
  const found = [];
  const [cx, cy, big] = v.wide
    ? [v.w * 0.55, v.line * 1.12, v.line * 1.0]
    : [v.w * 0.4, v.line * 1.02, v.w * 0.66];
  const band = Math.max(1.6, big * 0.026);
  for (let j = 0; j < v.line; j++)
    for (let i = 0; i < v.w; i++) {
      const k = (j * v.w + i) * 4;
      const n = (big - Math.hypot(i - cx, j - cy)) / band;
      if (n < 0 || n >= 6 || (map[k] && unpacked(map[k]) < 100)) continue;
      found.push([k, i, j, BANDS[Math.floor(n)], map[k] ? 0.34 : 0.72]);
    }
  return found;
}

const FOX = colours('#a8481f #d9682c #f08a45 #ffb277');

const COAT = colours('#c98a16 #efb62a #ffd552 #ffec9c');

const SNOW = [255, 249, 238];

const INK = [44, 36, 44];

const BLUSH = [255, 214, 190];

const IRON = colours('#4a5a68 #7b8d99 #c3d0d6');

const PETAL = colours('#6f86dd #9db0f0 #cdd8fb');

/** Where the fox is, `win` seconds into a win: { x, z, lean }, or null: not on the road. */
function foxAt(win) {
  if (win < 0.55 || win > 3.45) return null;
  const p = (win - 0.55) / 2.9;
  const z = 27.5 - 26.7 * p ** 0.92;
  // (from side to side, through the puddles, and past us on the right)
  const sway = 0.95 * Math.sin((z - 1.2) * 0.62) * clamp((z - 2) / 5);
  const past = 1.35 * (1 - eased(clamp((z - 1) / 5)));
  return { x: bend(z) + sway + past, z, lean: Math.cos((z - 1.2) * 0.62) * 0.09 * clamp((z - 2) / 5) };
}

/** The colour of the fox on its bicycle at a point, seen from in front: u metres to the right of the wheel, y up from the road; turn: how far round its pedals are. */
function foxOn(u, y, turn, wag) {
  const side = Math.abs(u);
  // its face
  const b = y - 1.33;
  if (b > -0.24 && b < 0.4) {
    const ear = side - 0.15;
    if (b > 0.09 && b < 0.36 && Math.abs(ear) < 0.088 * (1 - (b - 0.09) / 0.29) + 0.01)
      return b > 0.27 ? INK : Math.abs(ear) < 0.026 && b < 0.21 ? BLUSH : FOX[u < 0 ? 3 : 2];
    const wide = b > 0 ? 0.25 * Math.sqrt(Math.max(0, 1 - (b / 0.18) ** 2)) : 0.25 * (1 - (b / 0.25) ** 2);
    if (side < wide) {
      if (Math.hypot(u, (b + 0.1) * 1.25) < 0.038) return INK; // its nose
      if (side < 0.085 && b < -0.12 && Math.abs(b + 0.185 - side * 0.5) < 0.014) return INK; // it smiles
      const [p, q] = [side - 0.118, b - 0.012];
      if (Math.hypot(p * 1.2, q) < 0.05)
        return Math.hypot(p * Math.sign(u) + 0.014, q - 0.018) < 0.017 ? SNOW : INK; // its eyes, with a light in them
      if (b < -0.035 + Math.max(0, side - 0.06) * 0.42) return SNOW;
      return FOX[u < -0.02 ? 3 : 2];
    }
    if (Math.hypot(u, b - 0.01) < 0.3 && b < 0.2) return COAT[u < 0 ? 1 : 0]; // its hood
  }
  // the basket, with flowers in it
  if (side < 0.18 && y > 0.7 && y < 0.9)
    return (Math.floor(u * 40) + Math.floor(y * 40)) % 2 ? COAT[0] : FOX[0];
  if (y >= 0.9 && y < 1.03 && side < 0.17) {
    const n = Math.floor((u + 0.2) / 0.085);
    return Math.hypot(u + 0.2 - n * 0.085 - 0.042, y - 0.95 - (n % 2) * 0.03) < 0.05
      ? PETAL[n % 3]
      : [96, 164, 92];
  }
  // its lamp, its wheel, the fork and the handlebar
  if (Math.hypot(u, y - 0.65) < 0.045) return [255, 250, 210];
  if (side < 0.034 && y < 0.66) return y < 0.05 || y > 0.6 || side > 0.014 ? INK : IRON[1];
  if (side > 0.034 && side < 0.066 && y > 0.3 && y < 0.72) return IRON[2];
  if (Math.abs(y - 0.93 - side * 0.12) < 0.022 && side < 0.33) return side > 0.24 ? INK : IRON[2];
  // its arms, its coat, its legs in boots
  if (side > 0.13 && side < 0.31 && Math.abs(y - (1.2 - (side - 0.13) * 1.35)) < 0.05)
    return COAT[u < 0 ? 2 : 1];
  if (y > 0.62 && y < 1.2 && side < 0.19 + (1.2 - y) * 0.13) return COAT[u < -0.08 ? 2 : 1];
  const foot = 0.24 + Math.sin(turn + (u > 0 ? Math.PI : 0)) * 0.1;
  if (Math.abs(side - 0.13) < 0.055 && y > foot && y < 0.66) return y < foot + 0.2 ? COAT[0] : [86, 104, 140];
  // its tail, behind it
  const t = (y - 0.55) / 0.62;
  if (t > 0 && t < 1) {
    const mid = 0.3 + Math.sin(t * 2.4 + 0.4) * 0.13 + wag * t * 0.09;
    if (Math.abs(u - mid) < 0.085 * Math.sin(Math.PI * (0.12 + t * 0.83))) return t > 0.72 ? SNOW : FOX[1];
  }
  return null;
}

/** The fox on a picture, and its mirror image in the water. */
function drawFox(pic, v, map, { x, z, lean }, win) {
  const one = v.far / z;
  const [mid, foot] = [v.sx(x, z), v.sy(rise(z), z)];
  const [turn, wag] = [win * 13, Math.sin(win * 11)];
  const [left, right] = [Math.max(0, Math.floor(mid - 0.62 * one)), Math.min(v.w - 1, mid + 0.62 * one)];
  const low = Math.min(v.h, foot + 1.72 * one);
  for (let j = Math.max(0, Math.floor(foot - 1.72 * one)); j < low; j++) {
    const y = Math.abs(foot - j - 0.5) / one;
    const below = j + 0.5 > foot;
    for (let i = left; i <= right; i++) {
      const what = below ? map[(j * v.w + i) * 4 + 1] : 0;
      if (below && what !== PUDDLE && what !== WET) continue;
      const c = foxOn((i + 0.5 - mid) / one + lean * y, y, turn, wag);
      if (c) pic.put(i, j, below ? 0.5 : z, c, below ? (what === PUDDLE ? 0.62 : 0.16) : 1);
    }
  }
}

/** When and where the fox goes through water, worked out beforehand: { win, x, z } each. */
function splashesIn() {
  const found = [];
  let inside = false;
  for (let win = 0.55; win < 3.4; win += 0.01) {
    const at = foxAt(win);
    if (!at || at.z < 2) continue;
    const wet = puddleAt(at.x - bend(at.z), at.z) > 0.16;
    if (wet && (!inside || win - found.at(-1).win > 0.13)) found.push({ win, x: at.x, z: at.z });
    inside = wet;
  }
  return found;
}

/** The water that its wheels throw up. */
function drawSplashes(pic, v, splashes, win) {
  for (const [n, s] of splashes.entries()) {
    const age = win - s.win;
    if (age < 0 || age > 0.62) continue;
    const r = seeded(50 + n);
    for (let m = 0; m < 22; m++) {
      const way = m % 2 ? 1 : -1;
      const [fast, up, on] = [0.7 + r() * 1.9, 1.5 + r() * 2, r() * 1.4 - 0.7];
      const y = up * age - 4.9 * age * age;
      if (y < 0) continue;
      const z = s.z + on * age;
      const [i, j] = [Math.round(v.sx(s.x + way * fast * age, z)), Math.round(v.sy(y, z))];
      const c = m % 3 ? DROP : BLUE[3];
      pic.put(i, j, z, c, 0.95);
      if (v.far / z > 26) {
        pic.put(i + 1, j, z, c, 0.8);
        pic.put(i, j + 1, z, c, 0.8);
      }
    }
  }
}

/** A swallow or two over the fields: rows of dots, wings up and down. */
const SWALLOW = [
  ['x...x', '.xxx.', '..x..'],
  ['.....', 'xxxxx', '..x..'],
];

/** Those on a picture: they fly across the sky over the fields, one each way, again and again. */
function drawSwallows(pic, v, t) {
  for (const [n, speed, up] of [
    [0, 17, 0.62],
    [1, -13, 0.45],
  ]) {
    const across = v.w * 1.6 + 90;
    const i = ((((t * speed + n * 170) % across) + across) % across) - 30;
    const j = v.line * (up + 0.16 * Math.sin(t * 0.7 + n * 2));
    const rows = SWALLOW[Math.floor(t * 8 + n) % 5 < 2 ? 0 : 1];
    // its dots
    rows.forEach((row, y) =>
      [...row].forEach(
        (c, x) => c === 'x' && pic.put(Math.round(i) + x, Math.round(j) + y, 130, [66, 78, 112])
      )
    );
  }
}

/** After the Rain from its painted pictures (rainPictures), w by h dots: returns draw(ctx, t, win). over: see rainView. */
function rainPlay(w, h, [now, sunlit, { dots: map }, mirror, full, few], over) {
  const v = rainView(w, h, over);
  const pic = picture(w, h, map);
  const { dots } = pic;
  const [scene, bright] = [dots.slice(), dots.slice()]; // the sky and the land, under the clouds and in the sun
  const sky = daySky(v, map, SKY, [{ pic: full, speed: 0.6, from: v.wide ? 120 : 60 }]);
  const blue = daySky(v, map, BLUE, [{ pic: few, speed: 0.6, from: v.wide ? 120 : 60 }]);
  for (let k = 0; k < map.length; k += 4)
    if (map[k])
      for (let c = 0; c < 3; c++) {
        scene[k + c] = now.dots[k + c];
        bright[k + c] = sunlit.dots[k + c];
      }
  const water = waterIn(v, map, mirror.dots, mirrors);
  const [off, shines] = [new Float32Array(water.n), new Float32Array(water.n)];
  const drops = dropsIn(v);
  const rice = riceIn(v, map);
  const splashes = splashesIn();
  let bow = null; // (the rainbow's dots, worked out for the first win)
  const above = new Uint8ClampedArray(dots.length); // what the water mirrors

  /** Put it all together for a moment. */
  return (ctx, t, win) => {
    sky(scene, t);
    dots.set(scene);
    const open = win == null ? 0 : eased(swell(win, 0.1, 1, 3.3, 3.98));
    if (open) {
      blue(bright, t);
      for (let k = 0; k < dots.length; k++) dots[k] += (bright[k] - dots[k]) * open;
      // the sun itself is up on the left, out of the picture
      for (let j = 0, k = 0; j < v.line; j++)
        for (let i = 0; i < w; i++, k += 4) {
          const a = steps(clamp(1 - Math.hypot(i / (w * 0.8), j / (v.line * 0.7))) * 0.7 * open, i, j);
          if (a) for (let c = 0; c < 3; c++) dots[k + c] += (GLARE[c] - dots[k + c]) * a;
        }
      bow ??= rainbowIn(v, map);
      const arch = eased(swell(win, 0.7, 1.7, 3.1, 3.8));
      for (const [k, i, j, colour, strong] of bow) {
        const a = steps(arch * strong, i, j);
        for (let c = 0; c < 3; c++) dots[k + c] += (colour[c] - dots[k + c]) * a;
      }
    }
    drawSwallows(pic, v, t);

    // what falls into the water, and the rings it makes
    above.set(dots);
    off.fill(0);
    shines.fill(0);
    const fell = drawDrops(pic, v, drops, t, false);
    if (win != null)
      for (const s of splashes) if (win > s.win) fell.push({ x: s.x, z: s.z, age: win - s.win, big: 0.95 });
    for (const one of fell) ringsOn(v, water, off, shines, one);
    for (let m = 0; m < water.n; m++) {
      const k = water.k[m];
      let from = water.from[m];
      const [i, j] = [water.i[m], water.j[m]];
      if (from >= 0) {
        // (the fields are never quite still)
        const aside = water.what[m] === FIELD ? Math.round(Math.sin(j * 1.9 + t * 2.1) * 0.8) : 0;
        if (aside && i + aside >= 0 && i + aside < w) from += aside * 4;
        const row = Math.round(off[m]);
        if (row && from + row * w * 4 >= 0 && from + row * w * 4 < above.length) from += row * w * 4;
      }
      const strong = water.strong[m];
      const shine = shines[m];
      for (let c = 0; c < 3; c++) {
        const seen = from < 0 ? above[c + (i % w) * 4] : above[from + c];
        const own = water.what[m] === WET ? dots[k + c] : TINT[c];
        const lit = own + (seen - own) * strong;
        dots[k + c] = lit + (255 - lit) * shine;
      }
    }

    drawRice(pic, rice, t, open);
    drawHeron(pic, v, t, win);
    const fox = win == null ? null : foxAt(win);
    if (fox) drawFox(pic, v, map, fox, win);
    if (win != null) drawSplashes(pic, v, splashes, win);
    pic.show(ctx);
  };
}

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
function eased(t) {
  return t * t * (3 - 2 * t);
}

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

// What a dot of the map can be:
const LAND = 1;

const PUDDLE = 2;

const FIELD = 3;

const WET = 4;

/**
 * What the water mirrors, as a picture: each dot of it (see PUDDLE, FIELD and WET) has the number of the dot that's seen
 * in it, and 1, in its red, green and blue (a byte each, the lowest first; 0: nothing that's in the picture).
 * The line of sight goes on from the water, up. What's z metres off is seen in it as far below the horizon as it's
 * above, less twice our height there; so the search is from the nearest down to the sky. map: the plate's map; low: how high
 * the water in FIELD is (the rest: 0).
 */
function mirrored(s, v, map, low = 0) {
  const { w, h, line, far, eye } = v;
  const dots = new Uint8ClampedArray(w * h * 4);
  for (let j = line; j < h; j++)
    for (let i = 0; i < w; i++) {
      const k = (j * w + i) * 4;
      const what = map[k + 1];
      if (what !== PUDDLE && what !== FIELD && what !== WET) continue;
      const own = s.at(i, j);
      const sky = 2 * line - j - 1; // the row that's as far above the horizon
      const tall = 2 * (eye.y - (what === FIELD ? low : 0)) * far;
      let row = sky;
      for (let shift = Math.min(h - 1 - sky, Math.ceil(tall / own)); shift > 0; shift--) {
        if (sky + shift < 0) break;
        const n = ((sky + shift) * w + i) * 4;
        const z = map[n] && map[n + 1] === LAND ? s.at(i, sky + shift) : 0;
        // (dots are coarse, so nearly as far down as it should be is enough)
        if (z > own * 1.01 && Math.abs(tall / z - shift) < 0.8) {
          row = sky + shift;
          break;
        }
      }
      if (row < 0) continue;
      const n = row * w + i + 1;
      dots.set([n & 255, (n >> 8) & 255, n >> 16, 255], k);
    }
  return { w, h, dots };
}

/**
 * The water of a view: for each dot of it its place (k), the place it mirrors (from; -4: nothing in the picture), its
 * column and row, what it is, and how strong a mirror. mirror: the picture that says so (see `mirrored`); mirrors(what, z): how strong one z metres off is.
 */
function waterIn(v, map, mirror, mirrors) {
  const places = [];
  for (let k = 0; k < map.length; k += 4) if ([PUDDLE, FIELD, WET].includes(map[k + 1])) places.push(k);
  const n = places.length;
  const water = {
    n,
    k: Int32Array.from(places),
    from: new Int32Array(n),
    i: new Int16Array(n),
    j: new Int16Array(n),
    what: new Uint8Array(n),
    strong: new Float32Array(n),
    at: new Int32Array(map.length / 4).fill(-1), // the number that a dot of the picture has here
  };
  // what's known of each dot
  places.forEach((k, m) => {
    water.from[m] = (mirror[k] + mirror[k + 1] * 256 + mirror[k + 2] * 65536 - 1) * 4;
    water.what[m] = map[k + 1];
    water.strong[m] = mirrors(map[k + 1], unpacked(map[k]));
    water.i[m] = (k / 4) % v.w;
    water.j[m] = Math.floor(k / 4 / v.w);
    water.at[k / 4] = m;
  });
  return water;
}

/**
 * Rings on the water, from what fell in at (x, z) `age` seconds ago: bend is where each dot of water looks a bit
 * to the side (rows), bright where a ring catches the light. big: how far they go, in metres.
 */
function ringsOn(v, water, off, bright, { x, z, age, big = 0.5, level = 0 }) {
  const out = 0.06 + big * Math.min(1, age / 1.1) ** 0.75;
  const fades = clamp(1 - age / 1.15);
  if (!fades || z < 1.2) return;
  const one = v.far / z;
  const flat = ((v.eye.y - level) * v.far) / (z * z); // rows to a metre of z
  const [i0, j0] = [v.sx(x, z), v.sy(level, z)];
  const [rx, ry] = [out * one + 1, out * flat + 1];
  const wide = Math.max(0.035, 0.6 / one, 0.5 / flat);
  const [i1, i2] = [Math.max(0, Math.floor(i0 - rx)), Math.min(v.w - 1, i0 + rx)];
  const last = Math.min(v.h - 1, j0 + ry);
  // (most dots are on neither of its two rings: they're passed over with the least work)
  const [out2, half] = [(out + wide) ** 2, out * 0.55];
  const [gap0, gap1] = [(half + wide) ** 2, Math.max(0, out - wide) ** 2];
  const hole = Math.max(0, half - wide) ** 2;
  for (let j = Math.max(0, Math.floor(j0 - ry)); j <= last; j++) {
    const b = (j + 0.5 - j0) / flat;
    for (let i = i1; i <= i2; i++) {
      const a = (i + 0.5 - i0) / one;
      const d2 = a * a + b * b;
      if (d2 > out2 || d2 < hole || (d2 > gap0 && d2 < gap1)) continue;
      const m = water.at[j * v.w + i];
      if (m < 0) continue;
      const d = Math.sqrt(d2);
      const most = water.what[m] === WET ? 0.35 : 0.75;
      for (let n = 0; n < 2; n++) {
        const ring = n ? half : out;
        const near = 1 - Math.abs(d - ring) / wide;
        if (near <= 0) continue;
        const part = n ? 0.6 : 1;
        off[m] += (d < ring ? 2 : -2) * fades * part;
        bright[m] = Math.max(bright[m], near * fades * part * most);
      }
    }
  }
}

// ---------------- what there is to show ----------------

/** A picture w by h dots with nothing on it: what's put on it is all that's seen. (Like `picture`, and clear() wipes it.) */
function onNothing(w, h) {
  const paper = new ImageData(w, h);
  const { data } = paper;
  return {
    w,
    h,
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
/** For SHOWS: something that's painted once, by draw(plate, random numbers, w, h), under the clouds and in the sun, which comes out for its win. */
const inTheSun = (draw) => ({
  /** It in both lights. */
  paint(w, h) {
    const s = plate(w, h, 2);
    draw(s, dice(7), w, h);
    return s.pictures.slice(0, 2);
  },
  /** Shows it. */
  play(w, h, [now, sunlit]) {
    const paper = new ImageData(w, h);
    /** Draw it for a moment. */
    return (ctx, t, win) => {
      const open = win == null ? 0 : eased(swell(win, 0.1, 1, 3.1, 3.9));
      for (let k = 0; k < paper.data.length; k++)
        paper.data[k] = now.dots[k] + (sunlit.dots[k] - now.dots[k]) * open;
      ctx.putImageData(paper, 0, 0);
    };
  },
});
/**
 * For SHOWS: the scene, looked at from another spot. look(w, h): what's different then (see rainView). above: how much more
 * of the sky is painted than there's room for, in heights: it's not seen itself, only in the water.
 */
const from = (look, above = 0) => ({
  /** Its pictures, with what's above. */
  paint: (w, h) => rainPictures(w, h + Math.round(h * above), look(w, h)),
  /** Plays it, moved up by what isn't seen. */
  play(w, h, pics) {
    const more = Math.round(h * above);
    const draw = rainPlay(w, h + more, pics, look(w, h));
    /** Draw it for a moment. */
    return (ctx, t, win) => draw({ putImageData: (paper) => ctx.putImageData(paper, 0, -more) }, t, win);
  },
});
/** A bush of hydrangeas by itself, with flowers of a colour. */
const bush = (n) =>
  inTheSun((s, r, w, h) => {
    // (a heap of four)
    for (const [x, y, q] of [
      [0.5, 0.42, 0.33],
      [0.3, 0.6, 0.27],
      [0.7, 0.6, 0.27],
      [0.5, 0.7, 0.28],
    ])
      hydrangeas(s, r, w * x, h * y, w * q, h * q * 0.86, 10 - y, w * 0.72, PETALS[n]);
  });
/** How the hills are seen, big, with a rainbow over them. */
const bowView = (w, h) => rainView(w, h, { far: h * 1.7, line: Math.round(h * 0.94), mid: w * 0.4 });
/** What a view is measured by: its height, or less in one that's upright (a phone's window). */
const unit = (w, h) => Math.min(h, w * 0.95);

const SHOWS = {
  scene: { paint: (w, h) => rainPictures(w, h), play: rainPlay },
  fox: {
    /** It cycles on the spot, over a puddle; for its win it splashes through two. */
    play(w, h) {
      const one = h / 2.3; // dots to a metre
      const foot = Math.round(h * 0.8);
      const v = viewer({ w, h, far: one * 6, line: foot - 1.6 * one, mid: w / 2, eye: { x: 0, y: 1.6 } });
      const pic = onNothing(w, h);
      const map = new Uint8ClampedArray(w * h * 4);
      const water = [];
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
          const near =
            1 -
            Math.hypot((i - w / 2) / (w * 0.46), (j - foot - h * 0.03) / (h * 0.14)) +
            (noise(i / 9, j / 4, 3) - 0.5) * 0.3;
          if (near < 0) continue;
          map[(j * w + i) * 4 + 1] = PUDDLE;
          water.push([i, j, shade(BLUE, 0.3 + (j - foot) / (h * 0.3), i, j)]);
        }
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        pic.clear();
        for (const [i, j, c] of water) pic.put(i, j, 0, c);
        const fast = win == null ? t * 0.32 : win;
        drawFox(pic, v, map, { x: 0, z: 6, lean: Math.sin(t * 1.6) * 0.04 }, fast);
        if (win != null)
          drawSplashes(
            pic,
            v,
            [0.2, 0.75, 1.5, 2.1, 2.8].map((at) => ({ win: at, x: 0, z: 6 })),
            win
          );
        pic.show(ctx);
      };
    },
  },
  rainbow: {
    /** The hills in the sun, and the clouds that are left. */
    paint(w, h) {
      const v = bowView(w, h);
      const s = plate(w, h, 2);
      hills(s, v, dice(7));
      const [, land, map] = s.pictures;
      return [land, map, skies(v)[1]];
    },
    /** The rainbow over them. */
    play(w, h, [land, { dots: map }, few]) {
      const v = bowView(w, h);
      const pic = picture(w, h);
      const sky = daySky(v, map, BLUE, [{ pic: few, speed: 1.6, from: 120 }]);
      const back = pic.dots.slice();
      for (let k = 0; k < map.length; k += 4) if (map[k]) back.set(land.dots.subarray(k, k + 3), k);
      const bow = rainbowIn(v, map);
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        sky(back, t);
        pic.dots.set(back);
        for (const [k, i, j, colour, strong] of bow) {
          const there = win == null || win > 3.6 ? 1 : clamp((win * 0.5 - i / w) * 5);
          const a = steps(there * strong * 1.15, i, j);
          for (let c = 0; c < 3; c++) pic.dots[k + c] += (colour[c] - pic.dots[k + c]) * a;
        }
        pic.show(ctx);
      };
    },
  },
  heron: {
    /** It stands in the water and is mirrored in it; for its win it catches a fish. */
    play(w, h) {
      const pic = onNothing(w, h);
      const foot = Math.round(h * 0.62);
      const left = Math.round(w / 2) - 5;
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        pic.clear();
        for (let j = foot - 2; j < h * 0.98; j++) {
          const wide = w * 0.47 * Math.sqrt(clamp(1 - ((j - foot - h * 0.14) / (h * 0.21)) ** 2));
          for (let i = Math.ceil(w / 2 - wide); i < w / 2 + wide; i++) {
            const ring = Math.abs(Math.hypot((i - w / 2 - 1) / 2.4, j - foot) - ((t * 1.6) % 7)) < 0.45;
            pic.put(i, j, 0, shade(BLUE, 0.34 + (j - foot) / (h * 0.8) + (ring ? 0.2 : 0), i, j, 0.8));
          }
        }
        const s = t % 9;
        const pose =
          win == null ? (s < 5 ? 0 : s < 8 ? 1 : 2) : win < 0.4 ? 1 : win < 0.9 ? 2 : win < 3.4 ? 0 : 1;
        // each dot of it, and the one that's mirrored
        HERON[pose].forEach((row, y) =>
          [...row].forEach((what, x) => {
            // (nothing's there)
            if (what === '.') return;
            pic.put(left + x, foot - 14 + y, 0, FEATHERS[what]);
            pic.put(left + x, foot + 13 - y, 0, FEATHERS[what], 0.45);
          })
        );
        if (win > 0.9 && win < 2.6)
          for (const [x, y] of [
            [0, 0],
            [0, 1],
            [-1, 1],
            [1, 1],
            [Math.floor(win * 8) % 2 ? -1 : 1, 2],
          ])
            pic.put(left + 2 + x, foot - 13 + y + 1, 0, FISH[y]); // (a fish in its beak)
        if (win != null)
          for (let n = 0; n < 6; n++) {
            const age = win - 0.85 - n * 0.02;
            if (age > 0 && age < 0.6)
              pic.put(
                Math.round(left + (n - 2.5) * age * 9),
                Math.round(foot - 2 - age * 16 + age * age * 34),
                0,
                [250, 253, 255]
              );
          }
        pic.show(ctx);
      };
    },
  },
  swallow: {
    /** It sits on its wire; for its win it flies up, round and back. */
    play(w, h) {
      const pic = onNothing(w, h);
      const top = Math.round(h * 0.62);
      /** Rows of dots on the picture, the first one's left end at (i, j); flip: it looks right. */
      const draw = (rows, i, j, flip) =>
        // (each of its dots)
        rows.forEach((row, y) =>
          [...(flip ? [...row].reverse() : row)].forEach(
            (what, x) => what !== '.' && pic.put(Math.round(i) + x, Math.round(j) + y, 0, PLUMES[what])
          )
        );
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        pic.clear();
        const away = win != null && win > 0.25 && win < 3.6;
        const sway = win != null && !away ? Math.round(Math.sin(win * 14)) : 0;
        for (let i = 0; i < w; i++)
          pic.put(i, top + Math.round(Math.sin((Math.PI * i) / w) * 1.6) + sway, 0, PLUMES.y);
        const s = t % 8;
        if (!away)
          draw(SWALLOW_SITS, w / 2 - 5, top - 5 + (s > 5 && s < 5.4 ? 0 : 1) + sway, s > 3.4 && s < 6.6);
        else {
          const p = (win - 0.25) / 3.35;
          const a = eased(p) * Math.PI * 2;
          draw(
            SWALLOW_FLIES[Math.floor(win * 9) % 3 ? 0 : 1],
            w / 2 - 6 - Math.sin(a) * w * 0.28,
            top - 6 - (1 - Math.cos(a)) * h * 0.23,
            p > 0.25 && p < 0.75
          );
        }
        pic.show(ctx);
      };
    },
  },
  raindrops: {
    /** Drops, on a round of water. */
    play(w, h) {
      const pic = onNothing(w, h);
      const [cx, cy, rx, ry] = [w / 2, h * 0.68, w * 0.46, h * 0.25];
      const water = [];
      for (let j = Math.floor(cy - ry); j < cy + ry; j++)
        for (let i = Math.floor(cx - rx); i < cx + rx; i++) {
          const [a, b] = [(i + 0.5 - cx) / rx, (j + 0.5 - cy) / ry];
          if (a * a + b * b < 1)
            water.push([i, j, 0.08 + (b + 1) * 0.17 + (noise(i / 11, j / 4, 7) > 0.62 ? 0.1 : 0)]);
        }
      const r = seeded(8);
      // where each drop falls, and when in a shower (the first one: in the middle)
      const many = Array.from({ length: 16 }, (_, n) => {
        const [a, out] = [r() * 6.3, Math.sqrt(r()) * 0.72];
        return n
          ? { x: cx + Math.cos(a) * out * rx, y: cy + Math.sin(a) * out * ry, when: 0.2 + r() * 2.2 }
          : { x: cx, y: cy };
      });
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        pic.clear();
        // (each has 0.45 seconds to fall, and its rings 1.3 to go)
        const now =
          win == null
            ? [{ ...many[0], age: ((t + 0.4) % 2.4) - 0.45 }]
            : many.map((d) => ({ ...d, age: win - (d.when ?? 0.1) - 0.45 }));
        for (const [i, j, v] of water) {
          let light = v;
          for (const { x, y, age } of now)
            if (age > 0 && age < 1.3) {
              const d = Math.hypot((i + 0.5 - x) / 1.9, j + 0.5 - y);
              const out = age * h * 0.17;
              for (const ring of [out, out * 0.5])
                if (Math.abs(d - ring) < 0.62) light += (1 - age / 1.3) * 0.75;
            }
          pic.put(i, j, 0, shade(BLUE, light, i, j, 0.8));
        }
        for (const { x, y, age } of now) {
          if (age > -0.45 && age < 0)
            for (let n = 0; n < 4; n++)
              pic.put(
                Math.round(x),
                Math.round(y - (1 - ((age + 0.45) / 0.45) ** 2) * (y + 4)) - n,
                0,
                FISH[1]
              );
          if (age > 0 && age < 0.4)
            for (const way of [-1, 1])
              pic.put(
                Math.round(x + way * (1 + age * h * 0.12)),
                Math.round(y - age * h * 0.55 + age * age * h * 1.35),
                0,
                [250, 253, 255]
              );
        }
        pic.show(ctx);
      };
    },
  },
  // the road close by
  puddle: from(
    (w, h) => ({
      far: (unit(w, h) + h) * 0.85,
      line: Math.round(h * 0.82),
      mid: w * 0.44,
      eye: { x: 0.5, y: 1.5 },
    }),
    0.75
  ),
  blue: bush(0),
  purple: bush(1),
  pink: bush(2),
  // to the left of the road, with the heron
  fields: from(
    (w, h) => ({
      far: unit(w, h) * 1.75,
      line: Math.round(h * 0.7),
      mid: w * 0.5 + unit(w, h) * 1.35,
      eye: { x: 0.35, y: 1.9 },
    }),
    0.4
  ),
  // seen from in front of it, a little above
  farmhouse: inTheSun((s, r, w, h) => {
    const one = w / 13;
    farm(
      s,
      rainView(w, h, { far: one * 47, line: Math.round(h * 0.6), mid: w * 0.47, eye: { x: -14.8, y: 2.6 } }),
      r
    );
  }),
  // looking up at the first pole
  wires: from((w, h) => ({ far: h * 0.95, line: Math.round(h * 0.93), mid: w * 0.5 + h * 0.2 })),
  // straight ahead
  road: from((w, h) => ({ far: unit(w, h) * 1.5, line: Math.round(h * 0.44), mid: w * 0.52 })),
  clouds: {
    /** The many ones. */
    paint: (w, h) => [skies(rainView(w, h, { line: h }))[0]],
    /** They drift over the sky. */
    play(w, h, [full]) {
      const pic = picture(w, h);
      const sky = daySky(rainView(w, h, { line: h }), null, SKY, [{ pic: full, speed: 2.4, from: 60 }]);
      /** Draw it for a moment. */
      return (ctx, t) => {
        sky(pic.dots, t);
        pic.show(ctx);
      };
    },
  },
};
// A swallow in rows of dots, sitting and flying with its wings up and down: b dark blue, r its red throat, w its white front, y its beak.
const SWALLOW_SITS = [
  '..bbb.....',
  '.ybrrb....',
  '..rrwb....',
  '...wwbb...',
  '...wwbbb..',
  '....wwbbb.',
  '......bbbb',
  '........bb',
  '.........b',
];
const SWALLOW_FLIES = [
  [
    '......b.....',
    '.....bb.....',
    '....bbb...b.',
    '.bbbbbb.bb..',
    'yrrwwwbbb...',
    '..wwwww..b..',
    '..........b.',
  ],
  [
    '............',
    '............',
    '..........b.',
    '.bbbbbbbbb..',
    'yrrwwbbbb...',
    '..wwwbb..b..',
    '.....bb...b.',
    '......b.....',
  ],
];
const PLUMES = { b: [58, 74, 122], r: [202, 92, 60], w: [250, 244, 232], y: [52, 54, 70] };
const FISH = [
  [150, 176, 200],
  [190, 212, 228],
  [120, 150, 180],
];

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
  own(`<div class="after-the-rain ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- showing them ----------------
// Every picture here is painted by the code above, a few hundred dots across at most, and shown
// big. That's done once, in a worker (a thread of its own, running this same file), so the page
// never waits for it. An element of this file's own, <after-the-rain-view>, then plays it for as long as it's
// on a page: a dozen times a second it puts together the pictures that were painted, and draws
// smoke, sparks and the like dot by dot. It rests while it's out of sight.

/** The HTML for something in SHOWS, `w` x `h` px, each of its dots `dot` px big. */
function view(what, w, h, dot) {
  const [across, down] = [Math.ceil(w / dot), Math.ceil(h / dot)];
  return `<after-the-rain-view data-shows="${what}" data-across="${across}" data-down="${down}" data-place="${fx(w)} ${fx(h)} ${dot}" style="left:${fx((w - across * dot) / 2)}px;width:${across * dot}px;height:${down * dot}px"></after-the-rain-view>`;
}
/** One thing from the scene, `size` px across. */
const model = (what, size) => box(size, size, view(what, size, size, clamp(Math.round(size / 90), 2, 6)));
/** Something that fills a box of `w` x `h` px, painted about `rows` dots high. */
const filling = (what, w, h, rows = LINES) =>
  box(w, h, view(what, w, h, clamp(Math.round(h / rows), 2, 8)), 'after-the-rain-cut');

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

if (typeof customElements !== 'undefined' && !customElements.get('after-the-rain-view'))
  customElements.define(
    'after-the-rain-view',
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
          this.classList.add('after-the-rain-on');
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
export const paper = 'linear-gradient(#dfe9f2, #a9cae6)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'fox', name: { en: 'Fox on a bicycle', es: 'Zorro en bicicleta' }, draw: (s) => fox(s), win },
  {
    id: 'rainbow',
    name: { en: 'Rainbow', es: 'Arcoíris' },
    fills: true,
    wide: true,
    draw: (w, h) => rainbow(w, h),
    win,
  },
  { id: 'heron', name: { en: 'Heron', es: 'Garza' }, draw: (s) => heron(s), win },
  { id: 'hydrangea', name: { en: 'Hydrangeas', es: 'Hortensias' }, draw: (s) => hydrangea(s), win },
  {
    id: 'puddle',
    name: { en: 'Puddles', es: 'Charcos' },
    fills: true,
    wide: true,
    draw: (w, h) => puddle(w, h),
    win,
  },
  { id: 'farmhouse', name: { en: 'Farmhouse', es: 'Casa de campo' }, draw: (s) => farmhouse(s), win },
  {
    id: 'wires',
    name: { en: 'Drops on the wires', es: 'Gotas en los cables' },
    fills: true,
    draw: (w, h) => wires(w, h),
    win,
  },
  {
    id: 'fields',
    name: { en: 'Rice fields', es: 'Arrozales' },
    fills: true,
    wide: true,
    draw: (w, h) => riceFields(w, h),
    win,
  },
  { id: 'swallow', name: { en: 'Swallow', es: 'Golondrina' }, draw: (s) => swallow(s), win },
  { id: 'raindrops', name: { en: 'Raindrops', es: 'Gotas de lluvia' }, draw: (s) => raindrops(s), win },
  {
    id: 'road',
    name: { en: 'Country road', es: 'Camino rural' },
    fills: true,
    draw: (w, h) => road(w, h),
    win,
  },
  {
    id: 'clouds',
    name: { en: 'Clouds after the rain', es: 'Nubes tras la lluvia' },
    fills: true,
    wide: true,
    draw: (w, h) => clouds(w, h),
  },
];
