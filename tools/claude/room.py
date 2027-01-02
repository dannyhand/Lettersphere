#!/usr/bin/env python3
"""Where the puzzle leaves room for a scene: how often each spot of the window is behind a square of the
crossword, over all the game's levels, and what's always behind the letter wheel, a button or the top bar. So a face
can be put where players see it, on a phone too, without going by one level that happens to be open.

    python3 tools/claude/room.py --theme tea-hills --sizes 412x883,360x640,844x390
    python3 tools/claude/room.py --sizes 360x640 --find 56x60
    python3 tools/claude/room.py --sizes 360x640,820x1180 --spots 5,58,19,67 80,58,95,67

    --theme ID        the theme behind it on the picture (midnight)
    --sizes           the windows (412x883,360x640,820x1180,844x390,1280x800)
    --find WxH        the places where something that big (in px) is hidden least, a few for each window
    --spots BOX...    how much of each of these is hidden: x0,y0,x1,y1 in hundredths of the window
    --levels A-B      only these levels (all of them)
    --out DIR         where the picture goes (/tmp/room): sheet.png. Red: behind a square, the more so the more levels
                      have one there. Blue: always behind something (the letter wheel, a button, the top bar)

Needs: pip install playwright pillow numpy && playwright install chromium
"""
import argparse, asyncio, pathlib, sys

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import lib

STEP = 4  # px: how finely it looks

# In the page: the squares of every level as they'd be at this window size ([x, y, size] each, laid out as Board.fit in
# js/board.js does it), what's on top of the scene in every level, and how far off this is for the level that's open.
MEASURE = """async ([from, to]) => {
    const index = await (await fetch('/data/levels/index.json')).json();
    const packs = await Promise.all(index.packs.map((p) => fetch('/data/levels/' + p.file).then((r) => r.json())));
    const levels = packs.flatMap((p) => p.levels);
    const { Board } = await import('/js/board.js');
    const area = document.querySelector('.board-area');
    const box = area.getBoundingClientRect();
    const board = document.getElementById('board').getBoundingClientRect();
    const middle = [board.left + board.width / 2, board.top + board.height / 2];
    /** The squares of a level. */
    const squares = ({ rows, cols, words }) => {
        const [w, h] = [area.clientWidth - 28, area.clientHeight - 16];
        const size = Math.floor(Math.min(w / (cols + (cols - 1) * 0.12), h / (rows + (rows - 1) * 0.12), 64));
        const gap = Math.max(2, Math.round(size * 0.12));
        const [x, y] = [cols, rows].map((n, i) => middle[i] - (n * size + (n - 1) * gap) / 2);
        return [...new Set(words.flatMap((w) => Board.cellsOf(w)))].map((key) => {
            const [r, c] = key.split(',').map(Number);
            return [x + c * (size + gap), y + r * (size + gap), size];
        });
    };
    const open = levels.find((l) => l.level === Number(JSON.parse(localStorage.getItem('lettersphere:currentLevel'))));
    const real = [...document.querySelectorAll('#board .cell:not(.void)')].map((n) => n.getBoundingClientRect());
    const off = Math.max(...squares(open).map(([x, y]) => Math.min(...real.map((r) => Math.hypot(r.left - x, r.top - y)))));
    const wheel = document.getElementById('wheel').getBoundingClientRect();
    const fixed = [...document.querySelectorAll('.screen.active :is(button, .stat, .chip, h1, h2, .level-title), .stats > *')]
        .filter((n) => !n.closest('#board, #wheel'))
        .map((n) => n.getBoundingClientRect())
        .filter((r) => r.width > 4 && r.height > 4)
        .map((r) => [r.left, r.top, r.right, r.bottom]);
    return {
        levels: levels.filter((l) => l.level >= from && l.level <= to).map(squares),
        wheel: [wheel.left + wheel.width / 2, wheel.top + wheel.height / 2, wheel.width / 2],
        fixed, off, area: [box.left, box.top, box.right, box.bottom],
    };
}"""


def covered(found, W, H):
    """For a window: [levels that have a square there (0 to 1), always hidden?], each a grid of STEP px; and for each level its own grid."""
    w, h = W // STEP, H // STEP
    each = np.zeros((len(found['levels']), h, w), bool)
    for n, squares in enumerate(found['levels']):
        for x, y, size in squares:
            a, b = max(0, round(x / STEP)), max(0, round(y / STEP))
            each[n, b : max(b, round((y + size) / STEP)), a : max(a, round((x + size) / STEP))] = True
    always = np.zeros((h, w), bool)
    rows, cols = np.mgrid[0:h, 0:w] * STEP + STEP / 2
    cx, cy, r = found['wheel']
    always |= np.hypot(cols - cx, rows - cy) < r
    for x0, y0, x1, y1 in found['fixed']:
        always[max(0, round(y0 / STEP)) : round(y1 / STEP), max(0, round(x0 / STEP)) : round(x1 / STEP)] = True
    return each.mean(0), always, each


