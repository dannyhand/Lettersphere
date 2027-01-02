// Pop-Up Book: a picture book that stands open on a desk. Its lower page lies flat and its upper
// page stands up behind it, and paper scenery folds up between the two: a sea with a whale, a wood,
// and mountains with a friendly dragon. Every 13 seconds it all folds down, the page is turned,
// and the next land folds up. In the win it all folds flat and the pages fly over one after the other, until a giant
// paper tree springs out of the last one, with letters for leaves and full of birds.
//
// A land (`LANDS`) is what's printed on the two pages, and pieces that stand on the lower one, each
// at its own distance from the fold. A piece is cut out of paper (`cut`): it has a pale edge and a
// little shadow. The page that's turned is blank, so the same one will do each time.
//
// Laid out in screen pixels, so it's in PIXEL_DESIGNS (js/backgrounds.js). Its styles are in
// css/backgrounds-popup.css: only transform and opacity animate.
import {
  LETTERS,
  between,
  defs,
  deg,
  el,
  fx,
  limb,
  lin,
  mix,
  pick,
  poly,
  put,
  ring,
  seeded,
  sprite,
  strip,
  view,
} from './bg-kit.js';
import { HEADS, both } from './backgrounds-fair.js';
import { area, box, line, oval } from './backgrounds-rooms.js';

// where the scene put things, for its win to line up with them
const layout = {};

const EDGE = '#fffaf0'; // the pale edge that cut paper has
/** A shape cut out of coloured paper: its shadow, the paper, and its edge. `w`: how wide the edge is. */
const cut = (d, colour, w = 1) =>
  `<path d="${d}" transform="translate(${fx(w * 0.9)} ${fx(w * 1.2)})" style="fill:#5a3b33;fill-opacity:.22"/>` +
  `<path d="${d}" style="fill:${colour};stroke:${EDGE};stroke-width:${w};stroke-linejoin:round"/>`;
/** A shape printed on paper that's cut already: flat, with no edge. */
const print = (d, colour, o = 1) => area(d, colour, o);

// ---------- the sea ----------

/** A row of waves `w` wide, cut from one sheet: crests every `every`, curling to the right, with its foot 14 below the crests. */
function waveRow(w, every, colour, foam, high = 6) {
  let top = `M0 14V0`;
  let caps = '';
  const n = Math.ceil(w / every);
  for (let i = 0; i < n; i++) {
    const x = i * every;
    top += `C${fx(x + every * 0.25)} 0 ${fx(x + every * 0.38)} ${-high} ${fx(x + every * 0.66)} ${-high}C${fx(x + every * 0.86)} ${-high} ${fx(x + every * 0.92)} ${fx(-high * 0.35)} ${fx(x + every * 0.8)} ${fx(-high * 0.12)}C${fx(x + every * 0.88)} ${fx(high * 0.12)} ${fx(x + every * 0.97)} 0 ${fx(x + every)} 0`;
    caps += `M${fx(x + every * 0.3)} ${fx(-high * 0.28)}C${fx(x + every * 0.42)} ${fx(-high * 0.8)} ${fx(x + every * 0.52)} ${fx(-high * 0.86)} ${fx(x + every * 0.68)} ${fx(-high * 0.8)}`;
  }
  const rows = Array.from(
    { length: n * 2 },
    (_, i) =>
      `M${fx(i * every * 0.5 + (i % 2) * 2)} ${i % 2 ? 9 : 5}q${fx(every * 0.1)} -1.600 ${fx(every * 0.2)} 0`
  ).join('');
  return cut(`${top}L${fx(n * every)} 14Z`, colour, 0.8) + line(caps, foam, 1.1) + line(rows, foam, 0.7, 0.6);
}
const WHALE =
  cut(
    'M-30 0C-34-16-20-28 0-28C18-28 27-18 30-8C34-12 33-18 37-24C38-19 40-17 45-16C41-12 39-4 32 2V10H-26Q-29 6-30 0Z',
    '#3f7fb0',
    0.9
  ) +
  print('M-30 0Q-31-6-29-11Q-20-4-4-3Q14-2 27-6Q24 6 14 10H-26Q-29 6-30 0Z', '#e9f4f6') +
  line('M-24-1Q-14 3-3 3M-22 4Q-12 7 2 7', '#9dc1d6', 0.9) +
  oval(-17, -12, 1.9, '#1c2f45') +
  oval(-17.6, -12.7, 0.6, '#fff') +
  line('M-28-7Q-24-4-19-6', '#1c2f45', 1.1) +
  oval(-13, -7, 2.6, '#f49ab0', 1.7, 0.7) +
  cut('M-2-2Q4 4 2 12Q-6 10-8 3Q-7-2-2-2Z', '#336a96', 0.7);
const SPOUT =
  line('M0 0V-9', '#7fc8dc', 2.6) +
  both(
    line('M0-8C1-17 11-18 11-10C11-6 6-6 6.500-9.500', '#7fc8dc', 2) +
      line('M0-6C1-24 5-22 5-16', '#bfe6ee', 1.3)
  );
const SAILBOAT =
  line('M0-2V-40', '#8a5a3c', 1.6) +
  cut('M2-38C14-30 18-18 18-7H2Z', '#fff3dd', 0.8) +
  print('M2.500-30Q9-27 13-21.500L16-15H2.500Z', '#f2664b') +
  cut('M-2-34C-10-26-13-16-13-7H-2Z', '#f6b93b', 0.8) +
  cut('M0-40L-9-43L0-46Z', '#f2664b', 0.6) +
  cut('M-20-5H22L16 7H-13Z', '#c8553d', 0.9) +
  print('M-18.500-2H20.500L19.300 .5H-17Z', '#fff3dd') +
  put(HEADS.cat, -7, -5.5, 0.8);
const BEACON =
  cut('M-22 0Q-16-9-4-10Q10-12 22 0Z', '#7ab55c', 0.8) +
  cut('M-6-8L-4.200-38H4.200L6-8Z', '#fff3dd', 0.8) +
  print('M-5.500-14L-5-22H5L5.500-14ZM-4.700-28L-4.400-34H4.400L4.700-28Z', '#f2664b') +
  cut('M-5.500-38H5.500V-41H-5.500Z', '#2b4162', 0.5) +
  cut('M-3.800-41H3.800V-48H-3.800Z', '#ffe08a', 0.5) +
  cut('M-6-48L0-54L6-48Z', '#f2664b', 0.6);
/** The light of its lamp to one side: it sweeps round. */
const BEACON_LIGHT = print('M3.500-45.500L34-53V-36L3.500-43.500Z', '#fff0b8', 0.85);
/** The sun: a wheel of rays cut from paper, 52 across, and its face, which doesn't turn. */
const SUN_RAYS = cut(
  `M${Array.from({ length: 28 }, (_, i) => {
    // (in and out by turns)
    const [a, q] = [(i / 28) * Math.PI * 2, i % 2 ? 26 : 18];
    return `${fx(Math.cos(a) * q)} ${fx(Math.sin(a) * q)}`;
  }).join('L')}Z`,
  '#f6b93b',
  0.9
);
const SUN_FACE =
  cut(ring(0, 0, 15), '#ffd666', 0.8) +
  oval(-5, -2, 1.5, '#7a4a20') +
  oval(5, -2, 1.5, '#7a4a20') +
  line('M-4.500 3Q0 7 4.500 3', '#7a4a20', 1.2) +
  oval(-8.5, 2, 2.3, '#f79a6b', 1.7, 0.8) +
  oval(8.5, 2, 2.3, '#f79a6b', 1.7, 0.8);
// a cloud's colour, and that of the darker sheet along its foot
const CLOUD_FOOT = { '#ffffff': '#dfeaf2', '#fff3dd': '#f7e0b9', '#fff6df': '#f7e0b9', '#fde0e6': '#f8c6d2' };
/** A cloud on two strings that are `long`, 40 wide with its middle at (0, 0). */
const HUNG_CLOUD = (colour, long) =>
  line(`M-9-6V${fx(-long)}M9-6V${fx(-long)}`, '#c9a98f', 0.5) +
  cut(
    'M-16 7Q-21 7-21 1.500Q-21-4-15-4Q-14-11-6-11Q-2-15 4-12Q12-13 13-5Q21-5 21 1.500Q21 7 15 7Z',
    colour,
    0.9
  ) +
  // (a second, darker sheet along its foot)
  print(
    'M-20.500 2.500Q-16-1.500-11 1.500Q-6-3 0 .5Q6-3 10.500 1.200Q16-2 20.500 2Q20.300 6.500 15 6.600H-16Q-20.300 6.500-20.500 2.500Z',
    CLOUD_FOOT[colour]
  );
