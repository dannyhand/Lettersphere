// Who's in Silk Yard: a young elephant, cats, and parakeets. They're drawn in smooth shapes, straight on a canvas, for each picture: as they are,
// with the low sun along their edges, or as the shadow that they throw on the silk.
//
// Each is a list of parts from the far ones to the near ones, [a path, its colour], with places measured in heights of its own from the ground
// under its middle: x to the right, y down (so what's up is under 0).
import { clamp, eased } from './pixel-paint.js';
import { TAU } from './silk.js';

/** A number between two: t of the way from a to b. */
const partway = (a, b, t) => a + (b - a) * t;

// ---------------- shapes ----------------
/** An oval: its middle, half its width and height, and how far it's turned (in full turns). */
function oval(x, y, rx, ry, turn = 0) {
  const p = new Path2D();
  p.ellipse(x, y, rx, ry, turn * TAU, 0, TAU);
  return p;
}
/** A closed shape through points, smoothly: [x, y] each. */
function blob(points) {
  const p = new Path2D();
  const n = points.length;
  /** The point halfway from one to the next. */
  const half = (k) => [0, 1].map((c) => (points[k % n][c] + points[(k + 1) % n][c]) / 2);
  p.moveTo(...half(0));
  for (let k = 1; k <= n; k++) p.quadraticCurveTo(...points[k % n], ...half(k));
  p.closePath();
  return p;
}
/** A limb along a smooth line through four points, w0 thick where it begins and w1 where it ends (half), with a round end. */
function limb([a, b, c, d], w0, w1) {
  const [left, right] = [[], []];
  const many = 14;
  let way = [0, 1];
  let first = null; // the way it goes off, where it begins
  for (let n = 0; n <= many; n++) {
    const t = n / many;
    const u = 1 - t;
    const [x, y] = [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); // prettier-ignore
    const on = [0, 1].map((k) => u * u * (b[k] - a[k]) + 2 * u * t * (c[k] - b[k]) + t * t * (d[k] - c[k]));
    const long = Math.hypot(...on);
    if (long > 1e-6) way = [on[0] / long, on[1] / long];
    first ??= Math.atan2(way[1], way[0]);
    const q = partway(w0, w1, t);
    left.push([x - way[1] * q, y + way[0] * q]);
    right.push([x + way[1] * q, y - way[0] * q]);
  }
  const p = new Path2D();
  p.moveTo(...left[0]);
  for (const at of left) p.lineTo(...at);
  const a0 = Math.atan2(way[1], way[0]);
  p.arc(...d, w1, a0 + Math.PI / 2, a0 - Math.PI / 2, true);
  for (const at of right.reverse()) p.lineTo(...at);
  p.arc(...a, w0, first - Math.PI / 2, first + Math.PI / 2, true);
  p.closePath();
  return p;
}

/**
 * Draw somebody on a canvas: its parts (see above), standing at (x, y), `size` dots high. shadow: in this one colour. rim: how wide the sun's light is along
 * its edges, in dots (0: none).
 */
