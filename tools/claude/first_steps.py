#!/usr/bin/env python3
"""The first steps on Level 1 (js/first-steps.js), as a brand-new player has them: do they come and go as they
should, whatever the player does?

    python3 tools/claude/first_steps.py                          every situation below (about two minutes)
    python3 tools/claude/first_steps.py --engine webkit
    python3 tools/claude/first_steps.py --pictures --sizes all --lang es         the three steps at each size
    python3 tools/claude/first_steps.py --pictures --themes castle,contrast --settings '{"leftHanded": true}'

A new player has nothing saved. (With --themes or --settings only those are, and Theme Shuffle is off, as it
would put its own theme on.) The pictures are one sheet, in --out: a row for each theme and size. A row of words
that's cut off, or lies over the wheel, the crossword or a button, is also named. Needs what lib.py needs.
"""
import argparse, asyncio, io, json, pathlib
from PIL import Image
import lib

# What's on the screen of the first steps: the words (null: none), whether a finger shows how, and whether the bulb pulses.
LOOK = """() => {
  const tip = document.getElementById('first-step');
  return [tip.hidden ? null : tip.textContent, !!document.querySelector('#wheel .finger'), !!document.querySelector('#btn-hint.look')];
}"""

# What the words lie over, or how they're cut off ([]: all is well).
WRONG = """() => {
  const tip = document.getElementById('first-step');
  if (tip.hidden) return [];
  const t = tip.getBoundingClientRect(), wrong = [];
  if (t.left < 0 || t.right > innerWidth || t.top < 0) wrong.push('off the screen');
  if (tip.scrollWidth > tip.clientWidth + 1) wrong.push('cut off');
  for (const [name, css] of [['the wheel', '#wheel'], ['the crossword', '#board .cell:not(.void)'], ['a button', '.side-btn'], ['the stats', '.stats .stat']])
    for (const el of document.querySelectorAll(`[data-screen=play] ${css}`)) {
      const b = el.getBoundingClientRect();
      if (b.width && b.left < t.right - 1 && b.right > t.left + 1 && b.top < t.bottom - 1 && b.bottom > t.top + 1) { wrong.push(`over ${name}`); break; }
    }
  return wrong;
}"""

SWIPE, FILL, BULB = 'Swipe across', 'Good!', 'Stuck?'


def nothing_but(theme=None, lang='en-US', settings=None):
    """The save of someone who has never played, but for how the game looks."""
    more = {'theme': theme, 'themeShuffle': False} if theme else {}
    return {'settings': {'language': lang, **more, **(settings or {})}}


async def begin(page, data, level=True):
    """Open the game as a new player, and Level 1 from the menu."""
    await lib.open_game(page, data, 'menu', 900)
    if level:
        await page.locator('[data-screen=menu] .btn-primary').first.click()
        await page.wait_for_timeout(1300)


class Watch:
    """Says whether each thing is as it should be, and counts what isn't."""

    def __init__(self):
        """Nothing wrong so far."""
        self.wrong = 0

    async def see(self, page, what, words, finger=False, bulb=False, wait=700):
        """After a moment: these words (their beginning; None: none), a finger or not, the bulb pulsing or not."""
        await page.wait_for_timeout(wait)
        said, has_finger, pulses = await page.evaluate(LOOK)
        ok = (said is None if words is None else (said or '').startswith(words)) and has_finger == finger and pulses == bulb
        self.wrong += not ok
        print(('  ok   ' if ok else '  WRONG ') + what + ('' if ok else f': {[said, has_finger, pulses]}'), flush=True)


