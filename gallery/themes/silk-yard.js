/*! Silk Yard, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A dyer's yard in the low sun, where lengths of fresh-dyed silk hang up to
// dry. Each dot of the silk is worked out from how the light goes through its
// folds, and who walks behind it is a shadow on the cloth: a young elephant,
// and a cat on a pole. It's painted by a script, on canvases.
//
// To use it in a project of your own, copy this file and silk-yard.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="silk-yard.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, elephant } from './silk-yard.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = elephant(240); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, silkInTheWind, shadows, elephant, cat,
// walkingCat, arches, dyeVat, powder, skeins, marigolds, parakeet.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. (Put on a page, it's painted and then played: see <silk-yard-view> below.) */
export const background = (W, H) =>
  `<div class="silk-yard silk-yard-scene" style="width:${fx(W)}px;height:${fx(H)}px">${view('scene', W, H, fineDot(W, H))}</div>`;

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. A gust of wind
 * blows all the silk up, and there they are, in clouds of bright powder and
 * petals.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  return place.querySelector('silk-yard-view')?.celebrate() ?? false;
}

const WIN_MS = 4000;

/** Does the device, or the page, ask for less motion? */
const still = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches || !!document.querySelector('.reduce-motion');

// ---------------- one thing at a time ----------------

/** Silk in the wind, with the sun behind it, filling a box of `w` x `h` px. Its own win: a gust blows it up. */
export const silkInTheWind = (w, h) => filling('silk', w, h);
/** The shadow of the young elephant on a length of silk, filling a box of `w` x `h` px. Its own win: the silk is blown up, and there it is. */
export const shadows = (w, h) => filling('shadows', w, h);
/** The young elephant, `size` px across: it plays with its trunk. Its own win: it blows powder all over the place. */
export const elephant = (size) => model('elephant', size);
/** A cat that sits, `size` px across. Its own win: it's startled, and gets powder on its nose. */
export const cat = (size) => model('cat', size);
/** A cat that walks along a pole, `size` px across. */
export const walkingCat = (size) => model('walker', size);
/** The arches round the yard with the sun in one of them, filling a box of `w` x `h` px. */
export const arches = (w, h) => filling('arches', w, h);
/** The copper vat with a parakeet on its paddle, `size` px across. Its own win: pink puffs come out of it. */
export const dyeVat = (size) => model('vat', size);
/** A basket heaped with powder, `size` px across. which: 'pink' or 'gold'. Its own win: the powder goes up in puffs. */
export const powder = (size, which = 'gold') => model(which, size);
/** Skeins of silk on a pole, with a cat that walks along it, filling a box of `w` x `h` px. */
export const skeins = (w, h) => filling('skeins', w, h);
/** Two parakeets on a pole with marigolds, filling a box of `w` x `h` px. Their own win: they fly off on a round. */
export const marigolds = (w, h) => filling('marigolds', w, h);
/** A parakeet in flight, `size` px across. */
export const parakeet = (size) => model('parakeet', size);

// ---------------- how they're drawn ----------------

const BREEZE = 9;

/**
 * How far a gust has blown a length of silk up: 0 (it hangs) to 1. It goes up in its turn, from the left to the right, stays up, comes down and swings out. x: where it is
 * (0 to 1 across the window).
 */
function gust(win, x) {
  if (win == null) return 0;
  const from = 0.22 + x * 0.3;
  const back = 2.75 + x * 0.2;
  const up = clamp((win - from) / 0.6);
  const down = clamp((win - back) / 0.62);
  const swing = win > back + 0.62 ? Math.sin((win - back - 0.62) * 11) * 0.07 * clamp((3.95 - win) / 0.5) : 0;
  return eased(up) * (1 - eased(down)) + swing;
}

// The light on each dye where the cloth is turned up to the sun.
const GLOWS = {
  fuchsia: '255, 128, 196',
  magenta: '255, 140, 230',
  rose: '255, 190, 210',
  violet: '214, 150, 255',
  saffron: '255, 226, 130',
};

/**
 * Draw a length of silk that's blown up, from its picture (face): in strips from its top down, each where the cloth is there. It hangs from its pole, and is
 * blown away from us: the further down, the further up it's turned. Where it's turned to the sun, more light comes through. spare: a canvas to put that
 * light on first.
 */
function drawBlown(ctx, v, { sheet, plan }, face, up, win, spare) {
  const unit = sheet.z / v.far; // (metres to a dot of it, as it hangs)
  const [w, h] = [face.width, face.height];
  /** Where the ripple is that goes down through it, at s of the way down: an angle. */
  const ripple = (s) => TAU * (1.35 * s - win * 2.1 + sheet.seed * 0.17);
  const near = sheet.z < 7; // (on the far ones nobody sees that light)
  if (near) {
    const lit = spare.getContext('2d');
    lit.clearRect(0, 0, w, h);
    lit.drawImage(face, 0, 0);
    const g = lit.createLinearGradient(0, 0, 0, h);
    for (let n = 0; n <= 10; n++)
      g.addColorStop(n / 10, `rgba(${GLOWS[sheet.dye]}, ${clamp(up * (0.08 + 0.2 * Math.sin(ripple(n / 10) + 1.3)))})`); // prettier-ignore
    lit.globalCompositeOperation = 'source-atop';
    lit.fillStyle = g;
    lit.fillRect(0, 0, w, h);
    lit.globalCompositeOperation = 'source-over';
  }

  const many = clamp(Math.round(h / (near ? 14 : 20)), near ? 46 : 22, 80);
  const tall = h / many;
  const wide = w * unit;
  const middle = (plan.x - v.mid) * unit + wide / 2;
  let [y, z] = [sheet.top, sheet.z];
  let [row, one] = [v.sy(y, z), v.far / z];
  ctx.save();
  for (let n = 0; n < many; n++) {
    const s = (n + 0.5) / many;
    const turned = up * (0.34 + 1.02 * s ** 0.7 + 0.3 * s * Math.sin(ripple(s)));
    y -= tall * unit * Math.cos(turned);
    z += tall * unit * Math.sin(turned);
    const [next, on] = [v.sy(y, z), v.far / z];
    if (next > row) {
      // (each strip leans, from where its top edge is to where its lower one is; and they overlap a bit)
      const mid = (one + on) / 2;
      const more = Math.min((1.6 * tall) / (next - row), h - (n + 1) * tall);
      ctx.setTransform((wide * mid) / w, 0, (middle * (on - one)) / tall, (next - row) / tall, v.mid + middle * one - (wide / 2) * mid, row); // prettier-ignore
      ctx.drawImage(near ? spare : face, 0, n * tall, w, tall + more, 0, 0, w, tall + more);
    }
    [row, one] = [next, on];
  }
  ctx.restore();
}

/** Where the young elephant stands, and how big it is: metres. */
const calfIn = (v) => (v.wide ? { x: 2.42, z: 6.25, size: 1.18 } : { x: -0.3, z: 3.36, size: 0.62 });

/**
 * ...and the cat that sits on the floor, near us. In a wide window it's under the letter wheel, where nothing of the game is in front of it on any page; but not on a phone
 * on its side, whose wheel goes down to the floor.
 */
function sitterIn(v) {
  if (!v.wide) return { x: 0.17, z: 2.85, size: 0.38 };
  const z = 3.9;
  const under = Math.min(1.72, ((v.w * 0.245) / v.far) * z); // (and clear of the silk that's nearest to us)
  return { x: v.w / v.h > 1.9 ? 0.42 : under, z, size: 0.46 };
}

/**
 * The cat on the low pole, `clock` seconds on: it walks along it, sits down halfway for a while, goes on, turns and comes back. Gives { x, way (1: to the
 * right), step (null: it sits) }.
 */
function walkerAt(v, clock) {
  const [a, m, b] = v.wide ? [-2, 0.18, 2.9] : [-1.5, 0.62, 1.5];
  const fast = 0.3; // metres a second
  const legs = [(m - a) / fast, 4.5, (b - m) / fast, (b - a) / fast];
  let s = clock % legs.reduce((sum, secs) => sum + secs, 0);
  const step = (clock * fast) / 0.3;
  if (s < legs[0]) return { x: a + s * fast, way: 1, step };
  s -= legs[0];
  if (s < legs[1]) return { x: m, way: 1, step: null };
  s -= legs[1];
  if (s < legs[2]) return { x: m + s * fast, way: 1, step };
  return { x: b - (s - legs[2]) * fast, way: -1, step };
}

/** A number in whole steps: `steps` of them to 1. */
const inSteps = (x, steps) => Math.round(x * steps) / steps;

/** What the young elephant does, t seconds on: it shifts about a little, and plays with its trunk. Gives { aside: how far, how: what `calf` takes }. */
function calfAt(t, win) {
  if (win != null && win > 0.3) {
    const trunk = -1 + 2 * eased(swell(win, 0.72, 1.12, 3, 3.5));
    return { aside: 0, how: { trunk: trunk + (trunk > 0.9 ? Math.sin(win * 22) * 0.05 : 0), curl: 0.3, ear: Math.sin(win * 16) * (trunk > 0 ? 1 : 0.3), tail: Math.sin(win * 12), step: null, blink: 0, happy: win > 0.8 && win < 3.5, dust: swell(win, 1.2, 1.8, 3.2, 3.9) } }; // prettier-ignore
  }
  const s = t % 16;
  const walks = s < 3 || (s > 8 && s < 11);
  const on = s < 3 ? eased(s / 3) : s < 8 ? 1 : s < 11 ? 1 - eased((s - 8) / 3) : 0;
  const plays = swell(s, 4, 5, 6.6, 7.6);
  const flaps = !walks && !plays && t % 5.2 < 1.1;
  return {
    aside: (on - 0.5) * 0.3,
    how: {
      trunk: inSteps(-1 + (flaps ? 0 : 0.1 * Math.sin(t * 1.3)) + plays * 1.05, 20),
      curl: 0.4 + (plays > 0.9 ? inSteps(0.5 * Math.sin(t * 2.4), 4) : 0),
      ear: flaps ? inSteps(Math.sin((t % 5.2) * TAU * 1.8), 2) : 0,
      tail: walks || flaps || plays ? 0 : Math.round(Math.sin(t * 2.1) * 2) / 2,
      step: walks ? inSteps((s * 0.72) % 1, 12) % 1 : null,
      blink: !walks && (t + 0.6) % 4.1 < 0.14 ? 1 : 0,
    },
  };
}

/** What the cat on the pole does (see walkerAt), and whether it's one that sits: { sits, how: what catSits or catWalks takes }. */
function walkerDoes({ step }, t, win) {
  if (win != null && win > 0.35)
    return { sits: true, how: { coat: 'ginger', tail: inSteps(Math.sin(win * 9), 3), look: 0, shut: win > 2.4 && win < 3.2 ? 1 : 0, wide: win < 2.4, puff: inSteps(swell(win, 0.35, 0.6, 1.9, 2.8), 5), dust: inSteps(swell(win, 1.4, 1.9, 3.2, 3.9), 5) } }; // prettier-ignore
  const shut = t % 3.7 < 0.14 ? 1 : 0;
  return step == null
    ? { sits: true, how: { coat: 'ginger', tail: inSteps(Math.sin(t * 1.6), 4), look: Math.round(Math.sin(t * 0.9)), shut } } // prettier-ignore
    : {
        sits: false,
        how: { step: inSteps(step % 1, 16) % 1, tail: inSteps(Math.sin(step * TAU), 3), blink: shut },
      };
}

/** What the cat on the floor does: as catSits takes it. */
const sitterDoes = (t, win) =>
  win != null && win > 0.4
    ? { coat: 'plum', tail: inSteps(Math.sin(t * 8), 3), look: 0, shut: win > 2.3 && win < 3.1 ? 1 : 0, wide: win < 2.3, puff: inSteps(swell(win, 0.4, 0.7, 2, 2.9), 5), dust: inSteps(swell(win, 1, 1.6, 3.2, 3.9), 5) } // prettier-ignore
    : {
        coat: 'plum',
        tail: inSteps(Math.sin(t * 1.3), 4),
        look: Math.round(Math.sin(t * 0.6)),
        shut: (t + 1) % 4.3 < 0.14 ? 1 : 0,
      };

