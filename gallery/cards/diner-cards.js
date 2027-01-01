/*! Diner's cards, from Atmospheric Solitaire (https://atmosolitaire.com)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/AtmosphericSolitaire
 *  The letters are drawn from the font Fugaz One (SIL Open Font License). */
//
// Diner: a record in the lights of the jukebox, above a floor in black and white. The court is a
// hamburger, a milkshake and the jukebox itself. A star of the 1950s is cut out of the suits, and
// the grooves of a record go around the aces.
//
// To use them in a project of your own, copy this file: it needs nothing else. Each function gives
// an SVG, as text, for a height in pixels:
//
//   <div id="hand"></div>
//   <script type="module">
//     import { back, ace, jack, queen, king } from './diner-cards.js';
//     document.getElementById('hand').innerHTML = back(200) + queen(200, 'hearts');
//   </script>
//
// The suits are 'diamonds', 'hearts', 'spades' and 'clubs'. (Open the page from a web server:
// browsers don't load modules from a file.)
//
// Made by tools/export-cards.mjs in Atmospheric Solitaire. Change the deck there, not this file.

const FACE = '#113b43'; // the card, and what's cut out of the drawings
const EDGE = '#5fa9ab'; // the line around it
const GOLD = '#ffcf6b'; // hats, crowns and other treasures
const COLOURS = { diamonds: '#ff9080', hearts: '#ff9080', spades: '#fff3dc', clubs: '#fff3dc' };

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
  const n = `diner-card-${++cards}`;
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
  middle: [
    `<path d="M-2-14Q0-16.4 2-14L11.4-2Q12.9 0 11.4 2L2 14Q0 16.4-2 14L-11.4 2Q-12.9 0-11.4-2Z"/><g transform="translate(0 0) scale(.86)" color="${FACE}"><path fill="currentColor" d="M0.0 -9.4L0.8 -0.8L9.4 -0.0L0.8 0.8L0.0 9.4L-0.8 0.8L-9.4 0.0L-0.8 -0.8ZM3.8 -3.8L1.1 -0.0L3.8 3.8L0.0 1.1L-3.8 3.8L-1.1 0.0L-3.8 -3.8L-0.0 -1.1Z"/><circle r="1.8"/></g>`,
    `<path d="M0 14.6C-2.6 14.6-14.6 5.4-14.6-4.4C-14.6-10-10.9-13.6-7-13.6C-3.8-13.6-1.3-11.9 0-9.3C1.3-11.9 3.8-13.6 7-13.6C10.9-13.6 14.6-10 14.6-4.4C14.6 5.4 2.6 14.6 0 14.6Z"/><g transform="translate(0 -1.4) scale(.86)" color="${FACE}"><path fill="currentColor" d="M0.0 -9.4L0.8 -0.8L9.4 -0.0L0.8 0.8L0.0 9.4L-0.8 0.8L-9.4 0.0L-0.8 -0.8ZM3.8 -3.8L1.1 -0.0L3.8 3.8L0.0 1.1L-3.8 3.8L-1.1 0.0L-3.8 -3.8L-0.0 -1.1Z"/><circle r="1.8"/></g>`,
    `<path d="M0-15.2C1.5-15.2 2.3-13.4 3.4-12C6.6-7.9 14.2-3.4 14.2 3.9C14.2 8.7 10.8 11 7.5 11C5.2 11 3.2 10 2 8.4C2.2 10.5 3.3 12 4.7 12.9C5.9 13.7 5.3 15 4 15H-4C-5.3 15-5.9 13.7-4.7 12.9C-3.3 12-2.2 10.5-2 8.4C-3.2 10-5.2 11-7.5 11C-10.8 11-14.2 8.7-14.2 3.9C-14.2-3.4-6.6-7.9-3.4-12C-2.3-13.4-1.5-15.2 0-15.2Z"/><g transform="translate(0 2.2) scale(.86)" color="${FACE}"><path fill="currentColor" d="M0.0 -9.4L0.8 -0.8L9.4 -0.0L0.8 0.8L0.0 9.4L-0.8 0.8L-9.4 0.0L-0.8 -0.8ZM3.8 -3.8L1.1 -0.0L3.8 3.8L0.0 1.1L-3.8 3.8L-1.1 0.0L-3.8 -3.8L-0.0 -1.1Z"/><circle r="1.8"/></g>`,
    `<path d="M0-15.2C4-15.2 6.9-12 6.9-8.3C6.9-6.5 6.2-4.9 5.1-3.7C5.9-4 6.8-4.2 7.7-4.2C11.5-4.2 14.4-1.2 14.4 2.6C14.4 6.4 11.4 9.4 7.6 9.4C5.3 9.4 3.3 8.3 2.1 6.7C2.2 9.6 3.3 11.8 4.7 12.8C5.9 13.6 5.3 15 4 15H-4C-5.3 15-5.9 13.6-4.7 12.8C-3.3 11.8-2.2 9.6-2.1 6.7C-3.3 8.3-5.3 9.4-7.6 9.4C-11.4 9.4-14.4 6.4-14.4 2.6C-14.4-1.2-11.5-4.2-7.7-4.2C-6.8-4.2-5.9-4-5.1-3.7C-6.2-4.9-6.9-6.5-6.9-8.3C-6.9-12-4 -15.2 0-15.2Z"/><g transform="translate(0 1.6) scale(.86)" color="${FACE}"><path fill="currentColor" d="M0.0 -9.4L0.8 -0.8L9.4 -0.0L0.8 0.8L0.0 9.4L-0.8 0.8L-9.4 0.0L-0.8 -0.8ZM3.8 -3.8L1.1 -0.0L3.8 3.8L0.0 1.1L-3.8 3.8L-1.1 0.0L-3.8 -3.8L-0.0 -1.1Z"/><circle r="1.8"/></g>`,
  ],
};
PIPS.court = PIPS.corner;

