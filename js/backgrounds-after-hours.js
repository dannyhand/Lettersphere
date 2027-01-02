// The background of After Hours: a hotel's swimming pool at dusk, in pixel art, lit from below, with an otter asleep in a
// doughnut, a crocodile reading on an air bed, a giraffe, a capybara, ducks, and a hippo up on the diving board. The win: the hippo jumps.
//
// The scene is painted once (js/after-hours.js) and played on one small canvas (js/pixel-stage.js). The water is put together here, dot by
// dot, for each picture: the tiles on the pool's floor as they're seen through the ripples, the net of light that plays over them, and, more and
// more the further off, the hotel and the sky mirrored in it.

import { seeded } from './bg-kit.js';
import { pixelStage, pixelWin } from './pixel-stage.js';
import { catDots } from './alley-cats.js';
import { chance, clamp, eased, grain, mix, noise, picture, steps, swell } from './pixel-paint.js';
import { BEATS, COBALT, LAMPS, NEON, RIPPLE, ROSY, VIOLET, WATER, chairIn, floatsIn, poolIn, poolView, stringsIn, towerIn } from './after-hours.js'; // prettier-ignore
import { PUDDLE, ringsOn, waterIn } from './pixel-water.js';
import { putBeast } from './pixel-beasts.js';
import { halo, putOn, ready } from './pixel-sprites.js';
import { capybaraSoaks, crocodileReads, duckSwims, ducklingSwims, giraffeStands, hippoStands, hippoSwims, hippoTucks, otterDozes, penguinSits, raccoonSips } from './pool-guests.js'; // prettier-ignore

// ---------------- the pool under its water ----------------
/**
 * What's known of each dot of the pool's water, worked out once: where on its floor (or its wall) the line of sight ends up, how light it
 * is there, and how far a ripple shifts it. lamps: where the lamps in its walls are, each { x, y, z, i, j } (i, j: where they're seen).
 */
function depths(v, water) {
  const { half, near, end, shallow, deep } = poolIn(v);
  const { n } = water;
  const it = {
    u: new Float32Array(n), // across the floor, in metres
    w: new Float32Array(n), // along it
    x: new Float32Array(n), // and where the surface is that it's seen through
    z: new Float32Array(n),
    light: new Float32Array(n),
    shift: new Float32Array(n), // how far the surface's lean moves what's seen, in metres
    line: new Float32Array(n), // how wide a line between two tiles is, in parts of a tile (0: too far off to see)
    lamp: new Float32Array(n), // how much of the lamps' own light there is
  };
  const lamps = [];
  const every = (end - near - 3) / 3;
  for (const side of [-1, 1]) for (let k = 0; k < 4; k++) lamps.push({ x: side * half, y: -0.5, z: near + 2.4 + k * every }); // prettier-ignore
  for (const x of [-half * 0.5, half * 0.5]) lamps.push({ x, y: -0.55, z: end });
  /** How deep the pool is, z metres on. */
  const bottom = (z) => shallow + (deep - shallow) * eased(clamp((z - near - 5) / 9));
  for (let m = 0; m < n; m++) {
    const [dx, dy] = [(water.i[m] + 0.5 - v.mid) / v.far, (water.j[m] + 0.5 - v.line) / v.far];
    const z = v.eye.y / dy;
    const x = dx * z;
    // the line of sight bends down as it goes in
    const long = Math.hypot(dx, dy, 1);
    const [hx, hz] = [dx / long / 1.33, 1 / long / 1.33];
    const down = Math.sqrt(1 - hx * hx - hz * hz);
    let t = bottom(z) / down;
    for (let k = 0; k < 2; k++) t = bottom(z + hz * t) / down;
    let [u, w] = [x + hx * t, z + hz * t];
    let wall = 0;
    // (or it comes to a wall first)
    if (Math.abs(u) > half) {
      const s = (Math.sign(u) * half - x) / hx;
      wall = 1;
      w = z + hz * s;
      u = Math.sign(u) * (half + down * s);
      t = s;
    }
    if (w > end) {
      const s = (end - z) / hz;
      if (s < t) {
        wall = 2;
        u = x + hx * s;
        w = end + down * s;
        t = s;
      }
    }
    it.u[m] = u;
    it.w[m] = w;
    it.x[m] = x;
    it.z[m] = z;
    it.shift[m] = 0.02 + t * 0.036;
    const one = v.far / z;
    const flat = (one * v.eye.y) / z; // rows to a metre
    it.line[m] = flat * 0.5 < 2.2 ? 0 : clamp(0.9 / (flat * 0.5), 0.06, 0.34);
    // how light it is: from the lamps, and less at the deep end
    let glow = 0;
    const [px, pz] = [wall === 1 ? Math.sign(u) * half : u, wall === 2 ? end : w];
    for (const l of lamps) {
      const d = Math.hypot(px - l.x * 0.72, (pz - Math.min(l.z, end - 1.2)) * 0.8);
      glow += 0.5 / (1 + (d / 1.5) ** 2.4);
    }
    it.lamp[m] = clamp(glow);
    it.light[m] = 0.2 + clamp(glow) * 0.34 - clamp((z - 14) / 14) * 0.05 + (wall ? 0.05 : 0) - (wall && Math.abs(t * down) < 0.16 ? 0.16 : 0); // prettier-ignore
  }
  // where the lamps are seen: as if the pool were a quarter less deep
  for (const l of lamps) {
    l.i = v.sx(l.x * (Math.abs(l.x) === half ? 0.985 : 1), l.z);
    l.j = v.sy(l.y * 0.75, l.z);
  }
  return { ...it, lamps: lamps.filter(({ i, j }) => i > -6 && i < v.w + 6 && j < v.h) };
}
const FINE = 16; // dots to a metre on the map below
/**
 * The pool's floor as a map: where there are blue tiles and not pale ones, for its lanes and for a mosaic of an octopus. Gives { at, across,
 * along, x0, z0 }: 1 or 0 for each of its dots, how many there are across and along, and where its corner is.
 */
