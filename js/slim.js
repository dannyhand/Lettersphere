// Makes a scene or a win small enough for a phone's memory, without anyone seeing a difference.
//
// A browser keeps a picture of each part of a page that moves or fades by itself, as sharp as the screen
// is. One as big as the window is 10 MB on a phone, and one that grows to three times its size in a win may
// be 50. An Android app may have 195 MB in all, and when that runs out, parts of the page go missing.
//
// So slim() goes over what was just put on the page, and swaps two kinds of things for a small picture that
// the browser only stretches:
// - Soft lights: a glow, a flash, the sun's flare. There's nothing sharp in them, so 40 x 40 dots will do,
//   a few kB. It finds these by itself. (The browser keeps a bitmap as small as it is if it's at most a
//   quarter of its element's size. Not an SVG or a gradient: those it draws sharp, however large.)
// - Drawings that say so, with `--dots` in their style: those that get very large or fill much of the
//   window, such as Neon's gates of light. They're painted on a canvas, which stays as it is while it grows.
//   `--dots: 2` gives it 2 dots to a px: more for what grows a lot, and fewer where a softer edge doesn't show.
//
// The game (js/backgrounds.js) and the Gallery (gallery/gallery.js) both call it.

/**
 * Swap the soft lights and the drawings that say so in `root` (an element that was just filled) for small
 * pictures. (Not on a computer's ordinary screen: there all of them are a seventh of the size they are on a
 * phone, and there's more memory.)
 */
export function slim(root) {
  if (devicePixelRatio <= 1) return;
  // (all is read first, and then all is written, or the browser would lay out the page again for each)
  const swaps = [];
  const now = performance.now();
  for (const el of root.querySelectorAll('div, i')) {
    const inside = el.firstElementChild;
    const svg = inside?.tagName === 'svg' && inside === el.lastElementChild ? inside : null;
    if (inside && !svg) continue;
    const dots = svg && parseFloat(el.style.getPropertyValue('--dots'));
    if (dots) waiting.push([now + parseFloat(getComputedStyle(el).animationDelay) * 1000, el, svg, dots]);
    else swaps.push(light(el, svg));
  }
  for (const swap of swaps) swap?.();
  // (until it's painted, a drawing takes no memory either)
  for (const [, , svg] of waiting) svg.style.visibility = 'hidden';
  waiting.sort((a, b) => a[0] - b[0]);
  timer ||= setTimeout(paintNext);
}

// The drawings that are still to be painted, the one that's seen first in front: [when that is, its element, its SVG,
// how many dots to a px] each. (One row for all: a win may have its pieces in several places of the scene.)
const waiting = [];
let timer = 0;

/** Paint the drawings that wait, a few ms at a time, so that the page isn't held up by all of them at once. */
function paintNext() {
  const until = performance.now() + 6;
  while (waiting.length && performance.now() < until) {
    const [, el, svg, dots] = waiting.shift();
    if (!el.isConnected) continue;
    const canvas = drawing(el, svg, dots);
    if (canvas) svg.replaceWith(canvas);
    else svg.style.visibility = '';
  }
  timer = waiting.length ? setTimeout(paintNext) : 0;
}

// ---------------- soft lights ----------------

const MOST = [40, 64]; // the largest a picture gets, in dots across and down: the second if it's too sharp for the first
const SMALLER = 5; // each dot of it is at least this many px of the page
const WORTH = 130 * 130; // (a light with fewer px than this takes little as it is)
const STEEP = 0.25; // a colour that changes more than this from one dot to the next (1: from nothing to white) isn't soft

/**
 * If an element is a soft light, give what makes it small, else null. That's a layer of its own, with only plain
 * gradients for its background, or an SVG with only rounds of light in it.
 */
function light(el, svg) {
  const [w, h] = [el.offsetWidth, el.offsetHeight];
  if (w * h < WORTH) return null;
  const look = getComputedStyle(el);
  if (look.animationName === 'none' && !/transform|opacity/.test(look.willChange)) return null;
  const background = svg ? roundsIn(svg, w, h) : isPlain(look) && look.backgroundImage;
  const picture = background && pictureOf(background, w, h, !svg && look.borderTopLeftRadius === '50%');
  if (!picture) return null;
  // (the swap)
  return () => {
    svg?.remove();
    el.style.background = `url(${picture}) 0 0 / 100% 100% no-repeat`;
    el.style.borderRadius = 0; // (with rounded corners the browser draws it sharp again)
  };
}

