#!/usr/bin/env node
// Styles for a crossword whose squares are things: paper cups that fill with chocolates, candy hearts, or
// envelopes that open. Valentine's Day has the chocolates (css/themes-special.css); the other two were
// ideas for it, kept here in case another theme wants them.
//
//   node tools/claude/squares.mjs                                  what there is
//   node tools/claude/squares.mjs candy-hearts --theme blossom     its styles, to go in css/themes-special.css
//   python3 tools/claude/pictures.py --themes blossom --css "hearts=$(node tools/claude/squares.mjs candy-hearts --theme blossom)"
//                                                                  a look at them first
//
// Each has: an empty square, a found one (in a few colours or kinds, by data-w: which word found it), one
// with a letter from a hint, and what happens as a word is found. The pictures are SVG in 40 x 40 boxes. As
// lines with round dots or dashes make the cups' pleats, each takes a few hundred bytes.
// After a change to the chocolates here, put them in css/themes-special.css again (and in
// gallery-recipes/valentine.txt, which draws them too), run Prettier, and look at them in small squares:
// pictures.py --themes valentine --level 188 --sizes 280x653.

const args = process.argv.slice(2);
const theme = args.includes('--theme') ? args.splice(args.indexOf('--theme'), 2)[1] : 'valentine';
const T = `:root[data-theme='${theme}']`;

/** A number cut to 2 decimals. */
const f = (n) => +n.toFixed(2);
/** SVG as an address for CSS, in a 40 x 40 box. */
const uri = (inner) =>
  `url("data:image/svg+xml,${`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'>${inner}</svg>`.replace(/</g, '%3C').replace(/>/g, '%3E').replace(/#/g, '%23')}")`;
/** A heart as path data: its middle at (x, y), `q` from there to its sides. */
const heart = (x, y, q) => {
  /** A point of it. */
  const p = (u, v) => `${f(x + u * q)} ${f(y + v * q)}`;
  return `M${p(0, 0.92)}C${p(-0.5, 0.52)} ${p(-1, 0.14)} ${p(-1, -0.34)}C${p(-1, -0.7)} ${p(-0.74, -0.9)} ${p(-0.5, -0.9)}C${p(-0.26, -0.9)} ${p(-0.08, -0.76)} ${p(0, -0.54)}C${p(0.08, -0.76)} ${p(0.26, -0.9)} ${p(0.5, -0.9)}C${p(0.74, -0.9)} ${p(1, -0.7)} ${p(1, -0.34)}C${p(1, 0.14)} ${p(0.5, 0.52)} ${p(0, 0.92)}Z`;
};
/** A plumper one, about (20, y), with room for a letter. */
const plump = (q, y) => {
  /** A point of it. */
  const p = (u, v) => `${f(20 + u * q)} ${f(y + v * q)}`;
  return `M${p(0, 0.94)}C${p(-0.42, 0.78)} ${p(-1, 0.3)} ${p(-1, -0.3)}C${p(-1, -0.72)} ${p(-0.74, -0.93)} ${p(-0.48, -0.93)}C${p(-0.26, -0.93)} ${p(-0.08, -0.84)} ${p(0, -0.7)}C${p(0.08, -0.84)} ${p(0.26, -0.93)} ${p(0.48, -0.93)}C${p(0.74, -0.93)} ${p(1, -0.72)} ${p(1, -0.3)}C${p(1, 0.3)} ${p(0.42, 0.78)} ${p(0, 0.94)}Z`;
};
/** A square with round corners, `a` from the edges of the box, and more of its attributes. */
const box = (a, rx, more) =>
  `<rect x='${a}' y='${a}' width='${f(40 - 2 * a)}' height='${f(40 - 2 * a)}' rx='${rx}' ${more}/>`;

const HEARTS = uri(
  `<path d='${heart(20, 31, 4.6)}' fill='#ff5c80'/><path d='${heart(9, 20, 3.2)}' fill='#ffd3dc'/><path d='${heart(30, 14, 3.6)}' fill='#ffb3c4'/>`
);