async def situations(engine):
    """Everything a new player might do meanwhile, each in a browser of its own."""
    w = Watch()
    all_problems = []

    async def fresh(title, act, data=None, **more):
        """One situation, from a browser that has nothing saved (or `data`)."""
        print(title, flush=True)
        async with lib.browser(engine=engine, size=(411, 860)) as (page, problems):
            await begin(page, data if data is not None else nothing_but(), **more)
            await act(page)
        all_problems.extend(f'{title}: {p}' for p in problems)

    async def right_through(page):
        """All the way: to the win, and no more of it on Level 2."""
        await w.see(page, 'the finger shows how', SWIPE, finger=True)
        await lib.swipe(page, 'lid')
        await w.see(page, 'the first word: what wins', FILL)
        await lib.swipe(page, 'lie')
        await w.see(page, 'the second: the bulb', BULB, bulb=True)
        await lib.swipe(page, 'idle')
        await w.see(page, 'the third: that was all', None)
        await lib.swipe(page, 'lied')
        await page.wait_for_timeout(2600)
        await page.locator('#btn-next').click()
        await w.see(page, 'Level 2 has none', None, wait=1500)

    async def slowly(page):
        """Someone who stops after the first word."""
        await lib.swipe(page, 'lid')
        await w.see(page, 'the first word', FILL, wait=5000)
        await w.see(page, 'a while without another: the bulb', BULB, bulb=True, wait=5500)
        await w.see(page, 'its words go by themselves', None, wait=15000)

    async def bonus_and_hint(page):
        """A bonus word first, and a hint before being told of it."""
        await lib.swipe(page, 'led')
        await w.see(page, 'a bonus word: they know how to swipe', FILL)
        await page.locator('#btn-hint').click()
        await lib.swipe(page, 'lid')
        await w.see(page, 'a hint used already: nothing about the bulb', None, wait=1500)

    async def using_the_bulb(page):
        """Doing what the third step says."""
        await lib.swipe(page, 'lid')
        await page.wait_for_timeout(600)
        await lib.swipe(page, 'lie')
        await w.see(page, 'the bulb', BULB, bulb=True)
        await page.locator('#btn-hint').click()
        await w.see(page, 'tapped: the words go', None)

    async def not_a_word(page):
        """Trying things out."""
        await lib.swipe(page, 'ei')
        await w.see(page, 'two letters: still how to swipe', SWIPE, finger=True, wait=1200)
        await page.locator('#btn-shuffle').click()
        await w.see(page, 'Shuffle', SWIPE, finger=True, wait=1200)
        await page.locator('#btn-hint').click()
        await w.see(page, 'a hint', SWIPE, finger=True, wait=1200)

    async def coming_and_going(page):
        """The menu and back, Help over it, a restart, and the game opened again."""
        await page.locator('[data-screen=play] .back-btn').click()
        await page.wait_for_timeout(900)
        w.wrong += (away := await page.evaluate("!!document.querySelector('#wheel .finger')"))
        print('  ok   the menu: nothing moves behind it' if not away else '  WRONG a finger moves behind the menu')
        await page.locator('[data-screen=menu] .btn-primary').first.click()
        await w.see(page, 'back again', SWIPE, finger=True, wait=1500)
        await page.keyboard.press('?')
        await page.wait_for_timeout(900)
        await page.keyboard.press('Escape')
        await w.see(page, 'after Help', SWIPE, finger=True, wait=1500)
        await lib.swipe(page, 'lid')
        await page.wait_for_timeout(500)
        await page.reload()
        await page.wait_for_timeout(2000)
        await w.see(page, 'opened again after a word: they know', None)

    async def a_mouse(page):
        """Keys instead of a finger: only the words are different, and Enter has to be pressed."""
        await page.evaluate("(() => { const real = matchMedia; window.matchMedia = (q) => (q.includes('pointer: fine') ? { matches: true, addEventListener() {} } : real(q)); })()")
        await w.see(page, 'the words for a mouse and keys', 'Drag across', finger=True)
        await lib.typed(page, 'lid')
        await w.see(page, 'typed', FILL)

    async def a_controller(page):
        """A controller's stick."""
        pad = lib.Pad(page)
        await pad.plug_in()
        await pad.press('top')
        await w.see(page, 'the words for a controller', 'Push a stick', finger=True, wait=1200)
        await pad.spell('lid')
        await pad.press('bottom')
        await w.see(page, 'spelled with the stick', FILL)

    async def nothing(page):
        """Someone who has played before, or is on another puzzle."""
        await w.see(page, 'nothing', None, wait=1200)

    await fresh('A new player, right through', right_through)
    await fresh('One who takes their time', slowly)
    await fresh('A bonus word first', bonus_and_hint)
    await fresh('Tapping the bulb', using_the_bulb)
    await fresh('Trying things out', not_a_word)
    await fresh('Coming and going', coming_and_going)
    await fresh('A mouse and keys', a_mouse)
    await fresh('A controller', a_controller)
    await fresh('Less motion', lambda page: w.see(page, 'a still picture of it', SWIPE, finger=True), nothing_but(settings={'reduceMotion': True}))
    played = {'scores': {'1': [lib.score(9, 1)]}, 'currentLevel': 1, 'starter': True}
    await fresh('Someone who has won Level 1 before', nothing, {**nothing_but(), **played})
    await fresh('Someone who has found words', nothing, {**nothing_but(), 'found': ['lid'], 'starter': True})

    async def daily(page):
        """The Daily Puzzle first."""
        await page.get_by_text('Daily Puzzle', exact=True).first.click()
        await page.wait_for_timeout(900)
        w.wrong += not (there := await page.evaluate("document.querySelector('[data-screen=play]').classList.contains('active')"))
        print('  ok   the puzzle is there' if there else '  WRONG it never came up')
        await nothing(page)

    await fresh('The Daily Puzzle first', daily, level=False)
    for problem in all_problems:
        print('PROBLEM', problem)
    print(f'{w.wrong} wrong, {len(all_problems)} problems')
    return w.wrong + len(all_problems)