function floorOf({ half, near, end }) {
  const [x0, z0] = [-half - 5, near - 4];
  const [across, along] = [Math.ceil((half * 2 + 10) * FINE), Math.ceil((end - near + 10) * FINE)];
  const at = new Uint8Array(across * along);
  for (let b = 0, k = 0; b < along; b++)
    for (let a = 0; a < across; a++, k++) {
      const [u, w] = [x0 + (a + 0.5) / FINE, z0 + (b + 0.5) / FINE];
      const lane = Math.abs(Math.abs(u) - half * 0.72);
      const ends = Math.min(Math.abs(w - near - 1.6), Math.abs(w - end + 1.6)) < 0.15 && lane < 0.6;
      if (Math.abs(u) < half && w < end && (ends || (lane < 0.15 && w > near + 1.6 && w < end - 1.6)))
        at[k] = 1;
    }
  // the octopus: its head away from us. It's drawn longer than it is wide, as we look along it
  const [size, long, mid] = [half * 0.27, half * 0.27 * 1.75, near + 4.6];
  /** A round patch of tiles at (x, y), r across (in parts of its size): blue ones, or pale ones again. */
  const dab = (x, y, r, blue = 1) => {
    const [cx, cz] = [(x * size - x0) * FINE, (mid + y * long - z0) * FINE];
    const [rx, rz] = [r * size * FINE, r * long * FINE];
    for (let b = Math.ceil(cz - rz); b <= cz + rz; b++)
      for (let a = Math.ceil(cx - rx); a <= cx + rx; a++)
        if (((a - cx) / rx) ** 2 + ((b - cz) / rz) ** 2 <= 1) at[b * across + a] = blue;
  };
  for (let n = 0; n < 8; n++) {
    // (an arm goes out from under its head, and curls at its end)
    const side = n < 4 ? -1 : 1;
    const own = n < 4 ? 3 - n : n - 4; // 0: the innermost one
    let [x, y, way] = [side * (0.1 + own * 0.17), 0.42 + own * 0.08, [-1.5, -1.15, -0.72, -0.05][own]];
    const curl = [1.5, 2.5, 3.1, 3.9][own] * (own === 3 ? 1 : -1);
    for (let t = 0; t < 1; t += 0.012) {
      dab(x, y, 0.2 * (1 - t * 0.72));
      way += (t < 0.45 ? 0.35 : 1.5) * curl * 0.012;
      x += Math.cos(way) * side * 0.03;
      y += Math.sin(way) * 0.03;
    }
  }
  for (let t = 0; t <= 1; t += 0.05) dab(0, 0.62 + t * 1.02, 0.58 + 0.3 * Math.sin(t * 2.4));
  for (const x of [-0.34, 0.34]) {
    dab(x, 0.98, 0.21, 0);
    dab(x * 0.9, 0.93, 0.1);
  }
  return { at, across, along, x0, z0 };
}

/** How much of what's above is seen in the water, z metres off: more, the flatter we look over it. */
const mirrors = (v) => (what, z) => {
  const up = v.eye.y / Math.hypot(v.eye.y, z);
  return clamp(0.02 + 0.98 * (1 - up) ** 5 * 0.95, 0, 0.62);
};

// ---------------- the jump ----------------
const LANDS = 1.2; // how far into a win the hippo lands
/** Where it lands in a view: [x, z]. */
const landing = (v) => (v.wide ? [3.3, 10.6] : [2, 12.4]);
/** Where it comes up again, near us, and how big it's drawn there: [x, z, how big]. (On a phone that's under the win's card.) */
const comesUp = (v) => (v.wide ? [3.4, 6.2, 1.25] : [0.5, 3.62, 0.64]);
/** The hippo during a win: { pose, x, y (its feet), z, ... }, or null: it's out of sight. */
function jumpAt(v, win) {
  const { x: x0, z, high } = towerIn(v);
  const z0 = z + 0.6;
  const [x1, z1] = landing(v);
  const off = 0.3;
  if (win < off) return { pose: 'stands', x: x0, y: high, z: z0, crouch: Math.sin((win / off) * Math.PI) };
  if (win < LANDS) {
    const t = (win - off) / (LANDS - off);
    // up first, and then down, faster and faster
    const y = high + 2.3 * 4 * t * (1 - t) * 0.86 - high * t * t - t * 0.9;
    return { pose: t < 0.2 ? 'leaps' : 'tucks', x: x0 + (x1 - x0) * t, y, z: z0 + (z1 - z0) * t, turn: clamp((t - 0.2) / 0.8) }; // prettier-ignore
  }
  const [x2, z2] = comesUp(v);
  if (win < 2.2) {
    // it swims towards us along the floor
    const t = eased(clamp((win - LANDS - 0.1) / 0.85));
    return { pose: 'dives', x: x1 + (x2 - x1) * t, y: 0, z: z1 + (z2 - z1) * t };
  }
  if (win > 3.76) return null;
  const up = swell(win, 2.2, 2.42, 3.48, 3.76);
  return { pose: 'swims', x: x2, y: up - 1, z: z2, open: win > 2.4 && win < 3.44 ? 1 : 0 };
}
/** After a win it climbs up to its board again: how it does, `since` seconds after the win (as from jumpAt). */
function climbAt(v, since) {
  const { x, z, high, foot } = towerIn(v);
  const [from, long, rungs] = [0.5, 4, 9];
  if (since < from) return null;
  const k = ((since - from) / long) * rungs;
  if (k < rungs) {
    const rung = Math.floor(k);
    return { pose: 'climbs', x: foot, y: 0.2 + ((high - 0.2) * (rung + eased(clamp((k - rung) * 1.6)))) / rungs, z: z + 0.6, hand: rung % 2 ? 1 : -1 }; // prettier-ignore
  }
  // (up there it walks out along the board, and cheers)
  const on = clamp((since - from - long) / 1.1);
  return { pose: 'stands', x: foot + (x - foot) * on, y: high, z: z + 0.6, crouch: on < 1 ? 0.5 + 0.5 * Math.sin(since * 16) : 0, cheers: on === 1 }; // prettier-ignore
}
const BACK = 7; // seconds after a win: by then it's as it was
const FOAM = [[255, 255, 255], [214, 250, 240], [150, 234, 220]]; // prettier-ignore
/** The water that goes up where the hippo went in: a crown, and then a column in its middle. */
function drawPlume(pic, v, win) {
  const age = win - LANDS;
  if (age < 0 || age > 1.25) return;
  const [x, z] = landing(v);
  const one = v.far / z;
  const [i0, j0] = [v.sx(x, z), v.sy(0, z)];
  for (const [wide, tall, from, long, own] of [
    [2.5, 3.1, 0, 0.72, 1],
    [1.15, 6.4, 0.12, 1.05, 2],
  ]) {
    const u = (age - from) / long;
    if (u <= 0 || u >= 1) continue;
    const high = tall * 4 * u * (1 - u) * one;
    const foot = wide * (0.55 + u * 0.75) * one;
    for (let j = 0; j < high; j++) {
      const f = j / high;
      // (the crown opens outwards, the column narrows, and both are ragged at the top)
      const q = own === 1 ? foot * (0.72 + f * 0.5) : foot * (0.7 - f * 0.34);
      for (let i = Math.floor(-q); i <= q; i++) {
        const side = Math.abs(i) / q;
        const rough = noise((i + 50) / 2.2, (j + age * 60) / 3.4, 7 + own);
        if (rough < 0.18 + f * 0.5 + side * side * 0.22 + u * 0.24) continue;
        if (own === 1 && f > 0.35 && side < 0.5 * f) continue; // (it's hollow)
        pic.put(Math.round(i0 + i), Math.round(j0 - j), z - 0.4, FOAM[rough > 0.66 ? 0 : rough > 0.45 ? 1 : 2], 0.95); // prettier-ignore
      }
    }
  }
}
/** The drops that fly off it, all over the pool, and towards us. */
function drawDrops(pic, v, win) {
  const age = win - LANDS;
  if (age < 0 || age > 2.1) return;
  const [x0, z0] = landing(v);
  const r = seeded(77);
  for (let n = 0; n < 150; n++) {
    const [a, out, up, late, big] = [r() * 6.283, 1.2 + r() * 5.4, 5 + r() * 6.5, r() * 0.14, r()];
    const s = age - late;
    const y = up * s - 4.9 * s * s;
    if (s < 0 || y < 0) continue;
    const z = z0 + Math.sin(a) * out * s * (Math.sin(a) < 0 ? 2.3 : 0.9);
    if (z < 1) continue;
    const one = v.far / z;
    const [i, j] = [Math.round(v.sx(x0 + Math.cos(a) * out * s, z)), Math.round(v.sy(y, z))];
    const q = Math.max(1, Math.round(one * (0.04 + big * 0.07)));
    for (let b = 0; b < q + (up * 1 - 9.8 * s > 3 ? 1 : 0); b++)
      for (let c = 0; c < q; c++) pic.put(i + c, j + b, z, FOAM[b + c === 0 ? 0 : n % 2 ? 1 : 2], 0.95);
  }
}
/**
 * The drops that land on us, as on a window: each shows what's behind it upside down; they run down, and are gone. Worked out from `pic` as it is.
 */
