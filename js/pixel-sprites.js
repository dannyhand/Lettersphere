// Cut-out pictures for the scenes in pixel art: things that float or sail, and so are painted by themselves and put on the
// scene where they are at the moment. Sky Harbor's islands and airships are, and After Hours' floats.
//
// A cut-out is { w, h, dots, x, y }: a picture that's only as large as what's on it, and where its corner was on the scene it was
// painted for. Where its dots have no alpha, nothing is. The first half is for the painter's thread, the rest for the game's own; nothing
// here may use the page.
import { clamp, grain } from './pixel-paint.js';

/** What's been painted on a plate (see js/pixel-paint.js), cut out: a cut-out for each of its pictures. nothing: null. */
export function cutOut(s) {
  const map = s.pictures.at(-1).dots;
  let [i0, i1, j0, j1] = [s.w, -1, s.h, -1];
  for (let j = 0, k = 3; j < s.h; j++)
    for (let i = 0; i < s.w; i++, k += 4) {
      if (!map[k]) continue;
      [i0, i1] = [Math.min(i0, i), Math.max(i1, i)];
      [j0, j1] = [Math.min(j0, j), Math.max(j1, j)];
    }
  if (i1 < 0) [i0, i1, j0, j1] = [0, 0, 0, 0];
  const [w, h] = [i1 - i0 + 1, j1 - j0 + 1];
  // (the same piece of each of its pictures)
  return s.pictures.slice(0, -1).map(({ dots }) => {
    const cut = new Uint8ClampedArray(w * h * 4);
    for (let j = 0; j < h; j++) {
      const from = ((j + j0) * s.w + i0) * 4;
      cut.set(dots.subarray(from, from + w * 4), j * w * 4);
    }
    return { w, h, dots: cut, x: i0, y: j0 };
  });
}

// ---------------- putting them on a picture ----------------

/** A cut-out made ready to be put on pictures often: its dots as whole numbers, and where on each row there are any. lit: the same thing with its lights on (or left out). */
export function ready(pic, lit = pic) {
  const [now, bright] = [pic, lit].map(
    ({ dots }) => new Uint32Array(dots.buffer, dots.byteOffset, dots.length / 4)
  );
  const runs = []; // [row, from, to] of each row of dots without a gap
  for (let j = 0; j < pic.h; j++)
    for (let i = 0; i < pic.w; i++) {
      if (!now[j * pic.w + i]) continue;
      const from = i;
      while (i < pic.w && now[j * pic.w + i]) i++;
      runs.push([j, from, i]);
    }
  return { ...pic, now, bright, runs };
}
/**
 * Put one on a picture w by h dots (all: its dots as whole numbers), (aside, down) dots from where it was painted. on: how far its lights
 * are on (0 to 1): more and more of its dots are lit ones. there: how much of it is there (0 to 1), for something that comes or goes.
 */
export function putOn(all, w, h, it, aside, down, on = 0, there = 1) {
  if (there <= 0) return;
  const [x, y] = [it.x + aside, it.y + down];
  const { now, bright } = it;
  for (const [j, from, to] of it.runs) {
    const row = y + j;
    if (row < 0 || row >= h) continue;
    const i0 = Math.max(from, -x);
    const i1 = Math.min(to, w - x);
    if (i1 <= i0) continue;
    const own = j * it.w;
    const to0 = row * w + x;
    if (there >= 1 && (on <= 0 || on >= 1)) {
      const all2 = on <= 0 ? now : bright;
      for (let i = i0; i < i1; i++) all[to0 + i] = all2[own + i];
    } else
      for (let i = i0; i < i1; i++) {
        const g = grain(i, j);
        if (1 - g < there || there >= 1) all[to0 + i] = (g < on ? bright : now)[own + i];
      }
  }
}
/** A colour as one whole number, as the pictures above have them. */
export const whole = ([r, g, b]) =>
  ((255 << 24) | (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
/** Lay a soft round light over a picture (see `picture` in js/pixel-paint.js): its middle at (x, y), q dots across (half), a: how strong it is there. */
export function halo(pic, x, y, q, colour, a, z = 0) {
  for (let j = Math.max(0, Math.floor(y - q)); j <= Math.min(pic.h - 1, y + q); j++)
    for (let i = Math.max(0, Math.floor(x - q)); i <= Math.min(pic.w - 1, x + q); i++) {
      const d = 1 - Math.hypot(i + 0.5 - x, j + 0.5 - y) / q;
      if (d <= 0) continue;
      const s = Math.floor(clamp(d * d * a) * 7 + grain(i, j) * 0.8) / 7;
      if (s) pic.put(i, j, z, colour, s);
    }
}