/**
 * Puffs of powder that go up from (x, y), a column and a row, fast ones at first: `many` of them, between two moments of a win. r: random numbers; q: how big they
 * are, in dots; tones: which colours; lean: how far to the side they go; high: how far up, in puffs. Gives { x, y, dx, dy (a second), when, long, big, tone, kind }
 * for each.
 */
const burst = (r, many, x, y, from, until, q, tones, lean, high) =>
  // (puff n)
  Array.from({ length: many }, (_, n) => ({
    x: x + (r() - 0.5) * q * 0.9,
    y: y - r() * q * 0.4,
    dx: (lean + (r() - 0.5) * 0.9) * q * 2,
    dy: -(0.35 + r() * 0.65) * high * q,
    when: from + ((n + r() * 0.6) / many) * (until - from),
    long: 1 + r() * 0.8,
    big: q * (0.6 + r() * 0.8),
    tone: tones[n % tones.length],
    kind: Math.floor(r() * 3),
  }));

/** All the puffs of a win in a view: out of the baskets, the elephant's trunk, and the vat. */
function puffsIn(v) {
  const r = seeded(51);
  const all = [];
  for (const { x, z, r: q, tall, dye } of basketsIn(v)) {
    const one = v.far / z;
    all.push(...burst(r, 20, v.sx(x, z), v.sy(tall + q * 0.5, z), 0.4, 2.6, q * one * 0.62, dye ? [1, 1, 3, 1] : [0, 0, 2, 0, 3], x < 0 ? -0.1 : 0.1, 9)); // prettier-ignore
  }
  const { x, z, size } = calfIn(v);
  const one = (v.far / z) * size;
  all.push(...burst(r, 30, v.sx(x, z) - one * 0.73, v.sy(0, z) - one * 1.16, 1.1, 2.9, one * 0.2, [0, 1, 0, 2, 1, 3], -0.5, 11)); // prettier-ignore
  const tub = vatIn(v);
  all.push(...burst(r, 7, v.sx(tub.x, tub.z), v.sy(tub.tall, tub.z), 0.8, 2.3, (v.far / tub.z) * tub.r * 0.5, [0, 2, 4], 0.1, 7)); // prettier-ignore
  return all.sort((a, b) => a.when - b.when);
}

/** Draw those on a picture of a third of the size, and that over the scene: they're soft as it is. */
function drawPuffs(ctx, haze, sheet, puffs, win) {
  const small = haze.getContext('2d');
  small.clearRect(0, 0, haze.width, haze.height);
  let any = false;
  for (const p of puffs) {
    const s = (win - p.when) / p.long;
    if (s <= 0 || s >= 1) continue;
    any = true;
    // (they slow down in the air, grow, and thin out)
    const far = (1 - Math.exp(-3 * s)) * p.long * 0.62;
    const q = p.big * (0.45 + 1.35 * s ** 0.6);
    small.globalAlpha = swell(s, 0, 0.08, 0.3, 1) * clamp((3.9 - win) / 0.4) * 0.9;
    small.drawImage(sheet, p.kind * PUFF, p.tone * PUFF, PUFF, PUFF, (p.x + p.dx * far - q) / 3, (p.y + p.dy * far - q) / 3, (q * 2) / 3, (q * 2) / 3); // prettier-ignore
  }
  small.globalAlpha = 1;
  if (any) ctx.drawImage(haze, 0, 0, haze.width * 3, haze.height * 3);
}

const PETALS = ['#ffb52e', '#f4801f', '#ffd76a', '#ff6fb8', '#e8349a'];

/** Petals that the gust carries off, from us into the yard. */
function drawPetals(ctx, v, win) {
  const r = seeded(9);
  for (let n = 0; n < 80; n++) {
    const [x, y, when, turn, far] = [r(), r(), 0.25 + r() * 1.9, r() * 6, r()];
    const s = (win - when) / (1.3 + r() * 0.8);
    const c = PETALS[n % 5];
    if (s <= 0 || s >= 1) continue;
    const z = 1.6 + s * (3 + far * 6);
    const px = v.sx((x - 0.5) * (v.wide ? 7 : 3.4) * (1 - s * 0.25) + Math.sin(win * 3 + turn) * 0.22, z);
    const py = v.sy(0.3 + y * 1.8 + s * 2.1 + Math.sin(win * 4 + turn * 2) * 0.12, z);
    const q = (v.far / z) * 0.024;
    ctx.globalAlpha = swell(s, 0, 0.12, 0.75, 1);
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(
      px,
      py,
      q * 1.5,
      q * (0.25 + 0.65 * Math.abs(Math.sin(win * 7 + turn))),
      turn + win * 3,
      0,
      TAU
    );
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** Where the parakeets sit, on the picture: { x, y, size (dots), flip }. */
function perchesIn(v) {
  const z = v.wide ? MIDDLE.wide : MIDDLE.upright;
  const one = v.far / z;
  const top = v.sy(MIDDLE.y + 0.045, z);
  const [px, py] = paddleIn(v);
  const big = v.far / vatIn(v).z;
  return [
    ...(v.wide ? [-2.68, -2.45] : [0.4, 0.58]).map((x, n) => ({ x: v.sx(x, z), y: top, size: one * 0.25, flip: n === 0 })), // prettier-ignore
    { x: px, y: py, size: big * 0.25, flip: false },
  ];
}

/** Draw them: on their perches, or in a win on a round through the yard. birds: an actor for each { sits, flies }. */
function drawParakeets(ctx, v, perches, birds, t, win) {
  for (const [n, { x, y, flip }] of perches.entries()) {
    const s = win == null ? 0 : clamp((win - 0.35 - n * 0.12) / 3.3);
    if (s <= 0 || s >= 1) {
      const u = (t + n * 2.3) % 6;
      const how = { turn: Math.round(Math.sin(t * 0.7 + n * 2)), nod: inSteps(swell(u, 1, 1.15, 1.3, 1.5), 2), blink: (t + n) % 3.3 < 0.12 ? 1 : 0 }; // prettier-ignore
      birds[n].sits.draw(ctx, how, x, y, u > 3.4 ? !flip : flip);
      continue;
    }
    // (out, and round through the yard, and back)
    /** Where it is at s of its way. */
    const on = (u) => {
      const a = u * TAU * (1 + (n % 2) * 0.5) + n * 2.1;
      const out = Math.sin(u * Math.PI) ** 0.8;
      const [cx, cy] = [v.w * [0.3, 0.62, 0.5][n], v.h * [0.24, 0.17, 0.32][n]];
      const [wide, high] = [v.w * (v.wide ? 0.17 : 0.26), v.h * 0.1];
      return [x + (cx + Math.cos(a) * wide - x) * out, y + (cy + Math.sin(a * 1.4) * high - y) * out];
    };
    const [px, py] = on(s);
    birds[n].flies.draw(ctx, { flap: inSteps(Math.sin(win * 34 + n * 2), 4) }, px, py, on(Math.min(1, s + 0.02))[0] > px); // prettier-ignore
  }
}

/** Silk Yard from its painted pictures (silkPictures), w by h dots: returns draw(ctx, t, win). over: see yardView. */
function silkPlay(w, h, pics, over) {
  const v = yardView(w, h, over);
  // (each on a canvas of its own, and where it goes)
  const cuts = pics.map((pic) => ({
    c: sketch(pic.w, pic.h, (ctx) => ctx.putImageData(new ImageData(pic.dots, pic.w, pic.h), 0, 0)),
    x: pic.x ?? 0,
    y: pic.y ?? 0,
  }));
  const [yard, rail, vat, pole, powder] = cuts;
  const baskets = basketsIn(v).map((_, n) => cuts[5 + n]);
  const first = 5 + baskets.length;
  // (each length of silk with its pictures, one for each moment of the wind)
  const sheets = sheetsIn(v).map((sheet, n) => ({
    sheet,
    plan: silkIn(v, sheet),
    faces: cuts.slice(first + n * PHASES, first + (n + 1) * PHASES).map(({ c }) => c),
  }));
  /** The largest of them, in dots: 'width' or 'height'. */
  const most = (of) => Math.max(1, ...sheets.map(({ faces }) => faces[0][of]));
  const spare = sketch(most('width'), most('height'), () => {}); // (for one that's blown up)
  const dim = sketch(Math.ceil(most('width') / 4) + 1, Math.ceil(most('height') / 4) + 1, () => {}); // (for the shadows on one)
  const haze = sketch(Math.ceil(w / 3), Math.ceil(h / 3), () => {});
  const puffs = puffsIn(v);
  const perches = perchesIn(v);
  // (each can sit and fly)
  const birds = perches.map(({ size }) => ({
    sits: actor(parakeetSits, size, [0.45, 1.1, 0.85], sketch, { rim: 1.1 }),
    flies: actor(parakeetFlies, size * 1.1, [1.1, 0.8, 0.8], sketch, { rim: 1.1 }),
  }));
  const [sx, sy] = sunIn(v);
  const [aside, up] = [(sx - v.mid) / v.far, (v.line - sy) / v.far]; // which way the sun is
  const at = { calf: calfIn(v), sitter: sitterIn(v), rail: railIn(v) };
  const size = { calf: (v.far / at.calf.z) * at.calf.size, sitter: (v.far / at.sitter.z) * at.sitter.size, walker: (v.far / at.rail.z) * 0.34 }; // prettier-ignore
  const elephant = actor(calf, size.calf, [0.9, 1.35, 0.06], sketch);
  const sitter = actor(catSits, size.sitter, [0.75, 1.15, 0.08], sketch);
  const walking = actor(catWalks, size.walker, [1.05, 1.25, 0.08], sketch, { rim: 1.2 });
  const sitting = actor(catSits, size.walker, [0.75, 1.15, 0.08], sketch, { rim: 1.2 });
  const own = { last: 0, clock: 0 }; // (how long the cat has been walking: not in a win)
  // (the low pole's picture, in the colour of a shadow)
  const railDark = sketch(Math.ceil(rail.c.width / 3), Math.ceil(rail.c.height / 3), (ctx) => {
    ctx.drawImage(rail.c, 0, 0, rail.c.width / 3, rail.c.height / 3);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = SHADOW;
    ctx.fillRect(0, 0, rail.c.width, rail.c.height);
  });
  /** Put a picture where it goes. */
  const put = (ctx, { c, x, y }) => ctx.drawImage(c, x, y);

  /** Draw the shadows of those who are behind a length of silk on it. strong: 0 to 1. */
  const drawShadows = (ctx, { sheet, plan, faces }, { walker, does, young }, strong) => {
    const small = dim.getContext('2d');
    const [sw, sh] = [faces[0].width, faces[0].height];
    small.setTransform(1, 0, 0, 1, 0, 0);
    small.clearRect(0, 0, dim.width, dim.height);
    small.setTransform(0.25, 0, 0, 0.25, -plan.x / 4, -plan.y / 4);
    /** Where the shadow of something at (x, y, z) falls on it: column and row. */
    const falls = (x, y, z) => [v.sx(x - aside * (z - sheet.z), sheet.z), v.sy(y - up * (z - sheet.z), sheet.z)]; // prettier-ignore
    {
      // the low pole with its skeins: its own picture, but larger
      const { y, z } = at.rail;
      const k = z / sheet.z;
      const unit = z / v.far;
      small.globalAlpha = 0.5;
      small.drawImage(railDark, ...falls((rail.x - v.mid) * unit, v.eye.y - (rail.y - v.line) * unit, z), rail.c.width * k, rail.c.height * k); // prettier-ignore
      small.globalAlpha = 1;
      (does.sits ? sitting : walking).shade(small, does.how, ...falls(walker.x, y + 0.04, z), k, walker.way < 0); // prettier-ignore
    }
    if (Math.abs(at.calf.x - sheet.x) < sheet.wide)
      elephant.shade(small, young.how, ...falls(at.calf.x + young.aside, 0, at.calf.z), at.calf.z / sheet.z);
    ctx.save();
    ctx.beginPath();
    // (its edges swing a little: the shadows stop just inside them)
    const inside = plan.room * 0.5;
    ctx.rect(plan.x - plan.i0 + inside, plan.y, plan.w - inside * 2, plan.h - plan.room * 0.6);
    ctx.clip();
    ctx.globalAlpha = 0.46 * strong;
    ctx.drawImage(dim, 0, 0, sw / 4, sh / 4, plan.x, plan.y, sw, sh);
    ctx.restore();
  };
  /** Draw a length of silk. who: what those behind it do. */
  const drawSilk = (ctx, it, t, win, who) => {
    const { sheet, plan, faces } = it;
    const k = ((t / BREEZE + sheet.seed * 0.13) % 1) * PHASES;
    const n = Math.floor(k);
    const blown = gust(win, clamp((plan.x + faces[0].width / 2) / w));
    if (blown > 0.004 || blown < -0.004) return drawBlown(ctx, v, it, faces[(n + (k - n > 0.5 ? 1 : 0)) % PHASES], blown, win, spare); // prettier-ignore
    ctx.drawImage(faces[n], plan.x, plan.y);
    ctx.globalAlpha = k - n;
    ctx.drawImage(faces[(n + 1) % PHASES], plan.x, plan.y);
    ctx.globalAlpha = 1;
    if (sheet.shades) drawShadows(ctx, it, who, win == null ? 1 : Math.max(clamp(1 - win / 0.25), clamp((win - 3.6) / 0.35))); // prettier-ignore
  };

  /** Put it all together for a moment. */
  return (ctx, t, win) => {
    const passed = t - own.last;
    if (passed < 0 || passed > 1) own.clock = t;
    else if (win == null) own.clock += passed;
    own.last = t;
    const walker = walkerAt(v, own.clock);
    const who = { walker, does: walkerDoes(walker, t, win), young: calfAt(t, win) };
    const risen = win != null && gust(win, v.sx(at.calf.x, at.calf.z) / w) > 0.9;
    /** Draw the young elephant. (While its silk is up, it's in front of that.) */
    const drawCalf = () => {
      const { aside: x, how } = who.young;
      const [i, j] = [v.sx(at.calf.x + x, at.calf.z), v.sy(0, at.calf.z)];
      if (win != null && win > 0.3) drawFolk(ctx, calf(how), i, j, size.calf);
      else elephant.draw(ctx, how, i, j);
    };

    put(ctx, yard);
    for (const it of sheets) if (it.sheet.z > 7) drawSilk(ctx, it, t, win, who);
    put(ctx, rail);
    (who.does.sits ? sitting : walking).draw(ctx, who.does.how, v.sx(walker.x, at.rail.z), v.sy(at.rail.y + 0.04, at.rail.z), walker.way < 0); // prettier-ignore
    put(ctx, pole);
    put(ctx, vat);
    drawParakeets(ctx, v, perches, birds, t, win);
    if (!risen) drawCalf();
    for (const it of sheets) if (it.sheet.z <= 7) drawSilk(ctx, it, t, win, who);
    if (risen) drawCalf();
    for (const cut of baskets) put(ctx, cut);
    sitter.draw(ctx, sitterDoes(t, win), v.sx(at.sitter.x, at.sitter.z), v.sy(0, at.sitter.z));
    if (win != null) {
      drawPuffs(ctx, haze, powder.c, puffs, win);
      drawPetals(ctx, v, win);
    }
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
const eased = (t) => t * t * (3 - 2 * t);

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
const clamp = (v, low = 0, high = 1) => Math.max(low, Math.min(high, v));

/** Up from 0 to 1 between a and b, and down again between c and d. */
const swell = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));

/** Colours as [red, green, blue], from "#0a1b2c #..." */
function colours(list) {
  return list.split(' ').map((c) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16)));
}

