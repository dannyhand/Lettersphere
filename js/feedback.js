// Feedback: what a player wants Danny to know. "Send feedback" in Options is for
// a problem or an idea, and a word's card (its meaning, or a clue) has "Report
// this word" or "Report this clue". It's all read on the moderation page's
// Feedback tab (api/leaderboard.php keeps it).
//
// A message waits on this device (the "outbox") until the server has it, so it
// can be written offline too: it goes out when the game starts, when the
// connection comes back and when the game is opened again. Each has a key of its
// own, so the server keeps one that's sent twice only once.
//
// With it goes what helps to find a problem: the game's version, the app or
// website, the device, the language, the theme and the window's size (about()).
// The privacy policy (privacy/) and the card say so. Nobody can be answered: an
// address would be personal information, so the card says where to write instead.
import { CONFIG } from './config.js';
import { Store } from './storage.js';
import { Native } from './native.js';
import { Leaderboard } from './leaderboard.js';
import { APP_NAMES } from './cloud.js';
import { Shuffle } from './shuffle.js';
import { language, num, tr } from './i18n.js';

/** The element with this id. */
const $ = (id) => document.getElementById(id);

// The choices on the card, by what it's about. (FEEDBACK_KINDS in
// api/leaderboard.php takes these, and the moderation page has words for them.)
const MESSAGE = ['problem', 'idea', 'other'];
const REASONS = {
  word: ['notWord', 'meaning', 'rude', 'other'],
  clue: ['gives', 'unclear', 'rude', 'other'],
};
const MAX = 1000; // characters in a message (FEEDBACK_MAX there)
const NEARLY = 100; // the card counts them down from here

const OUTBOX = 'feedbackOutbox';
const OUTBOX_MAX = 20; // messages waiting on this device, at most
const TOO_OLD_MS = 60 * 24 * 3600 * 1000; // one that couldn't be sent for this long is given up

// Browsers, by what they call themselves: the first of these that's in there
// (most of them also say "Chrome" and "Safari").
const BROWSERS = {
  Edg: 'Edge',
  OPR: 'Opera',
  SamsungBrowser: 'Samsung Internet',
  FxiOS: 'Firefox',
  Firefox: 'Firefox',
  CriOS: 'Chrome',
  Chrome: 'Chrome',
  Version: 'Safari',
};

let hooks = {}; // { toast(text), hold(), level() } from js/app.js
let about = null; // what the card is for: { kind: 'word' | 'clue', word }, or {} for a message
let chosen = ''; // the choice that's picked on it ('' for none yet)
let from = null; // what had the focus before it
let sending = false;
// What was written and not sent yet, by what it was about: closing the card
// (a tap beside it is enough) doesn't lose it.
const drafts = new Map();

/** The messages waiting to be sent, oldest first. Anything else in there, or too old, is left out. */
const outbox = () => {
  const list = Store.get(OUTBOX, []);
  return (Array.isArray(list) ? list : []).filter(
    (m) => m && typeof m.key === 'string' && Date.now() - m.at < TOO_OLD_MS
  );
};

/** The device and the browser, in a few words ("Android 14, Chrome 141"), from what the browser says about itself. */
function deviceName() {
  const ua = navigator.userAgent;
  /** The version after this name in it ("141" for "Chrome/141.0"), or ''. */
  const after = (name) => ua.match(new RegExp(`${name}[/ ]?(\\d+([._]\\d+)?)`))?.[1].replace('_', '.') || '';
  // (Chrome says "Android 10; K" on every phone, whatever it has)
  const android = /Android 10; K\)/.test(ua) ? 'Android' : `Android ${after('Android')}`;
  const system = /Android/.test(ua)
    ? android
    : /iPhone|iPad/.test(ua)
      ? `iOS ${after('OS')}`
      : /Windows/.test(ua)
        ? 'Windows'
        : /Mac OS X/.test(ua)
          ? 'Mac'
          : /Linux|CrOS/.test(ua)
            ? 'Linux'
            : '';
  const which = Object.keys(BROWSERS).find((name) => ua.includes(`${name}/`));
  const browser = which ? `${BROWSERS[which]} ${parseInt(after(which), 10) || ''}` : '';
  return [system, browser]
    .map((s) => s.trim())
    .filter(Boolean)
    .join(', ');
}

/** What goes with a message to help find a problem (FEEDBACK_ABOUT in api/leaderboard.php). In English, for the moderation page. */
const surroundings = () => ({
  version: CONFIG.VERSION,
  app: !Native.isApp
    ? location.host + location.pathname.replace(/[^/]*$/, '')
    : CONFIG.PLAY_STORE_BUILD
      ? 'Google Play app'
      : APP_NAMES[Native.platform] || 'App',
  device: deviceName(),
  language: language(),
  theme: Shuffle.active(),
  size: `${innerWidth} × ${innerHeight}`,
});

/** What a draft is kept under. */
const draftOf = () => `${about.kind || 'message'} ${about.word || ''}`;

/** What's written on the card (an emoji cut in half at the end would make the request invalid). */
const written = () =>
  $('feedback-text')
    .value.trim()
    .replace(/[\uD800-\uDBFF]$/, '');

/** Show which choice is picked, whether there's enough to send, and how much room is left once it's nearly full. */
function refresh() {
  for (const b of $('feedback-choices').children) {
    const on = b.dataset.choice === chosen;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on);
  }
  const text = written();
  // a report needs a reason, and something written if it's "Something else"; a message needs what it says
  $('feedback-send').disabled = about.kind ? !chosen || (chosen === 'other' && !text) : !text;
  const left = MAX - $('feedback-text').value.length;
  $('feedback-left').hidden = left > NEARLY;
  $('feedback-left').textContent = tr('feedback.left', { n: num(left) });
}

