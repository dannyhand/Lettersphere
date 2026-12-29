/*! Midnight's cards, from Atmospheric Solitaire (https://atmosolitaire.com)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/AtmosphericSolitaire
 *  The letters are drawn from the font Josefin Sans (SIL Open Font License). */
//
// Midnight: two sleeping moons around a star, above and below planets with their cities lit. The
// court is a shooting star, the moon and a ringed planet, and the moon's phases go around the
// aces.
//
// To use them in a project of your own, copy this file: it needs nothing else. Each function gives
// an SVG, as text, for a height in pixels:
//
//   <div id="hand"></div>
//   <script type="module">
//     import { back, ace, jack, queen, king } from './midnight-cards.js';
//     document.getElementById('hand').innerHTML = back(200) + queen(200, 'hearts');
//   </script>
//
// The suits are 'diamonds', 'hearts', 'spades' and 'clubs'. (Open the page from a web server:
// browsers don't load modules from a file.)
//
// Made by tools/export-cards.mjs in Atmospheric Solitaire. Change the deck there, not this file.

const FACE = '#1a2338'; // the card, and what's cut out of the drawings
const EDGE = '#56607c'; // the line around it
const GOLD = '#ffd27a'; // hats, crowns and other treasures
const COLOURS = { diamonds: '#ff6b7a', hearts: '#ff6b7a', spades: '#eef2fb', clubs: '#eef2fb' };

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
  const n = `midnight-card-${++cards}`;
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
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M0.4 0l10.4-24l.2 0l10.4 24l-5.2 0l-6.7-16.9l3.3-2.2l-7.9 19.1zM7.5-8.3l6.9 0l1.6 3.8l-9.9 0z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><g transform="translate(44 79)"><g opacity=".6"><path style="stroke-width:1" d="M-4.2 -29.5a4.2 4.2 0 1 0 8.4 0a4.2 4.2 0 1 0-8.4 0M16.7 -20.9a4.2 4.2 0 1 0 8.4 0a4.2 4.2 0 1 0-8.4 0M25.3 -0.0a4.2 4.2 0 1 0 8.4 0a4.2 4.2 0 1 0-8.4 0M16.7 20.9a4.2 4.2 0 1 0 8.4 0a4.2 4.2 0 1 0-8.4 0M-4.2 29.5a4.2 4.2 0 1 0 8.4 0a4.2 4.2 0 1 0-8.4 0M-25.1 20.9a4.2 4.2 0 1 0 8.4 0a4.2 4.2 0 1 0-8.4 0M-33.7 0.0a4.2 4.2 0 1 0 8.4 0a4.2 4.2 0 1 0-8.4 0M-25.1 -20.9a4.2 4.2 0 1 0 8.4 0a4.2 4.2 0 1 0-8.4 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M20.9 -25.1A4.2 4.2 0 0 1 20.9 -16.7A2.3100000000000005 4.2 0 0 0 20.9 -25.1ZM29.5 -4.2A4.2 4.2 0 0 1 29.5 4.2L29.5 -4.2ZM20.9 16.7A4.2 4.2 0 0 1 20.9 25.1A2.3100000000000005 4.2 0 0 1 20.9 16.7ZM0.0 25.3A4.2 4.2 0 0 1 0.0 33.7A4.2 4.2 0 0 1 0.0 25.3ZM-20.9 16.7A4.2 4.2 0 0 0 -20.9 25.1A2.3100000000000005 4.2 0 0 0 -20.9 16.7ZM-29.5 -4.2A4.2 4.2 0 0 0 -29.5 4.2L-29.5 -4.2ZM-20.9 -25.1A4.2 4.2 0 0 0 -20.9 -16.7A2.3100000000000005 4.2 0 0 1 -20.9 -25.1Z"/></g></g><g transform="translate(44 79) scale(1.3333333333333333)">${pip('middle')}</g>`;

/** What's on the jack. pip: gives the suit's symbol for a place on the card. */
const JACK = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M9.6-7q0 2.7-1.2 4.5q-1.2 1.9-3.3 2.9q-2.2 1-4.9 1.1l0 0l0-3.9q2.1-.1 3.4-1.1q1.4-1.1 1.4-3.5l0-15.9l4.6 0z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><g opacity="0.5"><path d="M50 72L80 41L58 80Z"/><path d="M42 68L62 41L52 72Z"/><path d="M58 82L82 62L60 90Z"/></g><path d="M-4.1 -23.1L5.5 -11.2L20.7 -11.0L12.4 1.7L16.9 16.3L2.2 12.3L-10.3 21.1L-11.0 5.9L-23.3 -3.3L-9.0 -8.7Z" transform="translate(39 89)" stroke="currentColor" stroke-width="7" stroke-linejoin="round"/><g color="${FACE}"><circle cx="33" cy="84" r="2.5"/><circle cx="46" cy="83" r="2.5"/><path style="stroke-width:1.8" d="M36 89Q40 92 44 88.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(40.5 98.5) scale(0.4)">${pip('court')}</g></g><g transform="translate(35 67.5) rotate(-10) scale(0.75)" color="${GOLD}"><path d="M5-9C8-17 16-23 26-23C25-15 18-8 9-5Z" opacity="0.5"/><path d="M-15 .5C-19-5-14-12.5-4-13C7-13.5 15-9 16-3C16.3 0 14 1 10 .8C2 .4-7-.6-15 .5Z"/></g>`;

