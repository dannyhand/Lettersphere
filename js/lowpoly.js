// A very small 3D renderer for Castle's and Treasure's scenes (js/retro-scenes.js), in
// the manner of a computer game from around 2000: solid shapes made of a few
// hundred triangles, one shade to a side, painted a few hundred dots across
// and shown big, so every dot can be seen.
//
//   Shapes   collects the triangles of a scene (boxes, drums, roofs, boulders)
//   camera   where it's looked at from, and where a point in it lands on the picture
//   paint    paints Shapes on a picture, nearest things in front
//
// Points are [x, y, z]: x to the right, y up, z away from the player. Colours
// are "#rrggbb" or [red, green, blue], 0 to 1.
//
// It runs in a worker (js/painting.js), so nothing here may use the page.

// ---------- little sums on points ----------
/** From b to a. */
const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
/** The direction square to both a and b. */
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** How far along b a goes (times b's length): 0 when they're square to each other. */
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** The same direction, one unit long. */
const unit = (a) => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

// ---------- colours and numbers ----------
/** A colour as [red, green, blue], 0 to 1. */
export const rgb = (c) =>
  typeof c === 'string' ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255) : c;
/** The colour `t` of the way (0-1) from a to b. */
export const blend = (a, b, t) => {
  const from = rgb(a);
  const to = rgb(b);
  return from.map((v, i) => v + (to[i] - v) * t);
};
/** A colour made lighter (k over 1) or darker (under 1). */
export const shade = (c, k) => rgb(c).map((v) => v * k);
/** v kept between a and b. */
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** 0 below a, 1 above b, and an easy curve between them. */
export const ease = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Smooth, cloudy random numbers over a plane: noise(x, z) is 0 to 1, the same for the same seed. */
export function cloudy(seed) {
  // a random number for each whole (x, z)
  const at = (x, z) => {
    let n = Math.imul((x * 374761393 + z * 668265263 + seed * 1274126177) | 0, 1103515245);
    n = (n ^ (n >>> 13)) >>> 0;
    return (Math.imul(n, 1274126177) >>> 0) / 4294967296;
  };
  return (x, z) => {
    const i = Math.floor(x);
    const j = Math.floor(z);
    const f = x - i;
    const g = z - j;
    const near = at(i, j) + (at(i + 1, j) - at(i, j)) * f;
    const far = at(i, j + 1) + (at(i + 1, j + 1) - at(i, j + 1)) * f;
    return near + (far - near) * g;
  };
}

/** Join two movements (each three rows of four numbers): b first, then a. */
function join(a, b) {
  const out = [];
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 4; j++)
      out.push(
        a[i * 4] * b[j] + a[i * 4 + 1] * b[4 + j] + a[i * 4 + 2] * b[8 + j] + (j === 3 ? a[i * 4 + 3] : 0)
      );
  return out;
}

/**
 * The triangles of a scene. Every shape is drawn at the place set by push()
 * (a move, turn and size that holds until pop()).
 *
 * `more`, the last argument of most shapes, can have: top (another colour for
 * its top), taper (its top's width as a share of its bottom's), cols (its
 * sides' colours in turn), lit (it shines by itself: how brightly, instead of
 * being lit by the scene's light).
 */