/** A colour between two: t of the way from a to b. */
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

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

const MOST = 1.3e6;

/** A new canvas w by h dots, and something drawn on it: draw(ctx). */
function sketch(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'));
  return c;
}

/** How big a fine dot is in a window, in px: a bit less than one on a phone's sharp screen, and one or more on others. */
const fineDot = (W, H) => Math.max(globalThis.devicePixelRatio > 1.4 ? 0.8 : 1, Math.sqrt((W * H) / MOST));

/** A number between two: t of the way from a to b. */
const partway = (a, b, t) => a + (b - a) * t;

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

/** A limb along a smooth line through four points, w0 thick where it begins and w1 where it ends (half), with a ringed end. */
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
function drawFolk(ctx, parts, x, y, size, { shadow = null, rim = 1.6 } = {}) {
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
function actor(make, size, [wide, high, low], paper, { rim = 1.5, most = 70 } = {}) {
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
    /** Draw it, its feet at (x, y). flip: the other way ringed. */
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

const SHADOW = '#2c0634';

/** A colour that runs from one point to another, for a part (made for the canvas that it's drawn on). */
const fade =
  (x0, y0, x1, y1, ...list) =>
  (ctx) => {
    // (the colours, evenly spread)
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    list.forEach((c, n) => g.addColorStop(n / (list.length - 1), c));
    return g;
  };

/** ...and one from a middle outwards, q away. */
const ringed =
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

const inside = { inside: true };

const HIDE = ['#a88aa6', '#85688c', '#5f4670', '#432f58'];

/**
 * The young elephant, its head to the left, 1 high. trunk: -1 (hanging) to 1 (high up, over its head); curl: how far its end is curled (0 to 1); ear: how far its
 * ear is out (-1 to 1); step: how far it is in a step (0 to 1, and ringed again; null: it stands); blink: 0 or 1; happy: does it laugh? dust: colours of powder that
 * it has on it (0 to 1).
 */
function calf({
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
    const list = near ? fade(x - 0.1, 0, x + 0.1, 0, HIDE[1], HIDE[2], HIDE[2]) : HIDE[3];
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
      fade(0, -0.9, 0, -0.24, HIDE[0], HIDE[1], HIDE[2], HIDE[3]),
    ],
    ...leg(0.44, 0.5, true),
    ...leg(-0.04, 0, true),
    // (powder, where it was hit)
    ...(dust ? [[oval(0.14, -0.7 + bob, 0.24, 0.14, 0.02), ringed(0.14, -0.7, 0.22, `rgba(255, 92, 180, ${0.85 * dust})`, `rgba(255, 92, 180, ${0.6 * dust})`, 'rgba(255, 92, 180, 0)'), inside], [oval(0.4, -0.58 + bob, 0.16, 0.12), ringed(0.4, -0.58, 0.14, `rgba(255, 190, 70, ${0.85 * dust})`, 'rgba(255, 190, 70, 0)'), inside]] : []), // prettier-ignore
    // its head, and its trunk
    [blob([[hx - 0.2, hy + 0.1], [hx - 0.17, hy - 0.1], [hx - 0.03, hy - 0.24], [hx + 0.13, hy - 0.2], [hx + 0.22, hy], [hx + 0.14, hy + 0.2], [hx - 0.06, hy + 0.23]]), ringed(hx - 0.02, hy - 0.08, 0.34, HIDE[0], HIDE[1], HIDE[2])], // prettier-ignore
    [limb([bends[0], bends[1], bends[2], bends[3]], 0.088, 0.036), fade(hx - 0.4, 0, hx, 0, HIDE[2], HIDE[1])], // prettier-ignore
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
    [blob([[hx + 0.02, hy - 0.16], [hx + 0.16 * wing, hy - 0.24], [hx + 0.34 * wing, hy - 0.12], [hx + 0.33 * wing, hy + 0.1], [hx + 0.2 * wing, hy + 0.27], [hx + 0.09, hy + 0.2], [hx + 0.02, hy + 0.04]]), fade(hx, 0, hx + 0.34 * wing, 0, HIDE[1], HIDE[0])], // prettier-ignore
    [blob([[hx + 0.07, hy - 0.1], [hx + 0.17 * wing, hy - 0.17], [hx + 0.28 * wing, hy - 0.08], [hx + 0.27 * wing, hy + 0.08], [hx + 0.18 * wing, hy + 0.19], [hx + 0.1, hy + 0.12]]), 'rgba(226, 130, 160, 0.42)', inside], // prettier-ignore
    // its eye, and a blush
    ...(blink || happy
      ? [[line([[hx - 0.115, hy - 0.005], [hx - 0.08, hy + (happy ? -0.05 : 0.02)], [hx - 0.045, hy - 0.005]]), '#21142f', { line: 0.016, inside: true }]] // prettier-ignore
      : [[oval(hx - 0.08, hy - 0.01, 0.026, 0.032), '#21142f', inside], [oval(hx - 0.09, hy - 0.022, 0.009, 0.01), '#ffffff', inside], [line([[hx - 0.1, hy - 0.05], [hx - 0.07, hy - 0.062], [hx - 0.045, hy - 0.04]]), '#21142f', { line: 0.01, inside: true }]]), // prettier-ignore
    [oval(hx - 0.06, hy + 0.08, 0.045, 0.028), 'rgba(255, 130, 150, 0.45)', inside],
    // marigolds ringed its neck
    ...Array.from({ length: 9 }, (_, n) => {
      const a = (n / 8) * 2.5 - 0.35;
      return [oval(hx + 0.17 + Math.sin(a) * 0.1 - 0.02, hy - 0.2 + n * 0.062 + Math.sin(a) * 0.02, 0.04, 0.038), n % 2 ? '#ffb02e' : '#f4801f']; // prettier-ignore
    }),
  ];
}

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
    [oval(x, y, 0.215, 0.175), ringed(x, y - 0.1, 0.3, c.top, c.main, c.main)],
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
    ...(dust ? [[oval(x + 0.05, y - 0.08, 0.14, 0.09), ringed(x + 0.05, y - 0.08, 0.13, `rgba(255, 96, 184, ${dust * 0.9})`, 'rgba(255, 96, 184, 0)'), inside]] : []), // prettier-ignore
  ];
}

/** A cat that walks to the right. step: how far it is in its step (0 to 1, and ringed again); tail: -1 to 1. Its feet are on the line under it. */
function catWalks({ step = 0, tail = 0, coat = 'ginger', look = 0, blink = 0 }) {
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
      near ? fade(0, y, 0, 0, c.main, c.main, c.belly) : c.deep,
    ];
  };
  return [
    leg(0.34, -0.5, 0.5, false, -0.03),
    leg(-0.34, -0.5, 0.25, false, 0.05),
    [limb([[-0.5, -0.62 + bob], [-0.78, -0.6], [-0.86 + tail * 0.03, -0.9], [-0.7 + tail * 0.1, -1.14]], 0.05, 0.036), fade(0, -0.6, 0, -1.15, c.main, c.main, c.deep)], // prettier-ignore
    [
      blob([[-0.58, -0.58 + bob], [-0.46, -0.76 + bob], [-0.1, -0.71 + bob], [0.3, -0.76 + bob], [0.55, -0.66 + bob], [0.5, -0.44 + bob], [0.1, -0.37 + bob], [-0.3, -0.42 + bob], [-0.52, -0.42 + bob]]), // prettier-ignore
      fade(0, -0.76, 0, -0.38, c.top, c.main, c.main, c.belly),
    ],
    ...[-0.34, -0.2, -0.06, 0.08, 0.22].map((x) => [line([[x, -0.725 + bob], [x + 0.03, -0.64 + bob], [x + 0.01, -0.55 + bob]]), c.stripe, { line: 0.035, inside: true }]), // prettier-ignore
    leg(-0.42, -0.5, 0.75, true, 0.06),
    leg(0.42, -0.5, 0, true, -0.04),
    ...catHead(0.62, -0.8 + bob, c, { look, shut: blink }),
  ];
}

/** A cat that sits, its front to us. tail: -1 to 1; shut: are its eyes shut (0 to 1)? wide: is it startled? dust: powder on it (0 to 1). */
function catSits({ tail = 0, coat = 'plum', look = 0, shut = 0, wide = false, dust = 0, puff = 0 }) {
  const c = COATS[coat];
  const fat = 0.045 + puff * 0.045;
  return [
    [limb([[0.16, -0.08], [0.42, -0.02], [0.52 + tail * 0.03, -0.16], [0.44 + tail * 0.1, -0.36 - puff * 0.3]], fat, fat * 0.8), fade(0.1, 0, 0.5, 0, c.main, c.deep)], // prettier-ignore
    [blob([[-0.25, -0.08], [-0.25, -0.34], [-0.13, -0.6], [0.13, -0.6], [0.25, -0.34], [0.25, -0.08], [0.1, 0.02], [-0.1, 0.02]]), fade(0, -0.6, 0, 0, c.top, c.main, c.deep)], // prettier-ignore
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
    ...[-1, 1].map((s) => [limb([[s * 0.075, -0.36], [s * 0.09, -0.24], [s * 0.085, -0.12], [s * 0.085, -0.035]], 0.055, 0.045), fade(0, -0.36, 0, 0, c.main, c.belly), inside]), // prettier-ignore
    ...[-1, 1].map((s) => [oval(s * 0.095, -0.025, 0.065, 0.04), c.belly]),
    ...(dust ? [[oval(-0.1, -0.4, 0.16, 0.14), ringed(-0.1, -0.4, 0.15, `rgba(255, 184, 66, ${dust * 0.9})`, 'rgba(255, 184, 66, 0)'), inside]] : []), // prettier-ignore
    ...catHead(0, -0.74, c, { look, shut, wide, dust }),
  ];
}