function drawOnUs(pic, win, size) {
  const age = win - LANDS - 0.34;
  if (age < 0 || age > 2.2) return;
  const r = seeded(31);
  const { w, h, dots } = pic;
  for (let n = 0; n < 26; n++) {
    const [x, y, big, late, slow] = [r() * w, (0.03 + r() * 0.85) * h, r(), r() * 0.45, r()];
    const s = age - late;
    const a = clamp((1.75 - s) / 0.35);
    if (s < 0 || a <= 0) continue;
    const q = (0.006 + 0.026 * big ** 3) * size + 0.8;
    const run = big > 0.45 ? Math.max(0, s - 0.25 - slow * 0.5) ** 1.7 * h * (0.07 + slow * 0.1) : 0;
    const cy = y + run;
    const under = [];
    // the drop itself, a bit longer below
    for (let j = Math.ceil(cy - q); j <= cy + q * 1.3; j++)
      for (let i = Math.ceil(x - q); i <= x + q; i++) {
        const [b, c] = [(i - x) / q, (j - cy) / (j > cy ? q * 1.3 : q)];
        const d = b * b + c * c;
        if (d > 1) continue;
        const from = (clamp(Math.round(cy - c * q * 2.4), 0, h - 1) * w + clamp(Math.round(x - b * q * 2.4), 0, w - 1)) * 4; // prettier-ignore
        const c0 = [dots[from], dots[from + 1], dots[from + 2]];
        under.push([i, j, d > 0.55 && c < -0.1 ? mix(c0, [16, 62, 74], 0.4) : d > 0.5 && c > 0.3 ? mix(c0, FOAM[0], 0.55) : mix(c0, FOAM[1], 0.14)]); // prettier-ignore
      }
    for (const [i, j, c] of under) pic.put(i, j, 0, c, steps(a, i, j));
    if (q > 2) pic.put(Math.round(x - q * 0.4), Math.round(cy - q * 0.4), 0, FOAM[0], a);
    // and the wet line it leaves
    for (let k = 1; k < run - q; k++) {
      const j = Math.round(cy - q - k);
      pic.put(
        Math.round(x + Math.sin(k * 0.3 + n) * 0.6),
        j,
        0,
        FOAM[1],
        steps(0.34 * a * (1 - k / run), Math.round(x), j)
      );
    }
  }
}

// ---------------- lights ----------------
/** The lamps on the strings over the pool: [column, row, how big, which], from the far ones to the near ones. */
function bulbsIn(v) {
  const found = [];
  const cords = [];
  for (const [k, [a, b, sag]] of stringsIn(v).entries()) {
    const many = Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.95);
    for (let n = 0; n <= many * 10; n++) {
      const t = n / (many * 10);
      const [x, y, z] = [0, 1, 2].map((c) => a[c] + (b[c] - a[c]) * t);
      const [i, j] = [v.sx(x, z), v.sy(y - sag * 4 * t * (1 - t), z)];
      cords.push([Math.round(i), Math.round(j), z]);
      if (n % 10 === 5) found.push([Math.round(i), Math.round(j) + 1, v.far / z, k * 40 + n / 10, z]);
    }
  }
  return { bulbs: found.sort((p, q) => q[4] - p[4]), cords };
}
const PARTY = [LAMPS[2], [255, 150, 150], [140, 244, 224], [255, 214, 110]];
/** Those lamps on a picture: they glow, and in a win they take turns. */
function drawBulbs(pic, { bulbs, cords }, t, win, on) {
  for (const [i, j] of cords) pic.put(i, j, 0, [22, 62, 74]);
  for (const [i, j, one, n] of bulbs) {
    const beat = win == null ? 0 : Math.sin(win * 9 - n * 0.9);
    const c = on > 0.3 ? PARTY[Math.floor(n + Math.floor((win ?? 0) * 3)) % 4] : LAMPS[2];
    const q = one > 30 ? 2 : one > 13 ? 1 : 0;
    halo(
      pic,
      i + 0.5,
      j + 0.5,
      2.5 + one * 0.16,
      c,
      0.42 + on * (0.2 + beat * 0.16) + Math.sin(t * 1.3 + n) * 0.04
    );
    for (let b = 0; b <= q; b++) for (let a = -Math.floor(q / 2); a <= Math.ceil(q / 2); a++) pic.put(i + a, j + b, 0, b ? c : LAMPS[3]); // prettier-ignore
    if (!q) pic.put(i, j, 0, LAMPS[3]);
  }
}

