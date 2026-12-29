// What the pets can wear: a hat, glasses and a scarf from each of them. Each is earned
// from one pet and then fits every pet (js/pets.js has the rules).
//
//   clothes(id, look)   the drawings of what's in `look`, placed to fit pet `id`
//   item(kind, from)    one thing by itself, for the pet's page
//
// (js/pet-show.js puts them on the page.)
//
// Things are called by the pet that earns them: the captain's hat is
// 'octopus'. A `look` is { hat, eyes, scarf }, each such a name or nothing
// (eyes: the glasses).
//
// A hat is drawn round the middle of its brim, for a head 40 wide; a scarf
// round the middle of the neck, for a neck 40 wide; glasses are worked out from
// where the two eyes are. FIT says where all that is on each pet. The drawings
// go into the empty places tools/pet-art.mjs leaves inside each pet (w-hat,
// w-eyes, w-scarf), so they move with its head or body by themselves.
import { shape, line, oval, dot, box, put, starPath, heartPath, n2 } from './pet-draw.js';

// ---------- where things go ----------
// hat, scarf: [x, y, turn in degrees, size, 'back' if the other way round]
// eyes: [near lens x, y, far lens x, y, their radius, how wide the far one looks
//        (the pets are seen a little from the side)]
const FIT = {
  octopus: { hat: [90, 30, 6, 1.12], eyes: [77, 57, 54, 49, 8.6, 0.8], scarf: [70, 84, -10, 1.2] },
  penguin: { hat: [64, 10, 0, 0.98], eyes: [60, 21.5, 45, 21, 6.6, 0.62], scarf: [64, 38, 3, 1.12] },
  hedgehog: { hat: [29, 62, -14, 0.86], eyes: [34, 75, 20, 73, 6.4, 0.7], scarf: [38, 95, -7, 0.76] },
  rabbit: { hat: [50, 43, -16, 0.72], eyes: [56.5, 59, 41.5, 57, 6.8, 0.68], scarf: [51, 79, 6, 0.86] },
  turtle: { hat: [32, 49, -4, 1.02], eyes: [36.5, 66.5, 18, 66, 7.4, 0.95], scarf: [43, 87, -24, 1.08] },
  snail: { hat: [33.8, 7.5, -2, 0.86], eyes: [43.2, 16, 24.6, 15, 7.6, 1], scarf: [36.5, 82, 0, 0.96] },
  snake: { hat: [60, 8, 24, 0.94], eyes: [52.5, 23.5, 39.5, 12.5, 7, 0.9], scarf: [49.5, 46, 14, 0.9] },
  dragon: { hat: [48, 15.5, -10, 0.72], eyes: [41.5, 26.5, 27.5, 24, 5.6, 0.75], scarf: [59, 54, -22, 0.72] },
  bat: { hat: [64, 47, 0, 0.58], eyes: [70.8, 54, 57.3, 53.5, 4.9, 1], scarf: [64, 64.5, 0, 0.46] },
  owl: { hat: [64, 15.5, 0, 1.12], eyes: [79, 42, 49, 41, 10.6, 1], scarf: [64, 64.5, 0, 1.62] },
  mouse: { hat: [45, 43.5, -20, 0.7], eyes: [43, 58, 29.5, 58, 6, 0.7], scarf: [51, 72, -22, 0.84] },
  parrot: { hat: [40, 9.5, -4, 0.94], eyes: [39.5, 24.5, 24.5, 21.5, 7, 0.5], scarf: [43, 43, 8, 1, 'back'] },
  otter: { hat: [21, 30, -25, 0.94], eyes: [38.5, 40.8, 19.3, 49.8, 7, 0.95], scarf: [44, 66, -36, 0.96] },
  skunk: { hat: [31, 76, 16, 0.72], eyes: [30.6, 90, 17, 84.2, 5.8, 0.78], scarf: [41, 99, -14, 0.7] },
  goat: { hat: [47, 29, -5, 0.86], eyes: [51.7, 47.6, 31, 43.5, 7.6, 0.55], scarf: [57, 66, -27, 1.02] },
};

// ---------- hats ----------
/** A little flower round (x, y), `r` across from its middle, its petals in `colour`. */
const bloom = (x, y, r, colour) =>
  [0, 1, 2, 3, 4]
    .map((i) => {
      // (a petal)
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      return dot(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.52, colour);
    })
    .join('') + dot(x, y, r * 0.4, '#ffd34d');
