// One level of play: board, wheel, timer, hints, bonus words, stars, saving progress.
//
// js/app.js makes one Game and calls start(level) for each level or Daily
// Puzzle; everything on the play screen is handled here, and the game calls
// back to app.js (this.ui: toast, onWin, onComplete...) for the rest.
//
// A level (js/levels.js, data/levels/): { level: n (or daily: 'YYYY-MM-DD'),
// letters: 'EIDL', rows, cols, words: [{ word, row, col, dir: 'across' |
// 'down' }], challenge? }. Words are referred to by their index in
// level.words ("wi"); squares by Board's "row,col" keys.
//
// this.key is where the level's progress and scores are saved: "12", or
// "daily-2026-12-12" for a Daily Puzzle. this.state is the progress, saved
// in Store 'progress'[key] (save(): on pause, after each change, on leaving
// the page) and picked up again by start():
//   found: [wi]        words on the board        bonus: ['word'] bonus words
//   hinted: ['r,c']    squares shown by hints and rockets
//   hints              hints that cost a star    freeHints  free hints used
//   elapsedMs, clock   time so far; the clock starts with the first word, hint or clue
//   splits: [ms]       the time on the clock when each word in `found` went in,
//                      or null when that isn't known for all of them (see start)
//   freeHintsFound, rocketsFound/Bought/Used, megaRocketsUsed   (Global Stats)
//   rocketsPending     a replay's rockets won, paid out at the win
//   carry              rocket letters brought back from an earlier attempt
//   letters            the wheel's letters (a rebuilt level starts fresh)
//
// The flow: the wheel (js/wheel.js) calls submit(word) -> a board word goes
// through markFound(wi) (which also collects its light bulb or rocket), a
// real word that isn't on the board is a bonus word (points toward free
// hints) -> afterChange() saves and, once every word is found, win().
//
// "Replay": a puzzle already won on this device (this.replay). It takes more
// bonus points per free hint, shows no light bulbs, and pays its rockets at
// the win, where each may be a dud. this.session is bumped on every start, so
// delayed work can tell the level changed under it.
import { CONFIG, minWordLength, lockedLengths, starsFor, pointsPerFreeHint, bonusPoints } from './config.js';
import { Store, Settings } from './storage.js';
import { Motion } from './motion.js';
import { Native } from './native.js';
import { isNameBlocked } from './name-filter.js';
import { Dictionary } from './dictionary.js';
import { Scores, formatTime } from './scores.js';
import { Board } from './board.js';
import { LetterWheel } from './wheel.js';
import { FirstSteps } from './first-steps.js';
import { Sound } from './audio.js';
import { Trails } from './trails.js';
import { Wallet, BonusSeen, Found, Stats, Bulbs, RocketLetters, Pace, levelReached } from './progress.js';
import { Unlocks } from './unlocks.js';
import { Boosts } from './boosts.js';
import { todayKey } from './daily.js';
import { Achievements } from './achievements.js';
import { tr, language, showPoints } from './i18n.js';

/** The element with this id (the play screen's parts, in index.html). */
const $ = (id) => document.getElementById(id);
const RING = 2 * Math.PI * 24; // bonus ring circumference (r=24)

/**
 * The name to save scores under: the player's own, or 'Player' when there's none, or a blocked one
 * (e.g. that came in through a backup).
 */
function safeName(name) {
  return name && !isNameBlocked(name) ? name : 'Player';
}

/**
 * Vibrate for a game event, if the player has Vibration on (Options). `kind`: 'letter', 'word',
 * 'bonus', 'bad', 'hint' or 'win' (js/native.js has how each feels).
 */
function buzz(kind) {
  if (Settings.get('vibration') !== false) Native.haptic(kind);
}

// A star lost: its ghost falls away from the star in the stats row (dropStars).
// How each one leaves, in turn, so that stars lost close together take
// different paths and can be told apart: [sideways drift px, turns in degrees].
const STAR_FALLS = [
  [-20, -200],
  [24, 170],
  [-34, -260],
  [12, 230],
  [-10, 140],
  [36, -180],
];
const MAX_STAR_FALLS = 6; // the most that fall for one drop (carried rockets can cost several stars at once)
// each falling star is the star itself and two fainter copies just behind it (its trail): how strong each is
const STAR_TRAIL = [1, 0.5, 0.25];

/** Play a CSS animation class on `el` again from the start (re-adding it after a reflow). */
function restart(el, cls) {
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}

/** "Daily puzzle" for today, "Daily Dec 3" for an earlier day. */
function dailyLabel(key) {
  if (key === todayKey()) return tr('play.dailyToday');
  const [y, m, d] = key.split('-').map(Number);
  const date = new Date(y, m - 1, d).toLocaleDateString(language(), { month: 'short', day: 'numeric' });
  return tr('play.dailyOn', { date });
}

