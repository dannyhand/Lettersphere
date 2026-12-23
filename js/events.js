// Events: a message and a gift for everyone who opens the game between two
// dates (Christmas, say). Set up on the moderation page (admin/, Events tab);
// the server decides what's on, by its own date (api/leaderboard.php,
// "events"), and sends each player only the ones they haven't had.
//
// The gift is given before the popup even shows, and the event is noted as
// seen at the same moment, so closing the game or refreshing can't lose it and
// the popup never comes back. Opening the gift (or closing the popup) just says
// what was added. The server is told too ("claim"), so another device with the
// same player ID doesn't get it again; if that can't be sent, it's sent the
// next time the server still lists the event.
//
// An event can also, while it's on, double the free hints and the board's
// rockets players earn and halve the price of rockets and dud repairs (for
// everyone, seen or not: js/boosts.js), and give a theme for good, or a free
// theme of the player's choice (js/unlocks.js: kept through token refunds,
// in backups and cloud saves). The themes are given with the gift.

import { Store } from './storage.js';
import { Wallet } from './progress.js';
import { Leaderboard } from './leaderboard.js';
import { Unlocks } from './unlocks.js';
import { Boosts, BOOSTS } from './boosts.js';
import { CONFIG } from './config.js';
import { THEMES, PREMIUM } from './themes.js';
import { tr, countOf, language } from './i18n.js';

/** The element with this id (the popup's parts, in index.html). */
const $ = (id) => document.getElementById(id);
const RECHECK_MS = 30 * 60 * 1000; // coming back to the game: ask again after this long

// the popup's corner icon (the server's EVENT_ICONS)
const ICONS = {
  holly:
    '<svg viewBox="0 0 48 48" class="ev-holly">' +
    '<path class="leaf" d="M23 27c-3-4-8-6-15-5 1.6-2.2 1-4.4-.6-6.4 3 .3 5.3-.9 6.4-3.6 1.4 2.6 3.8 3.4 6.6 2.9-.8 3.3 0 7 2.6 12.1z"/>' +
    '<path class="leaf" d="M25 27c3-4 8-6 15-5-1.6-2.2-1-4.4.6-6.4-3 .3-5.3-.9-6.4-3.6-1.4 2.6-3.8 3.4-6.6 2.9.8 3.3 0 7-2.6 12.1z"/>' +
    '<path class="vein" d="M23 26.5c-3.5-3.8-7.6-6-12.5-7M25 26.5c3.5-3.8 7.6-6 12.5-7"/>' +
    '<circle class="berry" cx="21" cy="29.5" r="3.4"/><circle class="berry" cx="27.2" cy="29.5" r="3.4"/>' +
    '<circle class="berry" cx="24.1" cy="34.6" r="3.4"/>' +
    '<circle class="shine" cx="20" cy="28.4" r="1"/><circle class="shine" cx="26.2" cy="28.4" r="1"/>' +
    '<circle class="shine" cx="23.1" cy="33.5" r="1"/></svg>',
  snowflake:
    '<svg viewBox="0 0 24 24" class="ev-line"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9.5 3.5 12 6l2.5-2.5M9.5 20.5 12 18l2.5 2.5M3.6 10.4 6.8 9.4 5.9 6.2M18.1 17.8l-.9-3.2 3.2-1M3.6 13.6l3.2 1-.9 3.2M18.1 6.2l-.9 3.2 3.2 1"/></svg>',
  star: '<svg viewBox="0 0 24 24" class="ev-star"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z"/></svg>',
  heart:
    '<svg viewBox="0 0 24 24" class="ev-heart"><path d="M12 20.5S3.5 15.4 3.5 9.3A4.6 4.6 0 0 1 12 6.9a4.6 4.6 0 0 1 8.5 2.4c0 6.1-8.5 11.2-8.5 11.2z"/></svg>',
  pumpkin:
    '<svg viewBox="0 0 48 48" class="ev-pumpkin"><path class="stem" d="M24 13c0-4 1.5-6.5 5-7.5"/>' +
    '<ellipse class="body" cx="15.5" cy="28" rx="9.5" ry="13"/><ellipse class="body" cx="32.5" cy="28" rx="9.5" ry="13"/>' +
    '<ellipse class="body mid" cx="24" cy="28" rx="9" ry="14"/></svg>',
  party:
    '<svg viewBox="0 0 48 48" class="ev-party"><path class="cone" d="M8 41l9-25 16 16z"/>' +
    '<path class="stripe" d="M11.5 31.5l8 8M14.3 23.7l10 10"/>' +
    '<circle class="dot a" cx="31" cy="11" r="2.3"/><circle class="dot b" cx="39" cy="19" r="2.3"/>' +
    '<circle class="dot c" cx="37" cy="7" r="1.8"/><path class="streamer" d="M24 14c1-4 4-5 4-9M34 25c4-1 5-4 9-4"/></svg>',
  none: '',
};

