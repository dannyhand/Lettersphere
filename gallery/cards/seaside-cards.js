/*! Seaside's cards, from Atmospheric Solitaire (https://atmosolitaire.com)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/AtmosphericSolitaire
 *  The letters are drawn from the font Fredoka (SIL Open Font License). */
//
// Seaside: twin scallop shells with a pearl, in a frame of rope. The court is a crab, a starfish
// and a pelican.
//
// To use them in a project of your own, copy this file: it needs nothing else. Each function gives
// an SVG, as text, for a height in pixels:
//
//   <div id="hand"></div>
//   <script type="module">
//     import { back, ace, jack, queen, king } from './seaside-cards.js';
//     document.getElementById('hand').innerHTML = back(200) + queen(200, 'hearts');
//   </script>
//
// The suits are 'diamonds', 'hearts', 'spades' and 'clubs'. (Open the page from a web server:
// browsers don't load modules from a file.)
//
// Made by tools/export-cards.mjs in Atmospheric Solitaire. Change the deck there, not this file.

const FACE = '#fffdf8'; // the card, and what's cut out of the drawings
const EDGE = '#d3d5d3'; // the line around it
const GOLD = '#e8a02e'; // hats, crowns and other treasures
const COLOURS = { diamonds: '#cf3527', hearts: '#cf3527', spades: '#24363d', clubs: '#24363d' };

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
  const n = `seaside-card-${++cards}`;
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
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M21.6-3q.4 .7 .4 1.3q.1 .5-.3 1q-.4 .4-1.2 .8q-1.2 .6-1.9 .4q-.7-.3-1.3-1.5l-6.2-12.9l-6.1 12.9q-.6 1.2-1.3 1.4q-.7 .3-1.9-.3q-.9-.4-1.2-.8q-.4-.5-.3-1q0-.6 .4-1.4l8.3-17.2q.3-.6 .9-1q.6-.4 1.3-.4q.4 0 .8 .2q.4 .2 .8 .5q.3 .3 .5 .7zM5.8-4.8l2-4.1l6.7 0l1.9 4.1z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><g transform="translate(44 79)"><path style="stroke-width:1.5" opacity=".5" d="M0.0 -29.5A4.6 4.6 0 0 1 9.1 -28.1A4.6 4.6 0 0 1 17.3 -23.9A4.6 4.6 0 0 1 23.9 -17.3A4.6 4.6 0 0 1 28.1 -9.1A4.6 4.6 0 0 1 29.5 -0.0A4.6 4.6 0 0 1 28.1 9.1A4.6 4.6 0 0 1 23.9 17.3A4.6 4.6 0 0 1 17.3 23.9A4.6 4.6 0 0 1 9.1 28.1A4.6 4.6 0 0 1 0.0 29.5A4.6 4.6 0 0 1 -9.1 28.1A4.6 4.6 0 0 1 -17.3 23.9A4.6 4.6 0 0 1 -23.9 17.3A4.6 4.6 0 0 1 -28.1 9.1A4.6 4.6 0 0 1 -29.5 0.0A4.6 4.6 0 0 1 -28.1 -9.1A4.6 4.6 0 0 1 -23.9 -17.3A4.6 4.6 0 0 1 -17.3 -23.9A4.6 4.6 0 0 1 -9.1 -28.1A4.6 4.6 0 0 1 -0.0 -29.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle style="stroke-width:1.2" opacity=".3" r="27" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="translate(44 79) scale(1.3333333333333333)">${pip('middle')}</g>`;

