/*! Notebook's cards, from Atmospheric Solitaire (https://atmosolitaire.com)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/AtmosphericSolitaire
 *  The letters are drawn from the font Gochi Hand (SIL Open Font License). */
//
// Notebook: a spiral notebook with doodles on its cover. The court is drawn by a child, a dog with
// a pencil, a tiger with a flower and a monster with three eyes, on lined paper.
//
// To use them in a project of your own, copy this file: it needs nothing else. Each function gives
// an SVG, as text, for a height in pixels:
//
//   <div id="hand"></div>
//   <script type="module">
//     import { back, ace, jack, queen, king } from './notebook-cards.js';
//     document.getElementById('hand').innerHTML = back(200) + queen(200, 'hearts');
//   </script>
//
// The suits are 'diamonds', 'hearts', 'spades' and 'clubs'. (Open the page from a web server:
// browsers don't load modules from a file.)
//
// Made by tools/export-cards.mjs in Atmospheric Solitaire. Change the deck there, not this file.

const FACE = '#ffffff'; // the card, and what's cut out of the drawings
const EDGE = '#d4d4d7'; // the line around it
const GOLD = '#f4b628'; // hats, crowns and other treasures
const COLOURS = { diamonds: '#d8342f', hearts: '#d8342f', spades: '#262a37', clubs: '#262a37' };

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
  const n = `notebook-card-${++cards}`;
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
const PAPER =
  '<path stroke="#4278d2" stroke-opacity=".17" d="M0 13.7H88M0 27.9H88M0 42.2H88M0 56.4H88M0 70.6H88M0 84.8H88M0 99H88M0 113.3H88"/>';
// the suits' symbols: in the corner, in the middle of an ace, and in what the jack, queen and king wear or hold
const PIPS = {
  corner: [
    `<path d="M.6-15.6C3.8-10.2 7.3-5.2 12.2-.6C8.3 4.9 4.2 9.8 .3 15.6C-3.6 10.4-7.9 4.7-12.4 .4C-8.2-4.7-3.7-9.9 .6-15.6Z"/><path style="stroke-width:1" opacity=".65" d="M-7.5-1.5L-3.5-6M-6 2.5L.5-4.5M3 8.5L7 4" color="${FACE}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
    `<path d="M.7 14.9C-4.3 10.2-14.7 4-14.4-5C-14.2-10.6-10.2-13.9-6.5-13.4C-3.2-13-1.1-11-.1-8C1.7-11.9 4.2-14 7.4-13.3C11.2-12.5 14.5-9.6 13.9-4.2C13.1 4.2 4.5 10.4 .7 14.9Z"/><path style="stroke-width:1" opacity=".65" d="M-7.5-1.5L-3.5-6M-6 2.5L.5-4.5M3 8.5L7 4" color="${FACE}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
    `<path d="M.5-15.4C3.3-9.6 13.9-4.6 13.7 3.7C13.5 8.3 10.5 11 7.2 10.7C4.9 10.5 2.7 9.2 1.6 7.3C2 10.6 3.4 12.9 5.7 14.4C2 15-2 14.9-5.3 14.7C-3.3 12.9-2 10.6-1.7 7.5C-3.1 9.5-5.2 10.9-7.5 10.7C-10.9 10.4-13.9 7.9-13.7 3.5C-13.4-4.3-3.4-9.3 .5-15.4Z"/><path style="stroke-width:1" opacity=".65" d="M-7.5-1.5L-3.5-6M-6 2.5L.5-4.5M3 8.5L7 4" color="${FACE}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
    `<path d="M.3-15.1C4.3-15.2 7.1-12 6.9-8.2C6.8-6.3 6-4.7 4.9-3.6C5.7-4 6.7-4.2 7.7-4.2C11.5-4.1 14.3-1.2 14.3 2.5C14.2 6.4 11.2 9.3 7.5 9.3C5.1 9.2 3.1 8.2 1.9 6.5C2.2 9.7 3.4 12.5 5.4 14.5C2 15.1-1.8 15-5.1 14.7C-3.2 12.6-2 9.8-1.9 6.7C-3.2 8.4-5.2 9.5-7.6 9.5C-11.5 9.4-14.4 6.3-14.3 2.5C-14.2-1.3-11.3-4.2-7.5-4.2C-6.7-4.2-5.8-4-5-3.7C-6.2-4.9-6.9-6.5-6.9-8.4C-6.8-12.2-3.7-15.1 .3-15.1Z"/><path style="stroke-width:1" opacity=".65" d="M-7.5-1.5L-3.5-6M-6 2.5L.5-4.5M3 8.5L7 4" color="${FACE}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
  ],
};
PIPS.middle = PIPS.corner;
PIPS.court = PIPS.corner;

