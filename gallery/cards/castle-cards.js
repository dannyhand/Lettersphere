/*! Castle's cards, from Atmospheric Solitaire (https://atmosolitaire.com)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/AtmosphericSolitaire
 *  The letters are drawn from the font Jersey 25 (SIL Open Font License). */
//
// Castle: made of squares, as in an old adventure game. The castle by the river, and again upside
// down. The court is a knight, a goose that lays golden eggs and the troll from under the bridge,
// and the aces lie on a shield.
//
// To use them in a project of your own, copy this file: it needs nothing else. Each function gives
// an SVG, as text, for a height in pixels:
//
//   <div id="hand"></div>
//   <script type="module">
//     import { back, ace, jack, queen, king } from './castle-cards.js';
//     document.getElementById('hand').innerHTML = back(200) + queen(200, 'hearts');
//   </script>
//
// The suits are 'diamonds', 'hearts', 'spades' and 'clubs'. (Open the page from a web server:
// browsers don't load modules from a file.)
//
// Made by tools/export-cards.mjs in Atmospheric Solitaire. Change the deck there, not this file.

const FACE = '#2e3a4b'; // the card, and what's cut out of the drawings
const EDGE = '#8794a8'; // the line around it
const GOLD = '#ffd04a'; // hats, crowns and other treasures
const COLOURS = { diamonds: '#ff8d86', hearts: '#ff8d86', spades: '#f6f8ff', clubs: '#f6f8ff' };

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
  const n = `castle-card-${++cards}`;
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
    `<path d="M-1.35 -14.85h2.7v2.7h-2.7zM-4.05 -12.15h8.1v2.7h-8.1zM-6.75 -9.45h13.5v2.7h-13.5zM-9.45 -6.75h18.9v2.7h-18.9zM-12.15 -4.05h24.3v2.7h-24.3zM-14.85 -1.35h29.7v2.7h-29.7zM-12.15 1.35h24.3v2.7h-24.3zM-9.45 4.05h18.9v2.7h-18.9zM-6.75 6.75h13.5v2.7h-13.5zM-4.05 9.45h8.1v2.7h-8.1zM-1.35 12.15h2.7v2.7h-2.7z"/>`,
    `<path d="M-9.45 -13.5h8.1v2.7h-8.1zM1.35 -13.5h8.1v2.7h-8.1zM-12.15 -10.8h24.3v2.7h-24.3zM-14.85 -8.1h29.7v2.7h-29.7zM-14.85 -5.4h29.7v2.7h-29.7zM-14.85 -2.7h29.7v2.7h-29.7zM-12.15 0h24.3v2.7h-24.3zM-9.45 2.7h18.9v2.7h-18.9zM-6.75 5.4h13.5v2.7h-13.5zM-4.05 8.1h8.1v2.7h-8.1zM-1.35 10.8h2.7v2.7h-2.7z"/>`,
    `<path d="M-1.35 -14.85h2.7v2.7h-2.7zM-4.05 -12.15h8.1v2.7h-8.1zM-6.75 -9.45h13.5v2.7h-13.5zM-9.45 -6.75h18.9v2.7h-18.9zM-12.15 -4.05h24.3v2.7h-24.3zM-14.85 -1.35h29.7v2.7h-29.7zM-14.85 1.35h29.7v2.7h-29.7zM-14.85 4.05h10.8v2.7h-10.8zM-1.35 4.05h2.7v2.7h-2.7zM4.05 4.05h10.8v2.7h-10.8zM-12.15 6.75h5.4v2.7h-5.4zM-1.35 6.75h2.7v2.7h-2.7zM6.75 6.75h5.4v2.7h-5.4zM-4.05 9.45h8.1v2.7h-8.1zM-6.75 12.15h13.5v2.7h-13.5z"/>`,
    `<path d="M-4.05 -14.85h8.1v2.7h-8.1zM-6.75 -12.15h13.5v2.7h-13.5zM-6.75 -9.45h13.5v2.7h-13.5zM-6.75 -6.75h13.5v2.7h-13.5zM-12.15 -4.05h8.1v2.7h-8.1zM-1.35 -4.05h2.7v2.7h-2.7zM4.05 -4.05h8.1v2.7h-8.1zM-14.85 -1.35h29.7v2.7h-29.7zM-14.85 1.35h29.7v2.7h-29.7zM-14.85 4.05h29.7v2.7h-29.7zM-12.15 6.75h8.1v2.7h-8.1zM-1.35 6.75h2.7v2.7h-2.7zM4.05 6.75h8.1v2.7h-8.1zM-4.05 9.45h8.1v2.7h-8.1zM-6.75 12.15h13.5v2.7h-13.5z"/>`,
  ],
};
PIPS.middle = PIPS.corner;
PIPS.court = PIPS.corner;

