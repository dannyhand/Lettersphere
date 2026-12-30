#!/usr/bin/env node
// The game's texts by key, in every language at once: to look at them side by side, and to
// change some of them after somebody has read a translation. Run:
//
//   node tools/claude/texts.mjs show nudges                  every key or English text with this in it
//   node tools/claude/texts.mjs show '^win\.' --lang vi      (a regular expression), beside one language
//   node tools/claude/texts.mjs same fil                     counted texts that are the same for every number
//   node tools/claude/texts.mjs set fil changes.txt          new texts for a language
//
// changes.txt has a line for each text: its key, " | " and the text. A counted one has its forms
// after each other: "count.star | {one} {n} bituin {other} {n} na bituin" ({=1} is for exactly one).
// Comments and the order of the file stay as they are. Prettier and check-translations.mjs come after.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const I18N = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../js/i18n');
const LANGUAGES = fs.readdirSync(I18N).map((file) => file.replace(/\.js$/, ''));

/** A language's texts: { key: text, or { one, other... } }. */
const load = async (tag) => (await import(pathToFileURL(path.join(I18N, `${tag}.js`)).href)).default;

/** A text on one line, a counted one with its forms after each other, as `set` takes them. */
const onOneLine = (text) =>
  typeof text === 'object'
    ? Object.entries(text)
        .map(([form, words]) => `{${form}} ${words}`)
        .join(' ')
    : (text ?? '(not there: shown in English)');

/** Print every text that `pattern` fits, by its key or its English, in English and in `tags`. */
async function show(pattern, tags) {
  const wanted = new RegExp(pattern, 'i');
  const tables = await Promise.all(tags.map(load));
  for (const [key, english] of Object.entries(await load('en-US'))) {
    if (!wanted.test(key) && !wanted.test(onOneLine(english))) continue;
    console.log(`${key} | ${onOneLine(english)}`);
    tags.forEach((tag, i) => console.log(`  ${tag.padEnd(4)}${onOneLine(tables[i][key])}`));
  }
}

/** Print the counted texts of a language that say the same for every number. */
async function same(tag) {
  for (const [key, text] of Object.entries(await load(tag)))
    if (typeof text === 'object' && 'one' in text && text.one === text.other)
      console.log(`${key} | ${text.other}`);
}

/** Put the texts that are in the file `list` into a language's file. */
async function set(tag, list) {
  const [file, texts, english] = [path.join(I18N, `${tag}.js`), await load(tag), await load('en-US')];
  let source = fs.readFileSync(file, 'utf8');
  let changed = 0;
  for (const line of fs.readFileSync(list, 'utf8').split('\n').filter(Boolean)) {
    const [, key, words] = line.match(/^(\S+) \| (.*)$/) ?? [];
    if (!(key in english)) throw new Error(`no such text: ${line}`);
    const forms = [
      ...words.matchAll(
        /\{(=\d+|zero|one|two|few|many|other)\} (.*?)(?= \{(?:=\d+|zero|one|two|few|many|other)\} |$)/g
      ),
    ];
    const text =
      typeof english[key] === 'object' ? Object.fromEntries(forms.map((m) => [m[1], m[2]])) : words;
    if (JSON.stringify(text) === JSON.stringify(texts[key])) console.log(`  (already so: ${key})`);
    // the entry: from its key to the next one, a comment, an empty line or the end
    const start = source.indexOf(`\n  '${key}':`);
    if (start < 0) throw new Error(`${key} isn't in ${tag}.js yet: add it by hand, where it is in en-US.js`);
    const rest = source.slice(start + 1);
    const end = start + 1 + rest.search(/\n(?=  '|  \/\/|\n|\};)/);
    source = `${source.slice(0, start)}\n  '${key}': ${JSON.stringify(text.normalize?.('NFC') ?? text)},${source.slice(end)}`;
    changed++;
  }
  fs.writeFileSync(file, source);
  console.log(
    `${changed} texts set in js/i18n/${tag}.js. Now: prettier, and node tools/check-translations.mjs`
  );
}

const [what, first, second] = process.argv.slice(2);
const only = process.argv.includes('--lang') && process.argv[process.argv.indexOf('--lang') + 1].split(',');
if (what === 'show' && first) await show(first, only || LANGUAGES.filter((tag) => tag !== 'en-US'));
else if (what === 'same' && first) await same(first);
else if (what === 'set' && second) await set(first, second);
else
  console.log(
    'show <pattern> [--lang vi,fil], same <language>, or set <language> <file> (see the top of this file)'
  );
