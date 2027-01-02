/*! Castle, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A castle on a hill by day, as a computer game from around 2000 might have
// shown it: a river with a bridge and ducks, a cottage, a windmill, sheep and
// waving flags. It's a 3D scene of a few thousand triangles, painted a few
// hundred dots across by a small renderer in this file.
//
// To use it in a project of your own, copy this file and castle.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="castle.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, cottageAlone } from './castle.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = cottageAlone(200); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, castleAlone, windmill, cottageAlone,
// sheepAlone, bridge, tree, pine, hay, flag, cloudySky, fireworkShow, ducks.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. (Put on a page, it's painted and then played: see <castle-view> below.) */
export const background = (W, H) =>
  `<div class="castle castle-scene" style="width:${fx(W)}px;height:${fx(H)}px">${view('scene', W, H, clamp(Math.round(H / LINES), 2, 8))}</div>`;

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. Night falls,
 * lights come on in the windows, the gate opens, and fireworks go up behind the
 * castle.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  return place.querySelector('castle-view')?.celebrate() ?? false;
}

const WIN_MS = 4000;

/** Does the device, or the page, ask for less motion? */
const still = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches || !!document.querySelector('.reduce-motion');

// ---------------- one thing at a time ----------------

/** The castle, `size` px across, its flags waving. Like the other things here, it turns slowly. */
export const castleAlone = (size) => model('castle', size);
/** The windmill, `size` px across. */
export const windmill = (size) => model('windmill', size);
/** The cottage with smoke coming from its chimney, `size` px across. */
export const cottageAlone = (size) => model('cottage', size);
/** A sheep, `size` px across, eating grass. */
export const sheepAlone = (size) => model('sheep', size);
/** The bridge over a bit of the river, `size` px across. */
export const bridge = (size) => model('bridge', size);
/** A round tree, `size` px high. */
export const tree = (size) => model('tree', size);
/** A pine, `size` px high. */
export const pine = (size) => model('pine', size);
/** Bales of hay by a fence, `size` px across. */
export const hay = (size) => model('hay', size);
/** A flag on its pole, `size` px high. */
export const flag = (size) => model('flag', size);
/** Clouds and birds crossing the sky, filling a box of `w` x `h` px. */
export const cloudySky = (w, h) => filling('clouds', w, h);
/** Fireworks at dusk, over and over, filling a box of `w` x `h` px. */
export const fireworkShow = (w, h) => filling('fireworks', w, h);
/** A duck and her two ducklings swimming to and fro, filling a box of `w` x `h` px. */
export const ducks = (w, h) => filling('ducks', w, h);

// ---------------- how they're drawn ----------------

const TAU = Math.PI * 2;

/** Up from 0 to 1 between a and b, and down again between c and d (seconds of a win). */
const swell = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));

/** A colour (a "r,g,b") at opacity a. */
const ink = (c, a = 1) => `rgba(${c},${a})`;

/** The sky, in bands: from `top` down to `low` (each [r, g, b]) at `depth` of the way down. */
function sky(ctx, w, h, top, low, depth) {
  for (let y = 0; y < h; y++) {
    const t = Math.min(1, Math.floor((y / h / depth) * 22) / 22);
    ctx.fillStyle = ink(top.map((v, i) => Math.round(v + (low[i] - v) * t)));
    ctx.fillRect(0, y, w, 1);
  }
}

/** A little flying thing (a bird, a bat): two wings, up or down. */
function wings(ctx, x, y, up, c) {
  ctx.fillStyle = c;
  ctx.fillRect(x, y, 1, 1);
  const d = up ? -1 : 1;
  for (const side of [-1, 1]) {
    ctx.fillRect(x + side, y, 1, 1);
    ctx.fillRect(x + side * 2, y + d, 1, 1);
    ctx.fillRect(x + side * 3, y + d * (up ? 2 : 1), 1, 1);
  }
}

/** The clouds' places on a picture w dots wide and h high: [how far along, how high, how fast (dots a second), which one] each. */
function cloudPlaces(r, w, h) {
  const [cw] = cloudSize(h);
  const places = [];
  for (let i = 0; i < 3 + Math.round(w / 110); i++)
    places.push([r() * (w + cw), h * between(r, 0.015, 0.2), between(r, 0.8, 2.2), i % CLOUDS]);
  return places.sort((a, b) => a[2] - b[2]); // (the slow ones are further off)
}

