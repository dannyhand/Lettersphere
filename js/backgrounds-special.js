// Backgrounds and win effects for the newer Special themes: Newspaper,
// Blueprint, Prism and Winter Lights (token themes), and Night Red's still
// one. (Color-safe has none, to keep it clear.) Same rules as the other
// background files: only transform and opacity animate, layouts come from a
// seeded random generator so a theme always looks the same, and what moves is
// kept small.
// Styles: css/backgrounds-special.css (classes start with bs-).
//
// Each theme here is a design function (`name(r)`, r: the theme's seeded
// random numbers) returning the background's HTML, and a win effect
// (`nameWin(r, W, H)`: W and H the window in px) returning the extra layer's
// HTML. They're exported at the bottom and joined to the rest in
// js/backgrounds.js, which explains both and how a win plays.
// How these themes draw the squares and wheel: css/themes-special.css.

import {
  fx,
  oval,
  el,
  between,
  deg,
  put,
  sprite,
  view,
  strip,
  go,
  lin,
  defs,
  ring,
  screen,
  pick,
  band,
  GLINT,
} from './bg-kit.js';

// Where things the win effects start from were drawn (set by the designs: a win
// only plays over its own theme's background, so the design ran first).
const layout = {};

/** The window: width, height and the smaller of the two (px). */
const win = () => [window.innerWidth, window.innerHeight, Math.min(window.innerWidth, window.innerHeight)];

// ======================================================================
// Night Red
// ======================================================================

/** Night Red: a thin moon and a few dim stars. Nothing moves and nothing is bright. */
function nightRed(r) {
  const [W, H, M] = win();
  let sky = '';
  for (let i = 0; i < 46; i++) {
    sky += `<circle cx="${fx(r() * W)}" cy="${fx(r() * H)}" r="${fx(between(r, 0.6, 1.5))}" style="fill:#d63a30;fill-opacity:${fx(between(r, 0.12, 0.38))}"/>`;
  }
  // the moon: a disc with a slightly bigger black one over it, leaving a crescent
  const mr = M * 0.085;
  const mx = W * 0.8;
  const my = H * 0.13;
  sky +=
    `<circle cx="${fx(mx)}" cy="${fx(my)}" r="${fx(mr)}" style="fill:#8f1f18"/>` +
    `<circle cx="${fx(mx - mr * 0.42)}" cy="${fx(my - mr * 0.14)}" r="${fx(mr * 0.94)}" style="fill:#000"/>`;
  return screen(sky);
}

// ======================================================================
// Newspaper
// ======================================================================

const INK = '#1c1b19';
const PRESS_RED = '#b3261e';

/** Shading for the engraved pictures: lines close together, as a printer's block has them. (light, middle, dark, and a plain sky) */
const inkPaint = () =>
  `<pattern id="bs-fine" width="3.200" height="3.200" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)"><path d="M0 1.600H3.200" style="stroke:${INK};stroke-width:.6"/></pattern>` +
  `<pattern id="bs-mid" width="2.200" height="2.200" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)"><path d="M0 1.100H2.200" style="stroke:${INK};stroke-width:.85"/></pattern>` +
  `<pattern id="bs-dark" width="2.400" height="2.400" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><path d="M0 1.200H2.400M1.200 0V2.400" style="stroke:${INK};stroke-width:.95"/></pattern>` +
  `<pattern id="bs-sky" width="6" height="3.600" patternUnits="userSpaceOnUse"><path d="M0 1.800H6" style="stroke:${INK};stroke-width:.35"/></pattern>`;

// What the drawings below are made of, as styles: outlines, solid black, and
// shaded paper (the shading goes over the paper, so nothing shows through).
const PEN = `fill:none;stroke:${INK};stroke-width:1;stroke-linejoin:round;stroke-linecap:round`;
const HAIR = `fill:none;stroke:${INK};stroke-width:.6;stroke-linecap:round`;
const BLACK = `fill:${INK}`;
const SHADES = { fine: 'url(#bs-fine)', mid: 'url(#bs-mid)', dark: 'url(#bs-dark)' };
/** A shape of paper with a black outline, shaded with 'fine', 'mid' or 'dark' lines (or not at all). */
const inked = (d, shade, w = 1) =>
  `<path d="${d}" style="fill:#f4f1e7;stroke:${INK};stroke-width:${w};stroke-linejoin:round"/>${shade ? `<path d="${d}" style="fill:${SHADES[shade]}"/>` : ''}`;
/** A wheel about (x, y), q its radius, with n spokes. */
function spokedWheel(x, y, q, n, w = 1.6) {
  let d = '';
  for (let i = 0; i < n; i++)
    d += `M${fx(x)} ${fx(y)}L${go(x, y, (i * 360) / n, q)
      .map(fx)
      .join(' ')}`;
  return `<path d="${d}" style="${HAIR}"/><path d="${ring(x, y, q - w / 2)}" style="fill:none;stroke:${INK};stroke-width:${w}"/><path d="${ring(x, y, q * 0.16 + 0.6)}" style="${BLACK}"/>`;
}
/** A square sail hanging from (x - a, y) to (x + a, y), h high, full of wind. */
const sail = (x, y, a, h) =>
  `M${fx(x - a)} ${y}H${fx(x + a)}Q${fx(x + a + h * 0.36)} ${fx(y + h / 2)} ${fx(x + a)} ${fx(y + h)}Q${x} ${fx(y + h * 0.78)} ${fx(x - a)} ${fx(y + h)}Q${fx(x - a + h * 0.36)} ${fx(y + h / 2)} ${fx(x - a)} ${y}Z`;

/**
 * The paper's pictures, which move a little. Each is w x h in units of its own:
 * still is what doesn't move, and moving is a list of what does: [class, [x, y,
 * w, h] (the part of the picture it's in), its drawing, its variables].
 */
