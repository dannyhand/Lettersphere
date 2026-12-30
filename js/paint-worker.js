// Paints a theme's pictures on a thread of its own, so the game never waits for
// them. js/painter.js starts it, gives it one job ({ kind, job }, for PICTURES in
// js/painting.js) and ends it once the pictures are in. It answers with a
// message for each, { i, picture } (its number, and it as a PNG file, or as plain dots),
// then { done: true }; or { failed: true }, and the page paints them itself.
import { PICTURES } from './painting.js';

/** The job: paint its pictures one after another, and send each one off as soon as it's there. */
self.onmessage = async ({ data: { kind, job } }) => {
  try {
    let i = 0;
    for (const made of PICTURES[kind](job)) {
      // (plain dots, { w, h, dots }, need no file: they're handed over as they are)
      if (made.dots) self.postMessage({ i: i++, picture: made }, [made.dots.buffer]);
      else self.postMessage({ i: i++, picture: await made.convertToBlob() });
    }
    self.postMessage({ done: true });
  } catch {
    self.postMessage({ failed: true }); // (no OffscreenCanvas here, say)
  }
};
