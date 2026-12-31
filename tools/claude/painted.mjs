#!/usr/bin/env node
// What the scenes in pixel art cost (Night Walk, Seaside Station, After the Rain), and the pictures they're made
// of. Such a scene is painted once (js/night-walk.js, js/station.js, js/after-rain.js), and then put together dot
// by dot, 12 times a second (24 in a win: js/backgrounds-*.js). This runs both without a browser.
//
//   node tools/claude/painted.mjs                       how long each part takes, at four sizes of window
//   node tools/claude/painted.mjs after-the-rain 412x883 1280x800      one theme (or more), at these sizes
//   node tools/claude/painted.mjs night-walk 412x883 --save /tmp       and saves what was painted: the scene in its
//                                                       different lights, the map of how far off things are, and
//                                                       what drifts (.ppm)
//   node tools/claude/painted.mjs seaside-station 412x883 --save /tmp --at 1,20:0.9,20:2.1       and what the
//                                                       player sees at these moments: seconds, and after a colon
//                                                       how far into its win
//
// "painting" is done off the game's own thread, so it only says how long the scene is in coming. "getting ready"
// holds the game up, once. "calm" and "win" are for one picture: a phone of 2020 takes about 4 times as long, and has
// 83 ms for each, or 42 in a win. (Castle and Treasure are drawn by the browser: speed.py measures those.)
import fs from 'node:fs';
import path from 'node:path';

// the little of a browser that the game's files ask for as they're loaded
globalThis.ImageData = class {
  /** An empty picture w by h dots. */
  constructor(w, h) {
    this.data = new Uint8ClampedArray(w * h * 4);
  }
};
globalThis.window = { addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }) };
globalThis.document = { documentElement: { classList: { toggle() {} } }, addEventListener() {} };
globalThis.localStorage = { getItem: () => null, setItem() {} };

// what paints each theme, what plays it, and the names of its pictures
const SCENES = {
  'night-walk': [
    (await import('../../js/night-walk.js')).nightPictures,
    (await import('../../js/backgrounds-night-walk.js')).nightPlay,
    ['scene', 'lamp-off', 'headlights', 'map', 'branches', 'drifting'],
  ],
  'seaside-station': [
    (await import('../../js/station.js')).stationPictures,
    (await import('../../js/backgrounds-station.js')).stationPlay,
    ['scene', 'map', 'far-clouds', 'clouds'],
  ],
  'after-the-rain': [
    (await import('../../js/after-rain.js')).rainPictures,
    (await import('../../js/backgrounds-after-rain.js')).rainPlay,
    ['scene', 'in-the-sun', 'map', 'mirrored', 'clouds', 'clouds-open'],
  ],
};
const { LINES } = await import('../../js/pixel-stage.js');

const args = process.argv.slice(2);
const folder = args.includes('--save') ? args.splice(args.indexOf('--save'), 2)[1] : null;
const moments = args.includes('--at') ? args.splice(args.indexOf('--at'), 2)[1].split(',') : [];
const themes = args.filter((a) => SCENES[a]);
const sizes = args.filter((a) => /^\d+x\d+$/.test(a));

/** How long something takes, in ms, and what it gives. */
function timed(it) {
  const began = performance.now();
  const made = it();
  return [performance.now() - began, made];
}
/** Save a painted picture as a .ppm file, on dark blue where nothing is. */
function save({ w, h, dots }, file) {
  const colours = Buffer.alloc(w * h * 3);
  for (let k = 0; k < w * h; k++)
    for (let c = 0; c < 3; c++)
      colours[k * 3 + c] = dots[k * 4 + 3] || w === 800 ? dots[k * 4 + c] : [10, 26, 53][c];
  fs.writeFileSync(file, Buffer.concat([Buffer.from(`P6 ${w} ${h} 255\n`), colours]));
}

/** Paint and play one theme in a window of this size, and say what that costs. */
function measure(theme, size) {
  const [pictures, play, names] = SCENES[theme];
  const [W, H] = size.split('x').map(Number);
  const dot = Math.max(2, Math.min(8, Math.round(H / LINES))); // (as in js/pixel-stage.js)
  const [w, h] = [Math.ceil(W / dot), Math.ceil(H / dot)];
  const [painting, pics] = timed(() => pictures(w, h));
  if (folder) pics.forEach((pic, n) => save(pic, path.join(folder, `${theme}-${size}-${names[n]}.ppm`)));
  const [ready, draw] = timed(() => play(w, h, pics));
  if (folder)
    for (const moment of moments) {
      const [t, win] = moment.split(':').map(Number);
      // (what it draws goes to a file in place of a canvas)
      const paper = {
        putImageData: ({ data }) =>
          save(
            { w, h, dots: data },
            path.join(folder, `${theme}-${size}-at-${moment.replace(':', '-win-')}.ppm`)
          ),
      };
      draw(paper, t, win ?? null);
    }
  const canvas = { putImageData() {} };
  for (let i = 0; i < 100; i++) draw(canvas, 1 + i / 12, i % 4 ? null : (i / 25) % 4); // (so that it's up to speed)
  /** What one picture costs on average, over n of them: draw it as at time t(i), and that far into a win. */
  const each = (n, t, win) =>
    timed(() => {
      for (let i = 0; i < n; i++) draw(canvas, t(i), win?.(i) ?? null);
    })[0] / n;
  const calm = each(240, (i) => 20 + i / 12);
  const halves = Array.from({ length: 8 }, (_, s) => each(12, (i) => 50 + i / 24, (i) => s / 2 + i / 24)); // prettier-ignore
  console.log(
    `${theme} ${size} (${w} x ${h} dots): painting ${painting.toFixed(0)} ms, getting ready ${ready.toFixed(0)}, ` +
      `calm ${calm.toFixed(2)}, win ${halves.map((ms) => ms.toFixed(1)).join(' ')} (each half second of it)`
  );
}

for (const theme of themes.length ? themes : Object.keys(SCENES))
  for (const size of sizes.length ? sizes : ['412x883', '1280x800', '1920x1080', '2560x1440'])
    measure(theme, size);