const PICTURES = {
  // a steam engine, its wheels going round
  train: () => {
    const puff =
      '<path d="M-12 5Q-19 4-17-2Q-18-9-10-9Q-6-15 1-12Q9-15 12-8Q19-6 16 0Q18 7 10 7Q5 11-1 8Q-8 11-12 5Z" style="fill:#f4f1e7;stroke:#1c1b19;stroke-width:.9"/><path d="M-10 4Q-4 8 4 5M2-8Q9-6 9-1M-13-3Q-12-6-8-6" style="fill:none;stroke:#1c1b19;stroke-width:.6"/>';
    return {
      w: 200,
      h: 112,
      still:
        `<path d="M0 0H200V84H0Z" style="fill:url(#bs-sky)"/>` +
        inked('M0 78Q34 58 70 72Q110 56 146 68Q176 58 200 66V97H0Z', 'fine', 0.7) +
        `<path d="M0 97H200V100H0Z" style="${BLACK}"/>` +
        // the tender and its coal, the cab, the boiler
        `<path d="M5 53Q8 45 13 47Q17 42 22 46Q28 43 33 53Z" style="${BLACK}"/>` +
        inked('M4 52H34V86H4Z', 'mid') +
        inked('M36 28H66V86H36Z', 'fine') +
        `<path d="M41 34H60V49H41Z" style="${BLACK}"/><path d="M31 28Q50 19 71 28V30H31Z" style="${BLACK}"/>` +
        inked('M92 47V39Q92 33 99 33Q106 33 106 39V47ZM114 47V42Q114 38 119 38Q124 38 124 42V47Z', 'mid') +
        inked('M66 46H158Q166 47 166 58Q166 70 158 71H66Z', 'fine') +
        `<path d="M66 60H166Q165 70 158 71H66Z" style="fill:url(#bs-dark)"/><path d="M84 46V71M108 46V71M132 46V71" style="${PEN}"/>` +
        `<path d="M140 46V29L134 14H158L152 29V46ZM132 9H160V14H132ZM158 46H168V73H158Z" style="${BLACK}"/>` +
        inked('M160 36H169V45H160Z', '') +
        `<path d="M66 74H174V78H66Z" style="${BLACK}"/>` +
        inked('M172 78L192 97H168V78Z', '') +
        `<path d="M172 80L188 97M171 84L183 97M170 88L178 97" style="${PEN}"/>` +
        spokedWheel(12, 90, 7, 8) +
        spokedWheel(27, 90, 7, 8),
      moving: [
        [
          'bs-ties',
          [0, 100, 224, 8],
          `<path d="${Array.from({ length: 19 }, (_, i) => `M${i * 12 + 2} 101h8v4h-8Z`).join('')}" style="${BLACK}"/>`,
          { '--dx': `${fx((-12 / 224) * 100)}%` },
        ],
        ...[84, 118].map((x) => ['bs-roll', [x - 16, 66, 32, 32], spokedWheel(x, 82, 15, 12, 2), {}]),
        ['bs-roll', [140, 78, 20, 20], spokedWheel(150, 88, 9, 8), {}],
        [
          'bs-rod',
          [74, 72, 54, 20],
          `<path d="M84 82H118" style="fill:none;stroke:${INK};stroke-width:3;stroke-linecap:round"/><path d="M84 82H118" style="fill:none;stroke:#f4f1e7;stroke-width:1;stroke-linecap:round"/>`,
          { '--r': 6 / 20 },
        ],
        ...[0, 1, 2].map((i) => [
          'bs-puff',
          [126, -12, 40, 26],
          `<g transform="translate(146 2)">${puff}</g>`,
          { '--delay': `${-i * 1.6}s` },
        ]),
      ],
    };
  },
  // a balloon over a valley, drifting up and down
  balloon: () => ({
    w: 104,
    h: 132,
    still:
      `<path d="M0 0H104V104H0Z" style="fill:url(#bs-sky)"/><path d="M8 30Q14 22 22 26Q30 20 34 28M80 78Q86 70 93 75Q100 71 102 78" style="${PEN}"/>` +
      inked('M0 112Q24 94 52 104Q78 92 104 102V132H0Z', 'fine', 0.7) +
      inked('M0 124Q30 110 62 118Q86 112 104 118V132H0Z', 'mid', 0.7) +
      // a church among trees
      inked('M22 110V102L26 90L30 102V110ZM30 110V104H42V110Z', '') +
      `<path d="M29 104L36 98L43 104ZM25 86V91M23.500 88H26.500" style="${PEN}"/><path d="M12 112Q9 104 14 101Q19 104 16 112ZM46 110Q44 104 48 101Q53 104 50 110ZM78 114Q74 105 80 101Q86 105 82 114Z" style="${BLACK}"/>`,
    moving: [
      [
        'bs-aloft',
        [12, 2, 80, 108],
        inked('M52 6C76 6 90 24 88 46C86 64 68 76 61 86H43C36 76 18 64 16 46C14 24 28 6 52 6Z', '') +
          '<path d="M52 6C38 20 36 60 46 86H43C20 50 24 22 52 6ZM52 6C66 20 68 60 58 86H61C84 50 80 22 52 6Z" style="fill:url(#bs-mid)"/>' +
          `<path d="M52 6C38 20 36 60 46 86M52 6C66 20 68 60 58 86M52 6C24 22 20 50 43 86M52 6C80 22 84 50 61 86" style="${HAIR}"/>` +
          `<path d="M16 43Q52 58 88 43L87.500 52Q52 66 16.500 52Z" style="${BLACK}"/><path d="M52 52.500L53.500 55.300L56.600 55.700L54.300 57.800L54.900 60.900L52 59.400L49.100 60.900L49.700 57.800L47.400 55.700L50.500 55.300ZM30 50L31 52L33 52.300L31.500 53.700L31.900 55.800L30 54.800L28.100 55.800L28.500 53.700L27 52.300L29 52ZM74 50L75 52L77 52.300L75.500 53.700L75.900 55.800L74 54.800L72.100 55.800L72.500 53.700L71 52.300L73 52Z" style="fill:#f4f1e7"/>` +
          `<path d="M44 86L47 98M60 86L57 98M52 86V98" style="${HAIR}"/><path d="${ring(49.5, 95.5, 1.7)}${ring(54.5, 95.5, 1.7)}" style="${BLACK}"/>` +
          inked('M45 98H59L57 107H47Z', 'dark'),
        {},
      ],
    ],
  }),
  // a ship under full sail, rolling on the waves
  ship: () => {
    const sails = [
      [48, 20, 10, 14],
      [48, 36, 13, 16],
      [48, 54, 15, 13],
      [76, 12, 11, 15],
      [76, 29, 15, 18],
      [76, 49, 17, 18],
      [102, 24, 9, 13],
      [102, 39, 12, 15],
      [102, 56, 14, 11],
    ]
      .map((s) => sail(...s))
      .join('');
    /** A row of waves along y, from x = 0 to 180, each `long` px. */
    const waves = (y, long, high) => {
      let d = '';
      for (let x = 0; x < 200; x += long)
        d += `M${x} ${y}q${long * 0.3} ${-high} ${long * 0.62} ${-high * 0.3}q${-long * 0.16} ${-high * 0.1} ${-long * 0.12} ${high * 0.5}M${fx(x + long * 0.62)} ${y}q${long * 0.2} ${high * 0.5} ${long * 0.38} 0`;
      return d;
    };
    return {
      w: 156,
      h: 116,
      still: `<path d="M0 0H156V88H0Z" style="fill:url(#bs-sky)"/><path d="M12 26q4-5 8 0q4-5 8 0M126 16q3-4 6 0q3-4 6 0M22 40q3-4 6 0q3-4 6 0" style="${PEN}"/>`,
      moving: [
        [
          'bs-swell',
          [12, 0, 138, 98],
          `<path d="M48 74V12M76 74V4M102 74V16M124 70L148 54M48 12L20 72M76 4L48 12M102 16L76 4M148 54L102 16" style="${PEN}"/><path d="M48 12L38 9L48 6ZM76 4L64 1L76-2ZM102 16L92 13L102 10Z" style="${BLACK}"/>` +
            inked(`${sails}M124 67L104 24L142 58Z`, 'fine', 0.8) +
            inked('M20 70L28 90Q30 96 36 96H106Q114 95 119 86L130 66L112 72H30Z', 'dark') +
            '<path d="M26 79H122L119 85H28Z" style="fill:#f4f1e7;stroke:#1c1b19;stroke-width:.7"/>' +
            `<path d="M36 80h4v4h-4ZM50 80h4v4h-4ZM64 80h4v4h-4ZM78 80h4v4h-4ZM92 80h4v4h-4ZM106 80h4v4h-4Z" style="${BLACK}"/>`,
          {},
        ],
        [
          'bs-wave',
          [0, 84, 196, 34],
          `<path d="M0 94H196V118H0Z" style="fill:#e9e5d9"/><path d="${waves(94, 20, 6)}${waves(110, 20, 6)}" style="${PEN}"/>`,
          { '--dx': `${fx((-20 / 196) * 100)}%`, '--d': '7s' },
        ],
        [
          'bs-wave',
          [-20, 94, 196, 24],
          `<path d="${waves(102, 20, 5).replace(/M(-?[\d.]+) /g, (_, x) => `M${fx(x - 12)} `)}" style="${PEN}"/>`,
          { '--dx': `${fx((20 / 196) * 100)}%`, '--d': '9s' },
        ],
      ],
    };
  },
  // a cat in a top hat on a penny-farthing
  cycle: () => ({
    w: 120,
    h: 136,
    still:
      `<path d="M0 0H120V130H0Z" style="fill:url(#bs-sky);fill-opacity:.8"/><path d="M0 130H120" style="${PEN}"/><path d="M4 133h14M24 133h22M52 133h10M70 133h26M102 133h12" style="${HAIR}"/>` +
      // the frame: its backbone over the small wheel, the fork, the handlebars, the saddle
      `<path d="M48 54Q94 52 100 117M46 94L48 50" style="fill:none;stroke:${INK};stroke-width:2.600;stroke-linecap:round"/><path d="M48 51Q42 44 33 48M48 51Q53 45 60 48" style="fill:none;stroke:${INK};stroke-width:1.800;stroke-linecap:round"/><path d="M56 54Q66 48 78 55Q68 57 56 54Z" style="${BLACK}"/>` +
      // the cat
      inked('M59 53Q53 40 61 30Q72 24 80 36Q86 47 79 54Z', 'dark') +
      `<path d="M62 40Q54 43 49 48" style="fill:none;stroke:${INK};stroke-width:4;stroke-linecap:round"/>` +
      inked(
        'M46 24Q45 14 47 11Q51 12 54 15Q58 13 62 15Q65 12 69 11Q71 15 69 24Q67 33 57.500 33Q48 33 46 24Z',
        'mid'
      ) +
      `<path d="M52 21.500v2.600M62 21.500v2.600M57 27.500h1.600M57.800 27.500Q57 30 54.500 29.500M57.800 27.500Q58.600 30 61 29.500M49 26L39 24M49 28L40 30M66.500 26L76 24M66.500 28L75 30" style="${PEN}"/>` +
      `<path d="M47 14H69V11.500H47ZM50.500 12V1.500H65.500V12Z" style="${BLACK}"/><path d="M50.500 9.500H65.500V7H50.500Z" style="fill:#f4f1e7"/>`,
    moving: [
      [
        'bs-tail',
        [74, 18, 34, 40],
        `<path d="M78 50Q94 50 94 38Q94 28 102 26" style="fill:none;stroke:${INK};stroke-width:4.200;stroke-linecap:round"/>`,
        {},
      ],
      [
        'bs-roll',
        [10, 58, 72, 72],
        `${spokedWheel(46, 94, 35, 22, 2.4)}<path d="M46 94L54 100M50.500 101.500H57.500" style="fill:none;stroke:${INK};stroke-width:2"/>`,
        { '--d': '5s' },
      ],
      ['bs-roll', [88, 106, 24, 24], spokedWheel(100, 118, 11, 8, 1.8), { '--d': '1.6s' }],
    ],
  }),
  // a pocket watch
  watch: () => {
    let ticks = '';
    for (let i = 0; i < 60; i++) {
      const long = i % 15 === 0 ? 6 : i % 5 === 0 ? 4.5 : 2;
      ticks += `M${go(45, 66, i * 6, 27)
        .map(fx)
        .join(' ')}L${go(45, 66, i * 6, 27 - long)
        .map(fx)
        .join(' ')}`;
    }
    let chain = '';
    for (let i = 0; i < 9; i++)
      chain += oval(50 + i * 5.2, 16 - Math.sin(i * 0.42) * 7, 3.2, 1.9, i % 2 ? 60 : -8);
    return {
      w: 96,
      h: 106,
      still:
        `<path d="${chain}" style="${PEN}"/><path d="${ring(45, 19, 7)}" style="fill:none;stroke:${INK};stroke-width:2.600"/>` +
        inked('M40 25H50V32H40Z', 'dark') +
        inked(ring(45, 66, 36), 'mid') +
        inked(ring(45, 66, 30), '') +
        `<path d="${ticks}" style="${PEN}"/><path d="${ring(45, 80, 6.5)}M45 80V75" style="${HAIR}"/>`,
      moving: [
        [
          'bs-hand',
          [15, 36, 60, 60],
          `<path d="M43 68L45 50L47 68Z" style="${BLACK}"/>`,
          { '--d': '360s', '--from': '-52deg' },
        ],
        [
          'bs-hand',
          [15, 36, 60, 60],
          `<path d="M43.800 69L45 41L46.200 69Z" style="${BLACK}"/><path d="${ring(45, 66, 2.4)}" style="${BLACK}"/>`,
          { '--d': '30s', '--from': '60deg' },
        ],
      ],
    };
  },
  // a typewriter, its carriage going along as it types
  typewriter: () => {
    let keys = '';
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 11 - (j % 2); i++)
        keys += ring(26 + j * 0.5 + (j % 2) * 5 + i * 10, 89 + j * 8, 3.1);
    let bars = '';
    for (let a = -76; a <= 76; a += 9.5)
      bars += `M${go(75, 80, a, 7).map(fx).join(' ')}L${go(75, 80, a, 23).map(fx).join(' ')}`;
    const words = [
      [56, 12, 10, 16, 8],
      [56, 20, 14, 7, 12],
      [56, 28, 8, 12, 14],
      [56, 36, 13, 9],
    ]
      .map(([x, y, ...ws]) => {
        let d = '';
        let at = x;
        for (const w of ws) {
          d += `M${at} ${y}h${w}`;
          at += w + 2.6;
        }
        return d;
      })
      .join('');
    return {
      w: 152,
      h: 118,
      still:
        inked('M36 54H116L128 86H24Z', 'mid') +
        inked('M50 82A25 25 0 0 1 100 82Z', '') +
        `<path d="${bars}" style="${PEN}"/>` +
        inked('M20 82H132L142 114H10Z', 'fine') +
        `<path d="${keys}" style="fill:#f4f1e7;stroke:${INK};stroke-width:1.100"/><path d="M48 110H104" style="fill:none;stroke:${INK};stroke-width:3;stroke-linecap:round"/>`,
      moving: [
        [
          'bs-carriage',
          [10, 0, 132, 60],
          inked('M50 3H102V50H50Z', '') +
            `<path d="${words}" style="fill:none;stroke:${INK};stroke-opacity:.7;stroke-width:2"/>` +
            inked('M24 45H128V56H24Z', 'dark') +
            `<path d="${ring(20, 50.5, 5)}${ring(132, 50.5, 5)}M24 43L14 38" style="fill:#f4f1e7;stroke:${INK};stroke-width:1.400"/>`,
          {},
        ],
      ],
    };
  },
  // the puzzle page's own crossword, and a pencil
  crossword: () => {
    const black = [
      '0,0',
      '1,0',
      '4,0',
      '7,0',
      '8,0',
      '0,1',
      '4,1',
      '8,1',
      '2,2',
      '6,2',
      '3,3',
      '5,3',
      '0,4',
      '1,4',
      '7,4',
      '8,4',
      '3,5',
      '5,5',
      '2,6',
      '6,6',
      '0,7',
      '4,7',
      '8,7',
      '0,8',
      '1,8',
      '4,8',
      '7,8',
      '8,8',
    ];
    let lines = '';
    for (let i = 0; i <= 9; i++) lines += `M${4 + i * 10} 6V96M4 ${6 + i * 10}H94`;
    return {
      w: 104,
      h: 102,
      still:
        `<path d="M4 6H94V96H4Z" style="fill:#fbfaf5"/><path d="${black
          .map((b) => b.split(','))
          .map(([x, y]) => `M${4 + x * 10} ${6 + y * 10}h10v10h-10Z`)
          .join('')}" style="${BLACK}"/><path d="${lines}" style="${PEN}"/>` +
        inked('M60 70L90 36Q94 32 98 36Q102 39 98 44L68 77L58 80Z', 'fine') +
        `<path d="M58 80L60 74.500L63.500 78Z" style="fill:${PRESS_RED}"/><path d="M60 70L68 77M87 39.500L95 47" style="${PEN}"/>`,
      moving: [],
    };
  },
  // a comic strip: a cat meets a ball of wool
  comic: () => {
    /** The cat's head about (x, y), 26 wide, with these eyes and mouth. */
    const head = (x, y, face) =>
      `<g transform="translate(${x} ${y})">${inked('M-13-2Q-14-13-11-16Q-7-15-5-11Q0-13 5-11Q7-15 11-16Q14-13 13-2Q12 9 0 9Q-12 9-13-2Z', 'fine')}<path d="${face}M-9 3L-18 1M-9 5L-17 7M9 3L18 1M9 5L17 7" style="${PEN}"/></g>`;
    /** A ball of wool about (x, y), q its radius. */
    const wool = (x, y, q) =>
      `${inked(ring(x, y, q), '')}<path d="M${x - q * 0.9} ${y - q * 0.3}Q${x} ${y - q * 1.1} ${x + q * 0.8} ${y - q * 0.4}M${x - q} ${y + q * 0.1}Q${x} ${y - q * 0.7} ${x + q} ${y}M${x - q * 0.8} ${y + q * 0.5}Q${x} ${y - q * 0.3} ${x + q * 0.9} ${y + q * 0.4}M${x - q * 0.5} ${y - q * 0.8}Q${x + q * 0.4} ${y} ${x - q * 0.1} ${y + q}M${x + q * 0.1} ${y - q}Q${x + q * 0.9} ${y} ${x + q * 0.4} ${y + q * 0.9}" style="${HAIR}"/>`;
    return {
      w: 252,
      h: 84,
      still:
        [0, 86, 172].map((x) => inked(`M${x + 1} 1H${x + 79}V83H${x + 1}Z`, '')).join('') +
        [0, 86, 172]
          .map((x) => `<path d="M${x + 1} 66H${x + 79}V83H${x + 1}Z" style="fill:url(#bs-fine)"/>`)
          .join('') +
        // it sees one
        inked('M12 68Q10 50 20 48Q32 47 34 60V68Z', 'fine') +
        `<path d="M13 64Q3 62 6 50" style="fill:none;stroke:${INK};stroke-width:3;stroke-linecap:round"/>` +
        head(26, 40, 'M-4-3v3M6-3v3M0 3h2') +
        wool(62, 60, 9) +
        `<path d="M46 16L45 28M44 32V32.500" style="fill:none;stroke:${PRESS_RED};stroke-width:3.400;stroke-linecap:round"/>` +
        // it jumps
        inked('M100 46Q112 30 128 34Q134 40 124 48Q112 54 100 46Z', 'fine') +
        `<path d="M102 46Q92 50 90 60M126 46L140 54M120 50L132 60" style="fill:none;stroke:${INK};stroke-width:3;stroke-linecap:round"/>` +
        head(134, 28, 'M-6-5L-3-2L-6 1M6-5L3-2L6 1M-3 4Q0 8 3 4') +
        wool(148, 62, 9) +
        `<path d="M94 26h8M92 33h7M95 19h9" style="${PEN}"/>` +
        // and is all tied up in it
        inked('M188 74Q186 50 210 50Q236 50 234 74Z', 'fine') +
        head(211, 38, 'M-7-3Q-5-6-3-3M3-3Q5-6 7-3M-3 3Q0 6 3 3') +
        `<path d="M184 62Q206 48 238 64M188 72Q212 54 234 72M196 74Q200 46 226 52M192 34Q212 22 232 36M198 27Q216 40 226 28M238 64Q246 70 240 76Q230 80 222 76" style="fill:none;stroke:${PRESS_RED};stroke-width:1.700;stroke-linecap:round"/>`,
      moving: [],
    };
  },
};

/** Words that can't be read, as print looks from too far away: a line of them w px long from (x, y), `size` px high. */
function smallPrint(r, x, y, w, size) {
  let d = '';
  for (let at = 0; at < w - size;) {
    const long = Math.min(w - at, size * between(r, 0.9, 4.6));
    d += `M${fx(x + at)} ${fx(y)}h${fx(long)}`;
    at += long + size * 0.75;
  }
  return d;
}
/** A headline's words, the same way: blocks for its letters, `size` px high, their feet at y. */
function bigPrint(r, x, y, w, size) {
  let d = '';
  let letters = Math.floor(between(r, 3, 9));
  for (let at = 0; at < w - size * 0.5;) {
    const wide = size * between(r, 0.42, 0.66);
    const high = size * (r() < 0.3 ? 1 : 0.74);
    if (at + wide > w) break;
    d += `M${fx(x + at)} ${fx(y)}v${fx(-high)}h${fx(wide)}v${fx(high)}Z`;
    at += wide + size * 0.12;
    if (--letters === 0) {
      letters = Math.floor(between(r, 2, 9));
      at += size * 0.42;
    }
  }
  return d;
}

/**
 * A column of print from the height y0 down to y1, at x and w px wide:
 * headlines and paragraphs. Adds to `ink` ({ big, small }: paths). Returns
 * where its whole paragraphs are: [x, y, width, how many lines].
 */
function setType(r, x, w, y0, y1, ink) {
  const line = 7; // from one line of text to the next
  const spots = [];
  let y = y0;
  let first = true;
  while (y < y1 - 26) {
    if (first || r() < 0.3) {
      const size = w > 150 ? 10 : 8.5;
      const n = first ? 2 : 1 + Math.floor(r() * 2);
      for (let i = 0; i < n && y < y1 - 12; i++) {
        ink.big += bigPrint(r, x, y + size, i === n - 1 ? w * between(r, 0.5, 0.85) : w, size);
        y += size * 1.32;
      }
      y += 5;
      first = false;
    }
    const n = Math.min(4 + Math.floor(r() * 7), Math.floor((y1 - y) / line));
    if (n < 2) break;
    spots.push([x, y, w, n]);
    for (let i = 0; i < n; i++) {
      const indent = i === 0 ? w * 0.09 : 0;
      ink.small += smallPrint(
        r,
        x + indent,
        y + 1.5,
        (i === n - 1 ? w * between(r, 0.3, 0.8) : w) - indent,
        2.4
      );
      y += line;
    }
    y += 6;
  }
  return spots;
}

/** One of PICTURES with its frame, its top left at (x, y) and w px wide: [what's still (SVG), what moves (elements), how high it is]. */
function printed(name, x, y, w) {
  const { w: pw, h: ph, still, moving } = PICTURES[name]();
  const k = w / pw;
  const [X, Y] = [fx(x), fx(y)];
  const art = `<g transform="translate(${X} ${Y}) scale(${+k.toFixed(4)})">${still}</g>${name === 'comic' || name === 'crossword' ? '' : `<path d="M${X} ${Y}h${fx(w)}v${fx(ph * k)}h${fx(-w)}Z" style="fill:none;stroke:${INK};stroke-width:1"/>`}`;
  // (what moves is cut off at the frame)
  const live = moving.length
    ? `<div class="bs-frame" style="left:${X}px;top:${Y}px;width:${fx(w)}px;height:${fx(ph * k)}px">${moving
        .map(([cls, [bx, by, bw, bh], inner, vars]) =>
          sprite(cls, bx * k, by * k, bw * k, bh * k, `${bx} ${by} ${bw} ${bh}`, inner, vars)
        )
        .join('')}</div>`
    : '';
  return [art, live, ph * k];
}

