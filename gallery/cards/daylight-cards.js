/*! Daylight's cards, from Atmospheric Solitaire (https://atmosolitaire.com)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/AtmosphericSolitaire
 *  The letters are drawn from the font Nunito (SIL Open Font License). */
//
// Daylight: two kites above the clouds, around the sun. The court is a kite, a cloud that rains
// suits and the sun in sunglasses, and sunbeams go around the aces.
//
// To use them in a project of your own, copy this file: it needs nothing else. Each function gives
// an SVG, as text, for a height in pixels:
//
//   <div id="hand"></div>
//   <script type="module">
//     import { back, ace, jack, queen, king } from './daylight-cards.js';
//     document.getElementById('hand').innerHTML = back(200) + queen(200, 'hearts');
//   </script>
//
// The suits are 'diamonds', 'hearts', 'spades' and 'clubs'. (Open the page from a web server:
// browsers don't load modules from a file.)
//
// Made by tools/export-cards.mjs in Atmospheric Solitaire. Change the deck there, not this file.

const FACE = '#ffffff'; // the card, and what's cut out of the drawings
const EDGE = '#d2d3d6'; // the line around it
const GOLD = '#ffb020'; // hats, crowns and other treasures
const COLOURS = { diamonds: '#d9302f', hearts: '#d9302f', spades: '#1c2333', clubs: '#1c2333' };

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
  const n = `daylight-card-${++cards}`;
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
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M3 .3q-.9 0-1.6-.5q-.7-.4-.8-1.2q-.2-.8 .3-1.8l7.7-16.7q.6-1.3 1.4-1.8q.9-.6 1.9-.6q1.1 0 1.9 .6q.8 .5 1.4 1.8l7.7 16.7q.5 1 .4 1.8q-.1 .8-.8 1.2q-.6 .5-1.6 .5q-1.2 0-1.9-.6q-.7-.5-1.2-1.8l-1.7-4l2.2 1.6l-12.8 0l2.2-1.6l-1.7 4q-.6 1.3-1.2 1.8q-.6 .6-1.8 .6zM11.9-16l-3.7 8.6l-.8-1.5l9 0l-.8 1.5l-3.7-8.6z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><g transform="translate(44 79)"><g opacity=".5"><g transform="rotate(0)"><path d="M-2.7-26L0-35L2.7-26Z"/></g><g transform="rotate(30)"><path d="M-2.7-26L0-35L2.7-26Z"/></g><g transform="rotate(60)"><path d="M-2.7-26L0-35L2.7-26Z"/></g><g transform="rotate(90)"><path d="M-2.7-26L0-35L2.7-26Z"/></g><g transform="rotate(120)"><path d="M-2.7-26L0-35L2.7-26Z"/></g><g transform="rotate(150)"><path d="M-2.7-26L0-35L2.7-26Z"/></g><g transform="rotate(180)"><path d="M-2.7-26L0-35L2.7-26Z"/></g><g transform="rotate(210)"><path d="M-2.7-26L0-35L2.7-26Z"/></g><g transform="rotate(240)"><path d="M-2.7-26L0-35L2.7-26Z"/></g><g transform="rotate(270)"><path d="M-2.7-26L0-35L2.7-26Z"/></g><g transform="rotate(300)"><path d="M-2.7-26L0-35L2.7-26Z"/></g><g transform="rotate(330)"><path d="M-2.7-26L0-35L2.7-26Z"/></g><path d="M7.5 -28.0h.1M20.5 -20.5h.1M28.0 -7.5h.1M28.0 7.5h.1M20.5 20.5h.1M7.5 28.0h.1M-7.5 28.0h.1M-20.5 20.5h.1M-28.0 7.5h.1M-28.0 -7.5h.1M-20.5 -20.5h.1M-7.5 -28.0h.1" style="stroke-width:3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g></g><g transform="translate(44 79) scale(1.3333333333333333)">${pip('middle')}</g>`;

