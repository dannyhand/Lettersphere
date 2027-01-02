#!/usr/bin/env node
// A painted scene while it's still being made, without a browser and without having it in the game first: runs the
// function that paints it, at the sizes you ask for, and puts what comes out side by side in one .png. That takes a
// second or so, where opening the game takes ten.
//
//   node tools/claude/draft.mjs js/tea-hills.js teaPictures 138x295 427x267 --times 4 --out /tmp/tea.png
//
//   the sizes    what the function is called with. Scenes in pixel art want them in their own dots: 138x295 is a phone
//                of 412x883 px, and 427x267 a window of 1280x800
//   --times N    makes the pictures that many times bigger, in squares (1)
//   --which N    which of the pictures it gives (0: the first)
//   --part x,y,w,h   only that part of each, in its dots: for a close look at something, with a high --times
//
// The function gives pictures, { w, h, dots } each (red, green, blue, 255 for each dot), as those in js/painting.js do.
// For a scene that's finished, painted.mjs says what it costs too, and shows it at any moment.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { png } from './png.mjs';

// (the one thing of a browser that the game's painting files ask for)
globalThis.ImageData ??= class {
  /** An empty picture w by h dots. */
  constructor(w, h) {
    this.data = new Uint8ClampedArray(w * h * 4);
  }
};

const args = process.argv.slice(2);
/** Take an option with its value out of the arguments. */
const option = (name, standard) => (args.includes(name) ? args.splice(args.indexOf(name), 2)[1] : standard);
const times = Number(option('--times', 1));
const which = Number(option('--which', 0));
const out = option('--out', '/tmp/draft.png');
const part = option('--part')?.split(',').map(Number);
const [file, name, ...sizes] = args;
if (!file || !name || !sizes.length) {
  console.log('node tools/claude/draft.mjs FILE FUNCTION SIZE... (how to use it is at the top of this file)');
  process.exit(1);
}

const paint = (await import(pathToFileURL(path.resolve(file)).href))[name];
// (the picture at each size, and which part of it to show)
const pictures = sizes.map((size) => {
  const [w, h] = size.split('x').map(Number);
  const from = performance.now();
  const picture = [...paint(w, h)][which];
  console.log(`${size}: ${Math.round(performance.now() - from)} ms, ${picture.w} x ${picture.h} dots`);
  const [x, y, pw, ph] = part ?? [0, 0, picture.w, picture.h];
  return { ...picture, x, y, pw, ph };
});
const GAP = 12;
const PINK = [255, 0, 255]; // (between them: nothing in a scene has that colour)
const wide = pictures.reduce((sum, p) => sum + p.pw * times + GAP, -GAP);
const tall = Math.max(...pictures.map((p) => p.ph * times));
// (where each begins, from left to right)
let x0 = 0;
for (const p of pictures) {
  p.from = x0;
  x0 += p.pw * times + GAP;
}
fs.writeFileSync(
  out,
  // (the colour at a spot of the sheet: whose picture it's in, and which dot of that)
  png(wide, tall, (x, y) => {
    const p = pictures.findLast((q) => x >= q.from);
    const [i, j] = [Math.floor((x - p.from) / times) + p.x, Math.floor(y / times) + p.y];
    if (i >= p.x + p.pw || j >= p.y + p.ph || i >= p.w || j >= p.h) return PINK;
    const k = (j * p.w + i) * 4;
    return [p.dots[k], p.dots[k + 1], p.dots[k + 2]];
  })
);
console.log(out);
