/*! Forest's cards, from Atmospheric Solitaire (https://atmosolitaire.com)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/AtmosphericSolitaire
 *  The letters are drawn from the font Bree Serif (SIL Open Font License). */
//
// Forest: a stag by a pool, and its reflection. The court is a squirrel, a doe and a stag, and
// pine needles go around the aces.
//
// To use them in a project of your own, copy this file: it needs nothing else. Each function gives
// an SVG, as text, for a height in pixels:
//
//   <div id="hand"></div>
//   <script type="module">
//     import { back, ace, jack, queen, king } from './forest-cards.js';
//     document.getElementById('hand').innerHTML = back(200) + queen(200, 'hearts');
//   </script>
//
// The suits are 'diamonds', 'hearts', 'spades' and 'clubs'. (Open the page from a web server:
// browsers don't load modules from a file.)
//
// Made by tools/export-cards.mjs in Atmospheric Solitaire. Change the deck there, not this file.

const FACE = '#1b2d24'; // the card, and what's cut out of the drawings
const EDGE = '#587065'; // the line around it
const GOLD = '#ffcf5c'; // hats, crowns and other treasures
const COLOURS = { diamonds: '#ff7668', hearts: '#ff7668', spades: '#e9f5ee', clubs: '#e9f5ee' };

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
  const n = `forest-card-${++cards}`;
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
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M2.2-3.7l5.4-15.4l-2.1-.2l0-2.7l7.6 0l6.7 19.1l0 0l1.9 .1l0 2.8l-8.5 0l0-2.7l1.3-.1q.5 0 .7-.2q.2-.2 .1-.8l-.7-2l-7.8 0l-1 2.9l2 .1l0 2.8l-7.6 0l0-2.7l1.1-.1q.7 0 .9-.9zM10.7-18.3l-3.1 9.4l6.2 0l-3-9.4z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><g transform="translate(44 79)"><path style="stroke-width:1.4" opacity=".55" d="M0.0 -28.5L4.7 -33.7M2.0 -28.4L4.9 -23.0M4.5 -28.1L9.9 -32.5M6.4 -27.8L8.4 -21.9M8.8 -27.1L14.9 -30.6M10.7 -26.4L11.7 -20.4M12.9 -25.4L19.5 -27.9M14.7 -24.4L14.8 -18.3M16.8 -23.1L23.6 -24.5M18.3 -21.8L17.5 -15.7M20.2 -20.2L27.2 -20.5M21.5 -18.7L19.7 -12.8M23.1 -16.8L30.0 -16.0M24.2 -15.1L21.5 -9.6M25.4 -12.9L32.1 -11.1M26.2 -11.1L22.7 -6.1M27.1 -8.8L33.5 -5.9M27.7 -6.9L23.4 -2.5M28.1 -4.5L34.0 -0.6M28.4 -2.5L23.5 1.2M28.5 -0.0L33.7 4.7M28.4 2.0L23.0 4.9M28.1 4.5L32.5 9.9M27.8 6.4L21.9 8.4M27.1 8.8L30.6 14.9M26.4 10.7L20.4 11.7M25.4 12.9L27.9 19.5M24.4 14.7L18.3 14.8M23.1 16.8L24.5 23.6M21.8 18.3L15.7 17.5M20.2 20.2L20.5 27.2M18.7 21.5L12.8 19.7M16.8 23.1L16.0 30.0M15.1 24.2L9.6 21.5M12.9 25.4L11.1 32.1M11.1 26.2L6.1 22.7M8.8 27.1L5.9 33.5M6.9 27.7L2.5 23.4M4.5 28.1L0.6 34.0M2.5 28.4L-1.2 23.5M0.0 28.5L-4.7 33.7M-2.0 28.4L-4.9 23.0M-4.5 28.1L-9.9 32.5M-6.4 27.8L-8.4 21.9M-8.8 27.1L-14.9 30.6M-10.7 26.4L-11.8 20.4M-12.9 25.4L-19.5 27.9M-14.7 24.4L-14.8 18.3M-16.8 23.1L-23.6 24.5M-18.3 21.8L-17.5 15.7M-20.2 20.2L-27.2 20.5M-21.5 18.7L-19.7 12.8M-23.1 16.8L-30.0 16.0M-24.2 15.1L-21.5 9.6M-25.4 12.9L-32.1 11.1M-26.2 11.1L-22.7 6.1M-27.1 8.8L-33.5 5.9M-27.7 6.9L-23.4 2.5M-28.1 4.5L-34.0 0.6M-28.4 2.5L-23.5 -1.2M-28.5 0.0L-33.7 -4.7M-28.4 -2.0L-23.0 -4.9M-28.1 -4.5L-32.5 -9.9M-27.8 -6.4L-21.9 -8.4M-27.1 -8.8L-30.6 -14.9M-26.4 -10.7L-20.4 -11.8M-25.4 -12.9L-27.9 -19.5M-24.4 -14.7L-18.3 -14.8M-23.1 -16.8L-24.5 -23.6M-21.8 -18.3L-15.7 -17.5M-20.2 -20.2L-20.5 -27.2M-18.7 -21.5L-12.8 -19.7M-16.8 -23.1L-16.0 -30.0M-15.1 -24.2L-9.6 -21.5M-12.9 -25.4L-11.1 -32.1M-11.1 -26.2L-6.1 -22.7M-8.8 -27.1L-5.9 -33.5M-6.9 -27.7L-2.5 -23.4M-4.5 -28.1L-0.6 -34.0M-2.5 -28.4L1.2 -23.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="translate(44 79) scale(1.3333333333333333)">${pip('middle')}</g>`;

