// Animated theme backgrounds — pure CSS + inline SVG, no image files.
// (Castle's and Treasure's are drawn on a small canvas: js/backgrounds-retro.js.)
//
// Each theme gets its own design, a scene or a pattern, drawn into
// <div id="bg"> (fixed, behind everything) in colours that go with the theme's.
// High contrast, Monochrome and Color-safe have none (they're for seeing the
// game clearly).
//
// Performance: everything that moves is its own element animated with
// `transform` / `opacity` only (see css/backgrounds.css), which phones can do
// on the graphics chip without repainting. Static detail (patterns, rings)
// lives inside those elements as SVG. Positions come from a seeded random
// generator, so a theme always looks the same.
//
// Giving a theme a background (its id as in js/themes.js):
//   1. a design: a function in DESIGNS below (or EXTRA_DESIGNS in
//      js/backgrounds-extra.js, MORE_DESIGNS in js/backgrounds-more.js,
//      SPECIAL_DESIGNS in js/backgrounds-special.js, SCENE_DESIGNS in
//      js/backgrounds-scenes.js, WILD_DESIGNS in js/backgrounds-wild.js,
//      FAIR_DESIGNS in js/backgrounds-fair.js, EARTH_DESIGNS in
//      js/backgrounds-earth.js, NATURE_DESIGNS in js/backgrounds-nature.js,
//      PINBALL_DESIGNS in js/backgrounds-pinball.js, CLASSIC_DESIGNS in
//      js/backgrounds-classic.js, GRAND_DESIGNS in js/backgrounds-grand.js,
//      RETRO_DESIGNS in js/backgrounds-retro.js, ROOM_DESIGNS in
//      js/backgrounds-rooms.js) that
//      takes r (seeded random numbers, 0-1) and returns the HTML for #bg, or
//      { html, after(box), paint(box) } (see Background.render)
//   2. its seed in SEEDS (or EXTRA_SEEDS): any number, fixed for good
//   3. its styles and animations in css/backgrounds.css (or -extra.css, with
//      bx- classes; -more.css, bm-), using the shared ones there where they fit
//   4. optionally a win effect in WINS (or EXTRA_WINS / MORE_WINS), and, if
//      the design is laid out in screen pixels, its id in PIXEL_DESIGNS
// Shared helpers (el, tint, timing, rings, litWave...) are in js/bg-kit.js.
// The app calls Background.render(theme) when the theme changes and
// Background.celebrate(theme) when a level is won.
//
// The Gallery (gallery/, the website only) has a copy of its own of each theme
// that's in it (gallery/themes/<id>.js and .css): a change to a design or a win
// here belongs there too.

import { seeded, fx, tint, el, timing } from './bg-kit.js';
import { Motion } from './motion.js';
import { EXTRA_DESIGNS, EXTRA_WINS, EXTRA_SEEDS } from './backgrounds-extra.js';
import { MORE_DESIGNS, MORE_WINS } from './backgrounds-more.js';
import { SPECIAL_DESIGNS, SPECIAL_WINS, SPECIAL_SEEDS } from './backgrounds-special.js';
import { SCENE_DESIGNS, SCENE_WINS, SCENE_SEEDS } from './backgrounds-scenes.js';
import { WILD_DESIGNS, WILD_WINS, WILD_SEEDS } from './backgrounds-wild.js';
import { FAIR_DESIGNS, FAIR_WINS, FAIR_SEEDS } from './backgrounds-fair.js';
import { EARTH_DESIGNS, EARTH_WINS, EARTH_SEEDS } from './backgrounds-earth.js';
import { NATURE_DESIGNS, NATURE_WINS, NATURE_SEEDS } from './backgrounds-nature.js';
import { CLASSIC_DESIGNS, CLASSIC_WINS, CLASSIC_SEEDS } from './backgrounds-classic.js';
import { GRAND_DESIGNS, GRAND_WINS, GRAND_SEEDS } from './backgrounds-grand.js';
import { RETRO_DESIGNS, RETRO_WINS } from './backgrounds-retro.js';
import { PINBALL_DESIGNS, PINBALL_WINS, PINBALL_SEEDS } from './backgrounds-pinball.js';
import { ROOM_DESIGNS, ROOM_WINS, ROOM_SEEDS } from './backgrounds-rooms.js';

