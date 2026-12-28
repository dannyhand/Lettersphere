// Playing with a controller: an Xbox one, the buttons of a handheld like the
// Retroid, or any other that the browser knows. The website and the apps read it
// the same way, through the browser's Gamepad API. Loaded only once there is one
// (js/app.js and gallery/gallery.js: 'gamepadconnected').
//
//   the sticks      on a level: spell on the wheel. A stick pushed toward a letter
//                   picks it, and the line follows the stick. Everywhere else
//                   the left one is a second D-pad, and the right one scrolls.
//   the D-pad       moves the highlight to the next thing that way. On a level it
//                   starts from the wheel, and a stick goes back to the wheel.
//   bottom button   taps what's highlighted. On the wheel: enters the word.
//   right button    on the wheel: takes back the last letter, or all of them when
//                   it's held. With no letters, it lets go of the highlight (on a
//                   level) or goes back.
//   top button      Shuffle
//   left button     highlights the Hint button; the bottom button then uses it
//
// The four are named by their place, because their letters differ: the bottom one
// is A on an Xbox controller and B on a Nintendo one. Browsers number them by place
// too, except on Android, where only the letter is known: on a controller with
// Nintendo's letters the pairs come the wrong way round there. So each controller
// can have its buttons swapped (Settings 'controllers': its id -> swapped or not).
//
// Whoever starts it gives a `host`, which knows the page:
//   place()       what the highlight can move in: the pop-up on top, else the page
//                 that's up (an element; null: nothing, leave the controller alone;
//                 one with data-pick="none" has nothing to highlight)
//   first(place)  what to highlight there first (null: whatever comes first)
//   back()        what the right button does
//   wheel()       the letter wheel, while it can be played; else null
//   hint()        the Hint button
//   shuffle()     Shuffle
//   turn(way)     'left', 'right', 'up' or 'down' was pressed: true if the page has a
//                 use of its own for it (the Gallery's big view)
//   meet(id, n)   button number n was pressed on a controller that isn't known yet:
//                 setSwapped() says which way round its buttons are, and it's known

import { Settings } from './storage.js';
import { Motion } from './motion.js';
import { Native } from './native.js';

// The buttons' numbers, in the browser's order.
const BOTTOM = 0;
const RIGHT = 1;
const LEFT = 2;
const TOP = 3;
const WAYS = { 12: 'up', 13: 'down', 14: 'left', 15: 'right' }; // the D-pad's

// A stick's push goes from 0 to 1.
const PUSHED = 0.6; // from here on it points at something
const LET_GO = 0.4; // and it goes on until it's back here
const FLICK = 0.85; // a push that's over before SETTLE counts too if it went this far (a stick that springs back past the middle doesn't)
const SETTLE = 45; // ms it points at a letter before that's picked: the start of a push isn't always straight
const PASSING = 80; // ms, when it came round from another letter: it may be on its way past this one
const HELD = 450; // ms the right button is held to take all the letters back
const NOT_YET = 600; // ms after the last letter was taken back in which another press doesn't leave the level

// The D-pad held down: ms before it moves again, then between moves, and between them once it's been a while.
const REPEAT = { first: 380, then: 100, fast: 48, after: 1400 };

// ms without a button or a stick after which it takes things easy: a handheld's
// controller is always there, and every frame that's asked for, and every look at
// where things are, has the browser work out the whole page with all that moves on it.
const CALM_AFTER = 1000;

/** What can be highlighted: everything that a tap does something to. */
const THINGS =
  'button, a[href], select, textarea, input:not([type=file], [type=hidden]), [role=button], #board .cell:not(.void), .pet, .has-pace, #bonus-list .chip';

let host = null;
const pads = new Map(); // a controller's place in the browser's list -> what it did last (see read)
let asked = false; // is there another look at the controllers to come?
let last = 0; // the time of the last one
let busy = 0; // the last time that a button was down, a stick was pushed or the ring moved
let seen = 0; // the last time that the page was looked at
let on = false; // is the controller what the player is using? (not a finger, or the mouse)
let here = null; // the place the highlight is in (host.place)
let picked = null; // what's highlighted
let round = []; // the parts of the page round it that scroll
let away = false; // was the page scrolled on since? (else it's on its way to what's highlighted)
let mark = null; // what it is, where it was, on which letters, and what had the focus then: to find it again when the page is drawn afresh
let wanted = false; // this place has no highlight yet, but wants one as soon as there's something
let deaf = 0; // until this time the bottom and the right button do nothing: a pop-up came up just as they were pressed
let lane = null; // the column (or row) that moves up and down (or left and right) keep to: { x, y }
const before = new WeakMap(); // place -> the mark of what was highlighted there
let looked = 0; // when it was last checked that what's highlighted is still there

// ---------------- starting ----------------

