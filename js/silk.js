// Silk Yard's scene, painted dot by dot: a dyer's yard at sunset, where lengths of fresh-dyed silk hang from bamboo poles. At its far end
// is a gate with the sun low in it, and arches on both sides of that. js/backgrounds-silk-yard.js plays it. The silk isn't here: that's
// worked out for each picture (js/silk-cloth.js).
//
// Its places are in metres (js/pixel-paint.js): x to the right, y up from the floor, z ahead of us. It's painted twice at once: as
// it is, and as it is when the wind has blown all the silk up, for the win: then the sun shines all the way in.
//
// This is done in a worker (js/painting.js), so nothing here may use the page.
import {
  chance,
  clamp,
  cloudy,
  colours,
  dice,
  mix,
  noise,
  plate,
  shade,
  steps,
  viewer,
} from './pixel-paint.js';
import { carve, cord, egg, turned, unit } from './pixel-solid.js';
import { LAND, PUDDLE, mirrored, waterIn } from './pixel-water.js';

// ---------------- colours ----------------
// each from dark to light (the sky: from its top to the horizon)
const SUNSET = colours(
  '#2b1046 #35124f #431658 #551b63 #6b226d #862c76 #a43a7c #c34d7f #dd657f #f08282 #fba088 #ffbe92 #ffdaa4 #fff0c4'
);
const PLASTER = colours('#2c1038 #3f1848 #572254 #74305f #93436a #b15a74 #ce767e #e89a8a #fabf9a #ffe4b8');
const STONE = colours('#26102f #371840 #4b214d #64305a #804363 #9f5b6e #bd787a #d8998a #efbf9b #ffe0b4');
const GARDEN = colours('#9c3468 #c84c6c #ec7468 #ff9c68 #ffc078 #ffdd98 #fff2c8');
const BAMBOO = colours('#3a1738 #5c2a43 #87484c #b36d57 #dc9b66 #f7c982 #ffecb8');
const COPPER = colours('#2c0f2e #4d1939 #77283f #a33f43 #cb6148 #ea8f5a #ffc080 #ffeabc');
const BRASS = colours('#3a1736 #663038 #955238 #c5803c #ebb04e #ffd97c #fff3c0');
const WICKER = colours('#33123a #552344 #7f3b4a #a85c54 #cf875f #eeb67a #ffe2aa');
const ROCK = colours('#22102e #361a40 #50294e #6e3d5c #935a6a #c08478');
const MARIGOLD = colours('#8a2c2a #c24d1e #ec7a18 #ffa322 #ffc844 #ffe98e');
const GOLD = [255, 214, 140]; // the sunlight
const EMBER = [255, 132, 60]; // the light of the fire
export const DYED = colours('#3a0f46 #5e1557 #8a1c6a #b72a7e #dd4b90 #f67aa4 #ffaabc #ffd6cc #fff2e0'); // the water that silk has been rinsed in
// The silk in its colours, each from its dark folds to where the sun is right behind it.
export const DYES = {
  fuchsia: colours('#2a0a3c #470c50 #6b0f64 #931479 #bd1b8c #e02b9c #f64dae #ff74c1 #ff9ed3 #ffc8e3 #ffecf2'),
  magenta: colours('#220a42 #3a0f5a #571375 #78198d #9c22a4 #be33b7 #dc4fc8 #f174d7 #fa9fe6 #ffcaf2 #fff0fb'),
  rose: colours('#380c38 #5a1148 #82195a #ac2766 #d23a73 #ee5886 #fd7c9a #ffa2b0 #ffc5c8 #ffe3de #fff6ee'),
  violet: colours('#1c0b44 #301160 #491a7c #652799 #8337b3 #a14ec8 #bd6dda #d592e8 #e8b7f2 #f6dafa #fffaff'),
  saffron: colours('#3f1130 #66203a #923438 #bd5030 #e0752c #f79a34 #ffb94a #ffd470 #ffe8a2 #fff5d0 #fffdf0'),
};

// ---------------- the place ----------------
/** How the yard is seen on a picture w by h dots (see `viewer` in js/pixel-paint.js). over: what's different, for a look from another spot. */
export function yardView(w, h, over) {
  const wide = w > h;
  return viewer({
    w,
    h,
    wide,
    far: h * (wide ? 0.95 : 0.75),
    line: Math.round(h * (wide ? 0.55 : 0.56)),
    mid: w / 2,
    eye: { x: 0, y: 1.6 },
    ...over,
  });
}
const WALL = 14; // how far off the gate and the arches are
const GATE = { half: 1.35, spring: 2.45, frame: 2.3, top: 6 }; // the gate: its opening (half as wide, and how high up that begins to curve), and all of it
const ARCH = { every: 3.1, half: 1, spring: 2.05, top: 4.75 }; // an arch beside it: one in every so many metres
/** Where the sun is, as it's seen in the gate: [x, y] on the wall. */
const sunOn = (v) => (v.wide ? [0.7, 2.7] : [2.14, 2.75]);
/** Which way the sun is from anywhere in the yard: how far aside and how far up, for each metre ahead. */
export const sunWay = (v) => {
  const [x, y] = sunOn(v);
  return [(x - v.eye.x) / WALL, (y - v.eye.y) / WALL];
};

// ---------------- the gate, and the arches ----------------
/** Which opening of the wall is nearest to a place x metres to the right of the gate's middle: [how far it is from that one's middle, GATE or ARCH]. */
function bay(x) {
  const a = Math.abs(x);
  if (a < GATE.frame) return [x, GATE];
  const n = Math.max(0, Math.round((a - GATE.frame) / ARCH.every - 0.5));
  return [(a - GATE.frame - ARCH.every * (n + 0.5)) * Math.sign(x), ARCH];
}
/** How far a place is from the edge of an opening, in metres: under 0, it's in it. x from its middle, y up. */
function opening([x, { half, spring }], y) {
  const a = Math.abs(x);
  if (y < spring) return Math.max(a - half, -y);
  // (it ends in a point, and its edge goes in and out in nine scallops)
  const turn = Math.atan2(y - spring, a);
  const scallop = Math.abs(Math.sin(turn * 4.5 + Math.PI / 4.6)) ** 0.8;
  return Math.hypot(a, y - spring) - half * (0.88 + 0.15 * scallop + 0.3 * Math.sin(turn) ** 9);
}