export class Shapes {
  /** An empty scene. */
  constructor() {
    this.list = []; // { v: three points, c: a colour for each (one if they're the same), lit }
    this.here = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]; // the movement in force
    this.kept = []; // the ones to go back to
  }

  /**
   * Until pop(): shapes are moved by x, y, z, sized `s`, and turned about the
   * upright (turn), then tipped (tip: about x, roll: about z).
   */
  push(x = 0, y = 0, z = 0, { turn = 0, s = 1, tip = 0, roll = 0 } = {}) {
    this.kept.push(this.here);
    const c = Math.cos(turn) * s;
    const n = Math.sin(turn) * s;
    let m = join(this.here, [c, 0, n, x, 0, s, 0, y, -n, 0, c, z]);
    if (tip)
      m = join(m, [1, 0, 0, 0, 0, Math.cos(tip), -Math.sin(tip), 0, 0, Math.sin(tip), Math.cos(tip), 0]);
    if (roll)
      m = join(m, [Math.cos(roll), -Math.sin(roll), 0, 0, Math.sin(roll), Math.cos(roll), 0, 0, 0, 0, 1, 0]);
    this.here = m;
    return this;
  }

  /** Back to the place before the last push(). */
  pop() {
    this.here = this.kept.pop();
    return this;
  }

  /** Where a point of a shape is in the scene. */
  place([x, y, z]) {
    const m = this.here;
    return [
      m[0] * x + m[1] * y + m[2] * z + m[3],
      m[4] * x + m[5] * y + m[6] * z + m[7],
      m[8] * x + m[9] * y + m[10] * z + m[11],
    ];
  }

  /**
   * A triangle. col: one colour, or a list of three, one for each corner (they run into each
   * other). lit: it shines by itself, this brightly, instead of being lit by the scene.
   */
  tri(a, b, c, col, { lit = 0 } = {}) {
    const three = Array.isArray(col) && Array.isArray(col[0]);
    this.list.push({ v: [this.place(a), this.place(b), this.place(c)], c: three ? col : [rgb(col)], lit });
  }

  /** A flat shape with four corners, given in order round it. */
  quad(a, b, c, d, col, more) {
    this.tri(a, b, c, col, more);
    this.tri(a, c, d, col, more);
  }

  /** A box standing at height y, its middle at (x, z): w wide, h high, d deep. */
  box(x, y, z, w, h, d, col, more = {}) {
    const k = more.taper ?? 1;
    // the four corners of its floor (size 1) or its top (size k)
    const corners = (size, at) =>
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([i, j]) => [x + (i * w * size) / 2, at, z + (j * d * size) / 2]);
    const low = corners(1, y);
    const high = corners(k, y + h);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      this.quad(low[i], high[i], high[j], low[j], col, more);
    }
    this.quad(high[0], high[3], high[2], high[1], more.top || col, more);
  }

  /**
   * A round tower, barrel or cone with n sides: r0 its radius at the bottom
   * (height y), r1 at the top (0: a point). open: no lid.
   */
  drum(x, y, z, r0, r1, h, n, col, more = {}) {
    // corner k of the ring of this radius and height (half a side round, so a flat side faces the player)
    const at = (r, yy, k) => {
      const a = ((k + 0.5) / n) * Math.PI * 2;
      return [x + Math.cos(a) * r, yy, z + Math.sin(a) * r];
    };
    for (let k = 0; k < n; k++) {
      const side = more.cols ? more.cols[k % more.cols.length] : col;
      const a = at(r0, y, k);
      const b = at(r0, y, k + 1);
      if (r1 <= 0) {
        this.tri(a, [x, y + h, z], b, side, more);
        continue;
      }
      const c = at(r1, y + h, k + 1);
      const d = at(r1, y + h, k);
      this.quad(a, d, c, b, side, more);
      if (!more.open) this.tri([x, y + h, z], c, d, more.top || side, more);
    }
  }

  /** A gabled roof, its ridge running left to right. end: the colour of the walls under its two ends. */
  roof(x, y, z, w, h, d, col, end) {
    const [l, r, f, b] = [x - w / 2, x + w / 2, z - d / 2, z + d / 2];
    this.quad([l, y, f], [l, y + h, z], [r, y + h, z], [r, y, f], col);
    this.quad([r, y, b], [r, y + h, z], [l, y + h, z], [l, y, b], col);
    this.tri([l, y, b], [l, y + h, z], [l, y, f], end);
    this.tri([r, y, f], [r, y + h, z], [r, y, b], end);
  }

  /**
   * A lumpy ball with 32 sides (a boulder, a tree's leaves), rx, ry and rz
   * from its middle to its edge. r: random numbers; lumpy: how uneven it is;
   * vary: how much its sides differ in shade.
   */
  blob(x, y, z, rx, ry, rz, col, r, { lumpy = 0.18, vary = 0 } = {}) {
    const tips = [
      [0, 1, 0],
      [1, 0, 0],
      [0, 0, 1],
      [-1, 0, 0],
      [0, 0, -1],
      [0, -1, 0],
    ];
    const sides = [
      [0, 2, 1],
      [0, 3, 2],
      [0, 4, 3],
      [0, 1, 4],
      [5, 1, 2],
      [5, 2, 3],
      [5, 3, 4],
      [5, 4, 1],
    ];
    const made = new Map(); // each corner once, so the sides that share it still meet
    // a corner pushed out to the ball's surface, and in or out a little more
    const corner = (v) => {
      const key = v.map((n) => n.toFixed(3)).join();
      if (!made.has(key)) {
        const n = unit(v);
        const k = 1 + (r() - 0.5) * 2 * lumpy;
        made.set(key, [x + n[0] * rx * k, y + n[1] * ry * k, z + n[2] * rz * k]);
      }
      return made.get(key);
    };
    // the point halfway along an edge
    const half = (a, b) => a.map((v, i) => (v + b[i]) / 2);
    for (const side of sides) {
      const [a, b, c] = side.map((i) => tips[i]);
      const [ab, bc, ca] = [half(a, b), half(b, c), half(c, a)];
      for (const t of [
        [a, ab, ca],
        [ab, b, bc],
        [ca, bc, c],
        [ab, bc, ca],
      ])
        this.tri(...t.map(corner), vary ? shade(col, 1 + (r() - 0.5) * vary) : col);
    }
  }

  /**
   * A bending tube (a neck, a tail) through `path`: [[point, radius], ...]. Its
   * sides take turns between two colours.
   */
  tube(path, colours, sides = 7) {
    for (let i = 0; i < path.length - 1; i++) {
      const [a, ra] = path[i];
      const [b, rb] = path[i + 1];
      const along = unit(minus(b, a));
      const across = unit([along[2], 0, -along[0]]);
      const up = cross(along, across).map((v) => -v);
      // point k round the tube, at one of its ends
      const at = (o, r, k) => {
        const t = (k / sides) * Math.PI * 2;
        return o.map((v, q) => v + (across[q] * Math.cos(t) + up[q] * Math.sin(t)) * r);
      };
      for (let k = 0; k < sides; k++)
        this.quad(at(a, ra, k), at(b, rb, k), at(b, rb, k + 1), at(a, ra, k + 1), colours[(k + i) % 2]);
    }
  }
}

