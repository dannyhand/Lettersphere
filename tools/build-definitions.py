#!/usr/bin/env python3
"""Build data/definitions/ from the English Wiktionary extract (kaikki.org).

For every word in data/words/ keeps up to 2 short definitions, each
"<part of speech>|<gloss>", skipping senses tagged obsolete, offensive,
abbreviation or misspelling (same rules as the word list). Files are split by
the first two letters (data/definitions/ca.json holds "cat", "cave"...), so
the game only downloads a small file when a word is tapped.

Definitions are from Wiktionary, licensed CC BY-SA 4.0 (see data/definitions/LICENSE.md).

Run:  pip install orjson && python3 tools/build-definitions.py   (about a minute)
then: python3 tools/filter.py <wiktionary-words.tsv> data/words   (drops tools/sexual-words.txt)
(tools/build-wordlist.sh runs all of it in order.)
"""
import collections, json, os, re, subprocess, sys
import orjson
from sexual_filter import is_sexual_text, word_is_sexual
from technical_filter import is_technical, is_regional, is_foreign_symbol, is_familiar
from usage_filter import is_removable_usage, is_archaic_verb_form, is_bonus_only, ARCHAIC_KEEP
# which senses count, and how a meaning is shortened (shared with build-server-definitions.py)
from definition_rules import URL, MAX_LEN, SKIP_TAGS, POS, short, sense_gloss, etymology

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, 'data', 'definitions')
MAX_SENSES = 2

words = set()
for f in os.listdir(os.path.join(ROOT, 'data', 'words')):
    if f.endswith('.txt'):
        words.update(w for w in open(os.path.join(ROOT, 'data', 'words', f)).read().split('\n') if w)
# Words removed last time are reconsidered too (data/words no longer has them).
for _name in ('sexual-words.txt', 'technical-words.txt', 'usage-words.txt'):
    _prev = os.path.join(HERE, _name)
    if os.path.exists(_prev):
        words.update(l.strip() for l in open(_prev) if l.strip() and not l.startswith('#'))
print(len(words), 'words to define', file=sys.stderr)


# Common words (the ones players meet most) keep 2 meanings, the rest 1.
COMMON = set()
try:
    import subprocess as sp
    out = sp.run(['node', '-e', "const w=require('wordlist-english');"
                  "console.log([...w['english/10'],...w['english/20'],...w['english/35']].join('\\n'))"],
                 cwd=HERE, capture_output=True, text=True)
    COMMON = set(out.stdout.split())
except Exception:
    pass
print(len(COMMON), 'common words get 2 meanings', file=sys.stderr)

# Familiar words (SCOWL sizes 10-60) are never removed as technical/regional.
FAMILIAR = set()
_out = sp.run(['node', '-e', "const w=require('wordlist-english');"
               "console.log(['10','20','35','40','50','55','60'].flatMap(k=>w['english/'+k]).join('\\n'))"],
              cwd=HERE, capture_output=True, text=True)
FAMILIAR = {x.lower() for x in _out.stdout.split()}

# Which sense to show first: real meanings before "plural of …" style ones,
# then Wiktionary's own order (main etymology first, senses as listed).
POS_RANK = {p: i for i, p in enumerate(['noun', 'verb', 'adjective', 'adverb', 'pronoun', 'preposition',
                                        'conjunction', 'determiner', 'interjection', 'number'])}
SOFT_TAGS = {'rare', 'archaic', 'dated', 'dialectal', 'slang', 'informal', 'colloquial', 'nonstandard',
             'humorous', 'jargon', 'figuratively', 'Internet'}
# Proper nouns and adjectives (tools/proper-words.txt: countries, peoples):
# their meanings come from the capitalized page ("Afghanistan"), never the
# lowercase one ("arab" is something else), and they're never removed.
PROPER = set()
if os.path.exists(os.path.join(HERE, 'proper-words.txt')):
    PROPER = {l.strip() for l in open(os.path.join(HERE, 'proper-words.txt')) if l.strip() and not l.startswith('#')}
TITLES = {}  # proper word -> the Wiktionary page its meanings are from (data/definitions/titles.json)

cands = collections.defaultdict(list)  # word -> [(rank tuple, item)]
order = 0
# (KAIKKI_FILE: a downloaded copy of the extract instead, e.g. for testing)
if os.environ.get('KAIKKI_FILE'):
    gunzip = subprocess.Popen(['gunzip', '-cf', os.environ['KAIKKI_FILE']], stdout=subprocess.PIPE)
else:
    stream = subprocess.Popen(['curl', '-s', '-H', 'Accept-Encoding: gzip', URL], stdout=subprocess.PIPE)
    gunzip = subprocess.Popen(['gunzip'], stdin=stream.stdout, stdout=subprocess.PIPE)