const FISH_CUT =
  cut('M11 0Q4-7-5-3L-11-7Q-8 0-11 7L-5 3Q4 7 11 0Z', '#f2664b', 0.7) +
  oval(5.5, -1, 1, '#2b2f45') +
  line('M1-4Q-1 0 1 4', '#ffd3b0', 0.9);

// ---------- the wood ----------

/** Trees of three kinds, their feet at (0, 0): a pointed one in tiers, a round one, and a tall leaf. */
const TREES = {
  /** Pointed, in tiers. `a` and `b`: their colours, by turns. */
  pine: (a, b) =>
    cut('M-2.500 0V-12H2.500V0Z', '#9a6a4a', 0.6) +
    cut('M-14-9L0-30L14-9Z', a, 0.8) +
    cut('M-11.500-21L0-40L11.500-21Z', b, 0.8) +
    cut('M-9-32L0-50L9-32Z', a, 0.8) +
    line('M-7-12.500L-4.500-15M0-12V-15.500M7-12.500L4.500-15M-5-24L-3-26M5-24L3-26', EDGE, 0.8, 0.6),
  /** Round. `a`: its colour; `b`: its branches'. */
  round: (a, b) =>
    cut('M-2 0V-22H2V0Z', '#9a6a4a', 0.6) +
    cut(ring(0, -30, 14), a, 0.8) +
    line('M0-18V-40M0-24L-7-31M0-24L7-31M0-31L-5-37M0-31L5-37', b, 1.1),
  /** One tall leaf. `a`: its colour; `b`: its veins'. */
  leaf: (a, b) =>
    cut('M0 0C-14-14-13-34 0-50C13-34 14-14 0 0Z', a, 0.8) +
    line('M0 6V-44M0-10L-7-18M0-10L7-18M0-20L-7.500-28M0-20L7.500-28M0-30L-5-36M0-30L5-36', b, 1.1),
};
/** A row of trees from 0 to `w`, on a strip of ground. */
function treeRow(r, w, every, tones, ground, big = 1) {
  let h = '';
  for (let x = every * 0.3; x < w; x += every * between(r, 0.75, 1.2)) {
    const [a, b] = pick(r, tones);
    const kind = pick(r, ['pine', 'pine', 'round', 'leaf']);
    h += put(TREES[kind](a, b), x, 1, big * between(r, 0.72, 1.12));
  }
  let d = 'M0 9V1';
  for (let x = 0; x < w; x += 16) d += `q4 -3.500 8 -1.500t8 1.500`;
  return h + cut(`${d}V9Z`, ground, 0.8);
}
const HIDE = '#cf8650';
const HIDE_DARK = '#b06d3c';
/** The deer without its head, looking right, its feet on y = 0. */
const DEER_BODY =
  // (the legs on its far side, and its tail)
  cut('M-9.500-13L-7.500 0H-4L-4.500-13ZM4.500-13L4 0H7.500L9-13Z', HIDE_DARK, 0.7) +
  cut('M-15-22.500Q-20-24-20-19.500Q-18.500-16-14-18Z', EDGE, 0.5) +
  cut(
    'M-13.500 0L-13-11.500Q-17-16-15.500-22Q-12.500-27.500-4-27H3.500Q8-28 9.500-34L11-41H19.500Q20-30 17-23.500Q14.500-18 13.500-13.500L12.800 0H9.300L8.700-11Q0-8.500-8-11.500L-10 0Z',
    HIDE,
    0.8
  ) +
  print(
    'M18.500-34Q18-26 15.500-21.500Q12.800-16.500 11.500-12.500Q9-14 11-20Q14.500-26 14.500-33Z',
    '#f3dcbc'
  ) +
  line(
    'M-11.500-22.500h.01M-6.500-24h.01M-1.500-23h.01M3.500-24.500h.01M-9-18.500h.01M-4-19.500h.01M1-18.500h.01',
    '#fff3dd',
    1.9
  ) +
  print('M-13.500 0L-13.300-3H-9.700L-10 0ZM9.300 0L9.200-3H12.900L12.800 0Z', '#6d4630');
const ANTLERS =
  'M13-45Q8-51 10-60M10.500-51.500L4.500-56M9.600-55.500L13.500-62M18-46Q19-53 24-58M20-52.500L26-52.500M21.500-55L20.500-62';
/** Its head, which nods on its neck at (15, -35). */
const DEER_HEAD =
  line(ANTLERS, EDGE, 3) +
  line(ANTLERS, '#8a5a3c', 1.6) +
  cut('M12.500-42Q4-48 2.500-43Q5-37.500 12.500-39Z', HIDE_DARK, 0.6) +
  print('M10.500-41.500Q6-44.500 4.800-42.300Q6.500-39.800 10.500-40.200Z', '#f4b8a8') +
  cut(
    'M10.500-37Q9.500-46 16-46.500Q20.500-47 23.500-43.500L30.500-40.500Q33-38.500 31.500-36Q29-34 24.500-34.500Q20-31.500 15.500-32.500Q11-33.500 10.500-37Z',
    HIDE,
    0.8
  ) +
  print('M24-36.500Q28.500-39.500 32-37.500Q32-36.300 31-35.500Q28.500-34.300 24.500-34.800Z', '#f3dcbc') +
  oval(31, -39, 1.6, '#4a2f2a', 1.3) +
  oval(21.5, -40.5, 1.5, '#2b2f45', 1.7) +
  oval(21, -41.2, 0.5, '#fff') +
  oval(18.5, -36.8, 1.7, '#f2917a', 1.1, 0.7);
const COTTAGE =
  cut('M-11 0Q-13-14-9-20H9Q13-14 11 0Z', '#fff3dd', 0.8) +
  cut('M-23-16Q-22-38 0-40Q22-38 23-16Q0-10-23-16Z', '#e0533d', 0.9) +
  [
    [-12, -25, 3.2],
    [1, -32, 3.8],
    [12, -23, 3],
    [-2, -20, 2.2],
    [-17, -19, 1.7],
  ]
    .map(([x, y, q]) => oval(x, y, q, '#fff3dd', q * 0.85))
    .join('') +
  cut('M-8 0V-8Q-8-12-4.500-12T-1-8V0Z', '#8a5a3c', 0.6) +
  oval(-2.8, -5, 0.7, '#f6b93b') +
  cut('M3-13H10V-5H3Z', '#ffe08a', 0.6) +
  line('M6.500-13V-5M3-9H10', '#8a5a3c', 0.7);
const OWL =
  cut('M-26 3Q-10 0 0 1T18-2Q10 5 0 5T-26 3Z', '#9a6a4a', 0.7) +
  cut('M-9 1Q-12-8-9-16L-10-21L-5-18Q0-20 5-18L10-21L9-16Q12-8 9 1Q0 5-9 1Z', '#a58ac4', 0.8) +
  print('M-5.500 1Q-7-6-4-8Q0-6 4-8Q7-6 5.500 1Q0 3.500-5.500 1Z', '#efe4f5') +
  line('M-3-3L-2-1.800L-1-3M1-3L2-1.800L3-3M-1-.5L0 .7L1-.5', '#a58ac4', 0.7);
const OWL_EYES =
  both(oval(-4, -12.5, 3.7, '#fffaf0') + oval(-4, -12.5, 1.9, '#2b2f45') + oval(-4.6, -13.2, 0.6, '#fff')) +
  area('M-1.300-11H1.300L0-8.500Z', '#f6b93b');
/** A toadstool with a cap of this colour, 20 wide and 18 tall on (0, 0). */
const TOADSTOOL = (cap) =>
  cut('M-3 0Q-2-6-2.500-10H2.500Q2-6 3 0Z', '#fff3dd', 0.5) +
  cut('M-9-8Q-8-18 0-18T9-8Q0-5.500-9-8Z', cap, 0.6) +
  oval(-4, -12, 1.4, '#fff3dd') +
  oval(1, -15, 1.5, '#fff3dd') +
  oval(4.5, -10.5, 1.3, '#fff3dd');
/** A fern: five leaves that fan out from (0, 0), 24 or so long. */
const FERN = (c) =>
  [-52, -26, 0, 26, 52]
    .map(
      (a, i) =>
        `<g transform="rotate(${a})">${cut(`M0 2C-4-8-3.500-${16 + (i % 2) * 5} 0-${24 + (i % 2) * 6}C3.500-${16 + (i % 2) * 5} 4-8 0 2Z`, i % 2 ? c : mix(c, '#2b6a4a', 0.25), 0.6)}</g>`
    )
    .join('');

// ---------- the mountains ----------

