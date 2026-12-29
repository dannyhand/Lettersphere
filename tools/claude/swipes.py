#!/usr/bin/env python3
"""A swipe in each theme with Swipe Trails and Neon Everywhere on: do its pieces fly, and does the light
round the line show?

    python3 tools/claude/swipes.py                              every theme (about three minutes)
    python3 tools/claude/swipes.py --themes burrow,needlework   some

For each theme: how many pieces are in the air, and how much the wheel's colour changes with the light, just
beside the line and a little farther out (CIE76: about 2 can just be seen). A ✗ where few pieces fly, or the
light hardly shows: its colours (js/trails.js), or how strong the light is (css/style.css), may need a change.
To look at one: pictures.py --screens swiping --perks swipeTrails,neonEverywhere. Needs what lib.py needs.
"""
import argparse, asyncio, io, math
import numpy as np
from PIL import Image
import lib

PIECES, LIGHT = 6, 12  # fewer pieces than this, or less light, isn't enough


def lab(png):
    """A picture in CIELAB, where how far apart two colours are is how different they look."""
    rgb = np.asarray(Image.open(io.BytesIO(png)).convert('RGB')) / 255
    rgb = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)
    xyz = rgb @ np.array([[0.4124, 0.2126, 0.0193], [0.3576, 0.7152, 0.1192], [0.1805, 0.0722, 0.9505]]) / [0.9505, 1, 1.089]
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


async def main(a):
    """One swipe in each theme, moving, and then one that holds still to measure the light."""
    weak = 0
    async with lib.browser(scale=2) as (page, problems):
        ids = await lib.theme_ids(page, a.themes)
        for theme in ids:
            save = lib.save(theme, perks=['neonEverywhere', 'swipeTrails'])
            await lib.open_game(page, save, 'play', 300)
            at = [(x, y) for _, x, y in await lib.wheel(page)]
            start, end = at[1], at[5]
            await page.mouse.move(*start)
            await page.mouse.down()
            await page.mouse.move(*at[3], steps=8)
            await page.mouse.move(*end, steps=8)
            flying = await page.evaluate("import('/js/trails.js').then((m) => m.Trails.flying)")
            await page.mouse.up()
            # with Reduce Motion nothing else moves, so only the light differs between the two pictures
            save['settings']['reduceMotion'] = True
            await lib.open_game(page, save, 'play', 300)
            await page.mouse.move(*start)
            await page.mouse.down()
            await page.mouse.move(*end, steps=6)
            await page.wait_for_timeout(400)
            box = await page.evaluate("(({ x, y, width, height }) => ({ x, y, width, height }))(document.getElementById('wheel').getBoundingClientRect())")
            on = await page.screenshot(clip=box)
            await page.add_style_tag(content='.glow-layer { display: none !important }')
            off = await page.screenshot(clip=box)
            await page.mouse.up()
            change = np.linalg.norm(lab(on) - lab(off), axis=-1)
            long = math.dist(start, end)
            across = (end[1] - start[1]) / long, (start[0] - end[0]) / long  # (square to the line)

            def beside(far):
                """How much changes this far from the line (in hundredths of the wheel), on both of its sides."""
                spots = [
                    (start[n] + (end[n] - start[n]) * along + across[n] * side * far * box['width'] / 100 - box['xy'[n]] for n in (0, 1))
                    for along in np.linspace(0.3, 0.7, 60)
                    for side in (-1, 1)
                ]
                return float(np.mean([change[int(y * 2), int(x * 2)] for x, y in spots]))

            near, out = beside(2), beside(5)
            fine = flying >= PIECES and near >= LIGHT and not problems
            weak += not fine
            print(f'{"✓" if fine else "✗"} {theme:14} {flying:3} pieces   light {near:5.1f} beside the line, {out:5.1f} farther out', *problems[:2], flush=True)
            problems.clear()
    print(f'{weak} of {len(ids)} need a look' if weak else f'All {len(ids)} are fine')


p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument('--themes', default='all', help='ids, or light, semi-dark, dark, special, all')
if __name__ == '__main__':
    asyncio.run(main(p.parse_args()))
