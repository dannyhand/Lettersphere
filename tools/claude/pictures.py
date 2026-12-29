#!/usr/bin/env python3
"""Pictures of the game, in any themes, sizes, screens and languages, all on one sheet, and a list
of what looks wrong: errors, sideways scrolling, text cut off or running off the screen.

    python3 tools/claude/pictures.py --themes reef,swamp              being played, on a phone and wide
    python3 tools/claude/pictures.py --themes semi-dark --sizes 256x560,740x360 --lang es
    python3 tools/claude/pictures.py --themes mint --screens all      every screen (see SCREENS)
    python3 tools/claude/pictures.py --themes mint --screens won      the Level Complete card
    python3 tools/claude/pictures.py --themes mint --screens winning  the same, while the win plays behind it
    python3 tools/claude/pictures.py --themes mint --screens swiping --perks neonEverywhere
                                            the wheel's line, with the finger still on its way
    python3 tools/claude/pictures.py --themes mint --screens clue     a clue (a tap on an empty square)
    python3 tools/claude/pictures.py --themes volcano --scene         its background with nothing on top
    python3 tools/claude/pictures.py --themes volcano --win 1500,2300 moments of its win (ms after it starts)
    python3 tools/claude/pictures.py --themes mint --click '#btn-bonus'     something tapped first
    python3 tools/claude/pictures.py --themes light --screens menu --crop .logo     one part of it, in many themes
    python3 tools/claude/pictures.py --themes all --scene --still --against main
                                            each beside the same one on that branch, and how much
                                            of it differs (--still: or it's only moved)

Pictures go in --out (a folder in the temporary folder), with sheet.png holding all of them. Look at
them: the list only finds the plainest mistakes. Needs what lib.py needs.
"""
import argparse, asyncio
import numpy as np
from PIL import Image
import lib

SCREENS = 'menu play levels scores daily-scores stats sky pets global achievements dictionary themes options name'.split()

# What's wrong with what's on screen: the game's page isn't where it belongs (or can't be seen at
# all), or some text can't be read whole: outside the window, or cut off in its own box.
LOOK = """() => {
  const found = [];
  const up = document.querySelector('.screen.active'); // (its offset: where it belongs, even while it still slides in)
  if (!up || up.offsetTop || up.offsetHeight < innerHeight - 1 || !up.checkVisibility({ visibilityProperty: true })) found.push(`THE PAGE ISN'T IN THE WINDOW: ${up?.dataset.screen} is at ${up?.offsetTop} px`);
  const over = document.documentElement.scrollWidth - innerWidth;
  if (over > 0) found.push(`the page scrolls sideways by ${over} px`);
  const slides = (e) => { for (; e && e !== document.body; e = e.parentElement) if (/auto|scroll/.test(getComputedStyle(e).overflowX) && e.scrollWidth > e.clientWidth) return true; };
  for (const e of document.querySelectorAll('#app *, .overlay *')) {
    if (e.closest('svg') || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const r = e.getBoundingClientRect();
    const text = e.textContent.trim().replace(/\\s+/g, ' ').slice(0, 40);
    if (r.width < 2 || r.height < 2) continue; // (only for screen readers)
    if ((r.left < -1 || r.right > innerWidth + 1) && !slides(e)) found.push(`off the side: "${text}"`);
    if (getComputedStyle(e).overflowX !== 'visible' && e.scrollWidth > e.clientWidth + 1 && !slides(e)) found.push(`cut off: "${text}"`);
  }
  return [...new Set(found)];
}"""


async def finish(page, level, winning=False):
    """Play the level that's open to its end, and wait for the Level Complete card. With `winning`,
    the win effect is still playing behind it, and the card is see-through.
    """
    for word in lib.level_words(level):
        await lib.swipe(page, word)
    await page.wait_for_selector('#win-overlay:not([hidden])')
    await page.wait_for_timeout(1000 if winning else 5000)  # (5000: the win is over, the card solid)


async def start_swipe(page):
    """A swipe under way, with the finger still on the wheel: to and fro between opposite letters, so
    that the line crosses itself, and then toward the last letter.
    """
    at = [(x, y) for _, x, y in await lib.wheel(page)]
    far = len(at) // 2
    middle = [sum(spot[n] for spot in at) / len(at) for n in (0, 1)]
    halfway = [(a + b) / 2 for a, b in zip(middle, at[-1])]
    await page.mouse.move(*at[0])
    await page.mouse.down()
    for spot in (at[far], at[1], at[far + 1], halfway):
        await page.mouse.move(*spot, steps=8)
    await page.wait_for_timeout(700)


async def part(page, selector):
    """The part of the window that something on the page is in, with a little round it."""
    box = await page.evaluate(
        """(selector) => {
            const found = [...document.querySelectorAll(selector)].find((e) => e.getClientRects().length);
            if (!found) return null;
            const r = found.getBoundingClientRect();
            const [left, top] = [Math.max(0, r.left - 12), Math.max(0, r.top - 12)];
            return { x: left, y: top, width: Math.min(innerWidth, r.right + 12) - left, height: Math.min(innerHeight, r.bottom + 12) - top };
        }""",
        selector,
    )
    if not box or min(box['width'], box['height']) <= 0:
        raise SystemExit(f'Nothing on the screen is "{selector}"')
    return box


