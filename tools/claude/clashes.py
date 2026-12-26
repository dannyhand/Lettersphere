#!/usr/bin/env python3
"""Names used twice in the game's styles. Every css/ file is on the page at once, so two themes
that both call an animation bx-flap get the same one: the last in the files.

  python3 tools/claude/clashes.py

Prints each @keyframes name, and each class that's given an animation of its own, that's in more
than one place, and ends with an error if there are any. Run it after adding a background or a win."""
import collections
import glob
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def main():
    """Find the names in every css/ file, and print those that are in more than one place."""
    places = {'animation': collections.defaultdict(list), 'class': collections.defaultdict(list)}
    for path in sorted(glob.glob(os.path.join(ROOT, 'css', '*.css'))):
        text = open(path, encoding='utf-8').read()
        # (comments blanked out, so that the line numbers stay right)
        css = re.sub(r'/\*.*?\*/', lambda m: re.sub(r'[^\n]', ' ', m[0]), text, flags=re.S)
        name = os.path.relpath(path, ROOT)
        for m in re.finditer(r'@keyframes\s+([\w-]+)', css):
            places['animation'][m[1]].append(f"{name}:{css[:m.start()].count(chr(10)) + 1}")
        # rules at the top level only: one inside @media is meant to change another
        for m in re.finditer(r'(?m)^(\.[^{}@]+)\{([^{}]*)\}', css):
            if not re.search(r'(?m)^\s*animation:', m[2]):
                continue
            for selector in m[1].split(','):
                if re.fullmatch(r'\.[\w-]+', selector.strip()):
                    places['class'][selector.strip()].append(f"{name}:{css[:m.start()].count(chr(10)) + 1}")
    twice = [(kind, k, v) for kind, found in places.items() for k, v in found.items() if len(v) > 1]
    for kind, k, v in twice:
        print(f'{kind} {k}: {", ".join(v)}')
    print(f'{len(twice)} names used twice' if twice else 'no names used twice')
    sys.exit(1 if twice else 0)


main()
