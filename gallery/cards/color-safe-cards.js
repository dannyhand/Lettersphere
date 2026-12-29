/*! Color-safe's cards, from Atmospheric Solitaire (https://atmosolitaire.com)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/AtmosphericSolitaire
 *  The letters are drawn from the font Overpass (SIL Open Font License). */
//
// Color-safe: road signs, that can be told apart by their shape alone. The jack is on a round
// sign, the queen on a square one and the king on one with eight corners, the red suits have a
// light line in them as well as their colour, and the back says that there's traffic both ways.
//
// To use them in a project of your own, copy this file: it needs nothing else. Each function gives
// an SVG, as text, for a height in pixels:
//
//   <div id="hand"></div>
//   <script type="module">
//     import { back, ace, jack, queen, king } from './color-safe-cards.js';
//     document.getElementById('hand').innerHTML = back(200) + queen(200, 'hearts');
//   </script>
//
// The suits are 'diamonds', 'hearts', 'spades' and 'clubs'. (Open the page from a web server:
// browsers don't load modules from a file.)
//
// Made by tools/export-cards.mjs in Atmospheric Solitaire. Change the deck there, not this file.

const FACE = '#ffffff'; // the card, and what's cut out of the drawings
const EDGE = '#cfd0d1'; // the line around it
const GOLD = '#e69f00'; // hats, crowns and other treasures
const COLOURS = { diamonds: '#b34a00', hearts: '#b34a00', spades: '#111418', clubs: '#111418' };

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
  const n = `color-safe-card-${++cards}`;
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
    `<path d="M-2-14Q0-16.4 2-14L11.4-2Q12.9 0 11.4 2L2 14Q0 16.4-2 14L-11.4 2Q-12.9 0-11.4-2Z"/><g color="${FACE}"><path style="stroke-width:1.7" d="M-1.3 -9.2 Q0.0 -10.8  1.3 -9.2 L7.5 -1.3 Q8.5 0.0  7.5 1.3 L1.3 9.2 Q0.0 10.8 -1.3 9.2 L-7.5 1.3 Q-8.5 0.0 -7.5 -1.3 Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>`,
    `<path d="M0 14.6C-2.6 14.6-14.6 5.4-14.6-4.4C-14.6-10-10.9-13.6-7-13.6C-3.8-13.6-1.3-11.9 0-9.3C1.3-11.9 3.8-13.6 7-13.6C10.9-13.6 14.6-10 14.6-4.4C14.6 5.4 2.6 14.6 0 14.6Z"/><g color="${FACE}"><path style="stroke-width:1.7" d="M0.0 9.7 C-1.8 9.7 -9.9 3.5 -9.9 -3.2 C-9.9 -7.0 -7.4 -9.4 -4.8 -9.4 C-2.6 -9.4 -0.9 -8.3  0.0 -6.5 C0.9 -8.3  2.6 -9.4  4.8 -9.4 C7.4 -9.4  9.9 -7.0  9.9 -3.2 C9.9 3.5  1.8 9.7  0.0 9.7 Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>`,
    `<path d="M0-15.2C1.5-15.2 2.3-13.4 3.4-12C6.6-7.9 14.2-3.4 14.2 3.9C14.2 8.7 10.8 11 7.5 11C5.2 11 3.2 10 2 8.4C2.2 10.5 3.3 12 4.7 12.9C5.9 13.7 5.3 15 4 15H-4C-5.3 15-5.9 13.7-4.7 12.9C-3.3 12-2.2 10.5-2 8.4C-3.2 10-5.2 11-7.5 11C-10.8 11-14.2 8.7-14.2 3.9C-14.2-3.4-6.6-7.9-3.4-12C-2.3-13.4-1.5-15.2 0-15.2Z"/>`,
    `<path d="M0-15.2C4-15.2 6.9-12 6.9-8.3C6.9-6.5 6.2-4.9 5.1-3.7C5.9-4 6.8-4.2 7.7-4.2C11.5-4.2 14.4-1.2 14.4 2.6C14.4 6.4 11.4 9.4 7.6 9.4C5.3 9.4 3.3 8.3 2.1 6.7C2.2 9.6 3.3 11.8 4.7 12.8C5.9 13.6 5.3 15 4 15H-4C-5.3 15-5.9 13.6-4.7 12.8C-3.3 11.8-2.2 9.6-2.1 6.7C-3.3 8.3-5.3 9.4-7.6 9.4C-11.4 9.4-14.4 6.4-14.4 2.6C-14.4-1.2-11.5-4.2-7.7-4.2C-6.8-4.2-5.9-4-5.1-3.7C-6.2-4.9-6.9-6.5-6.9-8.3C-6.9-12-4 -15.2 0-15.2Z"/>`,
  ],
  court: [
    `<path d="M-2-14Q0-16.4 2-14L11.4-2Q12.9 0 11.4 2L2 14Q0 16.4-2 14L-11.4 2Q-12.9 0-11.4-2Z"/>`,
    `<path d="M0 14.6C-2.6 14.6-14.6 5.4-14.6-4.4C-14.6-10-10.9-13.6-7-13.6C-3.8-13.6-1.3-11.9 0-9.3C1.3-11.9 3.8-13.6 7-13.6C10.9-13.6 14.6-10 14.6-4.4C14.6 5.4 2.6 14.6 0 14.6Z"/>`,
    `<path d="M0-15.2C1.5-15.2 2.3-13.4 3.4-12C6.6-7.9 14.2-3.4 14.2 3.9C14.2 8.7 10.8 11 7.5 11C5.2 11 3.2 10 2 8.4C2.2 10.5 3.3 12 4.7 12.9C5.9 13.7 5.3 15 4 15H-4C-5.3 15-5.9 13.7-4.7 12.9C-3.3 12-2.2 10.5-2 8.4C-3.2 10-5.2 11-7.5 11C-10.8 11-14.2 8.7-14.2 3.9C-14.2-3.4-6.6-7.9-3.4-12C-2.3-13.4-1.5-15.2 0-15.2Z"/>`,
    `<path d="M0-15.2C4-15.2 6.9-12 6.9-8.3C6.9-6.5 6.2-4.9 5.1-3.7C5.9-4 6.8-4.2 7.7-4.2C11.5-4.2 14.4-1.2 14.4 2.6C14.4 6.4 11.4 9.4 7.6 9.4C5.3 9.4 3.3 8.3 2.1 6.7C2.2 9.6 3.3 11.8 4.7 12.8C5.9 13.6 5.3 15 4 15H-4C-5.3 15-5.9 13.6-4.7 12.8C-3.3 11.8-2.2 9.6-2.1 6.7C-3.3 8.3-5.3 9.4-7.6 9.4C-11.4 9.4-14.4 6.4-14.4 2.6C-14.4-1.2-11.5-4.2-7.7-4.2C-6.8-4.2-5.9-4-5.1-3.7C-6.2-4.9-6.9-6.5-6.9-8.3C-6.9-12-4 -15.2 0-15.2Z"/>`,
  ],
};
PIPS.middle = PIPS.corner;

