/*! Monochrome's cards, from Atmospheric Solitaire (https://atmosolitaire.com)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/AtmosphericSolitaire
 *  The letters are drawn from the font Spartan (SIL Open Font License). */
//
// Monochrome: cut out of black and grey paper with a ruler and compasses. The jack is made of
// triangles, the queen of circles and the king of squares, the suits of the same shapes, two
// halves of a ring that don't meet go around the aces, and the back is a floor of tiles.
//
// To use them in a project of your own, copy this file: it needs nothing else. Each function gives
// an SVG, as text, for a height in pixels:
//
//   <div id="hand"></div>
//   <script type="module">
//     import { back, ace, jack, queen, king } from './mono-cards.js';
//     document.getElementById('hand').innerHTML = back(200) + queen(200, 'hearts');
//   </script>
//
// The suits are 'diamonds', 'hearts', 'spades' and 'clubs'. (Open the page from a web server:
// browsers don't load modules from a file.)
//
// Made by tools/export-cards.mjs in Atmospheric Solitaire. Change the deck there, not this file.

const FACE = '#ffffff'; // the card, and what's cut out of the drawings
const EDGE = '#c2c2c2'; // the line around it
const GOLD = '#8a8a8a'; // hats, crowns and other treasures
const COLOURS = { diamonds: '#111111', hearts: '#111111', spades: '#111111', clubs: '#111111' };

// ---------------- the cards ----------------

/** The back of a card, this high in pixels. */
export const back = (size) => card(size, FACE, BACK);
/** An ace, this high in pixels. */
export const ace = (size, suit = 'spades') => face(size, suit, ACE);
/** A jack, this high in pixels. */
export const jack = (size, suit = 'hearts') => face(size, suit, JACK);
/** A queen, this high in pixels. */
export const queen = (size, suit = 'clubs') => face(size, suit, QUEEN);
/** A king, this high in pixels. */
export const king = (size, suit = 'diamonds') => face(size, suit, KING);

/** The cards, for a page that shows them all. suit: the one to begin with, on a card that has suits (draw(size, suit)). */
export const items = [
  { id: 'card-back', name: { en: 'Card back', es: 'Dorso' }, draw: back },
  { id: 'card-ace', name: { en: 'Ace', es: 'As' }, suit: 'spades', draw: ace },
  { id: 'card-jack', name: { en: 'Jack', es: 'Jota' }, suit: 'hearts', draw: jack },
  { id: 'card-queen', name: { en: 'Queen', es: 'Reina' }, suit: 'clubs', draw: queen },
  { id: 'card-king', name: { en: 'King', es: 'Rey' }, suit: 'diamonds', draw: king },
];

let cards = 0; // how many were drawn: each has ids of its own, so that any number can be on one page

// (all of these, as a page may have other ones for every svg in its stylesheet)
const PLAIN =
  'fill="currentColor" stroke="none" stroke-width="1" stroke-linecap="butt" stroke-linejoin="miter" stroke-dasharray="none"';

/** A card with something on it. drawing: gives that, for the start of the card's own ids. */
function card(size, colour, drawing) {
  const n = `mono-card-${++cards}`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 128" width="${+((size * 88) / 128).toFixed(2)}" height="${size}" aria-hidden="true">` +
    `<clipPath id="${n}-card"><rect width="88" height="128" rx="7"/></clipPath><g clip-path="url(#${n}-card)" color="${colour}" ${PLAIN}>${drawing(n)}</g></svg>`
  );
}
/** The line around a card. */
const LINE = `<rect x=".5" y=".5" width="87" height="127" rx="6.5" fill="none" stroke="${EDGE}"/>`;

/** The face of a card in this suit. drawing: what's on it. */
function face(size, suit, drawing) {
  const at = Object.keys(COLOURS).indexOf(suit);
  if (at < 0) throw new Error(`no such suit: ${suit}`);
  /** The suit's symbol for a place on the card, about 28 across around 0,0. */
  const pip = (place) => PIPS[place][at];
  return card(
    size,
    COLOURS[suit],
    () => `<rect width="88" height="128" fill="${FACE}"/>${PAPER}${LINE}${drawing(pip, suit)}`
  );
}

// ---------------- the drawings ----------------

// what the faces are printed on, over their colour
const PAPER = '';
// the suits' symbols: in the corner, in the middle of an ace, and in what the jack, queen and king wear or hold
const PIPS = {
  corner: [
    `<path d="M0-14.5L11.2 0L0 14.5L-11.2 0Z" fill="none" stroke="currentColor" stroke-width="2.6"/>`,
    `<path d="M0 13.8L-11.4 2.4A8.06 8.06 0 0 1 0-9A8.06 8.06 0 0 1 11.4 2.4Z" fill="none" stroke="currentColor" stroke-width="2.6"/>`,
    `<path d="M0-14L-11.4-2.6A8.06 8.06 0 0 0-1.5 10L-5.5 14H5.5L1.5 10A8.06 8.06 0 0 0 11.4-2.6Z"/>`,
    `<path d="M0-14.5A6.7 6.7 0 0 0-5.2-3.6A6.7 6.7 0 1 0-1.2 7L-5.5 14H5.5L1.2 7A6.7 6.7 0 1 0 5.2-3.6A6.7 6.7 0 0 0 0-14.5Z"/>`,
  ],
};
PIPS.middle = PIPS.corner;
PIPS.court = PIPS.corner;