/** Start reading controllers. Call it when the first one shows up ('gamepadconnected'). */
export function startController(theHost) {
  host = theHost;
  addEventListener('gamepadconnected', listen);
  addEventListener('pointerdown', rest, true);
  // (a mouse that's lying still sends a move now and then as well: it has to go a few px)
  let from = null;
  addEventListener(
    'mousemove',
    (e) => {
      if (!on) from = null;
      else if (!from) from = e;
      else if (Math.hypot(e.clientX - from.clientX, e.clientY - from.clientY) > 6) rest();
    },
    true
  );
  listen();
}

/** The id of the controller that was used last (null: none so far). */
export let usedId = null;

let swaps = Settings.get('controllers') ?? {}; // (kept here too: it's looked at in every frame)

/** Are this controller's buttons the other way round? (undefined: it hasn't been asked yet) */
export const isSwapped = (id) => swaps[id];

/** Remember that. (Of the last eight controllers: their ids are long.) */
export function setSwapped(id, swapped) {
  const { [id]: _, ...others } = swaps;
  swaps = Object.fromEntries([...Object.entries(others).slice(-7), [id, swapped]]);
  Settings.set('controllers', swaps);
}

/** Ask for the next look at the controllers: with the next frame while one is used, else by the clock. */
function listen() {
  if (asked) return;
  asked = true;
  if (last - busy < CALM_AFTER) requestAnimationFrame(frame);
  else setTimeout(() => frame(performance.now()), 25);
}

/** One look, and another one after it for as long as there are any controllers. */
function frame(now) {
  asked = false;
  const all = [...navigator.getGamepads()].filter((pad) => pad?.connected);
  if (!all.length) {
    pads.clear();
    return rest();
  }
  try {
    handle(all, now);
  } finally {
    listen(); // (whatever went wrong: a controller that does nothing any more would be worse)
  }
}

/**
 * One look at the controllers (`all`: the ones there are): do what was pressed since the last one,
 * and keep the highlight where it belongs on the screen.
 */
function handle(all, now) {
  const ms = Math.max(0, Math.min(50, now - last)); // (after a pause of the page, only a little)
  last = now;
  if (!attended()) {
    noteDown(all); // (one that's still down when the player is back isn't a new press)
    return rest();
  }
  if (all.some(inUse)) busy = now;
  if (now - busy > CALM_AFTER && now - seen < 250) return;
  seen = now;
  // (a button that went down as another page came up wasn't meant for that one: the
  // Gallery's back button, say, for the game that's behind it)
  if (look(now)) noteDown(all);
  for (const pad of all) read(pad, now, ms);
  follow(now, ms);
}

/** Take the buttons that are down now for ones that were down already. */
function noteDown(all) {
  for (const pad of all) if (pads.has(pad.index)) pads.get(pad.index).down = buttonsOf(pad);
}

/** Is a button down, or a stick pushed? */
const inUse = (pad) => buttonsOf(pad).some(Boolean) || sticksOf(pad).some((x) => Math.abs(x) > 0.2);

/**
 * Is the player in this window? Browsers give a page the controller whenever it
 * can be seen, even with another window (another game, say) in front. An Android
 * app only gets what's meant for it.
 */
function attended() {
  if (Native.isApp && !Native.isDesktop) return true;
  try {
    return window.top.document.hasFocus(); // (the Gallery is in a frame, in the apps)
  } catch {
    return document.hasFocus();
  }
}

/** The player took up the controller: the highlight shows. */
function wake() {
  if (on) return;
  on = true;
  wanted = true;
  document.documentElement.classList.add('controller'); // (css: no mouse pointer)
}

/** The player went back to a finger or the mouse (or to another window): the highlight goes, until a button is pressed again. */
function rest() {
  if (!on) return;
  on = false;
  if (here && picked && !host.wheel()) before.set(here, mark); // (a level: back to the wheel)
  pick(null);
  scrolls.clear();
  document.documentElement.classList.remove('controller');
  host.wheel()?.point(null);
}

// ---------------- reading a controller ----------------

/** What's known of a stick (or the D-pad, which has only the last three): this is one at rest. */
const still = () => ({
  slot: -1, // the letter it points at (-1: none)
  since: 0, // since when
  from: -1, // the one that it came round from (-1: it came from the middle)
  done: false, // was that letter picked, or isn't it to be?
  got: false, // any letter of this push?
  far: 0, // how far the push went at most...
  best: -1, // ...and at which letter that was
  way: null, // the way it's held (hold)
  start: 0, // since when
  next: 0, // when it moves the highlight again
});

