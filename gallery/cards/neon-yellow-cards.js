/*! Neon Yellow's cards, from Atmospheric Solitaire (https://atmosolitaire.com)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/AtmosphericSolitaire
 *  The letters are drawn from the font Bungee Inline (SIL Open Font License). */
//
// Neon Yellow: a pinball table. The court is the ball, a bumper and the whole machine, the suits
// have a bolt of lightning cut out of them, and the lights of the table stand around the aces and
// along the edges of the back.
//
// To use them in a project of your own, copy this file: it needs nothing else. Each function gives
// an SVG, as text, for a height in pixels:
//
//   <div id="hand"></div>
//   <script type="module">
//     import { back, ace, jack, queen, king } from './neon-yellow-cards.js';
//     document.getElementById('hand').innerHTML = back(200) + queen(200, 'hearts');
//   </script>
//
// The suits are 'diamonds', 'hearts', 'spades' and 'clubs'. (Open the page from a web server:
// browsers don't load modules from a file.)
//
// Made by tools/export-cards.mjs in Atmospheric Solitaire. Change the deck there, not this file.

const FACE = '#171505'; // the card, and what's cut out of the drawings
const EDGE = '#b8a90f'; // the line around it
const GOLD = '#ffc825'; // hats, crowns and other treasures
const COLOURS = { diamonds: '#ff8270', hearts: '#ff8270', spades: '#fffad0', clubs: '#fffad0' };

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
  const n = `neon-yellow-card-${++cards}`;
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
    `<path fill-rule="evenodd" d="M-2-14Q0-16.4 2-14L11.4-2Q12.9 0 11.4 2L2 14Q0 16.4-2 14L-11.4 2Q-12.9 0-11.4-2ZM2.7 -7.6 L-4.3 1.4 L-0.5 1.4 L-2.7 7.6 L4.3 -1.4 L0.5 -1.4 Z"/>`,
    `<path fill-rule="evenodd" d="M0 14.6C-2.6 14.6-14.6 5.4-14.6-4.4C-14.6-10-10.9-13.6-7-13.6C-3.8-13.6-1.3-11.9 0-9.3C1.3-11.9 3.8-13.6 7-13.6C10.9-13.6 14.6-10 14.6-4.4C14.6 5.4 2.6 14.6 0 14.6ZM2.7 -7.2 L-4.3 1.8 L-0.5 1.8 L-2.7 8.0 L4.3 -1.0 L0.5 -1.0 Z"/>`,
    `<path fill-rule="evenodd" d="M0-15.2C1.5-15.2 2.3-13.4 3.4-12C6.6-7.9 14.2-3.4 14.2 3.9C14.2 8.7 10.8 11 7.5 11C5.2 11 3.2 10 2 8.4C2.2 10.5 3.3 12 4.7 12.9C5.9 13.7 5.3 15 4 15H-4C-5.3 15-5.9 13.7-4.7 12.9C-3.3 12-2.2 10.5-2 8.4C-3.2 10-5.2 11-7.5 11C-10.8 11-14.2 8.7-14.2 3.9C-14.2-3.4-6.6-7.9-3.4-12C-2.3-13.4-1.5-15.2 0-15.2ZM2.7 -8.0 L-4.3 1.0 L-0.5 1.0 L-2.7 7.2 L4.3 -1.8 L0.5 -1.8 Z"/>`,
    `<path fill-rule="evenodd" d="M0-15.2C4-15.2 6.9-12 6.9-8.3C6.9-6.5 6.2-4.9 5.1-3.7C5.9-4 6.8-4.2 7.7-4.2C11.5-4.2 14.4-1.2 14.4 2.6C14.4 6.4 11.4 9.4 7.6 9.4C5.3 9.4 3.3 8.3 2.1 6.7C2.2 9.6 3.3 11.8 4.7 12.8C5.9 13.6 5.3 15 4 15H-4C-5.3 15-5.9 13.6-4.7 12.8C-3.3 11.8-2.2 9.6-2.1 6.7C-3.3 8.3-5.3 9.4-7.6 9.4C-11.4 9.4-14.4 6.4-14.4 2.6C-14.4-1.2-11.5-4.2-7.7-4.2C-6.8-4.2-5.9-4-5.1-3.7C-6.2-4.9-6.9-6.5-6.9-8.3C-6.9-12-4 -15.2 0-15.2ZM2.7 -8.9 L-4.3 0.1 L-0.5 0.1 L-2.7 6.3 L4.3 -2.7 L0.5 -2.7 Z"/>`,
  ],
};
PIPS.middle = PIPS.corner;
PIPS.court = PIPS.corner;

