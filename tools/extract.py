import sys, re, orjson
ok = re.compile(r'^[a-z]+$')
OBS = {'obsolete'}
ARC = {'archaic','dated'}
OFF = {'offensive','vulgar','derogatory','slur','ethnic','pejorative'}
ABB = {'abbreviation','initialism','acronym','clipping-only'}
MIS = {'misspelling','nonstandard-spelling','pronunciation-spelling','eye-dialect'}
out = sys.stdout
for line in sys.stdin.buffer:
    try: d = orjson.loads(line)
    except Exception: continue
    w = d.get('word','')
    if not ok.match(w): continue
    pos = d.get('pos','')
    senses = d.get('senses') or []
    n=len(senses); c=[0,0,0,0,0,0]; clean=0
    for s in senses:
        t=set(s.get('tags') or [])
        g=' '.join(s.get('raw_glosses') or s.get('glosses') or []).lower()
        if t & OBS or 'obsolete' in g[:40]: c[0]+=1
        if t & ARC: c[1]+=1
        if t & OFF: c[2]+=1
        if t & ABB: c[3]+=1
        if t & MIS or 'misspelling of' in g: c[4]+=1
        if 'form_of' in s or 'alt_of' in s: c[5]+=1
        if not (t & (OBS|OFF|ABB|MIS) or 'obsolete' in g[:40] or 'misspelling of' in g): clean+=1
    out.write(f"{w}\t{pos}\t{n}\t{clean}\t"+"\t".join(map(str,c))+"\n")