/** What's on the ace. pip: gives the suit's symbol for a place on the card. */
const ACE = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M-.2 0l8.9-22l4.8 0l8.9 22l-5.5 0l-1.6-4.3l-8.4 0l-1.5 4.3zM8.7-8.8l4.8 0l-2.4-6.2z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><g transform="translate(44 79)"><path d="M0-36A36 36 0 0 1 0 36V33.5A33.5 33.5 0 0 0 0-33.5ZM0-31A31 31 0 0 1 0 31V28.5A28.5 28.5 0 0 0 0-28.5ZM0-33.5A33.5 33.5 0 0 0 0 33.5V31A31 31 0 0 1 0-31ZM0-28.5A28.5 28.5 0 0 0 0 28.5V26A26 26 0 0 1 0-26Z"/></g><g transform="translate(44 79) scale(1.3333333333333333)">${pip('middle')}</g>`;

/** What's on the jack. pip: gives the suit's symbol for a place on the card. */
const JACK = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M5.4 .4q-3.1 0-5.4-2.1l1.7-4.2q1.6 1.4 2.8 1.4q1.1 0 1.7-.8q.6-.8 .6-2.2l0-14.5l5.1 0l0 15.8q0 3.2-1.7 4.9q-1.8 1.7-4.8 1.7z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path d="M44 76L77 120H11Z"/><path d="M55 40L78 46L60 57Z" opacity="0.5"/><path d="M22 63L55 38.5L66 63Z"/><g color="${FACE}"><path d="M29 65H59L44 91Z"/></g><path d="M44 65H59L44 91Z" opacity="0.5"/><path d="M35 69.5H41L38 74.5ZM47 69.5H53L50 74.5Z"/><g color="${FACE}"><g transform="translate(44 107) scale(0.6)">${pip('court')}</g></g>`;

/** What's on the queen. pip: gives the suit's symbol for a place on the card. */
const QUEEN = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M22.2 .7q-1.1-.4-2.1-.9q-1-.5-2-1.1q-2.7 1.7-6 1.7q-2.3 0-4.3-.9q-2-.8-3.6-2.4q-1.5-1.6-2.3-3.6q-.9-2.1-.9-4.5q0-2.4 .9-4.4q.8-2.1 2.4-3.7q1.5-1.5 3.5-2.4q2-.9 4.3-.9q2.3 0 4.3 .9q2 .9 3.6 2.4q1.5 1.6 2.3 3.7q.9 2 .9 4.4q0 1.7-.4 3.2q-.5 1.5-1.4 2.9q.8 .3 1.6 .6q.7 .2 1.5 .4zM12.1-4.5q.4 0 .8-.1q.4-.1 .7-.2q-.7-.8-1.4-1.5q-.7-.8-1.3-1.6l2.2-2.7q1.6 1.8 3.6 3.1q.5-.7 .7-1.6q.3-.9 .3-1.9q0-1.4-.4-2.6q-.4-1.2-1.2-2q-.7-.9-1.7-1.4q-1.1-.4-2.3-.4q-1.2 0-2.2 .4q-1.1 .5-1.8 1.4q-.7 .8-1.1 2q-.5 1.2-.5 2.6q0 1.5 .5 2.7q.4 1.1 1.1 2q.7 .8 1.7 1.3q1.1 .5 2.3 .5z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><circle cx="44" cy="70" r="22" opacity="0.5"/><path d="M12 120A32 32 0 0 1 76 120Z"/><circle cx="44" cy="43" r="5"/><circle cx="32.5" cy="45.5" r="4"/><circle cx="55.5" cy="45.5" r="4"/><g color="${FACE}"><circle cx="44" cy="71" r="15"/></g><path d="M44 56A15 15 0 0 1 44 86Z" opacity="0.5"/><circle cx="38" cy="70" r="2.7"/><circle cx="50" cy="70" r="2.7"/><g color="${FACE}"><g transform="translate(44 106) scale(0.6)">${pip('court')}</g></g>`;

/** What's on the king. pip: gives the suit's symbol for a place on the card. */
const KING = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M2.8 0l0-22l5.1 0l0 8.9l7.5-8.9l6.2 0l-8.9 10.5l10.3 11.5l-7.1 0l-8-9.1l0 9.1z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path d="M12 94H76V120H12Z"/><path d="M26 58V40H34V48H40V40H48V48H54V40H62V58Z"/><g color="${FACE}"><path d="M29 60H59V90H29Z"/></g><path d="M44 60H59V90H44Z" opacity="0.5"/><path d="M34 66H39.5V71.5H34ZM48.5 66H54V71.5H48.5ZM29 78H59V90H53V97H35V90H29Z"/><g color="${FACE}"><path d="M40 80.5H48V83.5H40Z"/><g transform="translate(44 108.5) scale(0.6)">${pip('court')}</g></g>`;