const NONE = new Set(['contrast', 'mono']);

// ---------------- designs ----------------
// Each returns HTML for the inside of #bg. Units: % of the screen, vmin for sizes.

const DESIGNS = {
  // A quiet starfield: fixed stars, a few twinkling, a rare shooting star.
  midnight(r) {
    let dots = '';
    for (let i = 0; i < 110; i++) {
      dots += `<circle cx="${fx(r() * 1000)}" cy="${fx(r() * 1000)}" r="${fx(0.6 + r() * 1.6)}" style="fill:var(--text);fill-opacity:${fx(0.15 + r() * 0.35)}"/>`;
    }
    let h = `<svg class="bg-full" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice">${dots}</svg>`;
    for (let i = 0; i < 14; i++) {
      const s = 0.6 + r() * 0.8;
      h += el('bg-shape bg-twinkle', {
        left: `${fx(r() * 100)}%`,
        top: `${fx(r() * 100)}%`,
        width: `${fx(s)}vmin`,
        height: `${fx(s)}vmin`,
        'border-radius': '50%',
        background: `var(--${i % 3 ? 'text' : 'accent-2'})`,
        ...timing(r, 3, 7),
      });
    }
    h += el('bg-shoot', {
      '--d': '14s',
      '--delay': '-4s',
      background: `linear-gradient(90deg, transparent, ${tint('text', 55)})`,
    });
    return h;
  },

  // Synthwave: a striped sun on the horizon and a glowing grid rolling forward.
  // The grid is flat SVG + moving lines (no 3D layers), so it stays light on phones.
  neon(r) {
    let stars = '';
    for (let i = 0; i < 50; i++) {
      stars += `<circle cx="${fx(r() * 1000)}" cy="${fx(r() * 480)}" r="${fx(0.6 + r() * 1.2)}" style="fill:#fff;fill-opacity:${fx(0.2 + r() * 0.4)}"/>`;
    }
    // Lines running away from you all meet at the centre of the horizon: each
    // goes from there to a point 64px apart along the bottom edge. The inner
    // <svg x="50%"> puts (0,0) at that centre, and y2="100%" is the bottom.
    let fan = '';
    for (let k = -40; k <= 40; k++) fan += `<line x1="0" y1="0" x2="${k * 64}" y2="100%"/>`;
    const fanSvg = `<svg class="bg-full"><svg x="50%" style="overflow:visible;stroke:rgba(33,230,255,.3);stroke-width:1.5">${fan}</svg></svg>`;
    // Cross lines (see .bg-neon-row in css/backgrounds.css)
    const ROWS = 20;
    const STEP = 6; // seconds between rows
    let rows = '';
    for (let i = 0; i < ROWS; i++) {
      rows += el('bg-neon-row', {
        '--d': `${ROWS * STEP}s`,
        '--delay': `${-i * STEP}s`,
        '--y': `${fx(100 / (8 - (7 * i) / ROWS))}cqh`, // where it rests if motion is reduced
      });
    }
    return (
      `<svg class="bg-full" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice">${stars}</svg>` +
      `<div class="bg-neon-sun"></div>` +
      `<div class="bg-neon-horizon"></div>` +
      `<div class="bg-neon-floor">${fanSvg}${rows}</div>`
    );
  },
};

// One fixed seed per theme, so its layout never changes between visits.
const SEEDS = {
  midnight: 20,
  neon: 26,
};

// ---------------- win effects ----------------
// When a puzzle is solved, the background celebrates for 4 seconds:
//  - speed: the theme's own animations speed up to this many times normal and
//    back, ramping smoothly (their playback rate is eased up and down each frame,
//    which keeps everything continuous: no jumps)
//  - draw: an extra layer for the theme (lights, rings, sparks...) that fades in
//    and out as a whole; `into` puts it inside a moving part (so lit tiles stay
//    lined up with a pattern that drifts)
// Positions are in px of the current window where tiles must line up.

const WIN_MS = 4000;
// How many steps the background's speed takes to reach a win effect's peak, and to come back down.
const RAMP_STEPS = 6;
// A win effect's pieces start on multiples of BEAT_MS and finish on multiples of END_BEAT_MS (see onTheBeat).
const BEAT_MS = 125;
const END_BEAT_MS = 250;

