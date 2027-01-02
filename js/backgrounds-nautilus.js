// Nautilus: the inside of a pearly shell, whose chambers go round the letter wheel. Its colours flow over it like oil on
// water, light glitters on its rims, and now and then a pearl rolls out along the spiral. The win: a shimmer runs along the spiral,
// from its middle outwards, and a stream of pearls comes rolling after it.
//
// The shell is painted in a worker (js/nautilus.js): a map of where each spot is in the row of colours, and over it a picture of
// the walls, the light and the shade. Here a canvas under that picture is coloured in from the map, a dozen times a second: that's
// one look in a table for each dot, so it costs next to nothing. The pearls are moved by css/backgrounds-gems.css.
import { GLINT, between, deg, fx, letterSpot, seeded, sprite, view } from './bg-kit.js';
import { Motion } from './motion.js';
import { pictureKeeper } from './painter.js';
import { KINDS, PHASES, ROOM, TURN, chambersAt, pearlsOf, sheen, shellOf, spotAt } from './nautilus.js';

// (painted off the game's thread, and kept: js/painter.js)
const shellFill = pictureKeeper('nautilus');

/** A length for a style: 12.3456 -> "12.35px". */
const px = (n) => `${fx(n)}px`;

// ---------------- the colours ----------------

const LEVELS = 16; // how many steps there are from the shell's own colours (0), by way of brighter ones, to white light
/** The colours of the shell, as a canvas has its dots: for each step of light, PHASES of them. */
function colourTable() {
  const table = new Uint32Array(LEVELS * PHASES);
  for (let level = 0; level < LEVELS; level++) {
    const bright = Math.min(1, level / 9);
    const white = Math.max(0, (level - 8) / 7) * 0.9;
    for (let n = 0; n < PHASES; n++) {
      const [r, g, b] = sheen(n / PHASES).map((c, e, all) => {
        // (brighter: further from grey)
        const grey = (all[0] + all[1] + all[2]) / 3;
        const full = Math.min(1, Math.max(0, grey + (c - grey) * (1 + bright * 1.9) + bright * 0.03));
        return Math.round((full + (1 - full) * white) * 255);
      });
      table[level * PHASES + n] = (255 << 24) | (b << 16) | (g << 8) | r;
    }
  }
  return table;
}
let table = null; // (made for the first shell)

const TICK = 1000 / 12;
const WIN_TICK = 1000 / 30;
const WIN_SECS = 4;
const FRONTS = [
  [0.05, 1.7, 1],
  [1.15, 1.7, 0.85],
  [2.2, 1.6, 0.7],
]; // the shimmers of a win: when each sets out (seconds), how long it's on its way, and how bright it is

/**
 * Colour the canvas in from the map, again and again. v: how the shell lies. moves: false to do it once, and leave it at that (where less
 * motion is asked for); resting(): is nobody looking? Returns { celebrate() (a win: start the shimmer), stop() }.
 */