const HATS = {
  // a captain's hat
  octopus:
    shape('M-22-9C-27-22-12-25 0-25S27-22 22-9Z', '#f7f9fc') +
    shape('M8-24C20-23 26-19 22-9H10C16-14 15-21 8-24Z', '#d9e0ea') +
    shape('M-19-10H19V-1H-19Z', '#24406e') +
    shape('M-19-4H19V-1H-19Z', '#1a3056') +
    shape('M-21-1C-14 6 14 6 21-1 12-3-12-3-21-1Z', '#101a2c') +
    dot(0, -9, 5.4, '#ffcf4a') +
    line('M0-12.2V-6M-2.6-10H2.6M-3.2-7.6C-2.6-5.4 2.6-5.4 3.2-7.6', '#8a5a00', 1.2),
  // a bobble hat
  penguin:
    shape('M-19-4C-20-22-9-30 0-30S20-22 19-4Z', '#e4483f') +
    shape('M-19.2-10C-10-13 10-13 19.2-10L18.7-16C9-19-9-19-18.7-16Z', '#ffffff') +
    shape('M8-28C16-24 19.6-16 19-4H12C14-14 13-22 8-28Z', '#b93029', 'opacity=".55"') +
    box(-22, -7, 44, 9.4, 4.7, '#ffffff') +
    line('M-15-5V.4M-9-5V.4M-3-5V.4M3-5V.4M9-5V.4M15-5V.4', '#cfd8e4', 1.5) +
    dot(0, -32, 6, '#ffffff') +
    dot(1.8, -30.6, 3.6, '#dfe6ef'),
  // an acorn cap
  hedgehog:
    shape('M-20 0C-22-16-10-22 0-22S22-16 20 0C12 4-12 4-20 0Z', '#9a6433') +
    shape('M6-21.6C18-19 21-10 20 0 16 2 12 2.6 9 2.8 14-6 13-16 6-21.6Z', '#7a4b22') +
    line('M-15-8L-9-2M-10-15L0-4M-1-19L11-6M9-18L17-9M-9-2L-1-12M0-4L9-14M11-6L15-12', '#6a3f1b', 1.5) +
    line('M0-21C0-26 2-29 5-30', '#6a3f1b', 3.4),
  // a top hat
  rabbit:
    shape('M-14-3L-16-29C-8-32 8-32 16-29L14-3Z', '#2b2d3a') +
    shape('M6-31C10-30.6 14-30 16-29L14-3H7Z', '#1b1c26') +
    oval(0, -2, 24, 4.6, '#2b2d3a') +
    oval(0, -3.4, 14.4, 2.2, '#1b1c26') +
    shape('M-14.4-9C-6-6.6 6-6.6 14.4-9L14-3.4C6-1.6-6-1.6-14-3.4Z', '#d8344a'),
  // a straw hat
  turtle:
    oval(0, -1, 29, 6.6, '#e9bf5b') +
    shape('M-29-1C-20 6 20 6 29-1 26 8-26 8-29-1Z', '#c99a35') +
    shape('M-15-3C-16-17-8-20 0-20S16-17 15-3C8 0-8 0-15-3Z', '#f3cf74') +
    shape('M-15.4-8C-8-5 8-5 15.4-8L15-3C8 0-8 0-15-3Z', '#e4574b') +
    line('M-9-16C-4-14 4-14 9-16M-12-12C-5-9.6 5-9.6 12-12', '#cfa142', 1.1),
  // a yellow rain hat
  snail:
    shape('M-17-4C-17-20-9-25 0-25S17-20 17-4Z', '#ffcf2e') +
    shape('M6-24.4C14-21 17-14 17-4H10C12-12 11-19 6-24.4Z', '#e6ad12') +
    shape('M-24 2C-20-7-10-8 0-8S22-7 30 4C20 0 10-1 0-1S-16-1-24 2Z', '#ffd94f') +
    line('M-15.6-8.6C-8-11.4 8-11.4 15.6-8.6', '#e6ad12', 1.8),
  // a cowboy hat
  snake:
    shape('M-30-5C-22 5 22 5 30-5 27 7 12 9 0 9S-27 7-30-5Z', '#a5622c') +
    shape('M-15-1C-17-18-12-24-6-23-2-22 2-22 6-23 12-24 17-18 15-1 8 2-8 2-15-1Z', '#bf7636') +
    shape('M0-21.4C2-22 4-22.6 6-23 12-24 17-18 15-1 12 .4 9 1 6 1.2 10-8 8-18 0-21.4Z', '#9c5a26') +
    shape('M-15.4-6C-8-3 8-3 15.4-6L15-1C8 2-8 2-15-1Z', '#5c3415') +
    dot(0, -1.6, 2.2, '#ffcf4a'),
  // a crown
  dragon:
    shape('M-20 1L-23-20-12-11 0-25 12-11 23-20 20 1C12 4-12 4-20 1Z', '#ffc62e') +
    shape('M6-18L12-11 23-20 20 1C15 3 11 3.4 8 3.6Z', '#e79f12') +
    shape('M-20.4-3C-12 0 12 0 20.4-3L20 1C12 4-12 4-20 1Z', '#fff0a8', 'opacity=".75"') +
    dot(0, -8, 3.2, '#e0403a') +
    dot(-11.5, -5.6, 2.3, '#3aa0e0') +
    dot(11.5, -5.6, 2.3, '#4bc46a') +
    dot(0, -26, 2.6, '#fff0a8') +
    dot(-23, -21, 2.3, '#fff0a8') +
    dot(23, -21, 2.3, '#fff0a8'),
  // a witch's hat
  bat:
    shape('M-15-2C-12-18-6-32 9-42 7-34 8-30 14-27 9-27 8-25 9-20 11-13 13-8 15-2 8 1-8 1-15-2Z', '#5b3a94') +
    shape(
      'M4-38C6-40 7-41 9-42 7-34 8-30 14-27 9-27 8-25 9-20 11-13 13-8 15-2 12-1 9-.6 6-.4 8-12 4-24 4-38Z',
      '#432873'
    ) +
    oval(0, -1, 28, 5.4, '#5b3a94') +
    shape('M-14.4-6C-7-3 7-3 14-6L15-1.6C7 1-7 1-15-1.6Z', '#ff9a2a') +
    box(-3.6, -6.4, 7.2, 6, 1, 'none', 'stroke="#ffe27a" stroke-width="1.6"'),
  // a graduation cap
  owl:
    shape('M-15-9V1C-8 6 8 6 15 1V-9Z', '#2c2f45') +
    shape('M0-22L31-11 0 0-31-11Z', '#3b3f5c') +
    shape('M0 0L31-11V-9L0 2.4-31-9V-11Z', '#24263a') +
    line('M0-11L22-8V4', '#ffc83d', 1.6) +
    shape('M19.6 3H24.4L25.4 12H18.6Z', '#ffc83d') +
    dot(0, -11, 1.8, '#ffc83d'),
  // a beret
  mouse:
    shape('M-21-3C-28-16-12-20 2-19S28-12 20-3C12 2-12 2-21-3Z', '#d6364a') +
    shape('M8-18.4C22-16 26-10 20-3 15 0 10 .4 6 .6 14-5 15-13 8-18.4Z', '#a92538') +
    shape('M-17-3.4C-8 .4 8 .4 17-3.4L16.6-.4C8 3-8 3-16.6-.4Z', '#7e1a2a') +
    line('M1-19C1-22 2-24 4-25', '#a92538', 2.4),
  // a pirate's hat
  parrot:
    shape('M-27-2C-26-16-10-24 0-26 10-24 26-16 27-2 14-8-14-8-27-2Z', '#262a38') +
    shape('M4-25C14-22 26-14 27-2 22-4.6 17-6 12-6.6 16-13 12-21 4-25Z', '#161925') +
    line('M-27-2C-14-8 14-8 27-2', '#ffc83d', 2) +
    dot(0, -15.4, 4.6, '#ffffff') +
    box(-2.6, -12.6, 5.2, 4, 1.2, '#ffffff') +
    dot(-1.8, -15.6, 1.2, '#262a38') +
    dot(1.8, -15.6, 1.2, '#262a38'),
  // a fishing hat, with a float on it
  otter:
    shape('M-14-5C-15-21-10-24 0-24S15-21 14-5Z', '#93a35c') +
    shape('M5-23.4C12-22.4 15-18 14-5H8C10-13 10-20 5-23.4Z', '#75854a') +
    shape('M-14.6-10C-7-7 7-7 14.6-10L14-4C7-1-7-1-14-4Z', '#4f5c31') +
    shape('M-14-5C-20-3-25 0-28 5C-16 9.4 16 9.4 28 5C25 0 20-3 14-5C8-2-8-2-14-5Z', '#a6b76f') +
    shape('M-28 5C-16 9.4 16 9.4 28 5C18 13-18 13-28 5Z', '#75854a') +
    line('M-20.6 1.8C-8 5.6 8 5.6 20.6 1.8', '#7f8f52', 1.1, 'stroke-dasharray="2.2 2.2"') +
    dot(7, -9, 4.4, '#ffffff') +
    shape('M2.6-9A4.4 4.4 0 0 1 11.4-9Z', '#e4483f') +
    line('M7-13.4V-16.4M7-4.6V-2.6', '#3b2f2a', 1.4),
  // a ring of flowers
  skunk:
    line('M-21-3C-12 4.6 12 4.6 21-3', '#4f9d42', 3.4) +
    // (leaves, up and down by turns)
    [-19, -12.5, -3.5, 6.5, 15.5, 20.5]
      .map((x, i) =>
        put(x, 1.8 - (x / 21) ** 2 * 5, i % 2 ? 24 : -30, 1, oval(0, i % 2 ? -5.5 : 4, 2.3, 4.4, '#6fbf5a'))
      )
      .join('') +
    [
      [-16.5, -1.8, 4.4, '#b48cff'],
      [16.5, -1.8, 4.4, '#ff6f7d'],
      [-8.4, 0.6, 5, '#ffffff'],
      [9, 0.5, 5, '#ffb03a'],
      [0.3, 1.4, 5.8, '#ff8fc0'],
    ]
      .map((flower) => bloom(...flower))
      .join(''),
  // an alpine hat, with a feather
  goat:
    shape('M10-7C10-20 17-31 28-37C29-26 23-13 14-6Z', '#fff3dd') +
    shape('M18.5-14C22-20 25.5-29 28-37C29-26 23-13 14-6Z', '#e9d3ae') +
    line('M12-6C15-17 20-27 26.5-34.5', '#b98a52', 1.2) +
    shape('M-14-4C-16-16-13-24-5-22.5C-1-21.4 2-21.4 5-23C12-25.5 16-16 14-4Z', '#3f8a55') +
    shape('M5-23C12-25.5 16-16 14-4H8C10.5-11 9-19 5-23Z', '#2f6d42') +
    shape('M-14.8-9C-7-6 7-6 14.8-9L14-4C7-1-7-1-14-4Z', '#ffcf4a') +
    line(
      'M-12-7.4l2.2 3M-7.5-6.2l1.8 3.2M-2.6-5.6l1.4 3.4M2.6-5.6l1 3.4M7.5-6.2l.8 3.3M12-7.4l.5 3',
      '#c98a12',
      1.1
    ) +
    shape('M-25-1C-21-6-16-6.6-14-5C-7-2 7-2 14-5C17-7 23-8 26-6C25 2 14 6 0 6S-22 4-25-1Z', '#38794b') +
    shape('M-25-1C-14 4 14 4 26-6C25 2 14 6 0 6S-22 4-25-1Z', '#2a5f3a'),
};