for line in gunzip.stdout:
    try:
        d = orjson.loads(line)
    except Exception:
        continue
    w = d.get('word', '')
    page = None
    if w not in words:
        if w == w.capitalize() and w.lower() in PROPER:
            page, w = w, w.lower()  # a proper word's own page
        else:
            continue
    elif w in PROPER:
        continue  # (the lowercase page of a proper word is another word)
    pos = POS.get(d.get('pos', '')) or ('proper noun' if page and d.get('pos') == 'name' else None)
    if not pos:
        continue
    if page:
        TITLES.setdefault(w, page)
    etym = etymology(d)
    for s in d.get('senses') or []:
        g = sense_gloss(s)
        if g is None:
            continue
        tags = set(s.get('tags') or [])
        is_form = 'form_of' in s or 'alt_of' in s
        target = None
        if s.get('form_of'):
            target = s['form_of'][0].get('word')
        elif s.get('alt_of'):
            target = s['alt_of'][0].get('word')
        rank = (is_form, etym, order)
        order += 1
        cats = [c['name'] if isinstance(c, dict) else c for c in (s.get('categories') or [])]
        topics = s.get('topics') or []
        technical = is_technical(g, topics, cats) or is_regional(g, tags, cats) or is_foreign_symbol(g, cats)
        # A bare synonym ("aabomycin: venturicidin") follows the word it points to.
        links = [x[0] if isinstance(x, list) else x for x in (s.get('links') or [])]
        bare = g.strip().rstrip('.').strip()
        synonym = bare if not is_form and re.fullmatch(r'[a-z]+', bare) and bare in links else None
        # usage: 'remove' (rare/dialect/nonstandard/archaic verb form) or 'bonus' (slang/jargon) or None
        raw_pos = d.get('pos', '')
        if is_removable_usage(tags) or is_archaic_verb_form(raw_pos, tags | ({'form-of'} if is_form else set())):
            usage = 'remove'
        elif is_bonus_only(tags, topics):
            usage = 'bonus'
        else:
            usage = None
        cands[w].append((rank, f'{pos}|{short(g)}', is_form, is_sexual_text(g), target, technical, usage, synonym))

# ---- sex/sexuality filter (rules in sexual_filter.py) ----
# 1. words whose own meanings are mostly sexual
keep = set()
if os.path.exists(os.path.join(HERE, 'sexual-keep.txt')):
    keep = {l.strip() for l in open(os.path.join(HERE, 'sexual-keep.txt')) if l.strip() and not l.startswith('#')}
for lst in cands.values():
    lst.sort()  # main meaning first
# Every meaning counts, including "plural of …" ones (not sexual by themselves):
# "stones" = plural of stone + slang for testicles -> stays.
def page_order(lst):
    # Wiktionary's own order (rank[2]), so "plural of boy" counts as the main meaning of "boys"
    return sorted(lst, key=lambda c: c[0][2])


removed = {w for w, lst in cands.items() if w not in keep and word_is_sexual([c[3] for c in page_order(lst)])}
# Words whose meanings for one part of speech are all sexual, e.g. the slang
# verb "aardvark" (the noun is fine): their forms ("aardvarking") are sexual.
by_pos = collections.defaultdict(list)
for w, lst in cands.items():
    for c in lst:
        if not c[2]:
            by_pos[(w, c[1].split('|')[0])].append(c[3])
sexual_pos = {k for k, flags in by_pos.items() if flags and all(flags)}


def form_is_sexual(c):
    """Is this meaning (a candidate tuple) a form of a word that was removed, or of a word whose
    meanings for that part of speech are all sexual?
    """
    return c[2] and (c[4] in removed or (c[4], c[1].split('|')[0]) in sexual_pos)


# 2. forms of removed words ("gays" -> "gay") or of sexual-only senses ("aardvarking")
for w, lst in cands.items():
    if w not in keep and word_is_sexual([c[3] or form_is_sexual(c) for c in page_order(lst)]):
        removed.add(w)
open(os.path.join(HERE, 'sexual-words.txt'), 'w').write(
    '# Generated by build-definitions.py: words removed from the game for sexual content.\n'
    + '\n'.join(sorted(removed)) + '\n')
print(len(removed), 'words removed for sexual content (tools/sexual-words.txt)', file=sys.stderr)

# ---- research-paper / obscure regional words (rules in technical_filter.py) ----
# Removed when every meaning is technical or regional ("plural of X" follows X;
# a form of a word the game doesn't have doesn't keep it), unless familiar.
technical = set()
for _ in range(3):
    for w, lst in cands.items():
        if w in technical or w in removed or not lst or is_familiar(w, FAMILIAR):
            continue
        # a form of a plain a-z word the game doesn't have (usually obsolete) doesn't keep a word;
        # a form of an accented spelling ("consomme" -> "consommé") does
        if all(
            (c[4] in technical or (c[4] not in cands and re.fullmatch(r'[a-z]+', c[4] or '')))
            if c[2]
            else (c[5] or c[7] in technical)
            for c in lst
        ):
            technical.add(w)