// The palace on the hill beyond the wall, from its far parts to its near ones. Its blocks: [x metres from the gate's middle, half as wide as
// it is, how high it goes over the floor (as if it stood on the wall), and how many little domed pavilions stand on it]
const PALACE = [
  [[-9.4, 2.6, 6.5, 2], [-6.1, 0.55, 8.2, 1], [-12.6, 0.6, 7.5, 1], [-15.8, 2.2, 6.1, 3], [6.2, 1.9, 6.3, 3], [9.1, 0.6, 8, 1], [12.4, 2.4, 6.6, 2], [16.4, 0.7, 7.3, 1]], // prettier-ignore
  [[-5, 1.4, 5.5, 2], [-11, 1.3, 5.7, 3], [-17.8, 1.5, 5.6, 2], [4.1, 0.8, 5.7, 1], [10.6, 1.5, 5.5, 2], [15, 1.2, 5.7, 3]],
]; // prettier-ignore
/** Half the width of a dome, t of the way from its foot to its tip: it bulges, and ends in a point. */
const onion = (t) => (1 - t ** 1.9) ** 0.62 * (1 + 0.16 * Math.sin(Math.PI * Math.min(1, t * 1.5)));
/** Is some of these blocks of the palace at x, y? far: is it one of the far ones? one: dots to a metre there. */
function inPalace(blocks, far, x, y, one) {
  if (y < (far ? 5.3 : 5) + noise(x * (far ? 0.35 : 0.6) + 9, far ? 1 : 2, 91) * 0.5) return true;
  for (const [at, half, high, many] of blocks) {
    const a = Math.abs(x - at);
    if (a > half + 0.2) continue;
    if (y < high) {
      if (a > half) continue;
      // (rows of windows)
      const [f, g] = [(((x - at) / 0.42 + 50.5) % 1), ((high - y) / 0.62) % 1]; // prettier-ignore
      return !(far && one > 13 && g > 0.42 && g < 0.8 && Math.abs(f - 0.5) < 0.17 && a < half - 0.12);
    }
    const r = Math.min(0.42, (half / many) * 0.86);
    const b = ((((x - at) / half + 1) / 2) * many) % 1; // (which of its pavilions, and where on it)
    if (y < high + 0.08 || pavilion(((b - 0.5) * 2 * half) / many, y - high, r, one) != null) return true;
  }
  return false;
}

/** How much of the sun's light hangs in the air at a dot: [close round it, and far round it]. */
function haloAt(v, i, j) {
  const [x, y] = sunOn(v);
  const d2 = ((i + 0.5 - v.sx(x, WALL)) ** 2 + (j + 0.5 - v.sy(y, WALL)) ** 2) / (v.far / 0.95) ** 2;
  return [Math.exp(-d2 * 60), Math.exp(-d2 * 7)];
}
/** The sky at a dot, with streaks of cloud that the sun lights up from below. */
function skyAt(v, i, j) {
  const h = v.far;
  const down = clamp(1 - ((v.line - j) / h) * (v.wide ? 1.73 : 1.34)); // (0 at the window's top, 1 at the horizon)
  const [near, glow] = haloAt(v, i, j);
  const streak = clamp(cloudy(i / (h * 0.19) + 7, j / (h * 0.021) + 3, 60) - 0.5) * 2.2;
  return shade(SUNSET, 0.02 + 0.72 * down ** 1.5 + glow * 0.16 + near * 0.1 + streak * 0.3 * clamp(down * 1.7 - 0.12), i, j, 1); // prettier-ignore
}
/** What's seen through the gate and the arches: a garden in the sun, with palms and hills. x metres from the gate's middle, y up. */
function gardenAt(v, i, j, x, y) {
  const [near, glow] = haloAt(v, i, j);
  const hill = 2.05 + 0.5 * noise(x * 0.5 + 4, 1, 4) + 0.1 * noise(x * 2.3, 2, 4);
  let light = 0.46 + glow * 0.24 + near * 0.16 - clamp(y - 2.2) * 0.07;
  if (y < hill) light -= 0.17;
  // (its trees: slim cypresses, and palms)
  const k = Math.round(x / 0.92);
  const a = x - k * 0.92 - (chance(k, 1, 92) - 0.5) * 0.4;
  const tall = 2.1 + chance(k, 2, 92) * 0.9;
  if (Math.abs(x) > 0.7) {
    if (chance(k, 3, 92) > 0.5) {
      const t = y / tall;
      if (t < 1 && Math.abs(a) < 0.17 * Math.sin(Math.PI * clamp(0.12 + t * 0.88)) ** 0.7) light -= 0.26;
    } else {
      if (y < tall && Math.abs(a - 0.06 * y) < 0.035) light -= 0.24;
      const [b, c] = [a - 0.06 * tall, y - tall];
      const way = Math.atan2(c, b);
      if (Math.hypot(b, c + b * b * 0.9) < 0.52 * (0.35 + 0.65 * Math.abs(Math.sin(way * 3.5))))
        light -= 0.24;
    }
  }
  if (y < 0.72 + 0.1 * noise(x * 5, 7, 4) && Math.abs(x) > 0.5) light -= 0.2; // (a hedge)
  return shade(GARDEN, light, i, j, 0.9);
}

/** A little pavilion on the roof, its middle at x = 0 and its foot at y = 0, r wide (half): a number for how light it is there, or null: nothing of it is. */
function pavilion(x, y, r, one) {
  const a = Math.abs(x);
  const high = r * 1.25; // its pillars
  if (y < 0.1) return a < r ? 0.5 : null;
  if (y < high) {
    const post = Math.max(0.6 / one, r * 0.1);
    return Math.abs(a - r * 0.82) < post || Math.abs(a - r * 0.28) < post * 0.8 ? 0.34 + (x > 0 ? 0.12 : 0) : null; // prettier-ignore
  }
  if (y < high + Math.max(0.12, 1.5 / one)) return a < r * 1.2 ? 0.62 : null; // (its eaves)
  const t = (y - high - 0.12) / (r * 1.35);
  if (t < 1 && a < r * 0.9 * onion(clamp(t))) return 0.4 + (x / r) * 0.24 + t * 0.1;
  return t >= 1 && t < 1.4 && a < 0.55 / one ? 0.8 : null;
}

/** One of the turrets beside the gate, x metres to the right of its middle and y over the gate's top: how light it is there, or null. one: dots to a metre. */
function turret(x, y, one) {
  const a = Math.abs(x);
  const t = (y - 0.75) / 0.62; // (its cap begins at 0)
  if (t > 1) return t < 1.4 && a < 0.55 / one ? 0.8 : null;
  if (t > 0) return a < 0.25 * onion(t) ? 0.5 + x * 1.2 : null;
  if (y > 0.55) return a < 0.26 ? 0.66 : null;
  return a < 0.2 ? 0.44 + x * 1.3 : null;
}
/** What stands on the gate and the wall, x metres from the gate's middle and y over their top: how light it is there, or null. gate: is it on the gate? */
function crowns(x, y, gate, one) {
  if (gate)
    for (const at of [-1.24, 0, 1.24]) {
      const light = pavilion(x - at, y, at ? 0.5 : 0.62, one);
      if (light != null) return light;
    }
  // (a row of petals)
  const a = Math.abs(((x / 0.44 + 90.5) % 1) - 0.5) * 2;
  const t = y / 0.4;
  if (t > 1 || a > 0.86 * (1 - t ** 2.2) ** 0.7) return null;
  return 0.46 + (a < 0.3 && t < 0.5 ? -0.14 : 0) + t * 0.12;
}
/**
 * How light the wall is at a place: x metres from the gate's middle, y up, [a, it] from `bay`. d: how far that is from the opening's edge.
 * Gives a number from 0 to 1, or null: there's nothing of it there. one: dots to a metre.
 */