// ---------- glasses ----------
/** The bridge between two lenses, `w` thick, from edge to edge. */
const bridge = ([x1, y1, x2, y2, r, k], colour, w) => {
  const far = Math.hypot(x1 - x2, y1 - y2);
  const ux = (x1 - x2) / far;
  const uy = (y1 - y2) / far;
  return line(
    `M${n2(x2 + ux * r * k * 0.9)} ${n2(y2 + uy * r * k * 0.9)}L${n2(x1 - ux * r * 0.9)} ${n2(y1 - uy * r * 0.9)}`,
    colour,
    w
  );
};
/** Two lenses, each drawn by lens(radius) round (0, 0), and the bridge between them. */
const pair = (lens, colour, w) => (eyes) => {
  const [x1, y1, x2, y2, r, k] = eyes;
  const turn = (Math.atan2(y1 - y2, x1 - x2) * 180) / Math.PI;
  return bridge(eyes, colour, w) + put(x2, y2, turn, `${k} 1`, lens(r)) + put(x1, y1, turn, 1, lens(r));
};
/** The light on a lens. */
const shine = (r) =>
  line(
    `M${n2(-r * 0.45)} ${n2(r * 0.1)}L${n2(r * 0.05)} ${n2(-r * 0.45)}`,
    '#ffffff',
    r * 0.16,
    'opacity=".75"'
  );
