/*! Circuit's cards, from Atmospheric Solitaire (https://atmosolitaire.com)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/AtmosphericSolitaire */
//
// Circuit: a chip on a green board, with gold contacts along the edges. The court is a resistor, a
// light-emitting diode and a chip, and the ranks are on a segment display.
//
// To use them in a project of your own, copy this file: it needs nothing else. Each function gives
// an SVG, as text, for a height in pixels:
//
//   <div id="hand"></div>
//   <script type="module">
//     import { back, ace, jack, queen, king } from './circuit-cards.js';
//     document.getElementById('hand').innerHTML = back(200) + queen(200, 'hearts');
//   </script>
//
// The suits are 'diamonds', 'hearts', 'spades' and 'clubs'. (Open the page from a web server:
// browsers don't load modules from a file.)
//
// Made by tools/export-cards.mjs in Atmospheric Solitaire. Change the deck there, not this file.

const FACE = '#11201a'; // the card, and what's cut out of the drawings
const EDGE = '#4d705b'; // the line around it
const GOLD = '#ffc95c'; // hats, crowns and other treasures
const COLOURS = { diamonds: '#ff7f70', hearts: '#ff7f70', spades: '#e6f5ea', clubs: '#e6f5ea' };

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
  const n = `circuit-card-${++cards}`;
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
    `<path d="M-2-14Q0-16.4 2-14L11.4-2Q12.9 0 11.4 2L2 14Q0 16.4-2 14L-11.4 2Q-12.9 0-11.4-2Z"/>`,
    `<path d="M0 14.6C-2.6 14.6-14.6 5.4-14.6-4.4C-14.6-10-10.9-13.6-7-13.6C-3.8-13.6-1.3-11.9 0-9.3C1.3-11.9 3.8-13.6 7-13.6C10.9-13.6 14.6-10 14.6-4.4C14.6 5.4 2.6 14.6 0 14.6Z"/>`,
    `<path d="M0-15.2C1.5-15.2 2.3-13.4 3.4-12C6.6-7.9 14.2-3.4 14.2 3.9C14.2 8.7 10.8 11 7.5 11C5.2 11 3.2 10 2 8.4C2.2 10.5 3.3 12 4.7 12.9C5.9 13.7 5.3 15 4 15H-4C-5.3 15-5.9 13.7-4.7 12.9C-3.3 12-2.2 10.5-2 8.4C-3.2 10-5.2 11-7.5 11C-10.8 11-14.2 8.7-14.2 3.9C-14.2-3.4-6.6-7.9-3.4-12C-2.3-13.4-1.5-15.2 0-15.2Z"/>`,
    `<path d="M0-15.2C4-15.2 6.9-12 6.9-8.3C6.9-6.5 6.2-4.9 5.1-3.7C5.9-4 6.8-4.2 7.7-4.2C11.5-4.2 14.4-1.2 14.4 2.6C14.4 6.4 11.4 9.4 7.6 9.4C5.3 9.4 3.3 8.3 2.1 6.7C2.2 9.6 3.3 11.8 4.7 12.8C5.9 13.6 5.3 15 4 15H-4C-5.3 15-5.9 13.6-4.7 12.8C-3.3 11.8-2.2 9.6-2.1 6.7C-3.3 8.3-5.3 9.4-7.6 9.4C-11.4 9.4-14.4 6.4-14.4 2.6C-14.4-1.2-11.5-4.2-7.7-4.2C-6.8-4.2-5.9-4-5.1-3.7C-6.2-4.9-6.9-6.5-6.9-8.3C-6.9-12-4 -15.2 0-15.2Z"/>`,
  ],
};
PIPS.middle = PIPS.corner;
PIPS.court = PIPS.corner;

