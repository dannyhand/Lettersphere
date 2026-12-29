/*! Neon's cards, from Atmospheric Solitaire (https://atmosolitaire.com)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/AtmosphericSolitaire
 *  The letters are drawn from the font Racing Sans One (SIL Open Font License). */
//
// Neon: a striped sunset between two glowing grids, as the 1980s saw the future. The court is a
// cassette, a flamingo in sunglasses and a sports car, the suits are cut like the sun, and the sun
// goes down behind the aces.
//
// To use them in a project of your own, copy this file: it needs nothing else. Each function gives
// an SVG, as text, for a height in pixels:
//
//   <div id="hand"></div>
//   <script type="module">
//     import { back, ace, jack, queen, king } from './neon-cards.js';
//     document.getElementById('hand').innerHTML = back(200) + queen(200, 'hearts');
//   </script>
//
// The suits are 'diamonds', 'hearts', 'spades' and 'clubs'. (Open the page from a web server:
// browsers don't load modules from a file.)
//
// Made by tools/export-cards.mjs in Atmospheric Solitaire. Change the deck there, not this file.

const FACE = '#1d0a3d'; // the card, and what's cut out of the drawings
const EDGE = '#b23fd0'; // the line around it
const GOLD = '#ffd23f'; // hats, crowns and other treasures
const COLOURS = { diamonds: '#ff74c4', hearts: '#ff74c4', spades: '#fdeaff', clubs: '#fdeaff' };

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
  const n = `neon-card-${++cards}`;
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
    `<path d="M-2.0 -14.0L-1.5 -14.5L-1.0 -14.9L-0.5 -15.1L0.0 -15.2L0.5 -15.1L1.0 -14.9L1.5 -14.5L2.0 -14.0L11.4 -2.0L11.4 -2.0L-11.4 -2.0L-11.4 -2.0ZM12.0 -1.0L12.0 -1.0L12.1 -0.5L12.2 0.0L12.1 0.5L12.0 1.0L11.7 1.5L11.4 2.0L11.4 2.0L-11.4 2.0L-11.4 2.0L-11.7 1.5L-12.0 1.0L-12.1 0.5L-12.2 0.0L-12.1 -0.5L-12.0 -1.0L-12.0 -1.0ZM10.3 3.4L8.3 6.0L-8.3 6.0L-10.3 3.4ZM6.9 7.8L5.1 10.0L-5.1 10.0L-6.9 7.8ZM3.4 12.2L2.0 14.0L1.5 14.5L1.0 14.9L0.5 15.1L0.0 15.2L-0.5 15.1L-1.0 14.9L-1.5 14.5L-2.0 14.0L-3.4 12.2Z"/>`,
    `<path d="M-14.3 -2.0L-14.6 -4.4L-14.4 -6.4L-14.0 -8.2L-13.2 -9.8L-12.3 -11.1L-11.1 -12.2L-9.8 -12.9L-8.4 -13.4L-7.0 -13.6L-5.8 -13.5L-4.7 -13.3L-3.7 -12.9L-2.8 -12.4L-1.9 -11.8L-1.2 -11.1L-0.5 -10.2L0.0 -9.3L0.5 -10.2L1.2 -11.1L1.9 -11.8L2.8 -12.4L3.7 -12.9L4.7 -13.3L5.8 -13.5L7.0 -13.6L8.4 -13.4L9.8 -12.9L11.1 -12.2L12.3 -11.1L13.2 -9.8L14.0 -8.2L14.4 -6.4L14.6 -4.4L14.3 -2.0ZM-13.0 2.0L-14.1 -0.8L-14.1 -1.0L14.1 -1.0L14.1 -0.8L13.0 2.0ZM-10.6 6.0L-10.7 5.9L-12.2 3.4L12.2 3.4L10.7 5.9L10.6 6.0ZM-7.0 10.0L-8.3 8.8L-9.1 7.8L9.1 7.8L8.3 8.8L7.0 10.0ZM0.0 14.6L-1.4 14.2L-3.4 13.0L-4.4 12.2L4.4 12.2L3.4 13.0L1.4 14.2L0.0 14.6Z"/>`,
    `<path d="M0.0 -15.2L0.5 -15.1L1.0 -14.9L1.4 -14.6L1.9 -14.1L2.2 -13.6L2.6 -13.1L3.0 -12.5L3.4 -12.0L4.8 -10.4L6.4 -8.8L8.2 -7.1L10.0 -5.3L11.6 -3.3L12.4 -2.0L-12.4 -2.0L-11.6 -3.3L-10.0 -5.3L-8.2 -7.1L-6.4 -8.8L-4.8 -10.4L-3.4 -12.0L-3.0 -12.5L-2.6 -13.1L-2.2 -13.6L-1.9 -14.1L-1.4 -14.6L-1.0 -14.9L-0.5 -15.1L0.0 -15.2ZM13.0 -1.0L13.9 1.3L14.0 2.0L-14.0 2.0L-13.9 1.3L-13.0 -1.0ZM14.1 3.4L14.2 3.9L14.0 5.6L13.9 6.0L-13.9 6.0L-14.0 5.6L-14.2 3.9L-14.1 3.4ZM13.2 7.8L13.0 8.3L12.1 9.3L11.1 10.0L3.8 10.0L3.7 9.9L3.0 9.5L2.5 9.0L2.0 8.4L2.1 9.2L2.3 9.9L2.4 10.0L-2.4 10.0L-2.3 9.9L-2.1 9.2L-2.0 8.4L-2.5 9.0L-3.0 9.5L-3.7 9.9L-3.8 10.0L-11.1 10.0L-12.1 9.3L-13.0 8.3L-13.2 7.8ZM3.8 12.2L4.2 12.5L4.7 12.9L5.1 13.2L5.3 13.6L5.3 13.9L5.3 14.3L5.1 14.5L4.8 14.8L4.5 14.9L4.0 15.0L-4.0 15.0L-4.5 14.9L-4.8 14.8L-5.1 14.5L-5.3 14.3L-5.3 13.9L-5.3 13.6L-5.1 13.2L-4.7 12.9L-4.2 12.5L-3.8 12.2Z"/>`,
    `<path d="M0.0 -15.2L1.4 -15.1L2.8 -14.6L3.9 -14.0L5.0 -13.1L5.8 -12.1L6.4 -10.9L6.8 -9.7L6.9 -8.3L6.9 -7.6L6.8 -7.0L6.6 -6.4L6.4 -5.8L6.2 -5.2L5.8 -4.7L5.5 -4.2L5.1 -3.7L5.4 -3.8L5.7 -3.9L6.0 -4.0L6.4 -4.1L6.7 -4.1L7.0 -4.2L7.4 -4.2L7.7 -4.2L9.1 -4.1L10.3 -3.7L11.5 -3.1L12.5 -2.2L12.7 -2.0L-12.7 -2.0L-12.5 -2.2L-11.5 -3.1L-10.3 -3.7L-9.1 -4.1L-7.7 -4.2L-7.4 -4.2L-7.0 -4.2L-6.7 -4.1L-6.4 -4.1L-6.0 -4.0L-5.7 -3.9L-5.4 -3.8L-5.1 -3.7L-5.5 -4.2L-5.8 -4.7L-6.2 -5.2L-6.4 -5.8L-6.6 -6.4L-6.8 -7.0L-6.9 -7.6L-6.9 -8.3L-6.8 -9.7L-6.4 -10.9L-5.8 -12.1L-5.0 -13.1L-3.9 -14.0L-2.8 -14.6L-1.4 -15.1L0.0 -15.2ZM13.4 -1.0L13.9 -0.1L14.3 1.2L14.3 2.0L-14.3 2.0L-14.3 1.2L-13.9 -0.1L-13.4 -1.0ZM14.3 3.4L14.3 4.0L13.9 5.3L13.5 6.0L-13.5 6.0L-13.9 5.3L-14.3 4.0L-14.3 3.4ZM12.0 7.8L11.4 8.3L10.3 8.9L9.0 9.3L7.6 9.4L6.8 9.3L5.9 9.2L5.2 9.0L4.4 8.7L3.8 8.3L3.1 7.8L2.2 7.8L2.4 8.7L2.6 9.6L2.7 10.0L-2.7 10.0L-2.6 9.6L-2.4 8.7L-2.2 7.8L-3.1 7.8L-3.8 8.3L-4.4 8.7L-5.2 9.0L-5.9 9.2L-6.8 9.3L-7.6 9.4L-9.0 9.3L-10.3 8.9L-11.4 8.3L-12.0 7.8ZM4.0 12.2L4.2 12.4L4.7 12.8L5.1 13.1L5.3 13.5L5.3 13.8L5.3 14.2L5.1 14.5L4.8 14.8L4.5 14.9L4.0 15.0L-4.0 15.0L-4.5 14.9L-4.8 14.8L-5.1 14.5L-5.3 14.2L-5.3 13.8L-5.3 13.5L-5.1 13.1L-4.7 12.8L-4.2 12.4L-4.0 12.2Z"/>`,
  ],
};
PIPS.middle = PIPS.corner;
PIPS.court = PIPS.corner;