/** A mountain with snow on it, `h` tall and as wide as it's tall times 1.3, its foot at (0, 0). */
const peak = (h, a, b) =>
  cut(`M${fx(-h * 0.66)} 0L0 ${-h}L${fx(h * 0.66)} 0Z`, a, 0.9) +
  print(
    `M0 ${-h}L${fx(h * 0.66)} 0H${fx(h * 0.12)}L${fx(h * 0.2)} ${fx(-h * 0.4)}L${fx(h * 0.04)} ${fx(-h * 0.58)}Z`,
    b
  ) +
  print(
    `M0 ${-h}L${fx(-h * 0.2)} ${fx(-h * 0.7)}L${fx(-h * 0.1)} ${fx(-h * 0.76)}L${fx(-h * 0.02)} ${fx(-h * 0.64)}L${fx(h * 0.08)} ${fx(-h * 0.75)}L${fx(h * 0.2)} ${fx(-h * 0.7)}Z`,
    '#fffaf0'
  );
/** Rolling hills from 0 to `w`, cut from one sheet. */
function hillRow(r, w, every, high, colour, dots) {
  let d = 'M0 9V0';
  for (let x = 0; x < w; x += every)
    d += `Q${fx(x + every / 2)} ${fx(-high * between(r, 1.4, 2.4))} ${fx(x + every)} ${fx(-high * between(r, 0, 0.3))}`;
  let grass = '';
  for (let i = 0; i < w / 7; i++) grass += `M${fx(r() * w)} ${fx(between(r, 1, 7))}l1.200 -2.500l1.200 2.500`;
  return cut(`${d}V9Z`, colour, 0.8) + line(grass, dots, 0.7, 0.8);
}
const TOWERS =
  cut('M-20 0V-17H20V0Z', '#f7dfc3', 0.8) +
  cut('M-20-17V-21H-15V-18H-10V-21H-5V-18H0V-21H5V-18H10V-21H15V-18H20V-15H-20Z', '#f7dfc3', 0.6) +
  cut('M-26 0V-30H-14V0ZM14 0V-26H26V0Z', '#f3cfae', 0.8) +
  cut('M-6-15V-42H6V-15Z', '#f7dfc3', 0.8) +
  cut('M-28-29L-20-46L-12-29Z', '#5b8fc7', 0.8) +
  cut('M12-25L20-41L28-25Z', '#5b8fc7', 0.8) +
  cut('M-8.500-41L0-60L8.500-41Z', '#e0533d', 0.8) +
  cut('M-5 0V-8Q-5-12 0-12T5-8V0Z', '#8a5a3c', 0.6) +
  line('M-20-22V-19M20-19V-16M0-34V-30M-11-8V-5.500M11-8V-5.500', '#7a5a6a', 2.2);
const PENNON = cut('M0 0L10-3L0-6Z', '#f6b93b', 0.5) + line('M0 3V-7', '#8a5a3c', 0.8);
// the dragon sits behind a hill: its back and its tail, a wing that beats slowly on its shoulder at (4, -9), and
// its neck and head, which sway on its foot at (-25, 4)
const SCALY = '#5fae7d';
const SCALY_DARK = '#458f63';
const BELLY = '#cfe9b4';
const SPIKY = '#f6b93b';
const DRAGON_BACK =
  cut(limb([26, 8], [60, 8], [47, -22], 10, 3.6), SCALY, 0.8) +
  cut('M48.500-19L40.500-23Q46-27 45-34Q51.500-30 55-23Z', SPIKY, 0.7) +
  cut('M-12-15L-6-29L2-18ZM1-17L9-30L15-15ZM13-14L23-24L26-6ZM24-6L33-12L33 3Z', SPIKY, 0.6) +
  cut('M-36 12Q-36-14-12-19Q12-22 26-8Q34 0 38 12Z', SCALY, 0.8) +
  line('M12-9Q15-11.500 18-9M20-2Q23-4.500 26-2M-10-13Q-7-15.500-4-13', SCALY_DARK, 1, 0.7);
const DRAGON_WING =
  cut('M2-8Q3-32 13-52Q32-52 48-38Q39-37 36-27Q27-32 21-21Q13-24 8-8Z', '#f49ab0', 0.8) +
  line('M13-51L35-28M13-51L20.500-22.500', '#d96f8c', 0.9) +
  cut(limb([4, -7], [3, -30], [13.5, -51], 4.2, 1.8), SCALY, 0.6);
const DRAGON_NECK =
  cut('M-30-2L-40-6L-32-12ZM-34-12L-43-19L-33-23ZM-33-23L-40-32L-29-33ZM-28-33L-33-44L-21-41Z', SPIKY, 0.6) +
  cut('M-15-51Q-17-60-12-63Q-10-57-8-52Z', '#fff3dd', 0.5) +
  cut(limb([-25, 4], [-36, -22], [-15, -40], 19, 13), SCALY, 0.8) +
  print(limb([-20, 7], [-30, -20], [-12.5, -36], 9, 6), BELLY) +
  line(
    'M-24.500 6L-15.500 4.500M-26-1L-18-3M-26-8L-19-11M-24.500-15L-18-19M-21.500-22L-15.500-26.500',
    '#9fce94',
    1
  ) +
  cut(
    'M-22-44Q-20-55-9-55Q-3-55 0-50.500Q9-51.500 13-47Q15.500-41.500 10-38Q0-34-9-34Q-21-34-22-44Z',
    SCALY,
    0.8
  ) +
  cut('M-19-51Q-28-54-29-49Q-25-44-18-46Z', SCALY_DARK, 0.5) +
  print('M0-39.500Q9-39 14-43.500Q13.500-39.800 10-38Q2-34.800-5-34.200Q-4-38.500 0-39.500Z', BELLY) +
  oval(-6, -47, 4.2, '#fffaf0', 4.6) +
  oval(-4.7, -46.6, 2.4, '#2b2f45', 2.8) +
  oval(-5.6, -47.8, 0.9, '#fff') +
  oval(9, -47, 1, SCALY_DARK, 0.8) +
  line('M-3-40.500Q5-38.500 12.500-43', '#2f6a4a', 1.1) +
  oval(-5, -40.5, 2.4, '#f49ab0', 1.5, 0.85);
const HEART = cut(
  'M0 5C-5 1-6-1.500-6-3.500C-6-7-1.500-7.500 0-4.500C1.500-7.500 6-7 6-3.500C6-1.500 5 1 0 5Z',
  '#f2664b',
  0.7
);
const SHEEP_CUT =
  line('M-5-1V3M5-1V3M-2-1V3M2-1V3', '#5a4a52', 1.3) +
  cut('M-9-4Q-12-8-8-10Q-7-14-3-12Q0-15 3-12Q7-14 8-10Q12-8 9-4Q8 0 4-1Q0 1-4-1Q-8 0-9-4Z', '#fffaf0', 0.6) +
  cut('M8-10Q14-11 14-7Q13-4 9-5Q7-7 8-10Z', '#5a4a52', 0.5) +
  oval(11, -8, 0.6, '#fff');

