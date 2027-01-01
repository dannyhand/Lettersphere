#!/usr/bin/env python3
"""Functions and methods without a comment, in any of the repo's languages. Danny wants every one to
have a plain-English comment saying what it's for.

    python3 tools/claude/uncommented.py               the whole repo
    python3 tools/claude/uncommented.py js/game.js    only these files
    python3 tools/claude/uncommented.py -q            how many in each file

What counts as a comment: one on the lines right above (attributes such as @Override may be in
between), one at the end of its own line, or a Python docstring. A method in a table's entry, such
as draw() in a win's, may have its comment above the entry instead.

A lambda or a closure that's given a name counts as a function. The code in the Gallery's recipes and in
the workflows is looked at too, but of a recipe's "@@edit" only what it puts in, not what it takes out.
"""
import argparse, pathlib, re, subprocess

REPO = pathlib.Path(__file__).resolve().parents[2]
SKIP = ('js/i18n/', 'data/', 'js/name-filter-data.js')  # (text and data)
KEYWORDS = set('if for while switch catch return function else do try with new typeof await super'.split())

# How a function starts, in each language: the pattern's first group is its name.
JS = [re.compile(p) for p in (
    r'^\s*(?:export\s+)?(?:default\s+)?(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)\s*\(',
    r'^\s*(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:\([^()]*(?:\([^()]*\)[^()]*)*\)|[A-Za-z_$][\w$]*)\s*=>',
    r'^\s*(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s+)?function',
    r'^\s+(?:static\s+|async\s+|get\s+|set\s+|\*\s*)*([A-Za-z_$][\w$]*)\s*\([^)]*\)\s*\{\s*(?://.*)?$',
    r"""^\s+['"]([^'"]+)['"]\s*\([^)]*\)\s*\{\s*$""",
    r'^\s+([A-Za-z_$][\w$]*)\s*:\s*(?:async\s*)?(?:\([^()]*\)|[A-Za-z_$][\w$]*)\s*=>',
    r'^\s+([A-Za-z_$][\w$]*)\s*:\s*(?:async\s+)?function',
    r'^\s*(?:globalThis|self|window|JSON)\.([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:\([^()]*(?:\([^()]*\)[^()]*)*\)|[A-Za-z_$][\w$]*)\s*=>',
)]
STARTS = {
    'js': JS,
    'mjs': JS,
    'php': [re.compile(r'^\s*(?:(?:public|private|protected|static|final)\s+)*function\s+&?([A-Za-z_]\w*)\s*\('),
            re.compile(r'^\s*\$([A-Za-z_]\w*)\s*=\s*(?:static\s+)?(?:fn|function)\s*&?\(')],
    'py': [re.compile(r'^\s*(?:async\s+)?def\s+([A-Za-z_]\w*)\s*\('), re.compile(r'^\s*([A-Za-z_]\w*)\s*=\s*lambda\b')],
    'sh': [re.compile(r'^\s*(?:function\s+)?([A-Za-z_][\w-]*)\s*\(\)\s*\{')],
    'java': [
        re.compile(r'^\s*(?:(?:public|private|protected|static|final|synchronized|abstract)\s+)+(?:<[^>]+>\s+)?[\w<>\[\], .?]+\s+([A-Za-z_]\w*)\s*\([^;]*$'),
        re.compile(r'^\s*(?:public|private|protected)\s+([A-Z]\w*)\s*\([^;]*\{\s*$'),
    ],
    'swift': [re.compile(r'^\s*(?:@\w+(?:\([^)]*\))?\s+)*(?:(?:public|private|fileprivate|internal|open|static|class|override|final|mutating)\s+)*func\s+([A-Za-z_]\w*)')],
    'rs': [re.compile(r'^\s*(?:pub(?:\([^)]*\))?\s+)?(?:async\s+)?(?:unsafe\s+)?fn\s+([A-Za-z_]\w*)')],
}
RECIPES = 'tools/claude/gallery-recipes/'  # (JavaScript, among lines of their own kind: see make-gallery-theme.mjs)
WORKFLOWS = '.github/workflows/'  # (the scripts in them can be in any of these)
PLAIN = re.compile(r"""^\s*['"]?[\w$-]+['"]?\s*:\s*[^{]*,\s*(?://.*)?$""")  # a table's plain line (speed: 2,)
OPENS = re.compile(r"""^\s*['"]?[\w$-]+['"]?\s*:\s*\{\s*(?://.*)?$|^\s*(?:export\s+)?(?:const|let|var)\s+[\w$]+\s*=\s*\{\s*(?://.*)?$""")  # a table's entry (key: {)
ATTRIBUTE = re.compile(r'^\s*(@\w+|#\[)')


def is_comment(line):
    """Is this line (part of) a comment?"""
    s = line.strip()
    return s.endswith('*/') or (s.startswith(('//', '*', '#', '/*', '<!--')) and not s.startswith(('#[', '#!')))


