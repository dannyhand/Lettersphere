/*! Dusk's cards, from Atmospheric Solitaire (https://atmosolitaire.com)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/AtmosphericSolitaire
 *  The letters are drawn from the font Federo (SIL Open Font License). */
//
// Dusk: the observatory on its hill, with the village below, under stars that have left their
// trails. The court is a street lamp, a telescope and the observatory, the moon and a star are cut
// out of the suits, and the stars go around the aces.
//
// To use them in a project of your own, copy this file: it needs nothing else. Each function gives
// an SVG, as text, for a height in pixels:
//
//   <div id="hand"></div>
//   <script type="module">
//     import { back, ace, jack, queen, king } from './dusk-cards.js';
//     document.getElementById('hand').innerHTML = back(200) + queen(200, 'hearts');
//   </script>
//
// The suits are 'diamonds', 'hearts', 'spades' and 'clubs'. (Open the page from a web server:
// browsers don't load modules from a file.)
//
// Made by tools/export-cards.mjs in Atmospheric Solitaire. Change the deck there, not this file.

const FACE = '#28314d'; // the card, and what's cut out of the drawings
const EDGE = '#7f97d0'; // the line around it
const GOLD = '#ffcf5c'; // hats, crowns and other treasures
const COLOURS = { diamonds: '#ff968a', hearts: '#ff968a', spades: '#eef2fc', clubs: '#eef2fc' };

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
  const n = `dusk-card-${++cards}`;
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
    `<path fill-rule="evenodd" d="M-2-14Q0-16.4 2-14L11.4-2Q12.9 0 11.4 2L2 14Q0 16.4-2 14L-11.4 2Q-12.9 0-11.4-2ZM-0.7 -4.2L-2.4 -3.9L-3.9 -3.1L-5.1 -1.8L-5.8 -0.2L-5.9 1.6L-5.4 3.3L-4.4 4.7L-3.0 5.7L-1.3 6.2L0.5 6.1L2.1 5.4L3.4 4.2L4.2 2.7L4.5 1.0L4.5 0.9L3.9 1.6L3.1 2.1L2.3 2.4L1.3 2.5L0.4 2.4L-0.4 2.0L-1.1 1.4L-1.7 0.7L-2.1 -0.1L-2.2 -1.0L-2.1 -2.0L-1.8 -2.8L-1.3 -3.6L-0.6 -4.2ZM1.9 -3.5 L2.5 -2.1 L4.0 -2.0 L2.8 -1.0 L3.2 0.5 L1.9 -0.4 L0.6 0.5 L1.0 -1.0 L-0.2 -2.0 L1.3 -2.1 Z"/>`,
    `<path fill-rule="evenodd" d="M0 14.6C-2.6 14.6-14.6 5.4-14.6-4.4C-14.6-10-10.9-13.6-7-13.6C-3.8-13.6-1.3-11.9 0-9.3C1.3-11.9 3.8-13.6 7-13.6C10.9-13.6 14.6-10 14.6-4.4C14.6 5.4 2.6 14.6 0 14.6ZM-0.7 -7.4L-2.7 -7.1L-4.6 -6.0L-5.9 -4.5L-6.7 -2.6L-6.9 -0.5L-6.3 1.5L-5.1 3.2L-3.4 4.4L-1.4 5.0L0.7 4.8L2.6 4.0L4.1 2.7L5.2 0.8L5.5 -1.2L5.5 -1.3L4.8 -0.5L3.9 0.1L2.8 0.5L1.7 0.6L0.7 0.4L-0.3 -0.0L-1.2 -0.7L-1.9 -1.6L-2.3 -2.6L-2.5 -3.6L-2.4 -4.7L-2.0 -5.8L-1.4 -6.7L-0.6 -7.4ZM2.4 -6.5 L3.1 -4.8 L4.9 -4.7 L3.5 -3.6 L3.9 -1.8 L2.4 -2.8 L0.9 -1.8 L1.3 -3.6 L-0.1 -4.7 L1.7 -4.8 Z"/>`,
    `<path fill-rule="evenodd" d="M0-15.2C1.5-15.2 2.3-13.4 3.4-12C6.6-7.9 14.2-3.4 14.2 3.9C14.2 8.7 10.8 11 7.5 11C5.2 11 3.2 10 2 8.4C2.2 10.5 3.3 12 4.7 12.9C5.9 13.7 5.3 15 4 15H-4C-5.3 15-5.9 13.7-4.7 12.9C-3.3 12-2.2 10.5-2 8.4C-3.2 10-5.2 11-7.5 11C-10.8 11-14.2 8.7-14.2 3.9C-14.2-3.4-6.6-7.9-3.4-12C-2.3-13.4-1.5-15.2 0-15.2ZM-0.7 -3.4L-2.7 -3.1L-4.4 -2.1L-5.8 -0.6L-6.5 1.3L-6.7 3.3L-6.1 5.2L-4.9 6.8L-3.3 8.0L-1.4 8.6L0.6 8.4L2.5 7.7L4.0 6.3L5.0 4.6L5.3 2.6L5.3 2.5L4.6 3.3L3.7 3.9L2.7 4.2L1.7 4.3L0.6 4.2L-0.4 3.7L-1.2 3.1L-1.8 2.3L-2.3 1.3L-2.4 0.2L-2.3 -0.8L-2.0 -1.8L-1.4 -2.7L-0.6 -3.4ZM2.3 -2.5 L2.9 -0.9 L4.7 -0.8 L3.3 0.3 L3.8 2.0 L2.3 1.1 L0.8 2.0 L1.3 0.3 L-0.1 -0.8 L1.7 -0.9 Z"/>`,
    `<path fill-rule="evenodd" d="M0-15.2C4-15.2 6.9-12 6.9-8.3C6.9-6.5 6.2-4.9 5.1-3.7C5.9-4 6.8-4.2 7.7-4.2C11.5-4.2 14.4-1.2 14.4 2.6C14.4 6.4 11.4 9.4 7.6 9.4C5.3 9.4 3.3 8.3 2.1 6.7C2.2 9.6 3.3 11.8 4.7 12.8C5.9 13.6 5.3 15 4 15H-4C-5.3 15-5.9 13.6-4.7 12.8C-3.3 11.8-2.2 9.6-2.1 6.7C-3.3 8.3-5.3 9.4-7.6 9.4C-11.4 9.4-14.4 6.4-14.4 2.6C-14.4-1.2-11.5-4.2-7.7-4.2C-6.8-4.2-5.9-4-5.1-3.7C-6.2-4.9-6.9-6.5-6.9-8.3C-6.9-12-4 -15.2 0-15.2ZM-0.5 -3.8L-2.2 -3.5L-3.6 -2.7L-4.7 -1.5L-5.4 0.1L-5.5 1.8L-5.0 3.4L-4.0 4.7L-2.7 5.7L-1.1 6.2L0.6 6.1L2.2 5.4L3.4 4.3L4.2 2.9L4.5 1.2L4.5 1.1L3.9 1.8L3.2 2.3L2.3 2.6L1.5 2.6L0.6 2.5L-0.2 2.2L-0.9 1.6L-1.5 0.9L-1.8 0.1L-1.9 -0.8L-1.9 -1.6L-1.6 -2.5L-1.1 -3.2L-0.4 -3.8ZM2.0 -3.1 L2.5 -1.7 L4.0 -1.6 L2.9 -0.7 L3.2 0.7 L2.0 -0.1 L0.8 0.7 L1.1 -0.7 L0.0 -1.6 L1.5 -1.7 Z"/>`,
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
  `<g stroke="currentColor" stroke-width="1.1" transform="translate(6 28.5)"><path transform="translate(0 0)" d="M19.6 0l-3.4-0l-1.2-2.9l-12 0l-1.2 2.9l-1.8 0l8.1-19.2l-1.2-2.8l3.5 0zM3.6-4.3l10.8 0l-5.4-12.8z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><g transform="translate(44 79)"><path opacity=".5" style="stroke-width:1.3" d="M3.6 -25.7A26 26 0 0 1 25.0 -7.2M20.5 16.0A26 26 0 0 1 1.8 25.9M-14.5 21.6A26 26 0 0 1 -22.5 -13.0M23.2 -18.2A29.5 29.5 0 0 1 26.5 12.9M11.1 27.4A29.5 29.5 0 0 1 -23.2 18.2M-28.9 -6.1A29.5 29.5 0 0 1 6.1 -28.9M11.3 -31.0A33 33 0 0 1 31.0 -11.3M31.0 11.3A33 33 0 0 1 16.5 28.6M-4.6 32.7A33 33 0 0 1 -32.7 4.6M-28.6 -16.5A33 33 0 0 1 -10.2 -31.4M35.2 -8.8A36.3 36.3 0 0 1 34.9 10.0M12.4 34.1A36.3 36.3 0 0 1 -2.5 36.2M-36.3 0.0A36.3 36.3 0 0 1 -32.6 -15.9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path opacity=".9" style="stroke-width:2.5" d="M25.0 -7.2h.01M1.8 25.9h.01M-22.5 -13.0h.01M26.5 12.9h.01M-23.2 18.2h.01M6.1 -28.9h.01M31.0 -11.3h.01M16.5 28.6h.01M-32.7 4.6h.01M-10.2 -31.4h.01M34.9 10.0h.01M-2.5 36.2h.01M-32.6 -15.9h.01" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="translate(44 79) scale(1.3333333333333333)">${pip('middle')}</g>`;

