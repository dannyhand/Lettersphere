#!/usr/bin/env python3
"""How smoothly the game and the Gallery run on a slow phone: a desktop browser with its processor
slowed down 4 times, which is about a mid-range Android phone of 2020.

    python3 tools/claude/speed.py game --themes reef,swamp      swiping, and the win, in each theme (over
                                                                the crossword, and behind Themes & Perks)
    python3 tools/claude/speed.py game --themes dark --against main     and how they do on that branch
    python3 tools/claude/speed.py gallery --themes reef         its page: opening it, its win, scrolling,
                                                                opening things and going back
    python3 tools/claude/speed.py game --themes reef --moments          and when its win's late frames came
    python3 tools/claude/speed.py trace --themes autumn         what the browser is busy with in a win
    python3 tools/claude/speed.py idle --themes autumn          the same, while nothing happens
    python3 tools/claude/speed.py start --themes autumn         the win's first moment, when its pieces are made
    python3 tools/claude/speed.py layers --themes autumn        the pictures it keeps for a background
    python3 tools/claude/speed.py making --themes dark          how long the code takes to make one
    python3 tools/claude/speed.py showing --themes lilac --against main     and all that the browser has
                                                                to do to show it for the first time
    python3 tools/claude/speed.py opening --themes lilac        from opening the game until a level can
                                                                be played, and the longest pause

game and gallery print frames per second, the share of frames that came late (over 25 ms), the
longest one, and the tasks that held the page up for over 50 ms; what's worth a look is marked.
trace and idle print how long each kind of work takes. Much time in style, layout or paint means
that something other than transform and opacity is animated, or too many pieces are; much in raster
or drawing means that what moves is too big. In layers, anything big that moves by itself, or that
stands in front of something that does, is a picture of its own: put together what can be. In start,
"held up" is the one long frame that a win begins with: 25 to 45 ms in most themes. showing adds up
the work of all the browser's threads, on a phone's screen but without slowing it down: the numbers
are for comparing two ways to draw a scene. Much in raster there means that it has a lot to draw at
once (big gradients, blurs and see-through shapes cost the most).

Two runs of the same thing can differ by several frames per second, as other work on the computer
gets in the way. So run nothing else meanwhile, and compare two versions with --against, which takes
turns between them. game gives the averages at the end: with --times 8 they say much more than with 2. There's no graphics chip here to help with the drawing, as a phone has.
Needs what lib.py needs (Chromium only).
"""
import argparse, asyncio, collections, statistics
import lib


def told(f, moments=False):
    """Frames measured by lib.frames, as text. moments: also when each late one came."""
    look = ' <-- look' if f['late'] > 8 else ''
    when = ', '.join(f'{at:.2f} s ({ms:.0f} ms)' for at, ms in f['when']) if moments else ''
    return f'{f["fps"]:5.1f} fps, late {f["late"]:4.1f}%, worst {f["worst"]:3.0f} ms {f["tasks"] or ""}{look}{when and "; late at " + when}'


async def each(a, copies):
    """Every theme asked for in every copy of the repo, taking turns (and turns at being the first), each
    time in a browser of its own (one that's still open, moving, would slow the other down): theme,
    copy's name, page.
    """
    async with lib.browser() as (page, _):
        themes = await lib.theme_ids(page, a.themes)
    for theme in themes:
        for turn in range(a.times):
            for name, root in reversed(copies) if turn % 2 else copies:
                async with lib.browser(size=lib.sizes(a.size)[0], scale=a.scale, root=root) as (page, problems):
                    yield theme, name if len(copies) > 1 else '', page
                for problem in problems[:5]:
                    print(f'{theme} {name}: {problem}')


# ---------------- the game ----------------


