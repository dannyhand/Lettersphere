/*! Bamboo, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A sunlit bamboo grove with a family of pandas, in ink on rice paper: the
// mother munches, one cub hugs a stalk, the other kicks its legs in the air,
// and a bamboo fountain fills, tips over and knocks. Every stalk sways, leaves
// drift down, and mist goes by. It's painted by a script, one picture for each
// thing that moves by itself, and CSS moves those.
//
// To use it in a project of your own, copy this file and bamboo.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="bamboo.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, panda } from './bamboo.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = panda(300); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, panda, stir, stalks, climbingCub, lazyCub,
// family, bambooFountain, cubsFace, rollingCubs, blackLeaves, bambooStalk,
// fallingLeaves, gusts, inkCircle, redSeal.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(1), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="bamboo bamboo-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px">${drawing}</div>`,
    n
  );
}

// The whole grove: its pictures are painted by a script, and put in the places that are made for them here.
function drawScene(r, W, H) {
  return inked('scene', W, H, groveOf(r, planFor(W, H)));
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. A gust of wind
 * bends the whole grove and tears its leaves along, the cubs roll down the
 * hill, and their mother laughs.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.bamboo-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 1);
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.bamboo-hill', '.bamboo-air'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'bamboo-win';
    layer.innerHTML = own(lot, scene.dataset.n);
    (places[i] ? scene.querySelector(places[i]) : scene).append(layer);
    onTheBeat(layer.getAnimations({ subtree: true }));
    return layer;
  });
  setTimeout(() => {
    // (over: the pieces come off, and the scene can play its win again)
    layers.forEach((layer) => layer.remove());
    delete scene.dataset.win;
  }, WIN_MS + 100);
  return true;
}

const WIN_MS = 4000;

/** Does the device, or the page, ask for less motion? */
const still = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches || !!document.querySelector('.reduce-motion');

/** Speed the scene's own animations up to `peak` times as fast, and back to normal, in small steps over the win. */
function hurry(animations, peak) {
  const ease = (x) => x * x * (3 - 2 * x); // (gentle at both ends)
  /** At `t` of the way through, go at this much of the peak (0 to 1). */
  const at = (t, much) =>
    setTimeout(() => {
      for (const a of animations) a.updatePlaybackRate(1 + (peak - 1) * ease(much));
    }, t * WIN_MS);
  for (let i = 1; i <= 6; i++) {
    at(i / 24, i / 6); // up, over the first quarter
    at(0.7 + i / 20, 1 - i / 6); // down again, over the last 30%
  }
}

/**
 * Move when each piece of the win starts and ends to the nearest beat (an
 * eighth and a quarter of a second): pieces that start and stop at the same
 * moments are much less work for a phone.
 */
function onTheBeat(animations) {
  for (const { effect } of animations) {
    const { delay, duration, iterations } = effect.getComputedTiming();
    if (!Number.isFinite(duration * iterations)) continue; // (one that never ends)
    const start = Math.round(delay / 125) * 125;
    const end = Math.max(start + 250, Math.round((delay + duration * iterations) / 250) * 250);
    effect.updateTiming({ delay: start, duration: (end - start) / iterations });
  }
}

// Wind: it comes from the left and bends the whole grove, with a cloud of leaves, and the cubs roll down the hill. The stalks, the
// pandas and the leaves on the stalks do their part by themselves, in the .css.
function drawWin(r, W, H) {
  const plan = planFor(W, H);
  return [tumble(plan), airborne(r, plan)];
}

// ---------------- one thing at a time ----------------

/** A panda sitting and munching on bamboo, `size` px across. Now and then she opens her eyes. (`stir` makes her laugh.) */
export const panda = (size) => cutOut('panda', size, size);
/** Make a wind blow through what's in a place (the element it was put in), for 4 seconds: stalks and leaves bend, and pandas laugh, slide down or roll away and back. */
export function stir(place) {
  const grove = place.querySelector('.bamboo-grove');
  if (!grove || grove.querySelector('.bamboo-win') || still()) return false;
  const { shows, w, h } = place.querySelector('bamboo-view').dataset;
  const { plan, brings } = CUTS[shows](+w, +h);
  const wind = document.createElement('div');
  wind.className = 'bamboo-win';
  wind.innerHTML = brings?.(plan) ?? '';
  (grove.querySelector('.bamboo-hill') ?? grove).append(wind);
  setTimeout(() => wind.remove(), WIN_MS + 100);
  return true;
}

/** Part of the bamboo grove, across a box of `w` x `h` px: its stalks sway in the sun. (`stir` sends a gust through it.) */
export const stalks = (w, h) => cutOut('stalks', w, h);

/** A panda cub hugging a stalk of bamboo, in a box of `w` x `h` px. It looks round. (`stir` makes it slide down, and climb up again.) */
export const climbingCub = (w, h) => cutOut('climbingCub', w, h);

/** A panda cub on its back, kicking its legs, in a box of `w` x `h` px. (`stir` makes it roll away, and come back.) */
export const lazyCub = (w, h) => cutOut('lazyCub', w, h);

/** The whole family on its hill, by the fountain, across a box of `w` x `h` px. */
export const family = (w, h) => cutOut('family', w, h);

/** A bamboo fountain (a shishi-odoshi), `size` px across: it fills, tips over, and knocks on its stone. */
export const bambooFountain = (size) => cutOut('bambooFountain', size, size);

/** A panda cub's face, `size` px across. It blinks. */
export const cubsFace = (size) => cutOut('cubsFace', size, size);

/** Two cubs, curled up, rolling down a mossy hill again and again, in a box of `w` x `h` px. */
export const rollingCubs = (w, h) => cutOut('rollingCubs', w, h);

/** A twig with black leaves, painted with a full brush, hanging into a box of `w` x `h` px from the right. It sways. */
export const blackLeaves = (w, h) => cutOut('blackLeaves', w, h);

/** A stalk of bamboo with its leaves, across a box of `w` x `h` px, swaying. (`stir` bends it.) */
export const bambooStalk = (w, h) => cutOut('bambooStalk', w, h);

/** Bamboo leaves drifting down over a box of `w` x `h` px. */
export const fallingLeaves = (w, h) => cutOut('fallingLeaves', w, h);

/** Gusts of wind with leaves in them, blowing through a box of `w` x `h` px. */
export const gusts = (w, h) => cutOut('gusts', w, h);

/** A circle, painted with one turn of a dry brush, and a twig that sways in it, `size` px across. */
export const inkCircle = (size) => cutOut('inkCircle', size, size);

/** The artist's red seal, `size` px across. */
export const redSeal = (size) => cutOut('redSeal', size, size);

// ---------------- how they're drawn ----------------

/** A length for a style: 12.3456 -> "12.35px". */
const px = (n) => `${fx(n)}px`;

/**
 * A painted piece of the scene: an element as big as its picture, in its place, that turns about its pivot.
 * on: the top left corner (px of the window) of the element it goes in; inner: what moves along with it; vars: more style.
 */
function piece({ pic, pivot }, cls = '', { on = [0, 0], inner = '', vars = '' } = {}) {
  const [x0, y0, x1, y1] = pic.box;
  const turns = pivot ? `transform-origin:${px(pivot[0] - x0)} ${px(pivot[1] - y0)};` : '';
  const place = `left:${px(x0 - on[0])};top:${px(y0 - on[1])};width:${px(x1 - x0)};height:${px(y1 - y0)};`;
  return `<div class="bamboo-p ${cls}" style="${place}${turns}${vars}"><canvas data-n="${pic.n}"></canvas>${inner}</div>`;
}

/**
 * A stalk: three parts, each standing on the one below it, so that it bends in a curve. across: how wide the window is; `held`: what
 * sits on one of the parts ({ part, html(the corner of that part) }).
 */
function swaying(one, i, across, held) {
  // (the gust comes from the left: the stalks there bend first. The thick ones close by hardly do)
  const vars = `--t:${fx(5.5 + ((i * 1.7) % 3))}s;--d:${fx(-i * 2.3)}s;--g:${fx((one.x / across) * 0.45)}s;`;
  // (from its top down: each part has those above it inside it)
  return one.parts.reduceRight((above, part, k) => {
    const corner = part.pic.box;
    // (the twigs that grow on it)
    const boughs = part.boughs.map((bough, j) =>
      piece(bough, 'bamboo-bough', {
        on: corner,
        vars: `--a:${bough.side * 1.6}deg;--b:${bough.side * 9 + 6}deg;--t:${fx(3.4 + j + i * 0.3)}s;`,
      })
    );
    const turn = [0.6, 1, 1.5][k];
    return piece(part, 'bamboo-s', {
      on: k ? one.parts[k - 1].pic.box : [0, 0],
      inner: boughs.join('') + above + (held && held.part === k ? held.html(corner) : ''), // (in front of all of the stalk)
      vars: `--a:${fx(turn * (one.near ? 0.12 : 0.36))}deg;--b:${fx(turn * (one.near ? 1.5 : 6.5))}deg;${vars}`,
    });
  }, '');
}

/** The mother, who sits and eats. Now and then she opens her eyes. */
function motherOf({ seat, head, eyes, arms }) {
  const [x, y] = head.pic.box;
  return (
    piece(seat) +
    piece(head, 'bamboo-munch', { inner: piece(eyes, 'bamboo-eyes', { on: [x, y] }) }) +
    piece(arms, 'bamboo-arms')
  );
}

/** The cub that hugs the stalk, and looks round. on: the corner of the part of it that it's on. */
function climberOf({ body, head, lids, foot }, on) {
  const corner = body.pic.box;
  const face = piece(head, 'bamboo-look', {
    on: corner,
    inner: piece(lids, 'bamboo-lids', { on: head.pic.box }),
  });
  return piece(body, 'bamboo-climber', { on, inner: face, vars: `--foot:${px(foot)};` });
}

/** The cub on its back, that kicks its legs. */
function rollerOf({ shade, farLeg, farArm, body, nearLeg, nearArm, head, lids }) {
  const on = body.pic.box;
  /** An arm or a leg, kicking in a time of its own. */
  const paw = (one, i) =>
    piece(one, 'bamboo-kick', { on, vars: `--t:${[1.5, 1.9, 1.7, 2.1][i]}s;--d:${-i * 0.6}s;` });
  // (the two paws on its far side go behind its body, so that's in an element of its own, as big as the one it's in)
  const size = `width:${px(on[2] - on[0])};height:${px(on[3] - on[1])}`;
  const belly = `<div class="bamboo-p" style="left:0;top:0;${size}"><canvas data-n="${body.pic.n}"></canvas></div>`;
  const inner =
    paw(farLeg, 0) +
    paw(farArm, 1) +
    belly +
    paw(nearLeg, 2) +
    paw(nearArm, 3) +
    piece(head, 'bamboo-nod', { on, inner: piece(lids, 'bamboo-lids', { on: head.pic.box }) });
  const turns = `transform-origin:${px(body.pivot[0] - on[0])} ${px(body.pivot[1] - on[1])}`;
  const rocks = `<div class="bamboo-p bamboo-rocks" style="left:0;top:0;${size};${turns}">${inner}</div>`;
  const place = `left:${px(on[0])};top:${px(on[1])};${size};${turns}`;
  return `${piece(shade, 'bamboo-away')}<div class="bamboo-p bamboo-away bamboo-flop" style="${place}">${rocks}</div>`;
}

/** The fountain: its tube fills, tips over, and knocks on the stone as it comes back. */
function fountainOf({ still, tube, drip, fall, pour, pool: [x, y, wide] }) {
  /** A ring that spreads over the water when the tube is emptied into it. */
  const ring = (i) =>
    `<i class="bamboo-ring" style="left:${px(x - wide)};top:${px(y - wide * 0.24)};width:${px(wide * 2)};height:${px(wide * 0.48)};--d:${i * 0.7}s"></i>`;
  return (
    piece(still, 'bamboo-stone') +
    piece(fall, 'bamboo-water bamboo-falls') +
    piece(drip, 'bamboo-water bamboo-drip') +
    ring(0) +
    ring(1) +
    piece(tube, 'bamboo-tube') +
    piece(pour, 'bamboo-water bamboo-pour')
  );
}

/** A leaf that drifts down from the top, again and again. */
function falling(r, i, { W, H, unit }) {
  const size = unit * between(r, 0.5, 0.85);
  const style = [
    `left:${px(((i + r()) / 6) * W)}`,
    `--y1:${px(H * 1.06)}`,
    `--t:${fx(between(r, 13, 21))}s`,
    `--d:${fx(-r() * 21)}s`,
    `--rs:${px(H * between(r, 0.15, 0.6))}`,
  ];
  const turns = `--r0:${deg(between(r, -50, 0))};--r1:${deg(between(r, 30, 110))};--sx:${px(between(r, 14, 34) * unit)};--t:${fx(between(r, 2.6, 4.2))}s`;
  return `<div class="bamboo-fall" style="${style.join(';')}">${leafOf(i % 3, size, turns)}</div>`;
}

/** A loose leaf: one of the three that are painted, `size` times as big, and more style (and another class) for it. */
const leafOf = (n, size, style, cls = '') =>
  `<i class="bamboo-leaf ${cls}" style="width:${px(40 * size)};height:${px(13 * size)};background-image:var(--gv-leaf${n});${style}"></i>`;

/** All of the grove, from its plan (see grovePlan). */
function groveOf(r, plan) {
  const { W, back, far, mist, shine, stalks, near, mother, climber, roller, fountain } = plan;
  // (who sits on the last stalk)
  const held = { part: climber.on, html: (corner) => climberOf(climber, corner) };
  /** Stalks from one to another. */
  const some = (from, to) =>
    stalks
      .slice(from, to)
      .map((one, i) => swaying(one, from + i, W, from + i === stalks.length - 1 && held))
      .join('');
  const html = [
    piece({ pic: back }),
    // (the pale ones: in a win each lot of them leans over from its foot)
    ...far.map((pic, i) => {
      const foot = [(pic.box[0] + pic.box[2]) / 2, pic.box[3]];
      return piece({ pic, pivot: foot }, 'bamboo-far', { vars: `--b:${[-3.4, -5][i]}deg;--g:${i * 0.12}s;` });
    }),
    piece({ pic: shine }, 'bamboo-shine'),
    some(0, near),
    piece({ pic: mist }, 'bamboo-mist'),
    motherOf(mother),
    some(near),
    '<div class="bamboo-hill"></div>',
    fountainOf(fountain),
    rollerOf(roller),
    Array.from({ length: 6 }, (_, i) => falling(r, i, plan)).join(''),
    '<div class="bamboo-air"></div>',
  ];
  return `<div class="bamboo-grove" style="--back:${backAt(plan)}s">${html.join('')}</div>`;
}

/** What the pictures are called that are used more than once (as a style's background): [the picture, its name] each. */
const looseOf = ({ leaves, ball, gust }) => [
  ...leaves.map((pic, i) => [pic, `--gv-leaf${i}`]),
  [ball, '--gv-ball'],
  [gust, '--gv-gust'],
];

/**
 * A curled-up cub, `q` px from its middle to its edge, that rolls from one spot on the ground to another ([x, y]), hopping as it goes:
 * `start` seconds into the win, for `secs` seconds. hop: how high the first hop is, in px.
 */
function rollingCub(q, [x0, y0], [x1, y1], start, secs, hop) {
  const far = ((x1 - x0) / (2 * Math.PI * q)) * 360; // (it doesn't slip)
  const style = [
    `width:${px(q * 2)};height:${px(q * 2)}`,
    `--x0:${px(x0 - q)};--y0:${px(y0 - q * 2)};--x1:${px(x1 - q)};--y1:${px(y1 - q * 2)}`,
    `--d:${fx(start)}s;--t:${fx(secs)}s;--hop:${px(-hop)}`,
  ];
  const ears = (q * 16) / 46; // (they stick out of the ball, so its picture is bigger than that)
  const ball = `<i class="bamboo-ball" style="inset:${px(-ears)};--r0:${deg(-far)};--r1:0deg"></i>`;
  return `<div class="bamboo-roll" style="${style.join(';')}"><div class="bamboo-hop">${ball}</div></div>`;
}

/** When the cub that lies on its back is there again, in a win (seconds): on a phone it has one more roll first. */
const backAt = ({ wide }) => (wide ? 2.625 : 3.5);