/** What's on the jack. pip: gives the suit's symbol for a place on the card. */
const JACK = (pip) =>
  `<g stroke="currentColor" stroke-width="1.1" transform="translate(6 28.5)"><path transform="translate(0 0)" d="M4.8-20.8l-4.4 0l0-1.2l7.6 0l0 15.4q0 1.9-.5 3.2q-.5 1.4-1.6 2.4q-1 .9-2.6 1.5q-1.5 .7-3.5 1l-.5-1.1q.9-.2 1.8-.5q1-.3 1.8-.8q.7-.5 1.3-1.2q.5-.7 .6-1.6z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><g color="${GOLD}"><path d="M15 64L7.5 59.5M13.5 74.5L4.5 73.5M16 85L8.5 89.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><g transform="matrix(-1 0 0 1 88 0)"><path d="M15 64L7.5 59.5M13.5 74.5L4.5 73.5M16 85L8.5 89.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></g></g><path d="M41 92H47V112H41Z"/><path d="M33 119.5V116C36.5 116 39.5 113.5 40 110H48C48.5 113.5 51.5 116 55 116V119.5Z"/><path d="M33 97.5H55V100.5H33Z"/><circle cx="32.5" cy="99" r="2.5"/><g transform="matrix(-1 0 0 1 88 0)"><circle cx="32.5" cy="99" r="2.5"/></g><path d="M22.5 62H65.5L57.5 94H30.5Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><path d="M17.5 63.5C22 57 32 52.5 44 52.5S66 57 70.5 63.5Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><g color="${FACE}"><path style="stroke-width:1.5" d="M27 66.5L33.3 91H54.7L61 66.5Z" opacity="0.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="37" cy="71.5" r="3.1"/><g transform="matrix(-1 0 0 1 88 0)"><circle cx="37" cy="71.5" r="3.1"/></g><path style="stroke-width:1.8" d="M40 76Q44 79.5 48 76" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(44 84.7) scale(0.3333333333333333)">${pip('court')}</g></g><circle cx="38" cy="70.5" r="1.1"/><circle cx="52" cy="70.5" r="1.1"/><g transform="translate(44 56.2) rotate(-3) scale(0.78)" color="${GOLD}"><path d="M5-9C8-17 16-23 26-23C25-15 18-8 9-5Z" opacity="0.5"/><path d="M-15 .5C-19-5-14-12.5-4-13C7-13.5 15-9 16-3C16.3 0 14 1 10 .8C2 .4-7-.6-15 .5Z"/></g>`;