/** Where the paper's own name goes: the menu's sign, name and pills land in it: { c0, c1 (the first column and the last), y0, y1 }. */
function nameplate(W, H, wide, n) {
  // (the menu's column is about 735 px high, in the middle of the window)
  const sign = Math.max(75, (H - 735) / 2 + 101);
  if (wide && H < 500) return { c0: 0, c1: Math.floor(n / 2) - 1, y0: H * 0.12, y1: H * 0.79 };
  const half = n > 6 ? Math.ceil(n / 4) : 1;
  return {
    c0: wide ? n / 2 - half : 0,
    c1: wide ? n / 2 + half - 1 : n - 1,
    y0: Math.max(14, sign - 66),
    y1: sign + 168,
  };
}

/**
 * Newspaper: a page with a place for its name (the menu's own title comes
 * there), columns of print that can't be read, and engraved pictures that move
 * a little: a steam engine, a balloon, a ship, a cat on a penny-farthing. Here
 * and there a paragraph is still being set, line by line.
 */
function newspaper(r) {
  const { W, H, M, wide } = view();
  const m = Math.max(12, Math.round(W * 0.03)); // the page's margin
  const n = wide ? (W < 760 ? 4 : W < 1100 ? 6 : W < 1800 ? 8 : 10) : W < 560 ? 3 : W < 1100 ? 4 : 6;
  const gut = Math.max(9, Math.round(W * 0.011)); // between columns
  const cw = (W - 2 * m - gut * (n - 1)) / n;
  /** The left edge of column c. */
  const colX = (c) => m + c * (cw + gut);
  /** How wide `span` columns are, with what's between them. */
  const across = (span) => cw * span + gut * (span - 1);
  const plate = nameplate(W, H, wide, n);
  const last = H - Math.max(10, m * 0.7);
  // what goes where: [picture, its first column, how many columns, how far down (0 to 1)]
  const places = wide
    ? H < 500
      ? [
          ['train', n / 2, 2, 0.13],
          ...(n > 4
            ? [
                ['cycle', n - 1, 1, 0.13],
                ['watch', n - 1, 1, 0.6],
              ]
            : []),
        ]
      : n > 6
        ? [
            ['train', 0, 2, 0.12],
            ['balloon', 0, 1, 0.46],
            ['watch', 1, 1, 0.72],
            ['comic', n / 2 - 1, 2, 0.8],
            ['ship', n - 2, 2, 0.08],
            ['cycle', n - 1, 1, 0.52],
            ['typewriter', n - 2, 1, 0.76],
            ['crossword', n / 2 - 2, 1, 0.52],
          ]
        : [
            ['train', 0, 2, 0.1],
            ['balloon', 0, 1, 0.5],
            ['ship', n - 2, 2, 0.1],
            ['cycle', n - 1, 1, 0.56],
            ['typewriter', 1, 1, 0.76],
            ['watch', n - 2, 1, 0.72],
          ]
    : [
        ['train', 0, 2, plate.y1 / H + 0.115],
        ['ship', n - 1, 1, plate.y1 / H + 0.055],
        ['balloon', 0, 1, 0.755],
        ['cycle', n - 1, 1, 0.76],
        ['typewriter', 1, 1, 0.872],
        ...(n > 3 ? [['watch', 2, 1, 0.8]] : []),
      ];
  const busy = Array.from({ length: n }, () => []); // the parts of each column that aren't for print: [top, bottom]
  let page = '';
  let live = '';
  for (const [name, c, span, down] of places) {
    const [art, moves, tall] = printed(name, colX(c), H * down, across(span));
    page += art;
    live += moves;
    for (let i = c; i < c + span; i++) busy[i].push([H * down - 9, H * down + tall + 7]);
  }
  for (let c = plate.c0; c <= plate.c1; c++) busy[c].push([plate.y0 - 8, plate.y1 + 10]);
  // the print, in what's left of each column, and the lines between them
  const ink = { big: '', small: '' };
  const spots = [];
  let rules = '';
  const top = Math.max(8, H * 0.012);
  const y0 = top + 24;
  for (let c = 0; c < n; c++) {
    let y = y0 + 10;
    for (const [a, b] of [...busy[c].sort((p, q) => p[0] - q[0]), [last, last]]) {
      if (a - y > 22) spots.push(...setType(r, colX(c), cw, y, a, ink));
      y = Math.max(y, b);
    }
  }
  // (a line between two columns, except where something goes across both)
  for (let c = 1; c < n; c++) {
    const x = fx(colX(c) - gut / 2);
    const both = busy[c].filter((b) => busy[c - 1].some((a) => a[0] === b[0] && a[1] === b[1]));
    let y = y0 + 10;
    for (const [a, b] of [...both.sort((p, q) => p[0] - q[0]), [last, last]]) {
      if (a - y > 40) rules += `M${x} ${fx(y)}V${fx(a)}`;
      y = Math.max(y, b);
    }
  }
  // the top of the page, and the lines round the place for the name
  const [px, pw] = [colX(plate.c0), across(plate.c1 - plate.c0 + 1)];
  let heavy = `M${m} ${fx(top)}H${fx(W - m)}`;
  let thin = `M${m} ${fx(top + 4)}H${fx(W - m)}M${m} ${fx(y0)}H${fx(W - m)}`;
  for (const [y, s] of [
    [plate.y0, 1],
    [plate.y1, -1],
  ]) {
    heavy += `M${fx(px)} ${fx(y)}h${fx(pw)}`;
    thin += `M${fx(px)} ${fx(y + s * 4)}h${fx(pw)}`;
  }
  ink.small +=
    smallPrint(r, m, top + 14, W * 0.16, 2.6) + smallPrint(r, W - m - W * 0.16, top + 14, W * 0.16, 2.6);
  const fold = H * 0.5;
  const cup = [W * (wide ? 0.62 : 0.6), H * (wide ? 0.9 : 0.94), M * 0.11]; // (where a coffee cup has stood)
  page =
    defs(inkPaint()) +
    screen(
      `<g style="opacity:.62">${page}</g><path d="${ink.small}" style="fill:none;stroke:${INK};stroke-opacity:.27;stroke-width:2.100"/><path d="${ink.big}" style="fill:${INK};fill-opacity:.42"/>` +
        `<path d="${rules}" style="fill:none;stroke:${INK};stroke-opacity:.2;stroke-width:1"/><path d="${heavy}" style="fill:none;stroke:${INK};stroke-opacity:.6;stroke-width:2.500"/><path d="${thin}" style="fill:none;stroke:${INK};stroke-opacity:.45;stroke-width:1"/>` +
        `<g transform="translate(${cup.slice(0, 2).map(fx).join(' ')})" style="fill:none;stroke:#8a5a2b"><circle r="${fx(cup[2])}" style="stroke-opacity:.16;stroke-width:4"/><circle r="${fx(cup[2] * 1.03)}" style="stroke-opacity:.2;stroke-width:1.500;stroke-dasharray:${fx(cup[2] * 3.4)} ${fx(cup[2] * 0.7)}"/></g>` +
        // the fold across the middle
        `<path d="M0 ${fx(fold - 8)}H${W}V${fx(fold)}H0Z" style="fill:${INK};fill-opacity:.045"/><path d="M0 ${fx(fold)}H${W}" style="fill:none;stroke:${INK};stroke-opacity:.14;stroke-width:1"/><path d="M0 ${fx(fold + 1)}H${W}V${fx(fold + 7)}H0Z" style="fill:#fff;fill-opacity:.35"/>`
    );
  // two or three paragraphs that are still being set: a cover slides off each line in turn
  const setting = spots.filter(([, y, , k]) => k > 3 && k < 9 && y > plate.y1 && y < H * 0.92);
  const D = 16;
  for (const [i, share] of (n > 4 ? [0.12, 0.5, 0.86] : [0.3, 0.8]).entries()) {
    const spot = setting[Math.floor(setting.length * share)];
    if (!spot) continue;
    const [x, y, w, k] = spot;
    for (let j = 0; j < k; j++)
      live += el('bs-set', {
        left: `${fx(x)}px`,
        top: `${fx(y + j * 7 - 1.5)}px`,
        width: `${fx(w + 1)}px`,
        '--d': `${D}s`,
        '--delay': `${fx(j * 0.6 - D - i * 5)}s`,
      });
  }
  return page + live;
}

// The news on the win's front pages: what each picture shows, about (0, 0) and
// 90 across x 62 high.
const NEWS = [
  // a trophy between laurels
  () => {
    let leaves = '';
    for (const side of [-1, 1])
      for (let i = 0; i < 7; i++) {
        const [x, y] = [side * (22 + Math.sin(i * 0.5) * 9), 22 - i * 7.2];
        leaves +=
          oval(x + side * 4, y, 4.6, 1.9, side * (-38 - i * 7)) +
          oval(x - side * 3.4, y - 3, 4.2, 1.8, side * (52 - i * 5));
      }
    return (
      `<path d="${leaves}" style="fill:${INK}"/>` +
      `<path d="M-13-19Q-23-19-21-8Q-19 0-9 1M13-19Q23-19 21-8Q19 0 9 1" style="fill:none;stroke:${INK};stroke-width:2.600"/>` +
      inked('M-14-24H14V-11Q14 3 4 8V14H9L12 23H-12L-9 14H-4V8Q-14 3-14-11Z', 'mid', 1.2) +
      `<path d="M0-18L2.600-12.300L8.800-11.700L4.200-7.500L5.500-1.400L0-4.600L-5.500-1.400L-4.200-7.500L-8.800-11.700L-2.600-12.300Z" style="fill:${PRESS_RED}"/>`
    );
  },
  // a rocket going up
  () =>
    `<path d="M-45 31Q-36 18-24 23Q-14 14-4 21Q6 13 16 21Q26 15 34 23Q42 20 45 27V31Z" style="fill:#f4f1e7;stroke:${INK};stroke-width:1"/><path d="M-7.500 9Q-11 17-6 21Q-5 17.500-3 18.500Q-2.500 24 0 29Q2.500 24 3 18.500Q5 17.500 6 21Q11 17 7.500 9Z" style="fill:${PRESS_RED};stroke:${INK};stroke-width:.8;stroke-linejoin:round"/><path d="M-3.500 9Q-4 15 0 20Q4 15 3.500 9Z" style="fill:#fbfaf5"/><path d="M-32-22l1.200 3 3 1.200-3 1.200-1.200 3-1.200-3-3-1.200 3-1.200ZM30-24l1.200 3 3 1.200-3 1.200-1.200 3-1.200-3-3-1.200 3-1.200ZM26 0l1 2.300 2.300 1-2.300 1-1 2.300-1-2.300-2.300-1 2.300-1ZM-24 2l1 2.300 2.300 1-2.300 1-1 2.300-1-2.300-2.300-1 2.300-1Z" style="fill:${INK}"/>` +
    inked('M-9 0L-18 11V15L-8 9ZM9 0L18 11V15L8 9Z', 'dark', 1.1) +
    inked('M0-30Q11-18 9 9H-9Q-11-18 0-30Z', 'fine', 1.2) +
    inked(ring(0, -9, 4.6), '', 1.4) +
    `<path d="M-7.500-18.500H7.500M-9 4H9" style="fill:none;stroke:${INK};stroke-width:1.200"/>`,
  // a star that shines
  () => {
    let rays = '';
    for (let i = 0; i < 32; i++)
      rays += `M${go(0, 2, i * 11.25, 24)
        .map(fx)
        .join(' ')}L${go(0, 2, i * 11.25, i % 2 ? 31 : 38)
        .map(fx)
        .join(' ')}`;
    return (
      `<path d="${rays}" style="fill:none;stroke:${INK};stroke-width:1.300;stroke-linecap:round"/>` +
      `<path d="M0-21L6.200-7.200L21.200-5.500L10.100 4.700L13.100 19.500L0 12.100L-13.100 19.500L-10.100 4.700L-21.200-5.500L-6.200-7.200Z" style="fill:${PRESS_RED};stroke:${INK};stroke-width:1.400;stroke-linejoin:round"/>` +
      '<path d="M-5.500 0v3M5.500 0v3M-4 6.500Q0 10 4 6.500" style="fill:none;stroke:#fbfaf5;stroke-width:1.800;stroke-linecap:round"/>'
    );
  },
];

/** A front page, 108 x 142, with one of the NEWS (0, 1 or 2) on it. */
function frontPage(r, story) {
  let heads = bigPrint(r, 8, 19, 92, 11) + bigPrint(r, 8, 35, 92, 8);
  let text = '';
  for (let i = 0; i < 3; i++)
    for (let y = 113; y < 136; y += 3.4) text += smallPrint(r, 8 + i * 31.6, y, 28.6, 1.3);
  heads += bigPrint(r, 8, 108, 60, 5.4);
  return (
    '<path d="M3 4H111V145H3Z" style="fill:#1c1b19;fill-opacity:.2"/><path d="M0 0H108V142H0Z" style="fill:#fbfaf5;stroke:#1c1b19;stroke-width:.8"/>' +
    `<path d="M8 5H100M8 23.500H100" style="fill:none;stroke:${INK};stroke-width:1.400"/><path d="${heads}" style="fill:${INK}"/>` +
    `<path d="M9 39H99V101H9Z" style="fill:url(#bs-sky);stroke:${INK};stroke-width:.9"/><g transform="translate(54 70)">${NEWS[story]()}</g>` +
    `<path d="${text}" style="fill:none;stroke:${INK};stroke-opacity:.6;stroke-width:1.300"/><path d="M38 111V136M69.600 111V136" style="fill:none;stroke:${INK};stroke-opacity:.5;stroke-width:.5"/>`
  );
}

/** A folded paper, 100 x 70, for the ones that fly by. */
function foldedPaper(r) {
  let text = '';
  for (let y = 26; y < 60; y += 4) text += smallPrint(r, 50, y, 42, 1.8);
  return (
    '<path d="M4 5H100V70H4Z" style="fill:#1c1b19;fill-opacity:.18"/><path d="M0 0H97V66H0Z" style="fill:#fbfaf5;stroke:#1c1b19;stroke-width:1"/>' +
    `<path d="${bigPrint(r, 6, 15, 84, 10)}" style="fill:${INK}"/><path d="M6 19H91" style="fill:none;stroke:${INK};stroke-width:1.200"/><path d="M6 24H44V60H6Z" style="fill:url(#bs-mid);stroke:${INK};stroke-width:.8"/><path d="${text}" style="fill:none;stroke:${INK};stroke-opacity:.6;stroke-width:1.700"/>`
  );
}

