// Small helpers for drawing with SVG, as text: what the pets wear and ride
// (js/pet-wear.js) and the props of their tricks (js/pet-tricks.js).
//
// Colours are always written as #rrggbb or #rgb: js/pet-colours.js finds them
// that way and swaps them on the themes that have only a few colours. An id
// starts with "~", which becomes a different number for each copy on the page
// (js/pet-show.js).

/** A number short enough for a small file. */
export const n2 = (v) => String(Math.round(v * 100) / 100);

/** A filled shape from a path. `more`: extra attributes, as text (all of these take it). */
export const shape = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;

/** A line along a path, with round ends and corners. `more`: any other attributes (as in the shapes below). */
export const line = (d, colour, width, more = '') =>
  `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${n2(width)}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;

/** An oval: its middle, and half its width and height. more: more attributes for it. */
export const oval = (x, y, rx, ry, fill, more = '') =>
  `<ellipse cx="${n2(x)}" cy="${n2(y)}" rx="${n2(rx)}" ry="${n2(ry)}" fill="${fill}" ${more}/>`;

/** A circle. more: more attributes for it. */
export const dot = (x, y, r, fill, more = '') =>
  `<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(r)}" fill="${fill}" ${more}/>`;

/** A rectangle with corners rounded by `r`. more: more attributes for it. */
export const box = (x, y, w, h, r, fill, more = '') =>
  `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" rx="${n2(r)}" fill="${fill}" ${more}/>`;

/** `inside`, moved to (x, y), turned by `turn` degrees and `size` times as big. */
export const put = (x, y, turn, size, ...inside) =>
  `<g transform="translate(${n2(x)} ${n2(y)}) rotate(${n2(turn)}) scale(${size})">${inside.join('')}</g>`;

/** A named, movable group that turns about (x, y): js/pet-moves.js moves it by name. */
export const part = (name, x, y, ...inside) =>
  `<g class="p-${name}" style="transform-origin:${n2(x)}px ${n2(y)}px">${inside.join('')}</g>`;
/** The same, hidden until a move shows it. */
export const prop = (name, x, y, ...inside) =>
  `<g class="p-${name}" style="transform-origin:${n2(x)}px ${n2(y)}px;opacity:0">${inside.join('')}</g>`;

/** The path of a star round (x, y): `n` points reaching out to `r`, and in to `inner` of that. */
export function starPath(x, y, r, inner = 0.5, n = 5) {
  const out = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (i * Math.PI) / n - Math.PI / 2;
    const d = i % 2 ? r * inner : r;
    out.push(`${n2(x + Math.cos(a) * d)} ${n2(y + Math.sin(a) * d)}`);
  }
  return `M${out.join('L')}Z`;
}

/** The path of a heart round (x, y), about 2 × `r` wide. */
export const heartPath = (x, y, r) =>
  `M${n2(x)} ${n2(y + r)}C${n2(x - r * 1.7)} ${n2(y - r * 0.1)} ${n2(x - r)} ${n2(y - r * 1.15)} ${n2(x)} ${n2(y - r * 0.35)}` +
  `C${n2(x + r)} ${n2(y - r * 1.15)} ${n2(x + r * 1.7)} ${n2(y - r * 0.1)} ${n2(x)} ${n2(y + r)}Z`;