/** What's on the queen. pip: gives the suit's symbol for a place on the card. */
const QUEEN = (pip) =>
  `<g stroke="currentColor" stroke-width="1.1" transform="translate(6 28.5)"><path transform="translate(0 0)" d="M12.3-1.6q-1.5 0-3-.4q-1.4-.3-2.7-1q-1.2-.7-2.2-1.7q-1.1-.9-1.8-2.1q-.7-1.1-1.1-2.5q-.4-1.3-.4-2.8q0-1.4 .4-2.7q.4-1.4 1.1-2.5q.7-1.2 1.8-2.1q1-1 2.2-1.7q1.3-.6 2.7-1q1.5-.4 3-.4q1.5 0 3 .4q1.4 .3 2.6 1q1.3 .7 2.3 1.7q1 .9 1.8 2.1q.7 1.1 1.1 2.5q.4 1.3 .4 2.7q0 1.5-.4 2.8q-.4 1.3-1.1 2.5q-.7 1.1-1.7 2.1q-1 .9-2.3 1.6l0 .1q.8 0 1.5 .3q.8 .2 1.5 .5q.8 .3 1.5 .7q.8 .4 1.6 .8q.5 .2 .9 .2q.5 .1 .8 .1q.3 0 .6-.1q.3 0 .8-.2l.4 .7q-.3 .3-.7 .6q-.3 .3-.8 .5q-.4 .2-1 .3q-.6 .1-1.3 .1q-.8 0-1.6-.3q-.9-.3-1.7-.8q-.9-.4-1.8-.9q-.9-.5-1.8-.9q-.4-.2-1-.3q-.6-.1-1.2-.1q-.6 .1-1.2 .1q-.6 .1-1.2 .1zM12.3-2.9q1.9 0 3.4-.7q1.5-.7 2.5-2q1-1.2 1.5-2.9q.5-1.6 .5-3.6q0-1.9-.5-3.6q-.5-1.6-1.5-2.9q-1-1.2-2.5-1.9q-1.5-.7-3.4-.7q-2 0-3.4 .7q-1.5 .7-2.5 1.9q-1 1.3-1.5 2.9q-.5 1.7-.5 3.6q0 2 .5 3.6q.5 1.7 1.5 2.9q1 1.3 2.5 2q1.5 .7 3.4 .7z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><g color="${GOLD}"><path fill="currentColor" d="M77.0 41.5 L77.9 45.1 L81.5 46.0 L77.9 46.9 L77.0 50.5 L76.1 46.9 L72.5 46.0 L76.1 45.1 ZM79.0 86.5 L79.7 89.3 L82.5 90.0 L79.7 90.7 L79.0 93.5 L78.3 90.7 L75.5 90.0 L78.3 89.3 ZM10.0 62.0 L10.8 65.2 L14.0 66.0 L10.8 66.8 L10.0 70.0 L9.2 66.8 L6.0 66.0 L9.2 65.2 Z"/></g><path opacity="0.5" d="M43 90L64 119.5H22Z"/><path style="stroke-width:3.2" d="M43 90L23.5 118M43 90L62.5 118" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(43 109.5) scale(0.48333333333333334)">${pip('court')}</g><g transform="translate(43 78) rotate(-27)"><path d="M-42-6.5H-37V6.5H-42Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><path d="M-38-5H-27V5H-38Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><path d="M-29-9.5H28V9.5H-29Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><path d="M26-12.5H33C34-12.5 34.5-12 34.5-11V11C34.5 12 34 12.5 33 12.5H26Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><g color="${FACE}"><path style="stroke-width:1.5" d="M-23-9V9M-19.5-9V9M29.5-12V12" opacity="0.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path style="stroke-width:2.2" d="M-10-2Q-5.5 2.5-1-2M10-2Q14.5 2.5 19-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path style="stroke-width:1.4" d="M-9.7-1.5L-11.9 .2M-7.5 .4L-8.7 2.7M18.7-1.5L20.9 .2M16.5 .4L17.7 2.7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path style="stroke-width:1.7" d="M1.5 4Q4.5 6.3 7.5 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="translate(4 -7.5) rotate(0) scale(0.84)" color="${GOLD}"><path d="M0-20.5C2.5-16 6-13.5 6-7H-6C-6-13.5-2.5-16 0-20.5ZM-10.5-14.5C-8-12-6.8-10-6.7-6L-11.5-4C-12.3-8.5-12-11.5-10.5-14.5ZM10.5-14.5C8-12 6.8-10 6.7-6L11.5-4C12.3-8.5 12-11.5 10.5-14.5Z"/><path d="M-16 1.5C-13-6-7-8.5 0-8.5S13-6 16 1.5C11-2.5 5.5-4 0-4S-11-2.5-16 1.5Z"/><circle cx="-15.5" cy="-6" r="1.7"/><circle cx="15.5" cy="-6" r="1.7"/><circle cx="0" cy="-12.2" r="2" color="${FACE}"/></g></g><circle cx="43" cy="91" r="4.5" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/>`;

