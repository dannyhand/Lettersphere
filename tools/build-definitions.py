#!/usr/bin/env python3
"""Build data/definitions/ from the English Wiktionary extract (kaikki.org).

For every word in data/words/ keeps up to 2 short definitions, each
"<part of speech>|<gloss>", skipping senses tagged obsolete, offensive,
abbreviation or misspelling (same rules as the word list). Files are split by
the first two letters (data/definitions/ca.json holds "cat", "cave"...), so
the game only downloads a small file when a word is tapped.

Definitions are from Wiktionary, licensed CC BY-SA 4.0 (see data/definitions/LICENSE.md).

Run:  pip install orjson && python3 tools/build-definitions.py   (about a minute)
"""
import collections, json, os, re, subprocess, sys
import orjson

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, 'data', 'definitions')
URL = 'https://kaikki.org/dictionary/English/kaikki.org-dictionary-English.jsonl'
MAX_SENSES = 2
MAX_LEN = 120

SKIP_TAGS = {'obsolete', 'offensive', 'vulgar', 'derogatory', 'slur', 'ethnic', 'pejorative',
             'abbreviation', 'initialism', 'acronym', 'misspelling', 'nonstandard-spelling'}
POS = {'noun': 'noun', 'verb': 'verb', 'adj': 'adjective', 'adv': 'adverb', 'intj': 'interjection',
       'pron': 'pronoun', 'prep': 'preposition', 'conj': 'conjunction', 'det': 'determiner',
       'num': 'number', 'contraction': 'contraction', 'particle': 'particle', 'article': 'article',
       'phrase': 'phrase', 'prep_phrase': 'phrase'}

words = set()
for f in os.listdir(os.path.join(ROOT, 'data', 'words')):
    if f.endswith('.txt'):
        words.update(w for w in open(os.path.join(ROOT, 'data', 'words', f)).read().split('\n') if w)
print(len(words), 'words to define', file=sys.stderr)


def short(text):
    text = re.sub(r'\s+', ' ', text).strip()
    if len(text) <= MAX_LEN:
        return text
    cut = text[:MAX_LEN].rsplit(' ', 1)[0].rstrip(',;:')
    return cut + '…'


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

# Which sense to show first: real meanings before "plural of …" style ones,
# then Wiktionary's own order (main etymology first, senses as listed).
POS_RANK = {p: i for i, p in enumerate(['noun', 'verb', 'adjective', 'adverb', 'pronoun', 'preposition',
                                        'conjunction', 'determiner', 'interjection', 'number'])}
SOFT_TAGS = {'rare', 'archaic', 'dated', 'dialectal', 'slang', 'informal', 'colloquial', 'nonstandard',
             'humorous', 'jargon', 'figuratively', 'Internet'}
cands = collections.defaultdict(list)  # word -> [(rank tuple, item)]
order = 0
stream = subprocess.Popen(['curl', '-s', '-H', 'Accept-Encoding: gzip', URL], stdout=subprocess.PIPE)
gunzip = subprocess.Popen(['gunzip'], stdin=stream.stdout, stdout=subprocess.PIPE)
for line in gunzip.stdout:
    try:
        d = orjson.loads(line)
    except Exception:
        continue
    w = d.get('word', '')
    if w not in words:
        continue
    pos = POS.get(d.get('pos', ''))
    if not pos:
        continue
    try:
        etym = int(d.get('etymology_number') or 1)
    except (TypeError, ValueError):
        etym = 1
    for s in d.get('senses') or []:
        tags = set(s.get('tags') or [])
        glosses = s.get('glosses') or []
        if not glosses or tags & SKIP_TAGS:
            continue
        g = glosses[-1]  # the most specific gloss of a nested sense
        if g.startswith(('...', '…')) and len(glosses) > 1:
            g = glosses[-2].rstrip('.… ') + ' ' + g.lstrip('.… ')  # sub-sense that continues its parent
        if g.lower().startswith('obsolete') or 'misspelling of' in g.lower():
            continue
        is_form = 'form_of' in s or 'alt_of' in s
        rank = (is_form, etym, order)
        order += 1
        cands[w].append((rank, f'{pos}|{short(g)}', is_form))

defs = {}
for w, lst in cands.items():
    lst.sort()
    limit = 2 if (w in COMMON and not lst[0][2]) else 1
    out = []
    for _, item, is_form in lst:
        if item not in out and (not out or not is_form):
            out.append(item)
        if len(out) >= limit:
            break
    defs[w] = out
forms = {}

shards = collections.defaultdict(dict)
missing = 0
for w in words:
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
print(f'{len(words) - missing} words defined, {missing} without a definition, '
      f'{len(shards)} files, {total / 1e6:.1f} MB', file=sys.stderr)