/** What's on the ace. pip: gives the suit's symbol for a place on the card. */
const ACE = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M8.3-1.1q0 1.1-1.1 1.1l-4.4 0q-1.2 0-1.2-1.1l0-8.1q0-.9 .3-2.1q.3-1.2 .9-2.8l2.7-6.9q.3-1 1.6-1l8.2 0q1.2 0 1.5 1l2.7 6.9q.6 1.6 .9 2.8q.3 1.2 .3 2.1l0 8.1q0 1.1-1.1 1.1l-4.7 0q-1.1 0-1.1-1.1l0-4.3l-5.5 0zM17.4-2.8l0-6.5q0-.8-.1-1.5q-.2-.7-.4-1.4l-2.1-5q-.4-.9-.8-1.5q-.4-.5-1.4-.5l-3 0q-1 0-1.5 .5q-.4 .6-.7 1.5l-2 5q-.2 .7-.4 1.4q-.1 .7-.1 1.5l0 6.5l.3 0l0-5.2l11.9 0l0 5.2zM5.2-8.3l0-1q0-.8 .1-1.5q.2-.7 .4-1.3l1.9-5q.3-.8 .7-1.3q.4-.5 1.3-.5l3 0q.8 0 1.2 .5q.4 .5 .7 1.3l2.1 5q.3 .6 .4 1.3q.1 .7 .1 1.5l0 1zM10.1-15.6l-1.5 4.7l4.8 0l-1.4-4.7q-.2-.5-.6-.5l-.7 0q-.4 0-.6 .5z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><g transform="translate(44 79)"><path opacity=".75" d="M-3.8 -26.5 L-4.5 -31.7 L0.0 -35.5 L4.5 -31.7 L3.8 -26.5 ZM18.3 -19.5 L22.0 -23.3 L27.8 -22.1 L27.6 -16.3 L23.1 -13.6 ZM3.8 26.5 L4.5 31.7 L0.0 35.5 L-4.5 31.7 L-3.8 26.5 ZM-18.3 19.5 L-22.0 23.3 L-27.8 22.1 L-27.6 16.3 L-23.1 13.6 Z"/><path opacity=".3" d="M8.1 -25.5 L9.7 -30.5 L15.4 -32.0 L17.8 -26.6 L14.9 -22.2 ZM25.0 -9.6 L29.9 -11.4 L34.6 -7.9 L31.9 -2.7 L26.7 -2.2 ZM26.7 2.2 L31.9 2.7 L34.6 7.9 L29.9 11.4 L25.0 9.6 ZM23.1 13.6 L27.6 16.3 L27.8 22.1 L22.0 23.3 L18.3 19.5 ZM14.9 22.2 L17.8 26.6 L15.4 32.0 L9.7 30.5 L8.1 25.5 ZM-8.1 25.5 L-9.7 30.5 L-15.4 32.0 L-17.8 26.6 L-14.9 22.2 ZM-25.0 9.6 L-29.9 11.4 L-34.6 7.9 L-31.9 2.7 L-26.7 2.2 ZM-26.7 -2.2 L-31.9 -2.7 L-34.6 -7.9 L-29.9 -11.4 L-25.0 -9.6 ZM-23.1 -13.6 L-27.6 -16.3 L-27.8 -22.1 L-22.0 -23.3 L-18.3 -19.5 ZM-14.9 -22.2 L-17.8 -26.6 L-15.4 -32.0 L-9.7 -30.5 L-8.1 -25.5 Z"/></g><g transform="translate(44 79) scale(1.3333333333333333)">${pip('middle')}</g>`;

/** What's on the jack. pip: gives the suit's symbol for a place on the card. */
const JACK = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M19.1-5.8q0 1.9-.8 3.3q-.7 1.4-2.7 2.2q-1.9 .8-5.5 .8q-3.5 0-5.5-.8q-1.9-.8-2.6-2.2q-.7-1.4-.7-3.3l0-4.9q0-1.1 1.1-1.1l4.4 0q1.1 0 1.1 1.1l0 3.7q0 .6 .4 1q.3 .4 1.8 .4q1.3 0 1.6-.4q.4-.4 .4-1l0-13.9q0-1.1 1.1-1.1l4.8 0q1.1 0 1.1 1.1zM15.7-19.2l-.3 0l0 12.7q0 1.1-.5 2q-.4 .9-1.6 1.3q-1.1 .5-3.1 .5q-2.1 0-3.3-.5q-1.2-.4-1.7-1.3q-.5-.8-.5-2l0-2.4l-.3 0l0 2.4q0 1.2 .5 2.1q.5 1 1.7 1.5q1.3 .5 3.6 .5q2.1 0 3.4-.5q1.2-.6 1.6-1.5q.5-.9 .5-2.1z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path style="stroke-width:2.4" d="M14 63L22 69M8.5 74L17 78M7 86.5L15.5 88" opacity="0.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="47" cy="86" r="25.5" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><g color="${FACE}"><path d="M26.5 84C27 73.5 35 65.5 45 65C36.5 69 31 76 30.5 85C30.3 88 26.5 87.5 26.5 84ZM68 76C73 88.5 67 103.5 53.5 107.5C64 101 69.5 89 68 76Z" opacity="0.5"/><circle cx="39.5" cy="79.5" r="3.7"/><circle cx="57.5" cy="79.5" r="3.7"/><path d="M40.5 86.5H56.5C56 91.5 53 94 48.5 94C44 94 41 91.5 40.5 86.5Z"/><g transform="translate(49 101.8) scale(0.39333333333333337)">${pip('court')}</g></g><circle cx="40.8" cy="78.2" r="1.3"/><circle cx="58.8" cy="78.2" r="1.3"/><path d="M14 103.5C17.5 102.5 20.5 103.5 23.5 105.5L55 113.5C58.5 114.5 58 119.5 54.5 119.5H15C10.5 119.5 7.5 116 7.5 111.8C7.5 108 10 104.5 14 103.5Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><g color="${FACE}"><circle cx="15.5" cy="111.5" r="3"/></g><g transform="translate(46 63.5) rotate(-5) scale(0.98)" color="${GOLD}"><path d="M5-9C8-17 16-23 26-23C25-15 18-8 9-5Z" opacity="0.5"/><path d="M-15 .5C-19-5-14-12.5-4-13C7-13.5 15-9 16-3C16.3 0 14 1 10 .8C2 .4-7-.6-15 .5Z"/></g>`;

