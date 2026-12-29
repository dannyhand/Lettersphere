/*! Blueprint's cards, from Atmospheric Solitaire (https://atmosolitaire.com)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/AtmosphericSolitaire
 *  The letters are drawn from the font Architects Daughter (SIL Open Font License). */
//
// Blueprint: everything as a technical drawing. Two rockets around a gear on the back; a cap, a
// tiara and a crown with their sizes as the court.
//
// To use them in a project of your own, copy this file: it needs nothing else. Each function gives
// an SVG, as text, for a height in pixels:
//
//   <div id="hand"></div>
//   <script type="module">
//     import { back, ace, jack, queen, king } from './blueprint-cards.js';
//     document.getElementById('hand').innerHTML = back(200) + queen(200, 'hearts');
//   </script>
//
// The suits are 'diamonds', 'hearts', 'spades' and 'clubs'. (Open the page from a web server:
// browsers don't load modules from a file.)
//
// Made by tools/export-cards.mjs in Atmospheric Solitaire. Change the deck there, not this file.

const FACE = '#1a4186'; // the card, and what's cut out of the drawings
const EDGE = '#7f9fd6'; // the line around it
const GOLD = '#ffd84a'; // hats, crowns and other treasures
const COLOURS = { diamonds: '#ffa3a0', hearts: '#ffa3a0', spades: '#eef5ff', clubs: '#eef5ff' };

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
  const n = `blueprint-card-${++cards}`;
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
const PAPER =
  '<path stroke="#fff" stroke-opacity=".1" d="M0 0.5H88M0 8.5H88M0 16.5H88M0 24.5H88M0 32.5H88M0 40.5H88M0 48.5H88M0 56.5H88M0 64.5H88M0 72.5H88M0 80.5H88M0 88.5H88M0 96.5H88M0 104.5H88M0 112.5H88M0 120.5H88M0.5 0V128M8.5 0V128M16.5 0V128M24.5 0V128M32.5 0V128M40.5 0V128M48.5 0V128M56.5 0V128M64.5 0V128M72.5 0V128M80.5 0V128"/>';
// the suits' symbols: in the corner, in the middle of an ace, and in what the jack, queen and king wear or hold
const PIPS = {
  corner: [
    `<path fill-opacity=".5" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" d="M0-15C3-9 7-4.5 11.5 0C7 4.5 3 9 0 15C-3 9-7 4.5-11.5 0C-7-4.5-3-9 0-15Z"/>`,
    `<path fill-opacity=".5" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" d="M0 14C-4 9.5-13.5 3.5-13.5-5C-13.5-10-10-13-6.7-13C-3.5-13-1.2-11 0-8.5C1.2-11 3.5-13 6.7-13C10-13 13.5-10 13.5-5C13.5 3.5 4 9.5 0 14Z"/>`,
    `<path fill-opacity=".5" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" d="M0-14.5C3.2-9 13-3.8 13 4C13 8.2 10 10.4 7.1 10.4C5 10.4 2.8 9.3 1.6 7.4C1.9 10.3 3 12.8 5 14H-5C-3 12.8-1.9 10.3-1.6 7.4C-2.8 9.3-5 10.4-7.1 10.4C-10 10.4-13 8.2-13 4C-13-3.8-3.2-9 0-14.5Z"/>`,
    `<path fill-opacity=".5" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" d="M0-14.3A6.3 6.3 0 0 1 4.3-3.5A6.3 6.3 0 1 1 1.8 6.2C2 9.7 3.2 12.7 5 14H-5C-3.2 12.7-2 9.7-1.8 6.2A6.3 6.3 0 1 1-4.3-3.5A6.3 6.3 0 0 1 0-14.3Z"/>`,
  ],
};
PIPS.middle = PIPS.corner;
PIPS.court = PIPS.corner;