def hidden(each, always, x0, y0, x1, y1):
    """A box (in grid steps): how much of it is hidden on average, and in which part of the levels more than a third is."""
    part = (each[:, y0:y1, x0:x1] | always[y0:y1, x0:x1]).mean((1, 2))
    return part.mean(), (part > 1 / 3).mean()


def best(each, always, W, H, size, many=6):
    """The places for something `size` (px) where it's hidden least: [(how much, x, y)] in px, none over another."""
    w, h = (max(1, round(n / STEP)) for n in size)
    full = np.where(always, 1.0, each.mean(0))
    table = np.pad(full.cumsum(0).cumsum(1), ((1, 0), (1, 0)))
    sums = (table[h:, w:] - table[:-h, w:] - table[h:, :-w] + table[:-h, :-w]) / (w * h)
    places = []
    while len(places) < many and sums.min() < 1:
        y, x = np.unravel_index(sums.argmin(), sums.shape)
        places.append((float(sums[y, x]), int(x) * STEP, int(y) * STEP))
        sums[max(0, y - h + 1) : y + h, max(0, x - w + 1) : x + w] = 2
    return places


async def main():
    """Measure each window, say what was asked, and put the pictures on one sheet."""
    ask = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ask.add_argument('--theme', default='midnight')
    ask.add_argument('--sizes', default='412x883,360x640,820x1180,844x390,1280x800')
    ask.add_argument('--find')
    ask.add_argument('--spots', nargs='*', default=[])
    ask.add_argument('--levels', default='1-99999')
    ask.add_argument('--out', default='/tmp/room')
    args = ask.parse_args()
    out = lib.folder(args.out)
    first, last = (int(n) for n in args.levels.split('-'))
    shots = []
    for W, H in lib.sizes(args.sizes):
        async with lib.browser(size=(W, H)) as (page, problems):
            await lib.open_game(page, lib.save(theme=args.theme, level=188), 'play', wait=3000)
            found = await page.evaluate(MEASURE, [first, last])
            await lib.only_scene(page)
            file = out / f'{W}x{H}.png'
            await page.screenshot(path=file, scale='css')
        if found['off'] > 1.5:
            print(f'(the squares worked out here are {found["off"]:.1f} px off: has Board.fit in js/board.js changed?)')
        share, always, each = covered(found, W, H)
        edges = [(x, y, x + size, y + size) for level in found['levels'] for x, y, size in level]
        x0, y0, x1, y1 = min(e[0] for e in edges), min(e[1] for e in edges), max(e[2] for e in edges), max(e[3] for e in edges)
        cx, cy, r = found['wheel']
        print(
            f'{W}x{H}: {len(each)} levels. The crossword is at most at x {x0:.0f}-{x1:.0f}, y {y0:.0f}-{y1:.0f} px;'
            f' the letter wheel at x {cx - r:.0f}-{cx + r:.0f}, y {cy - r:.0f}-{cy + r:.0f}'
        )
        picture = Image.open(file).convert('RGB')
        red = Image.fromarray((share * 205).astype('uint8')).resize((W, H), Image.NEAREST)
        picture.paste((255, 30, 30), (0, 0), red)
        blue = Image.fromarray((always * 130).astype('uint8')).resize((W, H), Image.NEAREST)
        picture.paste((40, 60, 255), (0, 0), blue)
        draw = ImageDraw.Draw(picture)
        boxes = []
        for spot in args.spots:
            x0, y0, x1, y1 = (float(n) / 100 * (W, H)[i % 2] for i, n in enumerate(spot.split(',')))
            much, often = hidden(each, always, *(round(n / STEP) for n in (x0, y0, x1, y1)))
            print(f'   {spot:>24}: {much:4.0%} of it is hidden on average; more than a third in {often:4.0%} of the levels')
            boxes.append((x0, y0, x1, y1))
        if args.find:
            w, h = (int(n) for n in args.find.split('x'))
            for much, x, y in best(each, always, W, H, (w, h)):
                part, often = hidden(each, always, x // STEP, y // STEP, (x + w) // STEP, (y + h) // STEP)
                print(f'   {part:4.0%} hidden at x {x / W:.0%}-{(x + w) / W:.0%}, y {y / H:.0%}-{(y + h) / H:.0%} (more than a third in {often:4.0%} of the levels)')
                boxes.append((x, y, x + w, y + h))
        for box in boxes:
            draw.rectangle(box, outline=(0, 160, 40), width=2)
        picture.save(file)
        shots.append(file)
    lib.sheet(shots, out / 'sheet.png', columns=len(shots), tall=700)
    print(out / 'sheet.png')


asyncio.run(main())