/** What's on the ace. pip: gives the suit's symbol for a place on the card. */
const ACE = (pip) =>
  `<g stroke="currentColor" stroke-width="1.2" transform="translate(6 28.5)"><path transform="translate(0 0)" d="M1.4-4.5q-.4 0-.6-.4q-.1-.4-.1-1.1q0-.1 0-.2q0-.2 0-.6q.1-1.6 1.6-1.9l.5 0q.5-.1 .8-.4q.3-.2 .5-.7q.3-1.3 .7-2.6q.4-1.3 .8-2.6q.3-.7 .5-1.5q.2-.9 .5-1.7q.3-.8 .7-1.6q.3-.8 .8-1.4q.2-.3 .6-.6q.3-.3 .8-.5q.5-.2 1-.4q.5-.1 1.1-.1q.6 0 1.3 .4q.9 .6 1.7 1.5q.9 .8 1.9 2.1q1.1 1.4 2.5 3.3q1.4 1.8 3.4 4.5q.3 .3 .6 .5q.3 .2 .8 .2l1.2 0q.8 0 1.3 .4q.4 .3 .4 1q0 .1 0 .3q0 .2-.1 .4l-.4 1.2q0 .2-.1 .3q0 .2 0 .3q0 .5 .3 1l2.4 3.3q.4 .6 .4 1.1q0 .8-.9 1.5l-.8 .6q-.4 .2-.6 .3q-.3 .1-.6 .1q-.4 0-.8-.2q-.3-.3-.6-.7q-1.1-1.5-2.2-3q-1.1-1.5-2.2-3q-.6-.7-1.4-.7q-2.8 .1-5.5 .3q-2.7 .2-5.4 .5q-.9 .1-1.2 1l-1 3.7q-.4 1.5-1.8 1.5l-.4 0l-.7-.1q-.7 0-1.1-.4q-.4-.4-.4-1.1q0-.1 0-.3q0-.2 .1-.3q.1-.5 .2-1q.1-.4 .3-.9q0-.2 0-.3q.1-.2 .1-.3q0-.7-.6-.7zM12.2-16.4q-.3-.2-.4-.3q-.2-.2-.4-.2q-.6 0-.8 .8q-.5 1.3-.9 2.6q-.4 1.3-.8 2.7q-.1 .1-.1 .2q0 .1 0 .2q0 .8 .9 .8l.2 0q1.4-.1 2.7-.2q1.4-.2 2.7-.2q.5-.1 .8-.3q.2-.1 .2-.5q0-.3-.3-.7q-.9-1.2-1.9-2.5q-.9-1.2-1.9-2.4z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><g transform="translate(44 79)"><path style="stroke-width:1.6" opacity=".5" d="M-11.6 -27.5L-8.7 -29.0L-5.6 -30.1L-2.3 -30.9L1.1 -31.2L4.5 -31.2L7.9 -30.7L11.2 -29.8L14.4 -28.4L17.4 -26.7L20.1 -24.5L22.5 -22.1L24.7 -19.4L26.4 -16.5L27.8 -13.4L28.8 -10.2L29.5 -7.0L29.8 -3.7L29.8 -0.5L29.5 2.8L28.9 5.9L28.0 9.0L26.8 12.0L25.4 14.8L23.7 17.5L21.7 20.0L19.5 22.4L17.1 24.5L14.4 26.4L11.6 28.1L8.5 29.4L5.3 30.3L2.0 30.9L-1.4 31.2L-4.8 31.0L-8.1 30.4L-11.4 29.4L-14.5 28.0L-17.4 26.2L-20.1 24.1L-22.5 21.7L-24.7 19.1L-26.5 16.2L-27.9 13.2L-29.1 10.0L-29.9 6.8L-30.3 3.5L-30.4 0.2L-30.3 -3.1L-29.8 -6.4L-28.9 -9.6L-27.8 -12.7L-26.4 -15.7L-24.7 -18.6L-22.7 -21.3L-20.4 -23.8L-17.8 -26.0L-15.0 -28.0L-11.9 -29.7L-8.7 -31.0L-5.3 -31.9L-1.8 -32.4L1.7 -32.4L5.2 -32.1L8.7 -31.3L12.0 -30.1L15.1 -28.4L18.0 -26.5L20.6 -24.2L22.9 -21.7L24.9 -18.9L26.6 -15.9L27.9 -12.8L28.9 -9.7L29.6 -6.4L30.0 -3.2L30.1 0.1L29.9 3.4L29.4 6.6L28.6 9.8L27.6 12.9L26.2 16.0L24.6 18.9L22.6 21.7L20.4 24.3L17.9 26.7L15.0 28.8L12.0 30.6L8.7 32.0L5.2 33.1L1.6 33.7L-2.1 33.8L-5.8 33.5L-9.4 32.7L-12.8 31.4L-16.1 29.7L-19.1 27.6L-21.8 25.2L-24.2 22.5L-26.2 19.5L-27.9 16.4L-29.1 13.1L-30.0 9.7L-30.6 6.4L-30.8 3.0L-30.7 -0.4L-30.3 -3.7L-29.7 -6.9L-28.7 -10.1L-27.5 -13.2L-26.0 -16.2L-24.3 -19.0L-22.3 -21.7L-20.0 -24.3L-17.4 -26.6L-14.6 -28.7L-11.6 -30.4L-8.3 -31.9L-4.8 -33.0L-1.3 -33.6L2.4 -33.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="translate(44 79) scale(1.3333333333333333)">${pip('middle')}</g>`;

