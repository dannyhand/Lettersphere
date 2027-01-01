// Lettersphere — app shell: screens, menu, level select, scores, stats, dictionary, options.
//
// ---------------- How the game fits together (start here) ----------------
// Plain HTML, CSS and ES modules: no framework and no build step. index.html
// holds every screen and pop-up; this file (loaded by index.html as a module)
// wires them up and is the only file that touches most of the page. Serve the
// folder from a web server to try it (modules don't load from file://), e.g.
// `python3 -m http.server` in the repo, then open /index.html.
//
// Screens: each is a <section class="screen" data-screen="NAME"> in
// index.html, listed in SCREENS below. The address bar says which one is
// showing (#/menu, #/play, #/options...): go(name) changes it, and show(name)
// (on every hashchange) marks that section .active and calls its render
// function (renderMenu, renderLevels, ...), which fills it in fresh each time.
// (The Gallery, gallery/, is a page of its own; the apps show it in a frame, as a screen.)
// Buttons with data-nav="NAME" go to a screen; data-action="play" / "daily"
// start a level. Pop-ups (confirmBox, help, events, definitions, the calendar)
// are overlays in index.html, shown and hidden with the `hidden` attribute.
//
// The modules (js/):
//   game.js        one level being played (board, wheel, timer, hints, rockets,
//                  bonus words, winning); talks back through the callbacks below
//   board.js       the crossword grid      wheel.js   the circle of letters
//   controller.js  playing with a controller (loaded when there is one)
//   levels.js      loads data/levels/      daily.js   Daily Puzzles and streaks
//   dictionary.js  the word lists (bonus words; the Dictionary screen)
//   definitions.js word definitions         scores.js  best times and stars
//   progress.js    wallet (free hints, rockets), words found, stats, backups
//   unlocks.js     tokens, extra themes and perks   shuffle.js  Theme Shuffle
//   themes.js      every theme's colours    backgrounds*.js, bg-kit.js  animated
//                  backgrounds and win effects per theme
//   achievements.js  events.js (holiday popups)  boosts.js (event boosts)
//   leaderboard.js, cloud.js  talk to api/leaderboard.php and api/cloud.php
//   ranks.js, sky.js  Star Ranks and the Your Sky page
//   pets.js        the pets' rules; pet-places.js, pet-page.js  where they show;
//                  pet-*.js  their drawings, clothes, tricks and rides
//   native.js      the Android app (Capacitor); no-ops in a browser
//   storage.js     localStorage, every key prefixed "lettersphere:"
//   config.js      the numbers that tune the game (stars, prices, tokens...)
//   help.js, updates.js, reminder.js, motion.js, audio.js, name-filter*.js
// The server side (PHP + SQLite) is api/: leaderboard.php (scores, events,
// word-list changes), cloud.php (cloud saves) and admin.php (the moderation
// page, admin/index.html). sw.js caches everything for offline play.
//
// Where things are saved: the browser's localStorage, through Store and
// Settings (js/storage.js). The keys a backup carries are BACKUP_KEYS in
// js/progress.js; a new kind of saved progress usually belongs there too.
//
// Reading this file: it's grouped by screen and feature under
// "// ---------------- name ----------------" lines. Functions declared with
// `function` can be used before the line that defines them (and are, a lot);
// `const`/`let` values can't, which matters for the start-up code at the
// bottom ("boot"), which runs last and in order.
//
// Code style: Prettier (tools/node_modules/.bin/prettier), comments in plain
// English saying why, not just what.
import { CONFIG, starTiers, timeStars, challengeBump } from './config.js';
import { Store, Settings } from './storage.js';
import { THEMES, MODES, applyTheme, getTheme, themeByCode, themeCode } from './themes.js';
import { Unlocks, PERKS } from './unlocks.js';
import { Shuffle, SHUFFLE_GROUPS } from './shuffle.js';
import { Levels } from './levels.js';
import { Dictionary, lowerBound } from './dictionary.js';
import { getDefinitions, Definitions } from './definitions.js';
import { clueTo } from './clues.js';
import { Feedback } from './feedback.js';
import { showMenuCard } from './menu-card.js';
import { Scores, formatTime } from './scores.js';
import { Leaderboard } from './leaderboard.js';
import { Daily, todayKey, daysBefore, firstDay, isPlayable } from './daily.js';
import { Sound } from './audio.js';
import { Wallet, Found, Stats, Backup, levelReached, playerId, PLAYER_ID } from './progress.js';
import { Purchases } from './purchases.js';
import { Game } from './game.js';
import { Native } from './native.js';
import { OfflineDictionary } from './offline-dictionary.js';
import { checkForUpdate } from './updates.js';
import { isNameBlocked } from './name-filter.js';
import { Background } from './backgrounds.js';
import { Motion } from './motion.js';
import { Cloud } from './cloud.js';
import { GameSaves } from './game-saves.js';
import { Reminder } from './reminder.js';
import { Achievements, ACHIEVEMENTS } from './achievements.js';
import { helpHtml, padIcon, padRows } from './help.js';
import { Events } from './events.js';
import { Boosts } from './boosts.js';
import { Trails } from './trails.js';
import { Ranks, RANKS, MATERIALS } from './ranks.js';
import { renderSky } from './sky.js';
import { Pets, PETS } from './pets.js';
import { PetPlaces } from './pet-places.js';
import { renderPets, renderPet, choosePet, stopPets, fillPetCard, fillPetGifts } from './pet-page.js';
import {
  tr,
  applyI18n,
  language,
  num,
  countOf,
  showPoints,
  LANGUAGES,
  pickLanguage,
  loadLanguage,
} from './i18n.js';

// The game's language: the one picked in Options, else the device's (Spanish
// on a Spanish phone) if the game has it, else English. Loaded before anything is drawn: every
// module's text is looked up when it's shown, never when it loads.
await loadLanguage(pickLanguage(Settings.get('language')));
// The page's own words (index.html) come from the language file: put them in
// first, then show the page (hidden until now so it never shows without them).
applyI18n();
document.documentElement.classList.remove('text-wait');

/** The element with this id (short, as it's used everywhere). */
const $ = (id) => document.getElementById(id);
/** Every screen's name: its data-screen in index.html, and its address (#/name). */
const SCREENS = [
  'menu',
  'name',
  'play',
  'levels',
  'scores',
  'daily-scores',
  'stats',
  'sky',
  'pets',
  'pet',
  'global',
  'achievements',
  'dictionary',
  'themes',
  'gallery',
  'options',
];
// Daily Scores: the first year there were Daily Puzzles; the arrows go from
// there up to next year.
const FIRST_DAILY_YEAR = 2026;
let dailyYear = null; // the year shown (null: this year, on the next visit)

const STAR_PATH = 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z';
/** A filled star icon (HTML), coloured by CSS; `cls` adds classes (e.g. 'gold'). */
const starSvg = (cls = '') =>
  `<svg class="star-solid ${cls}" viewBox="0 0 24 24"><path d="${STAR_PATH}"/></svg>`;
/** Daily streak flame: an outline like the other icons, coloured by the theme (not the 🔥 emoji). */
const flameSvg = () =>
  '<svg class="flame" viewBox="0 0 24 24" aria-hidden="true">' +
  '<path d="M12 2.8c.6 2.6 2.4 4.2 3.8 6 1.3 1.6 2.2 3.3 2.2 5.4a6 6 0 0 1-12 0c0-2.4 1.1-4.2 2.6-5.6.2 1.4.8 2.4 1.8 3 .2-3.6.9-6.4 1.6-8.8z"/>' +
  '<path d="M12 20.2a2.6 2.6 0 0 1-2.6-2.6c0-1.6 1.2-2.6 2.6-4.2 1.4 1.6 2.6 2.6 2.6 4.2a2.6 2.6 0 0 1-2.6 2.6z"/>' +
  '</svg>';

// ---------------- toast & confirm ----------------
let toastTimer;
// How long a toast stays: long enough to read twice (players reading English
// as a second language included). 1.3 s before 0.8.4 was too quick.
const TOAST_MS = 3900;
/**
 * A short message near the top of the screen for TOAST_MS (#toast in
 * index.html). A new one replaces the one showing. Passed to the game and
 * other modules as their way to tell the player something.
 */
function toast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), TOAST_MS);
}

let answerQuestion = null; // answers the question that's up, if there is one (confirmBox)
/**
 * Ask yes or no: resolves true (yes) or false (Cancel, or `no`'s wording).
 * With `alt`, a second choice between them, which resolves 'alt'. The yes
 * button is red (a warning) unless `calm`: then it's the theme's accent colour,
 * for a question that isn't about losing or spending anything, and the second
 * choice is then drawn as a quieter outlined button, so the two can be told
 * apart. With `dismiss`, a tap outside the card is a no as well. With `hold`,
 * a level's timer waits while the question is up (one the player didn't ask for).
 */
function confirmBox(
  title,
  text,
  yes = tr('confirm.confirmYes'),
  alt = null,
  no = tr('confirm.confirmNo'),
  { calm = false, dismiss = false, hold = false } = {}
) {
  answerQuestion?.(false); // (another one is still up: this one takes its place, and that one is a no)
  return new Promise((resolve) => {
    // (put the question up; `done`, below, takes it down again and gives the answer)
    $('confirm-yes').classList.toggle('btn-danger', !calm);
    $('confirm-yes').classList.toggle('btn-primary', calm);
    $('confirm-alt').classList.toggle('btn-primary', !calm);
    $('confirm-alt').classList.toggle('btn-second', calm);
    $('confirm-title').textContent = title;
    $('confirm-text').textContent = text;
    $('confirm-yes').textContent = yes;
    $('confirm-no').textContent = no;
    $('confirm-alt').hidden = !alt;
    $('confirm-alt').textContent = alt || '';
    // The keys go to the card while it's up, and back to where they were after
    // it: a press of Enter would press the button that asked, under the card, again.
    const from = document.activeElement;
    $('confirm-overlay').hidden = false;
    $('confirm-card').focus({ preventScroll: true });
    questionHolds = hold;
    holdForPopups();
    // (the buttons' onclick is replaced each time, so only this box's answer resolves)
    const done = (v) => {
      answerQuestion = null;
      $('confirm-overlay').hidden = true;
      from?.focus?.({ preventScroll: true });
      questionHolds = false;
      holdForPopups();
      resolve(v);
    };
    answerQuestion = done;
    $('confirm-yes').onclick = () => done(true); // (each button: its own answer)
    $('confirm-alt').onclick = () => done('alt'); // (the third one, when it's there)
    $('confirm-no').onclick = () => done(false); // (also what Esc and Back do)
    // (the dark area around the card, not the card or anything on it)
    $('confirm-overlay').onclick = dismiss ? (e) => e.target === $('confirm-overlay') && done(false) : null;
  });
}

// ---------------- progress ----------------
/** Highest level that can be opened: all of them after "Unlock all levels" in Options. */
const unlockedLevel = () => (Store.get('unlockAll', false) ? Levels.total() : levelReached());

// ---------------- game ----------------
// The one Game (js/game.js) for the whole app: it plays whichever level or
// Daily Puzzle is loaded (game.level, null before the first) and calls back
// here for everything outside the play screen: toast(text); onComplete(level,
// ...) settles a win the moment it happens (tokens, pets, the next level);
// onWin(...) shows the win card; onAchievement() announces new achievements;
// onLevelChange(level) updates the arrows and title; onFound(word) lets the
// parrot hear it; onDefine(words) opens definitions, and onClue([{ word, dir,
// squares }]) clues to words not found yet; onWallet(wallet) and
// onPaidHint() are for the store apps' Shop button and question; onCarry(rockets)
// asks about rocket letters carried into a new attempt.
/**
 * The Shop button among a level's stats (the store apps only). It's always
 * there; with no free hints left it grows a little and glows, and "More free
 * hints" hangs under it, pointing at it (not once the level is solved: no
 * hint is wanted then, and "Next level" is pointing elsewhere).
 */
function showShopButton(wallet = Wallet.get()) {
  const btn = $('btn-shop-play');
  btn.hidden = !Purchases.available;
  const out = wallet.freeHints <= 0;
  btn.classList.toggle('out', out);
  const tip = Purchases.available && out && !!game.level && !game.done;
  if ($('shop-tip').hidden === !tip) return; // (it's already that way)
  $('shop-tip').hidden = !tip;
  if (tip) {
    raiseShopTip(); // (the free hints just ran out, or a level went up with none)
    setTimeout(placeShopTip, 320); // (again once the button has finished growing)
  }
}
// (the level is kept, as on any way out; the Shop is the first card there)
$('btn-shop-play').addEventListener('click', () => go('themes'));

// "More free hints" stays up for as long as the Shop button glows, unless it
// has to hang over squares of the crossword: then it's see-through, and it
// fades away after TIP_COVER_MS. It's put up afresh (raiseShopTip) every time
// the free hints run out, and when a level is put up with none left.
const TIP_COVER_MS = 5000;
let tipTimer = 0; // counting down to its leaving (0: not counting)
/** Put the bubble up afresh, if it's showing: back if it had left, with the full time before it leaves again. */
function raiseShopTip() {
  if ($('shop-tip').hidden) return; // (not out of free hints, or not a store app: showShopButton calls this when it shows)
  clearTimeout(tipTimer);
  tipTimer = 0;
  $('shop-tip').classList.remove('gone');
  placeShopTipSoon();
}

/**
 * Put "More free hints" where it can be read: it hangs centred under the Shop
 * button, so it's moved sideways if that would run it off the screen (--shift;
 * its tail stays under the button). If it would cover a square of the
 * crossword it's made see-through with a glowing outline (.over), so the
 * letters under it still show, and it leaves after a few seconds (.gone);
 * clear of the squares, it stays. The squares are measured, not guessed:
 * themes like Newspaper draw the board at other sizes.
 */
function placeShopTip() {
  const tip = $('shop-tip');
  if (tip.hidden || !document.querySelector('[data-screen="play"].active')) return;
  tip.style.setProperty('--shift', '0px'); // (measured from where it hangs by itself)
  const at = tip.getBoundingClientRect();
  if (!at.width) return;
  const EDGE = 6; // px kept clear of the window's sides
  let shift = Math.min(0, window.innerWidth - EDGE - at.right);
  if (at.left + shift < EDGE) shift = EDGE - at.left;
  // (the glowing button is drawn bigger, and the bubble with it: --shift is in the button's own pixels)
  const scale = at.width / tip.offsetWidth || 1;
  tip.style.setProperty('--shift', `${(shift / scale).toFixed(1)}px`);
  // Where it'll be. It bobs 3px down and back, and was measured somewhere
  // along the way: that's taken off, and it's tested as low as it goes, so
  // the answer doesn't depend on the moment it was measured.
  const bob = new DOMMatrix(getComputedStyle(tip).transform).f * scale;
  const [left, right, top, bottom] = [
    at.left + shift,
    at.right + shift,
    at.top - bob,
    at.bottom - bob + 3 * scale + 1,
  ];
  const board = $('board').getBoundingClientRect();
  // does rectangle `b` (the board, one of its squares) reach into the bubble's?
  const touches = (b) => b.left < right && b.right > left && b.top < bottom && b.bottom > top;
  const over =
    touches(board) &&
    [...$('board').querySelectorAll('.cell:not(.void)')].some((c) => touches(c.getBoundingClientRect()));
  tip.classList.toggle('over', over);
  if (!over) {
    // clear of the crossword: it stays (and is back, if it left while it was over it: the window was turned, say)
    clearTimeout(tipTimer);
    tipTimer = 0;
    tip.classList.remove('gone');
  } else if (!tipTimer && !tip.classList.contains('gone')) {
    tipTimer = setTimeout(() => {
      tipTimer = 0;
      tip.classList.add('gone');
    }, TIP_COVER_MS);
  }
}
let shopTipFrame = 0;
/** placeShopTip, once the page has been laid out (any number of calls before then make one). */
function placeShopTipSoon() {
  cancelAnimationFrame(shopTipFrame);
  shopTipFrame = requestAnimationFrame(() => {
    shopTipFrame = requestAnimationFrame(placeShopTip);
  });
}
// The bubble is placed again whenever the board, the stats row or one of its
// chips changes size: another level, the window turned or resized, the board
// fitted again, a theme that draws its squares differently, a number in a chip
// growing a digit (which moves the chips beside it), the game's font arriving.
// And it steps aside while a word is being spelled or shown in the preview
// above the wheel: in landscape it hangs over that spot.
// (Only the store apps have the bubble.)
if (Purchases.sells && window.ResizeObserver) {
  const watch = new ResizeObserver(placeShopTipSoon);
  const row = $('btn-shop-play').parentElement;
  for (const el of [$('board'), row, ...row.children]) watch.observe(el);
  document.fonts?.ready.then(placeShopTipSoon);
  new MutationObserver(() =>
    $('shop-tip').classList.toggle('quiet', $('preview').classList.contains('show'))
  ).observe($('preview'), { attributes: true, attributeFilter: ['class'] });
}

// The store apps ask before the first hint of a play session that costs a star
// (there are no free hints left): go on, open the Shop, or leave it. Once
// asked, later hints just cost their star, until the game has been away for a
// while and a new play session begins.
let paidHintAsked = false;
let awaySince = 0;
const NEW_SESSION_MS = 30 * 60 * 1000;
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') awaySince = Date.now();
  else if (awaySince && Date.now() - awaySince > NEW_SESSION_MS) paidHintAsked = false;
});
/**
 * The Hint button was pressed and the hint would cost a star (js/game.js
 * hint). Returns true if the question is being asked instead (the hint is
 * then taken only if the player says Continue); false to let the hint go on.
 * The level's timer waits while the question is up.
 */
function askPaidHint() {
  if (paidHintAsked || !Purchases.available) return false;
  paidHintAsked = true;
  confirmBox(
    tr('play.paidHintTitle'),
    tr('play.paidHintText'),
    tr('play.paidHintYes'),
    tr('shop.title'),
    tr('confirm.confirmNo'),
    { calm: true, dismiss: true, hold: true }
  ).then((choice) => {
    if (choice === true) game.hint(true);
    else if (choice === 'alt') go('themes');
  });
  return true;
}

const game = new Game({
  toast,
  onWin: showWin,
  onAchievement: announceAchievements,
  // A level was just solved: settle what the win gives (pets, tokens, the next level), and put
  // "More free hints" away. The win card comes later: showWin. entry: the win's score; prevBest:
  // the best stars on this level before it (null: it's the first win).
  onComplete: (level, { entry, prevBest }) => {
    // Did the win find a pet? Settled now, not with the win card, which is
    // skipped when the player is quick to the next level: the win still counts
    // (and a new pet's own card then waits for the menu).
    // The same goes for the hearts it gives the pets that are out, and what they earn.
    petWin = Pets.win({ stars: entry.stars, prevBest, theme: shownTheme() });
    unlockAfter(level);
    showShopButton();
    PetPlaces.cheer(prevBest === null || entry.stars > prevBest);
  },
  // (a word went on the crossword: the parrot may say it)
  onFound: (word) => PetPlaces.heard(word),
  // (a level put up: if "More free hints" is showing, it's put up afresh)
  onLevelChange: (level) => {
    updateNav(level);
    closeDefinitions(); // (of a word on the last level, if a reminder was tapped while it was open)
    raiseShopTip();
    PetPlaces.refresh(); // (the pets find squares to stand on)
  },
  onDefine: showDefinitions,
  onClue: showClues,
  onCarry: askCarry,
  onWallet: showShopButton,
  onPaidHint: askPaidHint,
});
PetPlaces.init(game.board);
let lastPlayed = null; // the level number on the win screen

// Each request for a level or a Daily Puzzle gets a ticket; if the player taps
// again before it has loaded (e.g. Next, Next), only the newest one is started,
// and none is if they've gone to another page meanwhile (see hashchange).
let playTicket = 0;

/**
 * Ask before leaving a level the player has started. Progress is kept either
 * way (coming back resumes it), but this stops accidental taps from moving on.
 * `n`: the level they're going to, null for a Daily Puzzle (going to the level
 * they're on needs no question). Resolves true if it's fine to go.
 */
async function okToLeave(n) {
  if (!game.isStarted() || game.level?.level === n) return true;
  return confirmBox(
    tr('play.leaveTitle'),
    game.level.daily ? tr('play.leaveDaily') : tr('play.leaveLevel', { n: game.level.level }),
    tr('play.leaveYes')
  );
}

/** Load level n and open the play screen. `ask` = confirm first if the current level is started. */
async function playLevel(n, { ask = true } = {}) {
  if (ask && !(await okToLeave(n))) return;
  const ticket = ++playTicket;
  let level;
  try {
    level = await Levels.get(n);
  } catch {
    if (ticket !== playTicket) return;
    toast(tr('play.loadFailed'));
    if (!document.querySelector('.screen.active')) go('menu'); // (the game was opened on this level: there's nothing to go back to)
    return;
  }
  if (ticket !== playTicket) return;
  if (!level) {
    toast(tr('play.moreSoon'));
    go('menu');
    return;
  }
  await game.start(level);
  go('play');
  Levels.prefetch(n + 1);
}

/** Play the Puzzle of the Day: today's, or an earlier day picked in the calendar. */
async function playDaily(key = todayKey()) {
  if (!isPlayable(key)) return;
  // Coming back to a day that's still loaded isn't "changing level".
  const resuming = game.level?.daily === key;
  if (!resuming && !(await okToLeave(null))) return;
  const ticket = ++playTicket;
  let puzzle;
  try {
    await Levels.init();
    puzzle = await Daily.getPuzzle(key);
  } catch {
    if (ticket === playTicket) toast(tr('play.dailyLoadFailed'));
    return;
  }
  if (ticket !== playTicket) return;
  // Only today's puzzle, started today, counts toward the streak.
  puzzle.live = key === todayKey();
  await game.start(puzzle, Daily.scoreKey(puzzle.daily));
  go('play');
  // Unfinished puzzles from before this year can't be picked any more: drop them.
  const progress = Store.get('progress', {});
  const first = `daily-${firstDay()}`;
  const stale = Object.keys(progress).filter((k) => k.startsWith('daily-') && k < first);
  if (stale.length) {
    stale.forEach((k) => delete progress[k]);
    Store.set('progress', progress);
  }
}

// The play screen's top bar for `level`: whether the Previous and Next arrows can be used (levels,
// or days for a Daily Puzzle) and what they're called, and, for a Daily Puzzle only, the calendar
// button and a title that can be tapped.
function updateNav(level = game.level) {
  const n = level?.level;
  const isNum = typeof n === 'number';
  const day = level?.daily;
  if (day) {
    // Daily puzzles: the arrows go a day back / forward (from Jan 1st up to today).
    $('btn-prev').disabled = !isPlayable(daysBefore(day, 1));
    $('btn-nextlvl').disabled = !isPlayable(daysBefore(day, -1));
  } else {
    $('btn-prev').disabled = !isNum || n <= 1;
    // Next: only once this level has been beaten, and never past the last built level.
    $('btn-nextlvl').disabled = !isNum || n >= unlockedLevel() || n >= Levels.total();
  }
  $('btn-prev').setAttribute('aria-label', day ? tr('play.prevDay') : tr('play.btnPrev'));
  $('btn-nextlvl').setAttribute('aria-label', day ? tr('play.nextDay') : tr('common.nextLevel'));
  $('next-hint').textContent = day ? tr('play.nextDay') : tr('common.nextLevel');
  $('next-hint').hidden = true; // only shown after "View" on the win card
  // the calendar button and the tappable "Daily puzzle" title
  $('btn-calendar').hidden = !day;
  $('play-level-label').classList.toggle('pickable', !!day);
  if (day) {
    $('play-level-label').setAttribute('role', 'button');
    $('play-level-label').tabIndex = 0;
  } else {
    $('play-level-label').removeAttribute('role');
    $('play-level-label').removeAttribute('tabindex');
  }
  document.querySelector('[data-screen="play"]').classList.toggle('is-daily', !!day);
  if (!day) closeCalendar();
}
$('btn-restart').addEventListener('click', async () => {
  if (!game.level) return;
  // A finished level (looking at it after "View") restarts without asking.
  if (game.isStarted() && !game.done) {
    const ok = await confirmBox(tr('play.restartTitle'), tr('play.restartText'), tr('play.restartYes'));
    if (!ok) return;
  }
  game.restart();
  restartAnim($('btn-restart'), 'spin-once');
});

/**
 * Play a CSS animation class on `el` again from the start (removing and
 * re-adding it; reading offsetWidth makes the browser notice).
 */
function restartAnim(el, cls) {
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}

$('btn-prev').addEventListener('click', () => {
  if (game.level?.daily) {
    if (!$('btn-prev').disabled) playDaily(daysBefore(game.level.daily, 1));
    return;
  }
  if (!$('btn-prev').disabled) playLevel(game.level.level - 1);
});
$('btn-nextlvl').addEventListener('click', () => {
  if ($('btn-nextlvl').disabled) return;
  if (game.level.daily) playDaily(daysBefore(game.level.daily, -1));
  else playLevel(game.level.level + 1);
});

