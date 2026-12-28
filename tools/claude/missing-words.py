#!/usr/bin/env python3
"""Everyday words that aren't in the dictionary, to go through by hand. Run it after a full rebuild
(build-wordlist.sh): its rules, or Wiktionary's labels, can throw out a word that everyone knows.

    python3 tools/claude/missing-words.py            the words that most people know
    python3 tools/claude/missing-words.py --rare     and less common ones
    python3 tools/claude/missing-words.py --all      also those that are kept out on purpose

The everyday words are SCOWL's (from the wordlist-english package), with its own lists for American,
British and Canadian spellings: "aluminum" was only in one of those. Two lists come out:

1. the ones that aren't in, by the list in tools/ that keeps them out. In none of them: every meaning
   they have on Wiktionary is labelled as unkind, old, or short for something ("lanky", "azalea", "condo");
2. the ones that aren't in, though a form of theirs is: "corgis", but not "corgi".

Words to put in go in dictionary-add.txt ("Putting words in" in TOOLS.md). The 84 that were left in
December 2026 are fine as they are: odd plurals, misspellings, and unkind words.
"""
import argparse, base64, collections, json, pathlib, re, subprocess, sys

REPO = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO / 'tools'))
from definition_rules import points_to
from dictionary_lists import read_words

GENERATED = ('technical-words.txt', 'usage-words.txt')
ON_PURPOSE = ('dictionary-remove.txt', 'sexual-words.txt', 'refused in player names')


def everyday(rare):
    """The words people know: { word: SCOWL's size for it }, small for the most common ones."""
    script = """const lists = require('wordlist-english'), sizes = Object.create(null);
      for (const [name, words] of Object.entries(lists)) {
        const [, land, size] = name.match(/^english\\/(?:(american|british|canadian)\\/)?(\\d+)$/) ?? [];
        for (const word of size ? words : []) sizes[word] = Math.min(sizes[word] ?? 99, size);
      }
      console.log(JSON.stringify(sizes));"""
    out = subprocess.run(['node', '-e', script], cwd=REPO / 'tools', capture_output=True, text=True, check=True).stdout
    most = 70 if rare else 60
    return {w: size for w, size in json.loads(out).items() if size <= most and re.fullmatch('[a-z]{3,12}', w)}


def refused(words):
    """Those of these words that can't be in a player's name either (js/name-filter-data.js has them encoded)."""
    packed = re.search(r"BLOCKED_B64 =\s*'([^']*)'", (REPO / 'js/name-filter-data.js').read_text(encoding='utf8'))[1]
    terms = {term.lstrip('=') for term in base64.b64decode(packed).decode('utf8').split('\n')}
    longer = [term for term in terms if len(term) > 3]
    return {word for word in words if word in terms or any(term in word for term in longer)}


def show(title, words):
    """Print a list, if there's anything in it."""
    if words:
        print(f'\n{title} ({len(words)}): {" ".join(sorted(words))}')


def main(a):
    """Print both lists."""
    words = {w for f in (REPO / 'data/words').glob('*.txt') for w in f.read_text().split()}
    known = everyday(a.rare)
    out = known.keys() - words
    lists = {name: read_words(name) for name in (*ON_PURPOSE[:2], *GENERATED)}
    lists[ON_PURPOSE[2]] = refused(out)
    missing = collections.defaultdict(set)
    for word in out:
        missing[next((name for name in lists if word in lists[name]), 'in none of the lists')].add(word)
    for reason, found in missing.items():
        if a.all or reason not in ON_PURPOSE:
            show(reason, found)
    forms = collections.defaultdict(set)
    for f in (REPO / 'data/definitions').glob('??.json'):
        for word, meanings in json.loads(f.read_text(encoding='utf8')).items():
            base = points_to(meanings[0].split('|', 1)[1])
            if word in words and base in known and base not in words:
                forms[base].add(word)
    show('not in, though a form of it is', {base for base in forms if a.all or not any(base in lists[name] for name in ON_PURPOSE)})
    left = sum(len(found) for reason, found in missing.items() if reason not in ON_PURPOSE)
    print(f'\n{left} to look at, of the {len(known):,} words that people know')


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('--rare', action='store_true', help='less common words too')
    p.add_argument('--all', action='store_true', help='also the words that are kept out on purpose')
    main(p.parse_args())
