#!/usr/bin/env python3
"""Which themes keep the browser busy: how often it works out all of its layers again, while nothing
happens and in the win. It's a count, so it's the same on a slow computer and on a busy one.

    python3 tools/claude/busy.py --themes all                every theme
    python3 tools/claude/busy.py --themes sage --who         and which of its animations it is
    python3 tools/claude/busy.py --themes sage --size 1280x800

Both are for four seconds. At rest it should be hardly ever: 0 to 15 times. In a win 10 to 40 is usual.
240 is once in every frame, which wears down a phone's battery all the time that the theme is on.

--who stops one animation at a time and counts again, and prints those without which it's a fifth lower
or more. What was wrong when there was one:
  - a piece that moves, but lies wholly outside the window: the browser doesn't give it a layer, and does
    its animation by hand in every frame. (Sage: one glowing cell of its honeycomb.) The number of those
    is printed too. Leave them out where the scene is made. In a win it's fine for a piece to start
    outside and come in.
  - something other than transform or opacity that's animated (bg-ring grows a circle's radius): it's
    painted again in every frame. gallery.py repaints finds those.
  - steps written in different kinds of movement: keyframes.py finds those.
  - many pieces that start and end at moments of their own: put them on quarters of a second.
Needs what lib.py needs (Chromium only).
"""
import argparse, asyncio
import lib

# Stops the animations with this name (null: none), and gives the names of all of them, and how many of
# them move something that's wholly outside the window.
STOP = """(name) => {
  const all = document.getElementById('bg').getAnimations({ subtree: true });
  const outside = all.filter((a) => {
    const r = a.effect.target.getBoundingClientRect();
    return r.width && (r.right <= 0 || r.left >= innerWidth || r.bottom <= 0 || r.top >= innerHeight);
  }).length;
  const names = [...new Set(all.map((a) => a.animationName))];
  if (name) all.filter((a) => a.animationName === name).forEach((a) => a.cancel());
  return [names, outside];
}"""


async def count(theme, size, win=False, without=None):
    """Four seconds of a theme, at rest or in its win, without one of its animations: how often the
    browser worked out its layers, the names of the animations, and how many pieces are outside.
    """
    async with lib.browser(size=size) as (page, _):
        await lib.open_game(page, lib.save(theme, level=300), 'play', 1500)
        cdp = await page.context.new_cdp_session(page)
        found = [await page.evaluate(STOP, None if win else without)]
        await page.wait_for_timeout(300)

        async def play():
            """Start the win, and stop what it should do without. (Its pieces come a moment later.)"""
            await lib.play_win(page, theme)
            await page.wait_for_function("document.querySelector('#bg .bg-win')")
            found[0] = await page.evaluate(STOP, without)

        events = await lib.traced(cdp, 'blink', lambda: lib.frames(page, 4000, play if win else None))
    times = sum(e.get('name') == 'PaintArtifactCompositor::Update' and e.get('ph') == 'X' for e in events)
    return times, *found[0]


async def main(a):
    """Each theme asked for, at rest and in its win."""
    size = lib.sizes(a.size)[0]
    async with lib.browser(size=size) as (page, _):
        themes = await lib.theme_ids(page, a.themes)
    for theme in themes:
        rest, names, outside = await count(theme, size)
        win, in_win, _ = await count(theme, size, win=True)
        look = ' <-- look' if rest > 25 or win > 50 else ''
        print(f'{theme:16s}at rest {rest:3d} times, in its win {win:3d}; {outside} moving pieces outside the window{look}', flush=True)
        if not a.who:
            continue
        for of, when, those in ((rest, 'at rest', names), (win, 'in its win', in_win)):
            for name in those if of > 15 else []:
                now, *_ = await count(theme, size, when != 'at rest', name)
                if now < of * 0.8:
                    print(f'  without {name:18s}{now:3d} {when}', flush=True)


options = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
options.add_argument('--themes', required=True, help='ids, or light, semi-dark, dark, special, all')
options.add_argument('--who', action='store_true', help='count again without each of its animations')
options.add_argument('--size', default='411x860', help='the window, in CSS pixels')
asyncio.run(main(options.parse_args()))
