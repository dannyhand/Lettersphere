/*! Library's cards, from Atmospheric Solitaire (https://atmosolitaire.com)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/AtmosphericSolitaire
 *  The letters are drawn from the font Abril Fatface (SIL Open Font License). */
//
// Library: shelves of books around a brass globe. The court is a mouse with a book, an owl in
// glasses and a lion, and laurels go around the aces.
//
// To use them in a project of your own, copy this file: it needs nothing else. Each function gives
// an SVG, as text, for a height in pixels:
//
//   <div id="hand"></div>
//   <script type="module">
//     import { back, ace, jack, queen, king } from './library-cards.js';
//     document.getElementById('hand').innerHTML = back(200) + queen(200, 'hearts');
//   </script>
//
// The suits are 'diamonds', 'hearts', 'spades' and 'clubs'. (Open the page from a web server:
// browsers don't load modules from a file.)
//
// Made by tools/export-cards.mjs in Atmospheric Solitaire. Change the deck there, not this file.

const FACE = '#472731'; // the card, and what's cut out of the drawings
const EDGE = '#8a6a5c'; // the line around it
const GOLD = '#e9b252'; // hats, crowns and other treasures
const COLOURS = { diamonds: '#ff7a86', hearts: '#ff7a86', spades: '#fbeee0', clubs: '#fbeee0' };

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
  const n = `library-card-${++cards}`;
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
    `<path d="M0-15.5C3-9.5 7-4.5 11.8 0C7 4.5 3 9.5 0 15.5C-3 9.5-7 4.5-11.8 0C-7-4.5-3-9.5 0-15.5Z"/>`,
    `<path d="M0 14.5C-4 10-14 3.5-14-5C-14-10.4-10.3-13.5-6.8-13.5C-3.6-13.5-1.2-11.4 0-8.6C1.2-11.4 3.6-13.5 6.8-13.5C10.3-13.5 14-10.4 14-5C14 3.5 4 10 0 14.5Z"/>`,
    `<path d="M0-15C3.2-9.2 13.6-3.8 13.6 4C13.6 8.4 10.4 10.7 7.3 10.7C5 10.7 2.8 9.5 1.6 7.5C1.9 10.6 3.1 13.1 5.2 14.5H-5.2C-3.1 13.1-1.9 10.6-1.6 7.5C-2.8 9.5-5 10.7-7.3 10.7C-10.4 10.7-13.6 8.4-13.6 4C-13.6-3.8-3.2-9.2 0-15Z"/>`,
    `<path d="M-6.5 -7.8a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0 -13 0ZM-13.9 3.2a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0 -13 0ZM0.9000000000000004 3.2a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0 -13 0ZM-4-5V4L-1.6 6C-1.9 9.6-3.1 12.8-5.2 14.5H5.2C3.1 12.8 1.9 9.6 1.6 6L4 4V-5Z"/>`,
  ],
};
PIPS.middle = PIPS.corner;
PIPS.court = PIPS.corner;

