"""Reads the hand-made lists that put words in the dictionary, keep them out, or give them a meaning.

Used by filter.py, build-definitions.py and update-dictionary.py, so all three
read them the same way.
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


def rows(name):
    """
    Each line of a hand-made list with bars in it, as its parts and a function that stops the script and
    says what's wrong with the line. Notes (#) and empty lines are left out.
    """
    with open(os.path.join(HERE, name), encoding='utf8') as f:
        lines = f.read().split('\n')
    for number, line in enumerate(lines, 1):
        line = line.strip()
        if not line or line.startswith('#'):
            continue

        def wrong(why):
            """Stop here, saying what's wrong with this line."""
            raise SystemExit(f'tools/{name}, line {number}: {why}\n  {line}')

        yield [part.strip() for part in line.split('|')], wrong


def as_kept(pos, meaning, wrong):
    """A meaning as the definition files keep it: 'noun|A big, friendly bird…'."""
    if not re.fullmatch('[a-z ]{1,20}', pos):
        wrong(f'"{pos}" isn\'t a part of speech')
    if len(meaning) > MAX_LEN:
        wrong(f'the meaning has {len(meaning)} characters ({MAX_LEN} at most)')
    return f'{pos}|{meaning}'


def read_added():
    """
    The words in dictionary-add.txt, each with the meaning the game shows for
    it: { 'chocobo': 'noun|A big, friendly bird…', 'chocobos': 'noun|plural of
    chocobo' }. A word on a line of its own, with no meaning, gives None: it
    keeps Wiktionary's.
    """
    added = {}
    for parts, wrong in rows('dictionary-add.txt'):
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
            added[words[0]] = as_kept(pos, meaning, wrong)
            for w in words[1:]:
                added[w] = f'{pos}|plural of {words[0]}'
    return added


def read_plain():
    """
    The meanings in plain-meanings.txt, under the names the definition files
    have for them: { 'ate': ['verb|simple past of eat'], 'range verb': ['verb|To
    go from…'] }, the second for a word that's only given one for its forms.
    """
    plain = {}
    for parts, wrong in rows('plain-meanings.txt'):
        if len(parts) != 3 or not all(parts):
            wrong('write it as "word | part of speech | meaning"')
        word, pos, meaning = parts
        name, forms = re.fullmatch(r'(.*?)( \(for its forms\))?', word).groups()
        if not re.fullmatch('[A-Za-z]{2,12}' if forms else '[a-z]{3,12}', name):
            wrong(f'"{word}" isn\'t a word, or a word with "(for its forms)"')
        meanings = plain.setdefault(f'{name} {pos}' if forms else name, [])
        if len(meanings) == 2:
            wrong(f'"{word}" has two meanings already')
        meanings.append(as_kept(pos, meaning, wrong))
    return plain