/** The path of a spiral out to `r`. */
const spiral = (r) =>
  'M' +
  Array.from({ length: 41 }, (_, i) => {
    const a = (i / 40) * Math.PI * 5;
    return `${n2((Math.cos(a) * r * i) / 40)} ${n2((Math.sin(a) * r * i) / 40)}`;
  }).join('L');

const GLASSES = {
  // diving goggles
  octopus: pair(
    (r) =>
      dot(0, 0, r * 1.16, '#7fd6ff', `fill-opacity=".55" stroke="#ff9a2a" stroke-width="${n2(r * 0.36)}"`) +
      shine(r * 1.1),
    '#ff9a2a',
    3.4
  ),
  // ski goggles
  penguin: pair(
    (r) =>
      box(
        -r * 1.35,
        -r,
        r * 2.7,
        r * 2,
        r * 0.8,
        '#ff7d3c',
        `stroke="#f4f7fb" stroke-width="${n2(r * 0.34)}"`
      ) +
      shape(
        `M${n2(-r * 1.1)} ${n2(-r * 0.1)}C${n2(-r * 0.4)} ${n2(-r * 0.9)} ${n2(r * 0.4)} ${n2(-r * 0.9)} ${n2(r * 1.1)} ${n2(-r * 0.1)}`,
        '#ffd05a',
        'opacity=".7"'
      ) +
      shine(r * 1.2),
    '#f4f7fb',
    4
  ),
  // flowers
  hedgehog: pair(
    (r) =>
      [0, 1, 2, 3, 4]
        .map((i) => {
          const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
          return dot(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95, r * 0.62, '#ff8fc0');
        })
        .join('') +
      dot(0, 0, r * 0.88, '#fff6c9', `fill-opacity=".6" stroke="#ffd34d" stroke-width="${n2(r * 0.22)}"`),
    '#ffd34d',
    1.8
  ),
  // hearts
  rabbit: pair(
    (r) =>
      shape(
        heartPath(0, 0, r * 1.25),
        '#ff6b9a',
        `fill-opacity=".72" stroke="#e0305f" stroke-width="${n2(r * 0.24)}" stroke-linejoin="round"`
      ) + shine(r),
    '#e0305f',
    1.8
  ),
  // stars
  turtle: pair(
    (r) =>
      shape(
        starPath(0, r * 0.08, r * 1.7, 0.58),
        '#ffd23e',
        `fill-opacity=".72" stroke="#e58a12" stroke-width="${n2(r * 0.22)}" stroke-linejoin="round"`
      ) + shine(r),
    '#e58a12',
    1.8
  ),
  // swirls
  snail: pair(
    (r) =>
      dot(0, 0, r * 1.1, '#ffffff', `fill-opacity=".9" stroke="#3b3560" stroke-width="${n2(r * 0.2)}"`) +
      line(spiral(r * 0.86), '#3b3560', r * 0.17),
    '#3b3560',
    1.8
  ),
  // sunglasses
  snake: pair(
    (r) =>
      shape(
        `M${n2(-r * 1.25)} ${n2(-r * 0.85)}H${n2(r * 1.25)}C${n2(r * 1.35)} ${n2(r * 0.5)} ${n2(r * 0.7)} ${n2(r * 1.05)} 0 ${n2(r * 1.05)}S${n2(-r * 1.35)} ${n2(r * 0.5)} ${n2(-r * 1.25)} ${n2(-r * 0.85)}Z`,
        '#23252f'
      ) + line(`M${n2(-r * 0.5)} ${n2(r * 0.2)}L${n2(r * 0.1)} ${n2(-r * 0.4)}`, '#8fa3c8', r * 0.18),
    '#23252f',
    2.4
  ),
  // pixel shades
  dragon: ([x1, y1, x2, y2, r, k]) => {
    const u = r * 0.52;
    const lens =
      shape(
        `M${n2(-u * 3)} ${n2(-u * 1.6)}H${n2(u * 3)}V0H${n2(u * 2)}V${n2(u)}H${n2(-u * 2)}V0H${n2(-u * 3)}Z`,
        '#14161c'
      ) +
      shape(
        `M${n2(-u * 2)} ${n2(-u * 0.8)}h${n2(u)}v${n2(u * 0.8)}h${n2(-u)}zM${n2(-u)} 0h${n2(u)}v${n2(u * 0.7)}h${n2(-u)}z`,
        '#ffffff'
      );
    const turn = (Math.atan2(y1 - y2, x1 - x2) * 180) / Math.PI;
    return (
      line(
        `M${n2(x2)} ${n2(y2 - r * 0.55)}L${n2(x1)} ${n2(y1 - r * 0.55)}`,
        '#14161c',
        r * 0.5,
        'style="stroke-linecap:butt"'
      ) +
      put(x2, y2, turn, `${k} 1`, lens) +
      put(x1, y1, turn, 1, lens)
    );
  },
  // 3D glasses: one red lens, one blue
  bat: ([x1, y1, x2, y2, r]) =>
    line(`M${x2} ${y2}L${x1} ${y1}`, '#f4f4f4', 1.8) +
    [
      [x2, y2, '#ff3b46'],
      [x1, y1, '#28b6ff'],
    ]
      .map(([x, y, colour]) =>
        box(
          x - r * 1.15,
          y - r * 0.85,
          r * 2.3,
          r * 1.7,
          r * 0.22,
          colour,
          `fill-opacity=".72" stroke="#f4f4f4" stroke-width="${n2(r * 0.34)}"`
        )
      )
      .join(''),
  // reading glasses
  owl: pair(
    (r) =>
      dot(0, 0, r * 1.2, '#dff1ff', `fill-opacity=".1" stroke="#c9922a" stroke-width="${n2(r * 0.2)}"`) +
      shine(r * 1.1),
    '#c9922a',
    2.2
  ),
  // a monocle, on a chain
  mouse: ([x, y, , , r]) =>
    dot(x, y, r * 1.25, '#dff1ff', `fill-opacity=".4" stroke="#d9a637" stroke-width="${n2(r * 0.32)}"`) +
    line(
      `M${n2(x + r * 1.1)} ${n2(y + r * 0.7)}C${n2(x + r * 2)} ${n2(y + r * 3)} ${n2(x + r)} ${n2(y + r * 4.4)} ${n2(x + r * 2.2)} ${n2(y + r * 5.2)}`,
      '#d9a637',
      1.1
    ) +
    put(x, y, 0, 1, shine(r * 1.1)),
  // an eye patch
  parrot: ([x, y, x2, y2, r]) =>
    line(`M${n2(x2 - r * 0.6)} ${n2(y2 - r * 1.2)}L${n2(x + r * 2.6)} ${n2(y + r * 0.5)}`, '#20232e', 1.9) +
    put(
      x,
      y,
      0,
      n2(r),
      shape('M-1.1-.95C-.3-1.15 .6-1 1.15-.5 1.1 .8 .4 1.25-.1 1.2-.9 1-1.3 0-1.1-.95Z', '#20232e')
    ),
  // seashells
  otter: pair(
    (r) => {
      // (a fan from the shell's hinge, under the eye: its edge in five waves, and a line between two of them)
      const ribs = [0, 1, 2, 3, 4, 5].map((i) => ((-152 + i * 24.8) * Math.PI) / 180);
      /** The point `far` from the hinge, at the angle `a`. */
      const at = (a, far) => `${n2(Math.cos(a) * r * far)} ${n2(r * 0.85 + Math.sin(a) * r * far)}`;
      const edge = ribs.slice(1).map((a) => `Q${at(a - 0.216, 1.92)} ${at(a, 1.56)}`);
      return (
        shape(
          `M${n2(-r * 0.3)} ${n2(r * 1.08)}L${at(ribs[0], 1.56)}${edge.join('')}L${n2(r * 0.3)} ${n2(r * 1.08)}Z`,
          '#ffa28f',
          `fill-opacity=".74" stroke="#e0574a" stroke-width="${n2(r * 0.22)}" stroke-linejoin="round"`
        ) +
        line(
          ribs
            .slice(1, -1)
            .map((a) => `M${at(a, 0.7)}L${at(a, 1.42)}`)
            .join(''),
          '#e0574a',
          r * 0.11
        ) +
        shine(r)
      );
    },
    '#e0574a',
    1.8
  ),
  // a disguise: thick glasses, a big nose and a moustache
  skunk: (eyes) => {
    const [x1, y1, x2, y2, r] = eyes;
    const turn = (Math.atan2(y1 - y2, x1 - x2) * 180) / Math.PI;
    const lenses = pair(
      // (a thick round lens, and the eyebrow over it)
      (q) =>
        dot(0, 0, q * 1.15, '#ffffff', `fill-opacity=".3" stroke="#20232e" stroke-width="${n2(q * 0.36)}"`) +
        line(
          `M${n2(-q * 1.2)} ${n2(-q * 1.55)}Q0 ${n2(-q * 2.3)} ${n2(q * 1.2)} ${n2(-q * 1.55)}`,
          '#4a2f22',
          q * 0.62
        ),
      '#20232e',
      2.6
    )(eyes);
    return (
      lenses +
      put(
        (x1 + x2) / 2,
        (y1 + y2) / 2,
        turn,
        n2(r),
        shape(
          'M0 1.5C-.9 .8-2.2 1.1-3 2.2C-2.2 2.9-.9 2.9 0 2.25C.9 2.9 2.2 2.9 3 2.2C2.2 1.1 .9 .8 0 1.5Z',
          '#4a2f22'
        ),
        oval(0, 0.75, 0.72, 0.95, '#ff9f80'),
        oval(-0.2, 0.45, 0.2, 0.3, '#ffd0bd')
      )
    );
  },
  // sunglasses with the mountains in them
  goat: pair(
    (r) =>
      dot(0, 0, r * 1.17, '#ffb072', `stroke="#2a9a82" stroke-width="${n2(r * 0.3)}"`) +
      put(
        0,
        0,
        0,
        n2(r),
        dot(0.35, -0.4, 0.26, '#fff0c0'),
        shape('M-1 .4L-.42-.5 0 .05 .4-.3 1 .4A1.08 1.08 0 0 1-1 .4Z', '#4a5a9a'),
        shape('M-.42-.5L-.72-.03-.5-.12-.38 .02-.22-.2ZM.4-.3L.18-.1 .36-.12 .48 0 .62-.04Z', '#ffffff')
      ) +
      shine(r * 1.1),
    '#2a9a82',
    2.4
  ),
};