/** See what changed on one controller since the last frame, and do it. */
function read(pad, now, ms) {
  let was = pads.get(pad.index);
  const isNew = was?.id !== pad.id;
  if (isNew) pads.set(pad.index, (was = { id: pad.id, down: [], sticks: [still(), still()], pad: still() }));
  const down = buttonsOf(pad);
  const axes = sticksOf(pad);
  // (swapped: 0 and 1 for each other, and 2 and 3)
  const swap = isSwapped(pad.id) ? 1 : 0;
  /** Is it down? */
  const held = (button) => down[button ^ swap];
  /** Has it just gone down? */
  const pressed = (button) => held(button) && !was.down[button ^ swap];
  /** Has it just come up? */
  const letGo = (button) => !held(button) && was.down[button ^ swap];
  const any = down.some((is, n) => is && !was.down[n]);
  const { sticks } = was;
  if (any || pushOf(axes, 0) > PUSHED || pushOf(axes, 1) > PUSHED) usedId = pad.id;

  if (any && isSwapped(pad.id) === undefined && host.meet && here) {
    // one that isn't known: the page says hello first, and asks which button is which
    const n = down.findIndex((is, n) => is && !was.down[n]);
    was.down = down;
    wake();
    return host.meet(pad.id, n);
  }
  // (the first look at one that is known: the bottom or the right button may be
  // held from the page before this one, so it doesn't count)
  if (isNew) was.down = down.slice(0, 2);
  if (any) wake(); // (any button shows the highlight; the first press does no more than that)

  const wheel = here && host.wheel();
  if (wheel) {
    if (spell(wheel, sticks, axes, now)) wake();
  } else {
    // (a stick that's still pushed when a level opens has to be let go first)
    for (const s of sticks) Object.assign(s, { slot: -1, done: true, got: true });
    scrollBy(axes[3] ?? 0, ms);
  }
  if (!here) return void (was.down = down);
  // the D-pad, and off the wheel the left stick as well
  const way = Object.keys(WAYS).find((n) => down[n]);
  hold(was.pad, WAYS[way] ?? (wheel ? null : leaning(axes, was.pad.way)), now);

  if (pressed(TOP) && wheel) {
    host.shuffle();
    for (const s of sticks) s.done = s.got = true; // (another letter is there now: it wasn't asked for)
  }
  if (pressed(LEFT) && wheel) pick(host.hint());
  if (pressed(BOTTOM)) press(wheel, now);
  if (letGo(BOTTOM)) lift(wheel);
  if (pressed(RIGHT)) {
    was.backAt = now;
    goBack(wheel, now);
  } else if (held(RIGHT) && was.backAt && now - was.backAt > HELD) {
    was.backAt = 0;
    if (wheel?.typing) {
      wheel.clearTyped();
      emptied = now;
    }
  }
  was.down = down;
}

/** Which buttons are down, by their numbers. */
const buttonsOf = (pad) => pad.buttons.map((b) => b.pressed || b.value > 0.5);

/**
 * Where its sticks are, from -1 to 1: the left one across and down, then the
 * right one. (Of a controller that the browser has no usual order for, only the
 * left one is sure to be a stick. Android puts them in order without saying so.)
 */
const sticksOf = ({ axes, mapping }) =>
  mapping === 'standard' || /Android/.test(navigator.userAgent) ? axes.slice(0, 4) : axes.slice(0, 2);

/** How far a stick is pushed (0 to 1): n is 0 for the left one, 1 for the right. */
const pushOf = (axes, n) => Math.min(1, Math.hypot(axes[2 * n] ?? 0, axes[2 * n + 1] ?? 0));

/** The left stick as a D-pad: the way it leans, or null (`was`: the way it leaned the last time). */
function leaning(axes, was) {
  if (pushOf(axes, 0) < (was ? LET_GO : PUSHED)) return null;
  const [x, y] = axes;
  // (it has to lean clearly one way: a push to a corner stays with the way it had)
  if (was && Math.abs(Math.abs(x) - Math.abs(y)) < 0.18) return was;
  return Math.abs(x) > Math.abs(y) ? (x < 0 ? 'left' : 'right') : y < 0 ? 'up' : 'down';
}

/** The D-pad (or the stick in its place) is pressed `way`, or null: move, and move again while it's held. */
function hold(state, way, now) {
  if (way !== state.way) Object.assign(state, { way, start: now, next: way ? now : Infinity });
  if (!way || now < state.next) return;
  const first = state.next === state.start;
  state.next = now + (first ? REPEAT.first : now - state.start > REPEAT.after ? REPEAT.fast : REPEAT.then);
  move(way);
}

// ---------------- on the wheel ----------------

let armed = false; // the bottom button went down before there was a word: letting go of it enters what's spelled meanwhile
let emptied = 0; // when the last letter was taken back

/**
 * The sticks on the wheel. Where one points, that letter is picked, and the
 * line's loose end follows it. (Two thumbs can take turns.) Returns true if
 * one is being pushed.
 */