// ---------- the lands ----------
// Each has what's printed on its pages, and its pieces, from the back to the front. `t` is how far
// in front of the fold a piece stands (0 to 1), `x` where across the page (0 to 1; none for a sheet
// right across it), and `box` its drawing's box [left, top, wide, tall], with its foot at y = 0. It may have
// a size (`k`; 1 without), and `foot`, how far to each side its shadow on the page goes. On a phone the page
// is narrow (`slim`), and things stand elsewhere, and smaller: nobody's face may be behind something else.
/** Is a page of this width (in the units of the drawings) a phone's? */
const slim = (w) => w < 163;
/** Rays from the middle of the fold, printed on the upper page: [colour, how strong]. */
const rayPrint = (w, h, colour, o, n = 22) => {
  let d = '';
  for (let i = 0; i < n; i += 2) {
    const [a, b] = [Math.PI + (i / n) * Math.PI, Math.PI + ((i + 1) / n) * Math.PI];
    d += `M${fx(w / 2)} ${fx(h)}L${fx(w / 2 + Math.cos(a) * w * 2)} ${fx(h + Math.sin(a) * w * 2)}L${fx(w / 2 + Math.cos(b) * w * 2)} ${fx(h + Math.sin(b) * w * 2)}Z`;
  }
  return area(d, colour, o);
};
/** Small marks printed all over w x h, `every` apart: `mark` is path data about (0, 0). */
const allOver = (w, h, every, mark, colour, thick, o) => {
  let g = '';
  for (let j = 0; j * every < h; j++)
    for (let i = 0; i * every < w + every; i++)
      g += `<path d="${mark}" transform="translate(${fx((i + (j % 2) / 2) * every)} ${fx((j + 0.5) * every)})"/>`;
  return `<g style="fill:none;stroke:${colour};stroke-width:${thick};stroke-opacity:${o};stroke-linecap:round">${g}</g>`;
};
const GREENS = [
  ['#5a9a5f', '#dcefb4'],
  ['#7ab55c', '#eef7c9'],
  ['#3f8570', '#bfe3c0'],
  ['#a3c65a', '#f4f9d2'],
];
const AUTUMNAL = [
  ['#f0a04b', '#fff0c9'],
  ['#e0704a', '#ffd9b8'],
  ['#7ab55c', '#eef7c9'],
  ['#4f9a72', '#cdebc4'],
];
const LANDS = [
  {
    // what's printed on the upper page (w and h: how big it is, in the units of the drawings)
    sky: (w, h) =>
      box(0, 0, w, h, '#c9ebee') +
      rayPrint(w, h, '#fffaf0', 0.42) +
      allOver(w, h * 0.8, 21, 'M-3 0Q-1.500-2.500 0 0T3 0', '#ffffff', 1, 0.75),
    // the lower page (w and h: as above)
    floor: (w, h) =>
      box(0, 0, w, h, '#4fb3bf') + allOver(w, h, 14, 'M-4 0Q-2-2.500 0 0T4 0', '#bfe9ec', 1, 0.8),
    // what stands on it, from the back to the front (w: how wide the page is; r: random numbers)
    pieces: (r, w) => [
      {
        t: 0.02,
        x: slim(w) ? 0.79 : 0.74,
        k: slim(w) ? 0.74 : 1,
        up: slim(w) ? 8 : 0,
        box: [-28, -62, 56, 62],
        art: line('M0 0V-34', '#c9a98f', 2),
        on: [
          ['bi-pwheel', [-28, -62, 56, 56], put(SUN_RAYS, 0, -34, 1)],
          ['', [-28, -62, 56, 56], put(SUN_FACE, 0, -34, 1)],
        ],
      },
      {
        t: 0.12,
        x: slim(w) ? 0.2 : 0.16,
        k: slim(w) ? 0.84 : 1,
        box: [-24, -56, 48, 58],
        art: BEACON,
        on: [['bi-pbeam', [-36, -56, 72, 24], BEACON_LIGHT]],
      },
      { t: 0.2, slide: 5, box: [0, -9, w + 60, 24], art: waveRow(w + 60, 20, '#2f8fa3', '#bfe9ec') },
      {
        t: 0.32,
        x: slim(w) ? 0.7 : 0.62,
        k: slim(w) ? 0.72 : 1,
        up: slim(w) ? 13 : 11,
        box: [-36, -30, 84, 42],
        art: '',
        on: [
          ['bi-pbob', [-36, -30, 84, 42], WHALE],
          ['bi-pspout', [-20, -56, 24, 30], put(SPOUT, -7, -28, 1)],
        ],
      },
      { t: 0.44, slide: -6, box: [0, -10, w + 60, 25], art: waveRow(w + 60, 24, '#3aa5b3', '#d3f1f1', 7) },
      {
        t: 0.56,
        x: slim(w) ? 0.27 : 0.33,
        k: slim(w) ? 0.84 : 1,
        up: slim(w) ? 13 : 11,
        box: [-24, -48, 50, 58],
        art: '',
        on: [['bi-prock', [-24, -48, 50, 58], SAILBOAT]],
      },
      { t: 0.7, slide: 6, box: [0, -11, w + 60, 26], art: waveRow(w + 60, 28, '#5cc3c6', '#f0fbf7', 8) },
      {
        t: 0.82,
        x: slim(w) ? 0.74 : 0.84,
        k: slim(w) ? 0.8 : 1,
        up: slim(w) ? 18 : 15,
        box: [-14, -44, 28, 44],
        art: '',
        on: [['bi-pleap', [-14, -14, 28, 20], FISH_CUT]],
      },
      { t: 0.95, slide: -7, box: [0, -12, w + 70, 30], art: waveRow(w + 70, 33, '#8fdcd3', '#ffffff', 9) },
    ],
    hung: [
      [0.2, 0.2, 1.1, '#ffffff'],
      [0.52, 0.12, 0.85, '#fff3dd'],
      [0.88, 0.24, 1, '#ffffff'],
    ],
  },
  {
    // the upper page (w and h: as above)
    sky: (w, h) =>
      box(0, 0, w, h, '#ffe3bd') +
      rayPrint(w, h, '#fff6df', 0.55) +
      allOver(w, h * 0.8, 23, 'M0 3V-3M0 0L-2.500-2.500M0 0L2.500-2.500', '#f2a663', 1, 0.55),
    // the lower page (w and h: as above)
    floor: (w, h) =>
      box(0, 0, w, h, '#a9cf7a') +
      allOver(w, h, 13, 'M-2 1.500L-1-1.500M0 1.500V-2.500M2 1.500L1-1.500', '#7ab55c', 1, 0.9) +
      area(
        `M${fx(w * 0.47)} 0Q${fx(w * 0.6)} ${fx(h * 0.3)} ${fx(w * 0.44)} ${fx(h * 0.6)}T${fx(w * 0.4)} ${fx(h)}H${fx(w * 0.62)}Q${fx(w * 0.56)} ${fx(h * 0.8)} ${fx(w * 0.6)} ${fx(h * 0.58)}T${fx(w * 0.52)} 0Z`,
        '#fbe8c4'
      ),
    // what stands on it, from the back to the front (w and r: as above)
    pieces: (r, w) => [
      {
        t: 0.02,
        box: [0, -56, w, 66],
        art: treeRow(
          r,
          w,
          17,
          [
            ['#8fc7a4', '#dff2dc'],
            ['#a9d3a0', '#eef7e0'],
            ['#79b89a', '#cfe9d2'],
          ],
          '#8fc7a4',
          1
        ),
      },
      { t: 0.18, box: [0, -60, w, 70], art: treeRow(r, w, 26, AUTUMNAL, '#6fae7a', 1.1) },
      {
        t: 0.34,
        x: slim(w) ? 0.5 : 0.55,
        k: slim(w) ? 0.76 : 0.92,
        foot: 15,
        box: [-22, -46, 54, 50],
        art: DEER_BODY,
        on: [['bi-pnod', [0, -66, 36, 36], DEER_HEAD]],
      },
      {
        t: 0.42,
        x: slim(w) ? 0.18 : 0.24,
        k: slim(w) ? 0.78 : 1,
        foot: 13,
        box: [-26, -44, 52, 48],
        art: COTTAGE,
        on: [['bi-ppeek', [2, -14, 9, 9], put(HEADS.fox, 4.5, 8, 0.95)]],
      },
      {
        t: 0.5,
        x: slim(w) ? 0.94 : 0.88,
        k: slim(w) ? 0.82 : 1,
        box: [-34, -104, 64, 108],
        art:
          oval(10, 1.5, 11, '#5a3b33', 2.2, 0.2) +
          cut('M4 2V-84H13V2Z', '#8a5a3c', 0.8) +
          cut(ring(-9, -78, 12), '#f0a04b', 0.8) +
          cut(ring(17, -76, 11), '#e0704a', 0.8) +
          cut(ring(5, -88, 14), '#e0704a', 0.8) +
          line('M5-76V-97M5-82L-1-88M5-82L11-88M-9-70V-85M17-69V-83', '#ffd9b8', 1.1) +
          put(OWL, -2, -44, 1),
        on: [['bi-pblink', [-14, -64, 24, 14], put(OWL_EYES, -2, -44, 1)]],
      },
      {
        t: 0.68,
        box: [0, -20, w, 30],
        art:
          hillRow(r, w, 34, 5, '#7ab55c', '#dcefb4') +
          put(TOADSTOOL('#e0533d'), w * 0.42, 1, 0.8) +
          put(TOADSTOOL('#f0a04b'), w * 0.47, 2, 0.55),
      },
      {
        t: 0.95,
        x: 0.09,
        box: [-28, -34, 56, 40],
        art: FERN('#4f9a62') + put(TOADSTOOL('#e0533d'), 15, 2, 1),
      },
      {
        t: 0.95,
        x: 0.92,
        box: [-28, -34, 56, 40],
        art: FERN('#6fae5a') + put(TOADSTOOL('#f49ab0'), -15, 2, 0.9),
      },
    ],
    hung: [
      [0.18, 0.2, 0.9, '#ffffff'],
      [0.68, 0.14, 1.1, '#fff6df'],
    ],
  },
  {
    // the upper page (w and h: as above)
    sky: (w, h) =>
      box(0, 0, w, h, '#e6dcf5') +
      rayPrint(w, h, '#fff8ea', 0.5) +
      allOver(w, h * 0.8, 23, 'M0-3L.8-.8L3 0L.8 .8L0 3L-.8 .8L-3 0L-.8-.8Z', '#b79fe0', 0.9, 0.6),
    // the lower page (w and h: as above)
    floor: (w, h) =>
      box(0, 0, w, h, '#bfdc88') +
      allOver(w, h, 14, 'M-1.500 0H1.500M0-1.500V1.500', '#f7f3c9', 1.1, 0.9) +
      area(
        `M${fx(w * 0.68)} 0Q${fx(w * 0.62)} ${fx(h * 0.35)} ${fx(w * 0.4)} ${fx(h * 0.5)}T${fx(w * 0.3)} ${fx(h)}H${fx(w * 0.5)}Q${fx(w * 0.5)} ${fx(h * 0.7)} ${fx(w * 0.66)} ${fx(h * 0.5)}T${fx(w * 0.73)} 0Z`,
        '#fbe8c4'
      ),
    // what stands on it, from the back to the front (w and r: as above)
    pieces: (r, w) => [
      {
        t: 0.02,
        box: [0, -72, w, 76],
        // (a row of peaks)
        art: Array.from({ length: Math.ceil(w / 30) + 1 }, (_, i) =>
          put(
            peak(
              between(r, 44, 68),
              ['#a9b8dc', '#b9a9dc', '#9cc0dc'][i % 3],
              ['#8d9ecb', '#9d8ccb', '#7fa8cb'][i % 3]
            ),
            i * 30,
            2,
            1
          )
        ).join(''),
      },
      {
        t: 0.16,
        box: [0, -52, w, 56],
        // (a nearer, lower row)
        art: Array.from({ length: Math.ceil(w / 38) + 1 }, (_, i) =>
          put(
            peak(between(r, 26, 42), ['#7fa8d0', '#8f8fd0'][i % 2], ['#6690bd', '#7676bd'][i % 2]),
            i * 38 + 12,
            2,
            1
          )
        ).join(''),
      },
      {
        t: 0.28,
        x: slim(w) ? 0.77 : 0.76,
        k: slim(w) ? 0.8 : 1,
        box: [-32, -64, 64, 66],
        art: TOWERS,
        on: [['bi-pflag', [-2, -74, 14, 16], put(PENNON, 0, -60, 1)]],
      },
      { t: 0.36, box: [0, -16, w, 26], art: hillRow(r, w, 44, 6, '#8fc46a', '#dcefb4') },
      {
        t: 0.44,
        x: slim(w) ? 0.35 : 0.36,
        k: slim(w) ? 0.68 : 1,
        up: slim(w) ? 0 : 3,
        box: [-46, -64, 106, 78],
        art: '',
        on: [
          ['', [-46, -64, 106, 78], DRAGON_BACK],
          ['bi-pbeat', [-2, -56, 54, 56], DRAGON_WING],
          ['bi-pdragon', [-46, -66, 64, 84], DRAGON_NECK],
          // (its hearts, one after the other)
          ...[0, 1, 2].map((i) => [
            'bi-pheart',
            [10, -52, 12, 14],
            put(HEART, 16, -44, 1),
            { '--delay': `${-i * 1.4}s` },
          ]),
        ],
      },
      { t: 0.58, box: [0, -13, w, 23], art: hillRow(r, w, 36, 5, '#a9d06c', '#f4f9d2') },
      {
        t: 0.74,
        x: slim(w) ? 0.52 : 0.62,
        foot: 9,
        box: [-16, -18, 34, 24],
        art: '',
        on: [['bi-pgraze', [-16, -18, 34, 24], SHEEP_CUT]],
      },
      {
        t: 0.95,
        x: slim(w) ? 0.07 : 0.1,
        k: slim(w) ? 0.8 : 1,
        box: [-22, -54, 44, 58],
        art: put(TREES.round(...GREENS[1]), -4, 2, 1.1) + put(TREES.pine(...GREENS[2]), 12, 3, 0.7),
      },
      {
        t: 0.95,
        x: slim(w) ? 0.95 : 0.92,
        k: slim(w) ? 0.8 : 1,
        box: [-22, -54, 44, 58],
        art: put(TREES.pine(...GREENS[0]), 2, 2, 1) + put(TREES.round('#f49ab0', '#fde0e6'), -13, 3, 0.7),
      },
    ],
    hung: [
      [0.16, 0.13, 0.9, '#ffffff'],
      [0.5, 0.2, 0.75, '#fde0e6'],
      [0.88, 0.12, 1, '#ffffff'],
    ],
  },
];