/** What's on the ace. pip: gives the suit's symbol for a place on the card. */
const ACE = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M11.5 0l.1-4.8l-5.1 0l-1.5 4.8l-5.8 0l7.9-22l10 0l.2 22zM10.2-16.7l-2.4 7.8l4 0l.3-7.8z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><g transform="translate(44 79)"><g opacity=".62"><circle style="stroke-width:2.6" r="34.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g style="stroke-width:1.1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle r="31.6" stroke-dasharray="74 25.3"/><circle r="29.2" stroke-dasharray="66 25.7" stroke-dashoffset="-4"/><circle r="26.8" stroke-dasharray="60 24.2" stroke-dashoffset="-8"/></g></g></g><g transform="translate(44 79) scale(1.3333333333333333)">${pip('middle')}</g>`;

/** What's on the jack. pip: gives the suit's symbol for a place on the card. */
const JACK = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M7.3 .4q-7.3 0-7.3-5.3q0-.8 .2-1.8l.3-2.3l5.5 0l-.1 1.1q-.2 .7-.2 1.5q0 .8 .4 1.3q.7 .8 2.1 .8q1.4 0 2.2-.8q.9-.7 1.3-2.8l2.5-14.1l5.4 0l-2.5 14.5q-.7 4.1-3.1 6q-2.3 1.9-6.7 1.9z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path d="M14 106H74L69.4 120H18.6Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><g style="stroke-width:1.4" opacity=".6" color="${FACE}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 111H32M56 111H71M18.4 116H33M55 116H69.6M22 107V111M27 111V116M66 107V111M61 111V116"/></g><path d="M10.4 107.4L18 97L26 103L34 96.4L44 103L54 96.4L62 103L70 97L77.6 107.4Z" color="${FACE}" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><path d="M17 97H71V100C71 104.4 67.6 107 63 107H25C20.4 107 17 104.4 17 100Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><path d="M18.4 88.6H69.6Q73 88.6 73 92.2T69.6 95.8H18.4Q15 95.8 15 92.2T18.4 88.6Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><path d="M14.6 86H73.4L62.4 95.6L52 88.6H34L26.4 93.4Z" color="${GOLD}" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><path d="M12.4 84.4C15 81.4 18 85.6 21.4 83.4S28 85.6 31.6 83.4S38.4 85.6 42 83.4S49 85.6 52.4 83.4S59.4 85.6 63 83.4S70.6 81.6 75.6 84.4C74.4 89 70 87.6 67.4 86.4S61 89 57.6 86.8S50.6 89 47.2 86.8S40.6 89 37 86.8S30 89 26.6 86.8S20 89 17.4 87.2S12.8 87.6 12.4 84.4Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><path d="M16 82C14.6 68.6 27 60.6 44 60.6S73.4 68.6 72 82Q72 83.4 70.4 83.4H17.6Q16 83.4 16 82Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><g color="${FACE}"><path d="M24 71.4L26.8 69.4L27.6 70.6L24.8 72.6ZM61 69.6L63.8 71.4L63 72.6L60.2 70.8ZM30.6 66.4L33.4 65L34 66.2L31.2 67.6ZM66.4 76.4L68.2 78.8L67 79.6L65.2 77.2ZM20.6 77.4L22.2 74.8L23.4 75.6L21.8 78.2Z"/><ellipse cx="37" cy="72.6" rx="3.3" ry="3.9"/><ellipse cx="51" cy="72.6" rx="3.3" ry="3.9"/><path style="stroke-width:1.7" d="M40 79.2C42 80.8 46 80.8 48 79.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><circle cx="37.7" cy="73.2" r="2"/><circle cx="50.3" cy="73.2" r="2"/><g transform="translate(45 62.8) rotate(-5) scale(0.92)" color="${GOLD}"><path d="M5-9C8-17 16-23 26-23C25-15 18-8 9-5Z" opacity="0.5"/><path d="M-15 .5C-19-5-14-12.5-4-13C7-13.5 15-9 16-3C16.3 0 14 1 10 .8C2 .4-7-.6-15 .5Z"/></g><circle cx="44" cy="112.6" r="7.2" color="${FACE}"/><g transform="translate(44 112.6) scale(0.3466666666666667)">${pip('court')}</g>`;

