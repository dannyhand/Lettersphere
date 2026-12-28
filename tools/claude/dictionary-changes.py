#!/usr/bin/env python3
"""What a change to the dictionary really changed, worked out from the files themselves and not by
the scripts that made the change. Run it after update-dictionary.py or a rebuild.

    python3 tools/claude/dictionary-changes.py              the working copy against origin/main
    python3 tools/claude/dictionary-changes.py --since v0.9.18

Prints the words that came in and went out, the meanings that changed, and on how many levels and
Daily Puzzles the new words can be found. Then what's wrong, if anything: lists that aren't sorted
or hold something other than plain words, answers that aren't in the dictionary any more, new words
without a meaning, and meanings of words that aren't in the game.
"""
import argparse, collections, json, pathlib, re, subprocess

REPO = pathlib.Path(__file__).resolve().parents[2]
NOT_MEANINGS = ('manifest.json', 'titles.json')
problems = []


def then(ref, path):
    """A file as it was at `ref` (None if it wasn't there)."""
    got = subprocess.run(['git', '-C', str(REPO), 'show', f'{ref}:{path}'], capture_output=True)
    return got.stdout.decode() if got.returncode == 0 else None


def files_then(ref, folder):
    """The names of a folder's files at `ref`."""
    got = subprocess.run(['git', '-C', str(REPO), 'ls-tree', '--name-only', ref, folder + '/'], capture_output=True, text=True, check=True)
    return {line.rsplit('/', 1)[1] for line in got.stdout.split()}


def words(ref=None):
    """Every word in the game, now or at `ref`. Now, each list is checked as well."""
    folder = 'data/words'
    names = files_then(ref, folder) if ref else {f.name for f in (REPO / folder).glob('words-*.txt')}
    found = set()
    for name in sorted(names):
        text = then(ref, f'{folder}/{name}') if ref else (REPO / folder / name).read_text()
        listed = text.split()
        found.update(listed)
        length = int(re.search(r'\d+', name)[0])
        if not ref and listed != sorted(set(listed)):
            problems.append(f'{name} is not in order, or has a word twice')
        if not ref and any(not re.fullmatch(f'[a-z]{{{length}}}', word) for word in listed):
            problems.append(f'{name} has something in it other than {length}-letter words')
    return found


def meanings(ref=None):
    """Every meaning: word -> ["noun|A small fish", ...]. The extra ones for a word that a form
    points to are named with a space in ("ox noun").
    """
    folder = 'data/definitions'
    names = files_then(ref, folder) if ref else {f.name for f in (REPO / folder).glob('*.json')}
    found = {}
    for name in sorted(n for n in names if n.endswith('.json') and n not in NOT_MEANINGS):
        text = then(ref, f'{folder}/{name}') if ref else (REPO / folder / name).read_text(encoding='utf8')
        table = json.loads(text)
        found.update(table)
        if not ref and (list(table) != sorted(table) or text != json.dumps(table, ensure_ascii=False, separators=(',', ':'))):
            problems.append(f'{name} is not in order, or has spaces it needn\'t have')
    return found


def crosswords():
    """Every level and Daily Puzzle: [(what it's called, its letters, its answers), ...]."""
    found = []
    for pack in sorted((REPO / 'data/levels').glob('pack-*.json')):
        for level in json.loads(pack.read_text())['levels']:
            found.append((f'level {level["level"]}', level['letters'].lower(), {w['word'].lower() for w in level['words']}))
    for day, puzzle in enumerate(json.loads((REPO / 'data/daily/daily.json').read_text())['puzzles'], 1):
        found.append((f'day {day}', puzzle['letters'].lower(), {w['word'].lower() for w in puzzle['words']}))
    return found


def some(names, most=40):
    """A list as text, in order, cut short after `most` of them."""
    names = sorted(names)
    return ', '.join(names[:most]) + (f' and {len(names) - most} more' if len(names) > most else '')


def main(ref):
    """Compare now with `ref`, and print it all."""
    before, now = words(ref), words()
    print(f'Words: {len(before):,} at {ref}, {len(now):,} now')
    came, went = now - before, before - now
    print(f'  in: {len(came)}  {some(came)}')
    print(f'  out: {len(went)}')  # (not named: they're often words that shouldn't be repeated)
    old, new = meanings(ref), meanings()
    changed = [w for w in now & before if old.get(w) != new.get(w)]
    print(f'Meanings that changed, of words that were there: {len(changed)}')
    for word in sorted(changed)[:12]:
        print(f'  {word}: {old.get(word)} -> {new.get(word)}')

    puzzles = crosswords()
    counts = [(w, collections.Counter(w)) for w in came]
    found_on = collections.Counter()
    for name, letters, _ in puzzles:
        have = collections.Counter(letters)
        for word, need in counts:
            if all(have[letter] >= n for letter, n in need.items()):
                found_on[word] += 1
    if came:
        print(f'New words that some level or Daily Puzzle has the letters for: {len(found_on)}')
        print('  most often: ' + ', '.join(f'{w} ({n})' for w, n in found_on.most_common(15)))

    for name, _, answers in puzzles:
        for word in answers - now:
            problems.append(f'an answer on {name} is not in the dictionary')
    unknown = came - set(new)
    if unknown:
        problems.append(f'{len(unknown)} new words have no meaning: {some(unknown)}')
    left = {w for w in new if ' ' not in w} - now
    if left:
        problems.append(f'{len(left)} meanings are of words that are not in the game')
    print('\n'.join(f'WRONG: {p}' for p in problems) or 'Nothing is wrong')


options = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
options.add_argument('--since', default='origin/main', metavar='REF', help='the branch, tag or commit to compare with')
main(options.parse_args().since)