function wallAt(x, y, [a, it], d, one) {
  const side = Math.abs(a);
  const dot = 1 / one;
  const gate = it === GATE;
  const { top } = it;
  const corner = turret(x + (x < 0 ? 1 : -1) * (GATE.frame - 0.12), y - GATE.top, one);
  if (corner != null) return corner;
  if (y > top) return crowns(x, y - top, gate, one);
  let light = 0.37 + (cloudy(x * 1.3 + 40, y * 1.3, 8) - 0.5) * 0.16 + 0.05 * clamp(y / 5);
  const down = top - y; // from its top
  if (down < 0.5) {
    // screens that the sky shines through
    if (down < 0.5 * dot + 0.04 || down > 0.44) return light + 0.1;
    if (Math.abs(((x / 0.9 + 60) % 1) - 0.5) > 0.44) return light + 0.05;
    const [p, q] = [Math.floor(x * one + 900), Math.floor(y * one)];
    return (p + q) % 2 ? light + 0.34 : light - 0.1;
  }
  if (down < 0.72) return down < 0.5 + 1.6 * dot ? 0.78 : down < 0.6 ? 0.6 : 0.2; // the eaves
  if (down < 0.94) return (x * 1.9 + 60) % 1 < 0.24 ? 0.36 : 0.16; // ...their shadow, and what bears them
  if (down < 1.24) {
    // a band of flowers
    if (down < 0.94 + dot || down > 1.24 - dot) return light + 0.16;
    const f = Math.abs(((x / 0.42 + 90) % 1) - 0.5) * 0.84;
    return f + Math.abs(down - 1.09) < 0.13 ? light + 0.26 : light - 0.08;
  }
  // round the opening: a bright edge, a dark line, and another band
  if (d < 1.3 * dot) return light + 0.34;
  if (d < 2.4 * dot) return light - 0.16;
  if (d < 0.21) return light + 0.11;
  if (d < 0.21 + dot) return light - 0.1;
  if (y < it.spring && y > 0) {
    // pillars beside it, with a foot and a head
    const b = side - it.half - 0.34;
    if (Math.abs(b) < 0.13) {
      if (y < 0.3 || (y > it.spring - 0.34 && y < it.spring - 0.1)) return light + 0.16;
      const round = b * Math.sign(a);
      return light + (round > 0.03 ? 0.2 : round < -0.05 ? -0.1 : 0.08);
    }
  }
  if (y < 0.28) return y > 0.28 - dot ? light + 0.14 : light - 0.06;
  if (gate) {
    // its frame, with flowers laid into it
    const b = side - 1.93;
    if (Math.abs(Math.abs(b) - 0.16) < 0.6 * dot) return light + 0.16;
    if (Math.abs(b) < 0.16) {
      const g = ((y / 0.5) % 1) * 0.5 - 0.25;
      return Math.abs(b) + Math.abs(g) < 0.12 ? light + 0.24 : light - 0.05;
    }
  }
  // a rosette on both sides of its point
  const [b, c] = gate ? [side - 1.12, y - 4.32] : [side - 1.12, y - 3.2];
  const q = Math.hypot(b, c);
  if (q < 0.17) return q < 0.06 ? light - 0.1 : light + 0.26;
  return light;
}

/** Paint everything behind the yard: the sky, the palace on its hill, and the wall with its gate and arches, and the garden that's seen through them. */
function behind(s, v) {
  const { w, h, far, line, mid, eye } = v;
  const one = far / WALL;
  const [gx, gy] = sunOn(v);
  const from = Math.round(v.sx(gx, WALL) - 0.5); // (the gate's middle is the middle of a column)
  const foot = Math.min(h, Math.ceil(v.sy(0, WALL)));
  const thick = 0.8; // metres: how thick the wall is
  /** Which opening a dot k columns from the gate's middle is nearest to (see `bay`), each the same on both its sides. */
  const bayAt = (k) => {
    const a = Math.abs(k);
    const wide = Math.round(GATE.frame * one);
    if (a <= wide) return [k / one, GATE];
    const n = Math.floor((a - wide) / (ARCH.every * one));
    return [((a - Math.round(wide + ARCH.every * one * (n + 0.5))) / one) * Math.sign(k), ARCH];
  };
  for (let j = 0; j < foot; j++)
    for (let i = 0; i < w; i++) {
      const y = eye.y - ((j + 0.5 - line) * WALL) / far;
      const x = (i - from) / one;
      const at = bayAt(i - from);
      const [near, glow] = haloAt(v, i, j);
      const d = y < at[1].top ? opening(at, y) : 9;
      let c;
      let z = WALL;
      if (d < 0) {
        // through it: the inside of the wall, which the sun shines on, or the garden
        const back = WALL + thick;
        const [x2, y2] = [
          ((i + 0.5 - mid) * back) / far + eye.x - gx,
          eye.y - ((j + 0.5 - line) * back) / far,
        ];
        const inside = opening(bay(x2), y2);
        if (inside > 0 && y2 > 0)
          c = shade(PLASTER, 0.72 + 0.14 * glow - clamp(inside * 3) * 0.16, i, j, 0.7);
        else if (Math.hypot(x, y - gy) < 0.5)
          c = Math.hypot(x, y - gy) < 0.44 ? [255, 252, 236] : [255, 240, 196];
        else {
          c = gardenAt(v, i, j, x, y);
          z = 60;
        }
      } else {
        const light = y > at[1].top + 3 ? null : wallAt(x, y, at, d, one);
        if (light == null) {
          // the sky, and the palace in front of it
          c = skyAt(v, i, j);
          z = 0;
          // (the far parts of the palace, then the near ones)
          PALACE.forEach((blocks, n) => {
            if (!inPalace(blocks, n === 0, x, y, one)) return;
            c = mix(c, n ? [88, 28, 94] : [134, 48, 116], n ? 0.74 : 0.56);
            z = 80;
          });
        } else c = shade(PLASTER, light + glow * 0.13, i, j, 0.8);
      }
      // (the light that hangs in the air before it)
      if (z === WALL) c = mix(c, GOLD, steps(near * 0.42 + glow * 0.12, i, j));
      const more = z && z < 70 ? 0.05 + near * 0.22 + glow * 0.14 : near * 0.24 + glow * 0.1 - 0.05;
      s.put(i, j, z || 1e8, LAND, c, mix(c, GOLD, steps(more, i, j)));
    }
}

