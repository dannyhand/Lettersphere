# Step 1 of tools/build-wordlist.sh: read the Wiktionary extract (one JSON
# entry per line, on stdin) and write one TSV line per entry (stdout):
#   word  part-of-speech  senses  clean-senses  obsolete  archaic  offensive
#   abbreviation  misspelling  form-of  crude  points-to
# (each count is how many of its senses carry that kind of label). A sense is
# "clean" when it isn't obsolete, offensive, an abbreviation or a misspelling.
# "crude" counts the ones labelled as a swear word or a slur (not those that are
# only unkind, like "nerdy"). "points-to" is about the senses that aren't offensive
# in any way: the words they're a form or another spelling of ("plural of X"), with
# | between them, and a - for one that's a meaning of its own.
# Phrases and names are in it too, as words can point to them. tools/filter.py
# decides what goes in the game.
import sys, orjson
OBS = {'obsolete'}
ARC = {'archaic','dated'}
OFF = {'offensive','vulgar','derogatory','slur','ethnic','pejorative'}
CRUDE = {'offensive','vulgar','slur','ethnic'}
ABB = {'abbreviation','initialism','acronym','clipping-only'}
MIS = {'misspelling','nonstandard-spelling','pronunciation-spelling','eye-dialect'}
out = sys.stdout
for line in sys.stdin.buffer:
    try: d = orjson.loads(line)
    except Exception: continue
    w = d.get('word','')
    pos = d.get('pos','')
    senses = d.get('senses') or []
    # c: senses that are obsolete, archaic, offensive, abbreviations, misspellings, "form of" another word, crude
    n=len(senses); c=[0,0,0,0,0,0,0]; clean=0; points=set()
    for s in senses:
        t=set(s.get('tags') or [])
        g=' '.join(s.get('raw_glosses') or s.get('glosses') or []).lower()
        if t & OBS or 'obsolete' in g[:40]: c[0]+=1
        if t & ARC: c[1]+=1
        if t & OFF: c[2]+=1
        if t & ABB: c[3]+=1
        if t & MIS or 'misspelling of' in g: c[4]+=1
        if 'form_of' in s or 'alt_of' in s: c[5]+=1
        if t & CRUDE: c[6]+=1
        elif not t & OFF: points.add((s.get('form_of') or s.get('alt_of') or [{}])[0].get('word') or '-')
        if not (t & (OBS|OFF|ABB|MIS) or 'obsolete' in g[:40] or 'misspelling of' in g): clean+=1
    out.write(f"{w}\t{pos}\t{n}\t{clean}\t"+"\t".join(map(str,c))+"\t"+"|".join(sorted(points))+"\n")