/** Win: extra, extra! Front pages spin out of nowhere and land on the desk with the news, and more papers go tumbling by. */
function newspaperWin(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  let h = '';
  for (let i = 0; i < 6; i++) {
    const s = M * between(r, 0.17, 0.25);
    const ltr = i % 2 === 0;
    h += sprite('bs-paper', 0, 0, s, s * 0.7, '0 0 100 70', foldedPaper(r), {
      '--x0': `${fx(ltr ? -s * 1.2 : W + s * 0.2)}px`,
      '--x1': `${fx(ltr ? W + s * 0.2 : -s * 1.2)}px`,
      '--y0': `${fx(H * between(r, 0.1, 0.9))}px`,
      '--y1': `${fx(H * between(r, 0.05, 0.85))}px`,
      '--lift': `${fx(-H * between(r, 0.08, 0.2))}px`,
      '--turn': deg((ltr ? 1 : -1) * between(r, 540, 900)),
      '--t': `${fx(i * 0.3 + r() * 0.15)}s`,
      '--d': `${fx(between(r, 1.5, 2.1))}s`,
    });
  }
  // the front pages: [where the middle lands (parts of the window), how big (of M), how it lies (degrees)]
  const pages = wide
    ? [
        [0.12, 0.3, 0.38, -11],
        [0.87, 0.33, 0.38, 9],
        [0.17, 0.78, 0.35, 8],
        [0.82, 0.8, 0.35, -10],
      ]
    : [
        [0.18, 0.17, 0.36, -13],
        [0.83, 0.2, 0.36, 11],
        [0.24, 0.87, 0.4, 10],
        [0.77, 0.86, 0.4, -9],
      ];
  const first = Math.floor(r() * 3);
  pages.forEach(([x, y, size, turn], i) => {
    const w = M * size;
    const tall = (w * 142) / 108;
    h += sprite(
      'bs-spinin',
      W * x - w / 2,
      H * y - tall / 2,
      w,
      tall,
      '0 0 108 142',
      frontPage(r, (first + i) % 3),
      {
        '--x': `${fx(W * (0.5 - x))}px`,
        '--y': `${fx(H * (0.5 - y))}px`,
        '--turn': deg(turn),
        '--t': `${fx(0.125 + i * 0.375)}s`,
      }
    );
  });
  return h;
}

// ======================================================================
// Blueprint
// ======================================================================

const LINE = 'fill:none;stroke:#f4f8ff;stroke-linecap:round;stroke-linejoin:round';
// a drawing's line weights: outline, fine detail, centre line (dash-dot), dimension line
const OUT = `${LINE};stroke-width:1.5`;
const FINE = `${LINE};stroke-width:.8`;
const CENTRE = `${LINE};stroke-width:.6;stroke-dasharray:7 2 1.5 2;stroke-opacity:.8`;
const DIM = `${LINE};stroke-width:.6;stroke-opacity:.85`;
const PENCIL = '#ffd84a'; // yellow: what's marked by hand

/** A dimension line from (x0,y0) to (x1,y1), vertical or horizontal: end ticks and arrowheads. */
function dimension(x0, y0, x1, y1) {
  const v = x0 === x1;
  const t = 3; // half a tick; an arrowhead's size
  /** The short stroke across the line's end at (x, y). */
  const tick = (x, y) => (v ? `M${x - t} ${y}h${t * 2}` : `M${x} ${y - t}v${t * 2}`);
  /** An arrowhead whose point is at (x, y), opening towards the middle of the line (s: 1 at the start, -1 at the end). */
  const head = (x, y, s) =>
    v
      ? `M${x - 1.6} ${y + s * t}L${x} ${y}L${x + 1.6} ${y + s * t}`
      : `M${x + s * t} ${y - 1.6}L${x} ${y}L${x + s * t} ${y + 1.6}`;
  return `<path d="M${x0} ${y0}L${x1} ${y1}${tick(x0, y0)}${tick(x1, y1)}${head(x0, y0, 1)}${head(x1, y1, -1)}" style="${DIM}"/>`;
}

// The numbers 1 to 5 as strokes, about (0, 0) and 8 high.
const DIGITS = [
  'M-1.500-3L.500-4V4',
  'M-2.500-2.500Q-2-4 0-4Q2.500-4 2.500-2Q2.500-.500-2.500 4H2.500',
  'M-2.500-3.500Q2.500-5.500 2.500-2Q2.500 0 0 0Q2.500 0 2.500 2Q2.500 5-2.500 3.500',
  'M1.500 4V-4L-3 1.500H3',
  'M2.500-4H-2V-.500Q2.500-1.500 2.500 1.700Q2.500 4.800-2.500 3.500',
];
/** A numbered mark: its line starts at the part, (x, y), and its circle is at (x1, y). */
const marked = (n, x, y, x1) =>
  `<path d="M${x} ${y}H${x1 - 8}M${x + 2.5} ${y}a2.500 2.500 0 1 0-5 0a2.500 2.500 0 1 0 5 0" style="${DIM}"/><path d="${ring(x1, y, 8)}" style="${FINE}"/><g transform="translate(${x1} ${y}) scale(.95)"><path d="${DIGITS[n - 1]}" style="${LINE};stroke-width:1.200"/></g>`;

/** A cat's head seen from the front, about (0, 0) and 27 wide: its outline, as a path. */
const CAT_HEAD = 'M-13-2Q-14-13-11-16Q-7-15-5-11Q0-13 5-11Q7-15 11-16Q14-13 13-2Q12 9 0 9Q-12 9-13-2Z';

/** The rocket cut open, as a drawing, 200 wide and 536 high: its tip is at (100, 10), its engine's end at 486. The pilot is at (100, 176). */
function rocketPlan() {
  let hatching = '';
  for (let y = 142; y < 426; y += 8) hatching += `M62 ${y}l6-5M132 ${y}l6-5`;
  let crates = '';
  // (what's on the crates: single letters)
  for (const [x, y, letter] of [
    [73, 278, 'M-3-4V4H3'],
    [91, 278, 'M-4-4H4M0-4V4'],
    [109, 278, 'M3-3.500Q-3-5.500-3-2Q-3 0 0 0Q3 .500 3 2.500Q3 5-3.500 3.500'],
    [82, 260, 'M3-4H-3V4H3M-3 0H2'],
    [100, 260, 'M-3 4V-4H0Q3-4 3-1.700Q3 .500 0 .500H-3M0 .500L3 4'],
  ])
    crates += `M${x} ${y}h18v18h-18Z${letter
      .replace(/M(-?[\d.]+)([ -][\d.-]+)/g, (_, a, b) => `M${fx(+a + x + 9)} ${fx(+b + y + 9)}`)
      .replace(/([VHLQ])([^MVHLQ]+)/g, (_, cmd, nums) => {
        const n = nums.match(/-?\d*\.?\d+/g).map(Number);
        if (cmd === 'V') return `V${fx(n[0] + y + 9)}`;
        if (cmd === 'H') return `H${fx(n[0] + x + 9)}`;
        return cmd + n.map((v, i) => fx(v + (i % 2 ? y : x) + 9)).join(' ');
      })}`;
  const fin = 'M62 336L16 450V496L62 446M58 358L23 453V480L58 441';
  return (
    `<path d="M100-24V536" style="${CENTRE}"/>` +
    // the hull and its walls, the floors, the spike on its tip
    `<path d="M100 10C122 40 138 84 138 130V430H62V130C62 84 78 40 100 10ZM100 10V-10" style="${OUT}"/><path d="${ring(100, -13, 3)}M100 27C117 52 132 90 132 130V424H68V130C68 90 83 52 100 27Z" style="${FINE}"/><path d="${hatching}" style="${DIM};stroke-opacity:.5"/><path d="M62 130H138M62 214H138M62 300H138M62 392H138" style="${OUT}"/><path d="M68 134H132M68 218H132M68 304H132M68 396H132" style="${DIM}"/>` +
    // the instruments in its nose
    `<path d="${ring(100, 92, 15)}${oval(100, 92, 15, 5)}${oval(100, 92, 5, 15)}M100 107V130M90 130L100 118L110 130" style="${FINE}"/>` +
    // the cabin: a round window with the pilot in it, and lockers
    `<path d="${ring(100, 172, 30)}" style="${OUT}"/><path d="${ring(100, 172, 24.5)}M70 138h9v9h-9ZM121 138h9v9h-9ZM70 200h9v9h-9ZM121 200h9v9h-9Z" style="${FINE}"/><path d="${Array.from({ length: 8 }, (_, i) => ring(...go(100, 172, i * 45 + 22, 27.2), 1.1)).join('')}" style="fill:#f4f8ff"/>` +
    `<g transform="translate(100 177) scale(1.150)"><path d="${CAT_HEAD}" style="${OUT}"/><path d="M-9 3L-17 1M-9 5L-16 7M9 3L17 1M9 5L16 7M-2 2H2L0 4ZM0 4Q-2 7-4.500 5.500M0 4Q2 7 4.500 5.500" style="${FINE}"/></g>` +
    // the hold: crates of letters under a net
    `<path d="${crates}" style="${FINE}"/><path d="M70 296L78 256M130 296L122 256M78 256H122" style="${DIM}"/>` +
    // two tanks, the pump, the engine and its bell
    `<path d="M84 308Q96 308 96 320V372Q96 384 84 384Q72 384 72 372V320Q72 308 84 308ZM116 308Q128 308 128 320V372Q128 384 116 384Q104 384 104 372V320Q104 308 116 308Z" style="${OUT}"/><path d="M72 332q4-3 8 0t8 0t8 0M104 346q4-3 8 0t8 0t8 0M76 342h10M78 352h14M76 362h8M108 356h12M112 366h8M84 384V400H92M116 384V400H108M100 418V430" style="${FINE}"/><path d="${ring(100, 408, 9)}M94 408H106M100 402V414" style="${FINE}"/>` +
    `<path d="M82 430L66 486H134L118 430" style="${OUT}"/><path d="M78 446H122M73 462H127M69 476H131" style="${FINE}"/><path d="M74 494Q100 552 126 494" style="${FINE};stroke-dasharray:3.500 3.500"/>` +
    // its fins, how big it is, and its parts numbered
    `<path d="${fin}" style="${OUT}"/><path d="${fin}" transform="matrix(-1 0 0 1 200 0)" style="${OUT}"/>` +
    dimension(-12, 10, -12, 486) +
    dimension(16, 520, 184, 520) +
    `<path d="M94 10H-17M60 486H-17M16 500V525M184 500V525" style="${DIM};stroke-opacity:.45"/>` +
    marked(1, 115, 92, 178) +
    marked(2, 130, 160, 178) +
    marked(3, 118, 266, 178) +
    marked(4, 122, 330, 178) +
    marked(5, 110, 408, 178)
  );
}

/** The outline of a gear about (0, 0): its teeth go by the size of the circle it rolls on (q, the pitch circle). */
function toothed(teeth, q) {
  let d = '';
  const step = 360 / teeth;
  for (let i = 0; i < teeth; i++) {
    /** A corner of this tooth: k out from the middle, t of a tooth round from its own. */
    const p = (k, t) =>
      go(0, 0, 90 + (i + t) * step, k)
        .map(fx)
        .join(' ');
    d += `${i ? 'L' : 'M'}${p(q - 2.8, -0.31)}L${p(q + 2.4, -0.15)}L${p(q + 2.4, 0.15)}L${p(q - 2.8, 0.31)}`;
  }
  return `${d}Z`;
}
/** A gear about (0, 0), turned by `turn` degrees, with holes in it. */
function gearWheel(teeth, q, turn) {
  let holes = '';
  for (let i = 0; i < 5; i++) holes += ring(...go(0, 0, i * 72, q * 0.56), q * 0.19);
  return `<g transform="rotate(${fx(turn)})"><path d="${toothed(teeth, q)}" style="${OUT}"/><path d="${ring(0, 0, q * 0.84)}${q > 20 ? holes : ''}" style="${FINE}"/><path d="${ring(0, 0, q * 0.24)}" style="${OUT}"/><path d="M0 ${fx(-q * 0.24)}V${fx(-q * 0.12)}" style="${OUT}"/></g>`;
}

/**
 * The smaller drawings on the sheet. Each is w x h in units of its own: still is
 * what doesn't move, and moving is a list of what does: [class, [x, y, w, h]
 * (the part of the drawing it's in), its drawing, its variables].
 */
