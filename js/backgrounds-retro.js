// The backgrounds of Castle and Treasure: two little scenes that look like a
// computer game from around 2000, a castle by day and a dragon asleep on its
// gold by night.
//
// They aren't made like the other themes' backgrounds. The scenes are 3D
// (js/retro-scenes.js), painted once, off the game's own thread, as small
// pictures (js/painting.js). Here they're put together on one canvas of about
// 140 by 290 dots, shown three times as big (more on a big screen), a dozen
// times a second: the sky, the scene, the frame each moving part has got to,
// then smoke, sparks and glints drawn dot by dot. Drawing that few dots is
// next to no work, and between two pictures the phone has nothing to do.
//
// Everything drawn depends only on the time: nothing is kept from one picture
// to the next, so nothing can pile up or drift.

import { el, fx, seeded, between, pick, pictureOf } from './bg-kit.js';
import { paintPictures } from './painter.js';
import { layout, frameAt, cloudSize, CLOUDS, BREATHS, WAKES } from './retro-scenes.js';
import { Motion } from './motion.js';

const LINES = 280; // about how many dots high the picture is
const TICK = 1000 / 12; // ms between pictures
const WIN_TICK = 1000 / 24; // ...while a win plays
const WIN_SECS = 4;

const TAU = Math.PI * 2;
/** Up from 0 to 1 between a and b, and down again between c and d (seconds of a win). */
const swell = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
/** A colour (a "r,g,b") at opacity a. */
const ink = (c, a = 1) => `rgba(${c},${a})`;

// ---------- the painted pictures ----------
// Kept for the size of window they were made for, so coming back to a theme
// shows it at once: scene -> { key, pics: [scene, frames, clouds] }.
const painted = new Map();

/**
 * Have a scene painted, w by h dots, if it isn't already, and give its
 * pictures to onReady. Returns a function that stops the painting.
 */
function paintScene(scene, w, h, onReady) {
  const key = `${w}x${h}`;
  const kept = painted.get(scene);
  if (kept?.key === key) {
    onReady(kept.pics);
    return () => {};
  }
  const want = scene === 'castle' ? 3 : 2; // (how many pictures js/painting.js makes of it)
  const pics = [];
  let stopped = false;
  const stop = paintPictures('retro', { scene, w, h }, (i, blob) => {
    const url = URL.createObjectURL(blob);
    const img = pictureOf(url);
    // The picture has been read (or can't be), so its address isn't needed any more. Once all of
    // them are here, they're kept, and given to onReady.
    const read = () => {
      URL.revokeObjectURL(url);
      if (stopped) return;
      pics[i] = img;
      if (pics.filter(Boolean).length < want) return;
      painted.set(scene, { key, pics });
      onReady(pics);
    };
    img.decode().then(read, read);
  });
  return () => {
    stopped = true;
    stop();
  };
}

/** A new canvas w by h dots, and something drawn on it: draw(ctx). */
function sketch(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'));
  return c;
}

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

// ---------- things drawn dot by dot ----------
// Each is worked out for one size of picture, then drawn for any moment.

/** The clouds' places on a picture w dots wide and h high: [how far along, how high, how fast (dots a second), which one] each. */
function cloudPlaces(r, w, h) {
  const [cw] = cloudSize(h);
  const places = [];
  for (let i = 0; i < 3 + Math.round(w / 110); i++)
    places.push([r() * (w + cw), h * between(r, 0.015, 0.2), between(r, 0.8, 2.2), i % CLOUDS]);
  return places.sort((a, b) => a[2] - b[2]); // (the slow ones are further off)
}
/** The clouds, t seconds on. pic: their picture (see clouds() in js/retro-scenes.js). */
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

// ---------- how each scene is played ----------
// Each of these is made for one size of picture: (w, h, plan: from layout(),
// pics: the painted pictures) and returns
//   behind(ctx, t, win)    what's behind the scene, sky first
//   frame(name, t, win)    the frame a moving part has got to (-1: it isn't there now)
//   shift(name, t)         how far a part has moved from where it was painted: [x, y] dots, or null
//   tint()                 a colour to lay over the scene but not the sky, or null (may be left out)
//   over(ctx, t, win)      what's in front of it all
// t is the time in seconds; win how far a win effect has got (null: none).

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

const BREATH = 4.6; // seconds a breath of the dragon takes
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
const PLAYS = { castle: castlePlay, treasure: treasurePlay };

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

let playing = null; // the scene on the page: { celebrate() } once it's painted

/**
 * A theme's background (see js/backgrounds.js): a canvas, empty (the theme's
 * own colour) until its scene has been painted. scene: 'castle' or 'treasure'.
 */
function retro(scene) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const size = Math.max(2, Math.min(8, Math.round(H / LINES))); // one dot, in the page's pixels
  const w = Math.ceil(W / size);
  const h = Math.ceil(H / size);
  return {
    html: el(
      'rt-scene',
      { left: `${fx((W - w * size) / 2)}px`, width: `${w * size}px`, height: `${h * size}px` },
      `<canvas width="${w}" height="${h}"></canvas>`
    ),
    /** Have the scene painted, then play it. */
    paint(box) {
      const canvas = box.querySelector('canvas');
      const ctx = canvas.getContext('2d');
      let timer = 0;
      const mine = {};
      const stopPainting = paintScene(scene, w, h, (pics) => {
        const plan = layout(scene, w, h);
        const draw = sceneDrawer(w, h, plan, PLAYS[scene](w, h, plan, pics), pics[0], pics[1]);
        const began = performance.now();
        let won = null; // when a win began
        /** Draw the picture for now, and see to the next. */
        const tick = () => {
          const now = performance.now();
          if (won != null && now - won > WIN_SECS * 1000) won = null;
          if (!document.hidden) draw(ctx, (now - began) / 1000 + 1, won == null ? null : (now - won) / 1000);
          timer = setTimeout(tick, won == null ? TICK : WIN_TICK);
        };
        draw(ctx, 1, null);
        canvas.parentNode.classList.add('rt-on');
        if (Motion.reduced) return; // (it stays as it is)
        timer = setTimeout(tick, TICK);
        /** A win: start it from now, and draw at once. */
        mine.celebrate = () => {
          won = performance.now();
          clearTimeout(timer);
          tick();
        };
      });
      playing = mine;
      return () => {
        clearTimeout(timer);
        stopPainting();
        if (playing === mine) playing = null;
      };
    },
  };
}

// Each gives the theme's background, as { html, paint } (see retro).
export const RETRO_DESIGNS = { castle: () => retro('castle'), treasure: () => retro('treasure') };

// A win is drawn on the canvas with everything else (the fireworks go off
// behind the castle), so there are no pieces to put on the page for it.
const win = {
  /** Start the win on the background that's playing. (Nothing goes on the page: '') */
  draw() {
    playing?.celebrate?.();
    return '';
  },
};
export const RETRO_WINS = { castle: win, treasure: win };
