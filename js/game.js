// One level of play: board, wheel, timer, hints, bonus words, saving progress.
import { minWordLengthForLevel, letterCountForLevel } from './config.js';
import { Store } from './storage.js';
import { Dictionary } from './dictionary.js';
import { Scores, formatTime } from './scores.js';
import { Board } from './board.js';
import { LetterWheel } from './wheel.js';
import { Sound } from './audio.js';

const $ = (id) => document.getElementById(id);

export class Game {
  constructor(ui) {
    this.ui = ui; // { toast(msg), onWin(result) }
    this.board = new Board($('board'), document.querySelector('.board-area'));
    this.wheel = new LetterWheel($('wheel'), {
      onChange: (w) => this.preview(w),
      onSubmit: (w) => this.submit(w),
      onLetter: (n) => Sound.play('letter', { pitch: n }),
    });
    this.level = null;
    this.running = false;
    this.tick = null;

    $('btn-shuffle').addEventListener('click', () => { this.wheel.shuffle(); Sound.play('shuffle'); });
    $('btn-hint').addEventListener('click', () => this.hint());
    $('btn-bonus').addEventListener('click', () => this.showBonus());
    $('btn-bonus-close').addEventListener('click', () => { $('bonus-overlay').hidden = true; });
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
    this.minLen = typeof level.level === 'number' ? minWordLengthForLevel(level.level) : 3;

    const saved = Store.get('progress', {})[this.key];
    this.state = saved || { found: [], hinted: [], bonus: [], hints: 0, elapsedMs: 0 };
    this.done = false;

    $('play-level-label').textContent = level.daily ? 'Daily puzzle' : `Level ${level.level}`;
    $('win-overlay').hidden = true;
    $('bonus-overlay').hidden = true;

    this.board.load(level);
    this.wheel.setLetters(level.letters);
    this.state.hinted.forEach((k) => this.board.show(k, 'hint'));
    this.state.found.forEach((wi) => this.board.showWord(wi, false));
    this.updateStats();

    // Word lists for this many letters (fast: only short lengths)
    await Dictionary.ensure(Math.max(level.letters.length, letterCountForLevel(level.level || 1)));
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

  updateTime() { $('stat-time').textContent = formatTime(this.elapsed()); }

  updateStats() {
    this.updateTime();
    $('stat-hints').textContent = this.state.hints;
    $('stat-bonus').textContent = this.state.bonus.length;
    $('bonus-badge').textContent = this.state.bonus.length;
  }

  bump(id) {
    const el = $(id).closest('.stat');
    el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
  }

  preview(word) {
    const el = $('preview');
    if (word) {
      clearTimeout(this.previewTimer);
      this.holdPreview = false;
      el.textContent = word;
      el.className = 'preview show';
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
    this.previewTimer = setTimeout(() => { this.holdPreview = false; el.className = 'preview'; }, 650);
  }

  // ---------- play ----------

  submit(raw) {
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
      this.markFound(wi);
      this.flashPreview(raw, 'good');
      Sound.play('word');
      this.afterChange();
      return;
    }

    if (Dictionary.has(word)) {
      if (this.state.bonus.includes(word)) {
        this.flashPreview(raw, 'dupe');
        this.ui.toast('Already found');
        Sound.play('repeat');
        return;
      }
      this.state.bonus.push(word);
      this.flashPreview(raw, 'bonus');
      this.ui.toast('Bonus word!');
      this.updateStats();
      this.bump('stat-bonus');
      Sound.play('bonus');
      this.save();
      return;
    }

    this.flashPreview(raw, 'bad');
    Sound.play('invalid');
  }

  markFound(wi, animate = true) {
    if (this.state.found.includes(wi)) return;
    this.state.found.push(wi);
    this.board.showWord(wi, animate);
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
    this.state.hinted.push(key);
    this.state.hints++;
    this.board.show(key, 'hint');
    this.bump('stat-hints');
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
    $('bonus-overlay').hidden = false;
  }

  win() {
    this.pause();
    this.done = true;
    clearTimeout(this.previewTimer);
    const entry = {
      name: Store.get('playerName') || 'Player',
      timeMs: Math.round(this.state.elapsedMs),
      hints: this.state.hints,
      bonus: this.state.bonus.length,
      date: new Date().toISOString(),
    };
    const rank = Scores.add(this.key, entry);
    this.clearProgress();
    Sound.play('win');
    setTimeout(() => this.ui.onWin({ level: this.level, entry, rank }), 700);
  }
}