/** What's on the ace. pip: gives the suit's symbol for a place on the card. */
const ACE = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M19.2 0l-8.1-0l-.5-5.5l-6.4 0l-2.5 5.5l-3.3 0l10.2-22l8.2 0zM5.3-8l5.1 0l-.8-9.5z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><g transform="translate(44 79)"><path opacity=".4" d="M0.0 -34.0L3.6 -33.8L7.1 -33.3L10.5 -32.3L13.8 -31.1L17.0 -29.4L20.0 -27.5L22.8 -25.3L25.3 -22.8L27.5 -20.0L29.4 -17.0L31.1 -13.8L32.3 -10.5L33.3 -7.1L33.6 -4.6L-33.6 -4.6L-33.3 -7.1L-32.3 -10.5L-31.1 -13.8L-29.4 -17.0L-27.5 -20.0L-25.3 -22.8L-22.8 -25.3L-20.0 -27.5L-17.0 -29.4L-13.8 -31.1L-10.5 -32.3L-7.1 -33.3L-3.6 -33.8ZM33.9 -2.3L34.0 -0.0L33.8 3.6L33.6 4.6L-33.6 4.6L-33.8 3.6L-34.0 0.0L-33.9 -2.3ZM33.1 7.8L32.3 10.5L31.1 13.8L-31.1 13.8L-32.3 10.5L-33.1 7.8ZM28.8 17.9L27.5 20.0L25.3 22.8L25.0 23.0L-25.0 23.0L-25.3 22.8L-27.5 20.0L-28.8 17.9ZM19.1 28.1L17.0 29.4L13.8 31.1L10.5 32.3L7.1 33.3L3.6 33.8L0.0 34.0L-3.6 33.8L-7.1 33.3L-10.5 32.3L-13.8 31.1L-17.0 29.4L-19.1 28.1Z"/></g><g transform="translate(44 79) scale(1.3333333333333333)">${pip('middle')}</g>`;

/** What's on the jack. pip: gives the suit's symbol for a place on the card. */
const JACK = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M0.5-8.1l6.5 0q0 .1-.1 .5q-.1 .4-.2 .9q-.1 .6-.2 1.2q-.1 .7-.1 1.2q0 .4 .1 .8q.1 .3 .3 .7q.1 .3 .5 .5q.3 .3 .8 .3q.9 0 1.4-.8q.5-.7 1-2.7l3.5-16.5l7.5 0l-3.4 15.9q-.5 2-1.6 3.3q-1.1 1.3-2.5 2q-1.5 .7-3.1 .9q-1.6 .2-3.1 .2q-1.7 0-3-.2q-1.2-.2-2.2-.7q-.9-.4-1.7-1q-.8-.6-1.5-1.3z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path style="stroke-width:1.7" d="M26 113.5C22 119.5 12 117.5 10.5 110.5M62 113.5C66 119.5 74 117.5 77.5 110.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><rect x="9" y="60" width="70" height="50" rx="5" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><g color="${FACE}"><rect x="15" y="66" width="58" height="29" rx="3"/></g><path d="M20 119.5L24.5 105H63.5L68 119.5Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><rect x="19" y="70" width="50" height="17" rx="8.5"/><g color="${FACE}"><circle cx="29.5" cy="78.5" r="6"/><g transform="matrix(-1 0 0 1 88 0)"><circle cx="29.5" cy="78.5" r="6"/></g><path d="M39.5 80.5Q44 84.5 48.5 80.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path style="stroke-width:1.3" d="M13 63.5h.1M75 63.5h.1M13 106.5h.1M75 106.5h.1" opacity="0.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(44 112) scale(0.36666666666666664)">${pip('court')}</g></g><circle cx="30.5" cy="78" r="2.5"/><circle cx="57.5" cy="78" r="2.5"/><path d="M19 90H69V92H19Z" opacity="0.5"/><path style="stroke-width:1.5" d="M30 101h.1M58 101h.1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(44 63.5) rotate(-3) scale(0.98)" color="${GOLD}"><path d="M5-9C8-17 16-23 26-23C25-15 18-8 9-5Z" opacity="0.5"/><path d="M-15 .5C-19-5-14-12.5-4-13C7-13.5 15-9 16-3C16.3 0 14 1 10 .8C2 .4-7-.6-15 .5Z"/></g>`;

