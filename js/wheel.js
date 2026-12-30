// The circle of letters. Press a letter, drag across others, release to submit.
// Dragging back onto the previous letter un-selects the last one.
//
// Coordinates: everything inside the wheel is measured in percent of the
// wheel's size (0-100 on both axes), so the layout scales with the screen and
// the SVG line uses the same numbers via viewBox="0 0 100 100".
//
// Letters are known by their index in `letters` (the level's order, which
// never changes); Shuffle only changes `order`, which slot round the ring
// each letter sits in. js/game.js makes one wheel and gets the word through
// the callbacks: onChange(word so far), onSubmit(word), onLetter(how many).
// Two more say where the swipe is, for the Swipe Trails perk (js/trails.js):
// onPick(spot, the letter's radius) as a letter is picked, onMove(spot) as
// the finger moves (both in the wheel's percent); its
// pieces are drawn on this.trail, a layer between the line and the letters.
// Pointer events cover touch, mouse and pen alike. A keyboard's letters and a
// controller's stick pick letters too, further down.

const SVG_NS = 'http://www.w3.org/2000/svg';

/** Letter size (% of wheel) and ring radius (% of wheel) for `n` letters: more letters, smaller and further out. */
function geometry(n) {
  const size = n <= 4 ? 27 : n <= 5 ? 25 : n <= 6 ? 23 : n <= 7 ? 21 : n <= 8 ? 19 : n <= 10 ? 17 : 15;
  const radius = n <= 6 ? 31 : n <= 8 ? 33 : 35.5;
  return { size, radius };
}

/** Places in the wheel ([{ x, y }, ...]) as an SVG line's corners: "50.00,19.00 74.24,32.67". */
const asPoints = (places) => places.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ');

// The light round the line is a picture this many pixels across, stretched over the wheel (drawGlow).
const GLOW = 200;

// A hand with one finger out, its tip at (22, 7): it shows a new player how to swipe.
const FINGER =
  '<svg viewBox="0 0 62 74" aria-hidden="true">' +
  '<path d="M16 9a6 6 0 0 1 12 0v21.5a5.5 5.5 0 0 1 11 .5v2a5.3 5.3 0 0 1 10.6 1v2.5a5 5 0 0 1 10 .5V50c0 13-8 21-20 21h-5c-8 0-13-3-17-9L5.2 44.5c-2.6-4 2.4-8.6 5.9-5.3L16 44z"/>' +
  '<path class="folds" d="M28 31v10M39 34v8M49.6 37v6"/></svg>';

