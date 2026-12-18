"""Turn the extract.py TSV into data/words/words-NN.txt files.

A word is kept when at least one of its senses is "clean": not tagged obsolete,
offensive/vulgar/derogatory, abbreviation/initialism/acronym, or a misspelling.
Words tagged "archaic" or "dated" ARE kept (thee, thou, hath, forsooth...),
while "obsolete" words (most Middle English / Chaucer-era forms) are dropped.
Proper nouns, prefixes, suffixes and symbols are dropped. Only lowercase a-z
words of 3-12 letters are kept (the most letters any puzzle has).
"""
import sys, os, collections
BADPOS = {'name','symbol','character','prefix','suffix','infix','punct','postp','affix','interfix','circumfix'}
src, outdir = sys.argv[1], sys.argv[2]
good = set()
for line in open(src, encoding='utf8'):
    w, pos, n, clean, *_ = line.rstrip('\n').split('\t')
    if pos in BADPOS: continue
    if int(clean) > 0 and 3 <= len(w) <= 12: good.add(w)
# Extra removals/additions you want to force live in these files (one word per line).
def readlist(p):
    return {l.strip() for l in open(p) if l.strip() and not l.startswith('#')} if os.path.exists(p) else set()
here = os.path.dirname(os.path.abspath(__file__))
good -= readlist(os.path.join(here, 'dictionary-remove.txt'))
good -= readlist(os.path.join(here, 'sexual-words.txt'))  # built by build-definitions.py
good -= readlist(os.path.join(here, 'technical-words.txt'))  # built by build-definitions.py
good -= readlist(os.path.join(here, 'usage-words.txt'))  # built by build-definitions.py
good |= readlist(os.path.join(here, 'dictionary-add.txt'))
# Proper nouns and adjectives (countries, peoples): always in, whatever the lists above say
good |= readlist(os.path.join(here, 'proper-words.txt'))
by = collections.defaultdict(list)
for w in sorted(good): by[len(w)].append(w)
os.makedirs(outdir, exist_ok=True)
for L, ws in sorted(by.items()):
    open(os.path.join(outdir, f'words-{L:02d}.txt'), 'w').write('\n'.join(ws) + '\n')
print(len(good), 'words;', {k: len(v) for k, v in sorted(by.items())})
