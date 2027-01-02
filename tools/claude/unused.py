#!/usr/bin/env python3
"""Finds what's left over in the game's code after a change: functions and constants that nothing
uses, names imported for nothing, and styles and animations whose class or name is in no script or
page any more.

    python3 tools/claude/unused.py             all of js/ and css/
    python3 tools/claude/unused.py backgrounds only the files whose name has that in it

A class put together from pieces in the code (`pet-${kind}`) counts as used if its beginning is
there. The Gallery's recipes count too: they use some of the game's styles.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
only = sys.argv[1] if len(sys.argv) > 1 else ''


def bare(code):
    """The code without its comments."""
    return re.sub(r'(?<![:\'"`\w])//[^\n]*', '', re.sub(r'/\*.*?\*/', '', code, flags=re.S))


scripts = {p: bare(p.read_text()) for p in sorted((ROOT / 'js').rglob('*.js'))}
scripts[ROOT / 'sw.js'] = bare((ROOT / 'sw.js').read_text())
pages = '\n'.join((ROOT / p).read_text() for p in ('index.html', 'admin/index.html', 'gallery/index.html', 'how-to-play/index.html') if (ROOT / p).exists())
gallery = bare((ROOT / 'gallery' / 'gallery.js').read_text())
recipes = '\n'.join(p.read_text() for p in sorted((ROOT / 'tools' / 'claude' / 'gallery-recipes').glob('*.txt')))
everything = '\n'.join(scripts.values()) + pages + gallery + recipes
# how the names begin that are put together from pieces: at-${side} (not two letters alone, like
# bx-${name}: those are gradients in a background's file, and every style of the file begins so)
beginnings = tuple({m for m in re.findall(r'(?<![\w-])([a-zA-Z][\w]*-(?:[\w]+-)*[\w]*)\$\{', everything) if not re.fullmatch('(b[a-z]|gv|nt)-', m)})
found = 0


def tell(path, what):
    """Print one thing that's left over."""
    global found
    found += 1
    print(f'{path.relative_to(ROOT)}: {what}')


def made(name):
    """Is this class or animation in the code, whole or by its beginning?"""
    return times(name, everything, css=True) or any(name.startswith(b) for b in beginnings)


def times(name, text, css=False):
    """How many times a name is in some code, as a word of its own (css: a class's, which can have dashes in it)."""
    edge = r'[\w-]' if css else r'[\w$]'
    return len(re.findall(rf'(?<!{edge}){re.escape(name)}(?!{edge})', text))


for path, code in scripts.items():
    if only not in path.name or '/i18n/' in str(path):
        continue
    for m in re.finditer(r'^(export )?(?:async )?(?:function\*?|const|let|class) ([\w$]+)', code, re.M):
        exported, name = m.groups()
        listed = re.search(rf'export \{{[^}}]*\b{re.escape(name)}\b', code)
        if times(name, code) > (2 if listed else 1):
            continue
        if (exported or listed) and any(times(name, c) for p, c in scripts.items() if p != path) or (exported and times(name, pages + gallery)):
            continue
        tell(path, f'{name} is never used')
    for m in re.finditer(r'import \{([^}]*)\} from', code):
        for name in re.findall(r'(\w+)\s*(?:,|$)', m[1].strip()):
            if times(name, code) < 2:
                tell(path, f'{name} is imported, and never used')

played = '\n'.join(re.sub(r'@keyframes [\w-]+', '', bare(p.read_text())) for p in (ROOT / 'css').glob('*.css'))
for path in sorted((ROOT / 'css').glob('*.css')):
    if only not in path.name:
        continue
    code = bare(path.read_text())
    heads = re.sub(r'\{[^{}]*\}', '{}', code)
    for name in sorted({m for m in re.findall(r'\.(-?[a-zA-Z_][\w-]*)', heads)}):
        if not made(name):
            tell(path, f'.{name} is in no script or page')
    for name in re.findall(r'@keyframes ([\w-]+)', code):
        if not times(name, played, css=True) and not made(name):
            tell(path, f'@keyframes {name} is never played')

print(f'{found} left over' if found else 'nothing left over')
