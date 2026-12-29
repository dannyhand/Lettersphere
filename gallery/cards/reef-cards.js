/*! Reef's cards, from Atmospheric Solitaire (https://atmosolitaire.com)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/AtmosphericSolitaire
 *  The letters are drawn from the font Lilita One (SIL Open Font License). */
//
// Reef: two clownfish going round each other between the corals. The court is a clownfish, a
// seahorse and a turtle, and bubbles go around the aces.
//
// To use them in a project of your own, copy this file: it needs nothing else. Each function gives
// an SVG, as text, for a height in pixels:
//
//   <div id="hand"></div>
//   <script type="module">
//     import { back, ace, jack, queen, king } from './reef-cards.js';
//     document.getElementById('hand').innerHTML = back(200) + queen(200, 'hearts');
//   </script>
//
// The suits are 'diamonds', 'hearts', 'spades' and 'clubs'. (Open the page from a web server:
// browsers don't load modules from a file.)
//
// Made by tools/export-cards.mjs in Atmospheric Solitaire. Change the deck there, not this file.

const FACE = '#26346c'; // the card, and what's cut out of the drawings
const EDGE = '#6473b0'; // the line around it
const GOLD = '#ffd65a'; // hats, crowns and other treasures
const COLOURS = { diamonds: '#ff9180', hearts: '#ff9180', spades: '#f4f6ff', clubs: '#f4f6ff' };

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
  const n = `reef-card-${++cards}`;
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
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M16.2 .1q-2.7 0-2.9-.9l-1-4l-5 0l-.9 3.8q-.2 1-3 1q-1.5 0-2.2-.2q-.7-.1-.7-.2l5.5-21.2q0-.2 4.3-.2q4.3 0 4.3 .2l5.4 21.2q0 .2-1.5 .3q-1.4 .2-2.3 .2zM8.1-8.8l3.3 0l-1.4-6.5l-.2 0z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><g transform="translate(44 79)"><path style="stroke-width:1.5" opacity=".6" d="M-4.2 -28.5a4.2 4.2 0 1 0 8.4 0a4.2 4.2 0 1 0 -8.4 0ZM9.9 -29.1a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0ZM17.0 -20.2a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0 -6.4 0ZM24.7 -10.9a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0ZM26.9 -0.0a4.6 4.6 0 1 0 9.2 0a4.6 4.6 0 1 0 -9.2 0ZM23.7 10.9a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0ZM18.5 20.2a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0 -3.4 0ZM8.5 29.1a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0ZM-2.1 28.5a2.1 2.1 0 1 0 4.2 0a2.1 2.1 0 1 0 -4.2 0ZM-15.2 26.3a4.3 4.3 0 1 0 8.6 0a4.3 4.3 0 1 0 -8.6 0ZM-23.9 22.3a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0ZM-29.3 10.9a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM-30.8 0.0a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0 -4.6 0ZM-33.0 -12.1a3.9 3.9 0 1 0 7.8 0a3.9 3.9 0 1 0 -7.8 0ZM-22.0 -20.2a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0ZM-13.7 -26.3a2.8 2.8 0 1 0 5.6 0a2.8 2.8 0 1 0 -5.6 0Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="translate(44 79) scale(1.3333333333333333)">${pip('middle')}</g>`;