/** What's on the jack. pip: gives the suit's symbol for a place on the card. */
const JACK = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M2.1 .2q-1.2 .1-1.9-.6q-.7-.7-.7-1.8q0-.8 .5-1.5q.5-.6 1.4-.6l.9-.1q1.1-.1 1.6-.5q.6-.5 .6-1.7l0-12.8q0-1.4 .7-2.1q.8-.8 2.1-.8q1.4 0 2.2 .8q.7 .7 .7 2.1l0 12.8q0 2.1-.8 3.6q-.8 1.5-2.3 2.3q-1.5 .8-3.9 .9z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path style="stroke-width:1.3" d="M30 79C24 92 15 100 11 119" opacity="0.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path style="stroke-width:1.7" d="M49.5 108C53 113.5 58 109.5 62 112.5S70 118.5 76 112.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M0 0C-2-3.8-5.4-3.8-5.4-1.6V1.6C-5.4 3.8-2 3.8 0 0ZM0 0C2-3.8 5.4-3.8 5.4-1.6V1.6C5.4 3.8 2 3.8 0 0Z" transform="translate(57.5 111) rotate(8)"/><path d="M0 0C-2-3.8-5.4-3.8-5.4-1.6V1.6C-5.4 3.8-2 3.8 0 0ZM0 0C2-3.8 5.4-3.8 5.4-1.6V1.6C5.4 3.8 2 3.8 0 0Z" transform="translate(69 115.3) rotate(-4)"/><g transform="rotate(-9 44 78)"><path d="M42 53.5Q44 51.5 46 53.5L66 73.5Q67.8 75.5 66.3 77.8L45.8 107.5Q44 110 42.2 107.5L21.7 77.8Q20.2 75.5 22 73.5Z"/><g color="${FACE}"><path style="stroke-width:1.3" d="M44 57.5L61.8 75.5L44 101.5L26.2 75.5Z" opacity="0.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="37" cy="71.5" r="3.2"/><circle cx="51" cy="71.5" r="3.2"/><path d="M39.5 77.5Q44 82 48.5 77.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(44 89) scale(0.4)">${pip('court')}</g></g><circle cx="37.8" cy="70.6" r="1.2"/><circle cx="51.8" cy="70.6" r="1.2"/><g transform="translate(43 60) rotate(2) scale(0.85)" color="${GOLD}"><path d="M5-9C8-17 16-23 26-23C25-15 18-8 9-5Z" opacity="0.5"/><path d="M-15 .5C-19-5-14-12.5-4-13C7-13.5 15-9 16-3C16.3 0 14 1 10 .8C2 .4-7-.6-15 .5Z"/></g></g>`;

/** What's on the queen. pip: gives the suit's symbol for a place on the card. */
const QUEEN = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M20-1.6q.5 .8 .4 1.4q-.2 .7-.7 1.1q-.6 .4-1.3 .6q-.8 .1-1.5-.2q-.8-.2-1.2-.9l-2.1-3.1q-.3-.5-.9-.7q-.5-.2-1.3-.2l3.9-1.3q1.3 0 2.2 .4q.8 .5 1.5 1.4zM11.4-3.6q-3 0-5.3-1.2q-2.3-1.1-3.5-3.2q-1.3-2.1-1.3-4.9q0-2.2 .7-3.9q.7-1.7 2.1-2.9q1.3-1.3 3.2-1.9q1.9-.7 4.1-.7q3.1 0 5.4 1.2q2.2 1.1 3.5 3.2q1.3 2.1 1.3 5q0 2.1-.7 3.8q-.8 1.7-2.1 3q-1.3 1.2-3.2 1.9q-1.9 .6-4.2 .6zM11.4-7.5q1.5 0 2.6-.7q1-.6 1.6-1.8q.6-1.2 .6-2.9q0-2.6-1.3-4q-1.2-1.4-3.5-1.4q-1.4 0-2.5 .6q-1.1 .6-1.6 1.8q-.6 1.2-.6 3q0 2.5 1.3 3.9q1.2 1.5 3.4 1.5z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><g transform="translate(26 109.5) scale(0.4)">${pip('court')}</g><g transform="translate(44 112.5) scale(0.4)">${pip('court')}</g><g transform="translate(62 109.5) scale(0.4)">${pip('court')}</g><path d="M21 101.5C9.5 101.5 7 88.5 16.5 85C14.5 74 26 68 33 72.5C36.5 61 54 60.5 58 71C67.5 66.5 77 75 73 85C82 88.5 79.5 101.5 68 101.5Z"/><g color="${FACE}"><path d="M30.5 83.5Q34.5 87.5 38.5 83.5M49.5 83.5Q53.5 87.5 57.5 83.5M31 84.2L28.8 86M33.8 85.7L32.8 88.3M57 84.2L59.2 86M54.2 85.7L55.2 88.3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path style="stroke-width:1.8" d="M40.5 90.5Q44 93.5 47.5 90.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M27.5 92.5h.1M60.5 92.5h.1" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" opacity="0.5"/><path style="stroke-width:1.7" d="M20.5 91C19.5 87 22 84 25 83.5M37 72C40 67.5 45 66 49.5 67" opacity="0.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="translate(45 67.5) rotate(2) scale(0.86)" color="${GOLD}"><path d="M0-20.5C2.5-16 6-13.5 6-7H-6C-6-13.5-2.5-16 0-20.5ZM-10.5-14.5C-8-12-6.8-10-6.7-6L-11.5-4C-12.3-8.5-12-11.5-10.5-14.5ZM10.5-14.5C8-12 6.8-10 6.7-6L11.5-4C12.3-8.5 12-11.5 10.5-14.5Z"/><path d="M-16 1.5C-13-6-7-8.5 0-8.5S13-6 16 1.5C11-2.5 5.5-4 0-4S-11-2.5-16 1.5Z"/><circle cx="-15.5" cy="-6" r="1.7"/><circle cx="15.5" cy="-6" r="1.7"/><circle cx="0" cy="-12.2" r="2" color="${FACE}"/></g>`;