/** What's on the ace. pip: gives the suit's symbol for a place on the card. */
const ACE = (pip) =>
  `<g stroke="currentColor" stroke-width="1.1" transform="translate(6 28.5)"><path transform="translate(0 0)" d="M17.9-11.9l.9 0q.6 0 1.1 .1q.5 .1 .5 .7q.2 1.3-1.6 1.3q-.5-.1-.9-.1q-.4 0-.6 0q-.3 0-.3 .2q.4 .9 .7 2.1q.4 1.1 .9 2.3q1.2 2.9 2.2 4.2q-.6 .7-1.3 1.1q-.7 .5-.8 .5q0 0-.1 0l-4.6-9.7l-8.9 2.2l-.3 1.3q-.9 3.8-2.1 5.2q-.2 .4-.8 .1q-1.1-.4-1.1-.6q0-.1 .7-1.9q.7-1.9 1.4-3.7q.7-1.9 1.5-4q.7-2 1.4-3.9q.7-1.8 1.3-3.3q.5-1.5 .8-2.2q.2-.6 .3-1.1q0-.5 .2-.9q.3-.7 1.6-.7q1.4 .7 2.2 2q.8 1.2 1.3 2.7q.5 1.4 1.1 2.9q.5 1.4 1.4 2.6q.3 .5 .9 .5q.5 .1 1 .1zM9.7-19q-.2 2-1.1 4.1q-.9 2.1-1.5 3.2q-.5 1.2-.9 2.2q2.2 0 5.4-1.3q.8-.4 1.6-.7q-1.6-6.5-3.5-7.5z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><g transform="translate(44 79)"><g opacity=".75" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle r="30" stroke-width="1" stroke-dasharray="5 2 1 2"/><path stroke-width="1" d="M0-35V-25M0 25V35M-35 0H-25M25 0H35M21.2-21.2L27-27M27-27H34"/><path stroke-width="1" d="M24.5-21.5L21.2-21.2L21.5-24.5"/></g></g><g transform="translate(44 79) scale(1.3333333333333333)">${pip('middle')}</g>`;

/** What's on the jack. pip: gives the suit's symbol for a place on the card. */
const JACK = (pip) =>
  `<g stroke="currentColor" stroke-width="1.1" transform="translate(6 28.5)"><path transform="translate(0 0)" d="M14-10.7l-.1-6.1q0-1.5 .1-2.6q0-1.1 .4-1.1l2.2 0q0 .5 .1 2q.1 1.5 .2 3q0 1.5 0 2.6q0 1.1 0 2.8q-.1 1.7-.4 3.7q-.7 4.8-2.6 5.9q-1.4 .8-4.6 .4q-3.3-.5-5.7-1.9q-2.9-1.7-3.3-3.9q0-.8 .5-1.3q.9-1.1 1.6-1.1q0 1.9 1 3.1q2.3 2.7 7.3 2.7q.9 0 1.7-.1q1.6-.8 1.6-8.1z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path style="stroke-width:.8" stroke-dasharray="4 1.5 1 1.5" d="M42 44V92" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle style="stroke-width:.8" opacity=".6" stroke-dasharray="1.5 1.5" cx="33" cy="77" r="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" d="M48 64C52 53 62 46 74 45C73 56 64 64 53 68Z"/><path style="stroke-width:.8" d="M51 66L71 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" d="M17 84C11 75 18 63 34 62C51 61.5 65 68 66 78C66.5 82.5 63 84 57 83.7C45 83 30 82 17 84Z"/><path style="stroke-width:.8" d="M17 79.5C30 77 46 78 65 79" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path style="stroke-width:1" d="M16 94.5H40.2M47.8 94.5H72M19 92.5L16 94.5L19 96.5M69 92.5L72 94.5L69 96.5M16 90.5V98.5M72 90.5V98.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path transform="translate(42.2 99.1) scale(.42)" d="M0.9-.5q0-.6 .1-2q0-1.3 .1-2.9q0-1.7 .1-3.5q0-1.9 .1-3.5q0-1.7 .1-3q0-1.3 0-1.9q0-.8 .3-1q.3-.1 .7-.1q.4 0 .7 0q.4 .1 .5 .5l-.5 16.8q-.1 .6-.9 .8q-.9 .3-1.3-.2z" stroke="currentColor" stroke-width="1.5"/><path transform="translate(44.0 99.1) scale(.42)" d="M0.9-.5q0-.6 .1-2q0-1.3 .1-2.9q0-1.7 .1-3.5q0-1.9 .1-3.5q0-1.7 .1-3q0-1.3 0-1.9q0-.8 .3-1q.3-.1 .7-.1q.4 0 .7 0q.4 .1 .5 .5l-.5 16.8q-.1 .6-.9 .8q-.9 .3-1.3-.2z" stroke="currentColor" stroke-width="1.5"/><g transform="translate(44 110) scale(0.5166666666666667)">${pip('court')}</g>`;