/** What's on the queen. pip: gives the suit's symbol for a place on the card. */
const QUEEN = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M20.4-5.8q0 1.4-.4 2.6q-.4 1.1-1.4 1.9q-1 .9-2.8 1.3q-1.9 .5-4.7 .5q-2.8 0-4.6-.5q-1.9-.4-2.9-1.3q-1-.8-1.4-1.9q-.4-1.2-.4-2.6l0-10.4q0-1.4 .4-2.5q.4-1.2 1.4-2q1-.8 2.9-1.3q1.8-.5 4.6-.5q2.8 0 4.7 .5q1.8 .5 2.8 1.3q1 .8 1.4 2q.4 1.1 .4 2.5zM5.1-15.5l0 9q0 1.2 .5 2.2q.5 .9 1.8 1.4q1.3 .5 3.7 .5q2.4 0 3.7-.5q1.3-.5 1.9-1.4q.5-1 .5-2.2l0-9q0-1.2-.5-2.1q-.6-.9-1.9-1.5q-1.3-.5-3.7-.5q-2.4 0-3.7 .5q-1.3 .5-1.8 1.5q-.5 .9-.5 2.1zM5.4-15.5q0-1.2 .5-2q.5-.9 1.8-1.3q1.2-.5 3.4-.5q2.2 0 3.5 .5q1.2 .4 1.7 1.3q.6 .8 .6 2l0 9q0 1.2-.6 2q-.5 .9-1.7 1.4q-1.3 .4-3.5 .4q-2.2 0-3.4-.4q-1.3-.5-1.8-1.4q-.5-.8-.5-2zM8.7-6.9q0 .6 .4 1q.5 .5 2 .5q1.6 0 2-.5q.5-.4 .5-1l0-8.2q0-.6-.5-1q-.4-.4-2-.4q-1.5 0-2 .4q-.4 .4-.4 1zM11.5-10.5L16-10.5L22.8 .8L17.6 .8Z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path style="stroke-width:2.2" d="M15 89L8 86.5M14 96H6.5M73 89L80 86.5M74 96H81.5" opacity="0.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M29 112H59V119.5H29Z"/><path d="M14 107C14 102 27 98.5 44 98.5S74 102 74 107S61 115.5 44 115.5S14 112 14 107Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><path d="M24 78H64V103C64 105.5 55 107.5 44 107.5S24 105.5 24 103Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><path d="M9 73C9 64 24 57.5 44 57.5S79 64 79 73C79 80.5 64 86 44 86S9 80.5 9 73Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><g color="${FACE}"><path style="stroke-width:1.4" d="M18 71.5C18 66 29 62 44 62S70 66 70 71.5S59 81 44 81S18 77 18 71.5Z" opacity="0.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M14.0 75.6a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0ZM19.3 79.1a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0ZM27.4 81.7a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0ZM37.4 83.0a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0ZM48.0 83.0a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0ZM58.0 81.7a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0ZM66.1 79.1a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0ZM71.4 75.6a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0Z"/><g transform="translate(44 71.5) scale(0.5166666666666667)">${pip('court')}</g><path style="stroke-width:2.2" d="M29.5 92Q34 96.5 38.5 92" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path style="stroke-width:1.4" d="M29.8 92.5L27.5 94.3M32 94.3L30.8 96.7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g transform="matrix(-1 0 0 1 88 0)"><path style="stroke-width:2.2" d="M29.5 92Q34 96.5 38.5 92" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path style="stroke-width:1.4" d="M29.8 92.5L27.5 94.3M32 94.3L30.8 96.7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><path style="stroke-width:1.9" d="M40.5 99Q44 102 47.5 99" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="translate(44 60.5) rotate(0) scale(1.02)" color="${GOLD}"><path d="M0-20.5C2.5-16 6-13.5 6-7H-6C-6-13.5-2.5-16 0-20.5ZM-10.5-14.5C-8-12-6.8-10-6.7-6L-11.5-4C-12.3-8.5-12-11.5-10.5-14.5ZM10.5-14.5C8-12 6.8-10 6.7-6L11.5-4C12.3-8.5 12-11.5 10.5-14.5Z"/><path d="M-16 1.5C-13-6-7-8.5 0-8.5S13-6 16 1.5C11-2.5 5.5-4 0-4S-11-2.5-16 1.5Z"/><circle cx="-15.5" cy="-6" r="1.7"/><circle cx="15.5" cy="-6" r="1.7"/><circle cx="0" cy="-12.2" r="2" color="${FACE}"/></g>`;