// ---------------- who's in and round the pool ----------------
/** Something in the water, drawn down to where the water is: what's under it is left out, and a bright line goes round it. */
function wade(pic, v, map, dots, x, z, sink, t, { flip = false, ring = 0.5, mirror = true } = {}) {
  const [i0, j0] = [Math.round(v.sx(x, z)), Math.round(v.sy(0, z))];
  const one = v.far / z;
  for (const [a, b, c] of dots) {
    const i = i0 + (flip ? -1 - a : a);
    const j = j0 + b + sink;
    if (j < j0) pic.put(i, j, z, c);
    else if (mirror && j < j0 + one * 0.9) {
      // (what's under water, pale and broken up)
      const aside = Math.round(Math.sin(j * 1.7 + t * 3) * 0.8);
      pic.put(i + aside, j, z, mix(c, WATER[4], 0.55), steps(0.55 - (j - j0) / (one * 1.7), i, j));
    }
  }
  const q = ring * one;
  for (let n = 0; n < q * 5; n++) {
    const a = (n / (q * 5)) * 6.283;
    const [i, j] = [
      Math.round(i0 + Math.cos(a) * q * (1 + 0.06 * Math.sin(t * 2 + a * 3))),
      Math.round(j0 + Math.sin(a) * q * 0.3),
    ];
    if (Math.sin(a) > -0.2 && map[(j * pic.w + i) * 4 + 1] === PUDDLE) pic.put(i, j, z, WATER[Math.sin(t * 2.2 + a * 2) > 0 ? 9 : 7], 0.75); // prettier-ignore
  }
}
const HOPS = [1.98, 2.46, 3.42, 3.88]; // when in a win the ducks fly up on the wave, land on the hippo, hop off it, and are back
// where on the hippo each of them sits: metres aside and up from the water under its middle (the last two go to either side of it)
const SEATS = [[0, 1], [-0.66, 0.24], [0.66, 0.24], [-1.1, 0], [1.1, 0]]; // prettier-ignore
/**
 * The ducks: a mother and her little ones behind her, going to and fro across the pool; in a win the wave throws them up, and the hippo comes up
 * under them. Gives where each is: { x, y, z, way (1: it swims to the right, -1: to the left), big }.
 */
function ducksAt(v, t, win) {
  // (how far they go, to each side; how far off; how far it is from one to the next)
  const [left, far, off, gap] = v.wide ? [0.7, 4.7, 6.5, 0.42] : [-0.95, 1.05, 3.72, 0.27];
  const mid = (left + far) / 2;
  const reach = far - mid;
  const [x2, z2, big] = comesUp(v);
  const [a0, a1, b0, b1] = HOPS;
  const on = win == null ? 0 : clamp((win - a0) / (a1 - a0)) - clamp((win - b0) / (b1 - b0)); // how far onto the hippo
  const found = [];
  for (let n = 0; n < 5; n++) {
    const s = t * (v.wide ? 0.36 : 0.22) - (n ? gap * (0.5 + n) : 0);
    const a = (((s / (reach * 2)) % 2) + 2) % 2; // 0 to 1: to the right, 1 to 2: back
    const turn = Math.sin(a * Math.PI) * 0.5; // (they come round in a loop)
    const x = mid + (a < 1 ? a * 2 - 1 : 3 - a * 2) * reach;
    const z = off + turn * off * 0.07 + Math.sin(s * 3) * 0.04;
    const [sx, sy] = SEATS[n];
    found.push({
      x: x + (x2 + sx * big - x) * on,
      y: sy * big * on + (1.3 + n * 0.16) * big * 4 * on * (1 - on),
      z: z + (z2 - 0.06 - z) * on,
      way: a < 1 ? 1 : -1,
      big: v.wide ? 1 : 0.64,
    });
  }
  return found;
}
/** Those ducks on a picture, the last one first. scared: they've been splashed (0 to 1). */
function drawDucks(pic, v, ducks, t, scared) {
  for (let n = ducks.length - 1; n >= 0; n--) {
    const { x, y, z, way, big } = ducks[n];
    const one = v.far / z;
    const inIt = y < 0.1; // (in the water)
    const hop = inIt ? Math.round(Math.abs(Math.sin(t * 12 + n)) * scared * one * 0.08) : 0;
    const [i, j] = [Math.round(v.sx(x, z)), Math.round(v.sy(y, z))];
    const down = (inIt && Math.sin(t * 2 + n * 1.3) > 0.2 ? 1 : 0) - hop;
    const dots = (n ? ducklingSwims : duckSwims)(Math.round(one * big), Math.round(Math.sin(t * 7 + n)));
    for (const [a, b, c] of dots) {
      const at = i + (way > 0 ? a : -1 - a);
      if (b < 0 || !inIt) pic.put(at, j + b + down, 0, c);
      if (inIt && b < 0 && b > -one * big * 0.2) pic.put(at, j - b - 1, 0, c, 0.22); // (and mirrored in the water)
    }
  }
}

// ---------------- the water ----------------
/** A list of colours as one row of numbers: red, green, blue of the first, and so on. */
const flat = (list) => Float32Array.from(list.flat());
const PLAIN = flat(WATER);
const PINK = flat(ROSY);
const MAUVE = flat(VIOLET);
const BLUE = flat(COBALT);
/**
 * Put the water on a picture: each dot of it is the pool's floor as it's seen through the ripples, with the net of light on it (light: its
 * pictures, see `caustics` in js/after-hours.js), and what's `above` mirrored in it. water and deep: what's known of each dot (see waterIn
 * and depths), floor: see floorOf. The rest: t, the time; on, how far the lamps have changed colour (0 to 1); splash, how many seconds ago the
 * hippo went in, at lx, lz; and for each dot how far rings shift it (off), how they shine (shines), and the shadow on it (dark).
 */