/** What's on the jack. pip: gives the suit's symbol for a place on the card. */
const JACK = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M13-4.4q-.6 4.8-6.5 4.8q-3.1 0-5.6-1.4l0-5.7l3.4-.3l0 2.6q0 .5 .1 .8q.2 .2 .7 .4q.6 .2 1.8 .2q1.1 0 1.7-.7q.5-.7 .5-2.3l0-13.1l-2.6-.1l0-2.8l8.7 0l0 2.7l-1.1 .1q-1 .1-1 1l0 10.3q0 2.3-.1 3.5z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path d="M52 114C70 116 81 103 78 88C75.5 76 65 72 65.5 62C66 55 73.5 54.5 74 60C74.3 63.5 70.5 64.5 69 62.5C68.5 69 78 71 82 63C86.5 53 77 43.5 67 45C55 47 50.5 59 54.5 70C57 78 58 80 57 88Z"/><path d="M37 75C52 73 62 85 61 99C60 110 54 115.5 45 115.5H27C22.5 115.5 22.5 110 27 109.5C30 109 32 108 32.5 105C27 97 28 83 37 75Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><path d="M41 60L46.5 47L50.5 62Z"/><path d="M17.5 73C18.5 64 27 57.5 36 58C46 58.5 51.5 65 50.5 73C49.5 81 41 84 34 83C27.5 82.5 16.5 81 17.5 73Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><g color="${GOLD}"><path d="M14.5 90H26.5C27 97 24 102 20.5 104C17 102 14 97 14.5 90Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><path d="M12 92C12 86.5 16 84 20.5 84S29 86.5 29 92C23 90.5 18 90.5 12 92Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><path style="stroke-width:1.8" d="M20.5 84L21.5 80.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><path style="stroke-width:7.5" d="M37 92L26.5 93.5" stroke="currentColor" stroke-width="2" stroke-linejoin="round" paint-order="stroke" fill="none" stroke-linecap="round"/><path style="stroke-width:4.6" d="M39 92L26.5 93.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g color="${FACE}"><circle cx="30" cy="69.5" r="2.6"/><g transform="translate(47.5 102) scale(0.5)">${pip('court')}</g></g><circle cx="29.5" cy="69" r="1.1"/><circle cx="19" cy="74" r="1.3" color="${FACE}"/><g transform="translate(36 60.5) rotate(-10) scale(0.88)" color="${GOLD}"><path d="M5-9C8-17 16-23 26-23C25-15 18-8 9-5Z" opacity="0.5"/><path d="M-15 .5C-19-5-14-12.5-4-13C7-13.5 15-9 16-3C16.3 0 14 1 10 .8C2 .4-7-.6-15 .5Z"/></g>`;

/** What's on the queen. pip: gives the suit's symbol for a place on the card. */
const QUEEN = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M19.1-12.6q0 3.7-1.7 6q-1.7 2.4-4.8 3.2l0 0q2.3 .1 4.5 1.3q1.5 .9 3.5 .9q.5 0 1 0l-.4 2.7q-.4 0-.8 0l-3-.5q-2-.6-3.8-1.4q-2.1-.9-3.8-.9q-.9 0-1.8 .2l.5-2.1q-7.3-.8-7.3-9.4q0-2.6 .8-4.5q.8-2 2.2-3.1q2.7-2.1 6.3-2.1q3.7 0 6.1 2.3q2.5 2.4 2.5 7.4zM5-12.7q0 7 5.3 7q2.8 0 4-2.1q1-1.9 1-4.7q0-2.4-1-4.5q-.5-1.1-1.5-1.8q-1.1-.6-2.8-.6q-1.6 0-2.9 1q-1.2 1-1.6 2.5q-.5 1.4-.5 3.2z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path d="M31 70C22 60 11 60 7 64C10 75 21 79 31 76.5Z"/><path d="M26 70.5C20 65 14.5 64.5 12 66C15 72 21 74.5 26.5 73.5Z" color="${FACE}" opacity="0.5"/><g transform="matrix(-1 0 0 1 88 0)"><path d="M31 70C22 60 11 60 7 64C10 75 21 79 31 76.5Z"/><path d="M26 70.5C20 65 14.5 64.5 12 66C15 72 21 74.5 26.5 73.5Z" color="${FACE}" opacity="0.5"/></g><path d="M19 120C20 107 31 101 44 101S68 107 69 120Z"/><path d="M44 58C54 58 60 64.5 59.5 74C59 83 54.5 89 53 96C52 101.5 49 104.5 44 104.5S36 101.5 35 96C33.5 89 29 83 28.5 74C28 64.5 34 58 44 58Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><g color="${FACE}"><ellipse cx="35" cy="78" rx="2.9" ry="3.5"/><ellipse cx="53" cy="78" rx="2.9" ry="3.5"/><path d="M39.5 94.5H48.5C48 98 46 99.5 44 100C42 99.5 40 98 39.5 94.5Z"/></g><circle cx="35.7" cy="77" r="1.3"/><circle cx="52.3" cy="77" r="1.3"/><g color="${FACE}"><path d="M39 67h.1M49 67h.1M44 71.5h.1" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity="0.5"/><path style="stroke-width:1.3" d="M31.5 76L29.8 74.5M56.5 76L58.2 74.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(44 112.5) scale(0.4)">${pip('court')}</g></g><g transform="translate(44 60.5) rotate(0) scale(0.85)" color="${GOLD}"><path d="M0-20.5C2.5-16 6-13.5 6-7H-6C-6-13.5-2.5-16 0-20.5ZM-10.5-14.5C-8-12-6.8-10-6.7-6L-11.5-4C-12.3-8.5-12-11.5-10.5-14.5ZM10.5-14.5C8-12 6.8-10 6.7-6L11.5-4C12.3-8.5 12-11.5 10.5-14.5Z"/><path d="M-16 1.5C-13-6-7-8.5 0-8.5S13-6 16 1.5C11-2.5 5.5-4 0-4S-11-2.5-16 1.5Z"/><circle cx="-15.5" cy="-6" r="1.7"/><circle cx="15.5" cy="-6" r="1.7"/><circle cx="0" cy="-12.2" r="2" color="${FACE}"/></g>`;

