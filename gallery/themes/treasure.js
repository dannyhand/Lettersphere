/*! Treasure, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A dragon asleep on its gold in a moonlit cave, as a computer game from around
// 2000 might have shown it, with a chest, a crown, a sword and a mouse that
// runs off with a coin now and then. It's a 3D scene of a few thousand
// triangles, painted a few hundred dots across by a small renderer in this
// file.
//
// To use it in a project of your own, copy this file and treasure.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="treasure.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, chestAlone } from './treasure.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = chestAlone(200); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, dragonAlone, dragonTurning, chestAlone,
// crownAlone, swordAlone, gobletAlone, brazierAlone, mouseAlone, coin, jewels,
// moonlight, rainingCoins.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. (Put on a page, it's painted and then played: see <treasure-view> below.) */
export const background = (W, H) =>
  `<div class="treasure treasure-scene" style="width:${fx(W)}px;height:${fx(H)}px">${view('scene', W, H, clamp(Math.round(H / LINES), 2, 8))}</div>`;

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The dragon wakes,
 * opens its wings and breathes fire, while coins and gems rain down on the
 * heap.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  return place.querySelector('treasure-view')?.celebrate() ?? false;
}

const WIN_MS = 4000;

/** Does the device, or the page, ask for less motion? */
const still = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches || !!document.querySelector('.reduce-motion');

// ---------------- one thing at a time ----------------

/** The dragon asleep on its heap, `size` px across. Its own win: it wakes, and breathes fire. */
export const dragonAlone = (size) => model('dragon', size);
/** The dragon from every side, `size` px across. Like the things below, it turns slowly. */
export const dragonTurning = (size) => model('dragonRound', size);
/** The chest of gold, `size` px across. Its own win: coins jump out of it. */
export const chestAlone = (size) => model('chest', size);
/** The crown, `size` px across. */
export const crownAlone = (size) => model('crown', size);
/** The sword in its heap of gold, `size` px high. */
export const swordAlone = (size) => model('sword', size);
/** The goblet of wine, `size` px high. */
export const gobletAlone = (size) => model('goblet', size);
/** The brazier, burning, `size` px high. */
export const brazierAlone = (size) => model('brazier', size);
/** The mouse running off with a coin, `size` px across. */
export const mouseAlone = (size) => model('mouse', size);
/** A gold coin spinning on its edge, `size` px across. */
export const coin = (size) => model('coin', size);
/** Four jewels, `size` px across. */
export const jewels = (size) => model('jewels', size);
/** The moon and stars, with bats now and then, filling a box of `w` x `h` px. */
export const moonlight = (w, h) => filling('moonlight', w, h);
/** Coins and gems raining down on a heap of gold, filling a box of `w` x `h` px. */
export const rainingCoins = (w, h) => filling('coins', w, h);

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