/** What's on the back. n: the start of its ids. It looks the same upside down. */
const BACK = (n) =>
  `<defs><clipPath id="${n}-in"><rect x="5" y="5" width="78" height="118" rx="4"/></clipPath><mask id="${n}-tile"><path d="M0 0H20.5V20.5H0Z" fill="#fff"/></mask><mask id="${n}-lower" maskUnits="userSpaceOnUse" x="0" y="60" width="88" height="68"><path d="M0 64H88V128H0Z" fill="#fff"/></mask></defs><rect width="88" height="128" fill="#ffffff"/><g clip-path="url(#${n}-in)"><rect x="5" y="5" width="78" height="118" fill="#ffffff"/><g id="${n}-floor"><g mask="url(#${n}-tile)" transform="translate(4.6 4.9)"><path d="M-1-1H21V21H-1Z" fill="#dcdcdc"/><path d="M-1-1H19.7V0A19.7 19.7 0 0 1 0 19.7H-1Z" fill="#161616" transform="rotate(0 9.85 9.85)"/></g><g mask="url(#${n}-tile)" transform="translate(24.3 4.9)"><path d="M-1-1H21V21H-1Z" fill="#5a5a5a"/><path d="M0-1H19.7V0A9.85 9.85 0 0 1 0 0Z" fill="#ffffff" transform="rotate(0 9.85 9.85)"/></g><g mask="url(#${n}-tile)" transform="translate(44.0 4.9)"><path d="M-1-1H21V21H-1Z" fill="#ffffff"/><path d="M-1-1H4V21H-1ZM8-1H12V21H8ZM16-1H21V21H16Z" fill="#161616" transform="rotate(0 9.85 9.85)"/></g><g mask="url(#${n}-tile)" transform="translate(63.7 4.9)"><path d="M-1-1H21V21H-1Z" fill="#a3a3a3"/><path d="M-1-1H19.7V0A19.7 19.7 0 0 1 0 19.7H-1Z" fill="#ffffff" transform="rotate(90 9.85 9.85)"/></g><g mask="url(#${n}-tile)" transform="translate(4.6 24.6)"><path d="M-1-1H21V21H-1Z" fill="#161616"/><path d="M3.3 9.8a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0 -13 0Z" fill="#ffffff" transform="rotate(0 9.85 9.85)"/></g><g mask="url(#${n}-tile)" transform="translate(24.3 24.6)"><path d="M-1-1H21V21H-1Z" fill="#ffffff"/><path d="M-1-1H6V0A6 6 0 0 1 0 6H-1ZM-1 10H0A10 10 0 0 0 10 0V-1H14V0A14 14 0 0 1 0 14H-1ZM-1 18H0A18 18 0 0 0 18 0V-1H19.7V0A19.7 19.7 0 0 1 0 19.7H-1Z" fill="#5a5a5a" transform="rotate(180 9.85 9.85)"/></g><g mask="url(#${n}-tile)" transform="translate(44.0 24.6)"><path d="M-1-1H21V21H-1Z" fill="#161616"/><path d="M-1-1H20.7L-1 20.7Z" fill="#a3a3a3" transform="rotate(0 9.85 9.85)"/></g><g mask="url(#${n}-tile)" transform="translate(63.7 24.6)"><path d="M-1-1H21V21H-1Z" fill="#dcdcdc"/><path d="M0-1H19.7V0A9.85 9.85 0 0 1 0 0Z" fill="#161616" transform="rotate(90 9.85 9.85)"/></g><g mask="url(#${n}-tile)" transform="translate(4.6 44.3)"><path d="M-1-1H21V21H-1Z" fill="#a3a3a3"/><path d="M-1-1H20.7L-1 20.7Z" fill="#ffffff" transform="rotate(270 9.85 9.85)"/></g><g mask="url(#${n}-tile)" transform="translate(24.3 44.3)"><path d="M-1-1H21V21H-1Z" fill="#161616"/><path d="M-1-1H19.7V0A19.7 19.7 0 0 1 0 19.7H-1Z" fill="#dcdcdc" transform="rotate(90 9.85 9.85)"/></g><g mask="url(#${n}-tile)" transform="translate(44.0 44.3)"><path d="M-1-1H21V21H-1Z" fill="#ffffff"/><path d="M-1-1H19.7V0A19.7 19.7 0 0 1 0 19.7H-1Z" fill="#161616" transform="rotate(180 9.85 9.85)"/></g><g mask="url(#${n}-tile)" transform="translate(63.7 44.3)"><path d="M-1-1H21V21H-1Z" fill="#5a5a5a"/><path d="M3.3 9.8a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0 -13 0Z" fill="#ffffff" transform="rotate(0 9.85 9.85)"/></g></g><g mask="url(#${n}-lower)"><use href="#${n}-floor" transform="rotate(180 44 64)"/></g></g>${LINE}`;