async def pictures(a):
    """The three steps in every theme and at every size asked for, on one sheet."""
    rows, wrong = [], 0
    for theme in a.themes.split(',') if a.themes else [None]:
        for size in lib.sizes(a.sizes):
            async with lib.browser(engine=a.engine, size=size) as (page, problems):
                settings = json.loads(a.settings)
                await begin(page, nothing_but(theme or ('midnight' if settings else None), a.lang, settings))
                shots = []
                for word in (None, 'lid', 'lie'):
                    if word:
                        await lib.swipe(page, word)
                    await page.wait_for_timeout(1700 if word else 900)
                    shots.append(Image.open(io.BytesIO(await page.screenshot())).convert('RGB'))
                    for bad in await page.evaluate(WRONG):
                        wrong += 1
                        print(f'{theme or ""} {size[0]}x{size[1]} step {len(shots)}: {bad}')
                for problem in problems:
                    print(theme, size, problem)
                rows.append(shots)
    sheet = Image.new('RGB', (max(sum(s.width + 10 for s in r) for r in rows), sum(r[0].height + 10 for r in rows)), 'magenta')
    y = 0
    for shots in rows:
        for i, shot in enumerate(shots):
            sheet.paste(shot, (i * (shot.width + 10), y))
        y += shots[0].height + 10
    path = pathlib.Path(lib.folder(a.out)) / 'first-steps.png'
    sheet.save(path)
    print(f'{path}: {len(rows)} rows, {wrong} wrong')
    return wrong


p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument('--pictures', action='store_true', help='pictures of the three steps instead')
p.add_argument('--sizes', default='411x860', help='for the pictures: WxH,... or all')
p.add_argument('--themes', default='', help='for the pictures (none: as a new player has it)')
p.add_argument('--lang', default='en-US')
p.add_argument('--settings', default='{}', help='for the pictures: other settings, as JSON')
p.add_argument('--engine', default='chromium', help='chromium, firefox or webkit')
p.add_argument('--out', default=lib.OUT)
if __name__ == '__main__':
    args = p.parse_args()
    raise SystemExit(bool(asyncio.run(pictures(args) if args.pictures else situations(args.engine))))
