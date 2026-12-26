#!/usr/bin/env python3
"""How easily a level's empty tiles can be told from the background behind them, in each theme.

    python3 tools/claude/tiles.py --themes semi-dark
    python3 tools/claude/tiles.py --themes reef --sizes 412x883,1280x800,740x360

For each empty tile: how far its colour is from what's just around it (the distance between two
colours in Lab, where about 2 is the least people notice). Prints how many tiles are under 3, the
worst ones and the middle one. A theme with many needs another `cellEmpty` in js/themes.js, or a
quieter background behind the crossword. Needs what lib.py needs.
"""
import argparse, asyncio, io
import numpy as np
from PIL import Image
import lib

# The box of each tile that can be seen, and whether it has a light bulb or a rocket on it.
TILES = """() => [...document.querySelectorAll('.board .cell')].filter((c) => {
    const s = getComputedStyle(c);
    return !/, 0\\)|transparent/.test(s.backgroundColor) || s.backgroundImage !== 'none' || parseFloat(s.borderTopWidth) > 0;
  }).map((c) => { const r = c.getBoundingClientRect(); return [r.left, r.top, r.width, r.height, !!c.querySelector('svg')]; })"""


def lab(picture):
    """The colours of a picture (0-255 sRGB) in Lab."""
    a = picture.astype(float) / 255
    a = np.where(a > 0.04045, ((a + 0.055) / 1.055) ** 2.4, a / 12.92)
    a = a @ np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]]).T
    a = a / np.array([0.95047, 1, 1.08883])
    f = np.where(a > 0.008856, np.cbrt(a), 7.787 * a + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def distances(colours, tiles):
    """How far each plain empty tile is from the pixels just around it, smallest first."""
    h, w = colours.shape[:2]
    covered = np.zeros((h, w), bool)
    for x, y, tw, th, _ in tiles:
        covered[max(0, int(y) - 1):int(y + th) + 2, max(0, int(x) - 1):int(x + tw) + 2] = True
    found = []
    for x, y, tw, th, icon in tiles:
        if icon:
            continue
        middle = colours[int(y + th * 0.3):int(y + th * 0.7), int(x + tw * 0.3):int(x + tw * 0.7)].reshape(-1, 3)
        out = max(3, int(tw * 0.12))
        area = np.s_[max(0, int(y) - out):min(h, int(y + th) + out), max(0, int(x) - out):min(w, int(x + tw) + out)]
        around = colours[area][~covered[area]]
        if len(around) >= 12:  # (a tile with others all round it has none of the background to stand out from)
            found.append(float(np.median(np.linalg.norm(around - np.median(middle, 0), axis=1))))
    return sorted(found)


async def main(a):
    """Open a level in each theme, measure its tiles, and print them."""
    async with lib.browser() as (page, problems):
        for theme in await lib.theme_ids(page, a.themes):
            for w, h in lib.sizes(a.sizes):
                await page.set_viewport_size(dict(width=w, height=h))
                await lib.open_game(page, lib.save(theme, level=a.level), 'play', 1700)
                tiles = await page.evaluate(TILES)
                picture = Image.open(io.BytesIO(await page.screenshot())).convert('RGB')
                far = distances(lab(np.array(picture)), tiles)
                hard = sum(d < 3 for d in far)
                print(f'{theme:14s}{w}x{h}: {hard} of {len(far)} tiles hard to see; worst {far[0]:.1f}, middle {far[len(far) // 2]:.1f}{" <-- look" if hard else ""}')


options = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
options.add_argument('--themes', default='all', help='ids, or light, semi-dark, dark, special, all')
options.add_argument('--sizes', default='412x883,1280x800', help='windows, in CSS pixels')
options.add_argument('--level', type=int, default=188)
asyncio.run(main(options.parse_args()))
