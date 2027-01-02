#!/usr/bin/env python3
"""How much memory the pictures of a theme take on a phone: too much, and parts of the page go missing.

    python3 tools/claude/memory.py bakery                in the Gallery by itself, in its win, and down its list, and in the game's win
    python3 tools/claude/memory.py all                   every theme, with the largest first at the end
    python3 tools/claude/memory.py bakery --against main
    python3 tools/claude/memory.py bakery --who 10       and the 10 elements that take the most
    python3 tools/claude/memory.py bakery --short 195    play it with only 195 MB, and see what breaks
    python3 tools/claude/memory.py bakery --slim         what js/slim.js made small in it, and what it couldn't

A browser keeps a picture of each part of a page that moves by itself, and may only use so much memory for
them. The Android app gets 20 times what fills its window (195 MB on a phone with a screen of 1080 x 2316), and
Chrome there 256 MB. When more is needed, it leaves some out: the sky, a shelf, a button. They come and go, or
stay away until something else does. That's how Bakery's turning cakes broke its page in the Gallery (they needed
hundreds of MB), and Neon's gates of light its win.

This is what Chromium says of itself (its memory dump), for a window of 412 x 883 with 2.625 pixels to one of CSS,
drawing in pieces as large as a phone's. One element as big as the window is 10.6 MB. What it only keeps to use again
isn't counted. Canvases aren't either: that limit isn't for them, but they do take a phone's memory (--slim says how much).
Most themes stay under 130 MB, and none should need more than 190. Look twice at anything small that takes more
than 10: most likely the browser drew it far too large. It does so when the animation has a scale() much larger than
1, or a skew() near 90 degrees (at 89 it's drawn for 57 times its size). js/slim.js says what helps.

--short shows on a computer what a phone does when it runs out: it counts the times that the browser couldn't have all
it needed, and then saves pictures from the middle of the list and of the wins (in --out). Taking a picture needs memory
too, so they can look worse than it was. With 195 MB there should be none.
"""
import argparse, asyncio, collections, re
from pathlib import Path
from playwright.async_api import async_playwright
import lib

# A phone draws in pieces as wide as its screen and a quarter of its height (a computer's are 256 x 256). And the
# browser itself must know how sharp the screen is: told by the page alone, it draws what moves 7 times too small.
PIECES = [
    '--force-device-scale-factor=2.625',
    '--default-tile-width=1088',
    '--default-tile-height=608',
    '--max-untiled-layer-width=1088',
    '--max-untiled-layer-height=608',
]
PHONE = dict(viewport=dict(width=412, height=883), device_scale_factor=2.625, has_touch=True, service_workers='block')


def told(events):
    """What the page's pictures take, from the events of a dump, in MB: (all of it, { whose: how much })."""
    whole, found = 0, collections.Counter()
    for e in events:
        for name, dump in e['args'].get('dumps', {}).get('allocators', {}).items() if e['ph'] == 'v' else ():
            size, free = (int(dump.get('attrs', {}).get(n, {}).get('value', '0'), 16) / 1e6 for n in ('size', 'free_size'))
            # (free: those of things that have just gone, which it uses again for the next, or lets go after 5 seconds)
            if re.fullmatch(r'cc/tile_memory/provider_-?\d+/(.+/)?resource_\d+', name):
                whole += size - free
            # (also "cc/tile_memory/provider_1/<the element>", if it was written down, and once more for each of its tiles)
            if (part := re.fullmatch(r'cc/tile_memory/provider_-?\d+/([^/]+)', name)) and not re.match(r'resource_\d+$', part[1]):
                found[re.sub(r"^\w+ (\([^)]*\) )?", '', part[1]).replace("class='", '').strip("' ")] += size
    return whole, found


async def phone(p, root, mb):
    """A browser like a phone's with this much memory for pictures (in MB), and a page in it for a copy of the game."""
    browser = await p.chromium.launch(args=[f'--force-gpu-mem-available-mb={mb}', *PIECES])
    context = await browser.new_context(**PHONE)
    await context.route(lambda url: url.startswith('http') and not url.startswith(lib.SITE), lambda route: route.abort())
    await context.route(lib.SITE + '**', lambda route: lib.serve(route, root))
    page = await context.new_page()
    return browser, page, await context.new_cdp_session(page)