/** What's on the ace. pip: gives the suit's symbol for a place on the card. */
const ACE = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M13.6-.6l-2.3-6.8l-6.2 0l-2.5 6.8l2.4 0l0 .6l-4.8 0l0-.6l1.5 0l8-21.6l2.6 0l7.9 21.6l1.4 0l0 .6l-10.3 0l0-.6zM8.3-16.3l-3 8.2l5.7 0z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><g transform="translate(44 79)"><path d="M-4.0 28.2 C-5.2 31.6  -9.9 33.5  -13.5 31.7 C-11.9 28.0  -7.1 26.4  -4.0 28.2 ZM-13.2 25.3 C-15.4 28.1  -20.5 28.3  -23.3 25.4 C-20.5 22.4  -15.5 22.5  -13.2 25.3 ZM-13.2 25.3 C-16.2 25.0  -18.8 21.6  -18.0 18.2 C-14.6 18.7  -12.3 22.3  -13.2 25.3 ZM-20.8 19.4 C-23.9 21.3  -28.8 19.8  -30.4 16.1 C-26.8 14.3  -22.1 16.1  -20.8 19.4 ZM-20.8 19.4 C-23.6 18.2  -24.9 14.1  -23.1 11.1 C-20.0 12.8  -19.1 16.9  -20.8 19.4 ZM-26.1 11.4 C-29.7 12.1  -33.7 9.1  -34.1 5.1 C-30.1 4.5  -26.2 7.8  -26.1 11.4 ZM-26.1 11.4 C-28.3 9.2  -28.1 4.9  -25.5 2.8 C-23.2 5.3  -23.7 9.6  -26.1 11.4 ZM-28.4 2.0 C-32.0 1.5  -34.8 -2.7  -33.8 -6.6 C-29.8 -5.8  -27.3 -1.4  -28.4 2.0 ZM-28.4 2.0 C-29.8 -0.7  -28.2 -4.7  -24.9 -5.9 C-23.6 -2.7  -25.5 1.2  -28.4 2.0 ZM-27.5 -7.6 C-30.7 -9.3  -31.9 -14.2  -29.7 -17.5 C-26.2 -15.4  -25.3 -10.5  -27.5 -7.6 ZM-27.5 -7.6 C-27.8 -10.6  -25.0 -13.9  -21.6 -13.8 C-21.4 -10.4  -24.4 -7.4  -27.5 -7.6 ZM-23.3 -16.3 C-25.8 -19.0  -25.4 -24.0  -22.1 -26.4 C-19.5 -23.3  -20.3 -18.3  -23.3 -16.3 ZM-23.3 -16.3 C-22.7 -19.3  -18.9 -21.4  -15.7 -20.2 C-16.7 -17.0  -20.5 -15.1  -23.3 -16.3 ZM-16.6 -23.2 C-18.0 -26.5  -15.9 -31.1  -12.0 -32.3 C-10.6 -28.5  -13.1 -24.0  -16.6 -23.2 ZM-16.6 -23.2 C-14.9 -25.8  -10.7 -26.5  -8.0 -24.3 C-10.0 -21.5  -14.3 -21.1  -16.6 -23.2 ZM4.0 28.2 C7.1 26.4  11.9 28.0  13.5 31.7 C9.9 33.5  5.2 31.6  4.0 28.2 ZM13.2 25.3 C15.5 22.5  20.5 22.4  23.3 25.4 C20.5 28.3  15.4 28.1  13.2 25.3 ZM13.2 25.3 C12.3 22.3  14.6 18.7  18.0 18.2 C18.8 21.6  16.2 25.0  13.2 25.3 ZM20.8 19.4 C22.1 16.1  26.8 14.3  30.4 16.1 C28.8 19.8  23.9 21.3  20.8 19.4 ZM20.8 19.4 C19.1 16.9  20.0 12.8  23.1 11.1 C24.9 14.1  23.6 18.2  20.8 19.4 ZM26.1 11.4 C26.2 7.8  30.1 4.5  34.1 5.1 C33.7 9.1  29.7 12.1  26.1 11.4 ZM26.1 11.4 C23.7 9.6  23.2 5.3  25.5 2.8 C28.1 4.9  28.3 9.2  26.1 11.4 ZM28.4 2.0 C27.3 -1.4  29.8 -5.8  33.8 -6.6 C34.8 -2.7  32.0 1.5  28.4 2.0 ZM28.4 2.0 C25.5 1.2  23.6 -2.7  24.9 -5.9 C28.2 -4.7  29.8 -0.7  28.4 2.0 ZM27.5 -7.6 C25.3 -10.5  26.2 -15.4  29.7 -17.5 C31.9 -14.2  30.7 -9.3  27.5 -7.6 ZM27.5 -7.6 C24.4 -7.4  21.4 -10.4  21.6 -13.8 C25.0 -13.9  27.8 -10.6  27.5 -7.6 ZM23.3 -16.3 C20.3 -18.3  19.5 -23.3  22.1 -26.4 C25.4 -24.0  25.8 -19.0  23.3 -16.3 ZM23.3 -16.3 C20.5 -15.1  16.7 -17.0  15.7 -20.2 C18.9 -21.4  22.7 -19.3  23.3 -16.3 ZM16.6 -23.2 C13.1 -24.0  10.6 -28.5  12.0 -32.3 C15.9 -31.1  18.0 -26.5  16.6 -23.2 ZM16.6 -23.2 C14.3 -21.1  10.0 -21.5  8.0 -24.3 C10.7 -26.5  14.9 -25.8  16.6 -23.2 Z" opacity="0.5"/></g><g transform="translate(44 79) scale(1.3333333333333333)">${pip('middle')}</g>`;

/** What's on the jack. pip: gives the suit's symbol for a place on the card. */
const JACK = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M5.5-22l10.2 0l0 .6l-1.7 0l0 13.6q0 4.2-1.9 6.1q-1.9 2-5.8 2q-2.5 0-4-1q-1.5-1-1.5-2.7q0-1.4 .8-2.1q.7-.8 2-.8q1.3 0 2 .6q.6 .7 .6 1.6q0 1-.3 1.9l-1.2 0q-.3 .5-.3 .9q0 .4 .4 .7q.4 .3 1.1 .3q1.3 0 1.6-1q.4-1 .4-4.3l0-15.8l-2.4 0z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><circle cx="27.5" cy="63" r="11"/><circle cx="60.5" cy="63" r="11"/><g color="${FACE}" opacity="0.5"><circle cx="27.5" cy="63" r="6.5"/><circle cx="60.5" cy="63" r="6.5"/></g><path d="M44 104C34 104 24 91 24 79C24 69 33 63 44 63S64 69 64 79C64 91 54 104 44 104Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><path style="stroke-width:1.3" d="M30 88L14 85M30 91L15 94M58 88L74 85M58 91L73 94" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g color="${FACE}"><circle cx="36" cy="79" r="3.3"/><circle cx="52" cy="79" r="3.3"/><ellipse cx="44" cy="87.5" rx="3" ry="2.2"/><path style="stroke-width:1.5" d="M44 89V92Q41 94.5 38.5 93M44 92Q47 94.5 49.5 93" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><circle cx="36.5" cy="79.5" r="1.6"/><circle cx="51.5" cy="79.5" r="1.6"/><path d="M11 98Q29 94 44 101Q59 94 77 98V114Q59 111 44 118Q29 111 11 114Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><g color="${FACE}"><path style="stroke-width:1.2" d="M14 100.5Q30 97.5 44 103.5Q58 97.5 74 100.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(29 106.5) scale(0.3333333333333333)">${pip('court')}</g><g transform="translate(59 106.5) scale(0.3333333333333333)">${pip('court')}</g></g><g transform="translate(44 66) rotate(-5) scale(0.95)" color="${GOLD}"><path d="M5-9C8-17 16-23 26-23C25-15 18-8 9-5Z" opacity="0.5"/><path d="M-15 .5C-19-5-14-12.5-4-13C7-13.5 15-9 16-3C16.3 0 14 1 10 .8C2 .4-7-.6-15 .5Z"/></g>`;