function spell(wheel, sticks, axes, now) {
  const count = wheel.letters.length;
  let far = 0;
  sticks.forEach((s, n) => {
    const push = pushOf(axes, n);
    if (push > far) {
      far = push;
      // (the ring of letters is a little short of a full push)
      wheel.point(push > 0.2 ? { x: axes[2 * n] / 0.92, y: axes[2 * n + 1] / 0.92 } : null);
    }
    /** Pick a letter: the highlight, if it was anywhere, is back on the wheel. */
    const choose = (slot) => {
      s.done = s.got = true;
      if (picked) pick(null);
      wheel.reach(slot);
    };
    if (push < (s.slot < 0 ? PUSHED : LET_GO)) {
      if (s.slot >= 0 && !s.got && s.far > FLICK) choose(s.best);
      Object.assign(s, { slot: -1, done: false, got: false, far: 0 });
      return;
    }
    // where round the ring it points, in letters: 0 is the one at the top
    const at = ((Math.atan2(axes[2 * n + 1], axes[2 * n]) / (2 * Math.PI) + 0.25 + 1) % 1) * count;
    // (it has to go well past the middle between two letters to change to the other)
    const off = Math.abs(((at - s.slot + count * 1.5) % count) - count / 2);
    if (s.slot < 0 || off > 0.62) {
      const slot = Math.round(at) % count;
      Object.assign(s, { slot, from: s.slot, since: now, done: s.slot < 0 && s.done });
    }
    if (push > s.far) Object.assign(s, { far: push, best: s.slot });
    if (!s.done && now - s.since >= (s.from < 0 ? SETTLE : PASSING)) choose(s.slot);
  });
  if (!far) wheel.point(null);
  return far > PUSHED;
}

/** The bottom button goes down. */
function press(wheel, now) {
  if (now < deaf) return;
  if (picked && isOut()) return comeBack();
  if (picked) return tap(picked);
  if (!wheel) return; // (nothing was highlighted yet: now it is, and the next press taps it)
  if (wheel.path.length > 1) enter(wheel);
  else armed = true;
}

/** ...and up again. With the word spelled while it was down, as with a finger, that enters it. */
function lift(wheel) {
  if (armed && wheel && !picked && wheel.path.length > 1) enter(wheel);
  armed = false;
}

/** Enter the word. (A stick that still points at its last letter picks nothing until it moves on.) */
function enter(wheel) {
  wheel.submitTyped();
  for (const { sticks } of pads.values()) for (const s of sticks) s.done = s.got = s.slot >= 0;
}

/** The right button: a letter back, the highlight off, or a page back, whichever comes first. */
function goBack(wheel, now) {
  if (now < deaf - 250) return; // (half as long: a card that was opened by mistake is soon closed)
  const typing = document.activeElement;
  if (typing?.matches('input:not([type=checkbox]), textarea')) return typing.blur();
  if (wheel && picked) return pick(null);
  if (wheel?.typing) {
    wheel.backspace();
    if (!wheel.typing) emptied = now;
    return;
  }
  if (wheel && now - emptied < NOT_YET) return; // (one press too many while taking letters back)
  host.back();
}

// ---------------- the highlight ----------------

/** Where an element is in the window (the window itself, for the page). */
const boxOf = (el) => (el === document.scrollingElement ? windowBox() : el.getBoundingClientRect());

/** The window, as a box. */
const windowBox = () => new DOMRect(0, 0, innerWidth, innerHeight);

/** Can it be seen, and tapped? */
function canBeTapped(el) {
  if (el.disabled || el.control?.disabled || !el.isConnected || el.closest('[inert]')) return false;
  for (let e = el; e && e !== here; e = e.parentElement) {
    const s = getComputedStyle(e);
    if (s.display === 'none' || s.visibility === 'hidden' || s.opacity < 0.05) return false;
    if (e === el && s.pointerEvents === 'none') return false;
  }
  return true;
}

/**
 * Everything here that a tap does something to, as [element, its box]. (A
 * switch's whole row counts, not the switch alone.) That is, all of it that's no
 * further off the window than the window is tall: the lists of 2,000 levels are
 * made of blocks, and looking into those far away as well would take a slow phone
 * longer than a frame. (everywhere: do that all the same.)
 */
function things(everywhere = false) {
  const all = new Map();
  const [top, bottom] = everywhere ? [-Infinity, Infinity] : [-innerHeight, 2 * innerHeight];
  /** Everything in one element. */
  const lookInto = (parent) => {
    for (const el of parent.children) {
      if (el.hidden || el instanceof SVGElement) continue;
      const box = boxOf(el);
      if (box.height && (box.bottom < top || box.y > bottom)) continue;
      if (!el.matches(THINGS)) {
        lookInto(el);
        continue;
      }
      const row = el.closest('label');
      const its = row ? boxOf(row) : box;
      if (its.width > 1 && its.height > 1) all.set(row ?? el, its);
      if (!el.matches('button, a, input, select')) lookInto(el);
    }
  };
  lookInto(here);
  return [...all];
}

/** What tells a thing from the others when the page is drawn afresh: its id, or else what it says and stands for. */
const nameOf = (el) =>
  el.id ||
  JSON.stringify([
    el.tagName,
    { ...el.dataset },
    el.getAttribute('href'),
    el.textContent.trim().slice(0, 40),
  ]);