export function drawFolk(ctx, parts, x, y, size, { shadow = null, rim = 1.6 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.lineJoin = ctx.lineCap = 'round';
  if (shadow) {
    ctx.fillStyle = shadow;
    for (const [path, , more] of parts) if (!more?.inside) ctx.fill(path);
  } else {
    if (rim) {
      ctx.strokeStyle = '#ffd596';
      ctx.lineWidth = (rim * 2) / size;
      for (const [path, , more] of parts) if (!more?.inside) ctx.stroke(path);
    }
    for (const [path, colour, more] of parts) {
      if (more?.line) {
        ctx.strokeStyle = colour;
        ctx.lineWidth = more.line;
        ctx.stroke(path);
      } else {
        ctx.fillStyle = typeof colour === 'function' ? colour(ctx) : colour;
        ctx.fill(path);
      }
    }
  }
  ctx.restore();
}

/**
 * Somebody, drawn on small canvases that are kept: most of what they do comes back again and again, and then there's nothing to draw. make(how) gives its parts
 * for what it's doing, a few whole steps of it: { tail: 2, step: 7... }. room: how far it reaches from the middle of its feet, in heights of its own: [to the
 * sides, up, down]. paper(w, h, draw): makes a canvas. most: how many are kept.
 */
export function actor(make, size, [wide, high, low], paper, { rim = 1.5, most = 70 } = {}) {
  const kept = new Map();
  const [w, h] = [Math.ceil(size * wide * 2) + 4, Math.ceil(size * (high + low)) + 4];
  const [x0, y0] = [w / 2, Math.ceil(size * high) + 2];
  /** Its picture, and its shadow's, which is a quarter of that size: { lit, dark }. */
  const sheet = (how) => {
    const key = Object.values(how).join();
    let it = kept.get(key);
    if (!it) {
      const parts = make(how);
      it = {
        lit: paper(w, h, (ctx) => drawFolk(ctx, parts, x0, y0, size, { rim })),
        dark: paper(Math.ceil(w / 4), Math.ceil(h / 4), (ctx) => drawFolk(ctx, parts, x0 / 4, y0 / 4, size / 4, { shadow: SHADOW })), // prettier-ignore
      };
      if (kept.size >= most) kept.delete(kept.keys().next().value);
      kept.set(key, it);
    }
    return it;
  };
  return {
    /** Draw it, its feet at (x, y). flip: the other way round. */
    draw(ctx, how, x, y, flip = false) {
      const { lit } = sheet(how);
      if (!flip) return ctx.drawImage(lit, Math.round(x - x0), Math.round(y - y0));
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y - y0));
      ctx.scale(-1, 1);
      ctx.drawImage(lit, -x0, 0);
      ctx.restore();
    },
    /** Draw its shadow, k times as big as it is. */
    shade(ctx, how, x, y, k, flip = false) {
      const { dark } = sheet(how);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(flip ? -k : k, k);
      ctx.drawImage(dark, -x0, -y0, w, h);
      ctx.restore();
    },
  };
}
export const SHADOW = '#2c0634'; // the colour of their shadows on the silk

/** A colour that runs from one point to another, for a part (made for the canvas that it's drawn on). */
const run =
  (x0, y0, x1, y1, ...list) =>
  (ctx) => {
    // (the colours, evenly spread)
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    list.forEach((c, n) => g.addColorStop(n / (list.length - 1), c));
    return g;
  };
/** ...and one from a middle outwards, q away. */
const round =
  (x, y, q, ...list) =>
  (ctx) => {
    // (the same)
    const g = ctx.createRadialGradient(x, y, 0, x, y, q);
    list.forEach((c, n) => g.addColorStop(n / (list.length - 1), c));
    return g;
  };
/** A line through points, for what's drawn with a stroke: a smile, a closed eye. */
function line(points) {
  const p = new Path2D();
  p.moveTo(...points[0]);
  p.quadraticCurveTo(...points[1], ...points[2]);
  return p;
}
const inside = { inside: true }; // (part of a face: not in its shadow, and with no light round it)

// ---------------- the young elephant ----------------
const HIDE = ['#a88aa6', '#85688c', '#5f4670', '#432f58'];
/**
 * The young elephant, its head to the left, 1 high. trunk: -1 (hanging) to 1 (high up, over its head); curl: how far its end is curled (0 to 1); ear: how far its
 * ear is out (-1 to 1); step: how far it is in a step (0 to 1, and round again; null: it stands); blink: 0 or 1; happy: does it laugh? dust: colours of powder that
 * it has on it (0 to 1).
 */