/** The clouds, t seconds on. pic: their picture (see clouds()). */
function drawClouds(ctx, pic, places, w, h, t) {
  const [cw, ch] = cloudSize(h);
  for (const [x, y, speed, i] of places) {
    const at = Math.floor((x + t * speed) % (w + cw)) - cw;
    ctx.drawImage(pic, i * cw, 0, cw, ch, at, Math.round(y), cw, ch);
  }
}

/** Now and then, three birds crossing the sky. */
function drawBirds(ctx, w, h, t) {
  const bt = (t % 26) - 8;
  if (bt <= 0 || bt >= 12) return;
  for (let i = 0; i < 3; i++) {
    const x = Math.round((bt / 12) * (w + 40) - 20 - i * 7);
    const y = Math.round(h * 0.13 + Math.sin(bt * 0.9 + i) * 3 + (i % 2) * 4);
    wings(ctx, x, y, Math.floor(t * 6 + i) % 2 === 0, '#4a5568');
  }
}

const COLOURS = ['255,214,92', '255,110,96', '126,214,255', '178,255,140', '255,150,230', '255,255,255'];

/** A show of fireworks for a picture w by h dots: when each goes off, and its place, size, colours and sparks. */
function fireworks(r, w, h) {
  const bursts = [];
  for (let i = 0; i < 11; i++) {
    const sparks = []; // [the way each flies, how far (0-1)]: a ring, and a smaller one inside it
    for (let k = 0; k < 36; k++) {
      const outer = k < 22;
      const n = outer ? 22 : 14;
      sparks.push([(k / n) * TAU + r() * 0.16, outer ? between(r, 0.88, 1) : between(r, 0.45, 0.6)]);
    }
    bursts.push({
      at: 0.5 + i * 0.26,
      x: w * (0.5 + (i % 2 ? 1 : -1) * between(r, 0.04, 0.4)),
      y: h * between(r, 0.06, 0.25),
      size: h * between(r, 0.075, 0.125),
      colour: COLOURS[i % COLOURS.length],
      inner: COLOURS[(i + 2) % COLOURS.length],
      sparks,
    });
  }
  return bursts;
}

/**
 * Draw such a show (`bursts`, from fireworks()) as it is t seconds into it. horizon: the height
 * that each rocket comes up from.
 */
function drawFireworks(ctx, bursts, h, horizon, t) {
  for (const b of bursts) {
    const age = t - b.at;
    if (age < -0.45 || age > 1.15) continue;
    if (age < 0) {
      // on its way up
      const up = 1 + age / 0.45;
      ctx.fillStyle = ink('255,236,170');
      ctx.fillRect(Math.round(b.x), Math.round(horizon + (b.y - horizon) * up), 1, 3);
      continue;
    }
    const fade = 1 - Math.max(0, (age - 0.4) / 0.75);
    b.sparks.forEach(([a, reach], k) => {
      // the spark, with two fainter ones where it was a moment ago
      for (const [ago, bright] of [
        [0.09, 0.3],
        [0.045, 0.55],
        [0, 1],
      ]) {
        const then = Math.max(0, age - ago);
        const far = 1 - (1 - Math.min(1, then / 0.7)) ** 3;
        const x = b.x + Math.cos(a) * b.size * reach * far;
        const y = b.y + Math.sin(a) * b.size * reach * far + then * then * h * 0.025;
        const size = ago || age > 0.75 ? 1 : 2;
        ctx.fillStyle = ink(age < 0.12 ? '255,255,255' : k < 22 ? b.colour : b.inner, fade * bright);
        ctx.fillRect(Math.round(x), Math.round(y), size, size);
      }
    });
  }
}

/** Smoke from a chimney whose top is at (x, y). h: how high the picture is (the smoke goes by that). */
function drawSmoke(ctx, x, y, h, t) {
  for (let i = 0; i < 6; i++) {
    const age = (t / 5 + i / 6) % 1;
    const size = 1 + Math.floor(age * 3.4);
    const at = x + age * h * 0.035 + Math.sin(age * 7 + i) * 1.2;
    ctx.fillStyle = ink('240,240,240', 0.62 * (1 - age));
    ctx.fillRect(Math.round(at - size / 2), Math.round(y - age * h * 0.07), size, size);
  }
}