async def look(p, root, theme, who):
    """A theme's page in the Gallery: what its pictures take by itself, in its win, and down its list at the most.
    who: also whose they are (the browser writes that down at every frame, which takes long).
    """
    browser, page, cdp = await phone(p, root, 2000)  # (so that nothing is left out)
    kinds = 'disabled-by-default-memory-infra' + (',disabled-by-default-devtools.timeline.layers' if who else '')
    found = {}

    async def dump(when, do):
        """Do something, have the browser add up what it has then, and keep that if it's the most so far."""

        async def both():
            """That, and the adding up."""
            await do()
            await cdp.send('Tracing.requestMemoryDump', {'levelOfDetail': 'detailed'})

        now = told(await lib.traced(cdp, kinds, both))
        if now[0] > found.get(when, (0,))[0]:
            found[when] = now

    async def opens():
        """Open the page."""
        await page.goto(f'{lib.SITE}gallery/#/{theme}')
        await page.wait_for_selector('.g-art')
        await page.wait_for_timeout(4000)  # (while it's being put together there are two of some things)

    async def plays():
        """Play its win, as far as where there's the most of it, most likely."""
        await page.click('.g-scene', position=dict(x=206, y=300))
        await page.wait_for_timeout(1700)

    async def further():
        """A bit further down, as a finger goes: a tile is drawn when it comes near."""
        await page.evaluate('scrollBy(0, 420)')
        await page.wait_for_timeout(250)

    await dump('by itself', opens)
    if await page.query_selector('.g-scene'):
        await dump('in its win', plays)
        await page.wait_for_timeout(3000)
    before = -1
    while (now := await page.evaluate('scrollY')) != before:
        before = now
        await dump('down its list', further)

    async def wins():
        """Play the win in the game, as far as the same."""
        await lib.play_win(page, theme)
        await page.wait_for_timeout(1700)

    await lib.open_game(page, lib.save(theme=theme), 'play', 4000)
    await dump('in the game', wins)
    await browser.close()
    return found


async def runs_short(p, root, theme, mb, picture):
    """Scroll a theme's page in the Gallery and play its win with this little memory: for both, how often the browser
    couldn't have all the pictures it needed, and out of how many times. picture: where to save what it looks like.
    """
    browser, page, cdp = await phone(p, root, mb)
    found = {}

    async def scrolls(save=False):
        """Down the list and up again."""
        for by in [110] * 34 + [0] + [-110] * 34:
            if save and not by:
                await page.screenshot(path=f'{picture}-list.png')
            await page.evaluate(f'scrollBy(0, {by})')
            await page.wait_for_timeout(60)

    async def plays(save=False):
        """The whole win."""
        await page.click('.g-scene', position=dict(x=206, y=300))
        await page.wait_for_timeout(2400)
        if save:
            await page.screenshot(path=f'{picture}-win.png')
        await page.wait_for_timeout(2600)

    await page.goto(f'{lib.SITE}gallery/#/{theme}')
    await page.wait_for_selector('.g-art')
    await page.wait_for_timeout(3000)
    parts = [('down its list', scrolls)] + ([('in its win', plays)] if await page.query_selector('.g-scene') else [])

    async def wins(save=False):
        """The whole win in the game."""
        await lib.play_win(page, theme)
        await page.wait_for_timeout(1400)
        if save:
            await page.screenshot(path=f'{picture}-game.png')
        await page.wait_for_timeout(2600)

    async def counts(when, do):
        """Do one of them, and count."""
        had = [
            e['args'].get('had_enough_memory_to_schedule_tiles_needed_now')
            for e in await lib.traced(cdp, 'cc', do)
            if e['name'] == 'TileManager::AssignGpuMemoryToTiles'
        ]
        found[when] = had.count(False), len(had)

    for when, do in parts:
        await counts(when, do)
    # The pictures come from another round: taking one needs memory too, which would be counted
    for _, do in parts:
        await do(save=True)
    await lib.open_game(page, lib.save(theme=theme), 'play', 1500)
    await counts('in the game', wins)
    await page.wait_for_timeout(1000)
    await wins(save=True)
    await browser.close()
    return found