// The extra (token-unlocked) themes' designs live in js/backgrounds-extra.js.
Object.assign(
  DESIGNS,
  EXTRA_DESIGNS,
  MORE_DESIGNS,
  SPECIAL_DESIGNS,
  SCENE_DESIGNS,
  WILD_DESIGNS,
  FAIR_DESIGNS,
  EARTH_DESIGNS,
  NATURE_DESIGNS,
  PINBALL_DESIGNS,
  CLASSIC_DESIGNS,
  GRAND_DESIGNS,
  RETRO_DESIGNS,
  ROOM_DESIGNS
);
Object.assign(
  SEEDS,
  EXTRA_SEEDS,
  SPECIAL_SEEDS,
  SCENE_SEEDS,
  WILD_SEEDS,
  FAIR_SEEDS,
  EARTH_SEEDS,
  NATURE_SEEDS,
  PINBALL_SEEDS,
  CLASSIC_SEEDS,
  GRAND_SEEDS,
  ROOM_SEEDS
);

// theme id -> { speed, draw(r, W, H), into }: how fast the scene's own
// animations go at the peak, the HTML of the win's extra pieces, and the place
// in the scene (a CSS selector) to put them in. Without one they go on top of
// everything. When some belong further back than others, draw returns a list of
// lots, and `into` is the place for the first (or a list of places, one for each
// lot): any lot without a place goes on top.
const WINS = {
  // a meteor shower
  midnight: {
    speed: 3,
    draw(r) {
      let h = '';
      for (let i = 0; i < 14; i++) {
        h += el('bg-meteor', {
          left: `${fx(r() * 110 - 30)}%`,
          top: `${fx(r() * 45 - 10)}%`,
          '--t': `${fx(0.2 + r() * 2.6)}s`,
          '--d': `${fx(0.8 + r() * 0.5)}s`,
        });
      }
      return h;
    },
  },

  // the grid rushes toward you and the sun and horizon glow
  neon: { speed: 6, draw: () => '<div class="bg-win-sunglow"></div><div class="bg-win-horizon"></div>' },

  ...EXTRA_WINS,
  ...MORE_WINS,
  ...SPECIAL_WINS,
  ...SCENE_WINS,
  ...WILD_WINS,
  ...FAIR_WINS,
  ...EARTH_WINS,
  ...NATURE_WINS,
  ...PINBALL_WINS,
  ...CLASSIC_WINS,
  ...GRAND_WINS,
  ...RETRO_WINS,
  ...ROOM_WINS,
};

// The win effect that's playing: { layers (its extra pieces), anims (the theme's
// own animations, whose speed it changes), steps (the timers of those speed
// changes), timer (its end) }, or one about to start: { frame, wait } (see
// Background.celebrate). null when there's none.
let winRun = null;

/**
 * Set the speed of a list of animations (1 = normal). updatePlaybackRate
 * changes speed without a jump in where the animation is, and without the
 * browser having to stop and restart it mid-frame; a browser too old to have
 * it gets the plain setter.
 */
function setRate(anims, rate) {
  for (const a of anims) {
    try {
      if (a.updatePlaybackRate) a.updatePlaybackRate(rate);
      else a.playbackRate = rate;
    } catch {
      /* animation already gone */
    }
  }
}

/**
 * Line a win effect's pieces up on a common beat: each one's start moves to
 * the nearest BEAT_MS and its finish to the nearest END_BEAT_MS (at most half
 * a beat either way: too little to see, and a finish is a piece fading out
 * anyway). Every moment at which some animation starts or finishes costs the
 * browser two or three full passes over the page, in which it also restyles
 * every other moving piece, the theme's own included. A win's pieces all had
 * moments of their own, spread over the four seconds, which added up to a
 * pass on nearly every frame. On a beat, the pieces share their moments.
 * Endless animations have no finish and are left as they are.
 */