// ---------- scarves ----------
const WRAP = 'M-21-5C-10 2 10 2 21-5 24-2 24 5 21 8 10 15-10 15-21 8-24 5-24-2-21-5Z'; // round the neck
const END = 'M6 7L18 5 21 30 9 32Z'; // the end that hangs down
const KNOT = 'M6 4C10 2 18 1 20 4 22 9 18 13 12 13 7 13 4 8 6 4Z';
/**
 * A scarf in `colour` with a `fringe`. `pattern(end)` draws what's on it: on the
 * end that hangs down (true) or round the neck (false). It's cut to fit there.
 */
const scarf = (colour, fringe, pattern) =>
  `<defs><clipPath id="~w1"><path d="${WRAP}"/></clipPath><clipPath id="~w2"><path d="${END}"/></clipPath></defs>` +
  line('M10.6 31l.6 5M13.8 30.8l.6 5M17 30.4l.6 5M20 30l.6 5', fringe, 1.8) +
  shape(END, colour) +
  `<g clip-path="url(#~w2)">${pattern(true)}${shape('M6 5H24V10C18 13 10 14 6 13Z', '#000000', 'opacity=".16"')}</g>` +
  shape(WRAP, colour) +
  `<g clip-path="url(#~w1)">${pattern(false)}${shape('M-26 6C-10 15 10 15 26 6V20H-26Z', '#000000', 'opacity=".13"')}</g>` +
  shape(KNOT, colour) +
  shape(KNOT, '#000000', 'opacity=".1"');

