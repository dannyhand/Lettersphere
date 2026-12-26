"""Shared rules for turning a Wiktionary (kaikki.org wiktextract) sense into a
short definition.

Used by build-definitions.py (the game's data/definitions/) and by
build-server-definitions.py (the server's copy, for words added on the
moderation page), so both pick meanings the same way.
"""
import re
import unicodedata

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


# A meaning that only points to another word: "plural of dog", "simple past of
# go", "Alternative spelling of realise.", "comparative form of big: more big".
# (What the words before "of" end with says so; a phrase with "a", "the", "to"…
# in it is an ordinary meaning, like "A form of bail". One that goes on to
# explain itself doesn't match either. A few words that aren't one name
# together, "holiday used to emphasize holiness", do match, and then nothing is
# found for them.) js/definitions.js has the same rule.
_NOT = r"(?!(?:an?|the|any|some|to|in|of|on|by|as|from|with|having|that|who)\b)"
_POINTS = re.compile(
    rf"(?:{_NOT}[a-z-]+,? )*?"
    r"(?:(?:plural|singular|past|present|participle|gerund|subjunctive|imperative|spelling|synonym|eggcorn"
    r"|misconstruction|diminutive|clipping|agent noun|(?:present|past) indicative"
    rf"|{_NOT}[a-z-]+ form|(?:comparative|superlative) degree|(?:fe)?male equivalent) of|short for)"
    r" ([^\W\d_]+(?:['’ -][^\W\d_]+){0,5})\.?(?:: (?:more|most) [^.;,()]+\.?| \(see [^()]+\))?",
    re.I,
)


def points_to(meaning):
    """The word (or words: "fig leaf") a meaning only points to, "dog" for "plural of dog"; None if it's a meaning of its own."""
    m = _POINTS.fullmatch(meaning.strip())
    return m[1] if m else None


def file_of(word):
    """The definitions file a word's meaning is in: its first two letters, without accents ("ca" for "Café")."""
    letters = re.sub('[^a-z]', '', unicodedata.normalize('NFD', word).lower())
    return letters[:2] if len(letters) > 1 else None