// The gift: a wrapped box that hops now and then, as if something inside wants
// out, until it's tapped. Then the lid flies off, light and confetti burst out,
// and what was inside (free hints, rockets) rises out of the box.
// It's made of separate pieces (the light behind, the prizes, the box, the
// lid, the confetti), and each piece only ever moves or fades as a whole: the
// phone's graphics chip can do that without redrawing anything (css/style.css,
// .event-gift, has every motion).
//
// The confetti: [across px, up px (how far each piece is thrown), turns in
// degrees, its look (a class), how long it waits (s)]. Set by hand, so the
// burst looks the same every time.
const BITS = [
  [-52, -34, -200, 'a', 0],
  [-34, -58, 160, 'b', 0.03],
  [-14, -70, -120, 'c', 0],
  [8, -74, 220, 'a', 0.05],
  [30, -62, -180, 'b', 0.02],
  [50, -40, 140, 'c', 0.04],
  [-44, -12, 240, 'c', 0.06],
  [44, -16, -230, 'a', 0.07],
  [-24, -40, 110, 'b', 0.08],
  [20, -44, -150, 'c', 0.09],
  [-4, -52, 190, 'b', 0.1],
  [58, -64, 260, 'a', 0.03],
];
const GIFT =
  // the light behind the box: a soft glow, and rays that turn once it's open
  '<span class="gift-glow"></span><span class="gift-rays"></span>' +
  // what's inside, drawn before the box so each one comes up from behind its front
  '<span class="gift-prize hints"><i></i></span><span class="gift-prize rockets"><i></i></span>' +
  '<span class="gift-wrap">' +
  // the box: its paper (with a few dots), the lit opening under the lid, the ribbon
  '<svg class="gift-body" viewBox="0 0 64 64" aria-hidden="true">' +
  '<rect class="paper" x="11" y="30" width="42" height="28" rx="4"/>' +
  '<g class="dots"><circle cx="17.5" cy="43" r="1.6"/><circle cx="22" cy="52.5" r="1.6"/><circle cx="46.5" cy="42" r="1.6"/><circle cx="41.5" cy="51" r="1.6"/><circle cx="48.5" cy="54" r="1.2"/></g>' +
  '<rect class="shade" x="11" y="33.5" width="42" height="3.2"/>' +
  '<rect class="ribbon" x="27.5" y="30" width="9" height="28"/>' +
  '<rect class="shine" x="29" y="36" width="2" height="20" rx="1"/>' +
  '<rect class="inside" x="13" y="30" width="38" height="3.5" rx="1.75"/></svg>' +
  // the lid, with the bow on top (the darker shapes are the insides of its loops)
  '<svg class="gift-lid" viewBox="0 0 64 64" aria-hidden="true">' +
  '<rect class="paper" x="7" y="20.5" width="50" height="13" rx="3.5"/>' +
  '<rect class="ribbon" x="27.5" y="20.5" width="9" height="13"/>' +
  '<rect class="shine" x="10.5" y="23" width="12" height="2.6" rx="1.3"/>' +
  '<path class="bow" d="M31 20C27 9.5 13 8.5 12.5 15.5 12.2 21 22 22.5 31 20zM33 20C37 9.5 51 8.5 51.5 15.5 51.8 21 42 22.5 33 20z"/>' +
  '<path class="hole" d="M28.2 18.6C25 13.2 17.6 12.4 17.1 15.8 16.9 18.6 22.6 19.6 28.2 18.6zM35.8 18.6C39 13.2 46.4 12.4 46.9 15.8 47.1 18.6 41.4 19.6 35.8 18.6z"/>' +
  '<rect class="knot" x="28" y="15.5" width="8" height="7.5" rx="2.6"/></svg>' +
  '</span>' +
  // three sparkles that wink around the closed box
  '<i class="gift-twinkle"></i><i class="gift-twinkle"></i><i class="gift-twinkle"></i>' +
  // opening: a ring of light, and the confetti
  '<span class="gift-burst"></span><span class="gift-bits">' +
  BITS.map(
    ([x, y, turn, look, wait]) =>
      `<i class="${look}" style="--x:${x}px;--y:${y}px;--turn:${turn}deg;--wait:${wait}s"></i>`
  ).join('') +
  '</span>';

