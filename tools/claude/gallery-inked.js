// What make-gallery-theme.mjs puts in the .js of a theme whose pieces are painted by a script, and then moved by CSS like
// any others: Bamboo and Nautilus (their recipes say `@@player gallery-inked.js`). THEME stands for the theme's id. The
// recipe gives INKED, what there is to paint, by name:
//   paint(w, h, k)   gives the pictures for a place of w by h px, one after another, with k dots to a px: { w, h, dots } and `to`, where
//                    each goes: a number (the canvas with that data-n gets it) or the name of a CSS variable (it becomes a
//                    background). A worker runs this, so it can't use the page
//   put(el, pic)     takes care of a picture itself, in the element el, and returns true (left out: none needs that)
//   begin(el)        starts what a script moves once all of them are there, and returns what stops it (left out: nothing)
//
// The rest of this file is copied as it is, from the line below on.
// ----------------
// ---------------- painting ----------------
// The pictures here are painted by the code above, once each, in a worker (a thread of its own, running this same file), so
// that the page never waits for it. An element of this file's own, <THEME-view>, goes round the HTML they're for, asks
// for them as soon as it's on a page, and puts each where it belongs.

/** The HTML of something whose pictures have to be painted (what: its name in INKED), for a place of w by h px. */
const inked = (what, w, h, html) =>
  `<THEME-view data-shows="${what}" data-w="${fx(w)}" data-h="${fx(h)}">${html}</THEME-view>`;

const waiting = new Map(); // what's to be painted: its number -> { what, w, h, k, got, done }
let asked = 0; // how many things have been, so far
let busy = 0; // the number of the one that's being painted
let worker = null; // the thread that paints them, while there are any
let alone = false; // has it failed? Then they're painted on the page, a picture at a time
let idle = 0; // the timer that ends it

/** Have something in INKED painted: each of its pictures is given to got(picture), and done() is called after the last. Returns a function that calls it off. */
function havePainted(job) {
  const n = ++asked;
  waiting.set(n, job);
  paintNext();
  /** Call it off. */
  return () => waiting.delete(n);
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
  const [n, { what, w, h, k }] = first;
  busy = n;
  if (!worker && !alone)
    try {
      worker = new Worker(import.meta.url, { type: 'module' });
      worker.onmessage = ({ data }) => painted(data.n, data.picture); // (it has painted something)
      worker.onerror = noWorker; // (it couldn't be loaded, or doesn't know modules)
    } catch {
      alone = true; // (no workers here, or this file is from another site)
    }
  if (worker) worker.postMessage({ n, what, w, h, k });
  else paintHere(n, what, w, h, k);
}
/** A picture has been painted (none: that was all of them): give it to whoever still wants it. */
function painted(n, picture) {
  const job = waiting.get(n);
  if (picture) {
    job?.got(picture);
    return;
  }
  waiting.delete(n);
  busy = 0;
  job?.done();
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
async function paintHere(n, what, w, h, k) {
  for (const picture of INKED[what].paint(w, h, k)) {
    painted(n, picture);
    await new Promise((on) => setTimeout(on));
    if (!waiting.has(n)) break; // (it isn't wanted any more)
  }
  painted(n);
}

if (typeof customElements !== 'undefined' && !customElements.get('THEME-view'))
  customElements.define(
    'THEME-view',
    class extends HTMLElement {
      /** It's on a page: have its pictures painted. */
      connectedCallback() {
        const { shows: what, w, h } = this.dataset;
        this.addresses = [];
        const coming = []; // (a style's background takes a moment longer than a canvas)
        const k = Math.min(devicePixelRatio || 1, 2);
        this.callOff = havePainted({
          what,
          w: +w,
          h: +h,
          k,
          /** Put one where it belongs. */
          got: (pic) => coming.push(INKED[what].put?.(this, pic) || this.place(pic)),
          /** That was all of them: show it, and have it begin. */
          done: async () => {
            await Promise.all(coming);
            if (!this.isConnected) return;
            this.classList.add('THEME-on');
            this.stop = INKED[what].begin?.(this);
          },
        });
      }
      /** Put a picture on its canvas, or in its variable (which is done once it's ready to be shown). */
      async place({ to, w, h, dots }) {
        const canvas =
          typeof to === 'number' ? this.querySelector(`[data-n="${to}"]`) : document.createElement('canvas');
        if (!canvas) return;
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').putImageData(new ImageData(dots, w, h), 0, 0);
        if (typeof to !== 'string') return;
        const address = URL.createObjectURL(await new Promise((done) => canvas.toBlob(done)));
        this.addresses.push(address);
        const picture = new Image();
        picture.src = address;
        await picture.decode().catch(() => {});
        this.style.setProperty(to, `url("${address}")`);
      }
      /** It's gone: stop, and let its pictures go. */
      disconnectedCallback() {
        this.callOff?.();
        this.stop?.();
        const { addresses } = this;
        setTimeout(() => addresses.forEach((address) => URL.revokeObjectURL(address)), 2000); // (they may still be being read)
      }
    }
  );

// In the worker, this file paints what it's asked for.
if (typeof WorkerGlobalScope !== 'undefined' && globalThis instanceof WorkerGlobalScope)
  /** Paint the pictures of `what` for a place of w by h px, and send each back as part of the n-th answer. */
  globalThis.onmessage = ({ data: { n, what, w, h, k } }) => {
    for (const picture of INKED[what].paint(w, h, k))
      postMessage(
        { n, picture },
        Object.values(picture).flatMap((part) => (part?.buffer ? [part.buffer] : []))
      );
    postMessage({ n });
  };