// ---------------- daily puzzle calendar ----------------
// Opens under the top bar from the "Daily puzzle" title or the calendar button.
// Tapping the title (or the button) again closes it and goes back to today.
let calMonth = ''; // "YYYY-MM" shown in the calendar
/** Open the month of the Daily Puzzle being played, just under the play screen's top bar. */
function openCalendar() {
  const day = game.level?.daily;
  if (!day) return;
  calMonth = day.slice(0, 7);
  const bar = document.querySelector('[data-screen="play"] .play-topbar');
  $('cal-overlay').style.top = `${bar.offsetTop + bar.offsetHeight}px`;
  renderCalendar();
  $('cal-overlay').hidden = false;
}
/**
 * Close the calendar. The puzzle underneath is left as it was (toggleCalendar
 * goes back to today's).
 */
function closeCalendar() {
  $('cal-overlay').hidden = true;
}
/** The title or calendar button: open the calendar, or close it and go back to today's puzzle. */
function toggleCalendar() {
  if ($('cal-overlay').hidden) return openCalendar();
  closeCalendar();
  if (game.level?.daily !== todayKey()) playDaily(todayKey());
}
/**
 * Draw calMonth: a header row of weekdays, blanks up to the 1st's weekday,
 * then a button per day (disabled outside the playable range: daily.js
 * isPlayable; marked today / current / solved).
 */
function renderCalendar() {
  const today = todayKey();
  const current = game.level?.daily;
  const [y, m] = calMonth.split('-').map(Number);
  $('cal-month').textContent = new Date(y, m - 1, 1).toLocaleDateString(language(), {
    month: 'long',
    year: 'numeric',
  });
  $('cal-prev').disabled = calMonth <= firstDay(today).slice(0, 7);
  $('cal-next').disabled = calMonth >= today.slice(0, 7);
  $('cal-today').disabled = current === today;
  const scores = Scores.all();
  const grid = $('cal-grid');
  grid.innerHTML = '';
  // the weekdays' initials, Sunday first, in the game's language (Jan 1st 2023 was a Sunday)
  for (let i = 0; i < 7; i++) {
    const h = document.createElement('span');
    h.className = 'cal-dow';
    h.textContent = new Date(2023, 0, 1 + i).toLocaleDateString(language(), { weekday: 'narrow' });
    grid.appendChild(h);
  }
  const startDow = new Date(y, m - 1, 1).getDay();
  for (let i = 0; i < startDow; i++) grid.appendChild(document.createElement('span'));
  const days = new Date(y, m, 0).getDate();
  for (let d = 1; d <= days; d++) {
    const key = `${calMonth}-${String(d).padStart(2, '0')}`;
    const b = document.createElement('button');
    b.className = 'cal-day';
    b.textContent = d;
    b.disabled = !isPlayable(key, today);
    b.classList.toggle('today', key === today);
    b.classList.toggle('current', key === current);
    b.classList.toggle('solved', Daily.solved(key, scores));
    b.addEventListener('click', () => {
      closeCalendar();
      if (key !== current) playDaily(key);
    });
    grid.appendChild(b);
  }
}
$('play-level-label').addEventListener('click', () => game.level?.daily && toggleCalendar());
$('play-level-label').addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && game.level?.daily) {
    e.preventDefault();
    e.stopPropagation();
    toggleCalendar();
  }
});
$('btn-calendar').addEventListener('click', toggleCalendar);
$('cal-close').addEventListener('click', closeCalendar);
$('cal-today').addEventListener('click', () => {
  closeCalendar();
  playDaily(todayKey());
});
$('cal-overlay').addEventListener('click', (e) => e.target === $('cal-overlay') && closeCalendar());
for (const [id, step] of [
  ['cal-prev', -1],
  ['cal-next', 1],
]) {
  $(id).addEventListener('click', () => {
    const [y, m] = calMonth.split('-').map(Number);
    const d = new Date(y, m - 1 + step, 1);
    calMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    renderCalendar();
  });
}
$('next-hint').addEventListener('click', () => $('btn-nextlvl').click());

let winSeeThroughTimer = 0;
let nextThemeTimer = 0; // (makes the next level's background ahead of time: unlockAfter)
let tokenNote = 0; // theme tokens just earned, for the win card
let petWin = { found: null, earned: [] }; // the pet this win found, and what the pets earned (Pets.win)
/**
 * What a win does outside the level itself, called by the game's onComplete the
 * moment `level` is solved (before the win card animates in): credits tokens,
 * starts the theme's win effect, marks the Daily Puzzle done for the streak,
 * moves Play on to the next level, and makes the next level's background ahead
 * of time if Theme Shuffle is going to change it.
 */
function unlockAfter(level) {
  tokenNote = Unlocks.sync();
  // the background celebrates for a few seconds (if it's on and this theme has one)
  const theme = getTheme(shownTheme()).id;
  if (Background.canCelebrate(theme)) {
    Background.celebrate(theme);
    // The Level Complete card (shown ~1 s in) and its dimmed backdrop stay
    // see-through while it plays, plus a second, then fade back in. Only the
    // card goes clear: its stars, numbers and buttons stay solid.
    clearTimeout(winSeeThroughTimer);
    $('win-overlay').classList.add('see-through');
    winSeeThroughTimer = setTimeout(() => $('win-overlay').classList.remove('see-through'), 5000);
  }
  // counts toward the daily streak only when it's that day's puzzle, played on the day
  if (level.daily && level.live) Daily.markDone(level.daily);
  const n = level.level;
  // Play goes on with the level after it. (With every level unlocked, a win further
  // on leaves Play where it was, as Options says when they're unlocked.)
  if (n === levelReached()) Store.set('currentLevel', n + 1);
  updateNav(level);
  // Theme Shuffle may change the theme with the next level. Its background
  // is made now, while the Level Complete card is up and nothing else is
  // going on (after the card's stars have counted up), so "Next level"
  // doesn't have to stop and make it.
  clearTimeout(nextThemeTimer);
  if (typeof n === 'number' && Shuffle.on && !previewing) {
    nextThemeTimer = setTimeout(() => {
      const next = getTheme(Shuffle.forLevel(n + 1) || shownTheme()).id;
      if (!previewing && next !== getTheme(shownTheme()).id) Background.prepare(next);
    }, 2400);
  }
}

/**
 * The game's onWin: fill in and show the Level Complete card (#win-overlay).
 * `entry` is the score just saved (stars, timeMs, hints, freeHints, bonus);
 * `rank` its place among this device's scores for the level (0 = best);
 * `prevBest` the best stars before, and `prevFastest` the fastest time (ms)
 * before (both null the first time); rocketsWon and
 * rocketDuds are a replay's rockets (duds can be repaired: showDud). Runs
 * after onComplete, so tokenNote and petWin are already set.
 */
function showWin({ level, entry, rank, prevBest, prevFastest = null, rocketsWon = 0, rocketDuds = 0 }) {
  const n = level.level;
  lastPlayed = n;
  $('win-level').textContent = level.daily
    ? tr('win.dailyTitle', { day: level.daily })
    : tr('common.levelN', { n });
  $('win-time').textContent = formatTime(entry.timeMs);
  $('win-hints').textContent = entry.freeHints
    ? tr('win.hintsWithFree', { n: entry.hints, free: entry.freeHints })
    : entry.hints;
  $('win-bonus').textContent = entry.bonus;

  // notes
  const notes = [];
  if (prevBest != null && entry.stars > prevBest) notes.push(tr('win.newBest', { n: prevBest }));
  if (entry.hints) notes.push(tr('win.hintStars', { n: entry.hints }));
  // the Best-Time Pacer: how this time compares with the fastest before it (in
  // the whole seconds shown, as on the timer: under a second apart says nothing)
  if (prevFastest !== null && Unlocks.perkOn('bestTimePacer')) {
    const apart = Math.floor(entry.timeMs / 1000) - Math.floor(prevFastest / 1000);
    if (apart)
      notes.push(
        tr(apart < 0 ? 'win.paceFaster' : 'win.paceSlower', { time: formatTime(Math.abs(apart) * 1000) })
      );
  }
  const ts = timeStars(level, entry.timeMs);
  if (ts < CONFIG.STARS.MAX) {
    const tiers = starTiers(level);
    notes.push(tr('win.finishUnder', { time: formatTime(tiers[CONFIG.STARS.MAX - ts - 1]), n: ts + 1 }));
  }
  const count = Scores.forLevel(game.key).length;
  if (count > 1 && rank > 0) notes.push(tr('win.rank', { rank: rank + 1, n: count }));
  if (level.daily && level.live) {
    const streak = Daily.streak();
    notes.unshift(streak > 1 ? tr('win.streak', { n: streak }) : tr('win.streakStarted'));
  } else if (level.daily) {
    notes.unshift(tr('win.earlierDay'));
  }
  // a Star Rank just reached (js/ranks.js): said here, and the seal lands with a flourish
  Ranks.update();
  const newRanks = Ranks.news();
  if (newRanks.length) notes.unshift(tr('win.newRank', { name: Ranks.name(newRanks[newRanks.length - 1]) }));
  // (A player who was quick to leave the level doesn't see this card: a new
  // rank then gets its own on the menu, and achievements are told in a toast.)
  if (game.visible) Ranks.markTold();
  const seal = $('win-seal');
  seal.hidden = Ranks.index() < 0;
  seal.closest('.win-card').classList.toggle('has-seal', !seal.hidden); // (the title makes room: css/ranks.css)
  seal.innerHTML = Ranks.badge(Ranks.index(), 'seal');
  seal.classList.remove('stamp', 'fresh');
  void seal.offsetWidth; // (so the stamp plays again on this card)
  seal.classList.add('stamp');
  seal.classList.toggle('fresh', newRanks.length > 0);
  // a pet (js/pets.js): a new one gets a card of its own once the stars are in
  if (petWin.found) {
    const { id, fresh } = petWin.found;
    const words = { pet: Pets.name(id), n: num(CONFIG.PET_AGAIN_HEARTS) };
    notes.unshift(fresh ? tr('win.petNew', words) : tr('win.petAgain', words));
  }
  // what the pets earned with it: a line each, with the pet showing it off
  fillPetGifts($('win-pets'), petWin.earned, openPet).catch(() => {}); // (offline: just the words)
  if (Pets.news().length) offerPetCard(2000);
  // achievements just earned
  if (!game.visible) announceAchievements();
  for (const a of Achievements.check().reverse())
    notes.unshift(
      a.name.endsWith('!')
        ? tr('win.achievementBang', { name: a.name })
        : tr('win.achievement', { name: a.name })
    );
  // a token earned with this level (never on a replay: it's earned once)
  $('win-token').hidden = !tokenNote;
  $('win-token').classList.remove('spin');
  if (tokenNote) {
    notes.unshift(tr(Unlocks.packOwned() ? 'win.winToken' : 'win.tokenEarned')); // (nothing to spend it on)
    tokenNote = 0;
  }
  dudsLeft = dudsAll = rocketDuds;
  showDud();
  if (rocketsWon) notes.unshift(tr('win.rocketsWon', { n: rocketsWon }));
  lastShare = shareText(level.daily ? `daily-${level.daily}` : String(n), entry);
  $('win-note').textContent = notes.join(' · ');

  const hasNext = typeof n === 'number' && n < Levels.total();
  // Daily: "Next day" when there's a later day to play (from the calendar), else hidden.
  if (level.daily) {
    const next = daysBefore(level.daily, -1);
    $('btn-next').hidden = !isPlayable(next);
    $('btn-next').disabled = false;
    $('btn-next').textContent = tr('play.nextDay');
    $('btn-next').dataset.day = next;
  } else {
    delete $('btn-next').dataset.day;
    $('btn-next').hidden = false;
    $('btn-next').disabled = !hasNext;
    $('btn-next').textContent = hasNext ? tr('common.nextLevel') : tr('win.moreSoon');
  }

  // stars: fill one by one, count up
  const box = $('win-stars');
  box.innerHTML = '';
  for (let i = 0; i < CONFIG.STARS.MAX; i++) {
    const s = document.createElement('span');
    s.className = 'win-star';
    s.innerHTML = starSvg();
    if (i < entry.stars) {
      s.classList.add('earned');
      s.style.animationDelay = 280 + i * 70 + 'ms';
    }
    box.appendChild(s);
  }
  const starNum = $('win-star-num');
  starNum.textContent = '0';
  for (let i = 1; i <= entry.stars; i++)
    setTimeout(
      () => {
        starNum.textContent = i;
      },
      280 + (i - 1) * 70 + 120
    );

  // (a button of the last card's can still have the focus: on a new one, Enter means Next)
  if ($('win-overlay').contains(document.activeElement)) document.activeElement.blur();
  $('win-overlay').hidden = false;
  if (hasNext) Levels.prefetch(n + 1);
}

// ---------------- share results ----------------
let lastShare = '';
const SITE = 'https://lettersphere.net/';

/**
 * The text that shares a result, with the game's address under it: "Lettersphere #212 · ★11 · 1:43
 * · ☄️ Comet" (or "Lettersphere Daily 12/12 · ★10 · 3:02 · 🔥4 · ☄️ Comet"). `key`: the level's
 * number as text, or "daily-2026-12-12"; `entry`: its score (stars, timeMs).
 */
function shareText(key, entry) {
  let title;
  if (key.startsWith('daily-')) {
    const [, m, d] = key.slice(6).split('-').map(Number);
    const streak = Daily.streak();
    const date = new Date(2000, m - 1, d).toLocaleDateString(language(), {
      month: 'numeric',
      day: 'numeric',
    });
    title =
      tr('win.shareDaily', { date, stars: entry.stars, time: formatTime(entry.timeMs) }) +
      (streak > 1 ? tr('win.shareStreak', { n: streak }) : '');
  } else {
    title = tr('win.shareLevel', { n: key, stars: entry.stars, time: formatTime(entry.timeMs) });
  }
  // the player's Star Rank, if they have one: " · ☄️ Comet"
  const rank = Ranks.index();
  if (rank >= 0) title += tr('win.shareRank', { emoji: RANKS[rank].emoji, name: Ranks.name(rank) });
  return `${title}\n${SITE}`;
}

/** Share `text` with the phone's share sheet, or copy it where there's none (Native.shareText). */
async function share(text) {
  try {
    const how = await Native.shareText(text);
    if (how === 'copied') toast(tr('share.copied'));
  } catch {
    toast(tr('share.failed'));
  }
}
$('btn-share-win').addEventListener('click', () => lastShare && share(lastShare));

// tapping the win card's token spins it once round (again from the start if tapped mid-spin)
$('win-token').addEventListener('click', () => {
  const t = $('win-token');
  t.classList.remove('spin');
  void t.offsetWidth; // restart the animation
  t.classList.add('spin');
});
$('win-token').addEventListener('animationend', () => $('win-token').classList.remove('spin'));
$('btn-next').addEventListener('click', () => {
  if ($('btn-next').dataset.day) playDaily($('btn-next').dataset.day);
  else if (typeof lastPlayed === 'number') playLevel(lastPlayed + 1);
});
// Retry: play the same level again with a fresh timer (same as the Restart button).
$('btn-win-retry').addEventListener('click', () => {
  $('win-overlay').hidden = true;
  game.restart();
  restartAnim($('btn-restart'), 'spin-once');
});
// View: close the card to look at the solved crossword (tap words for their
// meanings). "Next level" points at the arrow then. Where it hangs over Help and
// Restart (a phone on its side), it leaves them to the player after a while.
let nextHintTimer = 0;
$('btn-win-view').addEventListener('click', () => {
  const hint = $('next-hint');
  $('win-overlay').hidden = true;
  hint.hidden = $('btn-nextlvl').disabled;
  toast(tr('win.tapWord'));
  clearTimeout(nextHintTimer);
  const at = hint.getBoundingClientRect();
  const help = $('btn-help-play').getBoundingClientRect();
  if (at.right > help.left && at.bottom > help.top + 12 && at.top < help.bottom && help.width)
    nextHintTimer = setTimeout(() => (hint.hidden = true), TIP_COVER_MS);
});

// ---------------- definitions popup ----------------
// Opened by tapping a square of the crossword (one or two words) or a bonus word.
// The tapped word glows while the popup is open and for 2 seconds after.
let glowOff = null;
let glowTimer = null;
/**
 * Open the popup with these items in it, one for each word. onOpen/onClose
 * start and stop the tapped word's glow on the board.
 */
function openDefinitions(items, onOpen, onClose) {
  clearTimeout(glowTimer);
  glowOff?.();
  glowOff = onClose || null;
  onOpen?.();
  $('def-list').replaceChildren(...items);
  creditWiktionary();
  $('def-overlay').hidden = false;
}
/** Credit Wiktionary under the definitions while there's a link to it, or a clue made from it. */
function creditWiktionary() {
  const from = $('def-list').querySelector('.clue, .dict-link:not([hidden])');
  document.querySelector('#def-overlay .def-credit').hidden = !from;
}
/**
 * A word's part of the popup, with `head` on top (the word, or a clue's squares):
 * { item, body }. Its definitions go in `body`, which says "Looking up…" until then.
 */
function defItem(head) {
  const item = document.createElement('div');
  item.className = 'def-item';
  const body = document.createElement('div');
  body.className = 'def-body muted';
  body.textContent = tr('def.lookingUp');
  item.append(head, body);
  return { item, body };
}
/** A definition as a line, its part of speech first. In a clue, the text comes in `parts`, with null for a word left out. */
function defLine({ pos, text, parts = [text] }) {
  const p = document.createElement('p');
  const em = document.createElement('em');
  em.textContent = pos + ' ';
  p.append(em);
  for (const [i, part] of parts.entries()) {
    if (part !== null) {
      // (with a space that no line ends at before a gap: "plural of ___" stays together)
      p.append(parts[i + 1] === null ? part.replace(/ $/, '\u00a0') : part);
      continue;
    }
    const gap = document.createElement('span');
    gap.className = 'clue-gap';
    gap.textContent = '\u00a0'.repeat(9); // (underlined)
    gap.setAttribute('role', 'img');
    gap.setAttribute('aria-label', tr('clue.gap'));
    p.append(gap);
  }
  return p;
}
/** A box under a definition, with what the word that it points to means (these lines). */
function defBase(...lines) {
  const box = document.createElement('div');
  box.className = 'def-base';
  box.append(...lines);
  return box;
}
/** The row under a word's definitions or its clue, with these in it (null: not in this build). */
function defLinks(...links) {
  const row = document.createElement('div');
  row.className = 'def-links';
  row.append(...links.filter(Boolean));
  return row;
}
/**
 * The game's onDefine: a popup with each word's definitions (loaded as it
 * opens: js/definitions.js), a Wiktionary link and a button to report the word
 * (js/feedback.js), with the credit to Wiktionary under them. A definition of
 * the game's own ("chocobo") has no page to link to; when they all are, the
 * credit isn't shown either. Under a definition that only points to another
 * word ("plural of dog") comes what that word means.
 */
function showDefinitions(words, onOpen, onClose) {
  const items = words.map((word) => {
    // a word's part of the popup: the word, its meanings (once they're here), and the link
    const h = document.createElement('h3');
    h.textContent = word;
    const { item, body } = defItem(h);
    const more = document.createElement('a');
    more.hidden = true; // until its page is known
    /** Link to a Wiktionary page (none: no link). */
    const linkTo = (page) => {
      if (page) more.href = CONFIG.WIKTIONARY_URL(page);
      more.hidden = !page;
      creditWiktionary();
    };
    Definitions.title(word).then(linkTo); // ("Afghanistan" for "afghanistan")
    more.target = '_blank';
    more.rel = 'noopener';
    more.className = 'dict-link';
    more.textContent = tr('def.more');
    item.append(defLinks(more, Feedback.reportButton('word', word)));
    Definitions.get(word).then(async (defs) => {
      // they're here: a line for each, and then, under any that only points to another word, what
      // that word means
      body.textContent = '';
      if (!defs) {
        body.textContent = tr('def.none');
        return;
      }
      const shown = defs.map(defLine);
      body.append(...shown);
      const seen = new Set([word.toLowerCase()]);
      for (const [i, line] of shown.entries()) {
        let last = line; // each goes right under the definition that points to it
        for (const base of await Definitions.behind([defs[i]], seen)) {
          const name = document.createElement('h4');
          name.textContent = base.word;
          const box = defBase(name, ...base.defs.map(defLine));
          last.after(box);
          last = box;
          // a word of the game's own can lead to one from Wiktionary ("psykers"): link to that page
          if (more.hidden) linkTo(await Definitions.title(base.word));
        }
      }
    });
    return item;
  });
  openDefinitions(items, onOpen, onClose);
}
/**
 * The game's onClue: the popup for words that aren't found yet. Each has its
 * squares on top, with the letters known so far, and under them what it means,
 * without the words that would give it away (js/clues.js). No link to
 * Wiktionary: its address is the word.
 */
function showClues(clues, onOpen, onClose) {
  const items = clues.map(({ word, dir, squares }) => {
    // a word's part of the popup: which way it goes (if there are two), its squares, and its clue
    // (once that's here)
    const row = document.createElement('div');
    row.className = 'clue-word';
    row.setAttribute('role', 'img');
    row.setAttribute('aria-label', tr('levels.letters', { n: num(word.length) }));
    row.style.setProperty('--n', word.length);
    row.append(...squares);
    const { item, body } = defItem(row);
    item.classList.add('clue');
    if (clues.length > 1) {
      const way = document.createElement('h3');
      way.className = 'clue-way';
      way.textContent = tr(`clue.${dir}`);
      item.prepend(way);
    }
    clueTo(word).then((lines) => {
      // it's here, or it couldn't be had (without a connection, on the website)
      if (!lines) {
        body.textContent = tr('clue.none');
        return;
      }
      /** A line, with what the word left out of it means under it. */
      const withBase = (line) => [
        defLine(line),
        ...(line.below.length ? [defBase(...line.below.flatMap(withBase))] : []),
      ];
      body.replaceChildren(...lines.flatMap(withBase));
    });
    item.append(defLinks(Feedback.reportButton('clue', word)));
    return item;
  });
  openDefinitions(items, onOpen, onClose);
}
/** Close the definitions popup; the word's glow stops 2 s later. */
function closeDefinitions() {
  $('def-overlay').hidden = true;
  $('def-list').replaceChildren(); // (no copies of the board's squares stay behind)
  const off = glowOff;
  glowOff = null;
  if (off) glowTimer = setTimeout(off, 2000); // glow fades a couple of seconds after closing
}
$('btn-def-close').addEventListener('click', closeDefinitions);
$('def-overlay').addEventListener('click', (e) => {
  if (e.target.id === 'def-overlay') closeDefinitions();
});

// ---------------- pop-ups ----------------
// Every pop-up, the ones that can be on top of others first (a definition can be
// open over the bonus list), and how Esc and Android's Back close it. Not the
// win card: what comes after it is the player's choice.
const POPUPS = {
  'confirm-overlay': () => $('confirm-no').click(), // (the same as answering no)
  'feedback-overlay': () => Feedback.close(), // (what's written on it is kept)
  'pad-overlay': () => closePadCard(), // (the controller's buttons)
  'event-overlay': () => Events.close(), // (an event's message and gift)
  'rank-overlay': () => ($('rank-overlay').hidden = true), // (a new star rank)
  'pet-overlay': () => closePetCard(), // (a new pet, or its new thing)
  'help-overlay': () => closeHelp(),
  'def-overlay': () => closeDefinitions(), // (a word's meaning, or a clue)
  'bonus-overlay': () => ($('bonus-overlay').hidden = true), // (the bonus words found)
  'cal-overlay': () => closeCalendar(), // (the Daily Puzzle's calendar)
  'win-overlay': null,
};
/**
 * Is this pop-up open on the page that's showing? (The win card belongs to the
 * level: it stays as it is while the player is on another page, and isn't up there.)
 */
const isUp = (id) => !$(id).hidden && $(id).getClientRects().length > 0;
/** The pop-up on top (its id), if one is up. */
const topPopup = () => Object.keys(POPUPS).find(isUp);

// ---------------- keyboard ----------------
// On a computer, tablet or phone with a keyboard: type letters, Enter to
// submit, Backspace to delete, Esc to clear, Space to shuffle.
// Elsewhere: Esc closes pop-ups, Enter goes to the next level on the win card.
// A button reached with the Tab key is pressed with Enter or Space, as usual.
let tabbed = false; // the Tab key was used last (not the mouse, nor a letter for the wheel)
document.addEventListener('pointerdown', () => (tabbed = false), true);
/** Enter and Space press the button that has the focus: is it one under pop-up `open`? (That one isn't meant.) */
const pressesUnder = (e, open) =>
  (e.key === 'Enter' || e.key === ' ') && !$(open).contains(document.activeElement);
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Tab') tabbed = true;
  const at = document.activeElement;
  if (at?.tagName === 'INPUT' || at?.tagName === 'TEXTAREA') return;
  const open = topPopup();
  if (e.key === 'Escape' && open) {
    e.preventDefault();
    POPUPS[open]?.();
    return;
  }
  if (open && pressesUnder(e, open)) {
    e.preventDefault();
    if (open === 'win-overlay' && e.key === 'Enter' && !$('btn-next').hidden && !$('btn-next').disabled)
      $('btn-next').click();
    return;
  }
  // "?" opens Help (at the top, Basics) on the menu or a level
  if (e.key === '?' && !open) {
    const where = document.querySelector('.screen.active')?.dataset.screen;
    if (where === 'play' || where === 'menu') {
      e.preventDefault();
      openHelp();
      return;
    }
  }
  if (open || !document.querySelector('[data-screen="play"].active')) return;
  // The button that Tab led to. (One that was clicked has the focus as well, but
  // the keys pressed after a click are for the wheel.)
  if (tabbed && at?.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) return;
  // Looking at a solved level (after "View"): Enter goes on to the next one.
  if (game.done && e.key === 'Enter' && !$('btn-nextlvl').disabled) {
    e.preventDefault();
    if (!game.winning) $('btn-nextlvl').click();
    return;
  }
  if (game.handleKey(e.key)) {
    e.preventDefault();
    tabbed = false;
  }
});
// (Firefox presses a button as Space is let go, whatever was done about the press)
document.addEventListener('keyup', (e) => {
  const open = topPopup();
  if (open && pressesUnder(e, open)) e.preventDefault();
});

