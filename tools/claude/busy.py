#!/usr/bin/env python3
"""Which themes keep the browser busy, by itself, in play and in the win. These are counts, so they're the
same on a slow computer and on a busy one.

    python3 tools/claude/busy.py --themes all                every theme
    python3 tools/claude/busy.py --themes sage --who         and which of its animations it is
    python3 tools/claude/busy.py --themes sage --sizes 411x860,1280x800
    python3 tools/claude/busy.py --themes all --unseen       only what fades where nobody can see it (quicker)
    python3 tools/claude/busy.py --themes popup --seconds 30 when the page wakes up while nobody plays, second by second

Each is for four seconds:
  - by itself: the frames that the page makes while nobody plays. Nearly every theme has 0, as the browser
    moves the pieces without the page, which can sleep. Castle and Treasure have 48: they're painted 12 times
    a second. Near 240 the page never sleeps, which wears down a phone's battery.
  - in play: how often the browser works out all of its layers again while something else moves. (A loop that
    asks for a frame 60 times a second stands in for the line that follows a finger.) 0 to 15 is right. 240 is
    once in every frame, and makes each swipe more work.
  - in its win: the same, in the win. 10 to 40 is usual.

--who stops one animation at a time and counts again, and prints those without which it's a fifth lower
or more. It also names the animations that the browser left to the page while nobody played, which has to do
them 60 times a second then, and why. (Which ones is partly chance: Needlework's needle began a stitch while
the last one hadn't quite ended, "two on one property". Have a script cancel the old animation first.)
What was wrong with the layers when there was one:
  - a piece that glows or fades wholly outside the window: the browser gives it no layer, and looks again at
    all the others in every frame. (Sage: one glowing cell of its honeycomb.) Leave those out where the scene
    is made. It depends on the window's size, so --unseen looks for them at seven sizes. (One that moves as
    well doesn't matter: it may come in.)
  - something other than transform or opacity that's animated (bg-ring grows a circle's radius): it's
    painted again in every frame. gallery.py repaints finds those.
  - steps written in different kinds of movement: keyframes.py finds those.
What woke the page a few times in every second, with nothing left to it: a script that listens for
"animationiteration" (one is enough, anywhere). The browser then wakes the page each time that any animation
there begins again. Use a timer (turnPages in js/backgrounds-popup.js).
  - many pieces that start and end at moments of their own: put them on quarters of a second.
Needs what lib.py needs (Chromium only).
"""
import argparse, asyncio
from playwright.async_api import TimeoutError as NeverCame
import lib

# Stops the animations with this name (null: none), and gives the names of all of them. (Those that a
# script started have none: "script".)
STOP = """(name) => {
  const all = document.getElementById('bg').getAnimations({ subtree: true });
  const called = (a) => a.animationName ?? 'script';
  const names = [...new Set(all.map(called))];
  if (name) all.filter((a) => called(a) === name).forEach((a) => a.cancel());
  return names;
}"""

# The pieces that change without moving (and aren't carried along by one that moves), and lie wholly
# outside the window: how many there are of each animation, as text.
UNSEEN = """() => {
  const all = document.getElementById('bg').getAnimations({ subtree: true });
  const moves = (a) => a.effect.getKeyframes().some((k) => ['transform', 'translate', 'rotate', 'scale'].some((p) => p in k));
  const moving = new Set(all.filter(moves).map((a) => a.effect.target));
  const found = {};
  for (const { animationName, effect } of all) {
    let on = effect.target;
    const { left, top, right, bottom } = on.getBoundingClientRect();
    if (right === left || (right > 0 && left < innerWidth && bottom > 0 && top < innerHeight)) continue;
    while (on && on.id !== 'bg' && !moving.has(on)) on = on.parentElement;
    if (on?.id === 'bg') found[animationName] = (found[animationName] ?? 0) + 1;
  }
  return Object.entries(found).map(([name, n]) => `${n} ${name}`).join(', ');
}"""

SIZES = '256x560,411x860,740x360,768x1024,1024x768,1280x800,1920x1080'


async def start_win(page, theme):
    """Start the win, and wait for its pieces, which come a moment later. (False: it has none.)"""
    await lib.play_win(page, theme)
    try:
        await page.wait_for_selector('#bg .bg-win', state='attached', timeout=1500)
    except NeverCame:
        return False
    return True


