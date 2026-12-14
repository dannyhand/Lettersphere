// The circle of letters. Press a letter, drag across others, release to submit.
// Dragging back onto the previous letter un-selects the last one.
//
// Coordinates: everything inside the wheel is measured in percent of the
// wheel's size (0-100 on both axes), so the layout scales with the screen and
// the SVG line uses the same numbers via viewBox="0 0 100 100".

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
    this.order = []; // display slot -> letter index
    this.positions = []; // letter index -> {x, y} in %
    this.path = []; // selected letter indexes, in swipe order
    this.pointer = null; // current pointer {x, y} in %
    this.activeId = null; // pointerId of the finger/mouse doing the swipe
    this.rect = null; // wheel's screen rectangle, measured once per swipe
    this.frame = 0; // pending requestAnimationFrame for the line

    this.svg = document.createElementNS(SVG_NS, 'svg');
    this.svg.setAttribute('viewBox', '0 0 100 100');
    this.svg.classList.add('lines');
    this.line = document.createElementNS(SVG_NS, 'polyline');
    this.svg.appendChild(this.line);

    el.addEventListener('pointerdown', (e) => this.down(e));
    el.addEventListener('pointermove', (e) => this.move(e));
    el.addEventListener('pointerup', (e) => this.up(e));
    el.addEventListener('pointercancel', (e) => this.up(e, true));
    // Fires after pointerup too; up() ignores it once the swipe has ended.
    el.addEventListener('lostpointercapture', (e) => this.up(e));
  }

  /** Show a new set of letters in the order given (the level file's order). */
  setLetters(letters) {
    this.activeId = null; // drop any swipe that was in progress
    this.letters = [...letters.toUpperCase()];
    this.order = this.letters.map((_, i) => i);
    this.positions = []; // must be cleared: the last level may have had more letters
    this.render();
  }

  /** Rearrange the letters randomly (local to this player only). */
  shuffle() {
    if (this.path.length) return;
    const prev = this.order.join(',');
    // a few tries so the letters visibly move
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
    this.el.dataset.n = this.letters.length; // (Big letters grow less on crowded wheels)
    this.el.appendChild(this.svg);
    const { size } = geometry(this.letters.length);
    this.nodes = this.letters.map((ch) => {
      const d = document.createElement('div');
      d.className = 'letter';
      d.textContent = ch;
      d.style.width = d.style.height = size + '%';
      // --letter-scale: Options → Big letters (css/style.css)
      d.style.fontSize = `calc(var(--wheel) * ${(size * 0.0068).toFixed(3)} * var(--letter-scale, 1))`;
      this.el.appendChild(d);
      return d;
    });
    this.layout();
    this.reset();
  }

  /** Place letters evenly around the ring, first slot at 12 o'clock. */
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

  // ---------- pointer handling ----------

  toLocal(e) {
    const r = this.rect || this.el.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
  }

  /** Index of the letter under point p, or -1. The hit circle is a bit smaller than the letter. */
  hit(p) {
    const { size } = geometry(this.letters.length);
    const reach = (size / 2) * 0.92;
    let best = -1;
    let bestD = Infinity;
    this.positions.forEach((pos, i) => {
      const d = Math.hypot(pos.x - p.x, pos.y - p.y);
      if (d < reach && d < bestD) {
        best = i;
        bestD = d;
      }
    });
    return best;
  }

  down(e) {
    if (this.activeId !== null) return; // ignore a second finger
    this.rect = this.el.getBoundingClientRect();
    const p = this.toLocal(e);
    const i = this.hit(p);
    if (i < 0) return;
    e.preventDefault();
    if (this.path.length) this.reset(); // letters typed on a keyboard: the swipe starts fresh
    this.activeId = e.pointerId;
    try {
      // keep receiving moves even if the finger leaves the wheel
      this.el.setPointerCapture(e.pointerId);
    } catch {
      /* not supported — moves inside the wheel still work */
    }
    this.pointer = p;
    this.add(i);
  }

  move(e) {
    if (e.pointerId !== this.activeId) return;
    // Browsers batch fast movement into one event; the coalesced events hold
    // every sample, so quick swipes don't miss letters.
    const events = e.getCoalescedEvents?.() || [];
    for (const ev of events.length ? events : [e]) this.track(this.toLocal(ev));
    this.queueDraw();
  }

  /** Follow the pointer from its last spot to p, checking letters along the way. */
  track(p) {
    const from = this.pointer || p;
    // step every ~3% of the wheel so a fast flick can't jump over a letter
    const steps = Math.max(1, Math.ceil(Math.hypot(p.x - from.x, p.y - from.y) / 3));
    for (let s = 1; s <= steps; s++) {
      const q = { x: from.x + ((p.x - from.x) * s) / steps, y: from.y + ((p.y - from.y) * s) / steps };
      this.visit(this.hit(q));
    }
    this.pointer = p;
  }

  /** Pointer is over letter i: add it, or step back if it's the one before the last. */
  visit(i) {
    if (i < 0) return;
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

  up(e, cancelled = false) {
    if (e.pointerId !== this.activeId) return;
    this.activeId = null;
    this.rect = null;
    const word = this.word();
    this.reset();
    if (!cancelled && word) this.onSubmit(word);
  }

  add(i) {
    this.path.push(i);
    this.nodes[i].classList.add('sel');
    this.onLetter(this.path.length);
    this.onChange(this.word());
    this.queueDraw();
  }

  // ---------- keyboard typing ----------
  // Typing picks letters off the wheel just like a swipe: each key selects the
  // next unused matching letter (going round the wheel in display order), the
  // line is drawn between them, Backspace removes the last one, Enter submits.

  /** Select a typed letter. Returns false if the wheel has no unused one. */
  typeLetter(ch) {
    if (this.activeId !== null) return true; // a swipe is in progress
    const up = ch.toUpperCase();
    const slot = this.order.find((i) => this.letters[i] === up && !this.path.includes(i));
    if (slot === undefined) return false;
    this.add(slot);
    return true;
  }

  backspace() {
    if (this.activeId !== null || !this.path.length) return;
    const last = this.path.pop();
    this.nodes[last].classList.remove('sel');
    this.onChange(this.word());
    this.queueDraw();
  }

  /** Submit what was typed (Enter). */
  submitTyped() {
    if (this.activeId !== null) return;
    const word = this.word();
    this.reset();
    if (word) this.onSubmit(word);
  }

  clearTyped() {
    if (this.activeId === null) this.reset();
  }

  get typing() {
    return this.activeId === null && this.path.length > 0;
  }

  /** Redraw the line at most once per screen frame. */
  queueDraw() {
    if (this.frame) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.draw();
    });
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
    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.line.setAttribute('points', '');
    this.onChange('');
  }
}
