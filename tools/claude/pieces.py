#!/usr/bin/env python3
"""Pictures side by side, for looking closely and for showing what changed: pieces of them enlarged, or
the same themes from two folders of pictures (before and after).

    python3 tools/claude/pieces.py /tmp/a/coral-1280x800.png:0,900,700,700 /tmp/a/coral-412x883.png:0,1250,824,516:2
    python3 tools/claude/pieces.py --before /tmp/a --after /tmp/b --themes coral,airmail --sizes 412x883,1280x800

A piece is FILE:x,y,width,height, in the picture's own pixels, and then how many times as big it should be
(:2; 1 without it). `--sharp` enlarges without blurring, for pixel art. For --before and --after, make the
two folders with `pictures.py --themes … --scene --sizes … --scale 2 --out FOLDER`, the first one before you
change anything (or from a copy of main): each theme gets a row, with its two pictures of each size next to
each other. `--tall` is how tall they are there. Needs pillow.
"""
import argparse, pathlib
from PIL import Image

GAP = 8  # pixels between two pictures
PAPER = (30, 30, 30)  # what's behind them


def piece(what, sharp):
    """One piece, from FILE:x,y,width,height:times."""
    parts = what.rsplit(':', 2) if what.count(':') > 1 else [*what.rsplit(':', 1), '1']
    name, box, times = parts if len(parts) == 3 else (what, '', '1')
    picture = Image.open(name).convert('RGB')
    if box:
        x, y, w, h = (int(n) for n in box.split(','))
        picture = picture.crop((x, y, x + w, y + h))
    size = [max(1, round(n * float(times))) for n in picture.size]
    return picture.resize(size, Image.NEAREST if sharp else Image.LANCZOS)


def in_rows(pictures, wide):
    """The pictures in rows of at most `wide` pixels, as lists."""
    rows, across = [[]], 0
    for p in pictures:
        if rows[-1] and across + p.width > wide:
            rows.append([])
            across = 0
        rows[-1].append(p)
        across += p.width + GAP
    return rows


def sheet(rows):
    """One picture with these rows of pictures on it."""
    wide = max(sum(p.width + GAP for p in row) for row in rows) - GAP
    tall = sum(max(p.height for p in row) + GAP for row in rows) - GAP
    whole, y = Image.new('RGB', (wide, tall), PAPER), 0
    for row in rows:
        x = 0
        for p in row:
            whole.paste(p, (x, y))
            x += p.width + GAP
        y += max(p.height for p in row) + GAP
    return whole


def before_and_after(options):
    """A row for each theme: before and after, for each size."""
    rows = []
    for theme in options.themes.split(','):
        row = []
        for size in options.sizes.split(','):
            for folder in (options.before, options.after):
                p = Image.open(pathlib.Path(folder) / f'{theme}-{size}.png').convert('RGB')
                row.append(p.resize((round(p.width * options.tall / p.height), options.tall), Image.LANCZOS))
        rows.append(row)
    return rows


options = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
options.add_argument('pieces', nargs='*', help='FILE:x,y,width,height:times')
options.add_argument('--before', help='a folder of pictures from before a change')
options.add_argument('--after', help='and one from after it')
options.add_argument('--themes', default='', help='for those two: which, with commas between')
options.add_argument('--sizes', default='412x883,1280x800', help='for those two: which sizes')
options.add_argument('--tall', type=int, default=560, help='for those two: how tall each picture is')
options.add_argument('--wide', type=int, default=1900, help='how wide the sheet of pieces may get')
options.add_argument('--sharp', action='store_true', help='enlarge without blurring')
options.add_argument('--out', default='/tmp/pieces.png', help='where the sheet goes')
if __name__ == '__main__':
    asked = options.parse_args()
    rows = before_and_after(asked) if asked.before else in_rows([piece(p, asked.sharp) for p in asked.pieces], asked.wide)
    whole = sheet(rows)
    whole.save(asked.out)
    print(asked.out, '%dx%d' % whole.size)