// ---------- the desk ----------

/** The bookworm, 46 long with its feet on y = 0, looking right: its body in three pieces that hunch up, and its head with glasses. */
const WORM = [
  oval(-16, -5, 6.5, '#8fc46a', 5.5) +
    oval(-8, -6, 7, '#9ed077', 6) +
    oval(0, -6.5, 7, '#8fc46a', 6.5) +
    line('M-18-1.500h.01M-9-1h.01M0-1h.01', '#5f9a4a', 2.4),
  oval(9, -11, 9, '#9ed077', 9) +
    line('M5-19Q4-25 1-26M12-19.500Q13-25 16-26', '#5f9a4a', 1.2) +
    oval(1, -26, 1.5, '#f2664b') +
    oval(16, -26, 1.5, '#f2664b') +
    oval(6, -12, 3.7, '#fffaf0') +
    oval(14, -12, 3.7, '#fffaf0') +
    oval(6.8, -12, 1.6, '#2b2f45') +
    oval(14.8, -12, 1.6, '#2b2f45') +
    `<circle cx="6" cy="-12" r="4.300" style="stroke:#2b2f45;stroke-width:1.100"/><circle cx="14.200" cy="-12" r="4.300" style="stroke:#2b2f45;stroke-width:1.100"/>` +
    line('M10-12.500H10.200M7-5.500Q10-3.500 13-5.500', '#2b2f45', 1.1) +
    oval(3.5, -7.5, 1.7, '#f49ab0', 1.2, 0.8),
];
/** Books lying on a pile, 120 wide with the lowest on y = 0. */
const PILE = [
  [0, 116, 20, '#2f8f97', '#f6b93b'],
  [6, 100, 16, '#e0704a', '#fff3dd'],
  [-5, 106, 18, '#6f5ba8', '#f49ab0'],
  [3, 84, 14, '#f0b44c', '#2b4162'],
].reduce(
  ([h, y], [x, w, t, colour, band1]) => [
    h +
      box(x - w / 2, y - t, w, t, colour, 3) +
      box(x - w / 2 + 5, y - t + 2.5, w - 3, t - 5, '#fff6e4', 1) +
      line(
        `M${x - w / 2 + 8} ${y - t * 0.62}H${x + w / 2}M${x - w / 2 + 8} ${y - t * 0.38}H${x + w / 2}`,
        '#dcc9a8',
        0.9
      ) +
      box(x - w / 2, y - t, 12, t, colour, 3) +
      box(x - w / 2 + 3, y - t, 3, t, band1),
    y - t,
  ],
  ['', 0]
)[0];
/** A pot of pencils, 40 wide and 86 tall on (0, 0). */
const PENCILS =
  [
    [-10, -9, '#e0533d', 80],
    [-2, -2, '#f6b93b', 92],
    [7, 5, '#2f8f97', 84],
    [14, 12, '#6f5ba8', 72],
  ]
    .map(
      ([x, a, c, h]) =>
        `<g transform="translate(${x} -20) rotate(${a})">${box(-3, 20 - h, 6, h - 20, c) + box(1, 20 - h, 2, h - 20, '#2b2f45', 0, 0.18) + area(`M-3 ${20 - h}L0 ${11 - h}L3 ${20 - h}Z`, '#f3d3a3') + area(`M-1 ${14 - h}L0 ${11 - h}L1 ${14 - h}Z`, '#2b2f45')}</g>`
    )
    .join('') +
  area('M-20-44H20L17 0H-17Z', '#fff3dd') +
  area('M6-44H20L17 0H7Z', '#e3c9a4') +
  area('M-19.400-34H19.400L18.600-24H-18.600Z', '#f49ab0');
/** A mug of cocoa, 46 wide and 42 tall on (0, 0). */
const COCOA =
  line('M16-30Q30-32 28-18T14-9', '#f2664b', 5) +
  area('M-18-40H18L16-3Q15 0 12 0H-12Q-15 0-16-3Z', '#f2664b') +
  area('M7-40H18L16-3Q15 0 12 0H7Z', '#c9482f', 0.6) +
  oval(0, -40, 18, '#fff3dd', 4.5) +
  oval(0, -40, 15.5, '#7a4a35', 3.5) +
  put(
    area(
      'M0 5C-5 1-6-1.500-6-3.500C-6-7-1.500-7.500 0-4.500C1.500-7.500 6-7 6-3.500C6-1.500 5 1 0 5Z',
      '#fff3dd'
    ),
    -3,
    -19,
    1.1
  );