const LEAF = ['#c6f07a', '#6cc24e', '#2f8a4c', '#175a44'];

/** A parakeet on its perch, looking to the left, its feet at (0, 0). turn: how far its head is turned (-1 to 1); nod: 0 to 1; blink: 0 or 1. */
function parakeetSits({ turn = 0, nod = 0, blink = 0 }) {
  const [hx, hy] = [-0.13 - nod * 0.06 + turn * 0.02, -0.82 + nod * 0.08];
  return [
    [limb([[0.1, -0.22], [0.2, 0.1], [0.26, 0.4], [0.3, 0.78]], 0.07, 0.018), fade(0, -0.2, 0, 0.8, LEAF[2], LEAF[2], '#2c8f9a')], // prettier-ignore
    [blob([[-0.24, -0.5], [-0.2, -0.78], [0.02, -0.86], [0.18, -0.6], [0.2, -0.3], [0.1, -0.08], [-0.1, -0.08]]), fade(-0.24, 0, 0.2, 0, LEAF[0], LEAF[1], LEAF[2])], // prettier-ignore
    [blob([[0.0, -0.68], [0.16, -0.66], [0.26, -0.36], [0.24, 0.06], [0.1, -0.1], [0.02, -0.36]]), fade(0, -0.7, 0.1, 0.05, LEAF[1], LEAF[2], LEAF[3]), inside], // prettier-ignore
    [oval(hx, hy, 0.185, 0.175), ringed(hx - 0.05, hy - 0.06, 0.24, LEAF[0], LEAF[1])],
    [line([[hx - 0.16, hy + 0.1], [hx + 0.02, hy + 0.2], [hx + 0.17, hy + 0.05]]), '#f0709a', { line: 0.04, inside: true }], // prettier-ignore
    [blob([[hx - 0.15, hy - 0.07], [hx - 0.29, hy - 0.02], [hx - 0.27, hy + 0.1], [hx - 0.2, hy + 0.06], [hx - 0.13, hy + 0.06]]), '#e8404e'], // prettier-ignore
    [oval(hx - 0.05, hy - 0.03, 0.04, 0.042), '#ffe9b0', inside],
    [oval(hx - 0.053, hy - 0.03, blink ? 0.035 : 0.022, blink ? 0.008 : 0.026), '#2a1534', inside],
    ...[-0.06, 0.05].map((x) => [oval(x, 0.0, 0.03, 0.035), '#d98a86']),
  ];
}

/** A parakeet that flies to the left. flap: where its wings are (-1: down, 1: up). */
function parakeetFlies({ flap = 0 }) {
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
    [limb([[0.24, 0.02], [0.5, 0.05], [0.72, 0.07], [0.98, 0.06 + flap * 0.04]], 0.07, 0.016), fade(0.2, 0, 1, 0, LEAF[1], LEAF[2], '#2c8f9a')], // prettier-ignore
    [blob([[-0.34, 0], [-0.18, -0.13], [0.12, -0.12], [0.34, 0.01], [0.12, 0.13], [-0.18, 0.12]]), fade(0, -0.13, 0, 0.13, LEAF[1], LEAF[0], LEAF[1])], // prettier-ignore
    [oval(-0.36, -0.04, 0.135, 0.125), ringed(-0.4, -0.08, 0.18, LEAF[0], LEAF[1])],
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
    [blob([[-0.12, -0.05], [0.14, -0.04], [0.34, tip * 0.75], [0.2, tip], [-0.04, tip * 0.66]]), fade(0, 0, 0.2, tip, LEAF[1], LEAF[2], LEAF[3])], // prettier-ignore
  ];
}

/** How the yard is seen on a picture w by h dots: in metres, as. over: what's different, for a look from another spot. */
function yardView(w, h, over) {
  const wide = w > h;
  return viewer({
    w,
    h,
    wide,
    far: h * (wide ? 0.95 : 0.75),
    line: h * (wide ? 0.55 : 0.56),
    mid: w / 2,
    eye: { x: 0, y: 1.6 },
    ...over,
  });
}

/** Where the sun is in a view: [column, row]. */
const sunIn = (v) => (v.wide ? [v.w * 0.55, v.line - v.h * 0.075] : [v.w * 0.745, v.line - v.h * 0.07]);

// How much of each colour of light a dye takes out of it: red, green, blue.
const DYES = {
  fuchsia: [0.3, 2.35, 0.72],
  magenta: [0.62, 2.9, 0.6],
  rose: [0.16, 1.55, 0.72],
  violet: [1.25, 2.5, 0.42],
  saffron: [0.06, 0.62, 2.7],
  coral: [0.1, 1.25, 1.3],
};

// The lengths of silk in a wide window and in an upright one, from the far ones to the near ones: x, the middle; z, how far off; wide; top and hem, how high up
// it goes and how far over the ground it ends (all in metres); dye; folds, about how many it has; thick; seed, for folds of its own; and shades: do we see the
// shadows on it of those behind it?
const WIDE = [
  { x: -4.7, z: 8.8, wide: 1.9, top: 4.3, hem: 0.5, dye: 'saffron', folds: 3.4, thick: 0.9, seed: 3 },
  { x: -2.9, z: 8.6, wide: 1.5, top: 4.3, hem: 0.62, dye: 'rose', folds: 2.7, thick: 1, seed: 9 },
  { x: 3, z: 8.6, wide: 1.7, top: 4.3, hem: 0.45, dye: 'violet', folds: 3, thick: 0.7, seed: 12 },
  { x: 5.1, z: 8.8, wide: 1.8, top: 4.3, hem: 0.55, dye: 'saffron', folds: 3.3, thick: 1, seed: 5 },
  { x: -1.28, z: 5.6, wide: 2, top: 4.16, hem: 0.34, dye: 'fuchsia', folds: 3.1, thick: 1, seed: 1, shades: true }, // prettier-ignore
  { x: 2.15, z: 5.5, wide: 2, top: 4.16, hem: 0.36, dye: 'magenta', folds: 3.3, thick: 0.8, seed: 8, shades: true }, // prettier-ignore
  { x: -2.75, z: 3.3, wide: 2.1, top: 4.6, hem: 0.3, dye: 'magenta', folds: 4, thick: 0.95, seed: 15 },
  { x: 2.85, z: 3.3, wide: 2, top: 4.6, hem: 0.3, dye: 'fuchsia', folds: 4, thick: 1.05, seed: 4 },
];

const UPRIGHT = [
  { x: -3.3, z: 8.2, wide: 1.6, top: 4.3, hem: 0.5, dye: 'saffron', folds: 3, thick: 1, seed: 5 },
  { x: -1.9, z: 8, wide: 1.5, top: 4.3, hem: 0.5, dye: 'violet', folds: 2.8, thick: 0.8, seed: 9 },
  { x: 2.45, z: 7.6, wide: 1.5, top: 4.3, hem: 0.5, dye: 'saffron', folds: 3, thick: 0.9, seed: 3 },
  { x: -2.3, z: 3.7, wide: 1.5, top: 4.6, hem: 0.32, dye: 'magenta', folds: 3.2, thick: 1.1, seed: 15 }, // (seen on a tablet)
  { x: 1.55, z: 3.6, wide: 1.5, top: 4.6, hem: 0.3, dye: 'magenta', folds: 3.2, thick: 0.9, seed: 4, shades: true }, // prettier-ignore
  { x: -0.47, z: 3, wide: 1.06, top: 4.6, hem: 0.27, dye: 'fuchsia', folds: 2.8, thick: 1, seed: 1, shades: true }, // prettier-ignore
];

/** The lengths of silk in a view (see above): those that can be seen. (v.silk: others, for a look at the yard without them.) */
const sheetsIn = (v) =>
  (v.silk ?? (v.wide ? WIDE : UPRIGHT)).filter(
    ({ x, z, wide }) => v.sx(x + wide / 2, z) > 3 && v.sx(x - wide / 2, z) < v.w - 3
  );

const PHASES = 10;

const TAU = Math.PI * 2;

const TABLE = 65536;

const SINES = Float32Array.from({ length: TABLE }, (_, n) => Math.sin((n / TABLE) * TAU));

/** The sine of x full turns. (Out of a table: the silk takes millions of them.) */
const wave = (x) => SINES[((x + 64) * TABLE) & 65535];

/** How bright a dot is on the screen, for how much light there is: bright light is pressed together. */
const TONES = Uint8ClampedArray.from(
  { length: 1024 },
  (_, n) => 255 * (1 - Math.exp((-n / 256) * 1.5)) ** 0.76
);

const SUNLIGHT = [1.3, 0.94, 0.72];

const SHADE = [0.085, 0.03, 0.115];

/**
 * The folds of a length of silk at a moment (0 to 1): how far its dots stand out, in columns i0 to i1 (of the w that it has) and all h rows, with one more
 * on all sides.
 */
function foldsOf(w, h, i0, i1, { folds, seed }, moment, out) {
  const r = dice(seed * 7919);
  const own = Array.from({ length: 12 }, r);
  const cell = w / folds;
  const W = i1 - i0 + 3;
  const turn = wave(moment); // (so much of each of the folds' own little waves)
  for (let j = 0; j < h + 2; j++) {
    const v = (j - 1) / h;
    const down = clamp(v);
    const grow = (0.3 + 0.7 * down ** 0.55) * cell * 0.15;
    // (how far the folds lean aside at this height)
    const aside =
      (0.3 * wave(0.62 * v - moment + own[0]) + 0.17 * wave(1.35 * v + moment + own[1])) * down ** 0.8 +
      0.25 * wave(v * 0.33 + own[2]);
    const fine =
      0.7 * wave(0.9 * v - moment + own[3]) * v + own[4] + 0.35 * wave(v * 0.8 + own[7]) + turn * 0.03;
    const second = 0.18 + v * 0.27;
    const swing = w * 0.05 * clamp(v * 1.3);
    const [a, b, c] = [own[5] + v * 0.22, v * 0.48 + own[9], own[8] + moment - v * 0.95];
    for (let i = 0, k = j * W; i < W; i++, k++) {
      const u = (i + i0 - 1) / w;
      const p = u * folds + aside + 0.25 * wave(u * 1.43 + a);
      const pleat = wave(p) + 0.32 * wave(2 * p + second) + 0.12 * wave(3 * p + own[6]);
      const small = wave(u * folds * 2.37 + fine) * (0.5 + 0.5 * wave(u * 1.1 + b));
      out[k] = grow * (pleat + 0.24 * small) + swing * wave(u * 0.7 + c);
    }
  }
  return W;
}

/**
 * How a length of silk is painted: its size in dots (w, h), how much of it is in the window (columns i0 to i1), how much `room` there is round it for its
 * edges to move in, and where its picture's first dot goes, [x, y]. lean: how far to the side of it the sun is (-1 to 1); gx and gy: how bright that is behind
 * each of its columns and rows (the two multiplied).
 */
function silkIn(v, sheet) {
  const one = v.far / sheet.z;
  const [w, h] = [Math.round(sheet.wide * one), Math.round((sheet.top - sheet.hem) * one)];
  const room = Math.ceil(one * 0.07);
  const [x0, y] = [Math.round(v.sx(sheet.x, sheet.z) - w / 2), Math.round(v.sy(sheet.top, sheet.z))];
  const i0 = Math.max(-room, -x0 - 2 - room);
  const i1 = Math.min(w + room, v.w - x0 + 2 + room);
  const [sx, sy] = sunIn(v);
  /** How bright the sun still is so many dots away from it. */
  const glow = (d) => Math.exp(-3.2 * (d / v.h) ** 2);
  return {
    w,
    h,
    room,
    i0,
    i1,
    x: x0 + i0,
    y,
    lean: clamp(((sx - x0 - w / 2) / v.h) * 1.6, -1, 1),
    gx: Float32Array.from({ length: i1 - i0 }, (_, i) => glow(x0 + i0 + i - sx)),
    gy: Float32Array.from({ length: h + room }, (_, j) => 1.15 * glow(y + j - sy)),
  };
}

