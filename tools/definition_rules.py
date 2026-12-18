"""Shared rules for turning a Wiktionary (kaikki.org wiktextract) sense into a
short definition.

Used by build-definitions.py (the game's data/definitions/) and by
build-server-definitions.py (the server's copy, for words added on the
moderation page), so both pick meanings the same way.
"""
import re

URL = 'https://kaikki.org/dictionary/English/kaikki.org-dictionary-English.jsonl'
MAX_LEN = 120  # characters in one meaning

# senses with one of these tags are left out
SKIP_TAGS = {'obsolete', 'offensive', 'vulgar', 'derogatory', 'slur', 'ethnic', 'pejorative',
             'abbreviation', 'initialism', 'acronym', 'misspelling', 'nonstandard-spelling'}
# wiktextract's part of speech -> the name the game shows
POS = {'noun': 'noun', 'verb': 'verb', 'adj': 'adjective', 'adv': 'adverb', 'intj': 'interjection',
       'pron': 'pronoun', 'prep': 'preposition', 'conj': 'conjunction', 'det': 'determiner',
       'num': 'number', 'contraction': 'contraction', 'particle': 'particle', 'article': 'article',
       'phrase': 'phrase', 'prep_phrase': 'phrase'}


def short(text):
    """A meaning on one line, cut to MAX_LEN characters on a word break (with "…")."""
    text = re.sub(r'\s+', ' ', text).strip()
    if len(text) <= MAX_LEN:
        return text
    cut = text[:MAX_LEN].rsplit(' ', 1)[0].rstrip(',;:')
    return cut + '…'


def sense_gloss(s):
    """
    The gloss to show for one sense, or None if the sense is left out (a
    SKIP_TAGS tag, no gloss, obsolete, or a misspelling).
    """
    tags = set(s.get('tags') or [])
    glosses = s.get('glosses') or []
    if not glosses or tags & SKIP_TAGS:
        return None
    g = glosses[-1]  # the most specific gloss of a nested sense
    if g.startswith(('...', '…')) and len(glosses) > 1:
        g = glosses[-2].rstrip('.… ') + ' ' + g.lstrip('.… ')  # sub-sense that continues its parent
    if g.lower().startswith('obsolete') or 'misspelling of' in g.lower():
        return None
    return g


def etymology(d):
    """The entry's etymology number (1 when missing): the main etymology's senses come first."""
    try:
        return int(d.get('etymology_number') or 1)
    except (TypeError, ValueError):
        return 1