/** Highlight something (null: nothing). `scroll`: bring it into view. */
function pick(el, scroll = true) {
  if (el === picked) return;
  const from = picked && ring ? ringBox : null;
  picked = el;
  if (!el) {
    if (ring) ring.hidden = true;
    return;
  }
  wanted = away = false;
  round = [];
  for (let e = el.parentElement; e; e = e.parentElement)
    if (/auto|scroll/.test(getComputedStyle(e).overflow)) round.push(e);
  const box = boxOf(el);
  mark = { name: nameOf(el), box, letters: host.wheel()?.letters, focus: document.activeElement };
  lane = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  showRing(from, box);
  if (scroll) reveal(el);
}

/** Keep up with the page: another place is up (then this returns true), or it was drawn afresh. */
function look(now) {
  const place = host.place();
  const isNew = place !== here;
  if (isNew) {
    if (here && picked) before.set(here, mark);
    pick(null);
    scrolls.clear();
    here = place;
    wanted = true;
    if (place?.classList.contains('overlay')) deaf = now + 500;
    armed = false;
  }
  if (!on || !here) return isNew;
  if (picked && now - looked > 100) {
    looked = now;
    redraw = true; // (the number on a button may have grown)
    if (!(here.contains(picked) && canBeTapped(picked) && boxOf(picked).width > 1)) again(mark);
  }
  if (!picked && wanted && here.dataset.pick !== 'none') begin();
  return isNew;
}

/** The thing that was highlighted has gone: its double on the new page, or else what's nearest to where it was. */
function again({ name, box, focus }) {
  pick(null);
  const all = things();
  const same = all.find(([el]) => nameOf(el) === name && canBeTapped(el)) ?? focused(all, focus);
  if (same) return pick(same[0], false);
  if (host.wheel()) return; // (back to the wheel)
  const near = closest(all, box);
  if (near) pick(near);
  else wanted = true;
}

/** Of [element, its box] pairs, the one that the page itself gave the focus since (`was`: what had it then). The Gallery does, on the way back. */
function focused(all, was) {
  const now = document.activeElement;
  return now === was ? undefined : all.find(([el]) => el === now && canBeTapped(el));
}

/** It was scrolled out of sight: the highlight goes to what's nearest to it of all that can be seen. */
function comeBack() {
  const page = scroller();
  const view = page ? boxOf(page) : windowBox();
  const near = closest(
    things().filter(([el, box]) => inView(box, view) && page?.contains(el)),
    boxOf(picked)
  );
  if (near) pick(near);
  else reveal(picked);
}

/** Of [element, its box] pairs, the element closest to `box` that can be tapped (undefined: there's none). */
function closest(all, box) {
  /** How far a box is from there. */
  const far = (b) =>
    Math.hypot(b.x + b.width / 2 - box.x - box.width / 2, b.y + b.height / 2 - box.y - box.height / 2);
  return all.sort((a, b) => far(a[1]) - far(b[1])).find(([el]) => canBeTapped(el))?.[0];
}

/** The first highlight in this place: what was highlighted here the last time, or what the host says, or the first thing. */
function begin() {
  const all = things();
  const old = before.get(here);
  before.delete(here);
  // (on another level it would be a surprise: a press could take a hint)
  const same =
    old &&
    old.letters === host.wheel()?.letters &&
    (focused(all, old.focus) ?? all.find(([el]) => nameOf(el) === old.name && canBeTapped(el)));
  if (same) {
    pick(same[0], false);
    return isOut() ? comeBack() : undefined;
  }
  if (host.wheel()) return void (wanted = false); // (a level starts on the wheel)
  const first = host.first(here);
  if (first && canBeTapped(first)) return pick(first);
  // a pop-up's main button; a page's first thing in view under its top bar
  const under = (here.querySelector('.page') ?? here).getBoundingClientRect().y;
  /** The first of these that can be tapped, and that this is true of. */
  const one = (test, from = all) => from.find(([el, box]) => test(el, box) && canBeTapped(el))?.[0];
  const start = here.classList.contains('overlay')
    ? (one((el) => el.matches('.btn-primary')) ?? one((el) => el.matches('.btn'), [...all].reverse()))
    : one((el, box) => !el.closest('header') && box.y >= under && inView(box));
  pick(start ?? one(() => true) ?? null);
}

/** Is this way sideways? */
const isAcross = (way) => way === 'left' || way === 'right';