const DEEP = new Float32Array(3e6);

/** Paint a length of silk at a moment in the wind (0 to 1), as a picture of its own. plan: see silkIn. */
function silk(sheet, plan, moment) {
  const { w, h, room, i0, i1, lean, gx, gy } = plan;
  const z = DEEP;
  const W = foldsOf(w, h, i0, i1, sheet, moment, z);
  const dye = DYES[sheet.dye];
  const size = Math.hypot(lean * 0.55, 0.22, 1);
  const [lx, ly, lz] = [(lean * 0.55) / size, -0.22 / size, 1 / size];
  // what comes through for each way the cloth can lean (from across the light to square to it)
  const through = new Float32Array(257 * 3);
  for (let n = 0; n <= 256; n++) {
    const e = n / 256;
    for (let c = 0; c < 3; c++)
      through[n * 3 + c] = e ** 1.4 * SUNLIGHT[c] * Math.exp((-dye[c] * sheet.thick) / Math.max(0.2, e));
  }
  const across = i1 - i0;
  const dots = new Uint8ClampedArray(across * (h + room) * 4);
  const own = sheet.seed * 0.37;
  // (threads that are a bit thicker than others)
  const r = dice(sheet.seed * 31);
  const threads = Float32Array.from({ length: across }, () => 0.96 + r() * 0.08);
  const last = h * W;
  for (let j = 0; j < h + room; j++) {
    const v = j / h;
    const row = (Math.min(j, h - 1) + 1) * W + 1;
    // its edges swing out and in
    const way = clamp(v) ** 1.2 * room * 0.8;
    const left = way * wave(0.7 * v - moment + own);
    const right = w + way * wave(0.7 * v - moment + own + 0.13);
    const wide = w / (right - left);
    const thread = 0.98 + r() * 0.04;
    const light = gy[j] * thread;
    const dim = 0.36 * thread;
    const top = v < 0.03 ? 0.45 + (v / 0.03) * 0.55 : 1; // (it goes over its pole there)
    const from = Math.max(i0, Math.floor(left));
    for (let i = from; i < Math.min(i1, right + 1); i++) {
      // the place in the cloth that's here, between two of its dots
      const u = (i + 0.5 - left) * wide - 0.5;
      const col = Math.min(i1 - 1, Math.max(i0, Math.floor(u)));
      const t = u - col;
      const k = row + col - i0;
      // (where the cloth ends: lower where a fold comes towards us)
      const over = h - room * 0.5 + z[last + col - i0 + 1] * 0.34 - j;
      const there = Math.min(1, over + 1, i + 1 - left, right - i);
      if (there <= 0) continue;
      const zx = ((z[k + 1] - z[k - 1]) * (1 - t) + (z[k + 2] - z[k]) * t) * 0.5;
      const zy = ((z[k + W] - z[k - W]) * (1 - t) + (z[k + W + 1] - z[k - W + 1]) * t) * 0.5;
      const bend = (z[k + 1] + z[k - 1] - 2 * z[k]) * (1 - t) + (z[k + 2] + z[k] - 2 * z[k + 1]) * t;
      const long = 1 / Math.sqrt(zx * zx + zy * zy + 1);
      const e = Math.abs((lz - zx * lx - zy * ly) * long);
      const round = bend > 0 ? 1 + Math.min(0.3, bend * 9) : 1 - Math.min(0.4, -bend * 14);
      const side = i - left < right - i ? i - left : right - i;
      const hemmed = side < 2.5 || over < room * 0.5 ? 0.72 : 1; // (its edges are turned over: twice as thick)
      const strong = (dim + light * gx[i - i0]) * round * hemmed * threads[i - i0] * top;
      // the sheen on our side of it
      const shine = (zy * 0.35 - zx * 0.25 + 0.9) * long;
      const s4 = shine * shine * shine * shine;
      const s16 = s4 * s4 * s4 * s4;
      const gloss = shine > 0 ? s16 * s16 * s4 * 0.12 : 0;
      const n = ((e < 1 ? e * 256 : 256) | 0) * 3;
      const at = (j * across + i - i0) * 4;
      dots[at] = TONES[Math.min(1023, (strong * through[n] + SHADE[0] + gloss) * 256) | 0];
      dots[at + 1] = TONES[Math.min(1023, (strong * through[n + 1] + SHADE[1] + gloss * 0.6) * 256) | 0];
      dots[at + 2] = TONES[Math.min(1023, (strong * through[n + 2] + SHADE[2] + gloss * 0.9) * 256) | 0];
      dots[at + 3] = there * 255;
    }
  }
  return { w: across, h: h + room, dots };
}

const WALL = 14;

const ARCH = { every: 3.3, half: 1.08, spring: 2.15 };

// What's seen, from dark to light or from high to low:
const SKY = colours('#34103f #4a1650 #6e2163 #9c3172 #cf4f78 #f27c6e #ffab6a #ffd28a');

const PLASTER = colours('#2c0f33 #47183f #672650 #8a3960 #b25a70 #dc8a7c #ffc592');

const STONE = colours('#341338 #4c1c47 #6a2a55 #8c4063 #b86a72 #eaa67e #ffdba0');

const GARDEN = colours('#8e2f64 #c94c6a #f58264 #ffb765 #ffe09a #fff4cf');

/** A colour from a list, v from 0 to 1, run together smoothly. */
function tint(list, v) {
  const at = clamp(v) * (list.length - 1);
  const n = Math.min(list.length - 2, Math.floor(at));
  return mix(list[n], list[n + 1], at - n);
}

/** How far a point of the arcade (x from an arch's middle, y up) is from the edge of the opening there, in metres: under 0, it's in it. */
function opening(x, y) {
  const a = Math.abs(x);
  if (y < ARCH.spring) return Math.max(a - ARCH.half, -y);
  // (it ends in a point, and its edge goes in and out in nine scallops)
  const turn = Math.atan2(y - ARCH.spring, a);
  const up = Math.sin(turn);
  const scallop = Math.abs(Math.sin(turn * 4.5 + Math.PI / 4.6)) ** 0.8;
  return Math.hypot(a, y - ARCH.spring) - ARCH.half * (0.9 + 0.13 * scallop + 0.3 * up ** 9);
}

/**
 * Paint the yard behind the silk: the arcade at its far end with the sun low in one of its arches, the sky over it, and its floor of stone, which has the
 * sunlight on it, and the silk's colours.
 */
function yard(v) {
  const { w, h, far, line, mid, eye } = v;
  const dots = new Uint8ClampedArray(w * h * 4);
  const [sx, sy] = sunIn(v);
  const q = WALL / far; // metres to a dot, on the arcade
  const sunX = (sx - mid) * q; // (one of its arches stands right before the sun)
  const [aside, up] = [(sx - mid) / far, (line - sy) / far]; // which way the sun is
  /** Which arch a point is nearest to, and how far it is from the middle of that. */
  const local = (x) => ((((x - sunX) / ARCH.every + 0.5) % 1) + 1) % 1 * ARCH.every - ARCH.every / 2; // prettier-ignore
  const sheets = sheetsIn(v);
  for (let j = 0, k = 0; j < h; j++)
    for (let i = 0; i < w; i++, k += 4) {
      const [a, b] = [(i + 0.5 - sx) / h, (j + 0.5 - sy) / h];
      const d2 = a * a + b * b;
      const halo = Math.exp(-d2 * 26) * 0.62 + Math.exp(-d2 * 4) * 0.34;
      let c;
      const y = eye.y - (j + 0.5 - line) * q;
      if (y > 0) {
        const x = (i + 0.5 - mid) * q;
        const lx = local(x);
        // (its top: a row of rounded battlements)
        const tooth = Math.abs((((x * 1.35 + 50) % 1) - 0.5) / 1.35);
        const top = 4.86 + (tooth < 0.25 ? 0.16 + 0.3 * Math.sqrt(1 - (tooth / 0.25) ** 2) : 0);
        // the sky, over it
        const high = clamp((line - j) / line);
        const cloud =
          clamp(cloudy(i / (h * 0.2) + 3, j / (h * 0.022), 5) - 0.5) * 2.4 * clamp(1.25 - high * 1.2);
        const above = mix(tint(SKY, 0.94 - high * 0.94 + cloud * 0.12 - Math.abs(a) * 0.14), [255, 190, 140], cloud * 0.4 * clamp(1 - Math.abs(a))); // prettier-ignore
        const over = clamp(0.5 + (y - top) / q);
        c = above;
        if (over < 1) {
          // the arcade: in the shade, but for the light that comes round the edges of its openings
          const d = opening(lx, y);
          const own = (cloudy(x * 1.7, y * 1.7, 8) - 0.5) * 0.12;
          let light = 0.24 + own + 0.1 * clamp(y / 5) + 0.34 * Math.exp(-Math.max(0, d) / 0.22);
          // (a band round each arch, a ledge over them, and a row of small lights in the wall)
          const band = Math.min(Math.abs(d - 0.2), Math.abs(d - 0.3));
          light += 0.13 * clamp(1 - band / 0.035) * (d > 0.05 ? 1 : 0);
          const ledge = y - 4.12;
          if (ledge > 0 && ledge < 0.3)
            light += ledge < 0.06 ? -0.14 : ledge > 0.22 ? 0.16 : 0.05 * ((x * 4 + 90) % 1 > 0.5 ? 1 : -1);
          const pane = Math.max(
            Math.abs((((x * 2.1 + 70) % 1) - 0.5) / 2.1) - 0.11,
            Math.abs(y - 4.62) - 0.12
          );
          light += 0.34 * clamp(0.5 - pane / q) * (0.5 + halo);
          const wall = tint(PLASTER, light);
          const open = clamp(0.5 - d / q);
          const hedge = 0.7 + 0.3 * noise(x * 1.9, 3, 4) + 0.1 * noise(x * 7, 5, 4);
          const beyond = tint(GARDEN, 0.26 + 0.2 * clamp(1 - y / 3.6) + halo * 0.72 - 0.24 * clamp(0.5 - (y - hedge) / q)); // prettier-ignore
          c = mix(mix(wall, beyond, open), above, over);
        }
      } else {
        // the floor: slabs of stone, smooth enough to shine
        const z = (eye.y * far) / (j + 0.5 - line);
        const x = ((i + 0.5 - mid) / far) * z;
        const one = far / z;
        const flat = (one * eye.y) / z; // dots to a metre, ahead
        const row = Math.floor(z / 0.9);
        const [f, g] = [(x / 1.2 + (row % 2) * 0.5 + 60) % 1, (z / 0.9) % 1];
        const joint = Math.min(1, clamp(1.1 - Math.min(f, 1 - f) * 1.2 * one) + clamp(1.1 - Math.min(g, 1 - g) * 0.9 * flat)) * clamp(flat / 14); // prettier-ignore
        const own = (chance(Math.floor(x / 1.2 + (row % 2) * 0.5 + 60), row, 3) - 0.5) * 0.09 + (cloudy(x * 1.3, z * 1.3, 11) - 0.5) * 0.14; // prettier-ignore
        // the sun comes in through the arches, in long bands
        const on = WALL - z;
        const beam = clamp(
          0.5 - opening(local(x + on * aside), Math.max(0.01, on * up)) / (0.05 + on * 0.028)
        );
        const shine = Math.exp(-((a * (1.6 + b * 1.2)) ** 2) * 30) * Math.exp(-b * 2.4); // (and it's mirrored, towards us)
        let light = 0.2 + own - joint * 0.16 + beam * (0.3 + 0.12 * clamp(1 - z / 14)) + shine * 0.3;
        // each length of silk takes some of it away, and gives it a colour of its own
        let [cr, cg, cb] = [0, 0, 0];
        for (const { x: mx, z: mz, wide, dye } of sheets) {
          const ahead = (mz - z) / 2.2;
          if (ahead < -0.25 || ahead > 1) continue;
          const within = clamp((wide / 2 + 0.14 - Math.abs(x - mx + (mz - z) * aside * 0.5)) / 0.3);
          const pool = within * eased(clamp(ahead * 4 + 1)) * (1 - ahead) ** 0.8 * 0.8;
          if (pool <= 0) continue;
          light -= pool * 0.1;
          const t = DYES[dye];
          cr += pool * Math.exp(-t[0] * 0.8);
          cg += pool * Math.exp(-t[1] * 0.8);
          cb += pool * Math.exp(-t[2] * 0.8);
        }
        c = tint(STONE, light);
        c = [c[0] + cr * 74, c[1] + cg * 60, c[2] + cb * 74];
      }
      // the sun itself, and the light that hangs round it
      const disc = clamp((0.034 - Math.sqrt(d2)) * h * 0.5);
      const near = 1 - clamp(halo) * 0.5;
      dots[k] = 255 - (255 - c[0]) * near * (1 - disc) * (1 - halo * 0.3);
      dots[k + 1] = Math.max(c[1], c[1] * near + halo * 102) * (1 - disc) + 250 * disc;
      dots[k + 2] = Math.max(c[2], c[2] * near + halo * 58) * (1 - disc) + 226 * disc;
      dots[k + 3] = 255;
    }
  return { w, h, dots };
}