/** Send what's waiting, oldest first, until one can't get through (it's tried again later). One run at a time. */
async function sendWaiting() {
  if (sending || !Leaderboard.enabled) return;
  sending = true;
  try {
    for (let m; (m = outbox()[0]);) {
      const { at, ...message } = m;
      // (how long ago: a phone with its clock set wrong doesn't matter then)
      if (
        !(await Leaderboard.feedback({ ...message, ago: Math.max(0, Math.round((Date.now() - at) / 1000)) }))
      )
        return;
      // off the list. Read again: another may have been written meanwhile.
      const done = m.key;
      Store.set(
        OUTBOX,
        outbox().filter((x) => x.key !== done)
      );
    }
  } finally {
    sending = false;
  }
}

export const Feedback = {
  /** Can feedback be sent from this build (it goes to the leaderboard's server)? */
  get enabled() {
    return Leaderboard.enabled;
  },

  /**
   * Wire up the card, and send what's waiting (once, at the start). `hooks`: toast(text), hold()
   * (the card opened or closed: a level's timer stops, or runs again), level() (the key of the
   * level on the screen, "" on any other page).
   */
  init(h) {
    hooks = h;
    if (!this.enabled) return;
    $('feedback-close').addEventListener('click', () => this.close());
    $('feedback-overlay').addEventListener('click', (e) => {
      if (e.target === $('feedback-overlay')) this.close();
    });
    // Escape in the box to write in, which the game's own keys leave alone. (It stops here: with
    // this card gone, they'd close the word's card under it too.)
    $('feedback-text').addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      this.close();
    });
    $('feedback-text').addEventListener('input', refresh);
    // one of the choices: it takes the place of the one that was picked
    $('feedback-choices').addEventListener('click', (e) => {
      const choice = e.target.closest('button')?.dataset.choice;
      if (!choice) return;
      chosen = choice;
      refresh();
    });
    // Send (nothing leaves the page this way: the card is a form for the keyboard's sake)
    $('feedback-card').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!$('feedback-send').disabled) this.send();
    });
    addEventListener('online', sendWaiting);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') sendWaiting();
    });
    sendWaiting();
  },

  /**
   * The button under a word's meaning ("Report this word", kind 'word') or under a clue ("Report
   * this clue", kind 'clue'). Null where feedback can't be sent.
   */
  reportButton(kind, word) {
    if (!this.enabled) return null;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'report-link';
    b.textContent = tr(`feedback.report.${kind}`);
    b.addEventListener('click', () => this.open({ kind, word }));
    return b;
  },

  /** Open the card: for a message, or with { kind, word } to report a word or a clue. */
  open(what = {}) {
    about = what;
    const { kind, word } = about;
    const draft = drafts.get(draftOf()) || { chosen: '', text: '' };
    chosen = draft.chosen;
    $('feedback-title').textContent = tr(kind ? `feedback.report.${kind}` : 'feedback.send');
    // (a clue's word isn't found yet: the card doesn't say it)
    $('feedback-word').hidden = kind !== 'word';
    $('feedback-word').textContent = kind === 'word' ? word : '';
    $('feedback-choices').replaceChildren(
      ...(kind ? REASONS[kind] : MESSAGE).map((choice) => {
        // a round button for each choice
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.choice = choice;
        b.textContent = tr(`feedback.choice.${choice}`);
        return b;
      })
    );
    $('feedback-text').value = draft.text;
    $('feedback-text').maxLength = MAX;
    $('feedback-text').placeholder = tr(kind ? 'feedback.more' : 'feedback.write');
    $('feedback-text').setAttribute('aria-label', $('feedback-text').placeholder);
    $('feedback-answer').hidden = !!kind;
    $('feedback-answer').textContent = tr('feedback.answer', { email: CONFIG.EMAIL });
    refresh();
    from = document.activeElement;
    $('feedback-overlay').hidden = false;
    hooks.hold?.();
    // The keys go to the card. With a mouse, straight to where a message is written (on a phone
    // that would bring up the keyboard, over half of the card).
    const mouse =
      matchMedia('(hover: hover) and (pointer: fine)').matches &&
      !document.documentElement.classList.contains('controller');
    $(mouse && !kind ? 'feedback-text' : 'feedback-card').focus({ preventScroll: true });
  },

  /** Close the card. What was written is kept until the game is closed, in case it's opened again. */
  close() {
    if ($('feedback-overlay').hidden) return;
    drafts.set(draftOf(), { chosen, text: $('feedback-text').value });
    $('feedback-overlay').hidden = true;
    hooks.hold?.();
    from?.focus?.({ preventScroll: true });
  },

  /** Send what's on the card: put it with those waiting, close the card, and say thank you. */
  send() {
    const { kind, word = '' } = about;
    const message = {
      key: Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) =>
        b.toString(16).padStart(2, '0')
      ).join(''),
      at: Date.now(),
      kind: kind || chosen || 'other',
      reason: kind ? chosen : '',
      word,
      text: written(),
      level: hooks.level?.() || '',
      about: surroundings(),
    };
    Store.set(OUTBOX, [...outbox(), message].slice(-OUTBOX_MAX));
    this.close();
    drafts.delete(draftOf());
    sendWaiting();
    hooks.toast?.(tr(navigator.onLine === false ? 'feedback.thanksLater' : 'feedback.thanks'));
  },
};