/** Move the highlight `way`, or scroll the page on when there's nothing near that way. */
function move(way) {
  wake(); // (it may be the stick)
  if (document.activeElement?.matches('input, textarea, select')) document.activeElement.blur();
  if (!here || host.turn?.(way)) return;
  const wheel = host.wheel();
  const forward = way === 'down' || way === 'right';
  if (!picked && !wheel) {
    wanted = true; // (the first press only shows where the highlight is)
    const text = here.dataset.pick === 'none' && !isAcross(way) && scroller();
    if (text) scrollTo(text, (forward ? 0.6 : -0.6) * text.clientHeight);
    return;
  }
  const side = isAcross(way) ? 'y' : 'x';
  let from = picked ? boxOf(picked) : middleOf(wheel.el);
  let row = picked ? lane[side] : from[side];
  const page = scroller();
  if (picked && isOut()) {
    // it was scrolled out of sight: go on from the edge of what can be seen
    const view = page ? boxOf(page) : windowBox();
    from = new DOMRect(view.x + view.width / 2, view.y + view.height / 2, 0, 0);
    if (!isAcross(way)) from.y = forward ? view.y : view.bottom;
    row = from[side];
  }
  const found = nearest(from, row, way, !picked);
  // (text, or a long gap, before the next thing, or the bar above or below the
  // page while there's more of the page: scroll on instead of jumping past)
  const step = isAcross(way) || !page ? 0 : page.clientHeight * 0.6;
  const past = !found || found.gap > step || (page?.contains(picked) && !page.contains(found.el));
  if (step && past && scrollTo(page, forward ? step : -step)) return;
  if (!found) return;
  pick(found.el);
  // (up and down keep to the column that they started in, past a wide thing on the way)
  lane[side] = row;
}

/**
 * The nearest thing `way` from a box, as { el, gap: how far off it is }, or
 * undefined. How far it is counts, and more so how far to the side of `row`,
 * the column (or row) that the moves keep to. (onWheel: the box is the middle of
 * the wheel; all: what there is, if that's known already)
 */
function nearest(from, row, way, onWheel, all = things()) {
  const across = isAcross(way);
  const sign = way === 'down' || way === 'right' ? 1 : -1;
  const [at, size, side, wide] = across ? ['x', 'width', 'y', 'height'] : ['y', 'height', 'x', 'width'];
  row = Math.min(from[side] + from[wide], Math.max(from[side], row));
  const found = [];
  for (const [el, box] of all) {
    const ahead = sign * (box[at] + box[size] / 2 - from[at] - from[size] / 2);
    const gap = sign > 0 ? box[at] - from[at] - from[size] : from[at] - box[at] - box[size];
    if (ahead < 2 || gap < -0.5 * Math.min(box[size], from[size] || Infinity)) continue;
    const aside = Math.max(0, box[side] - row, row - box[side] - box[wide]);
    // (no more than their boxes are apart: a wide one is beside all that's above it)
    const apart = Math.max(0, box[side] - from[side] - from[wide], from[side] - box[side] - box[wide]);
    const middle = Math.abs(box[side] + box[wide] / 2 - row);
    // (left and right keep to their row while there's something in it, and at the
    // end of it they don't jump to something far above or below)
    if (across && !onWheel && apart > Math.max(64, gap)) continue;
    let far = Math.max(0, gap) + apart * 2 + aside * 0.4 + middle * 0.05;
    if (across && !onWheel && apart) far += 500;
    // (the buttons at the wheel's corners are left and right of it: up leads past them, to the board)
    if (onWheel && aside && middle > ahead * 3) continue;
    if (onWheel && aside && middle > ahead) far += 5000;
    found.push({ el, gap, far });
  }
  return found.sort((a, b) => a.far - b.far).find(({ el }) => canBeTapped(el));
}

/**
 * For the tests (tools/claude/reach.py and monkey.py): everything that can be
 * highlighted here, what each way leads to from each of them, and what's
 * highlighted now.
 */
export function map() {
  if (!here) return { picked, here, all: [], start: [], next: new Map() };
  const all = things(true).filter(([el]) => canBeTapped(el));
  const ways = ['up', 'down', 'left', 'right'];
  /** What `way` leads to from the middle of a box. */
  const next = (box, way, onWheel) =>
    nearest(box, isAcross(way) ? box.y + box.height / 2 : box.x + box.width / 2, way, onWheel, all)?.el;
  const wheel = host.wheel();
  return {
    picked,
    here,
    all: all.map(([el]) => el),
    start: wheel ? ways.map((way) => next(middleOf(wheel.el), way, true)) : [picked],
    next: new Map(all.map(([el, box]) => [el, ways.map((way) => next(box, way))])),
  };
}

/** The middle of an element, as a box without a size. */
function middleOf(el) {
  const box = boxOf(el);
  return new DOMRect(box.x + box.width / 2, box.y + box.height / 2, 0, 0);
}

/** The part of the window where what's highlighted can be seen: whatever scrolls round it cuts it off. */
function viewOf() {
  let [x, y, right, bottom] = [0, 0, innerWidth, innerHeight];
  for (const el of round) {
    const box = boxOf(el);
    [x, y] = [Math.max(x, box.x), Math.max(y, box.y)];
    [right, bottom] = [Math.min(right, box.right), Math.min(bottom, box.bottom)];
  }
  return new DOMRect(x, y, Math.max(0, right - x), Math.max(0, bottom - y));
}

