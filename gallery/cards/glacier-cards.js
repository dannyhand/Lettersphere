/*! Glacier's cards, from Atmospheric Solitaire (https://atmosolitaire.com)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/AtmosphericSolitaire
 *  The letters are drawn from the font Kanit (SIL Open Font License). */
//
// Glacier: an iceberg above still water, and its other half below, around two penguins that swim
// in a ring. The court is a penguin, an orca and a humpback whale, and splinters of ice go around
// the aces.
//
// To use them in a project of your own, copy this file: it needs nothing else. Each function gives
// an SVG, as text, for a height in pixels:
//
//   <div id="hand"></div>
//   <script type="module">
//     import { back, ace, jack, queen, king } from './glacier-cards.js';
//     document.getElementById('hand').innerHTML = back(200) + queen(200, 'hearts');
//   </script>
//
// The suits are 'diamonds', 'hearts', 'spades' and 'clubs'. (Open the page from a web server:
// browsers don't load modules from a file.)
//
// Made by tools/export-cards.mjs in Atmospheric Solitaire. Change the deck there, not this file.

const FACE = '#ffffff'; // the card, and what's cut out of the drawings
const EDGE = '#d0d6db'; // the line around it
const GOLD = '#f2a92c'; // hats, crowns and other treasures
const COLOURS = { diamonds: '#d8324a', hearts: '#d8324a', spades: '#12304a', clubs: '#12304a' };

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
  const n = `glacier-card-${++cards}`;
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
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M0.9 0l8.4-22l6.8 0l8.4 22l-6.7 0l-1.8-4.7l-6.6 0l-1.9 4.7zM10.2-9.3l4.9 0l-2.4-6.4z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><g transform="translate(44 79)"><g opacity=".55"><g transform="rotate(0)"><path d="M-3.4-27L0-35.5V-24.5Z"/><path opacity=".6" d="M3.4-27L0-35.5V-24.5Z"/></g><g transform="rotate(30)"><path d="M-2.4-26.5L0-32L2.4-26.5L0-25Z"/></g><g transform="rotate(60)"><path d="M-3.4-27L0-35.5V-24.5Z"/><path opacity=".6" d="M3.4-27L0-35.5V-24.5Z"/></g><g transform="rotate(90)"><path d="M-2.4-26.5L0-32L2.4-26.5L0-25Z"/></g><g transform="rotate(120)"><path d="M-3.4-27L0-35.5V-24.5Z"/><path opacity=".6" d="M3.4-27L0-35.5V-24.5Z"/></g><g transform="rotate(150)"><path d="M-2.4-26.5L0-32L2.4-26.5L0-25Z"/></g><g transform="rotate(180)"><path d="M-3.4-27L0-35.5V-24.5Z"/><path opacity=".6" d="M3.4-27L0-35.5V-24.5Z"/></g><g transform="rotate(210)"><path d="M-2.4-26.5L0-32L2.4-26.5L0-25Z"/></g><g transform="rotate(240)"><path d="M-3.4-27L0-35.5V-24.5Z"/><path opacity=".6" d="M3.4-27L0-35.5V-24.5Z"/></g><g transform="rotate(270)"><path d="M-2.4-26.5L0-32L2.4-26.5L0-25Z"/></g><g transform="rotate(300)"><path d="M-3.4-27L0-35.5V-24.5Z"/><path opacity=".6" d="M3.4-27L0-35.5V-24.5Z"/></g><g transform="rotate(330)"><path d="M-2.4-26.5L0-32L2.4-26.5L0-25Z"/></g></g></g><g transform="translate(44 79) scale(1.3333333333333333)">${pip('middle')}</g>`;

/** What's on the jack. pip: gives the suit's symbol for a place on the card. */
const JACK = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M5.4 .3q-1.4 0-2.7-.1q-1.3-.2-2.5-.6l0-5.4q.8 .4 1.8 .5q1 .2 2.1 .2q1.8 0 2.6-.7q.8-.8 .8-2.5l0-13.7l6.4 0l0 14.7q0 3.6-2.2 5.6q-2.1 2-6.3 2z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><g color="${GOLD}"><ellipse cx="35" cy="116.5" rx="7.5" ry="3" fill="currentColor"/><ellipse cx="53" cy="116.5" rx="7.5" ry="3" fill="currentColor"/></g><path d="M25 77C16.5 84 12.5 95 14.5 104.5C20.5 103 25.5 97 27 90ZM63 77C71.5 84 75.5 95 73.5 104.5C67.5 103 62.5 97 61 90Z"/><path d="M44 53C57.5 53 63.5 62.5 64.5 80C66 102 59.5 116.5 44 116.5S22 102 23.5 80C24.5 62.5 30.5 53 44 53Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><path fill="currentColor" d="M44 65.5C40.5 59.5 30.5 60.5 29.5 69C29 74 31.5 77.5 34.5 80.5C29.5 85.5 28 92.5 29 99.5C30.5 108.5 36.5 112.5 44 112.5S57.5 108.5 59 99.5C60 92.5 58.5 85.5 53.5 80.5C56.5 77.5 59 74 58.5 69C57.5 60.5 47.5 59.5 44 65.5Z" color="${FACE}"/><circle cx="37" cy="70.5" r="2.9"/><circle cx="51" cy="70.5" r="2.9"/><g color="${GOLD}"><path fill="currentColor" d="M39.5 74.5Q44 72 48.5 74.5Q47 80 44 80.5Q41 80 39.5 74.5Z"/></g><g transform="translate(44 96.5) scale(0.6333333333333333)">${pip('court')}</g><path fill="currentColor" d="M37.7 69.5a.9 .9 0 1 0 .1 0ZM51.7 69.5a.9 .9 0 1 0 .1 0Z" color="${FACE}"/><g transform="translate(42.5 59) rotate(-5) scale(0.88)" color="${GOLD}"><path d="M5-9C8-17 16-23 26-23C25-15 18-8 9-5Z" opacity="0.5"/><path d="M-15 .5C-19-5-14-12.5-4-13C7-13.5 15-9 16-3C16.3 0 14 1 10 .8C2 .4-7-.6-15 .5Z"/></g>`;

