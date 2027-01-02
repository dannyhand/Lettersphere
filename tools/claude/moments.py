#!/usr/bin/env python3
"""Does a theme look the same as before, at the very same moments of its scene and its win?

    python3 tools/claude/moments.py neon,storm                        on a phone, 0, 700 and 1500 ms into the win
    python3 tools/claude/moments.py neon --at 0,500,2100 --size 1280x800 --engine webkit
    python3 tools/claude/moments.py all --at 0 --against v1.0.9

For a change that nobody should see, such as how a light is drawn (js/slim.js). The scene is held still, and a win gets
the same "random" numbers before and after, so any difference is the change's. It says how far apart the colours of
the two are (0 to 255) at the most and on average, and how much of the picture is more than 6 apart, which is about what an eye
can see. A picture of each moment goes to --out: before, after, and the difference 8 times as strong. Look at them where
it's over 1%: lines that are a little softer count too. (At 0 it's the scene by itself.) What a script paints is never at
the very same moment: Castle, Treasure and the themes in pixel art always differ in what moves.
"""
import argparse, asyncio
from pathlib import Path
from PIL import Image, ImageChops
import numpy as np
import lib

# Starts a theme's win with the same "random" numbers every time.
WIN = """async (id) => {
    const { random } = Math;
    let seed = 7;
    Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    (await import('/js/backgrounds.js')).Background.celebrate(id);
    await new Promise((done) => setTimeout(done, 300)); // (it begins a frame or two later)
    Math.random = random;
}"""
# Holds everything that moves as it is this many ms after it began, or lets it go again.
HOLD = '(ms) => { for (const a of document.getAnimations()) { a.pause(); a.currentTime = ms; } }'
GO = '() => { for (const a of document.getAnimations()) a.play(); }'


async def pictures(root, name, themes, a):
    """A picture of each theme at each moment, in a copy of the repo (`root`): { (theme, ms): file }."""
    found = {}
    async with lib.browser(a.engine, lib.sizes(a.size)[0], a.scale, root) as (page, problems):
        for theme in themes:
            await lib.open_game(page, lib.save(theme=theme), 'play', 1200)
            await lib.only_scene(page)
            for ms in map(int, a.at.split(',')):
                if ms:
                    await page.evaluate(WIN, theme)
                await page.evaluate(HOLD, ms)
                await page.wait_for_timeout(350)
                found[theme, ms] = Path(a.out) / f'{theme}-{ms}-{name}.png'
                await page.screenshot(path=found[theme, ms])
                await page.evaluate(GO)
        for problem in problems[:5]:
            print(f'{name}: {problem}')
    return found


async def main(a):
    """Take them in both copies, and compare each two."""
    Path(a.out).mkdir(parents=True, exist_ok=True)
    async with lib.browser() as (page, _):
        await lib.open_game(page, lib.save())
        themes = await lib.theme_ids(page, a.themes)
    old = lib.old_copy(a.against)
    before, after = await asyncio.gather(pictures(old, 'before', themes, a), pictures(lib.REPO, 'after', themes, a))
    for (theme, ms), file in before.items():
        one, two = (Image.open(f).convert('RGB') for f in (file, after[theme, ms]))
        apart = ImageChops.difference(one, two)
        most = np.asarray(apart).max(2)
        print(f'{theme:17} {ms:5} ms  {most.max():3} at the most, {most.mean():.2f} on average, {(most > 6).mean():.2%} can be seen', flush=True)
        row = Image.new('RGB', (one.width * 3 + 20, one.height), 'magenta')
        for i, picture in enumerate([one, two, apart.point(lambda value: min(255, value * 8))]):
            row.paste(picture, (i * (one.width + 10), 0))
        row.save(Path(a.out) / f'{theme}-{ms}.png')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('themes', help='themes, a category, or all')
    parser.add_argument('--at', default='0,700,1500', help='the moments, in ms after the win began (0: the scene by itself)')
    parser.add_argument('--against', metavar='REF', default='main', help='the branch, tag or commit to compare with')
    parser.add_argument('--size', default='412x883', help='the window, in CSS pixels')
    parser.add_argument('--scale', type=float, default=2.625, help='pixels to a CSS pixel')
    parser.add_argument('--engine', default='chromium', help='chromium, firefox or webkit')
    parser.add_argument('--out', default='/tmp/moments', help='where the pictures go')
    asyncio.run(main(parser.parse_args()))