/**
 * The styles of a set. empty, hint: pictures; faces: [which words (data-w), its picture, the letter's
 * colour, its shadow] each, the first for all the others; under: a picture that's behind every one of them;
 * lift: how much higher than the middle a letter is, in %; move: the name and the steps of the animation of a square that's found, and
 * how long it takes; rise: what goes up from it (its steps in from and to); radius: the corners, for the glow of a tapped word.
 */
function styles({ name, about, radius, empty, hint, hintInk, faces, under, lift, move, rise, extra = '' }) {
  /** A square's pictures. */
  const on = (picture) => (under ? `${picture}, var(--under)` : picture);
  const more = faces
    .slice(1)
    .map(
      // (the rule for one of the other faces)
      ([
        words,
        picture,
        ink,
        shadow,
      ]) => `${T} .cell.filled:is(${words.map((w) => `[data-w='${w}']`).join(', ')}) {
  --face: ${picture};
  color: ${ink};
  text-shadow: ${shadow};
}
`
    )
    .join('');
  return `/* ---------- ${about} ---------- */
${under ? `${T} {\n  --under: ${under};\n}\n` : ''}${T} .cell:not(.void) {
  border-radius: ${radius};
  box-shadow: none;
  background: ${under ? 'var(--under)' : empty} center / 100% 100% no-repeat;
}
${T} .cell.filled {
  --face: ${faces[0][1]};
  background-image: ${on('var(--face)')};
  color: ${faces[0][2]};
  padding-bottom: ${lift}%;
  text-shadow: ${faces[0][3]};
}
${more}${T} .cell.hinted {
  background-image: ${on(hint)};
  color: ${hintInk};
  padding-bottom: ${Math.max(0, lift - 2)}%;
}
${extra}/* (two animations: moving is the graphics chip's work, and changing pictures isn't, so that takes only a moment) */
${T} .cell.filled.pop {
  position: relative;
  animation:
    ts-${name} ${move.secs}s cubic-bezier(0.3, 0.7, 0.3, 1) both,
    ts-${name}-empty 0.07s steps(1) backwards;
}
@keyframes ts-${name} {
${move.steps}
}
@keyframes ts-${name}-empty {
  0%, 100% { background-image: ${under ? 'none, var(--under)' : empty}; color: transparent; text-shadow: none; }
}
${T} .cell.filled.pop:not(.bulb, .rocket)::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
  opacity: 0;
  background: ${rise.picture} center / 100% 100% no-repeat;
  animation: ts-${name}-rise 1s cubic-bezier(0.2, 0.7, 0.4, 1) backwards;
  animation-delay: inherit;
}
@keyframes ts-${name}-rise {
  from { opacity: ${rise.o ?? 0}; transform: ${rise.from}; }
  25%, 60% { opacity: 1; }
  to { opacity: 0; transform: ${rise.to}; }
}
`;
}
const UP = {
  picture: HEARTS,
  from: 'translateY(8%) scale(0.5)',
  to: 'translateY(-85%) scale(1.1)',
};

// ---------- a box of chocolates ----------

const CUP = uri(
  box(2.2, 10.5, `fill='#ffd3d3' stroke='#ffd3d3' stroke-width='3.8' stroke-linecap='round' pathLength='32' stroke-dasharray='.01 .99'`) +
    box(3.4, 9.4, `fill='none' stroke='#d98a9f' stroke-width='4.6' pathLength='32' stroke-dasharray='.27 .73' stroke-dashoffset='-.36'`) +
    box(5.6, 8, `fill='#a34a6e'`) +
    box(7, 7, `fill='none' stroke='#7c2f55' stroke-width='3.4' pathLength='32' stroke-dasharray='.24 .76' stroke-dashoffset='-.36' stroke-opacity='.8'`) +
    box(8.6, 6, `fill='#8a3a62'`) +
    `<path d='M8.600 15V14Q8.600 8.600 14.600 8.600H25.400Q31.400 8.600 31.400 14V15Q31 10.800 25.400 10.800H14.600Q9 10.800 8.600 15Z' fill='#5e1f45' fill-opacity='.75'/>`
); // prettier-ignore
/** A chocolate: c its colour, d its sides, l its shine, and what's on it. */
const chocolate = (c, d, l, on) =>
  uri(
    `<rect x='3.200' y='3' width='33.600' height='33.600' rx='8.600' fill='${d}'/><rect x='5.200' y='3.800' width='29.600' height='29.600' rx='7.600' fill='${c}'/>${on}<path d='M7.600 12Q7.800 6.700 13 6.300' stroke='${l}' stroke-width='1.7' fill='none' stroke-linecap='round'/>`
  );