/** What's on the king. pip: gives the suit's symbol for a place on the card. */
const KING = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M3.1-3.9l0-15.2l-1.9-.1l0-2.8l8 0l0 2.7l-1.1 .1q-1 .1-1 1l0 7.3l6.8-8.2l-1.9-.1l0-2.8l7.8 0l0 2.7l-1.1 .1q-.7 0-1.4 .9l-4.7 5.8l5.9 9.6l1.7 .1l0 2.8l-8.4 0l0-2.7l1-.1q.7 0 .7-.5q0-.2-.2-.5l-3.3-5.7l-2.9 3.5l0 3.1l1.9 .1l0 2.8l-7.9 0l0-2.7l1.1-.1q.4 0 .7-.3q.2-.2 .2-.8z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path style="stroke-width:3.4" d="M35 62C31 53 19 56 14.5 41M26 55.3C21 57 14 56.5 9.5 51.5M19.5 51C21.5 47 21 44 24 40.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g transform="matrix(-1 0 0 1 88 0)"><path style="stroke-width:3.4" d="M35 62C31 53 19 56 14.5 41M26 55.3C21 57 14 56.5 9.5 51.5M19.5 51C21.5 47 21 44 24 40.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="translate(6.5 15) scale(.8)"><path d="M31 70C22 60 11 60 7 64C10 75 21 79 31 76.5Z"/><path d="M26 70.5C20 65 14.5 64.5 12 66C15 72 21 74.5 26.5 73.5Z" color="${FACE}" opacity="0.5"/></g><g transform="matrix(-.8 0 0 .8 81.5 15)"><path d="M31 70C22 60 11 60 7 64C10 75 21 79 31 76.5Z"/><path d="M26 70.5C20 65 14.5 64.5 12 66C15 72 21 74.5 26.5 73.5Z" color="${FACE}" opacity="0.5"/></g><path d="M19 120C20 107 31 101 44 101S68 107 69 120Z"/><path d="M44 58C54 58 60 64.5 59.5 74C59 83 54.5 89 53 96C52 101.5 49 104.5 44 104.5S36 101.5 35 96C33.5 89 29 83 28.5 74C28 64.5 34 58 44 58Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><g color="${FACE}"><ellipse cx="35" cy="78" rx="2.9" ry="3.5"/><ellipse cx="53" cy="78" rx="2.9" ry="3.5"/><path d="M39.5 94.5H48.5C48 98 46 99.5 44 100C42 99.5 40 98 39.5 94.5Z"/></g><circle cx="35.7" cy="77" r="1.3"/><circle cx="52.3" cy="77" r="1.3"/><g color="${FACE}"><path style="stroke-width:1.6" d="M44 70V84" opacity="0.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(44 112.5) scale(0.4)">${pip('court')}</g></g><g transform="translate(44 61) rotate(0) scale(0.82)" color="${GOLD}"><path d="M-14 0L-17-13.5L-8.5-7L0-17L8.5-7L17-13.5L14 0C5 2.5-5 2.5-14 0Z"/><circle cx="-17.5" cy="-15" r="2.2"/><circle cx="17.5" cy="-15" r="2.2"/><circle cx="0" cy="-19" r="2.5"/></g>`;