/** What's on the jack. pip: gives the suit's symbol for a place on the card. */
const JACK = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M7.4 .5q-1.1 0-2.2-.3q-1-.3-1.7-.8q-.7-.4-1.2-.8q-.4-.4-.5-.5q-.4-.4-.7-.8q-.3-.4-.3-.9q0-.4 .2-.9q.2-.4 .7-.9q.4-.5 .9-.7q.4-.2 .8-.2q.6 0 1 .3q.4 .3 .9 .8q.2 .1 .5 .4q.3 .2 .7 .4q.5 .1 1.1 .1q.7 0 1.2-.2q.5-.2 .9-.7q.4-.5 .5-1.1q.2-.6 .2-1.3l0-11.4q0-.7 .2-1.3q.1-.6 .6-1q.5-.4 1.7-.4q1.1 0 1.6 .4q.5 .3 .6 .9q.1 .5 .1 1.1l0 11.9q0 1.7-.6 3.1q-.5 1.5-1.6 2.5q-1 1.1-2.5 1.7q-1.4 .6-3.1 .6z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><g><path style="stroke-width:5" d="M22 88C15 85 13.5 78 15 73" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M15.5 74C6 70 5 57 13.5 51.5C14 56 15.5 58.5 18.5 60C18.5 56.5 19.5 53.5 22.5 52C28 59.5 25.5 70 15.5 74Z"/><path style="stroke-width:3.6" d="M24 99L15.5 103.5M28.5 104L20.5 111.5M35 107L30.5 116" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="matrix(-1 0 0 1 88 0)"><path style="stroke-width:5" d="M22 88C15 85 13.5 78 15 73" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M15.5 74C6 70 5 57 13.5 51.5C14 56 15.5 58.5 18.5 60C18.5 56.5 19.5 53.5 22.5 52C28 59.5 25.5 70 15.5 74Z"/><path style="stroke-width:3.6" d="M24 99L15.5 103.5M28.5 104L20.5 111.5M35 107L30.5 116" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><path d="M19 89C19 75 31 68.5 44 68.5S69 75 69 89C69 101 57 108.5 44 108.5S19 101 19 89Z"/><g color="${FACE}"><circle cx="35" cy="80" r="3.6"/><circle cx="53" cy="80" r="3.6"/><path d="M39.5 85.5Q44 89 48.5 85.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(44 98.5) scale(0.4666666666666667)">${pip('court')}</g></g><circle cx="35.6" cy="80.4" r="1.7"/><circle cx="52.4" cy="80.4" r="1.7"/><g transform="translate(42 71) rotate(-5) scale(0.9)" color="${GOLD}"><path d="M5-9C8-17 16-23 26-23C25-15 18-8 9-5Z" opacity="0.5"/><path d="M-15 .5C-19-5-14-12.5-4-13C7-13.5 15-9 16-3C16.3 0 14 1 10 .8C2 .4-7-.6-15 .5Z"/></g>`;

/** What's on the queen. pip: gives the suit's symbol for a place on the card. */
const QUEEN = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M23-4.1q1.1 .7 1.3 1.4q.1 .7-.7 1.9q-.6 .8-1 1.1q-.5 .2-1 .1q-.6-.2-1.3-.7l-2.3-1.5q-1.4 1.1-3 1.8q-1.6 .6-3.5 .6q-2.2 0-4.2-.9q-2-.8-3.5-2.4q-1.5-1.5-2.4-3.5q-.8-2-.8-4.3q0-2.4 .8-4.4q.8-2.1 2.3-3.7q1.5-1.5 3.4-2.4q2-.9 4.2-.9q2.2 0 4.2 .9q2 .8 3.5 2.4q1.5 1.5 2.4 3.5q.8 2.1 .8 4.5q0 1.3-.3 2.6q-.3 1.3-.9 2.5zM11.4-4.2q1.2 0 2.3-.5q1.1-.5 2-1.4q.8-.8 1.3-2q.4-1.2 .4-2.6q0-1.3-.5-2.5q-.4-1.1-1.3-2q-.8-.9-1.9-1.4q-1.1-.5-2.3-.5q-1.2 0-2.3 .5q-1.1 .5-2 1.4q-.8 .9-1.3 2q-.5 1.2-.5 2.6q0 1.3 .5 2.5q.5 1.2 1.4 2q.8 .9 1.9 1.4q1.1 .5 2.3 .5z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path transform="translate(44 84)" d="M-5.1 -32.1Q0.0 -38.2 5.1 -32.1Q7.0 -14.9 9.3 -12.7Q12.0 -11.2 29.0 -14.8Q36.3 -11.8 32.1 -5.1Q16.3 2.0 15.0 4.9Q14.4 8.0 23.0 23.0Q22.4 30.9 14.8 29.0Q3.1 16.1 0.0 15.8Q-3.1 16.1 -14.8 29.0Q-22.4 30.9 -23.0 23.0Q-14.4 8.0 -15.0 4.9Q-16.3 2.0 -32.1 -5.1Q-36.3 -11.8 -29.0 -14.8Q-12.0 -11.2 -9.3 -12.7Q-7.0 -14.9 -5.1 -32.1Z"/><g color="${FACE}"><circle cx="38" cy="75.5" r="2.5"/><circle cx="50" cy="75.5" r="2.5"/><path style="stroke-width:1.8" d="M40 80.5Q44 84 48 80.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(44 93) scale(0.43333333333333335)">${pip('court')}</g><path d="M44 62h.1M22 77.5h.1M29 79.5h.1M66 77.5h.1M59 79.5h.1M31 102.5h.1M34 96.5h.1M57 102.5h.1M54 96.5h.1" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" opacity="0.5"/></g><g transform="translate(44 57) rotate(0) scale(0.8)" color="${GOLD}"><path d="M0-20.5C2.5-16 6-13.5 6-7H-6C-6-13.5-2.5-16 0-20.5ZM-10.5-14.5C-8-12-6.8-10-6.7-6L-11.5-4C-12.3-8.5-12-11.5-10.5-14.5ZM10.5-14.5C8-12 6.8-10 6.7-6L11.5-4C12.3-8.5 12-11.5 10.5-14.5Z"/><path d="M-16 1.5C-13-6-7-8.5 0-8.5S13-6 16 1.5C11-2.5 5.5-4 0-4S-11-2.5-16 1.5Z"/><circle cx="-15.5" cy="-6" r="1.7"/><circle cx="15.5" cy="-6" r="1.7"/><circle cx="0" cy="-12.2" r="2" color="${FACE}"/></g>`;

