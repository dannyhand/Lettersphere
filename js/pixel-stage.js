// Plays a theme's background that's made of big square dots: Castle's and
// Treasure's (js/backgrounds-retro.js), Night Walk's
// (js/backgrounds-night-walk.js), Seaside Station's
// (js/backgrounds-station.js), After the Rain's
// (js/backgrounds-after-rain.js), Alleycat's (js/backgrounds-alley.js), Sky
// Harbor's (js/backgrounds-sky-harbor.js) and After Hours'
// (js/backgrounds-after-hours.js). And one in dots so fine that nobody sees them:
// Silk Yard's (js/backgrounds-silk-yard.js).
//
// Such a scene is painted once, off the game's own thread, as a few small
// pictures (js/painting.js). Then it's put together from those on one canvas of
// about 140 by 290 dots, shown three times as big (more on a big screen), a dozen
// times a second. Drawing that few dots is next to no work, and between two
// pictures the phone has nothing to do.
//
// Everything drawn depends only on the time: nothing is kept from one picture
// to the next, so nothing can pile up or drift.

import { el, fx, pictureOf } from './bg-kit.js';
import { paintPictures } from './painter.js';
import { Motion } from './motion.js';

export const LINES = 280; // about how many dots high a picture is
const TICK = 1000 / 12; // ms between pictures
const WIN_TICK = 1000 / 24; // ...while a win plays
const WIN_SECS = 4;
const MOST = 1.3e6; // a scene in fine dots has no more of them than this, however large the window is

/** A new canvas w by h dots, and something drawn on it: draw(ctx). */
export function sketch(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'));
  return c;
}

// The painted pictures, kept for the size of window they were made for, so
// coming back to a theme shows it at once: theme -> { key, pics }.
const painted = new Map();

/**
 * Have a theme's pictures painted (kind: which of PICTURES in js/painting.js
 * does it; count: how many it gives, or count(w, h) if that depends on the window;
 * fine: is it one in fine dots?), w by h dots,
 * if they aren't already, and give them to onReady: each an image, or { w, h,
 * dots } where that's what is painted. Returns a function that stops the painting.
 */
function paintScene({ theme, kind, count, fine }, w, h, onReady) {
  const key = `${w}x${h}`;
  const kept = painted.get(theme);
  if (kept?.key === key) {
    onReady(kept.pics);
    return () => {};
  }
  const many = typeof count === 'function' ? count(w, h) : count;
  const pics = [];
  let stopped = false;
  /** Picture i is here. Once all of them are, they're kept, and given to onReady. */
  const got = (i, pic) => {
    if (stopped) return;
    pics[i] = pic;
    if (pics.filter(Boolean).length < many) return;
    if (!fine) painted.set(theme, { key, pics }); // (fine ones take tens of MB: they're painted again)
    onReady(pics);
  };
  /** Picture i has been painted: a file, which has to be read first, or plain dots. */
  const onPicture = (i, pic) => {
    if (pic.dots) return got(i, pic);
    const url = URL.createObjectURL(pic);
    const img = pictureOf(url);
    // the picture has been read (or can't be), so its address isn't needed any more
    const read = () => {
      URL.revokeObjectURL(url);
      got(i, img);
    };
    img.decode().then(read, read);
  };
  const stop = paintPictures(kind, { scene: theme, w, h }, onPicture);
  /** Stop the painting. */
  return () => {
    stopped = true;
    stop();
  };
}

let playing = null; // the scene on the page: { celebrate() } once it's painted

/** How big a fine dot is in a window, in px: a bit less than one on a phone's sharp screen, and one or more on others. */
const fineDot = (W, H) => Math.max(globalThis.devicePixelRatio > 1.4 ? 0.8 : 1, Math.sqrt((W * H) / MOST));

/**
 * A theme's background (see js/backgrounds.js): a canvas, empty (the theme's
 * own colour) until its scene has been painted.
 *   theme, kind, count   what's painted (see paintScene)
 *   fine                 in fine dots that run together, and not in big square ones
 *   play(w, h, pics)     returns draw(ctx, t, win), which draws it all for the
 *                        time t (seconds). win: how far a win has got (null: none)
 */
export function pixelStage({ play, ...what }) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const size = what.fine ? fineDot(W, H) : Math.max(2, Math.min(8, Math.round(H / LINES))); // one dot, in the page's pixels
  const w = Math.ceil(W / size);
  const h = Math.ceil(H / size);
  return {
    html: el(
      `rt-scene${what.fine ? ' rt-fine' : ''}`,
      { left: `${fx((W - w * size) / 2)}px`, width: `${fx(w * size)}px`, height: `${fx(h * size)}px` },
      `<canvas width="${w}" height="${h}"></canvas>`
    ),
    /** Have the scene painted, then play it. */
    paint(box) {
      const canvas = box.querySelector('canvas');
      const ctx = canvas.getContext('2d');
      let timer = 0;
      const mine = {};
      /** Its pictures are here: play it. */
      const start = (pics) => {
        const draw = play(w, h, pics);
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
      };
      const stopPainting = paintScene(what, w, h, start);
      playing = mine;
      /** Stop it all. */
      return () => {
        clearTimeout(timer);
        stopPainting();
        if (playing === mine) playing = null;
      };
    },
  };
}

// The win of such a theme. It's drawn on the canvas with everything else (Castle's
// fireworks go off behind the castle), so there are no pieces to put on the page.
export const pixelWin = {
  /** Start the win on the background that's playing. (Nothing goes on the page: '') */
  draw() {
    playing?.celebrate?.();
    return '';
  },
};
