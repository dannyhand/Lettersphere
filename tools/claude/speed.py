#!/usr/bin/env python3
"""How smoothly the game and the Gallery run on a slow phone: a desktop browser with its processor
slowed down 4 times, which is about a mid-range Android phone of 2020.

    python3 tools/claude/speed.py game --themes reef,swamp      swiping, and the win, in each theme
    python3 tools/claude/speed.py game --themes dark --against main     and how they do on that branch
    python3 tools/claude/speed.py gallery --themes reef         its page: opening it, its win, scrolling,
                                                                opening things and going back
    python3 tools/claude/speed.py trace --themes autumn         what the browser is busy with in a win

game and gallery print frames per second, the share of frames that came late (over 25 ms), the
longest one, and the tasks that held the page up for over 50 ms; what's worth a look is marked.
trace prints how long each kind of work takes. Much time in style, layout or paint means that
something other than transform and opacity is animated, or too many pieces are; much in raster or
drawing means that what moves is too big.

Two runs of the same thing can differ by several frames per second, as other work on the computer
gets in the way. So run nothing else meanwhile, and compare two versions with --against, which takes
turns between them. There's no graphics chip here to help with the drawing, as a phone has.
Needs what lib.py needs (Chromium only).
"""
import argparse, asyncio, collections, math
import lib


def told(f):
    """Frames measured by lib.frames, as text."""
    look = ' <-- look' if f['late'] > 8 else ''
    return f'{f["fps"]:5.1f} fps, late {f["late"]:4.1f}%, worst {f["worst"]:3.0f} ms {f["tasks"] or ""}{look}'


async def each(a, copies):
    """Every theme asked for in every copy of the repo, taking turns, each time in a browser of its
    own (one that's still open, moving, would slow the other down): theme, copy's name, page.
    """
    async with lib.browser() as (page, _):
        themes = await lib.theme_ids(page, a.themes)
    for theme in themes:
        for _ in range(a.times):
            for name, root in copies:
                async with lib.browser(size=lib.sizes(a.size)[0], root=root) as (page, problems):
                    yield theme, name if len(copies) > 1 else '', page
                for problem in problems[:5]:
                    print(f'{theme} {name}: {problem}')


# ---------------- the game ----------------


async def round_and_round(page, seconds):
    """Swipe over the letters in circles, as fast as fingers go."""
    letters = [n[1:] for n in await lib.wheel(page)]
    cx, cy = (sum(n[i] for n in letters) / len(letters) for i in (0, 1))
    far = math.dist(letters[0], (cx, cy))
    await page.mouse.move(*letters[0])
    await page.mouse.down()
    clock = asyncio.get_running_loop().time
    end = clock() + seconds
    turn = 0
    while clock() < end:
        turn += 0.13
        await page.mouse.move(cx + far * math.cos(turn), cy + far * math.sin(turn))
        await asyncio.sleep(0.012)
    await page.mouse.up()


async def game(a, copies):
    """Each theme with three pets out and every perk on: the most there can be on the screen."""
    async for theme, name, page in each(a, copies):
        data = lib.save(theme, level=300, stars=2500, pets=lib.PETS, out=['octopus', 'mouse', 'dragon'], perks=lib.PERKS)
        await lib.open_game(page, data, 'play')
        await lib.slow_down(page, a.rate)
        await page.wait_for_timeout(500)
        print(f'{theme:14s}{name:9s}swiping {told(await lib.frames(page, during=lambda: round_and_round(page, 2.2)))}')
        await page.wait_for_timeout(600)
        print(f'{"":14s}{name:9s}its win {told(await lib.frames(page, 4200, lambda: lib.play_win(page, theme)))}', flush=True)


# ---------------- the Gallery ----------------

SCROLL = """() => new Promise((done) => {
  let y = 0; const end = document.documentElement.scrollHeight - innerHeight;
  const step = () => { y += 14; scrollTo(0, y); y < end ? requestAnimationFrame(step) : done(); };
  step();
})"""