// ---------------- pop-ups over a level ----------------
let questionHolds = false; // the question that's up keeps the timer stopped too (confirmBox's `hold`)
/** Help, an event's popup, the controller's card, the feedback card or a question over a level keeps its timer stopped until they're all closed. */
function holdForPopups() {
  const open =
    questionHolds ||
    ['help-overlay', 'event-overlay', 'pad-overlay', 'feedback-overlay'].some((id) => !$(id).hidden);
  if (!open) game.hold(false);
  else if (document.querySelector('[data-screen="play"].active')) game.hold(true);
}

// ---------------- events ----------------
// A message and a gift between two dates, set on the moderation page (js/events.js)
Events.init({
  toast,
  // an event's popup opened or closed: a level's timer stops, or runs again
  // (unless Help is still open)
  hold: () => holdForPopups(),
  // a gift just landed: the play screen shows the new free hints and rockets,
  // and Themes & Perks a theme that was given
  changed: () => {
    if (game.level) game.updateWallet();
    if (document.querySelector('[data-screen="themes"].active')) renderThemes(); // (a theme given)
  },
  // the popup's "Pick your free theme" button
  openThemes: () => go('themes'),
});

// ---------------- feedback ----------------
// A message from Options, or a report of a word or a clue from its card (js/feedback.js)
Feedback.init({
  toast,
  // the card opened or closed: a level's timer stops, or runs again
  hold: () => holdForPopups(),
  // where it was written: the level or Daily Puzzle on the screen
  level: () => (document.querySelector('[data-screen="play"].active') && game.level ? game.key : ''),
});
$('feedback-option').hidden = !Feedback.enabled;
$('btn-feedback').addEventListener('click', () => Feedback.open());

// ---------------- help ----------------
// One page for the whole game (js/help.js), over whatever screen is showing:
// every "?" opens it at the top (Basics).
// Over a level the timer stays stopped until it's closed.
let helpFrom = null; // what had focus, to go back to on close
/**
 * Open Help, built fresh by js/help.js (so it shows the current prices and
 * the player's perks), scrolled to `section` (an id from HELP_SECTIONS; null
 * is the top). The first time, the pulsing "?" stops (helpSeen).
 */
function openHelp(section = null) {
  if (!$('help-overlay').hidden) return;
  const { jump, sections } = helpHtml({
    mega: Unlocks.perkOn('megaRockets'),
    lefty: Settings.get('leftHanded') === true,
    offlineDict: OfflineDictionary.available,
  });
  $('help-jump').innerHTML = jump;
  $('help-body').innerHTML = sections;
  helpFrom = document.activeElement;
  $('help-overlay').hidden = false;
  if (Settings.get('helpSeen') !== true) {
    Settings.set('helpSeen', true); // no more pulsing "?"
    applyLayout();
  }
  holdForPopups();
  helpScroll(section, false);
  $('help-close').focus({ preventScroll: true });
}
/** Close Help (if open): the level's timer can run again, and focus goes back where it was. */
function closeHelp() {
  if ($('help-overlay').hidden) return;
  $('help-overlay').hidden = true;
  holdForPopups();
  helpFrom?.focus?.({ preventScroll: true });
  helpFrom = null;
}
/**
 * Scroll the page to a section (null: the top) and mark its jump chip. `smooth`: glide there, where
 * the player hasn't asked for less motion.
 */
function helpScroll(section, smooth = true) {
  const body = $('help-body');
  const target = section ? $(`help-${section}`) : null;
  const top = target ? target.offsetTop - body.offsetTop : 0;
  body.scrollTo({ top, behavior: smooth && !Motion.reduced ? 'smooth' : 'auto' });
  markHelpChip(section || 'basics');
}
/** Highlight the jump chip of section `id` (at the top of Help), scrolled into view. */
function markHelpChip(id) {
  for (const c of $('help-jump').children) {
    const on = c.dataset.helpJump === id;
    c.classList.toggle('on', on);
    if (on) c.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
}
$('btn-help-menu').addEventListener('click', () => {
  Sound.play('tap');
  openHelp();
});
// "Switch to English" on the menu, in any other language (see index.html):
// the same as picking English in Options
$('btn-english').hidden = language() === 'en-US';
$('btn-english').addEventListener('click', () => {
  Sound.play('tap');
  Settings.set('language', 'en-US');
  game.save();
  location.reload();
});
// (the top bar's, or on phones in portrait the one at the end of the stats row)
for (const id of ['btn-help-play', 'btn-help-stats']) {
  $(id).addEventListener('click', () => {
    Sound.play('tap');
    openHelp();
  });
}
$('help-close').addEventListener('click', () => {
  Sound.play('tap');
  closeHelp();
});
$('help-jump').addEventListener('click', (e) => {
  const chip = e.target.closest('[data-help-jump]');
  if (!chip) return;
  Sound.play('tap');
  helpScroll(chip.dataset.helpJump);
});
// tapping the dimmed edge around the page (wide screens) closes it too
$('help-overlay').addEventListener('click', (e) => {
  if (e.target === $('help-overlay')) closeHelp();
});
// the jump chip follows the section being read
$('help-body').addEventListener(
  'scroll',
  () => {
    const body = $('help-body');
    // the last section whose top has passed a reading line a little below the
    // top (the space under the last card lets every section get there)
    let current = 'basics';
    for (const s of body.querySelectorAll('.help-section')) {
      if (s.offsetTop - body.offsetTop <= body.scrollTop + 80) current = s.id.replace('help-', '');
    }
    // at the very bottom, the last section (it may be too short to reach the top)
    if (body.scrollTop + body.clientHeight >= body.scrollHeight - 2) {
      current = [...body.querySelectorAll('.help-section')].at(-1)?.id.replace('help-', '') ?? current;
    }
    const on = $('help-jump').querySelector('.on')?.dataset.helpJump;
    if (on !== current) markHelpChip(current);
  },
  { passive: true }
);

// ---------------- rockets ----------------
// A replay's win card: rockets that turned out duds, each repairable for
// CONFIG.ROCKET_REPAIR_PRICE free hints, or half during an event
// (Boosts.repairPrice; shown even without enough, but then it can't be
// pressed). Lasts while the card is open.
let dudsLeft = 0;
let dudsAll = 0; // on this card, repaired or not
/** The win card's dud box: how many are left, the repair button and its price. */
function showDud() {
  const box = $('win-dud');
  box.hidden = dudsLeft <= 0;
  if (box.hidden) return;
  const price = Boosts.repairPrice(); // (half during an event)
  const have = Wallet.get().freeHints;
  $('win-dud-text').textContent =
    dudsLeft > 1 ? tr('dud.many', { n: dudsLeft }) : dudsAll > 1 ? tr('dud.oneLeft') : tr('dud.one');
  $('btn-repair').textContent =
    tr('dud.repair', { n: price }) + (price < CONFIG.ROCKET_REPAIR_PRICE ? tr('dud.halfPrice') : '');
  $('btn-repair').disabled = have < price;
  $('win-dud-have').textContent = tr('dud.have', { hints: countOf('count.freeHint', have) });
}
$('btn-repair').addEventListener('click', () => {
  const n = Boosts.rocketsPerWin();
  if (dudsLeft <= 0 || !Wallet.repairRocket(Boosts.repairPrice(), n)) return;
  dudsLeft--;
  Stats.bump('rocketsRepaired');
  Sound.play('tap');
  game.updateWallet();
  toast(tr('dud.repaired', { n }));
  showDud();
});

// Tap: launch one (js/game.js launchRocket). None held: trade free hints for
// one (CONFIG.ROCKET_PRICE), or say how to get one.
$('btn-rocket').addEventListener('click', async () => {
  if (game.done || !game.level) return;
  const w = Wallet.get();
  if (w.rockets > 0) {
    game.launchRocket();
    return;
  }
  const price = Boosts.rocketPrice(); // (half during an event)
  const sale = price < CONFIG.ROCKET_PRICE ? tr('rocket.halfPriceToday') : '';
  const blocked = game.rocketBlocked();
  if (blocked) {
    if (blocked !== 'done') toast(blocked);
    return;
  }
  if (w.freeHints < price) {
    toast(tr('rocket.none', { price, have: w.freeHints }));
    return;
  }
  const ok = await confirmBox(
    tr('rocket.buyTitle'),
    tr(Unlocks.perkOn('megaRockets') ? 'rocket.buyTextMega' : 'rocket.buyText', {
      price,
      have: w.freeHints,
      sale,
    }),
    tr('rocket.buyYes')
  );
  if (!ok || game.done || !Wallet.buyRocket(price)) return;
  game.rocketBought();
  toast(tr('rocket.ready'));
});

/**
 * A fresh attempt at a level that brought back the letters rockets showed
 * before (js/game.js start): each rocket counts as a hint again (a star), or
 * trade CONFIG.ROCKET_CARRY_PRICE free hints per rocket to keep the stars. With
 * too few free hints there's nothing to choose: a message says that they count
 * as hints.
 */
async function askCarry(rockets) {
  const price = CONFIG.ROCKET_CARRY_PRICE * rockets;
  const have = Wallet.get().freeHints;
  const n = rockets;
  if (have < price) {
    game.settleCarry(false);
    toast(tr('carry.back', { n }));
    return;
  }
  const ok = await confirmBox(
    tr('carry.title'),
    tr('carry.text', { n, price, have }),
    tr('carry.trade', { n: price }),
    null,
    tr('carry.keep', { n })
  );
  game.settleCarry(ok === true);
}

// ---------------- routing ----------------
/** Go to a screen: changes the address (#/name), which calls show(); or shows it again if it's already there. */
function go(name) {
  if (location.hash !== '#/' + name) location.hash = '#/' + name;
  else show(name);
}

/**
 * Show a screen (an unknown name shows the menu): leaving a level pauses it,
 * coming back resumes it; "play" with no level loaded starts the current
 * level instead; Theme Shuffle is told where the player is; then the screen's
 * render function (the table at the end) fills it in.
 */
function show(name) {
  if (!SCREENS.includes(name)) name = 'menu';
  if (name !== 'daily-scores') dailyYear = null; // Daily Scores opens at this year
  // a locked theme was being tried (it still is after a look at the Gallery, which opens from there)
  if (name !== 'themes' && name !== 'gallery' && previewing) endPreview();
  if (name === 'play' && !game.level) {
    playLevel(Math.min(levelReached(), Levels.total() || 1));
    return;
  }
  // Theme Shuffle: the level (or day) being played picks the theme; elsewhere, the level Play continues from
  const lv = name === 'play' ? game.level : null;
  Shuffle.setContext(lv ? (lv.daily ? { daily: lv.daily } : { level: lv.level }) : null);
  if (name !== 'gallery') closeGallery();
  refreshTheme();
  document
    .querySelectorAll('.screen')
    .forEach((s) => s.classList.toggle('active', s.dataset.screen === name));
  if (name === 'play') {
    holdForPopups(); // the timer runs, unless something is open over the level
    placeShopTipSoon(); // (back from Themes or Options: another theme's colours, or longer words)
  } else {
    game.pause();
    closeCalendar();
  }
  // lists that fill in a few cards at a time stop once they're left
  if (name !== 'levels') levelsRun++;
  if (name !== 'scores') stopScores();
  if (name !== 'daily-scores') stopDailyScores();
  if (name !== 'pets' && name !== 'pet') stopPets();
  emptyLeftLists();
  ({
    menu: renderMenu,
    name: renderName,
    levels: renderLevels,
    scores: renderScores,
    'daily-scores': renderDailyScores,
    stats: renderStats,
    // (the sky page fills the box it's given: js/sky.js)
    sky: () => renderSky($('sky-page')),
    // (openPet: a tap on a pet opens its page)
    pets: () => renderPets($('pets-page'), openPet).catch(() => toast(tr('pets.loadFailed'))),
    // (with no pet chosen, as after a reload: the page of all of them, in place
    // of this one, or the browser's Back would come here and be sent on again)
    pet: () =>
      renderPet($('pet-page'), $('pet-title'))
        .then((shown) => shown || location.replace('#/pets'))
        .catch(() => toast(tr('pets.loadFailed'))),
    global: renderGlobal,
    achievements: renderAchievements,
    dictionary: renderDictionary,
    themes: renderThemes,
    gallery: renderGallery,
    options: renderOptions,
  })[name]?.();
  PetPlaces.show(name); // (the pets on this screen wake up, the others hold still)
}

// The long lists: Level Select's, Scores' and Daily Scores'.
const LONG_LISTS = ['levels-map', 'scores-list', 'daily-list'];
let emptying = 0; // the timer of the slice of emptying to come
/**
 * Throw away the long lists of the screens that aren't showing: at level
 * 2,000 they come to some 50,000 pieces, a lot for a phone to hold on
 * to while a level is played. (Each is built again on every visit, so nothing
 * is lost.) A block of a list at a time, a few milliseconds of them, then a
 * pause, so it's never felt; starting again on the next change of screen.
 */
function emptyLeftLists() {
  clearTimeout(emptying);
  /** One slice: as many blocks as fit in 4 ms. */
  const slice = () => {
    const until = performance.now() + 4;
    for (const id of LONG_LISTS) {
      const list = $(id);
      if (list.closest('.screen').classList.contains('active')) continue;
      for (const block of list.querySelectorAll('.card-block:not(:empty), .level-grid:not(:empty)')) {
        block.textContent = '';
        if (performance.now() > until) {
          emptying = setTimeout(slice, 30);
          return;
        }
      }
      list.textContent = '';
    }
  };
  emptying = setTimeout(slice, 600); // (after the new screen has settled)
}

window.addEventListener('hashchange', () => {
  const name = location.hash.replace('#/', '');
  if (name !== 'play') playTicket++; // (a level still on its way isn't wanted any more)
  // the browser's Back (or a link) while an "Are you sure?" box is open: that's a no
  answerQuestion?.(false);
  closeHelp();
  $('rank-overlay').hidden = true; // (a new rank's card belongs to the menu it came up on)
  closePetCard();
  closeDefinitions();
  $('bonus-overlay').hidden = true;
  closePadCard();
  show(name);
});

// One click handler for every [data-nav] button (go to a screen) and
// [data-action] button (Play, Daily Puzzle, Gallery) anywhere in the page.
document.addEventListener('click', (e) => {
  const nav = e.target.closest('[data-nav]');
  if (nav) {
    Sound.play('tap');
    go(nav.dataset.nav);
    return;
  }
  const act = e.target.closest('[data-action]');
  if (!act) return;
  Sound.play('tap');
  if (act.dataset.action === 'play') {
    const n = levelReached();
    if (Levels.total() && n > Levels.total()) {
      toast(tr('menu.allDoneToast'));
      go('levels');
      return;
    }
    playLevel(n);
  }
  if (act.dataset.action === 'daily') playDaily();
  if (act.dataset.action === 'gallery') {
    Store.set('galleryTheme', shownTheme()); // (its first page keeps to these colours; Theme Shuffle's theme isn't in Settings)
    if (Native.isApp) {
      e.preventDefault(); // (on the website it's a link like any other)
      openGallery();
    }
  }
});

// ---------------- the Gallery, in the apps ----------------
// The Gallery (gallery/) is a page of its own. On the website the button in
// Themes & Perks is a plain link to it, and the browser keeps this page as it was
// for the way back. An app would start the whole game again on the way back, its
// store and all. So there the Gallery opens in a frame that fills the window, as
// one more screen, and the game is still here when it's left. Then the frame
// goes, and everything that the Gallery had loaded goes with it.

/** The Gallery's frame while it's open, or on its way; else null. */
const galleryFrame = () => $('gallery-page').firstElementChild;

/** Open the Gallery in its frame. Themes & Perks stays up until there's something to see. */
function openGallery() {
  if (galleryFrame()) return; // (on its way already)
  const frame = document.createElement('iframe');
  frame.title = tr('gallery.title');
  // (the file's own name: asked for a folder, the Android app gives the game's page)
  frame.src = 'gallery/index.html';
  // (both sent by gallery/gallery.js: its first page is drawn; its way back here was tapped)
  frame.addEventListener('ready', () => go('gallery'));
  frame.addEventListener('leave', () => go('themes'));
  $('gallery-page').append(frame);
  $('btn-gallery').classList.add('opening');
}

/** The Gallery's screen: the game's own background goes, so that nothing moves unseen behind the frame. */
function renderGallery() {
  const frame = galleryFrame();
  if (!frame) return location.replace('#/themes'); // (an address typed by hand, or the browser's Forward)
  $('btn-gallery').classList.remove('opening');
  Background.render(null, false);
  frame.focus(); // (its keys: the arrows, Escape)
}

/** Another screen is coming up: take the Gallery away, and bring the game's theme and background back. */
function closeGallery() {
  if (!galleryFrame()) return;
  galleryFrame().remove();
  // The frame had the focus, and nothing would have it now: a controller would do
  // nothing, and Tab would leave the window. So it goes back to the button that
  // opened the Gallery, once that shows.
  window.focus();
  requestAnimationFrame(() => $('btn-gallery').focus({ preventScroll: true }));
  $('btn-gallery').classList.remove('opening'); // (it may not have been ready yet)
  applyTheme(shownTheme()); // (the Gallery's themes had given the phone's bars their colours)
  drawBackground();
}

// ---------------- Star Ranks (js/ranks.js) ----------------
// (before the first rank, the rank pill shows three stars joined up, and "Sky")
const SKY_ICON =
  '<svg class="sky-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 17 11 7l8 6"/><circle cx="5" cy="17" r="2"/><circle cx="11" cy="7" r="2.4"/><circle cx="19" cy="13" r="1.8"/></svg>';

/**
 * The menu's rank pill (badge and rank name; it opens the sky page) and the
 * star pill's look, which grows with the rank's material (css/ranks.css).
 * Also puts up the card for a rank the player hasn't been shown yet.
 */
function renderMenuRank() {
  Ranks.update();
  const i = Ranks.index();
  $('menu-rank-art').innerHTML = i >= 0 ? Ranks.badge(i) : SKY_ICON;
  $('menu-rank-name').textContent = i >= 0 ? Ranks.name(i) : tr('sky.pill');
  $('menu-rank').setAttribute(
    'aria-label',
    i >= 0 ? tr('menu.menuRank', { name: Ranks.name(i) }) : tr('menu.menuSky')
  );
  const pill = $('menu-stars');
  if (i >= 0) pill.dataset.mat = MATERIALS[RANKS[i].material];
  else delete pill.dataset.mat;
  // (the comet's path is as wide as the pill, which depends on the number in it)
  pill.style.setProperty('--orbit', Math.round(pill.offsetWidth / 2 + 5) + 'px');
  fitRankPill();
  offerRankCard();
}

/**
 * The rank pill shows its rank's name only where the three pills fit on one
 * line with it: on a narrow phone, or with long numbers, it's the badge
 * alone, so the menu is never a row taller than it was.
 */
function fitRankPill() {
  const pill = $('menu-rank');
  const row = pill.parentElement;
  pill.classList.remove('compact');
  row.classList.remove('tight');
  if (pill.offsetTop > $('menu-stars').offsetTop + 4) {
    pill.classList.add('compact');
    row.classList.add('tight'); // (and the pills a little closer together)
  }
}
// (again whenever the pills' row changes size: the window, the language, a longer number;
// and once the game's font has arrived: until then the letters are wider)
if (window.ResizeObserver) new ResizeObserver(fitRankPill).observe($('menu-rank').parentElement);
document.fonts?.ready.then(fitRankPill).catch(() => {});

let rankCardWaiting = false;
/**
 * A rank reached away from a level's win card (ranks are new and the stars
 * were already there, or a save with more stars was loaded): a card on the
 * menu shows it, once, when no other popup is up. With several at once, it
 * shows the highest.
 */
async function offerRankCard() {
  if (rankCardWaiting || !Ranks.news().length) return;
  rankCardWaiting = true;
  await new Promise((r) => setTimeout(r, 900)); // (the menu first, then the card)
  await noPopups();
  rankCardWaiting = false;
  const news = Ranks.news();
  // (only on the menu: anywhere else it waits for the next visit)
  if (!news.length || !document.querySelector('[data-screen="menu"].active')) return;
  const i = news[news.length - 1];
  $('rank-card-seal').innerHTML = Ranks.badge(i, 'seal');
  $('rank-card-title').textContent = Ranks.name(i);
  $('rank-card-text').textContent = tr('rank.cardText', { stars: countOf('count.star', Ranks.stars()) });
  $('rank-overlay').hidden = false;
  Ranks.markTold();
  Sound.play('win');
}
$('rank-card-close').addEventListener('click', () => ($('rank-overlay').hidden = true));
$('rank-card-sky').addEventListener('click', () => {
  $('rank-overlay').hidden = true;
  go('sky');
});
// the win card's seal says what it is, and how far the next rank is
$('win-seal').addEventListener('click', () => {
  const i = Ranks.index();
  if (i < 0) return;
  const left = Ranks.toNext();
  toast(
    left
      ? tr('win.sealNext', {
          name: Ranks.name(i),
          stars: countOf('count.star', left),
          next: Ranks.name(i + 1),
        })
      : tr('win.sealTop', { name: Ranks.name(i) })
  );
});

/**
 * A leaderboard row's name cell gets its player's badge. `r`: the row
 * (allStars: the player's star total, from the server). The player's own rows
 * go by this device's record too, which can be ahead of the server's.
 */
function addRankBadge(td, r) {
  const i = Ranks.index(Math.max(Number(r.allStars) || 0, r.me ? Ranks.stars() : 0));
  if (i >= 0) td.insertAdjacentHTML('afterbegin', Ranks.badge(i, 'badge', 'in-row'));
}

// ---------------- pets (js/pets.js) ----------------
let petCard = null; // the pet jumping about on the card, while it's up
/** Close the card for a new pet, and have the pet on it hold still. */
function closePetCard() {
  $('pet-overlay').hidden = true;
  petCard?.stop();
  petCard = null;
}
/** Opens a pet's own page. */
function openPet(id) {
  Sound.play('tap');
  choosePet(id);
  go('pet');
}
let petCardWaiting = false; // is the card on its way (offerPetCard)?
/**
 * The card for a pet found for the first time: over the win card once its
 * stars have counted up (`wait` ms), or on the menu if the player was quicker
 * than that. One at a time, and only when no other popup is up.
 */
async function offerPetCard(wait = 900) {
  if (petCardWaiting || !Pets.news().length) return;
  petCardWaiting = true;
  // is this a place for the card? (anywhere else it waits for the menu or the next win)
  const welcome = () =>
    document.querySelector('[data-screen="menu"].active') ||
    (!$('win-overlay').hidden && document.querySelector('[data-screen="play"].active'));
  try {
    await new Promise((r) => setTimeout(r, wait));
    await noPopups();
    const [id] = Pets.news();
    if (!id || !welcome()) return;
    const parts = { picture: $('pet-card-art'), title: $('pet-card-title'), text: $('pet-card-text') };
    const pet = await fillPetCard(id, parts);
    // (its drawing took a moment to load: the player may have gone on, or another card come up, meanwhile)
    await noPopups();
    if (!welcome()) return pet.stop();
    petCard = pet;
    Pets.shown(id);
  } catch {
    return; // (offline, and the drawings were never downloaded: next time)
  } finally {
    petCardWaiting = false;
  }
  $('pet-overlay').hidden = false;
  Sound.play('win');
}
$('pet-card-close').addEventListener('click', closePetCard);
$('pet-card-page').addEventListener('click', () => {
  closePetCard();
  go('pets');
});

// ---------------- menu ----------------
/**
 * The main menu: level to play, name, stars, rank, the theme's playing card, tokens, pets, the
 * Daily Puzzle button and streak. It's also where a new version that was installed while playing takes over, and where the
 * card for a new pet or rank can come up.
 */
function renderMenu() {
  if (updateReady) startNewVersion(); // (it was installed while playing)
  const n = levelReached();
  const total = Levels.total();
  $('menu-level-label').textContent = total && n > total ? tr('menu.allDone') : tr('common.levelN', { n });
  const name = Store.get('playerName', '').slice(0, CONFIG.MAX_NAME);
  // (the saved default name is "Player" in every language: it's what the
  // leaderboard knows; it shows here in the game's language)
  const own = name && !isNameBlocked(name) && name.trim().toLowerCase() !== 'player';
  $('menu-player-label').textContent = own ? name : tr('common.player');
  // no name of their own yet: the button pulses like the Help "?" until one is set
  $('menu-player').classList.toggle('name-new', !own);
  $('menu-stars').querySelector('b').textContent = num(Scores.totalStars());
  renderMenuRank();
  showMenuCard(getTheme(shownTheme()).id);
  const pets = Pets.found().length;
  $('menu-pets-label').textContent = pets
    ? tr('pets.menuCount', { n: num(pets), of: num(Object.keys(PETS).length) })
    : tr('pets.menuNone');
  $('menu-pets-btn').classList.toggle('has-gift', Pets.gifts().length > 0); // (a dot: something was earned)
  offerPetCard();
  $('menu-tokens').querySelector('b').textContent = `${num(Unlocks.tokens())}/${num(Unlocks.earned())}`;
  $('menu-daily').hidden = !Daily.enabled;
  if (Daily.enabled) {
    const streak = Daily.streak();
    const label = $('menu-daily-label');
    // short enough for one line in a half-width button: "Done ✓ · (flame) 5"
    label.textContent = Daily.isDone() ? tr('menu.dailyDone') : tr('menu.dailyNew');
    if (streak) {
      const s = document.createElement('span');
      s.className = 'streak';
      s.title = tr('menu.streakTitle', { n: streak });
      s.innerHTML = flameSvg();
      s.append(String(streak));
      label.append(' · ', s);
    }
  }
}

// ---------------- player name ----------------
/** The Player Name screen: the saved name in the box. Saving checks it against the name filter. */
function renderName() {
  $('name-input').value = Store.get('playerName', '').slice(0, CONFIG.MAX_NAME);
}
$('name-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('name-input')
    .value.trim()
    .slice(0, CONFIG.MAX_NAME)
    .replace(/[\uD800-\uDBFF]$/, '') // not half an emoji at the 12th character
    .trim();
  if (isNameBlocked(name)) {
    toast(tr('name.blocked'));
    $('name-input').select();
    return;
  }
  Store.set('playerName', name || 'Player');
  Leaderboard.rename(); // the new name on the leaderboards straight away (if online)
  $('name-input').blur();
  toast(tr('name.saved'));
  go('menu');
});

