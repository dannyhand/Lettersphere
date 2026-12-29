/*! Night Red's cards, from Atmospheric Solitaire (https://atmosolitaire.com)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/AtmosphericSolitaire
 *  The letters are drawn from the font Comfortaa (SIL Open Font License). */
//
// Night Red: hardly any light, so that eyes that are used to the dark stay used to it. All there
// is to see of the court are their hats and their eyes, with the suit in them. More eyes look at
// the aces, and out of the dark on the back: under every card in a column, somebody is peeking.
//
// To use them in a project of your own, copy this file: it needs nothing else. Each function gives
// an SVG, as text, for a height in pixels:
//
//   <div id="hand"></div>
//   <script type="module">
//     import { back, ace, jack, queen, king } from './night-red-cards.js';
//     document.getElementById('hand').innerHTML = back(200) + queen(200, 'hearts');
//   </script>
//
// The suits are 'diamonds', 'hearts', 'spades' and 'clubs'. (Open the page from a web server:
// browsers don't load modules from a file.)
//
// Made by tools/export-cards.mjs in Atmospheric Solitaire. Change the deck there, not this file.

const FACE = '#0f0201'; // the card, and what's cut out of the drawings
const EDGE = '#5c140e'; // the line around it
const GOLD = '#c93a30'; // hats, crowns and other treasures
const COLOURS = { diamonds: '#f0584c', hearts: '#f0584c', spades: '#f0584c', clubs: '#f0584c' };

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
  const n = `night-red-card-${++cards}`;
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
    `<path d="M-2-14Q0-16.4 2-14L11.4-2Q12.9 0 11.4 2L2 14Q0 16.4-2 14L-11.4 2Q-12.9 0-11.4-2Z" fill="none" stroke="currentColor" stroke-width="2.6"/>`,
    `<path d="M0 14.6C-2.6 14.6-14.6 5.4-14.6-4.4C-14.6-10-10.9-13.6-7-13.6C-3.8-13.6-1.3-11.9 0-9.3C1.3-11.9 3.8-13.6 7-13.6C10.9-13.6 14.6-10 14.6-4.4C14.6 5.4 2.6 14.6 0 14.6Z" fill="none" stroke="currentColor" stroke-width="2.6"/>`,
    `<path d="M0-15.2C1.5-15.2 2.3-13.4 3.4-12C6.6-7.9 14.2-3.4 14.2 3.9C14.2 8.7 10.8 11 7.5 11C5.2 11 3.2 10 2 8.4C2.2 10.5 3.3 12 4.7 12.9C5.9 13.7 5.3 15 4 15H-4C-5.3 15-5.9 13.7-4.7 12.9C-3.3 12-2.2 10.5-2 8.4C-3.2 10-5.2 11-7.5 11C-10.8 11-14.2 8.7-14.2 3.9C-14.2-3.4-6.6-7.9-3.4-12C-2.3-13.4-1.5-15.2 0-15.2Z"/>`,
    `<path d="M0-15.2C4-15.2 6.9-12 6.9-8.3C6.9-6.5 6.2-4.9 5.1-3.7C5.9-4 6.8-4.2 7.7-4.2C11.5-4.2 14.4-1.2 14.4 2.6C14.4 6.4 11.4 9.4 7.6 9.4C5.3 9.4 3.3 8.3 2.1 6.7C2.2 9.6 3.3 11.8 4.7 12.8C5.9 13.6 5.3 15 4 15H-4C-5.3 15-5.9 13.6-4.7 12.8C-3.3 11.8-2.2 9.6-2.1 6.7C-3.3 8.3-5.3 9.4-7.6 9.4C-11.4 9.4-14.4 6.4-14.4 2.6C-14.4-1.2-11.5-4.2-7.7-4.2C-6.8-4.2-5.9-4-5.1-3.7C-6.2-4.9-6.9-6.5-6.9-8.3C-6.9-12-4 -15.2 0-15.2Z"/>`,
  ],
};
PIPS.middle = PIPS.corner;
PIPS.court = PIPS.corner;