/** What's on the ace. pip: gives the suit's symbol for a place on the card. */
const ACE = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M-0.5 0L2.9 0L5 -7L1.9 -7ZM2.2 -8L5.3 -8L8.3 -18L6.6 -22ZM12.3 0L15.7 0L13.3 -8L10 -8ZM9.7 -9L13 -9L9 -22L7.3 -22L7.3 -17ZM4 -5.2L5.7 -6.9L9.8 -6.9L11.5 -5.2L9.8 -3.5L5.7 -3.5Z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><g transform="translate(44 79)"><g opacity=".6" style="stroke-width:1.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle r="26.5"/><g transform="rotate(0)"><path d="M0-26.5V-31"/><circle cy="-33" r="2"/></g><g transform="rotate(45)"><path d="M0-26.5V-31"/><circle cy="-33" r="2"/></g><g transform="rotate(90)"><path d="M0-26.5V-31"/><circle cy="-33" r="2"/></g><g transform="rotate(135)"><path d="M0-26.5V-31"/><circle cy="-33" r="2"/></g><g transform="rotate(180)"><path d="M0-26.5V-31"/><circle cy="-33" r="2"/></g><g transform="rotate(225)"><path d="M0-26.5V-31"/><circle cy="-33" r="2"/></g><g transform="rotate(270)"><path d="M0-26.5V-31"/><circle cy="-33" r="2"/></g><g transform="rotate(315)"><path d="M0-26.5V-31"/><circle cy="-33" r="2"/></g><g transform="rotate(0)"><path d="M0-26.5V-29.5" transform="rotate(22.5)"/></g><g transform="rotate(45)"><path d="M0-26.5V-29.5" transform="rotate(22.5)"/></g><g transform="rotate(90)"><path d="M0-26.5V-29.5" transform="rotate(22.5)"/></g><g transform="rotate(135)"><path d="M0-26.5V-29.5" transform="rotate(22.5)"/></g><g transform="rotate(180)"><path d="M0-26.5V-29.5" transform="rotate(22.5)"/></g><g transform="rotate(225)"><path d="M0-26.5V-29.5" transform="rotate(22.5)"/></g><g transform="rotate(270)"><path d="M0-26.5V-29.5" transform="rotate(22.5)"/></g><g transform="rotate(315)"><path d="M0-26.5V-29.5" transform="rotate(22.5)"/></g></g></g><g transform="translate(44 79) scale(1.3333333333333333)">${pip('middle')}</g>`;

/** What's on the jack. pip: gives the suit's symbol for a place on the card. */
const JACK = (pip) =>
  `<g transform="translate(6 28.5)"><path opacity="0.1" transform="translate(0 0)" d="M2 -20.3L3.8 -22L9.8 -22L11.5 -20.3L9.8 -18.6L3.8 -18.6ZM1.7 -19.9L3.4 -18.3L3.4 -13L1.7 -11.3L0 -13L0 -18.3ZM2 -11L3.8 -12.7L9.8 -12.7L11.5 -11L9.8 -9.3L3.8 -9.3Z"/><path transform="translate(0 0)" d="M11.8 -19.9L13.5 -18.3L13.5 -13L11.8 -11.3L10.1 -13L10.1 -18.3ZM11.8 -10.7L13.5 -9L13.5 -3.8L11.8 -2L10.1 -3.8L10.1 -9ZM2 -1.7L3.8 -3.4L9.8 -3.4L11.5 -1.7L9.8 0L3.8 0ZM1.7 -10.7L3.4 -9L3.4 -3.8L1.7 -2L0 -3.8L0 -9Z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path style="stroke-width:1.7" d="M11 106V113.5H29L34 118.5M77 106V113.5H59L54 118.5M11 50V44H19M77 50V44H69" opacity="0.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path style="stroke-width:3.2" d="M21 78H11V104M67 78H77V104" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g color="${GOLD}"><circle cx="11" cy="105" r="4.5" fill="currentColor"/></g><circle fill="currentColor" cx="11" cy="105" r="1.6" color="${FACE}"/><g color="${GOLD}"><circle cx="77" cy="105" r="4.5" fill="currentColor"/></g><circle fill="currentColor" cx="77" cy="105" r="1.6" color="${FACE}"/><path d="M19.5 70C19.5 65 23 62.5 27.5 62.5C32 62.5 33.5 65 37.5 65H50.5C54.5 65 56 62.5 60.5 62.5C65 62.5 68.5 65 68.5 70V86C68.5 91 65 93.5 60.5 93.5C56 93.5 54.5 91 50.5 91H37.5C33.5 91 32 93.5 27.5 93.5C23 93.5 19.5 91 19.5 86Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><g color="${FACE}"><path d="M24 63.2L27.5 62.5V93.5L24 92.8ZM60.5 62.5L64 63.2V92.8L60.5 93.5Z"/><path d="M55.5 63.7L57.7 62.9V93.1L55.5 92.3Z" opacity="0.5"/><circle cx="37.5" cy="75.5" r="3"/><circle cx="49.5" cy="75.5" r="3"/><path d="M39.5 82.5Q43.5 86.5 47.5 82.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><circle cx="38.4" cy="74.5" r="1.1"/><circle cx="50.4" cy="74.5" r="1.1"/><g transform="translate(44 106) scale(0.6)">${pip('court')}</g><g transform="translate(43.5 66) rotate(-4) scale(1)" color="${GOLD}"><path d="M5-9C8-17 16-23 26-23C25-15 18-8 9-5Z" opacity="0.5"/><path d="M-15 .5C-19-5-14-12.5-4-13C7-13.5 15-9 16-3C16.3 0 14 1 10 .8C2 .4-7-.6-15 .5Z"/></g>`;