/** What's on the jack. pip: gives the suit's symbol for a place on the card. */
const JACK = (pip) =>
  `<g stroke="currentColor" stroke-width="1.2" transform="translate(6 28.5)"><path transform="translate(0 0)" d="M3.7-18.6q-.5-.1-.9-.3q-.4-.2-.7-.6q-.3-.3-.5-.8q-.2-.4-.2-.9q0-.6 .3-.9q.4-.3 .9-.3q.3 0 .9 0q.7 .1 1.6 .2q.9 .1 1.9 .2q1.1 .1 2.2 .2q1.1 .1 2.1 .1q1.1 .1 2 .1q.5 0 .9-.1q.5-.1 .9-.4q.8-.5 1.8-.8q1.1-.3 2.2-.3q1.1 0 2.3 .4q1.3 .4 2.3 .9q1.1 .5 1.8 1.2q.7 .6 .7 1.2q0 .4-.3 .7q-.2 .3-.7 .5q-.6 .2-1.6 .4q-1 .1-2.5 .2q-.5 0-.7 .2q-.3 .3-.3 .7q0 .3 .2 1.2q.2 .9 .5 2.2q.3 1.3 .5 2.9q.2 1.7 .2 3.5q0 2-.6 3.5q-.6 1.6-1.7 2.7q-1.1 1.1-2.7 1.7q-1.5 .6-3.5 .6q-1.7 0-3.2-.4q-1.6-.5-3-1.3q-1.4-.8-2.6-1.9q-1.2-1.1-2-2.4q-.8-1.4-1.3-2.9q-.4-1.5-.4-3.1q0-.8 .4-1.2q.5-.5 1.3-.5q.7 0 1.3 .1q.7 .1 1.1 .4q.5 .3 .8 .6q.2 .4 .2 .7q0 1.7 .7 3.2q.7 1.5 1.8 2.6q1.1 1.1 2.6 1.8q1.5 .7 3.2 .7q1.4 0 2.2-1q.8-1 .8-2.8q0-2.4-.4-5q-.4-2.6-1.3-5.7q-.3-1.1-1.3-1.1q-2.8-.2-5.3-.4q-2.6-.2-4.9-.5z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path style="stroke-width:2.2" d="M35.5 96C29 99.5 22.5 98 22 91.5C21.8 88.5 24.5 87.5 26 89.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path style="stroke-width:2.3" d="M44.6 55C51.7 54.5 56.7 60.5 56.3 67.3C56 74 50.6 79 43.8 78.8C36.8 78.6 31.7 73.2 32 66.4C32.3 60 37.4 55.3 45.4 55.3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path style="stroke-width:2.3" d="M38 80L50.5 79.5L53.5 99L35 99.5ZM37.5 82.5C31 84 25.5 84.5 20.5 81.5M51 82C57 81.5 61.5 79 65 74.5M40.5 99.5L38 115.5L31 116M48.5 99L51 115.5L58 115.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path style="stroke-width:2.1" opacity=".38" d="M39 83.5L49.5 81M38 88L42 86.5M50.5 87L52 86.5M37 93L39.5 92M50.5 91L52.5 90M36.5 97.5L41 96.5M48.5 97.5L52.5 95.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M34 59.5C28 59 23.5 65 23.8 72C24 77.5 28.5 79.5 31 75.5C32.8 72.5 33 66 34 59.5ZM54.5 59C60 58 65 63.5 65 70.5C65 76.5 60.5 79 57.8 75C56 72 55.6 65.5 54.5 59Z"/><g transform="translate(67.5 73) rotate(16)"><path style="stroke-width:2" d="M-3 9.5L-3-19.5L0-27L3-19.5V9.5ZM-3-19.5H3M-3 5.5H3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path style="stroke-width:2.1" opacity=".38" d="M0-17V3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-1.3-24L0-27L1.3-24Z"/></g><circle cx="39.5" cy="64" r="1.9"/><circle cx="49" cy="63.6" r="1.9"/><path d="M41 68.3C43 67 46 67 47.6 68C47.6 70.4 45.8 71.8 44.3 71.8S41.2 70.6 41 68.3Z"/><path style="stroke-width:1.7" d="M44.3 71.8V73.6M39.4 73.6Q42 76 44.3 73.6Q46.8 76 49.4 73.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(44 89.8) scale(0.38333333333333336)">${pip('court')}</g><g color="${GOLD}"><path fill="currentColor" opacity=".9" transform="translate(1.3 .7)" d="M30.5 58.5C30 49 41 45.5 48.5 47.5C54 49 57 53 57.5 57C48.5 59 39 59.5 30.5 58.5ZM51 48.5C54 43 60 39.5 67.5 39C66 45.5 61.5 50 55.5 51.5"/></g><path style="stroke-width:1.9" d="M30.5 58.5C30 49 41 45.5 48.5 47.5C54 49 57 53 57.5 57C48.5 59 39 59.5 30.5 58.5ZM51 48.5C54 43 60 39.5 67.5 39C66 45.5 61.5 50 55.5 51.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;

/** What's on the queen. pip: gives the suit's symbol for a place on the card. */
const QUEEN = (pip) =>
  `<g stroke="currentColor" stroke-width="1.2" transform="translate(6 28.5)"><path transform="translate(0 0)" d="M13.2-12q-.1-.3-.1-.6q0-.8 1-1.2q.4-.2 .7-.3q.3-.1 .5-.2q.2-.1 .3-.1q.1 0 .2 0q.5 0 .8 .4q.3 .4 .6 1q.3 .6 .5 1.2q.2 .7 .4 1.3q.2 .6 .5 1q.3 .4 .6 .4q.4 0 .9-.4q.4-.3 .7-.8q.3-.5 .5-1.1q.2-.6 .2-1.2q0-1.7-.7-3.1q-.8-1.4-2-2.3q-1.2-1-2.8-1.5q-1.5-.5-3.1-.5q-1.8 0-3 .4q-1.2 .3-1.8 1q-.7 .8-1 1.8q-.2 1-.2 2.3q0 1 .4 2q.4 .9 1.2 1.7q.9 .8 2.1 1.5q1.2 .6 2.7 .9q.1 0 .2 0q0 0 .1 0q.3 0 .5-.1q.2-.2 .2-.5q0-.1 0-.1q0-.1-.1-.2zM2.8-14.4q0-.1 0-.4q0-.3 0-.6q0-.3 0-.5q-.1-.3-.2-.5q-.1-.3-.3-.4q-.2-.2-.5-.2q-.3-.1-.6-.3q-.2-.2-.2-.5q0-.5 .4-.9q.9-1.2 2.2-2.1q1.3-.8 2.8-1.4q1.5-.5 3.2-.7q1.7-.3 3.4-.3q1.4 0 2.9 .3q1.4 .3 2.8 .8q1.4 .6 2.6 1.4q1.3 .9 2.2 2q.9 1 1.5 2.4q.5 1.3 .5 2.9q0 1.3-.3 2.4q-.4 1.1-1 2q-.7 .9-1.6 1.6q-.9 .7-2 1.2q-.6 .2-.6 .7q0 .1 0 .2q0 0 0 .1q0 0 0 .1q.1 .5 .3 1.1q.1 .7 .3 1.4q.2 .8 .3 1.4q.1 .7 .1 1.2q0 1.1-1.4 1.3q-.4 .1-.8 .2q-.3 0-.5 0q-1.2 0-1.3-1.2q-.2-1.2-.5-2.3q-.2-1.2-.5-2.3q-.2-.4-.4-.6q-.2-.1-.4-.1l-.6 0q-2.6 0-4.8-.8q-2.2-.7-3.7-2q-1.6-1.3-2.5-3q-.8-1.7-.8-3.6z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path style="stroke-width:2.3" d="M30 100C23 102.5 17 99.5 17.5 92.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path style="stroke-width:1.7" d="M22.5 103.5L23.5 98.5M16 97.5L20.5 96.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path style="stroke-width:2.2" d="M33.6 61L30.5 49L39 55M49.8 54.8L58 48.5L55.6 60.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path style="stroke-width:2.3" d="M44.6 55C51.7 54.5 56.7 60.5 56.3 67.3C56 74 50.6 79 43.8 78.8C36.8 78.6 31.7 73.2 32 66.4C32.3 60 37.4 55.3 45.4 55.3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path style="stroke-width:2.3" d="M42 80L26 108C38 110.5 51 110 62.5 107.5L47 80ZM40 84.5C33 87.5 27 88 20.5 84.5M49.5 84.5C57 88.5 64 89 69 86.5M39.5 110L38.5 118.5M50 109.5L51.5 118.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path style="stroke-width:2.1" opacity=".38" d="M39.5 88.5L47.5 85M34.5 98L38 96.5M53 91L51 92M31.5 104L38 101.5M56 97.5L53 99M33 107.5L42 107M47 108L60 103.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path style="stroke-width:1.9" d="M69 86.5L71.5 73M70.3 81C73.5 81 75.5 79.5 76.5 77" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M68.3 61.0a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0-6.4 0ZM73.1 64.5a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0-6.4 0ZM71.2 70.0a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0-6.4 0ZM65.4 70.0a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0-6.4 0ZM63.5 64.4a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0-6.4 0Z" opacity="0.5"/><circle cx="71.5" cy="66" r="2.5"/><path style="stroke-width:2.1" d="M33 64.2L37 65M32.8 68.4L36.4 68.4M34 72.6L37.4 71.6M55.6 63.8L51.8 64.8M55.8 68L52.2 68.2M54.6 72.4L51.2 71.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path style="stroke-width:1.2" d="M30 71L23.5 69.5M30.5 74L24 75.5M58.5 70.5L64 69M58 73.8L63.5 75.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="40.4" cy="65" r="1.9"/><circle cx="48.4" cy="64.8" r="1.9"/><path d="M42.4 69.2L46.6 69L44.5 71.8Z"/><path style="stroke-width:1.6" d="M44.5 71.8V73M40.6 73.4Q42.8 75.6 44.5 73Q46.4 75.6 48.6 73.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(44.5 100) scale(0.43333333333333335)">${pip('court')}</g><g color="${GOLD}"><path fill="currentColor" opacity=".9" transform="translate(1.3 .7)" d="M37 57L35.5 48.5L40.5 52L44 43L48.5 51.5L53.5 47.5L52.5 57C47.5 55.8 42 55.8 37 57Z"/></g><path style="stroke-width:1.9" d="M37 57L35.5 48.5L40.5 52L44 43L48.5 51.5L53.5 47.5L52.5 57C47.5 55.8 42 55.8 37 57Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;