/** Is there nothing to see of an element but its gradients, or is it a circle of them? look: its computed style. */
const isPlain = (look) =>
  /^(radial|linear)-gradient/.test(look.backgroundImage) &&
  /^(rgba\(0, 0, 0, 0\)|transparent)$/.test(look.backgroundColor) &&
  /^(auto(, )?)+$/.test(look.backgroundSize) &&
  look.borderTopWidth === '0px' &&
  look.borderLeftWidth === '0px' &&
  /^(0px|50%)$/.test(look.borderTopLeftRadius) &&
  look.boxShadow === 'none' &&
  look.filter === 'none' &&
  (look.maskImage ?? 'none') === 'none' &&
  look.clipPath === 'none';

/**
 * An SVG of `w` x `h` px as a CSS background, if it has nothing in it but rounds of light: circles and ellipses that
 * fade out to their edges, wholly inside it. Else null.
 */
function roundsIn(svg, w, h) {
  const view = svg.viewBox.baseVal;
  const shapes = [...svg.children];
  const px = view && w / view.width;
  // (not when it's stretched, nor when there are so many that they must be small)
  if (!shapes.length || shapes.length > 12 || !(Math.abs(px * view.height - h) < 2)) return null;
  const rounds = [];
  for (const shape of shapes) {
    if (!/^(circle|ellipse)$/.test(shape.tagName) || shape.hasAttribute('transform')) return null;
    const { fill, fillOpacity, stroke, opacity } = getComputedStyle(shape);
    const from = stroke === 'none' && opacity === '1' ? gradientOf(fill, shape) : null;
    if (from?.kind !== 'radial' || !from.fits || from.at.some((n) => n !== 0.5)) return null;
    if (from.stops.at(-1)[1][3] > 0.01) return null;
    const [cx, cy, r, rx, ry] = ['cx', 'cy', 'r', 'rx', 'ry'].map((name) => +shape.getAttribute(name) * px);
    const [x, y, a, b] = [cx - view.x * px, cy - view.y * px, rx || r, ry || r];
    if (x - a < -1 || y - b < -1 || x + a > w + 1 || y + b > h + 1) return null;
    const stops = from.stops.map(([at, c]) => `${inCss(c, fillOpacity)} ${at * 100}%`);
    // (the last one drawn is on top, and that's the first one of a CSS background)
    rounds.unshift(`radial-gradient(${a}px ${b}px at ${x}px ${y}px, ${stops})`);
  }
  return rounds.join(', ');
}

/** A colour ([red, green, blue, alpha], each from 0 to 1) the way CSS writes it. o: how opaque it is besides. */
const inCss = ([red, green, blue, alpha], o = 1) =>
  `rgba(${Math.round(red * 255)}, ${Math.round(green * 255)}, ${Math.round(blue * 255)}, ${alpha * o})`;

// The pictures made so far (many of a win's lights are the same ones), by gradient and shape.
const made = new Map();

/**
 * A small picture of a CSS background of gradients for a box of `w` x `h` px, as a data: address. Null if
 * there's something in it that this doesn't know, or that's too sharp for a small picture. round: the box is
 * a circle (border-radius: 50%).
 */
function pictureOf(background, w, h, round) {
  // (the same light in another size is the same picture, unless something in it is given in px)
  const size = /\dpx/.test(background) ? [w, h] : (w / h).toFixed(2);
  const key = `${background} ${round} ${size} ${[w, h].map((side) => Math.min(side / SMALLER, MOST[1]) | 0)}`;
  if (made.has(key)) return made.get(key);
  const layers = split(background).map((one) => gradient(one, w, h));
  let picture = null;
  if (layers.every(Boolean) && (!round || layers.every((one) => fadesOut(one, w, h))))
    for (const most of MOST) {
      const [across, down] = [w, h].map((side) => Math.max(8, Math.min(most, Math.floor(side / SMALLER))));
      if (!layers.every((one) => isSoft(one, Math.min(across / w, down / h)))) continue;
      picture = png(across, down, paint(layers, across, down, w, h));
      break;
    }
  if (made.size > 200) made.clear();
  made.set(key, picture);
  return picture;
}

