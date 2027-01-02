#!/usr/bin/env python3
"""
Settle the plain conflicts of a merge, when two branches each added a theme (or a pet).

    git merge origin/main
    python3 tools/claude/both.py            settles what it can, and lists the rest
    python3 tools/claude/both.py --dry      only says what it would do

Two themes built at the same time end up on the same lines of a dozen lists (js/themes.js, js/trails.js,
sw.js, the languages...), and change the same numbers in the docs. It settles those two kinds:

  - both sides added whole lines to a list: it keeps both, this branch's first
  - only numbers are different: it takes the other branch's, for counts.mjs --fix to put right

Anything else stays as it is, with its <<<<<<< marks, for you to put together: it says where. It also
names the theme codes that are used twice (THEME_CODES in js/themes.js): the theme that isn't on the
website yet gets a new one. After that: counts.mjs --fix, Prettier, clashes.py (two themes made at the same time
may have picked the same letter for their classes, which git merges without a word), twice.mjs (the same, for the
names in the code's lists), and the checks.
"""
import argparse
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CONFLICT = re.compile(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n', re.S)


def bare(text):
    """The text without its numbers and spaces, to see whether anything else is different."""
    return re.sub(r'\s+', '', re.sub(r'\d+', '#', text))


def whole_lines(text):
    """Is this made of whole items of a list: every line ends with a comma or a semicolon, and what's opened in it is closed?"""
    code = re.sub(r"'(?:\\.|[^'\\])*'|//[^\n]*", '', text)
    lines = [line.rstrip() for line in code.splitlines() if line.strip()]
    if not lines or not all(line.endswith((',', ';')) for line in lines):
        return False
    return all(code.count(a) == code.count(b) for a, b in ('()', '[]', '{}'))


def names(text):
    """What the lines give a value to (`kayak: ...`, `const X = ...`): with one of these on both sides, they changed the same line."""
    return set(re.findall(r"^\s*(?:const |let |export const )?'?([\w.-]+)'?\s*[:=]", text, re.M))


def settle(path, dry):
    """Settle what can be in one file. Returns [how many it settled, the lines where one is left]."""
    text = path.read_text()
    done = 0

    def choose(found):
        """What goes in the place of one conflict (the same again if it's for a person)."""
        nonlocal done
        ours, theirs = found.groups()
        if bare(ours) == bare(theirs):
            done += 1
            return theirs
        added = whole_lines(ours) and whole_lines(theirs) and not names(ours) & names(theirs)
        if path.suffix in ('.js', '.mjs') and added:
            done += 1
            return ours + theirs
        return found.group(0)

    text = CONFLICT.sub(choose, text)
    if not dry:
        path.write_text(text)
    return done, [i for i, line in enumerate(text.splitlines(), 1) if line.startswith('<<<<<<< ')]


def codes_used_twice():
    """The theme codes that more than one theme has, as 'code: theme, theme'."""
    text = (ROOT / 'js/themes.js').read_text()
    themes = {}
    for name, code in re.findall(r"^  '?([a-z-]+)'?: '(\d+)',", text, re.M):
        themes.setdefault(code, []).append(name)
    return [f'{code}: {", ".join(names)}' for code, names in themes.items() if len(names) > 1]


def main():
    """Go through the files in conflict, and say what's left."""
    ask = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ask.add_argument('--dry', action='store_true', help='change nothing')
    dry = ask.parse_args().dry
    listed = subprocess.run(
        ['git', 'diff', '--name-only', '--diff-filter=U'], cwd=ROOT, capture_output=True, text=True, check=True
    )
    files = listed.stdout.split()
    if not files:
        print('No conflicts')
    for name in files:
        path = ROOT / name
        if not path.exists():
            print(f'  ✗ {name}: gone on one side')
            continue
        done, left = settle(path, dry)
        print(f'  {"✗" if left else "✓"} {name}: {done} settled' + (f', by hand: line {", ".join(map(str, left))}' if left else ''))
    for twice in codes_used_twice():
        print(f'  ✗ theme code used twice, {twice}')


if __name__ == '__main__':
    main()
