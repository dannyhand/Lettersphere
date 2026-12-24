// Has a theme's pictures painted (js/painting.js) without the game feeling it:
// in a worker, a thread of its own (js/paint-worker.js). In a browser that
// can't paint in a worker they're painted on the page, one a frame.
import { PICTURES } from './painting.js';
import { pictureOf } from './bg-kit.js';

/**
 * Paint the pictures of `job` (its kind: a name in PICTURES), calling
 * onPicture(i, blob) as each is ready: its number, and it as a PNG file.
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
    /** One picture, then a pause for a frame. (Those the worker did are painted over again: the random numbers must run the same course.) */
    const next = () => {
      if (stopped) return;
      const { value: canvas, done } = pictures.next();
      if (done) return;
      const n = i++;
      if (n >= ready) canvas.toBlob((blob) => blob && !stopped && onPicture(n, blob));
      later();
    };
    // the next one, once a frame has been drawn
    const later = () => requestAnimationFrame(() => setTimeout(next, 0));
    later();
  };
  try {
    worker = new Worker(new URL('./paint-worker.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => {
      if (stopped) return;
      if (data.blob) {
        ready++;
        onPicture(data.i, data.blob);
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
 * painted afresh. Returns fill(places, key, makeJob, extra):
 *   places   the elements the pictures take the place of, in order
 *   key      what they depend on (the window's size): another key, other pictures
 *   makeJob  (paint) => the job for PICTURES; paint is false when the places'
 *            pictures are there already and only the extra ones, if any, are
 *            wanted (null: nothing to paint)
 *   extra    (i, blob) for any pictures the job makes after the places' own
 * fill returns a function that stops the painting (or null: none to do).
 */
export function pictureKeeper(kind) {
  let urls = []; // the pictures' addresses, one per place (a hole: not painted yet)
  let madeFor = ''; // their key
  return function fill(places, key, makeJob, extra) {
    const n = places.length;
    if (key === madeFor && places.every((_, i) => urls[i])) {
      places.forEach((place, i) => place.replaceWith(pictureOf(urls[i])));
      const more = makeJob(false);
      return more ? paintPictures(kind, more, extra) : null;
    }
    urls.forEach((url) => url && URL.revokeObjectURL(url));
    const mine = (urls = new Array(n));
    madeFor = key;
    return paintPictures(kind, makeJob(true), (i, blob) => {
      if (i >= n) return extra(i - n, blob);
      if (mine !== urls) return; // (being painted for another window now)
      urls[i] = URL.createObjectURL(blob);
      const img = pictureOf(urls[i]);
      // into its place, if the background is still up
      const swap = () => places[i].isConnected && places[i].replaceWith(img);
      img.decode().then(swap, swap); // (read first, so it's there the moment it's shown)
    });
  };
}