/** What's on the ace. pip: gives the suit's symbol for a place on the card. */
const ACE = (pip) =>
  `<g stroke="currentColor" stroke-width="0.5" transform="translate(6 28.5)"><path transform="translate(0 0)" d="M1.9 0q-.7-0-1.2-.7q-.4-.7-.1-1.4l8-18.9q.4-1 1.3-1q1.1 0 1.4 1l8 18.9q.3 .8-.1 1.5q-.4 .6-1.3 .6q-.4 0-.8-.2q-.3-.3-.5-.7l-7-17.4l.8 0l-7.1 17.4q-.2 .4-.6 .7q-.4 .2-.8 .2zM3.4-4.8l1.2-2.5l11 0l1.1 2.5z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><g transform="translate(44 79)"><path opacity=".7" style="stroke-width:3.3" d="M-2.8 -31h.01M2.8 -31h.01M15.399999999999999 -25.1h.01M21 -25.1h.01M26.7 -9.6h.01M32.3 -9.6h.01M15.399999999999999 25.1h.01M21 25.1h.01M-2.8 31h.01M2.8 31h.01M-21 25.1h.01M-15.399999999999999 25.1h.01M-32.3 9.6h.01M-26.7 9.6h.01M-21 -25.1h.01M-15.399999999999999 -25.1h.01" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path opacity=".7" style="stroke-width:1.3" d="M25.3 9.6h2.8M30.9 9.6h2.8M-33.7 -9.6h2.8M-28.1 -9.6h2.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="translate(44 79) scale(1.3333333333333333)">${pip('middle')}</g>`;

/** What's on the jack. pip: gives the suit's symbol for a place on the card. */
const JACK = (pip) =>
  `<g stroke="currentColor" stroke-width="0.5" transform="translate(6 28.5)"><path transform="translate(0 0)" d="M8 .3q-1.9 0-3.5-.9q-1.5-.8-2.4-2.4q-.8-1.5-.8-3.5q0-.6 .4-1q.4-.4 1-.4q.7 0 1.1 .4q.4 .4 .4 1q0 1.2 .5 2.2q.5 .9 1.3 1.4q.9 .5 2 .5q1.2 0 2-.5q.9-.5 1.4-1.4q.5-1 .5-2.2l0-14q0-.7 .4-1.1q.4-.4 1-.4q.7 0 1.1 .4q.4 .4 .4 1.1l0 14q0 2-.9 3.5q-.8 1.6-2.4 2.4q-1.5 .9-3.5 .9z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><g color="${FACE}"><path d="M8 37H80V121H8Z"/></g><g transform="translate(0 6)"><g transform="translate(-3 4.5)"><path style="stroke-width:2.8" d="M44 88A15.5 15.5 0 0 0 13 88A15.5 15.5 0 0 0 44 88Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path opacity=".14" d="M44 88A15.5 15.5 0 0 0 13 88A15.5 15.5 0 0 0 44 88Z"/></g><g transform="translate(34 4.5)"><path style="stroke-width:2.8" d="M44 88A15.5 15.5 0 0 0 13 88A15.5 15.5 0 0 0 44 88Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path opacity=".14" d="M44 88A15.5 15.5 0 0 0 13 88A15.5 15.5 0 0 0 44 88Z"/></g><path style="stroke-width:3.4" d="M13.5 72.5C18 65.5 29 64.5 35 69.5M74.5 72.5C70 65.5 59 64.5 53 69.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(26.5 91) scale(0.5333333333333333)">${pip('court')}</g><g transform="translate(63.5 91) scale(0.5333333333333333)">${pip('court')}</g><g transform="translate(44 61) rotate(-4) scale(1.1)" color="${GOLD}"><path d="M5-9C8-17 16-23 26-23C25-15 18-8 9-5Z" opacity="0.5"/><path d="M-15 .5C-19-5-14-12.5-4-13C7-13.5 15-9 16-3C16.3 0 14 1 10 .8C2 .4-7-.6-15 .5Z"/></g></g>`;

