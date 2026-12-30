#!/usr/bin/env node
// Checks the game's text (js/i18n/). Run:  node tools/check-translations.mjs [js/i18n/es.js ...]
//
// 1. English (js/i18n/en-US.js) against the code: every key that js/*.js,
//    gallery/gallery.js or index.html asks for must be there. Keys nothing
//    seems to use are listed as a warning (a key built from pieces, like
//    `stats.${name}`, counts as used).
// 2. Each translation (every other file in js/i18n/, or the ones named) against
//    English:
//    - keys missing from it (they'd show in English) and keys English doesn't
//      have (spelling mistakes, or left over after a key was renamed);
//    - plurals: a { one, other } value must be one in the translation too,
//      with every form its counts use (Intl.PluralRules: Russian needs one,
//      few, many and other; Japanese only other), and a plain text must stay
//      plain. '=1' (for exactly one) may be added to them;
//    - {placeholders}: none left out, none made up (a made-up one would show
//      as "{name}" in the game);
//    - HTML tags (<b>, <br>, <small>): the same ones as in English.
// Exit code 1 if anything is wrong (a missing key in a translation is only a
// warning: it falls back to English), so it can run before a release.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const I18N = path.join(ROOT, 'js', 'i18n');
/** A language file's words: its default export, { key: text }. */
const load = async (file) => (await import(pathToFileURL(file).href)).default;
const EN = await load(path.join(I18N, 'en-US.js'));
let errors = 0;
let warnings = 0;
/** Count and print something that's wrong (the check fails). */
const error = (msg) => (errors++, console.log('  ✗ ' + msg));
/** Count and print something worth a look (the check still passes). */
const warn = (msg) => (warnings++, console.log('  ! ' + msg));
// Text that stays in English in every language, so translations leave it out:
// the menu's "Switch to English", for someone who can't read the language in use.
const ENGLISH_ONLY = new Set(['menu.switchToEnglish']);

// ---------- 1. English against the code ----------
console.log('en-US.js against the code');
const scripts = fs
  .readdirSync(path.join(ROOT, 'js'))
  .filter((f) => f.endsWith('.js'))
  .map((f) => 'js/' + f);