// ---------------- the floor ----------------
/** How much sunlight comes in to a place on the floor (or to one y metres over it), past the wall: 0 to 1. */
function beamAt(v, x, z, y = 0) {
  const [aside, up] = sunWay(v);
  const on = WALL - z;
  const at = x + aside * on - sunOn(v)[0];
  return clamp(0.5 - opening(bay(at), Math.max(0.02, y + up * on)) / (0.05 + on * 0.024));
}
const CHANNEL = 0.42; // metres: half as wide as the channel in the floor is, where the silk is rinsed
/** Paint the floor: tiles in two shades, with the light that comes through the gate and the arches, and a channel of water. sheets: the silk, whose colours fall on it. */
function ground(s, v, sheets) {
  const { w, h, far, line, mid, eye } = v;
  const [gx] = sunOn(v);
  for (let j = Math.max(0, line + 1); j < h; j++) {
    const z = (eye.y * far) / (j + 0.5 - line);
    if (z > WALL - 0.02) continue;
    const one = far / z;
    const flat = (one * eye.y) / z; // rows to a metre
    for (let i = 0; i < w; i++) {
      const x = ((i + 0.5 - mid) * z) / far + eye.x;
      const from = Math.abs(x - gx);
      const [near, glow] = haloAt(v, i, j);
      const beam = beamAt(v, x, z);
      if (from < CHANNEL && z < WALL - 1.1) {
        // (the water is put together when it's played: see js/backgrounds-silk-yard.js)
        const c = shade(DYED, 0.3 + glow * 0.4, i, j);
        s.put(i, j, z, PUDDLE, c, c);
        continue;
      }
      const size = 0.92;
      const [a, b] = [(x - gx) / size + 60.5, z / size];
      const odd = (Math.floor(a) + Math.floor(b)) % 2;
      const clear = clamp(flat * size * 0.35 - 0.5); // (far away they run together)
      const [f, g] = [a % 1, b % 1];
      const joint = Math.min(f, 1 - f) * size * one < 0.5 || (1 - g) * size * flat < 1 ? clear : 0;
      let light = 0.27 + (odd ? 0.07 : -0.05) * clear - joint * 0.07;
      light += (chance(Math.floor(a), Math.floor(b), 3) - 0.5) * 0.07 * clear + (cloudy(x * 1.2, z * 1.2, 11) - 0.5) * 0.12; // prettier-ignore
      // its polish: the gate's light is seen in it, as a long streak towards us
      const shine = Math.exp(-((((i + 0.5 - v.sx(gx, WALL)) / far) * 5) ** 2)) * clamp(1.1 - ((j - line) / far) * 1.9); // prettier-ignore
      const edge = from < CHANNEL + 0.13 && z < WALL - 1.1;
      if (edge) light = 0.46 + (from < CHANNEL + 0.03 ? -0.24 : 0);
      const base = light + shine * 0.13 + glow * 0.1;
      let c = shade(STONE, base + beam * 0.24, i, j, 0.85);
      // the silk's own colours, under it and before it
      for (const { x: sx, z: sz, wide, dye } of sheets) {
        const on = (sz - z + 0.35) / 2.4;
        if (on < 0 || on > 1) continue;
        const within = clamp((wide / 2 + 0.25 - Math.abs(x + sunWay(v)[0] * (sz - z) - sx)) / 0.5);
        const a2 = steps(within * clamp(on * 5) * (1 - on) * (0.3 + 0.4 * beam), i, j);
        if (a2) c = mix(c, DYES[dye][6], a2);
      }
      const bright = shade(STONE, base + 0.06 + beam * 0.4, i, j, 0.85);
      s.put(i, j, z, LAND, mix(c, GOLD, steps(near * 0.3, i, j)), mix(bright, GOLD, steps(0.04 + near * 0.4 + beam * 0.1, i, j))); // prettier-ignore
    }
  }
}

// ---------------- light on things ----------------
/**
 * The colours of something at p that faces n (see `plate`): the sun is behind it, so it's dark on our side, and bright along its edges. more: lighter than its light
 * says; fire: how much of the fire's light falls on it.
 */
function seen(v, list, n, p, i, j, more = 0, fire = 0) {
  const [gx, gy] = sunOn(v);
  const way = unit([(gx - p[0]) * 2.2, gy - p[1] + 4, (WALL - p[2]) * 0.9]);
  const front = clamp(n[0] * way[0] + n[1] * way[1] + n[2] * way[2]);
  const light = 0.33 + n[1] * 0.16 - n[2] * 0.05 + n[0] * Math.sign(way[0]) * 0.07 + more;
  const rim = clamp(front * 1.5 - 0.22) * clamp(1.2 + n[2] * 1.2);
  let c = shade(list, light, i, j, 0.75);
  if (fire > 0) c = mix(c, EMBER, steps(fire, i, j));
  const lit = mix(shade(list, light + 0.08, i, j, 0.75), GOLD, steps(rim * 0.95, i, j));
  return [mix(c, GOLD, steps(rim * 0.8, i, j)), fire > 0 ? mix(lit, EMBER, steps(fire * 0.6, i, j)) : lit];
}
/**
 * Paint a bar from a to b ([x, y, z] each), r metres thick (half): bamboo, with a joint every so many metres. more: lighter than usual.
 */
function bar(s, v, a, b, r, { list = BAMBOO, every = 0.55, more = 0 } = {}) {
  const [p, q] = [a, b].map(([x, y, z]) => [v.sx(x, z), v.sy(y, z)]);
  const long = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const metres = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const [ux, uy] = [(q[0] - p[0]) / long, (q[1] - p[1]) / long];
  const flat = Math.abs(ux) > Math.abs(uy); // (it's drawn a column at a time, or a row)
  const many = Math.ceil(flat ? Math.abs(q[0] - p[0]) : Math.abs(q[1] - p[1]));
  for (let n = 0; n <= many; n++) {
    const t = n / Math.max(1, many);
    const z = 1 / (1 / a[2] + (1 / b[2] - 1 / a[2]) * t);
    const one = v.far / z;
    const wide = Math.max(1, Math.round(2 * r * one));
    const [x, y] = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    const on = (t * metres) / every;
    const joint = Math.abs(on - Math.round(on)) * every * one;
    const swollen = joint < 1 && wide > 2 ? 1 : 0;
    for (let m = -swollen; m < wide + swollen; m++) {
      const f = clamp((m + 0.5) / wide) * 2 - 1; // (across it, from its top or its left)
      const [i, j] = flat ? [Math.round(x - 0.5), Math.round(y - wide / 2 + m)] : [Math.round(x - wide / 2 + m), Math.round(y - 0.5)]; // prettier-ignore
      const k = -Math.sqrt(Math.max(0, 1 - f * f));
      const dark = joint >= 1 && joint < 2 && wide > 2 ? -0.18 : swollen ? 0.14 : 0;
      s.put(i, j, z - 0.02, LAND, ...seen(v, list, flat ? [0, -f, k] : [f, 0.15, k], [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z], i, j, more + dark)); // prettier-ignore
    }
  }
}

