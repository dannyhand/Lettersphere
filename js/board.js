// The crossword grid above the wheel.
//
// Cells are keyed "row,col". A cell shared by an across and a down word has
// both word indexes in `words`. Empty grid positions are drawn as invisible
// "void" divs so the CSS grid keeps its shape.

/**
 * Play a CSS animation class (`cls`) on some squares, from its start; the
 * classes in `others` come off first (another animation may still be on the
 * square). A class that's already on a square, because its animation ran
 * before, only plays again if it's taken off, the browser takes note of that,
 * and it's put back. Making the browser take note (a "reflow", asked for by
 * reading offsetWidth) is slow, so it happens once for the whole group and
 * only when a square needs it. It used to happen for every square: a nine
 * letter word cost nine of them, a pause that a slow phone showed.
 */
function replay(els, cls, others = []) {
  let again = false;
  for (const el of els) {
    if (el.classList.contains(cls)) again = true;
    el.classList.remove(cls, ...others);
  }
  if (again) void els[0].offsetWidth;
  for (const el of els) el.classList.add(cls);
}

export class Board {
  /** `el`: the #board grid; `area`: the space it has (it's sized to fit, again whenever that changes). */
  constructor(el, area) {
    this.el = el;
    this.area = area;
    this.cells = new Map(); // "r,c" -> { ch, el, words: [wordIndex], shown: bool }
    this.level = null;
    new ResizeObserver(() => this.fit()).observe(area);
  }

  /** Grid keys ("row,col") covered by a word placement, in letter order. */
  static cellsOf(w) {
    const out = [];
    for (let i = 0; i < w.word.length; i++) {
      const r = w.row + (w.dir === 'down' ? i : 0);
      const c = w.col + (w.dir === 'across' ? i : 0);
      out.push(`${r},${c}`);
    }
    return out;
  }

  /** Build the empty grid for a level. */
  load(level) {
    this.level = level;
    this.cells.clear();
    level.words.forEach((w, wi) => {
      Board.cellsOf(w).forEach((key, i) => {
        const cell = this.cells.get(key) || { ch: w.word[i], words: [], shown: false };
        cell.words.push(wi);
        this.cells.set(key, cell);
      });
    });

    this.el.innerHTML = '';
    this.el.style.gridTemplateColumns = `repeat(${level.cols}, var(--cell))`;
    this.el.style.gridTemplateRows = `repeat(${level.rows}, var(--cell))`;
    for (let r = 0; r < level.rows; r++) {
      for (let c = 0; c < level.cols; c++) {
        const d = document.createElement('div');
        const cell = this.cells.get(`${r},${c}`);
        d.className = cell ? 'cell' : 'cell void';
        if (cell) {
          cell.el = d;
          d.dataset.key = `${r},${c}`; // lets a tap find its cell
        }
        this.el.appendChild(d);
      }
    }
    this.fit();
  }

  /**
   * Size cells to fill the space above the wheel. With `cols` cells and
   * `cols - 1` gaps of 0.12 cell each, the grid is cols + (cols-1)*0.12 cells
   * wide; same for rows. Capped at 64px so small grids don't look huge.
   */
  fit() {
    if (!this.level) return;
    const { rows, cols } = this.level;
    const w = this.area.clientWidth - 28;
    const h = this.area.clientHeight - 16;
    if (w <= 0 || h <= 0) return;
    const size = Math.floor(Math.min(w / (cols + (cols - 1) * 0.12), h / (rows + (rows - 1) * 0.12), 64));
    this.el.style.setProperty('--cell', size + 'px');
    this.el.style.setProperty('--gap', Math.max(2, Math.round(size * 0.12)) + 'px');
  }

  /**
   * Put a cell's letter in it, as a found word's ('word') or a hint's
   * ('hint': outlined, unless a word already filled it). Returns the cell's
   * element if its "pop" animation should play (a square shown for the first
   * time, or a found word's), else null. The callers start the animation.
   */
  fill(key, how) {
    const cell = this.cells.get(key);
    if (!cell) return null;
    const wasShown = cell.shown;
    cell.shown = true;
    cell.el.textContent = cell.ch;
    if (how === 'word') {
      cell.el.classList.remove('hinted');
      cell.el.classList.add('filled');
    } else if (!cell.el.classList.contains('filled')) {
      cell.el.classList.add('hinted');
    }
    return !wasShown || how === 'word' ? cell.el : null;
  }