/** What's on the queen. pip: gives the suit's symbol for a place on the card. */
const QUEEN = (pip) =>
  `<g transform="translate(6 28.5)"><path opacity="0.1" transform="translate(0 0)" d="M2 -11L3.8 -12.7L9.8 -12.7L11.5 -11L9.8 -9.3L3.8 -9.3Z"/><path transform="translate(0 0)" d="M2 -20.3L3.8 -22L9.8 -22L11.5 -20.3L9.8 -18.6L3.8 -18.6ZM11.8 -19.9L13.5 -18.3L13.5 -13L11.8 -11.3L10.1 -13L10.1 -18.3ZM11.8 -10.7L13.5 -9L13.5 -3.8L11.8 -2L10.1 -3.8L10.1 -9ZM2 -1.7L3.8 -3.4L9.8 -3.4L11.5 -1.7L9.8 0L3.8 0ZM1.7 -10.7L3.4 -9L3.4 -3.8L1.7 -2L0 -3.8L0 -9ZM1.7 -19.9L3.4 -18.3L3.4 -13L1.7 -11.3L0 -13L0 -18.3ZM6.5 -8.3L10.3 -8.3L14.1 0.9L10.1 0.9Z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><g color="${GOLD}"><path style="stroke-width:2.6" d="M17.5 73H10M19.5 60.5L13 56.5M19.5 85.5L13 89.5M70.5 73H78M68.5 60.5L75 56.5M68.5 85.5L75 89.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><path style="stroke-width:3.2" d="M36 95V112M52 95V112" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g color="${GOLD}"><circle cx="36" cy="113.5" r="4" fill="currentColor"/></g><circle fill="currentColor" cx="36" cy="113.5" r="1.4" color="${FACE}"/><g color="${GOLD}"><circle cx="52" cy="113.5" r="4" fill="currentColor"/></g><circle fill="currentColor" cx="52" cy="113.5" r="1.4" color="${FACE}"/><path style="stroke-width:1.7" d="M32 113.5H22L16 107.5M56 113.5H66L72 107.5" opacity="0.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M26 91V70C26 58.5 34 51.5 44 51.5S62 58.5 62 70V91Z"/><rect x="21.5" y="89.5" width="45" height="8" rx="2.5" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><g color="${FACE}"><circle cx="36" cy="66" r="3.2"/><circle cx="52" cy="66" r="3.2"/><path style="stroke-width:1.2" d="M33.2 64.5L30.8 63.3M34 63L32.3 61M54.8 64.5L57.2 63.3M54 63L55.7 61" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path style="stroke-width:1.7" d="M41 70.5Q44 73.3 47 70.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 80V73" opacity="0.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(44 81.2) scale(0.35666666666666663)">${pip('court')}</g></g><circle cx="37" cy="64.9" r="1.2"/><circle cx="53" cy="64.9" r="1.2"/><g transform="translate(44 55.2) rotate(0) scale(0.88)" color="${GOLD}"><path d="M0-20.5C2.5-16 6-13.5 6-7H-6C-6-13.5-2.5-16 0-20.5ZM-10.5-14.5C-8-12-6.8-10-6.7-6L-11.5-4C-12.3-8.5-12-11.5-10.5-14.5ZM10.5-14.5C8-12 6.8-10 6.7-6L11.5-4C12.3-8.5 12-11.5 10.5-14.5Z"/><path d="M-16 1.5C-13-6-7-8.5 0-8.5S13-6 16 1.5C11-2.5 5.5-4 0-4S-11-2.5-16 1.5Z"/><circle cx="-15.5" cy="-6" r="1.7"/><circle cx="15.5" cy="-6" r="1.7"/><circle cx="0" cy="-12.2" r="2" color="${FACE}"/></g>`;