/**
 * How the scene is looked at: from `eye` towards `at`; `tall` is how much of
 * it fits from the middle of the picture to its top, at a distance of 1. For
 * a picture w by h dots. spot(point) is where a point lands on it: [x, y,
 * how far away, how many dots one unit is there].
 */
export function camera({ eye, at, tall }, w, h) {
  const f = unit(minus(at, eye));
  const r = unit(cross([0, 1, 0], f));
  const u = cross(f, r);
  const k = h / 2 / tall;
  return {
    eye,
    f,
    r,
    u,
    k,
    w,
    h,
    wide: (tall * w) / h, // the same as `tall`, to the side
    /** Where point p lands on the picture. */
    spot(p) {
      const d = minus(p, eye);
      const far = dot(d, f);
      return [w / 2 + (dot(d, r) / far) * k, h / 2 - (dot(d, u) / far) * k, far, k / far];
    },
  };
}

/** An empty picture: its dots' colours (red, green, blue, solid or not) and how far away each is. */
export const blank = (w, h) => ({
  w,
  h,
  dots: new Uint8ClampedArray(w * h * 4),
  far: new Float32Array(w * h).fill(1e9),
});

const NEAR = 0.3; // nothing nearer than this is painted
const SHADES = 26; // shades a colour can have, from black to full: few, as in an old game

/**
 * Paint shapes on a picture. light: {
 *   ambient   [r, g, b], the light everywhere
 *   sun       { from: the way to it, colour: [r, g, b] }, or none
 *   lamps     [{ at, colour: [r, g, b], reach }]
 *   mist      { colour, from, to }: far things fade into it between those distances
 * }
 * With `onto` (a picture of the same view already painted), `pic` is only the
 * part of it whose corner is (left, top): what's nearer on `onto` hides the
 * shapes, and only the shapes are painted.
 */