export function calf({
  trunk = -1,
  curl = 0.3,
  ear = 0,
  tail = 0,
  step = null,
  blink = 0,
  happy = false,
  dust = 0,
}) {
  const up = eased(clamp((trunk + 1) / 2));
  const bob = step == null ? 0 : Math.sin(step * TAU * 2) * 0.008;
  /** A leg: where it's fixed, and how far on it is in its step. near: is it on our side? */
  const leg = (x, when, near) => {
    const s = step == null ? 0 : Math.sin((step + when) * TAU);
    const lift = step == null ? 0 : Math.max(0, Math.cos((step + when) * TAU)) * 0.05;
    const foot = [x - s * 0.07, -0.07 - lift];
    const list = near ? run(x - 0.1, 0, x + 0.1, 0, HIDE[1], HIDE[2], HIDE[2]) : HIDE[3];
    return [
      [limb([[x, -0.42], [x, -0.3], [foot[0] * 0.5 + x * 0.5, -0.2], foot], near ? 0.095 : 0.085, 0.08), list], // prettier-ignore
      [oval(foot[0] - 0.01, foot[1] + 0.045, 0.092, 0.035), near ? HIDE[2] : HIDE[3]],
      // (its nails)
      ...(near ? [-0.06, 0, 0.055].map((a) => [oval(foot[0] + a - 0.02, foot[1] + 0.05, 0.018, 0.016), '#d6b8c4', inside]) : []), // prettier-ignore
    ];
  };
  const [hx, hy] = [-0.33, -0.7 + bob - up * 0.02];
  // its trunk: where it bends, hanging down or held up
  const bends = [
    [hx - 0.13, hy + 0.06],
    [partway(hx - 0.25, hx - 0.33, up), partway(hy + 0.2, hy + 0.14, up)],
    [partway(hx - 0.25 - curl * 0.02, hx - 0.52, up), partway(hy + 0.42, hy - 0.04, up)],
    [partway(hx - 0.16 - curl * 0.2, hx - 0.38, up), partway(hy + 0.5 - curl * 0.06, hy - 0.42, up)],
  ];
  const wing = 1 + ear * 0.16;
  return [
    // its far side
    ...leg(-0.14, 0.5, false),
    ...leg(0.34, 0, false),
    [limb([[0.52, -0.62 + bob], [0.6, -0.56], [0.6 + tail * 0.04, -0.42], [0.62 + tail * 0.07, -0.3]], 0.022, 0.012), HIDE[2]], // prettier-ignore
    [oval(0.625 + tail * 0.075, -0.275, 0.02, 0.045, -0.02 * tail), '#33204a'],
    [oval(hx + 0.14, hy + 0.02, 0.13 * wing, 0.2, 0.03), HIDE[3]],
    // its body
    [
      blob([[-0.34, -0.5 + bob], [-0.24, -0.78 + bob], [0.02, -0.88 + bob], [0.34, -0.84 + bob], [0.56, -0.66 + bob], [0.57, -0.42 + bob], [0.34, -0.28 + bob], [0.02, -0.26 + bob], [-0.24, -0.32 + bob]]), // prettier-ignore
      run(0, -0.9, 0, -0.24, HIDE[0], HIDE[1], HIDE[2], HIDE[3]),
    ],
    ...leg(0.44, 0.5, true),
    ...leg(-0.04, 0, true),
    // (powder, where it was hit)
    ...(dust ? [[oval(0.14, -0.7 + bob, 0.24, 0.14, 0.02), round(0.14, -0.7, 0.22, `rgba(255, 92, 180, ${0.85 * dust})`, `rgba(255, 92, 180, ${0.6 * dust})`, 'rgba(255, 92, 180, 0)'), inside], [oval(0.4, -0.58 + bob, 0.16, 0.12), round(0.4, -0.58, 0.14, `rgba(255, 190, 70, ${0.85 * dust})`, 'rgba(255, 190, 70, 0)'), inside]] : []), // prettier-ignore
    // its head, and its trunk
    [blob([[hx - 0.2, hy + 0.1], [hx - 0.17, hy - 0.1], [hx - 0.03, hy - 0.24], [hx + 0.13, hy - 0.2], [hx + 0.22, hy], [hx + 0.14, hy + 0.2], [hx - 0.06, hy + 0.23]]), round(hx - 0.02, hy - 0.08, 0.34, HIDE[0], HIDE[1], HIDE[2])], // prettier-ignore
    [limb([bends[0], bends[1], bends[2], bends[3]], 0.088, 0.036), run(hx - 0.4, 0, hx, 0, HIDE[2], HIDE[1])], // prettier-ignore
    // (its mouth: shut, or open wide)
    ...(happy
      ? [[blob([[hx - 0.13, hy + 0.13], [hx + 0.03, hy + 0.17], [hx + 0.05, hy + 0.27], [hx - 0.05, hy + 0.36], [hx - 0.14, hy + 0.3]]), HIDE[2]], [blob([[hx - 0.12, hy + 0.15], [hx + 0.01, hy + 0.19], [hx + 0.01, hy + 0.26], [hx - 0.05, hy + 0.31], [hx - 0.115, hy + 0.27]]), '#d9567c', inside]] // prettier-ignore
      : [[blob([[hx - 0.12, hy + 0.13], [hx, hy + 0.19], [hx + 0.02, hy + 0.25], [hx - 0.06, hy + 0.275], [hx - 0.13, hy + 0.23]]), HIDE[2]]]), // prettier-ignore
    ...[0.3, 0.45, 0.6, 0.75].map((t) => {
      // (creases across its trunk)
      const u = 1 - t;
      const at = [0, 1].map((k) => u ** 3 * bends[0][k] + 3 * u * u * t * bends[1][k] + 3 * u * t * t * bends[2][k] + t ** 3 * bends[3][k]); // prettier-ignore
      const on = [0, 1].map((k) => u * u * (bends[1][k] - bends[0][k]) + 2 * u * t * (bends[2][k] - bends[1][k]) + t * t * (bends[3][k] - bends[2][k])); // prettier-ignore
      const q = (partway(0.088, 0.036, t) * 0.8) / Math.hypot(...on);
      return [line([[at[0] - on[1] * q, at[1] + on[0] * q], [at[0] + on[0] * 0.02, at[1] + on[1] * 0.02], [at[0] + on[1] * q, at[1] - on[0] * q]]), 'rgba(60, 36, 84, 0.34)', { line: 0.009, inside: true }]; // prettier-ignore
    }),
    // its ear
    [blob([[hx + 0.02, hy - 0.16], [hx + 0.16 * wing, hy - 0.24], [hx + 0.34 * wing, hy - 0.12], [hx + 0.33 * wing, hy + 0.1], [hx + 0.2 * wing, hy + 0.27], [hx + 0.09, hy + 0.2], [hx + 0.02, hy + 0.04]]), run(hx, 0, hx + 0.34 * wing, 0, HIDE[1], HIDE[0])], // prettier-ignore
    [blob([[hx + 0.07, hy - 0.1], [hx + 0.17 * wing, hy - 0.17], [hx + 0.28 * wing, hy - 0.08], [hx + 0.27 * wing, hy + 0.08], [hx + 0.18 * wing, hy + 0.19], [hx + 0.1, hy + 0.12]]), 'rgba(226, 130, 160, 0.42)', inside], // prettier-ignore
    // its eye, and a blush
    ...(blink || happy
      ? [[line([[hx - 0.115, hy - 0.005], [hx - 0.08, hy + (happy ? -0.05 : 0.02)], [hx - 0.045, hy - 0.005]]), '#21142f', { line: 0.016, inside: true }]] // prettier-ignore
      : [[oval(hx - 0.08, hy - 0.01, 0.026, 0.032), '#21142f', inside], [oval(hx - 0.09, hy - 0.022, 0.009, 0.01), '#ffffff', inside], [line([[hx - 0.1, hy - 0.05], [hx - 0.07, hy - 0.062], [hx - 0.045, hy - 0.04]]), '#21142f', { line: 0.01, inside: true }]]), // prettier-ignore
    [oval(hx - 0.06, hy + 0.08, 0.045, 0.028), 'rgba(255, 130, 150, 0.45)', inside],
    // marigolds round its neck
    ...Array.from({ length: 9 }, (_, n) => {
      const a = (n / 8) * 2.5 - 0.35;
      return [oval(hx + 0.17 + Math.sin(a) * 0.1 - 0.02, hy - 0.2 + n * 0.062 + Math.sin(a) * 0.02, 0.04, 0.038), n % 2 ? '#ffb02e' : '#f4801f']; // prettier-ignore
    }),
  ];
}