/** What's on the ace. pip: gives the suit's symbol for a place on the card. */
const ACE = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M0.7 0l8.6-22l4.3 0l8.6 22l-4.9 0l-1.7-4.4l-8.3 0l-1.7 4.4zM8.8-8.6l5.3 0l-2-5.1q-.1-.3-.2-.6q-.2-.3-.3-.6q-.1-.3-.2-.5q0 .2-.1 .5q-.2 .3-.3 .6q-.1 .3-.2 .6z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><g transform="translate(44 79)"><circle r="33" style="stroke-width:5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle r="28.3" style="stroke-width:1.3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="translate(44 79) scale(1.3333333333333333)">${pip('middle')}</g>`;

/** What's on the jack. pip: gives the suit's symbol for a place on the card. */
const JACK = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M7.8 .4q-2.4 0-4.4-1.4q-2-1.3-3-3.7l3.9-1.8q.7 1.2 1.5 1.8q.8 .7 2 .7q.6 0 1.1-.2q.5-.1 1-.6q.4-.4 .7-1.2q.2-.8 .2-2l0-14l4.6 0l0 14.3q0 2.4-.7 3.9q-.7 1.6-1.9 2.5q-1.1 .9-2.4 1.3q-1.3 .4-2.6 .4z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><g color="${FACE}"><path d="M8 37H80V121H8Z"/></g><path d="M4.0 79.0a40 40 0 1 0 80 0a40 40 0 1 0 -80 0Z"/><g color="${FACE}"><path style="stroke-width:1.7" d="M8.0 79.0a36 36 0 1 0 72 0a36 36 0 1 0 -72 0Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M34.5 63C34.5 54 40 50 47 50.5C52.5 51 54.5 55 54.5 63Z"/><path d="M48.5 53.5C50.5 48.5 55.5 47 61.5 49.3C60 54.5 57 57.5 53.3 59Z"/><path d="M37 64.5H51.5C51.5 69.5 48.5 72.5 44.3 72.5S37 69.5 37 64.5Z"/><path d="M36 75H52C56 75 58 77 58 81V96C58 99 53.5 99 53.5 96V84H52.5V109.5C52.5 112.5 45 112.5 45 109.5V97H43V109.5C43 112.5 35.5 112.5 35.5 109.5V84H34.5V96C34.5 99 30 99 30 96V81C30 77 32 75 36 75Z"/></g><path style="stroke-width:1.5" d="M48.5 53.5C51.5 54.5 53.2 56.3 53.8 59.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(44 87) scale(0.4)">${pip('court')}</g>`;