function flood(pic, water, deep, floor, light, above, { t, on, splash, off, shines, dark, lx, lz }) {
  const { w, dots } = pic;
  const { n, k: place, i: column, j: line, from: source, strong: mirror } = water;
  const { u: U, w: W, x: X, z: Z, shift, line: lines, light: base, lamp } = deep;
  // (the net and the ripples are two layers of the same pattern, in which time goes round in BEATS pictures)
  const net1 = (Math.floor(t * 7.5) % BEATS) * RIPPLE * RIPPLE;
  const net2 = ((Math.floor(t * 5.5) + 9) % BEATS) * RIPPLE * RIPPLE;
  const waves = [0, 0.45, 0.95].filter((late) => splash > late);
  for (let m = 0; m < n; m++) {
    const x = X[m];
    const z = Z[m];
    // how the surface leans here
    const q = (net1 + (((z * 23 + 400) | 0) % RIPPLE) * RIPPLE + (((x * 23 + 960) | 0) % RIPPLE)) * 4;
    let sx = (light[q + 1] - 128) / 60;
    let sy = (light[q + 2] - 128) / 60;
    let crest = 0;
    if (waves.length) {
      // the big waves that go out from the jump
      const a = x - lx;
      const b = z - lz;
      const d = Math.sqrt(a * a + b * b) + 0.01;
      for (const late of waves) {
        const p = (d - (splash - late) * 7.2) / 0.85;
        if (p > 1.6 || p < -1.6) continue;
        const wave = Math.cos(p * 1.96) * (1 - late * 0.6) * Math.max(0, 1.25 - splash / 2.4) * 9;
        sx += (a / d) * wave;
        sy += (b / d) * wave;
        // (its crest is white, but broken)
        const thin = 1 - Math.abs(p - 0.1) / 0.34;
        if (thin > 0)
          crest = Math.max(
            crest,
            thin * (1 - late * 0.6) * Math.min(1, 1.15 - splash / 2.2) * (light[q] > 70 ? 1.25 : 0.5)
          );
      }
    }
    const u = U[m] + sx * shift[m];
    const along = W[m] + sy * shift[m] + off[m] * 0.05;
    const e = (net2 + (((along * 21 + 2000) | 0) % RIPPLE) * RIPPLE + (((u * 21 + 2000) | 0) % RIPPLE)) * 4;
    const e2 = (net1 + (((along * 13 + 2030) | 0) % RIPPLE) * RIPPLE + (((u * 13 + 2050) | 0) % RIPPLE)) * 4;
    const web = (light[e] * 0.62 + light[e2] * 0.5) / 255;
    let bright = base[m] + web * (0.34 + lamp[m] * 0.24) - dark[m];
    const wide = lines[m];
    if (wide) {
      // the lines between the tiles, half a metre apart
      const a = u * 2 + 400;
      const b = along * 2 + 400;
      if (a - (a | 0) < wide * 0.6 || b - (b | 0) < wide) bright -= 0.075;
    }
    const a = ((u - floor.x0) * FINE) | 0;
    const b = ((along - floor.z0) * FINE) | 0;
    const tiles =
      a >= 0 && a < floor.across && b >= 0 && b < floor.along ? floor.at[b * floor.across + a] : 0;
    const i = column[m];
    const j = line[m];
    const g0 = grain(i, j);
    const c = Math.max(0, Math.min(10, ((bright < 0 ? 0 : bright) * 10 + (g0 - 0.5) * 0.75 + 0.5) | 0)) * 3;
    let red = PLAIN[c];
    let green = PLAIN[c + 1];
    let blue = PLAIN[c + 2];
    if (tiles) {
      red += (BLUE[c] - red) * 0.72;
      green += (BLUE[c + 1] - green) * 0.72;
      blue += (BLUE[c + 2] - blue) * 0.72;
    }
    if (on > 0) {
      // the lamps change colour: to violet, and on the left on from there to rose
      const turned = Math.min(1, lamp[m] * 1.5) * on;
      const side = u < -2 ? 1 : u > 2 ? 0 : 0.5 - u * 0.25;
      const q1 = (((turned * (1 + side) > 1 ? 1 : turned * (1 + side)) * 6 + g0 * 0.8) | 0) / 6;
      const q2 = ((Math.max(0, turned * 2 - 1) * side * 6 + g0 * 0.8) | 0) / 6;
      red += (MAUVE[c] - red) * q1;
      green += (MAUVE[c + 1] - green) * q1;
      blue += (MAUVE[c + 2] - blue) * q1;
      red += (PINK[c] - red) * q2;
      green += (PINK[c + 1] - green) * q2;
      blue += (PINK[c + 2] - blue) * q2;
    }
    // what's mirrored in it, broken up by the ripples
    const strong = mirror[m];
    if (strong > 0.05 && source[m] >= 0) {
      const to = source[m] + (Math.round(sy * 1.5 + off[m]) * w + Math.round(sx * 1.1)) * 4;
      const at = to >= 0 && to < above.length ? to : source[m];
      red += (above[at] - red) * strong;
      green += (above[at + 1] - green) * strong;
      blue += (above[at + 2] - blue) * strong;
    }
    // where a ripple catches the light of the sky
    const glint = Math.min(1, Math.max(shines[m] * 0.7, crest, sy > 1.25 && strong > 0.03 ? 0.3 : 0));
    if (glint) {
      red += (255 - red) * glint;
      green += (255 - green) * glint;
      blue += (250 - blue) * glint;
    }
    const k = place[m];
    dots[k] = red;
    dots[k + 1] = green;
    dots[k + 2] = blue;
  }
}