/** What's on the queen. pip: gives the suit's symbol for a place on the card. */
const QUEEN = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M13-22.3q2.7 0 4.4 .6q1.6 .7 2.6 2q.7 .9 1 2q.3 1.1 .3 2.6q0 1.2-.2 2.5q-.3 1.3-.7 2.4q-.5 1.2-1.1 2.2q-.7 1-1.5 1.8q-1.8 1.9-4.8 2.4q.8 .8 1.9 1.2q1.1 .5 2.2 .7q-1.4 1-2.5 1.7q-.5 .4-.9 .7q-.5 .3-.8 .5q-.4 .2-.6 .4q-.3 .1-.3 .1q-1-.6-1.7-1.3q-.7-.7-1.3-1.4q-.5-.7-.8-1.3q-.3-.6-.5-1.1q-1.9-.2-3.1-.7q-1.2-.5-2-1.4q-.7-.8-1.1-2.1q-.4-1.2-.4-3.1q0-3.2 1.2-5.7q1.3-2.5 3.6-3.9q1.4-.9 3.1-1.4q1.7-.4 4-.4zM9.4-5.6q.7 0 1.4-.5q.6-.6 1.2-1.6q.5-1 1-2.3q.4-1.2 .7-2.6q.4-1.3 .5-2.7q.2-1.3 .2-2.4q0-1.5-.3-2q-.4-.6-1-.6q-.7 0-1.4 .6q-.6 .5-1.2 1.5q-.6 1-1.1 2.2q-.4 1.3-.7 2.6q-.4 1.3-.5 2.6q-.2 1.3-.2 2.4q0 1.6 .4 2.2q.4 .6 1 .6z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path style="stroke-width:2.3" d="M52 100V119H47.5M56.5 99L68 108.5L53 112" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M41 84C46 77.5 56 75.5 64.5 78.5C70.5 80.5 77 79.5 82.5 75.5C82.5 85 78 93 70 98.5C61 104.5 48.5 105 41.5 99.5C36 95 36.5 89 41 84Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><path d="M36.0 57.0Q34.5 62.8 35.5 62.9Q36.5 63.0 37.5 62.9Q38.5 62.9 39.5 62.9Q40.5 62.9 41.3 62.9Q42.2 63.0 42.5 63.0Q42.8 63.0 43.2 63.2Q43.6 63.5 44.1 64.0Q44.5 64.5 44.8 65.0Q45.2 65.6 45.4 66.1Q45.5 66.6 45.6 66.9Q45.6 67.1 45.6 67.2Q45.5 67.3 45.2 67.8Q44.8 68.3 44.2 69.0Q43.6 69.7 42.8 70.5Q42.1 71.4 41.2 72.3Q40.4 73.3 39.9 73.8Q39.4 74.4 38.7 75.0Q38.0 75.7 37.2 76.5Q36.5 77.4 35.7 78.6Q34.9 79.8 34.5 81.6Q34.0 83.4 34.3 85.4Q34.5 87.5 35.0 89.0Q35.5 90.6 36.0 92.0Q36.5 93.4 36.9 94.4Q37.3 95.5 37.3 95.8Q37.2 96.1 45.0 91.5Q52.8 86.9 51.9 86.1Q51.0 85.2 50.2 84.6Q49.3 84.0 48.5 83.4Q47.7 82.8 47.1 82.5Q46.5 82.1 46.2 82.4Q46.0 82.6 45.7 82.9Q45.5 83.1 45.4 82.8Q45.3 82.5 45.5 81.9Q45.7 81.3 46.1 80.5Q46.5 79.7 47.1 78.7Q47.6 77.7 47.9 77.1Q48.3 76.5 48.9 75.7Q49.5 74.9 50.2 74.0Q51.0 73.1 51.7 72.0Q52.4 70.9 52.9 69.4Q53.4 67.9 53.3 66.5Q53.3 65.1 52.9 63.8Q52.5 62.5 52.0 61.3Q51.4 60.1 50.7 59.1Q50.0 58.0 49.1 57.0Q48.2 56.0 46.8 55.1Q45.4 54.2 44.1 53.7Q42.8 53.1 41.5 52.6Q40.2 52.2 39.2 51.9Q38.2 51.6 37.9 51.4Q37.5 51.2 36.0 57.0Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><path d="M37 87C38.5 82 44 79.5 51 79C58 83 58 96 51 101C43 101.5 36.3 95 37 87Z"/><path d="M37.5 49.5C43.5 49.5 47.5 54 47 59.5C46.5 65 41.5 68 36.5 67C31 66 28.5 60.5 29.5 56C30.5 52 33.5 49.5 37.5 49.5Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><g color="${GOLD}"><path style="stroke-width:1.6" fill="currentColor" d="M30.5 55.5C23 54.5 16.5 58 15.5 64.5C15.2 68 17.5 70.5 20.5 72.5C20.5 68 23.5 65.5 31.5 65.5Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/></g><g color="${FACE}"><path d="M15.7 63.5C15 67.5 17 70.5 20.5 72.5C20.5 70 21.5 68 23.5 66.8Z"/></g><g color="${FACE}"><path d="M28.5 55.5H46.5V57.5C46 62 43 64 40 64C37 64 35.7 62 35 59.5C34.5 62 33 63.5 31 63.5C29 63.5 28 61 28 58.5Z"/><path style="stroke-width:1.8" d="M46 56.5L48 55.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path style="stroke-width:1.6" d="M66.5 83.5C71 84 75 83 78.5 81M67.5 89C71 89 74 88 76.5 86.5" opacity="0.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(57 90.5) scale(0.4666666666666667)">${pip('court')}</g></g><path d="M38 58L41.5 61.5M41.5 57.5L43.5 59.5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/><g transform="translate(39.5 52.5) rotate(6) scale(0.66)" color="${GOLD}"><path d="M0-20.5C2.5-16 6-13.5 6-7H-6C-6-13.5-2.5-16 0-20.5ZM-10.5-14.5C-8-12-6.8-10-6.7-6L-11.5-4C-12.3-8.5-12-11.5-10.5-14.5ZM10.5-14.5C8-12 6.8-10 6.7-6L11.5-4C12.3-8.5 12-11.5 10.5-14.5Z"/><path d="M-16 1.5C-13-6-7-8.5 0-8.5S13-6 16 1.5C11-2.5 5.5-4 0-4S-11-2.5-16 1.5Z"/><circle cx="-15.5" cy="-6" r="1.7"/><circle cx="15.5" cy="-6" r="1.7"/><circle cx="0" cy="-12.2" r="2" color="${FACE}"/></g>`;