/** Where the book is: `fold`, how far down its fold is; [x0, x1], the page's sides at the fold; `lip`, the lower page's near edge; and how wide the lower page is there. u: the size of a unit of the drawings. */
function bookPlan() {
  const { W, H, M, wide } = view();
  const fold = H * (wide ? 0.62 : 0.6);
  const top = H * (wide ? 0.1 : 0.105);
  const lip = H * (wide ? 0.9 : 0.9);
  const pw = wide ? Math.min(W * 0.66, H * 1.24) : W * 0.9;
  const x0 = (W - pw) / 2;
  const flare = pw * (wide ? 0.07 : 0.05); // how much farther out its near corners are
  const u = Math.min(pw / 100, (fold - top) / 82);
  return { W, H, M, wide, fold, top, lip, pw, x0, x1: x0 + pw, flare, u };
}

/** The desk and the wall behind it, and the book without its pages' pictures. */
function deskAndBook(p) {
  const { W, H, M, wide, fold, top, lip, x0, x1, flare } = p;
  const back = fold - H * 0.05; // where the desk meets the wall
  let h = box(0, 0, W, back + 2, 'url(#bi-pwall)');
  // light from a window, in slanting squares
  for (const [a, b] of wide
    ? [
        [0.03, 0.16],
        [0.17, 0.3],
        [0.78, 0.9],
        [0.91, 1.03],
      ]
    : [
        [-0.05, 0.3],
        [0.34, 0.7],
      ])
    h += poly(
      [
        [W * a + H * 0.06, 0],
        [W * b + H * 0.06, 0],
        [W * b - H * 0.08, back],
        [W * a - H * 0.08, back],
      ],
      'fill:#fffdf2;fill-opacity:.5'
    );
  h += box(0, back, W, H - back, 'url(#bi-pdesk)');
  let grain = '';
  const r = seeded(7);
  for (let i = 0; i < 44; i++) {
    const [x, y, l] = [r() * W, back + (H - back) * r() ** 1.4, M * between(r, 0.1, 0.4)];
    grain += `M${fx(x)} ${fx(y)}q${fx(l * 0.5)} ${fx(between(r, -3, 3))} ${fx(l)} 0`;
  }
  h += line(grain, '#b98552', 1.2, 0.35);
  for (const k of [0.16, 0.42, 0.78]) h += line(`M0 ${fx(back + (H - back) * k)}H${W}`, '#a87444', 1.6, 0.5);
  // the shadow of the book
  const c = M * 0.022; // how far its cover shows past the pages
  h += area(
    `M${fx(x0 - c)} ${fx(fold)}L${fx(x0 - flare - c * 2)} ${fx(lip + c * 2.6)}H${fx(x1 + flare + c * 2)}L${fx(x1 + c)} ${fx(fold)}Z`,
    '#6a4326',
    0.3
  );
  // the cover, and the edges of all its pages
  h +=
    area(`M${fx(x0 - c)} ${fx(top - c)}H${fx(x1 + c)}V${fx(fold + c)}H${fx(x0 - c)}Z`, '#1f7a80') +
    area(
      `M${fx(x0 - c)} ${fx(fold)}L${fx(x0 - flare - c * 1.4)} ${fx(lip + c * 1.5)}H${fx(x1 + flare + c * 1.4)}L${fx(x1 + c)} ${fx(fold)}Z`,
      '#2a959a'
    );
  h += area(
    `M${fx(x0 - flare - c * 1.4)} ${fx(lip + c * 1.5)}H${fx(x1 + flare + c * 1.4)}V${fx(lip + c * 2.1)}H${fx(x0 - flare - c * 1.4)}Z`,
    '#176168'
  );
  for (let i = 4; i >= 0; i--) {
    const [a, b] = [c * 0.18 * i, i % 2 ? '#e6d3b1' : '#fff8e8'];
    h +=
      area(`M${fx(x0 - a)} ${fx(top - a * 0.8)}H${fx(x1 + a)}V${fx(fold)}H${fx(x0 - a)}Z`, b) +
      area(
        `M${fx(x0 - a)} ${fx(fold)}L${fx(x0 - flare - a)} ${fx(lip + a)}H${fx(x1 + flare + a)}L${fx(x1 + a)} ${fx(fold)}Z`,
        b
      );
  }
  return h;
}

/** The two pages, as clip paths: `back`, the upper one, and `flat`, the lower one. */
const pageClips = ({ top, fold, lip, x0, x1, flare }) =>
  `<clipPath id="bi-pflat"><path d="M${fx(x0)} ${fx(fold)}L${fx(x0 - flare)} ${fx(lip)}H${fx(x1 + flare)}L${fx(x1)} ${fx(fold)}Z"/></clipPath><clipPath id="bi-pback"><path d="M${fx(x0)} ${fx(top)}H${fx(x1)}V${fx(fold)}H${fx(x0)}Z"/></clipPath>`;

const TURN = 13; // seconds from one page to the next
const FIRST = 2.5; // how long the first land has been up when the scene begins

/** What's printed on a land's lower page: the drawing, squeezed the more the farther off it is. */
function floorPrint(land, { x0, x1, fold, lip, flare, pw, u }) {
  const [w, h] = [(pw + flare * 2) / u, ((lip - fold) / u) * 1.5];
  return `<g style="clip-path:url(#bi-pflat)"><g transform="translate(${fx(x0 - flare)} ${fx(fold)}) scale(${fx(u)} ${fx(u / 1.5)})">${land.floor(w, h)}</g>${box(x0 - flare, fold, x1 - x0 + flare * 2, (lip - fold) * 0.4, 'url(#bi-pcrease)')}</g>`;
}

/**
 * All that stands on a land's pages, in the book that `p` tells of (see bookPlan). hung: how late what hangs
 * from the top is with coming down (a CSS time); up(j): how late piece `j` is with folding up, in seconds.
 */
function standing(land, r, { W, wide, fold, top, lip, pw, x0, flare, u }, hung, up) {
  const deep = lip - fold;
  const wide1 = pw / u;
  const pieces = land.pieces(r, wide1 * 1.04);
  let inner = '';
  for (const [x, y, k, colour] of land.hung) {
    const c = u * k * (wide ? 1 : 0.72);
    // (not out over the page's edge: 21 is half its width, and 15 how high it is over its middle)
    const long = Math.max(((fold - top) * y) / c, 16.5);
    const mid = Math.min(Math.max(x0 + pw * x, x0 + 23.5 * c), x0 + pw - 23.5 * c);
    inner += el(
      'bi-pdown',
      {
        left: `${fx(mid - 23 * c)}px`,
        top: `${fx(top)}px`,
        width: `${fx(46 * c)}px`,
        height: `${fx((long + 10) * c)}px`,
        '--delay': hung,
      },
      sprite(
        'bi-pswing',
        0,
        0,
        46 * c,
        (long + 10) * c,
        `-23 ${fx(-long)} 46 ${fx(long + 10)}`,
        HUNG_CLOUD(colour, long),
        {
          'transform-origin': '50% 0',
          '--d': `${fx(4 + x * 3)}s`,
        }
      )
    );
  }
  pieces.forEach((it, j) => {
    // (one piece)
    const s = u * (0.98 + it.t * 0.2) * (it.k ?? 1);
    // (waves are measured from the bottom of their sheet, and `up`: how far a piece is lifted)
    const foot =
      fold + deep * (0.03 + it.t * 0.9) - (it.slide ? it.box[1] + it.box[3] - 2 : (it.up ?? 0)) * s;
    const [bx, by, bw, bh] = it.box;
    const across = it.x === undefined;
    // (a sheet that goes right across is as wide as the page is there, and one that slides is wider)
    const width = pw + flare * 2 * it.t;
    const left = across ? W / 2 - width / 2 : W / 2 + (it.x - 0.5) * width + bx * s;
    const k = across ? width / (it.slide ? wide1 * 1.04 : bw) : s;
    const vars = {
      left: `${fx(left)}px`,
      top: `${fx(foot + by * s)}px`,
      width: `${fx(across ? width : bw * s)}px`,
      height: `${fx(bh * s)}px`,
      'transform-origin': `50% ${fx((-by / bh) * 100)}%`,
      '--delay': `${up(j)}s`,
    };
    let art = '';
    if (it.slide)
      art = `<div class="bi-pcut bg-full">${sprite('bi-pslide', it.slide < 0 ? it.slide * k : 0, 0, bw * k, bh * s, it.box.join(' '), it.art, { '--dx': `${fx(it.slide * k)}px`, '--d': `${fx(3.4 + it.t * 2)}s` })}</div>`;
    else if (it.art || it.foot)
      art = `<svg class="${across ? 'bi-pcut ' : ''}bg-full" viewBox="${it.box.join(' ')}"${across ? ' preserveAspectRatio="none"' : ''}>${it.foot ? oval(2, 0.6, it.foot, '#5a3b33', 2.2, 0.2) : ''}${it.art}</svg>`;
    for (const [cls, [a, b, c, d], drawing, more = {}] of it.on ?? [])
      art += sprite(cls, (a - bx) * s, (b - by) * s, c * s, d * s, `${a} ${b} ${c} ${d}`, drawing, {
        '--u': `${fx(s)}px`,
        ...more,
      });
    inner += el('bi-pup', vars, art);
  });
  return inner;
}

