// The circle of letters. Press a letter, drag across others, release to submit.
// Dragging back onto the previous letter un-selects the last one.

const SVG_NS = 'http://www.w3.org/2000/svg';

// Letter size (% of wheel) and ring radius (% of wheel) by letter count.
function geometry(n) {
  const size = n <= 4 ? 27 : n <= 5 ? 25 : n <= 6 ? 23 : n <= 7 ? 21 : n <= 8 ? 19 : n <= 10 ? 17 : 15;
  const radius = n <= 6 ? 31 : n <= 8 ? 33 : 35.5;
  return { size, radius };
}

export class LetterWheel {
  constructor(el, { onChange, onSubmit, onLetter } = {}) {
    this.el = el;
    this.onChange = onChange || (() => {});
    this.onSubmit = onSubmit || (() => {});
    this.onLetter = onLetter || (() => {});
    this.letters = [];
    this.order = [];      // display slot -> letter index
    this.positions = [];  // letter index -> {x, y} in %
    this.path = [];       // selected letter indexes
    this.pointer = null;  // current pointer {x, y} in %
    this.activeId = null;

    this.svg = document.createElementNS(SVG_NS, 'svg');
    this.svg.setAttribute('viewBox', '0 0 100 100');
    this.svg.classList.add('lines');
    this.line = document.createElementNS(SVG_NS, 'polyline');
    this.svg.appendChild(this.line);

    el.addEventListener('pointerdown', (e) => this.down(e));
    el.addEventListener('pointermove', (e) => this.move(e));
    el.addEventListener('pointerup', (e) => this.up(e));
    el.addEventListener('pointercancel', (e) => this.up(e, true));
    el.addEventListener('lostpointercapture', (e) => this.up(e));
  }

  setLetters(letters) {
    this.letters = [...letters.toUpperCase()];
    this.order = this.letters.map((_, i) => i);
    this.render();
  }

  shuffle() {
    if (this.path.length) return;
    const prev = this.order.join(',');
    for (let tries = 0; tries < 8 && this.order.join(',') === prev; tries++) {
      for (let i = this.order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [this.order[i], this.order[j]] = [this.order[j], this.order[i]];
      }
    }
    this.layout();
  }

  render() {
    this.el.innerHTML = '';
    this.el.appendChild(this.svg);
    const { size } = geometry(this.letters.length);
    this.nodes = this.letters.map((ch) => {
      const d = document.createElement('div');
      d.className = 'letter';
      d.textContent = ch;
      d.style.width = d.style.height = size + '%';
      d.style.fontSize = `calc(var(--wheel) * ${(size * 0.0068).toFixed(3)})`;
      this.el.appendChild(d);
      return d;
    });
    this.layout();
    this.reset();
  }

  layout() {
    const n = this.letters.length;
    const { radius } = geometry(n);
    this.order.forEach((letterIdx, slot) => {
      const a = -Math.PI / 2 + (slot / n) * Math.PI * 2;
      const pos = { x: 50 + radius * Math.cos(a), y: 50 + radius * Math.sin(a) };
      this.positions[letterIdx] = pos;
      const node = this.nodes[letterIdx];
      node.style.left = pos.x + '%';
      node.style.top = pos.y + '%';
    });
  }

  word() {
    return this.path.map((i) => this.letters[i]).join('');
  }

  // --- pointer handling ---
  toLocal(e) {
    const r = this.el.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
  }

  hit(p) {
    const { size } = geometry(this.letters.length);
    const reach = (size / 2) * 0.92;
    let best = -1, bestD = Infinity;
    this.positions.forEach((pos, i) => {
      const d = Math.hypot(pos.x - p.x, pos.y - p.y);
      if (d < reach && d < bestD) { best = i; bestD = d; }
    });
    return best;
  }

  down(e) {
    if (this.activeId !== null) return;
    const p = this.toLocal(e);
    const i = this.hit(p);
    if (i < 0) return;
    e.preventDefault();
    this.activeId = e.pointerId;
    try { this.el.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    this.pointer = p;
    this.add(i);
  }

  move(e) {
    if (e.pointerId !== this.activeId) return;
    const p = this.toLocal(e);
    this.pointer = p;
    const i = this.hit(p);
    if (i >= 0) {
      const last = this.path[this.path.length - 1];
      const prev = this.path[this.path.length - 2];
      if (i === prev) {
        this.path.pop();
        this.nodes[last].classList.remove('sel');
        this.onChange(this.word());
      } else if (!this.path.includes(i)) {
        this.add(i);
      }
    }
    this.draw();
  }

  up(e, cancelled = false) {
    if (e.pointerId !== this.activeId) return;
    this.activeId = null;
    const word = this.word();
    this.reset();
    if (!cancelled && word) this.onSubmit(word);
  }

  add(i) {
    this.path.push(i);
    this.nodes[i].classList.add('sel');
    this.onLetter(this.path.length);
    this.onChange(this.word());
    this.draw();
  }

  draw() {
    const pts = this.path.map((i) => this.positions[i]);
    if (this.pointer && this.activeId !== null) pts.push(this.pointer);
    this.line.setAttribute('points', pts.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' '));
  }

  reset() {
    this.path = [];
    this.pointer = null;
    this.nodes?.forEach((n) => n.classList.remove('sel'));
    this.line.setAttribute('points', '');
    this.onChange('');
  }
}
