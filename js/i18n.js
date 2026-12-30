// The game's text, ready for translation.
//
// Every word the game shows players lives in js/i18n/en-US.js (the puzzle
// words don't: they're the game itself). Code asks for text by its key with
// tr() (not t: t is a common local name in this code, e.g. a theme):
//   tr('menu.play')                          -> "Play"
//   tr('common.levelN', { n: 12 })           -> "Level 12"     ({name} fills in)
//   tr('count.star', { n: 3 })               -> "3 stars"      (plural: { one, other })
// The page's own text is marked in index.html instead, and filled in by
// applyI18n() when the game starts:
//   <button data-i18n="menu.play"></button>            its text
//   <p data-i18n-html="help.intro"></p>                its HTML (only our own markup)
//   <button data-i18n-attr="aria-label:play.restart;title:play.restart">
//
// A translation is another file like en-US.js (js/i18n/es.js) with the same
// keys; anything it leaves out falls back to English. Players pick one in
// Options (LANGUAGES, below); with none picked, the device's language is used.
//
// Plurals use the language's own rules (Intl.PluralRules): a value can be
// { zero, one, two, few, many, other } (English uses one and other), picked by
// the number in `count` if it's given, else `n`. '=1' is for exactly one, and goes
// before those: Vietnamese has one form for every number, and Filipino's `one` is
// for 2, 3 and 5 too. Numbers are put in as given:
// format them first where they need it, keeping the plain number for the plural:
//   tr('count.token', { n: num(1200), count: 1200 })   -> "1,200 tokens"
// (or countOf('count.token', 1200), which does just that).
import EN from './i18n/en-US.js';

let strings = EN;
let lang = 'en-US';
let plurals = new Intl.PluralRules(lang);
const missing = new Set(); // keys already warned about