/** What's on the king. pip: gives the suit's symbol for a place on the card. */
const KING = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M4.9 .3q-1.4 0-2.2-.8q-.7-.7-.7-2.1l0-16.8q0-1.4 .7-2.1q.8-.8 2.2-.8q1.4 0 2.1 .8q.7 .7 .7 2.1l0 6.8l.1 0l7.6-8.3q.6-.7 1.2-1q.7-.4 1.6-.4q1.3 0 1.8 .7q.6 .7 .6 1.6q-.1 .8-.8 1.6l-7.5 8l0-2.3l7.9 8.9q.8 .9 .8 1.9q0 .9-.6 1.6q-.6 .6-1.9 .6q-1.1 0-1.7-.4q-.6-.5-1.4-1.3l-7.6-8.5l-.1 0l0 7.3q0 1.4-.7 2.1q-.7 .8-2.1 .8z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><g transform="translate(44 83.5)"><g transform="rotate(0)"><path d="M-3.8-23.5L0-34.5L3.8-23.5Z"/></g><g transform="rotate(45)"><path d="M-3.8-23.5L0-34.5L3.8-23.5Z"/></g><g transform="rotate(90)"><path d="M-3.8-23.5L0-34.5L3.8-23.5Z"/></g><g transform="rotate(135)"><path d="M-3.8-23.5L0-34.5L3.8-23.5Z"/></g><g transform="rotate(180)"><path d="M-3.8-23.5L0-34.5L3.8-23.5Z"/></g><g transform="rotate(225)"><path d="M-3.8-23.5L0-34.5L3.8-23.5Z"/></g><g transform="rotate(270)"><path d="M-3.8-23.5L0-34.5L3.8-23.5Z"/></g><g transform="rotate(315)"><path d="M-3.8-23.5L0-34.5L3.8-23.5Z"/></g><g opacity="0.5"><g transform="rotate(0)"><path d="M-3.2-23.5L0-31L3.2-23.5Z" transform="rotate(22.5)"/></g><g transform="rotate(45)"><path d="M-3.2-23.5L0-31L3.2-23.5Z" transform="rotate(22.5)"/></g><g transform="rotate(90)"><path d="M-3.2-23.5L0-31L3.2-23.5Z" transform="rotate(22.5)"/></g><g transform="rotate(135)"><path d="M-3.2-23.5L0-31L3.2-23.5Z" transform="rotate(22.5)"/></g><g transform="rotate(180)"><path d="M-3.2-23.5L0-31L3.2-23.5Z" transform="rotate(22.5)"/></g><g transform="rotate(225)"><path d="M-3.2-23.5L0-31L3.2-23.5Z" transform="rotate(22.5)"/></g><g transform="rotate(270)"><path d="M-3.2-23.5L0-31L3.2-23.5Z" transform="rotate(22.5)"/></g><g transform="rotate(315)"><path d="M-3.2-23.5L0-31L3.2-23.5Z" transform="rotate(22.5)"/></g></g><circle r="22" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/></g><g color="${FACE}"><path d="M24.5 72.5H43V74.5C43 81 39.5 84 35 84S26.5 81 25.8 74.7ZM63.5 72.5H45V74.5C45 81 48.5 84 53 84S61.5 81 62.2 74.7Z"/><path d="M36.5 88.5Q44 93.5 51.5 87.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><path style="stroke-width:1.5" d="M30.5 79L34 75.5M33.5 80.5L38.5 75.5M50 79L53.5 75.5M53 80.5L58 75.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g color="${FACE}"><g transform="translate(44 98) scale(0.3333333333333333)">${pip('court')}</g></g><g transform="translate(44 65) rotate(0) scale(0.96)" color="${GOLD}"><path d="M-14 0L-17-13.5L-8.5-7L0-17L8.5-7L17-13.5L14 0C5 2.5-5 2.5-14 0Z"/><circle cx="-17.5" cy="-15" r="2.2"/><circle cx="17.5" cy="-15" r="2.2"/><circle cx="0" cy="-19" r="2.5"/></g>`;

/** What's on the back. n: the start of its ids. It looks the same upside down. */
const BACK = (n) =>
  `<defs><clipPath id="${n}-in"><rect x="5" y="5" width="78" height="118" rx="4"/></clipPath><linearGradient id="${n}-sky" x2="0" y2="1"><stop stop-color="#3b76ea"/><stop offset=".5" stop-color="#83b3ff"/><stop offset="1" stop-color="#3b76ea"/></linearGradient><radialGradient id="${n}-shine"><stop offset=".3" stop-color="#fff3c4" stop-opacity=".9"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient></defs><rect width="88" height="128" fill="#ffffff"/><g clip-path="url(#${n}-in)"><rect x="5" y="5" width="78" height="118" fill="url(#${n}-sky)"/><g id="${n}-half"><path d="M0 0V6.3L-2 6.3a4.75 3.04 0 0 0 9.5 0a4.75 3.04 0 0 0 9.5 0a4.75 3.04 0 0 0 9.5 0a4.75 3.04 0 0 0 9.5 0a4.75 3.04 0 0 0 9.5 0a4.75 3.04 0 0 0 9.5 0a4.75 3.04 0 0 0 9.5 0a4.75 3.04 0 0 0 9.5 0a4.75 3.04 0 0 0 9.5 0a4.75 3.04 0 0 0 9.5 0V0Z" fill="#bcd5ff"/><path d="M0 0V5L-6.75 5a4.75 3.04 0 0 0 9.5 0a4.75 3.04 0 0 0 9.5 0a4.75 3.04 0 0 0 9.5 0a4.75 3.04 0 0 0 9.5 0a4.75 3.04 0 0 0 9.5 0a4.75 3.04 0 0 0 9.5 0a4.75 3.04 0 0 0 9.5 0a4.75 3.04 0 0 0 9.5 0a4.75 3.04 0 0 0 9.5 0a4.75 3.04 0 0 0 9.5 0V0Z" fill="#fff"/><path d="M-13 5C-17.5 5-17.5-1.5-12.5-2C-13-7.5-6-10-3-6.5C-.5-11 7-10 7.5-4.5C12.5-6 16 1.5 12 5Z" transform="translate(66 33)" fill="#fff"/><path d="M-13 5C-17.5 5-17.5-1.5-12.5-2C-13-7.5-6-10-3-6.5C-.5-11 7-10 7.5-4.5C12.5-6 16 1.5 12 5Z" transform="translate(68 51) scale(.62)" fill="#dbe8ff"/><path d="M-13 5C-17.5 5-17.5-1.5-12.5-2C-13-7.5-6-10-3-6.5C-.5-11 7-10 7.5-4.5C12.5-6 16 1.5 12 5Z" transform="translate(13 59) scale(.7)" fill="#dbe8ff"/><path d="M33.5 47C36 54 23 52.5 20 58.5S25 68 14.5 74" fill="none" stroke="#fff" stroke-width="1.1"/><path d="M0 0C-2-3.8-5.4-3.8-5.4-1.6V1.6C-5.4 3.8-2 3.8 0 0ZM0 0C2-3.8 5.4-3.8 5.4-1.6V1.6C5.4 3.8 2 3.8 0 0Z" transform="translate(28.5 52.3) rotate(14)" fill="#ffd84f"/><path d="M0 0C-2-3.8-5.4-3.8-5.4-1.6V1.6C-5.4 3.8-2 3.8 0 0ZM0 0C2-3.8 5.4-3.8 5.4-1.6V1.6C5.4 3.8 2 3.8 0 0Z" transform="translate(20 58.5) rotate(70)" fill="#ff6b5e"/><path d="M0 0C-2-3.8-5.4-3.8-5.4-1.6V1.6C-5.4 3.8-2 3.8 0 0ZM0 0C2-3.8 5.4-3.8 5.4-1.6V1.6C5.4 3.8 2 3.8 0 0Z" transform="translate(20.5 67.5) rotate(40)" fill="#57d3c0"/><g transform="translate(27 30) rotate(-20)"><path d="M0-15L11.5 0H0Z" fill="#ffd84f"/><path d="M0-15L-11.5 0H0Z" fill="#ff6b5e"/><path d="M0 18.5L11.5 0H0Z" fill="#ff8f4a"/><path d="M0 18.5L-11.5 0H0Z" fill="#57d3c0"/><path d="M0-15V18.5M-11.5 0H11.5" stroke="#fff" stroke-width="1"/><path d="M0-15L11.5 0L0 18.5L-11.5 0Z" fill="none" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/></g></g><use href="#${n}-half" transform="rotate(180 44 64)"/><g transform="translate(44 64)"><circle r="21" fill="url(#${n}-shine)"/><g transform="rotate(0)"><path d="M-2-10.5L0-17L2-10.5Z" fill="#ffd84f"/></g><g transform="rotate(30)"><path d="M-2-10.5L0-17L2-10.5Z" fill="#ffd84f"/></g><g transform="rotate(60)"><path d="M-2-10.5L0-17L2-10.5Z" fill="#ffd84f"/></g><g transform="rotate(90)"><path d="M-2-10.5L0-17L2-10.5Z" fill="#ffd84f"/></g><g transform="rotate(120)"><path d="M-2-10.5L0-17L2-10.5Z" fill="#ffd84f"/></g><g transform="rotate(150)"><path d="M-2-10.5L0-17L2-10.5Z" fill="#ffd84f"/></g><g transform="rotate(180)"><path d="M-2-10.5L0-17L2-10.5Z" fill="#ffd84f"/></g><g transform="rotate(210)"><path d="M-2-10.5L0-17L2-10.5Z" fill="#ffd84f"/></g><g transform="rotate(240)"><path d="M-2-10.5L0-17L2-10.5Z" fill="#ffd84f"/></g><g transform="rotate(270)"><path d="M-2-10.5L0-17L2-10.5Z" fill="#ffd84f"/></g><g transform="rotate(300)"><path d="M-2-10.5L0-17L2-10.5Z" fill="#ffd84f"/></g><g transform="rotate(330)"><path d="M-2-10.5L0-17L2-10.5Z" fill="#ffd84f"/></g><circle r="10.5" fill="#ffbf26"/><circle r="7.3" fill="#ffd95c"/></g></g>${LINE}`;