/** What's on the king. pip: gives the suit's symbol for a place on the card. */
const KING = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M1.7 -19.9L3.4 -18.3L3.4 -13L1.7 -11.3L0 -13L0 -18.3ZM1.7 -10.7L3.4 -9L3.4 -3.8L1.7 -2L0 -3.8L0 -9ZM3.9 -10L9.3 -22L13.5 -22L8.1 -11L13.5 0L9.3 0Z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path style="stroke-width:1.7" d="M15 90H11V108L18 115M15 98V103M73 90H77V108L70 115M36 113V117M52 113V117" opacity="0.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M25.799999999999997 52h4.4v9h-4.4ZM25.799999999999997 103h4.4v9.5h-4.4ZM13.5 63.8h9.5v4.4h-9.5ZM65 63.8h9.5v4.4h-9.5ZM33.8 52h4.4v9h-4.4ZM33.8 103h4.4v9.5h-4.4ZM13.5 71.8h9.5v4.4h-9.5ZM65 71.8h9.5v4.4h-9.5ZM41.8 52h4.4v9h-4.4ZM41.8 103h4.4v9.5h-4.4ZM13.5 79.8h9.5v4.4h-9.5ZM65 79.8h9.5v4.4h-9.5ZM49.8 52h4.4v9h-4.4ZM49.8 103h4.4v9.5h-4.4ZM13.5 87.8h9.5v4.4h-9.5ZM65 87.8h9.5v4.4h-9.5ZM57.8 52h4.4v9h-4.4ZM57.8 103h4.4v9.5h-4.4ZM13.5 95.8h9.5v4.4h-9.5ZM65 95.8h9.5v4.4h-9.5Z"/><rect x="21.5" y="59.5" width="45" height="45" rx="4" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><g color="${FACE}"><rect style="stroke-width:1.2" x="25" y="63" width="38" height="38" rx="2" opacity="0.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="29.5" cy="67.5" r="1.9" opacity="0.5"/><path d="M32.5 70.5H38.5V78H32.5ZM49.5 70.5H55.5V78H49.5ZM35.5 81H38.5V83.3H49.5V81H52.5V86.3H35.5Z"/><g transform="translate(44 94) scale(0.36666666666666664)">${pip('court')}</g></g><path d="M36 71.5H37.8V73.5H36ZM53 71.5H54.8V73.5H53Z"/><g transform="translate(44 61) rotate(0) scale(0.98)" color="${GOLD}"><path d="M-14 0L-17-13.5L-8.5-7L0-17L8.5-7L17-13.5L14 0C5 2.5-5 2.5-14 0Z"/><circle cx="-17.5" cy="-15" r="2.2"/><circle cx="17.5" cy="-15" r="2.2"/><circle cx="0" cy="-19" r="2.5"/></g>`;