const PLANS = {
  // three gears that turn each other
  gears: () => {
    const T = 2.4; // (the size of a tooth: a gear's circle is this times its teeth)
    const a = { x: 44, y: 66, n: 14, turn: 0 };
    /** A gear with n teeth that meets gear a in direction `way` (degrees, 0 is right, clockwise), its teeth between a's. */
    const beside = (way, n) => {
      const far = (a.n + n) * T;
      const [x, y] = go(a.x, a.y, 90 + way, far);
      const at = ((way - a.turn) * a.n) / 360; // (where the point they meet at falls among a's teeth)
      return { x, y, n, turn: way + 180 - ((0.5 - at) * 360) / n };
    };
    const all = [a, beside(-38, 8), beside(41, 10)];
    let marks = '';
    for (const { x, y, n } of all)
      marks += `M${fx(x - n * T - 7)} ${fx(y)}h${fx(n * T * 2 + 14)}M${fx(x)} ${fx(y - n * T - 7)}v${fx(n * T * 2 + 14)}`;
    return {
      w: 122,
      h: 134,
      still: `<path d="${marks}" style="${CENTRE}"/>`,
      moving: all.map(({ x, y, n, turn }, i) => {
        const q = n * T + 4;
        return [
          i ? 'bg-spin-rev' : 'bg-spin',
          [x - q, y - q, q * 2, q * 2],
          `<g transform="translate(${fx(x)} ${fx(y)})">${gearWheel(n, n * T, turn)}</g>`,
          { '--d': `${fx((n / 14) * 42)}s` },
        ];
      }),
    };
  },
  // a pair of compasses drawing a circle
  compasses: () => ({
    w: 116,
    h: 116,
    still: `<path d="${ring(58, 58, 36)}" style="${FINE};stroke-dasharray:3 3"/><path d="M12 58H104M58 12V104" style="${CENTRE}"/><path d="M58 94A36 36 0 0 1 26.800 40" style="${LINE};stroke-width:1.600;stroke:${PENCIL}"/>`,
    moving: [
      [
        'bs-round',
        [0, 0, 116, 116],
        `<path d="M76 12L58 58M76 12L94 54" style="${OUT}"/><path d="M94 54V58" style="${LINE};stroke-width:2.600;stroke:${PENCIL}"/><path d="${ring(76, 10, 4.5)}M76 5.500V1M66.500 36H85.500" style="${OUT}"/><path d="${ring(58, 58, 1.6)}" style="fill:#f4f8ff"/>`,
        { '--d': '48s' },
      ],
    ],
  }),
  // a light bulb, glowing a little
  bulb: () => ({
    w: 104,
    h: 104,
    still:
      `<path d="M41 64C31 56 26 46 26 38A26 26 0 0 1 78 38C78 46 73 56 63 64Z" style="${OUT}"/><path d="M42 64H62V71H42ZM44 71H60V77H44ZM48 77Q52 82 56 77" style="${OUT}"/><path d="M43 67.500H61M45 74H59M46 64V50L49 42 52 50 55 42 58 50V64" style="${FINE}"/>` +
      `<path d="M52 4V90M18 38H86" style="${CENTRE}"/>${dimension(26, 96, 78, 96)}<path d="M26 42V99M78 42V99" style="${DIM};stroke-opacity:.45"/>`,
    moving: [
      [
        'bs-glowing',
        [14, 0, 76, 76],
        `<circle cx="52" cy="38" r="24.500" style="fill:${PENCIL};fill-opacity:.32"/><path d="M46 64V50L49 42 52 50 55 42 58 50V64" style="${LINE};stroke:${PENCIL};stroke-width:1.500"/><path d="${[-80, -48, -16, 16, 48, 80].map((a) => `M${go(52, 38, a, 30).map(fx).join(' ')}L${go(52, 38, a, 36).map(fx).join(' ')}`).join('')}" style="${LINE};stroke:${PENCIL};stroke-width:1.400"/>`,
        {},
      ],
    ],
  }),
  // a five-pointed star set out on its two circles
  star: () => {
    const pts = Array.from({ length: 10 }, (_, i) =>
      go(52, 52, i * 36, i % 2 ? 16 : 40)
        .map(fx)
        .join(' ')
    );
    let spokes = '';
    for (let i = 0; i < 5; i++)
      spokes += `M52 52L${go(52, 52, i * 72, 47)
        .map(fx)
        .join(' ')}`;
    return {
      w: 104,
      h: 104,
      still:
        `<path d="${ring(52, 52, 40)}${ring(52, 52, 16)}" style="${FINE};stroke-dasharray:3 3"/><path d="${spokes}" style="${CENTRE}"/>` +
        `<path d="M${pts.join('L')}Z" style="${OUT}"/><path d="M52 52L${go(52, 52, 107, 40).map(fx).join(' ')}" style="${DIM}"/><path d="M52 30A22 22 0 0 1 72.900 45.200" style="${LINE};stroke-width:1.200;stroke:${PENCIL}"/>`,
      moving: [],
    };
  },
  // a block with letters on it, seen from a corner
  block: () => ({
    w: 112,
    h: 116,
    still:
      `<path d="M56 12L94 34V78L56 100L18 78V34Z M18 34L56 56L94 34M56 56V100" style="${OUT}"/>` +
      // (a letter on each side, as it looks from there)
      `<g transform="matrix(.866 .5 0 1 37 67)"><path d="M-8-11V11H8" style="${LINE};stroke-width:3"/></g><g transform="matrix(.866 -.5 0 1 75 67)"><path d="M9-11H-7V11H9M-7 0H5" style="${LINE};stroke-width:3"/></g><g transform="matrix(.866 .5 -.866 .5 56 34)"><path d="M-9-10H9M0-10V11" style="${LINE};stroke-width:3"/></g>` +
      `<path d="M56 4V108M10 29.500L102 82.500M102 29.500L10 82.500" style="${CENTRE}"/><path d="M12 38V82M9 38H15M9 82H15M98 82L62 103M100 85L96 79M64 106L60 100" style="${DIM}"/>`,
    moving: [],
  }),
  // a flying machine that beats its wings
  flyer: () => {
    const wing =
      'M74 46Q40 14 4 20Q13 30 11 44Q24 37 32 50Q44 41 53 56Q62 47 74 54ZM74 46L11 44M74 47L32 50M74 49L53 56';
    return {
      w: 164,
      h: 104,
      still:
        `<path d="M66 54H98L92 74Q82 82 72 74Z" style="${OUT}"/><path d="M68 60H96M70 66H94M72 78L64 98H100L92 78M71 82H93M68 90H96M82 80V98" style="${FINE}"/><path d="M82 4V102" style="${CENTRE}"/>` +
        // (its pilot's a cat, too)
        `<g transform="translate(82 44) scale(.74)"><path d="${CAT_HEAD}" style="${OUT}"/><path d="M-6-3v2.500M6-3v2.500M-2 2H2M-9 3L-16 1M9 3L16 1M-13-5H13" style="${FINE}"/></g>`,
      moving: [
        [
          'bs-flap',
          [2, 12, 76, 48],
          `<path d="${wing}" style="${OUT}"/>`,
          { '--turn': '9deg', 'transform-origin': '94% 76%' },
        ],
        [
          'bs-flap',
          [86, 12, 76, 48],
          `<g transform="matrix(-1 0 0 1 164 0)"><path d="${wing}" style="${OUT}"/></g>`,
          { '--turn': '-9deg', 'transform-origin': '6% 76%' },
        ],
      ],
    };
  },
  // a planet, and a moon that goes round it
  planet: () => ({
    w: 120,
    h: 120,
    still:
      `<path d="${ring(60, 60, 44)}" style="${FINE};stroke-dasharray:3 3"/><path d="M8 60H112M60 8V112" style="${CENTRE}"/><path d="${ring(60, 60, 21)}" style="${OUT}"/>` +
      `<path d="M39.500 55Q60 63 80.500 55M41.500 69.500Q60 77 78.500 69.500M44 46.500Q60 53 76 46.500" style="${FINE}"/><path d="M40 66Q22 76 28 80Q42 86 72 70Q100 54 92 46Q88 42 79 51" style="${OUT}"/>`,
    moving: [
      [
        'bs-round',
        [8, 8, 104, 104],
        `<path d="${ring(60, 16, 6.5)}" style="fill:#173f8a;stroke:#f4f8ff;stroke-width:1.500"/><path d="${ring(58, 14.5, 1.6)}${ring(62.5, 18, 1.1)}" style="${FINE}"/>`,
        { '--d': '36s' },
      ],
    ],
  }),
};

/** One of PLANS with its middle at (x, y), `size` px across the longer way: [what's still (SVG), what moves (elements)]. */
function drafted(name, x, y, size) {
  const { w, h, still, moving } = PLANS[name]();
  const k = size / Math.max(w, h);
  const [x0, y0] = [x - (w * k) / 2, y - (h * k) / 2];
  return [
    put(still, x0, y0, k),
    moving
      .map(([cls, [bx, by, bw, bh], inner, vars]) =>
        sprite(
          `bs-draw ${cls}`,
          x0 + bx * k,
          y0 + by * k,
          bw * k,
          bh * k,
          `${fx(bx)} ${fx(by)} ${fx(bw)} ${fx(bh)}`,
          inner,
          vars
        )
      )
      .join(''),
  ];
}

/**
 * A place across the sheet, from 0 (left) to 1 (right), in px. On a big window
 * on its side the drawings keep to the two ends, as far apart from each other
 * as they'd be in one 1.6 times as wide as it's high.
 */
const along = (x, W, H) => (W < H * 1.15 || H < 500 ? W * x : x < 0.5 ? H * 1.6 * x : W - H * 1.6 * (1 - x));

/** Where the rocket stands: [the left of its drawing, its top, how much bigger than its drawing]. */
function rocketSpot(W, H, wide) {
  // on a phone held upright, the pilot's window comes between the crossword and
  // the wheel, and the fins below the menu's buttons
  if (!wide) {
    const k = (H * 0.365) / 314;
    return [W / 2 - 100 * k, H * 0.56 - 172 * k, k];
  }
  const k = (H * 0.83) / 486;
  return [along(H < 500 ? 0.5 : 0.84, W, H) - 100 * k, H * 0.07, k];
}

/** The paper: a fine grid with every fifth line heavier, a border with a scale along two sides, and a title block. */
function draftingSheet(r, W, H, M, wide) {
  const g = 20;
  const b = Math.max(7, Math.round(M * 0.02));
  let scale = '';
  for (let i = 1; i * 10 < H - b * 2; i++)
    scale += `M${b} ${b + i * 10}h${i % 10 === 0 ? 11 : i % 5 === 0 ? 8 : 4.5}`;
  for (let i = 1; i * 10 < W - b * 2; i++)
    scale += `M${b + i * 10} ${b}v${i % 10 === 0 ? 11 : i % 5 === 0 ? 8 : 4.5}`;
  // the title block: along the bottom on a phone held upright, or in the corner
  const [tw, th] = wide ? [Math.min(W * 0.3, M * 0.46), M * 0.1] : [W - 2 * b, Math.max(26, H * 0.034)];
  const [tx, ty] = [b, H - b - th];
  const cut = [0.16, 0.56, 0.8].map((t) => fx(tx + tw * t));
  const s = Math.min(th * 0.0125, tw * 0.0019); // (the game's own sign in it: three letters joined by a swipe)
  const lettering =
    smallPrint(r, +cut[0] + 8, ty + th * 0.36, tw * 0.34, 2.6) +
    smallPrint(r, +cut[0] + 8, ty + th * 0.68, tw * 0.26, 2.6) +
    smallPrint(r, +cut[1] + 8, ty + th * 0.5, tw * 0.17, 2.6) +
    smallPrint(r, +cut[2] + 8, ty + th * 0.5, tw * 0.13, 2.6);
  return (
    defs(
      `<pattern id="bs-grid" width="${g}" height="${g}" patternUnits="userSpaceOnUse"><path d="M${g} 0H0V${g}" style="fill:none;stroke:#f4f8ff;stroke-opacity:.07;stroke-width:1"/></pattern>` +
        `<pattern id="bs-squares" width="${g * 5}" height="${g * 5}" patternUnits="userSpaceOnUse"><path d="M${g * 5} 0H0V${g * 5}" style="fill:none;stroke:#f4f8ff;stroke-opacity:.13;stroke-width:1"/></pattern>`
    ) +
    screen(
      `<path d="M0 0H${W}V${H}H0Z" style="fill:url(#bs-grid)"/><path d="M0 0H${W}V${H}H0Z" style="fill:url(#bs-squares)"/>` +
        `<path d="M${b} ${b}H${W - b}V${H - b}H${b}Z" style="fill:none;stroke:#f4f8ff;stroke-opacity:.4;stroke-width:1.5"/><path d="${scale}" style="fill:none;stroke:#f4f8ff;stroke-opacity:.35;stroke-width:1"/>` +
        `<path d="M${fx(tx)} ${fx(ty)}h${fx(tw)}v${fx(th)}h${fx(-tw)}Z" style="fill:#173f8a;fill-opacity:.75;stroke:#f4f8ff;stroke-opacity:.45;stroke-width:1.2"/><path d="${cut.map((x) => `M${x} ${fx(ty)}v${fx(th)}`).join('')}" style="fill:none;stroke:#f4f8ff;stroke-opacity:.35;stroke-width:1"/><path d="${lettering}" style="fill:none;stroke:#f4f8ff;stroke-opacity:.6;stroke-width:2"/>` +
        put(
          `<path d="M-24 16H18L2-22" style="${LINE};stroke-width:5"/><path d="${ring(-24, 16, 9)}${ring(18, 16, 9)}${ring(2, -22, 9)}" style="fill:#f4f8ff"/>`,
          tx + tw * 0.08,
          ty + th * 0.5,
          s,
          s
        )
    )
  );
}

/**
 * Blueprint: an engineer's sheet. A rocket cut open, with a cat at its window,
 * numbered parts and measurements; and round it, gears that turn each other,
 * compasses drawing a circle, a flying machine, a bulb and more.
 */
function blueprint(r) {
  const { W, H, M, wide } = view();
  // [drawing, x (as for along), y (a part of the window's height), how big (a part of its shorter side)]
  const places = wide
    ? H < 500
      ? [
          ['gears', 0.1, 0.32, 0.4],
          ['compasses', 0.31, 0.72, 0.36],
          ['planet', 0.93, 0.26, 0.34],
          ['star', 0.68, 0.84, 0.28],
          ['bulb', 0.68, 0.24, 0.26],
        ]
      : [
          ['gears', 0.115, 0.23, 0.34],
          ['flyer', 0.285, 0.13, 0.3],
          ['compasses', 0.1, 0.62, 0.3],
          ['bulb', 0.245, 0.42, 0.2],
          ['block', 0.265, 0.74, 0.25],
          ['star', 0.68, 0.14, 0.2],
          ['planet', 0.665, 0.84, 0.26],
        ]
    : [
        ['gears', 0.17, 0.165, 0.32],
        ['planet', 0.85, 0.15, 0.3],
        ['bulb', 0.13, 0.47, 0.22],
        ['star', 0.875, 0.46, 0.22],
        ['compasses', 0.15, 0.655, 0.28],
        ['block', 0.87, 0.65, 0.24],
        ['flyer', 0.165, 0.865, 0.28],
      ];
  let art = '';
  let live = '';
  for (const [name, x, y, size] of places) {
    const [still, moves] = drafted(name, along(x, W, H), H * y, M * size);
    art += still;
    live += moves;
  }
  const [rx, ry, k] = rocketSpot(W, H, wide);
  layout.blueprint = { W, H, M, wide, rocket: [rx, ry, k] };
  // (the pilot blinks now and then: it's the eyes that move)
  const eyes = `<path d="M-6-4.500v5M6-4.500v5" style="${LINE};stroke-width:2.600"/>`;
  return (
    draftingSheet(r, W, H, M, wide) +
    screen(`<g style="opacity:.55">${art}${put(rocketPlan(), rx, ry, k)}</g>`) +
    live +
    sprite(
      'bs-draw bs-blink',
      rx + 88 * k,
      ry + 164 * k,
      24 * k,
      18 * k,
      '-10.400 -11.300 20.800 15.600',
      eyes
    )
  );
}

