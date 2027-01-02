// What make-gallery-theme.mjs puts in the .js of a theme whose scene is painted by a script on a
// small canvas (its recipe has a part @@painted): Castle and Treasure, whose scenes are 3D, and those
// in pixel art. THEME stands for the theme's id. The recipe gives SHOWS, what there is to show, by
// name:
//   paint(w, h, place)   gives the pictures it needs, w by h dots ({ w, h, dots }, and anything else that
//                     belongs to one), one after another; a worker runs this, so it can't use the page
//                     (left out: it needs none). place: what it fills, { W, H, dot }, in px: how wide and how
//                     high that is, and how big a dot is
//   play(w, h, pics)  returns draw(ctx, t, win): draws it on a canvas for the time t (seconds); win:
//                     how far its win has got (null: none is playing)
// `wholeScene` and `turning` below make the usual two kinds of 3D ones. They're left out, with the 3D
// code they need, for a theme whose SHOWS uses neither. `bare` is for pixel art: a picture with nothing
// on it, for something by itself. It's left out as well where it isn't used.
//
// The rest of this file is copied as it is, from the line below on.
// ----------------
// ---------------- showing them ----------------
// Every picture here is painted by the code above, a few hundred dots across at most, and shown
// big. That's done once, in a worker (a thread of its own, running this same file), so the page
// never waits for it. An element of this file's own, <THEME-view>, then plays it for as long as it's
// on a page: a dozen times a second it puts together the pictures that were painted, and draws
// smoke, sparks and the like dot by dot. It rests while it's out of sight.

/** The HTML for something in SHOWS, `w` x `h` px, each of its dots `dot` px big. */
function view(what, w, h, dot) {
  const [across, down] = [Math.ceil(w / dot), Math.ceil(h / dot)];
  return `<THEME-view data-shows="${what}" data-across="${across}" data-down="${down}" data-place="${fx(w)} ${fx(h)} ${dot}" style="left:${fx((w - across * dot) / 2)}px;width:${across * dot}px;height:${down * dot}px"></THEME-view>`;
}
/** One thing from the scene, `size` px across. */
const model = (what, size) => box(size, size, view(what, size, size, clamp(Math.round(size / 90), 2, 6)));
/** Something that fills a box of `w` x `h` px. */
const filling = (what, w, h) => box(w, h, view(what, w, h, clamp(Math.round(h / LINES), 2, 8)), 'THEME-cut');

/** A painted picture, as a canvas. */
const canvasOf = ({ w, h, dots }) => sketch(w, h, (ctx) => ctx.putImageData(new ImageData(dots, w, h), 0, 0));

// ---- only for 3D ----
/**
 * For SHOWS: a whole scene. kind: its name for layout(); playing: how it's played (see "how each
 * scene is played" above); more(h): the other pictures it's played with, if any.
 */
function wholeScene(kind, playing, more = () => []) {
  return {
    /** What never moves, every frame of what does, and the others. */
    *paint(w, h) {
      const { scene, cam, parts } = layout(kind, w, h);
      const still = new Shapes();
      scene.draw(still, cam);
      const base = paint(still, cam, scene.light, blank(w, h));
      yield base;
      for (const p of parts)
        for (let k = 0; k < p.n; k++) {
          const s = new Shapes();
          p.part.draw(s, k);
          yield paint(s, cam, scene.light, blank(p.w, p.h), p.part.free ? null : base, p.x, p.y);
        }
      yield* more(h);
    },
    /** Puts the frames on one sheet, and plays them. */
    play(w, h, pics) {
      const plan = layout(kind, w, h);
      let i = 1;
      const sheet = sketch(plan.sheet.w, plan.sheet.h, (ctx) => {
        for (const p of plan.parts)
          for (let k = 0; k < p.n; k++) {
            const { dots, w: pw, h: ph } = pics[i++];
            ctx.putImageData(new ImageData(dots, pw, ph), ...frameAt(p, k));
          }
      });
      const still = canvasOf(pics[0]);
      const others = pics.slice(i).map(canvasOf);
      return sceneDrawer(w, h, plan, playing(w, h, plan, [still, sheet, ...others]), still, sheet);
    },
  };
}

