#!/usr/bin/env python3
"""Can everything be reached with a controller? On every page and pop-up, at every size and in both
languages, this looks at what the D-pad leads to from each thing that can be highlighted, and names
whatever nothing leads to.

    python3 tools/claude/reach.py                              Midnight, at eight sizes
    python3 tools/claude/reach.py --sizes 412x883 --only options
    python3 tools/claude/reach.py --app android

It doesn't press the buttons one after another (situations.py controller does): it asks
js/controller.js where each press would go. Needs what lib.py needs.
"""
import argparse, asyncio
import fits, lib

# Everything that can be highlighted, and what can't be reached from where the highlight starts. The
# page is looked at from its top and from its end: what stays in place while the rest scrolls (the
# top bar, a line of links at the bottom) is next to another part of it then. (The "Next level" bubble
# on a solved level may lie over a button, but goes away by itself after a while: it's taken away.)
LOST = """async () => {
  const { map } = await import('/js/controller.js');
  document.getElementById('next-hint').hidden = true;
  const name = (el) => el.id || el.querySelector?.('input, select')?.id || el.dataset?.nav || el.dataset?.key || `${el.className} "${el.textContent.trim().slice(0, 24)}"`;
  const { start } = map();
  const place = [...document.querySelectorAll('.overlay')].filter((o) => !o.hidden && o.getClientRects().length).at(-1) ?? document.querySelector('.screen.active');
  const boxes = [...place.querySelectorAll('.page, .card, .menu-wrap, .help-body')].filter((el) => el.scrollHeight > el.clientHeight + 1 && getComputedStyle(el).overflowY === 'auto');
  const all = new Set(), next = new Map();
  for (const where of [0, 1e6]) {
    for (const el of boxes) el.scrollTop = where;
    await new Promise((r) => setTimeout(r, 120));
    const now = map();
    for (const el of now.all) all.add(el);
    for (const [el, to] of now.next) next.set(el, [...(next.get(el) ?? []), ...to]);
  }
  const seen = new Set(start.filter(Boolean)), queue = [...seen];
  while (queue.length) for (const el of next.get(queue.shift()) ?? []) if (el && !seen.has(el)) { seen.add(el); queue.push(el); }
  return [all.size, [...all].filter((el) => !seen.has(el) && el.isConnected).map(name), start.map((el) => el && name(el))];
}"""


async def main(a):
    """The tour that fits.py makes, with a controller plugged in."""
    lost = 0
    async with lib.browser(a.engine, app=a.app) as (page, problems):
        for lang in a.lang.split(','):
            for width, height in lib.sizes(a.sizes):
                await page.set_viewport_size(dict(width=width, height=height))

                async def look(name, wait=350):
                    """Look at the page or pop-up that's up now."""
                    nonlocal lost
                    if a.only and a.only not in name or name == "a controller's first time":  # (nothing to highlight there)
                        return
                    await page.wait_for_timeout(wait)
                    await lib.Pad(page).press('start', 40, 120)  # (a button that does nothing: the highlight shows)
                    count, wrong, start = await page.evaluate(LOST)
                    if wrong:  # (a card may have come up meanwhile, over what was being looked at)
                        await page.wait_for_timeout(700)
                        count, wrong, start = await page.evaluate(LOST)
                    if a.verbose:
                        print(f'  {lang}, {width}x{height}, {name}: {count} things, from {start}')
                    if wrong or not count:
                        lost += 1
                        print(f'✗ {lang}, {width}x{height}, {name}: {len(wrong)} of {count} can\'t be reached: {", ".join(wrong[:8])}', flush=True)

                await lib.open_game(page, {**fits.a_player('midnight', lang), 'themeTokens': {'earned': 90, 'unlocked': [], 'perks': lib.PERKS[:1]}}, 'menu', 900)
                await lib.Pad(page).plug_in()
                await fits.tour(page, look)
        if problems:
            print(f'✗ errors: {problems[:5]}')
    print(f'Something is out of reach in {lost} places' if lost else 'Everything can be reached')


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('--sizes', default=fits.SIZES)
    p.add_argument('--lang', default='en-US,es')
    p.add_argument('--only', help='only the pages with this in their name')
    p.add_argument('--engine', default='chromium', choices=['chromium', 'firefox', 'webkit'])
    p.add_argument('--app', choices=['android', 'desktop'], help='the game as it is in that app')
    p.add_argument('--verbose', action='store_true', help='say how many things there are on each page, and what comes first')
    asyncio.run(main(p.parse_args()))