const NAVY = '#10306e';
/** The rocket as it is once it's built: 200 wide, over the same place as its drawing. The pilot waves (its paw is PAW, which moves). */
function builtRocket() {
  const edge = `stroke:${NAVY};stroke-width:2.400;stroke-linejoin:round`;
  const fin = 'M62 336L16 450V496L62 446Z';
  let rivets = '';
  for (const y of [140, 206, 236, 292, 378]) for (const x of [68, 76, 124, 132]) rivets += ring(x, y, 1.4);
  return (
    `<path d="M100 10V-10" style="fill:none;stroke:#f4f8ff;stroke-width:2.400"/><path d="${ring(100, -13, 4)}" style="fill:${PENCIL};${edge}"/>` +
    // the bell of its engine, the fins, the hull with its shaded side
    `<path d="M82 430L66 486H134L118 430Z" style="fill:#8ea8d8;${edge}"/><path d="M78 446H122M73 462H127M69 476H131" style="fill:none;stroke:${NAVY};stroke-width:1.600"/>` +
    `<path d="${fin}" style="fill:${PENCIL};${edge}"/><path d="${fin}" transform="matrix(-1 0 0 1 200 0)" style="fill:#efb62f;${edge}"/>` +
    `<path d="M62 130H138V430H62Z" style="fill:#f4f8ff"/><path d="M114 130H138V430H114Z" style="fill:#c5d6f8"/>` +
    `<path d="M100 10C122 40 138 84 138 130H62C62 84 78 40 100 10Z" style="fill:${PENCIL}"/><path d="M100 10C122 40 138 84 138 130H114C114 84 110 40 100 10Z" style="fill:#efb62f"/>` +
    `<path d="M62 214H138V230H62ZM62 392H138V400H62Z" style="fill:#3f73d6"/><path d="${rivets}" style="fill:#7f9fdc"/>` +
    // the star on its side
    `<path d="M100 268L107.600 285L126 287L112.200 299.200L116.200 317.300L100 307.900L83.800 317.300L87.800 299.200L74 287L92.400 285Z" style="fill:${PENCIL};${edge}"/>` +
    `<path d="M88 340H112V372Q112 378 106 378H94Q88 378 88 372Z" style="fill:#c5d6f8;stroke:${NAVY};stroke-width:1.800"/><path d="M106 360v4" style="fill:none;stroke:${NAVY};stroke-width:2.400;stroke-linecap:round"/>` +
    `<path d="M100 10C122 40 138 84 138 130V430H62V130C62 84 78 40 100 10ZM62 130H138" style="fill:none;${edge}"/>` +
    // the window and the pilot
    `<path d="${ring(100, 172, 30)}" style="fill:#c5d6f8;${edge}"/><path d="${ring(100, 172, 24)}" style="fill:#17418f;stroke:${NAVY};stroke-width:1.800"/>` +
    `<g transform="translate(100 179) scale(1.080)"><path d="${CAT_HEAD}" style="fill:#f4f8ff;stroke:${NAVY};stroke-width:1.600;stroke-linejoin:round"/><path d="M-10.500-13.500L-7-10.500L-10.500-7ZM10.500-13.500L7-10.500L10.500-7Z" style="fill:#ffb3c1"/><path d="M-8-2Q-6-5-4-2M4-2Q6-5 8-2M-9 3L-14 2M9 3L14 2M0 3Q-2 6-4.500 4.500M0 3Q2 6 4.500 4.500" style="fill:none;stroke:${NAVY};stroke-width:1.500;stroke-linecap:round"/><path d="M-1.800 1.200H1.800L0 3.200Z" style="fill:${NAVY}"/></g>`
  );
}
/** The pilot's paw, waving at the window: about (0, 0) at its elbow, 14 wide. */
const PAW = `<path d="M-4 6V-7Q-5-14 0-14Q5-14 4-7V6Z" style="fill:#f4f8ff;stroke:${NAVY};stroke-width:1.600"/><path d="M-1.500-13V-9.500M1.500-13V-9.500" style="fill:none;stroke:${NAVY};stroke-width:1"/>`;
/** The fire under the rocket: about (0, 0) at the top, 60 wide and 130 high. */
const ROCKET_FIRE =
  '<path d="M-29 0Q-37 48-17 76Q-15 64-9 70Q-7 104 0 130Q7 104 9 70Q15 64 17 76Q37 48 29 0Z" style="fill:#ff7a3d"/><path d="M-21 0Q-26 40-10 58Q-7 54-4 60Q-2 84 0 98Q2 84 4 60Q7 54 10 58Q26 40 21 0Z" style="fill:#ffd84a"/><path d="M-11 0Q-13 26 0 58Q13 26 11 0Z" style="fill:#ffffff"/>';
/** A cloud of smoke about (0, 0), 100 across. */
const ROCKET_SMOKE = `<path d="M-40 22Q-52 18-48 4Q-54-10-40-16Q-38-32-22-32Q-12-44 4-38Q18-46 28-34Q44-34 44-18Q54-8 46 4Q52 20 38 24Q28 36 14 30Q0 40-12 31Q-28 36-40 22Z" style="fill:#f4f8ff"/><path d="M-34 18Q-20 28-10 20Q4 30 16 20Q30 26 38 14Q30 30 14 30Q0 40-12 31Q-26 34-34 18Z" style="fill:#c5d6f8"/>`;

/**
 * Win: the drawing comes to life. The rocket stands there built and painted, its
 * pilot waving; it lights its engine, climbs off the sheet in a cloud of smoke,
 * and the drawing is stamped as done.
 */
function blueprintWin(r, W, H) {
  const { M, wide, rocket } = layout.blueprint;
  const [rx, ry, k] = rocket;
  const [cx, foot] = [rx + 100 * k, ry + 486 * k];
  // the smoke: clouds that roll out along the ground to both sides
  let h = '';
  for (let i = 0; i < 10; i++) {
    const s = M * between(r, 0.2, 0.32);
    const side = i % 2 ? 1 : -1;
    h += sprite('bs-smoke', cx - s / 2, foot + 34 * k - s / 2, s, s, '-52 -48 104 96', ROCKET_SMOKE, {
      '--dx': `${fx(side * M * between(r, 0.08, 0.52))}px`,
      '--dy': `${fx(M * between(r, -0.13, 0.05))}px`,
      '--t': `${fx(0.625 + (i % 5) * 0.125)}s`,
    });
  }
  // the rocket with its fire, and the pilot's paw: they go up together
  /** A part of it: the box it's in, in the drawing's own units. */
  const part = (cls, [x, y, w, tall], inner, vars) =>
    sprite(cls, x * k, (y + 24) * k, w * k, tall * k, `${x} ${y} ${w} ${tall}`, inner, vars);
  h += el(
    'bs-launch',
    {
      left: `${fx(rx)}px`,
      top: `${fx(ry - 24 * k)}px`,
      width: `${fx(200 * k)}px`,
      height: `${fx(524 * k)}px`,
      '--up': `${fx(-(ry + 640 * k))}px`,
    },
    part('bs-fire', [66, 484, 68, 134], `<g transform="translate(100 484)">${ROCKET_FIRE}</g>`, {}) +
      part('bg-shape', [0, -24, 200, 524], builtRocket(), {}) +
      part('bs-wave-paw', [108, 160, 24, 30], `<g transform="translate(120 182)">${PAW}</g>`, {})
  );
  // stars where it goes off the top
  for (let i = 0; i < 9; i++) {
    const s = M * between(r, 0.05, 0.09);
    const a = 100 + i * 20 + between(r, -6, 6);
    const [dx, dy] = go(0, 0, a, M * between(r, 0.16, 0.42));
    h += sprite(
      'bs-burst',
      cx - s / 2,
      H * 0.02 - s / 2,
      s,
      s,
      '-12 -12 24 24',
      `<path d="M0-11L3.200-3.800L11-3.200L5-.200L6.800 9L0 4.500L-6.800 9L-5-.200L-11-3.200L-3.200-3.800Z" style="fill:${i % 3 ? PENCIL : '#f4f8ff'}"/>`,
      {
        '--dx': `${fx(dx)}px`,
        '--dy': `${fx(dy)}px`,
        '--turn': deg(between(r, -160, 160)),
        '--t': `${fx(2.25 + (i % 3) * 0.125)}s`,
      }
    );
  }
  // the stamp: a tick in a circle
  const q = M * (wide ? 0.2 : 0.25);
  const [sx, sy] = wide ? [along(0.13, W, H), H * 0.5] : [W * 0.82, H * 0.86]; // (clear of the card that says the level's done)
  h += sprite(
    'bs-stamp',
    sx - q / 2,
    sy - q / 2,
    q,
    q,
    '-50 -50 100 100',
    `<path d="${ring(0, 0, 45)}${ring(0, 0, 36)}" style="fill:none;stroke:${PENCIL};stroke-width:4"/><path d="M-18 1L-5 15L20-15" style="fill:none;stroke:${PENCIL};stroke-width:9;stroke-linecap:round;stroke-linejoin:round"/>`,
    {}
  );
  return h;
}

// ======================================================================
// Prism
// ======================================================================

// The colours of a rainbow, from the outside in.
const RAINBOW = ['#ff4a5e', '#ff9632', '#ffd83a', '#46c86e', '#3cb4e6', '#5a6cf0', '#a45aeb'];
// What a cut crystal's faces look like: mostly pale, here and there a flash of colour.
const FACETS = [
  '#ffffff',
  '#ffffff',
  '#f3f6ff',
  '#dfe8fb',
  '#cddbf6',
  '#e9dff8',
  '#f7e8f5',
  '#def1f3',
  '#b9c9ee',
];
const FLASHES = ['#ffb9c3', '#ffd3a3', '#ffee9c', '#b4eec4', '#b0dcff', '#cbbcff'];

/** What Prism is painted with: the rainbow along a sliver of light (from red to violet), the sky in the panes, and the floor. */
const prismPaint = () =>
  lin(
    'bs-rainbow',
    [
      [0, '#ff4a5e', 0],
      [0.1, '#ff4a5e'],
      [0.25, '#ff9632'],
      [0.4, '#ffd83a'],
      [0.56, '#46c86e'],
      [0.73, '#3c96f0'],
      [0.9, '#9a5aeb'],
      [1, '#9a5aeb', 0],
    ],
    [0, 0, 1, 0]
  ) +
  lin('bs-daylight', [
    [0, '#cfe5ff'],
    [0.6, '#eaf4ff'],
    [1, '#ffffff'],
  ]) +
  lin('bs-board', [
    [0, '#fbfbfd'],
    [1, '#f3f4f9'],
  ]);

// The shapes the crystals are cut to: the corners of each, in a box 100 x 130
// with the ring they hang by at (50, 8), and the middle of its face.
const CUTS = {
  drop: [
    [50, 16],
    [65, 44],
    [79, 78],
    [72, 106],
    [50, 122],
    [28, 106],
    [21, 78],
    [35, 44],
  ],
  ball: Array.from({ length: 10 }, (_, i) => go(50, 56, i * 36, 40)),
  icicle: [
    [50, 16],
    [64, 30],
    [66, 62],
    [50, 128],
    [34, 62],
    [36, 30],
  ],
  heart: [
    [50, 32],
    [64, 18],
    [84, 22],
    [90, 44],
    [74, 72],
    [50, 98],
    [26, 72],
    [10, 44],
    [16, 22],
    [36, 18],
  ],
  kite: [
    [50, 16],
    [70, 34],
    [82, 54],
    [66, 84],
    [50, 112],
    [34, 84],
    [18, 54],
    [30, 34],
  ],
};
/** A cut crystal: one of CUTS, its faces picked by r. (100 x 130, hanging by its ring at the top.) */
function cutCrystal(r, cut) {
  const outer = CUTS[cut];
  const n = outer.length;
  const mid = [0, 1].map((k) => outer.reduce((sum, p) => sum + p[k], 0) / n);
  /** The corner between corners i and i + 1, part of the way to the middle. */
  const inner = outer.map((p, i) => {
    const q = outer[(i + 1) % n];
    return [0, 1].map((k) => mid[k] + ((p[k] + q[k]) / 2 - mid[k]) * 0.58);
  });
  const faces = [];
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [outer[i], outer[(i + 1) % n], inner[i], inner[(i + 1) % n]];
    faces.push([a, b, c], [c, d, b], [c, d, mid]);
  }
  let h = '';
  let edges = '';
  for (const face of faces) {
    const d = `M${face.map((p) => p.map(fx).join(' ')).join('L')}Z`;
    h += `<path d="${d}" style="fill:${r() < 0.2 ? pick(r, FLASHES) : pick(r, FACETS)}"/>`;
    edges += d;
  }
  return (
    `${h}<path d="${edges}" style="fill:none;stroke:#8b98c6;stroke-opacity:.55;stroke-width:.8;stroke-linejoin:round"/><path d="M${outer.map((p) => p.map(fx).join(' ')).join('L')}Z" style="fill:none;stroke:#7f8bb8;stroke-width:1.600;stroke-linejoin:round"/>` +
    // the ring it hangs by, and light along one of its edges
    `<circle cx="50" cy="${outer[0][1] - 5}" r="4.500" style="fill:none;stroke:#8f9bc4;stroke-width:2"/><path d="M${[outer[n - 1], outer[n - 2]].map(([x, y]) => `${fx(x + (mid[0] - x) * 0.12)} ${fx(y + (mid[1] - y) * 0.12)}`).join('L')}" style="fill:none;stroke:#ffffff;stroke-width:2.600;stroke-linecap:round"/>`
  );
}

/** A sliver of rainbow about (0, 0), 100 long from red to violet, soft along its edges. */
const SLIVER = [
  [11, 0.2],
  [7.5, 0.34],
  [3.6, 0.6],
]
  .map(
    ([k, o]) =>
      `<path d="M-50 0Q0 ${-k * 1.5} 50 0Q0 ${k * 1.5}-50 0Z" style="fill:url(#bs-rainbow);fill-opacity:${o}"/>`
  )
  .join('');

/** A sliver of light on the wall, thrown by the crystal at (cx, cy) in direction `a` (degrees, 0 is up) and `far` px away, `long` px long: it wanders to and fro. */
function thrown(r, cx, cy, a, far, long) {
  const [x, y] = go(cx, cy, a, far);
  const [tx, ty] = go(0, 0, a + 90, long * between(r, 0.35, 0.8) * (r() < 0.5 ? 1 : -1)); // (sideways, as the crystal turns)
  return el(
    'bs-tilt',
    { left: `${fx(x)}px`, top: `${fx(y)}px`, transform: `rotate(${deg(a - 90)})` },
    sprite('bs-sliver', -long / 2, -long * 0.09, long, long * 0.18, '-50 -9 100 18', SLIVER, {
      '--dx': `${fx(Math.hypot(tx, ty) * 0.12)}px`,
      '--dy': `${fx(Math.sign(tx || 1) * Math.hypot(tx, ty))}px`,
      '--o': fx(between(r, 0.55, 1)),
      '--d': `${fx(between(r, 9, 17))}s`,
      '--delay': `${fx(-r() * 17)}s`,
    })
  );
}