/** Pattern: stripes, in turn in these colours. */
const stripes =
  (...colours) =>
  (end) =>
    end
      ? colours.map((c, i) => box(2, 14 + (i * 18) / colours.length, 22, 9 / colours.length, 0, c)).join('')
      : [-20, -13, -6, 1, 8, 15]
          .map((x, i) => line(`M${x}-8L${x + 3} 16`, colours[i % colours.length], 3.2))
          .join('');
/**
 * Pattern: something small, drawn by one(x, y) at each of a few places: `endAt` on the scarf's
 * hanging end, `wrapAt` on the part round the neck.
 */
const scatter = (one, endAt, wrapAt) => (end) => (end ? endAt : wrapAt).map(([x, y]) => one(x, y)).join('');
/** Pattern: dots. */
const dots = (colour, r) =>
  scatter(
    (x, y) => dot(x, y, r, colour),
    [
      [11, 17],
      [16, 21],
      [11.5, 25],
      [17, 28.5],
    ],
    [
      [-17, 1],
      [-11, 6],
      [-5, 3],
      [1, 8],
      [-17, 8],
      [-4, 11],
      [3, 2],
    ]
  );
/** Pattern: a few larger things: stars, hearts, snowflakes. */
const few = (one) =>
  scatter(
    one,
    [
      [13.6, 18],
      [15, 26],
    ],
    [
      [-15, 3],
      [-6, 6.6],
      [2, 7.5],
    ]
  );
