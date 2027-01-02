#!/usr/bin/env python3
"""Names used twice in the game's styles. Every css/ file is on the page at once, so two themes
that both call an animation bx-flap get the same one: the last in the files.

  python3 tools/claude/clashes.py

Prints the names that are in more than one place: each @keyframes name, each class that's given an
animation of its own, and any class with a style in two scenes' files. It also prints a class that a
scene's code uses, that starts like the ones in its own styles, and that only another scene's styles
have. Diner's bi-front and bi-post would have changed Bluegrass, which was made at the same time.
(It's fine when it's borrowed on purpose: then it goes in BORROWED.) It ends with an error if there are
any. Run it after adding a background or a win, and after merging another one."""
import collections
import glob
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# What scenes use from another file's styles on purpose, though they have names like it of their own.
# (Those that start with bg- are for all of them.)
BORROWED = {'bi-steam', 'bw-firelight', 'bw-flame'}


def borrowed():
    """The classes that a scene uses, that start like those in its own styles, and that only have a style in another
    scene's: [(class, the scene's file, the styles' files)].
    """
    styled = collections.defaultdict(set)  # class -> the css files that have it
    for path in glob.glob(os.path.join(ROOT, 'css', 'backgrounds*.css')):
        css = re.sub(r'/\*.*?\*/', '', open(path, encoding='utf-8').read(), flags=re.S)
        for name in re.findall(r'\.(b[a-fh-z]-[\w-]+)', css):
            styled[name].add(os.path.basename(path))
    found = []
    for path in sorted(glob.glob(os.path.join(ROOT, 'js', 'backgrounds-*.js'))):
        own = os.path.basename(path).replace('.js', '.css')
        starts = {name[:3] for name, files in styled.items() if own in files}
        code = re.sub(r'(?m)//.*$|/\*.*?\*/', '', open(path, encoding='utf-8').read())
        code = re.sub(r'''\b(?:rad|lin|paint)\(\s*['"][\w-]+|\bid="[\w-]+''', '', code)  # (a gradient's name isn't a class)
        for name in sorted(set(re.findall(r'(?<![\w#(-])((?:b[a-z]|gv|nt)-[\w-]+)', code))):
            files = styled.get(name)
            if files and own not in files and name[:3] in starts and name not in BORROWED:
                found.append((name, os.path.basename(path), sorted(files)))
    return found


def main():
    """Find the names in every css/ file, and print those that are in more than one place, or that a scene has from another's."""
    places = {'animation': collections.defaultdict(list), 'class': collections.defaultdict(list)}
    plain = collections.defaultdict(dict)  # the scenes' other classes: name -> {file: where}
    for path in sorted(glob.glob(os.path.join(ROOT, 'css', '*.css'))):
        text = open(path, encoding='utf-8').read()
        # (comments blanked out, so that the line numbers stay right)
        css = re.sub(r'/\*.*?\*/', lambda m: re.sub(r'[^\n]', ' ', m[0]), text, flags=re.S)
        name = os.path.relpath(path, ROOT)
        for m in re.finditer(r'@keyframes\s+([\w-]+)', css):
            places['animation'][m[1]].append(f"{name}:{css[:m.start()].count(chr(10)) + 1}")
        # rules at the top level only: one inside @media is meant to change another
        for m in re.finditer(r'(?m)^(\.[^{}@]+)\{([^{}]*)\}', css):
            for selector in map(str.strip, m[1].split(',')):
                where = f"{name}:{css[:m.start()].count(chr(10)) + 1}"
                if not re.fullmatch(r'\.[\w-]+', selector):
                    continue
                if re.search(r'(?m)^\s*animation:', m[2]):
                    places['class'][selector].append(where)
                elif 'backgrounds-' in name and re.match(r'\.b[a-fh-z]-', selector):
                    plain[selector].setdefault(name, where)
    twice = [(kind, k, v) for kind, found in places.items() for k, v in found.items() if len(v) > 1]
    # (a class of a scene's, without an animation: twice in one file is fine, but not in two scenes')
    for k, found in plain.items():
        files = {**{v.split(':')[0]: v for v in places['class'].get(k, [])}, **found}
        if len(files) > 1 and len(places['class'].get(k, [])) < 2:
            twice.append(('class', k, sorted(files.values())))
    for kind, k, v in twice:
        print(f'{kind} {k}: {", ".join(v)}')
    others = borrowed()
    for name, scene, files in others:
        print(f'class .{name}: js/{scene} uses it, and only css/{", css/".join(files)} has a style for it')
    twice += others
    print(f'{len(twice)} names used twice' if twice else 'no names used twice')
    sys.exit(1 if twice else 0)


main()
