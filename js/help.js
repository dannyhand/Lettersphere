// Help: one page explaining the game, opened at the top (Basics) with the "?"
// on the main menu or the play screen. js/app.js opens and
// closes it; this module only writes its contents.
//
// Prices, odds and thresholds come from CONFIG, so the page stays right when
// they change. The round-button icons are copied from the real buttons.

import { CONFIG } from './config.js';
import { PERKS } from './unlocks.js';

/** Sections in page order: [id, label on the jump chips, title]. */
export const HELP_SECTIONS = [
  ['basics', 'Basics', 'How to play'],
  ['screen', 'Game Board', 'Game Board'],
  ['stars', 'Stars', 'Stars'],
  ['free', 'Free hints', 'Free hints and bonus points'],
  ['bulbs', 'Light bulbs', 'Light bulbs'],
  ['rockets', 'Rockets', 'Rockets'],
  ['daily', 'Daily Puzzle', 'Daily Puzzle'],
  ['tokens', 'Tokens & perks', 'Tokens, themes and perks'],
  ['more', 'More', 'Scores, stats and your progress'],
];

// small helpers for the page's markup (all text here is our own, never a player's):
// a button's icon copied from the play screen (so Help always matches it),
// shown as a round button or a plain icon; a board square; a row (icon,
// title, text); a bullet list; a lock bubble; a stats-row icon
const svgOf = (id) => document.querySelector(`#${id} svg:not(.ring)`)?.outerHTML ?? '';
const roundIcon = (id, cls = '') => `<span class="help-btn ${cls}" aria-hidden="true">${svgOf(id)}</span>`;
const iconIcon = (id) => `<span class="help-icon" aria-hidden="true">${svgOf(id)}</span>`;
const square = (cls, letter = '') => `<span class="help-sq ${cls}" aria-hidden="true">${letter}</span>`;
const row = (icon, title, text) =>
  `<div class="help-row">${icon}<div><b>${title}</b><p>${text}</p></div></div>`;
const list = (items) => `<ul class="help-list">${items.map((t) => `<li>${t}</li>`).join('')}</ul>`;
const lockBubble = '<span class="help-lock" aria-hidden="true">3</span>';
const stat = (id) => {
  const el = document.getElementById(id)?.closest('.stat');
  return `<span class="help-stat" aria-hidden="true">${el?.querySelector('svg')?.outerHTML ?? ''}</span>`;
};
const n = (x) => x.toLocaleString(); // 1,500
const pct = (x) => `${Math.round(x * 100)}%`; // 0.33 -> "33%"

/**
 * The page's HTML. `mega`: the Mega Rockets perk is on; `lefty`: the
 * left-handed layout is on (the round buttons swap sides).
 */
