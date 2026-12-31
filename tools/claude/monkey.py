#!/usr/bin/env python3
"""Plays the game at random: taps on whatever can be tapped, swipes, keys, Back, another size of
window, a reload. After every step it looks whether something's wrong: an error, no page up or two,
a page out of the window, a number that isn't one, a timer that runs where it shouldn't.

    python3 tools/claude/monkey.py                                 four players of 250 steps
    python3 tools/claude/monkey.py --seeds 10-20 --engine webkit
    python3 tools/claude/monkey.py --app android
    python3 tools/claude/monkey.py --controller                    half of it with a controller
    python3 tools/claude/monkey.py --themes lilac                  players who have this theme on, after a change to it

A player's number (its seed) decides all it does, so the same one can be sent in again: with
--seeds 7-7 the seventh. What it did just before something went wrong is printed, and a picture of
that moment is kept (--out). Needs what lib.py needs.
"""
import argparse, asyncio, random
import lib

SITE = lib.SITE
SIZES = [(412, 883), (360, 640), (280, 653), (256, 560), (740, 360), (883, 412), (820, 1180), (1280, 800)]
THEMES = ['midnight', 'reef', 'castle', 'newspaper', 'sunflower', 'circuit', 'treasure', 'potion-shop', 'neon', 'contrast']
KEYS = ['Enter', ' ', 'Escape', 'Backspace', 'Tab', 'Tab', '?', 'a', 'e', 's', 't', 'r', 'ArrowDown', 'ArrowLeft']
# Buttons that open a file, or something of the phone's or the computer's own.
NOT_THESE = ('btn-export', 'btn-import', 'btn-share', 'btn-share-win', 'import-file')

# What's wrong now? (__game: the game's own Game, put there by player() below)
LOOK = r"""async () => {
  const wrong = [];
  const up = [...document.querySelectorAll('.screen.active')];
  if (up.length !== 1) wrong.push(`${up.length} screens are up`);
  const name = up[0]?.dataset.screen;
  const wide = document.scrollingElement.scrollWidth;
  if (wide > innerWidth + 1) wrong.push(`the page is ${wide} px wide in a window of ${innerWidth}`);
  if (up[0] && (Math.abs(up[0].offsetTop) > 1 || up[0].offsetWidth < innerWidth / 2)) wrong.push(`${name} isn't in the window`);
  const kept = (key) => JSON.parse(localStorage.getItem('lettersphere:' + key)) || {};
  for (const what of ['wallet', 'stats'])
    for (const [key, n] of Object.entries(kept(what))) if (!(Number.isFinite(n) && n >= 0)) wrong.push(`${what}.${key} is ${n}`);
  for (const [level, list] of Object.entries(kept('scores')))
    for (const s of list) if (!(Number.isFinite(s.timeMs) && s.stars >= 0 && s.stars <= 12 && s.hints >= 0)) wrong.push(`a score of level ${level}: ${JSON.stringify(s)}`);
  for (const [level, p] of Object.entries(kept('progress'))) if (!(p.elapsedMs >= 0)) wrong.push(`the time on level ${level} is ${p.elapsedMs}`);
  const said = document.body.innerText.match(/\b(undefined|NaN|\[object|Invalid Date)\b.{0,30}|\{[a-z]+\}/i);
  if (said) wrong.push(`the page says "${said[0]}"`);
  const g = window.__game;
  if (g?.level) {
    const open = [...document.querySelectorAll('.overlay')].filter((o) => !o.hidden && o.getClientRects().length).map((o) => o.id);
    if (g.running && name !== 'play') wrong.push(`the timer runs on ${name}`);
    if (g.running && (open.includes('help-overlay') || open.includes('event-overlay'))) wrong.push(`the timer runs under ${open}`);
    if (name === 'play' && g.held && !open.length) wrong.push('the timer is stopped, with nothing open');
    if (!g.done && g.state.found.length === g.level.words.length) wrong.push("every word is in, and the level isn't won");
    if (new Set(g.state.found).size !== g.state.found.length) wrong.push('a word is in twice');
  }
  if (window.__pad) {
    // a controller's highlight: on something that's there, on the pop-up that's on top or the page that's up
    const { picked, here } = (await import('/js/controller.js')).map();
    const ring = document.querySelector('.pick-ring:not([hidden])');
    if (!!picked !== !!ring) wrong.push(`the ring is ${ring ? 'round nothing' : 'missing'}`);
    if (picked && !(picked.isConnected && here.contains(picked) && here.getClientRects().length)) wrong.push(`the highlight is on something that's gone: ${picked.outerHTML.slice(0, 80)}`);
  }
  return wrong;
}"""