/** What's on the queen. pip: gives the suit's symbol for a place on the card. */
const QUEEN = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M16 1.5l-1.8-2.5q-.7 .2-1.4 .3q-.8 .2-1.7 .2q-2.6 0-4.4-1q-1.8-.9-2.9-2.5q-1.2-1.6-1.7-3.6q-.5-1.9-.5-3.8q0-2 .5-3.9q.5-2 1.7-3.6q1.1-1.5 2.9-2.5q1.8-1 4.4-1q2.6 0 4.4 1q1.8 1 2.9 2.5q1.2 1.6 1.7 3.6q.5 1.9 .5 3.9q0 1.5-.3 3.1q-.4 1.5-1 2.9q-.7 1.4-1.8 2.5l1.7 2.3zM11.1-4.7q.2 0 .3 0q.1-.1 .2-.1l-1.7-2.5l3.3-2.1l1.7 2.5q.6-.9 .8-2.2q.3-1.2 .3-2.3q0-1.2-.3-2.4q-.2-1.2-.8-2.2q-.5-1-1.5-1.6q-.9-.6-2.3-.6q-1.4 0-2.3 .6q-1 .6-1.6 1.7q-.5 1-.8 2.2q-.2 1.2-.2 2.3q0 1.1 .2 2.3q.3 1.2 .9 2.2q.5 1 1.5 1.6q.9 .6 2.3 .6z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><g color="${FACE}"><path d="M8 37H80V121H8Z"/></g><path d="M11 39H77C80.5 39 83 41.5 83 45V113C83 116.5 80.5 119 77 119H11C7.5 119 5 116.5 5 113V45C5 41.5 7.5 39 11 39Z"/><g color="${FACE}"><path style="stroke-width:1.7" d="M12.5 43H75.5C77.5 43 79 44.5 79 46.5V111.5C79 113.5 77.5 115 75.5 115H12.5C10.5 115 9 113.5 9 111.5V46.5C9 44.5 10.5 43 12.5 43Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M35.5 59L33 50L39 54L44 46.5L49 54L55 50L52.5 59Z"/><path d="M36.5 60.8H51.5C51.5 66 48.5 69.5 44 69.5S36.5 66 36.5 60.8Z"/><path d="M38 72H50C53.5 72 55.5 73.5 56.5 76.5L62.5 93C63.5 96 59.5 97.5 58.3 94.7L54 84.5L61 103H52.5V110.5C52.5 113.5 46 113.5 46 110.5V103H42V110.5C42 113.5 35.5 113.5 35.5 110.5V103H27L34 84.5L29.7 94.7C28.5 97.5 24.5 96 25.5 93L31.5 76.5C32.5 73.5 34.5 72 38 72Z"/></g><path style="stroke-width:1.5" d="M35.6 80L30 94.2M52.4 80L58 94.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(44 91) scale(0.43333333333333335)">${pip('court')}</g>`;

/** What's on the king. pip: gives the suit's symbol for a place on the card. */
const KING = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M2.5 0l0-22l4.5 0l0 10.4l8.2-10.4l5.4 0l-6.5 7.9l7.8 14.1l-5.3 0l-5.5-10.3l-4.1 5.2l0 5.1z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><g color="${FACE}"><path d="M8 37H80V121H8Z"/></g><path d="M27.5 39H60.5L84 62.5V95.5L60.5 119H27.5L4 95.5V62.5Z"/><g color="${FACE}"><path style="stroke-width:1.7" d="M29.2 43H58.8L80 64.2V93.8L58.8 115H29.2L8 93.8V64.2Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M34 60V48.5L39.2 53.5L44 46.5L48.8 53.5L54 48.5V60Z"/><path d="M35.5 61.8H52.5C52.5 67.5 49 71.5 44 71.5S35.5 67.5 35.5 61.8Z"/><path d="M36 74H52C57.5 74 60 76.5 60.7 81L63.5 104.5H53.5V109C53.5 112.5 46 112.5 46 109V104.5H42V109C42 112.5 34.5 112.5 34.5 109V104.5H24.5L27.3 81C28 76.5 30.5 74 36 74Z"/></g><path style="stroke-width:1.5" d="M35.3 84L32.5 104.5M52.7 84L55.5 104.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(44 91) scale(0.48333333333333334)">${pip('court')}</g>`;

/** What's on the back. n: the start of its ids. It looks the same upside down. */
const BACK = (n) =>
  `<defs><clipPath id="${n}-in"><rect x="5" y="5" width="78" height="118" rx="4"/></clipPath></defs><rect width="88" height="128" fill="#ffffff"/><g clip-path="url(#${n}-in)"><rect x="5" y="5" width="78" height="118" fill="#0072b2"/><rect x="9" y="19" width="70" height="90" rx="6" fill="none" stroke="#fff" stroke-width="2.5"/><g id="${n}-arrow"><path d="M29 31L41.5 47.5H34.5V97H23.5V47.5H16.5Z" fill="#fff"/></g><use href="#${n}-arrow" transform="rotate(180 44 64)"/><g id="${n}-edge"><path d="M3 3H85V15H3Z" fill="#e69f00"/><path d="M6 5L12 10L6 15H10.5L16.5 10L10.5 5ZM18 5L24 10L18 15H22.5L28.5 10L22.5 5ZM30 5L36 10L30 15H34.5L40.5 10L34.5 5ZM82 5L76 10L82 15H77.5L71.5 10L77.5 5ZM70 5L64 10L70 15H65.5L59.5 10L65.5 5ZM58 5L52 10L58 15H53.5L47.5 10L53.5 5Z" fill="#111418"/></g><use href="#${n}-edge" transform="rotate(180 44 64)"/></g>${LINE}`;