/** A window w x h at (x, y): the sky in its panes, its frame, and thin curtains to both sides. */
function brightWindow(x, y, w, h) {
  const bar = w * 0.028;
  let bars = '';
  for (let i = 1; i < 3; i++) bars += `M${fx(x + (w * i) / 3)} ${fx(y)}v${fx(h)}`;
  for (let i = 1; i < 4; i++) bars += `M${fx(x)} ${fx(y + (h * i) / 4)}h${fx(w)}`;
  /** A curtain at one side (s: -1 left, 1 right). */
  const curtain = (s) => {
    const edge = s < 0 ? x - w * 0.14 : x + w * 1.14;
    const into = -s * w;
    let folds = '';
    for (let i = 1; i < 5; i++)
      folds += `M${fx(edge + into * 0.085 * i)} ${fx(y - h * 0.05)}Q${fx(edge + into * (0.085 * i + 0.03))} ${fx(y + h * 0.5)} ${fx(edge + into * 0.07 * i)} ${fx(y + h * 1.12)}`;
    return `<path d="M${fx(edge)} ${fx(y - h * 0.05)}h${fx(into * 0.42)}Q${fx(edge + into * 0.4)} ${fx(y + h * 0.55)} ${fx(edge + into * 0.3)} ${fx(y + h * 1.12)}H${fx(edge)}Z" style="fill:#ffffff;fill-opacity:.72"/><path d="${folds}" style="fill:none;stroke:#cdd3e4;stroke-opacity:.8;stroke-width:1.500"/>`;
  };
  return (
    `<path d="M${fx(x)} ${fx(y)}h${fx(w)}v${fx(h)}h${fx(-w)}Z" style="fill:url(#bs-daylight)"/>` +
    `<path d="M${fx(x + w * 0.08)} ${fx(y + h * 0.32)}q${fx(w * 0.04)} ${fx(-w * 0.13)} ${fx(w * 0.18)} ${fx(-w * 0.09)}q${fx(w * 0.1)} ${fx(-w * 0.13)} ${fx(w * 0.22)} 0q${fx(w * 0.13)} 0 ${fx(w * 0.1)} ${fx(w * 0.09)}ZM${fx(x + w * 0.5)} ${fx(y + h * 0.6)}q${fx(w * 0.05)} ${fx(-w * 0.1)} ${fx(w * 0.15)} ${fx(-w * 0.06)}q${fx(w * 0.1)} ${fx(-w * 0.09)} ${fx(w * 0.18)} ${fx(w * 0.02)}q${fx(w * 0.1)} 0 ${fx(w * 0.07)} ${fx(w * 0.04)}Z" style="fill:#ffffff"/>` +
    `<path d="${bars}" style="fill:none;stroke:#ffffff;stroke-width:${fx(bar)}"/><path d="${bars}" transform="translate(${fx(bar * 0.5)} ${fx(bar * 0.5)})" style="fill:none;stroke:#c3cade;stroke-opacity:.7;stroke-width:1"/>` +
    `<path d="M${fx(x)} ${fx(y)}h${fx(w)}v${fx(h)}h${fx(-w)}Z" style="fill:none;stroke:#ffffff;stroke-width:${fx(bar * 2)}"/><path d="M${fx(x - bar)} ${fx(y - bar)}h${fx(w + bar * 2)}v${fx(h + bar * 2)}h${fx(-w - bar * 2)}ZM${fx(x + bar)} ${fx(y + bar)}h${fx(w - bar * 2)}v${fx(h - bar * 2)}h${fx(-w + bar * 2)}Z" style="fill:none;stroke:#c3cade;stroke-width:1"/>` +
    `<path d="M${fx(x - bar * 2.4)} ${fx(y + h + bar)}h${fx(w + bar * 4.8)}v${fx(bar * 1.6)}h${fx(-w - bar * 4.8)}Z" style="fill:#ffffff;stroke:#c3cade;stroke-width:1"/>` +
    curtain(-1) +
    curtain(1) +
    `<path d="M${fx(x - w * 0.2)} ${fx(y - h * 0.055)}h${fx(w * 1.4)}" style="fill:none;stroke:#b4bcd4;stroke-width:${fx(bar * 0.9)};stroke-linecap:round"/>`
  );
}
/** The sun through a window, on the wall: 3 x 4 panes of light, slanting. Its top left at (x, y), w x h px. */
function sunPatch(x, y, w, h) {
  let d = '';
  const [pw, ph] = [w / 3, h / 4];
  const slant = 0.42; // (how far down it goes for every px across)
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 3; i++) {
      const [a, b] = [x + i * pw + pw * 0.05, x + (i + 1) * pw - pw * 0.05];
      const top = y + j * ph + ph * 0.04;
      const low = y + (j + 1) * ph - ph * 0.04;
      d += `M${fx(a)} ${fx(top + (a - x) * slant)}L${fx(b)} ${fx(top + (b - x) * slant)}V${fx(low + (b - x) * slant)}L${fx(a)} ${fx(low + (a - x) * slant)}Z`;
    }
  return `<path d="${d}" style="fill:#fffdf3"/>`;
}

const FUR_LINE = '#8f98b8';
/** The white cat's parts, in a box 100 x 100 with the floor at y = 96. It sits facing left, looking up. */
const CAT_TAIL = `<path d="M78 90Q98 92 94 74Q91 62 97 54" style="fill:none;stroke:${FUR_LINE};stroke-width:10.500;stroke-linecap:round"/><path d="M78 90Q98 92 94 74Q91 62 97 54" style="fill:none;stroke:#ffffff;stroke-width:7.500;stroke-linecap:round"/>`;
const CAT_SITTING =
  `<path d="M42 95Q38 74 48 60Q56 50 68 54Q86 62 86 95Z" style="fill:#ffffff;stroke:${FUR_LINE};stroke-width:1.600;stroke-linejoin:round"/><path d="M86 95Q88 72 74 62Q80 78 70 95Z" style="fill:#e3e7f2"/>` +
  `<path d="M62 95Q58 78 72 75M42 95H56Q56 89 50 89M50 89Q47 78 49 70" style="fill:none;stroke:${FUR_LINE};stroke-width:1.500;stroke-linecap:round"/>` +
  // its head, tipped back
  `<g transform="translate(46 40) rotate(-14)"><path d="M-17-2Q-19-19-15-25Q-10-23-6-16Q0-19 7-16Q12-23 17-24Q20-18 17-2Q15 13 0 13Q-15 13-17-2Z" style="fill:#ffffff;stroke:${FUR_LINE};stroke-width:1.600;stroke-linejoin:round"/><path d="M-14.500-19L-9.500-14L-14.500-9ZM15.500-18L10-14L15.500-9Z" style="fill:#ffc4cf"/>` +
  `<path d="M-10-3a2.800 3.600 0 1 0 5.600 0a2.800 3.600 0 1 0-5.600 0M4-3a2.800 3.600 0 1 0 5.600 0a2.800 3.600 0 1 0-5.600 0" style="fill:#3b4160"/><path d="M-8.600-4.400a1.100 1.100 0 1 0 2.200 0a1.100 1.100 0 1 0-2.200 0M5.400-4.400a1.100 1.100 0 1 0 2.200 0a1.100 1.100 0 1 0-2.200 0" style="fill:#ffffff"/>` +
  `<path d="M-2.200 3H1.800L-.200 5.200Z" style="fill:#f58da0"/><path d="M-.200 5.200Q-2 8.500-5 7M-.200 5.200Q1.600 8.500 4.600 7M-12 4L-22 2M-12 6.500L-21 8M12 4L22 1M12 6.500L21 7" style="fill:none;stroke:${FUR_LINE};stroke-width:1.200;stroke-linecap:round"/></g>` +
  `<path d="M40 53Q50 60 61 52" style="fill:none;stroke:#5a45d6;stroke-width:3;stroke-linecap:round"/><path d="M46 57l3.200 4-3.200 5-3.200-5Z" style="fill:#b0dcff;stroke:#5a45d6;stroke-width:1"/>`;
/** Its paw, reaching out: about (0, 0) at the shoulder. */
const CAT_REACH = `<path d="M0 0Q-13-1-20-13" style="fill:none;stroke:${FUR_LINE};stroke-width:10.500;stroke-linecap:round"/><path d="M0 0Q-13-1-20-13" style="fill:none;stroke:#ffffff;stroke-width:7.500;stroke-linecap:round"/><path d="M-22.500-16.500v3.500M-18.500-17v3" style="fill:none;stroke:${FUR_LINE};stroke-width:1.100;stroke-linecap:round"/>`;

/** The white cat sitting on the floor at (x, y), s px across, batting at the light. */
function lightCat(x, y, s) {
  const k = s / 100;
  /** One of its parts, in the box it's in. */
  const part = (cls, [bx, by, w, h], inner) =>
    sprite(cls, x + (bx - 60) * k, y + (by - 96) * k, w * k, h * k, `${bx} ${by} ${w} ${h}`, inner);
  return (
    el('bs-shadow', {
      left: `${fx(x - s * 0.24)}px`,
      top: `${fx(y - s * 0.045)}px`,
      width: `${fx(s * 0.62)}px`,
      height: `${fx(s * 0.09)}px`,
    }) +
    part('bs-swish', [72, 44, 34, 54], CAT_TAIL) +
    part('bg-shape', [18, 8, 72, 90], CAT_SITTING) +
    part('bs-bat', [16, 44, 40, 34], `<g transform="translate(47 68)">${CAT_REACH}</g>`)
  );
}

/** A plant in a white pot on the floor at (x, y), s px high. */
function roomPlant(x, y, s) {
  let leaves = '';
  for (const [a, long, wide, c] of [
    [-64, 0.62, 0.15, '#a9cdb6'],
    [58, 0.6, 0.15, '#a9cdb6'],
    [-36, 0.74, 0.16, '#bddbc6'],
    [32, 0.78, 0.16, '#93c0a4'],
    [-8, 0.86, 0.15, '#a9cdb6'],
  ]) {
    const [bx, by] = [0, -s * 0.3];
    const [tx, ty] = go(bx, by, a, s * long * 0.8);
    const [mx, my] = go(bx, by, a * 0.55, s * long * 0.45);
    const [nx, ny] = go(0, 0, a + 90, s * wide * 0.62);
    leaves += `<path d="M${fx(bx)} ${fx(by)}Q${fx(mx - nx)} ${fx(my - ny)} ${fx(tx)} ${fx(ty)}Q${fx(mx + nx)} ${fx(my + ny)} ${fx(bx)} ${fx(by)}Z" style="fill:${c}"/><path d="M${fx(bx)} ${fx(by)}Q${fx(mx)} ${fx(my)} ${fx(tx)} ${fx(ty)}" style="fill:none;stroke:#f4fbf6;stroke-opacity:.8;stroke-width:1.300"/>`;
  }
  const w = s * 0.19;
  return `<g transform="translate(${fx(x)} ${fx(y)})"><ellipse rx="${fx(w * 1.3)}" ry="${fx(s * 0.03)}" style="fill:#5d668a;fill-opacity:.14"/>${leaves}<path d="M${fx(-w)} ${fx(-s * 0.32)}H${fx(w)}L${fx(w * 0.74)} 0H${fx(-w * 0.74)}Z" style="fill:#ffffff;stroke:#c3cade;stroke-width:1.400"/><path d="M${fx(-w * 0.93)} ${fx(-s * 0.24)}L${fx(-w * 0.46)} ${fx(-s * 0.13)}L0 ${fx(-s * 0.24)}L${fx(w * 0.46)} ${fx(-s * 0.13)}L${fx(w * 0.93)} ${fx(-s * 0.24)}" style="fill:none;stroke:#cbbcff;stroke-width:2.400;stroke-linejoin:round"/></g>`;
}

/**
 * Prism: a white room on a sunny day. Crystals on strings of beads turn in the
 * window's light and throw slivers of rainbow on the walls, and a white cat
 * sits on the floor and bats at them.
 */
function prism(r) {
  const { W, H, M, wide } = view();
  const floor = Math.round(H * (wide ? 0.86 : 0.925));
  // the room: the wall, the sun on it, the skirting board and the floor
  let room = '';
  if (wide && H > 480) room += sunPatch(W * 0.66, H * 0.2, Math.min(W * 0.27, M * 0.5), M * 0.44);
  else if (!wide) room += sunPatch(W * 0.1, H * 0.36, W * 0.76, H * 0.36);
  if (wide && H > 480) room += brightWindow(M * 0.13, H * 0.13, M * 0.32, H * 0.5);
  const board = Math.max(10, M * 0.03);
  let planks = '';
  for (let i = -9; i <= 9; i++)
    planks += `M${fx(W / 2 + i * W * 0.075)} ${fx(floor)}L${fx(W / 2 + i * W * 0.17)} ${fx(H)}`;
  room +=
    `<path d="M0 ${fx(floor - board)}H${W}V${fx(floor)}H0Z" style="fill:#ffffff"/><path d="M0 ${fx(floor - board)}H${W}M0 ${fx(floor - board * 0.7)}H${W}" style="fill:none;stroke:#cfd4e4;stroke-width:1"/>` +
    `<path d="M0 ${fx(floor)}H${W}V${H}H0Z" style="fill:url(#bs-board)"/><path d="${planks}" style="fill:none;stroke:#cfd4e4;stroke-width:1.200"/><path d="M0 ${fx(floor)}H${W}" style="fill:none;stroke:#c3cade;stroke-width:1.500"/>`;
  let h =
    defs(prismPaint()) +
    el('bg-glow', { background: 'linear-gradient(115deg, #ffffff, #f7f7fb 45%, #eff0f7)' }) +
    screen(room);
  // the crystals: [cut, x, how low it hangs (parts of the window's height), how big (of its shorter side)]
  const list = wide
    ? [
        ['ball', 0.05, 0.3, 0.1],
        ['drop', 0.135, 0.12, 0.1],
        ['heart', 0.245, 0.26, 0.085],
        ['icicle', 0.36, 0.09, 0.1],
        ['kite', 0.62, 0.12, 0.1],
        ['ball', 0.74, 0.05, 0.075],
        ['drop', 0.84, 0.27, 0.11],
        ['icicle', 0.95, 0.12, 0.1],
      ]
    : [
        ['ball', 0.1, 0.17, 0.145],
        ['icicle', 0.27, 0.05, 0.13],
        ['kite', 0.5, 0.015, 0.11],
        ['heart', 0.72, 0.045, 0.12],
        ['drop', 0.9, 0.19, 0.155],
      ];
  const spots = list.map(([cut, x, low, size]) => [cut, W * x, H * low, M * size]);
  layout.prism = { M, wide, floor, spots: spots.map(([, x, y, s]) => [x, y + s * 0.62, s]) };
  // the slivers of light they throw, all round them but mostly down, and none across another
  let light = '';
  const taken = [];
  for (const [x, y, s] of layout.prism.spots)
    for (let i = 0; i < 3; i++)
      for (let tries = 0; tries < 14; tries++) {
        const a = 180 + (i - 1) * 52 + between(r, -24, 24);
        const far = M * between(r, 0.2, 0.85);
        const long = M * between(r, 0.13, 0.27);
        const [px, py] = go(x, y, a, far);
        if (px < -s || px > W + s || py > H * 0.96) continue;
        if (taken.some(([qx, qy, q]) => Math.hypot(px - qx, py - qy) < (q + long) * 0.52)) continue;
        taken.push([px, py, long]);
        light += thrown(r, x, y, a, far, long);
        break;
      }
  h += '<div class="bs-behindglass"></div>'; // (the win's rainbow goes here)
  if (wide && H > 480) h += screen(roomPlant(W - M * 0.13, floor + M * 0.045, M * 0.34));
  h += `<div class="bs-room">${light}</div>`;
  for (const [cut, x, y, s] of spots) {
    const k = s / 100;
    const tall = y + s * 1.3;
    let glass = `<path d="M${fx(s / 2)} -2V${fx(y + (CUTS[cut][0][1] - 9) * k)}" style="fill:none;stroke:#a9b2cf;stroke-width:1"/><path d="M${fx(s / 2)} 6V${fx(y - s * 0.06)}" style="fill:none;stroke:#c9d2ea;stroke-width:${fx(Math.max(3, s * 0.06))};stroke-linecap:round;stroke-dasharray:.01 ${fx(s * 0.24)}"/>`;
    glass += put(cutCrystal(r, cut), 0, y, k);
    h += sprite('bs-hang', x - s / 2, 0, s, tall, `0 0 ${fx(s)} ${fx(tall)}`, glass, {
      '--a': deg(between(r, 1.6, 3.4)),
      '--d': `${fx(between(r, 5, 8))}s`,
      '--delay': `${fx(-r() * 8)}s`,
    });
  }
  // glints on three of them, now and then
  spots.slice(0, 3).forEach(([, x, y, s], i) => {
    const q = s * 0.7;
    h += sprite('bs-glint', x - s * 0.2 - q / 2, y + s * 0.44 - q / 2, q, q, '-20 -20 40 40', GLINT, {
      '--d': '7s',
      '--delay': `${-i * 2.3}s`,
    });
  });
  // the cat, and the light it's after
  const s = M * (wide ? 0.2 : 0.3);
  // (on its side of the menu's buttons, on a window on its side)
  const [cx, cy] = [
    wide ? Math.min(W * 0.235, Math.max(W / 2 - 256 - s * 0.46, s * 0.8)) : W * 0.76,
    floor + (H - floor) * (wide ? 0.42 : 0.62),
  ];
  h += el(
    'bs-tilt',
    { left: `${fx(cx - s * 0.74)}px`, top: `${fx(cy - s * 0.62)}px`, transform: 'rotate(-34deg)' },
    sprite('bs-chased', -s * 0.24, -s * 0.05, s * 0.48, s * 0.1, '-50 -10 100 20', SLIVER, {
      '--dy': `${fx(s * 0.16)}px`,
    })
  );
  h += lightCat(cx, cy, s);
  return h;
}

