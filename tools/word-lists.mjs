// Reads the word lists in tools/, for the level generator and the level checks.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));

/**
 * The words in one of the lists: one a line, with # for notes. A line of
 * dictionary-add.txt can hold a few words and then their meaning
 * ("chocobo, chocobos | noun | A big …"): only its words count here.
 */
export function wordList(name) {
  return fs
    .readFileSync(path.join(HERE, name), 'utf8')
    .split('\n')
    .filter((line) => !line.startsWith('#'))
    .flatMap((line) => line.split('|')[0].split(','))
    .map((w) => w.trim())
    .filter(Boolean);
}

/**
 * The lists whose words are bonus words but never crossword answers: slang
 * and trade jargon, countries and peoples, and the words added by hand (names
 * from stories and games, short forms like "org").
 */
export const BONUS_ONLY_LISTS = ['bonus-only.txt', 'proper-words.txt', 'dictionary-add.txt'];