/**
 * Has only the land that's up in the book, and what's printed on the pages for it and for the next one:
 * three lands at once, most of it out of sight, are too much for a phone. Returns what stops it.
 */
function turnPages(box) {
  const sheet = box.querySelector('.bi-pturnflat');
  const lands = [...box.querySelectorAll('.bi-pland')];
  const prints = [...box.querySelectorAll('.bi-pshown')]; // (the upper pages, and then the lower ones)
  /** Leave only those of the lands in `wanted`. One that's put back goes on as if it had been there all along (`now`: how many seconds in). */
  const only = (list, wanted, now) =>
    list.forEach((it, i) => {
      // (one land, or one of its pages)
      const on = wanted.includes(i % LANDS.length);
      if (on && it.classList.contains('bi-paway')) it.style.setProperty('--since', `${fx(now)}s`);
      it.classList.toggle('bi-paway', !on);
    });
  let timer;
  /** Which land is it now? Then wait until the page is turned again. (A timer: with something that listens for "animationiteration", the browser wakes the page for every piece that moves.) */
  const look = () => {
    const now = (sheet.getAnimations()[0]?.currentTime ?? 0) / 1000;
    const turns = (now + FIRST) / TURN + 0.002; // (a moment early counts)
    const n = Math.floor(turns) % LANDS.length;
    only(lands, [n], now);
    only(prints, [n, (n + 1) % LANDS.length], now);
    timer = setTimeout(look, (1 - (turns % 1)) * TURN * 1000);
  };
  look();
  // (what stops it)
  return () => clearTimeout(timer);
}

/** The lower page and the upper one, with nothing on them, in this colour: [top, how tall, view box, drawing] each. */
const blankPages = ({ W, M, fold, top, lip, x0, x1, flare }, colour = '#fff8e8') =>
  [
    [
      fold,
      lip - fold,
      `M${fx(x0)} ${fx(fold)}L${fx(x0 - flare)} ${fx(lip)}H${fx(x1 + flare)}L${fx(x1)} ${fx(fold)}Z`,
    ],
    [top, fold - top, `M${fx(x0)} ${fx(fold)}V${fx(top)}H${fx(x1)}V${fx(fold)}Z`],
  ]
    // (one of the two)
    .map(([y, tall, d]) => [
      y,
      tall,
      `0 ${fx(y)} ${fx(W)} ${fx(tall)}`,
      area(d, colour) +
        `<path d="${d}" style="stroke:#e6d3b1;stroke-width:${fx(M * 0.004)}"/>` +
        area(d, 'url(#bi-pcrease)', 0.5),
    ]);

/**
 * Pop-Up Book: a picture book standing open on a desk: each of its lands in turn folds up out of the
 * pages, stands there for a while, and folds down again as the page is turned.
 */
function popup(r) {
  const p = bookPlan();
  layout.popup = p;
  const { W, H, M, wide, fold, top, lip, pw, x0, x1, flare, u } = p;
  let h = defs(POPUP_PAINT + pageClips(p));
  h += strip(deskAndBook(p), 0, H + 4);
  const deep = lip - fold;
  /** How long ago land `i` began, `early` seconds before its pieces fold up. */
  const since = (i, early = 0) => ({
    '--delay': `${fx(-(FIRST + early + (LANDS.length - i) * TURN) % (TURN * LANDS.length))}s`,
  });
  // ---- what's printed on the pages
  LANDS.forEach((land, i) => {
    h += sprite(
      ['bi-pshown bi-pfirst', 'bi-pshown', 'bi-pshown bi-paway'][i],
      x0,
      top,
      pw,
      fold - top,
      `0 0 ${fx(pw / u)} ${fx((fold - top) / u)}`,
      land.sky(pw / u, (fold - top) / u) + box(0, 0, pw / u, (fold - top) / u, 'url(#bi-pupper)'),
      since(i, 0.4)
    );
  });
  LANDS.forEach((land, i) => {
    // (its upper page)
    h += sprite(
      ['bi-pshown bi-pfirst', 'bi-pshown', 'bi-pshown bi-paway'][i],
      x0 - flare,
      fold,
      pw + flare * 2,
      deep,
      [x0 - flare, fold, pw + flare * 2, deep].map(fx).join(' '),
      floorPrint(land, p),
      since(i, 1.2)
    );
  });
  // ---- the page that's turned: it lifts off the lower one, and comes down on the upper one
  const sheets = blankPages(p);
  const turning = { '--delay': `${-FIRST}s` };
  h += sprite('bi-pturnup', 0, sheets[1][0], W, sheets[1][1], sheets[1][2], sheets[1][3], {
    ...turning,
    'transform-origin': '50% 100%',
  });
  // ---- the lands: every piece in its own place, folding up from its foot
  h += `<div class="bi-pstage bg-full" style="--fold:${fx(fold)}px">`;
  LANDS.forEach((land, i) => {
    // (its pieces)
    const early = FIRST + (LANDS.length - i) * TURN;
    const inner = standing(land, r, p, since(i)['--delay'], (j) =>
      fx(-(early % (TURN * LANDS.length)) + 0.05 * j)
    );
    h += el(`bi-pland ${i ? 'bi-paway' : 'bi-pfirst'} bg-full`, since(i), inner);
  });
  h += '</div>';
  h += sprite('bi-pturnflat', 0, sheets[0][0], W, sheets[0][1], sheets[0][2], sheets[0][3], {
    ...turning,
    'transform-origin': '50% 0',
  });
  h += '<div class="bi-pwin bg-full"></div>';

  // ---- a ribbon to mark the page, and the bookworm along the top of the book
  const rk = M * 0.0022;
  h += sprite(
    'bi-pribbon',
    x1 - 34 * rk,
    lip + M * 0.012,
    26 * rk,
    70 * rk,
    '-13 0 26 70',
    area('M-7 0H7L9 58L2 50L-6 62Z', '#e0533d') + area('M2 0H7L9 58L4 52Z', '#a8372a', 0.6),
    { 'transform-origin': '50% 0' }
  );
  const wk = (M * (wide ? 0.13 : 0.15)) / 46;
  const walk = pw - 60 * wk;
  h += el(
    'bi-pworm',
    {
      left: `${fx(x0 + 6 * wk)}px`,
      top: `${fx(top - M * 0.022 - 28 * wk)}px`,
      width: `${fx(48 * wk)}px`,
      height: `${fx(30 * wk)}px`,
      '--dx': `${fx(walk)}px`,
    },
    sprite('bi-pinch', 0, 0, 48 * wk, 30 * wk, '-25 -28 48 30', WORM[0]) +
      sprite('bi-plook', 0, 0, 48 * wk, 30 * wk, '-25 -28 48 30', WORM[1])
  );
  // ---- what else is on the desk, where there's room
  if (wide) {
    const y = fold + H * 0.05;
    const k = Math.min(M * 0.0022, (x0 - M * 0.05) / 128);
    let things = '';
    for (const [x, art, foot, s] of [
      [x0 * 0.46, PILE, y, k],
      [x1 + x0 * 0.62, PENCILS, y - H * 0.005, k * 1.1],
      [x1 + x0 * 0.5, COCOA, lip - H * 0.03, k * 1.2],
    ])
      things +=
        oval(x + 6 * s, foot, 62 * s * (art === PILE ? 1.05 : 0.5), '#6a4326', 7 * s, 0.28) +
        put(art, x, foot, s);
    h += strip(things, y - 100 * k * 1.1, H);
    h += sprite(
      'bi-steam',
      x1 + x0 * 0.5 - 18 * k,
      lip - H * 0.03 - 92 * k,
      34 * k,
      44 * k,
      '-14 -44 28 44',
      line('M-4 0Q-10-10-4-20T-4-40M5 0Q-1-10 5-20T5-40', '#fffaf0', 3, 0.85)
    );
  }
  return { html: h, after: turnPages };
}

// ---------- the win ----------

/** A paper bird flying right, 40 wide about (0, 0), without its wing, and the wing. */
const PAPER_BIRD = (a, b) =>
  cut('M-16 2L-26-5L-24 3L-28 9L-15 7Q-6 13 5 9Q13 7 15-2L21-3L15-6Q12-11 6-9Q1-7-1-2Q-8-1-16 2Z', a, 0.9) +
  oval(10, -5, 1.3, '#2b2f45') +
  print('M-6 8Q4 11 10 5Q4 1-3 4Z', b);