/** What's on the back. n: the start of its ids. It looks the same upside down. */
const BACK = (n) =>
  `<defs><clipPath id="${n}-in"><rect x="5" y="5" width="78" height="118" rx="4"/></clipPath><linearGradient id="${n}-mist" x2="0" y2="1"><stop stop-color="#164635"/><stop offset=".25" stop-color="#4d9576"/><stop offset=".5" stop-color="#b9e3c6"/><stop offset=".75" stop-color="#4d9576"/><stop offset="1" stop-color="#164635"/></linearGradient></defs><rect width="88" height="128" fill="#1b2d24"/><g clip-path="url(#${n}-in)"><rect x="5" y="5" width="78" height="118" fill="url(#${n}-mist)"/><g id="${n}-half"><circle cx="44" cy="25" r="17" fill="#eafadf" opacity=".16"/><circle cx="44" cy="25" r="10" fill="#f0fbe4" opacity=".9"/><path d="M13 32.0L15.2 37.6L14.0 36.6L16.0 43.3L14.4 42.2L16.9 48.9L14.7 47.9L17.7 54.6L15.1 53.5L18.5 60.2L15.5 59.2L13.55 62H12.45L10.5 59.2L7.5 60.2L10.9 53.5L8.3 54.6L11.3 47.9L9.2 48.9L11.6 42.2L10.0 43.3L12.0 36.6L10.8 37.6ZM23 38.0L25.0 42.5L23.9 41.7L25.8 47.0L24.2 46.2L26.5 51.5L24.6 50.7L27.3 56.0L24.9 55.2L28.0 60.6L25.3 59.7L23.5 62H22.5L20.8 59.7L18.0 60.6L21.1 55.2L18.8 56.0L21.4 50.7L19.5 51.5L21.8 46.2L20.3 47.0L22.1 41.7L21.0 42.5ZM33 44.0L34.6 47.4L33.7 46.8L35.2 50.8L34.0 50.1L35.8 54.2L34.3 53.5L36.4 57.5L34.5 56.9L37.0 60.9L34.8 60.3L33.4 62H32.6L31.2 60.3L29.0 60.9L31.5 56.9L29.6 57.5L31.7 53.5L30.2 54.2L32.0 50.1L30.8 50.8L32.3 46.8L31.4 47.4ZM56 43.0L57.6 46.6L56.7 45.9L58.2 50.1L57.0 49.5L58.8 53.7L57.3 53.1L59.4 57.3L57.5 56.6L60.0 60.9L57.8 60.2L56.4 62H55.6L54.2 60.2L52.0 60.9L54.5 56.6L52.6 57.3L54.7 53.1L53.2 53.7L55.0 49.5L53.8 50.1L55.3 45.9L54.4 46.6ZM65 36.0L67.0 40.9L65.9 40.0L67.8 45.8L66.2 44.9L68.5 50.7L66.6 49.8L69.3 55.6L66.9 54.6L70.0 60.4L67.3 59.5L65.5 62H64.5L62.8 59.5L60.0 60.4L63.1 54.6L60.8 55.6L63.4 49.8L61.5 50.7L63.8 44.9L62.3 45.8L64.1 40.0L63.0 40.9ZM75 31.0L77.2 36.8L76.0 35.7L78.0 42.7L76.4 41.6L78.8 48.5L76.7 47.4L79.7 54.3L77.1 53.2L80.5 60.1L77.5 59.1L75.55 62H74.45L72.5 59.1L69.5 60.1L72.9 53.2L70.3 54.3L73.3 47.4L71.2 48.5L73.6 41.6L72.0 42.7L74.0 35.7L72.8 36.8Z" fill="#7fbf9d"/><path d="M9 24.0L11.8 31.5L10.3 30.1L12.9 39.0L10.7 37.6L13.9 46.6L11.2 45.2L14.9 54.1L11.7 52.7L16.0 61.6L12.2 60.2L9.7 64H8.3L5.8 60.2L2.0 61.6L6.3 52.7L3.0 54.1L6.8 45.2L4.1 46.6L7.3 37.6L5.1 39.0L7.7 30.1L6.2 31.5ZM19 34.0L21.4 39.6L20.1 38.6L22.3 45.3L20.5 44.2L23.2 50.9L20.9 49.9L24.1 56.6L21.3 55.5L25.0 62.2L21.7 61.2L19.6 64H18.4L16.3 61.2L13.0 62.2L16.7 55.5L13.9 56.6L17.1 49.9L14.8 50.9L17.5 44.2L15.7 45.3L17.9 38.6L16.6 39.6ZM70 32.0L72.4 38.0L71.1 36.9L73.3 44.0L71.5 42.9L74.2 50.0L71.9 48.9L75.1 56.1L72.3 54.9L76.0 62.1L72.7 61.0L70.6 64H69.4L67.3 61.0L64.0 62.1L67.7 54.9L64.9 56.1L68.1 48.9L65.8 50.0L68.5 42.9L66.7 44.0L68.9 36.9L67.6 38.0ZM80 23.0L82.8 30.7L81.3 29.3L83.8 38.4L81.7 37.0L84.9 46.1L82.2 44.7L86.0 53.8L82.7 52.4L87.0 61.5L83.2 60.1L80.7 64H79.3L76.8 60.1L73.0 61.5L77.3 52.4L74.0 53.8L77.8 44.7L75.1 46.1L78.3 37.0L76.2 38.4L78.7 29.3L77.2 30.7Z" fill="#3f8465"/><path d="M3 10.0L6.4 20.2L4.5 18.3L7.7 30.3L5.1 28.4L8.9 40.5L5.7 38.6L10.2 50.6L6.3 48.7L11.5 60.8L6.8 58.9L3.85 64H2.15L-0.8 58.9L-5.5 60.8L-0.3 48.7L-4.2 50.6L0.3 38.6L-2.9 40.5L0.9 28.4L-1.7 30.3L1.5 18.3L-0.4 20.2ZM13 37.0L15.2 42.1L14.0 41.1L16.0 47.2L14.4 46.2L16.9 52.2L14.7 51.3L17.7 57.3L15.1 56.4L18.5 62.4L15.5 61.4L13.55 64H12.45L10.5 61.4L7.5 62.4L10.9 56.4L8.3 57.3L11.3 51.3L9.2 52.2L11.6 46.2L10.0 47.2L12.0 41.1L10.8 42.1ZM76 36.0L78.2 41.3L77.0 40.3L79.0 46.5L77.4 45.5L79.8 51.8L77.7 50.8L80.7 57.1L78.1 56.1L81.5 62.3L78.5 61.3L76.55 64H75.45L73.5 61.3L70.5 62.3L73.9 56.1L71.3 57.1L74.3 50.8L72.2 51.8L74.6 45.5L73.0 46.5L75.0 40.3L73.8 41.3ZM86 10.0L89.4 20.2L87.5 18.3L90.7 30.3L88.1 28.4L92.0 40.5L88.7 38.6L93.2 50.6L89.3 48.7L94.5 60.8L89.8 58.9L86.85 64H85.15L82.2 58.9L77.5 60.8L82.7 48.7L78.8 50.6L83.3 38.6L80.0 40.5L83.9 28.4L81.3 30.3L84.5 18.3L82.6 20.2Z" fill="#12382a"/><path d="M20 64C28 61.5 36 60.8 44 60.8S60 61.5 68 64Z" fill="#1a4a37"/><g fill="#0c2219" transform="translate(0 -2.5)"><g transform="translate(33 38.5)"><path d="M6.5 12C9 10.5 16 10.3 19 11C21.3 11.6 21.7 14 20.7 16C18 17.3 10 17.5 7.5 16.5C6 15.5 5.5 13.5 6.5 12ZM5.8 14.5L3.3 6.8L6.7 5.2L10.8 11.2ZM7 5C6 3.8 4.5 3.7 3.5 4.4L.4 6.7C.1 7.5 .9 8.1 1.8 7.9L5.5 7.6ZM6.5 4.8L9.3 3.4L7.7 6ZM20 11.5L22.3 13.5L20.5 14.5Z"/><path fill="none" stroke="#0c2219" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" d="M8 15.5L7.5 25.5M10.5 16L11 25.5M17.5 16L16.9 20.5L17.7 25.5M19.7 15L20.6 20L20 25.5"/><path fill="none" stroke="#0c2219" stroke-width=".95" stroke-linecap="round" d="M5.5 4.2C5 1 2.5-.5 2-3.8M4.8 1.3C3 1.3 1.5 .8 .2-.8M6 4.2C7.5 1.5 9.5 .3 9.5-3.2M7.6 1.3C9.5 1.3 11 .8 12.3-1M3-1.8L4.6-4.2M8.9-1.5L7.5-4.4"/></g></g></g><use href="#${n}-half" transform="rotate(180 44 64)"/><path d="M5 64H83" stroke="#eafbee" stroke-width="1.1" opacity=".85"/><rect x="8" y="8" width="72" height="112" rx="3" fill="none" stroke="#dff5e4" stroke-opacity=".45" stroke-width=".9"/></g>${LINE}`;
