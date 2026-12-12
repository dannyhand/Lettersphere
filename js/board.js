// The crossword grid above the wheel.

export class Board {
  constructor(el, area) {
    this.el = el;
    this.area = area;
    this.cells = new Map(); // "r,c" -> { ch, el, words: [wordIndex], shown: bool }
    this.level = null;
    new ResizeObserver(() => this.fit()).observe(area);
  }

  static cellsOf(w) {
    const out = [];
    for (let i = 0; i < w.word.length; i++) {
      const r = w.row + (w.dir === 'down' ? i : 0);
      const c = w.col + (w.dir === 'across' ? i : 0);
      out.push(`${r},${c}`);
    }
    return out;
  }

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
        if (cell) cell.el = d;
        this.el.appendChild(d);
      }
    }
    this.fit();
  }

  fit() {
    if (!this.level) return;
    const { rows, cols } = this.level;
    const w = this.area.clientWidth - 28;
    const h = this.area.clientHeight - 16;
    if (w <= 0 || h <= 0) return;
    // gap is 12% of a cell
    const size = Math.floor(Math.min(w / (cols + (cols - 1) * 0.12), h / (rows + (rows - 1) * 0.12), 58));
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
      cell.el.classList.remove('pop');
      void cell.el.offsetWidth;
      cell.el.classList.add('pop');
    }
  }

  showWord(wi, animate = true) {
    Board.cellsOf(this.level.words[wi]).forEach((key, i) => this.show(key, 'word', i * 45, animate));
  }

  /** Show every word at once (solutions page). */
  showAll() {
    this.level.words.forEach((_, wi) => this.showWord(wi, false));
  }

  /** Level-complete ripple, top-left to bottom-right. */
  celebrate() {
    for (const [key, cell] of this.cells) {
      const [r, c] = key.split(',').map(Number);
      cell.el.classList.remove('pop', 'flash', 'wave');
      void cell.el.offsetWidth;
      cell.el.style.animationDelay = (r + c) * 35 + 'ms';
      cell.el.classList.add('wave');
    }
  }

  flashWord(wi) {
    Board.cellsOf(this.level.words[wi]).forEach((key, i) => {
      const el = this.cells.get(key).el;
      el.classList.remove('flash', 'pop');
      void el.offsetWidth;
      el.style.animationDelay = i * 40 + 'ms';
      el.classList.add('flash');
    });
  }

  isShown(key) { return !!this.cells.get(key)?.shown; }
}
