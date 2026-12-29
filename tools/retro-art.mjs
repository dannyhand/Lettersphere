// Makes the small pictures in Castle's and Treasure's stylesheet
// (css/themes-retro.css) and writes them into it, between its two "retro-art"
// marks. For each theme, in its own stone:
//
//   --rt-wheel   the round slab the letters lie on, its rim cut in 24 sides
//   --rt-disc    the round buttons
//   --rt-pick    a picked letter
//
// and for both, --rt-gold (the hint and rocket buttons), --rt-grain (a tile of
// light and dark specks, laid over a colour to look like stone) and --rt-ring (a
// lit tube along the wheel's rim, for the Neon Everywhere perk).
//
//   node tools/retro-art.mjs           write them
//   node tools/retro-art.mjs --check   only say whether they're up to date
//
// Each is a PNG of at most 16 colours, a few dozen dots across, that the
// stylesheet shows bigger with its dots sharp.

import { readFileSync, writeFileSync } from 'node:fs';
import { deflateSync, crc32 } from 'node:zlib';

const CSS = new URL('../css/themes-retro.css', import.meta.url);
const [START, END] = ['/* retro-art: start */', '/* retro-art: end */'];

/** Random numbers from a seed (0 to 1). */
function seeded(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** "#rrggbb" as [r, g, b], each times k. */
const rgb = (hex, k = 1) =>
  [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k))));

/**
 * A PNG file, w x h dots: colour(x, y) gives each dot's [r, g, b, opacity (255
 * if left out)], or null for nothing there.
 */
function png(w, h, colour) {
  const palette = [[0, 0, 0, 0]]; // (colour 0: nothing there)
  const rows = [];
  for (let y = 0; y < h; y++) {
    const row = Buffer.alloc(1 + Math.ceil(w / 2)); // (4 bits a dot; the first byte: no filter)
    for (let x = 0; x < w; x++) {
      const [r, g, b, a = 255] = colour(x, y) || [0, 0, 0, 0];
      let i = a ? palette.findIndex((c) => c[3] && c[0] === r && c[1] === g && c[2] === b && c[3] === a) : 0;
      if (i < 0) i = palette.push([r, g, b, a]) - 1;
      row[1 + (x >> 1)] |= x % 2 ? i : i << 4;
    }
    rows.push(row);
  }
  if (palette.length > 16) throw new Error(`${palette.length} colours: 16 at most`);
  // one part of the file: its length, name, contents and checksum
  const part = (name, data) => {
    const body = Buffer.concat([Buffer.from(name), data]);
    const [size, sum] = [Buffer.alloc(4), Buffer.alloc(4)];
    size.writeUInt32BE(data.length);
    sum.writeUInt32BE(crc32(body));
    return Buffer.concat([size, body, sum]);
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0);
  head.writeUInt32BE(h, 4);
  head[8] = 4; // bits a dot
  head[9] = 3; // colours by number
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    part('IHDR', head),
    part('PLTE', Buffer.from(palette.flatMap((c) => c.slice(0, 3)))),
    part('tRNS', Buffer.from(palette.map((c) => c[3]))),
    part('IDAT', deflateSync(Buffer.concat(rows), { level: 9 })),
    part('IEND', Buffer.alloc(0)),
  ]);
}

/** Specks that repeat without a seam: soft patches, with a few chips on top. n: how many dots a side. */
function grain(n = 32) {
  const r = seeded(4);
  const base = Array.from({ length: n * n }, r);
  const chip = Array.from({ length: n * n }, r);
  return png(n, n, (x, y) => {
    let sum = 0;
    for (const dy of [-1, 0, 1])
      for (const dx of [-1, 0, 1]) sum += base[((y + dy + n) % n) * n + ((x + dx + n) % n)];
    const v = (sum / 9 - 0.5) * 2.2 + (chip[y * n + x] - 0.5) * 0.7;
    const step = Math.max(-3, Math.min(3, Math.round(v * 4)));
    if (!step) return null;
    return step > 0 ? [255, 246, 226, step * 7] : [0, 0, 0, -step * 11];
  });
}

