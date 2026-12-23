"""Shared rules for word *usage* (from Wiktionary's labels), used by build-definitions.py.

Removed from the game (when every meaning of a word is like this, and the word
isn't familiar — see technical_filter.is_familiar):
  - rare / one-off words      labelled rare, nonce word, hapax ("flambustered")
  - dialect / regional slang  dialectal, eye dialect, regional British/US dialects, and slang
                              labelled with a national variety ("goodo", "prattie"). Standard
                              national words (lorry, colour) stay.
  - non-standard forms        nonstandard, proscribed ("beneficient", "injust")
  - archaic verb endings      "-est"/"-eth" forms of verbs ("supplicatedst", "maintaineth");
                              core archaic words (thou, hath, doth, art, ...) are kept via ARCHAIC_KEEP.

Bonus-only (stay in the dictionary, never used as crossword answers):
  - slang, Internet, jokey words ("yeeter", "thrillogy")
  - trade / specialist jargon (heraldry, law, nautical, church, music, ...)
"""

RARE_TAGS = {'rare', 'nonce-word', 'hapax', 'hapax-legomenon'}
DIALECT_TAGS = {
    'dialectal', 'eye-dialect', 'pronunciation-spelling', 'Scotland', 'Northern-England', 'Yorkshire',
    'Geordie', 'Scouse', 'Cockney', 'West-Country', 'Appalachia', 'Southern-US', 'Ulster',
}
NONSTANDARD_TAGS = {'nonstandard', 'proscribed', 'misconstruction'}
SLANG_TAGS = {'Internet', 'neologism', 'slang', 'humorous', 'jocular'}
JARGON_TOPICS = {
    'heraldry', 'law', 'legal', 'nautical', 'military', 'computing', 'finance', 'sports', 'music',
    'architecture', 'engineering', 'linguistics', 'philosophy', 'Christianity', 'religion', 'mathematics',
    'logic', 'theology', 'Catholicism', 'ecclesiastical', 'printing', 'typography', 'textiles',
}
PERSON_TAGS = {'second-person', 'third-person'}
# National varieties are standard English (lorry, colour) — only their slang counts as dialect ("goodo").
NATIONAL_TAGS = {'Australia', 'New-Zealand', 'Ireland', 'UK', 'British', 'Canada', 'South-Africa'}
CASUAL_TAGS = {'colloquial', 'informal', 'slang', 'dialectal'}

# Archaic words that stay even though they're "-est/-eth" forms.
ARCHAIC_KEEP = {
    'thou', 'thee', 'thy', 'thine', 'ye', 'art', 'hath', 'doth', 'dost', 'hast', 'hadst', 'didst', 'shalt',
    'wilt', 'wert', 'wast', 'canst', 'couldst', 'wouldst', 'shouldst', 'mayst', 'mightst', 'mayest',
    'mightest', 'saith', 'sayeth', 'sayest', 'goeth', 'cometh', 'knoweth', 'maketh', 'giveth', 'taketh',
    'loveth', 'speaketh', 'seeth', 'liveth', 'thinkest', 'knowest', 'art', 'beest', 'needeth', 'hearest',
}


def is_removable_usage(tags):
    """Should a meaning with these Wiktionary tags be left out: rare, dialect or nonstandard, or
    casual speech of one country only?
    """
    t = set(tags)
    return bool(t & RARE_TAGS or t & DIALECT_TAGS or t & NONSTANDARD_TAGS or (t & NATIONAL_TAGS and t & CASUAL_TAGS))


def is_archaic_verb_form(pos, tags):
    """Is this an old verb form ("goest"): a verb, a form of another word, archaic, and marked
    with a grammatical person?
    """
    t = set(tags)
    return pos == 'verb' and 'form-of' in t and 'archaic' in t and bool(t & PERSON_TAGS)


def is_bonus_only(tags, topics):
    """Is this meaning slang or trade jargon? Words with only such meanings count as bonus words
    and are never crossword answers.
    """
    return bool(set(tags) & SLANG_TAGS or set(topics) & JARGON_TOPICS)