/** What's on the jack. pip: gives the suit's symbol for a place on the card. */
const JACK = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M0.3-2.8q0-.9 .5-2.1q.5-1.2 1.2-1.7q1.2 .9 2.4 .9l.9-.1q1.7-.5 1.8-2.7l0-8l-2.5 0q-.5 0-.8-1.3q0-.7 0-1.4q0-.7 0-1.3q.3-1.4 .8-1.4l7.4 0q.7 0 1 .4q.3 .3 .3 .8l0 14.8q0 3.1-2.1 4.7q-2 1.5-4.9 1.5q-2.8 0-4.4-.8q-1.6-.8-1.6-2.3z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path d="M24 86C16 73 7 69 6 76C5.5 81 10 83 10 86S5.5 91 6 96C7 103 16 99 24 86Z"/><path d="M58 71C50 59 33 60 27 74ZM50 102C46 112 34 112 30 98Z" opacity="0.5"/><path d="M77 86C68 69 46 65 29 76C25 79 23 82 23 86S25 93 29 96C46 107 68 103 77 86Z"/><g color="${FACE}"><path d="M64.5 73.5C60 81 60 91 64.5 98.5L58.5 100.8C53 92 53 80 58.5 71.2ZM34 74C30.5 81.5 30.5 90.5 34 98L29 95.5C26 89 26 83 29 76.5Z"/><circle cx="69" cy="82" r="2.7"/><g transform="translate(44.5 86) scale(0.5666666666666667)">${pip('court')}</g></g><circle cx="69.6" cy="81.5" r="1.2"/><path style="stroke-width:1.4" d="M12.0 63.0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM18.5 53.5a2 2 0 1 0 4 0a2 2 0 1 0 -4 0ZM13.1 46.0a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(58 73) rotate(14) scale(0.85)" color="${GOLD}"><path d="M5-9C8-17 16-23 26-23C25-15 18-8 9-5Z" opacity="0.5"/><path d="M-15 .5C-19-5-14-12.5-4-13C7-13.5 15-9 16-3C16.3 0 14 1 10 .8C2 .4-7-.6-15 .5Z"/></g>`;

/** What's on the queen. pip: gives the suit's symbol for a place on the card. */
const QUEEN = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M0.9-12.6q0-4.7 2.5-7.1q2.6-2.4 6.7-2.4q4.1 0 6.6 2.3q2.5 2.4 2.5 7.2q0 3.7-1.6 6q-1.5 2.3-4.2 3.1l3 2q.2 .1 .2 .4q0 .2-.6 1q-.7 .8-1.6 1.2q-.9 .4-1.4 .4q-.4 0-.7-.3l-4.2-4.3q-3.3-.6-5.2-3q-2-2.4-2-6.5zM10-17q-1.3 0-2.3 1.1q-.9 1.2-.9 3.3q0 2.2 .9 3.3q.9 1.1 2.3 1.1q1.5 0 2.4-1.1q.9-1.2 .9-3.3q0-2.1-.9-3.3q-1-1.1-2.4-1.1z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path d="M58 72C68 70 72 82 59 90Z" opacity="0.5"/><path d="M48 55C59 58 64 70 62 81C60 91 51 97 50 104C49.5 108.5 53 110.5 55.5 109C57.5 107.5 56.5 105 54.8 105.3C54.5 103 57.5 101.5 60 103.5C63.5 106.5 62 114 55.5 115.5C47 117.5 40.5 111.5 41.5 102.5C42.5 95 46 93 44 89.5C41 85.5 34 84.5 33.5 78.5C33 73.5 37.5 71.5 38 70L25.5 71.5C22.5 71.5 22 66.5 25 66L35.5 62C37 56.5 42 53.5 48 55Z"/><g color="${FACE}"><circle cx="42" cy="62" r="2.4"/><path style="stroke-width:1.5" d="M36 77.5L40 76M37.5 82.5L41 81M45 97.5L50 98.5M43.5 103L48 103" opacity="0.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(50.5 78) scale(0.5)">${pip('court')}</g></g><circle cx="41.6" cy="62" r="1.1"/><g transform="translate(46.5 57) rotate(10) scale(0.72)" color="${GOLD}"><path d="M0-20.5C2.5-16 6-13.5 6-7H-6C-6-13.5-2.5-16 0-20.5ZM-10.5-14.5C-8-12-6.8-10-6.7-6L-11.5-4C-12.3-8.5-12-11.5-10.5-14.5ZM10.5-14.5C8-12 6.8-10 6.7-6L11.5-4C12.3-8.5 12-11.5 10.5-14.5Z"/><path d="M-16 1.5C-13-6-7-8.5 0-8.5S13-6 16 1.5C11-2.5 5.5-4 0-4S-11-2.5-16 1.5Z"/><circle cx="-15.5" cy="-6" r="1.7"/><circle cx="15.5" cy="-6" r="1.7"/><circle cx="0" cy="-12.2" r="2" color="${FACE}"/></g>`;