/** For a dot of the wheel: the way its side of the rim faces, and how far out it is, measured square to that side. */
function fromMiddle(x, y, mid, sides) {
  const [dx, dy] = [x - mid, y - mid];
  const a = (Math.round(Math.atan2(dy, dx) / ((2 * Math.PI) / sides)) * 2 * Math.PI) / sides;
  return [a, dx * Math.cos(a) + dy * Math.sin(a)];
}

/**
 * The wheel, `n` dots across: a slab with a cut rim (`sides` sides), lit from the top left. line,
 * rim, face: its colours. (Its grain is laid over it by the stylesheet.)
 */
function wheel({ line, rim, face }, n = 96, sides = 24) {
  const mid = (n - 1) / 2;
  return png(n, n, (x, y) => {
    const [a, d] = fromMiddle(x, y, mid, sides);
    const light = -(Math.cos(a) * 0.6 + Math.sin(a) * 0.8);
    if (d > mid) return null;
    if (d > mid - 1.4) return rgb(line);
    if (d > mid - 7) return rgb(rim, 1 + 0.42 * (Math.round(light * 5) / 5));
    if (d > mid - 8.6) return rgb(line, 1.3);
    return rgb(face, d > mid - 10.4 ? 0.86 : 1);
  });
}

/**
 * A lit tube lying along the middle of the wheel's rim, and its light on the stone either side.
 * (No further in: the letters come up to the rim, and they're the same yellow.) n: how many dots a
 * side; sides: how many the wheel has.
 */
function ring(n = 96, sides = 24) {
  const mid = (n - 1) / 2;
  // (a dot's colour: the less light, the further it is from the middle of the tube)
  return png(n, n, (x, y) => {
    const [, d] = fromMiddle(x, y, mid, sides);
    const off = Math.abs(d - (mid - 4.2)); // (where the middle of the rim is)
    if (off < 0.8) return [255, 246, 170];
    if (off < 1.8) return [255, 196, 60, 150];
    return off < 3 ? [255, 176, 40, 70] : null;
  });
}

/**
 * A round button: a dark edge, and a rim lit from the top left. hex, edge: its colour and its
 * edge's; n: how many dots a side.
 */
function disc(hex, edge, n = 24) {
  const mid = (n - 1) / 2;
  return png(n, n, (x, y) => {
    const [dx, dy] = [x - mid, y - mid];
    const d = Math.hypot(dx, dy);
    if (d > mid + 0.35) return null;
    if (d > mid - 0.75) return rgb(edge);
    const light = Math.round((-(dx + dy) / (n * 0.7)) * 5) / 5;
    return rgb(hex, 1 + (d > mid - 2.7 ? 0.55 * light : 0));
  });
}

/** A picture as a line of the stylesheet. */
const line = (name, file) => `  ${name}: url('data:image/png;base64,${file.toString('base64')}');`;
/** The pictures of one theme, in its own stone. */
const theme = (id, stone) => `:root[data-theme='${id}'] {
${line('--rt-wheel', wheel(stone))}
${line('--rt-disc', disc(stone.disc, stone.line))}
${line('--rt-pick', disc(stone.pick, stone.line))}
}`;
const art = `:root:is([data-theme='castle'], [data-theme='treasure']) {
${line('--rt-grain', grain())}
${line('--rt-gold', disc('#e2a52c', '#3a2408'))}
${line('--rt-ring', ring())}
}
${theme('castle', { line: '#12161d', rim: '#7f8894', face: '#4b5563', disc: '#566273', pick: '#2f62b4' })}
${theme('treasure', { line: '#17110b', rim: '#8a7658', face: '#55483a', disc: '#5f503d', pick: '#a8432a' })}`;
const css = readFileSync(CSS, 'utf8');
const [from, to] = [css.indexOf(START), css.indexOf(END)];
if (from < 0 || to < 0) throw new Error(`css/themes-retro.css has lost its marks (${START} ... ${END})`);
const made = `${css.slice(0, from + START.length)}\n${art}\n${css.slice(to)}`;
if (process.argv.includes('--check')) {
  console.log(made === css ? 'Up to date.' : 'Out of date: run node tools/retro-art.mjs');
  process.exitCode = made === css ? 0 : 1;
} else {
  writeFileSync(CSS, made);
  console.log(`Written: ${(art.length / 1024).toFixed(1)} KB`);
}