export function helpHtml({ mega = false, lefty = false } = {}) {
  const C = CONFIG;
  const rocketReach = mega ? 'every word' : 'half the words';
  const firstTokens = C.TOKEN_LEVELS.slice(0, 5).join(', ');
  const paid = Object.values(PERKS).filter((p) => !p.free);
  const perkCost = paid.reduce((a, p) => a + p.cost, 0);
  const minRocketLen = Math.min(...C.ROCKETS.map((r) => r[0]));

  const body = {
    basics: list([
      '<b>Swipe</b> across the letters on the wheel to spell a word, then lift your finger. With a keyboard, type the letters and press <b>Enter</b>.',
      'Words that fit the crossword fill in. <b>Find them all</b> to finish the level.',
      'Real words that aren’t in the crossword are <b>bonus words</b>. They earn points toward free hints.',
      `Words need at least ${C.MIN_WORD_LENGTH} letters. A ${lockBubble} lock in the stats row means words that short don’t count in this puzzle.`,
      'A small <b>◆</b> by the level number marks a <b>challenge level</b>, with a letter or two more than usual.',
      '<b>Tap a solved square</b> to see what its word means.',
      '<b>Stuck?</b> After a while without finding a word, the wheel draws how one starts, in a see-through line. It repeats until you find a word on the board (Options → Nudges).',
      'Keyboard: <b>Backspace</b> deletes a letter, <b>Esc</b> clears, <b>Space</b> shuffles, <b>?</b> opens this help.',
    ]),

    screen:
      `<h4>Top bar</h4>` +
      row(
        iconIcon('btn-prev'),
        'Level arrows',
        'Go back to an earlier level, or on to the next one once this one is beaten.'
      ) +
      row(iconIcon('btn-restart'), 'Restart', 'Start this level over: words, hints and timer.') +
      row(
        iconIcon('btn-calendar'),
        'Pick a day',
        'Daily Puzzle only (under Restart): play an earlier day’s puzzle.'
      ) +
      `<h4>Stats row</h4>` +
      row(
        stat('stat-time'),
        'Timer',
        'Starts with your first word or hint, so looking at a new puzzle is free. It pauses when you leave the level, or while this help is open.'
      ) +
      row(
        stat('stat-hints'),
        'Hints used',
        'Hints that cost a star (rockets too). Free hints aren’t counted here.'
      ) +
      row(stat('stat-bonus'), 'Bonus words', 'Bonus words found on this level.') +
      row(stat('stat-stars'), 'Stars', 'What you’d get if you finished now.') +
      row(
        lockBubble,
        'Locked lengths',
        'Words this short don’t count in this puzzle, not even as bonus words.'
      ) +
      `<h4>Round buttons${lefty ? ' <small>(on the other sides with the left-handed layout)</small>' : ''}</h4>` +
      row(
        roundIcon('btn-shuffle'),
        'Shuffle',
        'Mixes up the letters on the wheel, to help you see new words.'
      ) +
      row(
        roundIcon('btn-hint', 'hint'),
        'Hint',
        'Shows one letter. The number on it is your <b>free hints</b>, used first and costing no stars. Without one, a hint costs a star.'
      ) +
      row(
        roundIcon('btn-bonus'),
        'Bonus words',
        'Your bonus words for this level (tap one for its meaning). The number is how many you’ve found here, and the ring fills up toward your next free hint.'
      ) +
      row(
        roundIcon('btn-rocket', 'rocket'),
        'Rocket',
        `Shows the first letter of ${rocketReach}. The number on it is how many you have. It costs a star, like a hint.`
      ) +
      `<h4>On the board</h4>` +
      row(square('bulb'), 'Light bulb', 'Find this word yourself for a free hint.') +
      row(square('rocket'), 'Rocket', 'Find this word yourself to win a rocket.') +
      row(square('hinted', 'A'), 'Hinted letter', 'A letter a hint or rocket showed you.') +
      row(square('filled', 'A'), 'Found', 'Part of a word you’ve found. Tap it for the meaning.'),

    stars: list([
      `Each level is worth up to <b>${C.STARS.MAX} stars</b>. Finish faster for more: the Scores page shows the times for every level.`,
      `Each hint or rocket takes <b>${C.STARS.HINT_PENALTY} star</b> off. Free hints don’t.`,
      'Replay a level any time: your best result is the one that counts.',
    ]),

    free: list([
      `Every <b>new</b> bonus word on a level is a point, or a quarter point if it has only ${C.MIN_WORD_LENGTH} letters.`,
      `Points turn into a free hint: every <b>${C.POINTS_PER_FREE_HINT}</b> on levels 1–${C.POINTS_PER_FREE_HINT_FROM_LEVEL - 1}, every <b>${C.POINTS_PER_FREE_HINT_LATER}</b> from level ${C.POINTS_PER_FREE_HINT_FROM_LEVEL} on and on Daily Puzzles, and every <b>${C.POINTS_PER_FREE_HINT_REPLAY}</b> when replaying a level you’ve already beaten.`,
      'Light bulbs give free hints too.',
      'Free hints are used before ones that cost a star, and they never cost stars.',
    ]),

    bulbs: list([
      `Puzzles with ${C.BULB_MIN_LETTERS} or more letters (5 or more from level ${C.BULB_5_FROM_LEVEL}) have a light bulb on the first square of one word, and puzzles with ${C.BULB2_MIN_WORDS} or more words have a second.`,
      'Find that word yourself and you get a <b>free hint</b>. If hints fill it in, there’s no reward.',
      'Each bulb pays once. Replays of a beaten level don’t have bulbs.',
    ]),

    rockets: list([
      `A rocket shows the first letter of <b>${rocketReach}</b> still missing one. It counts as a hint: one star off.`,
      'A second rocket on the same level shows <b>all</b> the first letters still hidden. Once every first letter shows, rockets can’t be used there.',
      `The letters a rocket shows <b>stay on that level</b>, even after Restart or a replay. Each time you play it again they count as a hint again (a star per rocket), unless you trade <b>${C.ROCKET_CARRY_PRICE} free hints</b> per rocket when it starts.`,
      `Some levels have a rocket on a square of a long word (${minRocketLen} letters or more). Find that word yourself to win the rocket. Everyone gets the same rockets on the same squares.`,
      'On a replay, the rockets show again, and you win them when you beat the level.',
      `But a replay’s rocket has a ${pct(C.ROCKET_DUD_CHANCE)} chance of being a <b>dud</b>. The win card offers to repair it for <b>${C.ROCKET_REPAIR_PRICE} free hints</b> (half during some events).`,
      `Out of rockets? Tap the button to trade <b>${C.ROCKET_PRICE} free hints</b> for one (half during some events).`,
      `The <b>${PERKS.megaRockets.name}</b> perk makes every rocket show the first letter of every word. After one, that level takes no more rockets.`,
    ]),

    daily: list([
      'A new puzzle every day, the same for everyone. Daily Puzzles have 10 letters, and only words of 5 or more letters count.',
      'Finish it on the day to build a <b>streak</b>. The <b>' +
        PERKS.streakShield.name +
        '</b> perk saves your streak if you miss a day (once a week).',
      'Tap the puzzle’s title, or the calendar under Restart, to play an earlier day’s puzzle from this year. Only today’s counts toward your streak.',
    ]),

    tokens: list([
      `You earn a <b>special token</b> for beating ${firstTokens}… levels, up to ${n(C.TOKEN_LEVELS.at(-1))} (${C.TOKEN_LEVELS.length} in all).`,
      `Spend them in <b>Themes & Perks</b>: each extra theme costs 1, and perks cost ${Math.min(...paid.map((p) => p.cost))}–${Math.max(...paid.map((p) => p.cost))} (${perkCost} for all of them).`,
      `<b>${PERKS.themeShuffle.name}</b> is free for everyone: a different theme every three levels, locked ones too. Choosing a theme turns it off.`,
      'You can try a locked theme before unlocking it. Perks you own can be switched on and off.',
      '<b>Refund all tokens</b> gives everything back to spend again. Themes an event gave you stay yours.',
      '<b>Events</b> sometimes double the free hints or rockets you earn, halve prices, or give a theme for good.',
    ]),

    more: list([
      '<b>Scores</b>: your best on every level, the online top 25 for each level, and the Stars leaderboard. Tap the stars on the menu to go there.',
      '<b>Stats</b>: your totals, your achievements, and Global Stats for everyone playing.',
      '<b>Dictionary</b>: look up any word, and see every word you’ve found.',
      '<b>Player Name</b>: the name shown with your scores.',
      '<b>Options</b> → Cloud save keeps your progress online. To move to another device, enter your cloud code there. You can also export a backup file.',
    ]),
  };

  const jump = HELP_SECTIONS.map(
    ([id, label]) => `<button class="help-chip" data-help-jump="${id}">${label}</button>`
  ).join('');
  const sections = HELP_SECTIONS.map(
    ([id, , title]) =>
      `<section class="help-section" id="help-${id}" aria-labelledby="help-h-${id}">` +
      `<h3 id="help-h-${id}">${title}</h3>${body[id]}</section>`
  ).join('');
  // a small note under the last card
  const footer =
    '<p class="help-footer">Lettersphere is a game by ' +
    '<a href="https://dannyhand.us" target="_blank" rel="noopener">dannyhand.us</a><br>' +
    'Danny sincerely hopes you enjoy it.</p>';
  return { jump, sections: sections + footer };
}