/** The parts of a CSS value between its commas (or another mark), but not those inside brackets. */
function split(text, mark = ',') {
  const parts = [''];
  let depth = 0;
  for (const c of text) {
    if (c === '(') depth++;
    if (c === ')') depth--;
    if (c === mark && !depth) parts.push('');
    else parts[parts.length - 1] += c;
  }
  return parts.map((part) => part.trim()).filter(Boolean);
}

/** A length in px: `text` is in px or %, of `whole` (or both: `calc(50% + 20px)`). NaN for anything else. */
function px(text, whole) {
  const [, part, sign, more] = /^calc\((-?[\d.]+%) ([+-]) ([\d.]+px)\)$/.exec(text) ?? [];
  if (part) return px(part, whole) + (sign === '-' ? -1 : 1) * px(more, whole);
  if (/^-?[\d.]+%$/.test(text)) return (parseFloat(text) / 100) * whole;
  return /^-?[\d.]+(px)?$/.test(text) ? parseFloat(text) : NaN;
}

/** A computed colour as [red, green, blue, alpha], each from 0 to 1; null if it's written another way. (`color(srgb ...)` is what a mix of two gives.) */
function colour(text) {
  const [, kind, inside] = /^(rgba?|color)\((.*)\)$/.exec(text) ?? [];
  if (!kind || (kind === 'color' && !inside.startsWith('srgb '))) return null;
  const n = inside
    .replace('srgb ', '')
    .split(/[\s,/]+/)
    .map(Number);
  if (n.length < 3 || n.some(Number.isNaN)) return null;
  const whole = kind === 'color' ? 1 : 255;
  return [n[0] / whole, n[1] / whole, n[2] / whole, n[3] ?? 1];
}

/**
 * One CSS gradient in a box of `w` x `h` px, as { at(x, y): how far along it that place is, long: its length in
 * px, stops: [how far, colour] }. Null if it's one of the rarer kinds.
 */
function gradient(text, w, h) {
  const [, kind, inside] = /^(radial|linear)-gradient\((.*)\)$/s.exec(text) ?? [];
  if (!kind) return null;
  const parts = split(inside);
  const shape = colour(split(parts[0], ' ')[0]) ? '' : parts.shift();
  const way = kind === 'radial' ? radial(shape, w, h) : linear(shape, w, h);
  if (!way) return null;
  const stops = [];
  for (const part of parts) {
    const [first, ...places] = split(part, ' ');
    const c = colour(first);
    if (!c) return null;
    for (const place of places.length ? places : [null])
      stops.push([place === null ? null : px(place, way.long) / way.long, c]);
  }
  if (stops.length < 2 || stops.some(([at]) => Number.isNaN(at))) return null;
  spread(stops);
  // (CSS mixes the colours in Oklab as soon as one of them isn't a plain rgb())
  return { ...way, stops, oklab: parts.some((part) => part.startsWith('color(')) };
}

/** Give the stops without a place theirs: evenly between their neighbours. And none comes before the one it follows. */
function spread(stops) {
  stops[0][0] ??= 0;
  stops[stops.length - 1][0] ??= 1;
  for (let i = 1; i < stops.length; i++) {
    if (stops[i][0] === null) {
      let j = i;
      while (stops[j][0] === null) j++;
      const from = stops[i - 1][0];
      for (let k = i; k < j; k++) stops[k][0] = from + ((stops[j][0] - from) * (k - i + 1)) / (j - i + 1);
    }
    stops[i][0] = Math.max(stops[i][0], stops[i - 1][0]);
  }
}