/** What's on the queen. pip: gives the suit's symbol for a place on the card. */
const QUEEN = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M1.2-12.9q0-4.4 2.4-6.9q2.5-2.5 7.1-2.5q4.5 0 6.9 2.4q2.3 2.3 2.3 6.6q0 8.3-8 8.9l0 .2q1.6 .1 2.4 .8q.7 .6 1.1 1.6q.4 1.1 .7 1.5q.3 .3 1 .3q1 0 1.2-2l.6 .1q0 1.6-1.1 2.5q-1.1 .9-3.1 .9q-1.9 0-3-.9q-1-.8-1.6-2.5q-.4-1-.6-1.4q-.3-.3-.7-.3q-.8 0-2.1 1.1l-.3-.4q1.1-1 2.5-1.3l0-.1q-3.8-.4-5.8-2.6q-1.9-2.2-1.9-6zM14.1-12.2l0-1.8q0-4.6-.5-5.8q-.6-1.4-1.6-1.7q-.6-.2-1.5-.2q-.8 0-1.4 .2q-.6 .2-1 .7q-.4 .5-.6 1q-.3 .6-.4 1.6q-.2 1.4-.2 4.3l0 1.8q0 3 .3 4.3q.2 1.3 .6 1.9q.9 1.2 2.7 1.2q2.3 0 2.9-1.7q.7-1.6 .7-5.8z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path d="M25 67L20.5 50L38 57ZM63 67L67.5 50L50 57Z"/><path d="M44 53C58 53 68 62 68 77V93C68 109 57 118 44 118S20 109 20 93V77C20 62 30 53 44 53Z"/><g color="${FACE}"><circle cx="34" cy="73" r="9.5"/><circle cx="54" cy="73" r="9.5"/><path style="stroke-width:1.8" d="M26 88C24.5 98 28 108 35 113M62 88C63.5 98 60 108 53 113" opacity="0.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><circle cx="35" cy="73.5" r="4.8"/><circle cx="53" cy="73.5" r="4.8"/><g color="${FACE}"><circle cx="36.5" cy="71.8" r="1.5"/><circle cx="54.5" cy="71.8" r="1.5"/></g><g color="${GOLD}"><path d="M44 77.5L40.5 82L44 88L47.5 82Z"/><path style="stroke-width:1.9" d="M24 73A10 10 0 1 0 44 73A10 10 0 1 0 64 73A10 10 0 1 0 44 73A10 10 0 1 0 24 73" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><g color="${FACE}"><g transform="translate(44 102) scale(0.5666666666666667)">${pip('court')}</g></g><g transform="translate(44 56) rotate(0) scale(0.85)" color="${GOLD}"><path d="M0-20.5C2.5-16 6-13.5 6-7H-6C-6-13.5-2.5-16 0-20.5ZM-10.5-14.5C-8-12-6.8-10-6.7-6L-11.5-4C-12.3-8.5-12-11.5-10.5-14.5ZM10.5-14.5C8-12 6.8-10 6.7-6L11.5-4C12.3-8.5 12-11.5 10.5-14.5Z"/><path d="M-16 1.5C-13-6-7-8.5 0-8.5S13-6 16 1.5C11-2.5 5.5-4 0-4S-11-2.5-16 1.5Z"/><circle cx="-15.5" cy="-6" r="1.7"/><circle cx="15.5" cy="-6" r="1.7"/><circle cx="0" cy="-12.2" r="2" color="${FACE}"/></g>`;