/** What's on the king. pip: gives the suit's symbol for a place on the card. */
const KING = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M7.9 0l-4.7-0q-1.1 0-1.1-1.1l0-19.8q0-1.1 1.1-1.1l4.7 0q1.1 0 1.1 1.1l0 7l1.3 0l3.1-7.1q.4-1 1.5-1l4.7 0q1.1 0 .7 1l-3.1 7.1q1.7 .1 2.7 1.2q1.1 1.2 1.1 3l0 8.6q0 1.1-1.1 1.1l-4.7 0q-1.1 0-1.1-1.1l0-6q0-1-1-1l-4.1 0l0 7q0 1.1-1.1 1.1zM5.7-19.2l-.3 0l0 16.4l.3 0l0-8l8.3 0q1.7 0 2.5 .6q.9 .6 .9 2.1l0 5.3l.3 0l0-5.3q0-1.6-.9-2.3q-.9-.7-2.8-.7l-1.3 0l3.5-8.1l-.3 0l-3.5 8.1l-6.7 0z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path d="M12 112H18V119.5H13.5Z"/><g transform="matrix(-1 0 0 1 88 0)"><path d="M12 112H18V119.5H13.5Z"/></g><path d="M22 108H66V119.5H63L61 113H27L25 119.5H22Z" opacity="0.5"/><path d="M23 84H65L79 107.5V113C79 114.5 78 115.5 76.5 115.5H11.5C10 115.5 9 114.5 9 113V107.5Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><g color="${FACE}"><path d="M27.5 87.5H60.5L72 106.5H16Z"/><path style="stroke-width:1.3" d="M13 110.5H75" opacity="0.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><path d="M22 103.5L24.5 99.5L35.5 103.8C37 104.5 36.5 106.5 35 106.5H23.5ZM66 103.5L63.5 99.5L52.5 103.8C51 104.5 51.5 106.5 53 106.5H64.5Z"/><g transform="translate(44 96) scale(0.4666666666666667)">${pip('court')}</g><circle style="stroke-width:1.5" cx="31" cy="93" r="2.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g transform="matrix(-1 0 0 1 88 0)"><circle style="stroke-width:1.5" cx="31" cy="93" r="2.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><path d="M24 57H64C66 57 67.5 58.5 67.5 60.5V82.5C67.5 84.5 66 86 64 86H24C22 86 20.5 84.5 20.5 82.5V60.5C20.5 58.5 22 57 24 57Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><g color="${FACE}"><path d="M27 61.5H61C62.2 61.5 63 62.3 63 63.5V71C63 72.2 62.2 73 61 73H27C25.8 73 25 72.2 25 71V63.5C25 62.3 25.8 61.5 27 61.5Z"/><path d="M44 77.3C41 74 33.5 74.3 28.5 80C34 83.7 41 83 44 80.3C47 83 54 83.7 59.5 80C54.5 74.3 47 74 44 77.3Z"/></g><circle cx="34.5" cy="67.3" r="4"/><g transform="matrix(-1 0 0 1 88 0)"><circle cx="34.5" cy="67.3" r="4"/></g><g color="${FACE}"><circle cx="35.5" cy="67.8" r="1.7"/><circle cx="52.5" cy="67.8" r="1.7"/></g><g transform="translate(44 59) rotate(0) scale(0.94)" color="${GOLD}"><path d="M-14 0L-17-13.5L-8.5-7L0-17L8.5-7L17-13.5L14 0C5 2.5-5 2.5-14 0Z"/><circle cx="-17.5" cy="-15" r="2.2"/><circle cx="17.5" cy="-15" r="2.2"/><circle cx="0" cy="-19" r="2.5"/></g>`;