// ---------------- level select ----------------
// How many tiles a block of the list holds: 5 rows of 5. A block that's off
// the screen isn't styled, laid out or painted until it's scrolled near
// (content-visibility in css/style.css), so opening a list of 2,000 levels
// costs about as much as opening the part that shows.
const TILE_BLOCK = 25;
const TILE_LOCK =
  '<svg viewBox="0 0 24 24"><rect x="6" y="11" width="12" height="9" rx="2"/><path d="M9 11V8a3 3 0 0 1 6 0v3"/></svg>';

/**
 * Tell the stylesheet how big a tile is (--tile, in px): a fifth of the
 * list's width, less the gaps between the five. The blocks that aren't drawn
 * yet take their height from it, so the list is the right length from the
 * start and scrolling to a level lands on it.
 */
function measureTiles() {
  const wrap = $('levels-map');
  if (!wrap.clientWidth) return; // (not on screen)
  const cs = getComputedStyle(wrap);
  const width = wrap.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  wrap.style.setProperty('--tile', `${Math.max(0, (width - 32) / 5)}px`);
}
if (window.ResizeObserver) new ResizeObserver(measureTiles).observe($('levels-map'));

// Counts renderLevels calls: a newer one (or leaving the screen) stops an older one's unfinished filling.
let levelsRun = 0;

/**
 * Level select: a section per letter count (CONFIG.LETTER_SCHEDULE), a tile
 * per level with its best stars (or a lock past the levels open), scrolled
 * to the level Play continues from.
 *
 * Making 2,000 tiles in one go took a slow phone a good part of a second, so
 * the list is built in two steps. First the sections with their headings and
 * empty blocks (already the right height), and the tiles of the few blocks
 * around the level Play continues from: that's all the screen shows, and it's
 * ready at once. Then the other blocks get their tiles a few at a time, the
 * nearest first, in the gaps between frames.
 */
function renderLevels() {
  const wrap = $('levels-map');
  const run = ++levelsRun;
  const total = Levels.total();
  if (!total) {
    // the list of levels didn't come when the game started: ask again
    wrap.innerHTML = `<p class="muted center">${tr('lb.loadingMore')}</p>`;
    Levels.init().then(
      () => run === levelsRun && Levels.total() && renderLevels(),
      () => run === levelsRun && (wrap.firstChild.textContent = tr('play.levelsLoadFailed'))
    );
    return;
  }
  const cur = levelReached(); // highlighted: where Play continues
  const open = unlockedLevel(); // playable up to here
  const star = starSvg();
  wrap.textContent = '';
  measureTiles();

  // One section per letter count, its tiles in blocks of TILE_BLOCK
  const sched = CONFIG.LETTER_SCHEDULE;
  const best = []; // each level's best stars (null if never beaten)
  let html = '';
  sched.forEach((seg, i) => {
    const first = seg.fromLevel;
    const last = Math.min(total, (sched[i + 1]?.fromLevel ?? Infinity) - 1);
    if (first > total) return;
    let earned = 0;
    for (let n = first; n <= last; n++) earned += (best[n] = Scores.bestStars(n)) || 0;
    let blocks = '';
    for (let from = first; from <= last; from += TILE_BLOCK) {
      const to = Math.min(last, from + TILE_BLOCK - 1);
      // (--rows: how many rows of five it has, for its height while it's empty)
      blocks += `<div class="level-grid" data-from="${from}" data-to="${to}" style="--rows:${Math.ceil((to - from + 1) / 5)}"></div>`;
    }
    const possible = (last - first + 1) * CONFIG.STARS.MAX;
    const title = seg.mix
      ? tr('levels.mixed', { from: Math.min(...seg.mix), to: Math.max(...seg.mix) })
      : tr('levels.letters', { n: seg.letters });
    html +=
      `<section class="chapter"><div class="chapter-head"><h3>${title}</h3>` +
      `<span class="muted small">${tr('levels.range', { from: first, to: last })} · ${star} ${earned}/${possible}</span></div>` +
      `<div class="level-grids">${blocks}</div></section>`;
  });
  wrap.innerHTML = html;

  /** One level's tile, as HTML. */
  const tile = (n) => {
    const stars = best[n];
    const locked = n > open && stars == null; // (one that was beaten can always be played again)
    let cls = 'lvl-tile';
    if (locked) cls += ' locked';
    if (stars != null) cls += ' done';
    if (n === cur) cls += ' current';
    if (stars === CONFIG.STARS.MAX) cls += ' perfect';
    // Challenge levels are only marked once unlocked, so they stay a surprise.
    if (n <= open && challengeBump(n)) cls += ' challenge';
    const under = stars != null ? star + stars : locked ? TILE_LOCK : '';
    return `<button class="${cls}" data-level="${n}"${locked ? ' disabled' : ''}><span class="num">${n}</span><span class="tile-stars">${under}</span></button>`;
  };
  const blocks = [...wrap.querySelectorAll('.level-grid')];
  /** Give a block its tiles. */
  const fill = (block) => {
    let tiles = '';
    for (let n = Number(block.dataset.from); n <= Number(block.dataset.to); n++) tiles += tile(n);
    block.innerHTML = tiles;
  };
  // the blocks in the order they're filled: the current level's first, then outwards from it
  const at = Math.max(
    0,
    blocks.findIndex((b) => Number(b.dataset.from) <= cur && cur <= Number(b.dataset.to))
  );
  const order = blocks.map((_, i) => i).sort((a, b) => Math.abs(a - at) - Math.abs(b - at));
  let next = 0;
  // Now: the current level's block and two each side (more than a screenful).
  // These are always drawn, not skipped while off screen like the others:
  // Firefox can't scroll to a tile in a block it is skipping.
  while (next < Math.min(order.length, 5)) {
    blocks[order[next]].style.contentVisibility = 'visible';
    fill(blocks[order[next++]]);
  }
  // later: the rest, for a few milliseconds at a time
  const more = () => {
    if (run !== levelsRun) return; // the list was built again, or left
    const until = performance.now() + 6;
    while (next < order.length && performance.now() < until) fill(blocks[order[next++]]);
    if (next < order.length) setTimeout(more, 0);
  };
  requestAnimationFrame(() => {
    if (run !== levelsRun) return;
    wrap.querySelector('.lvl-tile.current')?.scrollIntoView({ block: 'center' });
    setTimeout(more, 0);
  });
}
$('levels-map').addEventListener('click', (e) => {
  const t = e.target.closest('.lvl-tile');
  if (t && !t.disabled) playLevel(Number(t.dataset.level));
});

// ---------------- scores ----------------
/** The stars-for-time chips for a level ("12★ <0:40 ... 1★ slower"), from config.js starTiers. */
function tierChips(level) {
  const tiers = starTiers(level);
  return (
    tiers
      .map(
        (t, i) => `<span class="tier"><b>${CONFIG.STARS.MAX - i}</b>${starSvg()} &lt;${formatTime(t)}</span>`
      )
      .join('') + `<span class="tier"><b>1</b>${starSvg()} ${tr('scores.slower')}</span>`
  );
}

/**
 * One leaderboard table: rank, name (with the player's rank badge), stars, time, hints, date.
 * `rows`: best first, as the server gives them ({ rank, name, stars, timeMs, hints, date, me: is it
 * this player's? }).
 */
function lbTable(rows) {
  const table = document.createElement('table');
  table.className = 'score-table';
  table.innerHTML =
    `<thead><tr><th>#</th><th>${tr('lb.name')}</th><th>${tr('lb.stars')}</th><th>${tr('common.time')}</th>` +
    `<th>${tr('lb.hints')}</th><th>${tr('lb.date')}</th></tr></thead><tbody></tbody>`;
  for (const r of rows) {
    const row = document.createElement('tr');
    if (r.me) row.className = 'me';
    const date = new Date(r.date).toLocaleDateString(language(), {
      month: 'numeric',
      day: 'numeric',
      year: '2-digit',
    });
    [r.rank ?? '', r.name, r.stars ?? '–', formatTime(r.timeMs), r.hints, date].forEach((v, ci) => {
      const td = document.createElement('td');
      td.textContent = v;
      if (ci === 1) {
        td.className = 'name';
        addRankBadge(td, r);
      }
      if (ci === 2) td.className = 'stars-cell';
      row.appendChild(td);
    });
    table.tBodies[0].appendChild(row);
  }
  return table;
}

// ---------------- Scores: Today / This week / All time ----------------
let scoresPeriod = 'all';
/** When the period started (ms): today 00:00 UTC, or Monday 00:00 UTC. */
function periodStart(period) {
  if (period === 'all') return 0;
  const day = Math.floor(Date.now() / 86400000) * 86400000;
  if (period === 'day') return day;
  const weekday = (new Date(day).getUTCDay() + 6) % 7; // Monday = 0
  return day - weekday * 86400000;
}
/** This device's scores for a level from the period. */
const inPeriod = (list, period) => list.filter((s) => Date.parse(s.date) >= periodStart(period));
/** This device's stars on the numbered levels from the period (each level's best in it). */
function localStarsIn(period) {
  if (period === 'all') return Scores.totalStars();
  let n = 0;
  for (const k of Scores.levels()) {
    if (!/^\d+$/.test(k)) continue;
    const list = inPeriod(Scores.forLevel(k), period);
    if (list.length) n += Math.max(...list.map((s) => s.stars ?? 0));
  }
  return n;
}
$('scores-period').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-period]');
  if (!b || b.dataset.period === scoresPeriod) return;
  scoresPeriod = b.dataset.period;
  for (const x of $('scores-period').children) x.classList.toggle('on', x === b);
  // open cards show the new period's leaderboards
  for (const card of $('scores-list').querySelectorAll('.score-card.open')) card.reload?.();
});

/**
 * Fill a Scores card's leaderboard part (`box`) for level `key`: the online
 * top 25 for the period with this player's own rank, or, offline (or with no
 * leaderboard), this device's scores (`allLocal`, best first) for the period.
 */
async function showLeaderboard(box, key, allLocal, period = 'all') {
  // (another period can be picked while this one's scores are on their way: then these aren't shown)
  const ask = (box.dataset.ask = String(Number(box.dataset.ask || 0) + 1));
  const local = inPeriod(allLocal, period);
  // (sentences that change with the period have a key per period: lb.notPlayed.week, ...)
  const per = (key, vars) => tr(`${key}.${period}`, vars);
  /** The small heading over one of the card's lists ("Top 25", "Your score"). */
  const label = (text) => {
    const p = document.createElement('p');
    p.className = 'label lb-label';
    p.textContent = text;
    return p;
  };
  /**
   * A grey note under the list: nobody has played yet, the player isn't in the
   * top 25, the list is this device's own...
   */
  const note = (text) => {
    const p = document.createElement('p');
    p.className = 'muted small lb-note';
    p.textContent = text;
    return p;
  };
  // this device's best, shaped like a leaderboard row
  const name = Store.get('playerName', '').slice(0, CONFIG.MAX_NAME);
  const localRows = local.slice(0, 1).map((s) => ({
    name: name && !isNameBlocked(name) ? name : tr('common.player'),
    stars: s.stars,
    timeMs: s.timeMs,
    hints: (s.hints || 0) + (s.freeHints || 0), // free ones too, as on the leaderboard
    date: s.date,
    me: true,
  }));
  box.replaceChildren(note(tr('lb.loading')));
  let data;
  try {
    data = await Leaderboard.top(key, period);
  } catch {
    if (box.dataset.ask !== ask) return;
    box.replaceChildren(
      label(tr('lb.yourScore')),
      localRows.length ? lbTable(localRows) : note(per('lb.notPlayed')),
      note(Leaderboard.enabled ? tr('lb.offlineScores') : tr('lb.deviceScores')),
      ...(Leaderboard.waiting() ? [note(tr('lb.waiting'))] : [])
    );
    return;
  }
  if (box.dataset.ask !== ask) return;
  const parts = [label(per('lb.top25', { n: data.players }))];
  parts.push(data.top.length ? lbTable(data.top) : note(per('lb.noScores')));
  parts.push(label(tr('lb.yourScore')));
  if (data.mine.length) parts.push(lbTable(data.mine));
  else if (!localRows.length) parts.push(note(per('lb.notPlayed')));
  else parts.push(lbTable(localRows), note(tr('lb.notListed')));
  box.replaceChildren(...parts);
}

const STARS_MAX = 500; // places the star totals go down to

/**
 * Add rows to the star totals table: rank, name, stars, highest level. `rows` as the server gives
 * them; the player's own are marked (me).
 */
function starRows(tbody, rows) {
  for (const r of rows) {
    const row = document.createElement('tr');
    if (r.me) row.className = 'me';
    [r.rank ?? '', r.name, num(r.stars), r.highest || '–'].forEach((v, ci) => {
      const td = document.createElement('td');
      td.textContent = v;
      if (ci === 1) {
        td.className = 'name';
        addRankBadge(td, r);
      }
      if (ci === 2) td.className = 'stars-cell';
      row.appendChild(td);
    });
    tbody.appendChild(row);
  }
}

/** The star totals table (rank, name, stars, highest level) with `rows` in it. */
function starTable(rows) {
  const table = document.createElement('table');
  table.className = 'score-table';
  table.innerHTML =
    `<thead><tr><th>#</th><th>${tr('lb.name')}</th><th>${tr('lb.stars')}</th><th>${tr('lb.level')}</th></tr></thead>` +
    '<tbody></tbody>';
  starRows(table.tBodies[0], rows);
  return table;
}

/**
 * The "Stars" card at the top of the Scores page: everyone's total stars on the
 * numbered levels, 25 at a time ("Show more", down to 500th place), and this
 * player's own place always shown. `chevron`: the arrow that says it opens
 * (HTML).
 */
function starsCard(chevron) {
  const card = document.createElement('div');
  card.className = 'card score-card stars-card';
  const head = document.createElement('button');
  head.className = 'score-head';
  head.innerHTML = `<span class="lvl">${tr('lb.stars')}</span><span class="head-stars">${starSvg()}<b></b></span><span class="best"></span>${chevron}`;
  head.querySelector('b').textContent = num(Scores.totalStars());
  const body = document.createElement('div');
  body.className = 'score-body';
  const box = document.createElement('div');
  box.className = 'lb';
  body.appendChild(box);

  /** The small heading over one of the card's lists. */
  const label = (text) => {
    const p = document.createElement('p');
    p.className = 'label lb-label';
    p.textContent = text;
    return p;
  };
  /** A grey note under the list (see showLeaderboard: the same two builders). */
  const note = (text) => {
    const p = document.createElement('p');
    p.className = 'muted small lb-note';
    p.textContent = text;
    return p;
  };
  const name = Store.get('playerName', '').slice(0, CONFIG.MAX_NAME);
  // this device's own row, for when the leaderboard can't be reached or doesn't list the player yet
  const localRow = (period) => [
    {
      name: name && !isNameBlocked(name) ? name : tr('common.player'),
      stars: localStarsIn(period),
      highest: Scores.highestLevel(),
      me: true,
    },
  ];

  let opened = 0; // each opening starts over; an older one's replies are dropped
  /** Fetch the first page for the period picked at the top, and wire up "Show more". */
  async function load() {
    const ticket = ++opened;
    const period = scoresPeriod;
    const per = (key, vars) => tr(`${key}.${period}`, vars); // (a key per period, as above)
    box.replaceChildren(note(tr('lb.loading')));
    let data;
    try {
      data = await Leaderboard.stars(0, period);
    } catch {
      if (ticket !== opened) return;
      box.replaceChildren(
        label(per('lb.yourStars')),
        starTable(localRow(period)),
        note(Leaderboard.enabled ? tr('lb.offlineStars') : tr('lb.deviceStars')),
        ...(Leaderboard.waiting() ? [note(tr('lb.waiting'))] : [])
      );
      return;
    }
    if (ticket !== opened) return;
    const parts = [label(tr('lb.yourPlace'))];
    if (data.mine.length) parts.push(starTable(data.mine));
    else parts.push(starTable(localRow(period)), note(per('lb.starsNotListed')));
    const players = data.players;
    parts.push(label(per('lb.mostStars', { n: players })));
    if (!data.top.length) {
      parts.push(note(per('lb.noScores')));
      box.replaceChildren(...parts);
      return;
    }
    const table = starTable(data.top);
    let shown = data.top.length;
    const more = document.createElement('button');
    more.className = 'btn';
    more.textContent = tr('lb.showMore');
    const last = Math.min(players, STARS_MAX);
    more.hidden = shown >= last;
    more.addEventListener('click', async () => {
      more.disabled = true;
      more.textContent = tr('lb.loadingMore');
      try {
        const next = await Leaderboard.stars(shown, period);
        if (ticket !== opened) return;
        starRows(table.tBodies[0], next.top);
        shown += next.top.length;
        more.hidden = !next.top.length || shown >= Math.min(next.players, STARS_MAX);
        more.textContent = tr('lb.showMore');
      } catch {
        more.textContent = tr('lb.moreFailed');
      }
      more.disabled = false;
    });
    parts.push(table, more);
    box.replaceChildren(...parts);
  }

  head.addEventListener('click', () => {
    card.classList.toggle('open');
    if (card.classList.contains('open')) load();
    else opened++;
  });
  card.reload = load; // the period changed
  card.append(head, body);
  return card;
}

const CHEVRON = '<svg class="chev" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>';

// A Scores card's top row (name, best stars, fastest time, arrow), made once
// and copied for each card: having the browser read its HTML afresh for every
// one of 2,000 cards was a third of the time the Scores page took to build.
let scoreHead = null;

/**
 * A level's or Daily Puzzle's card on the Scores pages (collapsed until tapped: then it fetches the
 * leaderboard). `key`: "12" or "daily-2026-12-12"; `title`: its name; `period()`: which scores the
 * leaderboard shows (the period picked at the top of Scores; Daily Scores always shows them all).
 */
function scoreCard(key, title, period = () => scoresPeriod) {
  const list = Scores.forLevel(key);
  const isDaily = key.startsWith('daily-');
  const card = document.createElement('div');
  card.className = list.length ? 'card score-card' : 'card score-card unbeaten';

  const best = Scores.bestStars(key);
  if (!scoreHead) {
    scoreHead = document.createElement('button');
    scoreHead.className = 'score-head';
    scoreHead.innerHTML = `<span class="lvl"></span><span class="head-stars">${starSvg()}<b></b></span><span class="best"></span>${CHEVRON}`;
  }
  const head = scoreHead.cloneNode(true);
  // (its parts, in the order written above: name, stars, time)
  head.children[0].textContent = title;
  head.children[1].lastElementChild.textContent = best ?? '–';
  head.children[2].textContent = list.length ? formatTime(Scores.fastest(key)) : '–';

  // The table, share and replay buttons are built the first time a card is
  // opened: with hundreds of levels done, building them all up front was slow.
  const body = document.createElement('div');
  body.className = 'score-body';
  // Online: the top 25 (for the period picked at the top) and this player's
  // score, fetched each time the card opens. Offline (or no server): this
  // device's best instead.
  const lb = document.createElement('div');
  lb.className = 'lb';
  // a button at the end of the card's body
  const button = (text, onClick) => {
    const b = document.createElement('button');
    b.className = 'btn';
    b.textContent = text;
    b.addEventListener('click', onClick);
    body.appendChild(b);
  };
  // the card's body, built on first opening: leaderboard, share, replay, star times
  const fill = () => {
    body.appendChild(lb);
    if (list.length) button(tr('scores.share'), () => share(shareText(key, list[0])));
    if (isDaily) {
      // days from January 1st this year up to today can be played (again)
      const day = key.slice(6);
      if (isPlayable(day))
        button(list.length ? tr('scores.replayDay') : tr('scores.playDay'), () => playDaily(day));
      return;
    }
    const tiers = document.createElement('div');
    tiers.className = 'tiers';
    tiers.innerHTML = `<p class="label">${tr('scores.starTimes')}</p><div class="tier-list"></div>`;
    body.appendChild(tiers);
    Levels.get(Number(key))
      .catch(() => null)
      .then((lvl) => {
        if (lvl) tiers.querySelector('.tier-list').innerHTML = tierChips(lvl);
      });
    // Replay a beaten level, or play one that's open but not beaten yet
    if (list.length || Number(key) <= unlockedLevel()) {
      button(tr(list.length ? 'scores.replayLevel' : 'scores.playLevel', { n: key }), () =>
        playLevel(Number(key))
      );
    }
  };
  head.addEventListener('click', () => {
    if (!body.childElementCount) fill();
    card.classList.toggle('open');
    if (card.classList.contains('open')) showLeaderboard(lb, key, list, period());
  });
  card.reload = () => showLeaderboard(lb, key, list, period()); // the period changed
  card.append(head, body);
  return card;
}

// How many cards a block of a long list holds (Scores, Daily Scores).
const CARD_BLOCK = 20;

/**
 * Put `count` cards in `parent` (card(i) makes the i-th, from 0) without
 * making a slow phone wait for all of them: 2,000 Scores cards took most of a
 * second to make and lay out. The list is made of blocks of CARD_BLOCK cards.
 * Every block is there from the start, empty but already as tall as its cards
 * will be, so the list is its full length at once. The block holding card
 * `first` (the one the list opens at) and its neighbours get their cards
 * straight away; the others a few at a time, the nearest first, in the gaps
 * between frames. A block that's off the screen isn't laid out or painted
 * either (.card-block in css/style.css).
 * Returns a function that stops the filling: call it before building the
 * list again, or when the list is left.
 */
function fillCards(parent, count, card, first = 0) {
  const blocks = [];
  for (let from = 0; from < count; from += CARD_BLOCK) {
    const b = document.createElement('div');
    b.className = 'card-block';
    b.style.setProperty('--cards', Math.min(CARD_BLOCK, count - from)); // (for its height while it's empty)
    blocks.push(b);
  }
  parent.append(...blocks);
  /** Give block number `bi` its cards. */
  const fill = (bi) => {
    const frag = document.createDocumentFragment();
    for (let i = bi * CARD_BLOCK; i < Math.min(count, (bi + 1) * CARD_BLOCK); i++) frag.appendChild(card(i));
    blocks[bi].appendChild(frag);
  };
  // the order the blocks are filled in: the first card's block, then outwards from it
  const at = Math.min(Math.max(0, blocks.length - 1), Math.floor(first / CARD_BLOCK));
  const order = blocks.map((_, i) => i).sort((a, b) => Math.abs(a - at) - Math.abs(b - at));
  let next = 0;
  let stopped = false;
  while (next < Math.min(order.length, 3)) {
    // These are on the screen, or next to it, from the start, so they're
    // always drawn (not skipped while off screen like the others): their real
    // height counts at once, and a list that opens at its end (Daily Scores,
    // at today) is scrolled to the right place.
    blocks[order[next]].style.contentVisibility = 'visible';
    fill(order[next++]);
  }
  // a card's height (they're all alike until one is opened), for the blocks still empty
  const height = blocks[at]?.firstElementChild?.getBoundingClientRect().height;
  if (height) parent.style.setProperty('--card-h', `${height}px`);
  /**
   * The rest of the blocks, nearest first: up to 6 ms of filling, then the
   * browser gets a turn (to draw a frame, to take a touch), then 6 ms more,
   * until every block has its cards or the filling is stopped.
   */
  const more = () => {
    if (stopped) return;
    const until = performance.now() + 6;
    while (next < order.length && performance.now() < until) fill(order[next++]);
    if (next < order.length) setTimeout(more, 0);
  };
  if (next < order.length) setTimeout(more, 30);
  return () => (stopped = true);
}
// The functions that stop a long list being filled (fillCards returns one):
// called before the list is built again, and when its page is left.
/** Stops the filling of the Scores list (nothing to stop until it's first built). */
let stopScores = () => {};
/** Stops the filling of Daily Scores. */
let stopDailyScores = () => {};