/** What's on the queen. pip: gives the suit's symbol for a place on the card. */
const QUEEN = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M11.2-22.2q6.7 0 6.7 4.7q0 .7-.2 1.6l-1.1 5.7q-.6 2.8-2.3 4.4q-1.7 1.5-4.8 1.8q.3 .9 1.5 1.5q1.2 .5 3 .5l-.1 3.5q-2.1 0-3.7-.4q-1.5-.4-2.4-1q-.9-.7-1.4-1.5q-.8-1.2-.9-2.6q-4.5-.6-4.5-4.5q0-.8 .2-1.7l1.1-5.7q1.2-6.3 8.9-6.3zM8.4-7.7q1.4 0 2.2-.6q.8-.6 1.1-2.3l1-5q.1-.4 .1-.8q0-1.9-2.3-1.9q-2.8 0-3.4 2.7l-.9 5q-.1 .6-.1 1.3q0 1.6 2.3 1.6z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><g transform="rotate(16 60 70)" color="${GOLD}"><path d="M57.4 44H62V82H57.4Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><path style="stroke-width:1.5" d="M57.8 50L61.6 47.6M57.8 57L61.6 54.6M57.8 64L61.6 61.6" color="${FACE}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><path d="M24.6 78H63.4L56.6 109H31.4Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><path d="M38 108H50L51.4 113.6H60Q62.6 114 62.6 117T60 120H28Q25.4 120 25.4 117T28 113.6H36.6Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><g style="stroke-width:1.5" opacity=".7" color="${FACE}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M30.4 84L35 105.6M57.6 84L53 105.6"/></g><path d="M24 82.4C18.6 82 17.4 75 22.6 73C20.8 67.4 26.6 63.4 31.4 65.6C33.4 60 38 58.4 44 58.4S54.6 60 56.6 65.6C61.4 63.4 67.2 67.4 65.4 73C70.6 75 69.4 82 64 82.4C61 84.6 57.4 84 55.4 81.8C52.6 84.8 47 84.8 44 82.4C41 84.8 35.4 84.8 32.6 81.8C30.6 84 27 84.6 24 82.4Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><path style="stroke-width:1.7" d="M23 73.2C24.4 75 26.4 76 28.8 76.2M65 73.2C63.6 75 61.6 76 59.2 76.2" color="${FACE}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g color="${FACE}"><ellipse cx="38.4" cy="73.2" rx="3" ry="3.6"/><ellipse cx="49.8" cy="73.2" rx="3" ry="3.6"/><path style="stroke-width:1.5" d="M41.4 79.2C43 80.8 45.4 80.8 47 79.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><circle cx="39" cy="73.8" r="1.9"/><circle cx="49.2" cy="73.8" r="1.9"/><g transform="translate(44 61) rotate(0) scale(0.88)" color="${GOLD}"><path d="M0-20.5C2.5-16 6-13.5 6-7H-6C-6-13.5-2.5-16 0-20.5ZM-10.5-14.5C-8-12-6.8-10-6.7-6L-11.5-4C-12.3-8.5-12-11.5-10.5-14.5ZM10.5-14.5C8-12 6.8-10 6.7-6L11.5-4C12.3-8.5 12-11.5 10.5-14.5Z"/><path d="M-16 1.5C-13-6-7-8.5 0-8.5S13-6 16 1.5C11-2.5 5.5-4 0-4S-11-2.5-16 1.5Z"/><circle cx="-15.5" cy="-6" r="1.7"/><circle cx="15.5" cy="-6" r="1.7"/><circle cx="0" cy="-12.2" r="2" color="${FACE}"/></g><g color="${FACE}"><g transform="translate(44 95.6) scale(0.4666666666666667)">${pip('court')}</g></g>`;