/** What's on the king. pip: gives the suit's symbol for a place on the card. */
const KING = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M7.8-.4q0 .4-2.9 .4l-1.8-.1q-1.5-.1-1.5-.4l0-21q0-.5 3.1-.5q3.1 0 3.1 .5l0 8l3.8-8q.2-.4 2.5-.4q4.2 0 4.4 .7q0 .1 0 .1l-5.5 9.9l6.3 8.7q0 0-.5 .5q-1.5 1.2-3.4 2q-.6 .2-1.2 .2l-.8-.1q-1-.2-1.5-1.3l-3.6-6.8l-.5 0z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path d="M70 91C73 99 77 103 81 103C82 97 80 90 74 86ZM40 95C44 104 49 109 55 110C56 103 53 97 49 93Z" opacity="0.5"/><path d="M34 91C31 103 23 112 13 113.5C13 104 19 95 26 89Z"/><path d="M31 88C22 88 17 83 15 79C8 78 7 71 10 67C14 62 22 62 26 67C29 71 28 75 33 80Z"/><path d="M23 90C22 73 35 64 50 64S77 73 77 90C63 97 38 97 23 90Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><g color="${FACE}"><path style="stroke-width:1.7" d="M27 86C41 91 60 91 73 86M37 69L34 87.5M63 69L66 87.5M34 78L27 77M66 78L73 77" opacity="0.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="15.5" cy="70" r="2.1"/><path style="stroke-width:1.3" d="M10.5 75Q13 76.5 15.5 75.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(50 78.5) scale(0.5666666666666667)">${pip('court')}</g></g><g transform="translate(18.5 65.5) rotate(-6) scale(0.66)" color="${GOLD}"><path d="M-14 0L-17-13.5L-8.5-7L0-17L8.5-7L17-13.5L14 0C5 2.5-5 2.5-14 0Z"/><circle cx="-17.5" cy="-15" r="2.2"/><circle cx="17.5" cy="-15" r="2.2"/><circle cx="0" cy="-19" r="2.5"/></g>`;

/** What's on the back. n: the start of its ids. It looks the same upside down. */
const BACK = (n) =>
  `<defs><clipPath id="${n}-in"><rect x="5" y="5" width="78" height="118" rx="4"/></clipPath><linearGradient id="${n}-sea" x2="0" y2="1"><stop stop-color="#23307c"/><stop offset=".5" stop-color="#3d74cf"/><stop offset="1" stop-color="#23307c"/></linearGradient></defs><rect width="88" height="128" fill="#26346c"/><g clip-path="url(#${n}-in)"><rect x="5" y="5" width="78" height="118" fill="url(#${n}-sea)"/><g id="${n}-half"><path d="M5 115C20 109 34 113 46 116S72 112 83 114V123H5Z" fill="#7d6cc2"/><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M18 118V97M18 109L10 101V93M18 104L26 96V88M18 98L15 90V84M26 97L31 92M10 98L7 94" stroke="#ff8a73" stroke-width="3.8"/><path d="M18 118V97M18 109L10 101V93M18 104L26 96V88M18 98L15 90V84" stroke="#ffb39f" stroke-width="1"/><path d="M71 118V95M71 108L79 99V92M71 104L63 96V89M71 97L73 88V83M63 97L58 92" stroke="#ef6aa9" stroke-width="3.6"/><path d="M71 118V95M71 108L79 99V92M71 104L63 96V89M71 97L73 88V83" stroke="#ffa7cf" stroke-width="1"/><path d="M37 118C33 112 40 107 36 101S39 94 37 90M54 118C58 113 52 108 55.5 103S53 97 54.5 94" stroke="#36c3ae" stroke-width="2.2"/></g><g fill="#ffcf54"><rect x="42" y="101" width="5" height="18" rx="2.5"/><rect x="47.5" y="106" width="4.6" height="13" rx="2.3"/></g><g fill="#a8671e"><ellipse cx="44.5" cy="103" rx="1.5" ry="1"/><ellipse cx="49.8" cy="107.8" rx="1.4" ry=".9"/></g><path d="M22 119A7 6 0 0 1 36 119Z" fill="#ffa157"/><path d="M25.5 118C26 115 28 114 29 114.5M33 118C32 115.5 30.5 115.5 30 117" stroke="#c9682f" stroke-width=".9" fill="none"/><path d="M22.4 80.0a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0ZM18.9 73.0a1.1 1.1 0 1 0 2.2 0a1.1 1.1 0 1 0 -2.2 0ZM63.7 80.0a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0ZM67.0 71.0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0ZM72.0 76.0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0Z" fill="none" stroke="#cfe6ff" stroke-width=".8"/><g transform="translate(43 77) rotate(-7)"><g stroke="#2b1b3f" stroke-width=".9" stroke-linejoin="round"><path d="M-10 0C-14-7-20-9-20.5-5.5C-21-2.5-18.5-1.5-18.5 0S-21 2.5-20.5 5.5C-20 9-14 7-10 0Z" fill="#ff9a45"/><path d="M7-7.5C3-14-6-13-9-5.5ZM2 8C0 13-6 13-8 6Z" fill="#f47a2c"/><path d="M16.5 0C12-9 0-11-9-5C-11-3.5-12-1.5-12 0S-11 3.5-9 5C0 11 12 9 16.5 0Z" fill="#ff8b3a"/><path d="M8.5-7C5.5-3 5.5 3 8.5 7L4.5 8.3C1.5 3.5 1.5-3.5 4.5-8.3ZM-2.5-8.5C-4.5-3-4.5 3-2.5 8.5L-6 6.9C-8 2.5-8-2.5-6-6.9Z" fill="#fff"/><path d="M1 1C-2 1-3.5 4-1.5 6C1 6 3.5 3.5 1 1Z" fill="#f47a2c"/></g><circle cx="11.8" cy="-2.4" r="1.7" fill="#2b1b3f"/><circle cx="12.3" cy="-3" r=".6" fill="#fff"/></g></g><use href="#${n}-half" transform="rotate(180 44 64)"/><rect x="7.5" y="7.5" width="73" height="113" rx="3" fill="none" stroke="#bfe0ff" stroke-opacity=".55" stroke-width=".9"/></g>${LINE}`;