def above(lines, i):
    """The number of the nearest line above line i that isn't empty (-1: there's none)."""
    i -= 1
    while i >= 0 and not lines[i].strip():
        i -= 1
    return i


def has_comment(lines, i, kind):
    """Does the function that starts on line i have one?"""
    line = lines[i]
    after = line.split('=>')[-1] if '=>' in line else line
    if kind in ('py', 'sh', 'php') and re.search(r'\s#\s', after):
        return True
    if kind != 'py' and re.search(r'(?<![:\'"`])//|/\*', after):
        return True
    if kind == 'py':
        end = i
        while not lines[end].rstrip().endswith(':') and end < len(lines) - 1:
            end += 1  # (its arguments may take several lines)
        first = next((n.strip() for n in lines[end + 1:] if n.strip()), '')
        if first.startswith(('"""', "'''", 'r"""')):
            return True
    up = above(lines, i)
    while up >= 0 and ATTRIBUTE.match(lines[up]):
        up = above(lines, up)
    if up >= 0 and is_comment(lines[up]):
        return True
    # a method in a table: is there one above the entry it's in?
    entry = i - 1
    while entry >= 0 and PLAIN.match(lines[entry]):
        entry -= 1
    if entry < 0 or not OPENS.match(lines[entry]):
        indent = len(line) - len(line.lstrip())
        entry = i - 1
        while entry >= 0 and (not lines[entry].strip() or len(lines[entry]) - len(lines[entry].lstrip()) >= indent):
            entry -= 1
    if entry < 0 or not OPENS.match(lines[entry]):
        return False
    return bool(re.search(r'//|/\*', lines[entry])) or is_comment(lines[max(above(lines, entry), 0)])


def scripts(lines):
    """The parts of a page that are inline scripts: [(first line, line after the last), ...]."""
    found = []
    start = None
    for i, line in enumerate(lines):
        if start is None and re.search(r'<script(?![^>]*\bsrc=)[^>]*>', line) and '</script>' not in line:
            start = i + 1
        elif start is not None and '</script>' in line:
            found.append((start, i))
            start = None
    return found


def put_in(lines):
    """The parts of a recipe whose code goes into the theme's file: all but what an "@@edit" takes out (from <<< to ===)."""
    found = []
    start = 0
    for i, line in enumerate(lines):
        if line == '<<<':
            found.append((start, i))
        elif line == '===':
            start = i + 1
    return [*found, (start, len(lines))]


def missing(file, kind=None):
    """The functions in a file that have no comment: [(line number, the line), ...]. kind: its language, if its name doesn't say."""
    lines = file.read_text(encoding='utf8').split('\n')
    kind = kind or file.suffix[1:]
    if kind == 'html':
        kind, parts = 'js', scripts(lines)
    elif kind == 'txt':
        kind, parts = 'js', put_in(lines)
    else:
        parts = [(0, len(lines))]
    found = []
    for first, last in parts:
        inside = False  # (in a comment that takes several lines)
        for i in range(first, last):
            text = lines[i].strip()
            if kind == 'py' and (inside or len(re.findall(r'"""|\'\'\'', text)) == 1):
                inside = inside != (len(re.findall(r'"""|\'\'\'', text)) % 2 == 1)  # (a docstring, or a script in quotes)
                continue
            if kind in ('js', 'mjs', 'php', 'java', 'swift', 'rs'):
                if inside or text.startswith(('/*', '//', '*')):
                    inside = '*/' not in text and (inside or text.startswith('/*'))
                    continue
            name = next((m[1] for m in (p.match(lines[i]) for p in STARTS[kind]) if m), None)
            if not name or name in KEYWORDS:
                continue
            if name in ('draw', 'still') and file.parent.name == 'themes':
                continue  # (in the Gallery's themes, a comment above `items` says what those are)
            if not has_comment(lines, i, kind):
                found.append((i + 1, text[:100]))
    return found


options = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
options.add_argument('files', nargs='*', help='only these')
options.add_argument('-q', action='store_true', help='only how many there are in each file')
asked = options.parse_args()
names = asked.files or subprocess.run(
    ['git', '-C', str(REPO), 'ls-files', '--cached', '--others', '--exclude-standard'], capture_output=True, text=True, check=True
).stdout.split('\n')
total = 0
for name in names:
    file = REPO / name
    if name.startswith(SKIP) or not file.is_file():
        continue
    if name.startswith(WORKFLOWS):
        found = sorted(one for kind in ('sh', 'py', 'java') for one in missing(file, kind))
    elif file.suffix[1:] in (*STARTS, 'html') or name.startswith(RECIPES):
        found = missing(file)
    else:
        continue
    total += len(found)
    if found:
        print(f'{name}: {len(found)}')
        if not asked.q:
            print('\n'.join(f'  {n:5d}  {line}' for n, line in found))
print(f'{total} without a comment')