// ---------------- all of it ----------------
/** Put a palm (a cut-out) on a picture w by h dots (all: its dots as whole numbers): it sways, its top the most. n: which one it is; on: how far the lights are on. */
function sway(all, w, h, it, n, t, on) {
  const { now: a, bright: b } = it;
  for (const [j, from, to] of it.runs) {
    const row = it.y + j;
    if (row < 0 || row >= h) continue;
    const aside = Math.round(Math.sin(t * 0.8 + n * 1.7 + j * 0.01) * (1 - j / it.h) ** 1.5 * 1.7);
    for (let i = Math.max(from, -it.x - aside); i < Math.min(to, w - it.x - aside); i++)
      all[row * w + it.x + aside + i] = (grain(i, j) < on ? b : a)[j * it.w + i];
  }
}
/** After Hours from its painted pictures (poolPictures), w by h dots: returns draw(ctx, t, win) (see js/pixel-stage.js). over: see poolView. */
export function poolPlay(w, h, pics, over) {
  const v = poolView(w, h, over);
  const [sky, now, party, { dots: map }, mirror, net, ...cuts] = pics;
  const pic = picture(w, h, map);
  const { dots } = pic;
  const all = new Uint32Array(dots.buffer, dots.byteOffset, dots.length / 4);
  // the scene with the sky in it, as it is and with every light on
  const [calm, bright] = [now, party].map((scene) => {
    const full = new Uint32Array(w * h);
    const [from, over2] = [scene, sky].map(
      ({ dots: d }) => new Uint32Array(d.buffer, d.byteOffset, d.length / 4)
    );
    for (let k = 0; k < full.length; k++) full[k] = map[k * 4] ? from[k] : over2[Math.min(k, over2.length - w + (k % w))]; // prettier-ignore
    return full;
  });
  const water = waterIn(v, map, mirror.dots, mirrors(v));
  const pool = poolIn(v);
  const deep = depths(v, water);
  const floor = floorOf(pool);
  const palms = [0, 1, 2, 3].map((n) => ready(cuts[n * 2], cuts[n * 2 + 1]));
  const floats = floatsIn(v).map((it, n) => ({ ...it, cut: ready(cuts[8 + n * 2], cuts[9 + n * 2]) }));
  const [ring, mat] = floats;
  const strings = bulbsIn(v);
  const [off, shines, dark] = [0, 1, 2].map(() => new Float32Array(water.n));
  const above = new Uint8ClampedArray(dots.length); // what the water mirrors
  const [cx, cz] = chairIn(v);
  const tower = towerIn(v);
  const [lx, lz] = landing(v);

  /** Darken the pool's floor under something that floats at (x, z), a by b metres: its shadow. */
  const shadow = (x, z, a, b, strong) => {
    const j0 = Math.max(v.line, Math.floor(v.sy(0, z + b + 2)));
    const j1 = Math.min(h - 1, Math.ceil(v.sy(0, Math.max(pool.near, z - b - 1.6))));
    const q = ((a + 1) * v.far) / Math.max(2, z - b - 1.6);
    const i1 = Math.min(w - 1, v.sx(x, z) + q);
    for (let j = j0; j <= j1; j++)
      for (let i = Math.max(0, Math.floor(v.sx(x, z) - q)); i <= i1; i++) {
        const m = water.at[j * w + i];
        if (m < 0) continue;
        const d = Math.hypot((deep.u[m] - x) / a, (deep.w[m] - z) / b);
        if (d < 1) dark[m] = Math.max(dark[m], strong * (1 - d * d * 0.5));
      }
  };

  let won = -1e9; // when the last win was
  /** Put it all together for a moment. */
  return (ctx, t, win) => {
    if (win != null) won = t;
    const since = t - won;
    const on = win == null ? 0 : eased(swell(win, LANDS - 0.1, LANDS + 0.35, 3.3, 3.9));
    if (on <= 0) all.set(calm);
    else for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k++) all[k] = (grain(i, j) < on ? bright : calm)[k]; // prettier-ignore
    for (const n of [0, 1]) sway(all, w, h, palms[n], n, t, on);
    drawNeon(pic, v, t, win);
    const waits = { pose: 'stands', x: tower.x, y: tower.high, z: tower.z + 0.6, crouch: 0 };
    const hippo = win != null ? jumpAt(v, win) : since > 0 && since < BACK ? climbAt(v, since) : waits;
    if (hippo?.pose === 'stands' || hippo?.pose === 'climbs') drawHippo(pic, v, hippo, t, win);
    drawBulbs(pic, strings, t, win, on);

    // ---- the water
    above.set(dots);
    off.fill(0);
    shines.fill(0);
    dark.fill(0);
    const ducks = ducksAt(v, t, win);
    /** Something that goes from -1 to 1 and back in `secs` seconds. when: where in that it is at first. */
    const drift = (secs, when) => Math.sin((t / secs) * 6.283 + when);
    // (the wave pushes the ring aside)
    const aside = win == null ? 0 : swell(win, LANDS + 0.8, LANDS + 1.3, 3.1, 3.95) * (v.wide ? -0.5 : 0.5);
    const [rx, mx] = [
      ring.at[0] + drift(23, 0) * (v.wide ? 0.5 : 0.35) + aside,
      mat.at[0] + drift(31, 2) * 0.45,
    ];
    shadow(rx, ring.at[1], ring.size, ring.size, 0.2);
    shadow(mx, mat.at[1], mat.size, mat.size * 0.5, 0.2);
    if (hippo?.pose === 'dives') shadow(hippo.x, hippo.z + 0.5, v.wide ? 1 : 0.7, v.wide ? 1.5 : 1, 0.42);
    // rings on the water: from the ducks, a drip from the ladder, and what falls in
    for (const [n, d] of ducks.entries())
      for (let k = 0; k < 2 && d.y < 0.1; k++) {
        const age = ((t * 0.9 + n * 0.23 + k * 0.5) % 1) * 1.1;
        ringsOn(v, water, off, shines, {
          x: d.x - d.way * age * 0.3,
          z: d.z,
          age: age * (v.wide ? 1 : 0.8),
          big: v.wide ? 0.42 : 0.15,
        });
      }
    const drip = (t * 0.7) % 3;
    if (drip < 1.1)
      ringsOn(v, water, off, shines, { x: pool.half - 0.35, z: pool.end - 5, age: drip, big: 0.5 });
    const splash = win == null ? -1 : win - LANDS;
    if (splash > 0.25)
      for (let n = 0; n < 16; n++) {
        const [a, b, c] = [chance(n, 1, 5), chance(n, 2, 5), chance(n, 3, 5)];
        const age = splash - 0.35 - c * 1.2;
        if (age > 0 && age < 1.1) ringsOn(v, water, off, shines, { x: (a * 2 - 1) * (pool.half - 0.5), z: pool.near + 1 + b * (pool.end - pool.near - 2), age, big: 0.6 }); // prettier-ignore
      }
    flood(pic, water, deep, floor, net.dots, above, { t, on, splash, off, shines, dark, lx, lz });
    for (const l of deep.lamps) {
      // (those in the side walls are seen from the side: they're narrow)
      const q = Math.max(1, (v.far / l.z) * 0.12);
      const narrow = Math.abs(l.x) === pool.half ? 0.55 : 1;
      halo(pic, l.i, l.j, q * 4, on > 0.5 ? (l.x < 0 ? ROSY : VIOLET)[8] : WATER[9], 0.6);
      for (let b = Math.floor(-q * 0.6); b <= q * 0.6; b++)
        for (let a = Math.floor(-q * narrow); a <= q * narrow; a++)
          if (Math.hypot(a / (q * narrow + 0.3), b / (q * 0.6 + 0.3)) <= 1)
            pic.put(Math.round(l.i + Math.sin(t * 2.3 + b * 1.4 + l.z) * q * 0.12) + a, Math.round(l.j) + b, 0, WATER[Math.hypot(a, b) < q * 0.4 ? 10 : 9]); // prettier-ignore
    }

    // ---- who's in it, from the far end to us
    const wet = win == null ? 0 : swell(win, LANDS + 0.2, LANDS + 0.35, 2.9, 3.6); // (they've been splashed)
    const shut = win != null && win > LANDS + 0.1 && win < LANDS + 0.9;
    /** How high the wave lifts whoever floats d metres from where the hippo went in. */
    const toss = (d) => (win == null ? 0 : throwUp(win - LANDS - d / 7.2));
    /** Does somebody blink just now? when: so that they don't all do it at once. */
    const blink = (when) => (t + when) % 4.7 < 0.16;
    const [gx, gz] = v.wide ? [3.3, 20.6] : [1.4, 20.4];
    wade(pic, v, map, giraffeStands(v.far / gz, shut ? -1 : turnOf(t, 13, 0), shut || blink(1), Math.sin(t * 3) > 0 && t % 9 < 5 ? 1 : 0), gx, gz, 1, t, { ring: 0.5 }); // prettier-ignore
    drawPlume(pic, v, win ?? -1);
    {
      const [i, j, one] = afloat(pic, v, all, mat, mx, t, toss(3.4), on);
      const looks = shut || (t % 21 > 12 && t % 21 < 15) ? 1 : 0;
      putBeast(pic, crocodileReads(Math.round(one), t % 9 < 0.3 ? 1 : 0, Math.round(drift(5, 0) * 2) / 2, looks), i, j - Math.round(one * 0.08)); // prettier-ignore
    }
    {
      const [i, j, one] = afloat(pic, v, all, ring, rx, t, toss(7), on);
      const awake = win != null && win > LANDS + 0.5 && win < 3.7;
      putBeast(pic, otterDozes(Math.round(one), Math.sin(t * 1.5) > 0 ? 1 : 0, Math.round(drift(4, 1) * 2) / 2, awake), i, j); // prettier-ignore
      if (!awake) drawSnores(pic, i - one * 0.5, j - one * 0.9, t, one);
    }
    if (win == null) drawDucks(pic, v, ducks, t, 0);
    const [ax, az] = v.wide ? [-3.9, 9.9] : [-2.35, 8.6];
    wade(pic, v, map, capybaraSoaks(Math.round((v.far / az) * 1.25), win != null && win > LANDS && win < 3.4, t % 6 < 0.3 ? 1 : 0), ax, az, 1 + (Math.sin(t * 0.9) > 0 ? 1 : 0), t, { ring: 0.62 }); // prettier-ignore

    if (hippo?.pose === 'swims') {
      const big = comesUp(v)[2];
      const one = (v.far / hippo.z) * big;
      wade(pic, v, map, hippoSwims(Math.round(one), hippo.open, hippo.open > 0), hippo.x, hippo.z, -Math.round(hippo.y * one), t, { ring: big }); // prettier-ignore
      if (hippo.open) drawSnort(pic, v, hippo, win);
    }
    if (win != null) drawDucks(pic, v, ducks, t, wet);

    // ---- who's round it
    const one = v.far / cz;
    const jumpy = win != null && win > 0.25 && win < 3.5;
    putBeast(pic, penguinSits(Math.round(one * 1.15), jumpy ? (Math.sin(win * 14) > 0 ? 1 : 0.6) : 0, jumpy ? 0 : turnOf(t, 9, 1), jumpy, shut || blink(2)), Math.round(v.sx(cx, cz)), Math.round(v.sy(2.08, cz))); // prettier-ignore
    drawDryOnes(pic, v, t, win, { shut, wet, blink, ducks });
    for (const n of [2, 3]) sway(all, w, h, palms[n], n, t, on);
    if (hippo?.pose === 'leaps' || hippo?.pose === 'tucks') drawHippo(pic, v, hippo, t, win);
    if (win != null) {
      drawDrops(pic, v, win);
      drawOnUs(pic, win, Math.min(w, h * 1.3));
    }
    pic.show(ctx);
  };
}
/** How high the wave lifts something, `age` seconds after it gets there (0 to 1). */
const throwUp = (age) => (age < 0 || age > 1.6 ? 0 : Math.abs(Math.sin(age * 3.9)) * (1 - age / 1.6) ** 1.4);
/** Which way somebody looks, in whole steps: -1, 0 or 1. */
const turnOf = (t, secs, when) => Math.round(Math.sin((t / secs) * 6.283 + when) * 1.3);

