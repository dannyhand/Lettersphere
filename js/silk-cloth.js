// How Silk Yard's silk hangs, moves and shines, worked out dot by dot for each picture (js/backgrounds-silk-yard.js plays it, js/silk.js paints the yard).
//
// A length of silk is a net of points in the yard: it hangs straight down from its pole, or a gust has blown it up. Over that go its folds, which the wind
// moves. Each of its dots is as light as the way it leans there says: the sun is behind it, so where it's square to us light comes through, and where it's
// turned away, as on the sides of a fold, it's dark and deep in colour.
import { clamp, dice, grain } from './pixel-paint.js';
import { DYES } from './silk.js';

const TAU = Math.PI * 2;
const SINES = Float32Array.from({ length: 4096 }, (_, n) => Math.sin((n / 4096) * TAU));
/** The sine of x full turns. (Out of a table: the folds take tens of thousands of them for a picture.) */
const wave = (x) => SINES[((x + 64) * 4096) & 4095];
/** A list of colours as whole numbers, as they stand in a picture. */
export const inked = (list) => Uint32Array.from(list, ([r, g, b]) => (255 << 24) | (b << 16) | (g << 8) | r);
const INKS = Object.fromEntries(Object.entries(DYES).map(([dye, list]) => [dye, inked(list)]));
const ZARI = inked(DYES.saffron.slice(1)); // (the gold thread in its borders)

const STEP = 3; // the folds are worked out for every so many rows of dots: they change little from one to the next
const SKYLIGHT = [-0.38, 0.72, -0.58]; // the way to the light on our side of the silk

/**
 * A length of silk (see sheetsIn in js/silk.js) in a view v, made ready to be drawn. way: which way the sun is (see sunWay there); light: how much of it gets to
 * the back of the silk, { x, y, w, h, sun, sky }: for the dots of a box of the picture (its corner x, y), how much of the sun itself, and of the sky.
 * Gives { sheet, light, draw }.
 */
