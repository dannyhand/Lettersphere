#!/usr/bin/env python3
"""Sheets for looking through many themes closely: a few pictures on each, big, with their names.

    python3 tools/claude/pictures.py --themes light --scene --still --sizes 1280x800 --out /tmp/wide
    python3 tools/claude/look.py /tmp/wide                          six to a sheet, two in a row
    python3 tools/claude/look.py /tmp/tall --columns 6 --rows 2     phones: twelve to a sheet

pictures.py puts all of its pictures on one sheet, which is good for comparing sizes, but with 90 themes each
is too small to see what's wrong in it. This makes as many sheets as it takes, look-1.png, look-2.png..., in the
same folder. Needs Pillow.
"""
import argparse, pathlib
from PIL import Image, ImageDraw


def sheets(folder, columns, rows, width):
    """Make the sheets from the folder's pictures, and give the names of what's on each."""
    files = sorted(f for f in folder.glob('*.png') if f.name != 'sheet.png' and not f.name.startswith('look-'))
    each, made = columns * rows, []
    for n in range(0, len(files), each):
        some = files[n:n + each]
        w = width // columns
        pictures = [Image.open(f).convert('RGB') for f in some]
        pictures = [p.resize((w - 6, round(p.height * (w - 6) / p.width)), Image.LANCZOS) for p in pictures]
        tall = max(p.height for p in pictures) + 6
        sheet = Image.new('RGB', (columns * w, tall * -(-len(some) // columns)), '#000')
        draw = ImageDraw.Draw(sheet)
        for i, (file, picture) in enumerate(zip(some, pictures)):
            x, y = (i % columns) * w, (i // columns) * tall
            sheet.paste(picture, (x, y))
            draw.rectangle((x, y, x + 7 * len(file.stem) + 8, y + 15), fill='#000')
            draw.text((x + 4, y + 2), file.stem, fill='#fff')
        out = folder / f'look-{len(made) + 1}.png'
        sheet.save(out)
        made.append(f"{out}: {', '.join(f.stem for f in some)}")
    return made


p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument('folder', type=pathlib.Path, help='with pictures from pictures.py')
p.add_argument('--columns', type=int, default=2)
p.add_argument('--rows', type=int, default=3)
p.add_argument('--width', type=int, default=2000, help="a sheet's, in pixels")
a = p.parse_args()
print('\n'.join(sheets(a.folder, a.columns, a.rows, a.width)))