export class LetterWheel {
  /** `el`: the #wheel element (emptied and filled here). The callbacks are described at the top. */
  constructor(el, { onChange, onSubmit, onLetter, onPick, onMove } = {}) {
    this.el = el;
    this.onChange = onChange || (() => {});
    this.onSubmit = onSubmit || (() => {});
    this.onLetter = onLetter || (() => {});
    this.onPick = onPick || (() => {});
    this.onMove = onMove || (() => {});
    this.letters = [];
    this.order = []; // display slot -> letter index
    this.positions = []; // letter index -> {x, y} in %
    this.path = []; // selected letter indexes, in swipe order
    this.pointer = null; // current pointer {x, y} in %
    this.loose = null; // where a controller's stick points, {x, y} in % (null: nowhere)
    this.activeId = null; // pointerId of the finger/mouse doing the swipe
    this.rect = null; // wheel's screen rectangle, measured once per swipe
    this.frame = 0; // pending requestAnimationFrame for the line

    this.svg = document.createElementNS(SVG_NS, 'svg');
    this.svg.setAttribute('viewBox', '0 0 100 100');
    this.svg.classList.add('lines');
    this.line = document.createElementNS(SVG_NS, 'polyline');
    // a nudge's see-through line (ghost), under the player's own
    this.ghostLine = document.createElementNS(SVG_NS, 'polyline');
    this.ghostLine.classList.add('ghost');
    this.ghostLayer = document.createElementNS(SVG_NS, 'g');
    this.ghostLayer.classList.add('ghost-layer');
    this.ghostLayer.appendChild(this.ghostLine);
    this.svg.append(this.ghostLayer, this.line);
    this.ghostPhase = 'off'; // draw, hold (all drawn) or off (fading, or the pause between)
    this.ghostRefresh = null; // redraws a finished line where the letters now are (after Shuffle)
    this.ghostReturn = 0; // timer: the 3 s fade back in after a touch
    this.ghostSeq = 0; // every nudge drawn gets a new number...
    this.ghostRun = 0; // ...and this is the one being drawn now (0: none)
    this.finger = null; // the finger that draws it, while it shows how to swipe
    // The light round the line, on the Neon themes and with Neon Everywhere: a
    // canvas under it (css: .glow-layer).
    this.glow = document.createElement('canvas');
    this.glow.className = 'glow-layer';
    this.glow.width = this.glow.height = GLOW;
    this.light = null; // its colour and size, read from the styles as a line starts (false: no light)
    // Swipe Trails' layer: a canvas over the wheel that js/trails.js draws its
    // pieces on (css: .trail-layer).
    this.trail = document.createElement('canvas');
    this.trail.className = 'trail-layer';

    el.addEventListener('pointerdown', (e) => this.down(e));
    el.addEventListener('pointermove', (e) => this.move(e));
    el.addEventListener('pointerup', (e) => this.up(e));
    el.addEventListener('pointercancel', (e) => this.up(e, true));
    // Fires after pointerup too; up() ignores it once the swipe has ended.
    el.addEventListener('lostpointercapture', (e) => this.up(e));
    // A finger held still on a letter isn't asking for the browser's own menu
    // (a Windows tablet opens one, which would cut the swipe short).
    el.addEventListener('contextmenu', (e) => this.activeId !== null && e.preventDefault());
  }

  /** Show a new set of letters in the order given (the level file's order). */
  setLetters(letters) {
    this.cancelGhost();
    this.activeId = null; // drop any swipe that was in progress
    this.loose = null;
    this.letters = [...letters.toUpperCase()];
    this.order = this.letters.map((_, i) => i);
    this.positions = []; // must be cleared: the last level may have had more letters
    this.render();
  }

  /**
   * Rearrange the letters randomly (local to this player only). Letters picked
   * with the keyboard stay picked, wherever they go. Returns false during a
   * swipe, when nothing moves.
   */
  shuffle() {
    if (this.activeId !== null) return false;
    const prev = this.order.join(',');
    // a few tries so the letters visibly move
    for (let tries = 0; tries < 8 && this.order.join(',') === prev; tries++) {
      for (let i = this.order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [this.order[i], this.order[j]] = [this.order[j], this.order[i]];
      }
    }
    this.layout();
    this.queueDraw(); // (the line through the letters picked follows them)
    return true;
  }

  /** Build the letter elements (and the SVG for the lines) for `letters`, sized for how many there are. */
  render() {
    this.el.innerHTML = '';
    this.el.dataset.n = this.letters.length; // (Big letters grow less on crowded wheels)
    this.el.append(this.glow, this.svg, this.trail);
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
    if (this.ghostPhase === 'hold') this.ghostRefresh?.(); // a nudge's line follows the letters
  }

  /** The word picked so far (capitals). */
  word() {
    return this.path.map((i) => this.letters[i]).join('');
  }

  // ---------- pointer handling ----------

  /** A pointer event's spot in the wheel's % coordinates. */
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