function flow(canvas, map, v, moves, resting = () => document.hidden) {
  table ??= colourTable();
  const { w, h, dots: phases, pos } = map;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const paper = new ImageData(w, h);
  const out = new Uint32Array(paper.data.buffer);
  const [across, down] = [new Int32Array(w), new Int32Array(h)];
  const light = new Int32Array(256); // for each place along the spiral: how bright it is there, as where that begins in the table
  // (a shimmer runs from close to the spiral's middle to where it's outside the window)
  const [first, last] = [v.q * 0.1, v.far * 1.1].map((far) => (chambersAt(v, far) - map.low) * 3);
  const began = performance.now();
  let won = null; // when a win began
  let timer = 0;

  /** How bright the spiral is at each place along it, `win` seconds into a win: a white light, and a tail of bright colours after it. */
  const shimmer = (win) => {
    for (let n = 0; n < 256; n++) {
      let much = 0;
      for (const [from, secs, bright] of FRONTS) {
        if (win < from) continue;
        const behind = first + ((win - from) / secs) * (last - first + 50) - n; // (in thirds of a chamber)
        much = Math.max(
          much,
          bright * (behind < 0 ? Math.exp(-((behind / 4) ** 2)) : Math.exp(-behind / 30))
        );
      }
      light[n] = Math.round(much * (LEVELS - 1) * Math.min(1, (WIN_SECS - win) / 0.5)) * PHASES;
    }
  };
  /** Colour it in for now. */
  const draw = (t, win) => {
    // the colours drift, and wash to and fro
    const shift = t * 34;
    for (let i = 0; i < w; i++)
      across[i] = shift + Math.sin((i / w) * 7 + t * 0.31) * 70 + Math.sin((i / w) * 17 - t * 0.43) * 26;
    for (let j = 0; j < h; j++)
      down[j] = 4096 + Math.sin((j / h) * 9 - t * 0.37) * 80 + Math.sin((j / h) * 23 + t * 0.29) * 24;
    const mask = PHASES - 1;
    if (win == null)
      for (let j = 0, n = 0; j < h; j++) {
        const own = down[j];
        for (let i = 0; i < w; i++, n++) out[n] = table[(phases[n] + across[i] + own) & mask];
      }
    else {
      shimmer(win);
      for (let j = 0, n = 0; j < h; j++) {
        const own = down[j];
        for (let i = 0; i < w; i++, n++)
          out[n] = table[light[pos[n]] + ((phases[n] + across[i] + own) & mask)];
      }
    }
    ctx.putImageData(paper, 0, 0);
  };
  /** Draw it for now, and see to the next time. */
  const tick = () => {
    const now = performance.now();
    if (won != null && now - won > WIN_SECS * 1000) won = null;
    if (!resting()) draw((now - began) / 1000, won == null ? null : (now - won) / 1000);
    timer = setTimeout(tick, won == null ? TICK : WIN_TICK);
  };
  draw(0, null);
  if (moves) timer = setTimeout(tick, TICK);
  return {
    /** A win: start the shimmer. */
    celebrate() {
      if (!moves) return;
      won = performance.now();
      clearTimeout(timer);
      tick();
    },
    /** That's enough. */
    stop: () => clearTimeout(timer),
  };
}

// ---------------- pearls and glints ----------------

/** A pearl, its middle at (x, y) and `big` px from there to its edge: an element with its picture in it. */
const pearlAt = (x, y, big, kind, cls = '', more = '') => {
  const reach = big * ROOM;
  return `<i class="nt-pearl ${cls}" style="left:${px(x - reach)};top:${px(y - reach)};width:${px(reach * 2)};height:${px(reach * 2)};background-image:var(--nt-pearl${kind});${more}"></i>`;
};
const TURNS = 3.6; // (as in the styles: nt-grow)
/**
 * A pearl that rolls out along the spiral, between its walls: from near its middle to outside the window, in TURNS turns. It grows as it
 * comes, as the chambers do. ahead: how many chambers further than the others it gets; across: how far it is from the inner wall (0 to 1);
 * big: how large it is, for how far out it is.
 */
function rolling(v, { ahead = 0, across = 0.45, kind, big = 0.05, start, secs, cls = '' }) {
  const [x, y, r] = spotAt(v, chambersAt(v, v.far * 0.8) + ahead, across);
  const way = (Math.atan2(y - v.cy, x - v.cx) * 180) / Math.PI;
  const style = `left:${px(v.cx)};top:${px(v.cy)};--r0:${deg(way - TURNS * 360)};--r1:${deg(way)};--d:${fx(start)}s;--t:${fx(secs)}s`;
  const turned = `--b0:${deg(TURNS * 360 - way)};--b1:${deg(-way)};`; // (the light on it stays where it is)
  return `<div class="nt-out ${cls}" style="${style}">${pearlAt(r, 0, r * big, kind, '', turned)}</div>`;
}
/** A glint on one of the rims, `size` px: (x, y) is where; more: its timing. */
const glint = (x, y, size, more) =>
  sprite('nt-glint', x - size / 2, y - size / 2, size, size, '-20 -20 40 40', GLINT, more);
/** Places on the shell's rims that are in the window, chosen by `r`: [x, y, how many chambers along] each. */
function rims(v, r, many) {
  const [from, to] = [chambersAt(v, v.q * 0.25), chambersAt(v, v.far)];
  const found = [];
  for (let n = 0; n < 400 && found.length < many; n++) {
    const at = from + (to - from) * r();
    const [x, y] = spotAt(v, at);
    if (x > 12 && x < v.W - 12 && y > 12 && y < v.H - 12) found.push([x, y, at]);
  }
  return found;
}

/** A few glints on the rims, each now and then: `many` of them. */
const glints = (r, v, many) =>
  rims(v, r, many)
    // (each in a time of its own)
    .map(([x, y]) =>
      glint(x, y, between(r, 14, 26) * Math.max(1, v.q / 150), {
        '--t': `${fx(between(r, 5, 9))}s`,
        '--d': `${fx(-r() * 9)}s`,
      })
    )
    .join('');