function onTheBeat(anims) {
  for (const a of anims) {
    const effect = a.effect;
    if (!effect?.updateTiming) continue;
    const t = effect.getComputedTiming();
    const active = t.duration * t.iterations; // how long it plays once started
    if (typeof t.duration !== 'number' || !Number.isFinite(active) || active <= 0) continue;
    const start = Math.round(t.delay / BEAT_MS) * BEAT_MS;
    const end = Math.max(start + END_BEAT_MS, Math.round((t.delay + active) / END_BEAT_MS) * END_BEAT_MS);
    const duration = (end - start) / t.iterations;
    if (start === t.delay && Math.abs(duration - t.duration) < 0.5) continue;
    try {
      effect.updateTiming({ delay: start, duration });
    } catch {
      /* (a timing the browser won't take: it keeps its own) */
    }
  }
}

/** Stop a win effect, running or about to start: speeds back to normal, its extra pieces removed. */
function stopWin() {
  if (!winRun) return;
  cancelAnimationFrame(winRun.frame);
  clearTimeout(winRun.wait);
  winRun.steps?.forEach(clearTimeout);
  clearTimeout(winRun.timer);
  if (winRun.anims) setRate(winRun.anims, 1);
  winRun.layers?.forEach((layer) => layer.remove());
  winRun = null;
}

/**
 * Build and start a theme's win effect (Background.celebrate has checked that
 * it should play): its extra pieces go in layers of their own, put on the
 * beat, and the theme's own animations change speed, up to `spec.speed` and
 * back, as envelope() says.
 */
function playWin(box, spec) {
  // A design made ahead for another theme (Background.prepare) may have left
  // its own measurements where this theme's win looks for them (the designs
  // share a few). It's put aside, and this theme's design is run again for
  // its measurements. (Rare: a level replayed after its Level Complete card.)
  if (prepared && prepared.themeId !== box.dataset.bg) {
    prepared = null;
    DESIGNS[box.dataset.bg]?.(seeded(SEEDS[box.dataset.bg] || 1));
  }
  const W = box.clientWidth;
  const H = box.clientHeight;
  // the extra pieces: one lot, or more (see WINS), each in a layer of its own
  const drawn = spec.draw ? [spec.draw(seeded((Math.random() * 1e9) | 0), W, H)].flat() : [];
  const places = [spec.into].flat();
  const layers = drawn.map((html, i) => {
    const layer = document.createElement('div');
    layer.className = 'bg-win';
    layer.innerHTML = html;
    ((places[i] && box.querySelector(places[i])) || box).appendChild(layer);
    return layer;
  });
  // the theme's own animations (not the new layers', which are put on the beat)
  const all = box.getAnimations ? box.getAnimations({ subtree: true }) : [];
  /** Is this animation one of the extra pieces'? */
  const added = (a) => layers.some((layer) => layer.contains(a.effect?.target));
  const anims = all.filter((a) => !added(a));
  onTheBeat(all.filter(added));
  const peak = spec.speed ?? 1; // (0 is allowed: things ease to a stop)
  // The theme's animations speed up (or slow down) to `peak` and back: in
  // RAMP_STEPS steps over the first quarter, and as many over the last 30%.
  // A step every tenth of a second or so looks the same as a new speed every
  // frame, and leaves the browser free: asking for every frame (as this did
  // before) made it restyle each moving piece of the background 60 times a
  // second through the whole effect, which is what made wins stutter on
  // slower phones.
  const steps = [];
  if (peak !== 1) {
    // at `t` of the way through the effect (0 to 1), set the speed the
    // envelope gives for that moment
    const at = (t) => steps.push(setTimeout(() => setRate(anims, 1 + (peak - 1) * envelope(t)), t * WIN_MS));
    for (let i = 1; i <= RAMP_STEPS; i++) at((0.25 * i) / RAMP_STEPS); // up: ends at the peak
    for (let i = 1; i < RAMP_STEPS; i++) at(0.7 + (0.3 * i) / RAMP_STEPS); // down (stopWin sets 1 at the end)
  }
  winRun = { layers, anims, steps, timer: setTimeout(stopWin, WIN_MS + 100) };
}

/** 0 → 1 → 0 over the effect, easing in for the first quarter and out over the last 30%. */
function envelope(t) {
  const ease = (x) => x * x * (3 - 2 * x); // smoothstep: gentle at both ends
  if (t < 0.25) return ease(t / 0.25);
  if (t > 0.7) return ease(Math.max(0, (1 - t) / 0.3));
  return 1;
}

