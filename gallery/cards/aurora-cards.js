/*! Aurora's cards, from Atmospheric Solitaire (https://atmosolitaire.com)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/AtmosphericSolitaire
 *  The letters are drawn from the font Quicksand (SIL Open Font License). */
//
// Aurora: snowy mountains by a lake under the northern lights, around a snowflake. The court is a
// husky, a seal and a polar bear, and frost grows around the aces.
//
// To use them in a project of your own, copy this file: it needs nothing else. Each function gives
// an SVG, as text, for a height in pixels:
//
//   <div id="hand"></div>
//   <script type="module">
//     import { back, ace, jack, queen, king } from './aurora-cards.js';
//     document.getElementById('hand').innerHTML = back(200) + queen(200, 'hearts');
//   </script>
//
// The suits are 'diamonds', 'hearts', 'spades' and 'clubs'. (Open the page from a web server:
// browsers don't load modules from a file.)
//
// Made by tools/export-cards.mjs in Atmospheric Solitaire. Change the deck there, not this file.

const FACE = '#20354a'; // the card, and what's cut out of the drawings
const EDGE = '#5f7d95'; // the line around it
const GOLD = '#ffd56b'; // hats, crowns and other treasures
const COLOURS = { diamonds: '#ff838a', hearts: '#ff838a', spades: '#ecf7f6', clubs: '#ecf7f6' };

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
  const n = `aurora-card-${++cards}`;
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
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M10.4-17.1l-6.8 16q-.2 .6-.6 .9q-.5 .4-1 .4q-.9 0-1.3-.5q-.4-.5-.4-1.2q0-.3 .1-.6l7.8-18.8q.3-.6 .8-.9q.5-.4 1.1-.3q.6 0 1.1 .3q.5 .3 .7 .9l7.7 18.4q.2 .5 .2 .8q0 .9-.6 1.4q-.5 .5-1.2 .5q-.6 0-1-.4q-.5-.3-.7-.9l-6.8-15.8zM4.6-4.9l1.7-3.6l8.5 0l.6 3.6z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><g transform="translate(44 79)"><g opacity=".6"><path style="stroke-width:1.4" d="M0.0 -25.0L0.0 -35.5M0.0 -27.6L-3.6 -31.3M0.0 -27.6L3.6 -31.3M0.0 -31.5L-2.9 -34.9M0.0 -31.5L2.9 -34.9M21.7 -12.5L30.7 -17.8M23.9 -13.8L25.3 -18.7M23.9 -13.8L28.9 -12.6M27.3 -15.8L28.7 -20.0M27.3 -15.8L31.6 -14.9M21.7 12.5L30.7 17.7M23.9 13.8L28.9 12.6M23.9 13.8L25.3 18.7M27.3 15.8L31.6 14.9M27.3 15.8L28.7 20.0M0.0 25.0L0.0 35.5M0.0 27.6L3.6 31.3M0.0 27.6L-3.6 31.3M0.0 31.5L2.9 34.9M0.0 31.5L-2.9 34.9M-21.7 12.5L-30.7 17.8M-23.9 13.8L-25.3 18.7M-23.9 13.8L-28.9 12.6M-27.3 15.8L-28.7 20.0M-27.3 15.8L-31.6 14.9M-21.7 -12.5L-30.7 -17.8M-23.9 -13.8L-28.9 -12.6M-23.9 -13.8L-25.3 -18.7M-27.3 -15.8L-31.6 -14.9M-27.3 -15.8L-28.7 -20.0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="30.0" cy="0.0" r="1.8"/><circle cx="15.0" cy="26.0" r="1.8"/><circle cx="-15.0" cy="26.0" r="1.8"/><circle cx="-30.0" cy="0.0" r="1.8"/><circle cx="-15.0" cy="-26.0" r="1.8"/><circle cx="15.0" cy="-26.0" r="1.8"/></g></g><g transform="translate(44 79) scale(1.3333333333333333)">${pip('middle')}</g>`;

