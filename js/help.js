// Help: one page explaining the game, opened at the top (Basics) with the "?"
// on the main menu or the play screen. js/app.js opens and
// closes it; this module only writes its contents.
//
// Prices, odds and thresholds come from CONFIG, so the page stays right when
// they change. The round-button icons are copied from the real buttons.
// The words are in js/i18n/en-US.js (help.*), with a little HTML (<b>).

import { CONFIG } from './config.js';
import { PERKS } from './unlocks.js';
import { Ranks, RANKS } from './ranks.js';
import { tr, num } from './i18n.js';
import { Purchases } from './purchases.js';
import { GameSaves } from './game-saves.js';
import { Feedback } from './feedback.js';

/**
 * Sections in page order, by id. The label on the jump chips is
 * help.<id>.chip and the title help.<id>.title.
 */
export const HELP_SECTIONS = [
  'basics',
  'screen',
  'stars',
  'free',
  'bulbs',
  'rockets',
  'daily',
  'tokens',
  'pets',
  'controller',
  'more',
];

// Small helpers for the page's markup. All the text that goes through them is
// our own (the language file's), never something a player wrote, so it's put
// in as HTML.

/**
 * The icon (SVG markup) of the button with this id, copied from the real page
 * so Help always matches it; '' if it isn't there. (Not the progress ring some
 * buttons also carry.)
 */
const svgOf = (id) => document.querySelector(`#${id} svg:not(.ring)`)?.outerHTML ?? '';
/**
 * That icon drawn as one of the round buttons under the board; `cls` colours it
 * like the real one ('hint', 'rocket').
 */
const roundIcon = (id, cls = '') => `<span class="help-btn ${cls}" aria-hidden="true">${svgOf(id)}</span>`;
/** That icon on its own, as the top bar's buttons look (the arrows, Restart, the calendar). */
const iconIcon = (id) => `<span class="help-icon" aria-hidden="true">${svgOf(id)}</span>`;
/** A square of the board: `cls` is its kind ('bulb', 'rocket', 'hinted', 'filled', or '' for an empty one), `letter` what it shows. */
const square = (cls, letter = '') => `<span class="help-sq ${cls}" aria-hidden="true">${letter}</span>`;
/**
 * One line of the "Game Board" section: a picture (`icon`, markup from the
 * helpers here), then a bold title and a sentence about it.
 */
const row = (icon, title, text) =>
  `<div class="help-row">${icon}<div><b>${title}</b><p>${text}</p></div></div>`;
/**
 * A part of a controller as a small picture: 'sticks', 'dpad', or one of the four
 * round buttons ('bottom', 'right', 'top', 'left': the one that's filled in).
 */
export const padIcon = (part) => {
  const spots = { top: '12" cy="5', right: '19" cy="12', bottom: '12" cy="19', left: '5" cy="12' };
  const shapes = {
    sticks: '<circle cx="12" cy="12" r="10"/><circle class="on" cx="14.2" cy="9.8" r="3.7"/>',
    dpad: '<path class="on" d="M9.2 3h5.6v6.2H21v5.6h-6.2V21H9.2v-6.2H3V9.2h6.2z"/>',
  };
  const dots = Object.entries(spots).map(
    ([spot, at]) => `<circle${spot === part ? ' class="on"' : ''} cx="${at}" r="3.7"/>`
  );
  return `<svg class="pad-icon" viewBox="0 0 24 24" aria-hidden="true">${shapes[part] ?? dots.join('')}</svg>`;
};
/** What each part of a controller does, a line each (js/controller.js; for Help, and the card for the first time). */
export const padRows = () =>
  ['sticks', 'bottom', 'right', 'top', 'left', 'dpad']
    .map((part) => row(padIcon(part), tr(`pad.${part}`), tr(`pad.${part}Text`)))
    .join('');
/** A bullet list of sentences. */
const list = (items) => `<ul class="help-list">${items.map((t) => `<li>${t}</li>`).join('')}</ul>`;
// the lock bubble a puzzle shows when short words don't count there (with a 3 in it, as for 3-letter words)
const lockBubble = '<span class="help-lock" aria-hidden="true">3</span>';
/**
 * The icon of one of the stats above the board (the timer, hints used, bonus
 * words, stars), by the id of the number beside it.
 */