/** A canvas w by h dots, wherever this runs: one without a page in a worker, an ordinary one on the page. */
const canvasFor = (w, h) =>
  typeof document === 'undefined'
    ? new OffscreenCanvas(w, h)
    : Object.assign(document.createElement('canvas'), { width: w, height: h });

/**
 * Something drawn by itself, as dots: draw(ctx) draws it in the scene's own places, of which the box from (x0, y0) to (x1, y1) is kept, as far as it's in
 * the picture. Gives { w, h, dots, x, y }: x and y say where it goes.
 */
function drawn(v, [x0, y0, x1, y1], draw) {
  const [x, y] = [Math.max(0, Math.floor(x0)), Math.max(0, Math.floor(y0))];
  const w = Math.max(1, Math.min(v.w, Math.ceil(x1)) - x);
  const h = Math.max(1, Math.min(v.h, Math.ceil(y1)) - y);
  const ctx = canvasFor(w, h).getContext('2d', { willReadFrequently: true });
  ctx.translate(-x, -y);
  ctx.lineCap = ctx.lineJoin = 'round';
  draw(ctx);
  return { w, h, dots: ctx.getImageData(0, 0, w, h).data, x, y };
}

/** A gradient from (x0, y0) to (x1, y1): its colours, evenly spread, or [how far along, colour] each. */
function run(ctx, x0, y0, x1, y1, list) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  list.forEach((c, n) =>
    Array.isArray(c) ? g.addColorStop(...c) : g.addColorStop(n / (list.length - 1), c)
  );
  return g;
}

/** A round one: from its middle (x, y) out to q dots. */
function rounded(ctx, x, y, q, list) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, q);
  list.forEach((c, n) =>
    Array.isArray(c) ? g.addColorStop(...c) : g.addColorStop(n / (list.length - 1), c)
  );
  return g;
}

/** Draw a marigold, its middle at (x, y), q dots across (half). r: random numbers. */
function marigold(ctx, r, x, y, q) {
  const warm = r() * 0.5;
  ctx.fillStyle = rounded(ctx, x - q * 0.2, y - q * 0.3, q * 1.25, ['#c4481c', warm > 0.25 ? '#f47a1c' : '#ffa01f', '#ffce5a']); // prettier-ignore
  ctx.beginPath();
  const petals = Math.max(7, Math.round(q * 1.3));
  for (let n = 0; n <= petals * 2; n++) {
    const a = (n / (petals * 2)) * TAU + warm;
    const d = q * (n % 2 ? 0.84 : 1);
    ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  ctx.fill();
  if (q < 4) return;
  // (rings of petals in it, each with a dark side)
  ctx.lineWidth = Math.max(0.6, q * 0.09);
  for (const [d, c] of [
    [0.72, 'rgba(150, 40, 20, 0.4)'],
    [0.46, 'rgba(140, 34, 20, 0.5)'],
    [0.62, 'rgba(255, 224, 130, 0.5)'],
    [0.34, 'rgba(255, 214, 120, 0.45)'],
  ]) {
    // prettier-ignore
    ctx.strokeStyle = c;
    ctx.beginPath();
    for (let n = 0; n < 9; n++) {
      const a = (n / 9) * TAU + d * 9;
      ctx.moveTo(x + Math.cos(a - 0.3) * q * d, y + Math.sin(a - 0.3) * q * d);
      ctx.quadraticCurveTo(x + Math.cos(a) * q * (d + 0.16), y + Math.sin(a) * q * (d + 0.16), x + Math.cos(a + 0.3) * q * d, y + Math.sin(a + 0.3) * q * d); // prettier-ignore
    }
    ctx.stroke();
  }
}

/** Draw a string of marigolds that hangs from one point to another ([x, y] each), `sag` dots deep, each q across (half). */
function garland(ctx, r, [x0, y0], [x1, y1], sag, q) {
  const many = Math.ceil((Math.hypot(x1 - x0, y1 - y0) + (sag * sag * 2.67) / Math.max(1, Math.abs(x1 - x0))) / (q * 1.55)); // prettier-ignore
  for (let n = 0; n <= many; n++) {
    const t = n / many;
    marigold(ctx, r, x0 + (x1 - x0) * t + (r() - 0.5) * q * 0.3, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t) + (r() - 0.5) * q * 0.3, q * (0.9 + r() * 0.2)); // prettier-ignore
  }
}

/** Draw a bamboo pole from x0 to x1, its middle at y, q dots thick (half). */
function bamboo(ctx, x0, x1, y, q, every) {
  ctx.fillStyle = run(ctx, 0, y - q, 0, y + q, ['#ffcf92', '#c47a5c', '#7c3d50', '#4a1f3e']);
  ctx.fillRect(x0, y - q, x1 - x0, q * 2);
  for (let x = x0 + every * 0.4; x < x1; x += every) {
    ctx.fillStyle = run(ctx, 0, y - q * 1.15, 0, y + q * 1.15, ['#ffdca6', '#d08a64', '#8a4655', '#56254a']);
    ctx.fillRect(x - q * 0.32, y - q * 1.16, q * 0.64, q * 2.32);
    ctx.fillStyle = 'rgba(50, 14, 44, 0.5)';
    ctx.fillRect(x + q * 0.32, y - q, Math.max(0.7, q * 0.14), q * 2);
  }
}

// How high up the pole of the middle row of silk is, and how far off.
const MIDDLE = { y: 4.17, wide: 5.55, upright: 4.2 };

/** The low pole that skeins of silk hang from, and the cats walk along, in a view: { y, z (metres), from, to (x) }. */
const railIn = (v) =>
  v.wide ? { y: 1.42, z: 6.9, from: -4.6, to: 4.9 } : { y: 1.72, z: 5.4, from: -2, to: 2.3 };

/** Where the copper vat is in a view: { x, z, r: half as wide as it is, tall }. */
const vatIn = (v) =>
  v.wide ? { x: 0.3, z: 6.3, r: 0.72, tall: 0.78 } : { x: 0.72, z: 4.9, r: 0.5, tall: 0.62 };

/** Where the end of the paddle in it is, on the picture: [column, row]. */
const paddleIn = (v) => {
  const { x, z, r, tall } = vatIn(v);
  return [v.sx(x + r * 0.6, z), v.sy(tall + r * 1.25, z)];
};

const YARNS = [
  ['#ff9fd0', '#e8349a', '#8a1262'],
  ['#ffe09a', '#f7a52c', '#a8501f'],
  ['#d9a2f0', '#8f3bb8', '#4a1670'],
  ['#ffb7a6', '#f2606c', '#98264e'],
];

/** Paint the pole of the middle row, with marigolds hanging between its lengths of silk. */
function topPole(v) {
  const z = v.wide ? MIDDLE.wide : MIDDLE.upright;
  const one = v.far / z;
  const [y, q] = [v.sy(MIDDLE.y, z), 0.045 * one];
  const r = dice(4);
  const spans = v.wide ? [[-4.6, -2.25, 0.4], [-0.3, 1.18, 0.38], [3.12, 5, 0.4]] : [[0.1, 1.12, 0.34]]; // prettier-ignore
  return drawn(v, [0, y - q * 3, v.w, y + one * 0.72], (ctx) => {
    // (the marigolds hang in front of it)
    bamboo(ctx, 0, v.w, y, q, one * 0.62);
    for (const [a, b, sag] of spans) garland(ctx, r, [v.sx(a, z), y + q], [v.sx(b, z), y + q], sag * one, one * 0.052); // prettier-ignore
  });
}

/** Paint the low pole with its skeins of silk. */
function rail(v) {
  const { y, z, from, to } = railIn(v);
  const one = v.far / z;
  const [x0, x1, yy, q] = [v.sx(from, z), v.sx(to, z), v.sy(y, z), 0.038 * one];
  const r = dice(12);
  return drawn(v, [x0 - q * 4, yy - q * 4, x1 + q * 4, v.sy(0, z) + 4], (ctx) => {
    // its legs, crossed at the top
    ctx.lineWidth = q * 1.7;
    for (const x of [from + 0.05, (from + to) / 2 - 2.1, to - 0.05])
      for (const way of [-1, 1]) {
        ctx.strokeStyle = run(ctx, v.sx(x, z), 0, v.sx(x, z) + q * 2, 0, ['#4f2140', '#8f4b55']);
        ctx.beginPath();
        ctx.moveTo(v.sx(x - way * 0.07, z), yy - q * 2.6);
        ctx.lineTo(v.sx(x + way * 0.34, z), v.sy(0, z));
        ctx.stroke();
      }
    bamboo(ctx, x0, x1, yy, q, one * 0.5);
    for (let x = from + 0.3, n = 0; x < to - 0.3; n++) {
      const [wide, tall] = [(0.13 + r() * 0.05) * one, (0.52 + r() * 0.16) * one];
      const [pale, full, deep] = YARNS[(n * 7 + Math.floor(r() * 2)) % 4];
      const cx = v.sx(x, z);
      const top = yy - q * 1.3;
      // (a loop of yarn over the pole, its foot rounded, a bit twisted)
      ctx.fillStyle = run(ctx, 0, top, 0, top + tall, [[0, pale], [0.12, full], [0.55, full], [1, deep]]); // prettier-ignore
      ctx.beginPath();
      ctx.moveTo(cx - wide * 0.4, top);
      ctx.bezierCurveTo(cx - wide * 0.6, top + tall * 0.4, cx - wide * 0.62, top + tall, cx, top + tall);
      ctx.bezierCurveTo(
        cx + wide * 0.62,
        top + tall,
        cx + wide * 0.6,
        top + tall * 0.4,
        cx + wide * 0.4,
        top
      );
      ctx.fill();
      ctx.lineWidth = Math.max(0.6, one * 0.006);
      for (let k = -3; k <= 3; k++) {
        ctx.strokeStyle = k % 2 ? 'rgba(255, 225, 220, 0.34)' : 'rgba(60, 8, 50, 0.34)';
        ctx.beginPath();
        ctx.moveTo(cx + k * wide * 0.11, top + q * 0.4);
        ctx.quadraticCurveTo(cx + k * wide * 0.16, top + tall * 0.5, cx + k * wide * 0.1, top + tall * (0.97 - Math.abs(k) * 0.05)); // prettier-ignore
        ctx.stroke();
      }
      x += wide / one + 0.05 + r() * 0.16 + (r() > 0.8 ? 0.3 : 0);
    }
  });
}