// Designs laid out in screen pixels (so win effects line up with them) are
// drawn again when the window changes shape: turning a phone or tablet, or
// resizing a browser window. A window that only gets a little shorter (a
// phone's address bar sliding in) doesn't count: the picture is cut off at the
// bottom, no more. A taller one does, or a bare strip would show there.
const PIXEL_DESIGNS = new Set([
  'aurora',
  'sage',
  'sunflower',
  'circuit',
  'neon-blue',
  'ringworld',
  'plumage',
  'meadow',
  'swamp',
  'alleycat',
  'watercolor',
  'porcelain',
  'seaside',
  'notebook',
  'rainy-window',
  'lavender',
  'night-red',
  'newspaper',
  'blueprint',
  'prism',
  'winter-lights',
  'dunes',
  'autumn',
  'lighthouse',
  'citrus',
  'library',
  'glowshrooms',
  'origami',
  'canyon',
  'constellations',
  'greenhouse',
  'reef',
  'campfire',
  'fairground',
  'picnic',
  'clockwork',
  'volcano',
  'fireworks',
  'crystal-cave',
  'mint',
  'coral',
  'lilac',
  'lagoon',
  'forest',
  'ember',
  'deep-sea',
  'neon-yellow',
  'daylight',
  'dusk',
  'clay',
  'stone',
  'graphite',
  'plum',
  'noir',
  'glacier',
  'storm',
  'lantern',
  'temple',
  'castle',
  'treasure',
  'tavern',
  'theater',
  'potion-shop',
]);
let drawnAt = [0, 0];
let resizeTimer = 0;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    const box = document.getElementById('bg');
    const theme = box?.dataset.bg;
    if (!theme || !PIXEL_DESIGNS.has(theme)) return;
    const [w, h] = drawnAt;
    const taller = window.innerHeight - h;
    if (Math.abs(window.innerWidth - w) < 2 && taller < 2 && taller > h * -0.2) return;
    box.removeAttribute('data-bg');
    Background.render(theme, true);
  }, 250);
});

// A design made ahead of time (Background.prepare), waiting to be shown:
// { themeId, w, h (the window it was made for), out (what the design returned) }.
let prepared = null;
// A background that's about to go on the page (Background.render puts it
// there after the next frame): { themeId, frame, wait }, or null.
let pendingDraw = null;

/** Forget a background that was about to be drawn (another one is wanted, or none). */
function cancelDraw() {
  if (!pendingDraw) return;
  cancelAnimationFrame(pendingDraw.frame);
  clearTimeout(pendingDraw.wait);
  pendingDraw = null;
}

// How to stop what the background showing started from script (what its
// design's `paint` and `after` returned); null when there's no background.
let stopScripts = null;

/**
 * Take the background off the page. Animations started from script are stopped
 * first: unlike the ones in CSS they'd carry on after their elements have gone,
 * and the browser would go on working them out, frame after frame, until the
 * game is closed. (Circuit's signals used to do that: every theme shown after
 * it took ten times the work it should.)
 */
function takeDown(box) {
  stopScripts?.();
  stopScripts = null;
  box.innerHTML = '';
  box.removeAttribute('data-bg');
}

/**
 * Put a theme's design on the page: the one made ahead of time if there is
 * one for this size of window, else made now. A design returns its HTML, or
 * { html, after, paint } when it also needs to start script animations once
 * its elements exist (after), or to have pictures painted (paint, which runs
 * even with motion reduced: js/painter.js). Both return a function that stops
 * what they started, for takeDown. The new art fades in (it arrives a frame or two
 * after the rest of the screen: see render).
 */
function put(box, themeId) {
  box.dataset.bg = themeId;
  drawnAt = [window.innerWidth, window.innerHeight];
  const ready =
    prepared?.themeId === themeId && prepared.w === window.innerWidth && prepared.h === window.innerHeight;
  const out = ready ? prepared.out : DESIGNS[themeId](seeded(SEEDS[themeId] || 1));
  prepared = null;
  box.innerHTML = typeof out === 'string' ? out : out.html;
  const stopPaint = out.paint?.(box);
  const stopAfter = out.after && !Motion.reduced ? out.after(box) : null;
  stopScripts = () => {
    stopPaint?.();
    stopAfter?.();
  };
  if (!Motion.reduced && box.animate) box.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 });
}

