// Has a theme's pictures painted (js/painting.js) without the game feeling it:
// in a worker, a thread of its own (js/paint-worker.js). In a browser that
// can't paint in a worker they're painted on the page, one a frame.
import { PICTURES } from './painting.js';
import { pictureOf } from './bg-kit.js';

/**
 * Paint the pictures of `job` (its kind: a name in PICTURES), calling
 * onPicture(i, picture) as each is ready: its number, and it as a PNG file (or as it
 * was made, for one that's plain dots: { w, h, dots }).
 * Returns a function that stops the painting: call it when the pictures
 * aren't wanted any more.
 */
export function paintPictures(kind, job, onPicture) {
  let stopped = false;
  let worker = null;
  let ready = 0; // how many the worker finished
  /** The worker's work is done, or not wanted: its thread and memory are given back. */
  const endWorker = () => {
    worker?.terminate();
    worker = null;
  };
  /** Paint them here (those the worker didn't get to), with a frame between one and the next. */
  const paintHere = () => {
    endWorker();
    const pictures = PICTURES[kind](job);
    let i = 0;
    /** One picture, then a pause for a frame. (Those the worker did are painted over again: they come one after another.) */
    const next = () => {
      if (stopped) return;
      const { value: canvas, done } = pictures.next();
      if (done) return;
      const n = i++;
      if (n >= ready) {
        if (canvas.dots) onPicture(n, canvas);
        else canvas.toBlob((blob) => blob && !stopped && onPicture(n, blob));
      }
      later();
    };
    // the next one, once a frame has been drawn
    const later = () => requestAnimationFrame(() => setTimeout(next, 0));
    later();
  };
  try {
    worker = new Worker(new URL('./paint-worker.js', import.meta.url), { type: 'module' });
    // (a picture is ready; or the worker can't paint here; or that was the last one)
    worker.onmessage = ({ data }) => {
      if (stopped) return;
      if (data.picture) {
        ready++;
        onPicture(data.i, data.picture);
      } else if (data.failed) paintHere();
      else endWorker();
    };
    worker.onerror = () => !stopped && paintHere(); // (it couldn't be loaded, or doesn't know modules)
    worker.postMessage({ kind, job });
  } catch {
    paintHere(); // (no workers at all)
  }
  return () => {
    stopped = true;
    endWorker();
  };
}

/**
 * Keeps one theme's painted pictures (of `kind`), so that showing the theme
 * again in the same window uses them again: painting them takes a phone a
 * second or so. They're let go when the window has changed size and they're
 * painted afresh. Returns fill(places, key, makeJob):
 *   places   what each picture is for, in order: the element it takes the
 *            place of, or a function that's given its address (or the
 *            picture itself, { w, h, dots }, if it's plain dots)
 *   key      what they depend on (the window's size): another key, other pictures
 *   makeJob  gives the job for PICTURES, when there's something to paint
 * fill returns a function that stops the painting (or null: none to do).
 */
export function pictureKeeper(kind) {
  let urls = []; // the pictures' addresses, one per place (a hole: not painted yet), or what's plain dots
  let madeFor = ''; // their key
  /** Put a picture that's ready where it goes. img: the element for it, if there is one already. */
  const show = (place, url, img) =>
    typeof place === 'function' ? place(url) : place.isConnected && place.replaceWith(img ?? pictureOf(url));
  /** Put the pictures in `places`: those it has, or freshly painted ones if `key` is another than last time (see above). */
  return function fill(places, key, makeJob) {
    if (key === madeFor && places.every((_, i) => urls[i])) {
      places.forEach((place, i) => show(place, urls[i]));
      return null;
    }
    urls.forEach((url) => url && !url.dots && URL.revokeObjectURL(url));
    const mine = (urls = new Array(places.length));
    madeFor = key;
    // (the i-th picture is here: an address is made for it, unless it is plain dots)
    return paintPictures(kind, makeJob(), (i, blob) => {
      if (mine !== urls) return; // (being painted for another window now)
      if (blob.dots) {
        urls[i] = blob;
        places[i](blob);
        return;
      }
      urls[i] = URL.createObjectURL(blob);
      const img = pictureOf(urls[i]);
      // into its place, if the background is still up
      const swap = () => mine === urls && show(places[i], urls[i], img);
      img.decode().then(swap, swap); // (read first, so it's there the moment it's shown)
    });
  };
}