/** What's on the king. pip: gives the suit's symbol for a place on the card. */
const KING = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M3.9 .3q-1.1 0-1.6-.3q-.5-.4-.6-.9q-.1-.6-.1-1.2l0-17.2q0-.6 .1-1.2q.1-.5 .6-.9q.5-.3 1.7-.3q1.2 0 1.6 .4q.5 .3 .6 .8q.1 .6 .1 1.2l0 5.4l6.8-7q.6-.6 1.1-.9q.5-.2 1.1-.1q.5 .2 1.2 .8q1 1 1.1 1.7q0 .8-.9 1.7l-7.3 7l7.3 7q1 1 .9 1.7q0 .8-1.1 1.7q-.7 .6-1.3 .8q-.5 .2-1-.1q-.5-.3-1.1-.9l-6.8-7.1l0 5.5q0 .6-.1 1.2q-.1 .5-.6 .9q-.5 .3-1.7 .3z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path style="stroke-width:3" d="M52 106V116M62 106V116M47 116.5H53M57 116.5H63" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M38 84C44 76 50 78 56 77C68 76 76 86 77 100C72 99 71 101 69 104C64 109 50 110 43 105C35 100 33 91 38 84Z"/><path d="M38.5 90C32 80 36 72.5 41 67.5C44 64.5 42.5 61.5 42 58C42.5 50.5 57.5 50.5 57.5 60C57.5 69 50 72 51 84Z"/><path d="M43 66C41 82 27 88 16 76Z" opacity="0.5"/><path d="M44 57L13 73.5C13 75.5 14 76.5 16 76.5L46 66.5Z"/><g color="${FACE}"><circle cx="49.5" cy="59" r="2.1"/><g transform="translate(57 93) scale(0.5666666666666667)">${pip('court')}</g></g><g transform="translate(50.5 54.5) rotate(6) scale(0.78)" color="${GOLD}"><path d="M-14 0L-17-13.5L-8.5-7L0-17L8.5-7L17-13.5L14 0C5 2.5-5 2.5-14 0Z"/><circle cx="-17.5" cy="-15" r="2.2"/><circle cx="17.5" cy="-15" r="2.2"/><circle cx="0" cy="-19" r="2.5"/></g>`;