/** What's on the ace. pip: gives the suit's symbol for a place on the card. */
const ACE = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M11.4-9.7l0-5.3l-.8 0l0-.8l-.9 0l0-.9l-1.8 0l0 .9l-.9 0l0 .8l-.8 0l0 5.3zM2.6-16.7l0-.9l.9 0l0-.9l.9 0l0-.9l.9 0l0-.8l.9 0l0-.9l.8 0l0-.9l3.6 0l0 .9l.8 0l0 .9l.9 0l0 .8l.9 0l0 .9l.9 0l0 .9l.9 0l0 .9l.8 0l0 16.7l-4.4 0l0-5.3l-5.2 0l0 5.3l-4.4 0l0-16.7z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><g transform="translate(44 79)"><path opacity=".5" d="M-36 -35h72v3h-72zM-36 -32h3v3h-3zM33 -32h3v3h-3zM-36 -29h3v3h-3zM33 -29h3v3h-3zM-36 -26h3v3h-3zM33 -26h3v3h-3zM-36 -23h3v3h-3zM33 -23h3v3h-3zM-36 -20h3v3h-3zM33 -20h3v3h-3zM-36 -17h3v3h-3zM33 -17h3v3h-3zM-36 -14h3v3h-3zM33 -14h3v3h-3zM-36 -11h3v3h-3zM33 -11h3v3h-3zM-36 -8h3v3h-3zM33 -8h3v3h-3zM-36 -5h3v3h-3zM33 -5h3v3h-3zM-36 -2h3v3h-3zM33 -2h3v3h-3zM-36 1h3v3h-3zM33 1h3v3h-3zM-36 4h6v3h-6zM30 4h6v3h-6zM-33 7h3v3h-3zM30 7h3v3h-3zM-33 10h6v3h-6zM27 10h6v3h-6zM-30 13h6v3h-6zM24 13h6v3h-6zM-27 16h6v3h-6zM21 16h6v3h-6zM-24 19h6v3h-6zM18 19h6v3h-6zM-21 22h9v3h-9zM12 22h9v3h-9zM-15 25h9v3h-9zM6 25h9v3h-9zM-9 28h6v3h-6zM3 28h6v3h-6zM-6 31h12v3h-12zM-3 34h6v3h-6z"/></g><g transform="translate(44 79) scale(1.3333333333333333)">${pip('middle')}</g>`;

/** What's on the jack. pip: gives the suit's symbol for a place on the card. */
const JACK = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M7-5.3l0 .9l2.7 0l0-.9l.9 0l0-16.7l4.4 0l0 18.5l-.9 0l0 1.7l-.9 0l0 .9l-1.8 0l0 .9l-6.1 0l0-.9l-1.8 0l0-.9l-.9 0l0-1.7l-.8 0l0-4.4l4.4 0l0 2.6z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path d="M29 59.5h30v3h-30zM26 62.5h36v3h-36zM23 65.5h42v3h-42zM23 68.5h42v3h-42zM23 71.5h42v3h-42zM23 74.5h42v3h-42zM23 77.5h42v3h-42zM23 80.5h42v3h-42zM23 83.5h42v3h-42zM26 86.5h36v3h-36zM29 89.5h30v3h-30zM14 92.5h12v3h-12zM29 92.5h30v3h-30zM62 92.5h12v3h-12zM11 95.5h66v3h-66zM11 98.5h66v3h-66zM11 101.5h66v3h-66zM14 104.5h60v3h-60zM14 107.5h12v3h-12zM29 107.5h30v3h-30zM62 107.5h12v3h-12zM14 110.5h12v3h-12zM29 110.5h30v3h-30zM62 110.5h12v3h-12zM14 113.5h12v3h-12zM29 113.5h30v3h-30zM62 113.5h12v3h-12zM14 116.5h12v3h-12zM29 116.5h30v3h-30zM62 116.5h12v3h-12z"/><g color="${FACE}"><path d="M41 62.5h6v3h-6zM41 65.5h6v3h-6zM41 77.5h6v3h-6zM41 80.5h6v3h-6zM41 83.5h6v3h-6zM41 86.5h6v3h-6zM41 89.5h6v3h-6zM14 101.5h9v3h-9zM65 101.5h9v3h-9zM14 104.5h15v3h-15zM59 104.5h15v3h-15zM17 113.5h6v3h-6zM65 113.5h6v3h-6z" opacity="0.5"/><path d="M26 68.5h36v3h-36zM26 71.5h6v3h-6zM38 71.5h12v3h-12zM56 71.5h6v3h-6zM26 74.5h36v3h-36zM26 80.5h3v3h-3zM32 80.5h3v3h-3zM53 80.5h3v3h-3zM59 80.5h3v3h-3zM29 86.5h3v3h-3zM35 86.5h3v3h-3zM50 86.5h3v3h-3zM56 86.5h3v3h-3zM29 92.5h30v3h-30zM29 95.5h3v3h-3zM56 95.5h3v3h-3zM29 98.5h3v3h-3zM56 98.5h3v3h-3zM29 101.5h3v3h-3zM56 101.5h3v3h-3zM29 104.5h3v3h-3zM56 104.5h3v3h-3zM29 107.5h3v3h-3zM56 107.5h3v3h-3zM29 110.5h3v3h-3zM56 110.5h3v3h-3zM29 113.5h3v3h-3zM56 113.5h3v3h-3z"/></g><g color="${GOLD}"><path d="M32 47.5h15v3h-15zM29 50.5h24v3h-24zM26 53.5h33v3h-33zM26 56.5h36v3h-36z"/><path d="M50 38.5h9v3h-9zM47 41.5h12v3h-12zM44 44.5h12v3h-12zM47 47.5h6v3h-6z" opacity="0.5"/></g><g color="${FACE}"><g transform="translate(44 107.5) scale(0.55)">${pip('court')}</g></g>`;