open(os.path.join(HERE, 'technical-words.txt'), 'w').write(
    '# Generated by build-definitions.py: research-paper / obscure regional words removed from the game.\n'
    + '\n'.join(sorted(technical)) + '\n')
print(len(technical), 'technical/regional words removed (tools/technical-words.txt)', file=sys.stderr)
removed |= technical

# ---- rare / dialect / nonstandard words and archaic verb forms (rules in usage_filter.py) ----
# Removed when every meaning is one of those (or technical/regional), unless familiar.
usage_removed = set()
for _ in range(3):
    for w, lst in cands.items():
        if w in removed or w in usage_removed or not lst or w in ARCHAIC_KEEP or is_familiar(w, FAMILIAR):
            continue

        def drop(c):
            """Would this meaning be left out: an archaic verb form or rare/dialect usage, a form
            of a word that's removed (or isn't a word here), or else a technical or regional
            meaning?
            """
            if c[6] == 'remove':  # archaic verb forms are form-of senses, so check this first
                return True
            if c[2]:
                t = c[4]
                return t in removed or t in usage_removed or (t not in cands and re.fullmatch(r'[a-z]+', t or ''))
            return c[5]

        if all(drop(c) for c in lst):
            usage_removed.add(w)
open(os.path.join(HERE, 'usage-words.txt'), 'w').write(
    '# Generated by build-definitions.py: rare, dialect and nonstandard words and archaic verb forms removed.\n'
    + '\n'.join(sorted(usage_removed)) + '\n')
print(len(usage_removed), 'rare/dialect/nonstandard/archaic-form words removed (tools/usage-words.txt)', file=sys.stderr)
removed |= usage_removed
removed -= PROPER  # (proper words stay, whatever the lists say)

# ---- bonus-only: slang/joke words and trade jargon (never crossword answers) ----
bonus_only = sorted(
    w for w, lst in cands.items()
    if w not in removed
    and not is_familiar(w, FAMILIAR)  # familiar words (chord, tempo, ...) can still be answers
    and any(not c[2] for c in lst)
    and all(c[6] == 'bonus' for c in lst if not c[2])
)
open(os.path.join(HERE, 'bonus-only.txt'), 'w').write(
    '# Generated by build-definitions.py: slang/joke words and trade jargon. They count as bonus words\n'
    '# but generate-levels.mjs never uses them as crossword answers (check-levels.mjs enforces it).\n'
    + '\n'.join(bonus_only) + '\n')
print(len(bonus_only), 'bonus-only words (tools/bonus-only.txt)', file=sys.stderr)

defs = {}
for w, lst in cands.items():
    if w in removed:
        continue
    lst = [c for c in lst if not c[3] and not form_is_sexual(c)]  # drop sexual meanings
    if not lst:
        continue
    limit = 2 if (w in COMMON and not lst[0][2]) else 1
    out = []
    for _, item, is_form, _sx, _t, _tech, _use, _syn in lst:
        if item not in out and (not out or not is_form):
            out.append(item)
        if len(out) >= limit:
            break
    defs[w] = out
forms = {}

shards = collections.defaultdict(dict)
missing = 0
for w in words:
    if w in removed:
        continue
    senses = defs.get(w) or forms.get(w)
    if not senses:
        missing += 1
        continue
    shards[w[:2]][w] = senses

os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT):
    if f.endswith('.json'):
        os.remove(os.path.join(OUT, f))
total = 0
for key, table in shards.items():
    data = json.dumps(dict(sorted(table.items())), ensure_ascii=False, separators=(',', ':'))
    open(os.path.join(OUT, f'{key}.json'), 'w', encoding='utf-8').write(data)
    total += len(data.encode())
# the Wiktionary page of each defined proper word, for the game's link ("Afghanistan")
titles = {w: TITLES[w] for w in sorted(TITLES) if w in shards.get(w[:2], {})}
open(os.path.join(OUT, 'titles.json'), 'w', encoding='utf-8').write(
    json.dumps(titles, ensure_ascii=False, separators=(',', ':')))
missing += len(removed)
# the list of files, their size and a version, for the website's Offline dictionary
subprocess.run(['node', os.path.join(HERE, 'definitions-manifest.mjs')], check=True)
print(f'{len(words) - missing} words defined, {missing} without a definition, '
      f'{len(shards)} files, {total / 1e6:.1f} MB', file=sys.stderr)