/** What's on the king. pip: gives the suit's symbol for a place on the card. */
const KING = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M10.2-12.4l8.5-9.6l3.9 0l-7.7 8.4l5.2 13.6l-7.5 0l-3.1-9.7l-2 9.7l-7.5 0l4.7-22l7.5 0z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path d="M12 104H26V117C26 118.5 25 119.5 23.5 119.5H14.5C13 119.5 12 118.5 12 117ZM62 104H76V117C76 118.5 75 119.5 73.5 119.5H64.5C63 119.5 62 118.5 62 117Z" opacity="0.5"/><path d="M27.5 58H60.5C63 58 64.5 59 65.5 61.5L72 77.5H16L22.5 61.5C23.5 59 25 58 27.5 58Z"/><g color="${FACE}"><path d="M28.5 61.5H59.5C61 61.5 62 62.3 62.5 63.5L67 75.5H21L25.5 63.5C26 62.3 27 61.5 28.5 61.5Z"/></g><path d="M30.5 61.5H38L30 75.5H22.5ZM42 61.5H45L37 75.5H34Z" opacity="0.5"/><path d="M9.5 72.5H15C16 72.5 16.5 74 16.5 75.5L18 77H70L71.5 75.5C71.5 74 72 72.5 73 72.5H78.5C80 72.5 80 74 79.5 75L76.5 78.5C81 81.5 83 86 83 92V108C83 110.5 81.5 112 79 112H9C6.5 112 5 110.5 5 108V92C5 86 7 81.5 11.5 78.5L8.5 75C8 74 8 72.5 9.5 72.5Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><g color="${FACE}"><path d="M9.5 88.5L28.5 90.5C30 91 30.5 92 30 93.5C28.5 97.5 24 99 18.5 98.5C12.5 98 9 94.5 9.5 88.5Z"/><path d="M10 83.5L27 86.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g transform="matrix(-1 0 0 1 88 0)"><path d="M9.5 88.5L28.5 90.5C30 91 30.5 92 30 93.5C28.5 97.5 24 99 18.5 98.5C12.5 98 9 94.5 9.5 88.5Z"/><path d="M10 83.5L27 86.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><path d="M24 102.5H64L61 109H27Z"/><path style="stroke-width:1.5" d="M20 81.5H68" opacity="0.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(44 91.5) scale(0.4666666666666667)">${pip('court')}</g></g><g color="${GOLD}"><path d="M14.5 92.5h9M64.5 92.5h9" fill="none" stroke="currentColor" stroke-width="4.2" stroke-linecap="round"/></g><path d="M31.5 102.5L32.5 106L35 102.5ZM39.5 102.5L41 106L42.5 102.5ZM45.5 102.5L47 106L48.5 102.5ZM53 102.5L55.5 106L56.5 102.5Z"/><g transform="translate(44 59.5) rotate(0) scale(0.96)" color="${GOLD}"><path d="M-14 0L-17-13.5L-8.5-7L0-17L8.5-7L17-13.5L14 0C5 2.5-5 2.5-14 0Z"/><circle cx="-17.5" cy="-15" r="2.2"/><circle cx="17.5" cy="-15" r="2.2"/><circle cx="0" cy="-19" r="2.5"/></g>`;

