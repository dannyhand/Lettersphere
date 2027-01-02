#!/usr/bin/env node
// What the scenes in pixel art cost (Night Walk, Seaside Station, After the Rain, Alleycat, Sky Harbor, After
// Hours, Silk Yard, Sky Whales, Tea Hills, Frosted Window), and the pictures they're made of. Such a scene is painted
// once (js/night-walk.js, js/station.js, js/after-rain.js...), and then put together dot by dot, 12 times a second
// (24 in a win: js/backgrounds-*.js). This runs both without a browser.
//
//   node tools/claude/painted.mjs                       how long each part takes, at four sizes of window
//   node tools/claude/painted.mjs after-the-rain 412x883 1280x800      one theme (or more), at these sizes
//   node tools/claude/painted.mjs night-walk 412x883 --save /tmp       and saves what was painted: the scene in its
//                                                       different lights, the map of how far off things are, and
//                                                       what drifts (.ppm)
//   node tools/claude/painted.mjs seaside-station 412x883 --save /tmp --at 1,20:0.9,20:2.1       and what the
//                                                       player sees at these moments: seconds, and after a colon
//                                                       how far into its win
//   node tools/claude/painted.mjs --against HEAD        is every dot of them the same as in that commit (or branch)?
//                                                       For after tidying their code, or making it faster
//   node tools/claude/painted.mjs silk-yard --jumps     how much of it changes from one picture to the next, in nearly two
//                                                       minutes with three wins: where something jumps, as it
//                                                       may when a win begins or ends, that's far more than usual
//
// "painting" is done off the game's own thread, so it only says how long the scene is in coming. "getting ready"
// holds the game up, once. "calm" and "win" are for one picture: a phone of 2020 takes about 4 times as long, and has
// 83 ms for each, or 42 in a win. (Castle and Treasure are drawn by the browser: speed.py measures those.)
import { execFileSync, execSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// the little of a browser that the game's files ask for as they're loaded
globalThis.ImageData = class {
  /** An empty picture w by h dots. */
  constructor(w, h) {
    this.data = new Uint8ClampedArray(w * h * 4);
  }
};
// (stand-ins for the browser's own: they do nothing, and say "no" or "nothing" when asked)
globalThis.window = { addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }) };
globalThis.document = { documentElement: { classList: { toggle() {} } }, addEventListener() {} };
globalThis.localStorage = { getItem: () => null, setItem() {} };

const JS = new URL('../../js/', import.meta.url).href;
/** The names of pictures that come in twos: as it is, and with its lights on. */
const lit = (...names) => names.flatMap((name) => [name, `${name}-lit`]);
/** What paints each theme, what plays it, and the names of its pictures (as many as have one): from the game's files in the folder `js` (a URL). A theme that isn't there is left out. */
async function scenesIn(js) {
  const scenes = {};
  for (const [theme, painter, pictures, player, play, names] of [
    ['night-walk', 'night-walk.js', 'nightPictures', 'backgrounds-night-walk.js', 'nightPlay', ['scene', 'lamp-off', 'headlights', 'map', 'branches', 'drifting']], // prettier-ignore
    ['seaside-station', 'station.js', 'stationPictures', 'backgrounds-station.js', 'stationPlay', ['scene', 'map', 'far-clouds', 'clouds']], // prettier-ignore
    ['alleycat', 'alley.js', 'alleyPictures', 'backgrounds-alley.js', 'alleyPlay', ['signs-off', 'pink', 'green', 'neon-cat', 'map', 'mirrored', 'drifting']], // prettier-ignore
    ['after-the-rain', 'after-rain.js', 'rainPictures', 'backgrounds-after-rain.js', 'rainPlay', ['scene', 'in-the-sun', 'map', 'mirrored', 'clouds', 'clouds-open']], // prettier-ignore
    ['sky-harbor', 'sky-harbor.js', 'harborPictures', 'backgrounds-sky-harbor.js', 'harborPlay', ['sky', ...[1, 2, 3, 4, 5, 6].map((n) => `clouds-${n}`), ...lit('far-islands', 'lighthouse', 'windmill', 'town', 'flagship', 'pier')]], // prettier-ignore
    ['after-hours', 'after-hours.js', 'poolPictures', 'backgrounds-after-hours.js', 'poolPlay', ['sky', ...lit('scene'), 'map', 'ripples', ...lit('palm-1', 'palm-2', 'palm-3', 'palm-4', 'doughnut', 'air-bed')]], // prettier-ignore
    ['silk-yard', 'silk.js', 'silkPictures', 'backgrounds-silk-yard.js', 'silkPlay', [...lit('scene'), 'map']], // prettier-ignore
    ['sky-whales', 'sky-whales.js', 'whalePictures', 'backgrounds-sky-whales.js', 'whalesPlay', ['sky', 'lonely-clouds', 'lonely-clouds-2', ...[1, 2, 3, 4, 5, 6, 7].map((n) => `clouds-${n}`), 'island-1', 'island-2', 'island-3', 'grass', 'mother', 'calf', 'far-off', 'mother-leaps', 'calf-leaps']], // prettier-ignore
    ['tea-hills', 'tea-hills.js', 'teaPictures', 'backgrounds-tea-hills.js', 'teaPlay', ['in-the-mist', 'clear', 'map', 'mist-1', 'mist-2', 'mist-3', 'steam', 'red-panda-1', 'red-panda-2', 'red-panda-3']], // prettier-ignore
    ['frosted-window', 'frosted.js', 'frostPictures', 'backgrounds-frosted.js', 'frostPlay', ['dawn', 'morning', 'map', 'ice', 'ice-in-a-win', 'cardinal', 'hen', 'flying', 'flying-hen']], // prettier-ignore
  ])
    if (fs.existsSync(new URL(painter, js))) {
      const paint = (await import(js + painter))[pictures];
      // (what paints it gives its pictures one by one, or as a list: a list, here)
      scenes[theme] = [(...size) => [...paint(...size)], (await import(js + player))[play], names];
    }
  return scenes;
}
const SCENES = await scenesIn(JS);
const { LINES } = await import(`${JS}pixel-stage.js`);