/** Pattern: checks, in two colours. */
const checks = (a, b) => (end) =>
  end
    ? line('M10 5L13 34M16 5L19 34', a, 2.6, 'opacity=".85"') +
      line('M2 18H26M2 25H26', b, 2.2, 'opacity=".85"')
    : line('M-17-8L-15 16M-8-8L-6 16M1-8L3 16', a, 3, 'opacity=".85"') +
      line('M-24 0C-10 7 10 7 24 0', b, 2, 'opacity=".85"');
/** Pattern: rows of knitting. */
const knit = (colour) => (end) =>
  end
    ? [14, 18, 22, 26].map((y) => line(`M7 ${y}l3 2 3-2 3 2 3-2 3 2`, colour, 1.2)).join('')
    : [-3, 2, 7]
        .map((y) => {
          // zigzags that follow the curve of the wrap
          const at = (x) => y + 4 * (1 - (x / 22) ** 2);
          const pts = Array.from({ length: 27 }, (_, i) => {
            const x = -22 + i * 1.7;
            return `${n2(x)} ${n2(at(x) + (i % 2 ? 1.1 : -1.1))}`;
          });
          return line(`M${pts.join('L')}`, colour, 1.1);
        })
        .join('');
/** A snowflake. */
const flake = (x, y) =>
  line(
    `M${n2(x - 2.6)} ${y}h5.2M${n2(x - 1.3)} ${n2(y - 2.3)}l2.6 4.6M${n2(x + 1.3)} ${n2(y - 2.3)}l-2.6 4.6`,
    '#ffffff',
    0.9
  );