# Everything that can be tapped where it is now: [its name, x, y].
THINGS = r"""() => [...document.querySelectorAll('button, a[href], input, select, [role=button], .cell:not(.void), .chip, .pet, .stat, .overlay')].flatMap((el) => {
  const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  if (el.disabled || r.width < 2 || r.height < 2 || x < 0 || y < 0 || x > innerWidth || y > innerHeight) return [];
  const at = document.elementFromPoint(x, y);
  if (!at || !(el.contains(at) || at.contains(el))) return [];
  return [[String(el.id || el.dataset.nav || el.dataset.action || el.dataset.level || el.dataset.key || el.className || el.tagName).slice(0, 40), x, y]];
})"""


def someone(dice, themes):
    """A player to start with: their save, and what kind of player it is, in words. themes: they have one of
    these on (None: any of THEMES).
    """
    kind = dice.choice(['new', 'early', 'late', 'at the end', 'out of hints'][1 if themes else 0 :])  # (a new one has the first theme)
    lang = dice.choice(lib.LANGUAGES)
    if kind == 'new':
        return {'settings': {'theme': 'midnight', 'language': lang}}, kind
    level = {'early': dice.randrange(3, 60), 'late': dice.randrange(100, 1900), 'at the end': dice.choice([1999, 2000, 2001]), 'out of hints': 15}[kind]
    pets = dice.sample(lib.PETS, dice.randrange(len(lib.PETS) + 1))
    save = lib.save(theme=dice.choice(themes or THEMES), lang=lang, level=level, stars=min(level, 1999) * 11, pets=pets, out=pets[:3],
                    perks=lib.PERKS if dice.random() < 0.6 else [], settings={'themeShuffle': dice.random() < 0.4 and not themes})
    if themes:
        save['themeTokens']['free'] = themes  # (theirs without the Shop's pack too)
    if dice.random() < 0.5 or kind == 'out of hints':
        save['storePack'] = False
        save['wallet'] = {'points': 9.75, 'freeHints': 0 if kind == 'out of hints' else dice.choice([1, 12]), 'earned': 3, 'rockets': dice.choice([0, 1])}
    return save, f'{kind}, level {level}, {lang}'


async def step(page, dice, app):
    """One thing done at random. Returns it in words ('' if there was nothing to do). dice: the random numbers;
    app: the app that the game is pretending to be in, if any.
    """
    what = dice.random()
    if what < 0.62:
        things = [t for t in await page.evaluate(THINGS) if t[0] not in NOT_THESE]
        if not things:
            return ''
        name, x, y = dice.choice(things)
        await page.mouse.click(x, y)
        return f'tap {name}'
    if what < 0.82:
        if not await page.evaluate("!!document.querySelector('[data-screen=play].active') && ![...document.querySelectorAll('.overlay')].some((o) => !o.hidden && o.getClientRects().length)"):
            return ''
        left = await page.evaluate('__game.level && !__game.done ? __game.words.filter((w, i) => !__game.state.found.includes(i)) : []')
        wheel = [n[0] for n in await lib.wheel(page)]
        word = dice.choice(left) if left and dice.random() < 0.8 else ''.join(dice.sample(wheel, min(len(wheel), dice.randrange(1, 6))))
        if dice.random() < 0.3:
            await lib.typed(page, word.lower())
            return f'type {word}'
        await lib.swipe(page, word)
        return f'swipe {word}'
    if what < 0.92:
        key = dice.choice(KEYS)
        await page.keyboard.press(key)
        return f'key {key}'
    if what < 0.955:
        await page.evaluate('__back()' if app == 'android' else 'history.length > 2 && history.back()')
        return 'back'
    if what < 0.965:
        await page.evaluate('history.forward()')
        return 'forward'
    if what < 0.98:
        width, height = dice.choice(SIZES)
        await page.set_viewport_size(dict(width=width, height=height))
        return f'{width}x{height}'
    await page.reload()
    await page.wait_for_timeout(900)
    return 'reload'