/** Scores: the Stars leaderboard, then every level, beaten or not (so its leaderboard can be looked at). */
async function renderScores() {
  const wrap = $('scores-list');
  stopScores();
  wrap.innerHTML = '';
  const stars = Leaderboard.enabled ? starsCard(CHEVRON) : null;
  if (stars) wrap.appendChild(stars);
  stopScores = fillCards(wrap, Levels.total(), (i) =>
    scoreCard(String(i + 1), tr('common.levelN', { n: i + 1 }))
  );
  if (openStarsNext) {
    // from the menu's stars pill: at the top, with the Stars leaderboard open
    openStarsNext = false;
    wrap.closest('.page').scrollTop = 0;
    stars?.querySelector('.score-head').click();
  }
}
let openStarsNext = false;
$('menu-stars').addEventListener('click', () => {
  openStarsNext = true;
  go('scores');
});

/**
 * Daily Scores (calendar button on Scores): one year per page, picked with the
 * arrows at the top. This year: January 1st up to today, opening at today.
 * Earlier years: every day (their leaderboards; they can't be played any
 * more). Next year: nothing yet.
 */
function renderDailyScores() {
  const today = todayKey();
  const thisYear = Number(today.slice(0, 4));
  const last = thisYear + 1;
  if (dailyYear === null) dailyYear = thisYear;
  dailyYear = Math.min(Math.max(dailyYear, Math.min(FIRST_DAILY_YEAR, thisYear)), last);
  $('daily-year').textContent = dailyYear;
  $('daily-year-prev').disabled = dailyYear <= Math.min(FIRST_DAILY_YEAR, thisYear);
  $('daily-year-next').disabled = dailyYear >= last;

  const wrap = $('daily-list');
  stopDailyScores();
  wrap.innerHTML = '';
  wrap.scrollTop = 0;
  const y = String(dailyYear);
  if (dailyYear > thisYear) {
    wrap.innerHTML = `<div class="empty muted">${tr('dailyScores.notYet', { year: y })}</div>`;
    return;
  }
  const end = dailyYear === thisYear ? today : `${y}-12-31`;
  const days = [];
  for (let d = `${y}-01-01`; d <= end; d = daysBefore(d, -1)) days.push(d);
  const played = days.filter((d) => Scores.forLevel(`daily-${d}`).length).length;
  const sec = document.createElement('section');
  sec.className = 'chapter';
  sec.innerHTML = `<div class="chapter-head"><h3>${tr('dailyScores.title')}</h3><span class="muted small">${tr('dailyScores.played', { n: played })}</span></div>`;
  wrap.appendChild(sec);
  // "Tue, Dec 22" (one formatter for the whole list: making one per card was the slow part of this page)
  const dates = new Intl.DateTimeFormat(language(), { weekday: 'short', month: 'short', day: 'numeric' });
  stopDailyScores = fillCards(
    sec,
    days.length,
    (i) => {
      const d = days[i];
      const [yy, m, dd] = d.split('-').map(Number);
      const date = dates.format(new Date(yy, m - 1, dd));
      const card = scoreCard(
        `daily-${d}`,
        d === today ? tr('dailyScores.today', { date }) : date,
        () => 'all'
      );
      if (d === today) card.classList.add('today');
      return card;
    },
    Math.max(0, days.indexOf(today)) // this year opens at today (the newest), not January 1st
  );
  const card = wrap.querySelector('.score-card.today');
  if (card) wrap.scrollTop += card.getBoundingClientRect().top - wrap.getBoundingClientRect().top - 12;
}

$('daily-year-prev').addEventListener('click', () => {
  dailyYear--;
  renderDailyScores();
});
$('daily-year-next').addEventListener('click', () => {
  dailyYear++;
  renderDailyScores();
});

// the ↑ buttons on the Scores pages
document
  .querySelectorAll('[data-top]')
  .forEach((b) =>
    b.addEventListener('click', () => $(b.dataset.top).scrollTo({ top: 0, behavior: 'smooth' }))
  );

// ---------------- stats ----------------
/**
 * Stats: links to Global Stats and Achievements, then a tile per number.
 * Counts come from Stats (js/progress.js: bumped as things happen), the
 * scores, the wallet and the tokens. A new tile is one more row in `tiles`.
 */
function renderStats() {
  const st = Stats.get();
  const all = Scores.all();
  const numeric = Object.keys(all).filter((k) => !Number.isNaN(Number(k)));
  const total = Levels.total();
  const stars = Scores.totalStars();
  const perfect = numeric.filter((k) => Scores.bestStars(k) === CONFIG.STARS.MAX).length;
  let fastest = null;
  for (const k of numeric) {
    const t = Scores.fastest(k);
    if (fastest === null || t < fastest.t) fastest = { k, t };
  }
  const wal = Wallet.get();
  const avg = st.levelsCompleted ? st.playMs / st.levelsCompleted : 0;
  // (the one that Play continues from, or one further on that was won with every level unlocked)
  const highest = Math.max(Math.min(levelReached(), total), Scores.highestLevel());

  // [name (a key: stats.<name>), value (a number is written the language's way), the small line under it]
  const tiles = [
    ['totalStars', stars, tr('stats.of', { n: num(total * CONFIG.STARS.MAX) })],
    ['levelsBeaten', numeric.length, tr('stats.of', { n: num(total) })],
    ['perfectLevels', perfect, ''],
    ['highestLevel', String(highest), ''], // (a level's number is written as it is: "Level 1288")
    ['timePlayed', formatTime(st.playMs), tr('stats.finishedLevels')],
    ['averageTime', formatTime(avg), tr('stats.perLevel')],
    [
      'fastestLevel',
      fastest ? formatTime(fastest.t) : '–',
      fastest ? tr('stats.levelN', { n: fastest.k }) : '',
    ],
    ['levelsPlayed', st.levelsCompleted, tr('stats.includingReplays')],
    ['crosswordWords', st.wordsFound, ''],
    ['bonusWords', st.bonusFound, ''],
    ['uniqueWords', Found.set().size, tr('stats.inDictionary')],
    // the same hint, rocket and token counts as Global Stats, for this player
    ['hintsUsed', st.hintsUsed, tr('stats.costStar')],
    ['freeHintsUsed', st.freeHintsUsed, ''],
    ['freeHintsFound', wal.earned, tr('stats.bulbsAndPoints')],
    [
      'rocketsFound',
      st.rocketsFound,
      tr('stats.held', { n: num(wal.rockets) }) +
        (st.rocketsRepaired ? tr('stats.dudsRepaired', { n: num(st.rocketsRepaired) }) : ''),
    ],
    ['rocketsBought', st.rocketsBought, tr('stats.withFreeHints')],
    ['rocketsUsed', st.rocketsUsed, ''],
    ['megaRocketsUsed', st.megaRocketsUsed, tr('stats.withPerk')],
    ['tokensEarned', Unlocks.earned(), tr('stats.toSpend', { n: num(Unlocks.tokens()) })],
    ['bonusPoints', showPoints(wal.points), countOf('stats.hintsSaved', wal.freeHints)],
    ['shuffles', st.shuffles, ''],
    ['dailyStreak', Daily.streak(), Daily.isDone() ? tr('stats.doneToday') : tr('stats.daysInRow')],
    [
      'bestStreak',
      Daily.best(),
      tr('stats.dailiesDone', { n: Object.keys(Scores.all()).filter((k) => k.startsWith('daily-')).length }),
    ],
  ];
  const wrap = $('stats-page');
  wrap.innerHTML =
    // everyone's play: the Global Stats page
    '<button class="card global-link" data-nav="global"><span class="token-icon">' +
    GLOBE_SVG +
    `</span><span><b>${tr('stats.globalTitle')}</b><small>${tr('stats.globalAbout')}</small></span>` +
    '<svg class="chev" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>' +
    // your achievements
    `<button class="card global-link" data-nav="achievements"><span class="token-icon">${ACHIEVE_ICONS.trophy}</span>` +
    `<span><b>${tr('stats.achievementsTitle')}</b><small>${tr('stats.achievementsEarned', { n: Object.keys(Achievements.earned()).length, total: ACHIEVEMENTS.length })}</small></span>` +
    '<svg class="chev" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button><div class="stat-grid"></div>';
  const grid = wrap.lastChild;
  tiles.forEach(([label, value, sub], i) => {
    const d = document.createElement('div');
    d.className = 'stat-tile' + (i === 0 ? ' wide' : '');
    d.style.animationDelay = i * 25 + 'ms';
    d.innerHTML = '<span class="st-label"></span><b class="st-value"></b><span class="st-sub"></span>';
    d.querySelector('.st-label').textContent = tr(`stats.${label}`);
    d.querySelector('.st-value').textContent = typeof value === 'number' ? num(value) : value;
    d.querySelector('.st-sub').textContent = sub;
    if (i === 0) d.querySelector('.st-value').insertAdjacentHTML('afterbegin', starSvg());
    if (label === 'dailyStreak' || label === 'bestStreak') {
      d.querySelector('.st-value').insertAdjacentHTML('afterbegin', flameSvg());
    }
    grid.appendChild(d);
  });
}

// ---------------- achievements ----------------
/**
 * Achievements reached away from the win card (a theme unlocked, a late check):
 * on the card if it's up, else a toast.
 */
function announceAchievements() {
  const fresh = Achievements.check();
  if (!fresh.length) return;
  const text = fresh
    .map((a) =>
      a.name.endsWith('!')
        ? tr('win.achievementBang', { name: a.name })
        : tr('win.achievement', { name: a.name })
    )
    .join(' · ');
  const note = $('win-note');
  if (isUp('win-overlay')) note.textContent = note.textContent ? `${text} · ${note.textContent}` : text;
  else toast(text);
}

/** Achievement icons (line drawings, coloured by CSS), keyed by each achievement's `icon` in js/achievements.js. */
const ACHIEVE_ICONS = {
  trophy:
    '<svg viewBox="0 0 24 24"><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4"/></svg>',
  flag: '<svg viewBox="0 0 24 24"><path d="M6 21V4M6 5h11l-2.5 4L17 13H6"/></svg>',
  crown: '<svg viewBox="0 0 24 24"><path d="M4 17l-1-9 5 4 4-7 4 7 5-4-1 9zM5 20h14"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/></svg>',
  stars:
    '<svg viewBox="0 0 24 24"><path d="M8 3l1.6 3.3 3.6.5-2.6 2.5.6 3.6L8 11.2l-3.2 1.7.6-3.6L2.8 6.8l3.6-.5zM16.5 11l1.4 2.8 3.1.5-2.3 2.2.6 3.1-2.8-1.5-2.8 1.5.6-3.1-2.3-2.2 3.1-.5z"/></svg>',
  nohint:
    '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3zM4 4l16 16"/></svg>',
  calendar:
    '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4M9 15l2 2 4-4"/></svg>',
  flame:
    '<svg viewBox="0 0 24 24"><path d="M12 21c-4 0-6.5-2.7-6.5-6.2 0-4.3 4-6.3 4.5-10.8 2.6 1.7 4.4 4.2 4.6 7 1-.8 1.6-2 1.8-3.2 1.6 1.7 2.1 3.8 2.1 5.4C18.5 18.3 16 21 12 21z"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/></svg>',
  sweep:
    '<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M7.8 10.6l2 2 3.6-3.8"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M4 5.5C6.5 4 9.5 4 12 6c2.5-2 5.5-2 8-.5V19c-2.5-1.5-5.5-1.5-8 .5-2.5-2-5.5-2-8-.5zM12 6v13.5"/></svg>',
  bolt: '<svg viewBox="0 0 24 24"><path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/></svg>',
  mountain:
    '<svg viewBox="0 0 24 24"><path d="M2.5 19.5l6.5-11 4 6.5 2.5-3.5 6 8zM7.2 11.7L9 13l1.6-1.4"/></svg>',
  palette:
    '<svg viewBox="0 0 24 24"><path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.3 0 1.8-1 1.3-2-.6-1.2.2-2.5 1.6-2.5H17a3.5 3.5 0 0 0 3.5-3.7C20.3 7.4 16.5 3.5 12 3.5z"/><circle cx="7.8" cy="11" r="1"/><circle cx="10.5" cy="7.5" r="1"/><circle cx="15" cy="8" r="1"/></svg>',
  // a challenge level's diamond; a light bulb and a rocket, as on their buttons; a clock; a sun
  diamond: '<svg viewBox="0 0 24 24"><path d="M12 3l7.5 9-7.5 9-7.5-9zM8 12h8"/></svg>',
  bulb: '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>',
  rocket:
    '<svg viewBox="0 0 24 24"><path d="M19 5c-4.6 0-8.2 2.8-10.2 7.2l3 3C16.2 13.2 19 9.6 19 5zM16 9.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zM8.8 12.4 5.4 12 3.8 14.6l4.1 1M11.6 15.2l.4 3.4-2.6 1.6-1-4.1M7.3 17.1c-1.1.6-2.1 1.9-2.6 3.3 1.4-.5 2.7-1.5 3.3-2.6"/></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/></svg>',
};

/**
 * The Achievements screen: every achievement, in the order of js/achievements.js. An earned one
 * says when; the others say how far along they are.
 */
function renderAchievements() {
  Achievements.check(); // (anything reached outside a win, e.g. a theme just unlocked)
  const earned = Achievements.earned();
  const prog = Achievements.progress();
  const page = $('achievements-page');
  const n = Object.keys(earned).length;
  let h = `<p class="achieve-count">${tr('achievements.count', { n: `<b>${n}</b>`, total: ACHIEVEMENTS.length })}</p><div class="achieve-list">`;
  for (const a of ACHIEVEMENTS) {
    const when = earned[a.id];
    const [have, need] = prog[a.id];
    h +=
      `<div class="achieve${when ? ' got' : ''}"><span class="achieve-icon">${ACHIEVE_ICONS[a.icon]}</span>` +
      `<span class="achieve-text"><b>${a.name}</b><small>${a.about}</small>` +
      (when
        ? `<small class="achieve-when">${tr('achievements.earnedOn', { date: new Date(when).toLocaleDateString(language(), { month: 'short', day: 'numeric', year: 'numeric' }) })}</small>`
        : need > 1
          ? `<span class="achieve-bar"><i style="width:${((have / need) * 100).toFixed(1)}%"></i></span><small>${num(have)} / ${num(need)}</small>`
          : '') +
      '</span></div>';
  }
  page.innerHTML = h + '</div>';
}

// ---------------- global stats ----------------
const GLOBE_SVG =
  '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/></svg>';
// One row per number on the Global Stats card: the key in the server's reply
// (api/leaderboard.php "global": globalStats()); its label is global.<key> in
// js/i18n/en-US.js. A new number needs a key here, its label, and the server
// counting it.
const GLOBAL_ROWS = [
  'players',
  'nameless',
  'beaten',
  'scores',
  'perfect',
  'hints',
  'free_hints',
  'free_hints_found',
  'rockets_found',
  'rockets_bought',
  'rockets_used',
  'mega_rockets_used',
  'tokens',
];
const GLOBAL_PERIODS = ['day', 'week', 'month', 'all']; // (labels: global.period.<period>)
const globalView = { data: null, stats: 'all', themes: 'all' }; // the reply, and each card's period
let globalLoad = 0; // the newest request (an older one answering late is ignored)

/**
 * A Today / This week / This month / All time switcher, like the Scores page's. `card`: which card
 * of Global Stats it's for ('stats' or 'themes'; its choice is kept in globalView); `onPick()` is
 * called once another period is picked.
 */
function periodSwitch(card, onPick) {
  const seg = document.createElement('div');
  seg.className = 'seg period-seg global-seg';
  seg.setAttribute('role', 'group');
  seg.setAttribute('aria-label', tr('global.periodLabel'));
  for (const p of GLOBAL_PERIODS) {
    const b = document.createElement('button');
    b.dataset.period = p;
    b.textContent = tr(`global.period.${p}`);
    b.classList.toggle('on', p === globalView[card]);
    seg.appendChild(b);
  }
  seg.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-period]');
    if (!b || b.dataset.period === globalView[card]) return;
    Sound.play('tap');
    globalView[card] = b.dataset.period;
    for (const x of seg.children) x.classList.toggle('on', x === b);
    onPick();
  });
  return seg;
}

/**
 * Global Stats: everyone's numbers from the server (worked out there at most
 * once a minute), as two cards: the totals, and each theme's share of the
 * scores, each with its own period switch. Offline: the last numbers stay,
 * or a "Try again" button.
 */
async function renderGlobal() {
  const page = $('global-page');
  const ask = ++globalLoad;
  if (!globalView.data) page.innerHTML = `<p class="muted center global-msg">${tr('lb.loadingMore')}</p>`;
  let data;
  try {
    data = await Leaderboard.global();
  } catch (e) {
    if (ask !== globalLoad) return;
    if (globalView.data) return; // keep showing the last numbers
    page.innerHTML =
      `<p class="muted center global-msg">${e.message === 'offline' ? tr('global.offline') : tr('global.failed')}</p>` +
      `<button class="btn" id="global-retry">${tr('global.retry')}</button>`;
    $('global-retry').addEventListener('click', () => renderGlobal());
    return;
  }
  if (ask !== globalLoad) return;
  globalView.data = data;
  page.innerHTML = '';

  // Global Stats: one row per number, like the Scores page
  const stats = document.createElement('div');
  stats.className = 'card global-card';
  stats.innerHTML = `<h3>${tr('stats.globalTitle')}</h3>`;
  const rows = document.createElement('div');
  rows.className = 'global-rows';
  // (again whenever the period changes)
  const fill = () => {
    const per = globalView.data.periods[globalView.stats] || {};
    const t = per.theme ? themeByCode(per.theme) : null;
    rows.innerHTML =
      GLOBAL_ROWS.map(
        (key) =>
          `<div class="global-row"><span>${tr(`global.${key}`)}</span><b>${num(per[key] ?? 0)}</b></div>`
      ).join('') +
      `<div class="global-row"><span>${tr('global.topTheme')}</span><b>${t ? `<i style="background:${t.vars.accent}"></i>${t.name}` : '–'}</b></div>`;
  };
  stats.append(periodSwitch('stats', fill), rows);
  fill();
  stats.insertAdjacentHTML('beforeend', `<p class="muted small">${tr('global.utcNote')}</p>`);

  // Theme Stats: every theme's share of the period's scores, with a bar: the
  // themes players picked, and one row for Theme Shuffle (scores played with
  // it on, whatever theme it showed)
  const themes = document.createElement('div');
  themes.className = 'card global-card';
  themes.innerHTML = `<h3>${tr('global.themeStats')}</h3>`;
  const list = document.createElement('div');
  list.className = 'theme-stats';
  const SHUFFLE_ROW = { id: 'shuffle', code: 'shuffle', name: tr('perk.themeShuffle'), color: null };
  const statRows = [
    SHUFFLE_ROW,
    ...THEMES.map((t) => ({ id: t.id, code: themeCode(t.id), name: t.name, color: t.vars.accent })),
  ];
  const rowOf = new Map(); // row id -> its row (kept, so it can move when the order changes)
  for (const s of statRows) {
    const r = document.createElement('div');
    r.className = 'ts-row' + (s.color ? '' : ' ts-shuffle');
    r.innerHTML = `<span class="ts-name"></span><span class="ts-pct"></span><span class="ts-n"></span><span class="ts-bar"><i></i></span>`;
    if (s.color) r.querySelector('.ts-bar i').style.background = s.color;
    r.querySelector('.ts-name').textContent = s.name;
    rowOf.set(s.id, r);
  }
  // put the rows in order for the period picked (sliding them there with `animate`)
  const order = (animate) => {
    const counts = globalView.data.themes?.[globalView.themes] || {};
    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    const sorted = statRows
      .map((t) => ({ t, n: counts[t.code] || 0 }))
      .sort((a, b) => b.n - a.n || statRows.indexOf(a.t) - statRows.indexOf(b.t));
    const top = sorted[0]?.n || 1;
    // FLIP: where each row is now, then the new order, then slide from old to new
    const before = new Map();
    if (animate) for (const [id, r] of rowOf) before.set(id, r.getBoundingClientRect().top);
    for (const { t, n } of sorted) {
      const r = rowOf.get(t.id);
      r.querySelector('.ts-pct').textContent = `${(total ? (n / total) * 100 : 0).toFixed(1)}%`;
      r.querySelector('.ts-n').textContent = `(${num(n)})`;
      r.querySelector('.ts-bar i').style.width = `${((n / top) * 100).toFixed(2)}%`; // (CSS: never under 4px)
      list.appendChild(r); // in the new order
    }
    if (!animate || Motion.reduced) return;
    for (const [id, r] of rowOf) {
      const dy = before.get(id) - r.getBoundingClientRect().top;
      if (!dy) continue;
      r.style.transition = 'none';
      r.style.transform = `translateY(${dy}px)`;
      r.classList.toggle('rising', dy > 0); // moving up the list: passes over the others
    }
    void list.offsetHeight; // apply the starting places, then let them slide
    for (const r of rowOf.values()) {
      if (!r.style.transform) continue;
      r.style.transition = '';
      r.style.transform = '';
      r.addEventListener('transitionend', () => r.classList.remove('rising'), { once: true });
    }
  };
  themes.append(
    periodSwitch('themes', () => order(true)),
    list
  );
  themes.insertAdjacentHTML('beforeend', `<p class="muted small">${tr('global.themeStatsNote')}</p>`);
  order(false);
  page.append(stats, themes);
}

// ---------------- dictionary ----------------
// Every accepted word (or just the ones found), filtered by length and by
// what's typed (words starting with it), 100 at a time ("Show more").
const PAGE = 100; // rows added at a time
// The Dictionary screen's state: whether the word lists have been loaded, the
// length picked (0 = all), "Found" only, rows shown so far, a load in
// progress, and the list on screen (`run`: where "Show more" carries on from).
const dict = { loaded: false, length: 0, foundOnly: false, shown: 0, loading: false, run: null };

/** The Found chip and the length chips (All, 3...12), made once. */
function buildLengthChips() {
  const seg = $('dict-lengths');
  if (seg.childElementCount) return;
  const found = document.createElement('button');
  found.className = 'found-chip';
  found.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  found.append(tr('dictionary.found'));
  found.addEventListener('click', () => {
    dict.foundOnly = !dict.foundOnly;
    dictSearch();
  });
  seg.appendChild(found);
  const opts = [0];
  for (let n = CONFIG.MIN_WORD_LENGTH; n <= CONFIG.MAX_LETTERS; n++) opts.push(n);
  for (const n of opts) {
    const b = document.createElement('button');
    b.textContent = n ? `${n}` : tr('dictionary.all');
    b.dataset.len = n;
    b.addEventListener('click', () => {
      dict.length = n;
      dictSearch();
    });
    seg.appendChild(b);
  }
}

// The moderation page's changes to the word list (words taken out or added),
// from the server; the last ones are kept for offline play (js/dictionary.js).
let wordsChecked = 0;
/**
 * Ask the server for the moderation page's changes to the word list and apply
 * them (Dictionary.setChanges says whether the words themselves changed, not
 * only definitions). If so, whatever was worked out from the old list is dropped:
 * the Dictionary page's listing and Bonus Word Finder's count. Quiet when
 * offline: the changes kept from last time still apply. `wordsChecked` is when
 * this last ran, so coming back to the game only asks again after a while.
 */
async function syncWords() {
  wordsChecked = Date.now();
  try {
    if (!Dictionary.setChanges(await Leaderboard.wordChanges())) return;
    // the Dictionary page lists its words again (now, if it's the screen showing)
    dict.run = null;
    if (document.querySelector('.screen.active')?.dataset.screen === 'dictionary') dictSearch();
    game.bonusTotal = null; // Bonus Word Finder counts again
  } catch {
    // offline, or no server: the kept changes still apply
  }
}

/** The Dictionary screen: loads every word list the first time (with a progress %), then searches. */
async function renderDictionary() {
  buildLengthChips();
  // reuse the loaded lists, unless some files failed last time (then try again)
  if ((dict.loaded && Dictionary.ready(CONFIG.MAX_LETTERS)) || dict.loading) {
    dictSearch();
    return;
  }
  dict.loading = true;
  $('dict-status').textContent = tr('dictionary.loading');
  const all = await Dictionary.loadAll((p) => {
    $('dict-status').textContent = tr('dictionary.loadingPct', { pct: Math.round(p * 100) });
  });
  dict.loading = false;
  dict.loaded = true; // (even if a file is missing: the rest can be looked through)
  dictSearch();
  if (!all) toast(tr('dictionary.loadFailed'));
}