/** What's on the queen. pip: gives the suit's symbol for a place on the card. */
const QUEEN = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M19.3-4.5l7.1 0l0 4.5l-13.1 0zM1.6-11.5q0-2.4 .9-4.5q.9-2.1 2.5-3.8q1.6-1.6 3.7-2.6q2.2-.9 4.6-.9q2.4 0 4.6 .9q2.1 1 3.7 2.6q1.7 1.7 2.6 3.8q.9 2.1 .9 4.5q0 2.4-.9 4.6q-.9 2.1-2.6 3.7q-1.6 1.6-3.7 2.5q-2.2 1-4.6 1q-2.4 0-4.6-1q-2.1-.9-3.7-2.5q-1.6-1.6-2.5-3.7q-.9-2.2-.9-4.6zM6.3-11.5q0 1.5 .5 2.8q.6 1.4 1.6 2.4q.9 1 2.2 1.6q1.3 .5 2.9 .5q1.4 0 2.7-.5q1.3-.6 2.2-1.6q1-1 1.5-2.3q.5-1.4 .5-2.9q0-1.5-.5-2.8q-.6-1.4-1.5-2.4q-1-1-2.3-1.5q-1.2-.6-2.7-.6q-1.6 0-2.8 .6q-1.3 .5-2.3 1.5q-1 1-1.5 2.4q-.5 1.3-.5 2.8z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path d="M59 45C38 45 18 59 18 82S37 118 60 116C67 115.5 70 113 70 113C61 114 53 109 52 103.5C51.5 101 54 100 53 97.5C52.5 96 51 96 51.5 94.5C52 93 54 93 53.5 91C53 88.5 57.5 88.5 59 86.5C60 85 57 82.5 54.5 79C52 75 51.5 67 52.5 61C53.5 54 56 48 59 45Z"/><g color="${FACE}"><path d="M37 77Q42 82 47.5 78M37.5 77.5L34.5 79M40 80L38 82.8M43.5 80.8L43 84" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="38" cy="93" r="4" opacity="0.5"/><path style="stroke-width:1.5" d="M30 104Q34 109 40 111M25 90Q25 96 27 100" opacity="0.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><path style="stroke-width:1.2" d="M60 47L68 62" opacity="0.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(68.5 71) scale(0.5666666666666667)">${pip('court')}</g><g transform="translate(30 60.5) rotate(-40) scale(0.82)" color="${GOLD}"><path d="M0-20.5C2.5-16 6-13.5 6-7H-6C-6-13.5-2.5-16 0-20.5ZM-10.5-14.5C-8-12-6.8-10-6.7-6L-11.5-4C-12.3-8.5-12-11.5-10.5-14.5ZM10.5-14.5C8-12 6.8-10 6.7-6L11.5-4C12.3-8.5 12-11.5 10.5-14.5Z"/><path d="M-16 1.5C-13-6-7-8.5 0-8.5S13-6 16 1.5C11-2.5 5.5-4 0-4S-11-2.5-16 1.5Z"/><circle cx="-15.5" cy="-6" r="1.7"/><circle cx="15.5" cy="-6" r="1.7"/><circle cx="0" cy="-12.2" r="2" color="${FACE}"/></g>`;

