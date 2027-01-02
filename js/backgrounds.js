// Animated theme backgrounds — pure CSS + inline SVG, no image files.
// (Castle's, Treasure's and those in pixel art are drawn on a small canvas: js/pixel-stage.js.)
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
//   1. a design: a function in one of the files of them (EXTRA_DESIGNS in
//      js/backgrounds-extra.js, MORE_DESIGNS in js/backgrounds-more.js,
//      SPECIAL_DESIGNS in js/backgrounds-special.js, SCENE_DESIGNS in
//      js/backgrounds-scenes.js, WILD_DESIGNS in js/backgrounds-wild.js,
//      FAIR_DESIGNS in js/backgrounds-fair.js, EARTH_DESIGNS in
//      js/backgrounds-earth.js, NATURE_DESIGNS in js/backgrounds-nature.js,
//      NEON_DESIGNS in js/backgrounds-neon.js, PINBALL_DESIGNS in
//      js/backgrounds-pinball.js, CLASSIC_DESIGNS in
//      js/backgrounds-classic.js, GRAND_DESIGNS in js/backgrounds-grand.js,
//      RETRO_DESIGNS in js/backgrounds-retro.js, ROOM_DESIGNS in
//      js/backgrounds-rooms.js, BRIGHT_DESIGNS in js/backgrounds-bright.js,
//      COZY_DESIGNS in js/backgrounds-cozy.js, MUSEUM_DESIGNS in
//      js/backgrounds-museum.js, THREAD_DESIGNS in js/backgrounds-embroidery.js,
//      TOMB_DESIGNS in js/backgrounds-pharaoh.js, FORT_DESIGNS in
//      js/backgrounds-fort.js, HAUNTED_DESIGNS in js/backgrounds-haunted.js,
//      LAVA_DESIGNS in js/backgrounds-lava.js, MARDI_DESIGNS in
//      js/backgrounds-mardi-gras.js, JIG_DESIGNS in
//      js/backgrounds-emerald-jig.js, BLUEGRASS_DESIGNS in
//      js/backgrounds-bluegrass.js, VALENTINE_DESIGNS in
//      js/backgrounds-valentine.js, NIGHT_DESIGNS in
//      js/backgrounds-night-walk.js, SHIP_DESIGNS in
//      js/backgrounds-ship.js, KAYAK_DESIGNS in js/backgrounds-kayak.js,
//      STATION_DESIGNS in js/backgrounds-station.js, RAIN_DESIGNS in
//      js/backgrounds-after-rain.js, ALLEY_DESIGNS in
//      js/backgrounds-alley.js, HARBOR_DESIGNS in
//      js/backgrounds-sky-harbor.js, POOL_DESIGNS in
//      js/backgrounds-after-hours.js, SILK_DESIGNS in
//      js/backgrounds-silk-yard.js, WHALE_DESIGNS in
//      js/backgrounds-sky-whales.js, BAMBOO_DESIGNS in
//      js/backgrounds-bamboo.js, TEA_DESIGNS in
//      js/backgrounds-tea-hills.js, NAUTILUS_DESIGNS in
//      js/backgrounds-nautilus.js, FROST_DESIGNS in
//      js/backgrounds-frosted.js, ROADSIDE_DESIGNS in
//      js/backgrounds-roadside.js, BALLOON_DESIGNS in js/backgrounds-balloons.js,
//      POPUP_DESIGNS in js/backgrounds-popup.js, BAKERY_DESIGNS in
//      js/backgrounds-bakery.js) that takes r (seeded random numbers, 0-1) and
//      returns the HTML for #bg, or { html, after(box), paint(box) } (see
//      Background.render)
//   2. its seed in that file's list of them (EXTRA_SEEDS...): any number, fixed for good
//   3. its styles and animations in css/backgrounds.css (or -extra.css, with
//      bx- classes; -more.css, bm-), using the shared ones there where they fit
//   4. optionally a win effect in that file's wins (EXTRA_WINS...), and, if
//      the design is laid out in screen pixels, its id in PIXEL_DESIGNS
//      (a thing in the scene can do something else during its win, too:
//      .bz-bird:has(~ .bg-win) in css/backgrounds-cozy.css, for one)
// Shared helpers (el, tint, timing, rings, litWave...) are in js/bg-kit.js.
// The app calls Background.render(theme) when the theme changes and
// Background.celebrate(theme) when a level is won.
//
// The Gallery (gallery/) has a copy of its own of each theme
// that's in it (gallery/themes/<id>.js and .css): a change to a design or a win
// here belongs there too.