/** Was what's highlighted scrolled out of sight? */
const isOut = () => (away || !scrolls.size) && !inView(boxOf(picked), viewOf());

/** Is any part of this box in the window (or in the part of it that `view` is)? */
const inView = (box, view = windowBox()) =>
  box.bottom > view.y && box.right > view.x && box.y < view.bottom && box.x < view.right;

/** Tap what's highlighted. */
function tap(el) {
  dip();
  const input = el.matches('input, select, textarea') ? el : el.control;
  if (input?.matches('select')) {
    // (a list that a page can't open by itself in every browser: the next choice, round and round)
    input.selectedIndex = (input.selectedIndex + 1) % input.options.length;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  } else if (input?.matches('input[type=time]')) {
    input.focus();
    try {
      input.showPicker();
    } catch {
      /* (it has the focus: it can be typed in) */
    }
  } else if (input?.matches('textarea, input:not([type=checkbox], [type=radio])')) {
    input.focus();
    navigator.virtualKeyboard?.show(); // (Android's keyboard: a tap would bring it, the focus alone doesn't)
  } else el.click();
}

// ---------------- the ring round what's highlighted ----------------

const GAP = 6; // px from a thing to the outside of its ring...
const ROUND_GAP = 10; // ...and from a round button, which may have a ring of its own (Hint does, with free hints left)
let gap = GAP; // the one of the two that what's highlighted now has
const GLIDE = 110; // ms the ring takes to the next thing
let ring = null; // the ring's element, once there is one
let ringBox = null; // where it is now
let redraw = false; // is it to be drawn again, though it hasn't moved?
let glide = null; // on its way: { from: the box it left, to: the first box of the thing it goes to, start }

/** Put the ring round `box`, coming from another one (`from`; null: it's just there). */
function showRing(from, box) {
  if (!ring) {
    ring = document.createElement('div');
    ring.className = 'pick-ring';
    ring.setAttribute('aria-hidden', 'true');
    document.body.append(ring);
  }
  ring.hidden = false;
  // (its corners go with those of the thing it goes round: css, .pick-ring)
  const [, round, unit] = getComputedStyle(picked).borderRadius.match(/^([\d.]+)(px|%)$/) ?? [0, 0, 'px'];
  const button = picked.matches('.round-btn');
  gap = button ? ROUND_GAP : GAP;
  ring.classList.toggle('apart', button);
  ring.style.setProperty('--round', round + unit);
  ring.style.setProperty('--out', unit === '%' ? '0px' : `${gap}px`);
  glide = from && !Motion.reduced ? { from, to: around(box), start: performance.now() } : null;
  ringBox = null; // (placed by the next frame, at the latest)
}

/** The ring's box round a thing's: a little outside it, but in the window. */
function around(box) {
  const x = Math.max(2, box.x - gap);
  const y = Math.max(2, box.y - gap);
  return new DOMRect(
    x,
    y,
    Math.min(innerWidth - 2, box.right + gap) - x,
    Math.min(innerHeight - 2, box.bottom + gap) - y
  );
}

/** Every frame: what's scrolling goes on, and the ring stays with its thing, wherever that goes. */
function follow(now, ms) {
  glideScrolls(ms);
  if (!on || !picked) return;
  const box = boxOf(picked);
  mark.box = box;
  const to = around(box);
  const left = glide ? (1 - Math.min(1, (now - glide.start) / GLIDE)) ** 3 : 0;
  /** A side of the ring on its way there. */
  const side = (key) => to[key] + (left ? (glide.from[key] - glide.to[key]) * left : 0);
  const next = new DOMRect(side('x'), side('y'), Math.max(0, side('width')), Math.max(0, side('height')));
  if (!left) glide = null;
  const stays =
    ringBox && ['x', 'y', 'width', 'height'].every((key) => Math.abs(next[key] - ringBox[key]) < 0.2);
  if (!stays)
    busy = now; // (it moves: every frame of that counts)
  else if (!redraw) return;
  redraw = false;
  ringBox = next;
  ring.style.translate = `${next.x.toFixed(1)}px ${next.y.toFixed(1)}px`; // (not transform: dip() scales it where it is)
  ring.style.width = `${next.width.toFixed(1)}px`;
  ring.style.height = `${next.height.toFixed(1)}px`;
  const view = viewOf();
  ring.classList.toggle('gone', !inView(box, view));
  // (scrolled halfway under the top bar: that much of the ring is cut off as well)
  const cut = [view.y - next.y, next.right - view.right, next.bottom - view.bottom, view.x - next.x].map(
    (d) => Math.max(0, d - gap - 2)
  );
  ring.style.clipPath = cut.some(Boolean) ? `inset(${cut.map((d) => `${d.toFixed(1)}px`).join(' ')})` : '';
  // (a number in the corner of a round button stays readable: the ring goes behind it)
  const badge = picked.querySelector(':scope > .badge:not([hidden])')?.getBoundingClientRect();
  ring.style.webkitMaskImage = badge
    ? `radial-gradient(${badge.width / 2 + 2}px ${badge.height / 2 + 2}px at ${badge.x + badge.width / 2 - next.x}px ${badge.y + badge.height / 2 - next.y}px, #0000 97%, #000)`
    : '';
}