/** "100 free hints and 10 rockets" (or just one of them). */
function rewardText(e) {
  const hints = e.freeHints > 0 ? countOf('count.freeHint', e.freeHints) : '';
  const rockets = e.rockets > 0 ? countOf('count.rocket', e.rockets) : '';
  return hints && rockets ? tr('event.both', { hints, rockets }) : hints || rockets;
}

/** A sane event from the server, or null. */
function clean(e) {
  if (!e || !Number.isInteger(e.id) || e.id < 1 || typeof e.message !== 'string' || !e.message.trim())
    return null;
  const n = (v, max) => (Number.isInteger(v) ? Math.min(Math.max(v, 0), max) : 0); // a whole number from 0 to max
  return {
    id: e.id,
    message: Array.from(e.message).slice(0, 200).join(''), // (200 characters, emoji counting as one, as the server counts)
    icon: e.icon in ICONS ? e.icon : 'none',
    freeHints: n(e.freeHints, 1000),
    rockets: n(e.rockets, 100),
    theme: PREMIUM.includes(e.theme) ? e.theme : '',
    themeChoice: e.themeChoice === true,
    ends: typeof e.ends === 'string' && /^\d{4}-\d\d-\d\d$/.test(e.ends) ? e.ends : '',
    ...Object.fromEntries(BOOSTS.map((k) => [k, e[k] === true])),
  };
}