/** A little fish, swimming to the left. */
const littleFish = (x, y) =>
  shape(
    `M${n2(x - 3.4)} ${n2(y)}Q${n2(x - 0.6)} ${n2(y - 4)} ${n2(x + 2.2)} ${n2(y)}L${n2(x + 4.4)} ${n2(y - 2)}V${n2(y + 2)}L${n2(x + 2.2)} ${n2(y)}Q${n2(x - 0.6)} ${n2(y + 4)} ${n2(x - 3.4)} ${n2(y)}Z`,
    '#ffd9a0'
  );

const SCARVES = {
  octopus: scarf('#f4f8fd', '#24406e', stripes('#2f62b4')),
  penguin: scarf('#2f8fd0', '#ffffff', few(flake)),
  hedgehog: scarf('#d9702a', '#8a3d12', knit('#8a3d12')),
  rabbit: scarf(
    '#ff9fc0',
    '#e0305f',
    few((x, y) => shape(heartPath(x, y, 2.9), '#e0305f'))
  ),
  turtle: scarf('#e4574b', '#ffd23e', dots('#fff3c4', 1.7)),
  snail: scarf('#4b6fe0', '#ffcf2e', dots('#cfe3ff', 1.3)),
  snake: scarf('#c9382c', '#7c1a14', checks('#7c1a14', '#ffd34d')),
  dragon: scarf(
    '#7a3fb0',
    '#ffc62e',
    few((x, y) => shape(starPath(x, y, 3, 0.45), '#ffd34d'))
  ),
  bat: scarf('#3a3550', '#ff9a2a', stripes('#ff9a2a')),
  owl: scarf('#1f7a78', '#f3e6c4', stripes('#f3e6c4')),
  mouse: scarf('#ffd34d', '#c98a12', knit('#c98a12')),
  parrot: scarf('#28b88a', '#ff5a4d', stripes('#ff5a4d', '#ffd34d', '#3f8fe8')),
  otter: scarf('#17998f', '#ffd9a0', few(littleFish)),
  // (its own white stripe, all the way along)
  skunk: scarf('#33313d', '#ffffff', (end) =>
    line(end ? 'M12.6 4L16.2 34' : 'M-25-2C-10 8.6 10 8.6 25-2', '#ffffff', 5.2)
  ),
  // edelweiss, and a bell
  goat:
    scarf(
      '#b92f3a',
      '#ffffff',
      scatter(
        (x, y) => shape(starPath(x, y, 3.5, 0.46, 6), '#ffffff') + dot(x, y, 1.1, '#ffd34d'),
        [[13.5, 28.4]],
        [
          [-17, 1],
          [-7, 5.2],
          [4, 5.6],
          [14, 2],
        ]
      )
    ) +
    dot(13, 12.5, 1.7, 'none', 'stroke="#c98a12" stroke-width="1.1"') +
    shape('M7.6 23C8.6 21.5 8.3 14 13 14S17.4 21.5 18.4 23Z', '#ffc83d') +
    shape('M14.5 14.3C16.9 15.6 17.5 21.6 18.4 23H15C15.8 20 15.6 16.6 14.5 14.3Z', '#e09a12') +
    dot(13, 24, 1.7, '#8a5a00'),
};

// ---------- putting them on ----------
/** One thing as SVG text, where it goes on pet `id`. `kind`: 'hat', 'eyes' or 'scarf'. */
function worn(kind, from, id) {
  const at = FIT[id][kind];
  if (kind === 'eyes') return GLASSES[from](at);
  const [x, y, turn, size, back] = at;
  return put(x, y, turn, back ? `-${size} ${size}` : size, (kind === 'hat' ? HATS : SCARVES)[from]);
}

/**
 * What goes in each of pet `id`'s empty places for `look`: { hat: SVG text or '',
 * eyes, scarf }.
 */
export const clothes = (id, look = {}) =>
  Object.fromEntries(
    ['hat', 'eyes', 'scarf'].map((kind) => [kind, look[kind] ? worn(kind, look[kind], id) : ''])
  );

// How much of the drawing each kind needs, by itself (and two that aren't like the rest).
const VIEWS = {
  hat: '-32 -40 64 52',
  eyes: '-21 -15 42 30',
  scarf: '-25 -9 50 46',
  'eyes mouse': '-9 -12 46 49',
  'eyes parrot': '-15 -15 46 30',
};
/** One thing by itself: { view (its viewBox), svg (what goes in it) }. */
export const item = (kind, from) => ({
  view: VIEWS[`${kind} ${from}`] || VIEWS[kind],
  svg: kind === 'eyes' ? GLASSES[from]([9.6, 0, -9.6, 0, 6.8, 1]) : (kind === 'hat' ? HATS : SCARVES)[from],
});