/** The cubs' part of the win: off they roll, down the hill and out on the right, and in again on the left. */
function tumble(plan) {
  const { W, H, wide, roller, hill, round: q } = plan;
  const [x, y] = roller.at;
  const [left, right] = [-q * 2.2, W + q * 2.2];
  const stalk = wide ? W - q * 0.4 : W * 0.86; // (where the one who was on the stalk ends up, to climb it again)
  const foot = plan.stalks.at(-1).parts[0].pivot[1]; // (of that stalk)
  const back = backAt(plan);
  /** One of them, rolling. */
  const rolling = (...way) => rollingCub(q, ...way);
  /** From outside the window on the left, down the hill. */
  const down = (to, start, secs, hop) => rolling([left, hill(left)], to, start, secs, q * hop);
  const out = rolling([x, y], [right, hill(right)], 0.25, 0.75, q * 0.9);
  const rolls = wide
    ? [out, down([right, hill(W)], back - 1.5, 1.5, 1.6), down([x, y], back - 1.25, 1.25, 1.1)] // (the faster one in front)
    : [
        out,
        rolling([stalk, foot], [right, foot + q * 0.4], 0.625, 0.25, q * 0.3),
        down([right, hill(right)], 1.125, 1.25, 1.5),
        down([stalk, foot + q * 0.4], 1.5, 1.5, 1.2),
        rolling([left, y - H * 0.02], [x, y], back - 0.625, 0.625, q * 0.5),
      ];
  return rolls.join('');
}

/** A leaf that the wind tears along, from left to right. */
function blown(r, { W, H, unit }) {
  const start = [-70 * unit, between(r, -0.1, 0.82) * H];
  const drop = between(r, 0.02, 0.2) * H;
  const style = [
    `left:${px(start[0])};top:${px(start[1])}`,
    `--x:${px(W + 150 * unit)};--y:${px(drop)};--up:${px(-between(r, 0.02, 0.09) * H)}`,
    `--r0:${deg(between(r, -60, 60))};--r1:${deg(between(r, 200, 620) * (r() < 0.5 ? -1 : 1))}`,
    `--d:${fx(0.1 + r() * 2.5)}s;--t:${fx(between(r, 0.85, 1.35))}s`,
  ];
  return leafOf(pick(r, [0, 0, 1, 1, 2]), unit * between(r, 0.6, 1.25), style.join(';'), 'bamboo-blown');
}

/** What the wind brings: gusts, drawn with a brush, and a cloud of leaves. */
function airborne(r, plan) {
  const { W, H, unit, mother } = plan;
  // (one after another)
  const gusts = [0.05, 0.5, 1.15, 1.9].map((start, i) => {
    const size = unit * between(r, 0.8, 1.25);
    const top = Math.min(H * [0.14, 0.36, 0.05, 0.27][i], mother.head.pic.box[1] - 90 * size); // (not in front of the mother's face)
    return `<i class="bamboo-gust" style="width:${px(330 * size)};height:${px(96 * size)};top:${px(top)};--x0:${px(-340 * size)};--x1:${px(W + 20)};--d:${start}s"></i>`;
  });
  return gusts.join('') + Array.from({ length: 38 }, () => blown(r, plan)).join('');
}

/** `n`, but no less than `a` and no more than `b`. */
const clamp = (n, a = 0, b = 1) => (n < a ? a : n > b ? b : n);

