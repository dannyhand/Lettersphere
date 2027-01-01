// The background of After the Rain: a country road just after a shower, in pixel art.
// The puddles, the wet road and the flooded rice fields mirror the sky and all that
// stands round them; clouds drift, drops still fall from the wires and send rings over
// the water, and a heron stands in the field. The win: the clouds open, the sun comes
// out and a rainbow with it, and a fox in a yellow raincoat cycles through the puddles.
//
// The scene is painted once, under the clouds and in the sun (js/after-rain.js), and
// played on one small canvas (js/pixel-stage.js). Here each picture is put together dot
// by dot: the sky, the land, and then each dot of water gets the colour of the dot
// that's seen in it. So what drifts above drifts in the puddles too, the rainbow as well.

import { seeded } from './bg-kit.js';
import { pixelStage, pixelWin } from './pixel-stage.js';
import { daySky } from './backgrounds-station.js';
import { clamp, colours, eased, picture, steps, swell, unpacked } from './pixel-paint.js';
import {
  BLUE,
  FIELD,
  FIELDS,
  PUDDLE,
  SKY,
  SPANS,
  WET,
  bend,
  puddleAt,
  rainView,
  rise,
  wireAt,
} from './after-rain.js';

// ---------------- the water ----------------

/** How much of what's above is seen in water: in puddles, in the fields, and on the wet road (more, the further off). */
const mirrors = (what, z) => (what === PUDDLE ? 0.84 : what === FIELD ? 0.88 : clamp(0.1 + z / 80, 0, 0.42));
const TINT = [70, 98, 128]; // (the water's own colour, which is seen in the rest)

/**
 * The water of a view: for each dot of it its place (k), the place it mirrors (from; -4: nothing in the picture), its
 * column and row, what it is, and how strong a mirror. mirror: the picture that says so (see js/after-rain.js).
 */
function waterIn(v, map, mirror) {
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
  for (let j = Math.floor(j0 - ry); j <= j0 + ry; j++)
    for (let i = Math.floor(i0 - rx); i <= i0 + rx; i++) {
      if (i < 0 || j < 0 || i >= v.w || j >= v.h) continue;
      const m = water.at[j * v.w + i];
      if (m < 0) continue;
      const d = Math.hypot((i + 0.5 - i0) / one, (j + 0.5 - j0) / flat);
      const wide = Math.max(0.035, 0.6 / one, 0.5 / flat);
      for (const [ring, part] of [
        [out, 1],
        [out * 0.55, 0.6],
      ]) {
        const near = 1 - Math.abs(d - ring) / wide;
        if (near <= 0) continue;
        off[m] += (d < ring ? 2 : -2) * fades * part;
        bright[m] = Math.max(bright[m], near * fades * part * (water.what[m] === WET ? 0.35 : 0.75));
      }
    }
}

// ---------------- drops ----------------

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

// ---------------- the rice, and a heron ----------------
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

// ---------------- the win: the sun, and a rainbow ----------------
const GLARE = [255, 250, 240]; // the sun's, in the sky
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

// ---------------- the fox ----------------
const FOX = colours('#a8481f #d9682c #f08a45 #ffb277');
const COAT = colours('#c98a16 #efb62a #ffd552 #ffec9c');
const SNOW = [255, 249, 238];
const INK = [44, 36, 44];
const BLUSH = [255, 214, 190];
const IRON = colours('#4a5a68 #7b8d99 #c3d0d6');
const PETAL = colours('#6f86dd #9db0f0 #cdd8fb');
/** Where the fox is, `win` seconds into a win: { x, z, lean }, or null: not on the road. */
export function foxAt(win) {
  if (win < 0.55 || win > 3.45) return null;
  const p = (win - 0.55) / 2.9;
  const z = 27.5 - 26.7 * p ** 0.92;
  // (from side to side, through the puddles, and past us on the right)
  const sway = 0.95 * Math.sin((z - 1.2) * 0.62) * clamp((z - 2) / 5);
  const past = 1.35 * (1 - eased(clamp((z - 1) / 5)));
  return { x: bend(z) + sway + past, z, lean: Math.cos((z - 1.2) * 0.62) * 0.09 * clamp((z - 2) / 5) };
}
/** The colour of the fox on its bicycle at a point, seen from in front: u metres to the right of the wheel, y up from the road; turn: how far round its pedals are. */
export function foxOn(u, y, turn, wag) {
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

// ---------------- birds ----------------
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

// ---------------- all of it ----------------

/** After the Rain from its painted pictures (rainPictures), w by h dots: returns draw(ctx, t, win) (see js/pixel-stage.js). over: see rainView. */
export function rainPlay(w, h, [now, sunlit, { dots: map }, mirror, full, few], over) {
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
  const water = waterIn(v, map, mirror.dots);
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

/** The theme's background (see js/pixel-stage.js). (Its six pictures are painted by rainPictures in js/after-rain.js.) */
const afterRain = () => pixelStage({ theme: 'after-the-rain', kind: 'afterRain', count: 6, play: rainPlay });

export const RAIN_DESIGNS = { 'after-the-rain': afterRain };
export const RAIN_WINS = { 'after-the-rain': pixelWin };