// ---------------- marigolds ----------------
/** Paint a marigold with its middle at the dot (x, y), q dots across (half), z metres off. own: a number of its own. */
function marigold(s, x, y, q, z, own) {
  const warm = (chance(own, 1, 61) - 0.5) * 0.3;
  for (let j = Math.floor(y - q); j <= Math.ceil(y + q); j++)
    for (let i = Math.floor(x - q); i <= Math.ceil(x + q); i++) {
      const [a, b] = [(i + 0.5 - x) / q, (j + 0.5 - y) / q];
      const d = Math.hypot(a, b);
      if (d > 1.02) continue;
      // (rings of petals round its heart)
      const ring = q > 2.4 && (Math.floor(d * q * 0.8 + 0.3) + (Math.floor((Math.atan2(b, a) / Math.PI) * 4 + 8) % 2)) % 2; // prettier-ignore
      const v1 = 0.56 - b * 0.3 + a * 0.1 + warm - (ring ? 0.16 : 0) - (d > 0.8 ? 0.16 : 0);
      const c = shade(MARIGOLD, v1, i, j, 0.4);
      s.put(i, j, z, LAND, c, mix(c, GOLD, 0.16));
    }
}
/** Paint a string of them that hangs from a to b ([x, y] each, metres, z off), `sag` metres deep. r: how big each is. own: for differences of its own. */
function garland(s, v, a, b, z, sag, r, own) {
  const one = v.far / z;
  const q = Math.max(1.1, r * one);
  let passed = q;
  let last = null;
  const many = 400;
  for (let n = 0, k = 0; n <= many; n++) {
    const t = n / many;
    const at = [v.sx(a[0] + (b[0] - a[0]) * t, z), v.sy(a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), z)];
    if (last) passed += Math.hypot(at[0] - last[0], at[1] - last[1]);
    last = at;
    if (passed < q * 1.55) continue;
    passed = 0;
    marigold(s, at[0], at[1], q * (0.92 + 0.16 * chance(k, own, 62)), z - (k % 2) * 0.02, own * 100 + k);
    k++;
  }
}

// ---------------- where things are ----------------
/**
 * The place that's f of the way across the window, z metres off: how many metres to the right. (For a look from nearby, v.whole is the view of the whole yard: { w, far,
 * mid, eye }. Things are where they are in that.)
 */
function across(v, f, z) {
  const { w, far, mid, eye } = v.whole ?? v;
  return ((f * w - mid) * z) / far + eye.x;
}
/** And back: how far across the window a place is (0: at its left edge, 1: at its right one), x metres to the right and z off. */
export function partAcross(v, x, z) {
  const { w, far, mid, eye } = v.whole ?? v;
  return (mid + ((x - eye.x) * far) / z) / w;
}
/** The pole that the middle row of silk hangs from: how high up it is, and how far off. */
export const poleIn = (v) => ({ y: 4.16, z: v.wide ? 5.62 : 4.2 });
/** The low pole that skeins of silk hang from, and the cat walks along: { y, z, from, to } (metres; from and to: x). */
export const railIn = (v) =>
  v.wide
    ? { y: 1.8, z: 6.9, from: across(v, 0.06, 6.9), to: across(v, 0.97, 6.9) }
    : { y: 1.72, z: 5.4, from: across(v, -0.05, 5.4), to: across(v, 1.05, 5.4) };
/** The copper vat: its middle { x, z }, r wide (half), `tall` metres, and how high its stones lift it (foot). */
export const vatIn = (v) =>
  v.wide
    ? { x: across(v, 0.17, 5.2), z: 5.2, r: 0.6, tall: 0.7, foot: 0.26 }
    : { x: 0.72, z: 4.9, r: 0.46, tall: 0.56, foot: 0.22 };
/** The baskets of powder: each its middle { x, z }, r wide (half), `tall`, and which dye is heaped up in it. */
export const basketsIn = (v) =>
  v.wide
    ? [
        { x: across(v, 0.165, 3.72), z: 3.72, r: 0.28, tall: 0.3, dye: 'saffron' },
        { x: across(v, 0.062, 3.42), z: 3.42, r: 0.37, tall: 0.36, dye: 'fuchsia' },
        { x: across(v, 0.134, 3.16), z: 3.16, r: 0.17, tall: 0.17, dye: 'violet' },
      ]
    : [
        { x: across(v, 0.1, 2.5), z: 2.5, r: 0.27, tall: 0.3, dye: 'fuchsia' },
        { x: across(v, 0.9, 2.55), z: 2.55, r: 0.28, tall: 0.27, dye: 'saffron' },
      ];

// ---------------- the vat, and its fire ----------------
/** Paint the copper vat on its stones, full of dye, with wood under it for the fire (whose flames are drawn when it's played). */
function vat(s, v) {
  const { x, z, r, tall, foot } = vatIn(v);
  const rnd = dice(8);
  const mid = foot + tall / 2;
  /** How wide it is at a height (t: 0 at its foot to 1 at its rim): round below, narrower at its neck, and its rim turns out. */
  const wide = (t) => {
    if (t < 0.42) return r * 1.05 * Math.sqrt(Math.max(0.02, 1 - ((0.42 - t) / 0.44) ** 2));
    const neck = Math.sin(clamp((t - 0.42) / 0.56) * Math.PI * 0.86);
    return r * (1.05 - 0.13 * neck + 0.1 * clamp((t - 0.9) / 0.1));
  };
  carve(s, v, { at: [x, mid, z], frame: turned(0), reach: r * 1.3 }, LAND, (a, b, c) => {
    // (how far a point is from its side, which is thin: it's hollow)
    const q = Math.hypot(a, c);
    const t = clamp(b / tall + 0.5);
    const out = Math.max((q - wide(t)) * 0.7, Math.abs(b) - tall / 2);
    return Math.max(out, Math.min((wide(t) - 0.045 - q) * 0.7, b + tall / 2 - 0.06) * (b > -tall / 2 + 0.05 ? 1 : 0) || out); // prettier-ignore
  }, (p, n, i, j) => {
    // (beaten copper, with a band round it)
    const t = p[1] / tall + 0.5;
    const turn = Math.atan2(p[0], -p[2]);
    // (what has run down its side)
    const k = (turn / Math.PI) * 17 + 40;
    const round = Math.sqrt(Math.max(0, 1 - ((k % 1) * 2 - 1) ** 2));
    const run = chance(Math.floor(k), 3, 64) > 0.42 ? (0.1 + chance(Math.floor(k), 4, 64) * 0.3) * round + 0.03 : 0.05;
    const beat = (chance(Math.floor(turn * 7 + 30), Math.floor(t * 9), 65) - 0.5) * 0.13; // (it has been hammered)
    if (1 - t < run && t < 0.97) return seen(v, DYED, n, [x, p[1] + mid, z], i, j, 0.02);
    const band = Math.abs(t - 0.8) < 0.045 ? 0.16 : Math.abs(t - 0.74) < 0.02 ? -0.14 : 0;
    const gleam = 0.3 * Math.exp(-(((n[0] + 0.42) / 0.16) ** 2)) + (t > 0.95 ? 0.24 : 0);
    return seen(v, COPPER, n, [x, p[1] + mid, z], i, j, beat + band + gleam + 0.04, clamp(0.5 - t * 1.5) * 0.9);
  }); // prettier-ignore
  // the dye in it: a level disc (drawn when it's played)
  const top = foot + tall - 0.07;
  const one = v.far / z;
  for (let j = Math.floor(v.sy(top, z + r)); j <= Math.ceil(v.sy(top, z - r)); j++)
    for (let i = Math.floor(v.sx(x - r, z)); i <= Math.ceil(v.sx(x + r, z)); i++) {
      const off = ((v.eye.y - top) * v.far) / (j + 0.5 - v.line);
      const a = ((i + 0.5 - v.mid) * off) / v.far + v.eye.x - x;
      if (off > 0 && Math.hypot(a, off - z) < r * 0.97) s.put(i, j, off, BATH, DYED[4], DYED[5]);
    }
  // stones, and the wood between them
  for (const [a, q] of [
    [-2.5, 1],
    [-0.75, 1.1],
    [0.35, 0.9],
    [1.9, 1],
    [3.5, 1.05],
  ]) {
    // prettier-ignore
    const at = [x + Math.sin(a) * r * 0.72, foot * 0.5 * q, z - Math.cos(a) * r * 0.72];
    const own = rnd() * 9;
    carve(s, v, { at, frame: turned(own), reach: foot * 1.1 }, LAND, (b, c, d) => egg(b, c, d, foot * 0.72 * q, foot * 0.62 * q, foot * 0.58) * 0.8, (p, n, i, j) => seen(v, ROCK, [n[0], n[1], -Math.abs(n[2])], at, i, j, (noise(p[0] * 14 + own, p[1] * 14, 66) - 0.5) * 0.3, 0.16)); // prettier-ignore
  }
  for (let n = 0; n < 7; n++) {
    const a = (n / 7) * 6.3 + rnd();
    const [b, c] = [Math.sin(a) * r, -Math.cos(a) * r];
    cord(s, v, [x + b * 1.25, 0.05, z + c * 1.1], [x + b * 0.12, 0.17, z + c * 0.12], LAND, n % 2 ? [BAMBOO[1], BAMBOO[1]] : [BAMBOO[2], BAMBOO[2]], { thick: 0.07 }); // prettier-ignore
  }
  // the paddle that stands in it
  bar(s, v, [x + r * 0.2, top, z], [x + r * 0.85, foot + tall + r * 1.25, z + 0.1], 0.024, { every: 9, more: 0.14 }); // prettier-ignore
}
/** What the map says of the dots of dye in the vat (see `what` in js/pixel-paint.js). */
export const BATH = 5;