/** What's on the jack. pip: gives the suit's symbol for a place on the card. */
const JACK = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M7.5 .3q-1.8 0-3.4-.7q-1.5-.7-2.5-2.1q-.3-.5-.3-1.1q0-.8 .6-1.3q.6-.5 1.2-.5q.5 0 .9 .2q.5 .3 .8 .7q.7 .6 1.3 .8q.6 .2 1.4 .2q.9 0 1.7-.4q.9-.5 1.4-1.3q.5-.8 .5-1.7l0-13.2q0-.8 .6-1.4q.6-.5 1.3-.5q.9 0 1.5 .5q.5 .6 .5 1.4l0 13.2q0 1.9-1 3.6q-1 1.6-2.7 2.6q-1.7 1-3.8 1z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path d="M21 120C22 106 31 97 44 97S66 106 67 120Z"/><g color="${GOLD}"><path d="M24.5 96C35 103 53 103 63.5 96C64 99 63.5 101 62 103L44 120.5L26 103C24.5 101 24 99 24.5 96Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/></g><g color="${FACE}"><g transform="translate(44 108.2) scale(0.39333333333333337)">${pip('court')}</g></g><g transform="translate(2.64 5.97) scale(.94)"><path d="M25 68C21.5 58 21.5 48 24.5 42C31 44.5 37.5 50 40.5 57Z"/><path d="M27.5 61C26 55.5 26 51 27.3 47.5C31 50 34 53 35.5 56.5Z" color="${FACE}" opacity="0.5"/><g transform="matrix(-1 0 0 1 88 0)"><path d="M25 68C21.5 58 21.5 48 24.5 42C31 44.5 37.5 50 40.5 57Z"/><path d="M27.5 61C26 55.5 26 51 27.3 47.5C31 50 34 53 35.5 56.5Z" color="${FACE}" opacity="0.5"/></g><path d="M44 51C57.5 51 66.5 60 67.5 71.5C68 79 66 85 62 90C57.5 95.5 52 99.5 44 99.5S30.5 95.5 26 90C22 85 20 79 20.5 71.5C21.5 60 30.5 51 44 51Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><path opacity=".55" d="M44 51.5C32.5 51.5 24.5 59 22.5 69C26 65 31.5 64 36 67C40 70 42.5 76 44 82C45.5 76 48 70 52 67C56.5 64 62 65 65.5 69C63.5 59 55.5 51.5 44 51.5Z" color="${FACE}"/><ellipse cx="34.5" cy="61.5" rx="3" ry="2.1" transform="rotate(-14 34.5 61.5)"/><ellipse cx="53.5" cy="61.5" rx="3" ry="2.1" transform="rotate(14 53.5 61.5)"/><g color="${FACE}"><circle cx="33.5" cy="74" r="3.1"/><circle cx="54.5" cy="74" r="3.1"/><path d="M39.5 85.5C39.5 83 48.5 83 48.5 85.5C48.5 88.3 45.8 90 44 90S39.5 88.3 39.5 85.5Z"/><path d="M40.5 92.5H47.5C47.7 96.5 46 98.3 44 98.3S40.3 96.5 40.5 92.5Z"/><path style="stroke-width:1.6" d="M44 89V91.5Q40.5 94.8 36.5 92M44 91.5Q47.5 94.8 51.5 92" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><circle cx="34.5" cy="73.1" r="1.1"/><circle cx="55.5" cy="73.1" r="1.1"/><path d="M42.3 93.8H45.7C45.7 96 45 97 44 97S42.3 96 42.3 93.8Z"/><g transform="translate(38.5 57) rotate(-15) scale(0.8)" color="${GOLD}"><path d="M5-9C8-17 16-23 26-23C25-15 18-8 9-5Z" opacity="0.5"/><path d="M-15 .5C-19-5-14-12.5-4-13C7-13.5 15-9 16-3C16.3 0 14 1 10 .8C2 .4-7-.6-15 .5Z"/></g></g>`;

/** What's on the queen. pip: gives the suit's symbol for a place on the card. */
const QUEEN = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M20.7-3q.6 0 1.1 .5q.5 .4 .5 1q0 .6-.5 1.2q-.6 .5-1.5 .9q-1 .4-2 .7q-.9 .2-1.7 .2q-1.8 0-2.9-.3q-1-.3-1.7-.7q-.7-.4-1.3-.7q-.6-.3-1.5-.3q-.5 0-.8 .2q-.4 .2-.8 .4q-.4 .1-1 .1q-.8 0-1.2-.5q-.5-.5-.5-1q0-1.1 1-1.4l5.9-2l2.6 .6l-5.6 1.8l1.7-.8q1 0 1.7 .3q.8 .2 1.5 .6q.7 .3 1.4 .6q.7 .3 1.7 .3q.7 0 1.3-.3q.5-.2 .9-.5q.5-.3 .9-.6q.4-.3 .8-.3zM20.6-12.9q0 2-.7 3.7q-.7 1.7-2 3q-1.3 1.3-3.1 2q-1.8 .7-3.9 .7q-2.2 0-3.9-.7q-1.8-.7-3.1-2q-1.3-1.3-2-3q-.8-1.7-.8-3.7q0-1.9 .8-3.6q.7-1.7 2-3q1.3-1.3 3.1-2q1.7-.8 3.9-.8q2.1 0 3.9 .8q1.8 .7 3.1 2q1.3 1.3 2 3q.7 1.7 .7 3.6zM16.9-12.9q0-1.7-.8-3.1q-.8-1.5-2.1-2.3q-1.4-.8-3.1-.8q-1.8 0-3.2 .8q-1.3 .8-2.1 2.3q-.7 1.4-.7 3.1q0 1.8 .7 3.2q.8 1.4 2.1 2.3q1.4 .8 3.2 .8q1.7 0 3.1-.8q1.3-.9 2.1-2.3q.8-1.4 .8-3.2z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path d="M42 58C45 71 50 82 59.5 87.5C63.5 89.5 66.5 88 67 84C63.5 80 62.5 74.5 64.5 69C69 70 72 73.5 73 78C76 75.5 80 75.5 83 77.5C81.5 83 77.5 86.5 74 88.5C75 100 67 113 49 115.5C35 117.5 21 116 16 105.5C12 96.5 14 85 15 76.5C11.5 74.5 9.5 71.5 10.5 68C11.5 64.5 14 62.5 16 60C18 51.5 26 47 33.5 49C38 50.2 41 53.5 42 58Z"/><path d="M29 97.5C37 95 45 99.5 48.5 106.5C50.5 111 54 115 58.5 117.5C52 120.5 41 119.5 34.5 113C30.5 108.5 28 102 29 97.5Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><g color="${FACE}"><circle cx="26" cy="62.5" r="3.6"/><ellipse cx="11.8" cy="68" rx="2.2" ry="1.8"/><path style="stroke-width:1.5" d="M13 71.5Q17 74 20.5 71.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path style="stroke-width:1" d="M18.5 67.5L27 70M18 69.5L25.5 74" opacity="0.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M56 100h.1M61 96h.1M62 103h.1M55 107h.1" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" opacity="0.5"/><g transform="translate(38.5 87) scale(0.5333333333333333)">${pip('court')}</g></g><circle cx="27.2" cy="61.3" r="1.2"/><g transform="translate(29.5 52.6) rotate(-6) scale(0.7)" color="${GOLD}"><path d="M0-20.5C2.5-16 6-13.5 6-7H-6C-6-13.5-2.5-16 0-20.5ZM-10.5-14.5C-8-12-6.8-10-6.7-6L-11.5-4C-12.3-8.5-12-11.5-10.5-14.5ZM10.5-14.5C8-12 6.8-10 6.7-6L11.5-4C12.3-8.5 12-11.5 10.5-14.5Z"/><path d="M-16 1.5C-13-6-7-8.5 0-8.5S13-6 16 1.5C11-2.5 5.5-4 0-4S-11-2.5-16 1.5Z"/><circle cx="-15.5" cy="-6" r="1.7"/><circle cx="15.5" cy="-6" r="1.7"/><circle cx="0" cy="-12.2" r="2" color="${FACE}"/></g>`;