const TURNS = 64; // pictures of something as it turns all the way round
const AROUND = 9; // seconds that takes
/**
 * For SHOWS: a thing that turns slowly all the way round. look: [the height of its middle, how far it
 * reaches from there]; draw(s, k): draws it about (0, 0, 0), on picture k of the 64; over(ctx, spot,
 * t, h, win): what's drawn over it dot by dot (left out: nothing), where spot(point) says where a
 * point of it is.
 */
function turning([up, reach], light, draw, over) {
  /** How it's looked at: from in front, a little above. */
  const look = (w, h) =>
    camera({ eye: [0, up + reach * 2.4, -reach * 5.5], at: [0, up, 0], tall: 0.175 }, w, h);
  return {
    /** Its pictures. */
    *paint(w, h) {
      for (let k = 0; k < TURNS; k++) {
        const s = new Shapes();
        s.push(0, 0, 0, { turn: (k / TURNS) * TAU });
        draw(s, k);
        s.pop();
        yield paint(s, look(w, h), light, blank(w, h));
      }
    },
    /** Shows them one after another (all on one canvas, 8 to a row). */
    play(w, h, pics) {
      const sheet = sketch(w * 8, (h * TURNS) / 8, (ctx) =>
        pics.forEach(({ dots }, k) => ctx.putImageData(new ImageData(dots, w, h), (k % 8) * w, (k >> 3) * h))
      );
      const cam = look(w, h);
      return (ctx, t, win) => {
        const k = Math.floor((t / AROUND) * TURNS) % TURNS;
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(sheet, (k % 8) * w, (k >> 3) * h, w, h, 0, 0, w, h);
        const [c, n] = [Math.cos((k / TURNS) * TAU), Math.sin((k / TURNS) * TAU)];
        over?.(ctx, ([x, y, z]) => cam.spot([x * c + z * n, y, z * c - x * n]), t, h, win);
      };
    },
  };
}

// ---- (to here) ----
// ---- only for things by themselves ----
/**
 * A picture w by h dots for something by itself: only what's put on it is seen, and the nearest is in front (z). begin(base)
 * wipes it, and puts on what's there from the start, if anything is (the dots of a picture: red, green, blue, alpha).
 */
function bare(w, h) {
  const paper = new ImageData(w, h);
  const { data } = paper;
  const near = new Float32Array(w * h);
  return {
    w,
    h,
    dots: data,
    /** Start with this. */
    begin(base) {
      if (base) data.set(base);
      else data.fill(0);
      near.fill(1e9);
    },
    /** Paint a dot, see-through if a is less than 1. */
    put(i, j, z, colour, a = 1) {
      if (i < 0 || j < 0 || i >= w || j >= h || a <= 0) return;
      const n = j * w + i;
      if (z > near[n]) return;
      if (a >= 1) near[n] = z;
      const there = data[n * 4 + 3] / 255;
      const all = there + (1 - there) * Math.min(1, a);
      for (let c = 0; c < 3; c++)
        data[n * 4 + c] = there ? data[n * 4 + c] + ((colour[c] - data[n * 4 + c]) * a) / all : colour[c];
      data[n * 4 + 3] = all * 255;
    },
    /** Put it on the canvas. */
    show: (ctx) => ctx.putImageData(paper, 0, 0),
  };
}
// ---- (to here, too) ----
const waiting = new Map(); // what's to be painted: its number -> { what, w, h, place, done }
let asked = 0; // how many things have been, so far
let busy = 0; // the number of the one that's being painted
let worker = null; // the thread that paints them, while there are any
let alone = false; // has it failed? Then they're painted on the page, a picture at a time
let idle = 0; // the timer that ends it