/** What's on the king. pip: gives the suit's symbol for a place on the card. */
const KING = (pip) =>
  `<g stroke="currentColor" stroke-width="1.1" transform="translate(6 28.5)"><path transform="translate(0 0)" d="M6-14l9.1-8l2.3 0l-8.2 7.2l9.5 14.8l-3.8 0l-8.1-12.7l-.8 .7l0 12l-3.2 0l0-22l3.2 0z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path d="M4 119.5C13 111.5 27 109 44 109S75 111.5 84 119.5Z" opacity="0.5"/><path d="M24.5 74L10.5 55L17 50.2L32 68.5Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><path d="M8 56.5L18.5 48.7L20.5 51.4L10 59.2Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><path d="M19 88H69V112C69 113.5 68 114.5 66.5 114.5H21.5C20 114.5 19 113.5 19 112Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><path d="M44 57C59 57 71 69 71 84.5H17C17 69 29 57 44 57Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><path d="M15.5 84H72.5C73.5 84 74 84.5 74 85.5V89C74 90 73.5 90.5 72.5 90.5H15.5C14.5 90.5 14 90 14 89V85.5C14 84.5 14.5 84 15.5 84Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><g color="${FACE}"><circle cx="35" cy="71.5" r="4.2"/><circle cx="53" cy="71.5" r="4.2"/><path d="M44 80.3C41 76.7 33.5 77 28.5 82.5C34 86 41 85.5 44 82.9C47 85.5 54 86 59.5 82.5C54.5 77 47 76.7 44 80.3Z"/><path d="M35.5 114.5V103C35.5 97.8 39.3 94.5 44 94.5S52.5 97.8 52.5 103V114.5Z"/><path d="M23.5 97H30V104H23.5Z"/><g transform="matrix(-1 0 0 1 88 0)"><path d="M23.5 97H30V104H23.5Z"/></g></g><circle cx="35.8" cy="72" r="2.2"/><circle cx="52.2" cy="72" r="2.2"/><g transform="translate(44 105.5) scale(0.4)">${pip('court')}</g><g transform="translate(44 59.5) rotate(0) scale(0.94)" color="${GOLD}"><path d="M-14 0L-17-13.5L-8.5-7L0-17L8.5-7L17-13.5L14 0C5 2.5-5 2.5-14 0Z"/><circle cx="-17.5" cy="-15" r="2.2"/><circle cx="17.5" cy="-15" r="2.2"/><circle cx="0" cy="-19" r="2.5"/></g>`;