/** What's on the king. pip: gives the suit's symbol for a place on the card. */
const KING = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M17.5 0q-.9-0-1.4-.7l-7.3-9.6l2.9-2.9l7.5 9.9q.4 .6 .4 1.3q0 .9-.6 1.4q-.7 .6-1.5 .6zM17.9-22.2q.7 0 1.2 .7q.5 .6 .5 1.2q0 .7-.6 1.2l-13.1 12.6l-.2-4.5l10.6-10.4q.8-.8 1.6-.8zM4.3 0q-.9-0-1.4-.6q-.5-.5-.5-1.3l0-18.2q0-.8 .5-1.4q.6-.5 1.5-.5q.8 0 1.4 .5q.5 .6 .5 1.4l0 18.2q0 .8-.5 1.3q-.6 .6-1.5 .6z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path d="M12 120C13 105 26 97 44 97S75 105 76 120Z"/><circle cx="26.5" cy="59" r="7"/><circle cx="61.5" cy="59" r="7"/><circle cx="27" cy="59.5" r="3.2" color="${FACE}" opacity="0.5"/><circle cx="61" cy="59.5" r="3.2" color="${FACE}" opacity="0.5"/><path d="M44 53C57.5 53 66 62 66 74C66 81 63.5 85.5 60 89C58 98 52 103 44 103S30 98 28 89C24.5 85.5 22 81 22 74C22 62 30.5 53 44 53Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><g color="${FACE}"><path style="stroke-width:1.6" d="M32.5 93C31.5 85 36 80.5 44 80.5S56.5 85 55.5 93" opacity="0.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M38 84.5C38 81.5 50 81.5 50 84.5C50 88 46.5 90 44 90S38 88 38 84.5Z"/><path style="stroke-width:1.7" d="M44 90V93Q40.5 97 36.5 94.5M44 93Q47.5 97 51.5 94.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="34" cy="75" r="2.6"/><circle cx="54" cy="75" r="2.6"/><g transform="translate(44 112.3) scale(0.4266666666666667)">${pip('court')}</g></g><circle cx="34.8" cy="74.2" r=".9"/><circle cx="54.8" cy="74.2" r=".9"/><g transform="translate(44 58.5) rotate(0) scale(0.98)" color="${GOLD}"><path d="M-14 0L-17-13.5L-8.5-7L0-17L8.5-7L17-13.5L14 0C5 2.5-5 2.5-14 0Z"/><circle cx="-17.5" cy="-15" r="2.2"/><circle cx="17.5" cy="-15" r="2.2"/><circle cx="0" cy="-19" r="2.5"/></g>`;

/** What's on the back. n: the start of its ids. It looks the same upside down. */
const BACK = (n) =>
  `<defs><clipPath id="${n}-in"><rect x="5" y="5" width="78" height="118" rx="4"/></clipPath><linearGradient id="${n}-night" x2="0" y2="1"><stop stop-color="#101f3a"/><stop offset=".5" stop-color="#3f7f92"/><stop offset="1" stop-color="#101f3a"/></linearGradient><linearGradient id="${n}-green" x2="0" y2="1"><stop offset=".1" stop-color="#5cefbb" stop-opacity="0"/><stop offset=".95" stop-color="#5cefbb" stop-opacity=".95"/></linearGradient><linearGradient id="${n}-violet" x2="0" y2="1"><stop offset=".1" stop-color="#b98cff" stop-opacity="0"/><stop offset=".95" stop-color="#b98cff" stop-opacity=".85"/></linearGradient></defs><rect width="88" height="128" fill="#20354a"/><g clip-path="url(#${n}-in)"><rect x="5" y="5" width="78" height="118" fill="url(#${n}-night)"/><g id="${n}-half"><path d="M5 5H83V12.5C74 17 62 9 47 13S18 17 5 10.5Z" fill="url(#${n}-green)" opacity=".75"/><path d="M5 12C18 24 32 6 48 14S74 26 83 12V36C72 46 62 30 48 33S20 46 5 32Z" fill="url(#${n}-violet)"/><path d="M5 22C16 13 27 33 41 26S65 12 83 27V50C67 36 56 52 42 47S18 38 5 50Z" fill="url(#${n}-green)"/><path d="M11 46V26M15.5 43V27M20 41V24M26 42V27M31 44V30M37 46V26M43 47V30M49 48V27M55 46V25M60 44V22M66 41V20M71 42V22M76 45V26" stroke="#d6fff0" stroke-opacity=".16" stroke-width=".7"/><path d="M12 18h.1M24 19.5h.1M35 20h.1M46 18.5h.1M59 21h.1M70 19h.1M78 22h.1" stroke="#fff" stroke-width="1.1" stroke-linecap="round"/><path d="M5 65V52L15 40.5L23 50L32 38.5L44 54L54 43L62 52L71 39.5L83 53V65Z" fill="#5b8fa8"/><path d="M15 40.5L10.5 45.7L13 47L15 44.8L17.5 48L19.3 45.7ZM32 38.5L26.8 45.2L29.5 47.2L32 44L35 48L37.5 45.6ZM71 39.5L65.7 46.1L68.5 48L71 45L74 48.5L76.8 46Z" fill="#f2fffb"/><path d="M5 65V58L20 49.5L34 60L56 50.5L70 59L83 54V65Z" fill="#2c526b"/><path d="M8 65L11 58L14 65ZM15 65L17.5 59.5L20 65ZM67 65L70 57.5L73 65ZM74 65L77 59L80 65Z" fill="#17304a"/></g><use href="#${n}-half" transform="rotate(180 44 64)"/><path d="M5 64H83" stroke="#d6fff0" stroke-opacity=".8" stroke-width=".7"/><circle cx="44" cy="64" r="14" fill="#17304a"/><circle cx="44" cy="64" r="14" fill="none" stroke="#c9fff0" stroke-width="1.1"/><g transform="translate(44 64)" fill="none" stroke="#f2fffb" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><g transform="rotate(0)"><path d="M0 0V-10.5M0-4L2.5-6.3M0-4L-2.5-6.3M0-7.3L2.2-9.3M0-7.3L-2.2-9.3"/></g><g transform="rotate(60)"><path d="M0 0V-10.5M0-4L2.5-6.3M0-4L-2.5-6.3M0-7.3L2.2-9.3M0-7.3L-2.2-9.3"/></g><g transform="rotate(120)"><path d="M0 0V-10.5M0-4L2.5-6.3M0-4L-2.5-6.3M0-7.3L2.2-9.3M0-7.3L-2.2-9.3"/></g><g transform="rotate(180)"><path d="M0 0V-10.5M0-4L2.5-6.3M0-4L-2.5-6.3M0-7.3L2.2-9.3M0-7.3L-2.2-9.3"/></g><g transform="rotate(240)"><path d="M0 0V-10.5M0-4L2.5-6.3M0-4L-2.5-6.3M0-7.3L2.2-9.3M0-7.3L-2.2-9.3"/></g><g transform="rotate(300)"><path d="M0 0V-10.5M0-4L2.5-6.3M0-4L-2.5-6.3M0-7.3L2.2-9.3M0-7.3L-2.2-9.3"/></g></g><rect x="7.5" y="7.5" width="73" height="113" rx="3" fill="none" stroke="#c9fff0" stroke-opacity=".5" stroke-width=".9"/></g>${LINE}`;