// ---------------- baskets of powder ----------------
/** Paint a basket with powder heaped up in it. */
function basket(s, v, { x, z, r, tall, dye }) {
  const list = DYES[dye].slice(1, 10);
  const one = v.far / z;
  /** How wide it is, b metres over its foot. */
  const wide = (b) => r * (0.8 + 0.2 * clamp(b / tall));
  carve(s, v, { at: [x, tall / 2, z], frame: turned(0), reach: Math.max(r, tall) * 1.25 }, LAND, (a, b, c) => Math.max((Math.hypot(a, c) - wide(b + tall / 2)) * 0.9, Math.abs(b) - tall / 2), (p, n, i, j) => {
    // (woven: bands that go over and under)
    const turn = Math.atan2(p[0], -p[2]);
    const size = Math.max(0.052, 3 / one);
    const row = Math.floor((p[1] + tall / 2) / size);
    const k = (turn * r) / (size * 1.7) + (row % 2) * 0.5 + 50;
    const over = Math.abs((k % 1) - 0.5) * 2;
    const g = ((p[1] + tall / 2) / size) % 1;
    const rim = tall / 2 - p[1] < Math.max(0.05, 2.6 / one);
    if (rim) return seen(v, WICKER, n, [x, tall, z], i, j, 0.16 + (Math.floor(turn * r * one * 0.5 + 90) % 2 ? 0.12 : -0.04)); // prettier-ignore
    return seen(v, WICKER, n, [x, p[1], z], i, j, 0.1 - over * 0.2 - (g < 0.34 ? 0.16 : 0) - clamp(0.3 - p[1] / tall) * 0.16);
  }); // prettier-ignore
  const high = r * 0.98; // the heap
  carve(s, v, { at: [x, tall, z], frame: turned(0), reach: r * 1.15 }, LAND, (a, b, c) => {
    // (how far a point is from it: a cone, a bit hollow)
    const q = Math.hypot(a, c) / (r * 0.95);
    return Math.max((b - high * (1 - q ** 0.86)) * 0.55, -b - 0.02);
  }, (p, n, i, j) => {
    // (it has slid down in places, and there are grains that shine)
    const turn = Math.atan2(p[0], -p[2]);
    const slid = (noise(turn * 5 + 9, p[1] * 5, 67) - 0.5) * 0.34;
    const grainy = chance(i, j, 68);
    const side = 0.36 - n[2] * 0.02 + n[0] * 0.3 + n[1] * 0.08;
    const c = shade(list, side + slid * 0.6 + (grainy > 0.94 ? 0.22 : grainy < 0.06 ? -0.14 : 0) + clamp(p[1] / high) * 0.1, i, j, 0.9);
    const edge = steps(clamp(Math.abs(n[0]) * 2.4 - 1.5) * (n[0] > 0 ? 0.85 : 0.5), i, j);
    return [mix(c, GOLD, edge * 0.7), mix(c, GOLD, edge * 0.8 + 0.06)];
  }); // prettier-ignore
}