async def game(a, copies):
    """Each theme while a finger goes round and round on the wheel, and then while its win plays, with three pets
    out and every perk on: the most there can be on the screen. Then the win again behind Themes & Perks, whose cards
    go see-through for it (as they do when a theme is tapped there). At the end the averages, if it's done more than once.
    """
    every = collections.defaultdict(list)  # (theme, the copy's name, what was going on) -> its frames, each time
    async for theme, name, page in each(a, copies):
        data = lib.save(theme, level=300, stars=2500, pets=lib.PETS, out=['octopus', 'mouse', 'dragon'], perks=lib.PERKS)
        await lib.open_game(page, data, 'play')
        await lib.slow_down(page, a.rate)
        await page.wait_for_timeout(500)
        swipe = await lib.frames(page, during=lambda: lib.round_and_round(page, 2.2))
        print(f'{theme:14s}{name:9s}swiping {told(swipe)}')
        await page.wait_for_timeout(600)
        win = await lib.frames(page, 4200, lambda: lib.play_win(page, theme))
        print(f'{"":14s}{name:9s}its win {told(win, a.moments)}', flush=True)
        await page.evaluate("location.hash = '#/themes'")
        await page.wait_for_timeout(1500)
        await page.evaluate("document.querySelector('[data-screen=themes]').classList.add('see-through')")
        behind = await lib.frames(page, 4200, lambda: lib.play_win(page, theme))
        print(f'{"":14s}{name:9s}Themes  {told(behind, a.moments)}', flush=True)
        for what, frames in (('swiping', swipe), ('its win', win), ('Themes', behind)):
            every[theme, what, name].append(frames)
    for (theme, what, name), times in sorted(every.items()) if a.times > 1 else []:
        fps, longest = (statistics.mean(frames[of] for frames in times) for of in ('fps', 'worst'))
        print(f'{theme:14s}{what:8s}{name:9s}on average {fps:.1f} fps, longest frame {longest:.0f} ms ({len(times)} times)')


# ---------------- the Gallery ----------------

SCROLL = """() => new Promise((done) => {
  let y = 0; const end = document.documentElement.scrollHeight - innerHeight;
  const step = () => { y += 14; scrollTo(0, y); y < end ? requestAnimationFrame(step) : done(); };
  step();
})"""


async def gallery(a, copies):
    """Each theme's page in the Gallery, used as people do: opened, its win played, scrolled down, two of its
    things opened and closed, and back to the first page.
    """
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
            """Measure the `ms` milliseconds of one step (`what`: its name; `during`: what's done meanwhile), and print it."""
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
    """The win of each theme (or, for `idle`, the theme while nothing happens): ms of each kind of
    work in a frame of the main thread, and in all for the other threads.
    """
    async for theme, name, page in each(a, copies):
        await lib.open_game(page, lib.save(theme, level=300), 'play', 2500)
        cdp = await lib.slow_down(page, a.rate)
        moving = await page.evaluate("document.getElementById('bg').getAnimations({ subtree: true }).length")
        kinds = 'devtools.timeline,disabled-by-default-devtools.timeline,cc,viz'
        win = None if a.what == 'idle' else lambda: lib.play_win(page, theme)
        events = await lib.traced(cdp, kinds, lambda: lib.frames(page, 3600, win))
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
        print(f'{theme:14s}{name:9s}{moving} animations, {drawn} frames, {ms[whole] / drawn:.1f} ms each ({kinds}); in all: {others}', flush=True)


START = {
    'FunctionCall': 'scripts', 'ParseHTML': 'reading its HTML', 'UpdateLayoutTree': 'style', 'Layout': 'layout',
    'PrePaint': 'before paint', 'Paint': 'paint', 'Layerize': 'layers', 'Commit': 'commit',
}


def by_itself(events, named=START):
    """How many ms each kind of work (START, or others that are `named`) took in one thread's events, without the
    work that was done inside it.
    """
    ms, inside = collections.Counter(), []  # (inside: what the event at hand is a part of, as [when it ends, its name])
    for e in sorted(events, key=lambda e: (e['ts'], -e.get('dur', 0))):
        while inside and inside[-1][0] <= e['ts']:
            inside.pop()
        if e['name'] in named:
            if inside:
                ms[inside[-1][1]] -= e['dur'] / 1000
            ms[e['name']] += e['dur'] / 1000
            inside.append([e['ts'] + e['dur'], e['name']])
    return ms


async def start(a, copies):
    """The first moment of each theme's win, when all of its pieces are made at once: the longest time that
    the page was held up in the first 400 ms, and how many ms of each kind of work there were in all.
    """
    async for theme, name, page in each(a, copies):
        await lib.open_game(page, lib.save(theme, level=300), 'play', 2500)
        cdp = await lib.slow_down(page, a.rate)
        kinds = 'devtools.timeline,disabled-by-default-devtools.timeline'
        events = await lib.traced(cdp, kinds, lambda: lib.frames(page, 400, lambda: lib.play_win(page, theme)))
        main = [(e['pid'], e['tid']) for e in events if e.get('name') == 'thread_name' and e['args']['name'] == 'CrRendererMain']
        did = [e for e in events if e.get('ph') == 'X' and (e['pid'], e['tid']) in main]
        longest = max((e['dur'] / 1000 for e in did if e['name'] == 'RunTask'), default=0)
        ms = by_itself(did)
        kinds = ', '.join(f'{say} {ms[what]:.0f}' for what, say in START.items())
        pieces = await page.evaluate("document.querySelectorAll('#bg .bg-win *').length")
        print(f'{theme:14s}{name:9s}held up for {longest:3.0f} ms at most; in all: {kinds}; {pieces} elements', flush=True)