/** From 0 to 1 as n goes from a to b, with a soft start and end. */
const ease = (a, b, n) => {
  const t = clamp((n - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Chance numbers from a seed: a function that gives the next one, 0 up to 1. */
function dice(seed) {
  let n = seed >>> 0;
  /** The next one. */
  return () => {
    n = (n + 0x6d2b79f5) >>> 0;
    let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CHANCE = Float32Array.from({ length: 65536 }, dice(77));

/** Smooth noise, 0 to 1: one hill or hollow for each step of x and y. Another seed is another part of the field. */
function noise(x, y, seed = 1) {
  const i = Math.floor(x);
  const j = Math.floor(y);
  let u = x - i;
  let v = y - j;
  u *= u * (3 - 2 * u);
  v *= v * (3 - 2 * v);
  const a = (i + seed * 57) & 255;
  const b = (a + 1) & 255;
  const top = ((j + seed * 131) & 255) << 8;
  const low = (top + 256) & 65535;
  const over = CHANCE[top + a] + (CHANCE[top + b] - CHANCE[top + a]) * u;
  const under = CHANCE[low + a] + (CHANCE[low + b] - CHANCE[low + a]) * u;
  return over + (under - over) * v;
}

/** Cloudy noise, 0 to 1: three layers of it, each finer than the last. */
const cloudy = (x, y, seed = 1) =>
  (noise(x, y, seed) * 4 + noise(x * 2.1, y * 2.1, seed + 1) * 2 + noise(x * 4.3, y * 4.3, seed + 2)) / 7;

const GRAIN = Float32Array.from({ length: 65536 }, (_, k) => noise((k & 255) / 1.7, (k >> 8) / 1.7, 77));

/** The paper's grain at a dot, 0 to 1. */
const grainAt = (x, y) => GRAIN[((y & 255) << 8) | (x & 255)];

/** '#rrggbb' as red, green and blue, 0 to 1. */
function rgb(c) {
  return [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);
}

const LEVELS = 512;

const FULL = 2.2;

/** An ink that leaves this colour ('#rrggbb') on white paper: for each amount of it, how much of the red, green and blue light still gets through. */
function inkOf(colour) {
  const takes = rgb(colour).map((n) => Math.log(Math.max(n, 0.012)));
  const ink = new Float32Array(LEVELS * 3);
  for (let i = 0; i < LEVELS * 3; i++)
    ink[i] = Math.exp((takes[i % 3] * Math.floor(i / 3) * FULL) / (LEVELS - 1));
  return ink;
}

/** A sheet of rice sheetOfPaper of this colour, with its fibres and a faint grain. */
function sheetOfPaper(w, h, colour, seed = 5) {
  const c = new Float32Array(w * h * 3);
  const [red, green, blue] = rgb(colour);
  for (let y = 0, k = 0; y < h; y++)
    for (let x = 0; x < w; x++, k += 3) {
      const n = 1 + (grainAt(x, y) - 0.5) * 0.02 + (noise(x / 90, y / 3, seed + 1) - 0.5) * 0.012;
      c[k] = red * n;
      c[k + 1] = green * n;
      c[k + 2] = blue * n;
    }
  const r = dice(seed);
  for (let i = 0; i < (w * h) / 9000; i++) {
    // a fibre: a hair of light or shade, lying any way
    let [px, py, a] = [r() * w, r() * h, r() * 6.28];
    const long = 8 + r() * 26;
    const bend = (r() - 0.5) * 0.08;
    const light = r() < 0.6 ? 1.02 : 0.965;
    for (let t = 0; t < long; t++, a += bend) {
      px += Math.cos(a);
      py += Math.sin(a);
      const [ix, iy] = [Math.round(px), Math.round(py)];
      if (ix < 0 || iy < 0 || ix >= w || iy >= h) break;
      for (let q = 0; q < 3; q++) c[(iy * w + ix) * 3 + q] *= light;
    }
  }
  return { w, h, x: 0, y: 0, c };
}

/** A see-through sheet, for something that's put over the rest: the part of the picture from (x0, y0) to (x1, y1). */
function film([x0, y0, x1, y1]) {
  const [x, y] = [Math.floor(x0), Math.floor(y0)];
  const [w, h] = [Math.max(1, Math.ceil(x1) - x), Math.max(1, Math.ceil(y1) - y)];
  return { w, h, x, y, c: new Float32Array(w * h * 3), m: new Float32Array(w * h * 3).fill(1) };
}

/** Lay ink on the dot whose colour begins at `k`: as much as `amount` (1: a full brush). */
function putInk(s, k, ink, amount) {
  const n = (amount >= FULL ? LEVELS - 1 : Math.round((amount / FULL) * (LEVELS - 1))) * 3;
  const [c, m] = [s.c, s.m];
  c[k] *= ink[n];
  c[k + 1] *= ink[n + 1];
  c[k + 2] *= ink[n + 2];
  if (!m) return;
  m[k] *= ink[n];
  m[k + 1] *= ink[n + 1];
  m[k + 2] *= ink[n + 2];
}

/** Put paint that covers (not ink) on the dot whose colour begins at `k`: `n` of it, 0 to 1. */
function hide(s, k, colour, n) {
  const [c, m] = [s.c, s.m];
  c[k] += (colour[0] - c[k]) * n;
  c[k + 1] += (colour[1] - c[k + 1]) * n;
  c[k + 2] += (colour[2] - c[k + 2]) * n;
  if (!m) return;
  m[k] *= 1 - n;
  m[k + 1] *= 1 - n;
  m[k + 2] *= 1 - n;
}

/**
 * Go over a part of the sheet: amount(x, y) says how much of the ink each dot gets, and with `white` (a colour that covers,
 * in place of ink), how much it's covered. every: it's only asked for every so many dots, and is even in between (for a soft wash,
 * which is much quicker that way).
 */
function wash(s, [x0, y0, x1, y1], ink, amount, { white, every = 1 } = {}) {
  const [a, b] = [Math.max(s.x, Math.floor(x0)), Math.min(s.x + s.w, Math.ceil(x1))];
  const [top, low] = [Math.max(s.y, Math.floor(y0)), Math.min(s.y + s.h, Math.ceil(y1))];
  const many = Math.ceil((b - a) / every) + 1;
  if (b <= a) return;
  /** The amounts along one row, a step apart. */
  const row = (y) => Float32Array.from({ length: many }, (_, i) => amount(a + i * every, y));
  let [at, above, below] = [-1, null, null]; // (the two rows that were asked for, around the one we're on)
  for (let y = top; y < low; y++) {
    const j = Math.floor((y - top) / every);
    if (j !== at) {
      above = every > 1 && below ? below : row(top + j * every);
      below = every > 1 ? row(top + (j + 1) * every) : above;
      at = j;
    }
    const v = (y - top) / every - j;
    for (let x = a, k = ((y - s.y) * s.w + a - s.x) * 3; x < b; x++, k += 3) {
      const i = Math.floor((x - a) / every);
      const u = (x - a) / every - i;
      const over = above[i] + (above[i + 1] - above[i]) * u;
      const n = over + (below[i] + (below[i + 1] - below[i]) * u - over) * v;
      if (n <= 0.003) continue;
      if (white) hide(s, k, white, n > 1 ? 1 : n);
      else putInk(s, k, ink, n);
    }
  }
}

/** Make what's on a see-through sheet fainter: share(x, y) says how much of it is left, 0 to 1. */
function fade(s, share) {
  for (let y = 0, k = 0; y < s.h; y++)
    for (let x = 0; x < s.w; x++) {
      const n = share(s.x + x, s.y + y);
      for (let i = 0; i < 3; i++, k++) {
        s.c[k] *= n;
        s.m[k] = 1 - (1 - s.m[k]) * n;
      }
    }
}

/** A smooth line through these points ([x, y, half its width]), as many short pieces: `round` closes it. */
function smooth(pts, step = 4, round = false) {
  const out = [];
  const n = pts.length;
  /** The point with this number: past an end, the last one again (or the first ones, for a closed line). */
  const at = (i) => (round ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)]);
  for (let i = 0; i < (round ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const many = Math.max(1, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let k = 0; k < many; k++) {
      const t = k / many;
      out.push(
        // (a curve that goes through all the points: for across, for down, and for how wide it is)
        b.map(
          (_, q) =>
            0.5 *
            (2 * b[q] +
              (c[q] - a[q]) * t +
              (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t +
              (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t)
        )
      );
    }
  }
  if (!round) out.push(pts[n - 1]);
  return out;
}

// room to work in, used again for each stroke and patch: how far outside it a dot is, how far along, how far across
let OFF = new Float32Array(0);

let ALONG = new Float32Array(0);

let ACROSS = new Float32Array(0);

/** Make that room big enough for `n` dots, all of them far outside. */
function room(n) {
  if (OFF.length < n) [OFF, ALONG, ACROSS] = [0, 0, 0].map(() => new Float32Array(Math.ceil(n * 1.3)));
  OFF.fill(1e9, 0, n);
}

/**
 * One stroke of the brush through these points: [x, y, half its width there].
 *   ink      what it leaves (inkOf)
 *   load     how much of it at the start, and at the end: [1, 0.7]
 *   dry      how dry the brush is, 0 to 1: its hairs leave gaps, more of them towards the end
 *   lean     -1 to 1: more ink on its one side than on the other (a brush dipped in two shades)
 *   middle   how much lighter its middle is than its sides, 0 to 1
 *   rim      how much ink gathers along its edges
 *   soft     how soft its edge is, in dots (several: on wet sheetOfPaper)
 *   rough    how ragged its edge is, in dots
 *   hairs    how many streaks there are across it
 *   flat     its ends are cut off straight (a joint of bamboo), not round
 *   white    a colour to cover with, in place of ink
 *   step     how long the pieces are that it's worked out in, in dots
 */
function stroke(s, pts, opts = {}) {
  const { ink, load = [1, 0.85], dry = 0, lean = 0, middle = 0, rim = 0.2, soft = 0.8 } = opts;
  const { hairs = 9, rough = 0.5, seed = 1, flat = false, white } = opts;
  const line = smooth(pts, opts.step ?? 5);
  const pad = soft + rough + 1;
  let [x0, y0, x1, y1, widest] = [Infinity, Infinity, -Infinity, -Infinity, 0];
  for (const p of line) {
    x0 = Math.min(x0, p[0] - p[2]);
    y0 = Math.min(y0, p[1] - p[2]);
    x1 = Math.max(x1, p[0] + p[2]);
    y1 = Math.max(y1, p[1] + p[2]);
    widest = Math.max(widest, p[2]);
  }
  x0 = Math.max(s.x, Math.floor(x0 - pad));
  y0 = Math.max(s.y, Math.floor(y0 - pad));
  x1 = Math.min(s.x + s.w, Math.ceil(x1 + pad));
  y1 = Math.min(s.y + s.h, Math.ceil(y1 + pad));
  const w = x1 - x0;
  const h = y1 - y0;
  if (w <= 0 || h <= 0) return;
  // for each dot: how far outside the stroke it is, how far along it, and how far across (-1 to 1)
  room(w * h);
  let gone = 0;
  for (let n = 1; n < line.length; n++) {
    const ax = line[n - 1][0];
    const ay = line[n - 1][1];
    const aq = line[n - 1][2];
    const bq = line[n][2];
    const dx = line[n][0] - ax;
    const dy = line[n][1] - ay;
    const long = Math.sqrt(dx * dx + dy * dy) || 1e-6;
    const far = Math.max(aq, bq) + pad;
    const top = Math.max(y0, Math.floor(Math.min(ay, ay + dy) - far));
    const low = Math.min(y1, Math.ceil(Math.max(ay, ay + dy) + far));
    const left = Math.max(x0, Math.floor(Math.min(ax, ax + dx) - far));
    const right = Math.min(x1, Math.ceil(Math.max(ax, ax + dx) + far));
    const first = flat && n === 1;
    const last = flat && n === line.length - 1;
    for (let y = top; y < low; y++) {
      const py = y + 0.5 - ay;
      for (let x = left, k = (y - y0) * w + left - x0; x < right; x++, k++) {
        const px = x + 0.5 - ax;
        const free = (px * dx + py * dy) / (long * long);
        const t = free < 0 ? 0 : free > 1 ? 1 : free;
        // (past an end that's cut off: straight on, not round it)
        const past = (first && free < 0) || (last && free > 1);
        const along = past ? free : t;
        const ex = px - dx * along;
        const ey = py - dy * along;
        const q = aq + (bq - aq) * t;
        const out = Math.sqrt(ex * ex + ey * ey);
        let d = out - q;
        if (past) d = Math.max(d, Math.abs(free - t) * long);
        if (d >= OFF[k]) continue;
        OFF[k] = d;
        ALONG[k] = gone + t * long;
        ACROSS[k] = (dx * ey - dy * ex > 0 ? out : -out) / (q < 0.4 ? 0.4 : q);
      }
    }
    gone += long;
  }
  const [tracks, fine] = [1 / (widest * 9 + 30), 1 / (widest * 5 + 20)];
  for (let y = y0, k = 0; y < y1; y++)
    for (let x = x0; x < x1; x++, k++) {
      if (OFF[k] > pad) continue;
      const grain = grainAt(x, y);
      const d = OFF[k] + (grain - 0.5) * 2 * rough;
      const edge = 1 - ease(-soft, soft, d);
      if (edge <= 0) continue;
      const u = ALONG[k] / gone;
      const v = clamp(ACROSS[k], -1, 1);
      // the hairs' tracks: long streaks along the stroke
      const hair =
        noise((v + 1) * hairs * 0.5 + 9, ALONG[k] * tracks, seed) * 0.7 +
        noise((v + 1) * hairs * 1.6 + 30, ALONG[k] * fine, seed + 3) * 0.3;
      let n = (load[0] + (load[1] - load[0]) * u) * (0.8 + 0.4 * hair) * (1 + lean * v * 0.75);
      if (dry) {
        const gap = dry * (0.55 + 0.6 * u) * (0.75 + 0.5 * Math.abs(v));
        n *= ease(gap - 0.16, gap + 0.1, hair * 0.72 + grain * 0.28);
      }
      if (middle) n *= 1 - middle * (1 - v * v);
      if (rim && d > -2.6 * (1.1 + soft))
        n *= 1 + rim * Math.exp(-((d / (1.1 + soft)) ** 2)) * (OFF[k] < 0 ? 1 : 0.6);
      n *= edge;
      if (n <= 0.002) continue;
      const at = ((y - s.y) * s.w + x - s.x) * 3;
      if (white) hide(s, at, white, n > 1 ? 1 : n);
      else putInk(s, at, ink, n);
    }
}

/**
 * One hair, or a thin blade: from (x, y), `long` dots this way (`turn`, in radians), as good as straight, `half` its width at its
 * root, and ending in a point. load: how much ink, or with `white` (a colour that covers) how much of that. (There are
 * thousands in a panda's fur, so this is as plain as can be.)
 */
function hair(s, x, y, turn, long, half, { ink, white, load = 0.9, soft = 0.7 }) {
  const dx = Math.cos(turn);
  const dy = Math.sin(turn);
  const pad = half + soft + 0.5;
  const x0 = Math.max(s.x, Math.floor(Math.min(x, x + dx * long) - pad));
  const x1 = Math.min(s.x + s.w, Math.ceil(Math.max(x, x + dx * long) + pad));
  const y0 = Math.max(s.y, Math.floor(Math.min(y, y + dy * long) - pad));
  const y1 = Math.min(s.y + s.h, Math.ceil(Math.max(y, y + dy * long) + pad));
  for (let j = y0; j < y1; j++) {
    const py = j + 0.5 - y;
    for (let i = x0, k = ((j - s.y) * s.w + x0 - s.x) * 3; i < x1; i++, k += 3) {
      const px = i + 0.5 - x;
      const free = (px * dx + py * dy) / long;
      const t = free < 0 ? 0 : free > 1 ? 1 : free;
      const ex = px - dx * long * t;
      const ey = py - dy * long * t;
      const d = Math.sqrt(ex * ex + ey * ey) - half * (1 - t * t);
      if (d >= soft) continue;
      const n = (1 - ease(-soft, soft, d)) * load * (1 - 0.3 * t);
      if (n <= 0.003) continue;
      if (white) hide(s, k, white, n > 1 ? 1 : n);
      else putInk(s, k, ink, n);
    }
  }
}

/**
 * A patch of ink in a closed shape, its corners rounded off (points [x, y]).
 *   load    how much ink, or a function of the spot
 *   soft    how soft its edge is, in dots
 *   rough   how ragged its edge is, in dots, and `lump` how long those bits are
 *   rim     how much ink gathers along its edge
 *   mottle  how uneven it dried, 0 to 1, in spots of `cloud` dots
 *   white   a colour to cover with, in place of ink
 *   step    how long the pieces are that its edge is worked out in, in dots
 */
function patch(s, pts, opts = {}) {
  const { ink, load = 1, soft = 0.9, rough = 0.6, lump = 3, rim = 0.15, mottle = 0.25, seed = 1 } = opts;
  const { white, cloud = 26, step = 5 } = opts;
  const line = smooth(pts, step, true);
  const pad = Math.ceil(soft + rough + 1);
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const p of line) {
    x0 = Math.min(x0, p[0]);
    y0 = Math.min(y0, p[1]);
    x1 = Math.max(x1, p[0]);
    y1 = Math.max(y1, p[1]);
  }
  x0 = Math.max(s.x, Math.floor(x0 - pad));
  y0 = Math.max(s.y, Math.floor(y0 - pad));
  x1 = Math.min(s.x + s.w, Math.ceil(x1 + pad));
  y1 = Math.min(s.y + s.h, Math.ceil(y1 + pad));
  const w = x1 - x0;
  const h = y1 - y0;
  if (w <= 0 || h <= 0) return;
  // how far each dot near the edge is from it (squared). Further in, it makes no difference how far.
  const reach = Math.max(pad, rim ? (1.3 + soft) * 2.6 + rough : 0);
  room(w * h);
  for (let a = line.length - 1, b = 0; b < line.length; a = b++) {
    const ax = line[a][0];
    const ay = line[a][1];
    const dx = line[b][0] - ax;
    const dy = line[b][1] - ay;
    const long = dx * dx + dy * dy || 1;
    const top = Math.max(y0, Math.floor(Math.min(ay, ay + dy) - reach));
    const low = Math.min(y1, Math.ceil(Math.max(ay, ay + dy) + reach));
    const left = Math.max(x0, Math.floor(Math.min(ax, ax + dx) - reach));
    const right = Math.min(x1, Math.ceil(Math.max(ax, ax + dx) + reach));
    for (let y = top; y < low; y++) {
      const py = y + 0.5 - ay;
      for (let x = left, k = (y - y0) * w + left - x0; x < right; x++, k++) {
        const px = x + 0.5 - ax;
        const t = clamp((px * dx + py * dy) / long);
        const ex = px - dx * t;
        const ey = py - dy * t;
        const d = ex * ex + ey * ey;
        if (d < OFF[k]) OFF[k] = d;
      }
    }
  }
  const crossings = [];
  for (let y = y0; y < y1; y++) {
    // where its edge crosses this row: between one and the next, it's inside
    crossings.length = 0;
    for (let a = line.length - 1, b = 0; b < line.length; a = b++) {
      const [ay, by] = [line[a][1], line[b][1]];
      if (ay > y + 0.5 === by > y + 0.5) continue;
      crossings.push(line[a][0] + ((y + 0.5 - ay) * (line[b][0] - line[a][0])) / (by - ay));
    }
    crossings.sort((a, b) => a - b);
    let n0 = 0;
    for (let x = x0, k = (y - y0) * w; x < x1; x++, k++) {
      while (n0 < crossings.length && crossings[n0] < x + 0.5) n0++;
      const inside = n0 & 1;
      const far = OFF[k] > 1e8 ? 1e4 : Math.sqrt(OFF[k]);
      if (!inside && far > pad) continue;
      const d = (inside ? -far : far) + (rough ? (noise(x / lump, y / lump, seed + 5) - 0.5) * 2 * rough : 0);
      const edge = 1 - ease(-soft, soft, d);
      if (edge <= 0) continue;
      let n = typeof load === 'function' ? load(x, y) : load;
      if (mottle) n *= 1 + (cloudy(x / cloud, y / cloud, seed) - 0.5) * 2 * mottle;
      if (rim && d > -2.6 * (1.3 + soft)) n *= 1 + rim * Math.exp(-((d / (1.3 + soft)) ** 2));
      n *= edge;
      if (n <= 0.002) continue;
      const at = ((y - s.y) * s.w + x - s.x) * 3;
      if (white) hide(s, at, white, n > 1 ? 1 : n);
      else putInk(s, at, ink, n);
    }
  }
}

/** An oval as points for patch(). */
function oval(cx, cy, rx, ry, turn = 0, many = 12) {
  const [c, q] = [Math.cos(turn), Math.sin(turn)];
  // (evenly round it)
  return Array.from({ length: many }, (_, i) => {
    const a = (i / many) * Math.PI * 2;
    const [x, y] = [Math.cos(a) * rx, Math.sin(a) * ry];
    return [cx + x * c - y * q, cy + x * q + y * c];
  });
}

/**
 * The sheet as a picture, { w, h, dots }: red, green, blue, and how solid it is, for each dot. A see-through sheet
 * can't be quite right in one (ink takes more from one colour of light than from another), so it's made to be right over
 * a background of the colour `behind` ('#rrggbb'), which is about what it's put over.
 */
function dry(s, behind = '#ffffff') {
  const { w, h, c, m } = s;
  const dots = new Uint8ClampedArray(w * h * 4);
  const back = rgb(behind);
  for (let k = 0, i = 0; k < c.length; k += 3, i += 4) {
    if (!m) {
      dots[i] = c[k] * 255;
      dots[i + 1] = c[k + 1] * 255;
      dots[i + 2] = c[k + 2] * 255;
      dots[i + 3] = 255;
      continue;
    }
    const through = Math.min(m[k], m[k + 1], m[k + 2]);
    const solid = 1 - through;
    if (solid < 0.004) continue;
    dots[i] = ((c[k] + back[0] * (m[k] - through)) / solid) * 255;
    dots[i + 1] = ((c[k + 1] + back[1] * (m[k + 1] - through)) / solid) * 255;
    dots[i + 2] = ((c[k + 2] + back[2] * (m[k + 2] - through)) / solid) * 255;
    dots[i + 3] = solid * 255;
  }
  return { w, h, dots };
}

// the inks: what a full brush of each leaves on white sheetOfPaper
const INK = inkOf('#171b12');

const SOOT = inkOf('#3d4434');

const PINE = inkOf('#2f4d1d');

const LEAF = inkOf('#587f1e');

const PERIDOT = inkOf('#94b524');

const LIME = inkOf('#bcd03c');

const JADE = inkOf('#8fb88c');

const GOLD = inkOf('#c9a02c');

const STONE = inkOf('#7c8674');

const WATER = inkOf('#8fc3bb');

// what covers
const PAPER = rgb('#f4f5d6');

const SEAL = rgb('#c8402e');

const WHITE = rgb('#fffef6');

const SUN = rgb('#fffbd2');

const MIST = rgb('#fdfcec');

const BLACK = rgb('#23271d');

const GLEAM = rgb('#5d6350');

const SOLE = rgb('#6a6558');

// about what the pieces are put over (see dry)
const AIR = '#e8edab';

const GREEN = '#cbd96a';

/** What's needed to paint with `k` dots to a px: places and widths in px, as dots. */
const at = (k) => (pts) => pts.map((p) => p.map((n) => n * k));

/**
 * The joints of a stalk, from its foot up: [x, y, half as wide as it is there] each. x and low: where it stands; top: how high it
 * goes; tilt: how far it leans, in px for each px up; half: half as wide as it is; long: how long a piece is.
 */
function jointsOf({ x, low, top, tilt = 0, half, long, seed }) {
  const r = dice(seed);
  /** Where its middle is at this height. */
  const mid = (y) => x + (low - y) * tilt + Math.sin((y + seed * 40) / 260) * half * 0.35;
  const joints = [[mid(low), low, half]];
  for (let y = low, n = 0; y > top; n++) {
    y -= long * (0.82 + r() * 0.3) * clamp(0.62 + n * 0.16, 0.62, 1.1);
    joints.push([mid(y), y, half * clamp(1.04 - n * 0.025, 0.72, 1)]);
  }
  return joints;
}

/**
 * Paint a stalk from one of its joints up to another: a stroke for each piece, and a dark ring at each joint but its foot. look: ink,
 * load and the rest of the brush (stroke()); solid: how much it covers what's behind it, 0 to 1; rings: how dark those are.
 */
function stalk(s, k, joints, from, to, seed, { ink, load, rings = 0, solid = 0, ...brush }) {
  const r = dice(seed + from * 7);
  const P = at(k);
  for (let n = from; n < to; n++) {
    const [[x0, y0], [x1, y1, q]] = [joints[n], joints[n + 1]];
    /** The middle, this far up this piece. */
    const mid = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
    const pts = P([
      [...mid(0), q * 1.07],
      [...mid(0.08), q * 0.98],
      [...mid(0.5), q * 0.93],
      [...mid(0.92), q * 0.99],
      [x1, y1 + q * 0.16, q * 1.08],
    ]);
    if (solid)
      stroke(s, pts, { white: PAPER, load: [solid, solid], flat: true, rim: 0, step: 9 * k, rough: 0.2 });
    const n0 = load * (0.86 + r() * 0.28);
    stroke(s, pts, { ink, load: [n0, n0 * 0.92], flat: true, seed: seed * 31 + n, step: 9 * k, ...brush });
  }
  if (!rings) return;
  for (let n = Math.max(1, from); n < to; n++) {
    // the ring at a joint: one quick dark stroke, pressed down at both ends
    const [x, y] = joints[n];
    const q = joints[n][2] * (n > from ? 1 : 1.02);
    const lift = q * 0.22;
    stroke(
      s,
      P([
        [x - q * 1.16, y - lift, q * 0.1],
        [x - q * 0.8, y + lift * 0.5, q * 0.17],
        [x, y + lift * 1.1, q * 0.09],
        [x + q * 0.8, y + lift * 0.4, q * 0.18],
        [x + q * 1.2, y - lift * 1.3, q * 0.08],
      ]),
      { ink: INK, load: [rings, rings], dry: 0.18, hairs: 4, seed: seed + n, step: 3 * k, rough: 0.4 }
    );
  }
}

/** One leaf, hanging from (x, y) this way (`turn`: 0 is right, a quarter turn is down), `long` px. */
function leaf(s, k, x, y, turn, long, ink, load, seed, { soft = 0.7, slim = 0.082, dryness = 0.16 } = {}) {
  const r = dice(seed);
  const bend = (r() - 0.5) * long * 0.17;
  const half = long * slim * (0.85 + r() * 0.3);
  const [c, q] = [Math.cos(turn), Math.sin(turn)];
  /** A point of it: how far down it, and how far to the side. */
  const p = (t, b, w) => [(x + c * long * t - q * b) * k, (y + q * long * t + c * b) * k, w * k];
  stroke(
    s,
    [
      p(0, 0, 0.45),
      p(0.1, bend * 0.15, half * 0.34),
      p(0.3, bend * 0.6, half * 0.95),
      p(0.5, bend, half * 0.92),
      p(0.74, bend * 0.9, half * 0.5),
      p(0.9, bend * 0.5, half * 0.18),
      p(1, 0, 0.12),
    ],
    {
      ink,
      load: [load, load * 0.78],
      dry: dryness * (0.4 + r()),
      lean: r() < 0.5 ? 0.35 : -0.35,
      hairs: 6,
      seed,
      step: 4 * k,
      soft: soft * Math.max(1, k * 0.6),
      rough: 0.35 * k,
    }
  );
}

/** A tuft of leaves that hang from one spot, like a hand with its fingers spread: turn: which way its middle one points. */
function tuft(s, k, x, y, turn, long, many, ink, load, seed, look) {
  const r = dice(seed);
  const spread = 0.34 + 0.09 * many;
  for (let i = 0; i < many; i++) {
    const t = many === 1 ? 0 : (i / (many - 1)) * 2 - 1;
    const own = long * (1 - Math.abs(t) * 0.34) * (0.82 + r() * 0.36);
    const [a, b] = [x + (r() - 0.5) * long * 0.08, y + (r() - 0.5) * long * 0.06];
    const way = turn + t * spread + (r() - 0.5) * 0.2;
    leaf(s, k, a, b, way, own, ink, load * (0.8 + r() * 0.35), seed * 13 + i, look);
  }
}

/** A thin twig through these points, and tufts of leaves along it: `down`: which way those hang. */
function bough(s, k, pts, { half = 1.5, long = 54, ink, load = 0.9, seed, tufts = 5, down = 1.5 }) {
  const r = dice(seed);
  stroke(s, at(k)(pts.map(([x, y], i) => [x, y, half * (1 - (i / (pts.length - 1)) * 0.7)])), {
    ink,
    load: [load, load * 0.8],
    dry: 0.25,
    hairs: 3,
    seed,
    step: 5 * k,
    rough: 0.4 * k,
  });
  for (let i = 0; i < tufts; i++) {
    const t = ((i + 0.6 + r() * 0.4) / tufts) * (pts.length - 1);
    const n = Math.min(pts.length - 2, Math.floor(t));
    const [a, b] = [pts[n], pts[n + 1]];
    const way = Math.atan2(b[1] - a[1], b[0] - a[0]);
    tuft(
      s,
      k,
      a[0] + (b[0] - a[0]) * (t - n),
      a[1] + (b[1] - a[1]) * (t - n),
      down * 0.62 + way * 0.38 + (r() - 0.5) * 0.7,
      long * (0.75 + r() * 0.4),
      3 + Math.floor(r() * 3),
      ink,
      load,
      seed * 7 + i
    );
  }
}

/**
 * Turns places in an animal's (or a thing's) own units into px: its (0, 0) is at (x, y), a unit is `size` px, it's turned by `turn`
 * (radians), and with flip: -1 it looks the other way. A third number of a point is a width, and stays one.
 */
function frame(x, y, size, turn = 0, flip = 1) {
  const [c, q] = [Math.cos(turn), Math.sin(turn)];
  /** Places in its own units, put where it is. */
  return (pts) =>
    // (mirrored if it's asked for, and turned; a width grows along)
    pts.map(([a, b, w]) => [
      x + (a * flip * c - b * q) * size,
      y + (a * flip * q + b * c) * size,
      ...(w === undefined ? [] : [w * size]),
    ]);
}

/** The box (whole px) that holds this part of a frame: its left, top, right and bottom in units. */
function boxIn(F, [x0, y0, x1, y1]) {
  const pts = F([
    [x0, y0],
    [x1, y0],
    [x0, y1],
    [x1, y1],
  ]);
  const [xs, ys] = [0, 1].map((i) => pts.map((p) => p[i]));
  return [
    Math.floor(Math.min(...xs)),
    Math.floor(Math.min(...ys)),
    Math.ceil(Math.max(...xs)),
    Math.ceil(Math.max(...ys)),
  ];
}

/**
 * Soft fur along the edge of a closed shape (px): short hairs, lying nearly flat, all combed the same way.
 * white: a colour that covers, in place of ink; every: how far apart they are; from, to: which part of the edge, 0 to 1.
 */
function fur(
  s,
  k,
  pts,
  { ink, white, load = 0.8, long = 5, every = 1.5, thick = 0.6, seed = 1, from = 0, to = 1 }
) {
  const r = dice(seed);
  const n = pts.length;
  const [cx, cy] = [pts.reduce((q, p) => q + p[0], 0) / n, pts.reduce((q, p) => q + p[1], 0) / n];
  for (let i = 0; i < n; i++) {
    if (i / n < from || i / n >= to) continue;
    const [a, b, c, d] = [pts[(i + n - 1) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]];
    const many = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / every));
    for (let j = 0; j < many; j++) {
      const t = (j + r()) / many;
      /** The edge itself, as smooth as patch() has it. */
      const on = (q) =>
        0.5 *
        (2 * b[q] +
          (c[q] - a[q]) * t +
          (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t +
          (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t);
      const [x, y] = [on(0), on(1)];
      const out = Math.atan2(y - cy, x - cx);
      // (combed down: to the right on the right side, to the left on the left)
      const way = out + Math.sign(Math.cos(out)) * (0.75 + (r() - 0.5) * 0.5);
      const own = long * (0.55 + r() * 0.75);
      const [px, py] = [
        x - Math.cos(way) * own * 0.55 - Math.cos(out) * thick,
        y - Math.sin(way) * own * 0.55 - Math.sin(out) * thick,
      ];
      hair(s, px * k, py * k, way, own * 1.1 * k, thick * k, { ink, white, load, soft: 0.6 * k });
    }
  }
}

/** A shape with one even colour that covers: points in px. Most of a panda is made of these. */
const plain = (s, k, pts, white, { soft = 0.8, rough = 0.5, load = 1, ...more } = {}) =>
  patch(s, at(k)(pts), { white, load, soft: soft * k, rough: rough * k, rim: 0, mottle: 0, ...more });

/** The black patches round a panda's eyes, drooping to the sides, and the eyes in them: open, or shut (two little arches: it's enjoying this). */
function eyes(s, k, F, seed, shut) {
  for (const side of [-1, 1]) {
    /** An oval of its eye, this far from the patch's place. */
    const round = (a, b, rx, ry) => F(oval(side * 18.5 + a, b, rx, ry));
    plain(s, k, F(oval(side * 22, 1, 10.5, 15, side * -0.62)), BLACK, {
      rough: 0.4,
      lump: 2 * k,
      seed: seed + side,
    });
    if (shut) {
      const lid = F([
        [side * 20 - 6, 1.5, 0.7],
        [side * 20 - 3.4, -2.6, 1.25],
        [side * 20, -4, 1.4],
        [side * 20 + 3.4, -2.6, 1.25],
        [side * 20 + 6, 1.5, 0.7],
      ]);
      stroke(s, at(k)(lid), {
        white: WHITE,
        load: [0.95, 0.95],
        hairs: 2,
        rim: 0,
        step: 2 * k,
        soft: 0.5 * k,
        rough: 0,
      });
      continue;
    }
    plain(s, k, round(0.6, -2.6, 4.9, 5.2), rgb('#9d8f6c'), { load: 0.85, soft: 0.6, rough: 0 });
    plain(s, k, round(0.6, -2.9, 3.9, 4.2), rgb('#0c0e09'), { soft: 0.5, rough: 0 });
    plain(s, k, round(2.1, -4.7, 1.75, 1.75), WHITE, { soft: 0.35, rough: 0 });
    plain(s, k, round(-1.1, -0.9, 0.8, 0.8), WHITE, { load: 0.8, soft: 0.35, rough: 0 });
  }
}

/** A panda's head, its middle at (0, 0) of `F` (about 104 x 88 in its units), `q` px to a unit. shut: its eyes are. */
function head(s, k, F, q, seed, shut = false) {
  /** Places on it, in dots of the sheet. */
  const P = (pts) => at(k)(F(pts));
  for (const side of [-1, 1]) {
    const ear = F(oval(side * 39, -36, 15.5, 14.5, side * 0.5));
    plain(s, k, ear, BLACK, { soft: 0.9, rough: 0.6, lump: 2.6 * k, seed: seed + side });
    fur(s, k, ear, { white: BLACK, load: 0.9, long: 7 * q, thick: 0.9 * q + 0.2, seed: seed + 9 + side });
    plain(s, k, F(oval(side * 39, -35, 7.5, 7, side * 0.5)), GLEAM, { load: 0.45, soft: 3 * q, rough: 0 });
  }
  const face = F([
    [0, -42],
    [26, -39],
    [45, -22],
    [54, 2],
    [47, 24],
    [27, 38],
    [0, 42],
    [-27, 38],
    [-47, 24],
    [-54, 2],
    [-45, -22],
    [-26, -39],
  ]);
  const shade = [
    [20, 38],
    [44, 26],
    [54, 4],
    [46, -18],
    [44, 6],
    [30, 24],
    [4, 34],
    [-16, 36],
    [0, 42],
  ];
  plain(s, k, face, WHITE);
  patch(s, P(shade), { ink: STONE, load: 0.2, soft: 3.5 * k * q, rough: 0.5, rim: 0, seed });
  fur(s, k, face, { white: WHITE, load: 1, long: 8 * q, thick: q + 0.2, seed: seed + 2 });
  fur(s, k, face, {
    ink: SOOT,
    load: 0.34,
    long: 7.5 * q,
    every: 1.9,
    thick: 0.4 * q + 0.15,
    seed: seed + 3,
  });
  eyes(s, k, F, seed + 20, shut);
  // nose and mouth
  const nose = [
    [-7.5, 12],
    [0, 10],
    [7.5, 12],
    [4, 18],
    [0, 20],
    [-4, 18],
  ];
  plain(s, k, F(nose), BLACK, { soft: 0.5, rough: 0.1, step: 2 * k });
  for (const line of [
    [
      [0, 19, 0.9],
      [0, 24, 0.9],
    ],
    [
      [-10, 24, 0.5],
      [-6, 27.5, 1.1],
      [0, 24, 0.9],
      [6, 27.5, 1.1],
      [10, 24, 0.5],
    ],
  ])
    stroke(s, P(line), { ink: INK, load: [0.88, 0.88], rim: 0, step: 2 * k, soft: 0.5 * k });
}

/** A black arm or leg through these points (in the panda's units): furry at its edges, with a little light along its top. */
function limb(s, k, F, pts, seed, light = 0.5) {
  const line = at(k)(F(pts));
  stroke(s, line, {
    white: BLACK,
    load: [1.2, 1.2],
    hairs: 14,
    rim: 0,
    soft: k,
    rough: 0.7 * k,
    seed,
    step: 4 * k,
  });
  const r = dice(seed + 5);
  /** A hair in its fur, whose middle is at (x, y), lying this way: `own` units long. */
  const lay = (x, y, way, own, thick, white, load) => {
    const [[ax, ay], [bx, by]] = F([
      [x - Math.cos(way) * own * 0.5, y - Math.sin(way) * own * 0.5],
      [x + Math.cos(way) * own * 0.55, y + Math.sin(way) * own * 0.55],
    ]);
    const [, , half] = F([[0, 0, thick]])[0];
    const [dx, dy] = [bx - ax, by - ay];
    hair(s, ax * k, ay * k, Math.atan2(dy, dx), Math.hypot(dx, dy) * k, half * k, {
      white,
      load,
      soft: 0.6 * k,
    });
  };
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    const way = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const many = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.7);
    /** A spot this far along, and this far out towards `e`. */
    const spot = (t, e, d) => [
      a[0] + (b[0] - a[0]) * t + Math.cos(e) * d,
      a[1] + (b[1] - a[1]) * t + Math.sin(e) * d,
    ];
    for (let j = 0; j < many; j++) {
      const t = ((j + r()) / many) * (light ? 0.86 : 1);
      const w = a[2] + (b[2] - a[2]) * t;
      for (const side of [-1, 1])
        lay(
          ...spot(t, way + side * 1.571, w * 0.97),
          way + side * (0.45 + r() * 0.4),
          7 + r() * 5,
          1.1,
          BLACK,
          0.95
        );
      // the light on it, from above
      const e = way + (Math.sin(way + 1.571) < 0 ? 1.571 : -1.571);
      if (light && r() < 0.8)
        lay(
          ...spot(t, e, w * (0.35 + r() * 0.5)),
          way + (r() - 0.5) * 0.2,
          6 + r() * 5,
          0.8,
          GLEAM,
          light * (0.25 + r() * 0.4)
        );
    }
  }
}

/** A panda's white body: a closed shape (px), with a little shade on it (`shade`: another shape, px, and how soft). */
function torso(s, k, pts, q, seed, shade, soft, { to = 1 } = {}) {
  plain(s, k, pts, WHITE, { soft: 0.85 });
  patch(s, at(k)(shade), { ink: STONE, load: 0.29, soft: soft * k, rough: 0.8, rim: 0, seed });
  fur(s, k, pts, { white: WHITE, load: 1, long: 9.5 * q, thick: q + 0.2, seed: seed + 4, to });
  fur(s, k, pts, {
    ink: SOOT,
    load: 0.34,
    long: 8.5 * q,
    every: 1.9,
    thick: 0.4 * q + 0.15,
    seed: seed + 5,
    to,
  });
}

/** The shade that an animal throws on the moss: an oval of its frame. */
const shadow = (s, k, F, q, oval, seed) =>
  patch(s, at(k)(F(oval)), {
    ink: PINE,
    load: 0.5,
    soft: 10 * k * q,
    rough: 2 * k * q,
    lump: 12 * k * q,
    rim: 0,
    seed,
  });

/** The sole of a foot, and its toes: [x, y, rx, ry, turn] each, in units. */
const sole = (s, k, F, ovals) =>
  ovals.forEach(([x, y, rx, ry, turn = 0]) =>
    plain(s, k, F(oval(x, y, rx, ry, turn)), SOLE, { load: 0.73, soft: 0.8, rough: 0.2 })
  );

/** The mother, sitting, but for her head and arms: her seat is at (0, 0) of F, and she's about 205 units tall. */
function seat(s, k, F, q) {
  shadow(s, k, F, q, oval(4, -2, 92, 15), 4);
  const body = [
    [-30, -128],
    [0, -134],
    [32, -128],
    [58, -96],
    [68, -56],
    [58, -18],
    [30, -2],
    [0, 2],
    [-32, -2],
    [-60, -18],
    [-69, -56],
    [-57, -96],
  ];
  const shade = [
    [30, -110],
    [56, -94],
    [66, -56],
    [56, -18],
    [26, -4],
    [-20, -4],
    [10, -16],
    [34, -34],
    [42, -66],
  ];
  torso(s, k, F(body), q, 9, F(shade), 8 * q);
  // the black across her shoulders
  const shoulders = [
    [-58, -98],
    [-50, -122],
    [-22, -134],
    [0, -136],
    [22, -134],
    [50, -122],
    [58, -98],
    [40, -94],
    [20, -106],
    [0, -110],
    [-20, -106],
    [-40, -94],
  ];
  plain(s, k, F(shoulders), BLACK, { soft: 1.2, rough: 1, seed: 13 });
  // her legs, and the soles of her feet
  for (const side of [-1, 1]) {
    const leg = [
      [side * 54, -26, 20],
      [side * 66, -20, 21],
      [side * 74, -20, 22],
    ];
    limb(s, k, F, leg, 34 + side * 3);
  }
  for (const side of [-1, 1]) {
    const foot = F(oval(side * 73, -26, 21, 26, side * 0.18));
    plain(s, k, foot, BLACK, { soft: 1, rough: 0.6, seed: 17 + side });
    fur(s, k, foot, { white: BLACK, load: 0.95, long: 8 * q, thick: q + 0.2, seed: 70 + side });
    const toes = [
      [-11, -36],
      [-3.5, -41],
      [5, -40],
      [12, -34],
    ].map(([a, b]) => [side * 74 + a, b, 3.4, 3.8]);
    sole(s, k, F, [[side * 74, -18, 10.5, 8.5], ...toes]);
  }
}

const NECK = [0, -168];

/** The mother's head, with a leaf in her mouth. */
function munching(s, k, F, q, flip) {
  const [[x, y]] = F([NECK]);
  const HF = frame(x, y, q, 0.05 * flip, flip);
  head(s, k, HF, q, 51, true);
  const [[mx, my]] = HF([[7, 26]]);
  leaf(s, k, mx, my, flip > 0 ? 0.55 : Math.PI - 0.55, 30 * q, LEAF, 1.1, 88, { slim: 0.13 });
}

/** The stem she's eating, its leaves beside her cheek, and her arms round it: one paw holds it below, the other up by her cheek. */
function stem(s, k, F, q, flip) {
  const pts = at(k)(
    F([
      [-36, -62, 3.2],
      [-14, -88, 3.2],
      [22, -116, 2.9],
      [62, -140, 2.2],
      [84, -150, 1.4],
    ])
  );
  stroke(s, pts, { white: rgb('#e9efc4'), load: [1, 1], rim: 0, step: 4 * k });
  stroke(s, pts, { ink: LEAF, load: [1.1, 1], lean: 0.4, middle: 0.3, hairs: 5, seed: 5, step: 4 * k });
  for (const [a, b, turn, long, ink] of [
    [60, -139, -1.25, 48, PERIDOT],
    [70, -144, -0.75, 54, LEAF],
    [83, -150, -0.1, 52, PINE],
    [74, -146, 0.55, 50, PERIDOT],
    [62, -140, 1.05, 40, LEAF],
  ]) {
    const [[px, py]] = F([[a, b]]);
    leaf(s, k, px, py, flip > 0 ? turn : Math.PI - turn, long * q, ink, 1, 61 + long, { slim: 0.1 });
  }
  const arms = [
    [
      [-50, -108, 17],
      [-57, -84, 17],
      [-38, -66, 16],
      [-22, -78, 14],
    ],
    [
      [50, -106, 17],
      [60, -88, 17],
      [44, -84, 16],
      [26, -108, 14],
    ],
  ];
  arms.forEach((arm, i) => limb(s, k, F, arm, 41 + i * 2));
}

/** A cub that hugs a stalk (whose middle is at x = 0 of F, and g wide each way, in units), but for its head: its seat is at y = 0. */
function clinging(s, k, F, q, g) {
  // the paws that come round from behind the stalk
  for (const [b, w] of [
    [-74, 9],
    [-31, 9.5],
  ]) {
    const paw = F([
      [g - 2, b - w],
      [g + 6, b - w * 0.8],
      [g + 9.5, b],
      [g + 6, b + w * 0.8],
      [g - 2, b + w],
    ]);
    plain(s, k, paw, BLACK, { soft: 0.9, step: 3 * k });
    fur(s, k, paw, { white: BLACK, load: 0.9, long: 6 * q, thick: 0.9 * q, seed: -b, to: 0.8 });
  }
  const body = [
    [-g - 4, -76],
    [-g - 24, -80],
    [-g - 45, -66],
    [-g - 54, -40],
    [-g - 46, -14],
    [-g - 26, -4],
    [-g - 4, -10],
    [-g + 1, -40],
  ];
  const shade = [
    [-g - 52, -46],
    [-g - 46, -14],
    [-g - 26, -4],
    [-g - 4, -10],
    [-g - 22, -18],
    [-g - 38, -32],
  ];
  torso(s, k, F(body), q, 10, F(shade), 4 * q, { to: 0.8 });
  // tail, legs and arms round the stalk
  plain(s, k, F(oval(-g - 50, -14, 7, 6)), WHITE, { rough: 0.6 });
  const limbs = [
    [
      [-g - 32, -16, 13],
      [-g - 12, -23, 12],
      [g - 3, -17, 10.5],
    ],
    [
      [-g - 34, -70, 12],
      [-g - 14, -65, 11],
      [g - 3, -60, 9.5],
    ],
  ];
  limbs.forEach((pts, i) => limb(s, k, F, pts, 71 + i * 2));
}

// the cub that lies on its back, its paws in the air: each of its arms and legs, from where it begins ([x, y, half its width] each)
const PAWS = {
  farLeg: [
    [30, -48, 11],
    [44, -66, 11],
    [52, -78, 11],
  ],
  farArm: [
    [-16, -56, 10],
    [-12, -74, 10],
    [-16, -86, 9.5],
  ],
  nearLeg: [
    [32, -30, 13],
    [52, -42, 13],
    [64, -56, 13],
  ],
  nearArm: [
    [-22, -46, 11],
    [-2, -62, 11],
    [6, -76, 10.5],
  ],
};

/** Its body: it's on the ground at (0, 0) of F, and about 110 units across. */
function onItsBack(s, k, F, q) {
  const body = [
    [-34, -50],
    [-8, -62],
    [22, -58],
    [44, -40],
    [46, -18],
    [28, -3],
    [0, 0],
    [-28, -4],
    [-40, -24],
  ];
  const shade = [
    [46, -28],
    [44, -14],
    [28, -3],
    [0, 0],
    [-26, -4],
    [0, -12],
    [26, -16],
  ];
  torso(s, k, F(body), q, 14, F(shade), 4 * q);
}

/** A cub curled up into a ball, to roll: its middle at (0, 0) of F, about 46 units each way, and its ears stick out. */
function curled(s, k, F, q) {
  const shade = [
    [10, 42],
    [34, 30],
    [45, 4],
    [38, -20],
    [36, 6],
    [22, 26],
    [-10, 38],
  ];
  torso(s, k, F(oval(0, 0, 45, 45, 0, 14)), q, 24, F(shade), 4 * q);
  for (const side of [-1, 1]) {
    // its legs are drawn up, soles to the front
    limb(
      s,
      k,
      F,
      [
        [side * 36, 16, 12],
        [side * 32, 30, 13],
        [side * 21, 35, 13],
      ],
      101 + side,
      0.3
    );
    const foot = F(oval(side * 20, 35, 13.5, 11.5, side * -0.3));
    plain(s, k, foot, BLACK, { rough: 0.6 });
    sole(s, k, F, [
      [side * 19, 38, 6.4, 4.6, side * -0.3],
      ...[-7, -1, 5].map((a) => [side * 19 + a * side, 30.5 - Math.abs(a + 1) * 0.2, 2.1, 2.3]),
    ]);
  }
  const [[x, y]] = F([[0, -13]]);
  head(s, k, frame(x, y, q * 0.7), q * 0.7, 111, true);
  // and its arms are round its knees
  for (const side of [-1, 1])
    limb(
      s,
      k,
      F,
      [
        [side * 40, -2, 10],
        [side * 36, 14, 10],
        [side * 17, 20, 9],
      ],
      105 + side,
      0.5
    );
}

/** A stone of these points (px): a wash, and brushed edges. */
function stone(s, k, pts, seed, load = 0.55) {
  plain(s, k, pts, rgb('#eef0dd'), { rough: 1, lump: 5 * k, seed });
  const [xs, ys] = [0, 1].map((i) => pts.map((p) => p[i]));
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  patch(s, at(k)(pts), {
    ink: STONE,
    // (darker towards its foot, and on the side that's away from the sun)
    load: (x, y) =>
      load * (0.35 + 0.9 * clamp((y / k - y0) / (y1 - y0)) + 0.25 * clamp((x / k - x0) / (x1 - x0))),
    soft: 0.9 * k,
    rough: k,
    lump: 5 * k,
    rim: 0.5,
    mottle: 0.5,
    cloud: 12 * k,
    seed,
  });
}

/** Dots of moss: many little dabs round a spot (px), `wide` and `tall`. */
function moss(s, k, x, y, wide, tall, many, seed) {
  const r = dice(seed);
  for (let i = 0; i < many; i++) {
    const [a, d] = [r() * 6.28, Math.sqrt(r())];
    const q = 0.8 + r() * 1.9;
    patch(s, at(k)(oval(x + Math.cos(a) * d * wide, y + Math.sin(a) * d * tall, q * 1.25, q, r() * 3, 7)), {
      ink: [PINE, LEAF, INK][Math.floor(r() * 3)],
      load: 0.5 + r() * 0.5,
      soft: 0.6 * k,
      rough: 0.3 * k,
      rim: 0,
      mottle: 0,
      seed: seed + i,
      step: 2 * k,
    });
  }
}

/** Blades of grass from a spot (px). */
function grass(s, k, x, y, wide, tall, many, seed, inks = [LEAF, PINE, PERIDOT]) {
  const r = dice(seed);
  for (let i = 0; i < many; i++) {
    const t = r() * 2 - 1;
    const own = tall * (0.5 + r() * 0.6) * (1 - Math.abs(t) * 0.3);
    const lean = t * 0.7 + (r() - 0.5) * 0.5;
    const px = x + t * wide;
    stroke(
      s,
      at(k)([
        [px, y + r() * 3, 0.9],
        [px + lean * own * 0.35, y - own * 0.55, 0.8],
        [px + lean * own * 0.95, y - own, 0.15],
      ]),
      {
        ink: inks[Math.floor(r() * inks.length)],
        load: [0.85, 0.6],
        hairs: 2,
        dry: 0.15,
        seed: seed + i,
        step: 4 * k,
        rough: 0.25 * k,
        rim: 0,
      }
    );
  }
}

// the fountain's tube, in its units: what it turns on, its mouth, and how far it tips (degrees)
const AXLE = [-3, -65.5];

const MOUTH = [28.5, -78.2];

const TIP = 46;

/** Where its mouth is when it has tipped over. */
const LOW = (() => {
  const a = (TIP * Math.PI) / 180;
  const [x, y] = [MOUTH[0] - AXLE[0], MOUTH[1] - AXLE[1]];
  return [AXLE[0] + x * Math.cos(a) - y * Math.sin(a), AXLE[1] + x * Math.sin(a) + y * Math.cos(a)];
})();

/** How a piece of the fountain is painted: bamboo that covers what's behind it. */
const pipe = (s, k, F) => (pts, ink, load, seed) => {
  const line = at(k)(F(pts));
  stroke(s, line, { white: PAPER, load: [1, 1], flat: true, step: 6 * k, rim: 0 });
  stroke(s, line, {
    ink,
    load,
    seed,
    hairs: 9,
    lean: 0.35,
    middle: 0.4,
    rim: 0.35,
    flat: true,
    dry: 0.08,
    step: 6 * k,
  });
};

/**
 * The bamboo fountain, but for its tube: water runs from a spout into the tube, which tips over when it's full, and then
 * knocks on a stone. Its foot is at (0, 0) of F, and it's about 120 x 150 units.
 */
function fountain(s, k, F, q) {
  /** Places on it, in dots of the sheet. */
  const P = (pts) => at(k)(F(pts));
  const piece = pipe(s, k, F);
  // the dark of the moss behind it, so that it stands out
  for (let i = 0; i < 7; i++) {
    const b = -8 - i * 11;
    const dark = [
      [-84 + i * 9, b + 4, 3],
      [-40 + i * 5, b - 2, 8],
      [30, b - 3, 9],
      [92 - i * 5, b + 4, 2],
    ];
    stroke(s, P(dark), {
      ink: PINE,
      load: [0.55, 0.45],
      dry: 0.5,
      hairs: 14,
      seed: 30 + i,
      step: 8 * k,
      rim: 0,
    });
  }
  // the spout: a post, and a pipe that comes out of it
  const post = [
    [64, 4, 7],
    [64, -60, 6.6],
    [64, -132, 6.8],
  ];
  const spout = [
    [78, -114, 5.2],
    [56, -108, 5],
    [31, -101, 5.2],
  ];
  piece(post, LEAF, [0.9, 0.85], 3);
  piece(spout, PERIDOT, [1.05, 1], 4);
  for (const b of [-36, -82, -124]) {
    const joint = [
      [56.5, b - 1, 0.8],
      [64, b + 1.4, 1.3],
      [71.5, b - 1.4, 0.8],
    ];
    stroke(s, P(joint), { ink: INK, load: [0.9, 0.9], hairs: 2, rim: 0, step: 3 * k });
  }
  // the stone that the tube's heel knocks on, and the post of its axle
  const knock = [
    [-70, -4],
    [-72, -24],
    [-62, -37],
    [-46, -38],
    [-34, -28],
    [-32, -4],
    [-50, 2],
  ];
  const axle = [
    [-3, -10, 4.2],
    [-3, -66, 4.2],
  ];
  stone(s, k, F(knock), 23, 0.9);
  piece(axle, LEAF, [0.9, 0.9], 6);
  // the basin: a round stone with a hollow full of water
  const bowl = [
    [-42, -24],
    [-32, -31],
    [8, -34],
    [46, -31],
    [56, -23],
    [52, -6],
    [34, 4],
    [4, 7],
    [-26, 3],
    [-40, -8],
  ];
  stone(s, k, F(bowl), 21, 0.85);
  const pool = F(oval(8, -23, 41, 8));
  plain(s, k, pool, rgb('#e9f4ea'), { soft: 0.7, rough: 0.3 });
  patch(s, at(k)(pool), {
    ink: WATER,
    load: 0.85,
    soft: 0.7 * k,
    rough: 0.3,
    rim: 0.7,
    mottle: 0.5,
    cloud: 9 * k,
    seed: 4,
  });
  moss(s, k, ...F([[38, 3]])[0], 22 * q, 4 * q, 18, 77);
  moss(s, k, ...F([[-54, 0]])[0], 20 * q, 4 * q, 16, 79);
}

/** The tube that tips, as it is while it fills: its mouth up under the spout, its heel down on the stone. */
function tube(s, k, F) {
  /** Places on it, in dots of the sheet. */
  const P = (pts) => at(k)(F(pts));
  const long = [
    [-52, -45, 7.8],
    [-6, -64, 7.6],
    [28, -78, 8],
  ];
  const joint = [
    [-24, -66, 0.8],
    [-20, -57, 1.4],
    [-26, -48, 0.8],
  ];
  pipe(s, k, F)(long, PERIDOT, [1.1, 1], 7);
  stroke(s, P(joint), { ink: INK, load: [0.9, 0.9], hairs: 2, rim: 0, step: 3 * k });
  patch(s, P(oval(...MOUTH, 4.2, 7.8, -0.4)), { ink: PINE, load: 1, soft: 0.6 * k, rough: 0.3, rim: 0.3 });
  patch(s, P(oval(...AXLE, 2.6, 2.6)), { ink: INK, load: 0.9, soft: 0.6 * k, rough: 0, rim: 0 });
}

/** Running water, through these points (in the fountain's units). */
const water = (s, k, F, pts) =>
  stroke(s, at(k)(F(pts)), { white: WHITE, load: [1, 0.92], hairs: 3, rim: 0, step: 3 * k });

// the seal's letters, in dots: 3 x 4 each
const LETTERS = {
  L: '100100100111',
  E: '111100110111',
  T: '111010010010',
  R: '110101110101',
  S: '111100011111',
  P: '111101111100',
  H: '101101111101',
};

/** The artist's seal: a red square with the game's name cut out of it, three rows of four letters, or if that's too small to read, just its first. (x, y): its middle; px. */
function seal(s, k, x, y, size) {
  const q = size / 2;
  const u = size / 20; // (a dot of its letters)
  const square = [
    [-q, -q],
    [-q * 0.3, -q * 1.02],
    [q * 0.5, -q * 0.98],
    [q, -q],
    [q * 1.02, 0],
    [q, q],
    [0, q * 1.01],
    [-q, q],
    [-q * 1.02, q * 0.2],
  ].map(([a, b]) => [x + a, y + b]);
  plain(s, k, square, SEAL, {
    load: 0.97,
    soft: 0.6,
    rough: 0.7,
    lump: 3 * k,
    mottle: 0.06,
    cloud: 6 * k,
    step: 99 * k,
  });
  const rows = size * k < 36 ? ['L'] : ['LETT', 'ERSP', 'HERE'];
  const dot = rows[1] ? u * 1.25 : u * 3.6;
  // (row by row, cut out in white)
  rows.forEach((row, j) =>
    // (letter by letter)
    [...row].forEach((c, i) =>
      // (and dot by dot)
      [...LETTERS[c]].forEach((on, n) => {
        if (on === '0') return;
        const a = rows[1] ? x - q + (1.55 + i * 4.35) * u : x - dot * 1.5;
        const b = rows[1] ? y - q + (1.35 + j * 6.05) * u : y - dot * 2;
        const [down, right] = [Math.floor(n / 3), n % 3];
        const spot = [a + right * dot, b + down * dot, a + (right + 1) * dot, b + (down + 1) * dot];
        wash(
          s,
          spot.map((side) => Math.round(side * k)),
          null,
          () => 0.95,
          { white: rgb('#fdf6e2') }
        );
      })
    )
  );
}

/**
 * Where things are in a window of W x H px, whose letter wheel has its middle at (cx, cy) and is q px each way. Nobody's face may be behind
 * the puzzle or a button: the mother's is in the strip between the crossword and the wheel (beside the wheel in a wide window), and the
 * cubs are in the corners.
 *   unit     how many px there are to one on a phone, or in a wide window that's 800 px high
 *   floor    how high the ground is at x: a slope, with a knoll for the mother to sit on in a wide window
 *   mother, climber, roller, fountain   where each sits, lies or stands: [x, y]
 *   mark     the artist's seal: [x, y, how big]
 */
function lay(W, H, [cx, cy, q]) {
  const wide = W > H * 1.2;
  const unit = wide ? H / 800 : clamp(W / 412, 0.7, 1.7);
  const all = { W, H, wide, unit };
  if (!wide) {
    const [top, low] = [cy - q, cy + q]; // (of the wheel)
    const { small, end } = roomBeside([cx, cy, q, 1], H);
    const aside = small || H > W * 1.9 ? 0.235 : W > H * 0.9 ? 0.2 : 0.14;
    return {
      ...all,
      /** A gentle slope, down to the right. */
      floor: (x) => H * (0.63 + 0.05 * ease(W * 0.2, W, x)) + Math.sin(x / 60) * 3,
      // (the top of her face is 105 units above where she sits, and the climber's 73 above him: both just under the crossword)
      mother: [W * aside, Math.max(Math.min(top + 57 * unit, H * 0.68), end + 105 * unit)],
      // (on a short phone the hint button is right there, so he's below that; on a narrow one, where the wheel nearly reaches the
      // window's edges, his stalk is closer to the edge)
      climber: [
        W * (small && W < H / 2 ? 0.965 : 0.925),
        small ? top + 44 + 75 * unit : Math.max(top + 4 * unit, end + 73 * unit),
      ],
      roller: [W * 0.118, low - (small ? 60 : 53) * unit],
      fountain: [W * 0.885, low - 57 * unit],
      mark: [W * 0.06, H * 0.735, 28 * unit],
    };
  }
  const phone = H <= 500; // (on its side: the buttons are in a row between the crossword and the wheel, which reaches the window's edge)
  // (between the crossword and the buttons, or as near to those as her face allows)
  const x = phone ? Math.min(W * 0.23 + (cx - q) / 2 - 13, cx - q - 46 - 34 * unit) : cx - q - 62;
  return {
    ...all,
    /** Nearly level, with a knoll under the mother. */
    floor: (at) =>
      H *
        (0.745 -
          0.06 * ease(x - W * 0.145, x - W * 0.015, at) * (1 - ease(x + W * 0.025, x + W * 0.315, at))) +
      Math.sin(at / 170) * 7 * unit,
    mother: [x, H * 0.755],
    climber: [W - 28 * unit, H * (phone ? 0.36 : 0.66)],
    roller: [phone ? x + 12 : W * 0.66, H * 0.962],
    fountain: [W * 0.865, H * 0.965],
    mark: phone ? [W * 0.07, H * 0.93, 36 * unit] : [x - 24 * unit, H * 0.945, 36 * unit],
  };
}

/** The sun through the leaves, and the beams that fall between them: how much light falls on a spot (px), 0 to 1. */
function beamsOf({ W, H, wide }) {
  const sun = wide ? [W * 0.7, -H * 0.05] : [W * 0.74, -H * 0.03];
  return {
    sun,
    /** How much light falls here. */
    beam: (x, y) => {
      const way = Math.atan2(x - sun[0], y - sun[1] + Math.min(W, H) * 0.5);
      const n = noise(way * 13 + 40, 2.5, 8) * 0.7 + noise(way * 31 + 9, 7.5, 9) * 0.3;
      return ease(0.46, 0.7, n) * (1 - ease(H * 0.3, H * 0.72, y)) * ease(0, H * 0.07, y);
    },
  };
}

/** Paint all that's still, on a sheet of paper: the light, the mist, the ground with its moss, and the artist's seal. */
function backdrop(s, k, v, mark) {
  const { W, H, wide, unit, floor } = v;
  const M = Math.min(W, H);
  const all = [0, 0, s.w, s.h];
  const r = dice(23);
  const { sun, beam } = beamsOf(v);
  const soft = { every: Math.round(6 * k) };
  /** How far a spot is from the sun (px). */
  const far = (x, y) => Math.hypot(x / k - sun[0], y / k - sun[1]);
  // the green of the air, with the beams left out of it
  const air = (x, y) =>
    (0.62 - 0.44 * ease(0, H * 0.6, y / k)) *
    (1 - 0.86 * beam(x / k, y / k)) *
    (0.72 + 0.56 * cloudy(x / k / (150 * unit), y / k / (210 * unit), 3));
  wash(s, all, inkOf('#cfdc62'), air, { every: Math.round(4 * k) });
  wash(s, all, inkOf('#f6dc78'), (x, y) => 0.5 * (1 - ease(0, H * 0.55, far(x, y))), soft);
  wash(s, all, null, (x, y) => 0.96 * (1 - ease(0, M * 0.5, far(x, y))), { white: SUN, ...soft });
  // the farthest stalks, as good as gone in the light
  const many = Math.round(W / (wide ? 34 : 26));
  for (let i = 0; i < many; i++) {
    const x = ((i + 0.2 + r() * 0.6) / many) * W;
    const joints = jointsOf({
      x,
      low: floor(x),
      top: -20,
      tilt: (r() - 0.5) * 0.04,
      half: (1.4 + r() * 2.2) * unit,
      long: 56 * unit,
      seed: 900 + i,
    });
    stalk(s, k, joints, 0, joints.length - 1, 900 + i, {
      ink: r() < 0.5 ? JADE : PERIDOT,
      load: 0.1 + r() * 0.1,
      soft: 2.6 * k,
      rough: 0.3 * k,
      rim: 0,
      hairs: 3,
    });
  }
  // mist at their feet
  const mist = (x, y) => {
    const d = (y / k - floor(x / k)) / (H * 0.15);
    return 0.72 * Math.exp(-((d + 0.5) ** 2) * 3.4) * (0.55 + 0.9 * cloudy(x / (120 * k), y / (32 * k), 12));
  };
  wash(s, all, null, mist, { white: MIST, ...soft });

  // the ground: a pale wash, and over it broad strokes of moss that follow the slope, with sheetOfPaper left between them
  wash(
    s,
    [0, s.h * 0.4, s.w, s.h],
    LIME,
    (x, y) => {
      const [px, py] = [x / k, y / k];
      const top = floor(px) + (cloudy(px / (40 * unit), 2, 41) - 0.5) * 22 * unit;
      const n = ease(-3, 6, py - top);
      return (
        n &&
        n *
          0.5 *
          (0.45 + 1.1 * cloudy(px / (70 * unit), py / (22 * unit), 41)) *
          (1 + 0.5 * Math.exp(-(((py - top) / (5 * unit)) ** 2)))
      );
    },
    { every: Math.max(1, Math.round(2 * k)) }
  );
  const deep = H - floor(W / 2);
  const strokes = wide ? 120 : 64;
  for (let i = 0; i < strokes; i++) {
    const t = (i + r()) / strokes; // (the far ones first: they're thinner, and closer together)
    const d = 4 + t ** 1.35 * deep * 1.05;
    const fat = (2.5 + t * 11) * (0.6 + r() * 0.8) * unit;
    const long = (70 + t * 130 + r() * 110) * unit;
    const x = r() * (W + long) - long * 0.75;
    /** How high it is, this far along. */
    const y = (n) => floor(n) + d + Math.sin(n / 60 + i * 1.7) * 5 * t;
    const pts = [
      [x, y(x), fat * 0.4],
      [x + long * 0.15, y(x + long * 0.15) - fat * 0.15, fat],
      [x + long * 0.6, y(x + long * 0.6) - fat * 0.1, fat * 0.85],
      [x + long, y(x + long) + 1, fat * 0.25],
    ];
    if (r() < 0.5) pts.reverse();
    stroke(s, at(k)(pts), {
      ink: [PERIDOT, LEAF, PERIDOT, LIME, LEAF, PINE][i % 6],
      load: [0.52, 0.3],
      dry: 0.6 + r() * 0.2,
      hairs: 8 + Math.round(fat / unit),
      seed: 600 + i,
      step: 8 * k,
      rim: 0.1,
      soft: 0.9 * k,
    });
  }
  // moss, grass and fallen leaves on it
  for (let i = 0; i < (wide ? 20 : 11); i++) {
    const t = r();
    const x = r() * W;
    const y = floor(x) + 10 + t * deep * 0.95;
    moss(s, k, x, y, (14 + t * 18) * unit, (3 + t * 4) * unit, 9 + Math.floor(r() * 9), 700 + i * 31);
    if (r() < 0.6)
      grass(s, k, x + (r() - 0.5) * 50 * unit, y + 2, (8 + t * 8) * unit, (12 + t * 14) * unit, 9, 760 + i);
    const [lx, ly, turn] = [x + (r() - 0.5) * 90 * unit, y + (r() - 0.3) * 24 * unit, r() * 6.28];
    leaf(s, k, lx, ly, turn, (15 + t * 14) * unit, r() < 0.5 ? GOLD : LEAF, 0.85, 800 + i, { slim: 0.11 });
  }
  seal(s, k, ...mark);
}

/** Paint the pale stalks behind the others, every second one of them (`half`: 0 or 1), and their leaves that hang in at the top. Their feet are lost in the mist. */
function farStalks(s, k, { W, H, wide, unit, floor }, half) {
  const many = Math.round(W / (wide ? 34 : 24));
  for (let i = half; i < many; i += 2) {
    const r = dice(100 + i);
    const x = ((i + 0.2 + r() * 0.6) / many) * W;
    const open = wide ? 1 : 0.5 + 0.5 * Math.abs(x / W - 0.5) * 2; // (fewer of them in the middle)
    const joints = jointsOf({
      x,
      low: floor(x) + 14,
      top: -30,
      tilt: (r() - 0.5) * 0.05,
      half: (2 + r() * 3.4) * unit,
      long: 62 * unit,
      seed: 100 + i,
    });
    stalk(s, k, joints, 0, joints.length - 1, 100 + i, {
      ink: r() < 0.45 ? JADE : PERIDOT,
      load: (0.24 + r() * 0.22) * open,
      soft: 2 * k,
      rough: 0.4 * k,
      middle: 0.2,
      rim: 0,
      hairs: 4,
    });
  }
  const r = dice(400 + half);
  for (let i = 0; i < (wide ? 22 : 10); i++) {
    const [x, y] = [r() * W, r() ** 1.5 * H * 0.3 - 10];
    const look = { soft: 1.9, slim: 0.1 };
    const [long, ink] = [(34 + r() * 26) * unit, r() < 0.5 ? LIME : PERIDOT];
    tuft(
      s,
      k,
      x,
      y,
      1.1 + r() * 0.9,
      long,
      3 + Math.floor(r() * 3),
      ink,
      0.24 + r() * 0.16,
      400 + half * 50 + i,
      look
    );
  }
  fade(s, (x, y) => 1 - ease(-60 * unit, 8 * unit, y / k - floor(x / k)));
}

/**
 * All the pictures of the grove, for a window of W x H px with its letter wheel there (letterSpot in bamboo.js), and how they hang together. Each picture (they're all in
 * `parts`, in the order in which they're painted) is:
 *   n        its number in that order
 *   box      the part of the window it covers: [left, top, right, bottom], in whole px
 *   fine     how sharp it is: 1 for as sharp as the screen, less for what's soft anyway
 *   paint    paints it on a sheet, with `k` dots to a px
 *   behind   about what colour it's put over (see dry); null: nothing, as it's all there is
 * `pivot` is always the spot (px) that something turns about.
 *   stalks   from the back to the front: { x, near, parts } each. Its parts stand on one another: { pic, pivot, boughs }.
 *   mother   { seat, head, eyes (open ones, to put over the shut ones), arms }, each { pic, pivot }
 *   climber  the cub on the stalk: { body, head, lids (shut eyes), on: which part of the last stalk, foot: how far down he can slide, px }
 *   roller   the cub on its back: { body, head, lids, farLeg, farArm, nearLeg, nearArm, at: where it lies }
 *   ball     a cub that's curled up, its middle at (0, 0); `round` is half as wide as it is
 *   fountain { still, tube, drip, fall, pour (the water), pool: [x, y, half as wide as its water is] }
 *   hill     how high the ground is where the cubs roll, at x
 */
function grovePlan(W, H, wheel) {
  const v = lay(W, H, wheel);
  const { wide, unit, floor } = v;
  const parts = [];
  /** One more picture. */
  const add = (box, paint, { fine = 1, behind = GREEN } = {}) => {
    const [x0, y0, x1, y1] = box;
    const whole = [Math.floor(x0), Math.floor(y0), Math.ceil(x1), Math.ceil(y1)];
    const pic = { n: parts.length, box: whole, paint, fine, behind };
    parts.push(pic);
    return pic;
  };
  const back = add([0, 0, W, H], (s, k) => backdrop(s, k, v, v.mark), { fine: 0.75, behind: null });

  // ---- the mother
  const mother = (() => {
    const [[x, y], q] = [v.mother, (wide ? 0.76 : 0.56) * unit];
    const F = frame(x, y, q);
    const [[hx, hy]] = F([NECK]);
    const HF = frame(hx, hy, q, 0.05);
    const [[, neck], [px, py]] = F([
      [0, -128],
      [0, -96],
    ]);
    return {
      q,
      seat: { pic: add(boxIn(F, [-103, -142, 103, 18]), (s, k) => seat(s, k, F, q)), pivot: [x, y] },
      head: { pic: add(boxIn(HF, [-66, -64, 66, 58]), (s, k) => munching(s, k, F, q, 1)), pivot: [hx, neck] },
      eyes: { pic: add(boxIn(HF, [-40, -20, 40, 22]), (s, k) => eyes(s, k, HF, 71, false)) },
      arms: { pic: add(boxIn(F, [-82, -198, 142, -42]), (s, k) => stem(s, k, F, q, 1)), pivot: [px, py] },
    };
  })();

  // ---- the cub on its back
  const roller = (() => {
    const [[x, y], q] = [v.roller, (wide ? 0.86 : 0.48) * unit];
    const F = frame(x, y, q);
    const [[hx, hy], neck] = F([
      [-46, -28],
      [-30, -34],
    ]);
    const HF = frame(hx, hy, q * 0.74, -1.02);
    /** One of its arms or legs. */
    const paw = (name, seed, light, foot) => {
      const [xs, ys] = [0, 1].map((i) => PAWS[name].map((p) => p[i]));
      const box = [Math.min(...xs) - 20, Math.min(...ys) - 20, Math.max(...xs) + 20, Math.max(...ys) + 20];
      /** Paint it, and for a leg that's seen from below, its foot. */
      const draw = (s, k) => {
        limb(s, k, F, PAWS[name], seed, light);
        if (foot) sole(s, k, F, [foot]);
      };
      return { pic: add(boxIn(F, box), draw), pivot: F([PAWS[name][0]])[0] };
    };
    return {
      q,
      at: [x, y],
      shade: {
        pic: add(boxIn(F, [-80, -24, 80, 20]), (s, k) => shadow(s, k, F, q, oval(0, -1, 62, 9), 8), {
          fine: 0.5,
        }),
      },
      farLeg: paw('farLeg', 91, 0.2),
      farArm: paw('farArm', 93, 0.2),
      body: { pic: add(boxIn(F, [-52, -74, 58, 12]), (s, k) => onItsBack(s, k, F, q)), pivot: [x, y] },
      nearLeg: paw('nearLeg', 95, 0.5, [67, -60, 7, 5.5, -0.8]),
      nearArm: paw('nearArm', 97, 0.5),
      head: { pic: add(boxIn(HF, [-66, -64, 66, 56]), (s, k) => head(s, k, HF, q * 0.74, 99)), pivot: neck },
      lids: { pic: add(boxIn(HF, [-40, -20, 40, 22]), (s, k) => eyes(s, k, HF, 119, true)) },
    };
  })();

  // ---- the stalks. The two near ones come first here, as the other cub sits on one of them
  /**
   * A stalk in three parts, cut at its joints. spec: see jointsOf; look: see stalk(). boughs: [joint, which side (-1 or 1), how
   * long, px] each; grassy: how long the grass round its foot is.
   */
  const stalkOf = (spec, look, { boughs = [], grassy = 0, fine = 1, near = false } = {}) => {
    const joints = jointsOf(spec);
    const last = joints.length - 1;
    const cuts = [0, Math.round(last * 0.36), Math.round(last * 0.66), last];
    // (each of its parts: how big a picture it needs, and what paints that)
    const own = [0, 1, 2].map((i) => {
      const [from, to] = [cuts[i], cuts[i + 1]];
      const mine = boughs.filter(([joint]) => joint >= from && joint < to);
      const xs = joints.slice(from, to + 1).map(([x]) => x);
      const wider = spec.half * 1.6 + 3;
      const box = [
        Math.min(...xs) - wider,
        joints[to][1] - wider,
        Math.max(...xs) + wider,
        joints[from][1] + wider,
      ];
      for (const [joint, side, long] of mine) {
        const reach = long * 1.2 + 44 * unit;
        const [x, y] = joints[joint];
        if (side < 0) box[0] = Math.min(box[0], x - reach);
        else box[2] = Math.max(box[2], x + reach);
        box[1] = Math.min(box[1], y - long * 0.34 - 30 * unit);
        box[3] = Math.max(box[3], y + 40 * unit);
      }
      if (grassy && !i) {
        box[0] -= spec.half * 1.4 + grassy;
        box[2] += spec.half * 1.4 + grassy;
      }
      /** Paint this part of it, the grass round its foot, and its twigs. */
      const draw = (s, k) => {
        stalk(s, k, joints, from, to, spec.seed, { ...look, soft: 0.9 * k });
        if (grassy && !i)
          grass(s, k, joints[0][0], spec.low + 2, spec.half * 2.2, grassy, 9, spec.seed + 40, [
            LEAF,
            PERIDOT,
          ]);
        for (const [joint, side, long] of mine) {
          const [x, y] = joints[joint];
          const twig = [
            [x, y],
            [x + side * long * 0.6, y - long * 0.34],
            [x + side * long * 1.2, y - long * 0.3],
          ];
          bough(s, k, twig, {
            half: 0.9 * unit,
            long: 36 * unit,
            ink: (joint + spec.seed) % 2 ? LEAF : PERIDOT,
            load: 0.5,
            seed: spec.seed * 9 + joint,
            tufts: 3,
            down: side > 0 ? 1.1 : 2.05,
          });
        }
      };
      return {
        pic: add(box, draw, { fine, behind: AIR }),
        pivot: joints[from].slice(0, 2),
        to: joints[to][1],
        boughs: [],
      };
    });
    return { x: spec.x, near, parts: own };
  };
  /** One of the two close by. */
  const nearby = (x, half, tilt, seed, low) =>
    stalkOf(
      { x, low, top: -H * 0.1, tilt, half: half * unit, long: 118 * unit, seed },
      {
        ink: seed % 2 ? PINE : LEAF,
        load: 1,
        lean: 0.4,
        middle: 0.5,
        rim: 0.35,
        dry: 0.26,
        hairs: 15,
        rings: 1,
        solid: 1,
      },
      { near: true }
    );
  const jx = v.climber[0];
  const foot = v.fountain[1] - 32 * unit; // (where the one on the right stands on a phone: behind the fountain)
  const nears = wide
    ? [nearby(W * 0.014, 15, 0.01, 301, H + 40), nearby(jx, 15, 0, 304, H + 40)]
    : [nearby(W * 0.008, 10, 0.006, 301, H + 40), nearby(jx, 11, 0, 304, foot)];
  /** Which part of a stalk is at this height. */
  const partAt = (one, y) =>
    Math.max(
      0,
      one.parts.findIndex((p) => y > p.to)
    );

  // ---- the cub that hugs the one on the right
  const climber = (() => {
    const [q, half] = wide ? [0.84 * unit, 15 * unit] : [0.53 * unit, 11 * unit];
    const y = v.climber[1];
    const F = frame(jx + (wide ? 1 : 0), y, q);
    const g = half / q; // (half the stalk, in its units)
    const [[hx, hy], neck] = F([
      [-g - 30, -104],
      [-g - 26, -78],
    ]);
    const HF = frame(hx, hy, q * 0.72, -0.16);
    return {
      q,
      body: {
        pic: add(boxIn(F, [-g - 68, -94, g + 18, 6]), (s, k) => clinging(s, k, F, q, g)),
        pivot: [jx, y],
      },
      head: { pic: add(boxIn(HF, [-66, -64, 66, 56]), (s, k) => head(s, k, HF, q * 0.72, 81)), pivot: neck },
      lids: { pic: add(boxIn(HF, [-40, -20, 40, 22]), (s, k) => eyes(s, k, HF, 101, true)) },
      on: partAt(nears[1], y - 40 * q),
      foot: (wide ? H + 100 * q : foot) - y,
    };
  })();

  // ---- the fountain
  const fount = (() => {
    const [[x, y], q] = [v.fountain, (wide ? 0.92 : 0.55) * unit];
    const F = frame(x, y, q);
    /** Water that falls from one spot to another (units), this wide. */
    const falls = ([ax, ay], [bx, by], w) => {
      const pts = [
        [ax, ay, w],
        [(ax + bx) / 2 + 0.6, (ay + by) / 2, w * 0.9],
        [bx, by, w * 1.1],
      ];
      return {
        pic: add(boxIn(F, [Math.min(ax, bx) - 5, ay - 3, Math.max(ax, bx) + 5, by + 3]), (s, k) =>
          water(s, k, F, pts)
        ),
      };
    };
    return {
      still: { pic: add(boxIn(F, [-92, -142, 98, 14]), (s, k) => fountain(s, k, F, q)) },
      fall: falls([31, -98], [31.5, -23], 1.7),
      drip: falls([31, -98], [28.5, -79], 1.9),
      pour: falls(LOW, [LOW[0] + 3, -22], 2.8),
      tube: { pic: add(boxIn(F, [-66, -92, 42, -32]), (s, k) => tube(s, k, F)), pivot: F([AXLE])[0] },
      pool: [...F([[31, -23.5]])[0], 24 * q],
    };
  })();

  // ---- what's farther off: pale stalks in two lots, the fresh green ones, and mist and light
  const far = [0, 1].map((half) =>
    add([-W * 0.02, 0, W * 1.02, H * (wide ? 0.78 : 0.7)], (s, k) => farStalks(s, k, v, half), {
      fine: 0.5,
      behind: AIR,
    })
  );
  const places = wide
    ? [
        [0.035, 9],
        [0.12, 8],
        [0.235, 7],
        [0.345, 8],
        [0.46, 7],
        [0.605, 8],
        [0.685, 7],
        [0.775, 8],
        [0.855, 7],
        [0.925, 9],
      ]
    : [
        [0.05, 6],
        [0.375, 5],
        [0.53, 4.5],
        [0.7, 5],
        [0.99, 6],
      ];
  // (each leans its own way, and has twigs where chance puts them)
  const mids = places.map(([x, half], i) => {
    const r = dice(240 + i * 17);
    const low = floor(x * W) + (6 + r() * 14) * unit;
    const spec = {
      x: x * W,
      low,
      top: -H * 0.14,
      tilt: (r() - 0.5) * 0.06,
      half: half * unit,
      long: 88 * unit,
      seed: 200 + i,
    };
    const look = {
      ink: i % 3 === 1 ? LEAF : PERIDOT,
      load: 0.5 + r() * 0.16,
      lean: 0.35,
      middle: 0.45,
      rim: 0.3,
      dry: 0.12,
      hairs: 9,
      rings: 0.34,
      solid: 0.5,
    };
    const boughs = [];
    for (let j = wide ? 2 : 3; j < 7; j++)
      if (r() < 0.5) boughs.push([j, r() < 0.5 ? -1 : 1, (26 + r() * 30) * unit]);
    return stalkOf(spec, look, { boughs, grassy: 13 * unit, fine: 0.9 });
  });
  const { beam } = beamsOf(v);
  /** The beams of light that fall between the stalks. */
  const light = (s, k) =>
    wash(s, [s.x, s.y, s.x + s.w, s.y + s.h], null, (x, y) => 0.75 * beam(x / k, y / k), { white: SUN });
  const shine = add([0, 0, W, H * 0.74], light, { fine: 0.25, behind: AIR });
  /** Mist, in a strip that's wider than the window. */
  const veil = (s, k) => {
    const middle = (s.y + s.h * 0.5) / k;
    /** How thick it is at a spot: most along its middle, in wisps, and nothing at its two ends. */
    const thick = (x, y) =>
      0.8 *
      Math.exp(-(((y / k - middle) / (H * 0.045)) ** 2)) *
      ease(0.3, 0.75, cloudy(x / k / (110 * unit), y / k / (26 * unit), 12)) *
      ease(0, 0.12, Math.min(x - s.x, s.x + s.w - x) / s.w);
    wash(s, [s.x, s.y, s.x + s.w, s.y + s.h], null, thick, { white: MIST });
  };
  const level = floor(W * 0.4) - H * 0.02;
  const mist = add([-W * 0.25, level - H * 0.1, W * 1.25, level + H * 0.1], veil, {
    fine: 0.25,
    behind: AIR,
  });

  // ---- leaves in black ink that hang in from the sides, each on a stalk close by: [which stalk, its points, how long its leaves are, tufts, seed, which way they hang, ink]
  const hang = wide
    ? [
        [
          0,
          [
            [W * 0.02, H * 0.2],
            [W * 0.05, H * 0.17],
            [W * 0.1, H * 0.2],
          ],
          62,
          4,
          311,
          1.35,
          INK,
        ],
        [
          0,
          [
            [W * 0.018, H * 0.5],
            [W * 0.045, H * 0.49],
            [W * 0.07, H * 0.53],
          ],
          50,
          3,
          312,
          1.3,
          PINE,
        ],
        [
          1,
          [
            [W - 20, H * 0.2],
            [W * 0.93, H * 0.14],
            [W * 0.84, H * 0.15],
            [W * 0.77, H * 0.2],
          ],
          66,
          7,
          313,
          1.75,
          INK,
        ],
      ]
    : [
        [
          0,
          [
            [-6, H * 0.235],
            [18, H * 0.205],
            [46, H * 0.225],
          ],
          52,
          3,
          311,
          1.4,
          INK,
        ],
        [
          1,
          [
            [W + 8, H * 0.15],
            [W - 22, H * 0.135],
            [W - 62, H * 0.155],
          ],
          54,
          4,
          313,
          1.75,
          INK,
        ],
        [
          1,
          [
            [W + 8, H * 0.375],
            [W - 14, H * 0.365],
            [W - 40, H * 0.385],
          ],
          46,
          3,
          315,
          1.8,
          PINE,
        ],
      ];
  for (const [which, pts, long, tufts, seed, down, ink] of hang) {
    const reach = long * 1.3 * unit;
    const [xs, ys] = [0, 1].map((i) => pts.map((p) => p[i]));
    const box = [
      Math.min(...xs) - reach,
      Math.min(...ys) - reach * 0.5,
      Math.max(...xs) + reach,
      Math.max(...ys) + reach,
    ];
    /** Paint it. */
    const draw = (s, k) =>
      bough(s, k, pts, { half: 1.5 * unit, long: long * unit, ink, load: 0.95, seed, tufts, down });
    const one = nears[which];
    one.parts[partAt(one, pts[0][1])].boughs.push({
      pic: add(box, draw, { behind: AIR }),
      pivot: pts[0],
      side: which ? -1 : 1,
    });
  }

  // ---- what's loose: falling leaves, a cub curled up into a ball, and the wind itself (white strokes that end in a curl)
  const leaves = [
    [LEAF, 0.09],
    [PERIDOT, 0.11],
    [GOLD, 0.1],
  ].map(([ink, slim], i) =>
    add(
      [0, 0, 40 * unit, 13 * unit],
      (s, k) => leaf(s, k, 2 * unit, 6.5 * unit, 0, 36 * unit, ink, 1, 820 + i, { slim }),
      { behind: AIR }
    )
  );
  const ballSize = roller.q * 1.04;
  const ball = add(boxIn(frame(0, 0, ballSize), [-62, -62, 62, 62]), (s, k) =>
    curled(s, k, frame(0, 0, ballSize), ballSize)
  );
  const gust = add([0, 0, 330 * unit, 96 * unit], (s, k) => windy(s, k, unit), { fine: 0.6, behind: AIR });

  return {
    ...v,
    parts,
    back,
    far,
    stalks: [...mids, ...nears],
    near: mids.length, // (the number of the first one close by)
    mother,
    climber,
    roller,
    fountain: fount,
    shine,
    mist,
    leaves,
    ball,
    round: 46 * ballSize,
    gust,
    /** How high the ground is where the cubs roll. */
    hill: (x) =>
      wide ? H * (0.885 + 0.085 * clamp(x / W, -0.1, 1.1)) : H * (0.765 + 0.125 * clamp(x / W, -0.1, 1.1)),
  };
}

/** A gust of wind, as a brush shows it: long white strokes, nearly dry, and one of them ends in a curl. About 330 x 96 units. */
function windy(s, k, unit) {
  /** Its points, in dots. */
  const P = (pts) => pts.map(([x, y, q]) => [x * unit * k, y * unit * k, q * unit * k]);
  const curl = [
    [6, 58, 0.6],
    [60, 46, 2.6],
    [130, 50, 3.4],
    [200, 60, 3.2],
    [262, 54, 2.8],
    [292, 34, 2.4],
    [276, 16, 2],
    [254, 24, 1.6],
    [262, 38, 1.1],
    [274, 34, 0.4],
  ];
  const below = [
    [40, 76, 0.4],
    [110, 68, 2],
    [190, 78, 2.4],
    [280, 76, 0.5],
  ];
  const above = [
    [90, 30, 0.3],
    [150, 32, 1.6],
    [226, 42, 0.4],
  ];
  for (const [i, pts] of [curl, below, above].entries())
    stroke(s, P(pts), {
      white: WHITE,
      load: [0.95, 0.9],
      dry: 0.42,
      hairs: 5,
      rim: 0,
      seed: 60 + i,
      step: 4 * k,
      soft: 0.9 * k,
    });
}

/**
 * Where there's room for a face in a tall window, however big a level's crossword is (tools/claude/room.py shows it). wheel: where the letter
 * wheel is, [column, row, half its width, px to a dot]; h: how many rows the window has. Gives { small: a short phone?, end: the row that the
 * crossword comes down to at most, low(off, half): the lowest row to stand on beside the wheel, clear of it, `off` to the side of its
 * middle, for something that reaches `half` towards it }.
 */
function roomBeside([, cy, q, px = 3], h) {
  const small = h * px <= 700; // (in a taller window there's a strip of 66 px between the crossword and the wheel; here it's 19)
  return {
    small,
    end: cy - q - (small ? 19 : 66) / px,
    /** How low something can stand beside the wheel: on its round edge, there. */
    low: (off, half) => cy - Math.sqrt(Math.max(0, q * q - Math.max(0, off - half) ** 2)),
  };
}

/** The plan of a grove that fills W x H px: where all of its pictures go (see grovePlan). */
const planFor = (W, H) => grovePlan(W, H, letterSpot(W, H));
/** The plan of a grove `across` px wide and 800 px high, made `z` times as big. */
const grown = (z, across = 1280) => grovePlan(across * z, 800 * z, [across * z * 0.8, 500 * z, 180 * z]);

/**
 * A part of a grove for a box of w x h px. look: what it shows, in px of a grove that's 800 px high: [the middle of it, x, y, and how high it
 * is there]. from(plan): the spot that the middle is counted from, if it isn't the corner. html(plan, r, z): the pieces of the grove to put in
 * it. brings(plan): what the wind brings (see stir).
 */
function partOf(w, h, [x, y, high], html, { across, brings, from = () => [0, 0] } = {}) {
  const z = h / high;
  const plan = grown(z, across);
  const [a, b] = from(plan);
  return { plan, at: [a + x * z - w / 2, b + y * z - h / 2], html: html(plan, seeded(5), z), brings };
}
/** Something that isn't in the grove, for a box of w x h px: its pictures ({ box, paint }, as in a plan), and its html. */
const byItself = (parts, html) => ({
  plan: {
    W: parts[0].box[2],
    H: parts[0].box[3],
    parts: parts.map((pic, n) => ({ n, fine: 1, behind: AIR, ...pic })),
    leaves: [],
    ball: {},
    gust: {},
  },
  at: [0, 0],
  html,
});

/**
 * What there is to cut out of it, by name, for a box of w x h px. Each gives { plan (the grove it's from), at (where the box's top left
 * corner is in that), html (the pieces that are in it), brings (what the wind brings: see stir) }.
 */
const CUTS = {
  /** The mother. */
  panda: (w, h) =>
    partOf(w, h, [18, -83, 206], ({ mother }) => motherOf(mother), {
      from: ({ mother }) => mother.seat.pivot,
    }),
  /** The stalks, without anyone in front of them. */
  stalks: (w, h) =>
    partOf(
      w,
      h,
      [Math.max(480, (w / h) * 210), 420, 420],
      (plan) =>
        [
          piece({ pic: plan.back }),
          ...plan.far.map((pic) =>
            piece({ pic, pivot: [(pic.box[0] + pic.box[2]) / 2, pic.box[3]] }, 'bamboo-far', {
              vars: '--b:-4deg;--g:0s;',
            })
          ),
          piece({ pic: plan.shine }, 'bamboo-shine'),
          ...plan.stalks.slice(0, plan.near).map((one, i) => swaying(one, i, plan.W)),
          piece({ pic: plan.mist }, 'bamboo-mist'),
          ...plan.stalks.slice(plan.near).map((one, i) => swaying(one, i, plan.W)),
        ].join(''),
      { across: Math.max(961, (w / h) * 420), brings: (plan) => airborne(Math.random, plan) }
    ),
  /** The cub that hugs the stalk on the right. */
  climbingCub: (w, h) =>
    partOf(
      w,
      h,
      [-16, -66, 200],
      ({ climber, stalks: all, W }, r, z) => {
        climber.foot = 210 * z; // (it slides out of the box)
        return `<div class="bamboo-quick">${swaying(all.at(-1), 1, W, { part: climber.on, html: (corner) => climberOf(climber, corner) })}</div>`;
      },
      { from: ({ climber }) => climber.body.pivot }
    ),
  /** The cub on its back. */
  lazyCub: (w, h) =>
    partOf(w, h, [-11, -32, 200], ({ roller }) => `<div class="bamboo-hill"></div>${rollerOf(roller)}`, {
      /** Counted from where it lies. */
      from: ({ roller }) => roller.at,
      /** It rolls out on the right, and comes back on the left. */
      brings({ roller, round: q }) {
        const [x, y] = roller.at;
        return (
          rollingCub(q, [x, y], [x + w, y], 0.25, 0.75, q * 0.7) +
          rollingCub(q, [x - w, y], [x, y], 1.625, 1, q * 0.9)
        );
      },
    }),
  /** All of them on the hill. */
  family: (w, h) =>
    partOf(
      w,
      h,
      [Math.min(960, 1280 - (w / h) * 205), 594, 410],
      (plan) => {
        const { back, far, stalks: all, near, mother, climber, roller, fountain, W } = plan;
        const held = { part: climber.on, html: (corner) => climberOf(climber, corner) };
        return [
          piece({ pic: back }),
          ...far.map((pic) => piece({ pic }, 'bamboo-far', { vars: '--b:0deg;--g:0s;' })),
          ...all.slice(0, near).map((one, i) => swaying(one, i, W)),
          motherOf(mother),
          swaying(all.at(-1), near, W, held),
          '<div class="bamboo-hill"></div>',
          fountainOf(fountain),
          rollerOf(roller),
        ].join('');
      },
      { brings: tumble }
    ),
  /** The fountain. */
  bambooFountain: (w, h) => partOf(w, h, [1110, 712, 190], ({ fountain }) => fountainOf(fountain)),
  /** The head of the cub on the stalk. */
  cubsFace: (w, h) =>
    partOf(w, h, [1212, 440, 96], ({ climber: { head, lids } }) =>
      piece(head, 'bamboo-look', { inner: piece(lids, 'bamboo-lids', { on: head.pic.box }) })
    ),
  /** Cubs, rolling down the hill. */
  rollingCubs: (w, h) =>
    partOf(w, h, [Math.max(400, (w / h) * 130), 672, 250], (plan, r, z) => {
      const { back, round: q } = plan;
      const [x0, x1] = [
        (Math.max(400, (w / h) * 130) - (w / h) * 125) * z,
        (Math.max(400, (w / h) * 130) + (w / h) * 125) * z,
      ]; // (the box's sides)
      /** One that rolls by: how high it is on the left and on the right, when, and how high it hops. */
      const one = (y0, y1, start, hop) =>
        rollingCub(q, [x0 - q * 3, y0 * z], [x1 + q * 3, y1 * z], start, 4, q * hop);
      return `${piece({ pic: back })}<div class="bamboo-again">${one(712, 742, -1.2, 1.3)}${one(752, 786, -3.1, 0.9)}</div>`;
    }),
  /** The black leaves that hang in on the right. */
  blackLeaves: (w, h) =>
    partOf(w, h, [1106, 176, 300], ({ stalks: all }) => {
      const [twig] = all.at(-1).parts[2].boughs;
      return piece(twig, 'bamboo-bough', { vars: '--a:2.4deg;--b:-9deg;--t:3.6s;' });
    }),
  /** One of the green stalks. */
  bambooStalk: (w, h) => partOf(w, h, [310, 236, 300], ({ stalks: all, W }) => swaying(all[2], 2, W)),
  /** Falling leaves. */
  fallingLeaves: (w, h) =>
    partOf(w, h, [0, 0, 300], (plan, r, z) => {
      const air = { W: w * 1.1, H: h, unit: z * 1.9 };
      return `<div class="bamboo-whole" style="left:${px(-w / 2)};top:${px(-h / 2)}">${Array.from({ length: 15 }, (_, i) => falling(r, i % 6, air)).join('')}</div>`;
    }),
  /** The wind. */
  gusts: (w, h) =>
    partOf(w, h, [0, 0, 260], (plan, r, z) => {
      const white = [0.06, 0.4, 0.66].map((y, i) => {
        const size = z * between(r, 0.75, 1.1);
        return `<i class="bamboo-gust" style="width:${px(330 * size)};height:${px(96 * size)};top:${px(h * y)};--x0:${px(-340 * size)};--x1:${px(w + 20)};--d:${fx(-i * 1.5)}s"></i>`;
      });
      const leaves = Array.from({ length: 13 }, (_, i) => {
        const y = between(r, -0.05, 0.85) * h;
        const style = [
          `left:${px(-60 * z)};top:${px(y)};--x:${px(w + 130 * z)};--y:${px(between(r, 0.02, 0.2) * h)};--up:${px(-between(r, 0.02, 0.1) * h)}`,
          `--r0:${deg(between(r, -60, 60))};--r1:${deg(between(r, 200, 620) * (r() < 0.5 ? -1 : 1))};--t:${fx(between(r, 1.7, 2.6))}s;--d:${fx(-i * 0.37)}s`,
        ];
        return leafOf(i % 3, z * between(r, 0.6, 1.1), style.join(';'), 'bamboo-blown');
      });
      return `<div class="bamboo-whole bamboo-again" style="left:${px(-w / 2)};top:${px(-h / 2)}">${white.join('')}${leaves.join('')}</div>`;
    }),
  /** The circle, and the twig in it. */
  inkCircle(w) {
    const u = w / 200; // (it's 200 units across)
    const all = [0, 0, w, w];
    const twig = [
      [u * 40, u * 128],
      [u * 82, u * 96],
      [u * 138, u * 78],
    ];
    return byItself(
      [
        { box: all, paint: (s, k) => oneTurn(s, k * u) },
        {
          box: all,
          /** The twig. */
          paint: (s, k) =>
            bough(s, k, twig, {
              half: 1.4 * u,
              long: 46 * u,
              ink: LEAF,
              load: 0.9,
              seed: 313,
              tufts: 5,
              down: 1.45,
            }),
        },
      ],
      `${whole(0)}<div class="bamboo-p bamboo-bough" style="inset:0;transform-origin:20% 64%;--a:2deg;--t:3.8s">${whole(1)}</div>`
    );
  },
  /** The seal. */
  redSeal: (w) =>
    byItself([{ box: [0, 0, w, w], paint: (s, k) => seal(s, k, w / 2, w / 2, w * 0.72) }], whole(0)),
};
/** The canvas for a picture that fills its place. */
const whole = (n) => `<canvas class="bamboo-whole" data-n="${n}"></canvas>`;

/** One of those, `w` x `h` px. */
function cutOut(what, w, h) {
  const { plan, at, html } = CUTS[what](w, h);
  const place = `left:${px(-at[0])};top:${px(-at[1])};width:${px(plan.W)};height:${px(plan.H)};--back:2.625s`;
  return box(
    w,
    h,
    inked(what, w, h, `<div class="bamboo-grove" style="${place}">${html}</div>`),
    'bamboo-cut'
  );
}

/** A circle made with one turn of a big brush that runs dry, 200 units across. u: how many dots there are to a unit. */
function oneTurn(s, u) {
  const pts = Array.from({ length: 30 }, (_, i) => {
    const t = i / 29;
    const a = 2 + t * 6.02;
    const far = 78 - 5 * t + Math.sin(a * 2) * 1.5;
    return [
      (100 + Math.cos(a) * far) * u,
      (100 + Math.sin(a) * far) * u,
      (4 + 9.5 * Math.sin(Math.PI * (0.16 + t * 0.78)) ** 1.5) * u,
    ];
  });
  stroke(s, pts, {
    ink: INK,
    load: [1, 0.62],
    dry: 0.82,
    hairs: 15,
    rim: 0.15,
    rough: 0.8,
    seed: 41,
    step: 5 * u,
  });
}

/** What a script has to paint here (see havePainted): all of a grove, or only what one of the CUTS has in it. */
const INKED = {
  scene: { paint: (w, h, k) => pictures(planFor(w, h), () => true, k) },
  ...Object.fromEntries(
    Object.entries(CUTS).map(([what, cut]) => [
      what,
      {
        /** The pictures that its html has a place for. */
        paint(w, h, k) {
          const { plan, html, brings } = cut(w, h);
          const all = html + (brings?.(plan) ?? '');
          // (the .css says which ones have the ball or the gust for their background)
          const used = { '--gv-ball': 'bamboo-ball', '--gv-gust': 'bamboo-gust' };
          return pictures(
            plan,
            ({ n }, name) => all.includes(name ? (used[name] ?? `var(${name})`) : `data-n="${n}"`),
            k
          );
        },
      },
    ])
  ),
};
/** Paint a plan's pictures, one after another: those for which wanted(picture, its name, if it's one that's used more than once) is true. k: how many dots a px has. */
function* pictures(plan, wanted, k) {
  const loose = new Map(looseOf(plan).map(([{ n }, name]) => [n, name]));
  for (const pic of plan.parts) {
    const { n, box: at, paint, fine, behind } = pic;
    if (!wanted(pic, loose.get(n))) continue;
    const dots = Math.max(0.2, k * fine);
    const sheet = behind
      ? film(at.map((side) => side * dots))
      : sheetOfPaper(Math.round(at[2] * dots), Math.round(at[3] * dots), '#f8f7e0');
    paint(sheet, dots);
    yield { to: loose.get(n) ?? n, ...dry(sheet, behind ?? undefined) };
  }
}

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
/** An angle for CSS: 12.345 -> "12.35deg". */
const deg = (d) => `${fx(d)}deg`;
/** One of a list, at random. */
const pick = (r, list) => list[Math.floor(r() * list.length)];
/**
 * Where the letter wheel is in a level, near enough (the game's --wheel says how big it is), for a scene
 * that has something round it: [the middle of it, across and down, and half as wide as it is].
 */
function letterSpot(W, H) {
  /** `n`, but no less than `a` and no more than `b`. */
  const clamp = (a, n, b) => Math.min(Math.max(a, n), b);
  if (W < H * 1.2) {
    const q = clamp(140, Math.min(W * 0.8, H * (H > 700 ? 0.38 : 0.36)), 380) / 2;
    return [W / 2, H - (H > 700 ? 22 : 17) - q, q];
  }
  if (H <= 500) {
    const q = clamp(130, Math.min(W * 0.46, H - 120), 460) / 2;
    return [W - 14 - q, H - 19 - q, q];
  }
  const q = clamp(140, Math.min(W * 0.4, H - 190), 420) / 2;
  return [(W + Math.min(W, 1280)) / 2 - q - 82, H / 2 + 66, q];
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="bamboo ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- painting ----------------
// The pictures here are painted by the code above, once each, in a worker (a thread of its own, running this same file), so
// that the page never waits for it. An element of this file's own, <bamboo-view>, goes round the HTML they're for, asks
// for them as soon as it's on a page, and puts each where it belongs.

/** The HTML of something whose pictures have to be painted (what: its name in INKED), for a place of w by h px. */
const inked = (what, w, h, html) =>
  `<bamboo-view data-shows="${what}" data-w="${fx(w)}" data-h="${fx(h)}">${html}</bamboo-view>`;

const waiting = new Map(); // what's to be painted: its number -> { what, w, h, k, got, done }
let asked = 0; // how many things have been, so far
let busy = 0; // the number of the one that's being painted
let worker = null; // the thread that paints them, while there are any
let alone = false; // has it failed? Then they're painted on the page, a picture at a time
let idle = 0; // the timer that ends it

/** Have something in INKED painted: each of its pictures is given to got(picture), and done() is called after the last. Returns a function that calls it off. */
function havePainted(job) {
  const n = ++asked;
  waiting.set(n, job);
  paintNext();
  /** Call it off. */
  return () => waiting.delete(n);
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
  const [n, { what, w, h, k }] = first;
  busy = n;
  if (!worker && !alone)
    try {
      worker = new Worker(import.meta.url, { type: 'module' });
      worker.onmessage = ({ data }) => painted(data.n, data.picture); // (it has painted something)
      worker.onerror = noWorker; // (it couldn't be loaded, or doesn't know modules)
    } catch {
      alone = true; // (no workers here, or this file is from another site)
    }
  if (worker) worker.postMessage({ n, what, w, h, k });
  else paintHere(n, what, w, h, k);
}
/** A picture has been painted (none: that was all of them): give it to whoever still wants it. */
function painted(n, picture) {
  const job = waiting.get(n);
  if (picture) {
    job?.got(picture);
    return;
  }
  waiting.delete(n);
  busy = 0;
  job?.done();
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
async function paintHere(n, what, w, h, k) {
  for (const picture of INKED[what].paint(w, h, k)) {
    painted(n, picture);
    await new Promise((on) => setTimeout(on));
    if (!waiting.has(n)) break; // (it isn't wanted any more)
  }
  painted(n);
}

if (typeof customElements !== 'undefined' && !customElements.get('bamboo-view'))
  customElements.define(
    'bamboo-view',
    class extends HTMLElement {
      /** It's on a page: have its pictures painted. */
      connectedCallback() {
        const { shows: what, w, h } = this.dataset;
        this.addresses = [];
        const coming = []; // (a style's background takes a moment longer than a canvas)
        const k = Math.min(devicePixelRatio || 1, 2);
        this.callOff = havePainted({
          what,
          w: +w,
          h: +h,
          k,
          /** Put one where it belongs. */
          got: (pic) => coming.push(INKED[what].put?.(this, pic) || this.place(pic)),
          /** That was all of them: show it, and have it begin. */
          done: async () => {
            await Promise.all(coming);
            if (!this.isConnected) return;
            this.classList.add('bamboo-on');
            this.stop = INKED[what].begin?.(this);
          },
        });
      }
      /** Put a picture on its canvas, or in its variable (which is done once it's ready to be shown). */
      async place({ to, w, h, dots }) {
        const canvas =
          typeof to === 'number' ? this.querySelector(`[data-n="${to}"]`) : document.createElement('canvas');
        if (!canvas) return;
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').putImageData(new ImageData(dots, w, h), 0, 0);
        if (typeof to !== 'string') return;
        const address = URL.createObjectURL(await new Promise((done) => canvas.toBlob(done)));
        this.addresses.push(address);
        const picture = new Image();
        picture.src = address;
        await picture.decode().catch(() => {});
        this.style.setProperty(to, `url("${address}")`);
      }
      /** It's gone: stop, and let its pictures go. */
      disconnectedCallback() {
        this.callOff?.();
        this.stop?.();
        const { addresses } = this;
        setTimeout(() => addresses.forEach((address) => URL.revokeObjectURL(address)), 2000); // (they may still be being read)
      }
    }
  );

// In the worker, this file paints what it's asked for.
if (typeof WorkerGlobalScope !== 'undefined' && globalThis instanceof WorkerGlobalScope)
  /** Paint the pictures of `what` for a place of w by h px, and send each back as part of the n-th answer. */
  globalThis.onmessage = ({ data: { n, what, w, h, k } }) => {
    for (const picture of INKED[what].paint(w, h, k))
      postMessage(
        { n, picture },
        Object.values(picture).flatMap((part) => (part?.buffer ? [part.buffer] : []))
      );
    postMessage({ n });
  };

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#f4f5cf, #dbe59a)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'panda', name: { en: 'Munching panda', es: 'Panda comiendo' }, draw: (s) => panda(s), win: stir },
  {
    id: 'climbing-cub',
    name: { en: 'Climbing cub', es: 'Panda trepador' },
    fills: true,
    draw: (w, h) => climbingCub(w, h),
    win: stir,
  },
  {
    id: 'stalks',
    name: { en: 'Bamboo grove', es: 'Bosque de bambú' },
    fills: true,
    wide: true,
    draw: (w, h) => stalks(w, h),
    win: stir,
  },
  {
    id: 'lazy-cub',
    name: { en: 'Cub on its back', es: 'Panda patas arriba' },
    fills: true,
    draw: (w, h) => lazyCub(w, h),
    win: stir,
  },
  { id: 'fountain', name: { en: 'Bamboo fountain', es: 'Fuente de bambú' }, draw: (s) => bambooFountain(s) },
  {
    id: 'rolling',
    name: { en: 'Rolling cubs', es: 'Pandas rodando' },
    fills: true,
    wide: true,
    draw: (w, h) => rollingCubs(w, h),
  },
  { id: 'face', name: { en: 'Panda cub', es: 'Cría de panda' }, draw: (s) => cubsFace(s) },
  {
    id: 'stalk',
    name: { en: 'Bamboo stalk', es: 'Tallo de bambú' },
    fills: true,
    draw: (w, h) => bambooStalk(w, h),
    win: stir,
  },
  {
    id: 'family',
    name: { en: 'Panda family', es: 'Familia de pandas' },
    fills: true,
    wide: true,
    draw: (w, h) => family(w, h),
    win: stir,
  },
  {
    id: 'leaves',
    name: { en: 'Falling leaves', es: 'Hojas cayendo' },
    fills: true,
    draw: (w, h) => fallingLeaves(w, h),
  },
  {
    id: 'black-leaves',
    name: { en: 'Leaves in black ink', es: 'Hojas en tinta negra' },
    fills: true,
    draw: (w, h) => blackLeaves(w, h),
    win: stir,
  },
  {
    id: 'wind',
    name: { en: 'Gust of wind', es: 'Ráfaga de viento' },
    fills: true,
    wide: true,
    draw: (w, h) => gusts(w, h),
  },
  { id: 'circle', name: { en: 'Ink circle', es: 'Círculo de tinta' }, draw: (s) => inkCircle(s) },
  { id: 'seal', name: { en: 'Red seal', es: 'Sello rojo' }, draw: (s) => redSeal(s) },
];
