// The crossword grid above the wheel.
//
// Cells are keyed "row,col". A cell shared by an across and a down word has
// both word indexes in `words`. Empty grid positions are drawn as invisible
// "void" divs so the CSS grid keeps its shape.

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

  /** Show one cell. `how` is 'word' (found) or 'hint'. */
  show(key, how = 'word', delay = 0, animate = true) {
    const cell = this.cells.get(key);
    if (!cell) return;
    const wasShown = cell.shown;
    cell.shown = true;
    cell.el.textContent = cell.ch;
    if (how === 'word') {
      cell.el.classList.remove('hinted');
      cell.el.classList.add('filled');
    } else if (!cell.el.classList.contains('filled')) {
      cell.el.classList.add('hinted');
    }
    if (animate && (!wasShown || how === 'word')) {
      cell.el.style.animationDelay = delay + 'ms';
      // remove + reflow + add restarts the CSS animation if it already ran
      cell.el.classList.remove('pop');
      void cell.el.offsetWidth;
      cell.el.classList.add('pop');
    }
  }

  /** Put a light bulb on the first square of each of these words (and nowhere else). */
  setBulbs(list) {
    this.el.querySelectorAll('.cell.bulb').forEach((c) => c.classList.remove('bulb'));
    for (const wi of list) {
      const key = Board.cellsOf(this.level.words[wi])[0];
      this.cells.get(key)?.el.classList.add('bulb');
    }
  }

  /** Rockets: squares (keys) that carry one, drawn like the light bulbs. */
  setRockets(keys) {
    this.el.querySelectorAll('.cell.rocket').forEach((c) => c.classList.remove('rocket'));
    for (const key of keys) this.cells.get(key)?.el.classList.add('rocket');
  }

  /** Show word `wi`'s letters, one after another (45 ms apart) when animated. */
  showWord(wi, animate = true) {
    Board.cellsOf(this.level.words[wi]).forEach((key, i) => {
      // Which word found the square first (0-7, going round): the Prism theme
      // gives each word its own colour with it (css/themes-special.css).
      const el = this.cells.get(key)?.el;
      if (el && !el.dataset.w) el.dataset.w = wi % 8;
      this.show(key, 'word', i * 45, animate);
    });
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

  /** Wiggle a word that was already found (player swiped it again). */
  flashWord(wi) {
    Board.cellsOf(this.level.words[wi]).forEach((key, i) => {
      const el = this.cells.get(key).el;
      el.classList.remove('flash', 'pop');
      void el.offsetWidth;
      el.style.animationDelay = i * 40 + 'ms';
      el.classList.add('flash');
    });
  }

  /** Indexes of the words that run through a cell. */
  wordsAt(key) {
    return this.cells.get(key)?.words || [];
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