/** What's on the queen. pip: gives the suit's symbol for a place on the card. */
const QUEEN = (pip) =>
  `<g stroke="currentColor" stroke-width="1.1" transform="translate(6 28.5)"><path transform="translate(0 0)" d="M0.9-8q0-2 .7-4.4q.7-2.4 2.1-4.2q1.4-1.8 3.5-2.9q2-1.1 4.7-1.1q.4-.1 .8-.1q4.2 0 6.6 2.6q2.2 2.3 2.2 6.1q0 3.7-2.2 6.9q0 .1 0 .5q0 .3 .4 .7q.5 .3 1.2 .6q.7 .3 1.2 .6q.5 .4 .5 .6q0 .3 0 .5q-.4 .2-1 .4q-.6 .1-.9 .1q-.2-.1-.5-.3q-.4-.3-.7-.6q-.9-.6-1.5-.7q-1.3 1.1-3.9 2q-6.5 2-10.6-1.4q-2.6-2.3-2.6-5.9zM10.9-2.1q1.9 0 2.7-.2q1.8-.3 2.5-1.5l-6-5.4q0 0 0-.1l0-.2q0-.5 .4-.7q.5-.1 1.2-.1q.6 0 1.4 .5q.8 .5 1.6 1.2q.7 .7 1.4 1.5q.8 .7 1.6 1.2q1.6-2.6 1.7-5.6q0-.9 0-2q-.2-1.2-.6-2.1q-.7-2-3.9-2.7q-1.5-.3-2.9-.3q-1.4 0-1.6 0q-2.1 0-3.8 1.9q-1.3 1.5-2.2 4.2q-.8 2.2-.8 4.1q0 3.4 1.9 4.8q1.9 1.5 5.4 1.5z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path style="stroke-width:.8" stroke-dasharray="4 1.5 1 1.5" d="M44 42V92" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path style="stroke-width:.8" opacity=".6" stroke-dasharray="1.5 1.5" d="M20.5 92A23.5 23.5 0 0 1 67.5 92" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" d="M14 86C20 72 31 67 44 67S68 72 74 86C65 79 55 76 44 76S23 79 14 86ZM44 43C49 52 55.5 57 55.5 68C48 66.5 40 66.5 32.5 68C32.5 57 39 52 44 43ZM24 55C29 60 31.5 64 31.7 68.5C28 69.5 25 71 22 73C20.5 67 21 61 24 55ZM64 55C59 60 56.5 64 56.3 68.5C60 69.5 63 71 66 73C67.5 67 67 61 64 55Z"/><circle fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" cx="44" cy="60" r="3.3"/><circle fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" cx="14.5" cy="71" r="2.6"/><circle fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" cx="73.5" cy="71" r="2.6"/><path style="stroke-width:1" d="M16 94.5H37.1M50.9 94.5H72M19 92.5L16 94.5L19 96.5M69 92.5L72 94.5L69 96.5M16 90.5V98.5M72 90.5V98.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path transform="translate(39.1 99.1) scale(.42)" d="M0.9-.5q0-.6 .1-2q0-1.3 .1-2.9q0-1.7 .1-3.5q0-1.9 .1-3.5q0-1.7 .1-3q0-1.3 0-1.9q0-.8 .3-1q.3-.1 .7-.1q.4 0 .7 0q.4 .1 .5 .5l-.5 16.8q-.1 .6-.9 .8q-.9 .3-1.3-.2z" stroke="currentColor" stroke-width="1.5"/><path transform="translate(40.9 99.1) scale(.42)" d="M17.5-5.4q1.1 0 1.1 .8q0 .8-.7 1.2q-.7 .3-1.6 .5q-.9 .2-1.7 .2q-.8 0-1 0q-.2 .1-.9 .3q-.8 .2-1.8 .5q-1 .3-2.2 .6q-3.6 1-5.8 1q-1.1 0-1.5-.4q-.4-.3-.2-.9q2.5-2.2 5.1-5.6q4-5 4-7.9q0-.5-.2-1q-.4-1-1.9-1.3q-1.4 0-2.3 .6q-.9 .6-1.7 1.3q-.8 .7-1.6 1.3q-.9 .6-2.1 .6q.1-1.1 .9-2.1q1.7-2.1 4.8-3q1.1-.4 1.8-.4q.6 0 .9 .1q1.3 .1 2.2 .9q.9 .8 1.1 2.4q0 4.6-4.3 10.2q-1.2 1.5-2.3 2.8q.3 .1 1.1 .1q.8 0 2.1-.4q1.3-.4 2.8-.9q1.5-.6 3-1.1q1.5-.4 2.9-.4z" stroke="currentColor" stroke-width="1.5"/><g transform="translate(44 110) scale(0.5166666666666667)">${pip('court')}</g>`;

