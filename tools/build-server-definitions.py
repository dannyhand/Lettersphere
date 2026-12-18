#!/usr/bin/env python3
"""Build the server's copy of the Wiktionary definitions, for words added on
the moderation page.

The game's own definitions (data/definitions/) only cover its word list.
Words added on the moderation page's Words tab aren't in it, so the server
looks them up here: every English word of 3 to 12 letters (a to z, any
capitals, so "Norse" is there for "norse"), with up to two meanings, picked
with the same rules as build-definitions.py (tools/definition_rules.py) and
from the same kaikki.org download of English Wiktionary (CC BY-SA 4.0).

It runs on the server itself (the release's files don't include tools/, so
fetch this script and the two it uses from GitHub), then installs the file in
the server's data folder, readable by the web server:

    mkdir -p ~/lettersphere-defs && cd ~/lettersphere-defs
    for f in build-server-definitions.py definition_rules.py sexual_filter.py; do
      curl -fsSLO "https://raw.githubusercontent.com/dannyhand/Lettersphere/main/tools/$f"
    done
    python3 build-server-definitions.py
    sudo install -o www-data -g www-data -m 640 lettersphere-definitions.sqlite \\
        /var/lib/lettersphere/definitions.sqlite

It streams the ~2.5 GB download (nothing that big is saved), uses little
memory (meanings go into the file as they're read), and needs a few hundred
MB of free disk while it works. Run it again now and then to pick up new
Wiktionary words. Words it doesn't have are looked up on Wiktionary's website
instead (api/leaderboard.php).

Options:
    --from FILE   use a downloaded kaikki.org-dictionary-English.jsonl (or .jsonl.gz)
    --out FILE    where to write it (default: lettersphere-definitions.sqlite)
Needs only Python 3 (orjson makes it faster if it's installed), and curl and
gunzip when downloading.
"""
import argparse, gzip, json, os, re, sqlite3, subprocess, sys, time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from definition_rules import URL, POS, short, sense_gloss, etymology  # noqa: E402
from sexual_filter import is_sexual_text  # noqa: E402

try:
    import orjson
    loads = orjson.loads
except ImportError:
    loads = json.loads

MAX_SENSES = 2  # meanings kept per word (DEF_SENSES in api/leaderboard.php)
# Proper nouns too ("name" in wiktextract): the game's lowercase word list has
# none, but an added word can be one ("Norse").
SERVER_POS = {**POS, 'name': 'proper noun'}
WORD = re.compile(r'[A-Za-z]{3,12}')  # what the moderation page can add (any capitals, matched lowercase)

ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
ap.add_argument('--from', dest='src', help='a downloaded kaikki.org-dictionary-English.jsonl(.gz)')
ap.add_argument('--out', default='lettersphere-definitions.sqlite')
args = ap.parse_args()


def lines():
    """The download's lines: from --from, or streamed from kaikki.org."""
    if args.src:
        opener = gzip.open if args.src.endswith('.gz') else open
        with opener(args.src, 'rb') as f:
            yield from f
        return
    curl = subprocess.Popen(['curl', '-sfL', '-H', 'Accept-Encoding: gzip', URL], stdout=subprocess.PIPE)
    # (kaikki.org sends it gzipped when asked: unzip it on the way)
    unzip = subprocess.Popen(['gunzip', '-cf'], stdin=curl.stdout, stdout=subprocess.PIPE)
    yield from unzip.stdout
    if unzip.wait() or curl.wait():
        sys.exit('The download failed (curl or gunzip stopped with an error).')


# Meanings go straight into the file as they're read (a table of candidates,
# sorted out at the end by SQLite on disk), so this needs little memory: it
# can run on a small server. The download is streamed, never saved.
tmp = args.out + '.part'
if os.path.exists(tmp):
    os.remove(tmp)
db = sqlite3.connect(tmp)
db.executescript("""
    PRAGMA journal_mode = OFF;
    PRAGMA synchronous = OFF;
    -- every meaning kept, with what decides the order: real meanings before
    -- "plural of …" ones, the main etymology first, then Wiktionary's order
    CREATE TABLE cand (title TEXT, is_form INTEGER, etym INTEGER, ord INTEGER, item TEXT);
    -- one row per spelling: "norse" (lowercase) finds "Norse"
    CREATE TABLE defs (
        word TEXT NOT NULL,       -- lowercase, as the game keeps it
        title TEXT NOT NULL,      -- the Wiktionary page ("Norse")
        senses TEXT NOT NULL,     -- JSON list of "part of speech|meaning", up to 2
        PRIMARY KEY (word, title)
    ) WITHOUT ROWID;
    CREATE TABLE info (key TEXT PRIMARY KEY, value TEXT NOT NULL);
""")
batch = []
order = 0
started = time.time()
for n, line in enumerate(lines()):
    if n % 200000 == 0 and n:
        print(f'  {n:,} entries read…', file=sys.stderr)
    try:
        d = loads(line)
    except Exception:
        continue
    w = d.get('word', '')
    pos = SERVER_POS.get(d.get('pos', ''))
    if not pos or not WORD.fullmatch(w):
        continue
    etym = etymology(d)
    for s in d.get('senses') or []:
        g = sense_gloss(s)
        if g is None or is_sexual_text(g):  # (sexual meanings are left out, as in the game)
            continue
        is_form = 'form_of' in s or 'alt_of' in s
        batch.append((w, int(is_form), etym, order, f'{pos}|{short(g)}'))
        order += 1
    if len(batch) >= 50000:
        db.executemany('INSERT INTO cand VALUES (?, ?, ?, ?, ?)', batch)
        batch.clear()
db.executemany('INSERT INTO cand VALUES (?, ?, ?, ?, ?)', batch)
if not order:
    db.close()
    os.remove(tmp)
    sys.exit('No definitions found: is that the kaikki.org English file?')

print('  sorting the meanings…', file=sys.stderr)
rows = 0
reader = db.cursor()  # (read one way while writing defs another: SQLite allows it)
current, out = None, []
for title, is_form, item in reader.execute('SELECT title, is_form, item FROM cand ORDER BY title, is_form, etym, ord'):
    if title != current:
        if out:
            db.execute('INSERT INTO defs VALUES (?, ?, ?)', (current.lower(), current, json.dumps(out, ensure_ascii=False)))
            rows += 1
        current, out = title, []
    # up to MAX_SENSES; a "form of" meaning only as the first one (as build-definitions.py does)
    if len(out) < MAX_SENSES and item not in out and (not out or not is_form):
        out.append(item)
if out:
    db.execute('INSERT INTO defs VALUES (?, ?, ?)', (current.lower(), current, json.dumps(out, ensure_ascii=False)))
    rows += 1
db.execute('DROP TABLE cand')
db.executemany('INSERT INTO info VALUES (?, ?)', [
    ('built', time.strftime('%Y-%m-%d')), ('source', URL), ('words', str(rows)),
])
db.commit()
db.execute('VACUUM')
db.close()
os.replace(tmp, args.out)  # (all at once: a half-written file is never used)
mb = os.path.getsize(args.out) / 1e6
print(f'{rows:,} words in {args.out} ({mb:.0f} MB, {time.time() - started:.0f} s)', file=sys.stderr)