/** What's on the king. pip: gives the suit's symbol for a place on the card. */
const KING = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M21.9-22l-7 11.1l3.1 10.9l-5.8 0l-2.3-8.1l-2.4 0l-1.4 8.1l-5.5 0l3.9-22l5.5 0l-1.7 9.2l2 0l5.8-9.2z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path d="M14 120V84C14 67 26.4 58 44 58S74 67 74 84V120Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><path fill-rule="evenodd" d="M18.4 120V85C18.4 70 28.8 62.2 44 62.2S69.6 70 69.6 85V120H65V85C65 73 57 66.6 44 66.6S23 73 23 85V120Z" color="${GOLD}"/><g style="stroke-width:1.5" color="${FACE}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 102H23.4M64.6 102H70M18 90H23.4M64.6 90H70M27.4 68.4L30.4 72M60.6 68.4L57.6 72M44 61.8V67"/></g><path d="M27 94V86C27 76.4 33 71 44 71S61 76.4 61 86V94Z" color="${FACE}"/><circle cx="36" cy="84" r="6.6"/><circle cx="52" cy="84" r="6.6"/><g color="${FACE}"><circle cx="36" cy="84" r="3.1"/><circle cx="52" cy="84" r="3.1"/><circle style="stroke-width:.7" cx="36" cy="84" r="4.9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle style="stroke-width:.7" cx="52" cy="84" r="4.9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><circle cx="36.6" cy="84.6" r="1.6"/><circle cx="51.4" cy="84.6" r="1.6"/><g color="${GOLD}"><rect x="28.1" y="96.4" width="3.8" height="3" rx="1"/><rect x="33.7" y="96.4" width="3.8" height="3" rx="1"/><rect x="39.300000000000004" y="96.4" width="3.8" height="3" rx="1"/><rect x="44.9" y="96.4" width="3.8" height="3" rx="1"/><rect x="50.5" y="96.4" width="3.8" height="3" rx="1"/><rect x="56.1" y="96.4" width="3.8" height="3" rx="1"/></g><g style="stroke-width:1.5" opacity=".75" color="${FACE}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M28 104V117M32 104V117"/><g transform="matrix(-1 0 0 1 88 0)"><path d="M28 104V117M32 104V117"/></g></g><circle cx="44" cy="110.4" r="8.4" color="${FACE}"/><g transform="translate(44 110.4) scale(0.4)">${pip('court')}</g><g transform="translate(44 60) rotate(0) scale(0.9)" color="${GOLD}"><path d="M-14 0L-17-13.5L-8.5-7L0-17L8.5-7L17-13.5L14 0C5 2.5-5 2.5-14 0Z"/><circle cx="-17.5" cy="-15" r="2.2"/><circle cx="17.5" cy="-15" r="2.2"/><circle cx="0" cy="-19" r="2.5"/></g>`;