/** What's on the back. n: the start of its ids. It looks the same upside down. */
const BACK = (n) =>
  `<defs><clipPath id="${n}-in"><rect x="5" y="5" width="78" height="118" rx="4"/></clipPath><linearGradient id="${n}-sky" gradientUnits="userSpaceOnUse" x1="0" y1="64" x2="0" y2="104"><stop stop-color="#2b3a72"/><stop offset=".5" stop-color="#66589a"/><stop offset="1" stop-color="#f2a673"/></linearGradient></defs><rect width="88" height="128" fill="#28314d"/><g clip-path="url(#${n}-in)"><rect x="5" y="5" width="78" height="118" fill="#27325a"/><g id="${n}-evening"><rect x="3" y="64" width="82" height="62" fill="url(#${n}-sky)"/></g><use href="#${n}-evening" transform="rotate(180 44 64)"/><g id="${n}-trails"><g transform="translate(44 64)" fill="none" stroke-linecap="round"><path d="M3.1 -8.5A9 9 0 0 1 6.9 5.8M12.3 -2.2A12.5 12.5 0 0 1 2.2 12.3M-5.5 -15.0A16 16 0 0 1 16.0 -0.6M16.9 -9.8A19.5 19.5 0 0 1 1.4 19.5M2.4 -22.9A23 23 0 0 1 23.0 0.8M26.5 -0.9A26.5 26.5 0 0 1 0.0 26.5M15.0 -26.0A30 30 0 0 1 26.5 14.1M31.9 -11.6A34 34 0 0 1 17.0 29.4M13.0 -35.7A38 38 0 0 1 36.5 -10.5" stroke="#a9c0ff" stroke-width=".9" opacity=".65"/><path d="M6.9 5.8h.01M2.2 12.3h.01M16.0 -0.6h.01M1.4 19.5h.01M23.0 0.8h.01M0.0 26.5h.01M26.5 14.1h.01M17.0 29.4h.01M36.5 -10.5h.01" stroke="#fff" stroke-width="1.7"/></g></g><use href="#${n}-trails" transform="rotate(180 44 64)"/><g transform="translate(44 64)"><circle r="5.5" fill="#ffcf5c" opacity=".25"/><path d="M0.0 -5.5L0.8 -1.8L3.9 -3.9L1.8 -0.8L5.5 -0.0L1.8 0.8L3.9 3.9L0.8 1.8L0.0 5.5L-0.8 1.8L-3.9 3.9L-1.8 0.8L-5.5 0.0L-1.8 -0.8L-3.9 -3.9L-0.8 -1.8Z" fill="#ffe39a"/></g><g id="${n}-hill"><path d="M3 104C14 95 24 97 34 101C48 92 66 88 85 101V126H3Z" fill="#7a5a86" opacity=".7"/><path d="M3 111C16 106 26 99 40 97.5C52 97 64 104 85 112V126H3Z" fill="#26304f"/><path d="M43 97.5C46 103 38 107 45 113" fill="none" stroke="#4a5884" stroke-width="1.8" stroke-linecap="round"/><path d="M28.5 90L22 81L25 78.8L31.5 87Z" fill="#8fa2cc"/><path d="M28 97.5V91H50V97.5Z" fill="#aab9dd"/><path d="M29 91C29 84.5 33.5 80.5 39 80.5S49 84.5 49 91Z" fill="#dfe7f8"/><path d="M39 80.5C44.5 80.5 49 84.5 49 91H43C43 86.5 41.5 83 39 80.5Z" fill="#b4c3e6"/><path d="M34 81.7C31 84 30.3 87.5 30.2 91H33.5C33.5 87.5 34.5 84 37 80.7Z" fill="#ffd676"/><path d="M27 90.3H51V91.8H27Z" fill="#8093bf"/><path d="M37.2 97.5V93.8H40.8V97.5ZM45 93.5H47.5V95.5H45Z" fill="#ffd676"/><path d="M56 103L59 93L62 103ZM61.5 105L65 94L68.5 105ZM13 108L16 98.5L19 108ZM18.5 105.5L21 97L23.5 105.5Z" fill="#182140"/><path d="M3 113C20 109.5 34 113 48 112C62 111 74 113 85 111V126H3Z" fill="#1d2542"/><path d="M7 118V113H6L11 109.8L16 113H15V118Z" fill="#141b33"/><path d="M8.2 114.8h2v2.6h-2zM11.8 114.8h2v2.6h-2z" fill="#ffcf5c"/><path d="M19.5 117V112.5H18.5L23 109.7L27.5 112.5H26.5V117Z" fill="#141b33"/><path d="M22 114.3h2v2.6h-2z" fill="#ffcf5c"/><path d="M30 118.5V113.5H29L34.5 109.9L40 113.5H39V118.5Z" fill="#141b33"/><path d="M31.5 115.3h2v2.6h-2zM35.5 115.3h2v2.6h-2z" fill="#ffcf5c"/><path d="M43 117V112.5H42L46.5 109.7L51 112.5H50V117Z" fill="#141b33"/><path d="M45.5 114.3h2v2.6h-2z" fill="#ffcf5c"/><path d="M53 118.5V113.5H52L57.5 109.9L63 113.5H62V118.5Z" fill="#141b33"/><path d="M54.5 115.3h2v2.6h-2zM58.5 115.3h2v2.6h-2z" fill="#ffcf5c"/><path d="M66 117.5V113H65L69.5 110.2L74 113H73V117.5Z" fill="#141b33"/><path d="M68.5 114.8h2v2.6h-2z" fill="#ffcf5c"/><path d="M76 118.5V113.5H75L80 110.3L85 113.5H84V118.5Z" fill="#141b33"/><path d="M77.2 115.3h2v2.6h-2zM80.8 115.3h2v2.6h-2z" fill="#ffcf5c"/><path d="M3 119H85V126H3Z" fill="#141b33"/><path d="M12 121.5h.1M25 121h.1M37 121.7h.1M50 121h.1M61 121.7h.1M73 121h.1" stroke="#ffcf5c" stroke-width="1.3" stroke-linecap="round"/></g><use href="#${n}-hill" transform="rotate(180 44 64)"/></g>${LINE}`;