// ---------------- cats ----------------
const COATS = {
  ginger: {
    top: '#ffb45e',
    main: '#e07a3a',
    deep: '#9a3f3c',
    belly: '#ffe3bd',
    stripe: 'rgba(150, 52, 40, 0.55)',
  },
  plum: {
    top: '#9a7ba0',
    main: '#5d4068',
    deep: '#3a2348',
    belly: '#f2dcd8',
    stripe: 'rgba(40, 18, 56, 0.45)',
  },
};
/** A cat's head, turned to us, its middle at (x, y). look: where its eyes look (-1 to 1), shut: how far they're shut (0 to 1), wide: are they wide open? */
function catHead(x, y, c, { look = 0, shut = 0, wide = false, dust = 0 }) {
  /** One of its ears: s is its side. */
  const ear = (s) => [
    [blob([[x + s * 0.17, y - 0.02], [x + s * 0.2, y - 0.2], [x + s * 0.17, y - 0.31], [x + s * 0.05, y - 0.15]]), c.main], // prettier-ignore
    [blob([[x + s * 0.155, y - 0.08], [x + s * 0.175, y - 0.2], [x + s * 0.16, y - 0.25], [x + s * 0.09, y - 0.15]]), '#f08a92', inside], // prettier-ignore
  ];
  return [
    ...ear(-1),
    ...ear(1),
    [oval(x, y, 0.215, 0.175), round(x, y - 0.1, 0.3, c.top, c.main, c.main)],
    ...[-0.06, 0, 0.06].map((a) => [line([[x + a, y - 0.155], [x + a * 0.9, y - 0.12], [x + a * 0.7, y - 0.085]]), c.stripe, { line: 0.022, inside: true }]), // prettier-ignore
    [oval(x, y + 0.075, 0.105, 0.075), c.belly, inside],
    // its eyes: shut, or open
    ...(shut > 0.5
      ? [-1, 1].map((s) => [line([[x + s * 0.13, y - 0.005], [x + s * 0.09, y + 0.03], [x + s * 0.05, y - 0.005]]), '#2a1534', { line: 0.018, inside: true }]) // prettier-ignore
      : [-1, 1].flatMap((s) => [[oval(x + s * 0.092, y - 0.005, wide ? 0.05 : 0.042, wide ? 0.055 : 0.044), '#fff6c8', inside], [oval(x + s * 0.092 + look * 0.014, y - 0.003, wide ? 0.02 : 0.024, wide ? 0.026 : 0.038), '#2a1534', inside]])), // prettier-ignore
    [
      blob([
        [x - 0.022, y + 0.04],
        [x + 0.022, y + 0.04],
        [x, y + 0.066],
      ]),
      '#e0647a',
      inside,
    ],
    ...[-1, 1].map((s) => [line([[x, y + 0.068], [x + s * 0.02, y + 0.108], [x + s * 0.046, y + 0.084]]), '#8a4450', { line: 0.011, inside: true }]), // prettier-ignore
    ...(dust ? [[oval(x + 0.05, y - 0.08, 0.14, 0.09), round(x + 0.05, y - 0.08, 0.13, `rgba(255, 96, 184, ${dust * 0.9})`, 'rgba(255, 96, 184, 0)'), inside]] : []), // prettier-ignore
  ];
}
/** A cat that walks to the right. step: how far it is in its step (0 to 1, and round again); tail: -1 to 1. Its feet are on the line under it. */
export function catWalks({ step = 0, tail = 0, coat = 'ginger', look = 0, blink = 0 }) {
  const c = COATS[coat];
  const bob = Math.sin(step * TAU * 2) * 0.012;
  /** A leg, fixed at (x, y): its foot goes back along the ground, and then through the air to the front. bend: which way its knee goes. */
  const leg = (x, y, when, near, bend) => {
    const s = (step + when) % 1;
    const on = s < 0.6;
    const t = on ? s / 0.6 : (s - 0.6) / 0.4;
    const fx = x + 0.13 * (on ? 1 - 2 * t : 2 * eased(t) - 1);
    const fy = -0.035 - (on ? 0 : Math.sin(t * Math.PI) * 0.09);
    return [
      limb([[x, y], [x + bend, y * 0.66], [partway(x, fx, 0.6) + bend * 0.8, y * 0.3 + fy * 0.5], [fx, fy]], near ? 0.07 : 0.06, 0.034), // prettier-ignore
      near ? run(0, y, 0, 0, c.main, c.main, c.belly) : c.deep,
    ];
  };
  return [
    leg(0.34, -0.5, 0.5, false, -0.03),
    leg(-0.34, -0.5, 0.25, false, 0.05),
    [limb([[-0.5, -0.62 + bob], [-0.78, -0.6], [-0.86 + tail * 0.03, -0.9], [-0.7 + tail * 0.1, -1.14]], 0.05, 0.036), run(0, -0.6, 0, -1.15, c.main, c.main, c.deep)], // prettier-ignore
    [
      blob([[-0.58, -0.58 + bob], [-0.46, -0.76 + bob], [-0.1, -0.71 + bob], [0.3, -0.76 + bob], [0.55, -0.66 + bob], [0.5, -0.44 + bob], [0.1, -0.37 + bob], [-0.3, -0.42 + bob], [-0.52, -0.42 + bob]]), // prettier-ignore
      run(0, -0.76, 0, -0.38, c.top, c.main, c.main, c.belly),
    ],
    ...[-0.34, -0.2, -0.06, 0.08, 0.22].map((x) => [line([[x, -0.725 + bob], [x + 0.03, -0.64 + bob], [x + 0.01, -0.55 + bob]]), c.stripe, { line: 0.035, inside: true }]), // prettier-ignore
    leg(-0.42, -0.5, 0.75, true, 0.06),
    leg(0.42, -0.5, 0, true, -0.04),
    ...catHead(0.62, -0.8 + bob, c, { look, shut: blink }),
  ];
}
/** A cat that sits, its front to us. tail: -1 to 1; shut: are its eyes shut (0 to 1)? wide: is it startled? dust: powder on it (0 to 1). */
export function catSits({ tail = 0, coat = 'plum', look = 0, shut = 0, wide = false, dust = 0, puff = 0 }) {
  const c = COATS[coat];
  const fat = 0.045 + puff * 0.045;
  return [
    [limb([[0.16, -0.08], [0.42, -0.02], [0.52 + tail * 0.03, -0.16], [0.44 + tail * 0.1, -0.36 - puff * 0.3]], fat, fat * 0.8), run(0.1, 0, 0.5, 0, c.main, c.deep)], // prettier-ignore
    [blob([[-0.25, -0.08], [-0.25, -0.34], [-0.13, -0.6], [0.13, -0.6], [0.25, -0.34], [0.25, -0.08], [0.1, 0.02], [-0.1, 0.02]]), run(0, -0.6, 0, 0, c.top, c.main, c.deep)], // prettier-ignore
    [
      blob([
        [-0.1, -0.56],
        [0.1, -0.56],
        [0.1, -0.3],
        [0, -0.16],
        [-0.1, -0.3],
      ]),
      c.belly,
      inside,
    ],
    ...[-1, 1].map((s) => [limb([[s * 0.075, -0.36], [s * 0.09, -0.24], [s * 0.085, -0.12], [s * 0.085, -0.035]], 0.055, 0.045), run(0, -0.36, 0, 0, c.main, c.belly), inside]), // prettier-ignore
    ...[-1, 1].map((s) => [oval(s * 0.095, -0.025, 0.065, 0.04), c.belly]),
    ...(dust ? [[oval(-0.1, -0.4, 0.16, 0.14), round(-0.1, -0.4, 0.15, `rgba(255, 184, 66, ${dust * 0.9})`, 'rgba(255, 184, 66, 0)'), inside]] : []), // prettier-ignore
    ...catHead(0, -0.74, c, { look, shut, wide, dust }),
  ];
}