import { seeded } from './bg-kit.js';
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
import { slim } from './slim.js';
import { NEON_DESIGNS, NEON_WINS, NEON_SEEDS } from './backgrounds-neon.js';
import { PINBALL_DESIGNS, PINBALL_WINS } from './backgrounds-pinball.js';
import { ROOM_DESIGNS, ROOM_WINS, ROOM_SEEDS } from './backgrounds-rooms.js';
import { BRIGHT_DESIGNS, BRIGHT_WINS, BRIGHT_SEEDS } from './backgrounds-bright.js';
import { COZY_DESIGNS, COZY_WINS, COZY_SEEDS } from './backgrounds-cozy.js';
import { MUSEUM_DESIGNS, MUSEUM_WINS, MUSEUM_SEEDS } from './backgrounds-museum.js';
import { THREAD_DESIGNS, THREAD_WINS, THREAD_SEEDS } from './backgrounds-embroidery.js';
import { TOMB_DESIGNS, TOMB_WINS, TOMB_SEEDS } from './backgrounds-pharaoh.js';
import { FORT_DESIGNS, FORT_WINS, FORT_SEEDS } from './backgrounds-fort.js';
import { HAUNTED_DESIGNS, HAUNTED_WINS, HAUNTED_SEEDS } from './backgrounds-haunted.js';
import { SHIP_DESIGNS, SHIP_WINS, SHIP_SEEDS } from './backgrounds-ship.js';
import { LAVA_DESIGNS, LAVA_WINS, LAVA_SEEDS } from './backgrounds-lava.js';
import { MARDI_DESIGNS, MARDI_WINS, MARDI_SEEDS } from './backgrounds-mardi-gras.js';
import { VALENTINE_DESIGNS, VALENTINE_WINS, VALENTINE_SEEDS } from './backgrounds-valentine.js';
import { JIG_DESIGNS, JIG_WINS, JIG_SEEDS } from './backgrounds-emerald-jig.js';
import { BLUEGRASS_DESIGNS, BLUEGRASS_WINS, BLUEGRASS_SEEDS } from './backgrounds-bluegrass.js';
import { KAYAK_DESIGNS, KAYAK_WINS, KAYAK_SEEDS } from './backgrounds-kayak.js';
import { ROADSIDE_DESIGNS, ROADSIDE_WINS, ROADSIDE_SEEDS } from './backgrounds-roadside.js';
import { BALLOON_DESIGNS, BALLOON_WINS, BALLOON_SEEDS } from './backgrounds-balloons.js';
import { POPUP_DESIGNS, POPUP_WINS, POPUP_SEEDS } from './backgrounds-popup.js';
import { BAKERY_DESIGNS, BAKERY_WINS, BAKERY_SEEDS } from './backgrounds-bakery.js';
import { NIGHT_DESIGNS, NIGHT_WINS } from './backgrounds-night-walk.js';
import { STATION_DESIGNS, STATION_WINS } from './backgrounds-station.js';
import { RAIN_DESIGNS, RAIN_WINS } from './backgrounds-after-rain.js';
import { ALLEY_DESIGNS, ALLEY_WINS } from './backgrounds-alley.js';
import { HARBOR_DESIGNS, HARBOR_WINS } from './backgrounds-sky-harbor.js';
import { POOL_DESIGNS, POOL_WINS } from './backgrounds-after-hours.js';
import { SILK_DESIGNS, SILK_WINS } from './backgrounds-silk-yard.js';
import { WHALE_DESIGNS, WHALE_WINS } from './backgrounds-sky-whales.js';
import { BAMBOO_DESIGNS, BAMBOO_WINS } from './backgrounds-bamboo.js';
import { TEA_DESIGNS, TEA_WINS } from './backgrounds-tea-hills.js';
import { NAUTILUS_DESIGNS, NAUTILUS_WINS } from './backgrounds-nautilus.js';
import { FROST_DESIGNS, FROST_WINS } from './backgrounds-frosted.js';

const NONE = new Set(['contrast', 'mono']);

