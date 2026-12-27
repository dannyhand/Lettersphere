#!/usr/bin/env python3
"""Does anything keep growing the longer the game is played? Repeats something round after round and
counts what's left after each, once the browser has cleaned up its memory.

    python3 tools/claude/leaks.py                          all seven of these:
    python3 tools/claude/leaks.py levels                   levels played one after another
    python3 tools/claude/leaks.py screens                  every screen opened
    python3 tools/claude/leaks.py themes --themes dark     each theme shown, and its win started
    python3 tools/claude/leaks.py swiping                  swipes on the wheel
    python3 tools/claude/leaks.py controller               words spelled with a controller, and pages
    python3 tools/claude/leaks.py gallery --themes reef    the Gallery: pages, wins and big views
    python3 tools/claude/leaks.py apps --themes reef       the same as it opens in the apps, over the game

The first rounds add things that are kept on purpose (a word list, a theme's file) and what the
browser learns about the code as it runs, less each time. After that every number should stay level:
one that goes on growing just as fast is named at the end. (Not sure? Ask for more --rounds, with
fewer --themes.) "off the page" is animations still running on elements that are gone, which use up
battery for nothing.
Needs what lib.py needs (Chromium only).
"""
import argparse, asyncio
import lib

# Keeps track of what the page has started and not stopped. Long waits are cut to an eighth, so that
# a round doesn't take long.
COUNT = """(() => {
  const going = (window.__going = { intervals: new Set(), timers: new Set(), addresses: new Set(), animations: [] });
  const { setInterval: every, clearInterval: stop, setTimeout: after, clearTimeout: cancel } = window;
  window.setInterval = (...a) => { const i = every(...a); going.intervals.add(i); return i; };
  window.clearInterval = (i) => { going.intervals.delete(i); stop(i); };
  window.setTimeout = (f, ms = 0, ...a) => {
    const i = after(() => { going.timers.delete(i); if (typeof f === 'function') f(...a); }, ms >= 1500 && ms <= 33000 ? ms / 8 : ms);
    going.timers.add(i);
    return i;
  };
  window.clearTimeout = (i) => { going.timers.delete(i); cancel(i); };
  const { createObjectURL: make, revokeObjectURL: drop } = URL;
  URL.createObjectURL = (b) => { const u = make.call(URL, b); going.addresses.add(u); return u; };
  URL.revokeObjectURL = (u) => { going.addresses.delete(u); drop.call(URL, u); };
  const { animate } = Element.prototype;
  Element.prototype.animate = function (...a) { const it = animate.apply(this, a); window.__going.animations.push(new WeakRef(it)); return it; };
})();"""

LEFT = """() => {
  const { intervals, timers, addresses } = window.__going;
  window.__going.animations = window.__going.animations.filter((w) => w.deref());
  const alive = window.__going.animations.map((w) => w.deref());
  return { intervals: intervals.size, timers: timers.size, addresses: addresses.size,
           'off the page': alive.filter((a) => a.playState === 'running' && !a.effect?.target?.isConnected).length };
}"""

# How much more than after the second round is too much: a share of it, and something on top. (A
# timer or two may be waiting just then.)
ROOM = {'heap (MB)': (0.04, 0.5), 'elements': (0.03, 150), 'listeners': (0.03, 12), 'timers': (0, 4)}


def grows(name, counts):
    """Does it go on growing? counts: one for each round."""
    counts = counts[1:]
    share, more = ROOM.get(name, (0, 0))
    if counts[-1] <= counts[0] * (1 + share) + more:
        return False
    half = (len(counts) - 1) // 2
    first, last = counts[half] - counts[0], counts[-1] - counts[-1 - half]
    return last > 0.7 * first  # (something that's only settling in slows down)


async def count(page, cdp):
    """What there is now, by name."""
    await page.wait_for_timeout(1500)
    for _ in range(3):
        await cdp.send('HeapProfiler.collectGarbage')
        await page.wait_for_timeout(100)
    metrics = {m['name']: m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}
    dom = await cdp.send('Memory.getDOMCounters')
    return {
        'heap (MB)': round(metrics['JSHeapUsedSize'] / 1e6, 2),
        'elements': dom['nodes'],
        'listeners': dom['jsEventListeners'],
        **await page.evaluate(LEFT),
        'workers': len(page.workers),
    }


async def close_cards(page):
    """Close any pop-up that came up, but not the Level Complete card."""
    for _ in range(6):
        closed = await page.evaluate(
            """() => {
                const card = [...document.querySelectorAll('.overlay')].find((o) => !o.hidden && o.id !== 'win-overlay');
                card?.querySelector('.btn-primary, .btn')?.click();
                return !!card;
            }"""
        )
        if not closed:
            return
        await page.wait_for_timeout(150)


# ---------------- what's repeated ----------------


async def levels(page, a, turn):
    """Six levels, typed on the keyboard, and Next level after each. (Theme Shuffle is off: every
    theme that's shown for the first time adds its own code and pictures.)
    """
    if not turn:
        await page.evaluate("location.hash = '#/play'")
        await page.wait_for_timeout(800)
    for _ in range(6):
        number = await page.evaluate("JSON.parse(localStorage.getItem('lettersphere:currentLevel'))")
        for word in lib.level_words(number):
            await page.keyboard.type(word)
            await page.keyboard.press('Enter')
            await page.wait_for_timeout(30)
        await page.wait_for_timeout(900)
        await close_cards(page)
        await page.click('#win-overlay .btn-primary')
        await page.wait_for_timeout(600)
        await close_cards(page)