/** What's on the king. pip: gives the suit's symbol for a place on the card. */
const KING = (pip) =>
  `<g stroke="currentColor" stroke-width="1.2" transform="translate(6 28.5)"><path transform="translate(0 0)" d="M22.2-21.3q0 .8-.6 1.6q-.6 .8-1.4 1.5q-.9 .7-1.9 1.4q-1 .7-1.9 1.4q-.9 .7-1.5 1.4q-.5 .7-.5 1.5q0 .7 .9 1.3q1 .7 2.8 1.3q1.7 .6 4.3 1.3q2.5 .7 5.6 1.4q1.6 .4 1.6 1.6q0 .5-.2 .9q-.2 .4-.6 .7q-.3 .4-.8 .6q-.4 .2-.9 .2q-1.2 0-2.6-.4q-1.4-.3-3-.8q-1.5-.5-3-1.1q-1.6-.6-2.9-1.1q-1.3-.5-2.4-.8q-1-.4-1.5-.4q-.4 0-.8 .4q-.4 .4-.7 1q-.3 .7-.5 1.6q-.2 .9-.3 1.9q-.1 1.2-.8 1.8q-.7 .6-2 .6q-1.4 0-1.6-1.3q-.3-1.9-.8-3.8q-.5-2-1.1-3.9q-.5-2-1.2-3.9q-.7-1.9-1.4-3.7q-.2-.4-.2-.7q-.1-.3-.1-.7q0-.3 .2-.5q.1-.3 .5-.5q.3-.2 .7-.3q.4-.1 .9-.1q.9 0 1.4 .4q.6 .3 1.1 1.1q.3 .4 .6 1q.2 .6 .4 1.2q.3 .7 .5 1.4q.2 .7 .4 1.3q.2 .5 .4 .9q.3 .3 .5 .3q.1 0 .3-.2q.1-.1 .3-.4q1.1-2.5 2.5-4.5q1.4-2 2.9-3.4q1.5-1.5 3-2.3q1.4-.8 2.8-.8q.5 0 1 .2q.5 .2 .8 .6q.4 .3 .6 .8q.2 .4 .2 1z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path style="stroke-width:2.3" d="M31 60C23.5 69 19.5 87 20.5 105L23 110L27 105.5L31.5 111.5L36 106L40.5 112L45 106.5L49.5 112L54 106L58.5 111L62.5 105.5L66.5 109C68 88 64.5 69 57 60M32 110.5L31 117.5L25 118M54.5 110L56 117.5L62 117.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path style="stroke-width:2.3" d="M23.5 80C18 79 13.5 75 11.5 69.5M11.5 69.5L8 67M11.5 69.5L12 65M21 93C16 95.5 11.5 95.5 7.5 92.5M7.5 92.5L4.5 94.5M7.5 92.5L5.5 88.5M65.5 82C69 83.5 71.5 83 73.5 81" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path style="stroke-width:2.1" opacity=".38" d="M26.5 76L31 71M24 86L31.5 78.5M23.5 95.5L30.5 88.5M25 104.5L32 97.5M57 70L60.5 74.5M57.5 79.5L63.5 87M59 91L65 98.5M54.5 102L58.5 107" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path style="stroke-width:2" d="M74 118L73.5 73M73.5 55.5L75.8 61.5L82 62L77.3 66.2L79 72.5L73.5 69L68 72.5L69.8 66L65 61.8L71.3 61.5Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path style="stroke-width:1.8" d="M39.4 66.5a4.6 4.8 0 1 0-9.2 .2a4.6 4.8 0 1 0 9.2-.2M49.2 65.4a4.8 5 0 1 0-9.6 .2a4.8 5 0 1 0 9.6-.2M58.6 66.8a4.5 4.7 0 1 0-9 .2a4.5 4.7 0 1 0 9-.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="35.6" cy="67.4" r="1.9"/><circle cx="44.8" cy="66.6" r="1.9"/><circle cx="53.6" cy="67.6" r="1.9"/><path d="M30.5 76.5C39 79.5 50 79.5 58 76C57.5 84 51.5 88 44.5 88S31.5 84 30.5 76.5Z"/><path d="M33.5 77.6L36.6 82.4L39.4 78.8L42.6 83.4L45.6 79L48.8 83.2L51.4 78.4L54 81.6L55.6 77Z" color="${FACE}"/><g transform="translate(44 97.2) scale(0.4166666666666667)">${pip('court')}</g><g color="${GOLD}"><path fill="currentColor" opacity=".9" transform="translate(1.3 .7)" d="M30.5 58.5L28 42.5L36.5 50L43.5 38.5L51 49.5L60 41.5L58 58C49 60 39.5 60 30.5 58.5Z"/></g><path style="stroke-width:1.9" d="M30.5 58.5L28 42.5L36.5 50L43.5 38.5L51 49.5L60 41.5L58 58C49 60 39.5 60 30.5 58.5Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;

/** What's on the back. n: the start of its ids. It looks the same upside down. */
const BACK = (n) =>
  `<defs><clipPath id="${n}-in"><rect x="5" y="5" width="78" height="118" rx="4"/></clipPath></defs><rect width="88" height="128" fill="#ffffff"/><g clip-path="url(#${n}-in)"><rect x="5" y="5" width="78" height="118" fill="#2f5fd0"/><g id="${n}-half"><g fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" stroke-opacity=".9"><path d="M20 25L22.5 31L29 31.5L24 35.5L26 42L20 38.5L14.5 42.5L16 36L10.5 31.5L17.5 31Z"/><path d="M42.5 38C40 33 41 26.5 45.5 22C50 26.5 51 33 48.5 38ZM41.5 32.5L37.5 37.5L42 37M49.5 32.5L53.5 37.5L49 37M45.5 30a1.9 1.9 0 1 1 .1 0M44 40.5V43.5M47 40.5V43"/><path d="M69 33.5a5.5 5.5 0 1 1 .1 0M62 32.5C58 36 60 37.5 66 35.5S79.5 27.5 77 25.5C76 24.5 74 25 72.5 25.5"/><path d="M13.5 55.5a2.3 2.3 0 1 1 .1 0M13.5 51C11 47.5 16 47 14.5 50.5C17.5 48 19.5 52.5 15.8 53C19 55 15.5 58.5 14 55.5C13 59.5 8.5 57 11.3 54C7.5 53.5 9 49 12.3 51"/><path d="M75 57.5C71 54.5 68.5 51.5 69.5 48.5C70.5 46 73.5 46 75 49C76.5 46 80 46.5 80 49.5C80 52.5 77.5 55 75 57.5Z"/></g><path d="M4 4H84V7.5H4Z" fill="#173a8f"/><path d="M5.9 9.5h4.2v4h-4.2ZM13.9 9.5h4.2v4h-4.2ZM21.9 9.5h4.2v4h-4.2ZM29.9 9.5h4.2v4h-4.2ZM37.9 9.5h4.2v4h-4.2ZM45.9 9.5h4.2v4h-4.2ZM53.9 9.5h4.2v4h-4.2ZM61.9 9.5h4.2v4h-4.2ZM69.9 9.5h4.2v4h-4.2ZM77.9 9.5h4.2v4h-4.2Z" fill="#173a8f"/><path d="M6.8 12V3M9.2 12V3M14.8 12V3M17.2 12V3M22.8 12V3M25.2 12V3M30.8 12V3M33.2 12V3M38.8 12V3M41.2 12V3M46.8 12V3M49.2 12V3M54.8 12V3M57.2 12V3M62.8 12V3M65.2 12V3M70.8 12V3M73.2 12V3M78.8 12V3M81.2 12V3" stroke="#e6ebf5" stroke-width="1.3" stroke-linecap="round"/></g><use href="#${n}-half" transform="rotate(180 44 64)"/><rect x="22.5" y="50" width="43" height="28" rx="3" fill="#fffdf4"/><rect x="24.5" y="52" width="39" height="24" rx="1.8" fill="none" stroke="#d8342f" stroke-width=".9"/><path d="M28 58.5H60M28 69.5H60" stroke="#9db6e6" stroke-width=".9"/><path d="M44 56.3L46.2 61.5L51.7 61.5L47.5 65L49.5 70.5L44 67.3" fill="none"/><g transform="translate(44 64)"><path d="M0-6.5L6.5 0L0 6.5L-6.5 0Z" fill="#f4b628" stroke="#262a37" stroke-width="1.1" stroke-linejoin="round"/><path d="M-14 0H-9.5M9.5 0H14" stroke="#262a37" stroke-width="1.1" stroke-linecap="round"/></g></g>${LINE}`;
