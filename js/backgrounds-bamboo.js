// Bamboo: a sunlit grove with a family of pandas, in ink on rice paper. js/bamboo.js says which pictures it's made of and
// paints them in a worker; here they're put in their places, and css/backgrounds-gems.css moves them. Everything turns about
// a spot of its own (the parts of a stalk about their joints, a head about its neck), and nothing in it needs a script.
import { between, deg, fx, letterSpot, pick, view } from './bg-kit.js';
import { pictureKeeper } from './painter.js';
import { grovePlan } from './bamboo.js';

// (painted off the game's thread, and kept: js/painter.js)
const groveFill = pictureKeeper('bamboo');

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
  return `<div class="gv-p ${cls}" style="${place}${turns}${vars}"><canvas data-n="${pic.n}"></canvas>${inner}</div>`;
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
      piece(bough, 'gv-bough', {
        on: corner,
        vars: `--a:${bough.side * 1.6}deg;--b:${bough.side * 9 + 6}deg;--t:${fx(3.4 + j + i * 0.3)}s;`,
      })
    );
    const turn = [0.6, 1, 1.5][k];
    return piece(part, 'gv-s', {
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
    piece(head, 'gv-munch', { inner: piece(eyes, 'gv-eyes', { on: [x, y] }) }) +
    piece(arms, 'gv-arms')
  );
}

/** The cub that hugs the stalk, and looks round. on: the corner of the part of it that it's on. */
function climberOf({ body, head, lids, foot }, on) {
  const corner = body.pic.box;
  const face = piece(head, 'gv-look', { on: corner, inner: piece(lids, 'gv-lids', { on: head.pic.box }) });
  return piece(body, 'gv-climber', { on, inner: face, vars: `--foot:${px(foot)};` });
}

/** The cub on its back, that kicks its legs. */
function rollerOf({ shade, farLeg, farArm, body, nearLeg, nearArm, head, lids }) {
  const on = body.pic.box;
  /** An arm or a leg, kicking in a time of its own. */
  const paw = (one, i) =>
    piece(one, 'gv-kick', { on, vars: `--t:${[1.5, 1.9, 1.7, 2.1][i]}s;--d:${-i * 0.6}s;` });
  // (the two paws on its far side go behind its body, so that's in an element of its own, as big as the one it's in)
  const size = `width:${px(on[2] - on[0])};height:${px(on[3] - on[1])}`;
  const belly = `<div class="gv-p" style="left:0;top:0;${size}"><canvas data-n="${body.pic.n}"></canvas></div>`;
  const inner =
    paw(farLeg, 0) +
    paw(farArm, 1) +
    belly +
    paw(nearLeg, 2) +
    paw(nearArm, 3) +
    piece(head, 'gv-nod', { on, inner: piece(lids, 'gv-lids', { on: head.pic.box }) });
  const turns = `transform-origin:${px(body.pivot[0] - on[0])} ${px(body.pivot[1] - on[1])}`;
  const rocks = `<div class="gv-p gv-rocks" style="left:0;top:0;${size};${turns}">${inner}</div>`;
  const place = `left:${px(on[0])};top:${px(on[1])};${size};${turns}`;
  return `${piece(shade, 'gv-away')}<div class="gv-p gv-away gv-flop" style="${place}">${rocks}</div>`;
}

