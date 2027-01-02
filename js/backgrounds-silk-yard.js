// The background of Silk Yard: lengths of fresh-dyed silk hang in a dyer's yard, and the low sun shines through them. Who walks behind them is a
// shadow on the cloth: a young elephant, and a cat on a pole. In the win a gust of wind blows all the silk up, and there they are, in clouds of powder.
//
// It's painted once (js/silk.js) and played on a canvas, as the scenes in pixel art are (js/pixel-stage.js), but in fine dots. Each length of silk is
// painted in ten pictures, as the wind goes through it, and those run into each other here. The animals are drawn for each picture (js/silk-folk.js).

import { seeded } from './bg-kit.js';
import { pixelStage, pixelWin, sketch } from './pixel-stage.js';
import { clamp, eased, swell } from './pixel-paint.js';
import { MIDDLE, PHASES, PUFF, TAU, basketsIn, paddleIn, railIn, sheetsIn, silkIn, sunIn, vatIn, yardView } from './silk.js'; // prettier-ignore
import {
  SHADOW,
  actor,
  calf,
  catSits,
  catWalks,
  drawFolk,
  parakeetFlies,
  parakeetSits,
} from './silk-folk.js';

const BREEZE = 9; // seconds that the wind takes to go through the silk

// ---------------- the silk ----------------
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

// ---------------- where they are ----------------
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
    : { coat: 'plum', tail: inSteps(Math.sin(t * 1.3), 4), look: Math.round(Math.sin(t * 0.6)), shut: (t + 1) % 4.3 < 0.14 ? 1 : 0 }; // prettier-ignore

// ---------------- the win: powder ----------------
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

// ---------------- parakeets ----------------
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

// ---------------- all of it ----------------
/** Silk Yard from its painted pictures (silkPictures), w by h dots: returns draw(ctx, t, win) (see js/pixel-stage.js). over: see yardView. */
export function silkPlay(w, h, pics, over) {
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

/** How many pictures it takes, w by h dots. */
const picturesIn = (w, h) => {
  const v = yardView(w, h);
  return 5 + basketsIn(v).length + sheetsIn(v).length * PHASES;
};
/** The theme's background (see js/pixel-stage.js). (Its pictures are painted by silkPictures in js/silk.js.) */
const silkYard = () =>
  pixelStage({ theme: 'silk-yard', kind: 'silkYard', count: picturesIn, play: silkPlay, fine: true });

export const SILK_DESIGNS = { 'silk-yard': silkYard };
export const SILK_WINS = { 'silk-yard': pixelWin };