/** Castle: clouds and birds, a river, flags, a windmill, sheep; a win opens the gate, and fireworks go up at dusk. */
function castlePlay(w, h, { scene, cam }, [, , clouds]) {
  const air = sketch(w, h, (ctx) => sky(ctx, w, h, [104, 158, 214], [214, 230, 232], 0.44));
  // the sky at dusk, for a win's fireworks
  const night = sketch(w, h, (ctx) => sky(ctx, w, h, [18, 18, 62], [128, 76, 126], 0.44));
  const r = seeded(12);
  const drift = cloudPlaces(r, w, h);
  const bursts = fireworks(r, w, h);
  const chimney = cam.spot(scene.spots.chimney);
  const windows = scene.spots.windows.map((p) => cam.spot(p));
  const gate = cam.spot(scene.spots.gate);
  let dark = 0; // how dark a win has made it (set by behind, used by the rest)
  const pond = cam.spot(scene.spots.swim(0.5)); // where the ducks were painted
  /** How far duck i has got: [0 to 1 of the way along, is it going right?]. The ducklings follow the first. */
  const duckAt = (i, t) => {
    const u = ((t - i * 3.2) / 40 + 1.2) % 1;
    const way = u < 0.5 ? u * 2 : 2 - u * 2;
    return [way * way * (3 - 2 * way), u < 0.5];
  };
  return {
    /** The sky, its clouds and birds; for a win, dusk and fireworks. */
    behind(ctx, t, win) {
      dark = win == null ? 0 : swell(win, 0, 0.5, 3.4, 4);
      ctx.drawImage(air, 0, 0);
      drawClouds(ctx, clouds, drift, w, h, t);
      if (!dark) return drawBirds(ctx, w, h, t);
      ctx.globalAlpha = dark * 0.9;
      ctx.drawImage(night, 0, 0);
      ctx.globalAlpha = 1;
      drawFireworks(ctx, bursts, h, h * 0.34, win);
    },
    // the land at dusk: a dark blue over everything but the sky
    tint: () => (dark ? ink('22,20,74', 0.6 * dark) : null),
    /** The river, the ducks, the sails, the flags, the gate and the sheep. */
    frame(name, t, win) {
      if (name === 'river') return Math.floor(t * 4);
      if (name.startsWith('duck')) {
        const i = +name.at(-1);
        return (Math.floor(t * 3 + i * 1.5) % 4) + (duckAt(i, t)[1] ? 0 : 4);
      }
      if (name === 'sails') return Math.floor(t * 6);
      if (name.startsWith('flag')) return Math.floor(t * 8);
      if (name === 'gate') return win == null ? 0 : Math.round(swell(win, 0.2, 1.2, 3.3, 3.9) * 6);
      // a sheep: its head down in the grass most of the time, up now and then
      const s = (t * 0.11 + name.at(-1) * 0.31) % 1;
      return s < 0.7 ? 2 : s < 0.72 || s > 0.98 ? 1 : 0;
    },
    /** The ducks swim along the river. */
    shift(name, t) {
      if (!name.startsWith('duck')) return null;
      const [x, y] = cam.spot(scene.spots.swim(duckAt(+name.at(-1), t)[0]));
      return [Math.round(x - pond[0]), Math.round(y - pond[1])];
    },
    /** Smoke; for a win, light in the windows and the gate. */
    over(ctx, t, win) {
      if (dark) {
        // lights in the windows, and light from the open gate falling on the road
        for (const [x, y, , one] of windows) {
          const s = Math.max(1, Math.round(one * 0.4));
          ctx.fillStyle = ink('255,214,120', dark);
          ctx.fillRect(Math.round(x - s / 2), Math.round(y - s), s, s * 2);
        }
        const open = swell(win, 0.2, 1.2, 3.3, 3.9);
        const [x, y, , one] = gate;
        const wide = Math.round(one * 1.55);
        const tall = Math.round(one * 2.5 * open);
        const left = Math.round(x - wide / 2);
        ctx.fillStyle = ink('255,206,110', 0.92);
        ctx.fillRect(left, Math.round(y) - tall, wide, tall);
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = ink('255,196,96', open * (0.34 - i * 0.075));
          ctx.fillRect(left - i, Math.round(y) + i * 2, wide + i * 2, 2);
        }
      }
      drawSmoke(ctx, chimney[0], chimney[1], h, t); // from the cottage's chimney
    },
  };
}

