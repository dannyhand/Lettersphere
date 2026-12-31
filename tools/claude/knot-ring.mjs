#!/usr/bin/env node
// The gold braid round the wheel in St. Patrick's Day: two strands that go over and under each other all
// the way round, as a picture for css/themes-special.css.
//
//   node tools/claude/knot-ring.mjs                   the CSS for it: url("data:image/svg+xml,...")
//   node tools/claude/knot-ring.mjs --svg > ring.svg  the picture itself, to look at
//   --crossings 44   how often the strands cross (an even number, or they don't meet up)
//   --deep 3.7       how far each goes out and in
//   --thick 3        how thick they are
//
// It's for a square 206 across with the wheel's edge at 100, as Mardi Gras' beads are (inset: -3.2%).
const args = process.argv.slice(2);
/** The number given for an option, or the one it has without. */
const option = (name, otherwise) => {
  const i = args.indexOf(`--${name}`);
  return i < 0 ? otherwise : Number(args[i + 1]);
};
const N = option('crossings', 44);
const DEEP = option('deep', 3.7);
const THICK = option('thick', 3);
const R = 97; // (the middle of the braid)
if (N % 2) throw new Error('--crossings: an even number');

/** A number as short as it can be. */
const fx = (n) => String(Math.round(n * 10) / 10);
/** The point `q` from the middle, `i` crossings round. */
const at = (q, i) => {
  const a = (i / N) * 2 * Math.PI;
  return [Math.sin(a) * q, -Math.cos(a) * q];
};
/** One strand all the way round, first out (way 1) or first in (-1): a curve from each crossing to the next. */
function strand(way) {
  let d = `M${at(R, 0).map(fx).join(' ')}`;
  for (let i = 0; i < N; i++) {
    const out = R + DEEP * 2 * way * (i % 2 ? -1 : 1);
    d += `Q${[...at(out, i + 0.5), ...at(R, i + 1)].map(fx).join(' ')}`;
  }
  return `${d}Z`;
}
/** The short pieces of the first strand that lie over the second: at every other crossing. */
function over() {
  let d = '';
  for (let i = 1; i < N; i += 2) {
    // (it's on its way in there: a little before the crossing it's outside the middle, a little after inside)
    const k = 0.24;
    const off = DEEP * 4 * k * (1 - k);
    d += `M${at(R + off, i - k)
      .map(fx)
      .join(' ')}Q${[...at(R, i), ...at(R - off, i + k)].map(fx).join(' ')}`;
  }
  return d;
}
const [dark, gold, light] = ['%235a3a08', '%23e9b233', '%23fff0b0'].map((c) =>
  args.includes('--svg') ? c.replace('%23', '#') : c
);
const hash = args.includes('--svg') ? '#' : '%23';
/** A strand (or its pieces) drawn: a dark edge, the gold, and light along it. */
const drawn = (id) =>
  `<use href='${hash}${id}' stroke='${dark}' stroke-width='${THICK + 1.8}'/><use href='${hash}${id}' stroke='${gold}' stroke-width='${THICK}'/><use href='${hash}${id}' stroke='${light}' stroke-width='${fx(THICK * 0.3)}'/>`;
const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='-103 -103 206 206' fill='none'><defs><path id='a' d='${strand(1)}'/><path id='b' d='${strand(-1)}'/><path id='o' d='${over()}'/></defs><circle r='${R}' stroke='${hash}0a3a22' stroke-width='11.4'/>${drawn('a')}${drawn('b')}${drawn('o')}</svg>`;
console.log(
  args.includes('--svg') ? svg : `url("data:image/svg+xml,${svg.replace(/</g, '%3C').replace(/>/g, '%3E')}")`
);