/** The neon on the hotel's tower: it buzzes now and then, and blinks in a win. */
function drawNeon(pic, v, t, win) {
  const z = poolIn(v).end + 9.6;
  const a = win == null ? (t % 11 < 0.25 ? 0.1 : 0.3) : 0.3 + 0.25 * Math.sin(win * 10);
  halo(pic, v.sx(0, z), v.sy(11.7, z), (3.6 * v.far) / z, NEON[1], a);
}
/** The hippo on its board, on its way up there, or in the air. */
function drawHippo(pic, v, { pose, x, y, z, crouch = 0, turn = 0, hand = 0, cheers }, t, win) {
  const one = Math.round((v.far / z) * 1.25);
  const [i, j] = [Math.round(v.sx(x, z)), Math.round(v.sy(y, z))];
  if (pose === 'tucks') return putBeast(pic, hippoTucks(one, Math.round(turn * 8) / 8), i, j);
  if (pose === 'climbs') return putBeast(pic, hippoStands(one, 0, 0, 0, false, hand), i + hand, j, z);
  const calm = win == null;
  // (it looks down, and round, and warms up with its arms)
  const warm = calm && !cheers && t % 12 > 8 ? Math.round((Math.sin(t * 5) * 0.5 + 0.5) * 3) / 3 : 0;
  const bend = calm && t % 12 > 4 && t % 12 < 7 ? Math.round((Math.sin(t * 3) * 0.5 + 0.5) * 2) / 4 : Math.round(crouch * 4) / 4; // prettier-ignore
  putBeast(pic, hippoStands(one, bend, pose === 'leaps' || cheers ? 1 : warm, calm && !cheers ? turnOf(t, 7, 0) : 0, t % 3.9 < 0.15), i, j, z); // prettier-ignore
}
/** Water that the hippo snorts out of its nose, to both sides, once it's had its jump. */
function drawSnort(pic, v, { x, z }, win) {
  const big = comesUp(v)[2] * 0.8;
  for (let n = 0; n < 36; n++) {
    const s = (win * 1.7 + n / 18) % 1;
    const way = n % 2 ? 1 : -1;
    const own = ((n * 7) % 11) / 11;
    const y = 0.5 + 1.9 * s * (0.8 + own * 0.4) - 2.6 * s * s;
    if (y < 0) continue;
    const [i, j] = [Math.round(v.sx(x + way * (0.2 + (1 + own * 0.5) * s) * big, z)), Math.round(v.sy(y * big, z))]; // prettier-ignore
    pic.put(i, j, 0, FOAM[n % 3], 0.95);
    pic.put(i, j + 1, 0, FOAM[1 + ((n >> 1) % 2)], 0.9);
  }
}
/**
 * Something that floats (see floatsIn) on the picture (all: its dots as whole numbers), now at x, `lift` metres up on a wave; on: how far the
 * lights are on. Gives where whoever is on it goes: the column and the row of the water under its middle, and how many dots are a metre.
 */