/** What's on the king. pip: gives the suit's symbol for a place on the card. */
const KING = (pip) =>
  `<g stroke="currentColor" stroke-width="1.1" transform="translate(6 28.5)"><path transform="translate(0 0)" d="M1.4-.5q0-.1 .1-.4q.1-.2 .1-1.3q.1-1.1 .2-2.6q0-1.5 .1-3.3q0-1.8 .1-3.7q0-1.9 .1-3.7q.1-1.8 .2-3.3q.3-3.3 .8-3.9q.2-.8 1.7-.8q0 0 .5 0q0 1.3-.3 5.2q-.3 4-.3 4.8q2.1-1.1 4.1-2.4q2-1.2 3.7-2.3q1.7-1 3.1-1.7q1.4-.7 2.1-.7q1.1 0 1.1 .8q0 .7-1 1.6q-1.1 .8-2.6 1.7q-1.6 .9-3.5 1.8q-1.8 .9-3.4 1.8q-1.5 .8-2.6 1.6q-1 .7-1 1.3q.6 .4 1.9 1q1.4 .6 3.1 1.3q1.6 .8 3.5 1.7q1.8 .8 3.3 1.7q3.3 1.9 3.3 3.2q0 .4-.5 .6q-.2 0-.5 0l-.3 0q-1.6 0-2.9-.7q-1.4-.8-2.9-1.8q-1.6-1-3.5-2.2q-2-1.1-4.8-1.8l0 6.5q0 .1-.6 .3q-.7 .2-1.6 .2q-.8 0-.8-.5z"/></g><g transform="translate(71 18.5) scale(0.6)">${pip('corner')}</g><rect x="10" y="38" width="68" height="82" rx="7" opacity="0.12"/><path style="stroke-width:.8" stroke-dasharray="4 1.5 1 1.5" d="M44 42V92" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle style="stroke-width:.8" opacity=".6" stroke-dasharray="1.5 1.5" cx="44" cy="71" r="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" d="M20 85L15.5 62.5L29.5 73.5L44 54L58.5 73.5L72.5 62.5L68 85C52 89.5 36 89.5 20 85Z"/><circle fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" cx="15" cy="59.5" r="3.2"/><circle fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" cx="73" cy="59.5" r="3.2"/><circle fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" cx="44" cy="50" r="3.7"/><path style="stroke-width:.8" d="M19 80C36 84.5 52 84.5 69 80" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path style="stroke-width:1" d="M16 94.5H37.5M50.5 94.5H72M19 92.5L16 94.5L19 96.5M69 92.5L72 94.5L69 96.5M16 90.5V98.5M72 90.5V98.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path transform="translate(39.5 99.1) scale(.42)" d="M0.9-.5q0-.6 .1-2q0-1.3 .1-2.9q0-1.7 .1-3.5q0-1.9 .1-3.5q0-1.7 .1-3q0-1.3 0-1.9q0-.8 .3-1q.3-.1 .7-.1q.4 0 .7 0q.4 .1 .5 .5l-.5 16.8q-.1 .6-.9 .8q-.9 .3-1.3-.2z" stroke="currentColor" stroke-width="1.5"/><path transform="translate(41.3 99.1) scale(.42)" d="M15.7-16.5q0 1.9-3.1 4.6q-.8 .6-1.4 1.1q4.1 0 4.8 1.9q.2 .4 .2 .8q0 .5-.2 1.3q-.3 .7-1.1 1.8q-.8 1-1.9 2q-2.3 2-4.9 2.8q-.8 .3-1.4 .3q-.5 0-.8-.1q-.4 0-.7-.2q-.4-.2-.4-.6q2.5-.6 4.3-1.8q1.9-1.1 3-2.4q1.2-1.5 1.2-2.5q0-1-.6-1.4q-.6-.3-1.6-.3q-2.5 0-6.7 2l-1.2-1.5q9.9-4.5 9.9-6.5q0-.9-1.9-1.1q-1.9 0-4.3 .6q-2.5 .7-3.8 1q-1.4 .3-2.8 .3q0-1.6 .8-1.8q1.3-.4 2.9-.7q5-1.3 8-1.3q3 0 3.7 1.7z" stroke="currentColor" stroke-width="1.5"/><g transform="translate(44 110) scale(0.5166666666666667)">${pip('court')}</g>`;

