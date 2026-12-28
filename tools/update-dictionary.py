#!/usr/bin/env python3
"""Put dictionary-add.txt, dictionary-remove.txt and plain-meanings.txt into the game.

    python3 tools/update-dictionary.py

Run it after changing one of these lists. It changes data/words/ and
data/definitions/ to match them, and says what it changed:
- the words in dictionary-add.txt go in, with the meanings given there;
- the words in dictionary-remove.txt come out;
- a word that was added this way comes out once its line is gone;
- the words in plain-meanings.txt get the meanings given there. (One that has
  left that list keeps the meaning it had until the next full rebuild.)
Every other word stays exactly as it is. build-wordlist.sh does the same as
part of a full rebuild, but that downloads all of Wiktionary (2.5 GB) and can
change any word, so this is the one to use for a few words.
"""
import json
import os
import subprocess

from definition_rules import POS, file_of, points_to
from dictionary_lists import read_added, read_plain, read_words

HERE = os.path.dirname(os.path.abspath(__file__))
WORDS = os.path.join(HERE, '..', 'data', 'words')
DEFINITIONS = os.path.join(HERE, '..', 'data', 'definitions')


def read_table(name):
    """One definitions file ("ch", "titles") as { word: … }; empty if there isn't one yet."""
    path = os.path.join(DEFINITIONS, f'{name}.json')
    if not os.path.exists(path):
        return {}
    with open(path, encoding='utf8') as f:
        return json.load(f)


def write_table(name, table):
    """Write a definitions file in alphabetical order, packed the way build-definitions.py does; an empty one goes."""
    path = os.path.join(DEFINITIONS, f'{name}.json')
    if not table:
        os.remove(path)
        return
    with open(path, 'w', encoding='utf8') as f:
        f.write(json.dumps(dict(sorted(table.items())), ensure_ascii=False, separators=(',', ':')))


def some(words):
    """How many words, and the first few of them, for the report."""
    words = sorted(words)
    return f'{len(words):,}' + (f' ({", ".join(words[:8])}{"…" if len(words) > 8 else ""})' if words else '')


added = read_added()
keep_out = read_words('dictionary-remove.txt')
both = sorted(keep_out & set(added))
if both:
    raise SystemExit(f'in dictionary-add.txt and dictionary-remove.txt at once: {", ".join(both)}')
ours = {w: meaning for w, meaning in added.items() if meaning}
plain = read_plain()

# titles.json gives null for a word whose meaning is our own: that's how the
# ones that were added before, and have since left the list, are known
titles = read_table('titles')
dropped = {w for w, page in titles.items() if page is None} - set(ours)

# ---- the word lists ----
went_in, came_out, total = set(), set(), 0
for n in range(3, 13):
    path = os.path.join(WORDS, f'words-{n:02d}.txt')
    with open(path, encoding='utf8') as f:
        before = f.read().split()
    after = sorted((set(before) - keep_out - dropped) | {w for w in added if len(w) == n})
    total += len(after)
    if after != before:
        went_in |= set(after) - set(before)
        came_out |= set(before) - set(after)
        with open(path, 'w', encoding='utf8') as f:
            f.write('\n'.join(after) + '\n')

# ---- their meanings, in one file for each first two letters ----
files = {}
for w in set(ours) | keep_out | dropped:
    files.setdefault(w[:2], []).append(w)
new_meaning, changed_files = set(), 0
for name, words in files.items():
    before = read_table(name)
    after = dict(before)
    for w in words:
        if w in ours:
            after[w] = [ours[w]]
            if w not in went_in and before.get(w) != after[w]:
                new_meaning.add(w)
        else:
            # (with the meanings kept for its forms, like "desert verb": see build-definitions.py)
            for key in [w, *(f'{w} {pos}' for pos in {*POS.values(), 'proper noun'})]:
                after.pop(key, None)
    if after != before:
        write_table(name, after)
        changed_files += 1

# ---- the meanings in plain words, for words that are there already ----
tables = {name[:-5]: read_table(name[:-5]) for name in os.listdir(DEFINITIONS) if len(name) == 7}
before = {name: dict(table) for name, table in tables.items()}
unknown = set()
for word, meanings in plain.items():
    table = tables[file_of(word)]
    if ' ' in word or word in table:
        table[word] = meanings
    else:
        unknown.add(word)


def means(word, pos):
    """Does a word have a meaning of its own as this part of speech? ("found" the verb, not the past of "find")"""
    there = tables[file_of(word)].get(word, [])
    return any(item.startswith(f'{pos}|') and not points_to(item.split('|', 1)[1]) for item in there)


unused = {key for key in plain if ' ' in key and means(*key.split(' ', 1))}
# What a word meant as another part of speech is kept for the words that are a form of it: "post" is a
# noun there now, and "posted" still needs the verb (see build-definitions.py: "desert verb").
for table in tables.values():
    for meanings in list(table.values()):
        for pos, meaning in (item.split('|', 1) for item in meanings):
            base = points_to(meaning)
            if base not in plain or f'{base} {pos}' in plain or means(base, pos):
                continue
            old = [item for item in before[file_of(base)].get(base, []) if item.startswith(f'{pos}|')]
            if old:
                tables[file_of(base)].setdefault(f'{base} {pos}', old)


def pointed_to():
    """The entries like "desert verb" that the game can still show: those that a word there points to, itself or
    through another one (as meaningBehind() in js/definitions.js looks for them)."""
    seen = set()
    queue = [item for table in tables.values() for key, meanings in table.items() if ' ' not in key for item in meanings]
    while queue:
        pos, meaning = queue.pop().split('|', 1)
        base = points_to(meaning)
        key = f'{base} {pos}'
        if base and key not in seen and not means(base, pos):
            seen.add(key)
            queue += tables.get(file_of(base), {}).get(key, [])
    return seen


# The rest were for words that have left the dictionary, or have another meaning now
wanted = pointed_to()
for table in tables.values():
    for key in [key for key in table if ' ' in key and key not in wanted]:
        del table[key]
for name, table in tables.items():
    if table != before[name]:
        write_table(name, table)
        new_meaning |= {w for w in table if ' ' not in w and table[w] != before[name].get(w)}
        changed_files += 1

# ---- titles.json: our own meanings have no page on Wiktionary to link to ----
pages = {w: page for w, page in titles.items() if page is not None and w not in keep_out}
pages.update({w: None for w in ours})
if pages != titles:
    write_table('titles', pages)

subprocess.run(['node', os.path.join(HERE, 'definitions-manifest.mjs')], check=True)
print(f'words put in: {some(went_in)}')
print(f'words taken out: {some(came_out)}')
print(f'words that were there already, with a new meaning: {some(new_meaning)}')
if unknown:
    print(f"words in plain-meanings.txt that aren't in the dictionary: {some(unknown)}")
if unused:
    print(f"lines in plain-meanings.txt for a word's forms, which show its own meaning instead: {some(unused)}")
bare = {w for w, meaning in added.items() if not meaning and w not in read_table(w[:2])}
if bare:
    print(f'words with no meaning until the next build-wordlist.sh: {some(bare)}')
print(f'{total:,} words in all; {changed_files} definition files changed')
print('Now run: node tools/check-levels.mjs')
