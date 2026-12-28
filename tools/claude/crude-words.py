#!/usr/bin/env python3
"""Slurs, crude words and sexual ones that are still in the dictionary, to go through by hand. Run it
after a full rebuild (build-wordlist.sh), or when a word turns up that shouldn't have been there.

    python3 tools/claude/crude-words.py                    from the game's own files (a few seconds)
    python3 tools/claude/crude-words.py --wiktionary FILE  and by Wiktionary's labels too (a minute): FILE
                                                           is the download that build-wordlist.sh uses

What's out already shows what else should be: the words in dictionary-remove.txt and sexual-words.txt,
and the ones refused in player names. Three lists come out:

1. words whose meaning in the game has one of those in it, by the word that gave them away. Either the
   word goes too, or it gets a better meaning (plain-meanings.txt);
2. words that are made from one ("-ness", "un-"…). Most of these only look like it: "slate" isn't from "slat";
3. with --wiktionary: words that have no meaning there but crude and offensive ones, their own or those of
   the word they're a form or another spelling of.

Words to take out go in dictionary-remove.txt, and "Taking a word out of the game" in TOOLS.md says what's
next. Then run this again: a word that has gone can give others away.
"""
import argparse, base64, collections, gzip, json, pathlib, re

REPO = pathlib.Path(__file__).resolve().parents[2]
# Out of the dictionary themselves, but nothing's wrong with a meaning that has them: animals, plants,
# biology, medicine and people. (And "ass", "tit", "chink" and "retard" are ordinary words there.)
FINE = set('''agent amorous anal ass asses asexual asexually bastard biological bisexual blunted buddha cannabis castrated
    castration chink chinks circumcise circumcised circumcision cohabit cohabits concubine concubines contraceptive cuckold
    dyke dykes dysfunction gamete gametes gay genital genitals genitalia ginseng gonad gonads herpes hetero homo
    homosexual hymen lesbian lust marital mary mating matings menses menstrual menstruation midget monogamous monogamy nigra
    nudity ovum pepsi platonic polygamous polygamy prostate prostitute prostitutes prostitution puberty rapeseed retard retards
    retarded sativa semen sex sexes sexual sexually sperm spermatozoa spermatozoon suicide surgeonfish syphilis testes testis tit
    tits triggerfish urethra urethral uterine vagina vaginal vulva'''.split())
ENDINGS = '''able age al an ate ated bait boy boys core dom ed er ers es esque ess ette face fest free ful girl girls head heads
    hood ia ic ical ie ier ies iest ify ily ine ing ings ish ism isms ist istic ists ity ize ized land less let like ling ly
    man men ment ness ology or ous phile phobe phobia phobic proof s ship some speak ster sters ward ware wise work y'''.split()
BEGINNINGS = '''anti auto be bi co counter cyber de demi dis eco en ex homo hyper info inter intra mega micro mid mini mis multi neo
    non out over post pre pro pseudo quasi re self semi sub super techno tele trans tri uber ultra un under uni'''.split()
# The labels on Wiktionary of a swear word or a slur ("derogatory" alone is only unkind: "nerdy")
CRUDE = {'offensive', 'vulgar', 'slur', 'ethnic'}


def read_list(name):
    """The words of a list in tools/, without its notes."""
    lines = (REPO / 'tools' / name).read_text(encoding='utf8').split('\n')
    return {line.strip() for line in lines if line.strip() and not line.startswith('#')}


def refused_names():
    """The words refused in player names (js/name-filter-data.js has them encoded)."""
    packed = re.search(r"BLOCKED_B64 =\s*'([^']*)'", (REPO / 'js/name-filter-data.js').read_text(encoding='utf8'))[1]
    return {word.lstrip('=') for word in base64.b64decode(packed).decode('utf8').split('\n')}


def shorten(text, most=70):
    """A meaning, cut off where it gets long."""
    return text if len(text) <= most else text[: most - 1] + '…'


def in_meanings(out, meanings):
    """List 1: { a word that's out: ["word: meaning with it", …] }."""
    found = collections.defaultdict(list)
    for word, items in sorted(meanings.items()):
        for text in (item.split('|', 1)[1] for item in items):
            culprit = next((x for x in re.findall('[a-z]{3,}', text.lower()) if x in out and x not in FINE), None)
            if culprit:
                found[culprit].append(f'{word}: {shorten(text)}')
                break
    return found


def made_from(out, words):
    """List 2: { a word that's out: [words that are it with a beginning or an ending] }."""
    found = collections.defaultdict(list)
    for word in sorted(words):
        bases = [word[len(b) :] for b in BEGINNINGS if word.startswith(b)]
        for ending in ENDINGS:
            if word.endswith(ending):
                stem = word[: -len(ending)]
                bases += [stem, stem + 'e', stem + 'y'] + ([stem[:-1]] if stem[-2:-1] == stem[-1:] else [])
        base = next((b for b in bases if len(b) > 3 and b in out and b not in FINE), None)
        if base:
            found[base].append(word)
    return found


def labelled(path, words):
    """List 3: { word: its first meaning on Wiktionary }, for those with only crude or offensive ones."""
    import orjson  # (only needed here: pip install orjson)

    senses = collections.defaultdict(list)  # word -> [(crude, what it points to, meaning)]
    with (gzip.open if str(path).endswith('.gz') else open)(path, 'rb') as lines:
        for line in lines:
            entry = orjson.loads(line)
            for sense in entry.get('senses') or []:
                to = (sense.get('form_of') or sense.get('alt_of') or [{}])[0].get('word')
                text = ' '.join(sense.get('glosses') or [])
                senses[entry.get('word')].append((bool(CRUDE & set(sense.get('tags') or [])), to, text))

    def crude(word, depth=0):
        """Is every meaning of this word crude, or a form of a word that has only those?"""
        own = senses.get(word)
        return bool(own) and depth < 5 and all(bad or (to and to != word and crude(to, depth + 1)) for bad, to, _ in own)

    return {word: senses[word][0][2] for word in sorted(words) if crude(word)}


def show(title, found):
    """Print one of the first two lists, a line for each word that's out."""
    print(f'\n== {title}: {sum(map(len, found.values()))} ==')
    for culprit, hits in sorted(found.items()):
        print(f'[{culprit}] ' + ' ; '.join(hits))


parser = argparse.ArgumentParser(description=__doc__.split('\n\n')[0])
parser.add_argument('--wiktionary', type=pathlib.Path, help='a copy of the Wiktionary extract (.jsonl or .jsonl.gz)')
args = parser.parse_args()

words = {w for path in (REPO / 'data/words').glob('words-*.txt') for w in path.read_text().split()}
meanings = {}
for path in (REPO / 'data/definitions').glob('??.json'):
    meanings.update(json.loads(path.read_text(encoding='utf8')))
out = (read_list('dictionary-remove.txt') | read_list('sexual-words.txt') | refused_names()) - words

show('In the meaning of a word', in_meanings(out, meanings))
show('Made from one', made_from(out, words))
if args.wiktionary:
    only = labelled(args.wiktionary, words)
    print(f'\n== Only crude or offensive on Wiktionary: {len(only)} ==')
    for word, text in only.items():
        print(f'{word}: {shorten(text)}')
