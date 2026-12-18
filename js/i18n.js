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
  root.querySelectorAll('[data-i18n]').forEach((el) => (el.textContent = tr(el.dataset.i18n)));
  root.querySelectorAll('[data-i18n-html]').forEach((el) => (el.innerHTML = tr(el.dataset.i18nHtml)));
  root.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    for (const pair of el.dataset.i18nAttr.split(';')) {
      const [attr, key] = pair.split(':');
      if (attr && key) el.setAttribute(attr.trim(), tr(key.trim()));
    }
  });
}
