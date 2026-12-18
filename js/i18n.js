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
// A translation is another file like en-US.js (say js/i18n/es.js) with the
// same keys; anything it leaves out falls back to English. Picking one isn't
// built yet: setLanguage() is where a language switch would plug in.
//
// Plurals use the language's own rules (Intl.PluralRules): a value can be
// { zero, one, two, few, many, other } (English uses one and other), picked by
// the number in `count` if it's given, else `n`. Numbers are put in as given:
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
  if (typeof s === 'object') s = s[plurals.select(Number(vars.count ?? vars.n ?? 0))] ?? s.other;
  return s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

/** A number written the language's way ("1,200" in English). */
export function num(n) {
  return Number(n).toLocaleString(lang);
}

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
 * redo the page's own text. (For the language switch to come.)
 *
 * Building the language picker: notes for whoever does it
 *
 * Done already: tr()/countOf() read the new table at once, plurals follow the
 * language's rules, <html lang> changes, and applyI18n() refills everything
 * marked in index.html. Dates, the calendar's weekday letters and "5 minutes
 * ago" use language() through the browser's Intl, so they follow too.
 *
 * Still to do:
 * 1. The files. One per language in js/i18n/ (es.js, pt-BR.js...), copied
 *    from en-US.js. Add each to the list in sw.js, or it won't work offline
 *    (the Android build copies the whole js/ folder already). Load only the
 *    one chosen, with import(`./i18n/${tag}.js`), rather than importing them
 *    all here: each is about 40 KB.
 * 2. Remembering the choice. A setting in js/storage.js (DEFAULT_SETTINGS,
 *    e.g. language: '' for "the device's language"). Settings already go in
 *    backups and cloud saves and survive "Reset everything". With no choice
 *    made, navigator.languages could pick the first language there's a file
 *    for, else en-US.
 * 3. Startup. js/app.js calls applyI18n() before anything is drawn (the page
 *    is hidden by the html.text-wait class until then). Load the saved
 *    language before that call, so players never see English first. The
 *    import is async: top-level await in app.js works, but keep it quick, and
 *    fall back to English if the file fails to load (offline, first visit).
 * 4. The picker. A row in Options (index.html, with its label in en-US.js).
 *    Show each language by its own name ("Español", not "Spanish"), which
 *    Intl.DisplayNames(tag, { type: 'language' }).of(tag) can give.
 * 5. Redrawing after a switch. Only index.html's marked text changes here:
 *    whatever JS has already drawn keeps the old words until it's drawn again.
 *    Redraw the screen showing (show() in js/app.js runs its render function),
 *    plus anything open: the play screen's labels (game.updateWallet(), the
 *    level label), Help (built fresh each time it opens) and the win card.
 *    Simplest: save the choice and location.reload(), as Reset already does.
 * 6. Android reminders. Their text is set when they're planned, up to two
 *    weeks ahead: call Reminder.plan() (js/reminder.js) after a switch.
 * 7. Right-to-left languages (Arabic, Hebrew). Also set
 *    document.documentElement.dir = 'rtl' here, and check the layout: the
 *    left-handed option, the round buttons and the arrows assume left-to-right.
 * 8. Fonts. --font in css/style.css is a rounded Latin font with system
 *    fonts after it; most scripts fall back fine, but check one or two (e.g.
 *    Japanese, Hindi) on Android and in a browser.
 * 9. Longer words. German and others run longer than English: look at the
 *    buttons, the stats tiles, the perk rows and the win card on a phone.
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