/** What's on the queen. pip: gives the suit's symbol for a place on the card. */
const QUEEN = (pip) =>
  `<g stroke="currentColor" stroke-width="0.5" transform="translate(6 28.5)"><path transform="translate(0 0)" d="M20.7-.5l-5.9-5.8q-.5-.5-.5-1q0-.6 .5-1q.4-.5 1-.5q.5 0 1 .5l5.9 5.9q.4 .4 .4 1q0 .5-.4 .9q-.5 .5-1 .5q-.6 0-1-.5zM13 .3q-2.5 0-4.5-.8q-2.1-.9-3.6-2.4q-1.5-1.5-2.3-3.6q-.8-2-.8-4.5q0-2.5 .8-4.5q.8-2.1 2.3-3.6q1.5-1.5 3.6-2.4q2-.8 4.5-.8q2.5 0 4.5 .8q2 .9 3.5 2.4q1.5 1.5 2.4 3.6q.8 2 .8 4.5q0 2.5-.8 4.5q-.9 2.1-2.4 3.6q-1.5 1.5-3.5 2.4q-2 .8-4.5 .8zM13-2.4q1.8 0 3.4-.6q1.5-.7 2.6-1.9q1.1-1.1 1.7-2.7q.7-1.6 .7-3.4q0-1.8-.7-3.4q-.6-1.6-1.7-2.8q-1.1-1.1-2.6-1.8q-1.6-.6-3.4-.6q-1.8 0-3.4 .6q-1.5 .7-2.6 1.8q-1.1 1.2-1.8 2.8q-.6 1.6-.6 3.4q0 1.8 .6 3.4q.7 1.6 1.8 2.7q1.1 1.2 2.6 1.9q1.6 .6 3.4 .6z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><g color="${FACE}"><path d="M8 37H80V121H8Z"/></g><g transform="translate(0 6)"><path style="stroke-width:2.8" d="M8 90C13.5 74 34 72 41.5 89.5C35 105 14 106 8 90Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path opacity=".14" d="M8 90C13.5 74 34 72 41.5 89.5C35 105 14 106 8 90Z"/><path style="stroke-width:2.3" d="M9.5 86L5 81.5M14.5 80.5L10.8 74.5M20.5 77.5L18.5 71" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g transform="matrix(-1 0 0 1 88 0)"><path style="stroke-width:2.8" d="M8 90C13.5 74 34 72 41.5 89.5C35 105 14 106 8 90Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path opacity=".14" d="M8 90C13.5 74 34 72 41.5 89.5C35 105 14 106 8 90Z"/><path style="stroke-width:2.3" d="M9.5 86L5 81.5M14.5 80.5L10.8 74.5M20.5 77.5L18.5 71" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="translate(25 89.3) scale(0.43333333333333335)">${pip('court')}</g><g transform="translate(63 89.3) scale(0.43333333333333335)">${pip('court')}</g><g transform="translate(44 70) rotate(0) scale(1.2)" color="${GOLD}"><path d="M0-20.5C2.5-16 6-13.5 6-7H-6C-6-13.5-2.5-16 0-20.5ZM-10.5-14.5C-8-12-6.8-10-6.7-6L-11.5-4C-12.3-8.5-12-11.5-10.5-14.5ZM10.5-14.5C8-12 6.8-10 6.7-6L11.5-4C12.3-8.5 12-11.5 10.5-14.5Z"/><path d="M-16 1.5C-13-6-7-8.5 0-8.5S13-6 16 1.5C11-2.5 5.5-4 0-4S-11-2.5-16 1.5Z"/><circle cx="-15.5" cy="-6" r="1.7"/><circle cx="15.5" cy="-6" r="1.7"/><circle cx="0" cy="-12.2" r="2" color="${FACE}"/></g></g>`;

/** What's on the king. pip: gives the suit's symbol for a place on the card. */
const KING = (pip) =>
  `<g stroke="currentColor" stroke-width="0.5" transform="translate(6 28.5)"><path transform="translate(0 0)" d="M4.3 0q-.6-0-1-.4q-.5-.4-.5-1.1l0-19q0-.7 .5-1.1q.4-.4 1-.4q.6 0 1 .4q.4 .4 .4 1.1l0 8.4l9.4-9.3q.3-.3 .6-.5q.3-.1 .6-.1q.7 0 1 .4q.3 .4 .2 1q-.1 .6-.5 1.1l-7.2 7.2l7.3 10q.4 .4 .3 1q0 .5-.4 .9q-.3 .4-.9 .4q-.8 0-1.2-.6l-7.1-9.7l-2.1 2l0 6.8q0 .7-.4 1.1q-.4 .4-1 .4z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><g color="${FACE}"><path d="M8 37H80V121H8Z"/></g><g transform="translate(0 6)"><path style="stroke-width:2.8" d="M9.5 84L41 88C40.5 97 34 103 25 103S9.5 95 9.5 84Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path opacity=".14" d="M9.5 84L41 88C40.5 97 34 103 25 103S9.5 95 9.5 84Z"/><path style="stroke-width:5" d="M8 76L40 82.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g transform="matrix(-1 0 0 1 88 0)"><path style="stroke-width:2.8" d="M9.5 84L41 88C40.5 97 34 103 25 103S9.5 95 9.5 84Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path opacity=".14" d="M9.5 84L41 88C40.5 97 34 103 25 103S9.5 95 9.5 84Z"/><path style="stroke-width:5" d="M8 76L40 82.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="translate(25.5 94.6) scale(0.3333333333333333)">${pip('court')}</g><g transform="translate(62.5 94.6) scale(0.3333333333333333)">${pip('court')}</g><g transform="translate(44 70) rotate(0) scale(1.25)" color="${GOLD}"><path d="M-14 0L-17-13.5L-8.5-7L0-17L8.5-7L17-13.5L14 0C5 2.5-5 2.5-14 0Z"/><circle cx="-17.5" cy="-15" r="2.2"/><circle cx="17.5" cy="-15" r="2.2"/><circle cx="0" cy="-19" r="2.5"/></g></g>`;

