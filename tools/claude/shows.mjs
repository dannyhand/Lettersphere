#!/usr/bin/env node
// The painted things of a theme's Gallery page (its recipe's SHOWS: see make-gallery-theme.mjs), each as it is and then at a few
// moments of its own win, a row for each, in one .png; and what each costs. Without a browser, so it takes a second or two: for
// while a recipe is being written, and to see whether a thing's win has a flaw. One that goes wrong gets a ✗ with the reason (on
// the page that only looks like something that never comes).
//
//   node tools/claude/shows.mjs frosted-window                      every thing
//   node tools/claude/shows.mjs frosted-window cardinal,fir         these (the names in SHOWS)
//   node tools/claude/shows.mjs tea-hills --moments 0.5,1,1.5,2 --at 3 --out /tmp/tea.png
//
//   --moments   seconds into the win (0.3,0.8,1.3,1.8,2.3,2.8,3.3,3.8)
//   --at        seconds since it began to be shown, for the first picture (1)
//   --wide      as wide tiles, twice as wide as they're high (square without it)
//   --dots      how many dots high each is (56)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { png } from './png.mjs';

const args = process.argv.slice(2);
/** Take an option with its value out of the arguments. */
const option = (name, standard) => (args.includes(name) ? args.splice(args.indexOf(name), 2)[1] : standard);
const moments = option('--moments', '0.3,0.8,1.3,1.8,2.3,2.8,3.3,3.8').split(',').map(Number);
const at = Number(option('--at', 1));
const out = option('--out', '/tmp/shows.png');
const high = Number(option('--dots', 56));
const wide = args.includes('--wide') ? args.splice(args.indexOf('--wide'), 1).length : 0;
const [theme, only] = args;
if (!theme) {
  console.log('node tools/claude/shows.mjs THEME [NAME,NAME...] (how to use it is at the top of this file)');
  process.exit(1);
}

// (what the theme's file asks a browser for while it's only painting)
globalThis.ImageData ??= class {
  /** A picture: empty, or of these dots. */
  constructor(...given) {
    const dots = typeof given[0] === 'object' ? given.shift() : null;
    [this.width, this.height] = given;
    this.data = dots ?? new Uint8ClampedArray(this.width * this.height * 4);
  }
};

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const source = fs.readFileSync(path.join(root, 'gallery', 'themes', `${theme}.js`), 'utf8');
const copy = path.join(fs.mkdtempSync('/tmp/shows-'), 'theme.mjs');
fs.writeFileSync(copy, `${source}\nexport { SHOWS as shows };\n`);
const { shows } = await import(pathToFileURL(copy).href);
fs.rmSync(path.dirname(copy), { recursive: true });

const [w, h] = [high * (wide ? 2 : 1), high];
const gap = 3;
const rows = [];
for (const name of only ? only.split(',') : Object.keys(shows)) {
  if (!shows[name]) {
    console.log(`There's no "${name}". There are: ${Object.keys(shows).join(', ')}`);
    process.exit(1);
  }
  try {
    const began = performance.now();
    const pics = shows[name].paint ? [...shows[name].paint(w, h, { W: w * 3, H: h * 3, dot: 3 })] : [];
    const painting = performance.now() - began;
    const draw = shows[name].play(w, h, pics);
    let shot = null;
    const ctx = {
      /** Keep what it puts on its canvas. */
      putImageData: (paper, x, y) => (shot = { dots: paper.data.slice(), from: -y, across: paper.width }),
    };
    // (as it is, and then at each of those moments of its win)
    const row = [null, ...moments].map((win) => {
      draw(ctx, at + (win ?? 0), win);
      return shot;
    });
    /** What one picture of it takes, in ms, over 48 of them: as it is, or all through its win. */
    const each = (win) => {
      const from = performance.now();
      for (let n = 0; n < 48; n++) draw(ctx, 2 + n / 12, win ? n / 12 : null);
      return ((performance.now() - from) / 48).toFixed(2);
    };
    console.log(
      `✓ ${name}: painting ${painting.toFixed(0)} ms, a picture ${each(false)} ms, in its win ${each(true)}`
    );
    rows.push(row);
  } catch (error) {
    console.log(`✗ ${name}: ${error.stack.split('\n').slice(0, 3).join(' | ')}`);
    process.exitCode = 1;
  }
}
if (!rows.length) process.exit();
const [W, H] = [(w + gap) * (moments.length + 1), (h + gap) * rows.length];
const times = Math.max(1, Math.floor(2200 / W));
const PAPER = [176, 198, 236];
/** The colour of a dot of the whole sheet. */
const dotAt = (x, y) => {
  const [i, j] = [x % (w + gap), y % (h + gap)];
  const shot = rows[Math.floor(y / (h + gap))][Math.floor(x / (w + gap))];
  if (i >= w || j >= h) return [40, 36, 48];
  const k = ((j + shot.from) * shot.across + i) * 4;
  const a = shot.dots[k + 3] / 255;
  return [0, 1, 2].map((c) => Math.round(PAPER[c] + (shot.dots[k + c] - PAPER[c]) * a));
};
fs.writeFileSync(
  out,
  png(W * times, H * times, (x, y) => dotAt(Math.floor(x / times), Math.floor(y / times)))
);
console.log(out);