/**
 * Draws a scene from its pictures (still: what never moves; sheet: the frames
 * of what does; plan: from layout(); play: how it's played, as above). Returns
 * draw(ctx, t, win), which draws it all for the time t.
 */
function sceneDrawer(w, h, plan, play, still, sheet) {
  let stage = null; // a second canvas, for a tinted scene (made for the first win)
  let stageCtx = null;
  /** The scene and its moving parts, on `to`. */
  const drawScene = (to, t, win) => {
    to.drawImage(still, 0, 0);
    for (const p of plan.parts) {
      const k = play.frame(p.name, t, win);
      if (k < 0) continue;
      const [x, y] = frameAt(p, k % p.n);
      const [dx, dy] = play.shift(p.name, t) ?? [0, 0];
      to.drawImage(sheet, x, y, p.w, p.h, p.x + dx, p.y + dy, p.w, p.h);
    }
  };
  return (ctx, t, win) => {
    play.behind(ctx, t, win);
    const tint = play.tint?.();
    if (!tint) {
      drawScene(ctx, t, win);
    } else {
      // drawn apart and tinted there, so the sky behind it isn't
      stage ??= sketch(w, h, (to) => (stageCtx = to));
      stageCtx.globalCompositeOperation = 'source-over';
      stageCtx.clearRect(0, 0, w, h);
      drawScene(stageCtx, t, win);
      stageCtx.globalCompositeOperation = 'source-atop';
      stageCtx.fillStyle = tint;
      stageCtx.fillRect(0, 0, w, h);
      ctx.drawImage(stage, 0, 0);
    }
    play.over(ctx, t, win);
  };
}