/** Lines on a chocolate, `w` thick. */
const icing = (d, colour, w, o = 1) =>
  `<path d='${d}' fill='none' stroke='${colour}' stroke-width='${w}' stroke-linecap='round' stroke-opacity='${o}'/>`;
const CHOCOLATES = {
  name: 'choc',
  about:
    'Paper cups, that words fill with chocolates: milk, strawberry, white and dark, and gold foil for a hint',
  radius: '27%',
  under: CUP,
  lift: 7,
  faces: [
    [[], chocolate('#8a4a2b', '#532513', '#d59a70', icing('M6 13.500L14 5.500M6 20.500L21 5.500M34 19.500L20.500 32.500M34 27L28.500 32.500', '#f6dfc0', 1.7, 0.9)), '#fff6ea', '0 0.05em 0.04em rgb(50 15 5 / 0.75)'],
    [[1, 5], chocolate('#d63662', '#a11f49', '#ffc0cc', icing('M7 9.500q2.500-2.600 5.200 0t5.200 0 5.200 0 5.200 0 5.200 0M7 29.500q2.500-2.600 5.200 0t5.200 0 5.200 0 5.200 0 5.200 0', '#ffe3e3', 1.6, 0.8)), '#fff', '0 0.05em 0.05em rgb(110 10 45 / 0.85)'],
    [[2, 6], chocolate('#fff0dc', '#d9b592', '#fff', `<path d='${heart(30.4, 8.4, 3)}' fill='#f0567e'/><path d='${heart(9, 29.4, 2.3)}' fill='#f0567e' fill-opacity='.8'/>`), '#a3173f', '0 0.04em 0 rgb(255 255 255 / 0.9)'],
    [[3, 7], chocolate('#4d2320', '#260d10', '#a3695a', icing('M10 8h.01M15 6h.01M28.500 7h.01M32.500 12h.01M31.500 27h.01M27.500 31h.01M11 31h.01M7.200 25h.01M22.500 5.600h.01M18 31.800h.01M33 20h.01M7 17h.01', '#ffc978', 1.8)), '#ffe2b4', '0 0.05em 0.04em rgb(20 5 5 / 0.8)'],
  ], // prettier-ignore
  hint: uri(
    box(4, 8, `fill='#ffc95e' stroke='#d08a2c' stroke-width='2.4'`) +
      box(4, 8, `fill='none' stroke='#ffe9a8' stroke-width='2.4' pathLength='20' stroke-dasharray='.4 .6'`) +
      `<path d='M7 11L15 7L12 14ZM33 27L25 32L29 24ZM30 7L34 15L27 12ZM8 25L12 32L6 30Z' fill='#fff0b8' fill-opacity='.9'/><path d='M15 7L20 11L12 14ZM29 24L33 18L33 27ZM27 12L22 6L30 7ZM12 32L18 30L8 25Z' fill='#e9a63c' fill-opacity='.7'/>`
  ),
  hintInk: '#7c1330',
  // (each is set down in its cup)
  move: {
    secs: 0.5,
    steps: `  0% { transform: translateY(0) scale(1) rotate(0); }
  14% { transform: translateY(0) scale(0.88) rotate(0); }
  14.1% { transform: translateY(-30%) scale(1.32) rotate(-9deg); }
  58% { transform: translateY(0) scale(0.9) rotate(0); }
  80% { transform: translateY(0) scale(1.06) rotate(0); }
  100% { transform: translateY(0) scale(1) rotate(0); }`,
  },
  rise: UP,
};