/** What's on the queen. pip: gives the suit's symbol for a place on the card. */
const QUEEN = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M6.8-6.6l0 .8l4.2 0l0-.8l.8 0l0-10.5l-.8 0l0-.8l-4.2 0l0 .8l-.9 0l0 10.5zM12.7-3.4l0 .8l3.3 0l0 4.1l-5.9 0l0-.8l-.8 0l0-.8l-.9 0l0-1.6l-3.3 0l0-.9l-1.7 0l0-.8l-.9 0l0-1.6l-.8 0l0-13.8l.8 0l0-1.6l.9 0l0-.8l1.7 0l0-.8l7.6 0l0 .8l1.7 0l0 .8l.8 0l0 1.6l.8 0l0 13l-.8 0l0 1.6l-.8 0l0 .8z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path d="M26 53.5h15v3h-15zM23 56.5h21v3h-21zM23 59.5h21v3h-21zM23 62.5h21v3h-21zM26 65.5h18v3h-18zM23 68.5h21v3h-21zM29 71.5h15v3h-15zM29 74.5h15v3h-15zM68 74.5h3v3h-3zM29 77.5h15v3h-15zM62 77.5h9v3h-9zM29 80.5h15v3h-15zM56 80.5h15v3h-15zM26 83.5h21v3h-21zM50 83.5h21v3h-21zM23 86.5h48v3h-48zM23 89.5h51v3h-51zM23 92.5h48v3h-48zM23 95.5h48v3h-48zM26 98.5h42v3h-42zM26 101.5h42v3h-42zM32 104.5h33v3h-33zM38 107.5h21v3h-21z"/><g color="${FACE}"><path d="M26 98.5h3v3h-3zM26 101.5h9v3h-9zM65 101.5h3v3h-3zM32 104.5h9v3h-9zM59 104.5h6v3h-6zM38 107.5h21v3h-21z" opacity="0.5"/><path d="M26 59.5h6v3h-6zM29 62.5h3v3h-3z"/></g><g color="${GOLD}"><path d="M32 41.5h3v3h-3zM26 44.5h3v3h-3zM32 44.5h3v3h-3zM38 44.5h3v3h-3zM26 47.5h15v3h-15zM26 50.5h15v3h-15zM14 62.5h9v3h-9zM11 65.5h15v3h-15zM17 98.5h3v3h-3zM14 101.5h9v3h-9zM11 104.5h15v3h-15zM11 107.5h15v3h-15zM11 110.5h15v3h-15zM41 110.5h6v3h-6zM53 110.5h6v3h-6zM11 113.5h15v3h-15zM41 113.5h6v3h-6zM53 113.5h6v3h-6zM14 116.5h9v3h-9zM38 116.5h9v3h-9zM50 116.5h9v3h-9z"/></g><g color="${FACE}"><g transform="translate(48.5 97) scale(0.55)">${pip('court')}</g></g>`;

/** What's on the king. pip: gives the suit's symbol for a place on the card. */
const KING = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M13.2-8.8l.9 0l0 .9l.9 0l0 7.9l-4.4 0l0-7l-.9 0l0-.9l-.9 0l0-.9l-2.6 0l0 8.8l-4.4 0l0-22l4.4 0l0 8.8l2.6 0l0-.9l.9 0l0-.9l.9 0l0-7l4.4 0l0 7.9l-.9 0l0 .9l-.9 0l0 .9l-.9 0l0 .9l-.9 0l0 .8l.9 0l0 .9l.9 0z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path d="M26 50.5h36v3h-36zM23 53.5h42v3h-42zM23 56.5h42v3h-42zM11 59.5h3v3h-3zM23 59.5h42v3h-42zM74 59.5h3v3h-3zM11 62.5h9v3h-9zM23 62.5h42v3h-42zM68 62.5h9v3h-9zM14 65.5h60v3h-60zM17 68.5h51v3h-51zM23 71.5h42v3h-42zM23 74.5h42v3h-42zM23 77.5h42v3h-42zM23 80.5h42v3h-42zM23 83.5h42v3h-42zM23 86.5h42v3h-42zM26 89.5h36v3h-36zM17 92.5h54v3h-54zM14 95.5h60v3h-60zM11 98.5h66v3h-66zM11 101.5h66v3h-66zM11 104.5h66v3h-66zM11 107.5h66v3h-66zM11 110.5h66v3h-66zM11 113.5h12v3h-12zM26 113.5h36v3h-36zM65 113.5h12v3h-12zM11 116.5h12v3h-12zM26 116.5h36v3h-36zM65 116.5h12v3h-12z"/><g color="${FACE}"><path d="M68 65.5h3v3h-3zM17 68.5h3v3h-3zM41 68.5h6v3h-6zM38 71.5h3v3h-3zM47 71.5h3v3h-3zM38 74.5h3v3h-3zM47 74.5h3v3h-3zM38 77.5h12v3h-12zM29 86.5h3v3h-3zM56 86.5h3v3h-3zM29 92.5h30v3h-30zM23 104.5h3v3h-3zM62 104.5h3v3h-3zM23 107.5h3v3h-3zM62 107.5h3v3h-3zM23 110.5h3v3h-3zM62 110.5h3v3h-3z" opacity="0.5"/><path d="M26 56.5h12v3h-12zM50 56.5h12v3h-12zM29 59.5h3v3h-3zM35 59.5h3v3h-3zM50 59.5h3v3h-3zM56 59.5h3v3h-3zM29 62.5h6v3h-6zM53 62.5h6v3h-6zM29 77.5h3v3h-3zM56 77.5h3v3h-3zM29 80.5h30v3h-30zM29 83.5h3v3h-3zM35 83.5h18v3h-18zM56 83.5h3v3h-3z"/></g><g color="${GOLD}"><path d="M26 38.5h3v3h-3zM41 38.5h6v3h-6zM59 38.5h3v3h-3zM26 41.5h6v3h-6zM38 41.5h12v3h-12zM56 41.5h6v3h-6zM26 44.5h36v3h-36zM26 47.5h36v3h-36z"/></g><g color="${FACE}"><g transform="translate(44 110.5) scale(0.55)">${pip('court')}</g></g>`;