/** The shell with the canvases for its pictures, and something on it. */
const shellWith = (inside) =>
  `<div class="nt-shell" style="--nt-turn:${TURN}"><canvas class="nt-flow"></canvas><div class="nt-cover"><canvas data-n="0"></canvas></div>${inside}</div>`;
/** Pearls that lie on it: places as pearlsOf gives them. */
const lying = (places) => places.map((one, i) => pearlAt(...one, 'nt-lies', `--n:${i % 4}`)).join('');

let shell = null; // the shell on the page, or the one last made: what the win needs to know of it
let playing = null; // its colours, once they flow (see flow)

/** The theme's background. */
const nautilus = (r) => {
  const { W, H } = view();
  const spot = letterSpot(W, H);
  const v = (shell = shellOf(W, H, spot));
  const now = glints(r, v, v.wide ? 16 : 11);
  return {
    html: shellWith(lying(pearlsOf(v)) + rolling(v, { kind: 3, start: 6, secs: 44, cls: 'nt-now' }) + now),
    /** Put the pictures in, and have the colours flow once their map is there. */
    paint(box) {
      const scene = box.firstElementChild;
      let flowing = null;
      const k = Math.min(window.devicePixelRatio || 1, 2);
      const places = [
        scene.querySelector('.nt-cover canvas'),
        // (the map of its colours: with that, they can flow)
        (map) => {
          playing = flowing = flow(scene.querySelector('.nt-flow'), map, v, !Motion.reduced);
          scene.classList.add('nt-on');
        },
        ...Array.from(
          { length: KINDS },
          // (the pearls of each kind: a style's background)
          (_, kind) => (url) => scene.style.setProperty(`--nt-pearl${kind}`, `url("${url}")`)
        ),
      ];
      const stopPaint = shellFill(places, `${W}x${H}@${k}`, () => ({ W, H, k, spot }));
      /** Stop it all. */
      return () => {
        stopPaint?.();
        flowing?.stop();
        if (playing === flowing) playing = null;
      };
    },
  };
};

/** A stream of pearls that rolls out along the spiral: six rows of them, a quarter of a second apart. */
function stream(r, v) {
  // (one after another, like a string of pearls, each a chamber after the last. In a win all starts and ends are put on a beat
  // (js/backgrounds.js), so those that set out together are apart because they don't get as far)
  const secs = 2.25;
  const row = Math.round(((TURNS * 15) / secs) * 0.25); // (how many chambers they go in a quarter of a second)
  // (six rows, each pearl a little to one side or the other)
  const pearls = Array.from({ length: row * 6 }, (_, i) =>
    rolling(v, {
      ahead: -(i % row) + between(r, -0.15, 0.15),
      across: between(r, 0.3, 0.62),
      kind: Math.floor(r() * KINDS),
      big: between(r, 0.042, 0.078),
      start: 0.25 + Math.floor(i / row) * 0.25,
      secs,
    })
  );
  return pearls.join('');
}
/** Glints on the rims as the shimmer passes them, `many`. */
function sparks(r, v, many) {
  const seen = [chambersAt(v, v.q * 0.1), chambersAt(v, v.far * 1.1)];
  return (
    rims(v, seeded((r() * 1e9) | 0), many)
      // (each when the first shimmer is there)
      .map(([x, y, at]) => {
        const when = FRONTS[0][0] + ((at - seen[0]) / (seen[1] - seen[0])) * 1.3;
        const spark = glint(x, y, between(r, 24, 46), { '--t': '0.75s', '--d': `${fx(when)}s` });
        return spark.replace('nt-glint', 'nt-spark');
      })
      .join('')
  );
}
// A shimmer runs along the spiral from its middle outwards (on the canvas: see flow), with glints on the rims it passes, and a
// stream of pearls rolls out after it.
const shimmering = {
  into: '.nt-shell',
  /** The pearls and the glints. (And off goes the shimmer.) */
  draw(r, W) {
    playing?.celebrate();
    if (shell?.W !== W) return '';
    return stream(r, shell) + sparks(r, shell, shell.wide ? 34 : 24);
  },
};

export const NAUTILUS_DESIGNS = { nautilus };
export const NAUTILUS_WINS = { nautilus: shimmering };