/** The text for `key`, with {name} placeholders filled from `vars`. */
export function tr(key, vars = {}) {
  let s = strings[key] ?? EN[key];
  if (s === undefined) {
    if (!missing.has(key)) {
      missing.add(key);
      console.warn(`Lettersphere: no text for "${key}"`);
    }
    return key;
  }
  if (typeof s === 'object') {
    const n = Number(vars.count ?? vars.n ?? 0);
    s = s[`=${n}`] ?? s[plurals.select(n)] ?? s.other;
  }
  return s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

/**
 * The languages the game has: its tag (and file name, js/i18n/<tag>.js) ->
 * its name in itself, as the language picker in Options shows it. A new
 * language: its file, a line here, and a line in sw.js's list (offline).
 */
export const LANGUAGES = { 'en-US': 'English', es: 'Español', fil: 'Filipino', vi: 'Tiếng Việt' };

/** Other tags that devices use for a language the game has: Tagalog is Filipino. */
const SAME = { tl: 'fil' };

/**
 * The language to use: the one picked in Options (`saved`), else the
 * device's first language the game has ("es-MX" -> es), else English.
 */
export function pickLanguage(saved) {
  if (saved in LANGUAGES) return saved;
  const tags = Object.keys(LANGUAGES);
  for (const want of navigator.languages?.length ? navigator.languages : [navigator.language || '']) {
    const w = String(want).toLowerCase();
    const base = SAME[w.split('-')[0]] ?? w.split('-')[0];
    const tag = tags.find((t) => t.toLowerCase() === w) || tags.find((t) => t.split('-')[0] === base);
    if (tag) return tag;
  }
  return 'en-US';
}

/**
 * Use language `tag`: its file is loaded (only that one), then setLanguage.
 * English is built in; if a file can't load (offline before it was saved),
 * the game stays in English.
 */
export async function loadLanguage(tag) {
  if (tag === 'en-US' || !(tag in LANGUAGES)) return;
  try {
    const file = await import(`./i18n/${tag}.js`);
    setLanguage(tag, file.default);
  } catch (err) {
    console.warn(`Lettersphere: couldn't load the ${tag} text, so English it is`, err);
  }
}

/** A number written the language's way ("1,200" in English). */
export function num(n) {
  return Number(n).toLocaleString(lang);
}

/** Bonus points as shown to people: whole when whole, else as many decimals as needed (2.25, 0.5). */
export const showPoints = (n) => num(Math.round(n * 100) / 100);

/** A count with its word, e.g. countOf('count.token', 3) -> "3 tokens". */
export function countOf(key, n, vars = {}) {
  return tr(key, { ...vars, n: num(n), count: n });
}

/** The language in use (a BCP 47 tag, e.g. "en-US"). */
export function language() {
  return lang;
}

/**
 * Use a language's strings ({ key: text }, as in en-US.js) from now on, and
 * redo the page's own text. (loadLanguage calls it, once the file is there.)
 *
 * How the language is picked (built; js/app.js and Options):
 * - The saved choice is the `language` setting (js/storage.js Settings, so
 *   backups and cloud saves carry it and "Reset everything" keeps it). With
 *   none, pickLanguage() takes the device's first language the game has.
 * - js/app.js loads it (loadLanguage: only that file) before the page's text
 *   goes in, so players never see English first; offline before its file was
 *   saved, the game stays in English.
 * - Picking another one in Options saves it and reloads the game, so
 *   everything is drawn fresh in it, and the Android reminders are planned
 *   again in it (Reminder.start).
 *
 * Adding a language: copy en-US.js to js/i18n/<tag>.js and translate it, then
 * add it to LANGUAGES above and to sw.js's list (check-translations.mjs
 * checks all three). The names of the things in the Gallery go in
 * gallery/names/<tag>.js (check-gallery.mjs looks for them). Also look at:
 * - Right-to-left languages (Arabic, Hebrew): set
 *   document.documentElement.dir = 'rtl' here, and check the layout (the
 *   left-handed option, the round buttons and the arrows assume left-to-right).
 * - Fonts: --font in css/style.css is a rounded Latin font with system fonts
 *   after it; most scripts fall back fine, but check one or two (Japanese,
 *   Hindi) on Android and in a browser. Castle and Treasure have a font of
 *   their own, for Western Europe's letters only (css/themes-retro.css has
 *   another one for Vietnamese).
 * - Longer words (German, say): look at the buttons, the stats tiles, the
 *   perk rows and the win card on a phone.
 *
 * What stays English, by design: the puzzle words (the word lists and levels
 * are English) and their definitions (from the English Wiktionary), the
 * server's own error messages (api/), the moderation page, the solutions page,
 * the privacy policy, event messages (typed by the moderator), players' names
 * (and "Player" as stored on the leaderboards), the donation buttons (brand
 * names), and what index.html and manifest.webmanifest say for link previews,
 * search engines and installing (read before any script runs; the tab's title
 * does follow the language: page.title). Theme names live in js/themes.js as
 * well as here, because the server reads the English ones from that file.
 *
 * Translators: keep the keys and every {placeholder}, keep any HTML tags
 * (<b>, <br>), and give the plural forms the language needs. Players include
 * people reading English as a second language, so plain, short words are
 * best in every language. Check a translation with
 * node tools/check-translations.mjs: it lists missing and unknown keys,
 * plural forms the language needs, and placeholders or HTML tags that don't
 * match English.
 */
export function setLanguage(tag, table) {
  lang = tag;
  strings = table || EN;
  plurals = new Intl.PluralRules(tag);
  document.documentElement.lang = tag;
  applyI18n();
}

/** Fill in the page's marked text and labels (index.html), within `root`. */
export function applyI18n(root = document) {
  // the browser tab's title (index.html keeps the English one for link previews and search engines)
  if (root === document) document.title = tr('page.title');
  root.querySelectorAll('[data-i18n]').forEach((el) => (el.textContent = tr(el.dataset.i18n)));
  root.querySelectorAll('[data-i18n-html]').forEach((el) => (el.innerHTML = tr(el.dataset.i18nHtml)));
  root.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    for (const pair of el.dataset.i18nAttr.split(';')) {
      const [attr, key] = pair.split(':');
      if (attr && key) el.setAttribute(attr.trim(), tr(key.trim()));
    }
  });
}
