#!/usr/bin/env python3
"""Build data/definitions/ from the English Wiktionary extract (kaikki.org).

For every word in data/words/ keeps up to 2 short definitions, each
"<part of speech>|<gloss>", skipping senses tagged obsolete, offensive,
abbreviation or misspelling (same rules as the word list). Files are split by
the first two letters (data/definitions/ca.json holds "cat", "cave"...), so
the game only downloads a small file when a word is tapped.

Definitions are from Wiktionary, licensed CC BY-SA 4.0 (see data/definitions/LICENSE.md),
except those of the words added by hand, which are in tools/dictionary-add.txt.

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
from definition_rules import URL, MAX_LEN, SKIP_TAGS, POS, short, sense_gloss, etymology, points_to, file_of
from dictionary_lists import read_added, read_words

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
# Words added by hand (tools/dictionary-add.txt), with our own meanings for them: never removed.
ADDED = read_added()
keep_out = read_words('dictionary-remove.txt')

always_plural = set()  # the meanings (as in cands) of words like "jeans"
cands = collections.defaultdict(list)  # word -> [(rank tuple, item)]
# The same for what isn't in the game but its words point to: "went" is the past of "go",
# "figleaf" another spelling of "fig leaf". The pop-up shows what those mean too.
OUTSIDE = re.compile(r"[^\W\d_]+(?:['’ -][^\W\d_]+){0,5}")
outside = collections.defaultdict(list)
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
        elif not OUTSIDE.fullmatch(w):
            continue
    elif w in PROPER:
        continue  # (the lowercase page of a proper word is another word)
    pos = POS.get(d.get('pos', '')) or ('proper noun' if d.get('pos') == 'name' and (page or w not in words) else None)
    if not pos:
        continue
    if page:
        TITLES.setdefault(w, page)
    etym = etymology(d)
    for s in (d.get('senses') or [])[:None if w in words else 4]:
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
        # (last: is it an ordinary meaning, not slang, dated or the like?)
        c = (rank, f'{pos}|{short(g)}', is_form, is_sexual_text(g), target, technical, usage, synonym,
             not tags & SOFT_TAGS)
        (cands if w in words else outside)[w].append(c)
        if tags & {'plural-only', 'plural-normally', 'in-plural'}:
            always_plural.add(c)

# ---- sex/sexuality filter (rules in sexual_filter.py) ----
# 1. words whose own meanings are mostly sexual
keep = set()
if os.path.exists(os.path.join(HERE, 'sexual-keep.txt')):
    keep = {l.strip() for l in open(os.path.join(HERE, 'sexual-keep.txt')) if l.strip() and not l.startswith('#')}
for lst in [*cands.values(), *outside.values()]:
    lst.sort()  # main meaning first
# Every meaning counts, including "plural of …" ones (not sexual by themselves):
# "stones" = plural of stone + slang for testicles -> stays.
def page_order(lst):
    """A word's meanings in the order they have on Wiktionary's page, so that "plural of boy" counts as the
    main meaning of "boys". (`lst` has the candidates best first: rank[2] is where each was on the page.)
    """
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
sexual = set(removed)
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
removed -= PROPER | set(ADDED)  # (proper words and the ones added by hand stay, whatever the lists say)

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

# An everyday form goes before another meaning of the word: "tables" is first of
# all more than one table, then backgammon.
INFLECTED = re.compile(r'(plural|past|participle|gerund|present|indicative|(comparative|superlative) (form|degree)) of ', re.I)


def form_first(w, lst):
    """The form to show first for a word that has meanings of its own too (lst: main meaning first), or None:
    - when Wiktionary's page opens with it ("plural of table"), or
    - when the word's own meaning is slang, dated and the like, or
    - for the plural of a familiar noun ("tears"), unless the word is always plural in its own meaning ("jeans").
    """
    own, page = lst[0], page_order(lst)
    forms = [c for c in page if c[2] and c[8] and INFLECTED.search(c[1])]
    forms = [c for c in forms if c[4] not in keep_out and c[4] != w]
    if own[2] or not forms:
        return None
    if forms[0] is page[0] or not own[8]:
        return forms[0]
    for c in forms:
        base = c[4]
        if (c[1].startswith('noun|plural of ') and base in FAMILIAR and w in (base + 's', base + 'es', base[:-1] + 'ies')
                and cands.get(base) and cands[base][0][1].startswith(('noun|', 'verb|')) and own not in always_plural):
            return c
    return None


defs = {}
for w, lst in cands.items():
    if w in removed:
        continue
    lst = [c for c in lst if not c[3] and not form_is_sexual(c)]  # drop sexual meanings
    if not lst:
        continue
    limit = 2 if (w in COMMON and not lst[0][2]) else 1
    out = []
    form = form_first(w, lst)
    if form:
        # (without notes for Wiktionary's readers: "stick (archaic sticked)")
        item = re.sub(r' \((?:[^()]*etymology|archaic|replacing)[^()]*\)\.?$', '', form[1])
        out = [item] + ([lst[0][1]] if lst[0][8] else [])
        limit = 0  # (that's all)
    for _, item, is_form, *_ in lst if limit else []:
        if item not in out and (not out or not is_form):
            out.append(item)
        if len(out) >= limit:
            break
    defs[w] = out
for w, meaning in ADDED.items():
    if meaning:
        defs[w] = [meaning]  # (our own meaning, whatever Wiktionary has)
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

# ---- what the pop-up shows under "plural of X", "past tense of X"… ----
# The files keep one or two meanings a word, so X's may be another part of
# speech: "deserting" is from the verb, and "desert" there is a dry land. Where
# that's so (or X isn't a word of the game, like "go"), X's meaning for the
# right part of speech is kept beside it, under "desert verb".
# Kept out here as they are from the dictionary: drug slang, suicide, crude words
# (and meanings that say nothing: "Used other than figuratively or idiomatically: see fig, leaf.").
CRUDE = re.compile(
    r"suicid|marijuana|cannabis|cocaine|heroin|opiate|opium|narcotic|(?:illegal|illicit|recreational)\W+(?:drug|substance)"
    r"|take drugs|drug (?:addict|abuse)|inject \(a drug|stoned|buttock|\banus|female\) breast|shitpost|bullshit|\bfuck"
    r"|precum|hate sex|partner in sex|woman's breasts?\b|\bbong\b|drug dealer|recreationally|^\w+\|Used other than",
    re.I)
# Everyday words whose first meaning on Wiktionary isn't the one people know, in plain words of our own.
PLAIN = {
    'add noun': 'The act of adding something, or a thing that is added.',
    'back verb': 'To move backward, or to support someone or something.',
    'be verb': 'To exist, or to have a certain quality, state or place.',
    'bear verb': 'To carry or hold something, to put up with it, or to give birth.',
    'concert noun': 'A show where music is played for an audience.',
    'do verb': 'To perform an action, or to carry out a task.',
    'fine noun': 'Money that must be paid as a punishment.',
    'form verb': 'To make something, or to take shape.',
    'go verb': 'To move from one place to another.',
    'issue verb': 'To give out or publish something.',
    'lead verb': 'To guide others, to be in charge of them, or to be in front.',
    'mess verb': 'To make something dirty or untidy, or to spoil it.',
    'Oriental adjective': 'From or about the East, especially Asia. It is an old-fashioned word.',
    'plan verb': 'To decide in advance what to do.',
    'present verb': 'To show or give something to someone.',
    'prime noun': 'A prime number.',
    'ring verb': 'To make the sound of a bell, or to phone someone.',
    'score verb': 'To win points in a game.',
    'seal verb': 'To close something tightly.',
    'speed verb': 'To go fast.',
    'stick verb': 'To be fixed to something, or to push something pointed into it.',
    'tear noun': 'A drop of water from the eye; also, a rip in something.',
    'test verb': 'To check how well something works, or what someone knows.',
}
bases = {}
queue = [item for table in shards.values() for senses in table.values() for item in senses]
while queue:
    pos, meaning = queue.pop().split('|', 1)
    base = points_to(meaning)
    key = f'{base} {pos}'
    if not base or key in bases or not file_of(base) or keep_out & set(re.findall(r'[^\W\d_]+', base.lower())):
        continue
    same = [item for item in shards.get(base[:2], {}).get(base, []) if item.startswith(pos + '|')]
    if any(not points_to(item.split('|', 1)[1]) for item in same):
        continue  # (its own meaning will do)
    if base in PROPER or (base.lower() in sexual and base not in ADDED):
        continue
    # (any part of speech will do if it has none of the right one and the game doesn't have it: "lent" is "Lent")
    lst = cands.get(base) or outside.get(base) or []
    right = [c for c in lst if c[1].startswith(pos + '|')]
    lst = [c for c in right or (lst if base not in shards.get(base[:2], {}) else [])
           if not c[3] and not form_is_sexual(c) and not CRUDE.search(c[1])]
    if key in PLAIN:
        bases[key] = [f'{pos}|{PLAIN[key]}']
    elif lst and not (same and lst[0][2]):  # ("founding" is from the verb "found", not the past of "find")
        bases[key] = [lst[0][1]]
        queue.append(lst[0][1])  # (it may point to another word itself)
for key, senses in bases.items():
    shards[file_of(key)][key] = senses
print(len(bases), 'more meanings kept for words that others point to', file=sys.stderr)

os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT):
    if f.endswith('.json'):
        os.remove(os.path.join(OUT, f))
total = 0
for key, table in shards.items():
    data = json.dumps(dict(sorted(table.items())), ensure_ascii=False, separators=(',', ':'))
    open(os.path.join(OUT, f'{key}.json'), 'w', encoding='utf-8').write(data)
    total += len(data.encode())
# the Wiktionary page of each defined proper word, for the game's link ("Afghanistan"),
# and null for the words with our own meaning: the game shows no link for those
titles = {w: TITLES[w] for w in TITLES if w in shards.get(w[:2], {})}
titles.update({w: None for w, meaning in ADDED.items() if meaning})
open(os.path.join(OUT, 'titles.json'), 'w', encoding='utf-8').write(
    json.dumps(dict(sorted(titles.items())), ensure_ascii=False, separators=(',', ':')))
missing += len(removed)
# the list of files, their size and a version, for the website's Offline dictionary
subprocess.run(['node', os.path.join(HERE, 'definitions-manifest.mjs')], check=True)
print(f'{len(words) - missing} words defined, {missing} without a definition, '
      f'{len(shards)} files, {total / 1e6:.1f} MB', file=sys.stderr)