/** The ring gives a little, as a button does. */
function dip() {
  if (!Motion.reduced) ring?.animate({ scale: ['1', '0.93', '1'] }, 160);
}

// ---------------- scrolling ----------------

const scrolls = new Map(); // what's scrolling by itself: element -> { x, y } to end up at

/** Does it scroll, and is there more of it than fits? */
function canScroll(el) {
  if (el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1) return false;
  return el === document.scrollingElement || /auto|scroll/.test(getComputedStyle(el).overflow);
}

/** What the page scrolls with: the part that scrolls round the highlight, else the biggest one here. */
function scroller() {
  for (let el = picked?.parentElement; el; el = el.parentElement)
    if (el.scrollHeight > el.clientHeight + 1 && canScroll(el)) return el;
  let best = null;
  const those = here.classList.contains('overlay')
    ? '.card, .help-body, .def-list, .chip-list, #pad-rows'
    : '.page, .menu-wrap';
  for (const el of here.querySelectorAll(those))
    if (el.scrollHeight > el.clientHeight + 1 && canScroll(el) && el.clientHeight > (best?.clientHeight ?? 0))
      best = el;
  return best ?? (canScroll(document.scrollingElement) ? document.scrollingElement : null);
}

/** Scroll on by `dy` px, smoothly. Returns false if it's at the end already. */
function scrollTo(el, dy) {
  const end = el.scrollHeight - el.clientHeight;
  const at = scrolls.get(el)?.y ?? el.scrollTop;
  const y = Math.max(0, Math.min(end, at + dy));
  if (Math.abs(y - el.scrollTop) < 2) return false;
  scrolls.set(el, { x: el.scrollLeft, y });
  away = true;
  return true;
}

/** Bring a thing well into view, with some of what comes after it. */
function reveal(el) {
  let box = boxOf(el);
  for (let around = el.parentElement; around; around = around.parentElement) {
    if (!canScroll(around)) continue;
    const view = boxOf(around);
    // (a bar that stays at the top while the rest goes under it takes some of the room)
    const bar = [...around.children].find((c) => getComputedStyle(c).position === 'sticky');
    const top = view.y + (bar && !bar.contains(el) ? bar.offsetHeight : 0);
    const room = view.bottom - top;
    const spare = Math.max(0, Math.min(90, (room - box.height) / 2));
    const old = scrolls.get(around);
    const going = old ? { x: old.x - around.scrollLeft, y: old.y - around.scrollTop } : { x: 0, y: 0 };
    // how far it sticks out of the room there is, once what's scrolling is done
    const over =
      Math.min(0, box.y - going.y - top - spare) || Math.max(0, box.bottom - going.y - view.bottom + spare);
    const beside =
      Math.min(0, box.x - going.x - view.x - 24) || Math.max(0, box.right - going.x - view.right + 24);
    const y = Math.max(
      0,
      Math.min(around.scrollHeight - around.clientHeight, around.scrollTop + going.y + over)
    );
    const x = Math.max(
      0,
      Math.min(around.scrollWidth - around.clientWidth, around.scrollLeft + going.x + beside)
    );
    if (over || beside) scrolls.set(around, { x, y });
    box = new DOMRect(box.x - (x - around.scrollLeft), box.y - (y - around.scrollTop), box.width, box.height);
  }
}

/** One frame of what's scrolling by itself: fast at first, then slower. */
function glideScrolls(ms) {
  for (const [el, to] of scrolls) {
    const part = Motion.reduced ? 1 : 1 - Math.exp(-ms / 55);
    let busy = false;
    for (const [key, goal] of [
      ['scrollTop', to.y],
      ['scrollLeft', to.x],
    ]) {
      const rest = goal - el[key];
      if (Math.abs(rest) < 1) continue;
      const was = el[key];
      // (at least a pixel: browsers drop the parts of one)
      el[key] = was + Math.sign(rest) * Math.max(1, Math.abs(rest) * part);
      busy ||= el[key] !== was;
    }
    if (!busy) scrolls.delete(el);
  }
}

/** The right stick scrolls, the faster the further it's pushed (`y`: -1 to 1). */
function scrollBy(y, ms) {
  if (Math.abs(y) < 0.2 || !here) return;
  wake();
  const el = scroller();
  if (!el) return;
  scrolls.delete(el);
  away = true;
  const push = (Math.abs(y) - 0.2) / 0.8;
  el.scrollTop += Math.sign(y) * Math.max(1, (120 * push + 2200 * push ** 3) * (ms / 1000));
}
