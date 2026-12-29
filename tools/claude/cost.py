#!/usr/bin/env python3
"""What a theme's win costs the processor, and which part of it: a steadier number than speed.py's
frames per second, which change with whatever else the computer is doing.

    python3 tools/claude/cost.py reef                          its win, beside another theme's (Picnic's)
    python3 tools/claude/cost.py reef --beside volcano,mint
    python3 tools/claude/cost.py reef --without .bn-crab .bg-win    and with those parts left out, one at a time
    python3 tools/claude/cost.py reef --css 'still weed=.bv-sway{animation:none!important}'
                                                               and with some CSS added (its name=the CSS)

Prints the processor time (ms, over 4 seconds) of each: the page's own thread (main), the browser's
that moves layers, and the one that draws them; and the total, the middle one of --times runs. Two
of those can still differ by a tenth, so believe only a bigger difference. .bg-win is all that a
win adds; without it, only what's always in the scene is left.

The last number is how often the browser worked out all of its layers again, which costs it a frame on
a slow phone: 15 to 35 times in most wins. It's always about the same, so it shows at once whether a
change helped. It goes up when pieces start or end at many different moments (put them on quarters of a
second), and with animations whose steps are written in different kinds of movement: keyframes.py finds
those.

Then come the animations that the browser can't run by itself, if there are any: for those the page's
thread has to work in every frame. What was wrong when there were:
  - "changes nothing": an animation from a value to the same one (opacity 1 to 1, to make something
    appear at once). Go from 0 to 1 in the first hundredth of it instead.
  - "two on one property": two animations of `transform`, say, on one element, even when the second
    only starts as the first ends. It works out its layers again in every frame then, too (trace in
    speed.py shows it: "layers" or "commit" over 1 ms). Animate `rotate`, `translate` or `scale` with
    the second one.
Needs what lib.py needs (Chromium only).
"""
import argparse, asyncio, collections
import lib

THREADS = {'CrRendererMain': 'main', 'Compositor': 'moving layers', 'VizCompositorThread': 'drawing'}
# Why the browser says it can't run an animation by itself: only the reasons met so far.
REASONS = {64: 'two on one property', 1 << 17: 'it changes nothing'}


async def win(theme, css, seconds):
    """The win once, with some CSS added: ms for each thread (and how often all of the layers were worked
    out), and [(an animation, why the page's thread runs it)].
    """
    async with lib.browser() as (page, _):
        await lib.open_game(page, lib.save(theme, level=300), 'play', 2000)
        if css:
            await page.add_style_tag(content=css)
        await page.wait_for_timeout(300)
        cdp = await page.context.new_cdp_session(page)
        kinds = 'devtools.timeline,disabled-by-default-devtools.timeline,blink.animations,blink'
        events = await lib.traced(cdp, kinds, lambda: lib.frames(page, seconds * 1000, lambda: lib.play_win(page, theme)))
    thread = {(e['pid'], e['tid']): e['args']['name'] for e in events if e.get('name') == 'thread_name'}
    ms, names, stuck, layers = collections.Counter(), {}, collections.Counter(), 0
    for e in events:
        if e.get('ph') == 'X' and e['name'] == 'RunTask':
            ms[THREADS.get(thread.get((e['pid'], e['tid'])))] += e.get('tdur', 0) / 1000
        if e.get('ph') == 'X' and e['name'] == 'PaintArtifactCompositor::Update':
            layers += 1
        if e.get('name') == 'Animation':
            told = e.get('args', {}).get('data') or {}
            it = e.get('id2', {}).get('local') or e.get('id')
            names[it] = told.get('displayName') or names.get(it)
            why = told.get('compositeFailed')
            if why:
                stuck[names.get(it), REASONS.get(why, f'reason {why}')] += 1
    return {name: ms[name] for name in THREADS.values()}, layers, stuck


async def main(a):
    """Every version in turn, again and again, so that a slow moment doesn't hit only one of them."""
    versions = [(a.theme, a.theme, '')]
    versions += [(other, other, '') for other in a.beside.split(',') if other]
    versions += [(f'without {part}', a.theme, f'{part}{{display:none!important}}') for part in a.without]
    versions += [(name, a.theme, css) for name, css in (one.split('=', 1) for one in a.css)]
    runs, stuck = collections.defaultdict(list), collections.Counter()
    for _ in range(a.times):
        for name, theme, css in versions:
            ms, layers, more = await win(theme, css, 4)
            runs[name].append((ms, layers))
            if name == a.theme:
                stuck.update(more)
    for name, each in runs.items():
        middle, layers = sorted(each, key=lambda run: sum(run[0].values()))[len(each) // 2]
        parts = ', '.join(f'{what} {ms:.0f}' for what, ms in middle.items())
        print(f'{name:28s}{sum(middle.values()):6.0f} ms ({parts}), all layers worked out {layers} times')
    for (name, why), times in stuck.most_common():
        print(f'not run by the browser itself: {name} ({why}), {times / a.times:.0f} times in a win')


options = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
options.add_argument('theme')
options.add_argument('--beside', default='picnic', help='other themes, with commas between, or nothing')
options.add_argument('--without', nargs='+', default=[], metavar='SELECTOR', help='parts to leave out, one at a time')
options.add_argument('--css', nargs='+', default=[], metavar='NAME=CSS', help='some CSS to add, one at a time')
options.add_argument('--times', type=int, default=5, help='how often each one is played')
asyncio.run(main(options.parse_args()))