async def gallery(a, copies):
    """Each theme's page, used as people do."""
    async for theme, name, page in each(a, copies):
        await page.goto(lib.SITE + 'gallery/')
        await page.wait_for_timeout(900)
        card = page.locator(f'.g-theme[data-id="{theme}"]')
        if not await card.count():
            print(f'{theme} is not in the Gallery {name}')
            continue
        await lib.slow_down(page, a.rate)
        print(f'{theme} {name}')

        async def step(what, ms, during=None):
            """Measure one step, and print it."""
            print(f'  {what:26s}{told(await lib.frames(page, ms, during))}', flush=True)

        async def tap(selector):
            """Tap something without waiting for it to keep still."""
            await page.evaluate('(s) => document.querySelector(s).click()', selector)

        await step('opening it', 1200, card.click)
        await step('at rest', 1500)
        await step('its win', 4200, lambda: tap('.g-scene'))
        await step('scrolling down', 100, lambda: page.evaluate(SCROLL))
        ids = await page.evaluate("[...document.querySelectorAll('[data-item]')].map((e) => e.dataset.item)")
        await page.evaluate('scrollTo(0, 800)')
        await page.wait_for_timeout(500)
        for thing in (ids[2], ids[0]):
            await step(f'opening {thing}', 900, lambda: tap(f'[data-item="{thing}"]'))
            await step('closing it', 900, lambda: page.keyboard.press('Escape'))
        await page.evaluate('scrollTo(0, 0)')
        await page.wait_for_timeout(300)
        await step('back to the first page', 900, lambda: tap('.g-back'))


# ---------------- what takes the time ----------------

MAIN = {
    'UpdateLayoutTree': 'style', 'Layout': 'layout', 'PrePaint': 'before paint', 'Paint': 'paint',
    'Layerize': 'layers', 'Commit': 'commit', 'FunctionCall': 'scripts',
}
OTHERS = {'ThreadPoolForegroundWorker': 'raster', 'Compositor': 'moving layers', 'VizCompositorThread': 'drawing'}


async def trace(a, copies):
    """The win of each theme: ms of each kind of work in a frame of the main thread, and in all for
    the other threads.
    """
    async for theme, name, page in each(a, copies):
        await lib.open_game(page, lib.save(theme, level=300), 'play', 2500)
        cdp = await lib.slow_down(page, a.rate)
        events = []
        done = asyncio.get_running_loop().create_future()
        cdp.on('Tracing.dataCollected', lambda e: events.extend(e['value']))
        cdp.once('Tracing.tracingComplete', lambda e: done.set_result(True))
        kinds = 'devtools.timeline,disabled-by-default-devtools.timeline,cc,viz'
        await cdp.send('Tracing.start', {'transferMode': 'ReportEvents', 'categories': kinds})
        await lib.frames(page, 3600, lambda: lib.play_win(page, theme))
        await cdp.send('Tracing.end')
        await done
        thread = {(e['pid'], e['tid']): e['args']['name'] for e in events if e.get('name') == 'thread_name'}
        ms, count = collections.Counter(), collections.Counter()
        for e in events:
            if e.get('ph') == 'X':
                key = (thread.get((e['pid'], e['tid'])), e['name'])
                ms[key] += e.get('dur', 0) / 1000
                count[key] += 1
        whole = ('CrRendererMain', 'ProxyMain::BeginMainFrame')
        drawn = count[whole] or 1
        kinds = ', '.join(f'{say} {ms["CrRendererMain", what] / drawn:.1f}' for what, say in MAIN.items())
        others = ', '.join(f'{say} {ms[t, "RunTask"]:.0f}' for t, say in OTHERS.items())
        print(f'{theme:14s}{name:9s}{drawn} frames, {ms[whole] / drawn:.1f} ms each ({kinds}); in all: {others}', flush=True)


def main(a):
    """Measure what was asked for, here and in the version to compare with."""
    copies = [('now', lib.REPO)]
    if a.against:
        copies.insert(0, (a.against[:8], lib.old_copy(a.against)))
        a.times = max(a.times, 2)
    asyncio.run(dict(game=game, gallery=gallery, trace=trace)[a.what](a, copies))


options = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
options.add_argument('what', choices=['game', 'gallery', 'trace'])
options.add_argument('--themes', default='all', help='ids, or light, semi-dark, dark, special, all')
options.add_argument('--against', metavar='REF', help='a branch, tag or commit to compare with, taking turns')
options.add_argument('--times', type=int, default=1, help='measure each this many times')
options.add_argument('--rate', type=float, default=4, help='how many times slower the processor is made')
options.add_argument('--size', default='411x860', help='the window, in CSS pixels')
main(options.parse_args())