async def take(a, out, root=lib.REPO, more=''):
    """Take the pictures asked for, in the repo or another copy of it, and print what's wrong in each.
    Gives the files' names, which end with `more`.
    """
    files = []
    screens = SCREENS if a.screens == 'all' else a.screens.split(',')
    moments = [int(ms) for ms in a.win.split(',')] if a.win else [None]
    bare = a.scene or a.win
    async with lib.browser(a.engine, scale=a.scale, root=root) as (page, problems):
        for theme in await lib.theme_ids(page, a.themes):
            for w, h in lib.sizes(a.sizes):
                await page.set_viewport_size(dict(width=w, height=h))
                for screen in ['play'] if bare else screens:
                    perks = [perk for perk in a.perks.split(',') if perk]
                    data = lib.save(theme, a.lang, a.level, pets=lib.PETS[:5], perks=perks, settings={'reduceMotion': a.still})
                    ends = screen in ('won', 'winning')
                    if ends:
                        data['scores'].pop(str(a.level), None)  # (as a first win)
                    await lib.open_game(page, data, 'play' if ends or screen in ('swiping', 'clue') else screen, a.wait)
                    if ends:
                        await finish(page, a.level, screen == 'winning')
                    if screen == 'swiping':
                        await start_swipe(page)
                    if screen == 'clue':
                        await lib.open_clue(page)
                    if bare:
                        await lib.only_scene(page)
                    for selector in a.click:
                        await page.click(selector)
                        await page.wait_for_timeout(500)
                    for ms in moments:
                        if ms is not None:
                            await lib.play_win(page, theme)
                            await page.wait_for_timeout(ms)
                        parts = [theme, '' if bare else screen, f'{w}x{h}', a.lang if a.lang != 'en-US' else '', f'win{ms}' if ms else '', more]
                        name = '-'.join(part for part in parts if part)
                        files.append(out / f'{name}.png')
                        await page.screenshot(path=files[-1], clip=await part(page, a.crop) if a.crop else None)
                        for note in problems + ([] if bare else await page.evaluate(LOOK)):
                            print(f'{name}: {note}')
                        problems.clear()
                        if ms is not None:
                            await page.wait_for_timeout(4300 - ms)  # (to its end, before the next one)
                    if screen == 'swiping':
                        await page.mouse.up()
    return files


async def main(a):
    """Take the pictures, compare them if that's asked for, and put them all on one sheet."""
    out = lib.folder(a.out)
    files = await take(a, out)
    if a.against:
        before = await take(a, out, lib.old_copy(a.against), 'before')
        for old, new in zip(before, files):
            one, two = (np.asarray(Image.open(f).convert('RGB')).astype(int) for f in (old, new))
            print(f'{new.stem}: {100 * (np.abs(one - two).max(axis=2) > 8).mean():.3f}% of it differs')
        files = [f for pair in zip(before, files) for f in pair]
    print(f'{len(files)} pictures in {out}')
    print(lib.sheet(files, out / 'sheet.png', a.columns, a.shrink / a.scale))


options = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
options.add_argument('--themes', default='midnight', help='ids, or light, semi-dark, dark, special, all')
options.add_argument('--sizes', default='412x883,1280x800', help='windows, in CSS pixels')
options.add_argument('--screens', default='play', help=f'any of: {" ".join(SCREENS)} swiping clue won winning, or all')
options.add_argument('--lang', default='en-US', help='en-US or es')
options.add_argument('--level', type=int, default=188, help='the level being played')
options.add_argument('--perks', default='', help='perks switched on, such as neonEverywhere,swipeTrails (js/unlocks.js)')
options.add_argument('--scene', action='store_true', help='only the background')
options.add_argument('--win', help='only the background, this many ms into its win (or several: 700,1500)')
options.add_argument('--still', action='store_true', help='with Reduce Motion on')
options.add_argument('--against', metavar='REF', help='also as it is on this branch, tag or commit')
options.add_argument('--click', action='append', default=[], metavar='SELECTOR', help='tap this first (can be repeated)')
options.add_argument('--crop', metavar='SELECTOR', help='only this part of the page')
options.add_argument('--engine', default='chromium', help='chromium, firefox or webkit')
options.add_argument('--scale', type=float, default=1, help='pixels to a CSS pixel in the pictures')
options.add_argument('--wait', type=int, default=1800, help='ms from opening to the picture')
options.add_argument('--columns', type=int, default=7, help='pictures in a row of the sheet')
options.add_argument('--shrink', type=float, default=0.6, help='how big they are on the sheet')
options.add_argument('--out', default=lib.OUT, help='the folder for the pictures')
asyncio.run(main(options.parse_args()))
