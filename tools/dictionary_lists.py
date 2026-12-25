"""Reads the hand-made lists that put words in the dictionary or keep them out.

Used by filter.py, build-definitions.py and update-dictionary.py, so all three
read dictionary-add.txt the same way.
"""
import os
import re

from definition_rules import MAX_LEN

HERE = os.path.dirname(os.path.abspath(__file__))


def read_words(name):
    """The words in one of the lists in tools/, one a line (# starts a note); none if the file isn't there."""
    path = os.path.join(HERE, name)
    if not os.path.exists(path):
        return set()
    with open(path, encoding='utf8') as f:
        return {line.strip() for line in f if line.strip() and not line.startswith('#')}


def read_added():
    """
    The words in dictionary-add.txt, each with the meaning the game shows for
    it: { 'chocobo': 'noun|A big, friendly bird…', 'chocobos': 'noun|plural of
    chocobo' }. A word on a line of its own, with no meaning, gives None: it
    keeps Wiktionary's. A line that isn't right stops the script and says
    which one it is.
    """
    added = {}
    with open(os.path.join(HERE, 'dictionary-add.txt'), encoding='utf8') as f:
        lines = f.read().split('\n')
    for number, line in enumerate(lines, 1):
        line = line.strip()
        if not line or line.startswith('#'):
            continue

        def wrong(why):
            """Stop here, saying what's wrong with this line."""
            raise SystemExit(f'tools/dictionary-add.txt, line {number}: {why}\n  {line}')

        parts = [p.strip() for p in line.split('|')]
        words = [w.strip() for w in parts[0].split(',')]
        if len(parts) not in (1, 3) or not all(parts):
            wrong('write it as "word, plural | part of speech | meaning"')
        for w in words:
            if not re.fullmatch('[a-z]{3,12}', w):
                wrong(f'"{w}" isn\'t 3 to 12 letters, a to z')
            if w in added:
                wrong(f'"{w}" is in the list twice')
            added[w] = None
        if len(parts) == 3:
            pos, meaning = parts[1:]
            if not re.fullmatch('[a-z ]{1,20}', pos):
                wrong(f'"{pos}" isn\'t a part of speech')
            if len(meaning) > MAX_LEN:
                wrong(f'the meaning has {len(meaning)} characters ({MAX_LEN} at most)')
            added[words[0]] = f'{pos}|{meaning}'
            for w in words[1:]:
                added[w] = f'{pos}|plural of {words[0]}'
    return added