/**
 * Win: the sun comes out full. A rainbow rises over the room, every crystal
 * flashes, and slivers of light fly from them all.
 */
function prismWin(r, W, H) {
  const { M, wide, floor, spots } = layout.prism;
  // the rainbow: half a ring that turns up from behind the floor, about its middle
  const R = wide ? Math.min(W * 0.46, H * 0.78) : W * 0.62;
  const each = R * 0.045;
  let bow = '';
  RAINBOW.forEach((c, i) => {
    const q = R - each * (i + 0.5);
    bow += `<path d="M${fx(-q)} 0A${fx(q)} ${fx(q)} 0 0 1 ${fx(q)} 0" style="fill:none;stroke:${c};stroke-opacity:.62;stroke-width:${fx(each + 0.6)};stroke-linecap:butt"/>`;
  });
  const board = Math.max(10, M * 0.03);
  const base = floor - board; // (it comes up from behind the skirting board)
  const sky =
    el('bs-sunburst', {}) +
    `<div class="bs-behindfloor" style="height:${fx(base)}px">${sprite('bs-rainbow', W / 2 - R, base - R, R * 2, R, `${fx(-R)} ${fx(-R)} ${fx(R * 2)} ${fx(R)}`, bow)}</div>`;
  // the flashes, and what flies from each crystal
  let h = '';
  spots.forEach(([x, y, s], i) => {
    const t = 0.25 + ((i * 3) % spots.length) * 0.125;
    const q = s * 2.6;
    h += sprite(
      'bs-flash',
      x - q / 2,
      y - q / 2,
      q,
      q,
      '-20 -20 40 40',
      `<circle r="11" style="fill:#ffffff;fill-opacity:.7"/>${GLINT}`,
      { '--t': `${fx(t)}s` }
    );
    const n = wide ? 5 : 6;
    for (let k = 0; k < n; k++) {
      const a = (k * 360) / n + between(r, -16, 16);
      const long = M * between(r, 0.16, 0.26);
      h += el(
        'bs-tilt',
        { left: `${fx(x)}px`, top: `${fx(y)}px`, transform: `rotate(${deg(a - 90)})` },
        sprite('bs-fling', -long / 2, -long * 0.1, long, long * 0.2, '-50 -10 100 20', SLIVER, {
          '--far': `${fx(M * between(r, 0.4, 0.85))}px`,
          '--t': `${fx(t + 0.125 + (k % 2) * 0.75)}s`,
        })
      );
    }
  });
  return [sky, h];
}

// ======================================================================
// Winter Lights
// ======================================================================

const BULBS = ['#ff5a4f', '#ffcf5a', '#5fd08a', '#6db4ff'];

/** A pine tree with snow on its branches (100 x 130 box). */
const PINE =
  '<svg viewBox="0 0 100 130">' +
  '<rect x="45" y="108" width="10" height="20" style="fill:#3b2a22"/>' +
  '<path d="M50 6L74 46H60L82 80H64L90 112H10L36 80H18L40 46H26Z" style="fill:#1f4a3c"/>' +
  '<path d="M50 6L62 26Q56 22 50 26 44 22 38 26ZM40 46Q50 40 60 46L66 55Q58 49 50 54 42 49 34 55ZM36 80Q50 72 64 80L72 90Q61 83 50 88 39 83 28 90Z" style="fill:#f2f7ff"/>' +
  '</svg>';

/** A snow crystal for the win: six arms with side branches. */
const CRYSTAL_FLAKE = (() => {
  let d = '';
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    // a point `rr` out along this arm, or `da` radians to one side of it
    const p = (rr, da = 0) => `${fx(Math.cos(a + da) * rr)} ${fx(Math.sin(a + da) * rr)}`;
    d += `M0 0L${p(46)}M${p(22)}L${p(33, 0.3)}M${p(22)}L${p(33, -0.3)}M${p(34)}L${p(42, 0.2)}M${p(34)}L${p(42, -0.2)}`;
  }
  return `<svg viewBox="-50 -50 100 100"><path d="${d}" style="fill:none;stroke:#f2f7ff;stroke-width:4;stroke-linecap:round"/></svg>`;
})();

/** A snowy hill line across the bottom: from `base` (px from the top), `amp` px high. */
function snowHill(r, W, H, base, amp) {
  const f1 = between(r, 0.8, 1.5);
  const p1 = r() * 6;
  let d = `M0 ${H}`;
  for (let x = 0; x <= W + 24; x += 24) {
    const y =
      base -
      amp * (0.5 + 0.5 * Math.sin((x / W) * Math.PI * 2 * f1 + p1)) -
      amp * 0.2 * Math.sin((x / W) * 17 + p1);
    d += `L${fx(x)} ${fx(y)}`;
  }
  return `${d}L${W} ${H}Z`;
}

/**
 * Winter Lights: a snowy evening. Strings of coloured lights hang across the
 * top and twinkle, pines stand on the hills with lights of their own, and
 * snow falls.
 */
function winterLights(r) {
  const [W, H, M] = win();
  // the sky, a little lighter toward the hills, with a few stars
  let h = el('bg-glow', { background: 'linear-gradient(#0f1c36, #1a2f55 65%, #29477a)' });
  let scene = '';
  for (let i = 0; i < 40; i++) {
    scene += `<circle cx="${fx(r() * W)}" cy="${fx(r() * H * 0.7)}" r="${fx(between(r, 0.5, 1.3))}" style="fill:#f2f7ff;fill-opacity:${fx(between(r, 0.2, 0.6))}"/>`;
  }
  // two rows of hills
  scene += `<path d="${snowHill(r, W, H, H * 0.86, H * 0.07)}" style="fill:#8fa8cc"/>`;
  const frontBase = H * 0.93;
  const front = snowHill(r, W, H, frontBase, H * 0.05);
  // pines on the back hills, toward the sides, with small lights on them
  const trees = W < 520 ? 4 : W < 1000 ? 6 : 9;
  let treeLights = ['', ''];
  for (let i = 0; i < trees; i++) {
    const side = i % 2 === 0;
    const x = W * (side ? between(r, 0.02, 0.3) : between(r, 0.7, 0.98));
    const s = M * between(r, 0.13, 0.22);
    const y = H * between(r, 0.86, 0.9) - s * 1.25;
    scene += `<svg x="${fx(x - s / 2)}" y="${fx(y)}" width="${fx(s)}" height="${fx(s * 1.3)}" viewBox="0 0 100 130">${PINE.replace(/<\/?svg[^>]*>/g, '')}</svg>`;
    for (let k = 0; k < 6; k++) {
      // a light somewhere on the tree: lower down, the tree is wider
      const fy = between(r, 0.25, 0.8);
      const lx = x + (r() - 0.5) * s * 0.62 * fy;
      const ly = y + s * 1.3 * fy;
      treeLights[k % 2] +=
        `<circle cx="${fx(lx)}" cy="${fx(ly)}" r="${fx(Math.max(1.6, s * 0.022))}" style="fill:${pick(r, BULBS)}"/>`;
    }
  }
  scene += `<path d="${front}" style="fill:#dfe9f7"/>`;
  h += screen(scene);
  // the trees' lights, in two sets that take turns
  const band = `left:0;top:${fx(H * 0.6)}px;width:100%;height:${fx(H * 0.4)}px`;
  treeLights.forEach((dots, k) => {
    h += `<div class="bs-lights" style="${band};--d:3.2s;--delay:${-k * 1.6}s"><svg width="100%" height="100%" viewBox="0 ${fx(H * 0.6)} ${W} ${fx(H * 0.4)}" preserveAspectRatio="none">${dots}</svg></div>`;
  });

  // strings of lights across the top: each hangs between its ends in a curve
  const zone = H * 0.2; // the strip the strings are in
  let wires = '';
  const sets = ['', '', ''];
  let nth = 0;
  for (const [ya, yb, sag] of [
    [0.015, 0.05, 0.075],
    [0.07, 0.02, 0.09],
  ]) {
    const y0 = H * ya;
    const y1 = H * yb;
    const dip = H * sag;
    // a point `t` (0-1) along the string: a quadratic curve through its lowest point
    const at = (t) => [W * t, (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * ((y0 + y1) / 2 + dip) + t * t * y1];
    wires += `<path d="M0 ${fx(y0)}Q${fx(W / 2)} ${fx((y0 + y1) / 2 + dip)} ${W} ${fx(y1)}" style="fill:none;stroke:#2f6b4a;stroke-width:1.5"/>`;
    const count = Math.max(7, Math.round(W / 46));
    for (let i = 0; i < count; i++) {
      const [x, y] = at((i + 0.5) / count);
      const c = BULBS[nth % BULBS.length];
      const rr = Math.max(3.2, M * 0.011);
      // the bulb hangs under the wire: a soft glow, the bulb and its cap
      sets[nth % 3] +=
        `<circle cx="${fx(x)}" cy="${fx(y + rr * 1.5)}" r="${fx(rr * 2.6)}" style="fill:${c};fill-opacity:.18"/>` +
        `<ellipse cx="${fx(x)}" cy="${fx(y + rr * 1.5)}" rx="${fx(rr * 0.8)}" ry="${fx(rr * 1.15)}" style="fill:${c}"/>`;
      wires += `<rect x="${fx(x - rr * 0.4)}" y="${fx(y - 0.5)}" width="${fx(rr * 0.8)}" height="${fx(rr * 0.7)}" style="fill:#2f6b4a"/>`;
      nth++;
    }
  }
  const strip = `left:0;top:0;width:100%;height:${fx(zone)}px`;
  const box = `width="100%" height="100%" viewBox="0 0 ${W} ${fx(zone)}" preserveAspectRatio="none"`;
  h += `<div style="${strip}"><svg ${box}>${wires}</svg></div>`;
  sets.forEach((bulbs, k) => {
    h += `<div class="bs-lights" style="${strip};--d:2.7s;--delay:${fx(-k * 0.9)}s"><svg ${box}>${bulbs}</svg></div>`;
  });

  // falling snow
  const flakes = Math.round(Math.min(48, Math.max(28, (W * H) / 11000)));
  for (let i = 0; i < flakes; i++) {
    const s = between(r, 2, 5.5);
    const d = between(r, 9, 18) * (6 / (s + 2)); // small (far) flakes fall more slowly
    h += el('bs-snow', {
      left: `${fx(r() * W)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      opacity: fx(between(r, 0.5, 0.95)),
      '--fall': `${fx(H + 20)}px`,
      '--sway': `${fx(between(r, -30, 30))}px`,
      '--rest': fx(r()), // where it hangs if motion is reduced
      '--d': `${fx(d)}s`,
      '--delay': `${fx(-r() * d)}s`,
    });
  }
  return h;
}

/** Win: a flurry of big snow crystals turning as they fall, and the lights glow warm. */
function winterLightsWin(r, W, H) {
  const M = Math.min(W, H);
  let h = '<div class="bs-warm"></div>';
  for (let i = 0; i < 22; i++) {
    const s = M * between(r, 0.05, 0.11);
    h += el(
      'bs-flurry',
      {
        left: `${fx(r() * W - s / 2)}px`,
        top: '0',
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--y0': `${fx(-s * 1.2)}px`,
        '--y1': `${fx(H * between(r, 0.6, 1.1))}px`,
        '--dx': `${fx(between(r, -0.12, 0.12) * W)}px`,
        '--turn': deg(between(r, -260, 260)),
        '--t': `${fx(r() * 1.5)}s`,
        '--d': `${fx(between(r, 2, 2.6))}s`,
      },
      CRYSTAL_FLAKE
    );
  }
  return h;
}

export const SPECIAL_DESIGNS = {
  'night-red': nightRed,
  newspaper,
  blueprint,
  prism,
  'winter-lights': winterLights,
};

// One fixed seed per theme, so its layout never changes between visits.
export const SPECIAL_SEEDS = {
  'night-red': 61,
  newspaper: 62,
  blueprint: 63,
  prism: 64,
  'winter-lights': 65,
};

export const SPECIAL_WINS = {
  // extra, extra: papers tumble across, and the paragraphs set themselves faster
  newspaper: { speed: 3, draw: newspaperWin },
  // rockets lift off the drawing board; the gears and compasses spin
  blueprint: { speed: 6, draw: blueprintWin },
  // the spectrum sweeps across the room while the rainbows race along the walls
  prism: { speed: 3, draw: prismWin, into: ['.bs-behindglass', null] },
  // a flurry of snow crystals, a warm glow from the lights, and faster twinkling
  'winter-lights': { speed: 3, draw: winterLightsWin },
};