/** A plus-shaped sparkle, `t` (0-1) of the way through its life. c: its red, green and blue. */
function sparkle(ctx, x, y, t, c = '255,255,255') {
  const big = t > 0.25 && t < 0.7;
  ctx.fillStyle = ink(c);
  ctx.fillRect(x, y, 1, 1);
  if (!big) return;
  ctx.fillStyle = ink(c, 0.75);
  ctx.fillRect(x - 1, y, 3, 1);
  ctx.fillRect(x, y - 1, 1, 3);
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

/** The night sky with its moon ([x, y, how big]): the sky comes `low` of the way down a picture w by h dots. */
const moonlitSky = (w, h, [x, y, R], low) =>
  sketch(w, h, (ctx) => {
    sky(ctx, w, h, [16, 24, 60], [66, 86, 156], low);
    /** A round spot of colour. */
    const disc = (cx, cy, q, c) => {
      ctx.fillStyle = c;
      for (let dy = -Math.floor(q); dy <= q; dy++) {
        const half = Math.round(Math.sqrt(q * q - dy * dy));
        ctx.fillRect(Math.round(cx) - half, Math.round(cy) + dy, half * 2 + 1, 1);
      }
    };
    // the moon's glow in three steps, the moon, and the marks on it
    for (const k of [2.7, 2.1, 1.55]) disc(x, y, R * k, 'rgba(150,172,226,.13)');
    disc(x, y, R, '#f6f0d6');
    disc(x - R * 0.3, y + R * 0.25, R * 0.24, '#dcd6bb');
    disc(x + R * 0.38, y - R * 0.3, R * 0.17, '#e4dec4');
    disc(x + R * 0.2, y + R * 0.55, R * 0.12, '#e4dec4');
  });

/** The stars round that moon: [x, y, when it twinkles] each. */
function starPlaces(r, w, h, moon, low) {
  const stars = [];
  for (let i = 0; i < Math.round((w * h) / 620); i++) {
    const [x, y] = [Math.floor(r() * w), Math.floor(r() * h * low)];
    if (Math.hypot(x - moon[0], y - moon[1]) > moon[2] * 1.6) stars.push([x, y, r()]);
  }
  return stars;
}

/** The stars, twinkling. */
function drawStars(ctx, stars, t) {
  for (const [x, y, k] of stars) {
    const lit = Math.sin(t * (0.7 + k) + k * 40);
    ctx.fillStyle = ink('255,255,255', lit > 0.75 ? 1 : lit > -0.4 ? 0.62 : 0.3);
    ctx.fillRect(x, y, 1, 1);
  }
}

/** Now and then, two bats crossing in front of the moon. */
function drawBats(ctx, w, h, moon, t) {
  const bt = (t % 21) - 6;
  if (bt <= 0 || bt >= 7) return;
  for (let i = 0; i < 2; i++) {
    const x = Math.round(w - (bt / 7) * (w + 30) + i * 11 + 10);
    const y = Math.round(moon[1] + Math.sin(bt * 2.2 + i * 2) * h * 0.02 + i * 5);
    wings(ctx, x, y, Math.floor(t * 7 + i) % 2 === 0, '#0d1024');
  }
}

/** A dragon's fire: its sparks leave the mouth one after another: [when, which way (-1 to 1), how fast] each. */
function fireSparks(r) {
  const fire = [];
  for (let i = 0; i < 130; i++)
    fire.push([1.05 + (i / 130) * 1.75, between(r, -1, 1), between(r, 0.75, 1.1)]);
  return fire;
}

/** That fire from a mouth at (x, y), t seconds into a win. h: how high the picture is. */
function drawFire(ctx, fire, [x, y], h, t) {
  for (const [at, aim, speed] of fire) {
    const age = (t - at) / 0.75;
    if (age < 0 || age > 1) continue;
    const far = (1 - (1 - age) ** 1.7) * h * 0.34 * speed;
    const a = -0.66 + aim * 0.24 - age * 0.55; // (it curls upwards)
    const size = Math.round(h * (0.012 + 0.022 * Math.sin(Math.min(1, age * 1.3) * Math.PI * 0.8)));
    const c =
      age < 0.18
        ? '255,246,190'
        : age < 0.4
          ? '255,208,74'
          : age < 0.65
            ? '255,138,36'
            : age < 0.85
              ? '206,62,28'
              : '92,70,82';
    ctx.fillStyle = ink(c, age < 0.8 ? 0.95 : 0.55);
    ctx.fillRect(
      Math.round(x + Math.cos(a) * far - size / 2),
      Math.round(y + Math.sin(a) * far - size / 2),
      size,
      size
    );
  }
}

/** A rain of coins on a picture w by h dots: when each falls, and where, how fast, where it lands and what it is. */
function coinRain(r, w, h) {
  const coins = [];
  for (let i = 0; i < 40 + Math.round(w / 5); i++) {
    const at = 0.9 + r() * 2.1;
    const x = w * r();
    // it falls (fast * seconds + pull * seconds squared) dots from just above the top
    const pull = h * 0.62 * between(r, 0.8, 1.15);
    const fast = h * 0.12;
    const land = Math.round(h * between(r, 0.5, 0.74));
    const secs = (Math.sqrt(fast * fast + 4 * pull * (land + 4)) - fast) / (2 * pull); // ...until it lands
    const gem = r() < 0.86 ? '' : pick(r, ['224,64,58', '58,160,224', '75,196,106']);
    coins.push({ at, x: Math.round(x), pull, fast, land, secs, gem });
  }
  return coins;
}

/** A coin seen from the front, turning, or from its edge; or a gem. */
function drawCoin(ctx, x, y, turn, gem) {
  const half = [2, 1, 0, 1][turn % 4];
  ctx.fillStyle = gem ? ink(gem) : turn % 4 === 2 ? '#d99a1c' : '#f3bd34';
  ctx.fillRect(x - half, y - 2, half * 2 + 1, 5);
  if (half === 2) ctx.fillRect(x - 3, y - 1, 7, 3);
  ctx.fillStyle = gem ? '#ffffff' : '#fff0a8';
  ctx.fillRect(x - half, y - 1, 1, 2);
}

/** That rain, t seconds into a win: each coin turns as it falls, and glints where it lands. */
function drawCoins(ctx, coins, t) {
  coins.forEach(({ at, x, pull, fast, land, secs, gem }, i) => {
    const age = t - at;
    if (age < 0 || age > secs + 0.35) return;
    if (age > secs) sparkle(ctx, x, land, (age - secs) / 0.35, gem || '255,236,150');
    else drawCoin(ctx, x, Math.round(age * (fast + pull * age)) - 4, Math.floor(age * 11) + i, gem);
  });
}

/** Sparks going up from a brazier whose coals are at (x, y); one: how many dots a unit of the scene is there. */
function drawSparks(ctx, [x, y, , one], b, t) {
  for (let i = 0; i < 4; i++) {
    const age = (t * 0.55 + i / 4 + b * 0.13) % 1;
    ctx.fillStyle = ink(age < 0.5 ? '255,200,90' : '240,110,40', 1 - age);
    const sway = Math.sin(age * 6 + i * 2.4) * one * 0.4;
    ctx.fillRect(Math.round(x + sway), Math.round(y - one * (0.8 + age * 2.6)), 1, 1);
  }
}

const BREATH = 4.6;

/** The dragon's breath at time t: how far its chest is out (0-1), and how long since it began to breathe out (seconds). */
const breath = (t) => {
  const s = t % BREATH;
  return [0.5 - 0.5 * Math.cos((s / BREATH) * TAU), s - BREATH / 2];
};

/** The dragon's frame: breathing in its sleep, or waking up (awake: 0 to 1). */
function dragonFrame(t, awake) {
  const k = Math.round(awake * WAKES);
  return k ? BREATHS - 1 + k : Math.round(breath(t)[0] * (BREATHS - 1));
}

/** Two puffs of smoke from its nose (at [x, y]) as it breathes out. h: how high the picture is. */
function drawPuffs(ctx, [x, y], h, t) {
  const since = breath(t)[1];
  for (let i = 0; i < 2; i++) {
    const age = (since - i * 0.45) / 1.7;
    if (age < 0 || age > 1) continue;
    const size = 2 + Math.floor(age * 3);
    ctx.fillStyle = ink('214,210,224', 0.5 * (1 - age));
    ctx.fillRect(Math.round(x + age * h * 0.035), Math.round(y - 2 - age * h * 0.045), size, size);
  }
}

/** Treasure: a night sky with bats, flames, and the dragon breathing in its sleep; a win wakes it, and it breathes fire while coins rain down. */
function treasurePlay(w, h, { scene, cam }) {
  const r = seeded(21);
  const low = 0.44; // how far down the sky shows
  const moon = [w * 0.5, h * (w > h ? 0.16 : 0.225), Math.max(6, Math.round(Math.min(w, h) * 0.072))];
  const air = moonlitSky(w, h, moon, low);
  const stars = starPlaces(r, w, h, moon, low);
  const nose = cam.spot(scene.spots.nose);
  const mouth = cam.spot(scene.spots.mouth);
  const glints = scene.spots.glints.map((p) => cam.spot(p)).filter(([x, y]) => x > 0 && x < w && y < h);
  const braziers = scene.spots.braziers.map((p) => cam.spot(p));
  const fire = fireSparks(r);
  const coins = coinRain(r, w, h);
  const middle = cam.spot(scene.spots.run(0.5)); // where the mouse was painted
  /** How far the mouse has got across the floor, now and then (below 0 or above 1: it isn't there). */
  const mouseAt = (t) => ((t % 24) - 9) / 5;
  return {
    /** The night sky, its stars and bats. */
    behind(ctx, t, win) {
      ctx.drawImage(air, 0, 0);
      drawStars(ctx, stars, t);
      if (win == null) drawBats(ctx, w, h, moon, t);
    },
    /** The flames, the mouse and the dragon. */
    frame(name, t, win) {
      if (name.startsWith('fire')) return Math.floor(t * 9) + name.at(-1) * 2;
      if (name === 'mouse') return mouseAt(t) < 0 || mouseAt(t) > 1 ? -1 : Math.floor(t * 12);
      return dragonFrame(t, win == null ? 0 : swell(win, 0.15, 0.95, 3.1, 3.9));
    },
    /** The mouse runs across the floor. */
    shift(name, t) {
      if (name !== 'mouse') return null;
      const [x, y] = cam.spot(scene.spots.run(mouseAt(t)));
      return [Math.round(x - middle[0]), Math.round(y - middle[1])];
    },
    /** Smoke, sparks and glints; for a win, the dragon's fire and the coins. */
    over(ctx, t, win) {
      if (win == null) drawPuffs(ctx, nose, h, t);
      braziers.forEach((spot, b) => drawSparks(ctx, spot, b, t));
      glints.forEach(([x, y], i) => {
        const s = (t * 0.33 + i * 0.381966) % 1;
        if (s < 0.1) sparkle(ctx, Math.round(x), Math.round(y), s / 0.1, '255,250,214');
      });
      if (win == null) return;
      // the glow of the fire on the whole cave
      const glow = swell(win, 0.95, 1.5, 2.7, 3.4);
      if (glow) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = ink('255,120,30', 0.13 * glow);
        ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = 'source-over';
      }
      drawFire(ctx, fire, mouth, h, win);
      drawCoins(ctx, coins, win);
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

const DRAGON = { light: '#4fae6c', mid: '#3f8f56', dark: '#347a49', wing: ['#c06a35', '#a95a2c'] };

const HORN = '#e8dfc0';

const GOLD = '#ffd84a';

const GEMS = ['#e0403a', '#3aa0e0', '#4bc46a', '#b06be0'];

const BREATHS = 8;

const WAKES = 7;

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

const SCENES = { treasure }; // (what layout() can lay out)
// the light the models are shown in: a fire's, from the left
const FIRELIGHT = {
  ambient: [0.46, 0.42, 0.5],
  sun: { from: [-0.6, 0.7, -0.6], colour: [0.86, 0.68, 0.46] },
};

/** A round heap of gold, q from its middle to its edge and `high` in the middle, with a few coins and gems on it. */
function goldHeap(s, q, high) {
  const n = 22; // sides
  const rings = 6;
  const bumps = seeded(4);
  const made = [[[0, high, 0]]]; // the points of each ring, from the middle out
  for (let i = 1; i <= rings; i++) {
    const at = i / rings;
    made.push(
      Array.from({ length: n }, (_, k) => {
        const a = (k / n) * TAU;
        const out = q * at * (0.97 + bumps() * 0.06);
        return [
          Math.cos(a) * out,
          high * (1 - at * at) ** 2.1 + (i < rings ? (bumps() - 0.5) * high * 0.12 : 0),
          Math.sin(a) * out,
        ];
      })
    );
  }
  /** One of its many shades of gold. */
  const gold = () => shade(blend('#c8901f', '#f7cd48', bumps()), 0.9 + bumps() * 0.2);
  for (let i = 1; i <= rings; i++)
    for (let k = 0; k < n; k++) {
      const [a, b] = [made[i][k], made[i][(k + 1) % n]];
      if (i === 1) s.tri(made[0][0], b, a, gold());
      else {
        const [c, d] = [made[i - 1][k], made[i - 1][(k + 1) % n]];
        s.tri(a, c, d, gold());
        s.tri(a, d, b, gold());
      }
    }
  for (let i = 0; i < 20; i++) {
    const [x, y, z] = pick(bumps, made[3 + (i % 3)]);
    s.push(x, y + q * 0.01, z, {
      turn: bumps() * 6,
      tip: (bumps() - 0.5) * 0.8,
      roll: (bumps() - 0.5) * 0.8,
      s: q * 0.2,
    });
    if (i % 4) goldCoin(s);
    else jewel(s, bumps, GEMS[(i / 4) % 4]);
    s.pop();
  }
}

/** A round slab of the cave's floor, q from its middle to its edge, for something to stand on. */
const slab = (s, q) =>
  s.drum(0, -q * 0.16, 0, q * 0.94, q, q * 0.16, 14, '#4c4760', {
    top: '#6a6378',
    cols: ['#4c4760', '#423d55'],
  });

/** How the dragon is looked at on its own: from in front, on a picture w by h dots. */
const dragonView = (w, h) => camera({ eye: [0.4, 11, -11], at: [0.4, 3.7, 13], tall: 0.285 }, w, h);

const SHOWS = {
  scene: wholeScene('treasure', treasurePlay),
  dragon: {
    /** The heap with the dragon on it: breathing in its sleep, then waking, as in the scene. */
    *paint(w, h) {
      const cam = dragonView(w, h);
      for (let k = 0; k < BREATHS + WAKES; k++) {
        const s = new Shapes();
        s.push(0.3, 0, 13.2);
        goldHeap(s, 7.4, 3.2);
        s.pop();
        if (k < BREATHS) dragon(s, k / (BREATHS - 1), 0);
        else dragon(s, 0, (k - BREATHS + 1) / WAKES);
        yield paint(s, cam, FIRELIGHT, blank(w, h));
      }
    },
    /** It sleeps; for its win it wakes and breathes fire. */
    play(w, h, pics) {
      const all = pics.map(canvasOf);
      const cam = dragonView(w, h);
      const nose = cam.spot(dragon(new Shapes(), 0, 0).nose);
      const mouth = cam.spot(dragon(new Shapes(), 0, 1).mouth);
      const fire = fireSparks(seeded(21));
      return (ctx, t, win) => {
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(all[dragonFrame(t, win == null ? 0 : swell(win, 0.15, 0.95, 3.1, 3.9))], 0, 0);
        if (win == null) drawPuffs(ctx, nose, h * 1.6, t);
        else drawFire(ctx, fire, mouth, h * 1.15, win);
      };
    },
  },
  dragonRound: turning([2.9, 7.2], FIRELIGHT, (s, k) => {
    goldHeap(s, 7.4, 3.2);
    s.push(-0.3, 0, -13.2);
    dragon(s, 0.5 - 0.5 * Math.cos((k / 32) * TAU), 0);
    s.pop();
  }),
  chest: turning(
    [0.75, 1.75],
    FIRELIGHT,
    (s) => {
      slab(s, 1.75);
      chest(s, seeded(31));
    },
    (ctx, spot, t, h, win) => {
      if (win == null) return;
      // its own win: coins jump out of it and fall round about
      const [x, y] = spot([0, 1.1, 0]);
      const r = seeded(17);
      for (let i = 0; i < 34; i++) {
        const [at, way, up, gem] = [0.1 + i * 0.075, between(r, -1, 1), between(r, 1.15, 1.75), r()];
        const age = win - at;
        if (age < 0 || age > 1.5) continue;
        const high = y - h * (up * age - 1.35 * age * age);
        if (high < h)
          drawCoin(
            ctx,
            Math.round(x + way * h * 0.42 * age),
            Math.round(high),
            Math.floor(age * 11) + i,
            gem < 0.8 ? '' : pick(r, ['224,64,58', '58,160,224', '75,196,106'])
          );
      }
    }
  ),
  crown: turning([0.42, 0.98], FIRELIGHT, (s) => {
    slab(s, 0.95);
    crown(s, seeded(31));
  }),
  sword: turning([1.5, 1.95], FIRELIGHT, (s) => {
    goldHeap(s, 1.5, 0.6);
    s.push(0, 0.15, 0, { roll: -0.16 });
    sword(s, seeded(31));
    s.pop();
  }),
  goblet: turning([0.42, 0.72], FIRELIGHT, (s) => {
    slab(s, 0.6);
    goblet(s);
  }),
  brazier: turning(
    [2, 2.4],
    { ambient: [0.5, 0.44, 0.48], sun: { from: [0, 1, -0.7], colour: [0.75, 0.5, 0.28] } },
    (s, k) => {
      slab(s, 1.5);
      brazier(s);
      // (its flames always face us)
      s.push(0, 0, 0, { turn: (-k / TURNS) * TAU });
      flames(s, 0, k % 6);
      s.pop();
    },
    (ctx, spot, t) => drawSparks(ctx, spot([0, 2.9, 0]), 0, t)
  ),
  mouse: turning([0.28, 0.98], FIRELIGHT, (s, k) => {
    slab(s, 0.95);
    mouse(s, k % 4);
  }),
  coin: turning([0, 0.36], FIRELIGHT, (s) => {
    s.push(0, 0, -0.04, { tip: Math.PI / 2 });
    s.drum(0, 0, 0, 0.3, 0.3, 0.08, 16, '#e3ac30', { top: '#ffd84a' });
    s.drum(0, 0.08, 0, 0.23, 0.23, 0.012, 16, '#c8901f', { top: '#f3c63f' });
    s.pop();
    // a star on each side
    for (const side of [-1, 1])
      for (let i = 0; i < 5; i++) {
        /** A point of it, q from its middle, `a` fifths of the way round. */
        const at = (q, a) => [Math.sin((a / 5) * TAU) * q, Math.cos((a / 5) * TAU) * q, side * 0.06];
        s.tri(at(0.17, i), at(0.07, i + 0.5), at(0.07, i - 0.5), '#fff0a8');
        s.tri(at(0, 0), at(0.07, i + 0.5), at(0.07, i - 0.5), '#ffe27a');
      }
  }),
  jewels: turning([0.42, 0.92], FIRELIGHT, (s) => {
    slab(s, 0.9);
    GEMS.forEach((c, i) => {
      s.push(Math.cos((i / 4) * TAU) * 0.45, 0.24, Math.sin((i / 4) * TAU) * 0.45, { s: 1.7 });
      s.drum(0, -0.14, 0, 0.02, 0.2, 0.2, 7, c, { cols: [c, shade(c, 0.8), shade(c, 1.12)] });
      s.drum(0, 0.06, 0, 0.2, 0.11, 0.08, 7, c, { cols: [shade(c, 1.2), c], top: shade(c, 1.45) });
      s.pop();
    });
  }),
  moonlight: {
    /** A big moon, stars, and bats one flight after another. */
    play(w, h) {
      const moon = [Math.round(w * 0.5), Math.round(h * 0.42), Math.round(Math.min(w, h) * 0.17)];
      const air = moonlitSky(w, h, moon, 1);
      const stars = starPlaces(seeded(21), w, h, moon, 1);
      return (ctx, t) => {
        ctx.drawImage(air, 0, 0);
        drawStars(ctx, stars, t);
        drawBats(ctx, w, h, moon, ((t * 1.2) % 13) + 6);
      };
    },
  },
  coins: {
    /** A heap of gold, and the rain of a win over it again and again, each half over as the next begins. */
    play(w, h) {
      const r = seeded(8);
      const cave = sketch(w, h, (ctx) => {
        sky(ctx, w, h, [23, 19, 40], [58, 46, 74], 1);
        for (let x = 0; x < w; x++) {
          const top = h * (0.72 - 0.16 * Math.cos((x / w - 0.5) * Math.PI)) + Math.sin(x * 0.9) * 0.8;
          for (let y = Math.round(top); y < h; y++) {
            const lit = 1 - ((y - top) / h) * 1.1;
            ctx.fillStyle = `rgb(${shade(blend('#b57d18', '#ffd552', r()), Math.max(0.45, lit)).map((v) => Math.round(Math.min(1, v) * 255))})`;
            ctx.fillRect(x, y, 1 + (r() < 0.5 ? 1 : 0), 1);
          }
        }
      });
      const rains = [31, 32].map((seed) => coinRain(seeded(seed), w, h));
      const glints = Array.from({ length: 9 }, (_, i) => [
        Math.round(w * r()),
        Math.round(h * between(r, 0.74, 0.96)),
        i,
      ]);
      return (ctx, t) => {
        ctx.drawImage(cave, 0, 0);
        for (const [x, y, i] of glints) {
          const s = (t * 0.33 + i * 0.381966) % 1;
          if (s < 0.1) sparkle(ctx, x, y, s / 0.1, '255,250,214');
        }
        rains.forEach((coins, i) => drawCoins(ctx, coins, 0.8 + ((t + i * 1.7) % 3.4)));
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
/** One of a list, at random. */
const pick = (r, list) => list[Math.floor(r() * list.length)];

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="treasure ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- showing them ----------------
// Every picture here is painted by the code above, a few hundred dots across at most, and shown
// big. That's done once, in a worker (a thread of its own, running this same file), so the page
// never waits for it. An element of this file's own, <treasure-view>, then plays it for as long as it's
// on a page: a dozen times a second it puts together the pictures that were painted, and draws
// smoke, sparks and the like dot by dot. It rests while it's out of sight.

/** The HTML for something in SHOWS, `w` x `h` px, each of its dots `dot` px big. */
function view(what, w, h, dot) {
  const [across, down] = [Math.ceil(w / dot), Math.ceil(h / dot)];
  return `<treasure-view data-shows="${what}" data-across="${across}" data-down="${down}" data-place="${fx(w)} ${fx(h)} ${dot}" style="left:${fx((w - across * dot) / 2)}px;width:${across * dot}px;height:${down * dot}px"></treasure-view>`;
}
/** One thing from the scene, `size` px across. */
const model = (what, size) => box(size, size, view(what, size, size, clamp(Math.round(size / 90), 2, 6)));
/** Something that fills a box of `w` x `h` px. */
const filling = (what, w, h) =>
  box(w, h, view(what, w, h, clamp(Math.round(h / LINES), 2, 8)), 'treasure-cut');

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

if (typeof customElements !== 'undefined' && !customElements.get('treasure-view'))
  customElements.define(
    'treasure-view',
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
          this.classList.add('treasure-on');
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
export const paper = 'linear-gradient(#3b3353, #1b1730)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'dragon', name: { en: 'Dragon', es: 'Dragón' }, draw: (s) => dragonAlone(s), win },
  { id: 'chest', name: { en: 'Treasure chest', es: 'Cofre del tesoro' }, draw: (s) => chestAlone(s), win },
  {
    id: 'coins',
    name: { en: 'Raining coins', es: 'Lluvia de monedas' },
    fills: true,
    wide: true,
    draw: (w, h) => rainingCoins(w, h),
  },
  { id: 'crown', name: { en: 'Crown', es: 'Corona' }, draw: (s) => crownAlone(s) },
  { id: 'sword', name: { en: 'Sword', es: 'Espada' }, draw: (s) => swordAlone(s) },
  {
    id: 'moonlight',
    name: { en: 'Moon and bats', es: 'Luna y murciélagos' },
    fills: true,
    wide: true,
    draw: (w, h) => moonlight(w, h),
  },
  { id: 'mouse', name: { en: 'Mouse', es: 'Ratón' }, draw: (s) => mouseAlone(s) },
  { id: 'brazier', name: { en: 'Brazier', es: 'Brasero' }, draw: (s) => brazierAlone(s) },
  { id: 'jewels', name: { en: 'Jewels', es: 'Joyas' }, draw: (s) => jewels(s) },
  { id: 'goblet', name: { en: 'Goblet', es: 'Copa' }, draw: (s) => gobletAlone(s) },
  {
    id: 'dragon-round',
    name: { en: 'Dragon all round', es: 'Dragón por todos lados' },
    draw: (s) => dragonTurning(s),
  },
  { id: 'coin', name: { en: 'Gold coin', es: 'Moneda de oro' }, draw: (s) => coin(s) },
];