export const Background = {
  /**
   * Draw the background for a theme (or clear it).
   *
   * The old art goes at once; the new art goes on the page after the next
   * frame, not inside the tap that asked for it. Making a background and
   * having the browser lay it out is the slowest thing the game does (a
   * quarter of a second on a slow phone for the busiest themes), and with
   * Theme Shuffle it happens every other level: the new level now shows
   * straight away, and its art fades in a moment later. (The second timer
   * is for a page that isn't drawing frames: a hidden tab.)
   */
  render(themeId, enabled) {
    const box = document.getElementById('bg');
    if (!box) return;
    const design = DESIGNS[themeId];
    const on = enabled && design && !NONE.has(themeId);
    document.body.classList.toggle('bg-on', !!on);
    if (!on) {
      cancelDraw();
      stopWin();
      takeDown(box);
      return;
    }
    if (box.dataset.bg === themeId || pendingDraw?.themeId === themeId) return; // already showing, or about to
    cancelDraw();
    stopWin();
    takeDown(box);
    const draw = { themeId };
    // put the new art on the page, unless another theme has been asked for
    // since
    const go = () => {
      if (pendingDraw !== draw) return; // another theme was asked for meanwhile
      cancelDraw();
      put(box, themeId);
    };
    draw.frame = requestAnimationFrame(() => {
      clearTimeout(draw.wait);
      draw.wait = setTimeout(go, 0);
    });
    draw.wait = setTimeout(go, 250);
    pendingDraw = draw;
  },

  /**
   * Make a theme's design now, to show later: render() then only has to put
   * it on the page. For when the next theme is known ahead (Theme Shuffle's
   * theme for the next level, worked out while the Level Complete card is
   * up). Kept until it's shown, or another is prepared; a window that has
   * changed size since doesn't use it.
   */
  prepare(themeId) {
    const design = DESIGNS[themeId];
    if (!design || NONE.has(themeId)) return;
    const box = document.getElementById('bg');
    if (box?.dataset.bg === themeId || pendingDraw?.themeId === themeId || prepared?.themeId === themeId)
      return;
    prepared = {
      themeId,
      w: window.innerWidth,
      h: window.innerHeight,
      out: design(seeded(SEEDS[themeId] || 1)),
    };
  },

  /**
   * Play this theme's 4-second win effect (if it has one and backgrounds are
   * showing). It starts a moment later, once the browser has drawn its next
   * frame: this is called from the very tap that finishes a puzzle, and
   * building a win's pieces takes a slow phone tens of milliseconds, in which
   * the last word's letters would wait to pop in. (The second timer is for a
   * page that isn't drawing frames: a hidden tab.)
   */
  celebrate(themeId) {
    const box = document.getElementById('bg');
    const spec = WINS[themeId];
    if (!box || !spec) return;
    // (its background is only about to be drawn: drawn now, the effect needs it)
    if (pendingDraw?.themeId === themeId) {
      cancelDraw();
      put(box, themeId);
    }
    if (box.dataset.bg !== themeId) return;
    if (Motion.reduced) return;
    stopWin();
    const run = {};
    // start the effect, unless it was stopped while waiting for the frame
    const go = () => {
      if (winRun !== run) return; // stopped meanwhile (another theme, or another win)
      stopWin();
      playWin(box, spec);
    };
    run.frame = requestAnimationFrame(() => {
      clearTimeout(run.wait);
      run.wait = setTimeout(go, 0);
    });
    run.wait = setTimeout(go, 250);
    winRun = run;
  },

  /** Would celebrate(themeId) play right now? (background on and showing, or about to be; motion allowed) */
  canCelebrate(themeId) {
    const box = document.getElementById('bg');
    const showing = box?.dataset.bg === themeId || pendingDraw?.themeId === themeId;
    return !!WINS[themeId] && showing && !Motion.reduced;
  },

  /** Themes that have a background. */
  has(themeId) {
    return !!DESIGNS[themeId] && !NONE.has(themeId);
  },
};