const args = process.argv.slice(2);
const against = args.includes('--against') ? args.splice(args.indexOf('--against'), 2)[1] : null;
const folder = args.includes('--save') ? args.splice(args.indexOf('--save'), 2)[1] : null;
const moments = args.includes('--at') ? args.splice(args.indexOf('--at'), 2)[1].split(',') : [];
const jumps = args.includes('--jumps');
const themes = args.filter((a) => SCENES[a]);
const sizes = args.filter((a) => /^\d+x\d+$/.test(a));

/** Have a theme's pictures painted, and take each as the game does: it goes to another thread, and is gone from where it was painted. (So a painter that looks at one again later paints something else here too.) */
const handedOver = (pictures, w, h) =>
  Array.from(pictures(w, h), (pic) => structuredClone(pic, { transfer: [pic.dots.buffer] }));
/** What picture n of a theme is called. */
const nameOf = (names, n) => names[n] ?? `picture-${n + 1}`;

/** How long something takes, in ms, and what it gives. */
function timed(it) {
  const began = performance.now();
  const made = it();
  return [performance.now() - began, made];
}
/** Save a painted picture as a .ppm file, on dark blue where nothing is. */
function save({ w, h, dots }, file) {
  const colours = Buffer.alloc(w * h * 3);
  const one = dots.length === w * h; // (mist: only how thick it is)
  for (let k = 0; k < w * h; k++)
    for (let c = 0; c < 3; c++)
      colours[k * 3 + c] = one ? dots[k] : dots[k * 4 + 3] || w === 800 ? dots[k * 4 + c] : [10, 26, 53][c];
  fs.writeFileSync(file, Buffer.concat([Buffer.from(`P6 ${w} ${h} 255\n`), colours]));
}

/** How many dots a picture has in a window of this size, across and down (as in js/pixel-stage.js). */
function dotsIn(size) {
  const [W, H] = size.split('x').map(Number);
  const dot = Math.max(2, Math.min(8, Math.round(H / LINES)));
  return [Math.ceil(W / dot), Math.ceil(H / dot)];
}