/**
 * The words to show, in alphabetical order: every word or only the found
 * ones, of the length picked, starting with `q` ('' for all). Returns
 * { total, next(count) }: how many there are, and a way to take the next few.
 * Every word comes straight from the word files (Dictionary.range). The found
 * ones are a sorted list, so their matches are one run found by binary search.
 */
function dictRun(q) {
  if (!dict.foundOnly) return Dictionary.range(q, dict.length);
  let src = Found.sorted();
  if (dict.length) src = src.filter((w) => w.length === dict.length);
  let at = q ? lowerBound(src, q) : 0;
  const end = q ? lowerBound(src, q + '{') : src.length; // '{' sorts right after 'z'
  return {
    total: end - at,
    /**
     * The next `count` found words of the run (fewer at its end, none after
     * it).
     */
    next(count) {
      const out = src.slice(at, Math.min(end, at + count));
      at += out.length;
      return out;
    },
  };
}

/**
 * Show the words starting with what's typed (letters only), 100 at a time.
 * `more`: add the next 100 instead of starting over.
 */
function dictSearch(more = false) {
  if (!dict.loaded) return;
  document
    .querySelectorAll('#dict-lengths button[data-len]')
    .forEach((b) => b.classList.toggle('on', Number(b.dataset.len) === dict.length));
  document.querySelector('#dict-lengths .found-chip').classList.toggle('on', dict.foundOnly);
  const q = $('dict-search')
    .value.trim()
    .toLowerCase()
    .replace(/[^a-z]/g, '');
  if (!more || !dict.run) {
    dict.run = dictRun(q);
    dict.shown = 0;
    $('dict-results').innerHTML = '';
  }
  const total = dict.run.total;
  const words = dict.run.next(PAGE);
  const frag = document.createDocumentFragment();
  for (const w of words) frag.appendChild(dictRow(w));
  $('dict-results').appendChild(frag);
  dict.shown += words.length;
  const what = dict.foundOnly
    ? q
      ? 'dictionary.foundWordsFrom'
      : 'dictionary.foundWords'
    : q
      ? 'dictionary.wordsFrom'
      : 'dictionary.words';
  $('dict-status').textContent =
    countOf(what, total, { start: q }) +
    (dict.foundOnly ? '' : tr('dictionary.foundCount', { n: num(Found.set().size) }));
  $('dict-more').hidden = dict.shown >= total || !words.length;
}

/**
 * One word's row: a tick if found, a Wiktionary link (unless its definition is
 * the game's own, with no page there), and its first definition (loaded after).
 */
function dictRow(word) {
  const li = document.createElement('li');
  if (Found.has(word)) li.className = 'found';
  const row = document.createElement('div');
  row.className = 'dict-row';
  const w = document.createElement('span');
  w.className = 'dict-word';
  w.textContent = word;
  if (Found.has(word))
    w.insertAdjacentHTML(
      'afterbegin',
      '<svg class="check" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
    );
  const a = document.createElement('a');
  a.className = 'dict-link';
  a.hidden = true; // until its page is known
  Definitions.title(word).then((page) => {
    if (page) a.href = CONFIG.WIKTIONARY_URL(page); // ("Afghanistan" for "afghanistan")
    a.hidden = !page;
  });
  a.target = '_blank';
  a.rel = 'noopener';
  a.textContent = tr('dictionary.wiktionary');
  row.append(w, a);
  li.appendChild(row);
  if (CONFIG.FEATURES.definitions) {
    getDefinitions(word).then((defs) => {
      if (!defs?.length) return;
      const p = document.createElement('p');
      p.className = 'dict-def';
      p.textContent = defs[0];
      li.appendChild(p);
    });
  }
  return li;
}

let searchTimer;
$('dict-search').addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => dictSearch(), 100);
});
$('dict-more').addEventListener('click', () => dictSearch(true));

// ---------------- options ----------------
// (This part has the Themes & Perks screen too: the theme picker, trying a
// locked theme, the Special Tokens card with the perks, Theme Shuffle's
// groups and the win effect preview; then the Options screen itself:
// switches, backups, unlocking levels, and below it Cloud save.)
/** The light bulb (Double Free Hints' icon, and the fallback for a perk with none). */
const HINT_SVG =
  '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/></svg>';
// Each perk's icon on the Special Tokens card (once bought; a lock before)
const PERK_ICONS = {
  doubleHints: HINT_SVG,
  streakShield:
    '<svg viewBox="0 0 24 24"><path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/></svg>',
  bonusFinder: '<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.5 5.5"/></svg>',
  // a stopwatch on the move
  bestTimePacer:
    '<svg viewBox="0 0 24 24"><circle cx="14" cy="13.5" r="6.5"/><path d="M14 10v3.5l2 2M12 4h4M2 10.5h3.5M1 14h3.5M2.5 17.5H6"/></svg>',
  luckyBulbs:
    '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 5a5.5 5.5 0 0 0-3.2 10c.5.4.9 1.1.9 1.8V17h4.6v-.2c0-.7.4-1.4.9-1.8A5.5 5.5 0 0 0 12 5z"/><path d="M19 2.5v3M17.5 4h3M4.5 4v2.4M3.3 5.2h2.4"/></svg>',
  // the Rocket button's rocket, with sparks
  megaRockets:
    '<svg viewBox="0 0 24 24"><path d="M19 5c-4.6 0-8.2 2.8-10.2 7.2l3 3C16.2 13.2 19 9.6 19 5zM16 9.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zM8.8 12.4 5.4 12 3.8 14.6l4.1 1M11.6 15.2l.4 3.4-2.6 1.6-1-4.1M7.3 17.1c-1.1.6-2.1 1.9-2.6 3.3 1.4-.5 2.7-1.5 3.3-2.6"/><path d="M21.5 13.5v3M20 15h3M3 3.5v2.4M1.8 4.7h2.4"/></svg>',
  // a swipe's line with sparks coming off it
  swipeTrails:
    '<svg viewBox="0 0 24 24"><path d="M3 19c4-1 6-4 8-7s4-5 8-6M17.5 12.5v3M16 14h3M6 5.5v3M4.5 7h3M20.5 18.5v2M19.5 19.5h2"/></svg>',
  // one paw print, and one with a plus
  secondPet:
    '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="16" rx="4.6" ry="3.8"/><circle cx="5.6" cy="11.4" r="1.7"/><circle cx="9.6" cy="7.4" r="1.8"/><circle cx="14.4" cy="7.4" r="1.8"/><circle cx="18.4" cy="11.4" r="1.7"/></svg>',
  thirdPet:
    '<svg viewBox="0 0 24 24"><ellipse cx="10" cy="17" rx="4.4" ry="3.6"/><circle cx="3.9" cy="12.6" r="1.6"/><circle cx="7.7" cy="8.9" r="1.7"/><circle cx="12.3" cy="8.9" r="1.7"/><circle cx="16.1" cy="12.6" r="1.6"/><path d="M19 3v5M16.5 5.5h5"/></svg>',
  goldenLetters: '<svg viewBox="0 0 24 24"><path d="M5 20L12 4l7 16M8 14h8"/></svg>',
  themeShuffle:
    '<svg viewBox="0 0 24 24"><path d="M3 7h3.5c2 0 3.2.9 4.3 2.6l2.4 4.8C14.3 16.1 15.5 17 17.5 17H21M3 17h3.5c1.5 0 2.5-.5 3.4-1.5M14 8.5c.9-1 1.9-1.5 3.5-1.5H21M18 4l3 3-3 3M18 14l3 3-3 3"/></svg>',
  neonEverywhere:
    '<svg viewBox="0 0 24 24"><rect x="4" y="7" width="16" height="10" rx="5"/><path d="M12 2.5v2M4.5 4.5l1.4 1.4M19.5 4.5l-1.4 1.4M12 21.5v-2"/></svg>',
};
// ---------------- Shop (in-app purchases, the store apps only: js/purchases.js) ----------------
// The Shop's pictures: an open padlock, and bulbs with rockets (more of them
// for the bigger pack). Their colours come from the theme (css: .shop-art), so
// they suit every theme. Drawn on a 48-unit square.
const SHOP_ART = {
  unlock_everything:
    '<svg viewBox="0 0 48 48" aria-hidden="true"><path class="k" d="M16 22v-6.2a8 8 0 0 1 15.3-3.3"/><rect class="b" x="9.5" y="21.5" width="29" height="21" rx="6"/><circle class="w" cx="24" cy="30" r="3.2"/><rect class="w" x="22.5" y="31" width="3" height="6.6" rx="1.5"/><path class="s" d="M40 3.0Q41.1 7.4 45.5 8.5Q41.1 9.6 40 14.0Q38.9 9.6 34.5 8.5Q38.9 7.4 40 3.0z"/><path class="s" d="M7.5 6.9Q8.2 9.8 11.1 10.5Q8.2 11.2 7.5 14.1Q6.8 11.2 3.9 10.5Q6.8 9.8 7.5 6.9z"/><path class="s" d="M42.5 16.6Q43.0 18.5 44.9 19Q43.0 19.5 42.5 21.4Q42.0 19.5 40.1 19Q42.0 18.5 42.5 16.6z"/></svg>',
  hints_small:
    '<svg viewBox="0 0 48 48" aria-hidden="true"><path class="y" d="M7.4 9.7L4.4 8.0M12.7 4.4L11.0 1.4M20.0 2.4L20.0 -1.0M27.3 4.4L29.0 1.4M32.6 9.7L35.6 8.0"/><g transform="translate(20 20) scale(1.3)"><path class="b" d="M0-11a9 9 0 0 0-5 16.5c.9.7 1.4 1.7 1.4 2.8v1.2h7.2V8.3c0-1.1.5-2.1 1.4-2.8A9 9 0 0 0 0-11z"/><path class="h" d="M-3.4-7.6a6 6 0 0 0-2.7 4"/><rect class="g" x="-3.6" y="10.7" width="7.2" height="2" rx="1"/><rect class="g" x="-2.6" y="13.6" width="5.2" height="1.8" rx=".9"/></g><g transform="translate(36.5 35.5) rotate(45) scale(0.92)"><path class="f" d="M-2.3 7.4c-1 3 0 5.6 2.3 7.6 2.3-2 3.3-4.6 2.3-7.6z"/><path class="d" d="M-3.6 2.6-7.6 6v3.4L-3 7.6zM3.6 2.6 7.6 6v3.4L3 7.6z"/><path class="r" d="M0-12.5c-4.2 3.2-5.4 9-4.6 16l1 4.3h7.2l1-4.3c.8-7-.4-12.8-4.6-16z"/><path class="d" d="M0-12.5c-1.9 1.5-3.2 3.4-3.9 5.7h7.8C3.2-9.1 1.9-11 0-12.5z"/><circle class="w" cy="-2.2" r="2.2"/></g></svg>',
  hints_large:
    '<svg viewBox="0 0 48 48" aria-hidden="true"><g transform="translate(9 22) scale(0.78)" class="back"><path class="b" d="M0-11a9 9 0 0 0-5 16.5c.9.7 1.4 1.7 1.4 2.8v1.2h7.2V8.3c0-1.1.5-2.1 1.4-2.8A9 9 0 0 0 0-11z"/><path class="h" d="M-3.4-7.6a6 6 0 0 0-2.7 4"/><rect class="g" x="-3.6" y="10.7" width="7.2" height="2" rx="1"/><rect class="g" x="-2.6" y="13.6" width="5.2" height="1.8" rx=".9"/></g><g transform="translate(39 22) scale(0.78)" class="back"><path class="b" d="M0-11a9 9 0 0 0-5 16.5c.9.7 1.4 1.7 1.4 2.8v1.2h7.2V8.3c0-1.1.5-2.1 1.4-2.8A9 9 0 0 0 0-11z"/><path class="h" d="M-3.4-7.6a6 6 0 0 0-2.7 4"/><rect class="g" x="-3.6" y="10.7" width="7.2" height="2" rx="1"/><rect class="g" x="-2.6" y="13.6" width="5.2" height="1.8" rx=".9"/></g><path class="y" d="M14.8 5.0L12.8 3.0M24.0 1.2L24.0 -1.6M33.2 5.0L35.2 3.0"/><g transform="translate(24 17) scale(1.18)"><path class="b" d="M0-11a9 9 0 0 0-5 16.5c.9.7 1.4 1.7 1.4 2.8v1.2h7.2V8.3c0-1.1.5-2.1 1.4-2.8A9 9 0 0 0 0-11z"/><path class="h" d="M-3.4-7.6a6 6 0 0 0-2.7 4"/><rect class="g" x="-3.6" y="10.7" width="7.2" height="2" rx="1"/><rect class="g" x="-2.6" y="13.6" width="5.2" height="1.8" rx=".9"/></g><g transform="translate(11.5 39) rotate(-45) scale(0.74)"><path class="f" d="M-2.3 7.4c-1 3 0 5.6 2.3 7.6 2.3-2 3.3-4.6 2.3-7.6z"/><path class="d" d="M-3.6 2.6-7.6 6v3.4L-3 7.6zM3.6 2.6 7.6 6v3.4L3 7.6z"/><path class="r" d="M0-12.5c-4.2 3.2-5.4 9-4.6 16l1 4.3h7.2l1-4.3c.8-7-.4-12.8-4.6-16z"/><path class="d" d="M0-12.5c-1.9 1.5-3.2 3.4-3.9 5.7h7.8C3.2-9.1 1.9-11 0-12.5z"/><circle class="w" cy="-2.2" r="2.2"/></g><g transform="translate(36.5 39) rotate(45) scale(0.74)"><path class="f" d="M-2.3 7.4c-1 3 0 5.6 2.3 7.6 2.3-2 3.3-4.6 2.3-7.6z"/><path class="d" d="M-3.6 2.6-7.6 6v3.4L-3 7.6zM3.6 2.6 7.6 6v3.4L3 7.6z"/><path class="r" d="M0-12.5c-4.2 3.2-5.4 9-4.6 16l1 4.3h7.2l1-4.3c.8-7-.4-12.8-4.6-16z"/><path class="d" d="M0-12.5c-1.9 1.5-3.2 3.4-3.9 5.7h7.8C3.2-9.1 1.9-11 0-12.5z"/><circle class="w" cy="-2.2" r="2.2"/></g></svg>',
};
// the small pictures on an item's "what you get" chips
const CHIP_ICONS = {
  hints: HINT_SVG,
  rockets:
    '<svg viewBox="0 0 24 24"><path d="M19 5c-4.6 0-8.2 2.8-10.2 7.2l3 3C16.2 13.2 19 9.6 19 5zM8.8 12.4 5.4 12 3.8 14.6l4.1 1M11.6 15.2l.4 3.4-2.6 1.6-1-4.1"/></svg>',
  themes:
    '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg>',
  perks: '<svg viewBox="0 0 24 24"><path d="M12 3q1 8 9 9-8 1-9 9-1-8-9-9 8-1 9-9z"/></svg>',
};
/**
 * The hint pack with the most hints for the money, going by the store's own
 * prices (so "Best value" stays true if a price changes), or null when the
 * prices aren't known or no pack is cheaper per hint.
 */
function bestValuePack() {
  const packs = Object.entries(CONFIG.STORE_PRODUCTS)
    .filter(([, p]) => !p.pack)
    .map(([id, p]) => ({ id, each: Purchases.micros(id) / p.freeHints }))
    .sort((a, b) => a.each - b.each);
  if (packs.length < 2 || packs.some((x) => !(x.each > 0))) return null;
  return packs[0].each < packs[1].each ? packs[0].id : null;
}
/**
 * How much more a bigger hint pack gives than buying the smallest pack over and
 * over for the same money, going by the store's own prices: { times, percent },
 * "`percent`% more than `times` of the small pack". Null for the smallest pack
 * and for Unlock Everything, when the prices aren't known, or when there's no
 * bonus to speak of (under 5%). Rounded down, and never kind to itself: a price
 * between two and three small packs is compared with three.
 */
function packBonus(id) {
  const packs = Object.entries(CONFIG.STORE_PRODUCTS).filter(([, p]) => !p.pack);
  const [smallId, small] = packs.sort((a, b) => a[1].freeHints - b[1].freeHints)[0];
  const p = CONFIG.STORE_PRODUCTS[id];
  const ratio = Purchases.micros(id) / Purchases.micros(smallId);
  if (p.pack || id === smallId || !(ratio > 0) || !Number.isFinite(ratio)) return null;
  // (2% to spare, because of prices like $0.99 and $1.99: a cent over two packs)
  const times = Math.ceil(ratio / 1.02);
  const more = Math.min(p.freeHints / small.freeHints, p.rockets / small.rockets) / times - 1;
  const percent = Math.floor(more * 100 + 0.001); // (0.001: so an exact 25 isn't lost to rounding)
  return times > 1 && percent >= 5 ? { times, percent } : null;
}
/** The Shop card on Themes & Perks: each product with what it gives and its price, and Restore purchases. */
function renderShop() {
  $('shop-card').hidden = !Purchases.available;
  if (!Purchases.available) return;
  const box = $('shop-items');
  box.innerHTML = '';
  const best = bestValuePack();
  // prices that never came (the app started offline): ask the store again
  if (Object.keys(CONFIG.STORE_PRODUCTS).some((id) => !Purchases.price(id))) Purchases.refresh();
  for (const [id, p] of Object.entries(CONFIG.STORE_PRODUCTS)) {
    const owned = Purchases.owns(id);
    // the label on the card's corner: the bigger pack's bonus, or "Best value" when it can't be put as one
    const bonus = packBonus(id);
    const flag = bonus
      ? tr('shop.bonus', { percent: num(bonus.percent) })
      : id === best
        ? tr('shop.bestValue')
        : '';
    const row = document.createElement('div');
    row.className = 'perk shop-item' + (owned ? ' owned' : '') + (flag ? ' best' : '');
    // what you get, as chips: the numbers read at a glance in any language
    const chips = p.pack
      ? [
          ['themes', countOf('count.theme', THEMES.filter((t) => t.premium).length)],
          ['perks', countOf('count.perk', Object.values(PERKS).filter((k) => !k.free).length)],
        ]
      : [
          ['hints', countOf('count.freeHint', p.freeHints)],
          ['rockets', countOf('count.rocket', p.rockets)],
        ];
    row.innerHTML =
      (flag ? '<span class="shop-flag"></span>' : '') +
      `<div class="shop-top"><span class="shop-art">${SHOP_ART[id] || SHOP_ART.hints_small}</span><b></b>` +
      `<div class="shop-chips">${chips.map(([icon]) => `<span class="shop-chip">${CHIP_ICONS[icon]}<i></i></span>`).join('')}</div></div>` +
      '<small class="perk-about"></small>';
    if (flag) row.querySelector('.shop-flag').textContent = flag;
    row.querySelector('b').textContent = tr(`shop.name.${id}`);
    row.querySelectorAll('.shop-chip i').forEach((el, i) => (el.textContent = chips[i][1]));
    row.querySelector('small').textContent = bonus
      ? tr('shop.aboutBonus', { percent: num(bonus.percent), times: num(bonus.times) })
      : tr(`shop.about.${id}`);
    const btn = document.createElement('button');
    btn.className = 'btn btn-primary';
    const price = Purchases.price(id);
    if (owned) {
      btn.textContent = tr('shop.owned');
      btn.disabled = true;
    } else {
      btn.textContent =
        Purchases.busy === id
          ? tr('shop.waiting')
          : price
            ? tr('shop.buyFor', { price })
            : tr('shop.loading');
      btn.disabled = !price || !!Purchases.busy;
      btn.addEventListener('click', () => Purchases.buy(id));
    }
    row.appendChild(btn);
    box.appendChild(row);
  }
}
$('shop-restore').addEventListener('click', async () => {
  const why = await Purchases.restore();
  if (why === null) return;
  // (the store couldn't be asked: that isn't "nothing to restore")
  if (why && !Purchases.owns('unlock_everything')) toast(tr('shop.restoreFailed', { why }));
  else toast(tr(Purchases.owns('unlock_everything') ? 'shop.restored' : 'shop.nothingToRestore'));
});
Purchases.onChange(() => {
  showShopButton(); // (the Shop is there once the store has answered)
  const err = Purchases.takeError();
  if (err) toast(tr('shop.failed', { why: err }));
  if (document.querySelector('[data-screen="themes"].active')) renderThemes();
});
// what was bought, as soon as it's given
Purchases.onGiven = (id) => {
  const p = CONFIG.STORE_PRODUCTS[id];
  toast(
    p.pack
      ? tr('shop.packGiven')
      : tr('shop.hintsGiven', { hints: num(p.freeHints), rockets: num(p.rockets) })
  );
  applyPerks();
  refreshTheme();
};
Purchases.start(); // (does nothing on the website or the APK on GitHub)

// Refund all tokens: everything bought locks again, the tokens come back
// (or everything but Streak Shield, if it's unlocked and the player says so).
$('btn-refund').addEventListener('click', async () => {
  const used = Unlocks.used();
  const shield = Unlocks.ownsPerk('streakShield');
  const answer = await confirmBox(
    tr('refund.title'),
    tr('refund.text', { tokens: countOf('count.token', used) }) +
      (shield
        ? tr('refund.keepShieldText', {
            tokens: countOf('count.token', Unlocks.refundable(['streakShield'])),
          })
        : ''),
    tr('refund.yes'),
    shield ? tr('refund.keepShield') : null
  );
  if (!answer) return;
  previewing = null;
  previewWinEffect(null); // a locked theme being tried: stop its pending effect
  const back = Unlocks.refundAll(answer === 'alt' ? ['streakShield'] : []);
  if (!Unlocks.isUnlocked(Settings.get('theme'))) Settings.set('theme', 'midnight');
  applyTheme(shownTheme());
  drawBackground();
  applyPerks();
  renderThemes();
  toast(tr('refund.done', { n: back }));
});

/**
 * Turn on/off whatever the perks change straight away: Swipe Trails, Golden Letters, Neon
 * Everywhere, and how many pets are out.
 */
function applyPerks() {
  Trails.on = Unlocks.perkOn('swipeTrails'); // (js/trails.js)
  const golden = Unlocks.perkOn('goldenLetters');
  document.body.classList.toggle('golden-letters', golden);
  // Golden Letters has a lettering of its own (css/style.css): asked for now,
  // so it's there by the time a wheel is shown and the letters don't change
  // shape in front of the player. (Without it they'd just stay in the usual font.)
  if (golden) document.fonts?.load('1em "Lettersphere Deco"', 'A').catch(() => {});
  document.body.classList.toggle('neon-everywhere', Unlocks.perkOn('neonEverywhere'));
  PetPlaces.refresh(); // (Second Pet, Third Pet: how many are out)
}

/** Themes & Perks: the theme picker, the Special Tokens card and the Shop. */
function renderThemes() {
  const current = shownTheme();
  renderTokens();
  renderShop();
  const vouchers = Unlocks.vouchers();
  $('voucher-note').hidden = !vouchers || Unlocks.allUnlocked();
  $('voucher-note').textContent = tr('themes.vouchers', { n: vouchers });
  const groups = $('theme-groups');
  groups.innerHTML = '';
  for (const mode of MODES) {
    const label = document.createElement('p');
    label.className = 'label';
    label.textContent = mode.label;
    const grid = document.createElement('div');
    grid.className = 'theme-grid';
    groups.append(label, grid);
    for (const t of THEMES.filter((x) => x.mode === mode.id)) {
      const locked = !Unlocks.isUnlocked(t.id);
      const b = document.createElement('button');
      b.className =
        'theme-swatch' +
        (t.id === current ? ' on' : '') +
        (locked ? ' locked' : '') +
        (t.id === previewing ? ' previewing' : '');
      b.style.background = t.vars.bg;
      b.style.color = t.vars.text;
      b.innerHTML = `<div class="dots"><i style="background:${t.vars.accent}"></i><i style="background:${t.vars['cell-empty']}"></i><i style="background:${t.vars['accent-2']}"></i></div><span></span>${locked ? `<b class="lock">${TOKEN_SVG}</b>` : ''}`;
      const label = b.querySelector('span');
      label.textContent = t.name;
      // (a very long single word gets smaller type on a narrow swatch: css/style.css)
      if (t.name.split(/\s+/).some((w) => w.length > 10)) label.classList.add('long');
      b.setAttribute('aria-label', locked ? tr('themes.lockedLabel', { name: t.name }) : t.name);
      b.addEventListener('click', () => (locked ? startPreview(t) : chooseTheme(t.id)));
      grid.appendChild(b);
      // trying a locked theme: unlock it or go back (right under its group)
      if (t.id === previewing) groups.insertBefore(previewBar(t), grid.nextSibling);
    }
  }
}

/**
 * The Options screen: every switch set from its setting (each switch's change
 * handler, further down, saves it), the parts that only some devices or
 * versions of the game have (vibration, the reminder, checking for updates),
 * the version and the links under it, cloud save, and the share button where the
 * browser can share files.
 */