/** What's on the back. n: the start of its ids. It looks the same upside down. */
const BACK = (n) =>
  `<defs><clipPath id="${n}-in"><rect x="5" y="5" width="78" height="118" rx="4"/></clipPath></defs><rect width="88" height="128" fill="#0f0201"/><g clip-path="url(#${n}-in)"><rect x="5" y="5" width="78" height="118" fill="#0a0000"/><rect x="5.5" y="5.5" width="77" height="117" rx="3.5" fill="none" stroke="#7a1d16" stroke-width="1"/><g id="${n}-dark"><g transform="translate(17 10.5) scale(0.72)" opacity="0.85"><g transform="translate(-5.5 0) scale(-1 1)"><circle r="4" fill="#e8443a"/><circle r="1.9" fill="#0a0000"/></g><g transform="translate(5.5 0) scale(1 1)"><circle r="4" fill="#e8443a"/><circle r="1.9" fill="#0a0000"/></g></g><g transform="translate(40 10) scale(0.64)" opacity="0.6"><g transform="translate(-5.5 0) scale(-1 1)"><path d="M-4.3 .8C-2-3.2 2-4 4.5-2.2C3.5 2-1 3.8-4.3 .8Z" fill="#e8443a"/><path d="M0-3C1.1-1.5 1.1 1 0 2.5C-1.1 1-1.1-1.5 0-3Z" fill="#0a0000"/></g><g transform="translate(5.5 0) scale(1 1)"><path d="M-4.3 .8C-2-3.2 2-4 4.5-2.2C3.5 2-1 3.8-4.3 .8Z" fill="#e8443a"/><path d="M0-3C1.1-1.5 1.1 1 0 2.5C-1.1 1-1.1-1.5 0-3Z" fill="#0a0000"/></g></g><g transform="translate(58.5 11) scale(0.56)" opacity="0.4"><g transform="translate(-5.5 0) scale(-1 1)"><circle r="4.3" fill="none" stroke="#e8443a" stroke-width="1.1" stroke-linecap="round"/><circle r="2.5" fill="#e8443a"/></g><g transform="translate(5.5 0) scale(1 1)"><circle r="4.3" fill="none" stroke="#e8443a" stroke-width="1.1" stroke-linecap="round"/><circle r="2.5" fill="#e8443a"/></g></g><g transform="translate(73.5 10) scale(0.68)" opacity="0.75"><g transform="translate(-5.5 0) scale(-1 1)"><path d="M-4 0H4A4 4 0 0 1-4 0Z" fill="#e8443a"/><path d="M-1.7 0H1.7A1.7 1.7 0 0 1-1.7 0Z" fill="#0a0000"/></g><g transform="translate(5.5 0) scale(1 1)"><path d="M-4 0H4A4 4 0 0 1-4 0Z" fill="#e8443a"/><path d="M-1.7 0H1.7A1.7 1.7 0 0 1-1.7 0Z" fill="#0a0000"/></g></g><g transform="translate(27 23) scale(0.5)" opacity="0.35"><g transform="translate(-5.5 0) scale(-1 1)"><path d="M-4.3 .8C-2-3.2 2-4 4.5-2.2C3.5 2-1 3.8-4.3 .8Z" fill="#e8443a"/><path d="M0-3C1.1-1.5 1.1 1 0 2.5C-1.1 1-1.1-1.5 0-3Z" fill="#0a0000"/></g><g transform="translate(5.5 0) scale(1 1)"><path d="M-4.3 .8C-2-3.2 2-4 4.5-2.2C3.5 2-1 3.8-4.3 .8Z" fill="#e8443a"/><path d="M0-3C1.1-1.5 1.1 1 0 2.5C-1.1 1-1.1-1.5 0-3Z" fill="#0a0000"/></g></g><g transform="translate(48 24) scale(0.9)" opacity="0.7"><g transform="translate(-5.5 0) scale(-1 1)"><path d="M-4 0H4A4 4 0 0 1-4 0Z" fill="#e8443a"/><path d="M-1.7 0H1.7A1.7 1.7 0 0 1-1.7 0Z" fill="#0a0000"/></g><g transform="translate(5.5 0) scale(1 1)"><path d="M-4 0H4A4 4 0 0 1-4 0Z" fill="#e8443a"/><path d="M-1.7 0H1.7A1.7 1.7 0 0 1-1.7 0Z" fill="#0a0000"/></g></g><g transform="translate(73 25) scale(0.6)" opacity="0.45"><g transform="translate(-5.5 0) scale(-1 1)"><circle r="4" fill="#e8443a"/><circle r="1.9" fill="#0a0000"/></g><g transform="translate(5.5 0) scale(1 1)"><circle r="4" fill="#e8443a"/><circle r="1.9" fill="#0a0000"/></g></g><g transform="translate(16.5 32) scale(0.72)" opacity="0.55"><g transform="translate(-5.5 0) scale(-1 1)"><circle r="4.3" fill="none" stroke="#e8443a" stroke-width="1.1" stroke-linecap="round"/><circle r="2.5" fill="#e8443a"/></g><g transform="translate(5.5 0) scale(1 1)"><circle r="4.3" fill="none" stroke="#e8443a" stroke-width="1.1" stroke-linecap="round"/><circle r="2.5" fill="#e8443a"/></g></g><g transform="translate(33.5 37.5) scale(0.56)" opacity="0.4"><g transform="translate(-5.5 0) scale(-1 1)"><path d="M-3.6 0Q0 3 3.6 0" fill="none" stroke="#e8443a" stroke-width="1.1" stroke-linecap="round"/></g><g transform="translate(5.5 0) scale(1 1)"><path d="M-3.6 0Q0 3 3.6 0" fill="none" stroke="#e8443a" stroke-width="1.1" stroke-linecap="round"/></g></g><g transform="translate(62 39) scale(0.85)" opacity="0.8"><g transform="translate(-5.5 0) scale(-1 1)"><path d="M-4.3 .8C-2-3.2 2-4 4.5-2.2C3.5 2-1 3.8-4.3 .8Z" fill="#e8443a"/><path d="M0-3C1.1-1.5 1.1 1 0 2.5C-1.1 1-1.1-1.5 0-3Z" fill="#0a0000"/></g><g transform="translate(5.5 0) scale(1 1)"><path d="M-4.3 .8C-2-3.2 2-4 4.5-2.2C3.5 2-1 3.8-4.3 .8Z" fill="#e8443a"/><path d="M0-3C1.1-1.5 1.1 1 0 2.5C-1.1 1-1.1-1.5 0-3Z" fill="#0a0000"/></g></g><g transform="translate(75 45.5) scale(0.42)" opacity="0.3"><g transform="translate(-5.5 0) scale(-1 1)"><circle r="4" fill="#e8443a"/><circle r="1.9" fill="#0a0000"/></g><g transform="translate(5.5 0) scale(1 1)"><circle r="4" fill="#e8443a"/><circle r="1.9" fill="#0a0000"/></g></g><g transform="translate(14 48) scale(0.5)" opacity="0.35"><g transform="translate(-5.5 0) scale(-1 1)"><circle r="4" fill="#e8443a"/><circle r="1.9" fill="#0a0000"/></g><g transform="translate(5.5 0) scale(1 1)"><circle r="4" fill="#e8443a"/><circle r="1.9" fill="#0a0000"/></g></g><g transform="translate(37 53) scale(1.45)" opacity="1"><g transform="translate(-5.5 0) scale(-1 1)"><circle r="4" fill="#e8443a"/><circle r="1.9" fill="#0a0000"/></g><g transform="translate(5.5 0) scale(1 1)"><circle r="4" fill="#e8443a"/><circle r="1.9" fill="#0a0000"/></g></g><g transform="translate(67 55) scale(0.56)" opacity="0.45"><g transform="translate(-5.5 0) scale(-1 1)"><path d="M-3.6 0Q0 3 3.6 0" fill="none" stroke="#e8443a" stroke-width="1.1" stroke-linecap="round"/></g><g transform="translate(5.5 0) scale(1 1)"><path d="M-3.6 0Q0 3 3.6 0" fill="none" stroke="#e8443a" stroke-width="1.1" stroke-linecap="round"/></g></g><g transform="translate(13 61) scale(0.46)" opacity="0.3"><g transform="translate(-5.5 0) scale(-1 1)"><path d="M-4 0H4A4 4 0 0 1-4 0Z" fill="#e8443a"/><path d="M-1.7 0H1.7A1.7 1.7 0 0 1-1.7 0Z" fill="#0a0000"/></g><g transform="translate(5.5 0) scale(1 1)"><path d="M-4 0H4A4 4 0 0 1-4 0Z" fill="#e8443a"/><path d="M-1.7 0H1.7A1.7 1.7 0 0 1-1.7 0Z" fill="#0a0000"/></g></g></g><use href="#${n}-dark" transform="rotate(180 44 64)"/></g>${LINE}`;