export class Game {
  /**
   * `ui`: the callbacks to js/app.js (see the `game` it makes). The play
   * screen's buttons are wired up here, once.
   */
  constructor(ui) {
    // { toast(text), onWin(result), onComplete(level, result), onLevelChange(level), onFound(word),
    //   onDefine(words, glowOn, glowOff), onClue([{ word, dir, squares }], glowOn, glowOff), onAchievement(),
    //   onWallet(wallet), onPaidHint(), onCarry(rockets) }
    this.ui = ui;
    // nudges: time on the level without a board word (see idleTick)
    this.idleMs = 0;
    this.idleLast = 0;
    this.nudgedWord = this.nudgedStart = null;
    this.nudging = false; // a nudge is up until a word lands on the board
    setInterval(() => this.idleTick(), 500);
    this.board = new Board($('board'), document.querySelector('.board-area'));
    this.wheel = new LetterWheel($('wheel'), {
      // the letters picked so far changed: show them above the wheel
      onChange: (w) => this.preview(w),
      // the finger lifted (or Enter was pressed): try the word
      onSubmit: (w) => this.submit(w),
      // the n-th letter was just picked: a click that rises in pitch with each
      // letter, and a short buzz
      onLetter: (n) => {
        Sound.play('letter', { pitch: n });
        buzz('letter');
      },
      // where the swipe is, for the Swipe Trails perk: a letter picked (its
      // burst of pieces)...
      onPick: (spot, radius) => Trails.pick(this.wheel.trail, spot, radius),
      // ...and the finger moving on (a piece left behind every so often)
      onMove: (spot) => Trails.move(this.wheel.trail, spot),
    });
    this.steps = new FirstSteps(this.wheel); // (Level 1, for someone who has never played)
    this.level = null;
    this.running = false;
    this.tick = null;
    // The stars the stats row last showed on this level (null until a level is
    // put up: no star is "lost" then), and how many have fallen (picks each
    // one's path).
    this.shownStars = null;
    this.starFalls = 0;
    // Bumped every time a level (re)starts. Delayed work (the win card, a bonus
    // word waiting for the word list) checks it so it can't land on a new round,
    // e.g. Restart pressed in the second between solving and the win card.
    this.session = 0;

    $('btn-shuffle').addEventListener('click', () => {
      if (!this.wheel.shuffle()) return; // (another finger is in the middle of a word)
      restart($('btn-shuffle'), 'spin');
      Stats.bump('shuffles');
      Sound.play('shuffle');
    });
    $('btn-hint').addEventListener('click', () => this.hint());
    // the Best-Time Pacer: tapping the timer says the pace in words
    $('stat-pace')
      .closest('.stat')
      .addEventListener('click', () => {
        const pace = this.level && this.paceNow();
        if (pace) this.ui.toast(this.paceLabel(pace));
      });
    // the Rocket button is handled in js/app.js (it may ask to buy one first)
    $('btn-bonus').addEventListener('click', () => this.showBonus());
    // Tap a square to see the meaning of its word(s). If none of them is found yet, it's a clue:
    // the same, without the word itself.
    $('board').addEventListener('click', (e) => {
      const key = e.target.closest('.cell')?.dataset.key;
      if (!key || !this.level) return;
      const words = this.board.wordsAt(key);
      const found = words.filter((wi) => this.state.found.includes(wi));
      const shown = found.length ? found : words;
      // what the popup does as it opens, and once it has closed: the words glow on the board
      const glow = [() => this.board.glow(shown), () => this.board.clearGlow()];
      if (found.length)
        this.ui.onDefine?.(
          found.map((wi) => this.words[wi]),
          ...glow
        );
      else {
        this.startClock(); // (reading the clues is playing: times are compared)
        // (each word, whether it goes across or down, and its squares)
        const clues = words.map((wi) => ({
          word: this.words[wi],
          dir: this.level.words[wi].dir,
          squares: this.board.copies(wi),
        }));
        clues.sort((a, b) => a.dir.localeCompare(b.dir)); // (across before down, as in any crossword)
        this.ui.onClue?.(clues, ...glow);
      }
    });
    // Tap a bonus word in the list for its meaning too.
    $('bonus-list').addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (chip) this.ui.onDefine?.([chip.textContent]);
    });
    $('btn-bonus-close').addEventListener('click', () => {
      $('bonus-overlay').hidden = true;
    });
    $('bonus-overlay').addEventListener('click', (e) => {
      if (e.target.id === 'bonus-overlay') $('bonus-overlay').hidden = true;
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.pause();
      else if (this.visible) this.resume();
    });
    window.addEventListener('pagehide', () => this.save());
  }

  // ---------- lifecycle ----------

  /**
   * Put a level on the play screen, ready to play. `level`: a level object (see the top of this
   * file); `key`: where its progress and scores are kept (the level's number, or e.g.
   * "daily-2026-12-12").
   * Picks up the saved attempt if there's one that fits this puzzle, else starts a fresh one; draws
   * the board, the wheel and the counts, and picks the words with light bulbs and rockets. On Level 1,
   * a brand-new player is shown how to play (js/first-steps.js). The timer isn't started: resume()
   * does that, once the play screen is showing.
   */
  async start(level, key = level.level) {
    this.pause();
    this.session++;
    this.level = level;
    this.key = String(key);
    this.words = level.words.map((w) => w.word.toLowerCase());
    this.idleMs = 0; // (nudges: a fresh wait on every level)
    this.nudgedWord = this.nudgedStart = null;
    this.nudging = false;
    // Shortest answer sets the minimum: shorter words are "locked" (lock bubbles).
    this.minLen = minWordLength(level);
    this.renderLocks(lockedLengths(level));

    // Resume saved progress, but only if it was saved for these exact letters.
    // (If a level is ever rebuilt in an update, old word indexes would point at
    // the wrong words, so start that level fresh instead.)
    let saved = Store.get('progress', {})[this.key];
    if (saved && saved.letters && saved.letters !== level.letters) saved = null;
    // Saves from before v0.2.1 have no letters; challenge levels were rebuilt then.
    if (saved && !saved.letters && level.challenge) saved = null;
    // ...and only if it looks right (not damaged, e.g. by a hand-edited backup):
    // are these three lists, where they're there at all?
    const lists = (s) => ['found', 'hinted', 'bonus'].every((k) => !(k in s) || Array.isArray(s[k]));
    if (saved && (typeof saved !== 'object' || !lists(saved))) saved = null;
    // is this the place of a word that isn't in the list twice?
    const isWord = (wi, i, all) => Number.isInteger(wi) && !!level.words[wi] && all.indexOf(wi) === i;
    if (saved && !(saved.found || []).every(isWord)) saved = null;
    // (with every word in, there'd be nothing left to do that could win it)
    if (saved?.found?.length === level.words.length) saved = null;
    this.state = {
      found: [],
      hinted: [],
      bonus: [],
      hints: 0,
      freeHints: 0,
      elapsedMs: 0,
      clock: false, // the timer waits for the first word (or hint, or clue)
      // free hints found (bulbs, bonus points) and rockets found, bought and
      // used on this play (sent with the score, for Global Stats)
      freeHintsFound: 0,
      rocketsFound: 0,
      rocketsBought: 0,
      rocketsUsed: 0,
      megaRocketsUsed: 0, // among rocketsUsed: with the Mega Rockets perk on
      rocketsPending: [], // a replay: rockets whose words were found, paid when it's beaten
      ...saved,
      letters: level.letters,
    };
    // (counts and lists that may be missing or damaged in an older or hand-edited save)
    const counts = ['hints', 'freeHints', 'freeHintsFound', 'rocketsFound', 'rocketsBought'];
    for (const k of [...counts, 'rocketsUsed', 'megaRocketsUsed']) {
      if (!Number.isInteger(this.state[k]) || this.state[k] < 0) this.state[k] = 0;
    }
    if (!Number.isFinite(this.state.elapsedMs) || this.state.elapsedMs < 0) this.state.elapsedMs = 0;
    if (!Array.isArray(this.state.rocketsPending)) this.state.rocketsPending = [];
    const c = this.state.carry;
    if (c !== undefined && !(c && typeof c === 'object' && Number.isInteger(c.rockets) && c.rockets > 0)) {
      delete this.state.carry;
    }
    // Saves from before v0.3.2 have no clock flag: their timer had already run.
    if (saved && saved.clock === undefined) this.state.clock = saved.elapsedMs > 0;
    // When each word went in (Pace, below). A save from before these were
    // kept, or a damaged list, has words with no time: then none are kept for
    // this attempt (null), and it can't become the run later ones are paced by.
    const sp = this.state.splits;
    const timed = Array.isArray(sp) && sp.length === this.state.found.length && sp.every(Number.isFinite);
    if (!timed) this.state.splits = this.state.found.length ? null : [];
    this.done = false;

    // The fastest time here so far, for the Best-Time Pacer perk (paceNow):
    // { best: its time in ms, splits: when each of its words was found, or
    // null if that run was before those were kept }. null on a first play.
    const fastest = Scores.fastest(this.key);
    this.pace =
      fastest == null ? null : { best: fastest, splits: Pace.get(this.key, fastest, level.words.length) };
    this.pacer = undefined; // (what the stats row shows of it: nothing yet)
    this.pacerOn = Unlocks.perkOn('bestTimePacer'); // (looked at again each time the level comes back on screen)

    // Points per free hint: 10 until the player reaches level 15, then 25, on
    // any level; 25 on Daily Puzzles. A replay of a puzzle already won (which also shows no light
    // bulbs) pays half a point for longer bonus words instead (bonusPoints()).
    this.replay = Scores.forLevel(this.key).length > 0;
    this.pointsNeed = pointsPerFreeHint(levelReached(), !!level.daily);
    const settled = Wallet.settle(this.pointsNeed, Unlocks.hintsPerEarn());
    this.state.freeHintsFound += settled;

    $('play-level-label').textContent = level.daily
      ? dailyLabel(level.daily)
      : tr('common.levelN', { n: level.level });
    $('play-level-label').classList.toggle('challenge', !!level.challenge);
    if (level.challenge && !saved && !Scores.forLevel(this.key).length) {
      this.ui.toast(tr('play.challenge', { n: level.letters.length }));
    }
    $('win-overlay').hidden = true;
    $('bonus-overlay').hidden = true;
    $('preview').className = 'preview';

    // a fresh attempt at a level where rockets were used before: their letters
    // come back (each rocket counts as a hint again unless traded: settleCarry)
    const carried = RocketLetters.get(this.key, level); // (not from an older puzzle of this level)
    if (carried && !saved) {
      const squares = new Set(level.words.flatMap((w) => Board.cellsOf(w)));
      const back = carried.cells.filter((k) => squares.has(k) && !this.state.hinted.includes(k));
      if (back.length) {
        this.state.hinted.push(...back);
        // (`cells`: how many of the hinted squares came back, so they alone don't count as starting)
        this.state.carry = { rockets: carried.used, settled: false, cells: back.length };
      }
    }

    this.board.load(level);
    Trails.clear(); // (no piece of a swipe trail carries over to a new level)
    this.wheel.setLetters(level.letters);
    this.state.hinted.forEach((k) => this.board.show(k, 'hint', 0, false));
    this.state.found.forEach((wi) => this.board.showWord(wi, false));
    // light-bulb words (until their free hints have been collected)
    this.bulbs = this.pickBulbs();
    this.board.setBulbs(this.bulbs.map((b) => b.wi));
    // rockets on the board (until won)
    this.rockets = this.pickRockets();
    this.board.setRockets(this.rockets.map((rk) => rk.cell));
    // a level just put up: its stars are simply shown (and any star still falling from the last one goes)
    this.shownStars = null;
    document.querySelectorAll('.star-fall').forEach((g) => g.remove());
    this.updateStats();
    this.updateWallet();
    this.steps.begin(level);
    if (settled) this.ui.toast(tr('play.freeHintsEarned', { n: settled }));
    this.ui.onLevelChange?.(level);
    // rocket letters brought back: once the level is on screen, a star each or a trade
    if (this.state.carry && !this.state.carry.settled) {
      const session = this.session;
      setTimeout(() => {
        if (this.session === session && !this.done && !this.state.carry.settled)
          this.ui.onCarry?.(this.state.carry.rockets);
      }, 350);
    }

    // Word lists for this many letters. Gameplay doesn't wait for it; a bonus
    // word swiped before it finishes is checked once it arrives.
    Dictionary.ensure(level.letters.length);
  }

  /** True once the player has done anything on this level (word, bonus word or hint). */
  isStarted() {
    if (!this.level || this.done) return false;
    const st = this.state;
    // (letters rockets showed on an earlier attempt don't count: nothing would be lost)
    const carried = Number.isInteger(st.carry?.cells) ? st.carry.cells : 0;
    return st.found.length > 0 || st.bonus.length > 0 || st.hinted.length > carried;
  }

  /**
   * Start this level over: empty grid, fresh timer, hints and bonus words
   * reset. Bonus points and free hints already earned/spent stay as they are,
   * and letters that rockets showed come back (see start).
   */
  async restart() {
    if (!this.level) return;
    const { level, key } = this;
    clearInterval(this.tick);
    this.running = false; // stop without saving, so the old state isn't written back
    this.clearProgress();
    // free hints and rockets found, bought or used before the restart still count (they're kept or spent)
    const { freeHintsFound, rocketsFound, rocketsBought, rocketsUsed, megaRocketsUsed } = this.state;
    await this.start(level, key);
    this.state.freeHintsFound += freeHintsFound; // (plus any the restart settled)
    Object.assign(this.state, { rocketsFound, rocketsBought, rocketsUsed, megaRocketsUsed });
    if (this.state.freeHintsFound || rocketsFound || rocketsBought || rocketsUsed) this.save(); // (kept if they leave now)
    if (this.visible) this.resume();
  }

  /**
   * Let go of the level without saving it: other progress has just been put in
   * storage (a reset, an import, an online save loaded), and this attempt is
   * from before it. Leaving the page would save it into the new progress.
   */
  drop() {
    clearInterval(this.tick);
    this.running = false;
    this.session++; // (whatever was still on its way for this level has nowhere to go)
    this.level = null;
    this.steps.go(null);
  }

  /** Solved a moment ago, with the Level Complete card on its way? (another press of Enter isn't meant for the next level then) */
  get winning() {
    return this.done && this.cardShown !== this.session;
  }

  /** Is the play screen the one showing? (the timer only runs then) */
  get visible() {
    return document.querySelector('[data-screen="play"]').classList.contains('active');
  }

  /** Start the clock (first word swiped or typed, good or not, or first hint or clue). */
  startClock() {
    if (this.state.clock || this.done) return;
    this.state.clock = true;
    if (this.visible && !document.hidden) this.resume();
  }

  /** Run the timer (if the level's clock has started; otherwise just show 0:00). */
  resume() {
    if (!this.level || this.done || this.running || this.held) return;
    this.pacerOn = Unlocks.perkOn('bestTimePacer'); // (it may have been switched in Themes & Perks meanwhile)
    if (!this.state.clock) {
      this.updateTime(); // shows 0:00 until the first word
      return;
    }
    this.running = true;
    this.startedAt = performance.now();
    clearInterval(this.tick);
    this.tick = setInterval(() => this.updateTime(), 250);
    this.updateTime();
  }

  /**
   * Nudges: counts time on the level without a word landing on the board,
   * only while the player can play (the level on screen, nothing over it, no
   * swipe or typing under way). After CONFIG.NUDGE.SECONDS for the level's
   * letters, the wheel draws the start of a word not found yet (see nudge). Not
   * while the first steps show how to swipe: those keep their time here too.
   */
  idleTick() {
    const now = performance.now();
    const dt = Math.min(1000, now - (this.idleLast || now));
    this.idleLast = now;
    if (this.level && !this.done) {
      const covered = document.hidden || document.querySelector('.overlay:not([hidden])');
      const showingHow = this.steps.tick(dt, {
        shown: this.visible && !this.held && !covered,
        spelling: this.wheel.path.length > 0,
        left: this.words.filter((w, wi) => !this.state.found.includes(wi)),
      });
      if (showingHow) return;
    }
    const on = Settings.get('nudges') !== false;
    // a nudge is up: it stays until a word lands on the board, put away while
    // the player is off the level and drawn again when they're back
    if (this.nudging) {
      if (!on || !this.level || this.done) return this.clearNudge();
      if (!this.visible) return this.wheel.ghosting && this.wheel.cancelGhost();
      if (!this.wheel.ghosting) this.wheel.ghost(this.nudgedStart, { reduced: Motion.reduced });
      return;
    }
    if (!this.level || this.done || this.held || !this.visible || document.hidden || !on) return;
    if (document.querySelector('.overlay:not([hidden])')) return;
    if (this.wheel.path.length) return;
    this.idleMs += dt;
    const S = CONFIG.NUDGE.SECONDS;
    const n = this.level.letters.length;
    const wait =
      (S[n] ??
        S[
          Math.max(
            ...Object.keys(S)
              .map(Number)
              .filter((k) => k <= n)
          )
        ] ??
        60) * 1000;
    if (this.idleMs >= wait) {
      this.idleMs = 0;
      this.nudge();
    }
  }

  /**
   * Draw the start of a word not found yet on the wheel: up to
   * CONFIG.NUDGE.LETTERS letters, but never the whole word, and never letters
   * that spell another word still to find (one fewer instead: "lied" draws LI,
   * not LIE). Prefers a word whose start differs from the last nudge's, and at
   * least two letters. Free (not a hint). Returns whether it could be drawn.
   */
  nudge() {
    const left = this.words.filter((w, wi) => !this.state.found.includes(wi));
    if (!left.length) return false;
    const unfound = new Set(left);
    // the letters to draw for word w
    const start = (w) => {
      let n = Math.min(CONFIG.NUDGE.LETTERS, w.length - 1);
      while (n > 1 && unfound.has(w.slice(0, n))) n--;
      return w.slice(0, n);
    };
    const options = left.map((w) => ({ word: w, start: start(w) }));
    // best first: a new start of 2+ letters, then any 2+ letters, then anything
    const pool =
      [
        options.filter(
          (o) => o.start.length > 1 && o.start !== this.nudgedStart && o.word !== this.nudgedWord
        ),
        options.filter((o) => o.start.length > 1),
      ].find((p) => p.length) || options;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    this.nudgedWord = pick.word;
    this.nudgedStart = pick.start;
    this.nudging = this.wheel.ghost(pick.start, { reduced: Motion.reduced });
    return this.nudging;
  }

  /** The nudge is done with (a word on the board, a win, a new level, switched off). */
  clearNudge() {
    this.nudging = false;
    this.idleMs = 0;
    this.wheel.cancelGhost();
  }

  /**
   * Keep the timer stopped while something sits over the level (Help), even
   * through switching apps and back; letting go starts it again if the level
   * is on screen.
   */
  hold(on) {
    this.held = !!on;
    if (this.held) this.pause();
    else if (this.visible) this.resume();
  }

  /** Stop the timer and save (leaving the screen, the app going to the background, a pop-up). */
  pause() {
    if (!this.running) return;
    this.state.elapsedMs = this.elapsed();
    this.running = false;
    clearInterval(this.tick);
    this.save();
  }

  /** Time on the level so far (ms), counting the part since the timer last started. */
  elapsed() {
    return this.state.elapsedMs + (this.running ? performance.now() - this.startedAt : 0);
  }

  /** Write this.state into Store 'progress' under this.key (not once the level is won). */
  save() {
    if (!this.level || this.done) return;
    const all = Store.get('progress', {});
    all[this.key] = { ...this.state, elapsedMs: Math.round(this.elapsed()) };
    Store.set('progress', all);
  }

  /** Forget this level's saved progress (a restart, or the win). */
  clearProgress() {
    const all = Store.get('progress', {});
    delete all[this.key];
    Store.set('progress', all);
  }

  // ---------- display ----------

  /**
   * Lock bubbles in the stats row: one per word length that doesn't count here (`lengths`). Tapping
   * one says so in words.
   */
  renderLocks(lengths) {
    const box = $('stat-locks');
    box.innerHTML = '';
    for (const n of lengths) {
      const b = document.createElement('button');
      b.className = 'stat lock';
      b.title = tr('play.lengthLocked', { n });
      b.innerHTML =
        '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
      const num = document.createElement('b');
      num.textContent = n;
      b.appendChild(num);
      b.addEventListener('click', () => this.ui.toast(tr('play.lengthLocked', { n })));
      box.appendChild(b);
    }
    box.hidden = !lengths.length;
  }

  /** Stars the level would give right now (time and hints so far: config.js starsFor). */
  currentStars() {
    return starsFor(this.level, this.elapsed(), this.state.hints);
  }

  /**
   * The timer and stars in the stats row. Called every 250 ms while the clock
   * runs, so the seconds tick over on time, but the page is only touched when
   * what it shows changes: writing the same "1:05" four times a second made
   * the browser lay out and paint the row each time (and, with it, go over
   * every moving piece of the background).
   * When the stars go down (the time ran on, or a hint was paid for with
   * one), the lost ones fall away: dropStars.
   */
  updateTime() {
    const time = formatTime(this.elapsed());
    const clock = $('stat-time');
    if (clock.textContent !== time) clock.textContent = time;
    const stars = this.currentStars();
    const el = $('stat-stars');
    if (el.textContent !== String(stars)) el.textContent = stars;
    if (this.shownStars !== null && stars < this.shownStars) this.dropStars(this.shownStars - stars);
    this.shownStars = stars;
    this.updatePace();
  }

  /**
   * The Best-Time Pacer perk: how this attempt stands against the fastest
   * time on this level, or null when there's nothing to show (the perk is
   * off or not owned, or the level has never been finished).
   * Returns { kind, ms }:
   *   'target'  nothing to compare yet: ms is the time to beat
   *   'ahead' / 'behind' / 'even'  ms is by how much
   * With the fastest run's word times (this.pace.splits) it compares word for
   * word, the way a race clock does: the time this attempt found its latest
   * word against the time the fastest run had found as many. That lead is
   * kept only as long as the next word comes as quickly as it did in the
   * fastest run, so while this attempt takes longer over a word, the lead
   * shrinks second by second (and a deficit grows). Before the first word
   * there's no lead to show: only "behind", once the fastest run's first word
   * is overdue.
   * Without those times (a fastest run from before they were kept), it can
   * only say "behind", once the whole time to beat has passed.
   * Times are compared as the whole seconds the timer shows, so the pace
   * changes on the same tick as the timer and agrees with it.
   */
  paceNow() {
    const p = this.pace;
    if (!p || !this.pacerOn) return null;
    const target = { kind: 'target', ms: p.best };
    if (!this.state.clock) return target; // (the clock hasn't started)
    // (a time in ms as the whole seconds the timer would show for it)
    const sec = (ms) => Math.floor(ms / 1000);
    const now = sec(this.elapsed());
    const n = this.state.found.length;
    let late = null; // seconds behind the fastest run (under 0: ahead of it); null: nothing to say yet
    if (p.splits) {
      const mine = n > 0 ? this.state.splits?.[n - 1] : undefined;
      const next = p.splits[n]; // when the fastest run found one word more than this attempt has
      const overdue = next === undefined ? -Infinity : now - sec(next);
      if (mine !== undefined) late = Math.max(sec(mine) - sec(p.splits[n - 1]), overdue);
      else if (overdue > 0) late = overdue;
    } else if (now > sec(p.best)) {
      late = now - sec(p.best);
    }
    if (late === null) return target;
    return { kind: late < 0 ? 'ahead' : late > 0 ? 'behind' : 'even', ms: Math.abs(late) * 1000 };
  }

  /**
   * Show paceNow() beside the timer (#stat-pace, inside the timer's chip): a
   * flag and the time to beat, then "−0:07" (ahead) or "+0:04" (behind) in
   * its own colour. Like the timer, the page is only touched when what's
   * shown changes. this.pacer is what's showing ('' for nothing; undefined
   * for not drawn yet on this level).
   */
  updatePace() {
    const pace = this.paceNow();
    const sign = { target: '', ahead: '−', behind: '+', even: '' };
    // (minutes and seconds only, stopping at 99:59, so the chip can't grow
    // wide if a level is left open for hours: a tap gives the full time)
    const secs = pace ? Math.min(Math.floor(pace.ms / 1000), 5999) : 0;
    const text = pace
      ? `${sign[pace.kind]}${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`
      : '';
    const shown = pace ? `${pace.kind} ${text}` : '';
    if (shown === this.pacer) return;
    this.pacer = shown;
    const el = $('stat-pace');
    el.hidden = !pace;
    el.closest('.stat').classList.toggle('has-pace', !!pace); // (it can be tapped, to say the pace in words)
    if (!pace) return;
    el.dataset.kind = pace.kind;
    el.querySelector('b').textContent = text;
    const label = this.paceLabel(pace);
    el.title = label;
    el.setAttribute('aria-label', label);
  }

  /** A pace in words: "0:07 ahead of your best time". */
  paceLabel(pace) {
    return tr(`play.pace.${pace.kind}`, { time: formatTime(pace.ms) });
  }

  /**
   * `n` stars were just lost: the pill dips, and a ghost of the star falls
   * away from its star icon for each one, turning and fading as it goes, with
   * a short trail behind it. Stars lost together leave one after another, and
   * one lost while another is still falling just joins it: each is its own
   * piece, on its own path. Only moved and faded (css: .star-fall), so the
   * graphics chip does it, and each piece takes itself away when it's done.
   */
  dropStars(n) {
    const pill = $('stat-stars').closest('.stat');
    restart(pill, 'drop');
    if (Motion.reduced || !this.visible) return; // (Reduce motion: the number changes, and that's all)
    const row = pill.parentElement;
    const icon = pill.querySelector('svg').getBoundingClientRect();
    const box = row.getBoundingClientRect();
    // room to the right of the star before the window's edge (in landscape the pill sits right beside it)
    const room = window.innerWidth - icon.right - icon.width;
    for (let i = 0; i < Math.min(n, MAX_STAR_FALLS); i++) {
      let [dx, turn] = STAR_FALLS[this.starFalls++ % STAR_FALLS.length];
      if (dx > room) [dx, turn] = [-dx, -turn]; // it would drift off the screen: the other way instead
      const pieces = STAR_TRAIL.map((strength, k) => {
        const g = document.createElement('i');
        g.className = 'star-fall';
        g.style.cssText =
          `left:${icon.left - box.left}px;top:${icon.top - box.top}px;width:${icon.width}px;height:${icon.height}px;` +
          `--dx:${dx}px;--turn:${turn}deg;--o:${strength};animation-delay:${(i * 0.12 + k * 0.07).toFixed(2)}s`;
        row.appendChild(g);
        return g;
      });
      // the whole star goes at once, when its last piece is done (or cancelled: the play screen was left while it fell)
      const done = () => pieces.forEach((g) => g.remove());
      pieces.at(-1).addEventListener('animationend', done);
      pieces.at(-1).addEventListener('animationcancel', done);
    }
  }

  /** Hints and bonus-word counts in the stats row (and the time and stars). */
  updateStats() {
    $('stat-hints').textContent = this.state.hints;
    $('stat-bonus').textContent = this.state.bonus.length;
    $('bonus-badge').textContent = this.state.bonus.length;
    this.updateTime();
  }

  /** The wallet on the play screen: the bonus ring's fill, free hints and rockets on their buttons. */
  updateWallet() {
    const w = Wallet.get();
    const fill = Math.min(1, w.points / (this.pointsNeed || CONFIG.POINTS_PER_FREE_HINT));
    $('bonus-ring').style.strokeDasharray = `${fill * RING} ${RING}`;
    const badge = $('free-badge');
    badge.hidden = w.freeHints <= 0;
    badge.textContent = w.freeHints;
    $('btn-hint').classList.toggle('has-free', w.freeHints > 0);
    this.ui.onWallet?.(w); // (the store apps' Shop button: js/app.js)
    // rockets held (none: the button dims; it may offer to trade free hints for one)
    const rb = $('rocket-badge');
    rb.hidden = w.rockets <= 0;
    rb.textContent = w.rockets;
    $('btn-rocket').classList.toggle('out', w.rockets <= 0);
    this.updateRocketButton();
    $('btn-rocket').setAttribute(
      'aria-label',
      tr(Unlocks.perkOn('megaRockets') ? 'play.rocketLabelMega' : 'play.rocketLabel', { n: w.rockets })
    );
  }

  /** A little bump on a stats-row number that just changed. */
  bump(id) {
    restart($(id).closest('.stat'), 'bump');
  }

  /** The word being swiped, above the board (nothing: hide it, unless a result is still flashing). */
  preview(word) {
    const el = $('preview');
    if (word) {
      clearTimeout(this.previewTimer);
      this.holdPreview = false;
      if (el.textContent !== word || !el.classList.contains('show')) {
        el.textContent = word;
        el.className = 'preview show';
      }
    } else if (!this.holdPreview) {
      el.className = 'preview';
    }
  }

  /** Show a word's result above the board for a moment: `mood` is good, bonus, dupe or bad (CSS colours). */
  flashPreview(word, mood) {
    const el = $('preview');
    clearTimeout(this.previewTimer);
    this.holdPreview = true;
    el.textContent = word;
    el.className = 'preview show ' + mood;
    this.previewTimer = setTimeout(
      () => {
        this.holdPreview = false;
        el.className = 'preview';
        // still typing (keyboard)? bring back the letters picked so far
        this.preview(this.wheel.word());
      },
      mood === 'good' ? 420 : 650
    );
  }

  // ---------- play ----------

  /**
   * A word swiped or typed (the wheel's onSubmit). Too short or a locked
   * length: ignored or told. On the board: found. Else, if it's in the word
   * list (waiting for the list to load if it must), a bonus word: points
   * toward free hints the first time it's found on this level (BonusSeen).
   */
  async submit(raw) {
    if (this.done) return;
    const word = raw.toLowerCase();
    // Any attempt of 2+ letters starts the timer, even if it isn't a word.
    // (A single letter is just a tap.)
    if (word.length >= 2) this.startClock();
    if (word.length < this.minLen) {
      // Too short to be a word at all: ignore. A locked length: say so.
      if (word.length >= CONFIG.MIN_WORD_LENGTH) {
        this.flashPreview(raw, 'bad');
        this.ui.toast(tr('play.lengthLockedHere', { n: word.length }));
        buzz('bad');
        const locks = $('stat-locks');
        restart(locks, 'bump');
      }
      return;
    }

    const wi = this.words.indexOf(word);
    if (wi >= 0) {
      if (this.state.found.includes(wi)) {
        this.board.flashWord(wi);
        this.flashPreview(raw, 'dupe');
        Sound.play('repeat');
        return;
      }
      this.flashPreview(raw, 'good');
      Sound.play('word');
      buzz('word');
      this.markFound(wi);
      this.afterChange();
      return;
    }

    if (!Dictionary.has(word)) {
      if (Dictionary.ready(this.level.letters.length)) {
        this.flashPreview(raw, 'bad');
        Sound.play('invalid');
        buzz('bad');
        return;
      }
      const session = this.session;
      // big word lists still loading (ensure() also retries any that failed offline)
      await Dictionary.ensure(this.level.letters.length);
      if (session !== this.session || this.done) return;
      if (!Dictionary.has(word)) {
        this.flashPreview(raw, 'bad');
        Sound.play('invalid');
        buzz('bad');
        return;
      }
    }

    if (this.state.bonus.includes(word)) {
      this.flashPreview(raw, 'dupe');
      this.ui.toast(tr('play.alreadyFound'));
      Sound.play('repeat');
      return;
    }
    this.state.bonus.push(word);
    this.steps.found(false);
    this.flashPreview(raw, 'bonus');
    buzz('bonus');
    Found.add(word);
    Stats.bump('bonusFound');
    Sound.play('bonus');

    if (!BonusSeen.has(this.key, word)) {
      BonusSeen.add(this.key, word);
      const pts = bonusPoints(word, this.replay); // 1, ½ on a replay, ¼ with 3 letters
      const earned = Wallet.addPoint(this.pointsNeed, Unlocks.hintsPerEarn(), pts);
      this.state.freeHintsFound += earned;
      if (earned) {
        this.ui.toast(tr('play.freeHintsEarned', { n: earned }));
        restart($('btn-hint'), 'pop-big');
      } else {
        this.ui.toast(tr('play.bonusPlus', { pts: { 0.25: '¼', 0.5: '½' }[pts] ?? showPoints(pts) }));
      }
      restart($('btn-bonus'), 'pop-big');
    } else {
      this.ui.toast(tr('play.alreadyFound')); // found on an earlier play: no point again
    }
    this.updateStats();
    this.updateWallet();
    this.bump('stat-bonus');
    this.save();
  }

  /**
   * Put word `wi` on the board (found by the player, or completed by hints:
   * `byHint`), collecting its light bulb and rockets. `animate`: its letters
   * pop in. The caller then calls afterChange(), which may win the level.
   */
  markFound(wi, animate = true, byHint = false) {
    if (this.state.found.includes(wi)) return;
    this.state.found.push(wi);
    this.state.splits?.push(Math.round(this.elapsed())); // (when it went in: the pace of this run)
    this.idleMs = 0; // a word on the board: the nudge wait starts over
    // a word played onto the board clears a nudge (so does hints finishing the nudged word)
    if (!byHint || this.words[wi] === this.nudgedWord) this.clearNudge();
    if (!byHint) this.steps.found(true);
    this.board.showWord(wi, animate);
    const w = this.words[wi];
    Found.add(w);
    this.ui.onFound?.(w);
    Stats.bump('wordsFound');
    const bulb = this.bulbs.find((b) => b.wi === wi);
    if (bulb) this.collectBulb(bulb, byHint);
    for (const rk of this.rockets.filter((x) => x.wi === wi)) this.foundRocket(rk, byHint);
  }

  /**
   * Which squares carry a rocket (the same for everyone, from the level key):
   * per CONFIG.ROCKETS, a share of levels with this many letters on the wheel
   * get one on a word of that length. Never on a word's first square (where
   * light bulbs go), and a square no other word crosses where there is one.
   * On a first play, a rocket that's been won isn't shown again; on a replay
   * they're all shown, and paid out when the level is beaten.
   * Returns [{ cell, wi, id }].
   */
  pickRockets() {
    const { level, key } = this;
    const letters = level.letters.length;
    // a number from the level key and `salt` (the same on every device)
    const mix = (salt) => {
      let h = 2166136261; // FNV-1a, then mixed (so neighbouring levels don't follow a pattern)
      for (const ch of `${salt}:${key}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
      h ^= h >>> 16;
      h = Math.imul(h, 0x85ebca6b);
      h ^= h >>> 13;
      h = Math.imul(h, 0xc2b2ae35);
      h ^= h >>> 16;
      return h >>> 0;
    };
    const cells = level.words.map((w) => Board.cellsOf(w));
    const firsts = new Set(cells.map((c) => c[0]));
    const uses = new Map(); // how many words go through each square
    cells.flat().forEach((k) => uses.set(k, (uses.get(k) || 0) + 1));
    const rockets = [];
    for (const [len, pct, from, to] of CONFIG.ROCKETS) {
      if (letters < from || letters > to) continue;
      if (mix(`rocket${len}`) % 100 >= pct) continue;
      const words = level.words.map((w, wi) => wi).filter((wi) => level.words[wi].word.length === len);
      if (!words.length) continue;
      const wi = words[mix(`rocketword${len}`) % words.length];
      const free = cells[wi].filter((k) => !firsts.has(k) && !rockets.some((rk) => rk.cell === k));
      const alone = free.filter((k) => uses.get(k) === 1);
      const pool = alone.length ? alone : free;
      if (!pool.length) continue;
      rockets.push({ cell: pool[mix(`rocketcell${len}`) % pool.length], wi, id: `${key}#rocket${len}` });
    }
    if (this.replay) {
      // (resumed mid-replay: the ones already won stay; ones hints filled in are gone)
      const pending = this.state.rocketsPending;
      return rockets
        .filter((rk) => !this.state.found.includes(rk.wi) || pending.includes(rk.id))
        .map((rk) => ({ ...rk, won: pending.includes(rk.id) }));
    }
    return rockets.filter((rk) => !Bulbs.claimed(rk.id) && !this.state.found.includes(rk.wi));
  }

  /** A rocket's word was found: a rocket (on a replay, once the level's beaten), unless hints filled it in. */
  foundRocket(rk, byHint) {
    if (byHint) {
      this.rockets = this.rockets.filter((x) => x !== rk);
      this.board.setRockets(this.rockets.map((x) => x.cell));
      return;
    }
    if (this.replay) {
      rk.won = true; // paid out by win()
      if (!this.state.rocketsPending.includes(rk.id)) this.state.rocketsPending.push(rk.id);
      restart($('btn-rocket'), 'bump');
      this.ui.toast(tr('play.rocketPending'));
      return;
    }
    this.rockets = this.rockets.filter((x) => x !== rk);
    this.board.setRockets(this.rockets.map((x) => x.cell));
    Bulbs.claim(rk.id);
    const n = Boosts.rocketsPerWin(); // (2 during a double rockets event)
    Wallet.addRocket(n);
    this.state.rocketsFound++;
    Stats.bump('rocketsFound');
    this.updateWallet();
    restart($('btn-rocket'), 'bump');
    buzz('bonus');
    this.ui.toast(tr('play.rocketFound', { n }));
  }

  /**
   * Rocket letters brought back to a fresh attempt (start): each rocket counts
   * as a hint again (a star off), or, with `trade`, as a free hint for
   * CONFIG.ROCKET_CARRY_PRICE free hints each (no star). Asked once per attempt.
   */
  settleCarry(trade) {
    const c = this.state.carry;
    if (!c || c.settled || this.done) return;
    c.settled = true;
    if (trade && Wallet.spendFreeHints(CONFIG.ROCKET_CARRY_PRICE * c.rockets)) {
      c.traded = true;
      this.state.freeHints += c.rockets; // a hint on the leaderboard, but no star
      Stats.bump('freeHintsUsed', c.rockets);
    } else {
      this.state.hints += c.rockets;
      Stats.bump('hintsUsed', c.rockets);
      this.bump('stat-hints');
    }
    this.updateStats();
    this.updateTime();
    this.updateWallet();
    this.save();
  }

  /** A rocket was bought (js/app.js) during this play: counted with the score. */
  rocketBought() {
    this.state.rocketsBought++;
    Stats.bump('rocketsBought');
    this.updateWallet();
    this.save();
  }

  /**
   * Words a rocket could help: not found yet, and their first letter not
   * showing (a hint, another rocket or a crossing word may have shown it).
   * Returns [{ wi, first }].
   */
  rocketTargets() {
    const out = [];
    this.level.words.forEach((w, wi) => {
      const first = Board.cellsOf(w)[0];
      if (!this.state.found.includes(wi) && !this.board.isShown(first)) out.push({ wi, first });
    });
    return out;
  }

  /**
   * Why no rocket can be used here right now: a message for the player, or 'done' when there's no
   * level being played. null if one can.
   */
  rocketBlocked() {
    if (this.done || !this.level) return 'done';
    if (RocketLetters.get(this.key, this.level)?.mega) return tr('play.megaUsed');
    if (!this.rocketTargets().length) return tr('play.allFirstLetters');
    return null;
  }

  /** The Rocket button: dimmed while none are held or none can be used here. */
  updateRocketButton() {
    if (!this.level) return;
    $('btn-rocket').classList.toggle('blocked', !!this.rocketBlocked());
  }

  /**
   * Launch a rocket. The first one on a level shows the first letter of half
   * the level's words; once one has been used there, the next shows all the
   * ones left; a Mega Rocket shows them all at once (and is the last rocket
   * that level takes). Only words whose first letter isn't showing are picked,
   * at random. A rocket counts as a hint: one star, and a hint on the
   * leaderboard. Returns false if no rocket could be used (nothing left to
   * show, a Mega Rocket already used here, or none held).
   */
  launchRocket() {
    const blocked = this.rocketBlocked();
    if (blocked) {
      if (blocked !== 'done') this.ui.toast(blocked);
      return false;
    }
    const targets = this.rocketTargets();
    if (!Wallet.useRocket()) return false;
    this.idleMs = 0;
    const mega = Unlocks.perkOn('megaRockets');
    const before = !!RocketLetters.get(this.key, this.level);
    for (let i = targets.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [targets[i], targets[j]] = [targets[j], targets[i]];
    }
    // every one left, or words in random order until half the level's words
    // have their first letter (a square two words start on counts for both)
    const want = mega || before ? Infinity : Math.ceil(this.level.words.length / 2);
    const keys = [];
    let covered = 0;
    for (const t of targets) {
      if (covered >= want) break;
      if (keys.includes(t.first)) continue;
      keys.push(t.first);
      covered += targets.filter((x) => x.first === t.first).length;
    }
    RocketLetters.add(this.key, keys, mega, this.level);
    this.startClock(); // like a hint, it starts the clock
    this.state.hints++;
    this.state.rocketsUsed++;
    Stats.bump('hintsUsed');
    Stats.bump('rocketsUsed');
    if (mega) {
      this.state.megaRocketsUsed++;
      Stats.bump('megaRocketsUsed');
    }
    this.bump('stat-hints');
    keys.forEach((key, i) => {
      this.state.hinted.push(key);
      this.board.show(key, 'hint', 120 + i * 70);
    });
    this.updateWallet();
    restart($('btn-rocket'), 'spin');
    Sound.play('hint');
    buzz('hint');
    this.afterChange();
    return true;
  }

  /**
   * Which words carry a light bulb (the same for everyone, picked from the level key):
   *  - one in every puzzle with 6+ letters (CONFIG.BULB_MIN_LETTERS), and in 5-letter levels from
   *    level 15 on (BULB_5_FROM_LEVEL)
   *  - one more (a different word) in every puzzle with 9+ words (BULB2_MIN_WORDS)
   *  - with the Lucky Bulbs perk on, one more in half of all levels
   * Each pays out once, ever; collected ones aren't shown again, and a level that's already been
   * won shows none (all its words were found before).
   * Returns [{ wi: word index, id: what's stored once it's collected }].
   */
  pickBulbs() {
    const { level, key } = this;
    if (this.replay) return [];
    // Only words that are the sole word starting on their first square, so it's
    // clear which word a bulb belongs to (an across and a down word can share it).
    const starts = level.words.map((w) => Board.cellsOf(w)[0]);
    const choices = level.words
      .map((_, wi) => wi)
      .filter((wi) => starts.filter((k) => k === starts[wi]).length === 1);
    // A number worked out from the level's key and a `salt` (so the first
    // bulb, the second and the Lucky Bulbs one each get their own). The same
    // on every device: everyone finds a bulb on the same word.
    const hash = (salt) => {
      let h = 2166136261; // FNV-1a hash
      for (const ch of `${salt}:${key}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
      return h >>> 0;
    };
    const pick = (salt, from) => from[hash(salt) % from.length]; // one of `from`, the same for everyone
    const bulbs = [];
    const letters = level.letters.length;
    const bulbSized =
      letters >= CONFIG.BULB_MIN_LETTERS || (letters === 5 && (level.level ?? 0) >= CONFIG.BULB_5_FROM_LEVEL);
    if (bulbSized && choices.length) {
      bulbs.push({ wi: pick('bulb', choices), id: String(key) });
    }
    if (level.words.length >= CONFIG.BULB2_MIN_WORDS) {
      const rest = choices.filter((wi) => !bulbs.some((b) => b.wi === wi));
      if (rest.length) bulbs.push({ wi: pick('bulb2', rest), id: `${key}#2` });
    }
    // Lucky Bulbs perk: half of all levels (the same half every time) get one more
    // (the hash is mixed further first: on its own, its odd/even just
    // alternates level by level; this gives an even, patternless split)
    let h = hash('lucky');
    h ^= h >>> 16;
    h = Math.imul(h, 0x85ebca6b);
    h ^= h >>> 13;
    h = Math.imul(h, 0xc2b2ae35);
    h ^= h >>> 16;
    if (Unlocks.perkOn('luckyBulbs') && (h >>> 0) % 2 === 1) {
      const rest = choices.filter((wi) => !bulbs.some((b) => b.wi === wi));
      if (rest.length) bulbs.push({ wi: pick('bulb3', rest), id: `${key}#lucky` });
    }
    return bulbs.filter((b) => !Bulbs.claimed(b.id) && !this.state.found.includes(b.wi));
  }

  /**
   * A light-bulb word was found: a free hint (more with Double Hints or during an event), unless
   * hints filled it in.
   */
  collectBulb(bulb, byHint) {
    this.bulbs = this.bulbs.filter((b) => b !== bulb);
    this.board.setBulbs(this.bulbs.map((b) => b.wi));
    if (byHint) return; // revealed by hints: no reward (it comes back on a replay)
    Bulbs.claim(bulb.id);
    const got = Wallet.addFreeHint(Unlocks.hintsPerEarn());
    this.state.freeHintsFound += got;
    this.updateWallet();
    restart($('btn-hint'), 'bump');
    buzz('bonus');
    this.ui.toast(tr('play.bulb', { n: got }));
  }

  /** Words whose every letter is showing (via crossings or hints) count as found. */
  autoComplete() {
    this.level.words.forEach((w, wi) => {
      const cells = Board.cellsOf(w);
      if (!this.state.found.includes(wi) && cells.every((k) => this.board.isShown(k))) {
        // completed by other words' letters is fine; a hinted square means hints helped
        this.markFound(
          wi,
          true,
          cells.some((k) => this.state.hinted.includes(k))
        );
      }
    });
  }

  /**
   * After the board changes: words completed by hints count as found, counts
   * update, save, and win if every word is in.
   */
  afterChange() {
    this.autoComplete();
    this.updateStats();
    this.updateRocketButton();
    this.save();
    if (this.state.found.length === this.level.words.length) this.win();
  }

  /**
   * The Hint button: show one random hidden square of a word not found yet (a
   * free hint if there's one, else a star).
   * A hint that's about to cost a star can be asked about first: ui.onPaidHint
   * (the store apps: js/app.js askPaidHint) returns true if it has taken over,
   * and calls hint(true) if the player goes ahead (`asked`: don't ask again).
   */
  hint(asked = false) {
    if (this.done) return;
    // any hidden square of a word not found yet, at random (not first to last;
    // a square two words share is counted once, so every square has the same chance)
    const options = new Set();
    this.level.words.forEach((w, wi) => {
      if (this.state.found.includes(wi)) return;
      for (const k of Board.cellsOf(w)) if (!this.board.isShown(k)) options.add(k);
    });
    if (!options.size) return;
    // (no free hint left, and a star still to lose)
    const costsStar = Wallet.get().freeHints <= 0 && this.currentStars() > CONFIG.STARS.MIN;
    if (!asked && costsStar && this.ui.onPaidHint?.()) return;
    const key = [...options][Math.floor(Math.random() * options.size)];
    this.startClock(); // using a hint counts as starting to play

    this.idleMs = 0; // (a hint is doing something: the nudge wait starts over)
    if (Wallet.useFreeHint()) {
      this.state.freeHints++;
      Stats.bump('freeHintsUsed');
      this.ui.toast(tr('play.freeHintUsed'));
    } else {
      this.state.hints++;
      Stats.bump('hintsUsed');
      this.bump('stat-hints');
    }
    this.steps.hinted();
    this.state.hinted.push(key);
    this.board.show(key, 'hint');
    this.updateWallet();
    Sound.play('hint');
    buzz('hint');
    this.afterChange();
  }

  /**
   * A key pressed on the play screen. Letters pick from the wheel, Enter
   * submits, Backspace deletes, Escape clears, Space shuffles.
   * Returns true if the key was used.
   */
  handleKey(key) {
    if (this.done || !this.level) return false;
    if (/^[a-z]$/i.test(key)) {
      if (!this.wheel.typeLetter(key)) {
        // not on the wheel (or all used): little shake as feedback
        this.flashPreview(this.wheel.word() + key.toUpperCase(), 'bad');
        buzz('bad');
      }
      return true;
    }
    switch (key) {
      case 'Enter':
        this.wheel.submitTyped();
        return true;
      case 'Backspace':
        this.wheel.backspace();
        return true;
      case 'Escape':
        this.wheel.clearTyped();
        return true;
      case ' ':
        if (!this.wheel.typing) $('btn-shuffle').click();
        return true;
      default:
        return false;
    }
  }

  /**
   * The bonus words list (Bonus button): this play's bonus words, then (dimmed)
   * the ones found on an earlier play of this puzzle, which won't pay a point
   * again (a replay or a restart); the points toward the next free hint, and
   * Bonus Word Finder's count.
   */
  showBonus() {
    const list = $('bonus-list');
    list.innerHTML = '';
    if (!this.state.bonus.length) {
      list.innerHTML = `<p class="muted small">${tr('bonus.noneYet')}</p>`;
    }
    // add one word to the list as a chip; `before`: dimmed (found on an
    // earlier play, so it paid no point this time)
    const chip = (w, before) => {
      const c = document.createElement('span');
      c.className = before ? 'chip chip-before' : 'chip';
      c.textContent = w;
      list.appendChild(c);
    };
    for (const w of this.state.bonus.slice().sort()) chip(w, false);
    const before = BonusSeen.list(this.key)
      .filter((w) => !this.state.bonus.includes(w))
      .sort();
    if (before.length) {
      const h = document.createElement('p');
      h.className = 'bonus-before muted small';
      h.textContent = tr('bonus.foundBefore');
      list.appendChild(h);
      for (const w of before) chip(w, true);
    }
    const wal = Wallet.get();
    const per = this.pointsNeed;
    const need = per - wal.points;
    $('bonus-points-text').textContent =
      tr('bonus.points', { have: showPoints(wal.points), per, need: showPoints(need) }) +
      (wal.freeHints ? tr('bonus.saved', { n: wal.freeHints }) : '.') +
      tr('bonus.quarter') +
      (this.replay ? tr('bonus.replay') : '');
    $('bonus-overlay').hidden = false;
    // a "Bonus word +½" toast would sit over the list's title for seconds: the list says it all
    $('toast').classList.remove('show');
    this.showBonusLeft();
  }

  /**
   * Clean Sweep achievements: did `found` (the bonus words of the level just
   * won) take in a big enough share of all that this puzzle has
   * (CONFIG.SWEEP_SHARE)? Looked up while the win plays.
   */
  async checkSweep(found) {
    if (!found.length) return;
    const { letters } = this.level;
    const { words, minLen, session } = this; // (the player may have moved on before the lookup finishes)
    const all = await Dictionary.formable(letters, minLen);
    if (!Dictionary.ready(letters.length)) return; // word lists missing (offline): can't tell
    const bonus = all.filter((w) => !words.includes(w));
    const need = Math.ceil(bonus.length * CONFIG.SWEEP_SHARE);
    if (!bonus.length || bonus.filter((w) => found.includes(w)).length < need) return;
    Achievements.event('sweep');
    // Usually done before the win card, which announces it. If the card is
    // already up (a slow phone) or the player moved on, announce it now.
    if (this.cardShown === session || this.session !== session) this.ui.onAchievement?.();
  }

  /**
   * Bonus Word Finder perk: say in the bonus words list how many this level still hides (nothing
   * without the perk).
   */
  async showBonusLeft() {
    const box = $('bonus-left');
    box.hidden = !Unlocks.perkOn('bonusFinder');
    if (box.hidden) return;
    const { key, session } = this;
    if (this.bonusTotal?.key !== key) {
      box.textContent = tr('bonus.counting');
      const all = await Dictionary.formable(this.level.letters, this.minLen);
      if (session !== this.session) return;
      // word lists that didn't download (offline) would make the count too low
      if (!Dictionary.ready(this.level.letters.length)) {
        box.textContent = tr('bonus.cantCount');
        return;
      }
      this.bonusTotal = { key, words: all.filter((w) => !this.words.includes(w)) };
    }
    const total = this.bonusTotal.words.length;
    const left = this.bonusTotal.words.filter((w) => !this.state.bonus.includes(w)).length;
    box.textContent =
      total === 0 ? tr('bonus.noBonus') : left === 0 ? tr('bonus.allFound') : tr('bonus.left', { n: left });
  }

  /**
   * Every word is in: stop, save the score (Scores.add, which also sends it
   * to the leaderboard), pay a replay's rockets (some may be duds), bump
   * stats and achievements, forget the level's progress, and tell app.js
   * (onComplete at once, onWin for the card a moment later, after the
   * board's celebration).
   */
  win() {
    this.clearNudge();
    this.steps.go(null);
    this.pause();
    this.done = true;
    clearTimeout(this.previewTimer);
    const timeMs = Math.round(this.state.elapsedMs);
    // a replay pays out the rockets whose words were found on the way, but
    // each may turn out a dud (no rocket; the win card offers a repair)
    const earned = this.replay ? this.rockets.filter((rk) => rk.won).length : 0;
    let rocketDuds = 0;
    for (let i = 0; i < earned; i++) if (Math.random() < CONFIG.ROCKET_DUD_CHANCE) rocketDuds++;
    // each rocket that isn't a dud is worth 2 during a double rockets event
    const rocketsWon = (earned - rocketDuds) * Boosts.rocketsPerWin();
    const rockets = {
      freeHintsFound: this.state.freeHintsFound,
      rocketsFound: this.state.rocketsFound + earned, // duds were found too
      rocketsBought: this.state.rocketsBought,
      rocketsUsed: this.state.rocketsUsed,
      megaRocketsUsed: this.state.megaRocketsUsed,
    };
    const entry = {
      name: safeName(Store.get('playerName', '').slice(0, CONFIG.MAX_NAME)),
      timeMs,
      hints: this.state.hints,
      freeHints: this.state.freeHints,
      bonus: this.state.bonus.length,
      stars: starsFor(this.level, timeMs, this.state.hints),
      date: new Date().toISOString(),
      // free hints found and rockets on this play, if any (Global Stats)
      ...Object.fromEntries(Object.entries(rockets).filter(([, n]) => n > 0)),
    };
    const prevBest = Scores.bestStars(this.key);
    // the fastest time before this one: a faster run becomes the one later
    // attempts are paced by (if every word's time is known: this.state.splits)
    const prevFastest = Scores.fastest(this.key);
    if (this.state.splits?.length === this.words.length && (prevFastest === null || timeMs < prevFastest)) {
      Pace.set(this.key, timeMs, this.state.splits);
    }
    const rank = Scores.add(this.key, entry);
    if (rocketsWon) Wallet.addRocket(rocketsWon);
    if (earned) Stats.bump('rocketsFound', earned);
    Stats.bump('levelsCompleted');
    Stats.bump('playMs', timeMs);
    // achievements that depend on the puzzle itself (the rest come from the scores)
    const size = this.level.letters.length;
    if (entry.stars === CONFIG.STARS.MAX && size >= 8) Achievements.event('lightning');
    if (size >= 12 && !this.level.daily) Achievements.event('marathon');
    this.checkSweep([...this.state.bonus]);
    this.clearProgress();
    this.ui.onComplete?.(this.level, { entry, prevBest }); // unlock the next level right away
    Sound.play('win');
    buzz('win');
    // let the last word's pop finish, then ripple the grid, then show the card
    const { level, session } = this;
    setTimeout(() => this.session === session && this.board.celebrate(), 300);
    setTimeout(() => {
      // skip the card if the player already moved on (another level, or Restart)
      if (this.session !== session) return;
      this.cardShown = session;
      this.ui.onWin({ level, entry, rank, prevBest, prevFastest, rocketsWon, rocketDuds });
    }, 900);
  }
}