function renderOptions() {
  $('opt-vibration-row').hidden = !Native.canVibrate;
  $('opt-vibration').checked = Settings.get('vibration') !== false;
  $('opt-sound-row').hidden = !Sound.available;
  $('opt-sound').checked = Settings.get('sound');
  // the language picker: each language by its own name, the one in use picked
  const pick = $('opt-language');
  if (!pick.options.length)
    for (const [tag, name] of Object.entries(LANGUAGES)) pick.add(new Option(name, tag));
  pick.value = language();
  // reduce motion: when the device asks for it, the switch shows on and can't be turned off here
  $('opt-motion').checked = Motion.reduced;
  $('opt-motion').disabled = Motion.system;
  $('opt-motion-note').textContent = Motion.system ? tr('options.motionSystem') : tr('options.motionNote');
  renderSwap();
  $('opt-lefty').checked = Settings.get('leftHanded') === true;
  $('opt-big').checked = Settings.get('bigLetters') === true;
  $('opt-nudges').checked = Settings.get('nudges') !== false;
  // checking for updates when an app starts (on unless switched off)
  $('opt-update-start-row').hidden = !Native.isApp;
  $('opt-update-start').checked = Settings.get('updateCheck') !== false;
  // Daily Puzzle reminder: Android app only
  $('opt-reminder-block').hidden = !Reminder.available;
  $('opt-reminder').checked = Reminder.on;
  $('opt-reminder-time-row').hidden = !Reminder.on;
  $('opt-reminder-time').value = Reminder.time;
  // Google Play allows no link that leads to a donation button, not even by way of another
  // page. GitHub and dannyhand.us have some, so the store apps say who made the game instead.
  const inStore = Purchases.sells;
  $('version-label').textContent = tr(inStore ? 'options.versionBy' : 'options.version', {
    v: CONFIG.VERSION,
  });
  $('github-link').hidden = inStore;
  $('site-link').hidden = inStore;
  $('player-id').value = ''; // hidden until tapped (so it doesn't show on a stream)
  renderCloud();
  renderOfflineDictionary();
  hideCloudCode(); // until tapped, like the player ID (so it doesn't show on a stream)
  // (it opens in the browser; "?store" leaves the same two links out there: privacy/index.html)
  if (Native.isApp) $('privacy-link').href = CONFIG.PRIVACY_URL + (inStore ? '?store' : '');
  // The How to play page is for the website (and search engines); the app has Help.
  if (Native.isApp) $('how-to-play-link').hidden = true;
  renderUnlock();
  if (Native.isDesktop) {
    // The desktop app: Export asks where to save the file; there's no share sheet
    $('btn-share').hidden = true;
    return;
  }
  if (Native.isApp) {
    // In the Android app, Export opens the share sheet (Save to Files/Drive, send...)
    $('btn-export').textContent = tr('options.exportShare');
    $('btn-share').hidden = true;
    return;
  }
  try {
    // only show Share where the browser says it can share this kind of file
    $('btn-share').hidden = !(
      navigator.canShare && navigator.canShare({ files: [Backup.file({ forShare: true })] })
    );
  } catch {
    $('btn-share').hidden = true;
  }
}

/**
 * The player picks a theme (an unlocked one): it's saved, shown, and its win
 * effect previewed. Turns Theme Shuffle off.
 */
function chooseTheme(id) {
  previewing = null;
  // choosing a theme ends Theme Shuffle (it's then the player's theme)
  if (Shuffle.on) {
    Unlocks.setPerk('themeShuffle', false);
    toast(tr('shuffle.turnedOff'));
  }
  Settings.set('theme', id);
  applyTheme(id);
  drawBackground();
  renderThemes();
  previewWinEffect(id);
}

const TOKEN_SVG =
  '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="7"/><path d="M12 7.6l1.35 2.75 3.03.44-2.19 2.13.52 3.02L12 14.5l-2.71 1.44.52-3.02-2.19-2.13 3.03-.44z"/></svg>';

/** The Special Tokens card: held / levels for next / used, then the perks. */
function renderTokens() {
  const held = Unlocks.tokens();
  const toNext = Unlocks.levelsToNext();
  $('tok-held').textContent = num(held) + (Unlocks.debug ? ' (debug)' : '');
  $('tok-next').textContent =
    toNext == null ? tr('tokens.allEarned') : tr('tokens.next', { n: toNext, at: Unlocks.nextAt() });
  $('tok-used').textContent = num(Unlocks.used());
  // Unlock Everything (the Shop): nothing is left to spend tokens on, so the
  // note says so, and there's nothing worth refunding.
  const pack = Unlocks.packOwned();
  $('btn-refund').hidden = pack || Unlocks.used() === 0;
  $('tok-note').textContent = pack
    ? tr('tokens.notePack')
    : tr('tokens.note', {
        first: CONFIG.TOKEN_LEVELS.slice(0, 5).join(', '),
        last: CONFIG.TOKEN_LEVELS.at(-1),
      });

  const list = $('perk-list');
  list.innerHTML = '';
  for (const [id, perk] of Object.entries(PERKS)) {
    const owned = Unlocks.ownsPerk(id);
    const row = document.createElement('div');
    row.className = 'perk' + (owned ? ' owned' : ' locked');
    const cost = Array.from({ length: perk.cost }, () => `<i class="token-mini">${TOKEN_SVG}</i>`).join('');
    row.innerHTML =
      `<div class="perk-top"><span class="perk-icon">${PERK_ICONS[id] || HINT_SVG}</span><b></b>` +
      `<span class="perk-cost" title="${tr('perks.costs', { tokens: countOf('count.token', perk.cost) })}">${cost}<em>${perk.cost}×</em></span></div>` +
      `<small class="perk-about"></small>`;
    row.querySelector('b').textContent = perk.name;
    row.querySelector('small').textContent = perk.about;
    if (owned) {
      // the on/off switch takes the cost's place in the top row
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.className = 'switch';
      box.checked = Unlocks.perkOn(id);
      box.setAttribute('aria-label', tr('perks.switchLabel', { name: perk.name }));
      box.addEventListener('change', () => {
        Unlocks.setPerk(id, box.checked);
        applyPerks();
        if (id === 'themeShuffle') {
          // on: the current level's theme straight away; off: back to the player's own
          refreshTheme();
          renderThemes();
        }
      });
      row.querySelector('.perk-cost').replaceWith(box);
      if (id === 'themeShuffle' && Unlocks.perkOn(id)) row.appendChild(shuffleGroups());
    } else {
      const btn = document.createElement('button');
      btn.className = 'btn btn-primary';
      const enough = held >= perk.cost;
      const first = Unlocks.perkNeeds(id); // (Third Pet waits for Second Pet)
      btn.disabled = !enough || !!first;
      const tokens = countOf('count.token', perk.cost);
      btn.textContent = first
        ? tr('perks.needsPerk', { name: PERKS[first].name })
        : enough
          ? tr('perks.unlockFor', { tokens })
          : tr('perks.needs', { tokens });
      btn.addEventListener('click', async () => {
        const ok = await confirmBox(
          tr('perks.unlockTitle', { name: perk.name }),
          tr('perks.unlockText', { n: perk.cost, tokens: countOf('count.token', held) }),
          tr('perks.unlock')
        );
        if (!ok || !Unlocks.buyPerk(id)) return;
        applyPerks();
        if (id === 'themeShuffle') {
          Shuffle.resetGroups(); // every group to start with
          refreshTheme();
          renderThemes();
        } else renderTokens();
        toast(tr('perks.unlocked', { name: perk.name }));
      });
      row.appendChild(btn);
    }
    list.appendChild(row);
  }
}

/** Theme Shuffle's groups (Light, Semi-dark, Dark, Neon, Special): which themes it picks from. */
function shuffleGroups() {
  const box = document.createElement('div');
  box.className = 'shuffle-groups';
  const picked = Shuffle.groups();
  for (const g of SHUFFLE_GROUPS) {
    const label = document.createElement('label');
    label.className = 'chip-check';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = picked.includes(g.id);
    input.addEventListener('change', async () => {
      const left = Shuffle.setGroup(g.id, input.checked);
      if (!left.length) {
        // none left: Theme Shuffle turns off (or keep the last group)
        const ok = await confirmBox(tr('shuffle.offTitle'), tr('shuffle.offText'), tr('shuffle.offYes'));
        if (!ok) {
          Shuffle.setGroup(g.id, true);
          input.checked = true;
          return;
        }
        Unlocks.setPerk('themeShuffle', false);
        Shuffle.resetGroups(); // every group again when it's turned back on
        toast(tr('shuffle.turnedOff'));
      }
      refreshTheme();
      renderThemes();
    });
    label.append(input, document.createTextNode(g.label));
    box.appendChild(label);
  }
  return box;
}

// Trying a locked theme: it's shown (with its win effect) but not saved; the
// bar under its group unlocks it with a token or goes back. Leaving Themes & Perks,
// or picking another theme, ends the preview.
let previewing = null;
/**
 * The theme on screen: the locked one being tried, else Theme Shuffle's for this level or day, else
 * the chosen one.
 */
const shownTheme = () => previewing || Shuffle.active();

/** Show the theme that belongs on screen now (Theme Shuffle), if it isn't already. */
function refreshTheme() {
  const id = getTheme(shownTheme()).id;
  if (document.documentElement.dataset.theme === id) return;
  applyTheme(id);
  drawBackground();
}

/** Try locked theme `t`: shown and previewed, not saved; the bar under its group offers to unlock it. */
function startPreview(t) {
  previewing = t.id;
  applyTheme(t.id);
  drawBackground();
  renderThemes();
  previewWinEffect(t.id);
}

/** Stop trying a locked theme: back to the theme that belongs on screen. */
function endPreview() {
  previewing = null;
  applyTheme(shownTheme());
  drawBackground();
  previewWinEffect(null);
  if (document.querySelector('[data-screen="themes"].active')) renderThemes();
}

/**
 * The bar under a locked theme being tried: take it free with an event's
 * voucher, unlock it with a token, or (with neither) when the next token comes.
 */
function previewBar(t) {
  const bar = document.createElement('div');
  bar.className = 'preview-bar';
  const p = document.createElement('p');
  const tokens = Unlocks.tokens();
  const next = Unlocks.nextAt();
  const voucher = Unlocks.vouchers() > 0; // an event's free theme of the player's choice
  if (voucher) {
    p.textContent = tr('preview.voucher', { name: t.name });
  } else if (tokens > 0) {
    p.textContent = tr('preview.tokens', { name: t.name, n: num(tokens) });
  } else {
    p.textContent =
      next != null
        ? tr('preview.nextToken', { name: t.name, n: next })
        : tr('preview.noToken', { name: t.name });
  }
  const row = document.createElement('div');
  row.className = 'btn-pair';
  const back = document.createElement('button');
  back.className = 'btn';
  back.textContent = tokens > 0 || voucher ? tr('common.notNow') : tr('common.back');
  back.addEventListener('click', endPreview);
  row.appendChild(back);
  if (voucher) {
    const go = document.createElement('button');
    go.className = 'btn btn-primary';
    go.textContent = tr('preview.takeFree');
    go.addEventListener('click', () => {
      if (!Unlocks.useVoucher(t.id)) return;
      chooseTheme(t.id);
      toast(tr('preview.yours', { name: t.name }));
      setTimeout(announceAchievements, 1500); // after that toast
    });
    row.appendChild(go);
  } else if (tokens > 0) {
    const go = document.createElement('button');
    go.className = 'btn btn-primary';
    go.textContent = tr('perks.unlock');
    go.addEventListener('click', () => {
      if (!Unlocks.unlock(t.id)) return;
      chooseTheme(t.id);
      toast(tr('perks.unlocked', { name: t.name }));
      setTimeout(announceAchievements, 1500); // after that toast
    });
    row.appendChild(go);
  }
  bar.append(p, row);
  return bar;
}

// Choosing a theme in Themes & Perks shows off its win effect: the cards go see-through
// (their text, buttons and switches stay solid) from 1 s before the effect to
// 1 s after it, the effect starts 2 s after the tap. If the player leaves
// the page the effect still plays out; only its cards change.
const PREVIEW = { delay: 2000, effect: 4000, margin: 1000 };
let previewTimers = [];
/**
 * Show off `themeId`'s win effect on the Themes & Perks page, with the timing
 * above. Called on every tap of a theme, so it first cancels the timers of a
 * preview still on its way. A theme with no win effect (or null, to stop a
 * preview) only makes the cards solid again.
 */
function previewWinEffect(themeId) {
  previewTimers.forEach(clearTimeout);
  previewTimers = [];
  const screen = document.querySelector('[data-screen="themes"]');
  if (!Background.canCelebrate(themeId)) {
    screen.classList.remove('see-through');
    return;
  }
  // run fn in ms milliseconds, and remember the timer so the next tap can
  // cancel it
  const at = (ms, fn) => previewTimers.push(setTimeout(fn, ms));
  at(PREVIEW.delay - PREVIEW.margin, () => screen.classList.add('see-through'));
  at(PREVIEW.delay, () => {
    // still the chosen theme? (another tap restarts all this anyway)
    if (getTheme(shownTheme()).id === themeId) Background.celebrate(themeId);
  });
  at(PREVIEW.delay + PREVIEW.effect + PREVIEW.margin, () => screen.classList.remove('see-through'));
}

// Player ID: blank until tapped (streamers won't show it by accident) and left
// out of Tab order. Digits only; saved when it's a full 10 digits.
$('player-id').addEventListener('focus', (e) => {
  e.target.value = playerId();
});
$('player-id').addEventListener('input', (e) => {
  const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
  if (digits !== e.target.value) e.target.value = digits;
});
$('player-id').addEventListener('blur', (e) => {
  const v = e.target.value;
  e.target.value = ''; // hide it again
  if (v === playerId()) return;
  if (v === CONFIG.DEBUG_CODE) {
    // debug mode (js/unlocks.js): 1000 theme tokens for testing, or back to normal
    const on = Unlocks.toggleDebug();
    previewing = null;
    previewWinEffect(null); // stop a preview's pending effect
    if (!Unlocks.isUnlocked(Settings.get('theme'))) Settings.set('theme', 'midnight');
    applyTheme(shownTheme());
    drawBackground();
    renderOptions();
    applyPerks();
    toast(on ? tr('options.debugOn') : tr('options.debugOff'));
    return;
  }
  if (v === CONFIG.PET_DEBUG_CODE) {
    // pet debug mode (js/pets.js): every pet for testing, or back to the player's
    // own. (Nothing to draw again here: every screen with pets asks as it opens.)
    toast(Pets.toggleDebug() ? tr('options.petDebugOn') : tr('options.petDebugOff'));
    return;
  }
  if (!PLAYER_ID.test(v)) return toast(tr('options.badPlayerId'));
  Store.set('playerId', v);
  toast(tr('options.playerIdSaved'));
});
$('player-id').addEventListener('keydown', (e) => e.key === 'Enter' && e.target.blur());

/** Draw (or clear) the animated background for the current theme. */
function drawBackground() {
  const theme = getTheme(shownTheme()).id; // same fallback as applyTheme
  Background.render(theme, true); // always on (High contrast and Monochrome have none)
}
/** Reduce motion changed (Options or the device): restyle and redraw the background. */
function motionChanged() {
  Motion.apply();
  previewWinEffect(null); // cancel a theme's win-effect preview
  $('bg').removeAttribute('data-bg'); // redraw: some backgrounds start script animations
  drawBackground();
  if (document.querySelector('.screen[data-screen="options"].active')) renderOptions();
  if (document.querySelector('.screen[data-screen="themes"].active')) renderThemes();
}
// Another language: saved, then the game starts again in it (everything on
// screen, Help, the theme names, the reminders, is drawn fresh in it).
$('opt-language').addEventListener('change', (e) => {
  Settings.set('language', e.target.value);
  game.save();
  location.reload();
});
$('opt-motion').addEventListener('change', async (e) => {
  const on = e.target.checked;
  // turning it on asks first (turning it off doesn't)
  if (
    on &&
    !(await confirmBox(tr('options.motionTitle'), tr('options.motionText'), tr('options.motionYes')))
  ) {
    e.target.checked = false;
    return;
  }
  Settings.set('reduceMotion', on);
  motionChanged();
});
Motion.onSystemChange(motionChanged);
$('opt-lefty').addEventListener('change', (e) => {
  Settings.set('leftHanded', e.target.checked);
  applyLayout();
});
/**
 * Put the layout options on the page as classes, for the CSS to follow: left-handed (mirrors the
 * round buttons around the wheel), big letters, and the Help buttons that pulse for a new player.
 */
function applyLayout() {
  document.body.classList.toggle('left-handed', Settings.get('leftHanded') === true);
  document.body.classList.toggle('big-letters', Settings.get('bigLetters') === true);
  // the Help "?" buttons pulse until the player opens Help for the first time
  // (remembered in settings, so backups, cloud saves and Reset keep it)
  document.body.classList.toggle('help-new', Settings.get('helpSeen') !== true);
}
$('opt-nudges').addEventListener('change', (e) => {
  Settings.set('nudges', e.target.checked); // (on unless switched off)
  if (!e.target.checked) game.clearNudge();
});
$('opt-big').addEventListener('change', (e) => {
  Settings.set('bigLetters', e.target.checked);
  applyLayout();
});
$('opt-reminder').addEventListener('change', async (e) => {
  if (e.target.checked) {
    if (!(await Reminder.turnOn())) {
      e.target.checked = false;
      toast(tr('options.notificationsOff'));
    }
  } else await Reminder.turnOff();
  $('opt-reminder-time-row').hidden = !Reminder.on;
});
$('opt-reminder-time').addEventListener('change', (e) => {
  if (/^\d\d:\d\d$/.test(e.target.value)) Reminder.setTime(e.target.value);
});
applyLayout();
$('opt-sound').addEventListener('change', (e) => Settings.set('sound', e.target.checked));
$('opt-vibration').addEventListener('change', (e) => {
  Settings.set('vibration', e.target.checked);
  if (e.target.checked) Native.haptic('word'); // a sample buzz
});
// Support card (CONFIG.DONATE_LINKS; left out of the store apps, which sell in-app purchases instead).
// Plain links, so the Android app opens them in the phone's browser.
$('support-card').hidden = Purchases.sells || !CONFIG.DONATE_LINKS.length; // (not in a store app)
for (const { label, url } of CONFIG.DONATE_LINKS) {
  const a = document.createElement('a');
  a.className = 'btn btn-soft';
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener';
  a.textContent = label;
  a.setAttribute('aria-label', tr('options.donateWith', { name: label }));
  $('donate-buttons').appendChild(a);
}

// What the "Unlock all levels" button in Options says: that, or that it locks them again once
// they're unlocked. (Progress, stars and where Play continues don't change either way.)
function renderUnlock() {
  $('btn-unlock').textContent = Store.get('unlockAll', false)
    ? tr('options.lockAgain')
    : tr('options.unlockAll');
}
$('btn-unlock').addEventListener('click', async () => {
  if (Store.get('unlockAll', false)) {
    Store.remove('unlockAll');
    toast(tr('options.lockedAgain', { n: levelReached() }));
  } else {
    const ok = await confirmBox(
      tr('options.unlockAllTitle'),
      tr('options.unlockAllText', { n: Math.min(levelReached(), Levels.total()) }),
      tr('perks.unlock')
    );
    if (!ok) return;
    Store.set('unlockAll', true);
    toast(tr('options.unlockedAll', { n: num(Levels.total()) }));
  }
  renderUnlock();
});

/**
 * Start the game again with the progress that was just put in its storage (a
 * reset, an import, an online save). The level being played is from before it,
 * so it's let go of: it would be saved into the new progress on the way out.
 */
function startAgain() {
  game.drop();
  location.reload();
}

// Reset everything: asks first, clears what's saved, and puts back what a player keeps
$('btn-reset').addEventListener('click', async () => {
  const ok = await confirmBox(tr('options.resetTitle'), tr('options.resetText'), tr('options.resetYes'));
  if (!ok) return;
  const settings = Settings.all();
  const id = playerId();
  const tokens = Store.get('themeTokens');
  const pack = Store.get('storePack', false); // (paid for: js/purchases.js)
  const given = Store.get('purchasesGiven', null);
  const wallet = Wallet.get();
  const seen = Store.get('eventsSeen', null);
  const rank = Store.get('starRank', null); // (Star Ranks earned: js/ranks.js)
  const pets = Store.get('pets', null);
  const told = Store.get('feedbackOutbox', null); // (messages that aren't sent yet: js/feedback.js)
  Store.clearAll();
  Store.set('settings', settings);
  Store.set('playerId', id); // the player ID survives a reset
  if (tokens) Store.set('themeTokens', tokens); // so do theme tokens and unlocked themes
  if (pack) Store.set('storePack', true); // ...and anything bought
  if (given) Store.set('purchasesGiven', given);
  Store.set('starter', true); // (a new player's free hints and rockets were given once: not again)
  // The events already shown stay noted too. The free hints and rockets they
  // gave are kept (below), so forgetting the events would hand out the same
  // gift again: to a game that was offline when it got it, or one given a
  // new player ID in Options, after every reset.
  if (seen) Store.set('eventsSeen', seen);
  if (rank) Store.set('starRank', rank); // a rank is for good, like a token
  if (pets) Store.set('pets', pets); // and nobody loses a pet
  if (told) Store.set('feedbackOutbox', told);
  // Free hints and rockets stay too: some were bought, and a child who taps
  // through the warning shouldn't lose what was saved up.
  Wallet.gift(wallet.freeHints, wallet.rockets);
  location.hash = '#/menu';
  startAgain();
});

$('opt-update-start').addEventListener('change', (e) => Settings.set('updateCheck', e.target.checked));

/**
 * Open a link outside the game (the phone's browser or store app, in the
 * Android app; the computer's browser, in the desktop app; a new tab on the
 * web).
 */
function openLink(url) {
  if (Native.isDesktop) {
    Native.openUrl(url).catch(() => {});
    return;
  }
  const a = document.createElement('a');
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener';
  a.click();
}

/**
 * Resolves once no other popup (an "Are you sure?", feedback, Help, an event, a new Star Rank or pet,
 * or what a new controller's buttons do) is open.
 */
function noPopups() {
  // is one of them open right now?
  const open = () =>
    [
      'confirm-overlay',
      'feedback-overlay',
      'pad-overlay',
      'help-overlay',
      'event-overlay',
      'rank-overlay',
      'pet-overlay',
    ].some((id) => !$(id).hidden);
  return new Promise((done) => {
    // look again every 0.4 s until they're all closed
    const wait = () => (open() ? setTimeout(wait, 400) : done());
    wait();
  });
}

/**
 * Get the update that was found (`r`: checkForUpdate's answer): with Google Play's own update
 * screen if it can, else by opening the page to get it from.
 */
async function getUpdate(r) {
  if (r.install && (await r.install())) return;
  openLink(r.url);
}

/**
 * The Android app, when it starts (Options → Updates, on unless switched
 * off): checks for a newer version quietly, and if there is one, asks after
 * any event popups whether to open where to get it (js/updates.js updateLink:
 * the GitHub release page, or a store for a store build; the Google Play
 * build asks Play, which can update in place). Offline, or no answer:
 * nothing is said.
 */
async function startupUpdateCheck() {
  if (!Native.isApp || Settings.get('updateCheck') === false) return;
  let r;
  try {
    r = await checkForUpdate();
  } catch {
    return;
  }
  if (r.status !== 'update') return;
  await Events.settled();
  await noPopups();
  const ok = await confirmBox(
    tr('update.title'),
    r.tag ? tr('update.text', { tag: r.tag, v: CONFIG.VERSION }) : tr('update.textPlay'),
    r.label,
    null,
    tr('common.notNow'),
    { calm: true, hold: true }
  );
  if (ok) getUpdate(r);
}

// check for updates (asks GitHub for the newest release, or Google Play in its build)
$('btn-update').addEventListener('click', async () => {
  const out = $('update-result');
  const btn = $('btn-update');
  out.hidden = false;
  out.textContent = tr('update.checking');
  btn.disabled = true;
  try {
    const r = await checkForUpdate();
    if (r.status === 'current') {
      out.textContent = tr('update.latest', { v: CONFIG.VERSION });
    } else {
      out.textContent = (r.tag ? tr('update.available', { tag: r.tag }) : tr('update.availablePlay')) + ' ';
      const a = document.createElement('a');
      a.href = r.url;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = r.label;
      // (Google Play build: its update screen, without leaving the game)
      if (r.install) {
        a.addEventListener('click', (e) => {
          e.preventDefault();
          getUpdate(r);
        });
      }
      out.appendChild(a);
    }
  } catch (err) {
    out.textContent = tr('update.failed', { why: err.message });
  } finally {
    btn.disabled = false;
  }
});

// ---------------- Offline dictionary (js/offline-dictionary.js) ----------------
// Website only: every definition saved on this device, so they work offline.
let dictBusy = false; // a download is running
/** "29 MB" in the game's language (never split over two lines). */
const megabytes = (bytes) =>
  new Intl.NumberFormat(language(), { style: 'unit', unit: 'megabyte', maximumFractionDigits: 0 })
    .format(Math.max(1, Math.round(bytes / 1e6)))
    .replace(/ /g, '\u00a0');