async def count(theme, size, when, without=None):
    """Four seconds of a theme without one of its animations: a count, the names of its animations, and those
    that the browser left to the page (only for 'by itself').
    when: 'by itself' counts the frames that the page makes; 'in play' and 'in its win' how often the
    browser worked out its layers again.
    """
    async with lib.browser(size=size) as (page, _):
        await lib.open_game(page, lib.save(theme, level=300), 'play', 3000)
        cdp = await page.context.new_cdp_session(page)
        win = when == 'in its win'
        names = [await page.evaluate(STOP, None if win else without)]
        await page.wait_for_timeout(300)

        async def play():
            """The win, and what it should do without stopped."""
            await start_win(page, theme)
            names[0] = await page.evaluate(STOP, without)

        if when == 'by itself':  # (without the loop of lib.frames, which would keep the page awake)
            what = 'PrePaint'
            kinds = 'devtools.timeline,blink.animations'
            events = await lib.traced(cdp, kinds, lambda: page.wait_for_timeout(4000))
        else:
            what = 'PaintArtifactCompositor::Update'
            events = await lib.traced(cdp, 'blink', lambda: lib.frames(page, 4000, play if win else None))
    times = sum(e.get('name') == what and e.get('ph') == 'X' for e in events)
    return times, names[0], lib.left_to_page(events)


async def unseen(theme, sizes):
    """What a theme has that fades where nobody can see it, in its scene and in its win, at each size."""
    found = []
    for size in sizes:
        async with lib.browser(size=size) as (page, _):
            await lib.open_game(page, lib.save(theme, level=300), 'play', 200)
            rest = await page.evaluate(UNSEEN)
            win = await page.evaluate(UNSEEN) if await start_win(page, theme) else ''
            where = f'{size[0]}x{size[1]}'
            found += [f'{where}: {rest}'] if rest else []
            found += [f'{where}, in the win: {win}'] if win and win != rest else []
    print(f'{theme:16s}{"; ".join(found) or "-"}', flush=True)


async def waking(theme, size, seconds):
    """How often the page works out its styles in each second while nobody plays: 0 is a page that sleeps."""
    async with lib.browser(size=size) as (page, _):
        await lib.open_game(page, lib.save(theme, level=300), 'play', 3000)
        cdp = await page.context.new_cdp_session(page)
        events = await lib.traced(cdp, 'devtools.timeline', lambda: page.wait_for_timeout(seconds * 1000))
    start = min(e['ts'] for e in events if e.get('ts'))
    each = [0] * (seconds + 1)
    for e in events:
        if e.get('name') == 'UpdateLayoutTree' and (at := int((e['ts'] - start) / 1e6)) <= seconds:
            each[at] += 1
    print(f'{theme:16s}{size[0]}x{size[1]}  ' + ' '.join(map(str, each[:seconds])), flush=True)


async def busy(theme, size, who):
    """How busy a theme keeps the browser in a window of this size, and (who) with what."""
    alone, names, left = await count(theme, size, 'by itself')
    layers, _, _ = await count(theme, size, 'in play')
    win, in_win, _ = await count(theme, size, 'in its win')
    look = ' <-- look' if alone > 60 or layers > 25 or win > 50 else ''
    print(
        f'{theme:16s}{size[0]}x{size[1]}  by itself {alone:3d} frames, layers {layers:3d} times in play, '
        f'{win:3d} in its win{look}',
        flush=True,
    )
    for (name, why), times in left.items() if who else []:
        print(f'  left to the page: {name or "one from a script"} ({why}), {times} times')
    for of, when, those in ((alone, 'by itself', names), (layers, 'in play', names), (win, 'in its win', in_win)):
        for name in those if who and of > 15 else []:
            now, _, _ = await count(theme, size, when, name)
            if now < of * 0.8:
                print(f'  without {name:18s}{now:3d} {when}', flush=True)


async def main(a):
    """Each theme asked for, at each size."""
    sizes = lib.sizes(a.sizes or (SIZES if a.unseen else '411x860'))
    async with lib.browser() as (page, _):
        themes = await lib.theme_ids(page, a.themes)
    for theme in themes:
        if a.unseen:
            await unseen(theme, sizes)
        elif a.seconds:
            for size in sizes:
                await waking(theme, size, a.seconds)
        else:
            for size in sizes:
                await busy(theme, size, a.who)


options = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
options.add_argument('--themes', required=True, help='ids, or light, semi-dark, dark, special, all')
options.add_argument('--who', action='store_true', help='count again without each of its animations')
options.add_argument('--unseen', action='store_true', help='only look for pieces that fade outside the window')
options.add_argument('--seconds', type=int, help='only how often the page wakes up in each of so many seconds')
options.add_argument('--sizes', help=f'windows, in CSS pixels (411x860; with --unseen {SIZES})')
asyncio.run(main(options.parse_args()))