async def screens(page, a, turn):
    """Every screen, twice."""
    names = await page.evaluate("[...document.querySelectorAll('[data-screen]')].map((s) => s.dataset.screen).filter((s) => s !== 'pet')")
    for name in names * 2 + ['menu']:
        await page.evaluate("(name) => { location.hash = '#/' + name; }", name)
        await page.wait_for_timeout(260)
        await close_cards(page)


async def themes(page, a, turn):
    """Each theme's background and win, and then a plain one."""
    if not turn:
        await page.evaluate("location.hash = '#/play'")
    for theme in a.ids:
        await lib.show_theme(page, theme, 150)
        await lib.play_win(page, theme)
        await page.wait_for_timeout(120)
    await lib.show_theme(page, 'midnight', 3000)


async def swiping(page, a, turn):
    """Thirty swipes over the whole wheel."""
    if not turn:
        await page.evaluate("location.hash = '#/play'")
        await page.wait_for_timeout(800)
    for _ in range(30):
        at = [n[1:] for n in await lib.wheel(page)]
        await page.mouse.move(*at[0])
        await page.mouse.down()
        for x, y in at[1:] + at[:2]:
            await page.mouse.move(x, y, steps=4)
        await page.mouse.up()
        await page.wait_for_timeout(100)


async def controller(page, a, turn):
    """With a controller: letters picked and taken back, and the highlight moved about on five pages and a pop-up."""
    pad = lib.Pad(page)
    if not turn:
        await pad.plug_in()
    await page.evaluate("location.hash = '#/play'")
    await page.wait_for_timeout(700)
    for _ in range(3):
        for x, y in [(0, -1), (1, 0), (0, 1), (-1, 0)]:
            await pad.flick(x, y)
        await pad.press('right', ms=600)
        await pad.press('top')
    for button in ('left', 'west', 'up', 'right'):
        await pad.press(button)
    for name in ('menu', 'levels', 'pets', 'themes', 'options'):
        await page.evaluate("(name) => { location.hash = '#/' + name; }", name)
        await page.wait_for_timeout(350)
        for button in ('down', 'down', 'east', 'down', 'up'):
            await pad.press(button)
    await page.evaluate("document.getElementById('btn-reset').click()")
    await page.wait_for_timeout(700)
    await pad.press('bottom')  # (No)
    await close_cards(page)


async def gallery(page, a, turn):
    """Each theme's page in the Gallery: its win, three of its things, and back."""
    if not turn:
        await page.goto(lib.SITE + 'gallery/')
        await page.wait_for_timeout(900)
        a.ids = await page.evaluate("(ids) => ids.filter((id) => document.querySelector(`.g-theme[data-id=\"${id}\"]`))", a.ids)
    for theme in a.ids:
        steps = [f'.g-theme[data-id="{theme}"]', '.g-scene', '[data-item]', '.g-look [data-step="1"]', '.g-look [data-step="1"]', '.g-look .g-back', '.g-back']
        for selector in steps:
            await page.evaluate('(s) => document.querySelector(s).click()', selector)
            await page.wait_for_timeout(450)


async def apps(page, a, turn):
    """In the Android app (as good as): the Gallery opened from Themes & Perks, a theme's page, its win,
    one of its things, and Back to where it started, for the first six of the themes.
    """
    if not turn:
        await page.evaluate("location.hash = '#/themes'")
        await page.wait_for_timeout(800)
    gallery = page.frame_locator('#gallery-page iframe')
    for theme in a.ids[:6]:
        await page.click('#btn-gallery')
        for selector in (f'.g-theme[data-id="{theme}"]', '.g-scene', '[data-item]'):
            await gallery.locator(selector).first.evaluate('(e) => e.click()')
            await page.wait_for_timeout(450)
        for _ in range(3):
            await page.evaluate('__back()')
            await page.wait_for_timeout(450)
        await page.wait_for_selector('[data-screen="themes"].active')


PARTS = dict(levels=levels, screens=screens, themes=themes, swiping=swiping, controller=controller, gallery=gallery, apps=apps)


async def main(a):
    """Repeat each part, print what's left after every round, and name what kept growing."""
    for part in a.parts or PARTS:
        async with lib.browser(size=(411, 860), app='android' if part == 'apps' else None) as (page, problems):
            a.ids = await lib.theme_ids(page, a.themes)
            await page.add_init_script(COUNT)
            cdp = await page.context.new_cdp_session(page)
            await cdp.send('Performance.enable')
            await cdp.send('HeapProfiler.enable')
            data = lib.save(level=300, stars=2500, pets=lib.PETS, out=lib.PETS[:3], perks=lib.PERKS)
            await lib.open_game(page, data, 'menu')
            rounds = []
            for turn in range(a.rounds):
                await PARTS[part](page, a, turn)
                rounds.append(await count(page, cdp))
                print(f'{part}, round {turn + 1}: ' + ', '.join(f'{name} {n}' for name, n in rounds[-1].items()), flush=True)
            for name in rounds[0]:
                if grows(name, [r[name] for r in rounds]):
                    print(f'  GROWS: {name}, from {rounds[1][name]} to {rounds[-1][name]}')
            for problem in problems:
                print(f'  {problem}')


options = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
options.add_argument('parts', nargs='*', metavar='part', help=' '.join(PARTS))
options.add_argument('--themes', default='all', help='for themes and gallery: ids, or light, semi-dark, dark, special, all')
options.add_argument('--rounds', type=int, default=7, help='at least 4')
asked = options.parse_args()
if set(asked.parts) - set(PARTS):
    options.error(f'the parts are {" ".join(PARTS)}')
if asked.rounds < 4:
    options.error('it takes at least 4 rounds to tell')
asyncio.run(main(asked))