// ---------- candy hearts ----------

/** A candy heart: c its face, d its side, l the light along its edge. */
const candy = (c, d, l) =>
  uri(
    `<path d='${plump(20.4, 21.2)}' fill='#2a0c28' fill-opacity='.3'/><path d='${plump(20, 20.4)}' fill='${d}'/><path d='${plump(20, 18.8)}' fill='${c}'/><path d='${plump(17.4, 18.6)}' fill='none' stroke='${l}' stroke-width='1.3'/><path d='M9 27h.01M31 25h.01M27 5.500h.01M12.500 4.800h.01M34.500 12h.01M5 14h.01M25 31h.01' stroke='${d}' stroke-width='1.1' stroke-linecap='round'/>`
  );
const PRESSED = '0 0.035em 0 rgb(255 255 255 / 0.75)';
const CANDY = {
  name: 'candy',
  about: 'Outlines of hearts, that words fill with candy hearts in six colours, their letters stamped on',
  radius: '46% 46% 50% 50%',
  empty: uri(
    `<path d='${plump(19, 19.6)}' fill='#7a2558' fill-opacity='.42'/><path d='${plump(18.9, 19.6)}' fill='#fff' fill-opacity='.12' stroke='#ffdbe2' stroke-width='1.5' stroke-opacity='.85'/>`
  ),
  lift: 12,
  faces: [
    [[], candy('#ffb9cb', '#e88aa5', '#ffd9e2'), '#b3123f', PRESSED],
    [[1, 6], candy('#fff0ae', '#e3c464', '#fffbe0'), '#b3123f', PRESSED],
    [[2, 7], candy('#c3f0d6', '#83c9a4', '#e8fff2'), '#b3123f', PRESSED],
    [[3], candy('#e0cdfb', '#b397dd', '#f5ecff'), '#b3123f', PRESSED],
    [[4], candy('#fffaf4', '#e2c9c4', '#ffffff'), '#b3123f', PRESSED],
    [[5], candy('#ffd0a6', '#e79f68', '#ffecd9'), '#b3123f', PRESSED],
  ],
  hint: uri(
    `<path d='${plump(18.8, 19.6)}' fill='#4b1240' fill-opacity='.85' stroke='#ff9db3' stroke-width='2'/>`
  ),
  hintInk: '#ffc4d1',
  // (they beat twice)
  move: {
    secs: 0.8,
    steps: `  0% { transform: scale(1); }
  8% { transform: scale(0.8); }
  28% { transform: scale(1.24); }
  44% { transform: scale(0.96); }
  62% { transform: scale(1.14); }
  80% { transform: scale(0.99); }
  100% { transform: scale(1); }`,
  },
  rise: UP,
};

// ---------- love letters ----------

const SEAL = `<path d='${heart(20, 21, 7)}' fill='#8f1232'/><path d='${heart(20, 20.2, 6.6)}' fill='#dc2f52'/><path d='M15.800 17.600Q16.300 16 17.800 16' stroke='#ffb4c2' stroke-width='1.3' fill='none' stroke-linecap='round'/>`;
const SHADE = `<rect x='1' y='2.600' width='38' height='37' rx='4' fill='#2a0c28' fill-opacity='.35'/>`;
/** An envelope that's been opened, the letter out of it: c its front, d its inside, l its edge. */
const opened = (c, d, l) =>
  uri(
    `<rect x='1' y='15' width='38' height='24.600' rx='4' fill='#2a0c28' fill-opacity='.35'/><path d='M1 17L18 3.500Q20 2 22 3.500L39 17V34Q39 38 35 38H5Q1 38 1 34Z' fill='${d}'/><rect x='3.400' y='.8' width='33.200' height='34' rx='2.600' fill='#fffaf3'/><path d='M3.400 6Q5 6 5 4.400T6.600 2.400M36.600 6Q35 6 35 4.400T33.400 2.400' stroke='#f3b9c4' fill='none'/><path d='M1 24L17.500 34.200Q20 35.600 22.500 34.200L39 24V34Q39 38 35 38H5Q1 38 1 34Z' fill='${c}'/><path d='M1.600 24.600L17.500 34.200Q20 35.600 22.500 34.200L38.400 24.600' stroke='${l}' stroke-width='1.1' fill='none' stroke-linecap='round'/>`
  );
