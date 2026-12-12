// One level of play: board, wheel, timer, hints, bonus words, stars, saving progress.
import { CONFIG, minWordLengthForLevel, starsFor } from './config.js';
import { Store } from './storage.js';
import { Dictionary } from './dictionary.js';
import { Scores, formatTime } from './scores.js';
import { Board } from './board.js';
import { LetterWheel } from './wheel.js';
import { Sound } from './audio.js';
import { Wallet, BonusSeen, Found, Stats } from './progress.js';

const $ = (id) => document.getElementById(id);
const RING = 2 * Math.PI * 24; // bonus ring circumference (r=24)

function restart(el, cls) {
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}

export class Game {
  constructor(ui) {
    this.ui = ui; // { toast(msg), onWin(result), onLevelChange(level) }
    this.board = new Board($('board'), document.querySelector('.board-area'));
    this.wheel = new LetterWheel($('wheel'), {
      onChange: (w) => this.preview(w),
      onSubmit: (w) => this.submit(w),
      onLetter: (n) => Sound.play('letter', { pitch: n }),
    });
    this.level = null;
    this.running = false;
    this.tick = null;

    $('btn-shuffle').addEventListener('click', () => {
      this.wheel.shuffle();
      restart($('btn-shuffle'), 'spin');
      Stats.bump('shuffles');
      Sound.play('shuffle');
    });
    $('btn-hint').addEventListener('click', () => this.hint());
    $('btn-bonus').addEventListener('click', () => this.showBonus());
    $('btn-bonus-close').addEventListener('click', () => { $('bonus-overlay').hidden = true; });
    $('bonus-overlay').addEventListener('click', (e) => { if (e.target.id === 'bonus-overlay') $('bonus-overlay').hidden = true; });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.pause(); else if (this.visible) this.resume();
    });
    window.addEventListener('pagehide', () => this.save());
  }

  // ---------- lifecycle ----------

  /** level: a level object; key: progress/score key (level number or e.g. "daily-2026-12-12") */
  async start(level, key = level.level) {
    this.pause();
    this.level = level;
    this.key = String(key);
    this.words = level.words.map((w) => w.word.toLowerCase());
    this.minLen = typeof level.level === 'number' ? minWordLengthForLevel(level.level) : CONFIG.MIN_WORD_LENGTH;

    const saved = Store.get('progress', {})[this.key];
    this.state = { found: [], hinted: [], bonus: [], hints: 0, freeHints: 0, elapsedMs: 0, ...saved };
    this.done = false;

    $('play-level-label').textContent = level.daily ? 'Daily puzzle' : `Level ${level.level}`;
    $('win-overlay').hidden = true;
    $('bonus-overlay').hidden = true;
    $('preview').className = 'preview';

    this.board.load(level);
    this.wheel.setLetters(level.letters);
    this.state.hinted.forEach((k) => this.board.show(k, 'hint', 0, false));
    this.state.found.forEach((wi) => this.board.showWord(wi, false));
    this.updateStats();
    this.updateWallet();
    this.ui.onLevelChange?.(level);

    // Word lists for this many letters. Gameplay doesn't wait for it; a bonus
    // word swiped before it finishes is checked once it arrives.
    this.dictReady = Dictionary.ensure(level.letters.length);
  }

  get visible() { return document.querySelector('[data-screen="play"]').classList.contains('active'); }

  resume() {
    if (!this.level || this.done || this.running) return;
    this.running = true;
    this.startedAt = performance.now();
    clearInterval(this.tick);
    this.tick = setInterval(() => this.updateTime(), 250);
    this.updateTime();
  }

  pause() {
    if (!this.running) return;
    this.state.elapsedMs = this.elapsed();
    this.running = false;
    clearInterval(this.tick);
    this.save();
  }

  elapsed() {
    return this.state.elapsedMs + (this.running ? performance.now() - this.startedAt : 0);
  }

  save() {
    if (!this.level || this.done) return;
    const all = Store.get('progress', {});
    all[this.key] = { ...this.state, elapsedMs: Math.round(this.elapsed()) };
    Store.set('progress', all);
  }

  clearProgress() {
    const all = Store.get('progress', {});
    delete all[this.key];
    Store.set('progress', all);
  }

  // ---------- display ----------

  currentStars() { return starsFor(this.level, this.elapsed(), this.state.hints); }

  updateTime() {
    $('stat-time').textContent = formatTime(this.elapsed());
    const stars = String(this.currentStars());
    const el = $('stat-stars');
    if (el.textContent !== stars) {
      if (el.textContent !== '') restart(el.closest('.stat'), 'drop');
      el.textContent = stars;
    }
  }

  updateStats() {
    $('stat-hints').textContent = this.state.hints;
    $('stat-bonus').textContent = this.state.bonus.length;
    $('bonus-badge').textContent = this.state.bonus.length;
    $('stat-stars').textContent = '';
    this.updateTime();
  }

  updateWallet() {
    const w = Wallet.get();
    $('bonus-ring').style.strokeDasharray = `${(w.points / CONFIG.POINTS_PER_FREE_HINT) * RING} ${RING}`;
    const badge = $('free-badge');
    badge.hidden = w.freeHints <= 0;
    badge.textContent = w.freeHints;
    $('btn-hint').classList.toggle('has-free', w.freeHints > 0);
  }

  bump(id) { restart($(id).closest('.stat'), 'bump'); }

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

  flashPreview(word, mood) {
    const el = $('preview');
    clearTimeout(this.previewTimer);
    this.holdPreview = true;
    el.textContent = word;
    el.className = 'preview show ' + mood;
    this.previewTimer = setTimeout(() => { this.holdPreview = false; el.className = 'preview'; }, mood === 'good' ? 420 : 650);
  }

  // ---------- play ----------

  async submit(raw) {
    if (this.done) return;
    const word = raw.toLowerCase();
    if (word.length < this.minLen) return;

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
      this.markFound(wi);
      this.afterChange();
      return;
    }

    if (!Dictionary.has(word)) {
      if (Dictionary.ready(this.level.letters.length)) {
        this.flashPreview(raw, 'bad');
        Sound.play('invalid');
        return;
      }
      const level = this.level;
      await this.dictReady; // big word lists still loading
      if (level !== this.level || this.done) return;
      if (!Dictionary.has(word)) { this.flashPreview(raw, 'bad'); Sound.play('invalid'); return; }
    }

    if (this.state.bonus.includes(word)) {
      this.flashPreview(raw, 'dupe');
      this.ui.toast('Already found');
      Sound.play('repeat');
      return;
    }
    this.state.bonus.push(word);
    this.flashPreview(raw, 'bonus');
    Found.add(word);
    Stats.bump('bonusFound');
    Stats.word(word);
    Sound.play('bonus');

    if (!BonusSeen.has(this.key, word)) {
      BonusSeen.add(this.key, word);
      const earned = Wallet.addPoint();
      if (earned) {
        this.ui.toast('Free hint earned!');
        restart($('btn-hint'), 'pop-big');
      } else {
        this.ui.toast('Bonus word +1');
      }
      restart($('btn-bonus'), 'pop-big');
    } else {
      this.ui.toast('Bonus word');
    }
    this.updateStats();
    this.updateWallet();
    this.bump('stat-bonus');
    this.save();
  }

  markFound(wi, animate = true) {
    if (this.state.found.includes(wi)) return;
    this.state.found.push(wi);
    this.board.showWord(wi, animate);
    const w = this.words[wi];
    Found.add(w);
    Stats.bump('wordsFound');
    Stats.word(w);
  }

  /** Words whose every letter is showing (via crossings or hints) count as found. */
  autoComplete() {
    this.level.words.forEach((w, wi) => {
      if (!this.state.found.includes(wi) && Board.cellsOf(w).every((k) => this.board.isShown(k))) {
        this.markFound(wi);
      }
    });
  }

  afterChange() {
    this.autoComplete();
    this.updateStats();
    this.save();
    if (this.state.found.length === this.level.words.length) this.win();
  }

  hint() {
    if (this.done) return;
    const options = [];
    this.level.words.forEach((w, wi) => {
      if (this.state.found.includes(wi)) return;
      const next = Board.cellsOf(w).find((k) => !this.board.isShown(k));
      if (next) options.push(next);
    });
    if (!options.length) return;
    const key = options[Math.floor(Math.random() * options.length)];

    if (Wallet.useFreeHint()) {
      this.state.freeHints++;
      Stats.bump('freeHintsUsed');
      this.ui.toast('Free hint — no star lost');
    } else {
      this.state.hints++;
      Stats.bump('hintsUsed');
      this.bump('stat-hints');
    }
    this.state.hinted.push(key);
    this.board.show(key, 'hint');
    this.updateWallet();
    Sound.play('hint');
    this.afterChange();
  }

  showBonus() {
    const list = $('bonus-list');
    list.innerHTML = '';
    if (!this.state.bonus.length) {
      list.innerHTML = '<p class="muted small">None yet — any real word from these letters counts.</p>';
    }
    for (const w of this.state.bonus.slice().sort()) {
      const c = document.createElement('span');
      c.className = 'chip';
      c.textContent = w;
      list.appendChild(c);
    }
    const wal = Wallet.get();
    const need = CONFIG.POINTS_PER_FREE_HINT - wal.points;
    $('bonus-points-text').textContent =
      `${wal.points}/${CONFIG.POINTS_PER_FREE_HINT} points, ${need} more for a free hint` +
      (wal.freeHints ? ` (${wal.freeHints} saved).` : '.');
    $('bonus-overlay').hidden = false;
  }

  win() {
    this.pause();
    this.done = true;
    clearTimeout(this.previewTimer);
    const timeMs = Math.round(this.state.elapsedMs);
    const entry = {
      name: Store.get('playerName') || 'Player',
      timeMs,
      hints: this.state.hints,
      freeHints: this.state.freeHints,
      bonus: this.state.bonus.length,
      stars: starsFor(this.level, timeMs, this.state.hints),
      date: new Date().toISOString(),
    };
    const prevBest = Scores.bestStars(this.key);
    const rank = Scores.add(this.key, entry);
    Stats.bump('levelsCompleted');
    Stats.bump('playMs', timeMs);
    this.clearProgress();
    Sound.play('win');
    this.board.celebrate();
    setTimeout(() => this.ui.onWin({ level: this.level, entry, rank, prevBest }), 750);
  }
}