/** Paint and play one theme in a window of this size, and say what that costs. */
function measure(theme, size) {
  const [pictures, play, names] = SCENES[theme];
  const [w, h] = dotsIn(size);
  const [painting, pics] = timed(() => handedOver(pictures, w, h));
  if (folder)
    pics.forEach((pic, n) => save(pic, path.join(folder, `${theme}-${size}-${nameOf(names, n)}.ppm`)));
  const [ready, draw] = timed(() => play(w, h, pics));
  if (folder)
    for (const moment of moments) {
      const [t, win] = moment.split(':').map(Number);
      // (what it draws goes to a file in place of a canvas)
      const paper = {
        /** Save it. */
        putImageData: ({ data }) =>
          save(
            { w, h, dots: data },
            path.join(folder, `${theme}-${size}-at-${moment.replace(':', '-win-')}.ppm`)
          ),
      };
      draw(paper, t, win ?? null);
    }
  const canvas = { putImageData() {} }; // (nowhere to show it: only the painting is measured)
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

/** Everything a theme paints and plays in a window of this size, as a number each: its pictures, then moments of its scene and its win. */
function prints([pictures, play, names], size) {
  const [w, h] = dotsIn(size);
  /** A number that's different for any other dots. */
  const print = (dots) => crypto.createHash('md5').update(dots).digest('hex');
  const pics = handedOver(pictures, w, h);
  const all = pics.map(({ dots }, n) => [nameOf(names, n), print(dots)]);
  const draw = play(w, h, pics);
  for (const [t, win] of [
    [1],
    [7.3],
    [21.6],
    ...Array.from({ length: 13 }, (_, n) => [30 + n * 0.3, 0.1 + n * 0.3]),
  ])
    // prettier-ignore
    draw(
      {
        // (what it draws is noted, in place of a canvas)
        putImageData: ({ data }) =>
          all.push([`${t.toFixed(1)} s${win ? `, ${win.toFixed(1)} s into a win` : ''}`, print(data)]),
      },
      t,
      win ?? null
    );
  return all;
}

/** Play a theme in a window of this size for a while, with a win now and then, and say how much changes from one picture to the next: usually, where it's most, and as its wins begin and end. */
function findJumps([pictures, play], name, size) {
  const [w, h] = dotsIn(size);
  const draw = play(w, h, handedOver(pictures, w, h));
  const wins = [20, 46.5, 75.2]; // when they begin: in the middle of whatever is going on
  const changes = []; // [when, how far into a win, how much of the picture (%)]
  let was = null;
  for (let t = 1; t < 110;) {
    const began = wins.find((at) => t >= at && t < at + 4);
    const win = began == null ? null : t - began;
    draw(
      {
        /** Compare it with the one before. */
        putImageData({ data }) {
          const now = data.slice();
          let n = 0;
          for (let k = 0; was && k < now.length; k += 4)
            if (Math.abs(now[k] - was[k]) + Math.abs(now[k + 1] - was[k + 1]) + Math.abs(now[k + 2] - was[k + 2]) > 150) n++; // prettier-ignore
          if (was) changes.push([t, win, (n / (w * h)) * 100]);
          was = now;
        },
      },
      t,
      win
    );
    t += win == null ? 1 / 12 : 1 / 24;
  }
  /** Changes in words, the largest first. */
  const words = (list) => list.sort(([, , a], [, , b]) => b - a).slice(0, 4).map(([t, win, n]) => `${n.toFixed(1)}% at ${t.toFixed(2)} s${win == null ? '' : ` (${win.toFixed(2)} s into a win)`}`).join(', '); // prettier-ignore
  // (the first picture of a win, and the first one after it, are where it may jump)
  const ends = changes.filter(([, win], n) => (win == null) !== ((changes[n - 1]?.[1] ?? null) == null));
  const calm = changes.filter(([, win]) => win == null).map(([, , n]) => n).sort((a, b) => a - b); // prettier-ignore
  console.log(`${name} ${size}: usually ${calm[calm.length >> 1].toFixed(1)}%\n  most while it's calm: ${words(changes.filter(([, win]) => win == null))}\n  as a win begins or ends: ${words(ends)}`); // prettier-ignore
}

const chosen = themes.length ? themes : Object.keys(SCENES);
if (against) {
  const old = fs.mkdtempSync(path.join(os.tmpdir(), 'painted-'));
  const root = path.resolve(new URL('../..', import.meta.url).pathname);
  fs.writeFileSync(path.join(old, 'js.tar'), execFileSync('git', ['archive', against, 'js'], { cwd: root, maxBuffer: 1e9 })); // prettier-ignore
  execSync('tar xf js.tar', { cwd: old });
  fs.writeFileSync(path.join(old, 'package.json'), '{ "type": "module" }');
  const before = await scenesIn(`file://${old}/js/`);
  let wrong = 0;
  for (const theme of chosen) {
    if (!before[theme]) console.log(`${theme}: isn't in ${against}`);
    else
      for (const size of sizes.length ? sizes : ['412x883', '1280x800', '740x360']) {
        const was = prints(before[theme], size);
        const other = prints(SCENES[theme], size).filter(([, dots], n) => dots !== was[n][1]);
        console.log(`${theme} ${size}: ${other.length} of ${was.length} pictures are different${other.length ? `: ${other.map(([name]) => name).join('; ')}` : ''}`); // prettier-ignore
        wrong += other.length;
      }
  }
  fs.rmSync(old, { recursive: true });
  process.exitCode = wrong ? 1 : 0;
} else if (jumps) {
  for (const theme of chosen)
    for (const size of sizes.length ? sizes : ['412x883', '1280x800']) findJumps(SCENES[theme], theme, size);
} else
  for (const theme of chosen)
    for (const size of sizes.length ? sizes : ['412x883', '1280x800', '1920x1080', '2560x1440'])
      measure(theme, size);