/** What's on the back. n: the start of its ids. It looks the same upside down. */
const BACK = (n) =>
  `<defs><clipPath id="${n}-in"><rect x="5" y="5" width="78" height="118" rx="4"/></clipPath><radialGradient id="${n}-table" gradientUnits="userSpaceOnUse" cx="44" cy="64" r="64"><stop stop-color="#4a430c"/><stop offset=".65" stop-color="#262208"/><stop offset="1" stop-color="#131103"/></radialGradient></defs><rect width="88" height="128" fill="#171505"/><g clip-path="url(#${n}-in)"><rect x="5" y="5" width="78" height="118" fill="#131103"/><rect x="3" y="3" width="82" height="122" fill="url(#${n}-table)"/><g id="${n}-table-half"><path d="M44 64L20 128H32ZM44 64L42 128H54ZM44 64L68 128H82ZM44 64L3 96V112ZM44 64L85 86V104Z" fill="#fff36b" opacity=".07"/><path d="M3 3H85V15.5H3Z" fill="#131103"/><path d="M9.1 13.6 L8.6 9.6 L12.0 6.8 L15.4 9.6 L14.9 13.6 Z" fill="#ffe81a"/><path d="M17.1 13.6 L16.6 9.6 L20.0 6.8 L23.4 9.6 L22.9 13.6 Z" fill="#4dfff3"/><path d="M25.1 13.6 L24.6 9.6 L28.0 6.8 L31.4 9.6 L30.9 13.6 Z" fill="#6b6320"/><path d="M33.1 13.6 L32.6 9.6 L36.0 6.8 L39.4 9.6 L38.9 13.6 Z" fill="#ffe81a"/><path d="M41.1 13.6 L40.6 9.6 L44.0 6.8 L47.4 9.6 L46.9 13.6 Z" fill="#ff9a2e"/><path d="M49.1 13.6 L48.6 9.6 L52.0 6.8 L55.4 9.6 L54.9 13.6 Z" fill="#ffe81a"/><path d="M57.1 13.6 L56.6 9.6 L60.0 6.8 L63.4 9.6 L62.9 13.6 Z" fill="#6b6320"/><path d="M65.1 13.6 L64.6 9.6 L68.0 6.8 L71.4 9.6 L70.9 13.6 Z" fill="#4dfff3"/><path d="M73.1 13.6 L72.6 9.6 L76.0 6.8 L79.4 9.6 L78.9 13.6 Z" fill="#ffe81a"/><path d="M3 15.7H85" stroke="#ffe81a" stroke-width="1.3"/><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 40V27L26 20.5M79.5 40V27L62 20.5" stroke="#4dfff3" stroke-width="1.4"/><path d="M14.5 41.5V31L23 41.5ZM73.5 41.5V31L65 41.5Z" stroke="#ff9a2e" stroke-width="1.4" fill="#33200a"/></g><path d="M23.5 24.8C22.3 22.5 24 19.9 26.5 20.3L39 23.6C40.8 24.2 40.5 26.6 38.7 26.6L26.5 26.7C25.2 26.7 24.1 26 23.5 24.8ZM64.5 24.8C65.7 22.5 64 19.9 61.5 20.3L49 23.6C47.2 24.2 47.5 26.6 49.3 26.6L61.5 26.7C62.8 26.7 63.9 26 64.5 24.8Z" fill="#2b2607" stroke="#ffe81a" stroke-width="1.3" stroke-linejoin="round"/><circle cx="14.5" cy="54" r="7.5" fill="#1f1c08" stroke="#ffe81a" stroke-width="1.5"/><circle cx="14.5" cy="54" r="4.5" fill="none" stroke="#ffe81a" stroke-width=".9"/><path d="M15.8 50.4 L12.5 54.7 L14.2 54.7 L13.2 57.6 L16.5 53.3 L14.8 53.3 Z" fill="#ffe81a"/><circle cx="73.5" cy="54" r="7.5" fill="#1f1c08" stroke="#4dfff3" stroke-width="1.5"/><circle cx="73.5" cy="54" r="4.5" fill="none" stroke="#4dfff3" stroke-width=".9"/><path d="M74.8 50.4 L71.5 54.7 L73.2 54.7 L72.2 57.6 L75.5 53.3 L73.8 53.3 Z" fill="#4dfff3"/><circle cx="44" cy="31.5" r="3.4" fill="#e8ecf2"/><circle cx="42.9" cy="30.3" r="1.1" fill="#fff"/><path d="M38.5 29.5h.1M36 33.5h.1M49.5 29.5h.1M52 33.5h.1" stroke="#ff9a2e" stroke-width="1.5" stroke-linecap="round"/></g><use href="#${n}-table-half" transform="rotate(180 44 64)"/><circle cx="44" cy="64" r="21.5" fill="#1b1806" stroke="#4dfff3" stroke-width="1.5"/><g transform="translate(44 64)"><path d="M-2.5 -12.8 L-2.9 -16.2 L0.0 -18.7 L2.9 -16.2 L2.5 -12.8 ZM3.3 -12.6 L4.4 -15.9 L8.1 -16.8 L9.7 -13.3 L7.8 -10.5 ZM8.5 -9.9 L10.9 -12.4 L14.6 -11.7 L14.5 -7.8 L11.6 -6.0 ZM2.5 12.8 L2.9 16.2 L0.0 18.7 L-2.9 16.2 L-2.5 12.8 ZM-3.3 12.6 L-4.4 15.9 L-8.1 16.8 L-9.7 13.3 L-7.8 10.5 ZM-8.5 9.9 L-10.9 12.4 L-14.6 11.7 L-14.5 7.8 L-11.6 6.0 Z" fill="#4dfff3"/><path d="M11.9 -5.3 L15.2 -6.4 L18.2 -4.2 L16.5 -0.8 L13.0 -0.4 ZM13.0 0.4 L16.5 0.8 L18.2 4.2 L15.2 6.4 L11.9 5.3 ZM11.6 6.0 L14.5 7.8 L14.6 11.7 L10.9 12.4 L8.5 9.9 ZM7.8 10.5 L9.7 13.3 L8.1 16.8 L4.4 15.9 L3.3 12.6 ZM-11.9 5.3 L-15.2 6.4 L-18.2 4.2 L-16.5 0.8 L-13.0 0.4 ZM-13.0 -0.4 L-16.5 -0.8 L-18.2 -4.2 L-15.2 -6.4 L-11.9 -5.3 ZM-11.6 -6.0 L-14.5 -7.8 L-14.6 -11.7 L-10.9 -12.4 L-8.5 -9.9 ZM-7.8 -10.5 L-9.7 -13.3 L-8.1 -16.8 L-4.4 -15.9 L-3.3 -12.6 Z" fill="#5c5518"/><circle r="11" fill="#2b2607" stroke="#ffe81a" stroke-width="1.5"/><path d="M3.1 -8.6 L-4.8 1.6 L-0.6 1.6 L-3.1 8.6 L4.8 -1.6 L0.6 -1.6 Z" fill="#ffe81a"/></g></g>${LINE}`;
