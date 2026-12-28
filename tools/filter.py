"""Turn the extract.py TSV into data/words/words-NN.txt files.

A word is kept when at least one of its senses is "clean": not tagged obsolete,
offensive/vulgar/derogatory, abbreviation/initialism/acronym, or a misspelling.
Words tagged "archaic" or "dated" ARE kept (thee, thou, hath, forsooth...),
while "obsolete" words (most Middle English / Chaucer-era forms) are dropped.
Proper nouns, prefixes, suffixes and symbols are dropped. Only lowercase a-z
words of 3-12 letters are kept (the most letters any puzzle has).
A form or another spelling of a crude word ("plural of X") has no label of its
own on Wiktionary, so it goes out because of the word it points to.
"""
import sys, os, re, collections
from dictionary_lists import read_added, read_words
BADPOS = {'name','symbol','character','prefix','suffix','infix','punct','postp','affix','interfix','circumfix'}
src, outdir = sys.argv[1], sys.argv[2]
good = set()
crude = set()  # words that are a swear word or a slur in at least one sense
points = collections.defaultdict(set)  # word -> what its harmless senses point to ('-': a meaning of its own)
for line in open(src, encoding='utf8'):
    w, pos, n, clean, *_, rude, to = line.rstrip('\n').split('\t')
    if int(rude): crude.add(w)
    if to: points[w].update(to.split('|'))
    if pos in BADPOS: continue
    if int(clean) > 0 and re.fullmatch('[a-z]{3,12}', w): good.add(w)
# Extra removals/additions you want to force live in these files (tools/).
out = read_words('dictionary-remove.txt')
added = set(read_added())
# Crude words, and the ones that only point to a word that's out (one that was added by hand isn't:
# "loonier" stays with "loony")
out |= {w for w in crude if not points[w]} - added
while more := {w for w, to in points.items() if to and to <= out and w not in out and w not in added}: out |= more
good -= out
good -= read_words('sexual-words.txt')  # built by build-definitions.py
good -= read_words('technical-words.txt')  # built by build-definitions.py
good -= read_words('usage-words.txt')  # built by build-definitions.py
# Words added by hand, and proper nouns and adjectives (countries, peoples):
# always in, whatever the lists above say
good |= added
good |= read_words('proper-words.txt')
by = collections.defaultdict(list)
for w in sorted(good): by[len(w)].append(w)
os.makedirs(outdir, exist_ok=True)
for L, ws in sorted(by.items()):
    open(os.path.join(outdir, f'words-{L:02d}.txt'), 'w').write('\n'.join(ws) + '\n')
print(len(good), 'words;', {k: len(v) for k, v in sorted(by.items())})