/** Have the pictures of something in SHOWS painted, w by h dots, and given to done(pics). Returns a function that calls it off. */
function havePainted(what, w, h, place, done) {
  if (!SHOWS[what].paint) {
    done([]);
    return () => {}; // (there's nothing to call off)
  }
  const n = ++asked;
  waiting.set(n, { what, w, h, place, done });
  paintNext();
  return () => waiting.delete(n); // (it's passed over, if it isn't being painted yet)
}
/** Start painting the next thing, if none is being painted. */
function paintNext() {
  if (busy) return;
  clearTimeout(idle);
  const [first] = waiting;
  if (!first) {
    idle = setTimeout(endWorker, 4000); // (its thread and memory are given back)
    return;
  }
  const [n, { what, w, h, place }] = first;
  busy = n;
  if (!worker && !alone)
    try {
      worker = new Worker(import.meta.url, { type: 'module' });
      worker.onmessage = ({ data }) => painted(data.n, data.pics); // (it has painted something)
      worker.onerror = noWorker; // (it couldn't be loaded, or doesn't know modules)
    } catch {
      alone = true; // (no workers here, or this file is from another site)
    }
  if (worker) worker.postMessage({ n, what, w, h, place });
  else paintHere(n, what, w, h, place);
}
/** Something has been painted: give it to whoever still wants it, and go on. */
function painted(n, pics) {
  const job = waiting.get(n);
  waiting.delete(n);
  busy = 0;
  job?.done(pics);
  paintNext();
}
/** End the worker. */
function endWorker() {
  worker?.terminate();
  worker = null;
}
/** Do without a worker from now on. */
function noWorker() {
  endWorker();
  alone = true;
  busy = 0;
  paintNext();
}
/** Paint something on the page, with a pause after each picture. */
async function paintHere(n, what, w, h, place) {
  const pics = [];
  for (const pic of SHOWS[what].paint(w, h, place)) {
    pics.push(pic);
    await new Promise((on) => setTimeout(on));
    if (!waiting.has(n)) break; // (it isn't wanted any more)
  }
  painted(n, pics);
}

const live = new Set(); // the views that are being played
let clock = 0; // the timer of the next picture
/** Draw each view for now, and see to the next time: sooner while a win plays. */
function tick() {
  let quick = false;
  for (const one of live) quick = one.step(performance.now()) || quick;
  clock = live.size ? setTimeout(tick, 1000 / (quick ? 24 : 12)) : 0;
}

if (typeof customElements !== 'undefined' && !customElements.get('THEME-view'))
  customElements.define(
    'THEME-view',
    class extends HTMLElement {
      /** It's on a page: have what it shows painted, then play it. */
      connectedCallback() {
        const { shows, across, down } = this.dataset;
        const canvas = sketch(+across, +down, (ctx) => (this.ctx = ctx));
        this.replaceChildren(canvas);
        const [W, H, dot] = this.dataset.place.split(' ').map(Number);
        // (when it's painted: show it, and have it played)
        this.callOff = havePainted(shows, +across, +down, { W, H, dot }, (pics) => {
          this.draw = SHOWS[shows].play(+across, +down, pics);
          this.draw(this.ctx, 1, null);
          this.classList.add('THEME-on');
          if (still()) return; // (it stays as it is)
          this.began = performance.now();
          this.eye = new IntersectionObserver((seen) => (this.inSight = seen.at(-1).isIntersecting));
          this.eye.observe(this);
          live.add(this);
          if (!clock) tick();
        });
      }
      /** It's gone: stop. */
      disconnectedCallback() {
        this.callOff?.();
        this.eye?.disconnect();
        live.delete(this);
      }
      /** Draw what it shows at this moment, if it can be seen. Returns whether its win is playing. */
      step(now) {
        const win = 'win' in this.dataset ? (now - this.dataset.win) / WIN_MS : null;
        if (win > 1) delete this.dataset.win;
        const hidden = document.hidden || getComputedStyle(this).visibility === 'hidden';
        if (this.inSight && !hidden)
          this.draw(this.ctx, (now - this.began) / 1000 + 1, win > 1 ? null : win && (win * WIN_MS) / 1000);
        return win != null;
      }
      /** Play its win. Returns whether it started. */
      celebrate() {
        if (!live.has(this) || 'win' in this.dataset) return false;
        this.dataset.win = performance.now();
        clearTimeout(clock);
        tick();
        return true;
      }
    }
  );

// In the worker, this file paints what it's asked for.
if (typeof WorkerGlobalScope !== 'undefined' && globalThis instanceof WorkerGlobalScope)
  /** Paint the pictures of `what` at w by h dots, and send them back as the n-th answer. */
  globalThis.onmessage = ({ data: { n, what, w, h, place } }) => {
    // (all of each, but for how far off its dots are, which only the painter needs)
    const pics = Array.from(SHOWS[what].paint(w, h, place), ({ far, ...pic }) => pic);
    postMessage({ n, pics }, [...new Set(pics.map(({ dots }) => dots.buffer))]); // (two can have the same dots)
  };