const code = [...scripts, 'gallery/gallery.js'].map((file) => ({
  file,
  src: fs.readFileSync(path.join(ROOT, file), 'utf8'),
}));
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const asked = new Map(); // key -> where it's asked for
/** Note that the code asks for `key`, and the first file it was seen in. */
const ask = (key, where) => asked.has(key) || asked.set(key, where);
const patterns = []; // keys built from pieces, as regexes
const prefixes = new Set(); // 'lb.notPlayed' passed to a helper that adds '.<period>'
for (const { file, src } of code) {
  // tr('key'), countOf('key', n), tr(x ? 'key.a' : 'key.b'): the quoted keys before the first comma
  for (const m of src.matchAll(/\b(?:tr|countOf)\(\s*([^,{)`]*)/g))
    for (const k of m[1].matchAll(/'([A-Za-z][\w]*\.[\w.]+)'/g)) ask(k[1], file);
  // `stats.${name}`, in a tr() or on its way to one (tr(x ? 'key.a' : `key.${b}`)): any key of that
  // shape counts as used
  for (const m of src.matchAll(/`([a-z]\w*\.[\w.]*\$\{[^`]*)`/g))
    patterns.push(new RegExp('^' + m[1].replace(/\./g, '\\.').replace(/\$\{[^}]+\}/g, '[\\w.-]+') + '$'));
  // any other 'a.b' text in the code that starts some keys (e.g. per('lb.notPlayed'))
  for (const m of src.matchAll(/'([a-z][\w]*\.[\w.]+)'/g)) prefixes.add(m[1]);
}
for (const m of html.matchAll(/data-i18n(?:-html)?="([^"]+)"/g)) ask(m[1], 'index.html');
for (const m of html.matchAll(/data-i18n-attr="([^"]+)"/g))
  for (const pair of m[1].split(';')) if (pair.includes(':')) ask(pair.split(':')[1].trim(), 'index.html');

for (const [key, where] of asked)
  if (!(key in EN)) error(`"${key}" (asked for in ${where}) isn't in en-US.js`);
const unused = Object.keys(EN).filter(
  (k) =>
    !asked.has(k) &&
    !patterns.some((p) => p.test(k)) &&
    ![...prefixes].some((p) => k === p || k.startsWith(p + '.'))
);
for (const k of unused) warn(`"${k}" doesn't seem to be used`);
console.log(`  ${Object.keys(EN).length} keys, ${asked.size} asked for by name\n`);

// ---------- 2. Each translation against English ----------
/** The names of a text's placeholders: "{n} of {total}" -> { n, total }. */
const placeholders = (s) => new Set([...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]));
/**
 * The HTML tags in a text, as one sorted string ("</b> <b"), so a
 * translation's can be compared with the English text's.
 */
const tags = (s) =>
  [...s.matchAll(/<\/?([a-z]+)/gi)]
    .map((m) => m[0].toLowerCase())
    .sort()
    .join(' ');
/**
 * Every text of an entry: a plain one is one text, a counted one ({ one: …,
 * other: … }) has a text for each form.
 */
const forms = (v) => (typeof v === 'object' ? Object.values(v) : [v]);

const named = process.argv.slice(2);
const files = named.length
  ? named.map((f) => path.resolve(f))
  : fs
      .readdirSync(I18N)
      .filter((f) => f.endsWith('.js') && f !== 'en-US.js')
      .map((f) => path.join(I18N, f));
if (!files.length) console.log('No translations yet (js/i18n/ has only en-US.js).');
// Each language must be in the picker's list (js/i18n.js LANGUAGES) and in
// sw.js's (so it works offline).
const i18nSrc = fs.readFileSync(path.join(ROOT, 'js', 'i18n.js'), 'utf8');
const listed = new Set(
  [...(i18nSrc.match(/LANGUAGES = \{([^}]*)\}/)?.[1] ?? '').matchAll(/'?([\w-]+)'?\s*:/g)].map((m) => m[1])
);
const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
for (const f of fs.readdirSync(I18N).filter((f) => f.endsWith('.js'))) {
  const tag = path.basename(f, '.js');
  if (!listed.has(tag)) error(`js/i18n/${f} isn't in LANGUAGES in js/i18n.js (the language picker)`);
  if (!swSrc.includes(`'i18n/${tag}'`))
    error(`js/i18n/${f} isn't in sw.js's list (it wouldn't work offline)`);
}

for (const file of files) {
  const tag = path.basename(file, '.js'); // the file's name is its language: es.js, pt-BR.js
  console.log(path.relative(ROOT, file));
  let T;
  try {
    T = await load(file);
    Intl.getCanonicalLocales(tag);
  } catch (e) {
    error(`can't read it: ${e.message}`);
    continue;
  }
  // the plural forms its counts need: "other" (the fallback) and every form
  // whole numbers up to 10,000 use. (Spanish also has "many", but only for
  // round millions, which the game never counts.)
  const rules = new Intl.PluralRules(tag);
  const needs = [...new Set(['other', ...Array.from({ length: 10001 }, (_, i) => rules.select(i))])];
  const known = rules.resolvedOptions().pluralCategories;
  const missing = Object.keys(EN).filter((k) => !(k in T) && !ENGLISH_ONLY.has(k));
  for (const k of ENGLISH_ONLY) if (k in T) error(`"${k}" stays in English: leave it out of the translation`);
  if (missing.length) {
    warn(`${missing.length} key(s) missing (shown in English):`);
    for (const k of missing) console.log(`      ${k}: ${JSON.stringify(EN[k]).slice(0, 80)}`);
  }
  for (const k of Object.keys(T)) if (!(k in EN)) error(`"${k}" isn't a key in en-US.js`);

  for (const [k, v] of Object.entries(T)) {
    const en = EN[k];
    if (en === undefined) continue;
    const plural = typeof en === 'object';
    if (plural !== (typeof v === 'object' && v !== null)) {
      error(`"${k}" should be ${plural ? 'a plural ({ one, other, ... })' : 'plain text'}`);
      continue;
    }
    if (forms(v).some((f) => typeof f !== 'string')) {
      error(`"${k}" has something that isn't text`);
      continue;
    }
    if (plural) {
      for (const c of needs) if (!(c in v)) error(`"${k}" needs its "${c}" form for ${tag}`);
      // ('=1' is for exactly one, whatever the language's own forms are: tr() in js/i18n.js)
      for (const c of Object.keys(v))
        if (!known.includes(c) && !/^=\d+$/.test(c)) warn(`"${k}": ${tag} never uses "${c}"`);
      // a language whose form for 1 is also for other numbers must say the number there
      const forOne = rules.select(1);
      const wider = Array.from({ length: 100 }, (_, i) => i + 2).some((n) => rules.select(n) === forOne);
      if (wider && placeholders(en.other).has('n') && !placeholders(v[forOne] ?? '').has('n'))
        error(
          `"${k}": "${forOne}" is for other numbers than 1 too in ${tag}, so it needs {n} ("=1" is for just one)`
        );
    }
    // placeholders: the English ones (all forms together); the "other" form must keep them all
    const enPh = new Set(forms(en).flatMap((f) => [...placeholders(f)]));
    for (const f of forms(v))
      for (const p of placeholders(f)) if (!enPh.has(p)) error(`"${k}" has {${p}}, which English doesn't`);
    const enOther = placeholders(plural ? en.other : en);
    const tOther = placeholders(plural ? (v.other ?? '') : v);
    for (const p of enOther) if (!tOther.has(p)) error(`"${k}" leaves out {${p}}`);
    // HTML: the same tags as English
    const enText = plural ? en.other : en;
    if (tags(plural ? (v.other ?? '') : v) !== tags(enText)) {
      const list = [...new Set([...enText.matchAll(/<([a-z]+)/gi)].map((m) => `<${m[1]}>`))].join(' ');
      error(`"${k}" should have the same HTML tags as English (${list || 'none'})`);
    }
  }
  const toTranslate = Object.keys(EN).length - ENGLISH_ONLY.size;
  console.log(`  ${toTranslate - missing.length} of ${toTranslate} keys translated\n`);
}

console.log(
  errors ? `${errors} problem(s), ${warnings} warning(s)` : `OK${warnings ? `, ${warnings} warning(s)` : ''}`
);
process.exit(errors ? 1 : 0);