const LETTERS = {
  name: 'mail',
  about: 'Envelopes sealed with a heart, that open when their word is found, a letter in each',
  radius: '10%',
  empty: uri(
    `${SHADE}<rect x='1' y='1' width='38' height='37' rx='4' fill='#e98ca4'/><path d='M1.600 36.500L16.500 20.500H23.500L38.400 36.500Q37.500 38 35 38H5Q2.500 38 1.600 36.500Z' fill='#f7a9bb'/><path d='M1.800 36L16 20.500M38.200 36L24 20.500' stroke='#c4607f' stroke-linecap='round'/><path d='M1.200 4Q1.600 1 5 1H35Q38.400 1 38.800 4L22.600 22Q20 24.400 17.400 22Z' fill='#c4607f'/><path d='M1.200 3.200Q1.600 1 5 1H35Q38.400 1 38.800 3.200L22.600 20.600Q20 23 17.400 20.600Z' fill='#f7a9bb'/>${SEAL}`
  ),
  lift: 17,
  faces: [
    [[], opened('#dc2f52', '#a3183c', '#ff8ba0'), '#a3123a', 'none'],
    [[1, 4, 7], opened('#8f3f9e', '#64247a', '#d59be0'), '#6d2286', 'none'],
    [[2, 5], opened('#f2a53a', '#c26f1c', '#ffdb94'), '#8d3d0a', 'none'],
  ],
  hint: uri(
    `${SHADE}<rect x='1' y='1' width='38' height='37' rx='4' fill='#e98ca4'/><rect x='3' y='3' width='34' height='33' rx='2.600' fill='none' stroke='#fff' stroke-width='1.6' stroke-dasharray='3 2.400'/>`
  ),
  hintInk: '#5c0f33',
  // (the seal would hide a bulb or a rocket)
  extra: `${T} .cell:is(.bulb, .rocket):not(.filled, .hinted) {
  background-image: ${uri(`${SHADE}<rect x='1' y='1' width='38' height='37' rx='4' fill='#6e2352'/><rect x='2' y='2' width='36' height='35' rx='3.200' fill='none' stroke='#f7a9bb' stroke-width='1.6'/>`)};
}
`,
  // (its letter slides up out of it, and the seal flies off)
  move: {
    secs: 0.55,
    steps: `  0% { clip-path: inset(-150% -30% 0 -30%); transform: scale(1); }
  16% { clip-path: inset(-150% -30% 0 -30%); transform: scale(0.88); }
  16.1% { clip-path: inset(62% -30% 0 -30%); transform: scale(0.9); }
  46% { clip-path: inset(0 -30% 0 -30%); transform: scale(1.14); }
  46.1% { clip-path: inset(-150% -30% 0 -30%); }
  100% { clip-path: inset(-150% -30% 0 -30%); transform: scale(1); }`,
  },
  rise: {
    picture: uri(SEAL.replace('#dc2f52', '#ff4f73')),
    o: 1,
    from: 'translateY(0) scale(1) rotate(0)',
    to: 'translateY(-120%) scale(1.5) rotate(18deg)',
  },
};

const SETS = { chocolates: CHOCOLATES, 'candy-hearts': CANDY, 'love-letters': LETTERS };
const set = SETS[args[0]];
if (set) console.log(styles(set));
else {
  for (const [name, { about }] of Object.entries(SETS)) console.log(`${name.padEnd(14)} ${about}`);
  process.exitCode = args.length ? 2 : 0;
}