/** What's on the back. n: the start of its ids. It looks the same upside down. */
const BACK = (n) =>
  `<defs><clipPath id="${n}-in"><rect x="5" y="5" width="78" height="118" rx="4"/></clipPath><linearGradient id="${n}-sea" x2="0" y2="1"><stop stop-color="#1b9bb2"/><stop offset=".5" stop-color="#0c6f88"/><stop offset="1" stop-color="#1b9bb2"/></linearGradient><radialGradient id="${n}-shell" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="38"><stop offset=".15" stop-color="#f8bd98"/><stop offset=".6" stop-color="#ffe3c8"/><stop offset="1" stop-color="#fff6e8"/></radialGradient><radialGradient id="${n}-pearl"><stop stop-color="#fff"/><stop offset=".45" stop-color="#fbf1e4"/><stop offset=".8" stop-color="#ecdac5"/><stop offset="1" stop-color="#cdb49b"/></radialGradient></defs><rect width="88" height="128" fill="#fffdf8"/><g clip-path="url(#${n}-in)"><rect x="5" y="5" width="78" height="118" fill="url(#${n}-sea)"/><g id="${n}-half"><path d="M-6 9q5.5-5 11 0t11 0 11 0 11 0 11 0 11 0 11 0 11 0 11 0M-6 17q5.5-5 11 0t11 0 11 0 11 0 11 0 11 0 11 0 11 0 11 0M-6 25q5.5-5 11 0t11 0 11 0 11 0 11 0 11 0 11 0 11 0 11 0M-6 33q5.5-5 11 0t11 0 11 0 11 0 11 0 11 0 11 0 11 0 11 0M-6 41q5.5-5 11 0t11 0 11 0 11 0 11 0 11 0 11 0 11 0 11 0M-6 49q5.5-5 11 0t11 0 11 0 11 0 11 0 11 0 11 0 11 0 11 0M-6 57q5.5-5 11 0t11 0 11 0 11 0 11 0 11 0 11 0 11 0 11 0M-6 65q5.5-5 11 0t11 0 11 0 11 0 11 0 11 0 11 0 11 0 11 0" fill="none" stroke="#fff" stroke-opacity=".17" stroke-width="1.3"/><path d="M-1.2 -7.8Q0.0 -9.3 1.2 -7.8Q1.7 -3.6 2.2 -3.1Q2.9 -2.7 7.0 -3.6Q8.8 -2.9 7.8 -1.2Q4.0 0.5 3.6 1.2Q3.5 1.9 5.6 5.6Q5.4 7.5 3.6 7.0Q0.8 3.9 0.0 3.8Q-0.8 3.9 -3.6 7.0Q-5.4 7.5 -5.6 5.6Q-3.5 1.9 -3.6 1.2Q-4.0 0.5 -7.8 -1.2Q-8.8 -2.9 -7.0 -3.6Q-2.9 -2.7 -2.2 -3.1Q-1.7 -3.6 -1.2 -7.8Z" transform="translate(18.5 20) rotate(-14)" fill="#ef8458"/><path d="M-1.2 -7.8Q0.0 -9.3 1.2 -7.8Q1.7 -3.6 2.2 -3.1Q2.9 -2.7 7.0 -3.6Q8.8 -2.9 7.8 -1.2Q4.0 0.5 3.6 1.2Q3.5 1.9 5.6 5.6Q5.4 7.5 3.6 7.0Q0.8 3.9 0.0 3.8Q-0.8 3.9 -3.6 7.0Q-5.4 7.5 -5.6 5.6Q-3.5 1.9 -3.6 1.2Q-4.0 0.5 -7.8 -1.2Q-8.8 -2.9 -7.0 -3.6Q-2.9 -2.7 -2.2 -3.1Q-1.7 -3.6 -1.2 -7.8Z" transform="translate(18.5 20) rotate(-14) scale(.55)" fill="#ffd2b0" opacity=".6"/><g transform="translate(71 18)"><circle r="5.5" fill="#fbeed2"/><path d="M0-4V-.8M3.8-1.2L.9-.3M2.3 3.2L.6.8M-2.3 3.2L-.6.8M-3.8-1.2L-.9-.3" stroke="#d9b98a" stroke-width="1" stroke-linecap="round"/></g><g transform="translate(44 60)"><path d="M-5 0L-29.4 -15.0Q-31.2 -22.7 -23.3 -23.3Q-22.7 -31.2 -15.0 -29.4Q-11.9 -36.7 -5.2 -32.6Q0.0 -38.6 5.2 -32.6Q11.9 -36.7 15.0 -29.4Q22.7 -31.2 23.3 -23.3Q31.2 -22.7 29.4 -15.0L5 0Z" fill="url(#${n}-shell)"/><path d="M-4.7 -4.7L-22.6 -22.6M-3.0 -5.9L-14.5 -28.5M-1.0 -6.5L-5.0 -31.6M1.0 -6.5L5.0 -31.6M3.0 -5.9L14.5 -28.5M4.7 -4.7L22.6 -22.6" stroke="#ec9c76" stroke-width="1.3" stroke-linecap="round"/><path d="M-9 3C-9-3-5-5 0-5S9-3 9 3Z" fill="#ffd9b8"/></g></g><use href="#${n}-half" transform="rotate(180 44 64)"/><circle cx="44" cy="64" r="9.3" fill="#ffd9b8"/><circle cx="44" cy="64" r="7.7" fill="#1287a0"/><circle cx="44" cy="64" r="6" fill="url(#${n}-pearl)"/><rect x="8.5" y="8.5" width="71" height="111" rx="4.5" fill="none" stroke="#f5dfb4" stroke-width="2.2"/><rect x="8.5" y="8.5" width="71" height="111" rx="4.5" fill="none" stroke="#b98f54" stroke-width="2.2" pathLength="360" stroke-dasharray=".8 2.2"/></g>${LINE}`;