/** The Offline dictionary card: not saved (Download), saved, or saved but older than this release's (Update). */
async function renderOfflineDictionary() {
  $('offline-dict-card').hidden = !OfflineDictionary.available;
  if (!OfflineDictionary.available || dictBusy) return;
  const btn = $('btn-offline-dict');
  const text = $('offline-dict-text');
  const have = await OfflineDictionary.savedVersion();
  let m = null;
  try {
    m = await OfflineDictionary.manifest();
  } catch {
    // offline: what's saved still works
  }
  $('btn-offline-dict-remove').hidden = !have;
  btn.disabled = !m;
  if (!have) {
    text.textContent = m ? tr('offline.about', { size: megabytes(m.bytes) }) : tr('offline.needOnline');
    btn.hidden = false;
    btn.textContent = m ? tr('offline.download', { size: megabytes(m.bytes) }) : tr('offline.downloadPlain');
  } else if (m && m.version !== have) {
    text.textContent = tr('offline.newer');
    btn.hidden = false;
    btn.textContent = tr('offline.update', { size: megabytes(m.bytes) });
  } else {
    text.textContent = tr('offline.saved');
    btn.hidden = true;
  }
}
$('btn-offline-dict').addEventListener('click', async () => {
  if (dictBusy) return;
  dictBusy = true;
  const btn = $('btn-offline-dict');
  btn.disabled = true;
  $('btn-offline-dict-remove').hidden = true;
  btn.textContent = tr('offline.downloading', { pct: 0 });
  try {
    await OfflineDictionary.download(
      (p) => (btn.textContent = tr('offline.downloading', { pct: Math.floor(p * 100) }))
    );
    toast(tr('offline.done'));
  } catch {
    toast(tr('offline.failed'));
  }
  dictBusy = false;
  renderOfflineDictionary();
});
$('btn-offline-dict-remove').addEventListener('click', async () => {
  await OfflineDictionary.remove();
  toast(tr('offline.removed'));
  renderOfflineDictionary();
});

// backup
window.addEventListener('beforeunload', () => game.save());
/** Save the backup to the device's Downloads. */
function downloadBackup() {
  game.save();
  const file = Backup.file();
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

// ---------------- Cloud save (js/cloud.js) ----------------
/**
 * How long ago a time was (as an ISO date), in the game's language: "just now", "5 minutes ago", "3
 * hours ago", "2 days ago".
 */
function ago(iso) {
  const s = Math.max(0, (Date.now() - Date.parse(iso)) / 1000);
  if (!Number.isFinite(s)) return '';
  if (s < 60) return tr('cloud.justNow');
  const [n, unit] = s < 3600 ? [s / 60, 'minute'] : s < 86400 ? [s / 3600, 'hour'] : [s / 86400, 'day'];
  // "5 minutes ago" in the game's language, worded by the browser
  return new Intl.RelativeTimeFormat(language(), { numeric: 'always' }).format(-Math.floor(n), unit);
}
/**
 * An online save in a line, to choose by: "Danny · level 131 · 1,204 stars · saved 2 hours ago
 * (lettersphere.net)". `sum`: its summary (js/cloud.js); `saved`: when it was saved.
 */
function describeSave(sum, saved) {
  const bits = [sum.name || tr('common.player')];
  if (sum.level) bits.push(tr('stats.levelN', { n: sum.level }));
  if (Number.isInteger(sum.stars)) bits.push(countOf('count.star', sum.stars));
  if (sum.dailies) bits.push(countOf('count.dailyPuzzle', sum.dailies));
  // (saved from an app: "Android app", "Windows app"..., in this player's language;
  // otherwise the website's address)
  const apps = {
    'Android app': 'cloud.androidApp',
    'iOS app': 'cloud.iosApp',
    'Windows app': 'cloud.windowsApp',
    'macOS app': 'cloud.macApp',
    'Linux app': 'cloud.linuxApp',
  };
  const device = Object.prototype.hasOwnProperty.call(apps, sum.device) ? tr(apps[sum.device]) : sum.device;
  return `${bits.join(' · ')} · ${tr('cloud.savedAgo', { ago: ago(saved) })}${device ? ` (${device})` : ''}`;
}
/**
 * The Cloud save card in Options: the switch, what was last saved, and (when
 * another device has saved more progress under the same code) the choice of
 * which to keep. Hidden where there's no cloud server (Cloud.available).
 */
function renderCloud() {
  $('cloud-card').hidden = !Cloud.available;
  if (!Cloud.available) return;
  const on = Cloud.on;
  const st = Cloud.status();
  $('opt-cloud').checked = on;
  $('cloud-on').hidden = !on;
  $('cloud-status').textContent = !on
    ? tr('cloud.off')
    : st.behind
      ? tr('cloud.behind')
      : st.saved
        ? tr('cloud.saved', { ago: ago(st.saved) })
        : st.error
          ? tr('cloud.saveFailed', { why: st.error })
          : tr('cloud.savesAfter');
  if (!on) return;
  $('cloud-behind').hidden = !st.behind;
  if (st.behind) {
    $('cloud-behind-text').textContent = tr('cloud.behindText', {
      save: describeSave(st.behind.summary || {}, st.behind.saved),
    });
  }
}
// keep the card up to date while it's open
Store.onChange((key) => {
  if ((key === 'cloudStatus' || key === 'cloudCode') && $('cloud-card').offsetParent) renderCloud();
});
$('opt-cloud').addEventListener('change', async (e) => {
  if (e.target.checked) {
    Cloud.turnOn();
    renderCloud();
    hideCloudCode(); // a new code
    return;
  }
  e.target.checked = true; // until they say yes
  if (!(await confirmBox(tr('cloud.stopTitle'), tr('cloud.stopText'), tr('cloud.stopYes')))) return;
  try {
    await Cloud.turnOff();
  } catch {
    toast(tr('cloud.unreachableRetry'));
  }
  renderCloud();
});
/** The cloud code is hidden until tapped (like the player ID), so it isn't shown on a stream by accident. */
function hideCloudCode() {
  $('cloud-code').textContent = tr('cloud.tapToShow');
  $('cloud-code').classList.add('hidden-code');
  $('cloud-code').setAttribute('aria-label', tr('cloud.showCode'));
}
// tap to show, tap again to hide
$('cloud-code').addEventListener('click', () => {
  if (!$('cloud-code').classList.contains('hidden-code')) return hideCloudCode();
  $('cloud-code').textContent = Cloud.pretty();
  $('cloud-code').classList.remove('hidden-code');
  $('cloud-code').setAttribute('aria-label', tr('cloud.hideCode'));
});
$('btn-cloud-copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(Cloud.pretty());
    toast(tr('cloud.copied')); // (copied without showing it)
  } catch {
    // no clipboard: show and select the code so it can be copied by hand
    if ($('cloud-code').classList.contains('hidden-code')) $('cloud-code').click();
    getSelection().selectAllChildren($('cloud-code'));
  }
});
/**
 * In the app, with Google Play Games / Game Center saves (js/game-saves.js):
 * start them (unless `start` is false: just signed in, so they're running), and
 * if the account's save has more progress than this device (a new phone, say),
 * offer to load it, worded like loading a cloud save. Does nothing until
 * CONFIG.FEATURES.gameSaves is on and the plugin exists.
 */
async function offerGameSave(start = true) {
  if (start) await GameSaves.start();
  renderGameSaves();
  const found = await GameSaves.offer();
  if (!found) return;
  await noPopups();
  const ok = await confirmBox(
    tr('gameSaves.loadTitle', { service: gameService() }),
    tr('cloud.loadText', { save: describeSave(found.summary, found.saved) }),
    tr('cloud.loadYes'),
    null,
    tr('confirm.confirmNo'),
    { hold: true }
  );
  if (!ok) {
    GameSaves.keepThisDevice(found);
    return;
  }
  GameSaves.use(found);
  startAgain();
}

/** The game service's name as players know it. */
function gameService() {
  return tr(GameSaves.service === 'game-center' ? 'gameSaves.gameCenter' : 'gameSaves.playGames');
}
/**
 * Options, in the Cloud save card: whether progress is also saved to the Google
 * / Apple account, with Sign in when it isn't.
 */
function renderGameSaves() {
  $('games-row').hidden = !GameSaves.available;
  if (!GameSaves.available) return;
  $('games-status').textContent = tr(GameSaves.ready ? 'gameSaves.on' : 'gameSaves.off', {
    service: gameService(),
  });
  $('btn-games-signin').hidden = GameSaves.ready;
}
$('btn-games-signin').addEventListener('click', async () => {
  const btn = $('btn-games-signin');
  btn.disabled = true;
  const ok = await GameSaves.signIn();
  btn.disabled = false;
  if (!ok) {
    toast(tr('gameSaves.signInFailed', { service: gameService() }));
    // Debug mode: what the service said, and the keys this app is signed
    // with (a credential that doesn't match them is the usual cause). Not
    // translated: it's for whoever set the service up.
    if (Unlocks.debug) {
      const d = (await GameSaves.diagnose()) || {};
      await confirmBox(
        'Play Games sign-in',
        `Error: ${GameSaves.lastError || d.error || 'none given'}\n` +
          `Package: ${d.package || '?'}\nSigned with (SHA-1):\n${(d.signedWith || []).join('\n') || '?'}`,
        'OK'
      );
    }
    return;
  }
  offerGameSave(false); // (a save already in the account? ask which to keep)
});

/** Load the online save for `code` after asking; the page reloads with it. */
async function loadCloud(code) {
  let found;
  try {
    found = await Cloud.fetch(code);
  } catch (err) {
    toast(err.message);
    return;
  }
  const ok = await confirmBox(
    tr('cloud.loadTitle'),
    tr('cloud.loadText', { save: describeSave(found.summary, found.saved) }),
    tr('cloud.loadYes')
  );
  if (!ok) return;
  Cloud.use(code, found.backup);
  startAgain();
}
$('cloud-load-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const code = Cloud.parse($('cloud-load-input').value);
  if (!code) {
    toast(tr('cloud.badCode'));
    return;
  }
  if (Cloud.on && code === Cloud.code()) {
    toast(tr('cloud.ownCode'));
    return;
  }
  $('cloud-load-input').blur();
  loadCloud(code);
});
$('btn-cloud-take').addEventListener('click', () => loadCloud(Cloud.code()));
$('btn-cloud-keep').addEventListener('click', async () => {
  const ok = await confirmBox(tr('cloud.keepTitle'), tr('cloud.keepText'), tr('cloud.keepYes'));
  if (!ok) return;
  Store.set('cloudStatus', {}); // not "behind" any more
  if (!(await Cloud.save({ force: true }))) toast(tr('cloud.unreachable'));
  renderCloud();
});

$('btn-export').addEventListener('click', async () => {
  if (Native.isDesktop) {
    // (a download link does nothing in the app's window: the app saves the file)
    game.save();
    try {
      if (await Native.saveFile(Backup.file())) toast(tr('backup.saved'));
    } catch (err) {
      toast(err?.message || tr('backup.shareSheetFailed'));
    }
    return;
  }
  if (Native.isApp) {
    game.save();
    try {
      await Native.shareFile(Backup.file({ forShare: true }));
    } catch (err) {
      if (!/cancel/i.test(err?.message || '')) toast(tr('backup.shareSheetFailed'));
    }
    return;
  }
  downloadBackup();
  toast(tr('backup.saved'));
});

$('btn-share').addEventListener('click', async () => {
  game.save();
  const file = Backup.file({ forShare: true });
  try {
    await navigator.share({ files: [file], title: tr('backup.shareTitle'), text: tr('backup.shareText') });
  } catch (err) {
    if (err?.name === 'AbortError') return; // the player closed the share sheet
    // Share is blocked or unsupported here (some browsers, some installed apps):
    // fall back to saving the file so the button always does something.
    downloadBackup();
    toast(tr('backup.shareFallback'));
  }
});
$('btn-import').addEventListener('click', () => $('import-file').click());
$('import-file').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    const backup = await Backup.read(file);
    const d = backup.data;
    // (only for the question below; odd values in a hand-edited file are ignored on load)
    const lvl = Number.isInteger(d.currentLevel) ? d.currentLevel : 1;
    const scores = d.scores && typeof d.scores === 'object' && !Array.isArray(d.scores) ? d.scores : {};
    const levelsBeaten = Object.keys(scores).length;
    const date = new Date(backup.exported);
    const when = backup.exported && !isNaN(date) ? date.toLocaleString(language()) : tr('backup.unknownDate');
    const newId = PLAYER_ID.test(backup.playerId) && backup.playerId !== playerId();
    const ok = await confirmBox(
      tr('backup.importTitle'),
      tr(newId ? 'backup.importTextNewId' : 'backup.importText', { when, level: lvl, n: levelsBeaten }),
      tr('backup.importYes')
    );
    if (!ok) return;
    Backup.restore(backup);
    location.hash = '#/menu';
    startAgain();
  } catch (err) {
    toast(err.message);
  }
});

// The browser won't save something (its storage is full, or switched off for this
// site): the player is told, once. (After whatever the start has to say.)
Store.onUnsaved(() => setTimeout(() => toast(tr('storage.unsaved')), 6000));

// ---------------- boot ----------------
// Everything above only defines things and wires up buttons; this runs once
// when the page loads, in this order: settings fixed up, saved progress
// brought up to date, the theme and background drawn, then the levels list
// loaded and the screen in the address shown (the menu by default), then
// events checked. The service worker and the first word lists come last.
// The default theme is Midnight (Dusk from v0.3.2, Daylight before that).
// Settings pin the theme on first run, so only new players start on Midnight:
// anyone who already played without ever picking a theme keeps Daylight.
if (!('theme' in Store.get('settings', {}))) {
  const played = ['currentLevel', 'progress', 'stats', 'found'].some((k) => Store.get(k, null) !== null);
  Settings.set('theme', played ? 'daylight' : 'midnight');
}
Cloud.start(); // saves progress online after changes (Options → Cloud save)
offerGameSave(); // the app: Google Play Games / Game Center saves (where the app has them)
Reminder.start((day) => playDaily(day)); // Android: Daily Puzzle reminders
const shuffleBack = Unlocks.freeShuffle(); // Theme Shuffle is free now: its tokens come back (once)
// Tokens for levels completed before theme tokens existed (or on another
// device, after importing a backup); told with a toast below.
const bootTokens = Unlocks.sync() && Unlocks.tokens();
// achievements already deserved (e.g. the first run with achievements): earned quietly, not on the next win card
Achievements.check();
{
  // a locked theme, or one that doesn't exist (an old or edited setting): Midnight
  const saved = Settings.get('theme');
  if (getTheme(saved).id !== saved || !Unlocks.isUnlocked(saved)) Settings.set('theme', 'midnight');
}
applyTheme(shownTheme()); // (Theme Shuffle: the current level's theme)
drawBackground();
applyPerks();
// A brand-new player starts with a few free hints and rockets, to try them
// out (CONFIG.STARTER_*). Given once: `starter` is noted the first time this
// runs, for everyone, and someone who has played before (a score, a level in
// progress, a wallet) only gets the note. Reset keeps the note, so resetting
// doesn't give them again.
const starter = (() => {
  if (Store.get('starter', false) === true) return false;
  const played =
    Object.keys(Store.get('scores', {})).length > 0 ||
    Object.keys(Store.get('progress', {})).length > 0 ||
    Store.get('wallet') !== null ||
    Store.get('currentLevel') !== null ||
    Store.get('dailyDone', []).length > 0;
  Store.set('starter', true);
  if (played) return false;
  Wallet.gift(CONFIG.STARTER_FREE_HINTS, CONFIG.STARTER_ROCKETS);
  return true;
})();
if (starter) {
  setTimeout(
    () =>
      toast(
        tr('starter.gift', { hints: num(CONFIG.STARTER_FREE_HINTS), rockets: num(CONFIG.STARTER_ROCKETS) })
      ),
    1200
  );
}
if (bootTokens && !Unlocks.packOwned()) {
  setTimeout(
    () => toast(bootTokens > 1 ? tr('tokens.haveMany', { n: bootTokens }) : tr('tokens.earnedOne')),
    1200
  );
}
if (shuffleBack) {
  setTimeout(() => toast(tr('shuffle.refunded', { n: shuffleBack })), bootTokens ? 4500 : 1200);
}
playerId(); // make this device's player ID on first run
Leaderboard.start(); // scores played offline go out now, or when the connection comes back
Sound.preload();
syncWords();
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && Date.now() - wordsChecked > 30 * 60 * 1000) syncWords();
});
Levels.init()
  .then(() => {
    show(location.hash.replace('#/', '') || 'menu');
    Levels.prefetch(Math.min(levelReached(), Levels.total()));
    Events.check(); // a holiday message and gift, if one is on (the server's dates)
    startupUpdateCheck(); // Android app: a newer version? (asks after the events)
  })
  .catch(() => {
    // Offline or server error: still show the menu so options/scores work.
    show('menu');
    toast(tr('play.levelsLoadFailed'));
  });
// ---------------- back (Android's Back button, and a controller's) ----------------
/**
 * Close an open pop-up first, then go where the screen's own back button goes
 * (the menu, for most), then, from the menu, leave the Android app after asking.
 */
async function goBack() {
  const close = POPUPS[topPopup()];
  if (close) return close();
  if (document.querySelector('[data-screen="menu"].active')) {
    if (!Native.isApp || Native.isDesktop) return; // (a website or a window is closed in other ways)
    if (await confirmBox(tr('exit.title'), tr('exit.text'), tr('exit.yes'))) Native.exit();
    return;
  }
  // the Gallery's pages have a back button each too (the last one is on top)
  if (document.querySelector('[data-screen="gallery"].active'))
    return [...galleryFrame().contentDocument.querySelectorAll('.back-btn')].at(-1)?.click();
  // (Daily Scores is opened from Scores, though its button goes to the menu)
  if (document.querySelector('[data-screen="daily-scores"].active')) return go('scores');
  go(document.querySelector('.screen.active .back-btn')?.dataset.nav || 'menu');
}
Native.onBack(goBack);

// ---------------- controller ----------------
// An Xbox controller, or a handheld's own buttons. js/controller.js reads it, and
// says what each button does. It's loaded once the browser says that there is
// one, which is when a button is pressed on it for the first time.
let controls = null; // js/controller.js, once it's here
let loadingControls = false;
addEventListener('gamepadconnected', async () => {
  if (loadingControls) return;
  loadingControls = true;
  try {
    controls = await import('./controller.js');
  } catch {
    loadingControls = false; // (no connection: the next time)
    return;
  }
  controls.startController({
    /**
     * The pop-up on top, else the page that's up. Nothing while the Level
     * Complete card is on its way, nor with the Gallery open in the apps (its own
     * page has the controller then).
     */
    place: () => {
      const top = topPopup();
      if (top) return $(top);
      const page = document.querySelector('.screen.active');
      const name = page?.dataset.screen;
      return name === 'gallery' || (name === 'play' && game.winning) ? null : page;
    },
    /** What's highlighted first, where that isn't simply the first thing or the main button. */
    first: (place) => {
      // (a question that warns: No)
      if (place.id === 'confirm-overlay')
        return $($('confirm-yes').classList.contains('btn-danger') ? 'confirm-no' : 'confirm-yes');
      if (place.dataset.screen === 'play') return $('btn-nextlvl'); // (looking at a solved level)
      return place.querySelector('[data-action="play"], .lvl-tile.current, .cal-day.current, .help-chip.on');
    },
    /** The way back that the page and its pop-ups have. */
    back: goBack,
    /** The letters, while the level can be played. */
    wheel: () => {
      const up = !topPopup() && document.querySelector('[data-screen="play"].active');
      return up && game.level && !game.done ? game.wheel : null;
    },
    /** The Hint button: the controller's left button jumps to it. */
    hint: () => $('btn-hint'),
    /** What the top button does: shuffle the letters. */
    shuffle: () => $('btn-shuffle').click(),
    meet: meetController,
  });
});

let meeting = null; // the id of the controller that the card is for, while it's up
/**
 * A button was pressed on a controller that hasn't been used here before: a card
 * says what the buttons do, and asks for the bottom one. On some controllers the
 * browser takes that for the right one, and the other two the other way round as
 * well: then all four are swapped. (button: which one the browser says it was.)
 */
function meetController(id, button) {
  if (meeting === id && !$('pad-overlay').hidden) {
    if (button > 1) return;
    controls.setSwapped(id, button === 1);
    return closePadCard();
  }
  meeting = id;
  $('pad-rows').innerHTML = padRows();
  $('pad-ask-icon').innerHTML = padIcon('bottom');
  $('pad-overlay').hidden = false;
  $('pad-rows').scrollTop = 0;
  holdForPopups();
}

/** Take the card away. (By a tap, or the browser's Back: then the buttons are taken to be the right way round.) */
function closePadCard() {
  if ($('pad-overlay').hidden) return;
  $('pad-overlay').hidden = true;
  if (controls.isSwapped(meeting) === undefined) controls.setSwapped(meeting, false);
  holdForPopups();
}
$('pad-close').addEventListener('click', closePadCard);

/** Options: the switch that swaps the buttons of the controller that was used last, if there's been one. */
function renderSwap() {
  const known = Object.keys(Settings.get('controllers') ?? {});
  const id = controls?.usedId ?? known.at(-1);
  $('opt-swap-row').hidden = !known.length;
  $('opt-swap').checked = Settings.get('controllers')?.[id] === true;
  $('opt-swap').dataset.pad = id ?? '';
}
$('opt-swap').addEventListener('change', async (e) => {
  (controls ?? (await import('./controller.js'))).setSwapped(e.target.dataset.pad, e.target.checked);
});

// ---------------- offline / install (PWA) ----------------
// sw.js caches the game so it runs offline and can be installed as an app.
// The page and its code come from the server whenever the page is loaded, so
// whoever opens the game has the newest version. A tab that stays open (on a
// phone, for days) asks for it when the player comes back to it. The new
// version is then saved in the background by a worker of its own, which takes
// over; the page reloads itself the next time the main menu is shown, so nobody
// gets reloaded in the middle of a level.
// (tools/claude/updates.py tries all of this in three browsers.)
let updateReady = false;
const LOOK_MS = 60 * 1000; // from one look for a new version to the next, at least
let lookedAt = Date.now(); // (loading the page was one, and the first)
const loadedAt = lookedAt;
/**
 * The new version is in place: start it, if the menu is up (else the menu does,
 * the next time it comes up). An event's message, or the card for a new rank or
 * pet, is shown only once, so any of those is waited for: it would be lost.
 * Not within a minute of loading the page: that came from the server too, so if
 * it's an old version all the same (a company's proxy can hold on to files),
 * the next one would be as well, and the page would reload again and again.
 */
async function startNewVersion() {
  if (Date.now() - loadedAt < LOOK_MS) return;
  await Events.settled();
  await noPopups();
  if (document.querySelector('[data-screen="menu"].active')) location.reload();
}

/** The number of the version that's on the website now, or undefined if it can't be asked (offline). */
async function newestVersion() {
  try {
    // (sw.js keeps out of this one: the copy for offline play stays as it is)
    const config = await fetch('js/config.js?newest', { cache: 'no-cache' });
    return /\bVERSION: '([^']+)'/.exec(await config.text())?.[1];
  } catch {
    return undefined;
  }
}

// (Not in the Android app: its files are already on the phone.)
if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !Native.isApp) {
  const { serviceWorker } = navigator;
  let warmed; // the worker that was asked for the big word lists
  /** Save this version of the game on the device, with a worker of its own. */
  const save = (version) => serviceWorker.register(`sw.js?v=${version}`);
  /** Once things are quiet, have the worker that's in charge fetch the big word lists for offline play. */
  const warm = async () => {
    const reg = await serviceWorker.ready;
    /** Ask it, unless it was asked before. */
    const ask = () => {
      if (reg.active !== warmed) reg.active.postMessage('warm');
      warmed = reg.active;
    };
    'requestIdleCallback' in window ? requestIdleCallback(ask, { timeout: 5000 }) : setTimeout(ask, 3000);
  };
  save(CONFIG.VERSION)
    .then(warm)
    .catch(() => {}); // e.g. private browsing: the game still works online

  // Another worker took over.
  serviceWorker.addEventListener('controllerchange', async () => {
    warm();
    const newest = await newestVersion();
    // The page is the newest version already: it was opened for the first time, or after an update
    if (newest === CONFIG.VERSION) return;
    const saved = new URL(serviceWorker.controller.scriptURL).searchParams.get('v');
    if (saved !== CONFIG.VERSION) {
      updateReady = true;
      startNewVersion();
    }
    // The browser looks at sw.js now and then by itself, still under this version's number, and found another one
    else if (newest) save(newest).catch(() => {});
  });

  // The player came back to the tab: is there a new version?
  document.addEventListener('visibilitychange', async () => {
    if (document.hidden) return;
    if (updateReady) return startNewVersion();
    if (Date.now() - lookedAt < LOOK_MS) return;
    lookedAt = Date.now();
    const newest = await newestVersion();
    if (newest && newest !== CONFIG.VERSION) save(newest).catch(() => {});
  });
}

// Warm up the short word lists so the first level starts instantly.
Dictionary.ensure(6);