/** What's on the back. n: the start of its ids. It looks the same upside down. */
const BACK = (n) =>
  `<defs><clipPath id="${n}-in"><rect x="5" y="5" width="78" height="118" rx="4"/></clipPath><linearGradient id="${n}-board" x2="0" y2="1"><stop stop-color="#0d3f24"/><stop offset=".5" stop-color="#14653a"/><stop offset="1" stop-color="#0d3f24"/></linearGradient><radialGradient id="${n}-lit"><stop stop-color="#7dff5a" stop-opacity=".7"/><stop offset="1" stop-color="#7dff5a" stop-opacity="0"/></radialGradient></defs><rect width="88" height="128" fill="#11201a"/><g clip-path="url(#${n}-in)"><rect x="5" y="5" width="78" height="118" fill="url(#${n}-board)"/><g id="${n}-half"><g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="M34 47V40L28 34V14M38 47V38.5L34.4 34.9V14M46 47V36L47.2 34.8V14M54 47V40L60 34V14M27 54H20L15.2 49.2V14M61 58H71L79.2 49.8V14M27 62H13M61 62H75M21.6 47V34M66.4 47V44" stroke="#2f9455" stroke-width="1.5"/><path d="M42 47V36L40.8 34.8V14M27 58H17L8.8 49.8V14M50 47V38.5L53.6 34.9V14M61 54H68L72.8 49.2V14" stroke="#6fe07f" stroke-width="1.5"/></g><circle cx="11.5" cy="62" r="1.9" fill="#e7bd59"/><circle cx="11.5" cy="62" r=".8" fill="#08301a"/><circle cx="76.5" cy="62" r="1.9" fill="#e7bd59"/><circle cx="76.5" cy="62" r=".8" fill="#08301a"/><circle cx="21.6" cy="48.5" r="1.9" fill="#e7bd59"/><circle cx="21.6" cy="48.5" r=".8" fill="#08301a"/><circle cx="66.4" cy="48.5" r="1.9" fill="#e7bd59"/><circle cx="66.4" cy="48.5" r=".8" fill="#08301a"/><g transform="translate(21.6 27.5)"><rect x="-3" y="-5.5" width="6" height="11" rx=".7" fill="#c79560"/><path d="M-3-5.5H3V-3H-3ZM-3 3H3V5.5H-3Z" fill="#e4e8ea"/></g><g transform="translate(66.4 24)"><rect x="-3" y="-5.5" width="6" height="11" rx=".7" fill="#1b2024"/><path d="M-3-5.5H3V-3H-3ZM-3 3H3V5.5H-3Z" fill="#e4e8ea"/><path d="M-1.3-1H1.3M-1.3 1H1.3" stroke="#9aa5aa" stroke-width=".7"/></g><circle cx="66.4" cy="39" r="7" fill="url(#${n}-lit)"/><rect x="64" y="36" width="4.8" height="6" rx="1" fill="#d8ffd0"/><rect x="65.2" y="37.2" width="2.4" height="3.6" rx=".6" fill="#7dff5a"/><path d="M6.6 5h4.4v8.7a.8 .8 0 0 1-.8 .8h-2.8a.8 .8 0 0 1-.8-.8ZM13.0 5h4.4v8.7a.8 .8 0 0 1-.8 .8h-2.8a.8 .8 0 0 1-.8-.8ZM19.4 5h4.4v8.7a.8 .8 0 0 1-.8 .8h-2.8a.8 .8 0 0 1-.8-.8ZM25.8 5h4.4v8.7a.8 .8 0 0 1-.8 .8h-2.8a.8 .8 0 0 1-.8-.8ZM32.2 5h4.4v8.7a.8 .8 0 0 1-.8 .8h-2.8a.8 .8 0 0 1-.8-.8ZM38.6 5h4.4v8.7a.8 .8 0 0 1-.8 .8h-2.8a.8 .8 0 0 1-.8-.8ZM45.0 5h4.4v8.7a.8 .8 0 0 1-.8 .8h-2.8a.8 .8 0 0 1-.8-.8ZM51.4 5h4.4v8.7a.8 .8 0 0 1-.8 .8h-2.8a.8 .8 0 0 1-.8-.8ZM57.8 5h4.4v8.7a.8 .8 0 0 1-.8 .8h-2.8a.8 .8 0 0 1-.8-.8ZM64.2 5h4.4v8.7a.8 .8 0 0 1-.8 .8h-2.8a.8 .8 0 0 1-.8-.8ZM70.6 5h4.4v8.7a.8 .8 0 0 1-.8 .8h-2.8a.8 .8 0 0 1-.8-.8ZM77.0 5h4.4v8.7a.8 .8 0 0 1-.8 .8h-2.8a.8 .8 0 0 1-.8-.8Z" fill="#e7bd59"/><path d="M7.8 6V13M14.2 6V13M20.6 6V13M27.0 6V13M33.4 6V13M39.8 6V13M46.2 6V13M52.6 6V13M59.0 6V13M65.4 6V13M71.8 6V13M78.2 6V13" stroke="#fff0bf" stroke-width=".8" stroke-linecap="round"/><path d="M32.9 45.5h2.2v5h-2.2ZM36.9 45.5h2.2v5h-2.2ZM40.9 45.5h2.2v5h-2.2ZM44.9 45.5h2.2v5h-2.2ZM48.9 45.5h2.2v5h-2.2ZM52.9 45.5h2.2v5h-2.2ZM25.5 52.9h5v2.2h-5ZM57.5 52.9h5v2.2h-5ZM25.5 56.9h5v2.2h-5ZM57.5 56.9h5v2.2h-5ZM25.5 60.9h5v2.2h-5ZM57.5 60.9h5v2.2h-5Z" fill="#dfe4e6"/></g><use href="#${n}-half" transform="rotate(180 44 64)"/><rect x="29.5" y="49.5" width="29" height="29" rx="2" fill="#161c20" stroke="#36414a" stroke-width=".9"/><circle cx="44" cy="64" r="13" fill="url(#${n}-lit)" opacity=".7"/><g fill="none" stroke="#9dff80" stroke-width="1.1"><circle cx="44" cy="64" r="8.5"/><path d="M40.5 60.5H47.5V67.5H40.5Z"/></g><g fill="#161c20" stroke="#9dff80" stroke-width="1.1"><circle cx="40.5" cy="60.5" r="1.7"/><circle cx="47.5" cy="60.5" r="1.7"/><circle cx="47.5" cy="67.5" r="1.7"/><circle cx="40.5" cy="67.5" r="1.7"/></g></g>${LINE}`;