/** What's on the back. n: the start of its ids. It looks the same upside down. */
const BACK = (n) =>
  `<defs><clipPath id="${n}-in"><rect x="5" y="5" width="78" height="118" rx="4"/></clipPath><linearGradient id="${n}-dusk" gradientUnits="userSpaceOnUse" x1="0" y1="14" x2="0" y2="114"><stop stop-color="#1a0538"/><stop offset=".5" stop-color="#8a1a86"/><stop offset="1" stop-color="#1a0538"/></linearGradient><linearGradient id="${n}-sun" gradientUnits="userSpaceOnUse" x1="0" y1="-23" x2="0" y2="23"><stop stop-color="#ff4fa0"/><stop offset=".5" stop-color="#ffd23f"/><stop offset="1" stop-color="#ff4fa0"/></linearGradient><radialGradient id="${n}-halo"><stop offset=".6" stop-color="#ff5fb0" stop-opacity=".6"/><stop offset="1" stop-color="#ff5fb0" stop-opacity="0"/></radialGradient></defs><rect width="88" height="128" fill="#1d0a3d"/><g clip-path="url(#${n}-in)"><rect x="5" y="5" width="78" height="118" fill="#1a0538"/><rect x="5" y="22" width="78" height="84" fill="url(#${n}-dusk)"/><g id="${n}-grid"><path d="M20 64L-124 126M23 64L-103 126M26 64L-82 126M29 64L-61 126M32 64L-40 126M35 64L-19 126M38 64L2 126M41 64L23 126M44 64L44 126M47 64L65 126M50 64L86 126M53 64L107 126M56 64L128 126M59 64L149 126M62 64L170 126M65 64L191 126M68 64L212 126M0 66H88M0 69H88M0 73.5H88M0 79.5H88M0 87.5H88M0 98H88M0 111H88" fill="none" stroke="#ff3fd8" stroke-width=".9" opacity=".85"/></g><use href="#${n}-grid" transform="rotate(180 44 64)"/><circle cx="44" cy="64" r="32" fill="url(#${n}-halo)"/><path transform="translate(44 64)" d="M22.7 -3.5L22.9 -2.4L23.0 -0.0L22.9 2.4L22.7 3.5L-22.7 3.5L-22.9 2.4L-23.0 0.0L-22.9 -2.4L-22.7 -3.5ZM22.5 4.9L21.9 7.1L21.4 8.3L-21.4 8.3L-21.9 7.1L-22.5 4.9ZM21.4 -8.3L21.9 -7.1L22.5 -4.9L-22.5 -4.9L-21.9 -7.1L-21.4 -8.3ZM20.6 10.2L19.9 11.5L18.9 13.0L-18.9 13.0L-19.9 11.5L-20.6 10.2ZM18.9 -13.0L19.9 -11.5L20.6 -10.2L-20.6 -10.2L-19.9 -11.5L-18.9 -13.0ZM17.0 15.5L15.4 17.1L14.8 17.6L-14.8 17.6L-15.4 17.1L-17.0 15.5ZM14.8 -17.6L15.4 -17.1L17.0 -15.5L-17.0 -15.5L-15.4 -17.1L-14.8 -17.6ZM10.2 20.6L9.4 21.0L7.1 21.9L4.8 22.5L2.4 22.9L0.0 23.0L-2.4 22.9L-4.8 22.5L-7.1 21.9L-9.4 21.0L-10.2 20.6ZM0.0 -23.0L2.4 -22.9L4.8 -22.5L7.1 -21.9L9.4 -21.0L10.2 -20.6L-10.2 -20.6L-9.4 -21.0L-7.1 -21.9L-4.8 -22.5L-2.4 -22.9Z" fill="url(#${n}-sun)"/><path d="M5 64H83" stroke="#36e8ff" stroke-width="1.3"/><path d="M5 64H83" stroke="#36e8ff" stroke-width="4" opacity=".25"/><g id="${n}-edge"><path d="M5 5H83V13.5H5Z" fill="#2c0a5c"/><path d="M5 11.5l3-4l3 4l3-4l3 4l3-4l3 4l3-4l3 4l3-4l3 4l3-4l3 4l3-4l3 4l3-4l3 4l3-4l3 4l3-4l3 4l3-4l3 4l3-4l3 4l3-4l3 4" fill="none" stroke="#36e8ff" stroke-width="1.7" stroke-linejoin="round"/><path d="M5 14H83M5 5.5H83" stroke="#ff3fd8" stroke-width="1.6"/></g><use href="#${n}-edge" transform="rotate(180 44 64)"/></g>${LINE}`;
