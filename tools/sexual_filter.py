"""Shared rule: is a Wiktionary sense about sex or sexuality?

A word is removed from the game when more than half of its meanings are
sexual (or exactly half, if its main meaning is one of them); otherwise only its
sexual meanings are left out of the definitions. tools/dictionary-remove.txt
can remove more by hand.

Used by build-definitions.py (drops such senses, and lists words that have no
other meaning so filter.py removes them from the dictionary).

A sense counts as sexual when its gloss mentions intercourse/sexual activity,
sexual orientation, genital anatomy, pornography or prostitution. Biology
wording ("sexual reproduction", "of either sex") and "sex" meaning male/female
are not counted. A form like "aardvarking" (present participle of the slang verb
"aardvark") counts as sexual when every meaning of the word it comes from does.
"""
import re

# Wording that mentions sex in a non-sexual (biology / gender) way: removed before matching.
_NEUTRAL = re.compile(
    r"sexual(ly)?[ -]reproduc\w*|asexual(ly)?[ -]reproduc\w*|sexual dimorphism|secondary sexual characteristics?"
    r"|of (either|both|the same|the opposite|one|each|different|mixed) sex(es)?|\bsex (ratio|chromosomes?|determination|cells?)\b"
    r"|sexual(ly)? matur\w*|sexual organs? of (a )?(plant|flower)s?",
    re.I,
)
_SEXUAL = re.compile(
    r"\b("
    r"sexual(ly|ity|ities)?|sexy|sexier|sexiest|sexiness|(have|has|had|having|oral|anal|casual|safe|group|phone|for|about|during|after|before) sex|(?<=\()sex\b|sex (act|acts|work|worker|workers|with|toy|toys|appeal|life|drive|offender|offence|offense|trade|industry|partner|partners)"
    r"|intercourse|copulat\w*|coitus|coital|fornicat\w*|masturbat\w*|orgasm\w*|erotic\w*|ejaculat\w*|erectile|erection"
    r"|genital\w*|penis(es)?|penile|phall\w*|vagina\w*|vulva\w*|clitor\w*|testic\w*|scrot\w*|foreskin|labia"
    r"|pornograph\w*|porn|prostitut\w*|brothel\w*|whore\w*|pimp(s|ed|ing)?|harlot\w*|courtesan\w*"
    r"|homosexual\w*|heterosexual\w*|bisexual\w*|pansexual\w*|lesbian\w*|gay (man|men|male|person|people)|same-sex|LGBT\w*|queer (person|people|community|identity)"
    r"|sodom\w*|fellat\w*|cunnilingus|semen|libid\w*|aphrodisi\w*|sexual fetish\w*|bdsm|sadomasoch\w*"
    r"|condoms?|foreplay|lewd\w*|incest\w*|rape|rapist|paedophil\w*|pedophil\w*|molest\w*|adulter(y|ous|er|ess)"
    r"|striptease|stripper|nymphoman\w*|promiscu\w*|seduct\w*|carnal\w*|venereal|sexting"
    r")\b",
    re.I,
)


def is_sexual_text(gloss: str) -> bool:
    """Is this meaning (a definition's text) about sex or sexuality? Phrases on the neutral list
    are set aside first, so they can't count.
    """
    return bool(_SEXUAL.search(_NEUTRAL.sub(' ', gloss or '')))


def word_is_sexual(flags):
    """Should the word go: are more than half of its meanings sexual, or half of them with its main meaning among
    those? flags: for each meaning, the main one first, whether it's sexual.
    """
    n = sum(flags)
    return bool(flags) and (n * 2 > len(flags) or (flags[0] and n * 2 >= len(flags)))