// ---------------- poles, skeins and garlands ----------------
const YARNS = ['fuchsia', 'saffron', 'violet', 'rose', 'magenta'];
/** Paint a skein of silk yarn that hangs over a pole: its middle at x, the pole's top at y, z metres off; wide and long (metres). */
function skein(s, v, x, y, z, wide, long, dye, own) {
  const one = v.far / z;
  const list = DYES[dye];
  const q = Math.max(1.5, (wide * one) / 2);
  const tall = Math.round(long * one);
  const [cx, top] = [Math.round(v.sx(x, z)), Math.round(v.sy(y, z)) - 1];
  for (let j = 0; j < tall; j++) {
    const t = j / tall;
    // (it bulges a little, is tied near its top, and its foot is round)
    const tied = Math.abs(t - 0.2) < 0.05;
    const half = q * (tied ? 0.72 : 0.84 + 0.2 * Math.sin(t * 3)) * Math.sqrt(Math.max(0, 1 - clamp((t - 0.86) / 0.14) ** 2)); // prettier-ignore
    for (let i = -Math.floor(half + 0.5); i <= Math.floor(half + 0.5); i++) {
      if (Math.abs(i) > half + 0.4) continue;
      const a = i / Math.max(1, q);
      const thread = (i + own + Math.floor(j / 7)) % 2 ? -0.09 : 0.06;
      const light = 0.5 + thread + Math.abs(a) * 0.14 - t * 0.12 + (j < 2 ? 0.16 : 0) + (chance(i + 50, Math.floor(j / 3), own) - 0.5) * 0.08; // prettier-ignore
      const c = tied ? shade(MARIGOLD, 0.7 - Math.abs(a) * 0.3, i, j, 0.3) : shade(list, light, i, j, 0.5);
      s.put(cx + i, top + j, z - 0.05, LAND, c, mix(c, GOLD, steps(0.16 + Math.abs(a) * 0.14, i, j)));
    }
  }
}
/** Paint the low pole, on crossed legs. */
function rail(s, v) {
  const { y, z, from, to } = railIn(v);
  const [aside] = sunWay(v);
  const gate = aside * z + v.eye.x; // (where the sun is seen behind it)
  for (const x of v.wide ? [from + 0.3, gate - 1.75, gate + 1.75, to - 0.3] : [gate - 1.3, gate + 1.25])
    for (const way of [-1, 1])
      bar(s, v, [x + way * 0.36, 0, z + way * 0.12], [x - way * 0.07, y + 0.16, z + way * 0.06], 0.032);
  bar(s, v, [from, y, z], [to, y, z], 0.042);
}
/** Paint the skeins that hang from it (none of them right before the gate). */
function skeins(s, v) {
  const { y, z, from, to } = railIn(v);
  const r = dice(12);
  const gate = sunWay(v)[0] * z + v.eye.x;
  for (let x = from + 0.2, n = 0; x < to - 0.2; n++) {
    const wide = 0.15 + r() * 0.05;
    const long = 0.5 + r() * 0.16;
    if (Math.abs(x - gate) > (v.wide ? 1.45 : 0.72)) skein(s, v, x, y, z, wide, long, YARNS[(n * 2 + Math.floor(r() * 2)) % 5], n); // prettier-ignore
    x += wide + 0.07 + r() * 0.12 + (r() > 0.82 ? 0.3 : 0);
  }
}
/** Where the posts are that hold the middle pole up: x, in metres. */
export const postsIn = (v) => {
  const { z } = poleIn(v);
  return v.wide ? [0.425, 0.685].map((f) => across(v, f, z)) : [across(v, 0.93, z)];
};
/** Paint the poles that the silk hangs from, on posts, with marigolds between them. */
function poles(s, v) {
  const { y, z } = poleIn(v);
  const [left, right] = [across(v, -0.1, 9), across(v, 1.1, 9)];
  // the far row's
  for (const [a, b] of v.wide
    ? [
        [left, across(v, 0.37, 8.8)],
        [across(v, 0.72, 8.8), right],
      ]
    : [[left, across(v, 0.5, 8.2)]]) {
    // prettier-ignore
    bar(s, v, [a, 4.3, 8.75], [b, 4.3, 8.75], 0.045);
    for (const x of [a + 0.1, b - 0.1]) bar(s, v, [x, 0, 8.8], [x, 4.5, 8.8], 0.05);
  }
  // and the middle one's
  const posts = postsIn(v);
  for (const x of posts) bar(s, v, [x, 0, z + 0.06], [x, y + 0.34, z + 0.06], 0.05);
  bar(s, v, [left, y, z], [right, y, z], 0.046, { every: 0.62 });
  for (const x of posts)
    for (const way of [-1, 1]) bar(s, v, [x - 0.1, y - way * 0.1, z - 0.06], [x + 0.1, y + way * 0.1, z - 0.06], 0.014, { list: BRASS, every: 9 }); // prettier-ignore
  const q = v.wide ? 0.058 : 0.05;
  const [a, b] = v.wide ? posts : [across(v, 0.58, z), posts[0]];
  garland(s, v, [a, y - 0.04], [b, y - 0.04], z - 0.08, v.wide ? 0.5 : 0.34, q, 1);
  for (const [x, long, own] of v.wide
    ? [
        [a, 1.15, 2],
        [b, 1.15, 3],
        [(a * 2 + b) / 3, 0, 4],
      ]
    : [[a, 0.66, 2]])
    // prettier-ignore
    if (long) garland(s, v, [x - 0.01, y - 0.04], [x + 0.01, y - long], z - 0.1, 0, q, own);
}
/** Paint two brass pots, one on top of the other: [x, z] on the floor. */
function pots(s, v, [x, z]) {
  let y = 0;
  for (const q of [0.24, 0.17]) {
    const at = [x, y + q * 0.9, z];
    carve(s, v, { at, frame: turned(0), reach: q * 1.5 }, LAND, (a, b, c) => {
      // (how far a point is from it: an egg, with a neck on it)
      const d = Math.hypot(a, c);
      const neck = Math.max(d - q * (b > q * 1.06 ? 0.68 : 0.5), Math.abs(b - q * 0.95) - q * 0.22);
      return Math.min(egg(a, b, c, q, q * 0.9, q), neck);
    }, (p, n, i, j) => seen(v, BRASS, n, at, i, j, 0.3 * Math.exp(-(((n[0] + 0.45) / 0.2) ** 2)) - 0.02 + (Math.abs(p[1]) < q * 0.1 ? -0.12 : 0))); // prettier-ignore
    y += q * 1.96;
  }
}

// ---------------- the light behind the silk ----------------
/**
 * How much light gets to the back of a length of silk, for each dot of the box of the picture that it's in: { x, y, w, h, sun, sky }: sun, what comes straight from the sun
 * (one that somebody's shadow falls on is lit through an arch); sky, the glow round it (0 to 255 each). s: the yard's plate, which knows what stands between.
 */
function lightBehind(s, v, { x, z, wide, top, hem, arch }) {
  const one = v.far / z;
  const [aside, up] = sunWay(v);
  const room = Math.ceil(one * 0.12) + 3;
  const x0 = clamp(Math.floor(v.sx(x - wide / 2, z)) - room, 0, v.w - 1);
  const x1 = clamp(Math.ceil(v.sx(x + wide / 2, z)) + room, x0 + 1, v.w);
  const y0 = clamp(Math.floor(v.sy(top, z)) - 2, 0, v.h - 1);
  const y1 = clamp(Math.ceil(v.sy(hem, z)) + room, y0 + 1, v.h);
  const [w, h] = [x1 - x0, y1 - y0];
  const [sun, sky] = [new Uint8Array(w * h), new Uint8Array(w * h)];
  const near = clamp((z - 2) / 3.4, 0.62, 1); // (what hangs near us is in the shade of the rest)
  for (let j = 0, k = 0; j < h; j++)
    for (let i = 0; i < w; i++, k++) {
      const px = ((i + x0 + 0.5 - v.mid) * z) / v.far + v.eye.x;
      const py = v.eye.y - ((j + y0 + 0.5 - v.line) * z) / v.far;
      const [round, glow] = haloAt(v, i + x0, j + y0);
      sky[k] = 255 * clamp(0.58 + glow * 0.34 + round * 0.3) * near;
      let free = clamp(1.2 - py * 0.27);
      if (arch) {
        free = clamp(0.5 - opening([px - x, arch], py - hem + 0.3) / 0.05);
        // (a line to the sun: is there anything on it?)
        for (let on = 0.16; free > 0 && z + on < 9; on += 0.1) {
          const at = s.at(Math.floor(v.sx(px + aside * on, z + on)), Math.floor(v.sy(py + up * on, z + on)));
          if (at > z + 0.1 && Math.abs(at - z - on) < 0.13) free = 0;
        }
      }
      sun[k] = 255 * free * (arch ? 1 : near);
    }
  return { x: x0, y: y0, w, h, sun, sky };
}