# What slim() has painted on a canvas or made a small bitmap in the background: [whose, how many, MB of canvas]; and
# the drawings that asked for it (`--dots`) and are still as they were.
SLIMMED = r"""() => {
    const found = {};
    const add = (el, mb) => {
        const one = (found[el.className] ??= [0, 0]);
        one[0]++;
        one[1] += mb;
    };
    for (const c of document.querySelectorAll('#bg div > canvas')) add(c.parentElement, (c.width * c.height * 4) / 1e6);
    for (const el of document.querySelectorAll('#bg [style*="data:image/png"]')) add(el, 0);
    const left = [...document.querySelectorAll('#bg [style*="--dots"]')].filter((el) => !el.querySelector('canvas'));
    return [Object.entries(found).map(([name, [n, mb]]) => [name, n, mb]), [...new Set(left.map((el) => el.className))]];
}"""


async def slimmed(p, root, theme):
    """Say what js/slim.js made small in a theme's scene and its win, in the game."""
    browser, page, _ = await phone(p, root, 2000)
    await lib.open_game(page, lib.save(theme=theme), 'play', 1000)
    for when in ('scene', 'win'):
        if when == 'win':
            await lib.play_win(page, theme)
            await page.wait_for_timeout(500)
        small, left = await page.evaluate(SLIMMED)
        names = ', '.join(f"{n} {name}{f' ({mb:.1f} MB)' if mb >= 0.05 else ''}" for name, n, mb in small)
        print(f"{theme}, {when}: {names or 'nothing'}{f'; NOT: ' + ', '.join(left) if left else ''}", flush=True)
    await browser.close()


async def main(a):
    """Each theme asked for, in each copy of the repo."""
    copies = [('', lib.REPO)] + ([(f' ({a.against})', lib.old_copy(a.against))] if a.against else [])
    async with lib.browser() as (page, _):
        await lib.open_game(page, lib.save())
        ids = await lib.theme_ids(page, a.themes)
    peaks = {}
    async with async_playwright() as p:
        for theme in ids:
            for name, root in copies:
                if a.slim:
                    await slimmed(p, root, theme)
                    continue
                if a.short:
                    picture = Path(a.out) / f"{theme}{'-before' if name else ''}"
                    picture.parent.mkdir(parents=True, exist_ok=True)
                    found = await runs_short(p, root, theme, a.short, picture)
                    times = ', '.join(f'{short} of {of} times {when}' for when, (short, of) in found.items())
                    print(f'{theme}{name}: with {a.short} MB, too little {times}', flush=True)
                    continue
                found = await look(p, root, theme, a.who)
                peaks[theme + name] = max(whole for whole, _ in found.values())
                print(f'{theme}{name}: ' + ', '.join(f'{whole:.0f} MB {when}' for when, (whole, _) in found.items()), flush=True)
                most = collections.Counter()
                for _, whose in found.values():
                    for one, size in whose.items():
                        most[one] = max(most[one], size)
                for one, size in most.most_common(a.who):
                    print(f'    {size:5.1f}  {one[:110]}', flush=True)
    if len(peaks) > 3:
        print('The most: ' + ', '.join(f'{theme} {size:.0f}' for theme, size in sorted(peaks.items(), key=lambda one: -one[1])[:20]))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('themes', help='themes, a category, or all')
    parser.add_argument('--against', metavar='REF', help='and the same on this branch, tag or commit')
    parser.add_argument('--who', type=int, default=0, metavar='N', help='and name the N elements that take the most')
    parser.add_argument('--short', type=int, metavar='MB', help='play with only this much memory, and see what breaks')
    parser.add_argument('--slim', action='store_true', help='only say what js/slim.js made small in it')
    parser.add_argument('--out', default='/tmp/memory', help='where --short saves its pictures')
    asyncio.run(main(parser.parse_args()))