/** What's on the king. pip: gives the suit's symbol for a place on the card. */
const KING = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M7.6-14.9l-.1 1.2l.6-.9l7.6-8.5l5.9 0l-9.6 10.4l9.6 12.7l-5.8 0l-7.1-9.8l-1.1 1.1l0 8.7l-4.6 0l0-23.1l4.6 0z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path d="M0.0 -5.0L0.9 -0.9L5.0 -0.0L0.9 0.9L0.0 5.0L-0.9 0.9L-5.0 0.0L-0.9 -0.9Z" transform="translate(17 55)" opacity="0.5"/><path d="M0.0 -4.0L0.7 -0.7L4.0 -0.0L0.7 0.7L0.0 4.0L-0.7 0.7L-4.0 0.0L-0.7 -0.7Z" transform="translate(73.5 56)" opacity="0.5"/><path d="M0.0 -3.0L0.6 -0.6L3.0 -0.0L0.6 0.6L0.0 3.0L-0.6 0.6L-3.0 0.0L-0.6 -0.6Z" transform="translate(18 111)" opacity="0.5"/><g transform="rotate(-14 44 85)"><ellipse style="stroke-width:5" cx="44" cy="88" rx="35" ry="9.5" opacity="0.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><circle cx="44" cy="85" r="23" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><g color="${FACE}"><path d="M32.5 78Q36 81 39.5 78M48.5 78Q52 81 55.5 78" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path style="stroke-width:1.7" d="M40.5 84Q44 87 47.5 84" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="rotate(-14 44 85)"><path d="M9 88A35 9.5 0 0 0 79 88" style="stroke-width:9.5;stroke-linecap:butt" color="${FACE}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 88A35 9.5 0 0 0 79 88" style="stroke-width:5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="translate(69.5 109) scale(0.4666666666666667)">${pip('court')}</g><g transform="translate(44 65) rotate(0) scale(1)" color="${GOLD}"><path d="M-14 0L-17-13.5L-8.5-7L0-17L8.5-7L17-13.5L14 0C5 2.5-5 2.5-14 0Z"/><circle cx="-17.5" cy="-15" r="2.2"/><circle cx="17.5" cy="-15" r="2.2"/><circle cx="0" cy="-19" r="2.5"/></g>`;

/** What's on the back. n: the start of its ids. It looks the same upside down. */
const BACK = (n) =>
  `<defs><clipPath id="${n}-in"><rect x="5" y="5" width="78" height="118" rx="4"/></clipPath><radialGradient id="${n}-night" gradientUnits="userSpaceOnUse" cx="44" cy="64" r="68"><stop stop-color="#2f57b0"/><stop offset=".45" stop-color="#1f3478"/><stop offset="1" stop-color="#101a40"/></radialGradient><linearGradient id="${n}-gold" x2="0" y2="1"><stop stop-color="#ffe9b4"/><stop offset="1" stop-color="#f5bb55"/></linearGradient></defs><rect width="88" height="128" fill="#1a2338"/><g clip-path="url(#${n}-in)"><rect x="5" y="5" width="78" height="118" fill="url(#${n}-night)"/><g id="${n}-half"><g fill="none"><circle cx="44" cy="190" r="80" fill="#0a1230"/><circle cx="44" cy="190" r="83" stroke="#4d8dff" stroke-width="7" opacity=".18"/><circle cx="44" cy="190" r="81.5" stroke="#5f9dff" stroke-width="3.5" opacity=".4"/><circle cx="44" cy="190" r="80.2" stroke="#d5e7ff" stroke-width="1"/></g><path d="M30 114h.1M33 116.5h.1M36 113.5h.1M41 115h.1M45 113h.1M47 116h.1M52 114h.1M57 117h.1M27 118h.1M62 119h.1M39 118.5h.1" stroke="#ffd27a" stroke-width="1.1" stroke-linecap="round"/><path d="M14 80L22 91L17 101M22 91L33 94M58 98L68 91L75 97M68 91L72 80" fill="none" stroke="#a9c4ff" stroke-opacity=".55" stroke-width=".6"/><g fill="#eaf1ff"><path d="M0.0 -3.6L0.6 -0.6L3.6 -0.0L0.6 0.6L0.0 3.6L-0.6 0.6L-3.6 0.0L-0.6 -0.6Z" transform="translate(22 91)"/><path d="M0.0 -4.0L0.7 -0.7L4.0 -0.0L0.7 0.7L0.0 4.0L-0.7 0.7L-4.0 0.0L-0.7 -0.7Z" transform="translate(68 91)"/><path d="M0.0 -2.6L0.5 -0.5L2.6 -0.0L0.5 0.5L0.0 2.6L-0.5 0.5L-2.6 0.0L-0.5 -0.5Z" transform="translate(47 97)"/></g><path d="M14 80h.1M17 101h.1M33 94h.1M58 98h.1M75 97h.1M72 80h.1M12 92h.1M28 82h.1M62 83h.1M40 91h.1M77 87h.1M51 90h.1M26 103h.1M66 103h.1" stroke="#eaf1ff" stroke-width="1.5" stroke-linecap="round"/><path d="M44 46A18 18 0 0 0 44 82A23 23 0 0 1 44 46Z" fill="url(#${n}-gold)"/><path d="M27.5 60.5Q30.5 63 33 60.5M29.5 69Q31.5 71 34 69.8" fill="none" stroke="#8a5a1c" stroke-width="1.1" stroke-linecap="round"/></g><use href="#${n}-half" transform="rotate(180 44 64)"/><path d="M0.0 -9.0L1.6 -1.6L9.0 -0.0L1.6 1.6L0.0 9.0L-1.6 1.6L-9.0 0.0L-1.6 -1.6Z" transform="translate(44 64)" fill="#fff4d6"/><path d="M3.5 -3.5L1.6 -0.0L3.5 3.5L0.0 1.6L-3.5 3.5L-1.6 0.0L-3.5 -3.5L-0.0 -1.6Z" transform="translate(44 64)" fill="#ffd27a"/><circle cx="44" cy="64" r="22.5" fill="none" stroke="#ffd27a" stroke-width=".7"/><circle cx="44" cy="64" r="25" fill="none" stroke="#ffd27a" stroke-opacity=".6" stroke-width="1" stroke-dasharray=".1 3.827" stroke-linecap="round"/><rect x="8" y="8" width="72" height="112" rx="3" fill="none" stroke="#ffd27a" stroke-opacity=".75" stroke-width=".8"/></g>${LINE}`;