// ---------------- the silk ----------------
/**
 * The lengths of silk in a view, from the far ones to the near ones: x, the middle; z, how far off; wide; top and hem, how high up it goes and how far over the floor
 * it ends (all in metres); dye; folds, about how many it has; smooth: how deep they are (left out: 1); seed, for folds of its own; arch: an arch of light falls on it, for the shadow of somebody behind it.
 */
export function sheetsIn(v) {
  const pole = poleIn(v);
  const far = { z: 8.72, top: 4.36 };
  const mid = { z: pole.z - 0.03, top: pole.y + 0.05 };
  const near = { z: 3.75, top: 4.6, wide: 1.9, hem: 0.3 };
  return v.wide
    ? [
        { ...far, x: across(v, 0.13, 8.7), wide: 1.7, hem: 0.5, dye: 'saffron', folds: 3, seed: 3 },
        { ...far, x: across(v, 0.245, 8.7), wide: 1.5, hem: 0.6, dye: 'violet', folds: 2.7, seed: 9 },
        { ...far, x: across(v, 0.665, 8.7), wide: 1.5, hem: 0.45, dye: 'rose', folds: 3, seed: 12 },
        { ...far, x: across(v, 0.94, 8.7), wide: 1.8, hem: 0.55, dye: 'saffron', folds: 3.3, seed: 5 },
        { ...mid, x: across(v, 0.33, 5.6), wide: 1.75, hem: 0.34, dye: 'magenta', folds: 3.1, seed: 1 },
        { ...mid, x: across(v, 0.805, 5.6), wide: 2.4, hem: 0.4, dye: 'fuchsia', folds: 3.6, seed: 8, smooth: 0.34, arch: { half: 1.06, spring: 1.5 } }, // prettier-ignore
        { ...near, x: across(v, 0.075, 3.75) - 0.95, dye: 'fuchsia', folds: 4, seed: 15 },
        { ...near, x: across(v, 0.945, 3.75) + 0.95, dye: 'magenta', folds: 4, seed: 4 },
      ]
    : [
        { ...far, z: 8.1, x: -3.3, wide: 1.6, hem: 0.5, dye: 'saffron', folds: 3, seed: 5 },
        { ...far, z: 8.1, x: -1.7, wide: 1.5, hem: 0.5, dye: 'violet', folds: 2.8, seed: 9 },
        { ...far, z: 7.6, x: 2.5, wide: 1.5, hem: 0.5, dye: 'saffron', folds: 3, seed: 3 },
        { z: 3.8, top: 4.6, x: -2.3, wide: 1.5, hem: 0.32, dye: 'magenta', folds: 3.2, seed: 15 }, // (seen on a tablet)
        { z: 3.6, top: 4.6, x: 1.55, wide: 1.5, hem: 0.3, dye: 'magenta', folds: 3.2, seed: 4 },
        { z: 3, top: 4.6, x: -0.47, wide: 1.06, hem: 0.27, dye: 'fuchsia', folds: 2.8, seed: 1, smooth: 0.4, arch: { half: 0.48, spring: 1.3 } }, // prettier-ignore
      ];
}

/** Those of them that hang there: all, or for a look at the yard without them (v.bare) none. */
export const hungIn = (v) => (v.bare ? [] : sheetsIn(v));

// ---------------- light in the air ----------------
/**
 * The sunbeams that are seen in the powder when it fills the air: for each dot of the picture how strong they can be there (`strong`, 0 to 255: most near the sun, and less
 * before what's near us), and on which side of the sun it is (`side`, 0 to 255 for once round).
 */
function beams(s, v) {
  const [gx, gy] = sunOn(v);
  const [sx, sy] = [v.sx(gx, WALL), v.sy(gy, WALL)];
  const [strong, side] = [new Uint8Array(v.w * v.h), new Uint8Array(v.w * v.h)];
  for (let j = 0, k = 0; j < v.h; j++)
    for (let i = 0; i < v.w; i++, k++) {
      const [a, b] = [i + 0.5 - sx, j + 0.5 - sy];
      const z = Math.min(s.at(i, j), 40);
      const through = z > WALL + 1 && b > -v.far * 0.1 ? 0.45 : 1; // (the garden itself stays clear)
      strong[k] = 255 * Math.exp(-Math.hypot(a, b) / (v.far * 0.46)) * through * (1 - Math.exp(-z / 3.4));
      side[k] = ((Math.atan2(b, a) / (Math.PI * 2)) * 256 + 512) & 255;
    }
  return { strong, side };
}

export const LUMP = 8; // how many places in the table below are one lump of powder
/** A table of 256 by 256 numbers from 0 to 1, for lumps of powder of all sizes. */
function lumpy() {
  const at = new Float32Array(256 * 256);
  for (let j = 0, k = 0; j < 256; j++)
    for (let i = 0; i < 256; i++, k++) at[k] = noise(i / LUMP, j / LUMP, 97);
  return at;
}

// ---------------- all of it ----------------
/** How much the water in the channel mirrors, z metres off: more, the flatter we look over it. */
const mirrors = (v) => (what, z) => clamp(0.24 + 0.72 * (1 - v.eye.y / Math.hypot(v.eye.y, z)) ** 2.4);
/**
 * Silk Yard's pictures, w by h dots, each { w, h, dots }: the yard as it is; the yard with all the silk blown up; and its map (see `plate`), with which goes what takes too long for
 * the game's own thread: lights, the light behind each length of silk (see lightBehind), air, the sunbeams in the powder (see beams), lumps (see lumpy), and water (see waterIn in
 * js/pixel-water.js).
 * (over: see yardView)
 */
export function* silkPictures(w, h, over) {
  const v = yardView(w, h, over);
  const sheets = hungIn(v);
  const s = plate(w, h, 2);
  behind(s, v);
  ground(s, v, sheets);
  rail(s, v);
  const lights = sheets.map((it) => lightBehind(s, v, it)); // (only the low pole throws its shadow on the silk)
  skeins(s, v);
  poles(s, v);
  vat(s, v);
  if (v.wide) pots(s, v, [sunOn(v)[0] - 0.95, 5.3]);
  for (const it of basketsIn(v)) basket(s, v, it);
  const [now, open, map] = s.pictures;
  const air = beams(s, v);
  // (worked out before they're handed over: a picture that's on its way to the game's thread is gone from here)
  const water = waterIn(v, map.dots, mirrored(s, v, map.dots).dots, mirrors(v));
  yield now;
  yield open;
  yield { ...map, lights, air, lumps: lumpy(), water };
}