export function lengthOfSilk(v, sheet, way, light) {
  const { w, h, far, line, mid, eye } = v;
  const { x: middle, z: off, wide, top, hem, folds, seed, smooth = 1 } = sheet;
  const one = far / off;
  const long = top - hem; // metres
  const [tw, th] = [Math.max(6, Math.round(wide * one)), Math.max(6, Math.round(long * one))]; // and in dots
  const ink = INKS[sheet.dye];
  const r = dice(seed * 7919);
  const own = Array.from({ length: 12 }, r);
  const lean = clamp((way[0] * off + eye.x - middle) * 0.34, -0.55, 0.55); // (to which side the sun is)
  const near = Math.hypot(...way, 1);
  const [sunX, sunY, sunZ] = [way[0] / near, way[1] / near, 1 / near];
  const [skyX, skyY, skyZ] = SKYLIGHT;

  // ---- its folds: how far each of its dots stands out, with one more on every side
  const W = tw + 2;
  const rows = Math.ceil(th / STEP) + 2;
  const deep = new Float32Array(W * (rows + 1));
  const hidden = Math.max(0, Math.floor(-v.sy(top, off) / STEP)); // (how many of its rows are over the window's top while it hangs)
  /** Work them out for a moment (in full rounds of the wind), from the row `from` down. */
  function fold(moment, from) {
    const cell = tw / folds;
    const turn = wave(moment) * 0.03;
    for (let j = from; j <= rows; j++) {
      const s = ((j - 1) * STEP) / th;
      const down = clamp(s);
      const grow = (0.3 + 0.7 * down ** 0.55) * cell * 0.15 * smooth;
      // (how far they lean aside at this height)
      const aside = (0.3 * wave(0.62 * s - moment + own[0]) + 0.17 * wave(1.35 * s + moment + own[1])) * down ** 0.8 + 0.25 * wave(s * 0.33 + own[2]); // prettier-ignore
      const fine = 0.7 * wave(0.9 * s - moment + own[3]) * s + own[4] + 0.35 * wave(s * 0.8 + own[7]) + turn;
      const second = 0.18 + s * 0.27;
      const a = own[5] + s * 0.22;
      const b = s * 0.48 + own[9];
      for (let i = 0, k = j * W; i < W; i++, k++) {
        const u = (i - 1) / tw;
        const p = u * folds + aside + 0.25 * wave(u * 1.43 + a);
        const small = wave(u * folds * 2.37 + fine) * (0.5 + 0.5 * wave(u * 1.1 + b));
        deep[k] = grow * (wave(p) + 0.32 * wave(2 * p + second) + 0.12 * wave(3 * p + own[6]) + 0.24 * small); // prettier-ignore
      }
    }
  }

  // ---- its net: where each point is on the picture and how far off, and how the light falls there. It's fine while the silk flies, and coarse while it hangs
  const FINE = [12, Math.round(clamp(th / 7, 12, 36))];
  const COARSE = [5, Math.ceil(FINE[1] / 3)];
  const many = (FINE[0] + 1) * (FINE[1] + 1);
  const [X, Y, Z, I, J, FACES, TILTS, SHINES, SLIDES] = Array.from({ length: 9 }, () => new Float32Array(many)); // prettier-ignore
  /**
   * Put it up for a moment, `across` by `down` meshes. up: how far a gust has blown it up (0: it hangs, to 1), beat: how far that's gone on, in seconds; tug: how far
   * somebody pulls a corner of it aside, in metres (under 0: its left one, to the left).
   */
  function spread(across, down, moment, up, beat, tug) {
    const ds = 1 / down;
    for (let a = 0; a <= across; a++) {
      const u = a / across;
      let x = middle + (u - 0.5) * wide;
      let y = top;
      let z = off;
      for (let b = 0, k = a; b <= down; b++, k += across + 1) {
        const s = b * ds;
        // (its edges swing a little)
        const swing = 0.035 * wide * s ** 1.2;
        X[k] = x + swing * ((u - 0.5) * 2 * wave(0.7 * s - moment + seed * 0.37) + 0.7 * wave(0.4 * s - moment + own[8])); // prettier-ignore
        Y[k] = y;
        Z[k] = z;
        if (tug) {
          const held = (tug < 0 ? 1 - u : u) ** 3 * s ** 4;
          X[k] += tug * held;
          Y[k] += Math.abs(tug) * held * 0.35;
        }
        // it goes on from there: down, or away from us, in waves that run to its end
        const m = s + ds / 2;
        const ripple = wave(1.3 * m - beat * 1.75 + seed * 0.17 + (u - 0.5) * 0.4);
        const turned = up * (0.55 + 0.9 * m ** 0.7 + 0.56 * m ** 0.8 * ripple);
        const out = ds * long * Math.sin(turned);
        y -= ds * long * Math.cos(turned);
        z += out;
        x += out * 0.13 * wave(0.8 * m - beat * 1.2 + seed * 0.3);
      }
    }
    for (let b = 0, k = 0; b <= down; b++)
      for (let a = 0; a <= across; a++, k++) {
        // the way across it there, and the way down it
        const l = a ? k - 1 : k;
        const q = a < across ? k + 1 : k;
        const o = b ? k - across - 1 : k;
        const d = b < down ? k + across + 1 : k;
        let tx = X[q] - X[l];
        let ty = Y[q] - Y[l];
        let tz = Z[q] - Z[l];
        let size = 1 / Math.sqrt(tx * tx + ty * ty + tz * tz);
        tx *= size;
        ty *= size;
        tz *= size;
        let sx = X[d] - X[o];
        let sy = Y[d] - Y[o];
        let sz = Z[d] - Z[o];
        size = 1 / Math.sqrt(sx * sx + sy * sy + sz * sz);
        sx *= size;
        sy *= size;
        sz *= size;
        // and the way it faces: on the side that we see
        const nx = ty * sz - tz * sy;
        const ny = tz * sx - tx * sz;
        const nz = tx * sy - ty * sx;
        const ours = nx * (eye.x - X[k]) + ny * (eye.y - Y[k]) - nz * Z[k] < 0 ? -1 : 1;
        FACES[k] = ours * (nx * sunX + ny * sunY + nz * sunZ);
        TILTS[k] = sx * sunX + sy * sunY + sz * sunZ;
        SHINES[k] = ours * (nx * skyX + ny * skyY + nz * skyZ);
        SLIDES[k] = sx * skyX + sy * skyY + sz * skyZ;
        I[k] = mid + ((X[k] - eye.x) * far) / Z[k];
        J[k] = line + ((eye.y - Y[k]) * far) / Z[k];
      }
  }

  const last = (rows - 1) * W + 1; // (where its last row of folds begins)
  const narrow = one > 40 ? 6 : 4; // how many dots from its end its border is
  /**
   * Draw one half of a mesh: the triangle between the net's points k0, k1 and k2, whose places in the silk are u (across it) and s (down it). all: the picture's dots
   * as whole numbers; walls: how far off what stands at each of them is; blown: how much of it is blown up, and not lit as it is when it hangs (0 to 1);
   * border: how many dots from its end its border is.
   */
  function patch(all, walls, blown, border, k0, k1, k2, u0, s0, u1, s1, u2, s2) {
    const x0 = I[k0];
    const y0 = J[k0];
    const x1 = I[k1] - x0;
    const y1 = J[k1] - y0;
    const x2 = I[k2] - x0;
    const y2 = J[k2] - y0;
    const area = x1 * y2 - x2 * y1;
    if (!(area > 1e-4 || area < -1e-4)) return;
    const j0 = Math.max(0, Math.ceil(y0 + Math.min(0, y1, y2) - 0.5));
    const j1 = Math.min(h - 1, Math.floor(y0 + Math.max(0, y1, y2) - 0.5));
    if (j1 < j0) return;
    // how much nearer a dot to the right, and one down, is to k1 (f) and to k2 (g)
    const fx = y2 / area;
    const gx = -y1 / area;
    const fy = -x2 / area;
    const gy = x1 / area;
    const ex = -fx - gx;
    // every value at the corner of the picture, and how much it goes up by from a dot to the next
    const f00 = (0.5 - x0) * fx + (0.5 - y0) * fy;
    const g00 = (0.5 - x0) * gx + (0.5 - y0) * gy;
    const [du1, du2, ds1, ds2] = [u1 - u0, u2 - u0, s1 - s0, s2 - s0];
    const a0 = FACES[k0];
    const a1 = FACES[k1] - a0;
    const a2 = FACES[k2] - a0;
    const b0 = TILTS[k0];
    const b1 = TILTS[k1] - b0;
    const b2 = TILTS[k2] - b0;
    const c0 = SHINES[k0];
    const c1 = SHINES[k1] - c0;
    const c2 = SHINES[k2] - c0;
    const d0 = SLIDES[k0];
    const d1 = SLIDES[k1] - d0;
    const d2 = SLIDES[k2] - d0;
    const z0 = Z[k0];
    const z1 = Z[k1] - z0;
    const z2 = Z[k2] - z0;
    const { x: lightX, y: lightY, w: lightW, h: lightH, sun, sky } = light;
    for (let j = j0; j <= j1; j++) {
      // where this row goes into it, and out of it
      const f0 = f00 + j * fy;
      const g0 = g00 + j * gy;
      const e0 = 1 - f0 - g0;
      let from = 0;
      let to = w - 1;
      if (fx > 0) from = Math.max(from, -f0 / fx);
      else if (fx < 0) to = Math.min(to, -f0 / fx);
      else if (f0 < 0) continue;
      if (gx > 0) from = Math.max(from, -g0 / gx);
      else if (gx < 0) to = Math.min(to, -g0 / gx);
      else if (g0 < 0) continue;
      if (ex > 0) from = Math.max(from, -e0 / ex);
      else if (ex < 0) to = Math.min(to, -e0 / ex);
      else if (e0 < 0) continue;
      const i0 = Math.ceil(from - 1e-5);
      const i1 = Math.floor(to + 1e-5);
      let n = j * w + i0;
      const q = j - lightY;
      const lit = (q < 0 ? 0 : q >= lightH ? lightH - 1 : q) * lightW;
      for (let i = i0; i <= i1; i++, n++) {
        const f = f0 + i * fx;
        const g = g0 + i * gx;
        if (walls[n] < z0 + f * z1 + g * z2) continue; // (something's in front of it)
        const s = s0 + f * ds1 + g * ds2;
        let a = ((u0 + f * du1 + g * du2) * tw) | 0;
        a = a < 0 ? 0 : a >= tw ? tw - 1 : a;
        // (where it ends: lower where a fold comes towards us)
        const left = (1 - s) * th - 2 + deep[last + a] * 0.5;
        if (left < 0) continue;
        const dither = grain(i, j);
        const fallen = s * th;
        let b = (fallen / STEP + dither) | 0;
        b = b < 0 ? 0 : b > rows - 2 ? rows - 2 : b;
        // how its folds lean there, and how they bend
        const k = (b + 1) * W + a + 1;
        const before = deep[k - 1];
        const after = deep[k + 1];
        const slant = (after - before) * 0.5;
        const drop = (deep[k + W] - deep[k - W]) * (0.5 / STEP);
        const bend = after + before - 2 * deep[k];
        const steep = 1 / Math.sqrt(1 + slant * slant + drop * drop);
        // what comes through it: the light on its back is seen through a fold, so a bit aside
        let through = (a0 + f * a1 + g * a2 + slant * lean + drop * (b0 + f * b1 + g * b2)) * steep;
        if (through < 0) through = -through;
        through *= Math.sqrt(through);
        let p = i - lightX + ((slant * 2.5 + (dither - 0.5) * 1.6) | 0);
        p = lit + (p < 0 ? 0 : p >= lightW ? lightW - 1 : p);
        const behind = sun[p] * 0.0014 + sky[p] * 0.00165;
        // and its sheen on our side
        let shine = (c0 + f * c1 + g * c2 - slant * 0.38 + drop * (d0 + f * d1 + g * d2)) * steep;
        shine = shine > 0 ? shine * shine * shine : 0;
        let lightness = 0.05 + through * (behind + (0.62 - behind) * blown) + shine * shine * 0.3;
        lightness += bend > 0 ? (bend > 0.09 ? 0.1 : bend * 1.1) : bend < -0.1 ? -0.13 : bend * 1.3;
        if (a < 1 || a > tw - 2) lightness += 0.14; // (the light shines along its edges)
        if (fallen < 4) lightness += fallen < 2 ? 0.16 : -0.14; // (it's laid over its pole)
        const c = lightness * 10 + (dither - 0.5) * 0.85 + 0.5;
        const shade = c < 0 ? 0 : c > 10 ? 10 : c | 0;
        // its border: a broad line of gold thread, and a thin one over it
        const gold = left > border - 3 && (left < border || (left > border + 1.5 && left < border + 2.6));
        all[n] = gold ? ZARI[shade > 8 ? 9 : shade + 1] : ink[shade];
      }
    }
  }

  return {
    sheet,
    light,
    /**
     * Draw it on a picture: all: its dots as whole numbers; walls: how far off what stands at each of them is. moment: how far the wind has gone (in full rounds), up:
     * how far a gust has blown the silk up (0 to 1), and beat: for how many seconds. tug: see `spread`.
     */
    draw(all, walls, moment, up, beat, tug = 0) {
      const flies = up > 0.1;
      const [across, down] = flies ? FINE : COARSE;
      fold(moment, flies ? 0 : hidden);
      spread(across, down, moment, up, beat, tug);
      const blown = Math.min(1, up * 1.6);
      const border = narrow * (1 + blown); // (it's seen from so low then that it would be lost)
      // (from its far end, so that a wave hides what's behind it)
      for (let b = down - 1; b >= 0; b--)
        for (let a = 0; a < across; a++) {
          const k = b * (across + 1) + a;
          const m = k + across + 1;
          const [u0, u1, s0, s1] = [a / across, (a + 1) / across, b / down, (b + 1) / down];
          patch(all, walls, blown, border, k, k + 1, m, u0, s0, u1, s0, u0, s1);
          patch(all, walls, blown, border, k + 1, m + 1, m, u1, s0, u1, s1, u0, s1);
        }
    },
  };
}