/** The fountain: its tube fills, tips over, and knocks on the stone as it comes back. */
function fountainOf({ still, tube, drip, fall, pour, pool: [x, y, wide] }) {
  /** A ring that spreads over the water when the tube is emptied into it. */
  const ring = (i) =>
    `<i class="gv-ring" style="left:${px(x - wide)};top:${px(y - wide * 0.24)};width:${px(wide * 2)};height:${px(wide * 0.48)};--d:${i * 0.7}s"></i>`;
  return (
    piece(still, 'gv-stone') +
    piece(fall, 'gv-water gv-falls') +
    piece(drip, 'gv-water gv-drip') +
    ring(0) +
    ring(1) +
    piece(tube, 'gv-tube') +
    piece(pour, 'gv-water gv-pour')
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
  return `<div class="gv-fall" style="${style.join(';')}">${leafOf(i % 3, size, turns)}</div>`;
}
/** A loose leaf: one of the three that are painted, `size` times as big, and more style (and another class) for it. */
const leafOf = (n, size, style, cls = '') =>
  `<i class="gv-leaf ${cls}" style="width:${px(40 * size)};height:${px(13 * size)};background-image:var(--gv-leaf${n});${style}"></i>`;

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
      return piece({ pic, pivot: foot }, 'gv-far', { vars: `--b:${[-3.4, -5][i]}deg;--g:${i * 0.12}s;` });
    }),
    piece({ pic: shine }, 'gv-shine'),
    some(0, near),
    piece({ pic: mist }, 'gv-mist'),
    motherOf(mother),
    some(near),
    '<div class="gv-hill"></div>',
    fountainOf(fountain),
    rollerOf(roller),
    Array.from({ length: 6 }, (_, i) => falling(r, i, plan)).join(''),
    '<div class="gv-air"></div>',
  ];
  return `<div class="gv-grove" style="--back:${backAt(plan)}s">${html.join('')}</div>`;
}
/** What the pictures are called that are used more than once (as a style's background): [the picture, its name] each. */
const looseOf = ({ leaves, ball, gust }) => [
  ...leaves.map((pic, i) => [pic, `--gv-leaf${i}`]),
  [ball, '--gv-ball'],
  [gust, '--gv-gust'],
];

let grove = null; // the plan of the scene on the page, or of the one last made: the win needs it

/** The theme's background. */
const bamboo = (r) => {
  const { W, H } = view();
  const wheel = letterSpot(W, H);
  const plan = (grove = grovePlan(W, H, wheel));
  return {
    html: groveOf(r, plan),
    /** Put the pictures in, as each is painted. */
    paint(box) {
      const scene = box.firstElementChild;
      const loose = new Map(looseOf(plan).map(([{ n }, name]) => [n, name]));
      // (where each picture goes: to be a style's background, or in the place of its canvas)
      const places = plan.parts.map(({ n }) =>
        loose.has(n)
          ? (url) => scene.style.setProperty(loose.get(n), `url("${url}")`)
          : scene.querySelector(`[data-n="${n}"]`)
      );
      const k = Math.min(window.devicePixelRatio || 1, 2);
      return groveFill(places, `${W}x${H}@${k}`, () => ({ W, H, wheel, k }));
    },
  };
};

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
  const ball = `<i class="gv-ball" style="inset:${px(-ears)};--r0:${deg(-far)};--r1:0deg"></i>`;
  return `<div class="gv-roll" style="${style.join(';')}"><div class="gv-hop">${ball}</div></div>`;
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
  return leafOf(pick(r, [0, 0, 1, 1, 2]), unit * between(r, 0.6, 1.25), style.join(';'), 'gv-blown');
}

/** What the wind brings: gusts, drawn with a brush, and a cloud of leaves. */
function airborne(r, plan) {
  const { W, H, unit, mother } = plan;
  // (one after another)
  const gusts = [0.05, 0.5, 1.15, 1.9].map((start, i) => {
    const size = unit * between(r, 0.8, 1.25);
    const top = Math.min(H * [0.14, 0.36, 0.05, 0.27][i], mother.head.pic.box[1] - 90 * size); // (not in front of the mother's face)
    return `<i class="gv-gust" style="width:${px(330 * size)};height:${px(96 * size)};top:${px(top)};--x0:${px(-340 * size)};--x1:${px(W + 20)};--d:${start}s"></i>`;
  });
  return gusts.join('') + Array.from({ length: 38 }, () => blown(r, plan)).join('');
}

// Wind: it comes from the left and bends the whole grove, with a cloud of leaves, and the cubs roll down the hill. The
// stalks, the pandas and the leaves on the stalks do their part by themselves, in css/backgrounds-gems.css.
const wind = {
  into: ['.gv-hill', '.gv-air'],
  /** The cubs, and what's in the air. */
  draw: (r, W) => (grove?.W === W ? [tumble(grove), airborne(r, grove)] : []),
};

export const BAMBOO_DESIGNS = { bamboo };
export const BAMBOO_WINS = { bamboo: wind };