/** A linear gradient's way: its angle or side (`to right`), in a box of `w` x `h`. long: its length in px. */
function linear(shape, w, h) {
  const sides = { top: 0, right: 90, bottom: 180, left: 270 };
  const side = /^to (\w+)$/.exec(shape);
  const angle = !shape ? 180 : side ? sides[side[1]] : /^-?[\d.]+deg$/.test(shape) ? parseFloat(shape) : NaN;
  if (!Number.isFinite(angle)) return null;
  const [s, c] = [Math.sin((angle * Math.PI) / 180), Math.cos((angle * Math.PI) / 180)];
  const long = Math.abs(w * s) + Math.abs(h * c);
  // (at: how far along it a place is)
  return { long, at: (x, y) => ((x - w / 2) * s - (y - h / 2) * c) / long + 0.5 };
}

/** A radial gradient's way: its shape, size and place (`circle closest-side at 50% 40%`), in a box of `w` x `h`. long: how far it reaches to the right, in px. */
function radial(shape, w, h) {
  const [size, place = '50% 50%'] = shape.split(/\s*\bat\s+/);
  const [cx, cy] = split(place.replace(/\bcenter\b/g, '50%'), ' ').map((one, i) => px(one, i ? h : w));
  const words = split(size, ' ');
  const given = words.filter((word) => /^[\d.]/.test(word));
  const round = words.includes('circle') || given.length === 1;
  const reach = words.find((word) => /-(side|corner)$/.test(word)) ?? 'farthest-corner';
  const pick = reach.startsWith('closest') ? Math.min : Math.max;
  // how far it is to the sides, both ways
  let [rx, ry] = [pick(Math.abs(cx), Math.abs(w - cx)), pick(Math.abs(cy), Math.abs(h - cy))];
  if (given.length) [rx, ry] = [px(given[0], w), px(given[1] ?? given[0], given[1] ? h : w)];
  else if (round) rx = ry = reach.endsWith('corner') ? Math.hypot(rx, ry) : pick(rx, ry);
  else if (reach.endsWith('corner')) [rx, ry] = [rx * Math.SQRT2, ry * Math.SQRT2];
  if (!(rx > 0 && ry > 0) || ![cx, cy].every(Number.isFinite)) return null;
  // (at: how far out a place is, with 1 at the edge)
  return { long: rx, at: (x, y) => Math.sqrt(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2) };
}

/** Does a gradient change so slowly that a picture with `dots` dots to a px has all there is to see? */
function isSoft({ stops, long }, dots) {
  // (each stop with the one before it)
  return stops.every(([at, c], i) => {
    if (!i) return true;
    const [from, to] = [premultiplied(stops[i - 1][1]), premultiplied(c)];
    const change = Math.max(...to.map((value, n) => Math.abs(value - from[n])));
    return change <= STEEP * Math.max((at - stops[i - 1][0]) * long * dots, 0.02);
  });
}

/** Has a gradient faded out where a circle as big as the box ends? (If it hasn't, one sees that circle's edge.) */
function fadesOut({ at, stops, oklab }, w, h) {
  for (let a = 0; a < Math.PI * 2; a += Math.PI / 12)
    if (colourAt(stops, at((w / 2) * (1 + Math.cos(a)), (h / 2) * (1 + Math.sin(a))), oklab)[3] > 0.01)
      return false;
  return true;
}

/** A colour multiplied by its alpha, which is how CSS mixes two. */
const premultiplied = ([red, green, blue, alpha]) => [red * alpha, green * alpha, blue * alpha, alpha];

/** The colour at `t` of the way along the stops, multiplied by its alpha. oklab: mixed in that, and not in rgb. */
function colourAt(stops, t, oklab) {
  const next = stops.findIndex(([at]) => at > t);
  if (next <= 0) return premultiplied(stops[next ? stops.length - 1 : 0][1]);
  const [a, b] = [stops[next - 1], stops[next]];
  const k = (t - a[0]) / (b[0] - a[0]);
  const [from, to] = [a[1], b[1]].map((c) => premultiplied(oklab ? toOklab(c) : c));
  const mixed = from.map((value, n) => value + (to[n] - value) * k);
  return oklab && mixed[3]
    ? premultiplied(fromOklab(mixed.map((value, n) => (n < 3 ? value / mixed[3] : value))))
    : mixed;
}

/** A colour in Oklab, which goes by how eyes see it: [how light, green to red, blue to yellow, alpha]. (Its numbers are Björn Ottosson's.) */
function toOklab([red, green, blue, alpha]) {
  const [r, g, b] = [red, green, blue].map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
    alpha,
  ];
}