  /**
   * Show one cell. `how` is 'word' (found) or 'hint'; its letter pops in
   * after `delay` ms, or just appears if `animate` is false.
   */
  show(key, how = 'word', delay = 0, animate = true) {
    const el = this.fill(key, how);
    if (!el || !animate) return;
    el.style.animationDelay = delay + 'ms';
    replay([el], 'pop', ['flash']);
  }

  /** Put a light bulb on the first square of each of these words (and nowhere else). */
  setBulbs(list) {
    this.el.querySelectorAll('.cell.bulb').forEach((c) => c.classList.remove('bulb'));
    for (const wi of list) {
      const key = Board.cellsOf(this.level.words[wi])[0];
      this.cells.get(key)?.el.classList.add('bulb');
    }
  }

  /** Put a rocket on these squares (keys), and nowhere else. They're drawn like the light bulbs. */
  setRockets(keys) {
    this.el.querySelectorAll('.cell.rocket').forEach((c) => c.classList.remove('rocket'));
    for (const key of keys) this.cells.get(key)?.el.classList.add('rocket');
  }

  /** Show word `wi`'s letters: one after another (45 ms apart), or with `animate` false all at once. */
  showWord(wi, animate = true) {
    const pops = []; // the squares to animate, started together (see replay)
    Board.cellsOf(this.level.words[wi]).forEach((key, i) => {
      // Which word found the square first (0-7, going round): the Prism theme
      // gives each word its own colour with it (css/themes-special.css).
      const el = this.cells.get(key)?.el;
      if (el && !el.dataset.w) el.dataset.w = wi % 8;
      if (!this.fill(key, 'word') || !animate) return;
      el.style.animationDelay = i * 45 + 'ms';
      pops.push(el);
    });
    // (a square that wiggled earlier still has "flash" on it, which would keep "pop" from playing)
    if (pops.length) replay(pops, 'pop', ['flash']);
  }

  /** Show every word at once (solutions page). */
  showAll() {
    this.level.words.forEach((_, wi) => this.showWord(wi, false));
  }

  /** Level-complete ripple, top-left to bottom-right. */
  celebrate() {
    const cells = [...this.cells];
    for (const [, cell] of cells) cell.el.classList.remove('pop', 'flash', 'wave');
    void this.el.offsetWidth; // one reflow for the whole grid, then restart
    for (const [key, cell] of cells) {
      const [r, c] = key.split(',').map(Number);
      cell.el.style.animationDelay = (r + c) * 35 + 'ms'; // diagonal ripple
      cell.el.classList.add('wave');
    }
  }

  /** Wiggle a word that was already found (player swiped it again), 40 ms a letter. */
  flashWord(wi) {
    const els = Board.cellsOf(this.level.words[wi]).map((key) => this.cells.get(key).el);
    els.forEach((el, i) => (el.style.animationDelay = i * 40 + 'ms'));
    replay(els, 'flash', ['pop']);
  }

  /** Indexes of the words that run through a cell. */
  wordsAt(key) {
    return this.cells.get(key)?.words || [];
  }

  /** Copies of word `wi`'s squares as they look now, side by side in its clue's popup. */
  copies(wi) {
    return Board.cellsOf(this.level.words[wi]).map((key) => {
      // a square's copy: without the animation it may be in the middle of, and without its key, so
      // that nothing takes it for the board's own
      const copy = this.cells.get(key).el.cloneNode(true);
      copy.classList.remove('pop', 'flash', 'wave', 'glow');
      copy.removeAttribute('style'); // (an animation's delay)
      delete copy.dataset.key;
      return copy;
    });
  }

  /** Softly highlight words (definition popup); clearGlow() removes it. */
  glow(wordIndexes) {
    this.clearGlow();
    for (const wi of wordIndexes) {
      for (const key of Board.cellsOf(this.level.words[wi])) this.cells.get(key)?.el.classList.add('glow');
    }
  }

  /** Stop every square's glow (the definitions popup has closed). */
  clearGlow() {
    this.el.querySelectorAll('.cell.glow').forEach((el) => el.classList.remove('glow'));
  }

  /** Is square `key` ("r,c") showing its letter (found, or shown by a hint or rocket)? */
  isShown(key) {
    return !!this.cells.get(key)?.shown;
  }
}
