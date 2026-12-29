// The pets' colours on the themes that have only a few of their own.
//
// The drawings (js/pet-art.js) are in natural colours, which suit every theme
// but these: High contrast, Monochrome, Color-safe, Night Red and Newspaper
// keep to a small set of colours for a reason (to be read easily, told apart
// by everyone, or to stay dim at night), so a pet there wears the theme's.
// Each colour of a drawing is swapped for the one that stands for it, as the
// picture is made (js/pet-show.js): nothing has to be worked out while the pet
// moves. A pet on the page is made again when the theme changes.
//
// The work is done in OKLCH: how light a colour looks (0 to 1), how strong it
// is, and its hue (an angle). There, two colours of the same lightness look
// equally light, which they don't in red, green and blue.

/** '#rrggbb' (or '#rgb') as red, green and blue from 0 to 1. */
function parse(hex) {
  const h = hex.length === 4 ? [...hex.slice(1)].map((c) => c + c).join('') : hex.slice(1, 7);
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
}
/** Red, green and blue from 0 to 1 as '#rrggbb'. */
const hex = (rgb) =>
  '#' +
  rgb
    .map((v) =>
      Math.round(Math.min(1, Math.max(0, v)) * 255)
        .toString(16)
        .padStart(2, '0')
    )
    .join('');

/** A colour's lightness (0 to 1), strength and hue (in degrees). */
function toLch(rgb) {
  const [r, g, b] = rgb.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return {
    light: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    strong: Math.hypot(a, bb),
    hue: ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360,
  };
}
/** The other way: a colour a screen can show, made weaker if it's too strong to exist. */
function fromLch({ light, strong, hue }) {
  for (let c = strong; ; c -= 0.005) {
    const weak = Math.max(0, c);
    const a = weak * Math.cos((hue * Math.PI) / 180);
    const b = weak * Math.sin((hue * Math.PI) / 180);
    const l = (light + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (light - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (light - 0.0894841775 * a - 1.291485548 * b) ** 3;
    const rgb = [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ];
    if (!weak || rgb.every((v) => v > -0.002 && v < 1.002))
      return hex(rgb.map((v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.max(0, v) ** (1 / 2.4) - 0.055)));
  }
}

/** A colour by lightness alone, from a list of [lightness, colour] steps, blending between them. */
function ramp(steps) {
  const list = steps.map(([at, colour]) => [at, parse(colour)]);
  return ({ light }) => {
    const i = list.findIndex(([at]) => at >= light);
    if (i <= 0) return hex(list[i ? list.length - 1 : 0][1]);
    const [a, from] = list[i - 1];
    const [b, to] = list[i];
    return hex(from.map((v, k) => v + ((to[k] - v) * (light - a)) / (b - a)));
  };
}

/** What each of those themes makes of a colour ({ light, strong, hue }). */
const THEMES = {
  // black, yellow and white, nothing between (the white line round a pet is
  // css/pets.css): dark parts black, light ones white, the rest yellow
  contrast: ({ light }) => (light < 0.5 ? '#000000' : light < 0.79 ? '#ffe600' : '#ffffff'),
  // its greys
  mono: ramp([
    [0.2, '#111111'],
    [0.5, '#484848'],
    [0.75, '#a0a0a0'],
    [0.9, '#d0d0d0'],
    [1, '#ffffff'],
  ]),
  // ink on paper
  newspaper: ramp([
    [0.2, '#1c1b19'],
    [0.5, '#4f4c46'],
    [0.75, '#9f9b90'],
    [0.9, '#cfcabc'],
    [1, '#fbfaf5'],
  ]),
  // blue for the cool colours, green among them, and orange for the warm ones:
  // the pair that every kind of colour vision tells apart. Greys stay grey.
  'color-safe': ({ light, strong, hue }) => {
    const cool = hue > 100 && hue < 320;
    return fromLch({
      light,
      // (the blue no stronger than the theme's own)
      strong: strong < 0.03 ? 0 : Math.min(cool ? 0.125 : 0.16, Math.max(strong, 0.06)),
      hue: cool ? 245 : 72,
    });
  },
  // dim reds on black, the brightest no brighter than the theme's words
  'night-red': ramp([
    [0.3, '#000000'],
    [0.42, '#5c110c'],
    [0.62, '#96251d'],
    [0.82, '#c23b31'],
    [1, '#ee5044'],
  ]),
};

// Where the rule above would make two parts that touch the same colour, the part
// it loses is given one by hand: { theme: { pet: { its own colour: the one here } } }.
// A thing to wear goes by its kind and whose it is ('hat/otter'), on any pet.
const BY_HAND = {
  contrast: {
    // a black cap, a yellow body and a white wing
    parrot: {
      '#ff2b23': '#000000',
      '#79da88': '#ffe600',
      '#57cd75': '#ffe600',
      '#ffd51d': '#ffe600',
      '#ff600d': '#000000',
      '#ec80af': '#ffffff',
      '#feba02': '#ffe600',
    },
    snake: { '#e4dda2': '#ffe600', '#96a820': '#000000', '#70853b': '#ffe600' },
    // a white belly, and feet that are the body's yellow all over
    otter: { '#b68d76': '#ffffff', '#a87f6a': '#ffffff', '#765247': '#ffe600', '#6e4d44': '#ffe600' },
    // (its things have two colours each, as they must show on yellow, white and black pets) a yellow
    // hat with a white brim, and black under it
    'hat/otter': { '#a6b76f': '#ffffff', '#75854a': '#000000', '#7f8f52': '#000000' },
    // white seashells with black lines
    'eyes/otter': { '#ffa28f': '#ffffff', '#e0574a': '#000000' },
    // a black scarf with white fish
    'scarf/otter': { '#17998f': '#000000' },
    // white, so that a yellow scarf shows on it
    goat: { '#b68859': '#ffffff' },
  },
};

/** The theme showing, if it has colours of its own for the pets; else ''. */
export function petPalette() {
  const theme = document.documentElement.dataset.theme;
  return Object.hasOwn(THEMES, theme) ? theme : '';
}

const done = {}; // drawings already recoloured: { 'owl/mono': svg }

/**
 * A drawing (its SVG text) in the colours of palette `name`; as it is when
 * there's none. `id`: what it's called, a pet's name for a pet, and for a thing
 * to wear its kind, whose it is and who wears it ('hat/otter/goat'); with none,
 * the result isn't kept for the next time.
 */
export function recolour(id, svg, name) {
  if (!name) return svg;
  const byHand = BY_HAND[name]?.[id.split('/', 2).join('/')];
  const made =
    done[`${id}/${name}`] ||
    svg.replace(
      /#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi,
      (c) => byHand?.[c.toLowerCase()] ?? THEMES[name](toLch(parse(c)))
    );
  if (id) done[`${id}/${name}`] = made;
  return made;
}