  /** A press: starts a swipe if it's on a letter (and hides a nudge while the wheel is in use). */
  down(e) {
    if (this.activeId !== null) return; // ignore a second finger
    if (e.button) return; // (a right click, say: only the main button, a finger or a pen swipes)
    this.rect = this.el.getBoundingClientRect();
    const p = this.toLocal(e);
    const i = this.hit(p);
    if (i < 0) return;
    e.preventDefault();
    this.dimGhost(true);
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

  /** The swipe moving: letters passed over are picked (or the last one dropped, going back). */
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
    this.onMove(p);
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

  /** The swipe ends: the word is submitted (not if the browser cancelled it, e.g. a system gesture). */
  up(e, cancelled = false) {
    if (e.pointerId !== this.activeId) return;
    this.activeId = null;
    this.rect = null;
    const word = this.word();
    this.reset();
    if (!cancelled && word) this.onSubmit(word);
    this.dimGhost(false); // (a board word clears the nudge first: then this does nothing)
  }

  /** Pick letter i: highlighted, the line extended, and the game told. */
  add(i) {
    this.path.push(i);
    this.nodes[i].classList.add('sel');
    this.onPick(this.positions[i], geometry(this.letters.length).size / 2);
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
    this.dimGhost(true);
    this.add(slot);
    return true;
  }

  /** Drop the last typed letter (Backspace). */
  backspace() {
    if (this.activeId !== null || !this.path.length) return;
    const last = this.path.pop();
    this.nodes[last].classList.remove('sel');
    this.onChange(this.word());
    this.queueDraw();
    if (!this.path.length) this.dimGhost(false);
  }

  /** Submit what was typed (Enter). */
  submitTyped() {
    if (this.activeId !== null) return;
    const word = this.word();
    this.reset();
    if (word) this.onSubmit(word);
    this.dimGhost(false);
  }

  /** Drop every typed letter (Escape). */
  clearTyped() {
    if (this.activeId !== null) return;
    this.reset();
    this.dimGhost(false);
  }

  /** Letters picked with the keyboard or a stick and not yet submitted? (Space then does nothing instead of shuffling) */
  get typing() {
    return this.activeId === null && this.path.length > 0;
  }

  // ---------- a controller's stick ----------
  // (js/controller.js) A stick pushed toward a letter picks it. From there it's
  // like a typed one: the word is entered, or taken back, in the same way.

  /**
   * The stick points at a place round the ring (0: the letter at the top):
   * pick the letter there, or drop the last one, going back to the one before.
   */
  reach(slot) {
    if (this.activeId !== null) return; // a swipe is in progress
    this.dimGhost(true);
    this.visit(this.order[slot]);
    this.queueDraw();
  }

  /**
   * The line's loose end, where the stick points: from -1 to 1 across and
   * down, with the letters at 1. Null: the line ends at its last letter.
   */
  point(spot) {
    if (!spot && !this.loose) return;
    const { radius } = geometry(this.letters.length);
    const was = this.loose;
    this.loose = spot && { x: 50 + spot.x * radius, y: 50 + spot.y * radius };
    if (!this.path.length || this.activeId !== null) return;
    this.queueDraw();
    if (spot && was && Math.hypot(this.loose.x - was.x, this.loose.y - was.y) > 0.5) this.onMove(this.loose);
  }

  /** Redraw the line at most once per screen frame. */
  queueDraw() {
    if (this.frame) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.draw();
    });
  }

  /** The player's line: through each picked letter, then to the finger while swiping (or to where a stick points). */
  draw() {
    const pts = this.path.map((i) => this.positions[i]);
    const end = this.activeId !== null ? this.pointer : this.loose;
    if (end && pts.length) pts.push(end);
    this.drawLine(pts);
  }

  /** Put the player's line, and the light round it, through `places` ([{ x, y }, ...]; none for no line). */
  drawLine(places) {
    this.line.setAttribute('points', asPoints(places));
    this.drawGlow(places);
  }

  /**
   * The light round the line, on the Neon themes and with Neon Everywhere: the same line, but wide
   * and blurred. It's one stroke, so its light is as even where the line turns or crosses itself.
   * Blurring a picture as small as this canvas takes next to no time, and stretched over the wheel
   * something so soft looks no different.
   */
  drawGlow(places) {
    if (places.length < 2) {
      if (this.light) this.glow.getContext('2d').clearRect(0, 0, GLOW, GLOW);
      this.light = null;
      return;
    }
    const unit = GLOW / 100; // pixels in one hundredth of the wheel
    if (this.light === null) {
      const css = getComputedStyle(this.glow);
      this.light = css.display !== 'none' && {
        colour: css.color,
        wide: css.getPropertyValue('--wide') * unit,
        soft: css.getPropertyValue('--soft') * unit,
      };
    }
    if (!this.light) return;
    const pen = this.glow.getContext('2d');
    pen.clearRect(0, 0, GLOW, GLOW);
    // Not every browser can blur a stroke, but they can all blur its shadow. So
    // the stroke is drawn off the canvas, further to the left than a finger gets
    // to the right of the wheel, and only its shadow falls on it.
    const away = 40 * GLOW;
    pen.lineCap = pen.lineJoin = 'round';
    pen.lineWidth = this.light.wide;
    pen.shadowColor = this.light.colour;
    pen.shadowBlur = 2 * this.light.soft; // (what a canvas calls a blur of 2 is a filter's 1)
    pen.shadowOffsetX = away;
    pen.beginPath();
    for (const { x, y } of places) pen.lineTo(x * unit - away, y * unit);
    pen.stroke();
  }

  // ---------- nudges ----------
  // When the player is stuck (js/game.js), the start of a word is drawn on the
  // wheel as a see-through line, letter by letter; it stays a moment, fades,
  // and after 5 s with nothing shown it's drawn again, over and over, until
  // the game clears it (a word on the board). While the wheel is touched or
  // letters are typed it's hidden completely, and it fades back in over 3 s.

  /**
   * Draw `letters` (e.g. "PLAN") as a nudge, again and again. Returns false if the wheel can't
   * spell them. `reduced`: less motion, so the line is just there instead of being drawn. `finger`:
   * a finger draws it, slower and brighter, to show how to swipe (js/first-steps.js).
   */
  ghost(letters, { reduced = false, finger = false } = {}) {
    this.cancelGhost();
    const picks = [];
    for (const ch of letters.toUpperCase()) {
      const i = this.order.find((j) => this.letters[j] === ch && !picks.includes(j));
      if (i === undefined) return false;
      picks.push(i);
    }
    const run = ++this.ghostSeq;
    this.ghostRun = run;
    const STEP = finger ? 650 : 450; // ms from one letter to the next
    const HOLD = finger && !reduced ? 700 : 1300; // ms the whole drawing stays before fading
    const FADE = 600; // (css: .ghost-out)
    const PAUSE = finger && !reduced ? 1200 : 5000; // ms with nothing shown before it's drawn again
    if (finger) {
      this.finger = document.createElement('i');
      this.finger.className = 'finger';
      this.finger.innerHTML = FINGER;
      this.el.append(this.finger);
      this.el.classList.add('showing-how');
    }
    // put the finger's tip on this spot of the wheel (sized with the wheel, so it stays there if the window changes)
    const point = ({ x, y }) => {
      if (!finger) return;
      this.finger.style.transform = `translate(calc(var(--wheel) * ${(x / 100).toFixed(4)}), calc(var(--wheel) * ${(y / 100).toFixed(4)}))`;
    };
    // is this nudge still the one being drawn? (cancelGhost or a newer one stops it)
    const live = () => run === this.ghostRun;
    // a pause of ms milliseconds, to await
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    // light the first n of the picked letters, and no others
    const mark = (n) =>
      this.nodes.forEach((node, i) => node.classList.toggle('ghost', picks.slice(0, n).includes(i)));
    // set the ghost line's corners to these wheel positions ([{ x, y }, ...])
    const points = (places) => this.ghostLine.setAttribute('points', asPoints(places));
    // the whole line, through every picked letter (also how a finished line is
    // redrawn where the letters now are, after Shuffle: ghostRefresh)
    const whole = () => {
      points(picks.map((i) => this.positions[i]));
      point(this.positions[picks.at(-1)]);
    };
    // (after Shuffle: draw a finished line again, where its letters are now)
    this.ghostRefresh = () => live() && whole();
    // the line grows from letter to letter (all at once with reduced motion)
    const draw = () =>
      // (done once the last letter is reached, or it's been stopped)
      new Promise((done) => {
        this.svg.classList.remove('ghost-out');
        this.el.classList.remove('ghost-out');
        this.ghostPhase = 'draw';
        this.finger?.classList.add('down');
        if (reduced || picks.length < 2) {
          mark(picks.length);
          whole();
          return done();
        }
        const total = STEP * (picks.length - 1);
        let start = null;
        mark(1);
        points([this.positions[picks[0]]]);
        // one animation frame of the line growing (`now`: the frame's time)
        const frame = (now) => {
          if (!live()) return done();
          // Timed from the first frame's own clock: on some phones a frame's
          // time is a little before performance.now() when it was asked for,
          // which made the progress negative and stopped the drawing.
          if (start === null) start = now;
          const t = Math.min(1, Math.max(0, (now - start) / total));
          const at = t * (picks.length - 1); // how far along, in letters
          const k = Math.min(Math.floor(at), picks.length - 1);
          const pts = picks.slice(0, k + 1).map((i) => this.positions[i]);
          if (k < picks.length - 1) {
            const a = this.positions[picks[k]];
            const b = this.positions[picks[k + 1]];
            let f = at - k;
            if (finger) f = f * f * (3 - 2 * f); // (a finger slows down at each letter)
            pts.push({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f });
          }
          mark(k + 1);
          points(pts);
          point(pts.at(-1));
          if (t < 1) requestAnimationFrame(frame);
          else done();
        };
        requestAnimationFrame(frame);
      });
    // round and round until it's stopped: drawn, held, faded out, and a pause
    (async () => {
      while (live()) {
        if (finger && !reduced) {
          // it comes to the first letter, and a moment later it's down on it
          point(this.positions[picks[0]]);
          this.finger.classList.add('here');
          await wait(550);
          if (!live()) return;
        }
        await draw();
        if (!live()) return;
        this.finger?.classList.add('here');
        this.ghostPhase = 'hold';
        await wait(HOLD);
        if (!live()) return;
        this.finger?.classList.remove('here', 'down');
        this.ghostPhase = 'off';
        this.svg.classList.add('ghost-out');
        this.el.classList.add('ghost-out');
        await wait(FADE);
        if (!live()) return;
        this.clearLines();
        await wait(PAUSE);
      }
    })();
    return true;
  }

  /** Is a nudge being shown (drawn, waiting or hidden by a touch)? */
  get ghosting() {
    return this.ghostRun !== 0;
  }

  /**
   * Hide the nudge while the player touches the wheel or types (true); show
   * it again, fading in over 3 s, when they stop (false).
   */
  dimGhost(on) {
    clearTimeout(this.ghostReturn);
    if (on) {
      this.el.classList.remove('ghost-return');
      this.el.classList.add('ghost-dim');
      return;
    }
    if (!this.el.classList.contains('ghost-dim')) return;
    this.el.classList.remove('ghost-dim');
    this.el.classList.add('ghost-return'); // (css: the 3 s fade in)
    this.ghostReturn = setTimeout(() => this.el.classList.remove('ghost-return'), 3000);
  }

  /** Take the nudge away (a word on the board, a new level, leaving it...). */
  cancelGhost() {
    clearTimeout(this.ghostReturn);
    this.el.classList.remove('ghost-dim', 'ghost-return');
    this.ghostPhase = 'off';
    this.ghostRefresh = null;
    this.finger?.remove();
    this.finger = null;
    this.el.classList.remove('showing-how');
    if (!this.ghostRun) return;
    this.ghostRun = 0; // the drawing sees it's no longer live and stops
    this.clearLines();
  }

  /** Take the nudge's line and letter highlights off (between its repeats, and when it's cancelled). */
  clearLines() {
    this.ghostLine.setAttribute('points', '');
    this.nodes?.forEach((n) => n.classList.remove('ghost'));
    this.svg.classList.remove('ghost-out');
    this.el.classList.remove('ghost-out');
  }

  /** Nothing picked: no highlights, no line, the preview emptied. */
  reset() {
    this.path = [];
    this.pointer = null;
    this.nodes?.forEach((n) => n.classList.remove('sel'));
    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.drawLine([]);
    this.onChange('');
  }
}