// ---------------- parakeets ----------------
const LEAF = ['#c6f07a', '#6cc24e', '#2f8a4c', '#175a44'];
/** A parakeet on its perch, looking to the left, its feet at (0, 0). turn: how far its head is turned (-1 to 1); nod: 0 to 1; blink: 0 or 1. */
export function parakeetSits({ turn = 0, nod = 0, blink = 0 }) {
  const [hx, hy] = [-0.13 - nod * 0.06 + turn * 0.02, -0.82 + nod * 0.08];
  return [
    [limb([[0.1, -0.22], [0.2, 0.1], [0.26, 0.4], [0.3, 0.78]], 0.07, 0.018), run(0, -0.2, 0, 0.8, LEAF[2], LEAF[2], '#2c8f9a')], // prettier-ignore
    [blob([[-0.24, -0.5], [-0.2, -0.78], [0.02, -0.86], [0.18, -0.6], [0.2, -0.3], [0.1, -0.08], [-0.1, -0.08]]), run(-0.24, 0, 0.2, 0, LEAF[0], LEAF[1], LEAF[2])], // prettier-ignore
    [blob([[0.0, -0.68], [0.16, -0.66], [0.26, -0.36], [0.24, 0.06], [0.1, -0.1], [0.02, -0.36]]), run(0, -0.7, 0.1, 0.05, LEAF[1], LEAF[2], LEAF[3]), inside], // prettier-ignore
    [oval(hx, hy, 0.185, 0.175), round(hx - 0.05, hy - 0.06, 0.24, LEAF[0], LEAF[1])],
    [line([[hx - 0.16, hy + 0.1], [hx + 0.02, hy + 0.2], [hx + 0.17, hy + 0.05]]), '#f0709a', { line: 0.04, inside: true }], // prettier-ignore
    [blob([[hx - 0.15, hy - 0.07], [hx - 0.29, hy - 0.02], [hx - 0.27, hy + 0.1], [hx - 0.2, hy + 0.06], [hx - 0.13, hy + 0.06]]), '#e8404e'], // prettier-ignore
    [oval(hx - 0.05, hy - 0.03, 0.04, 0.042), '#ffe9b0', inside],
    [oval(hx - 0.053, hy - 0.03, blink ? 0.035 : 0.022, blink ? 0.008 : 0.026), '#2a1534', inside],
    ...[-0.06, 0.05].map((x) => [oval(x, 0.0, 0.03, 0.035), '#d98a86']),
  ];
}
/** A parakeet that flies to the left. flap: where its wings are (-1: down, 1: up). */
export function parakeetFlies({ flap = 0 }) {
  const tip = -flap * 0.72;
  return [
    [
      blob([
        [0.02, -0.06],
        [0.24, -0.04],
        [0.42, tip * 0.8 - 0.1],
        [0.3, tip - 0.05],
        [0.08, tip * 0.6 - 0.1],
      ]),
      LEAF[3],
    ],
    [limb([[0.24, 0.02], [0.5, 0.05], [0.72, 0.07], [0.98, 0.06 + flap * 0.04]], 0.07, 0.016), run(0.2, 0, 1, 0, LEAF[1], LEAF[2], '#2c8f9a')], // prettier-ignore
    [blob([[-0.34, 0], [-0.18, -0.13], [0.12, -0.12], [0.34, 0.01], [0.12, 0.13], [-0.18, 0.12]]), run(0, -0.13, 0, 0.13, LEAF[1], LEAF[0], LEAF[1])], // prettier-ignore
    [oval(-0.36, -0.04, 0.135, 0.125), round(-0.4, -0.08, 0.18, LEAF[0], LEAF[1])],
    [
      line([
        [-0.29, -0.15],
        [-0.22, -0.02],
        [-0.28, 0.09],
      ]),
      '#f0709a',
      { line: 0.035, inside: true },
    ],
    [
      blob([
        [-0.46, -0.1],
        [-0.57, -0.04],
        [-0.54, 0.04],
        [-0.46, 0.02],
      ]),
      '#e8404e',
    ],
    [oval(-0.4, -0.06, 0.02, 0.024), '#2a1534', inside],
    [blob([[-0.12, -0.05], [0.14, -0.04], [0.34, tip * 0.75], [0.2, tip], [-0.04, tip * 0.66]]), run(0, 0, 0.2, tip, LEAF[1], LEAF[2], LEAF[3])], // prettier-ignore
  ];
}