const stat = (id) => {
  const el = document.getElementById(id)?.closest('.stat');
  return `<span class="help-stat" aria-hidden="true">${el?.querySelector('svg')?.outerHTML ?? ''}</span>`;
};
const pct = (x) => `${Math.round(x * 100)}%`; // 0.33 -> "33%"

/**
 * The page's HTML. `mega`: the Mega Rockets perk is on; `lefty`: the
 * left-handed layout is on (the round buttons swap sides); `offlineDict`: the
 * Offline dictionary is offered (the website; the apps have it built in).
 */
export function helpHtml({ mega = false, lefty = false, offlineDict = false } = {}) {
  const C = CONFIG;
  const rocketReach = mega ? tr('help.everyWord') : tr('help.halfTheWords');
  const firstTokens = C.TOKEN_LEVELS.slice(0, 5).join(', ');
  const paid = Object.values(PERKS).filter((p) => !p.free);
  const perkCost = paid.reduce((a, p) => a + p.cost, 0);
  const minRocketLen = Math.min(...C.ROCKETS.map((r) => r[0]));

  const body = {
    basics: list([
      tr('help.basics.1'),
      tr('help.basics.2'),
      tr('help.basics.3'),
      tr('help.basics.4', { n: C.MIN_WORD_LENGTH, lock: lockBubble }),
      tr('help.basics.5'),
      tr('help.basics.6'),
      tr('help.basics.7'),
      tr('help.basics.8'),
    ]),

    // (a row's title is help.row.<name>, its text help.row.<name>Text)
    screen:
      `<h4>${tr('help.topBar')}</h4>` +
      row(iconIcon('btn-prev'), tr('help.row.arrows'), tr('help.row.arrowsText')) +
      row(iconIcon('btn-restart'), tr('help.row.restart'), tr('help.row.restartText')) +
      row(iconIcon('btn-calendar'), tr('help.row.pickDay'), tr('help.row.pickDayText')) +
      `<h4>${tr('help.statsRow')}</h4>` +
      row(stat('stat-time'), tr('help.row.timer'), tr('help.row.timerText')) +
      row(stat('stat-hints'), tr('help.row.hintsUsed'), tr('help.row.hintsUsedText')) +
      row(stat('stat-bonus'), tr('help.row.bonus'), tr('help.row.bonusStatText')) +
      row(stat('stat-stars'), tr('help.row.stars'), tr('help.row.starsText')) +
      row(lockBubble, tr('help.row.locked'), tr('help.row.lockedText')) +
      `<h4>${tr('help.roundButtons')}${lefty ? ` <small>${tr('help.leftyNote')}</small>` : ''}</h4>` +
      row(roundIcon('btn-shuffle'), tr('help.row.shuffle'), tr('help.row.shuffleText')) +
      row(roundIcon('btn-hint', 'hint'), tr('help.row.hint'), tr('help.row.hintText')) +
      row(roundIcon('btn-bonus'), tr('help.row.bonus'), tr('help.row.bonusText')) +
      row(
        roundIcon('btn-rocket', 'rocket'),
        tr('help.row.rocket'),
        tr('help.row.rocketText', { reach: rocketReach })
      ) +
      `<h4>${tr('help.onBoard')}</h4>` +
      row(square('bulb'), tr('help.row.bulb'), tr('help.row.bulbText')) +
      row(square('rocket'), tr('help.row.rocket'), tr('help.row.rocketSquareText')) +
      row(square(''), tr('help.row.empty'), tr('help.row.emptyText')) +
      row(square('hinted', 'A'), tr('help.row.hinted'), tr('help.row.hintedText')) +
      row(square('filled', 'A'), tr('help.row.found'), tr('help.row.foundText')),

    stars: list([
      tr('help.stars.1', { n: C.STARS.MAX }),
      tr('help.stars.2', { n: C.STARS.HINT_PENALTY }),
      tr('help.stars.3'),
      tr('help.stars.pacer', { perk: PERKS.bestTimePacer.name }),
      tr('help.stars.ranks', {
        n: RANKS.length,
        first: Ranks.name(0),
        from: num(RANKS[0].stars),
        last: Ranks.name(RANKS.length - 1),
        to: num(RANKS[RANKS.length - 1].stars),
      }),
    ]),

    free: list([
      tr('help.free.1', { n: C.MIN_WORD_LENGTH }),
      tr('help.free.2', {
        first: C.POINTS_PER_FREE_HINT,
        later: C.POINTS_PER_FREE_HINT_LATER,
        from: C.POINTS_PER_FREE_HINT_FROM_LEVEL,
      }),
      tr('help.free.3'),
      tr('help.free.4'),
      tr('help.free.start', { hints: num(C.STARTER_FREE_HINTS), rockets: num(C.STARTER_ROCKETS) }),
      // the store apps only: the website and the APK from GitHub sell nothing
      ...(Purchases.sells ? [tr('help.free.shop')] : []),
    ]),

    bulbs: list([
      // The rule in js/game.js is by letters (6 or more, or 5 from level 15),
      // but every level from 15 has 5 or more and every Daily Puzzle 6 or more,
      // and none before 15 qualifies: so players are told it by level.
      tr('help.bulbs.1', {
        from: C.BULB_5_FROM_LEVEL,
        words: C.BULB2_MIN_WORDS,
      }),
      tr('help.bulbs.2'),
      tr('help.bulbs.3'),
    ]),

    rockets: list([
      tr('help.rockets.1', { reach: rocketReach }),
      tr('help.rockets.2'),
      tr('help.rockets.3', { n: C.ROCKET_CARRY_PRICE }),
      tr('help.rockets.4', { n: minRocketLen }),
      tr('help.rockets.5'),
      tr('help.rockets.6', { pct: pct(C.ROCKET_DUD_CHANCE), n: C.ROCKET_REPAIR_PRICE }),
      tr('help.rockets.7', { n: C.ROCKET_PRICE }),
      tr('help.rockets.8', { perk: PERKS.megaRockets.name }),
    ]),

    daily: list([
      tr('help.daily.1'),
      tr('help.daily.2', { perk: PERKS.streakShield.name }),
      tr('help.daily.3'),
    ]),

    tokens: list([
      tr('help.tokens.1', { first: firstTokens, last: num(C.TOKEN_LEVELS.at(-1)), n: C.TOKEN_LEVELS.length }),
      tr('help.tokens.2', {
        min: Math.min(...paid.map((p) => p.cost)),
        max: Math.max(...paid.map((p) => p.cost)),
        all: perkCost,
      }),
      tr('help.tokens.3', { perk: PERKS.themeShuffle.name }),
      tr('help.tokens.4'),
      tr('help.tokens.gallery'),
      tr('help.tokens.5'),
      tr('help.tokens.6'),
    ]),

    pets: list([
      tr('help.pets.1', { min: pct(C.PET_CHANCE.at(-1)[1]), max: pct(C.PET_CHANCE[0][1]) }),
      tr('help.pets.2', { shuffle: PERKS.themeShuffle.name }),
      tr('help.pets.3', { n: C.PET_SURE_AFTER }),
      tr('help.pets.4', { n: C.PET_AGAIN_HEARTS }),
      tr('help.pets.6', { n: C.PET_REWARDS.at(-1)[0] }),
      tr('help.pets.5', { second: PERKS.secondPet.name, third: PERKS.thirdPet.name }),
    ]),

    controller: padRows() + list([tr('help.controller.menus'), tr('help.controller.swap')]),

    more: list([
      tr('help.more.1'),
      tr('help.more.2'),
      tr('help.more.3'),
      tr('help.more.4'),
      tr('help.more.5'),
      // an app that saves to the player's Google / Apple account
      ...(GameSaves.available ? [tr('help.more.gameSaves')] : []),
      ...(offlineDict ? [tr('help.more.offlineDict')] : []),
      ...(Feedback.enabled ? [tr('help.more.feedback')] : []),
    ]),
  };

  const jump = HELP_SECTIONS.map(
    (id) => `<button class="help-chip" data-help-jump="${id}">${tr(`help.${id}.chip`)}</button>`
  ).join('');
  const sections = HELP_SECTIONS.map(
    (id) =>
      `<section class="help-section" id="help-${id}" aria-labelledby="help-h-${id}">` +
      `<h3 id="help-h-${id}">${tr(`help.${id}.title`)}</h3>${body[id]}</section>`
  ).join('');
  // a small note under the last card (the site's address stays as it is). The store apps have a
  // name there: that site has donation links, which Google Play allows no way to.
  const footer =
    '<p class="help-footer">' +
    tr('help.footer', {
      site: Purchases.sells
        ? 'Danny\u00a0Hand' // (on one line)
        : '<a href="https://dannyhand.us" target="_blank" rel="noopener">dannyhand.us</a>',
    }) +
    '</p>';
  return { jump, sections: sections + footer };
}