/** "Saturday, December 26" for an event's last day. */
const dayName = (ymd) =>
  new Date(`${ymd}T12:00:00`).toLocaleDateString(language(), {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

/**
 * What else an event does, as the list items of its popup (HTML, from fixed
 * words). First what lasts only as long as the event, with its last day under
 * it ("Until the end of..."); then, set apart below, what's kept for good (a
 * theme): so the day can't be read as the theme's too.
 */
function extras(e) {
  const out = [];
  if (e.doubleHints) out.push(tr('event.doubleHints'));
  if (e.doubleRockets) out.push(tr('event.doubleRockets'));
  if (e.halfRockets) out.push(tr('event.halfRockets', { n: Math.floor(CONFIG.ROCKET_PRICE / 2) }));
  if (e.halfRepairs) out.push(tr('event.halfRepairs', { n: Math.floor(CONFIG.ROCKET_REPAIR_PRICE / 2) }));
  const items = out.map((line) => `<li>${line}</li>`);
  if (items.length && e.ends)
    items.push(`<li class="until"><small>${tr('event.until', { day: dayName(e.ends) })}</small></li>`);
  if (e.theme) {
    const name = THEMES.find((t) => t.id === e.theme)?.name || e.theme;
    items.push(`<li>${tr('event.themeGiven', { name })}</li>`);
  }
  if (e.themeChoice) items.push(`<li>${tr('event.themeChoice')}</li>`);
  return items;
}

/** The ids of events already given on this device ('eventsSeen'). */
const seen = () => {
  const v = Store.get('eventsSeen', []);
  return Array.isArray(v) ? v.filter(Number.isInteger) : [];
};

let hooks = {}; // { toast, hold(on), changed(), openThemes() } from js/app.js
let queue = [];
let showing = null; // the event on screen
let opened = false; // its gift was tapped
let lastCheck = 0;
let reached = false; // the last check got an answer from the server
let checking = false;
let waiting = []; // settled() promises still waiting

/** Resolve settled() once nothing is being checked, shown or waiting to show. */
function settle() {
  if (!checking && !showing && !queue.length) waiting.splice(0).forEach((done) => done());
}

export const Events = {
  /**
   * Wire up the popup; `hooks`: toast(text), hold(on) (keep a level's timer
   * stopped), changed() (the wallet or themes changed), openThemes().
   */
  init(h) {
    hooks = h;
    $('event-gift').addEventListener('click', () => this.openGift());
    $('event-close').addEventListener('click', () => this.close());
    // a free theme of their choice: close, then Themes & Perks
    $('event-themes').addEventListener('click', () => {
      this.close();
      hooks.openThemes?.();
    });
    $('event-overlay').addEventListener('click', (e) => {
      if (e.target === $('event-overlay')) this.close();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && Date.now() - lastCheck > RECHECK_MS) this.check();
    });
    // started offline (or the server couldn't be reached): ask once the connection is back
    window.addEventListener('online', () => {
      if (!reached) this.check();
    });
  },

  /**
   * Resolves once the events are done with: checked, and every popup closed
   * (straight away if there are none). Whatever pops up next (the Android
   * app's update notice) waits for this, so it comes after them.
   */
  settled() {
    return new Promise((done) => {
      waiting.push(done);
      settle();
    });
  },

  /** Is an event's popup on screen? */
  get isOpen() {
    return !$('event-overlay').hidden;
  },

  /** Ask the server what's on; give and show anything new. Quiet when offline. */
  async check() {
    if (checking || !Leaderboard.enabled) return;
    checking = true;
    lastCheck = Date.now();
    try {
      const data = await Leaderboard.events();
      Boosts.set(data.boosts); // what's on for everyone (double hints, half prices...)
      const list = data.events.map(clean).filter(Boolean);
      reached = true;
      const had = seen();
      for (const e of list) {
        // already given here, but the server didn't hear: tell it again
        if (had.includes(e.id)) Leaderboard.claimEvent(e.id);
        else if (!queue.some((q) => q.id === e.id) && showing?.id !== e.id) this.give(e);
      }
      this.next();
    } catch {
      // offline, or no server: try again next time
    } finally {
      checking = false;
      settle();
    }
  },

  /** Give the gift and note the event as seen, before anything is shown. */
  give(e) {
    Wallet.gift(e.freeHints, e.rockets);
    if (e.theme) Unlocks.giveTheme(e.theme);
    if (e.themeChoice) Unlocks.addVoucher();
    Store.set('eventsSeen', [...seen(), e.id]);
    hooks.changed?.();
    Leaderboard.claimEvent(e.id);
    queue.push(e);
  },

  /** Show the next event waiting in the queue (one at a time; close() moves on). */
  next() {
    if (showing || !queue.length) return settle();
    const e = queue.shift();
    showing = e;
    opened = false;
    const reward = rewardText(e);
    $('event-icon').innerHTML = ICONS[e.icon];
    $('event-icon').hidden = !ICONS[e.icon];
    $('event-message').textContent = e.message; // the moderator's words: text, never HTML
    $('event-gift').innerHTML = GIFT;
    $('event-gift').hidden = !reward;
    $('event-gift').classList.remove('open');
    // which prizes come out of the box when it's opened
    $('event-gift').classList.toggle('has-hints', e.freeHints > 0);
    $('event-gift').classList.toggle('has-rockets', e.rockets > 0);
    $('event-reward').textContent = reward ? tr('event.tapGift') : '';
    $('event-reward').classList.remove('got');
    $('event-reward').hidden = !reward;
    const more = extras(e);
    $('event-extras').innerHTML = more.join('');
    $('event-extras').hidden = !more.length;
    $('event-themes').hidden = !e.themeChoice || Unlocks.vouchers() < 1;
    $('event-overlay').hidden = false;
    hooks.hold?.(true);
    $('event-card').focus({ preventScroll: true }); // (the popup, so keys go to it; no ring on a button)
  },

  /** The gift opens and says what it held (it's already in the wallet). */
  openGift() {
    if (!showing || opened) return;
    opened = true;
    $('event-gift').classList.add('open');
    $('event-reward').textContent = tr('event.got', { what: rewardText(showing) });
    $('event-reward').classList.add('got');
  },

  /** Close the popup (a toast says what was added if the gift wasn't opened), then the next event, if any. */
  close() {
    if (!showing) return;
    const e = showing;
    if (!opened && rewardText(e)) hooks.toast?.(tr('event.added', { what: rewardText(e) }));
    showing = null;
    $('event-overlay').hidden = true;
    hooks.hold?.(false);
    setTimeout(() => this.next(), 300); // another event, if two are on
  },
};
