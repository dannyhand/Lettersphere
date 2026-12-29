#!/usr/bin/env python3
"""Animations whose steps are written in different kinds of movement, which makes the browser work out
all of its layers again and again while they play.

    python3 tools/claude/keyframes.py                          in all of css/
    python3 tools/claude/keyframes.py css/backgrounds-rooms.css

Between two steps with the same functions in the same order, the browser goes from one number to the
next. Between `scale(1.1, 0.9)` and `translateY(-50px) rotate(9deg)` it can't. So every step of an
animation should have them all, also those that do nothing there: `translateY(0) rotate(0deg)
scale(1.1, 0.9)`. (`none` is fine, and so is leaving out the last ones: `rotate(9deg)` and `rotate(9deg)
translateY(4px)`.) cost.py counts how often it happens: the Tavern's win went from 54 times to 17 by
writing its mugs' jump this way. One that's played seldom, or while nothing else moves, doesn't matter.

Prints each of them with the kinds of steps it has, and the themes that have it.
"""
import pathlib, re, sys

REPO = pathlib.Path(__file__).resolve().parents[2]


def animations(css):
    """Each @keyframes in some CSS: its name, and what's between its braces."""
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    for start in re.finditer(r'@keyframes\s+([\w-]+)\s*\{', css):
        depth, end = 1, start.end()
        while depth and end < len(css):
            depth += {'{': 1, '}': -1}.get(css[end], 0)
            end += 1
        yield start.group(1), css[start.end() : end - 1]


def kinds(steps):
    """The lists of functions that the `transform`s in an animation have, in the order they come in. Only
    those that don't go together: one that's just the beginning of another is left out.
    """
    lists = []
    for value in re.findall(r'(?<![\w-])transform:\s*([^;}]+)', steps):
        # (what's inside a function's brackets, calc() and var() included, isn't one of the movements)
        bare, depth = '', 0
        for c in value:
            depth -= c == ')'
            bare += c if not depth else ''
            depth += c == '('
        names = re.findall(r'[\w-]+(?=\()', bare)
        if names and names not in lists:
            lists.append(names)
    return [' '.join(one) for one in lists if not any(one != other and other[: len(one)] == one for other in lists)]


def same(name, steps):
    """What an animation of the game's and its copy in the Gallery have in common: the end of the name, and the
    steps, without spaces and with the window's units.
    """
    return name.rsplit('-', 1)[-1], re.sub(r'(?<=[\d})])cq(?=min|max|w|h)', 'v', re.sub(r'\s+', '', steps))


def users():
    """Which themes have each animation: {what `same` says of it: their ids}, from the Gallery's copies."""
    themes = {}
    for file in sorted((REPO / 'gallery/themes').glob('*.css')):
        for name, steps in animations(file.read_text()):
            themes.setdefault(same(name, steps), []).append(file.stem)
    return themes


def main():
    """Look through the files asked for, or all of them."""
    files = [pathlib.Path(name) for name in sys.argv[1:] if not name.startswith('-')]
    if len(files) < len(sys.argv) - 1:
        return print(__doc__)
    found, themes = 0, users()
    for file in files or sorted((REPO / 'css').glob('*.css')):
        for name, steps in animations(file.read_text()):
            different = kinds(steps)
            if len(different) > 1:
                found += 1
                where = ', '.join(themes.get(same(name, steps), []))
                print(f'{file.name:28s}{name:16s}{" | ".join(different):50s} {where}')
    print(f'{found} with different kinds of steps')


main()