# ---------------- what a background is made of ----------------


async def layers(a, copies):
    """The pictures (layers) the browser keeps in memory for a level with this theme: how many, how
    many screens they'd cover, and the ten biggest.
    """
    async for theme, name, page in each(a, copies):
        await lib.open_game(page, lib.save(theme, level=300), 'play', 2500)
        cdp = await page.context.new_cdp_session(page)
        told_of = []
        cdp.on('LayerTree.layerTreeDidChange', lambda e: told_of.append(e.get('layers')))
        await cdp.send('DOM.enable')
        await cdp.send('LayerTree.enable')
        await page.evaluate("document.body.style.outline = '1px solid red'")  # (or it has nothing new to tell)
        await page.wait_for_timeout(1500)
        kept = [layer for layer in next((ls for ls in reversed(told_of) if ls), []) if layer.get('drawsContent')]
        kept.sort(key=lambda layer: -layer['width'] * layer['height'])
        w, h = lib.sizes(a.size)[0]
        whole = sum(layer['width'] * layer['height'] for layer in kept) / (w * h)
        print(f'{theme} {name}: {len(kept)} layers, {whole:.1f} screens in all')
        for layer in kept[:10]:
            size = [layer['width'], layer['height']]
            print(f'  {size[0]:5.0f} x {size[1]:5.0f} {await page.evaluate(WHOSE, size)}')


# The elements of the background about as big as a layer: that's whose it is, most likely (the
# browser seldom says). "" for one that has nothing to do with the background.
WHOSE = """([w, h]) => {
  const near = (e) => { const s = getComputedStyle(e); return Math.abs(parseFloat(s.width) - w) < 3 && Math.abs(parseFloat(s.height) - h) < 3; };
  return [...new Set([...document.querySelectorAll('#bg *')].filter(near).map((e) => `${e.tagName}.${e.getAttribute('class') ?? ''}`.toLowerCase()))].slice(0, 4).join(', ');
}"""


async def making(a, copies):
    """How long the code takes to make each background, the first time and the quickest (a phone
    does this once, as a theme is shown), on a phone and on wide screens.
    """
    for name, root in copies:
        for size in ((412, 883), (1280, 800), (1920, 1080)):
            async with lib.browser(size=size, root=root) as (page, _):
                await lib.open_game(page, lib.save('mono'), 'menu')
                ids = await lib.theme_ids(page, a.themes)
                await lib.slow_down(page, a.rate)
                took = {theme: [] for theme in ids}
                for _ in range(max(a.times, 3)):  # (each after another one: it keeps the last one it made)
                    for theme in [*ids, 'mint', 'coral']:
                        ms = await page.evaluate(
                            """async (id) => { const { Background } = await import('/js/backgrounds.js');
                            const from = performance.now(); Background.prepare(id); return performance.now() - from; }""",
                            theme,
                        )
                        took.setdefault(theme, []).append(ms)
                print(f'{size[0]}x{size[1]} {name}: ' + ', '.join(f'{t} {took[t][0]:.0f} ({min(took[t]):.0f}) ms' for t in ids), flush=True)


# ---------------- a theme's first time on the screen ----------------

SHOWN = {
    'EvaluateScript': 'scripts', 'FunctionCall': 'scripts', 'ParseHTML': 'reading its HTML', 'UpdateLayoutTree': 'style', 'Layout': 'layout',
    'PrePaint': 'paint', 'Paint': 'paint', 'Layerize': 'paint', 'Commit': 'paint', 'RasterTask': 'raster', 'ImageDecodeTask': 'raster',
}