/** What's on the back. n: the start of its ids. It looks the same upside down. */
const BACK = (n) =>
  `<defs><clipPath id="${n}-in"><rect x="5" y="5" width="78" height="118" rx="4"/></clipPath></defs><rect width="88" height="128" fill="#1a4186"/><g clip-path="url(#${n}-in)"><rect x="5" y="5" width="78" height="118" fill="#1c50a8"/><path d="M4 0V128M8 0V128M12 0V128M16 0V128M20 0V128M24 0V128M28 0V128M32 0V128M36 0V128M40 0V128M44 0V128M48 0V128M52 0V128M56 0V128M60 0V128M64 0V128M68 0V128M72 0V128M76 0V128M80 0V128M84 0V128M0 0H88M0 4H88M0 8H88M0 12H88M0 16H88M0 20H88M0 24H88M0 28H88M0 32H88M0 36H88M0 40H88M0 44H88M0 48H88M0 52H88M0 56H88M0 60H88M0 64H88M0 68H88M0 72H88M0 76H88M0 80H88M0 84H88M0 88H88M0 92H88M0 96H88M0 100H88M0 104H88M0 108H88M0 112H88M0 116H88M0 120H88M0 124H88M0 128H88" stroke="#fff" stroke-opacity=".1" stroke-width=".5"/><path d="M-116 0V128M-100 0V128M-84 0V128M-68 0V128M-52 0V128M-36 0V128M-20 0V128M-4 0V128M12 0V128M28 0V128M44 0V128M60 0V128M76 0V128M92 0V128M108 0V128M124 0V128M140 0V128M156 0V128M172 0V128M188 0V128M204 0V128M0 -192H88M0 -176H88M0 -160H88M0 -144H88M0 -128H88M0 -112H88M0 -96H88M0 -80H88M0 -64H88M0 -48H88M0 -32H88M0 -16H88M0 0H88M0 16H88M0 32H88M0 48H88M0 64H88M0 80H88M0 96H88M0 112H88M0 128H88M0 144H88M0 160H88M0 176H88M0 192H88M0 208H88M0 224H88M0 240H88M0 256H88M0 272H88M0 288H88M0 304H88M0 320H88" stroke="#fff" stroke-opacity=".2" stroke-width=".6"/><g id="${n}-half"><g fill="none" stroke="#eaf2ff" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="1.5" fill="#1c50a8" d="M44 13C51 19 53.5 27 53.5 34C53.5 38.5 52.5 41.5 51.5 44H36.5C35.5 41.5 34.5 38.5 34.5 34C34.5 27 37 19 44 13Z"/><path stroke-width="1.2" d="M37 25H51M34.8 31C30 34 28.5 39 28.5 46L36 42M53.2 31C58 34 59.5 39 59.5 46L52 42M39 44L40 47.5H48L49 44"/><circle cx="44" cy="32" r="3.7" stroke-width="1.2"/><circle cx="44" cy="32" r="2" stroke-width=".7"/><path stroke-width=".6" stroke-dasharray="3 1 .8 1" d="M44 9V49"/><path stroke-width=".6" d="M47 13H69M56 46H69M66.5 13V46M65.3 16L66.5 13L67.7 16M65.3 43L66.5 46L67.7 43M28.5 49V53M59.5 49V53"/><path stroke-width=".9" d="M0.0 -5.5L1.4 -1.9L5.2 -1.7L2.2 0.7L3.2 4.4L0.0 2.3L-3.2 4.4L-2.2 0.7L-5.2 -1.7L-1.4 -1.9Z" transform="translate(18 24)"/><circle cx="18" cy="24" r="5.5" stroke-width=".5" stroke-dasharray="1.2 1.2"/><path stroke-width=".7" d="M11.5 11.5H25V16.5H11.5ZM17 11.5V16.5"/></g></g><use href="#${n}-half" transform="rotate(180 44 64)"/><g fill="none" stroke="#eaf2ff" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="1.5" fill="#1c50a8" d="M0.2 -9.3L1.3 -12.4L3.1 -12.1L3.0 -8.8L5.7 -7.4L8.3 -9.3L9.6 -8.0L7.6 -5.4L8.9 -2.7L12.2 -2.7L12.5 -0.8L9.3 0.1L8.8 3.1L11.4 5.0L10.6 6.7L7.5 5.6L5.3 7.7L6.3 10.8L4.6 11.6L2.8 8.9L-0.2 9.3L-1.3 12.4L-3.1 12.1L-3.0 8.8L-5.7 7.4L-8.3 9.3L-9.6 8.0L-7.6 5.4L-8.9 2.7L-12.2 2.7L-12.5 0.8L-9.3 -0.1L-8.8 -3.1L-11.4 -5.0L-10.6 -6.7L-7.5 -5.6L-5.3 -7.7L-6.3 -10.8L-4.6 -11.6L-2.8 -8.9Z" transform="translate(44 64) rotate(6)"/><circle cx="44" cy="64" r="4" stroke-width="1.2"/><circle cx="44" cy="64" r="7.3" stroke-width=".6" pathLength="32" stroke-dasharray="1.1 .9"/><path stroke-width=".6" stroke-dasharray="3 1 .8 1" d="M44 64H12M44 64H76M44 64V50M44 64V78"/><rect x="8.5" y="8.5" width="71" height="111" stroke-width="1.2"/></g></g>${LINE}`;