/** From b to a. */
function minus(a, b) {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

/** The direction square to both a and b. */
function cross(a, b) {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

/** How far along b a goes (times b's length): 0 when they're square to each other. */
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** The same direction, one unit long. */
function unit(a) {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
}

/** A colour as [red, green, blue], 0 to 1. */
function rgb(c) {
  return typeof c === 'string' ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255) : c;
}

/** The colour `t` of the way (0-1) from a to b. */
const blend = (a, b, t) => {
  const from = rgb(a);
  const to = rgb(b);
  return from.map((v, i) => v + (to[i] - v) * t);
};

/** A colour made lighter (k over 1) or darker (under 1). */
function shade(c, k) {
  return rgb(c).map((v) => v * k);
}

/** v kept between a and b. */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** 0 below a, 1 above b, and an easy curve between them. */
const ease = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Smooth, cloudy random numbers over a plane: noise(x, z) is 0 to 1, the same for the same seed. */
function cloudy(seed) {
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
class Shapes {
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
function camera({ eye, at, tall }, w, h) {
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
const blank = (w, h) => ({
  w,
  h,
  dots: new Uint8ClampedArray(w * h * 4),
  far: new Float32Array(w * h).fill(1e9),
});

const NEAR = 0.3;

const SHADES = 26;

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
function paint(shapes, cam, light, pic, onto = null, left = 0, top = 0) {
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

const LINES = 280;

/** A new canvas w by h dots, and something drawn on it: draw(ctx). */
function sketch(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'));
  return c;
}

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

const STONE = { light: '#bdb7a8', mid: '#a8a294', dark: '#8a8578' };

const CASTLE_AT = [0, 3.3, 33];

const RIVER_Z = 13;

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

const CLOUDS = 4;

/** The size of one cloud's space on their picture, for a scene h dots high. */
const cloudSize = (h) => [Math.round(h * 0.27), Math.round(h * 0.1)];

/** The clouds' picture: heaps of white boulders, seen from the side. */
function clouds(h) {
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

const SHEET_W = 2048;

/**
 * A scene for a picture w by h dots: the scene (see the top of this file), its
 * camera, and for each of its parts that can be seen, where its frames are:
 *   x, y, w, h   its place on the picture
 *   cols, top    its frames' place on the sheet: `cols` to a row, from `top` down
 * sheet is the sheet's size.
 */
function layout(kind, w, h) {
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
const frameAt = (p, k) => [(k % p.cols) * p.w, p.top + Math.floor(k / p.cols) * p.h];

// ---------------- what there is to show ----------------

const SCENES = { castle }; // (what layout() can lay out)
// the light the models are shown in
const DAYLIGHT = {
  ambient: [0.5, 0.52, 0.58],
  sun: { from: [-0.55, 0.75, -0.55], colour: [0.72, 0.68, 0.59] },
};

/** A round piece of grass on its earth, q from its middle to its edge, for a model to stand on. */
function lawn(s, q) {
  const n = 18;
  const patch = seeded(2);
  /** A point of its edge, k of 18 round it, at the height y. */
  const at = (k, y, w = 1) => [Math.cos((k / n) * TAU) * q * w, y, Math.sin((k / n) * TAU) * q * w];
  for (let k = 0; k < n; k++) {
    s.tri([0, 0, 0], at(k + 1, 0), at(k, 0), blend('#6f9a3a', '#8aa646', patch()));
    s.quad(
      at(k, 0),
      at(k + 1, 0),
      at(k + 1, -q * 0.1, 0.96),
      at(k, -q * 0.1, 0.96),
      k % 2 ? '#8a6a43' : '#7a5b39'
    );
  }
}

/** Water, as tiles (q long and half as wide) that brighten and darken: from (x0, z0) to (x1, z1) at the height y, picture k of 8. */
function water(s, x0, z0, x1, z1, y, k, q = 1) {
  const patches = cloudy(8);
  for (let x = x0; x < x1; x += q)
    for (let z = z0; z < z1; z += q / 2) {
      const t = 0.5 + 0.5 * Math.sin((patches((x * 0.9) / q + 50, (z * 1.8) / q + 50) * 2.5 + k / 8) * TAU);
      s.quad(
        [x, y, z],
        [x, y, z + q / 2],
        [x + q, y, z + q / 2],
        [x + q, y, z],
        t > 0.985 ? '#d6eef5' : blend('#2f6f9e', '#5fa6c6', t)
      );
    }
}

/** How the ducks' water is looked at, on a picture w by h dots (more of it on one that's higher than it's wide): the camera, and how far off its top edge is. */
function duckView(w, h) {
  const tall = 0.25 * Math.max(1, (1.2 * h) / w);
  return [
    camera({ eye: [0, 8, -6.5], at: [0, 0, 0], tall }, w, h),
    8 / Math.tan(Math.atan2(8, 6.5) - Math.atan(tall)) - 6.5,
  ];
}

const SHOWS = {
  scene: wholeScene('castle', castlePlay, (h) => [clouds(h)]),
  castle: turning([5.4, 10], DAYLIGHT, (s, k) => {
    lawn(s, 9.6);
    castleWalls(s);
    gateBars(s, 0);
    FLAGS.forEach((_, i) => castleFlag(s, i, (k % 8) * 0.75));
  }),
  windmill: turning([3.1, 4.5], DAYLIGHT, (s, k) => {
    lawn(s, 3);
    mill(s);
    millSails(s, (k / 8) * (Math.PI / 2));
  }),
  cottage: turning(
    [1.75, 2.9],
    DAYLIGHT,
    (s) => {
      lawn(s, 2.7);
      cottage(s);
    },
    (ctx, spot, t, h) => {
      const [x, y] = spot([1.1, 4.1, 0.3]);
      drawSmoke(ctx, x, y, h * 1.6, t);
    }
  ),
  sheep: turning([0.55, 1.05], DAYLIGHT, (s, k) => {
    lawn(s, 1.05);
    sheep(s, seeded(5));
    sheepHead(s, [0, 1, 2, 2, 2, 2, 1, 0][k >> 3]);
  }),
  bridge: turning([0.4, 4.6], DAYLIGHT, (s, k) => {
    water(s, -3, -4.5, 3, 4.5, -0.55, k % 8);
    for (const z of [-4, 4]) s.box(0, -1, z, 6, 1, 2, '#6f9a3a', { cols: 0 });
    stoneBridge(s);
  }),
  tree: turning([1.9, 2.5], DAYLIGHT, (s) => {
    lawn(s, 1.6);
    roundTree(s, seeded(5), '#5d8a2f');
  }),
  pine: turning([1.9, 2.5], DAYLIGHT, (s) => {
    lawn(s, 1.6);
    pineTree(s);
  }),
  hay: turning([0.55, 1.75], DAYLIGHT, (s) => {
    lawn(s, 1.75);
    for (const [x, y, z, turn] of [
      [-0.5, 0, -0.35, 0.2],
      [0.72, 0, -0.45, 1.1],
      [0.05, 0.75, -0.4, 0.5],
    ]) {
      s.push(x, y, z, { turn });
      hayBale(s);
      s.pop();
    }
    for (const x of [-1.2, 0, 1.2]) s.box(x, 0, 0.75, 0.16, 1.15, 0.16, '#7a5733');
    for (const y of [0.35, 0.75]) s.box(0, y, 0.72, 2.5, 0.13, 0.09, '#8d6840');
  }),
  flag: turning([1.5, 1.95], DAYLIGHT, (s, k) => {
    lawn(s, 1.1);
    s.drum(0, 0, 0, 0.06, 0.05, 3, 6, '#6b5a3c');
    s.drum(0, 3, 0, 0.1, 0, 0.18, 6, '#e6b52e');
    s.push(-FLAGS[0][0], 3 - FLAGS[0][1], -FLAGS[0][2]);
    castleFlag(s, 0, (k % 8) * 0.75);
    s.pop();
  }),
  clouds: {
    /** The clouds, a good size for a place this wide. */
    paint: (w, h) => [clouds(Math.max(h, w))],
    /** They drift over the whole of it, with birds now and then. */
    play(w, h, pics) {
      const pic = canvasOf(pics[0]);
      const high = Math.max(h, w); // (what the clouds' size goes by)
      const air = sketch(w, h, (ctx) => sky(ctx, w, h, [104, 158, 214], [214, 230, 232], 1));
      const r = seeded(7);
      const places = cloudPlaces(r, w, high).map(([x, , speed, i], k, { length }) => [
        x,
        h * (0.04 + (0.78 * (k + r() * 0.6)) / length),
        speed * 1.6,
        i,
      ]);
      return (ctx, t) => {
        ctx.drawImage(air, 0, 0);
        drawClouds(ctx, pic, places, w, high, t);
        drawBirds(ctx, w, h, t + 7);
      };
    },
  },
  fireworks: {
    /** One show after another, each half over as the next begins, above a dark hill. */
    play(w, h) {
      const high = Math.max(h, w * 0.9); // (what their size goes by)
      const night = sketch(w, h, (ctx) => sky(ctx, w, h, [18, 18, 62], [128, 76, 126], 1));
      const hill = sketch(w, h, (ctx) => {
        ctx.fillStyle = '#1a1838';
        for (let x = 0; x < w; x++)
          ctx.fillRect(
            x,
            Math.round(h * (0.93 - 0.05 * Math.sin((x / w) * 4 + 0.6)) - (x % 7 < 3 ? 1 : 0)),
            1,
            h
          );
      });
      const shows = [21, 22].map((seed) => fireworks(seeded(seed), w, high));
      const low = h * 0.3 - high * 0.12; // (they go off about here)
      return (ctx, t) => {
        ctx.drawImage(night, 0, 0);
        shows.forEach((show, i) => {
          ctx.save();
          ctx.translate(0, Math.round(low + (h > w ? h * 0.3 * i : 0)));
          drawFireworks(ctx, show, high, h, (t + i * 2) % 4);
          ctx.restore();
        });
        ctx.drawImage(hill, 0, 0);
      };
    },
  },
  ducks: {
    /** The water, 8 pictures of it, and then the duck and a duckling: 4 pictures of each going right, and 4 going left. */
    *paint(w, h) {
      const [cam, end] = duckView(w, h);
      const reach = Math.ceil(cam.wide * (end + 7));
      for (let k = 0; k < 8; k++) {
        const s = new Shapes();
        water(s, -reach, -6, reach, end + 1, 0, k, 0.5);
        yield paint(s, cam, DAYLIGHT, blank(w, h));
      }
      const q = Math.ceil(cam.spot([0, 0, 0])[3] * 1.3); // (a picture this many dots each way from the duck)
      for (const little of [false, true])
        for (let k = 0; k < 8; k++) {
          const s = new Shapes();
          s.push(0, 0, 0, { turn: k < 4 ? -0.1 : Math.PI + 0.1 });
          duck(s, k % 4, little);
          s.pop();
          yield paint(
            s,
            cam,
            DAYLIGHT,
            blank(q * 2, q * 2),
            null,
            Math.round(w / 2) - q,
            Math.round(h / 2) - q
          );
        }
    },
    /** They swim across and back, the ducklings after their mother. */
    play(w, h, pics) {
      const all = pics.map(canvasOf);
      const [cam] = duckView(w, h);
      const one = cam.spot([0, 0, 0])[3]; // (how many dots a unit is)
      const far = Math.max(1.5, w / 2 / one - 1.6);
      const [middle, high] = cam.spot([0, 0, 0]);
      const secs = 10 + far * 5; // there and back
      return (ctx, t) => {
        ctx.drawImage(all[Math.floor(t * 4) % 8], 0, 0);
        for (const i of [2, 1, 0]) {
          const u = ((t - i * (secs / (far * 4.4))) / secs + 0.3 + 10) % 1;
          const way = u < 0.5 ? u * 2 : 2 - u * 2;
          const x = (way * way * (3 - 2 * way) * 2 - 1) * far;
          const pic = all[8 + (i ? 8 : 0) + (u < 0.5 ? 0 : 4) + (Math.floor(t * 3 + i * 1.5) % 4)];
          ctx.drawImage(
            pic,
            Math.round(middle + x * one - pic.width / 2),
            Math.round(high - pic.height / 2 + (i % 2) * one * 0.12)
          );
        }
      };
    },
  },
};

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
/** A random number from a to b. */
const between = (r, a, b) => a + r() * (b - a);

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="castle ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- showing them ----------------
// Every picture here is painted by the code above, a few hundred dots across at most, and shown
// big. That's done once, in a worker (a thread of its own, running this same file), so the page
// never waits for it. An element of this file's own, <castle-view>, then plays it for as long as it's
// on a page: a dozen times a second it puts together the pictures that were painted, and draws
// smoke, sparks and the like dot by dot. It rests while it's out of sight.

/** The HTML for something in SHOWS, `w` x `h` px, each of its dots `dot` px big. */
function view(what, w, h, dot) {
  const [across, down] = [Math.ceil(w / dot), Math.ceil(h / dot)];
  return `<castle-view data-shows="${what}" data-across="${across}" data-down="${down}" data-place="${fx(w)} ${fx(h)} ${dot}" style="left:${fx((w - across * dot) / 2)}px;width:${across * dot}px;height:${down * dot}px"></castle-view>`;
}
/** One thing from the scene, `size` px across. */
const model = (what, size) => box(size, size, view(what, size, size, clamp(Math.round(size / 90), 2, 6)));
/** Something that fills a box of `w` x `h` px. */
const filling = (what, w, h) => box(w, h, view(what, w, h, clamp(Math.round(h / LINES), 2, 8)), 'castle-cut');

/** A painted picture, as a canvas. */
const canvasOf = ({ w, h, dots }) => sketch(w, h, (ctx) => ctx.putImageData(new ImageData(dots, w, h), 0, 0));

/**
 * For SHOWS: a whole scene. kind: its name for layout(); playing: how it's played (see "how each
 * scene is played" above); more(h): the other pictures it's played with, if any.
 */
function wholeScene(kind, playing, more = () => []) {
  return {
    /** What never moves, every frame of what does, and the others. */
    *paint(w, h) {
      const { scene, cam, parts } = layout(kind, w, h);
      const still = new Shapes();
      scene.draw(still, cam);
      const base = paint(still, cam, scene.light, blank(w, h));
      yield base;
      for (const p of parts)
        for (let k = 0; k < p.n; k++) {
          const s = new Shapes();
          p.part.draw(s, k);
          yield paint(s, cam, scene.light, blank(p.w, p.h), p.part.free ? null : base, p.x, p.y);
        }
      yield* more(h);
    },
    /** Puts the frames on one sheet, and plays them. */
    play(w, h, pics) {
      const plan = layout(kind, w, h);
      let i = 1;
      const sheet = sketch(plan.sheet.w, plan.sheet.h, (ctx) => {
        for (const p of plan.parts)
          for (let k = 0; k < p.n; k++) {
            const { dots, w: pw, h: ph } = pics[i++];
            ctx.putImageData(new ImageData(dots, pw, ph), ...frameAt(p, k));
          }
      });
      const still = canvasOf(pics[0]);
      const others = pics.slice(i).map(canvasOf);
      return sceneDrawer(w, h, plan, playing(w, h, plan, [still, sheet, ...others]), still, sheet);
    },
  };
}

const TURNS = 64; // pictures of something as it turns all the way round
const AROUND = 9; // seconds that takes
/**
 * For SHOWS: a thing that turns slowly all the way round. look: [the height of its middle, how far it
 * reaches from there]; draw(s, k): draws it about (0, 0, 0), on picture k of the 64; over(ctx, spot,
 * t, h, win): what's drawn over it dot by dot (left out: nothing), where spot(point) says where a
 * point of it is.
 */
function turning([up, reach], light, draw, over) {
  /** How it's looked at: from in front, a little above. */
  const look = (w, h) =>
    camera({ eye: [0, up + reach * 2.4, -reach * 5.5], at: [0, up, 0], tall: 0.175 }, w, h);
  return {
    /** Its pictures. */
    *paint(w, h) {
      for (let k = 0; k < TURNS; k++) {
        const s = new Shapes();
        s.push(0, 0, 0, { turn: (k / TURNS) * TAU });
        draw(s, k);
        s.pop();
        yield paint(s, look(w, h), light, blank(w, h));
      }
    },
    /** Shows them one after another (all on one canvas, 8 to a row). */
    play(w, h, pics) {
      const sheet = sketch(w * 8, (h * TURNS) / 8, (ctx) =>
        pics.forEach(({ dots }, k) => ctx.putImageData(new ImageData(dots, w, h), (k % 8) * w, (k >> 3) * h))
      );
      const cam = look(w, h);
      return (ctx, t, win) => {
        const k = Math.floor((t / AROUND) * TURNS) % TURNS;
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(sheet, (k % 8) * w, (k >> 3) * h, w, h, 0, 0, w, h);
        const [c, n] = [Math.cos((k / TURNS) * TAU), Math.sin((k / TURNS) * TAU)];
        over?.(ctx, ([x, y, z]) => cam.spot([x * c + z * n, y, z * c - x * n]), t, h, win);
      };
    },
  };
}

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

if (typeof customElements !== 'undefined' && !customElements.get('castle-view'))
  customElements.define(
    'castle-view',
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
          this.classList.add('castle-on');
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
export const paper = 'linear-gradient(#8fbce2, #d9e8e2)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'castle', name: { en: 'Castle', es: 'Castillo' }, draw: (s) => castleAlone(s) },
  { id: 'windmill', name: { en: 'Windmill', es: 'Molino de viento' }, draw: (s) => windmill(s) },
  { id: 'ducks', name: { en: 'Ducks', es: 'Patos' }, fills: true, wide: true, draw: (w, h) => ducks(w, h) },
  { id: 'cottage', name: { en: 'Cottage', es: 'Cabaña' }, draw: (s) => cottageAlone(s) },
  { id: 'sheep', name: { en: 'Sheep', es: 'Oveja' }, draw: (s) => sheepAlone(s) },
  {
    id: 'clouds',
    name: { en: 'Clouds and birds', es: 'Nubes y pájaros' },
    fills: true,
    wide: true,
    draw: (w, h) => cloudySky(w, h),
  },
  { id: 'bridge', name: { en: 'Bridge', es: 'Puente' }, draw: (s) => bridge(s) },
  { id: 'tree', name: { en: 'Tree', es: 'Árbol' }, draw: (s) => tree(s) },
  {
    id: 'fireworks',
    name: { en: 'Fireworks', es: 'Fuegos artificiales' },
    fills: true,
    wide: true,
    draw: (w, h) => fireworkShow(w, h),
  },
  { id: 'hay', name: { en: 'Hay and fence', es: 'Heno y valla' }, draw: (s) => hay(s) },
  { id: 'pine', name: { en: 'Pine', es: 'Pino' }, draw: (s) => pine(s) },
  { id: 'flag', name: { en: 'Flag', es: 'Bandera' }, draw: (s) => flag(s) },
];