// ---------------- designs ----------------
// theme id -> its design, which returns HTML for the inside of #bg.
const DESIGNS = {
  ...EXTRA_DESIGNS,
  ...MORE_DESIGNS,
  ...SPECIAL_DESIGNS,
  ...SCENE_DESIGNS,
  ...WILD_DESIGNS,
  ...FAIR_DESIGNS,
  ...EARTH_DESIGNS,
  ...NATURE_DESIGNS,
  ...NEON_DESIGNS,
  ...PINBALL_DESIGNS,
  ...CLASSIC_DESIGNS,
  ...GRAND_DESIGNS,
  ...RETRO_DESIGNS,
  ...ROOM_DESIGNS,
  ...BRIGHT_DESIGNS,
  ...COZY_DESIGNS,
  ...MUSEUM_DESIGNS,
  ...THREAD_DESIGNS,
  ...TOMB_DESIGNS,
  ...FORT_DESIGNS,
  ...HAUNTED_DESIGNS,
  ...SHIP_DESIGNS,
  ...LAVA_DESIGNS,
  ...MARDI_DESIGNS,
  ...VALENTINE_DESIGNS,
  ...JIG_DESIGNS,
  ...BLUEGRASS_DESIGNS,
  ...KAYAK_DESIGNS,
  ...ROADSIDE_DESIGNS,
  ...BALLOON_DESIGNS,
  ...POPUP_DESIGNS,
  ...BAKERY_DESIGNS,
  ...NIGHT_DESIGNS,
  ...STATION_DESIGNS,
  ...RAIN_DESIGNS,
  ...ALLEY_DESIGNS,
  ...HARBOR_DESIGNS,
  ...POOL_DESIGNS,
  ...SILK_DESIGNS,
  ...WHALE_DESIGNS,
  ...BAMBOO_DESIGNS,
  ...TEA_DESIGNS,
  ...NAUTILUS_DESIGNS,
  ...FROST_DESIGNS,
};
// theme id -> its seed: always the same, so a theme's layout never changes between visits.
const SEEDS = {
  ...EXTRA_SEEDS,
  ...SPECIAL_SEEDS,
  ...SCENE_SEEDS,
  ...WILD_SEEDS,
  ...FAIR_SEEDS,
  ...EARTH_SEEDS,
  ...NATURE_SEEDS,
  ...NEON_SEEDS,
  ...CLASSIC_SEEDS,
  ...GRAND_SEEDS,
  ...ROOM_SEEDS,
  ...BRIGHT_SEEDS,
  ...COZY_SEEDS,
  ...MUSEUM_SEEDS,
  ...THREAD_SEEDS,
  ...TOMB_SEEDS,
  ...FORT_SEEDS,
  ...HAUNTED_SEEDS,
  ...SHIP_SEEDS,
  ...LAVA_SEEDS,
  ...MARDI_SEEDS,
  ...VALENTINE_SEEDS,
  ...JIG_SEEDS,
  ...BLUEGRASS_SEEDS,
  ...KAYAK_SEEDS,
  ...ROADSIDE_SEEDS,
  ...BALLOON_SEEDS,
  ...POPUP_SEEDS,
  ...BAKERY_SEEDS,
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

// theme id -> { speed, draw(r, W, H), into }: how fast the scene's own
// animations go at the peak, the HTML of the win's extra pieces, and the place
// in the scene (a CSS selector) to put them in. Without one they go on top of
// everything. When some belong further back than others, draw returns a list of
// lots, and `into` is the place for the first (or a list of places, one for each
// lot): any lot without a place goes on top.
const WINS = {
  ...EXTRA_WINS,
  ...MORE_WINS,
  ...SPECIAL_WINS,
  ...SCENE_WINS,
  ...WILD_WINS,
  ...FAIR_WINS,
  ...EARTH_WINS,
  ...NATURE_WINS,
  ...NEON_WINS,
  ...PINBALL_WINS,
  ...CLASSIC_WINS,
  ...GRAND_WINS,
  ...RETRO_WINS,
  ...ROOM_WINS,
  ...BRIGHT_WINS,
  ...COZY_WINS,
  ...MUSEUM_WINS,
  ...THREAD_WINS,
  ...TOMB_WINS,
  ...FORT_WINS,
  ...HAUNTED_WINS,
  ...SHIP_WINS,
  ...LAVA_WINS,
  ...MARDI_WINS,
  ...VALENTINE_WINS,
  ...JIG_WINS,
  ...BLUEGRASS_WINS,
  ...KAYAK_WINS,
  ...ROADSIDE_WINS,
  ...BALLOON_WINS,
  ...POPUP_WINS,
  ...BAKERY_WINS,
  ...NIGHT_WINS,
  ...STATION_WINS,
  ...RAIN_WINS,
  ...ALLEY_WINS,
  ...HARBOR_WINS,
  ...POOL_WINS,
  ...SILK_WINS,
  ...WHALE_WINS,
  ...BAMBOO_WINS,
  ...TEA_WINS,
  ...NAUTILUS_WINS,
  ...FROST_WINS,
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
  // the theme's own animations: asked for before the extra pieces are there, as
  // some scenes have things of their own that do something else during a win
  // (Needlework's birds fly off), and those must keep their own time
  const anims = box.getAnimations ? box.getAnimations({ subtree: true }) : [];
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
  for (const layer of layers) slim(layer);
  // (the extra pieces' animations are put on the beat)
  for (const layer of layers) if (layer.getAnimations) onTheBeat(layer.getAnimations({ subtree: true }));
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
  'midnight',
  'aurora',
  'cosmos',
  'sage',
  'sunflower',
  'circuit',
  'neon',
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
  'airmail',
  'prehistoric',
  'sonata',
  'burrow',
  'needlework',
  'shortwave',
  'museum',
  'embroidery',
  'pharaoh',
  'blanket-fort',
  'haunted',
  'lava-lamp',
  'mardi-gras',
  'valentine',
  'emerald-jig',
  'bluegrass',
  'kayak',
  'diner',
  'drive-in',
  'bakery',
  'popup',
  'balloons',
  'night-walk',
  'seaside-station',
  'after-the-rain',
  'sky-whales',
  'bamboo',
  'tea-hills',
  'nautilus',
  'frosted-window',
  'starboard',
  'portbound',
  'chart-table',
  'sky-harbor',
  'after-hours',
  'silk-yard',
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
  slim(box);
  const stopPaint = out.paint?.(box);
  const stopAfter = out.after && !Motion.reduced ? out.after(box) : null;
  // (what takeDown calls)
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
};