function afloat(pic, v, all, it, x, t, lift, on) {
  const z = it.at[1];
  const one = v.far / z;
  const aside = Math.round(v.sx(x, z)) - Math.round(v.sx(it.at[0], z));
  const down = (Math.sin(t * 1.1 + z) > 0 ? 0 : 1) - Math.round(lift * one * 0.9);
  const [i, j] = [Math.round(v.sx(x, z)), Math.round(v.sy(0, z))];
  // a bright line where the water touches it
  const [a, b] = [it.size * one * 1.06, it.size * one * (it.kind === 'ring' ? 0.36 : 0.16)];
  for (let n = 0; n < a * 4; n++) {
    const q = (n / (a * 4)) * Math.PI;
    pic.put(Math.round(i + Math.cos(q) * a), Math.round(j + Math.sin(q) * b), z, WATER[Math.sin(t * 2 + q * 5) > 0.2 ? 9 : 7], 0.7); // prettier-ignore
  }
  putOn(all, pic.w, pic.h, it.cut, aside, down, on);
  return [i, j + down, one];
}
/** Zs that go up from a sleeper. */
function drawSnores(pic, i, j, t, one) {
  const rows = one > 18 ? ['xxx', '.x.', 'xxx'] : ['xx', 'xx'];
  for (const n of [0, 1]) {
    const age = (t * 0.3 + n * 0.5) % 1;
    const [a, b] = [
      Math.round(i - age * one * 0.3 + Math.sin(age * 6) * 1.4),
      Math.round(j - age * one * 0.7),
    ];
    rows.forEach((row, y) => [...row].forEach((c, x) => c === 'x' && pic.put(a + x, b + y, 0, WATER[9], swell(age, 0, 0.15, 0.6, 1)))); // prettier-ignore
  }
}
/**
 * The cat, and (in a wide window) the raccoon at the table. The cat is asleep on a lounger there; in an upright window it sits at the near
 * edge, and looks at the ducks. wet: how wet they are (0 to 1), shut: are their eyes shut?
 */
function drawDryOnes(pic, v, t, win, { wet, shut, blink, ducks }) {
  const d = poolIn(v).half + 1.9;
  const [x, y, z, big] = v.wide ? [-d + 0.25, 0.55, 10.9, 0.66] : [-1.04, 0.17, 3.12, 0.6];
  const one = v.far / z;
  const up = win != null && win > LANDS + 0.15 && win < 3.75;
  const shakes = up && win > 3 && win < 3.6;
  const tall = one * big;
  // (up there its head goes from side to side, or after the mother duck)
  const turn = shakes
    ? Math.sin(win * 40) * 0.8
    : v.wide || up
      ? 0.4
      : clamp((ducks[0].x - x) * 0.5, -0.2, 1);
  const how = { tail: (t * (up ? 2 : 0.3)) % 1, breath: Math.sin(t * 1.4) > 0 ? 1 : 0, turn: Math.round(turn * 5) / 5, ears: up && !shakes ? 1 : 0, blink: shut || (!v.wide && blink(0.7)) }; // prettier-ignore
  const light = [null, [255, 196, 156]];
  const cat = catDots(up || !v.wide ? 'sit' : 'sleep', 'cream', tall, how, light);
  const [i, j] = [Math.round(v.sx(x, z)) + (shakes ? Math.round(Math.sin(win * 60)) : 0), Math.round(v.sy(y, z))]; // prettier-ignore
  for (const [a, b, c] of cat)
    pic.put(i + a, j + b, v.wide ? z - 0.4 : 0, wet ? mix(c, WATER[2], 0.38 * wet) : c);
  if (wet > 0)
    for (let n = 0; n < 16; n++) {
      // (it drips, and then it shakes itself)
      const s = (win * 1.9 + n * 0.21) % 1;
      const way = ((n * 5) % 16) / 8 - 1;
      const a = shakes ? i + way * tall * (0.5 + s * 1.3) : i + way * tall * 0.4;
      const b = shakes
        ? j - tall * (0.7 + Math.sin(s * 3.1) * 0.5 - s * 0.6)
        : j - tall * 0.5 + s * tall * 0.6;
      pic.put(Math.round(a), Math.round(b), 0, FOAM[n % 3], wet);
    }
  if (!v.wide) return;
  const rz = 10.9;
  const sips = win == null && t % 8 > 5.4 && t % 8 < 7.2 ? 1 : 0;
  const raccoon = raccoonSips(Math.round((v.far / rz) * 1.05), sips, sips ? 0 : up ? -1 : turnOf(t, 11, 2), Math.round(Math.sin(t * 1.9) * 2) / 2, shut || blink(3)); // prettier-ignore
  const at = [Math.round(v.sx(d - 0.35, rz)), Math.round(v.sy(0.17, rz))];
  for (const [a, b, c] of raccoon) pic.put(at[0] + a, at[1] + b, rz, wet ? mix(c, WATER[2], 0.3 * wet) : c);
}

/** The theme's background (see js/pixel-stage.js). (Its pictures are painted by poolPictures in js/after-hours.js.) */
const afterHours = () => pixelStage({ theme: 'after-hours', kind: 'afterHours', count: 18, play: poolPlay });

export const POOL_DESIGNS = { 'after-hours': afterHours };
export const POOL_WINS = { 'after-hours': pixelWin };
