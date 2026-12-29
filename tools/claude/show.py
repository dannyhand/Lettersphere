#!/usr/bin/env python3
"""Pictures on one sheet, to show someone: side by side, before and after, or numbered, to choose from.
(The sheets that the other scripts make are for looking through by yourself.)

    python3 tools/claude/show.py Lilac.jpg phone.png wide.png           side by side, as tall as each other
    python3 tools/claude/show.py Bicycle.jpg Before=old.png After=new.png --rows
                                                                        with a line above each, one below the other
    python3 tools/claude/show.py Ideas.jpg --numbers "Sheep=a.png" "Birds=b.png" / c.png d.png
                                                                        numbered; a / starts a new row

They get round corners and a dark ground, which suits every theme, and are never made larger than
they are: take them with --scale 2 or more. A .jpg or a .png, as its name says. Needs what lib.py needs.
"""
import argparse, asyncio, base64, html, mimetypes, pathlib
from PIL import Image
import lib

STYLE = """* { box-sizing: border-box; margin: 0; }
body { background: #2b2825; color: #f6f2ee; font: 600 34px/1.25 Inter, system-ui, sans-serif; }
main { display: grid; gap: 44px; padding: 48px; justify-items: center; width: max-content; }
section { display: flex; gap: 40px; align-items: end; }
h1 { font-size: 44px; text-align: center; }
figcaption { display: flex; align-items: center; gap: 16px; margin: 0 0 18px 4px; }
b { flex: none; display: grid; place-items: center; width: 54px; height: 54px; border-radius: 50%; background: #9ec1ff; color: #16233f; font-size: 31px; font-weight: 800; }
img { display: block; }"""


def rows_of(pictures, one_each):
    """The pictures as asked for, row by row: [[(what it says above, its file), ...], ...]."""
    rows = [[]]
    for text in pictures:
        if text == '/':
            rows.append([])
            continue
        says, _, file = text.rpartition('=')
        rows[-1].append((says, pathlib.Path(file)))
    return [[picture] for row in rows for picture in row] if one_each else [row for row in rows if row]


def figure(says, file, width, height, number):
    """One picture as HTML, `width` x `height` px, with its line and its number (None: without) above it."""
    line = (f'<b>{number}</b>' if number else '') + html.escape(says)
    data = f'data:{mimetypes.guess_type(file.name)[0]};base64,{base64.b64encode(file.read_bytes()).decode()}'
    caption = f'<figcaption>{line}</figcaption>' if line else ''
    return f'<figure>{caption}<img src="{data}" style="width:{width}px;height:{height}px;border-radius:{min(width, height) * 0.045:.0f}px"></figure>'


async def main(a):
    """Put the pictures of each row at one height, as large as fits, and take a picture of it all."""
    body, number = f'<h1>{html.escape(a.title)}</h1>' if a.title else '', 0
    for row in rows_of(a.pictures, a.rows):
        sizes = [Image.open(file).size for _, file in row]
        shapes = [w / h for w, h in sizes]
        tall = min(a.tall, (a.width - 96 - 40 * (len(row) - 1)) / sum(shapes), *(h for _, h in sizes))
        body += '<section>'
        for (says, file), shape in zip(row, shapes):
            number += 1
            body += figure(says, file, round(tall * shape), round(tall), number if a.numbers else None)
        body += '</section>'
    async with lib.browser(size=(a.width, 800)) as (page, problems):
        await page.goto(lib.SITE + 'empty.html')
        await page.evaluate('([style, body]) => { document.head.innerHTML = `<style>${style}</style>`; document.body.innerHTML = `<main>${body}</main>`; }', [STYLE, body])
        await page.wait_for_function('[...document.images].every((i) => i.complete)')
        look = dict(type='jpeg', quality=92) if a.out.lower().endswith(('.jpg', '.jpeg')) else {}
        await page.locator('main').screenshot(path=a.out, **look)
        print(*problems, a.out, Image.open(a.out).size)


options = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
options.add_argument('out', help='the .jpg or .png to write')
options.add_argument('pictures', nargs='+', help='files, or line=file for a line above one; / for a new row')
options.add_argument('--numbers', action='store_true', help='number them')
options.add_argument('--rows', action='store_true', help='each on a row of its own')
options.add_argument('--title', help='a line above it all')
options.add_argument('--width', type=int, default=2000, help='of the whole sheet, at most')
options.add_argument('--tall', type=int, default=1300, help='of each picture, at most')
asyncio.run(main(options.parse_args()))
