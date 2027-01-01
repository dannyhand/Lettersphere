#!/usr/bin/env python3
"""Thin lines right across a scene that nobody drew: seams between two pieces that should meet.

    python3 tools/claude/seams.py --themes all
    python3 tools/claude/seams.py --themes pharaoh --sizes 412x883 --out /tmp/seams     and pictures of them
    python3 tools/claude/seams.py --themes pharaoh --dots 1.5,2.75

Most phones have 2.625 or 2.75 dots of the screen to a CSS pixel, and many laptops 1.25 or 1.5. So a piece that
ends at a whole CSS pixel often ends halfway a dot. If the next one begins there, both cover only a part of that
row of dots, and what's behind them shines through: a hairline from one side to the other. No picture at 1, 2 or
3 dots shows it. (Pharaoh's dark is in slices, and had four of those lines.)

It takes the still scene at such a density, and looks for rows and columns of dots that are lighter, or darker,
than those on both sides of them, for half of the window or more. What's there at 3 dots too was drawn, so it says
nothing about that. "-" is right. What to do about one: cut where a whole CSS pixel is a whole dot too (`cut` in
gloom, js/backgrounds-pharaoh.js), let one piece reach under the other, or make them one piece.

Thin lines that were drawn can still be named: the edge of a shelf (Library), or a rim (Shortwave, Pop-Up
Book). Look at the picture: a seam goes on through whatever lies there. Takes 5 seconds for a theme at each size.
Needs what lib.py needs, and numpy and Pillow.
"""
import argparse, asyncio, io
import numpy
from PIL import Image
import lib

PARTS = 16  # a line is looked for in so many parts of its length
DRAWN = 3  # dots to a pixel where every whole pixel ends at a whole dot, so that no seam shows


async def picture(page, theme):
    """The still scene of a theme on a page that has the game."""
    await lib.show_theme(page, theme, 1200)
    return Image.open(io.BytesIO(await page.screenshot()))


def lights(seen):
    """How light each dot of a picture is (0 to 255), in rows."""
    return numpy.asarray(seen.convert('L')).astype(numpy.float32)


def stands_out(rows, reach):
    """For each row of dots, how much lighter (above 0) or darker (below) it is than both of the rows `reach` away, in
    each of the parts of its length: 0, unless it is for three quarters of the dots there.
    """
    up, down = numpy.roll(rows, reach, 0), numpy.roll(rows, -reach, 0)
    # (above both, below both, or 0 for in between)
    off = numpy.clip(rows - numpy.maximum(up, down), 0, None) - numpy.clip(numpy.minimum(up, down) - rows, 0, None)
    wide = rows.shape[1] // PARTS
    parts = off[:, : wide * PARTS].reshape(len(rows), PARTS, wide)
    found = parts.mean(2)
    found[numpy.maximum((parts > 1).mean(2), (parts < -1).mean(2)) < 0.75] = 0
    found[:reach], found[-reach:] = 0, 0
    return found


def seams(rows, dots, drawn, drawn_dots, least):
    """The rows of dots that are a seam: [where (in CSS pixels), in how many of its parts, how strong]. rows: the picture
    at `dots` to a pixel; drawn: the same scene at drawn_dots, where only what was drawn shows.
    """
    found = stands_out(rows, 1)
    # (a drawn line is some dots thick there, so it's held against what's a pixel and a half away)
    meant = numpy.abs(stands_out(drawn, round(1.5 * drawn_dots)))
    lines = []
    for y in range(1, len(rows) - 1):
        for way in (1, -1):
            strong = found[y] * way
            if (strong >= least).sum() < PARTS / 2:
                continue
            at = round(y / dots * drawn_dots)
            around = meant[max(0, at - drawn_dots) : at + drawn_dots + 1].max(0)
            there = (strong >= least) & (around < least)
            if there.sum() >= PARTS / 2:
                lines.append((round(y / dots, 1), int(there.sum()), float(strong[there].mean())))
    return lines


async def look(theme, size, pages, a, out):
    """Name the seams of a theme in windows of this size. pages: how many dots to a pixel each has, and the page."""
    pictures = {dots: await picture(page, theme) for dots, page in pages.items()}
    drawn = lights(pictures.pop(DRAWN))
    said = []
    for dots, seen in pictures.items():
        rows = lights(seen)
        for what, one, other in (('row', rows, drawn), ('column', rows.T, drawn.T)):
            for at, parts, strong in seams(one, dots, other, DRAWN, a.least):
                said.append(f'{what} at {at} px, {parts * 100 // PARTS}% of it, {strong:.0f} strong ({dots:g} dots)')
                if out:
                    seen.save(out / f'{theme}-{size[0]}x{size[1]}-{dots:g}.png')
    print(f'{theme:18s}{size[0]}x{size[1]}  ' + ('; '.join(said) or '-'), flush=True)


async def every(themes, size, left, pages, a, out):
    """Open a page for each density that's `left`, then look at all the themes."""
    if not left:
        for theme in themes:
            await look(theme, size, pages, a, out)
        return
    async with lib.browser(size=size, scale=left[0]) as (page, _):
        await lib.open_game(page, lib.save(themes[0], level=300, settings={'reduceMotion': True}), 'play', 2500)
        await lib.only_scene(page)
        await every(themes, size, left[1:], {**pages, left[0]: page}, a, out)


async def main(a):
    """Each theme asked for, at each size."""
    out = lib.folder(a.out) if a.out else None
    async with lib.browser() as (page, _):
        themes = await lib.theme_ids(page, a.themes)
    for size in lib.sizes(a.sizes):
        await every(themes, size, [DRAWN, *map(float, a.dots.split(','))], {}, a, out)


options = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
options.add_argument('--themes', required=True, help='ids, or light, semi-dark, dark, special, all')
options.add_argument('--sizes', default='412x883,1180x820', help='windows, in CSS pixels')
options.add_argument('--dots', default='2.625,1.25', help='how many dots of the screen to a CSS pixel')
options.add_argument('--least', type=float, default=2.5, help='how much lighter or darker it has to be (of 255)')
options.add_argument('--out', help='a folder for the pictures in which there are some')
asyncio.run(main(options.parse_args()))