export function paint(shapes, cam, light, pic, onto = null, left = 0, top = 0) {
  const { eye, f, r, u, k } = cam;
  const { w, h, dots, far } = pic;
  if (onto)
    for (let y = 0; y < h; y++)
      far.set(onto.far.subarray((y + top) * onto.w + left, (y + top) * onto.w + left + w), y * w);
  const sun = light.sun && unit(light.sun.from);
  const mist = light.mist;
  const mistColour = mist && rgb(mist.colour);

  /** The light falling on a point of a side facing `n`. */
  const lightOn = (p, n) => {
    const c = [...light.ambient];
    if (sun) {
      const d = Math.max(0, dot(n, sun));
      for (let i = 0; i < 3; i++) c[i] += d * light.sun.colour[i];
    }
    for (const lamp of light.lamps || []) {
      const v = minus(lamp.at, p);
      const d = Math.hypot(v[0], v[1], v[2]);
      if (d > lamp.reach) continue;
      const a = (1 - d / lamp.reach) ** 2 * (0.35 + (0.65 * Math.max(0, dot(n, v))) / d);
      for (let i = 0; i < 3; i++) c[i] += a * lamp.colour[i];
    }
    return c;
  };

  /**
   * One triangle, its corners [x, y, 1 / distance, r, g, b] (the colours
   * divided by the distance too, so they spread evenly).
   */
  const fill = (a, b, c) => {
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(area) < 1e-6) return;
    const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0])));
    const x1 = Math.min(w - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
    const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1])));
    const y1 = Math.min(h - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
    // how much a corner's share of a dot changes from one dot to the next
    const ax = (b[1] - c[1]) / area;
    const ay = (c[0] - b[0]) / area;
    const bx = (c[1] - a[1]) / area;
    const by = (a[0] - c[0]) / area;
    for (let y = y0; y <= y1; y++) {
      const py = y + 0.5;
      let wa = (x0 + 0.5 - b[0]) * ax + (py - b[1]) * ay;
      let wb = (x0 + 0.5 - c[0]) * bx + (py - c[1]) * by;
      for (let x = x0; x <= x1; x++, wa += ax, wb += bx) {
        const wc = 1 - wa - wb;
        if (wa < 0 || wb < 0 || wc < 0) continue;
        const z = 1 / (wa * a[2] + wb * b[2] + wc * c[2]);
        const i = y * w + x;
        if (z >= far[i]) continue;
        far[i] = z;
        const g = mist ? clamp((z - mist.from) / (mist.to - mist.from)) : 0;
        for (let q = 0; q < 3; q++) {
          let v = (wa * a[3 + q] + wb * b[3 + q] + wc * c[3 + q]) * z;
          if (g) v += (mistColour[q] - v) * g;
          dots[i * 4 + q] = (Math.round(clamp(v) * SHADES) / SHADES) * 255;
        }
        dots[i * 4 + 3] = 255;
      }
    }
  };

  for (const { v, c, lit } of shapes.list) {
    let n = unit(cross(minus(v[1], v[0]), minus(v[2], v[0])));
    const mid = [0, 1, 2].map((i) => (v[0][i] + v[1][i] + v[2][i]) / 3);
    if (dot(n, minus(eye, mid)) < 0) n = n.map((q) => -q); // (every side is lit on the side that's seen)
    const flat = lit ? [lit, lit, lit] : c.length === 1 ? lightOn(mid, n) : null;
    // each corner as the camera sees it: across, up, away, and its colour
    const seen = v.map((p, i) => {
      const d = minus(p, eye);
      const l = flat || lightOn(p, n);
      const own = c[i] || c[0];
      return [dot(d, r), dot(d, u), dot(d, f), own[0] * l[0], own[1] * l[1], own[2] * l[2]];
    });
    // the part of it in front of the camera
    const front = [];
    for (let i = 0; i < 3; i++) {
      const a = seen[i];
      const b = seen[(i + 1) % 3];
      if (a[2] >= NEAR) front.push(a);
      if (a[2] >= NEAR !== b[2] >= NEAR) {
        const t = (NEAR - a[2]) / (b[2] - a[2]);
        front.push(a.map((q, j) => q + (b[j] - q) * t));
      }
    }
    if (front.length < 3) continue;
    const on = front.map((q) => [
      cam.w / 2 + (q[0] / q[2]) * k - left,
      cam.h / 2 - (q[1] / q[2]) * k - top,
      1 / q[2],
      q[3] / q[2],
      q[4] / q[2],
      q[5] / q[2],
    ]);
    for (let i = 1; i < on.length - 1; i++) fill(on[0], on[i], on[i + 1]);
  }
  return pic;
}