async def showing(a, copies):
    """What it costs to show each theme for the first time, in the middle of a level: how long its code is, how
    many elements it has, and the ms of each kind of work until it's drawn (the middle one of several times).
    """
    a.times = max(a.times, 3)
    a.scale = max(a.scale, 2.6)
    took = {}
    async for theme, name, page in each(a, copies):
        await lib.open_game(page, lib.save('mono', level=30), 'play')
        cdp = await page.context.new_cdp_session(page)
        events = await lib.traced(cdp, 'devtools.timeline,disabled-by-default-devtools.timeline', lambda: lib.show_theme(page, theme, 1200))
        ms, threads = collections.Counter(), collections.defaultdict(list)
        for e in events:
            if e.get('ph') == 'X' and e['name'] in SHOWN:
                threads[e['pid'], e['tid']].append(e)
        for did in threads.values():
            for what, took_it in by_itself(did, SHOWN).items():
                ms[SHOWN[what]] += took_it
        size = await page.evaluate("[document.getElementById('bg').innerHTML.length / 1000, document.querySelectorAll('#bg *').length]")
        took.setdefault((theme, name), []).append((ms, size))
    for (theme, name), times in took.items():
        kinds = {kind: statistics.median(ms[kind] for ms, _ in times) for kind in dict.fromkeys(SHOWN.values())}
        (kb, elements) = times[0][1]
        print(f'{theme:14s}{name:9s}{kb:.0f} kB, {elements} elements: {", ".join(f"{kind} {ms:.0f}" for kind, ms in kinds.items())}; {sum(kinds.values()):.0f} ms in all')


# Put in the page before the game: notes when each frame comes, and the first with the level's letters and
# the first with the theme's scene.
OPENING = """(() => {
  const frames = [], first = {};
  /** Note this frame, and what has come with it. */
  const tick = () => {
    const now = performance.now();
    frames.push(now);
    if (!first.letters && document.querySelector('#wheel .letter')) first.letters = now;
    if (!first.scene && document.querySelector('#bg > *')) first.scene = now;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  /** [when the letters came, when the scene came, the longest time between two frames, when that began], in ms. */
  window.__opening = () => {
    const pauses = frames.slice(1).map((t, i) => [t - frames[i], frames[i]]).sort((a, b) => b[0] - a[0]);
    return [first.letters ?? 0, first.scene ?? 0, ...pauses[0]];
  };
})();"""


async def opening(a, copies):
    """How long it is from opening the game at a level until its letters are there, and each theme's scene; and
    the longest that the page stood still in the first 6 seconds (the middle one of several times).
    """
    a.times = max(a.times, 3)
    took = {}
    async for theme, name, page in each(a, copies):
        await page.add_init_script(OPENING)
        await lib.slow_down(page, a.rate)
        await lib.open_game(page, lib.save(theme, level=30), 'play', 6000)
        took.setdefault((theme, name), []).append(await page.evaluate('__opening()'))
    for (theme, name), times in took.items():
        letters, scene, pause, when = (statistics.median(measured) / 1000 for measured in zip(*times))
        drawn = f'its scene after {scene:.2f} s' if scene else 'no scene'
        print(f'{theme:14s}{name:9s}letters after {letters:.2f} s, {drawn}; longest pause {1000 * pause:.0f} ms, at {when:.2f} s')


def main(a):
    """Measure what was asked for, here and in the version to compare with."""
    copies = [('now', lib.REPO)]
    if a.against:
        copies.insert(0, (a.against[:8], lib.old_copy(a.against)))
        a.times = max(a.times, 2)
    parts = dict(game=game, gallery=gallery, trace=trace, idle=trace, start=start, layers=layers, making=making, showing=showing, opening=opening)
    asyncio.run(parts[a.what](a, copies))


options = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
options.add_argument('what', choices=['game', 'gallery', 'trace', 'idle', 'start', 'layers', 'making', 'showing', 'opening'])
options.add_argument('--themes', default='all', help='ids, or light, semi-dark, dark, special, all')
options.add_argument('--against', metavar='REF', help='a branch, tag or commit to compare with, taking turns')
options.add_argument('--times', type=int, default=1, help='measure each this many times')
options.add_argument('--rate', type=float, default=4, help='how many times slower the processor is made')
options.add_argument('--size', default='411x860', help='the window, in CSS pixels')
options.add_argument('--scale', type=float, default=1, help='pixels to a CSS pixel (a phone has 2.6 or more: showing takes at least that)')
options.add_argument('--moments', action='store_true', help="in game: when the win's late frames came")
main(options.parse_args())