/** The wing of a paper bird, on its shoulder at (0, 0). */
const PAPER_WING = (b) => cut('M6 2C0-8-10-20-22-22C-18-14-16-6-8 3Q0 6 6 2Z', b, 0.9);
// the colours of the pages that fly over
const FLYING = ['#c9ebee', '#ffe3bd', '#e6dcf5', '#d3ecc0', '#fde0e6', '#fff0c2'];
const LEAFY = ['#f2664b', '#f6b93b', '#7ab55c', '#2f9aa0', '#f49ab0', '#a58ac4', '#4f9a62', '#f0904b'];
/** The giant tree, 200 wide and 236 tall with its foot at (0, 0): trunk and boughs. */
const TRUNK =
  cut(
    'M-20 2Q-9-14-10-60Q-14-88-52-112L-48-118Q-22-106-9-92Q-9-124-22-152L-15-155Q-4-134-1-112Q4-140 20-160L26-156Q12-132 9-98Q24-112 50-120L53-113Q22-98 11-66Q10-16 22 2Q0-5-20 2Z',
    '#9a6a4a',
    1.4
  ) + line('M-5-10Q-3-40-4-70M3-8Q4-40 4-76M-18-104L-38-114M18-98L36-109', '#7a4f34', 1.4, 0.7);
/** Its crown: big round leaves in many colours, some with a letter of the game's name. They fill three lots, which unfold one after the other. */
function crown(r) {
  const lots = ['', '', ''];
  const spots = [];
  for (let tries = 0; spots.length < 44 && tries < 900; tries++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r());
    const [x, y] = [Math.cos(a) * d * 84, -150 + Math.sin(a) * d * 62];
    if (spots.some(([b, c]) => Math.hypot(b - x, c - y) < 19)) continue;
    spots.push([x, y]);
  }
  const letters = [...'LETTERSPHERE'];
  spots.sort((a, b) => a[1] - b[1]);
  spots.forEach(([x, y], i) => {
    // (one leaf)
    const q = between(r, 11.5, 15.5);
    const colour = LEAFY[(i * 3) % LEAFY.length];
    const lettered = i % 3 === 1 && letters.length;
    const inside = lettered
      ? line(LETTERS[letters.shift()], EDGE, 4)
      : line('M0 12V-9M0 4L-6-2M0 4L6-2M0-3L-4-7M0-3L4-7', EDGE, 1.6, 0.75);
    lots[i % 3] += put(
      cut('M0 17C-17 10-17-9 0-19C17-9 17 10 0 17Z', colour, 1.2) + put(inside, 0, 0, lettered ? 0.72 : 1),
      x,
      y,
      q / 15
    );
  });
  return lots;
}

/** The win: page after page flies over, and out of the last one comes a tree full of letters and birds. */
function popupWin(r) {
  const p = layout.popup;
  if (!p) return '';
  const { W, H, M, wide, fold, lip, pw } = p;
  const sheets = blankPages(p);
  let h = '';
  // ---- the pages, each of another colour: they lift off the lower one and come down on the upper one
  // (first the two pages are blank, under all that)
  h +=
    sprite('bi-pcover', 0, sheets[1][0], W, sheets[1][1], sheets[1][2], sheets[1][3], {
      '--t': '0.85s',
    }) +
    sprite('bi-pcover', 0, sheets[0][0], W, sheets[0][1], sheets[0][2], sheets[0][3], { '--t': '0.02s' });
  const flying = FLYING.map((colour, i) => [0.02 + i * 0.11, blankPages(p, colour)]);
  // (--dots: twelve pages at once are a lot for a phone, and they're there for a moment. Only the last one stays)
  for (const [i, [t, [, up]]] of flying.entries())
    h += sprite('bi-pflapup', 0, up[0], W, up[1], up[2], up[3], {
      'transform-origin': '50% 100%',
      '--t': `${fx(t + 0.13)}s`,
      '--dots': i < FLYING.length - 1 ? 1 : 2.6,
    });
  // (the first to go lies on top)
  for (const [t, [flat]] of flying.toReversed())
    h += sprite('bi-pflap', 0, flat[0], W, flat[1], flat[2], flat[3], {
      'transform-origin': '50% 0',
      '--t': `${fx(t)}s`,
      '--dots': 1,
    });
  h += sprite('bi-pcover', 0, sheets[1][0], W, sheets[1][1], sheets[1][2], rayBurst(p), { '--t': '0.95s' });
  // ---- the tree
  const k = Math.min((pw * 1.12) / 200, (fold + (lip - fold) * 0.4 - H * 0.02) / 232) * (wide ? 1 : 0.98);
  const [tx, ty] = [W / 2, fold + (lip - fold) * 0.42];
  /** A part of the tree. */
  const part = (cls, art, t) =>
    sprite(cls, tx - 104 * k, ty - 234 * k, 208 * k, 240 * k, '-104 -234 208 240', art, {
      'transform-origin': `50% ${fx((234 / 240) * 100)}%`,
      '--t': `${fx(t)}s`,
    });
  h += sprite(
    'bi-pcover',
    tx - 90 * k,
    ty - 10 * k,
    180 * k,
    24 * k,
    '-90 -12 180 24',
    oval(0, 0, 84, '#5a3b33', 9, 0.22),
    { '--t': '1s' }
  );
  h += part('bi-pgrow', TRUNK, 0.8);
  crown(r).forEach((art, i) => (h += part('bi-punfold', art, 1 + i * 0.14)));
  // ---- birds that fly out of it, and leaves that come down
  for (let i = 0; i < 9; i++) {
    const right = i % 2 ? 1 : -1;
    const s = M * between(r, 0.085, 0.14);
    const [a, b] = [LEAFY[(i * 3 + 1) % LEAFY.length], LEAFY[(i * 5 + 2) % LEAFY.length]];
    const flat = { left: '0', top: '0', width: '100%', height: '100%' };
    h += el(
      'bi-pbird',
      {
        left: `${fx(tx + between(r, -40, 40) * k - s / 2)}px`,
        top: `${fx(ty - between(r, 110, 190) * k - s / 2)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--dx': `${fx(right * W * between(r, 0.4, 0.75))}px`,
        '--dy': `${fx(-H * between(r, 0.08, 0.36))}px`,
        '--flip': right,
        '--t': `${fx(1.3 + i * 0.14)}s`,
      },
      `<svg class="bg-full" viewBox="-30 -30 60 60">${PAPER_BIRD(a, b)}</svg>${el('bi-pwing bg-full', flat, `<svg class="bg-full" viewBox="-30 -30 60 60">${PAPER_WING(b)}</svg>`)}`
    );
  }
  for (let i = 0; i < 20; i++) {
    const s = M * between(r, 0.03, 0.052);
    h += sprite(
      'bi-pleaf',
      tx + between(r, -95, 95) * k,
      ty - between(r, 120, 215) * k,
      s,
      s,
      '-20 -20 40 40',
      cut('M0 17C-17 10-17-9 0-19C17-9 17 10 0 17Z', LEAFY[i % LEAFY.length], 1.6),
      {
        '--dx': `${fx(M * between(r, -0.16, 0.16))}px`,
        '--dy': `${fx(H * between(r, 0.35, 0.6))}px`,
        '--a': deg(between(r, -260, 260)),
        '--t': `${fx(1.3 + (i % 10) * 0.1)}s`,
      }
    );
  }
  return h;
}
/** Rays printed on the last page's upper half, behind the tree. */
const rayBurst = ({ x0, top, pw, fold, u }) =>
  `<g style="clip-path:url(#bi-pback)" transform="translate(0 0)"><g transform="translate(${fx(x0)} ${fx(top)}) scale(${fx(u)})">${rayPrint(pw / u, (fold - top) / u, '#ffd98f', 0.6)}</g></g>`;

export const POPUP_DESIGNS = { popup };
export const POPUP_WINS = {
  popup: { speed: 1, draw: popupWin, into: '.bi-pwin' },
};
export const POPUP_SEEDS = { popup: 113 };

const POPUP_PAINT =
  lin('bi-pwall', [
    [0, '#fbe6c8'],
    [1, '#fdf0da'],
  ]) +
  lin('bi-pdesk', [
    [0, '#d9a871'],
    [0.4, '#e3b581'],
    [1, '#cf9a62'],
  ]) +
  // the pages are a little darker toward the fold
  lin('bi-pupper', [
    [0, '#5a3b33', 0],
    [0.86, '#5a3b33', 0],
    [1, '#5a3b33', 0.2],
  ]) +
  lin('bi-pcrease', [
    [0, '#5a3b33', 0.26],
    [0.4, '#5a3b33', 0.05],
    [1, '#5a3b33', 0],
  ]);