/** And back to [red, green, blue, alpha]. */
function fromOklab([light, a, b, alpha]) {
  const l = (light + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (light - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (light - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((c) => Math.min(Math.max(c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055, 0), 1));
  return [...rgb, alpha];
}

const STEPS = 512; // how many colours are worked out along a gradient (looking them up is much faster)

/** The gradients' dots, the first of them on top: [red, green, blue, alpha] of each (0 to 255), a row at a time. */
function paint(layers, across, down, w, h) {
  // (all the colours along each gradient, worked out ahead)
  const ways = layers.map(({ at, stops, oklab }) => {
    const colours = new Float32Array((STEPS + 1) * 4);
    for (let i = 0; i <= STEPS; i++) colours.set(colourAt(stops, i / STEPS, oklab), i * 4);
    return { at, colours };
  });
  const dots = new Uint8Array(across * down * 4);
  const sum = new Float32Array(4);
  for (let j = 0, i = 0; j < down; j++)
    for (let k = 0; k < across; k++, i += 4) {
      // (a dot is the colour of its middle, but at the edge that of the edge, or a light that fades out
      // right there would leave a faint line around its box)
      const x = k === 0 ? 0 : k === across - 1 ? w : ((k + 0.5) / across) * w;
      const y = j === 0 ? 0 : j === down - 1 ? h : ((j + 0.5) / down) * h;
      sum.fill(0);
      for (const { at, colours } of ways) {
        const from = Math.round(Math.min(Math.max(at(x, y), 0), 1) * STEPS) * 4;
        const left = 1 - sum[3];
        for (let n = 0; n < 4; n++) sum[n] += colours[from + n] * left;
      }
      for (let n = 0; n < 3; n++) dots[i + n] = sum[3] ? Math.round((sum[n] / sum[3]) * 255) : 0;
      dots[i + 3] = Math.round(sum[3] * 255);
    }
  return dots;
}

// ---- writing a PNG ----
// (By hand, and not with a canvas: browsers that guard against fingerprinting hand back other dots than
// were painted on one.)

// What a PNG's check number needs for each byte.
const CHECKS = Uint32Array.from({ length: 256 }, (_, c) => {
  for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
  return c;
});

/** Write one part of a PNG into `file` at `at`: its length, its name, what's in it, and the check number. Gives where it ends. */
function chunk(file, at, name, bytes) {
  const view = new DataView(file.buffer);
  const end = at + 8 + bytes.length;
  view.setUint32(at, bytes.length);
  for (let i = 0; i < 4; i++) file[at + 4 + i] = name.charCodeAt(i);
  file.set(bytes, at + 8);
  let check = ~0;
  for (let i = at + 4; i < end; i++) check = CHECKS[(check ^ file[i]) & 255] ^ (check >>> 8);
  view.setUint32(end, ~check >>> 0);
  return end + 4;
}

/** A picture of `w` x `h` dots as a data: address. (Not pressed together: it's small, and it's never sent.) */
function png(w, h, dots) {
  // all the dots as one block, each row with a 0 in front of it (the dots are as they are)
  const size = h * (w * 4 + 1);
  const packed = new Uint8Array(size + 11);
  packed.set([0x78, 1, 1, size & 255, size >> 8, ~size & 255, (~size >> 8) & 255]);
  for (let j = 0; j < h; j++) packed.set(dots.subarray(j * w * 4, (j + 1) * w * 4), 8 + j * (w * 4 + 1));
  let [a, b] = [1, 0];
  for (let i = 7; i < 7 + size; i++) {
    a = (a + packed[i]) % 65521;
    b = (b + a) % 65521;
  }
  new DataView(packed.buffer).setUint32(7 + size, ((b << 16) | a) >>> 0);
  const file = new Uint8Array(8 + 25 + 12 + packed.length + 12);
  file.set([137, 80, 78, 71, 13, 10, 26, 10]);
  let at = chunk(file, 8, 'IHDR', [0, 0, 0, w, 0, 0, 0, h, 8, 6, 0, 0, 0]);
  at = chunk(file, at, 'IDAT', packed);
  chunk(file, at, 'IEND', []);
  let text = '';
  for (let i = 0; i < file.length; i += 4096) text += String.fromCharCode(...file.subarray(i, i + 4096));
  return `data:image/png;base64,${btoa(text)}`;
}

// ---------------- drawings ----------------

const LIMIT = 8e6; // the most dots a canvas gets (on a phone none needs that many, but a window on a desk can be huge)

/**
 * A canvas to go in the place of a drawing (`svg`, which fills `el`), with `most` dots to a px. That may have
 * paths, polygons, circles, ellipses and boxes in it, in plain colours or a gradient's. With anything else
 * in it, it stays as it is (null).
 */
function drawing(el, svg, most) {
  const view = svg.viewBox.baseVal;
  const shapes = [...svg.querySelectorAll(':not(g, defs, defs *)')].map((one) => lookOf(one, svg));
  if (!view?.width || !shapes.every(Boolean)) return null;
  // its box, with what sticks out of that (an SVG in a scene shows it, and a canvas would cut it off)
  const all = svg.getBBox();
  const edge = Math.max(0, ...shapes.map(({ stroke, line }) => (stroke ? line / 2 : 0)));
  const x = Math.min(view.x, all.x - edge);
  const y = Math.min(view.y, all.y - edge);
  const w = Math.max(view.x + view.width, all.x + all.width + edge) - x;
  const h = Math.max(view.y + view.height, all.y + all.height + edge) - y;
  // how many px, and how many dots, there are to one of the drawing's units
  const px = el.offsetWidth / view.width;
  if (Math.abs(px * view.height - el.offsetHeight) > 2) return null; // (it's stretched)
  const dots = px * Math.min(most, Math.sqrt(LIMIT / (w * px * h * px)));
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(w * dots);
  canvas.height = Math.ceil(h * dots);
  canvas.style.cssText = `position:absolute;left:${(x - view.x) * px}px;top:${(y - view.y) * px}px;width:${w * px}px;height:${h * px}px`;
  // (It's painted on another one, and gets the finished bitmap. The browser copies a canvas that's painted on by
  // itself again for every frame of the page, and with eight of them Sunflower's win went at half its speed.)
  const sheet = window.OffscreenCanvas ? new OffscreenCanvas(canvas.width, canvas.height) : canvas;
  const brush = sheet.getContext('2d');
  if (!brush) return null;
  for (const shape of shapes) {
    const { a, b, c, d, e, f } = shape.place;
    brush.setTransform(dots, 0, 0, dots, -x * dots, -y * dots);
    brush.transform(a, b, c, d, e, f);
    draw(brush, shape);
  }
  if (sheet !== canvas)
    canvas.getContext('bitmaprenderer').transferFromImageBitmap(sheet.transferToImageBitmap());
  return canvas;
}

/**
 * All that's needed to paint a shape of an SVG: { shape, outline, place: where it stands, fill and stroke: a colour or a gradient, or null,
 * and the rest of its look }. Null if it has something that draw() can't do.
 */
function lookOf(shape, svg) {
  const outline = outlineOf(shape);
  const look = getComputedStyle(shape);
  const [fill, stroke] = [look.fill, look.stroke].map((one) =>
    one === 'none' ? null : one.startsWith('url') ? gradientOf(one, shape) : one
  );
  if (!outline || (!fill && look.fill !== 'none') || (stroke?.stops ?? look.stroke.startsWith('url')))
    return null;
  if (look.opacity !== '1' || look.strokeDasharray !== 'none' || look.filter !== 'none') return null;
  const { fillOpacity, fillRule, strokeOpacity, strokeLinecap: cap, strokeLinejoin: join } = look;
  const line = parseFloat(look.strokeWidth);
  return {
    shape,
    outline,
    place: placeOf(shape, svg),
    fill,
    fillOpacity,
    fillRule,
    stroke,
    strokeOpacity,
    line,
    cap,
    join,
  };
}

/** Paint a shape (what lookOf() gives) with a canvas's brush, which is in its units. */
function draw(
  brush,
  { shape, outline, fill, fillOpacity, fillRule, stroke, strokeOpacity, line, cap, join }
) {
  brush.globalAlpha = fillOpacity;
  if (fill?.fits) {
    // (a gradient that's given in parts of the shape's box: that box is filled, as far as the shape goes)
    const { x, y, width, height } = shape.getBBox();
    brush.save();
    brush.clip(outline, fillRule);
    brush.transform(width, 0, 0, height, x, y);
    brush.fillStyle = inkOf(brush, fill);
    brush.fillRect(0, 0, 1, 1);
    brush.restore();
  } else if (fill) {
    brush.fillStyle = fill.stops ? inkOf(brush, fill) : fill;
    brush.fill(outline, fillRule);
  }
  if (!stroke) return;
  brush.globalAlpha = strokeOpacity;
  brush.strokeStyle = stroke;
  brush.lineWidth = line;
  brush.lineCap = cap;
  brush.lineJoin = join;
  brush.stroke(outline);
}

/**
 * The gradient of an SVG that a fill (`url("#name")`) means: { kind: linear or radial, at: its measures, fits: are those in parts
 * of the shape's box?, stops: [how far, colour] each }. Null for what else such a fill can be.
 */
function gradientOf(fill, shape) {
  const [, id] = /^url\("?#(.+?)"?\)/.exec(fill) ?? [];
  const from = id && shape.ownerDocument.getElementById(id);
  const [, kind] = /^(linear|radial)Gradient$/.exec(from?.tagName) ?? [];
  if (!kind || from.hasAttribute('gradientTransform') || from.hasAttribute('fx')) return null;
  const usual = kind === 'linear' ? { x1: 0, y1: 0, x2: 1, y2: 0 } : { cx: 0.5, cy: 0.5, r: 0.5 };
  const at = Object.entries(usual).map(([name, value]) => +(from.getAttribute(name) ?? value));
  // (each of its stops)
  const stops = [...from.children].map((stop) => {
    const { stopColor, stopOpacity } = getComputedStyle(stop);
    const [red, green, blue, alpha] = colour(stopColor) ?? [0, 0, 0, NaN];
    return [stop.offset.baseVal, [red, green, blue, alpha * stopOpacity]];
  });
  if (at.some(Number.isNaN) || stops.length < 2 || stops.some(([, c]) => Number.isNaN(c[3]))) return null;
  return { kind, at, fits: from.getAttribute('gradientUnits') !== 'userSpaceOnUse', stops };
}

/** A gradient (what gradientOf() gives) as a canvas's brush takes it, in the units that brush is in. */
function inkOf(brush, { kind, at: [x, y, a, b], stops }) {
  const ink =
    kind === 'linear' ? brush.createLinearGradient(x, y, a, b) : brush.createRadialGradient(x, y, 0, x, y, a);
  for (const [at, c] of stops) ink.addColorStop(at, inCss(c));
  return ink;
}

/** Where a shape stands in its SVG, by its own `transform` and those of the groups it's in, as one matrix. */
function placeOf(shape, svg) {
  let matrix = new DOMMatrix();
  for (let one = shape; one !== svg; one = one.parentElement) {
    if (!one.hasAttribute('transform')) continue;
    const { a, b, c, d, e, f } = one.transform.baseVal.consolidate().matrix;
    matrix = new DOMMatrix([a, b, c, d, e, f]).multiply(matrix);
  }
  return matrix;
}

/** A shape as something a canvas can paint; null for what isn't one (text, a picture). */
function outlineOf(shape) {
  if (shape.tagName === 'path') return new Path2D(shape.getAttribute('d'));
  if (shape.tagName === 'polygon') return new Path2D(`M${shape.getAttribute('points')}Z`);
  /** One of its measures, or 0. */
  const of = (name) => +(shape.getAttribute(name) ?? 0);
  const outline = new Path2D();
  if (shape.tagName === 'rect') outline.rect(of('x'), of('y'), of('width'), of('height'));
  else if (!/^(circle|ellipse)$/.test(shape.tagName)) return null;
  else outline.ellipse(of('cx'), of('cy'), of('rx') || of('r'), of('ry') || of('r'), 0, 0, Math.PI * 2);
  return outline;
}