async def with_controller(page, dice, pad):
    """One thing done at random with a controller (`pad`: a pretend one). Returns it in words. dice: the random numbers."""
    what = dice.random()
    if what < 0.25 and await page.evaluate("!!__game.level && !__game.done && !!document.querySelector('[data-screen=play].active')"):
        left = await page.evaluate('__game.words.filter((w, i) => !__game.state.found.includes(i))')
        letters = [n[0] for n in await lib.wheel(page)]
        word = dice.choice(left) if left and dice.random() < 0.8 else ''.join(dice.sample(letters, min(len(letters), dice.randrange(1, 6))))
        held = dice.random() < 0.2
        if held:
            await pad.hold('bottom')
        await pad.spell(word, dice.choice([0, 1]), dice.choice([60, 130]))
        await (pad.hold('bottom', False) if held else pad.press('bottom'))
        return f'stick {word}'
    if what < 0.65:
        ways = [dice.choice(['up', 'down', 'west', 'east'])] * dice.randrange(1, 5)
        for way in ways:
            await pad.press(way, dice.choice([30, 60, 500]), dice.choice([10, 60, 200]))
        return f'{len(ways)} x {ways[0]}'
    if what < 0.92:
        button = dice.choice(['bottom'] * 6 + ['right'] * 3 + ['top', 'left', 'start'])
        at = await pad.at()
        if button == 'bottom' and at in NOT_THESE:
            return ''
        await pad.press(button, dice.choice([30, 60, 600]))
        return f'{button} button' + (f' on {at}' if button == 'bottom' else '')
    stick, x, y = dice.choice([0, 1]), dice.uniform(-1, 1), dice.uniform(-1, 1)
    await pad.tilt(x, y, stick)
    await page.wait_for_timeout(dice.choice([60, 300, 1200]))
    if dice.random() < 0.9:  # (now and then it's still pushed at the next step)
        await pad.tilt(0, 0, stick)
    return f'stick {stick} to {x:.1f}, {y:.1f}'


async def player(a, seed):
    """One player at random. Returns how many times something was wrong."""
    dice = random.Random(seed)
    save, kind = someone(dice, a.themes)
    found, did = 0, []
    async with lib.browser(a.engine, dice.choice(SIZES), app=a.app) as (page, problems):

        async def with_game(route):
            """js/app.js, with its Game where LOOK can see it."""
            await route.fulfill(body=(lib.REPO / 'js/app.js').read_text() + '\nwindow.__game = game;\n', content_type='text/javascript')

        await page.context.route('**/js/app.js*', with_game)
        page.context.on('page', lambda other: asyncio.ensure_future(other.close()))  # (a link's new tab)
        await lib.open_game(page, save, dice.choice(['menu', 'play', 'levels', 'themes']), 1200)
        pad = lib.Pad(page)
        for n in range(a.steps):
            try:
                if a.controller and not await page.evaluate('!!window.__pad'):  # (the start, or another page than before)
                    await pad.plug_in(known=dice.random() < 0.8)
                did.append(await (with_controller(page, dice, pad) if a.controller and dice.random() < 0.6 else step(page, dice, a.app)))
                await page.wait_for_timeout(dice.choice([30, 80, 200, 450, 1100]))
                if '/index.html' not in page.url:  # (another page of the website, or the empty one before the game)
                    await page.goto(SITE + 'index.html#/menu')
                    await page.wait_for_timeout(1500)
                    did.append('home')
                wrong = await page.evaluate(LOOK)
                if wrong:  # (a page can be on its way: once more, a moment later)
                    await page.wait_for_timeout(600)
                    if '/index.html' not in page.url:  # (it was on its way out of the game: the next step comes back)
                        continue
                    wrong = await page.evaluate(LOOK)
            except Exception as e:  # the page went while it was being looked at
                if 'closed' in str(e) or 'crashed' in str(e):
                    print(f'✗ player {seed}, step {n}: {str(e)[:200]}\n    {" | ".join(did[-14:])}')
                    return found + 1
                await page.wait_for_timeout(600)
                continue
            if wrong or problems:
                found += 1
                picture = a.out / f'monkey-{a.engine}-{seed}-{n}.png'
                await page.screenshot(path=picture)
                print(f'✗ player {seed} ({kind}), step {n}: {"; ".join([*wrong, *problems])[:600]}\n    {" | ".join(filter(None, did[-14:]))}\n    {picture}')
                problems.clear()
                if wrong:
                    await page.goto(SITE + 'index.html#/menu')
                    await page.wait_for_timeout(1500)
    print(f'player {seed} ({kind}): {a.steps} steps, {found} wrong', flush=True)
    return found


async def main(a):
    """The players asked for, one after another."""
    first, last = map(int, f'{a.seeds}-{a.seeds}'.split('-')[:2])  # (or only one: 53)
    total = sum([await player(a, seed) for seed in range(first, last + 1)])
    print(f'{total} wrong in all' if total else 'Nothing wrong')


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('--seeds', default='1-4', help='the numbers of the first player and the last: 1-4')
    p.add_argument('--steps', type=int, default=250)
    p.add_argument('--themes', type=lambda ids: ids.split(','), help='only these on, with commas between (any of a few)')
    p.add_argument('--engine', default='chromium', choices=['chromium', 'firefox', 'webkit'])
    p.add_argument('--app', choices=['android', 'desktop'], help='the game as it is in that app')
    p.add_argument('--controller', action='store_true', help='most of the steps with a controller (a stand-in for one)')
    p.add_argument('--out', type=lib.folder, default='/tmp/lettersphere-monkey', help='folder for the pictures')
    asyncio.run(main(p.parse_args()))