/** What's on the back. n: the start of its ids. It looks the same upside down. */
const BACK = (n) =>
  `<defs><clipPath id="${n}-in"><rect x="5" y="5" width="78" height="118" rx="4"/></clipPath></defs><rect width="88" height="128" fill="#2e3a4b"/><g clip-path="url(#${n}-in)"><rect x="5" y="5" width="78" height="118" fill="#4f9be0"/><g shape-rendering="crispEdges"><g id="${n}-half"><path d="M5 5h78v2h-78z" fill="#c3c9d4"/><path d="M5 7h4v2h-4zM11 7h10v2h-10zM23 7h10v2h-10zM35 7h10v2h-10zM47 7h10v2h-10zM59 7h10v2h-10zM71 7h10v2h-10zM5 9h6v2h-6zM17 9h6v2h-6zM29 9h6v2h-6zM41 9h6v2h-6zM53 9h6v2h-6zM65 9h6v2h-6zM77 9h6v2h-6zM5 11h6v2h-6zM17 11h6v2h-6zM29 11h6v2h-6zM41 11h6v2h-6zM53 11h6v2h-6zM65 11h6v2h-6zM77 11h6v2h-6z" fill="#98a0ae"/><path d="M9 7h2v2h-2zM21 7h2v2h-2zM33 7h2v2h-2zM45 7h2v2h-2zM57 7h2v2h-2zM69 7h2v2h-2zM81 7h2v2h-2zM11 9h6v2h-6zM23 9h6v2h-6zM35 9h6v2h-6zM47 9h6v2h-6zM59 9h6v2h-6zM71 9h6v2h-6zM5 13h6v2h-6zM17 13h6v2h-6zM29 13h6v2h-6zM41 13h6v2h-6zM53 13h6v2h-6zM65 13h6v2h-6zM77 13h6v2h-6z" fill="#6d7585"/><path d="M11 11h6v2h-6zM23 11h6v2h-6zM35 11h6v2h-6zM47 11h6v2h-6zM59 11h6v2h-6zM71 11h6v2h-6zM11 13h6v2h-6zM23 13h6v2h-6zM35 13h6v2h-6zM47 13h6v2h-6zM59 13h6v2h-6zM71 13h6v2h-6zM5 15h78v2h-78zM5 17h38v2h-38zM49 17h34v2h-34zM5 19h38v2h-38zM47 19h20v2h-20zM79 19h4v2h-4zM5 21h38v2h-38zM45 21h18v2h-18zM81 21h2v2h-2zM5 23h6v2h-6zM31 23h10v2h-10zM47 23h14v2h-14zM67 23h16v2h-16zM5 25h2v2h-2zM29 25h10v2h-10zM49 25h12v2h-12zM65 25h18v2h-18zM5 27h20v2h-20zM27 27h12v2h-12zM49 27h12v2h-12zM63 27h20v2h-20z" fill="#4f9be0"/><path d="M43 17h2v2h-2zM43 19h2v2h-2zM25 23h2v2h-2zM61 23h2v2h-2zM25 25h2v2h-2zM61 25h2v2h-2zM33 45h4v2h-4zM51 45h4v2h-4z" fill="#ffd04a"/><path d="M45 17h4v2h-4zM45 19h2v2h-2zM27 23h4v2h-4zM63 23h4v2h-4zM27 25h2v2h-2zM63 25h2v2h-2zM33 43h4v2h-4zM51 43h4v2h-4zM33 47h4v2h-4zM51 47h4v2h-4zM33 49h4v2h-4zM51 49h4v2h-4zM33 51h2v2h-2zM51 51h2v2h-2z" fill="#d23a44"/><path d="M67 19h12v2h-12zM63 21h18v2h-18zM11 23h14v2h-14zM7 25h18v2h-18zM71 33h12v2h-12z" fill="#f4f9ff"/><path d="M43 21h2v2h-2zM41 23h4v2h-4zM39 25h6v2h-6zM25 27h2v2h-2zM39 27h6v2h-6zM61 27h2v2h-2zM23 29h4v2h-4zM37 29h8v2h-8zM59 29h4v2h-4zM23 31h4v2h-4zM35 31h10v2h-10zM59 31h4v2h-4zM21 33h6v2h-6zM57 33h6v2h-6zM21 35h6v2h-6zM57 35h6v2h-6zM19 37h8v2h-8zM55 37h8v2h-8z" fill="#3b78d0"/><path d="M45 23h2v2h-2zM45 25h4v2h-4zM45 27h4v2h-4zM27 29h2v2h-2zM45 29h6v2h-6zM63 29h2v2h-2zM27 31h2v2h-2zM45 31h8v2h-8zM63 31h2v2h-2zM27 33h4v2h-4zM63 33h4v2h-4zM27 35h4v2h-4zM63 35h4v2h-4zM27 37h6v2h-6zM63 37h6v2h-6z" fill="#2a559f"/><path d="M5 29h18v2h-18zM29 29h8v2h-8zM51 29h8v2h-8zM65 29h18v2h-18zM5 31h18v2h-18zM29 31h6v2h-6zM53 31h6v2h-6zM65 31h18v2h-18zM5 33h16v2h-16zM31 33h6v2h-6zM51 33h6v2h-6zM67 33h4v2h-4zM5 35h16v2h-16zM31 35h6v2h-6zM51 35h6v2h-6zM67 35h16v2h-16zM5 37h14v2h-14zM33 37h2v2h-2zM53 37h2v2h-2zM69 37h14v2h-14zM5 39h16v2h-16zM67 39h16v2h-16zM5 41h6v2h-6zM13 41h8v2h-8zM67 41h8v2h-8zM77 41h6v2h-6zM5 43h6v2h-6zM13 43h8v2h-8zM67 43h8v2h-8zM77 43h6v2h-6zM5 45h4v2h-4zM15 45h6v2h-6zM67 45h6v2h-6zM79 45h4v2h-4zM5 47h4v2h-4zM15 47h2v2h-2zM19 47h2v2h-2zM67 47h2v2h-2zM71 47h2v2h-2zM79 47h4v2h-4zM5 49h2v2h-2zM81 49h2v2h-2z" fill="#83c4f2"/><path d="M37 33h2v2h-2zM37 35h2v2h-2zM37 37h2v2h-2zM21 39h2v2h-2zM37 39h2v2h-2zM57 39h2v2h-2zM21 41h2v2h-2zM57 41h2v2h-2zM21 43h2v2h-2zM37 43h2v2h-2zM57 43h2v2h-2zM21 45h2v2h-2zM37 45h2v2h-2zM57 45h2v2h-2zM21 47h2v2h-2zM37 47h2v2h-2zM57 47h2v2h-2zM21 49h2v2h-2zM37 49h2v2h-2zM57 49h2v2h-2zM21 51h2v2h-2zM37 51h2v2h-2zM57 51h2v2h-2zM21 53h2v2h-2zM37 53h2v2h-2zM57 53h2v2h-2zM21 55h2v2h-2zM57 55h2v2h-2z" fill="#ced3dc"/><path d="M39 33h10v2h-10zM39 35h4v2h-4zM45 35h4v2h-4zM35 37h2v2h-2zM39 37h4v2h-4zM45 37h4v2h-4zM51 37h2v2h-2zM23 39h6v2h-6zM31 39h6v2h-6zM39 39h10v2h-10zM51 39h6v2h-6zM59 39h6v2h-6zM23 41h2v2h-2zM27 41h2v2h-2zM59 41h2v2h-2zM63 41h2v2h-2zM23 43h2v2h-2zM27 43h2v2h-2zM31 43h2v2h-2zM39 43h2v2h-2zM47 43h2v2h-2zM55 43h2v2h-2zM59 43h2v2h-2zM63 43h2v2h-2zM23 45h6v2h-6zM31 45h2v2h-2zM55 45h2v2h-2zM59 45h6v2h-6zM23 47h6v2h-6zM31 47h2v2h-2zM55 47h2v2h-2zM59 47h6v2h-6zM23 49h6v2h-6zM31 49h2v2h-2zM55 49h2v2h-2zM59 49h6v2h-6zM23 51h6v2h-6zM31 51h2v2h-2zM35 51h2v2h-2zM53 51h4v2h-4zM59 51h6v2h-6zM23 53h6v2h-6zM31 53h6v2h-6zM51 53h6v2h-6zM59 53h6v2h-6zM23 55h6v2h-6zM31 55h8v2h-8zM49 55h8v2h-8zM59 55h6v2h-6z" fill="#a9afbb"/><path d="M49 33h2v2h-2zM49 35h2v2h-2zM49 37h2v2h-2zM29 39h2v2h-2zM49 39h2v2h-2zM65 39h2v2h-2zM29 41h28v2h-28zM65 41h2v2h-2zM29 43h2v2h-2zM49 43h2v2h-2zM65 43h2v2h-2zM29 45h2v2h-2zM49 45h2v2h-2zM65 45h2v2h-2zM29 47h2v2h-2zM49 47h2v2h-2zM65 47h2v2h-2zM29 49h2v2h-2zM49 49h2v2h-2zM65 49h2v2h-2zM29 51h2v2h-2zM49 51h2v2h-2zM65 51h2v2h-2zM29 53h2v2h-2zM49 53h2v2h-2zM65 53h2v2h-2zM29 55h2v2h-2zM65 55h2v2h-2z" fill="#7e8594"/><path d="M43 35h2v2h-2zM43 37h2v2h-2zM25 41h2v2h-2zM61 41h2v2h-2zM25 43h2v2h-2zM41 43h6v2h-6zM61 43h2v2h-2zM39 45h10v2h-10zM39 47h2v2h-2zM43 47h2v2h-2zM47 47h2v2h-2zM39 51h2v2h-2zM43 51h2v2h-2zM47 51h2v2h-2zM39 53h2v2h-2zM43 53h2v2h-2zM47 53h2v2h-2zM39 55h2v2h-2zM43 55h2v2h-2zM47 55h2v2h-2z" fill="#3b3434"/><path d="M11 41h2v2h-2zM75 41h2v2h-2zM11 43h2v2h-2zM75 43h2v2h-2zM9 45h4v2h-4zM73 45h4v2h-4zM9 47h4v2h-4zM17 47h2v2h-2zM69 47h2v2h-2zM73 47h4v2h-4zM7 49h8v2h-8zM17 49h2v2h-2zM69 49h10v2h-10zM7 51h12v2h-12zM67 51h4v2h-4zM73 51h6v2h-6zM5 53h14v2h-14zM67 53h4v2h-4zM73 53h8v2h-8zM13 55h8v2h-8zM67 55h6v2h-6z" fill="#357a3c"/><path d="M13 45h2v2h-2zM77 45h2v2h-2zM13 47h2v2h-2zM77 47h2v2h-2zM15 49h2v2h-2zM79 49h2v2h-2zM19 51h2v2h-2zM71 51h2v2h-2zM79 51h2v2h-2zM19 53h2v2h-2zM71 53h2v2h-2zM81 53h2v2h-2zM73 55h2v2h-2z" fill="#285f30"/><path d="M41 47h2v2h-2zM45 47h2v2h-2zM39 49h10v2h-10zM41 51h2v2h-2zM45 51h2v2h-2zM41 53h2v2h-2zM45 53h2v2h-2zM41 55h2v2h-2zM45 55h2v2h-2z" fill="#7a5a3a"/><path d="M19 49h2v2h-2zM67 49h2v2h-2zM5 51h2v2h-2zM81 51h2v2h-2zM7 55h4v2h-4zM77 55h6v2h-6zM5 57h10v2h-10zM19 57h18v2h-18zM51 57h18v2h-18zM71 57h4v2h-4zM77 57h6v2h-6z" fill="#72b548"/><path d="M5 55h2v2h-2zM15 57h2v2h-2zM75 57h2v2h-2z" fill="#5b993b"/><path d="M11 55h2v2h-2zM75 55h2v2h-2zM17 57h2v2h-2zM39 57h10v2h-10zM69 57h2v2h-2zM39 61h10v2h-10z" fill="#c9a877"/><path d="M37 57h2v2h-2zM49 57h2v2h-2zM37 59h2v2h-2zM49 59h2v2h-2zM37 61h2v2h-2zM49 61h2v2h-2z" fill="#8b7350"/><path d="M5 59h10v2h-10zM19 59h12v2h-12zM33 59h4v2h-4zM51 59h2v2h-2zM55 59h12v2h-12zM71 59h12v2h-12zM5 61h4v2h-4zM13 61h10v2h-10zM27 61h10v2h-10zM51 61h8v2h-8zM63 61h10v2h-10zM75 61h8v2h-8z" fill="#3f8fd6"/><path d="M15 59h4v2h-4zM31 59h2v2h-2zM53 59h2v2h-2zM67 59h4v2h-4zM9 61h4v2h-4zM23 61h4v2h-4zM59 61h4v2h-4zM73 61h2v2h-2z" fill="#a5d9ff"/><path d="M39 59h10v2h-10z" fill="#b4925f"/></g><use href="#${n}-half" transform="rotate(180 44 64)"/><path d="M5 63h32v2h-32zM51 63h32v2h-32z" fill="#3f8fd6"/><path d="M37 63h2v2h-2zM49 63h2v2h-2z" fill="#8b7350"/><path d="M39 63h10v2h-10z" fill="#b4925f"/></g></g>${LINE}`;