/** What's on the queen. pip: gives the suit's symbol for a place on the card. */
const QUEEN = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M14.8 1.5q-3.2 0-4.5-1.2q-1.4-1.2-1.4-3.6q-4-.4-6-2.7q-2.1-2.2-2.1-6.7q0-3.4 1.2-5.5q1.2-2.2 3.5-3.1q2.3-1 5.6-1q3.3 0 5.6 1q2.3 .9 3.5 3.1q1.2 2.1 1.2 5.5q0 4.4-2 6.6q-2.1 2.3-5.9 2.8q0 .9 .4 1.2q.4 .3 1.2 .3q.4 0 .9-.1q.6-.1 1-.2l0 3.3q-.4 .1-1.1 .2q-.6 .1-1.1 .1zM11.1-7.8q2.3 0 3.3-1.1q1-1.2 1-3.8q0-2.7-1-3.8q-1-1.2-3.3-1.2q-2.3 0-3.3 1.2q-1 1.1-1 3.8q0 2.6 1 3.8q1 1.1 3.3 1.1z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path d="M41 68C41.5 58 46 50 54.5 46C53.5 54 55 62 60 70Z"/><path d="M9.5 90C9.5 76 21 66 38 66C50.5 66 59.5 71 66 79.5C68.5 82.7 71 82.5 72.5 79.5C70 76 69 71.5 69.5 67C74 68 77 71 78 75.5C80 71.5 83 70 86.5 70C86.5 78 83 84 77 87.5C71.5 97 61 103.5 45.5 105C26 107 9.5 102 9.5 90Z"/><g color="${FACE}"><path d="M10.8 93.5C18 97 25 95.5 33 97C43 99 49 100 55 97.5C57.5 96.5 58.5 92 62.5 91.5C66.5 91.5 66.5 95.5 62 98.5C57 101.8 50 103.3 43 103.6C27 104.3 12.5 101 10.8 93.5Z"/><path d="M57 72C52 74 50.5 79 54 81.5C58 80.5 60.5 78 61.5 75Z" opacity="0.5"/><ellipse cx="31" cy="79" rx="6.5" ry="3.5" transform="rotate(-18 31 79)"/><circle cx="21.5" cy="85" r="2.9"/><path style="stroke-width:1.2" d="M19 83.3L16.8 82.5M20 82L18.5 80.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g><circle cx="20.9" cy="85.3" r="1.3"/><path d="M29.5 95.5C25.5 104 27.5 113 35 119.5C41 113 42 104.5 38 96.5C35.5 93 32 92.5 29.5 95.5Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><g color="${FACE}"><g transform="translate(45.5 84.5) scale(0.48333333333333334)">${pip('court')}</g></g><g transform="translate(27 70.5) rotate(-26) scale(0.72)" color="${GOLD}"><path d="M0-20.5C2.5-16 6-13.5 6-7H-6C-6-13.5-2.5-16 0-20.5ZM-10.5-14.5C-8-12-6.8-10-6.7-6L-11.5-4C-12.3-8.5-12-11.5-10.5-14.5ZM10.5-14.5C8-12 6.8-10 6.7-6L11.5-4C12.3-8.5 12-11.5 10.5-14.5Z"/><path d="M-16 1.5C-13-6-7-8.5 0-8.5S13-6 16 1.5C11-2.5 5.5-4 0-4S-11-2.5-16 1.5Z"/><circle cx="-15.5" cy="-6" r="1.7"/><circle cx="15.5" cy="-6" r="1.7"/><circle cx="0" cy="-12.2" r="2" color="${FACE}"/></g>`;

/** What's on the king. pip: gives the suit's symbol for a place on the card. */
const KING = (pip) =>
  `<g transform="translate(6 28.5)"><path transform="translate(0 0)" d="M1.5 0l0-22l6.5 0l0 7.8l6.6-7.8l7.3 0l-7.7 9l8.3 13l-6.9 0l-5.4-8.9l-2.2 2.5l0 6.4z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><g transform="translate(-4.5 1)" opacity="0.5"><path d="M42 59C40 55 42 51.5 44.5 48C47 51.5 48.5 55 47 59C46 61.5 43 61.5 42 59ZM33 61.5C30.5 58.5 31 55.5 32 52C35.2 53.7 37.2 56.5 36.9 60C36.5 62.7 34.5 63.2 33 61.5Z"/></g><path d="M84 88C84.5 74 72.5 65.5 57 65.5C41.5 65.5 30.5 71.5 23.5 79C20.5 82 17.5 81.5 16.5 78C19.5 74.5 20.5 70.5 20 66C15.5 66.5 12.5 69 11.5 73C9 69 5.5 68 2.5 68.5C2.5 76.5 6.5 83 12.5 86.5C17 97 28 106.5 47 108C68 109.5 83.5 102 84 88Z"/><g color="${FACE}"><path style="stroke-width:1.5" d="M83 89.5C76 91.5 69 91.5 62 88.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path style="stroke-width:1.5" d="M81.5 95C74 97.5 64 97.5 54 94M78 100C70 102 60 101.5 50.5 98.5M71.5 104.5C64 105.5 56 105 48.5 103" opacity="0.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M78 74.5h.1M73 70.5h.1M80.5 80h.1M74.5 78h.1" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" opacity="0.5"/><circle cx="60" cy="82" r="3"/></g><circle cx="60.8" cy="82" r="1.4"/><path d="M49 95C43 101 35 108.5 23.5 116.5C22 118.5 24 119.7 27 119C40 116 51.5 110 56.5 101.5C57.5 97 53.5 93 49 95Z" stroke="${FACE}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/><g color="${FACE}"><g transform="translate(42 83.5) scale(0.5333333333333333)">${pip('court')}</g></g><g transform="translate(63 68) rotate(7) scale(0.9)" color="${GOLD}"><path d="M-14 0L-17-13.5L-8.5-7L0-17L8.5-7L17-13.5L14 0C5 2.5-5 2.5-14 0Z"/><circle cx="-17.5" cy="-15" r="2.2"/><circle cx="17.5" cy="-15" r="2.2"/><circle cx="0" cy="-19" r="2.5"/></g>`;

/** What's on the back. n: the start of its ids. It looks the same upside down. */
const BACK = (n) =>
  `<defs><clipPath id="${n}-in"><rect x="5" y="5" width="78" height="118" rx="4"/></clipPath><linearGradient id="${n}-sky" x2="0" y2="1"><stop stop-color="#2f86d6"/><stop offset=".25" stop-color="#7dbdf0"/><stop offset=".42" stop-color="#cfe9fb"/><stop offset=".58" stop-color="#cfe9fb"/><stop offset=".75" stop-color="#7dbdf0"/><stop offset="1" stop-color="#2f86d6"/></linearGradient><radialGradient id="${n}-deep"><stop stop-color="#2f86d6"/><stop offset="1" stop-color="#0f4f96"/></radialGradient></defs><rect width="88" height="128" fill="#ffffff"/><g clip-path="url(#${n}-in)"><rect x="5" y="5" width="78" height="118" fill="url(#${n}-sky)"/><g id="${n}-half"><path d="M19 27h.1M66 24h.1M75 33h.1M12 37h.1M58 20h.1M27 21h.1M71 20h.1" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/><path d="M44 21L36 35L40 45Z" fill="#ffffff" stroke="#ffffff" stroke-width=".3"/><path d="M44 21L40 45L52 47Z" fill="#d3ebfc" stroke="#d3ebfc" stroke-width=".3"/><path d="M44 21L52 33L52 47Z" fill="#9dcff3" stroke="#9dcff3" stroke-width=".3"/><path d="M36 35L31 31L28 51Z" fill="#e9f6ff" stroke="#e9f6ff" stroke-width=".3"/><path d="M36 35L28 51L40 45Z" fill="#b4daf6" stroke="#b4daf6" stroke-width=".3"/><path d="M31 31L22 51L28 51Z" fill="#ffffff" stroke="#ffffff" stroke-width=".3"/><path d="M52 33L57.5 29.5L62 53Z" fill="#e1f2fd" stroke="#e1f2fd" stroke-width=".3"/><path d="M52 33L52 47L62 53Z" fill="#84c0ed" stroke="#84c0ed" stroke-width=".3"/><path d="M57.5 29.5L66 46L62 53Z" fill="#a8d4f4" stroke="#a8d4f4" stroke-width=".3"/><path d="M66 46L73 42.5L72 57Z" fill="#f2faff" stroke="#f2faff" stroke-width=".3"/><path d="M66 46L62 53L72 57Z" fill="#74b5e8" stroke="#74b5e8" stroke-width=".3"/><path d="M73 42.5L84 61L72 57Z" fill="#a0d0f3" stroke="#a0d0f3" stroke-width=".3"/><path d="M22 51L14 47.5L18 59Z" fill="#d3ebfc" stroke="#d3ebfc" stroke-width=".3"/><path d="M22 51L18 59L28 51Z" fill="#8cc5ef" stroke="#8cc5ef" stroke-width=".3"/><path d="M14 47.5L4 64.2L18 59Z" fill="#ffffff" stroke="#ffffff" stroke-width=".3"/><path d="M28 51L18 59L30 64.2Z" fill="#6cb0e6" stroke="#6cb0e6" stroke-width=".3"/><path d="M18 59L4 64.2L30 64.2Z" fill="#acd6f5" stroke="#acd6f5" stroke-width=".3"/><path d="M28 51L40 45L46 59Z" fill="#e1f2fd" stroke="#e1f2fd" stroke-width=".3"/><path d="M28 51L46 59L30 64.2Z" fill="#93c9f1" stroke="#93c9f1" stroke-width=".3"/><path d="M40 45L52 47L46 59Z" fill="#ffffff" stroke="#ffffff" stroke-width=".3"/><path d="M52 47L62 53L46 59Z" fill="#b8dcf7" stroke="#b8dcf7" stroke-width=".3"/><path d="M46 59L62 53L60 64.2Z" fill="#5ea8e2" stroke="#5ea8e2" stroke-width=".3"/><path d="M46 59L30 64.2L60 64.2Z" fill="#7ab9ea" stroke="#7ab9ea" stroke-width=".3"/><path d="M62 53L72 57L60 64.2Z" fill="#97cbf2" stroke="#97cbf2" stroke-width=".3"/><path d="M72 57L84 61V64.2Z" fill="#5ea8e2" stroke="#5ea8e2" stroke-width=".3"/><path d="M72 57L84 64.2L60 64.2Z" fill="#b8dcf7" stroke="#b8dcf7" stroke-width=".3"/><path d="M4 4H84V7H4ZM12.5 6L9 12L5.5 6ZM20 6L16 16L12 6ZM26 6L23 11.5L20 6ZM34 6L30 14.5L26 6ZM40.5 6L37 11L33.5 6ZM48.5 6L44.5 16.5L40.5 6ZM55.5 6L52 12L48.5 6ZM62.5 6L59 14.5L55.5 6ZM70 6L66 11.5L62 6ZM76.5 6L73 16L69.5 6ZM84 6L80 13L76 6Z" fill="#f4fbff"/><path d="M9 6L9 12L12.5 6ZM16 6L16 16L20 6ZM23 6L23 11.5L26 6ZM30 6L30 14.5L34 6ZM37 6L37 11L40.5 6ZM44.5 6L44.5 16.5L48.5 6ZM52 6L52 12L55.5 6ZM59 6L59 14.5L62.5 6ZM66 6L66 11.5L70 6ZM73 6L73 16L76.5 6ZM80 6L80 13L84 6Z" fill="#b4daf6"/></g><use href="#${n}-half" transform="rotate(180 44 64)"/><circle cx="44" cy="64" r="17.5" fill="#e9f6ff"/><circle cx="44" cy="64" r="15.7" fill="url(#${n}-deep)"/><g transform="translate(44 64)"><path d="M-13.3 1.7L-9.8 .6L-11.2-2.7Z" fill="#f7a823"/><path d="M11.5-3.3L15 1.9L9.6 .3Z" fill="#f7a823"/><path d="M-12.3 -0.5Q-11.5 -0.0 -11.2 -0.3Q-10.9 -0.6 -10.6 -1.0Q-10.2 -1.3 -9.7 -1.7Q-9.3 -2.1 -8.9 -2.4Q-8.4 -2.7 -8.1 -2.9Q-7.7 -3.0 -7.2 -3.2Q-6.6 -3.5 -6.1 -3.7Q-5.5 -3.9 -4.9 -4.1Q-4.3 -4.3 -3.8 -4.5Q-3.3 -4.6 -2.8 -4.7Q-2.4 -4.8 -1.9 -4.8Q-1.5 -4.9 -1.0 -5.0Q-0.4 -5.1 0.1 -5.1Q0.7 -5.2 1.2 -5.2Q1.7 -5.2 2.1 -5.2Q2.5 -5.1 2.8 -5.1Q3.0 -5.0 3.3 -4.9Q3.7 -4.8 4.0 -4.5Q4.4 -4.3 4.8 -4.0Q5.3 -3.7 5.7 -3.4Q6.1 -3.1 6.4 -2.9Q6.7 -2.7 7.1 -2.4Q7.4 -2.1 7.8 -1.8Q8.2 -1.4 8.5 -1.1Q8.8 -0.8 9.1 -0.5Q9.3 -0.2 11.0 -1.3Q12.7 -2.4 12.6 -2.7Q12.5 -2.9 12.4 -3.4Q12.3 -3.8 12.1 -4.4Q11.9 -5.0 11.6 -5.6Q11.3 -6.2 10.9 -6.9Q10.5 -7.5 10.1 -8.0Q9.8 -8.4 9.3 -8.9Q8.8 -9.4 8.3 -10.0Q7.7 -10.5 7.0 -11.0Q6.3 -11.5 5.4 -11.9Q4.5 -12.3 3.6 -12.5Q2.8 -12.7 1.8 -12.9Q0.9 -13.0 0.0 -13.0Q-0.9 -13.1 -1.8 -13.0Q-2.8 -12.9 -3.7 -12.7Q-4.6 -12.4 -5.5 -12.0Q-6.4 -11.6 -7.1 -11.1Q-7.9 -10.6 -8.6 -10.0Q-9.3 -9.4 -9.8 -8.8Q-10.4 -8.2 -10.9 -7.6Q-11.3 -7.0 -11.8 -6.2Q-12.2 -5.5 -12.4 -4.7Q-12.7 -4.0 -12.8 -3.4Q-12.9 -2.7 -12.9 -2.2Q-13.0 -1.6 -13.0 -1.3Q-13.1 -1.0 -12.3 -0.5Z" fill="#0c2743"/><path d="M-9.3 -2.5Q-9.0 -2.1 -8.6 -2.3Q-8.3 -2.6 -7.9 -2.8Q-7.5 -3.1 -7.0 -3.4Q-6.5 -3.7 -6.0 -4.0Q-5.5 -4.2 -5.1 -4.4Q-4.7 -4.5 -4.3 -4.6Q-3.9 -4.7 -3.4 -4.8Q-2.9 -4.9 -2.4 -4.9Q-1.9 -5.0 -1.4 -5.0Q-0.9 -5.0 -0.5 -5.0Q-0.1 -5.0 0.3 -5.0Q0.7 -4.9 1.1 -4.8Q1.5 -4.7 2.0 -4.6Q2.4 -4.5 2.9 -4.4Q3.3 -4.2 3.6 -4.1Q4.0 -4.0 4.3 -3.9Q4.5 -3.8 4.9 -3.6Q5.2 -3.4 5.5 -3.2Q5.9 -3.0 6.2 -2.7Q6.5 -2.5 6.7 -2.3Q7.0 -2.1 7.6 -2.6Q8.2 -3.1 8.1 -3.3Q8.1 -3.6 8.0 -4.0Q7.8 -4.3 7.7 -4.8Q7.5 -5.3 7.2 -5.8Q6.9 -6.3 6.4 -6.8Q6.0 -7.2 5.5 -7.5Q5.0 -7.9 4.5 -8.2Q4.0 -8.4 3.4 -8.7Q2.8 -8.9 2.1 -9.1Q1.5 -9.3 0.8 -9.3Q0.1 -9.4 -0.6 -9.4Q-1.3 -9.3 -1.9 -9.2Q-2.6 -9.1 -3.3 -8.9Q-3.9 -8.7 -4.5 -8.4Q-5.1 -8.2 -5.7 -7.8Q-6.3 -7.5 -6.8 -7.0Q-7.3 -6.6 -7.8 -6.0Q-8.2 -5.5 -8.5 -4.9Q-8.8 -4.4 -9.1 -3.9Q-9.3 -3.5 -9.5 -3.2Q-9.6 -2.9 -9.3 -2.5Z" fill="#fff"/><path d="M0.5 -8.5Q1.2 -9.6 1.0 -9.8Q0.8 -10.0 0.4 -10.3Q0.0 -10.6 -0.4 -11.0Q-0.8 -11.4 -1.3 -11.7Q-1.8 -12.1 -2.4 -12.3Q-2.9 -12.6 -3.5 -12.7Q-4.0 -12.8 -4.6 -12.8Q-5.1 -12.8 -5.6 -12.7Q-6.1 -12.6 -6.5 -12.6Q-6.9 -12.5 -7.2 -12.4Q-7.4 -12.4 -7.5 -12.0Q-7.6 -11.6 -7.3 -11.5Q-7.0 -11.4 -6.7 -11.2Q-6.3 -11.0 -5.9 -10.8Q-5.5 -10.6 -5.1 -10.4Q-4.7 -10.2 -4.4 -10.0Q-4.1 -9.8 -3.8 -9.6Q-3.4 -9.4 -3.0 -9.2Q-2.6 -8.9 -2.1 -8.6Q-1.7 -8.3 -1.3 -8.1Q-0.9 -7.8 -0.5 -7.6Q-0.2 -7.4 0.5 -8.5Z" fill="#0c2743" stroke="#1d5fa8" stroke-width=".5"/><circle cx="9.3" cy="-4.3" r=".95" fill="#fff"/><g transform="rotate(180)"><path d="M-13.3 1.7L-9.8 .6L-11.2-2.7Z" fill="#f7a823"/><path d="M11.5-3.3L15 1.9L9.6 .3Z" fill="#f7a823"/><path d="M-12.3 -0.5Q-11.5 -0.0 -11.2 -0.3Q-10.9 -0.6 -10.6 -1.0Q-10.2 -1.3 -9.7 -1.7Q-9.3 -2.1 -8.9 -2.4Q-8.4 -2.7 -8.1 -2.9Q-7.7 -3.0 -7.2 -3.2Q-6.6 -3.5 -6.1 -3.7Q-5.5 -3.9 -4.9 -4.1Q-4.3 -4.3 -3.8 -4.5Q-3.3 -4.6 -2.8 -4.7Q-2.4 -4.8 -1.9 -4.8Q-1.5 -4.9 -1.0 -5.0Q-0.4 -5.1 0.1 -5.1Q0.7 -5.2 1.2 -5.2Q1.7 -5.2 2.1 -5.2Q2.5 -5.1 2.8 -5.1Q3.0 -5.0 3.3 -4.9Q3.7 -4.8 4.0 -4.5Q4.4 -4.3 4.8 -4.0Q5.3 -3.7 5.7 -3.4Q6.1 -3.1 6.4 -2.9Q6.7 -2.7 7.1 -2.4Q7.4 -2.1 7.8 -1.8Q8.2 -1.4 8.5 -1.1Q8.8 -0.8 9.1 -0.5Q9.3 -0.2 11.0 -1.3Q12.7 -2.4 12.6 -2.7Q12.5 -2.9 12.4 -3.4Q12.3 -3.8 12.1 -4.4Q11.9 -5.0 11.6 -5.6Q11.3 -6.2 10.9 -6.9Q10.5 -7.5 10.1 -8.0Q9.8 -8.4 9.3 -8.9Q8.8 -9.4 8.3 -10.0Q7.7 -10.5 7.0 -11.0Q6.3 -11.5 5.4 -11.9Q4.5 -12.3 3.6 -12.5Q2.8 -12.7 1.8 -12.9Q0.9 -13.0 0.0 -13.0Q-0.9 -13.1 -1.8 -13.0Q-2.8 -12.9 -3.7 -12.7Q-4.6 -12.4 -5.5 -12.0Q-6.4 -11.6 -7.1 -11.1Q-7.9 -10.6 -8.6 -10.0Q-9.3 -9.4 -9.8 -8.8Q-10.4 -8.2 -10.9 -7.6Q-11.3 -7.0 -11.8 -6.2Q-12.2 -5.5 -12.4 -4.7Q-12.7 -4.0 -12.8 -3.4Q-12.9 -2.7 -12.9 -2.2Q-13.0 -1.6 -13.0 -1.3Q-13.1 -1.0 -12.3 -0.5Z" fill="#0c2743"/><path d="M-9.3 -2.5Q-9.0 -2.1 -8.6 -2.3Q-8.3 -2.6 -7.9 -2.8Q-7.5 -3.1 -7.0 -3.4Q-6.5 -3.7 -6.0 -4.0Q-5.5 -4.2 -5.1 -4.4Q-4.7 -4.5 -4.3 -4.6Q-3.9 -4.7 -3.4 -4.8Q-2.9 -4.9 -2.4 -4.9Q-1.9 -5.0 -1.4 -5.0Q-0.9 -5.0 -0.5 -5.0Q-0.1 -5.0 0.3 -5.0Q0.7 -4.9 1.1 -4.8Q1.5 -4.7 2.0 -4.6Q2.4 -4.5 2.9 -4.4Q3.3 -4.2 3.6 -4.1Q4.0 -4.0 4.3 -3.9Q4.5 -3.8 4.9 -3.6Q5.2 -3.4 5.5 -3.2Q5.9 -3.0 6.2 -2.7Q6.5 -2.5 6.7 -2.3Q7.0 -2.1 7.6 -2.6Q8.2 -3.1 8.1 -3.3Q8.1 -3.6 8.0 -4.0Q7.8 -4.3 7.7 -4.8Q7.5 -5.3 7.2 -5.8Q6.9 -6.3 6.4 -6.8Q6.0 -7.2 5.5 -7.5Q5.0 -7.9 4.5 -8.2Q4.0 -8.4 3.4 -8.7Q2.8 -8.9 2.1 -9.1Q1.5 -9.3 0.8 -9.3Q0.1 -9.4 -0.6 -9.4Q-1.3 -9.3 -1.9 -9.2Q-2.6 -9.1 -3.3 -8.9Q-3.9 -8.7 -4.5 -8.4Q-5.1 -8.2 -5.7 -7.8Q-6.3 -7.5 -6.8 -7.0Q-7.3 -6.6 -7.8 -6.0Q-8.2 -5.5 -8.5 -4.9Q-8.8 -4.4 -9.1 -3.9Q-9.3 -3.5 -9.5 -3.2Q-9.6 -2.9 -9.3 -2.5Z" fill="#fff"/><path d="M0.5 -8.5Q1.2 -9.6 1.0 -9.8Q0.8 -10.0 0.4 -10.3Q0.0 -10.6 -0.4 -11.0Q-0.8 -11.4 -1.3 -11.7Q-1.8 -12.1 -2.4 -12.3Q-2.9 -12.6 -3.5 -12.7Q-4.0 -12.8 -4.6 -12.8Q-5.1 -12.8 -5.6 -12.7Q-6.1 -12.6 -6.5 -12.6Q-6.9 -12.5 -7.2 -12.4Q-7.4 -12.4 -7.5 -12.0Q-7.6 -11.6 -7.3 -11.5Q-7.0 -11.4 -6.7 -11.2Q-6.3 -11.0 -5.9 -10.8Q-5.5 -10.6 -5.1 -10.4Q-4.7 -10.2 -4.4 -10.0Q-4.1 -9.8 -3.8 -9.6Q-3.4 -9.4 -3.0 -9.2Q-2.6 -8.9 -2.1 -8.6Q-1.7 -8.3 -1.3 -8.1Q-0.9 -7.8 -0.5 -7.6Q-0.2 -7.4 0.5 -8.5Z" fill="#0c2743" stroke="#1d5fa8" stroke-width=".5"/><circle cx="9.3" cy="-4.3" r=".95" fill="#fff"/></g></g></g>${LINE}`;