/** Paint the copper vat, full of dye, with a paddle in it. */
function vat(v) {
  const { x, z, r, tall } = vatIn(v);
  const one = v.far / z;
  const [cx, top, foot, q] = [v.sx(x, z), v.sy(tall, z), v.sy(0, z), r * one];
  const flat = (v.eye.y - tall) / z; // how round its mouth looks from here
  const ry = q * flat * 1.25;
  return drawn(v, [cx - q * 1.5, top - q * 1.4, cx + q * 1.5, foot + q * 0.3], (ctx) => {
    // its shadow comes towards us
    ctx.fillStyle = run(ctx, 0, foot - ry, 0, foot + q * 0.3, [
      'rgba(40, 8, 40, 0.75)',
      'rgba(40, 8, 40, 0)',
    ]);
    ctx.beginPath();
    ctx.ellipse(cx, foot, q * 1.02, q * 0.26, 0, 0, TAU);
    ctx.fill();
    /** The outline of its belly. */
    const belly = () => {
      ctx.beginPath();
      ctx.moveTo(cx - q, top);
      ctx.bezierCurveTo(
        cx - q * 1.2,
        top + (foot - top) * 0.5,
        cx - q * 0.96,
        foot,
        cx - q * 0.5,
        foot + ry * 0.5
      );
      ctx.quadraticCurveTo(cx, foot + ry * 0.9, cx + q * 0.5, foot + ry * 0.5);
      ctx.bezierCurveTo(cx + q * 0.96, foot, cx + q * 1.2, top + (foot - top) * 0.5, cx + q, top);
      ctx.closePath();
    };
    belly();
    ctx.fillStyle = run(ctx, cx - q * 1.1, 0, cx + q * 1.1, 0, [[0, '#ffb06a'], [0.05, '#b4563e'], [0.2, '#6e2a3c'], [0.45, '#8f3c42'], [0.56, '#b75a4a'], [0.72, '#7a2f40'], [0.93, '#c9684a'], [1, '#ffd394']]); // prettier-ignore
    ctx.fill();
    ctx.fillStyle = run(ctx, 0, top, 0, foot + ry, ['rgba(60, 12, 50, 0.15)', 'rgba(50, 10, 46, 0.1)', 'rgba(196, 40, 130, 0.38)']); // prettier-ignore
    ctx.fill();
    // a band round it, with rivets
    ctx.strokeStyle = 'rgba(255, 190, 130, 0.5)';
    ctx.lineWidth = Math.max(1, q * 0.03);
    for (const k of [0.16, 0.27]) {
      ctx.beginPath();
      ctx.ellipse(cx, top + (foot - top) * k, q * (1.03 + k * 0.2), ry, 0, 0.06 * Math.PI, 0.94 * Math.PI);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffd9a0';
    for (let n = 1; n < 12; n++) {
      const a = (n / 12) * Math.PI;
      ctx.beginPath();
      ctx.arc(
        cx + Math.cos(a) * q * 1.07,
        top + (foot - top) * 0.215 + Math.sin(a) * ry,
        Math.max(0.8, q * 0.018),
        0,
        TAU
      );
      ctx.fill();
    }
    // its mouth: the far side of its rim, the dye, and the near side
    ctx.fillStyle = '#4a1834';
    ctx.beginPath();
    ctx.ellipse(cx, top, q * 1.05, ry * 1.1, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = rounded(ctx, cx + q * 0.3, top - ry * 0.3, q * 1.3, [
      '#ffc9dc',
      '#ff5cb4',
      '#d31a86',
      '#7c0f5c',
    ]);
    ctx.beginPath();
    ctx.ellipse(cx, top + ry * 0.12, q * 0.93, ry * 0.86, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = run(ctx, cx - q, 0, cx + q, 0, ['#ffc98c', '#b4563e', '#d98058', '#ffe0a8']);
    ctx.lineWidth = Math.max(1.4, q * 0.055);
    ctx.beginPath();
    ctx.ellipse(cx, top, q * 1.05, ry * 1.1, 0, 0, TAU);
    ctx.stroke();
    // the paddle that stands in it
    ctx.lineWidth = q * 0.085;
    ctx.strokeStyle = run(ctx, cx, 0, cx + q * 1.2, 0, ['#7a3d48', '#e0a070']);
    ctx.beginPath();
    ctx.moveTo(cx + q * 0.25, top + ry * 0.3);
    ctx.lineTo(...paddleIn(v));
    ctx.stroke();
  });
}

/** Where the baskets of powder are in a view, near us and in its corners: { x, z, r, tall, dye: which colour }. */
const basketsIn = (v) => {
  const [z, r, tall, inwards] = v.wide ? [3.1, 0.4, 0.4, 0.44] : [2.5, 0.27, 0.3, 0.18];
  const x = (v.w / 2 / v.far) * z - inwards; // (so far from the middle)
  return [
    { x: -x, z, r, tall, dye: 0 },
    { x, z: z + 0.05, r: r + 0.01, tall: tall - 0.03, dye: 1 },
  ];
};

const POWDERS = [
  ['#5c0a4a', '#a8127a', '#e8289c', '#ff6cbc', '#ffc4e0'],
  ['#8f3a14', '#d8701a', '#f9a62a', '#ffcb58', '#fff0b4'],
];

/** Paint a basket with a heap of powder in it. */
function basket(v, { x, z, r, tall, dye }) {
  const one = v.far / z;
  const [cx, top, q] = [v.sx(x, z), v.sy(tall, z), r * one];
  const [high, flat] = [tall * one, ((v.eye.y - tall) / z) * 0.92];
  const ry = q * flat;
  const heap = q * 0.98; // how high the powder is heaped up over the rim
  const c = POWDERS[dye];
  const rnd = dice(17 + dye * 5);
  return drawn(v, [cx - q * 1.3, top - heap * 1.15, cx + q * 1.3, top + high + ry + q * 0.2], (ctx) => {
    // its side, woven: short bands that go over and under
    const [rows, around] = [7, 26];
    ctx.fillStyle = '#3a1232';
    ctx.beginPath();
    ctx.ellipse(cx, top + high, q * 0.84, ry * 0.84, 0, 0, Math.PI);
    ctx.lineTo(cx - q, top);
    ctx.lineTo(cx + q, top);
    ctx.fill();
    for (let row = rows - 1; row >= 0; row--)
      for (let n = 0; n < around; n++) {
        const [a0, a1] = [n - 0.08, n + 1.08].map((k) => ((k + (row % 2) * 0.5) / around) * Math.PI);
        if (a1 > Math.PI + 0.1) continue;
        /** A point on it: round it by a, f of the way down. */
        const at = (a, f) => {
          const wide = 1 - 0.16 * f;
          return [cx - Math.cos(a) * q * wide, top + high * f + Math.sin(a) * ry * wide];
        };
        const [f0, f1] = [row / rows + 0.01, (row + 0.86) / rows];
        const mid = (a0 + a1) / 2;
        const light = 0.34 + 0.2 * Math.sin(mid) + 0.34 * clamp((Math.abs(mid - Math.PI / 2) - 1.25) * 4) + (rnd() - 0.5) * 0.16 - (row / rows) * 0.12; // prettier-ignore
        const shade1 = tint(WICKER, light).map(Math.round);
        ctx.fillStyle = `rgb(${shade1})`;
        ctx.beginPath();
        ctx.moveTo(...at(a0, (f0 + f1) / 2));
        ctx.quadraticCurveTo(...at(mid, f0 - 0.03), ...at(a1, (f0 + f1) / 2));
        ctx.quadraticCurveTo(...at(mid, f1 + 0.03), ...at(a0, (f0 + f1) / 2));
        ctx.fill();
      }
    // the heap, in rings from its foot to its tip: bright along its edge, where the sun comes round it
    const layers = Math.ceil(heap * 1.2);
    for (let n = 0; n <= layers; n++) {
      const f = n / layers;
      const wide = q * 0.93 * (1 - f) ** 0.9 + 0.5;
      const y = top - heap * f ** 0.94;
      ctx.fillStyle = run(ctx, cx - wide, 0, cx + wide, 0, [[0, c[3]], [0.09, c[2]], [0.36, c[1]], [0.6, mixed(c[1], c[2], f * 0.7)], [0.86, c[2]], [0.95, c[3]], [1, c[4]]]); // prettier-ignore
      ctx.beginPath();
      ctx.ellipse(cx, y, wide, Math.max(0.6, wide * flat), 0, 0, TAU);
      ctx.fill();
    }
    // (grains, and where it has slid down)
    for (let n = 0; n < q * 5; n++) {
      const f = rnd() ** 1.6 * 0.92;
      const a = rnd() * Math.PI;
      const wide = q * 0.9 * (1 - f) ** 0.9;
      ctx.fillStyle = rnd() > 0.5 ? `${c[4]}66` : `${c[0]}55`;
      ctx.fillRect(cx - Math.cos(a) * wide, top - heap * f ** 0.94 + Math.sin(a) * wide * flat, 1.2, 1.2);
    }
    // the rim: a thick plait
    ctx.lineWidth = q * 0.085;
    for (let n = 0; n < 34; n++) {
      const a = (n / 34) * Math.PI;
      const edge = Math.abs(a - Math.PI / 2) > 1.2 ? 0.34 : 0;
      ctx.strokeStyle = `rgb(${tint(WICKER, 0.5 + edge + (n % 2) * 0.16).map(Math.round)})`;
      ctx.beginPath();
      ctx.ellipse(cx, top, q * 1.02, ry * 1.02, 0, a, a + 0.1);
      ctx.stroke();
    }
  });
}

const WICKER = colours('#4a1b3a #7a3648 #a85a52 #d08a62 #f2bd84 #ffe6b4');

/** Two colours ('#rrggbb') mixed, for a canvas. */
const mixed = (a, b, t) => `rgb(${mix(...colours(`${a} ${b}`), t).map(Math.round)})`;

const PUFF = 64;

// its colours, each from its shaded side to where the sun is on it
const CLOUDS = [
  colours('#a80f78 #f02c9e #ff9fd2'),
  colours('#d9741c #ffb02e #ffe79a'),
  colours('#6a2396 #a63ccf #dca4f2'),
  colours('#c23352 #ff6a5e #ffc4a4'),
  colours('#e07ab0 #ffc4e2 #fff2f4'),
];

/** Paint puffs of powder, soft and lumpy: three shapes of it (across) in each of the colours (down). */
function puffs() {
  const [w, h] = [PUFF * 3, PUFF * CLOUDS.length];
  const dots = new Uint8ClampedArray(w * h * 4);
  for (let j = 0, k = 0; j < h; j++)
    for (let i = 0; i < w; i++, k += 4) {
      const [kind, tone] = [Math.floor(i / PUFF), Math.floor(j / PUFF)];
      const [a, b] = [((i % PUFF) + 0.5) / PUFF - 0.5, ((j % PUFF) + 0.5) / PUFF - 0.5];
      const lump = cloudy(a * 5 + kind * 9 + 20, b * 5 + 30, 40 + kind);
      const body = clamp((0.46 - Math.hypot(a, b) + (lump - 0.5) * 0.34) * 5);
      const light = clamp(0.5 - b * 0.9 + (lump - 0.5) * 1.5 + a * 0.3);
      dots.set([...tint(CLOUDS[tone], light), eased(body) * 235], k);
    }
  return { w, h, dots };
}

/**
 * Silk Yard's pictures, w by h dots, each { w, h, dots } (x and y say where a smaller one goes): the yard; the low pole with its skeins, the vat, and the
 * pole over them; puffs of powder; the two baskets; and then each length of silk (sheetsIn), in all of its PHASES. (over: see yardView)
 */
function* silkPictures(w, h, over) {
  const v = yardView(w, h, over);
  yield yard(v);
  yield rail(v);
  yield vat(v);
  yield topPole(v);
  yield puffs();
  for (const it of basketsIn(v)) yield basket(v, it);
  for (const sheet of sheetsIn(v)) {
    const plan = silkIn(v, sheet);
    for (let n = 0; n < PHASES; n++) yield silk(sheet, plan, n / PHASES);
  }
}

// ---------------- what there is to show ----------------

/** For SHOWS: the scene as it is in a wide window, seen up close. at: the place that's in the middle ([x, y, z], metres); tall: how many metres of it fit in the height; bare: is it without the silk? */
function close([x, y, z], tall, bare) {
  /** How it's looked at. */
  const aim = (w, h) => {
    const one = h / tall; // dots to a metre there
    return {
      far: one * z,
      line: h / 2 - (1.6 - y) * one,
      mid: w / 2 - x * one,
      wide: true,
      ...(bare && { silk: [] }),
    };
  };
  return {
    /** Its pictures. */
    paint: (w, h) => silkPictures(w, h, aim(w, h)),
    /** Plays it. */
    play: (w, h, pics) => silkPlay(w, h, pics, aim(w, h)),
  };
}
/**
 * For SHOWS: somebody from the yard by itself. make: gives its parts (see `calf`); size: how high it is, in parts of the picture; at: where its feet are, in the
 * same; room: see `actor`; does(t, win): what it does, as `make` takes it; clouds(w, h): the powder of its win (see `burst`), if there is any; under(ctx, w, h): draws what it stands on.
 */
const byItself = (make, size, at, room, does, clouds, under) => ({
  /** Only the puffs of powder have to be painted. */
  paint: () => (clouds ? [puffs()] : []),
  /** It's drawn for each picture, or taken from those that were drawn before. */
  play(w, h, [powder]) {
    const who = actor(make, h * size, room, sketch, { rim: Math.max(1, h / 190) });
    const [haze, sheet] = [sketch(Math.ceil(w / 3), Math.ceil(h / 3), () => {}), powder && canvasOf(powder)];
    const all = clouds?.(w, h);
    /** Draw it for a moment. */
    return (ctx, t, win) => {
      ctx.clearRect(0, 0, w, h);
      under?.(ctx, w, h);
      who.draw(ctx, does(t, win), w * at[0], h * at[1]);
      if (win != null && all) drawPuffs(ctx, haze, sheet, all, win);
    };
  },
});
/**
 * For SHOWS: something that's painted by itself. paintIt: paints it, in a view (see `basket`); look(w, h): that view; clouds(v): the powder of its win (see `burst`);
 * more(ctx, v, t, win, tools): draws what moves on it (tools: made by kit(v), once).
 */
const painted1 = (paintIt, look, clouds, kit, more) => ({
  /** It, and the puffs of powder. */
  *paint(w, h) {
    yield paintIt(yardView(w, h, look(w, h)));
    yield puffs();
  },
  /** Shows it. */
  play(w, h, [it, powder]) {
    const v = yardView(w, h, look(w, h));
    const [still, sheet] = [it, powder].map(canvasOf);
    const haze = sketch(Math.ceil(w / 3), Math.ceil(h / 3), () => {});
    const [all, tools] = [clouds(v), kit?.(v)];
    /** Draw it for a moment. */
    return (ctx, t, win) => {
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(still, it.x, it.y);
      more?.(ctx, v, t, win, tools);
      if (win != null) drawPuffs(ctx, haze, sheet, all, win);
    };
  },
});
/** The basket of powder in the middle of its own picture. dye: which colour. */
const HEAP = { x: 0, z: 3.1, r: 0.4, tall: 0.4 };
/** For SHOWS: a basket of powder. tones: the colours of its puffs. */
const basketOf = (dye, tones) =>
  painted1(
    (v) => basket(v, { ...HEAP, dye }),
    (w, h) => ({ far: w * 0.84 * HEAP.z, line: h * 0.6 - 1.2 * w * 0.84, mid: w / 2 }),
    (v) =>
      burst(seeded(51), 24, v.w / 2, v.sy(HEAP.tall + 0.24, HEAP.z), 0.15, 2.7, v.w * 0.13, tones, 0, 3.2)
  );
const SHOWS = {
  scene: { paint: silkPictures, play: silkPlay },
  silk: close([-1.28, 2.3, 5.6], 4.3),
  shadows: close([2.2, 1.24, 5.5], 2.5),
  arches: close([0.6, 2.7, 14], 7.6, true),
  skeins: close([1.5, 1.3, 6.9], 1.7, true),
  marigolds: close([-3, 3.96, 5.55], 1.15, true),
  elephant: byItself(
    calf,
    0.62,
    [0.57, 0.92],
    [0.92, 1.35, 0.06],
    (t, win) => calfAt(t, win).how,
    (w, h) =>
      burst(seeded(51), 34, w * 0.57 - h * 0.43, h * 0.2, 1, 2.9, h * 0.1, [0, 1, 0, 2, 1, 3], 1.7, 1.6)
  ),
  cat: byItself(catSits, 0.78, [0.44, 0.94], [0.75, 1.15, 0.08], sitterDoes, (w, h) => {
    // (from both sides of it)
    const r = seeded(51);
    return [0.12, 0.84].flatMap((x, n) =>
      burst(r, 12, w * x, h, 0.2, 2.3, h * 0.13, [1, 0, 3, 1], n ? 0.2 : -0.1, 7)
    );
  }),
  walker: byItself(
    catWalks,
    0.54,
    [0.5, 0.8],
    [1.05, 1.25, 0.08],
    // (in a win it's in more of a hurry)
    (t, win) => ({
      step: inSteps((t * (win == null ? 1 : 1.8)) % 1, 16) % 1,
      tail: inSteps(Math.sin(t * 6.283), 3),
      blink: t % 3.7 < 0.14 ? 1 : 0,
    }),
    null,
    (ctx, w, h) => bamboo(ctx, 0, w, h * 0.823, h * 0.024, h * 0.4)
  ),
  parakeet: byItself(
    parakeetFlies,
    0.52,
    [0.42, 0.54],
    [1.1, 0.9, 0.9],
    (t, win) => ({ flap: inSteps(Math.sin(t * (win == null ? 17 : 27)), 4) }),
    null
  ),
  pink: basketOf(0, [0, 0, 2, 0, 3]),
  gold: basketOf(1, [1, 1, 3, 1]),
  vat: painted1(
    vat,
    // (near enough to fill the picture, with room for the bird over it)
    (w, h) => {
      const { x, z } = vatIn({ wide: true });
      const one = w / 2.25;
      return { far: one * z, line: h * 0.93 - 1.6 * one, mid: w * 0.47 - x * one, wide: true };
    },
    // (out of its mouth)
    (v) => {
      const { x, z, tall } = vatIn(v);
      return burst(seeded(51), 20, v.sx(x, z), v.sy(tall, z), 0.2, 2.6, v.w * 0.13, [0, 2, 4, 0], -0.15, 4);
    },
    (v) => actor(parakeetSits, (v.far / vatIn(v).z) * 0.34, [0.45, 1.1, 0.85], sketch, { rim: 1.1 }),
    (ctx, v, t, win, bird) =>
      bird.draw(ctx, { turn: Math.round(Math.sin(t * 0.7)), nod: win == null ? inSteps(swell(t % 6, 1, 1.15, 1.3, 1.5), 2) : win % 0.4 > 0.2 ? 1 : 0, blink: t % 3.3 < 0.12 ? 1 : 0 }, ...paddleIn(v)) // prettier-ignore
  ),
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

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="silk-yard ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- showing them ----------------
// Every picture here is painted by the code above, in dots so fine that they run together. That's done once, in a worker (a thread of its own, running this same file), so the page
// never waits for it. An element of this file's own, <silk-yard-view>, then plays it for as long as it's
// on a page: a dozen times a second it puts together the pictures that were painted, and draws
// smoke, sparks and the like dot by dot. It rests while it's out of sight.

/** The HTML for something in SHOWS, `w` x `h` px, each of its dots `dot` px big. */
function view(what, w, h, dot) {
  const [across, down] = [Math.ceil(w / dot), Math.ceil(h / dot)];
  return `<silk-yard-view data-shows="${what}" data-across="${across}" data-down="${down}" style="left:${fx((w - across * dot) / 2)}px;width:${across * dot}px;height:${down * dot}px"></silk-yard-view>`;
}
/** One thing from the scene, `size` px across. */
const model = (what, size) => box(size, size, view(what, size, size, fineDot(size, size)));
/** Something that fills a box of `w` x `h` px. */
const filling = (what, w, h) => box(w, h, view(what, w, h, fineDot(w, h)), 'silk-yard-cut');

/** A painted picture, as a canvas. */
const canvasOf = ({ w, h, dots }) => sketch(w, h, (ctx) => ctx.putImageData(new ImageData(dots, w, h), 0, 0));

const waiting = new Map(); // what's to be painted: its number -> { what, w, h, done }
let asked = 0; // how many things have been, so far
let busy = 0; // the number of the one that's being painted
let worker = null; // the thread that paints them, while there are any
let alone = false; // has it failed? Then they're painted on the page, a picture at a time
let idle = 0; // the timer that ends it

/** Have the pictures of something in SHOWS painted, w by h dots, and given to done(pics). Returns a function that calls it off. */
function havePainted(what, w, h, done) {
  if (!SHOWS[what].paint) {
    done([]);
    return () => {}; // (there's nothing to call off)
  }
  const n = ++asked;
  waiting.set(n, { what, w, h, done });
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
  const [n, { what, w, h }] = first;
  busy = n;
  if (!worker && !alone)
    try {
      worker = new Worker(import.meta.url, { type: 'module' });
      worker.onmessage = ({ data }) => painted(data.n, data.pics); // (it has painted something)
      worker.onerror = noWorker; // (it couldn't be loaded, or doesn't know modules)
    } catch {
      alone = true; // (no workers here, or this file is from another site)
    }
  if (worker) worker.postMessage({ n, what, w, h });
  else paintHere(n, what, w, h);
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
async function paintHere(n, what, w, h) {
  const pics = [];
  for (const pic of SHOWS[what].paint(w, h)) {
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

if (typeof customElements !== 'undefined' && !customElements.get('silk-yard-view'))
  customElements.define(
    'silk-yard-view',
    class extends HTMLElement {
      /** It's on a page: have what it shows painted, then play it. */
      connectedCallback() {
        const { shows, across, down } = this.dataset;
        const canvas = sketch(+across, +down, (ctx) => (this.ctx = ctx));
        this.replaceChildren(canvas);
        // (and once it's there:)
        this.callOff = havePainted(shows, +across, +down, (pics) => {
          this.draw = SHOWS[shows].play(+across, +down, pics);
          this.draw(this.ctx, 1, null);
          this.classList.add('silk-yard-on');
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
  globalThis.onmessage = ({ data: { n, what, w, h } }) => {
    // (all of each, but for how far off its dots are, which only the painter needs)
    const pics = Array.from(SHOWS[what].paint(w, h), ({ far, ...pic }) => pic);
    postMessage(
      { n, pics },
      pics.map(({ dots }) => dots.buffer)
    );
  };

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#4a1650, #b23f78)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  {
    id: 'silk',
    name: { en: 'Silk in the wind', es: 'Seda al viento' },
    fills: true,
    draw: (w, h) => silkInTheWind(w, h),
    win,
  },
  { id: 'elephant', name: { en: 'Baby elephant', es: 'Elefantito' }, draw: (s) => elephant(s), win },
  {
    id: 'arches',
    name: { en: 'Arches at sunset', es: 'Arcos al atardecer' },
    fills: true,
    wide: true,
    draw: (w, h) => arches(w, h),
    win,
  },
  {
    id: 'shadows',
    name: { en: 'Shadow on the silk', es: 'Sombra en la seda' },
    fills: true,
    draw: (w, h) => shadows(w, h),
    win,
  },
  { id: 'cat', name: { en: 'Yard cat', es: 'Gato del patio' }, draw: (s) => cat(s), win },
  {
    id: 'marigolds',
    name: { en: 'Parakeets and marigolds', es: 'Periquitos y caléndulas' },
    fills: true,
    wide: true,
    draw: (w, h) => marigolds(w, h),
    win,
  },
  { id: 'vat', name: { en: 'Dye vat', es: 'Tina de tinte' }, draw: (s) => dyeVat(s), win },
  {
    id: 'powder',
    name: { en: 'Basket of powder', es: 'Cesta de polvo de color' },
    draw: (s) => powder(s),
    win,
  },
  {
    id: 'skeins',
    name: { en: 'Skeins of silk', es: 'Madejas de seda' },
    fills: true,
    wide: true,
    draw: (w, h) => skeins(w, h),
    win,
  },
  { id: 'walking', name: { en: 'Cat on a pole', es: 'Gato en una vara' }, draw: (s) => walkingCat(s), win },
  {
    id: 'parakeet',
    name: { en: 'Parakeet in flight', es: 'Periquito en vuelo' },
    draw: (s) => parakeet(s),
    win,
  },
  { id: 'pink-powder', name: { en: 'Pink powder', es: 'Polvo rosa' }, draw: (s) => powder(s, 'pink'), win },
];