/** What's on the back. n: the start of its ids. It looks the same upside down. */
const BACK = (n) =>
  `<defs><clipPath id="${n}-in"><rect x="5" y="5" width="78" height="118" rx="4"/></clipPath></defs><rect width="88" height="128" fill="#113b43"/><g clip-path="url(#${n}-in)"><rect x="5" y="5" width="78" height="118" fill="#1f6a72"/><g transform="translate(44 64)"><g transform="rotate(0)"><path d="M0 0L-3.6-80H3.6Z" fill="#2b8088"/></g><g transform="rotate(11.25)"><path d="M0 0L-3.6-80H3.6Z" fill="#2b8088"/></g><g transform="rotate(22.5)"><path d="M0 0L-3.6-80H3.6Z" fill="#2b8088"/></g><g transform="rotate(33.75)"><path d="M0 0L-3.6-80H3.6Z" fill="#2b8088"/></g><g transform="rotate(45)"><path d="M0 0L-3.6-80H3.6Z" fill="#2b8088"/></g><g transform="rotate(56.25)"><path d="M0 0L-3.6-80H3.6Z" fill="#2b8088"/></g><g transform="rotate(67.5)"><path d="M0 0L-3.6-80H3.6Z" fill="#2b8088"/></g><g transform="rotate(78.75)"><path d="M0 0L-3.6-80H3.6Z" fill="#2b8088"/></g><g transform="rotate(90)"><path d="M0 0L-3.6-80H3.6Z" fill="#2b8088"/></g><g transform="rotate(101.25)"><path d="M0 0L-3.6-80H3.6Z" fill="#2b8088"/></g><g transform="rotate(112.5)"><path d="M0 0L-3.6-80H3.6Z" fill="#2b8088"/></g><g transform="rotate(123.75)"><path d="M0 0L-3.6-80H3.6Z" fill="#2b8088"/></g><g transform="rotate(135)"><path d="M0 0L-3.6-80H3.6Z" fill="#2b8088"/></g><g transform="rotate(146.25)"><path d="M0 0L-3.6-80H3.6Z" fill="#2b8088"/></g><g transform="rotate(157.5)"><path d="M0 0L-3.6-80H3.6Z" fill="#2b8088"/></g><g transform="rotate(168.75)"><path d="M0 0L-3.6-80H3.6Z" fill="#2b8088"/></g><g transform="rotate(180)"><path d="M0 0L-3.6-80H3.6Z" fill="#2b8088"/></g><g transform="rotate(191.25)"><path d="M0 0L-3.6-80H3.6Z" fill="#2b8088"/></g><g transform="rotate(202.5)"><path d="M0 0L-3.6-80H3.6Z" fill="#2b8088"/></g><g transform="rotate(213.75)"><path d="M0 0L-3.6-80H3.6Z" fill="#2b8088"/></g><g transform="rotate(225)"><path d="M0 0L-3.6-80H3.6Z" fill="#2b8088"/></g><g transform="rotate(236.25)"><path d="M0 0L-3.6-80H3.6Z" fill="#2b8088"/></g><g transform="rotate(247.5)"><path d="M0 0L-3.6-80H3.6Z" fill="#2b8088"/></g><g transform="rotate(258.75)"><path d="M0 0L-3.6-80H3.6Z" fill="#2b8088"/></g><g transform="rotate(270)"><path d="M0 0L-3.6-80H3.6Z" fill="#2b8088"/></g><g transform="rotate(281.25)"><path d="M0 0L-3.6-80H3.6Z" fill="#2b8088"/></g><g transform="rotate(292.5)"><path d="M0 0L-3.6-80H3.6Z" fill="#2b8088"/></g><g transform="rotate(303.75)"><path d="M0 0L-3.6-80H3.6Z" fill="#2b8088"/></g><g transform="rotate(315)"><path d="M0 0L-3.6-80H3.6Z" fill="#2b8088"/></g><g transform="rotate(326.25)"><path d="M0 0L-3.6-80H3.6Z" fill="#2b8088"/></g><g transform="rotate(337.5)"><path d="M0 0L-3.6-80H3.6Z" fill="#2b8088"/></g><g transform="rotate(348.75)"><path d="M0 0L-3.6-80H3.6Z" fill="#2b8088"/></g></g><g id="${n}-counter"><path d="M3 3H85V16.5H3Z" fill="#fff6e6"/><path d="M5 3.5h6.5v6.5h-6.5zM11.5 10h6.5v6.5h-6.5zM18 3.5h6.5v6.5h-6.5zM24.5 10h6.5v6.5h-6.5zM31 3.5h6.5v6.5h-6.5zM37.5 10h6.5v6.5h-6.5zM44 3.5h6.5v6.5h-6.5zM50.5 10h6.5v6.5h-6.5zM57 3.5h6.5v6.5h-6.5zM63.5 10h6.5v6.5h-6.5zM70 3.5h6.5v6.5h-6.5zM76.5 10h6.5v6.5h-6.5z" fill="#14262c"/><path d="M3 18.4H85" stroke="#dbe9ea" stroke-width="3.4"/><path d="M3 17.8H85" stroke="#fff" stroke-width="1"/><path d="M3 21.4H85" stroke="#ff8573" stroke-width="1.4"/><g transform="translate(14.4 31) scale(.7)"><path d="M-2.2-7.4C-3.6-9 -1-10.4-2.2-12.4M2-7.4C.6-9 3.2-10.4 2-12.4" fill="none" stroke="#d6efe9" stroke-width=".9" stroke-linecap="round" opacity=".8"/><path d="M5.4-3.4C9-4.4 9.4 1 5 .8" fill="none" stroke="#fff6e6" stroke-width="1.4"/><path d="M-6-5.6H6C6 .6 3.6 3.2 0 3.2S-6 .6-6-5.6Z" fill="#fff6e6"/><path d="M-5.9-4H5.9L5.7-2.2H-5.7Z" fill="#ff8573"/><ellipse cy="4" rx="8" ry="1.5" fill="#d9e8e4"/></g><path transform="translate(70 31)" d="M0.0 -6.6L0.7 -0.7L6.6 -0.0L0.7 0.7L0.0 6.6L-0.7 0.7L-6.6 0.0L-0.7 -0.7ZM2.7 -2.7L1.0 -0.0L2.7 2.7L0.0 1.0L-2.7 2.7L-1.0 0.0L-2.7 -2.7L-0.0 -1.0Z" fill="#ffd27a"/><path transform="translate(59.6 26.4)" d="M0.0 -3.0L0.4 -0.4L3.0 -0.0L0.4 0.4L0.0 3.0L-0.4 0.4L-3.0 0.0L-0.4 -0.4Z" fill="#fff6e6"/></g><use href="#${n}-counter" transform="rotate(180 44 64)"/><g transform="translate(44 64)"><circle r="38.6" fill="#123d45"/><circle r="35.6" fill="none" stroke="#ff7fb0" stroke-width="4.2"/><circle r="34.844" fill="none" stroke="#fff" stroke-width="0.8400000000000001" opacity=".55"/><circle r="31" fill="none" stroke="#a87cf0" stroke-width="4.2"/><circle r="30.244" fill="none" stroke="#fff" stroke-width="0.8400000000000001" opacity=".55"/><circle r="26.4" fill="none" stroke="#ffc65a" stroke-width="4.2"/><circle r="25.644" fill="none" stroke="#fff" stroke-width="0.8400000000000001" opacity=".55"/><circle r="23.6" fill="#dbe9ea"/><circle r="22.4" fill="#14161d"/><g fill="none" stroke="#3a3f4d" stroke-width=".6"><circle r="20.4"/><circle r="18.4"/><circle r="16.4"/><circle r="14.4"/><circle r="12.4"/></g><g transform="rotate(32)"><path d="M0 0L-3.4-22A22.4 22.4 0 0 1 3.4-22Z" fill="#fff" opacity=".17"/></g><g transform="rotate(212)"><path d="M0 0L-3.4-22A22.4 22.4 0 0 1 3.4-22Z" fill="#fff" opacity=".17"/></g><circle r="9.4" fill="#e2434a"/><circle r="7.6" fill="none" stroke="#ffe3bd" stroke-width=".7"/><path d="M0.0 -6.0L1.0 -2.4L4.2 -4.2L2.4 -1.0L6.0 -0.0L2.4 1.0L4.2 4.2L1.0 2.4L0.0 6.0L-1.0 2.4L-4.2 4.2L-2.4 1.0L-6.0 0.0L-2.4 -1.0L-4.2 -4.2L-1.0 -2.4Z" fill="#ffe3bd"/><path d="M-1.4 0.0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0Z" fill="#14161d"/></g></g>${LINE}`;