/** What's on the king. pip: gives the suit's symbol for a place on the card. */
const KING = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M0.8-22l9.6 0l0 .6l-1.8 0l0 9.9l.3 0l8.9-9.9l-2.5 0l0-.6l5.5 0l0 .6l-1.9 0l-5.4 6l7.5 14.8l1.7 0l0 .6l-10.1 0l0-.6l1.5 0l-5.2-10l-.3 0l0 10l1.8 0l0 .6l-9.6 0l0-.6l1.7 0l0-20.8l-1.7 0z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path transform="translate(44 85)" d="M0.0 -33.8L2.3 -32.7L4.2 -30.1L5.9 -27.9L7.8 -27.4L10.3 -28.6L13.2 -30.0L15.7 -29.9L17.2 -27.9L17.7 -24.7L18.1 -22.0L19.6 -20.7L22.4 -20.5L25.6 -20.4L27.8 -19.2L28.2 -16.7L27.1 -13.7L26.3 -11.0L27.0 -9.2L29.4 -7.8L32.2 -6.2L33.6 -4.1L32.7 -1.7L30.4 0.5L28.4 2.5L28.1 4.4L29.6 6.8L31.3 9.5L31.6 12.0L29.7 13.7L26.6 14.6L24.0 15.4L22.9 17.0L23.1 19.7L23.4 23.0L22.4 25.3L20.0 26.0L16.8 25.3L14.1 24.7L12.4 25.7L11.3 28.2L10.0 31.2L8.1 32.8L5.6 32.3L3.1 30.2L1.0 28.5L-1.0 28.5L-3.1 30.2L-5.6 32.3L-8.1 32.8L-10.0 31.2L-11.3 28.2L-12.4 25.7L-14.1 24.7L-16.8 25.3L-20.0 26.0L-22.4 25.3L-23.4 23.0L-23.1 19.7L-22.9 17.0L-24.0 15.4L-26.6 14.6L-29.7 13.7L-31.6 12.0L-31.3 9.5L-29.6 6.8L-28.1 4.4L-28.4 2.5L-30.4 0.5L-32.7 -1.7L-33.6 -4.1L-32.2 -6.2L-29.4 -7.8L-27.0 -9.2L-26.3 -11.0L-27.1 -13.7L-28.2 -16.7L-27.8 -19.2L-25.6 -20.4L-22.4 -20.5L-19.6 -20.7L-18.1 -22.0L-17.7 -24.7L-17.2 -27.9L-15.7 -29.9L-13.2 -30.0L-10.3 -28.6L-7.8 -27.4L-5.9 -27.9L-4.2 -30.1L-2.3 -32.7Z" opacity="0.5"/><circle cx="26.5" cy="67" r="7"/><circle cx="61.5" cy="67" r="7"/><g color="${FACE}" opacity="0.5"><circle cx="26.5" cy="67" r="3.4"/><circle cx="61.5" cy="67" r="3.4"/></g><path d="M44 61C57 61 64 70 64 80C64 87 61 90 57 94C53 99 50 102 44 102S35 99 31 94C27 90 24 87 24 80C24 70 31 61 44 61Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><g color="${FACE}"><circle cx="35" cy="79" r="2.7"/><circle cx="53" cy="79" r="2.7"/><path d="M38.5 86H49.5C49 89.5 46 91.5 44 92C42 91.5 39 89.5 38.5 86Z"/><path style="stroke-width:1.6" d="M44 91.5V94.5Q41 98 37.5 96M44 94.5Q47 98 50.5 96M29 74.5Q33 72 36.5 73.5M59 74.5Q55 72 51.5 73.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><circle cx="44" cy="110.5" r="9.5" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><g color="${FACE}"><g transform="translate(44 110.5) scale(0.4166666666666667)">${pip('court')}</g></g><g transform="translate(44 65) rotate(0) scale(1)" color="${GOLD}"><path d="M-14 0L-17-13.5L-8.5-7L0-17L8.5-7L17-13.5L14 0C5 2.5-5 2.5-14 0Z"/><circle cx="-17.5" cy="-15" r="2.2"/><circle cx="17.5" cy="-15" r="2.2"/><circle cx="0" cy="-19" r="2.5"/></g>`;

/** What's on the back. n: the start of its ids. It looks the same upside down. */
const BACK = (n) =>
  `<defs><clipPath id="${n}-in"><rect x="5" y="5" width="78" height="118" rx="4"/></clipPath><linearGradient id="${n}-wood"><stop stop-color="#2f1817"/><stop offset=".5" stop-color="#43241f"/><stop offset="1" stop-color="#2f1817"/></linearGradient><radialGradient id="${n}-globe" cx=".36" cy=".32"><stop stop-color="#5f9ea0"/><stop offset="1" stop-color="#1f4a55"/></radialGradient></defs><rect width="88" height="128" fill="#6d4436"/><g clip-path="url(#${n}-in)"><rect x="5" y="5" width="78" height="118" fill="url(#${n}-wood)"/><g id="${n}-half"><rect x="11.5" y="23" width="6" height="34" rx=".8" fill="#8c2f3b"/><rect x="11.5" y="23" width="1.7" height="34" rx=".8" fill="#fff" opacity=".13"/><path d="M11.5 27h6M11.5 29h6M11.5 52h6" stroke="#e6b767" stroke-width=".9"/><rect x="17.7" y="28" width="4.6" height="29" rx=".8" fill="#e6d2a8"/><rect x="17.7" y="28" width="1.3" height="29" rx=".8" fill="#fff" opacity=".13"/><path d="M17.7 33h4.6M17.7 41h4.6M17.7 53h4.6M17.7 51h4.6" stroke="#a8793c" stroke-width=".9"/><rect x="22.5" y="19" width="7.6" height="38" rx=".8" fill="#2c5a5c"/><rect x="22.5" y="19" width="2.1" height="38" rx=".8" fill="#fff" opacity=".13"/><path d="M22.5 22.5h7.6M22.5 28h7.6M22.5 48h7.6M22.5 53h7.6" stroke="#e6b767" stroke-width=".9"/><circle cx="26.3" cy="38" r="1.7" fill="#e6b767"/><rect x="30.3" y="25" width="5.4" height="32" rx=".8" fill="#b9803a"/><rect x="30.3" y="25" width="1.5" height="32" rx=".8" fill="#fff" opacity=".13"/><path d="M30.3 29h5.4M30.3 31h5.4M30.3 52h5.4" stroke="#e6b767" stroke-width=".9"/><rect x="35.9" y="21" width="6.6" height="36" rx=".8" fill="#4a3f78"/><rect x="35.9" y="21" width="1.8" height="36" rx=".8" fill="#fff" opacity=".13"/><path d="M35.9 26h6.6M35.9 34h6.6M35.9 53h6.6M35.9 51h6.6" stroke="#e6b767" stroke-width=".9"/><rect x="42.7" y="30" width="4.4" height="27" rx=".8" fill="#8c2f3b"/><rect x="42.7" y="30" width="1.2" height="27" rx=".8" fill="#fff" opacity=".13"/><path d="M42.7 33.5h4.4M42.7 39h4.4M42.7 48h4.4M42.7 53h4.4" stroke="#e6b767" stroke-width=".9"/><circle cx="44.900000000000006" cy="43.5" r="1.7" fill="#e6b767"/><rect x="47.3" y="20" width="7" height="37" rx=".8" fill="#33486f"/><rect x="47.3" y="20" width="2.0" height="37" rx=".8" fill="#fff" opacity=".13"/><path d="M47.3 24h7M47.3 26h7M47.3 52h7" stroke="#e6b767" stroke-width=".9"/><rect x="54.5" y="26" width="5.6" height="31" rx=".8" fill="#5d6b3a"/><rect x="54.5" y="26" width="1.6" height="31" rx=".8" fill="#fff" opacity=".13"/><path d="M54.5 31h5.6M54.5 39h5.6M54.5 53h5.6M54.5 51h5.6" stroke="#e6b767" stroke-width=".9"/><rect x="60.3" y="23" width="4.6" height="34" rx=".8" fill="#e6d2a8"/><rect x="60.3" y="23" width="1.3" height="34" rx=".8" fill="#fff" opacity=".13"/><path d="M60.3 26.5h4.6M60.3 32h4.6M60.3 48h4.6M60.3 53h4.6" stroke="#a8793c" stroke-width=".9"/><circle cx="62.599999999999994" cy="40" r="1.7" fill="#a8793c"/><rect x="65.1" y="19" width="7.4" height="38" rx=".8" fill="#7a2c46"/><rect x="65.1" y="19" width="2.1" height="38" rx=".8" fill="#fff" opacity=".13"/><path d="M65.1 22.5h7.4M65.1 28h7.4M65.1 48h7.4M65.1 53h7.4" stroke="#e6b767" stroke-width=".9"/><rect x="72.7" y="27" width="5.8" height="30" rx=".8" fill="#2c5a5c"/><rect x="72.7" y="27" width="1.6" height="30" rx=".8" fill="#fff" opacity=".13"/><path d="M72.7 31h5.8M72.7 33h5.8M72.7 52h5.8" stroke="#e6b767" stroke-width=".9"/><rect x="8" y="57" width="72" height="3.6" fill="#93613a"/><rect x="8" y="57" width="72" height="1" fill="#c08a55"/><rect x="8" y="60.6" width="72" height="2" fill="#000" opacity=".3"/><path d="M10.5 10a3.05 3.05 0 0 0 6.1 0a3.05 3.05 0 0 0 6.1 0a3.05 3.05 0 0 0 6.1 0a3.05 3.05 0 0 0 6.1 0a3.05 3.05 0 0 0 6.1 0a3.05 3.05 0 0 0 6.1 0a3.05 3.05 0 0 0 6.1 0a3.05 3.05 0 0 0 6.1 0a3.05 3.05 0 0 0 6.1 0a3.05 3.05 0 0 0 6.1 0a3.05 3.05 0 0 0 6.1 0Z" fill="#e6b767" opacity=".85"/></g><use href="#${n}-half" transform="rotate(180 44 64)"/><circle cx="44" cy="64" r="16.5" fill="#2b1514"/><circle cx="44" cy="64" r="15" fill="none" stroke="#e6b767" stroke-width="1.7"/><circle cx="44" cy="64" r="11.8" fill="url(#${n}-globe)"/><g fill="none" stroke="#f3d9a0" stroke-width=".7" stroke-opacity=".75"><ellipse cx="44" cy="64" rx="5" ry="11.8"/><path d="M44 52.2V75.8M32.2 64H55.8M34 57.5H54M34 70.5H54"/></g><path d="M36 58C39 55 43 57 42 60S38 65 36.5 63S34 60 36 58ZM52 70C49 73 45 71 46 68S50 63 51.5 65S54 68 52 70Z" fill="#c9a25a" opacity=".9"/><rect x="8" y="8" width="72" height="112" rx="2.5" fill="none" stroke="#e6b767" stroke-width="1.5"/><rect x="10.2" y="10.2" width="67.6" height="107.6" rx="1.5" fill="none" stroke="#e6b767" stroke-width=".5"/></g>${LINE}`;
