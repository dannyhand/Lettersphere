#!/usr/bin/env python3
"""Does each theme's win still do what it did? For a change to the code that all the wins share
(js/backgrounds.js), which should leave them as they are.

    python3 tools/claude/wins.py                               every theme, against main (about eight minutes)
    python3 tools/claude/wins.py --themes volcano,reef --against HEAD~1

It plays each win here and as things were there, with the dice loaded alike, and compares every animation
in the background at two moments: what moves, how, and how fast. Then it looks whether everything of the
win is gone afterwards, and the scene is back at its own speed. A win that differs is played again, as one
that adds things now and then may only have been a moment late. It says nothing about how a win looks: for a
change to a drawing, see pictures.py --win --against. Needs what lib.py needs.
"""
import argparse, asyncio, json
import lib

MOMENTS = 300, 1500  # ms into the win

# Starts a theme's win, with the same "random" numbers every time.
START = """async (theme) => {
  const { Background } = await import('/js/backgrounds.js');
  let s = 7;
  Math.random = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  Background.celebrate(theme);
}"""

# Every animation in the background: whose it is, on what, its name, its speed, and in a win also how long it
# takes and when it begins. (A scene's own differ every time, and it may still be fading in.)
MOVING = """() => document.getElementById('bg').getAnimations({ subtree: true }).filter((a) => !a.transitionProperty).map((a) => {
  const on = a.effect.target;
  const what = (on.getAttribute('class') || on.tagName) + (a.effect.pseudoElement || '');
  const { duration, delay } = a.effect.getTiming();
  const about = [what, a.animationName || '(from script)', a.playbackRate];
  return (on.closest('.bg-win') ? ['win', ...about, `${Math.round(duration)} ms`, `after ${Math.round(delay)}`] : ['scene', ...about]).join(' | ');
}).sort()"""

# What's left of a win once it's over: its elements, and animations that aren't at their own speed.
LEFT = """() => [document.querySelectorAll('#bg .bg-win').length,
  document.getElementById('bg').getAnimations({ subtree: true }).filter((a) => a.playbackRate !== 1).length]"""


async def watch(root, ids):
    """Each theme's win in the copy of the game in `root`: { theme: [what moves at each moment, what's left] }."""
    seen = {}
    async with lib.browser(root=root) as (page, problems):
        for theme in ids:
            await lib.open_game(page, lib.save(theme), 'play', 300)
            await page.evaluate(START, theme)
            moments, at = [], 0
            for moment in MOMENTS:
                await page.wait_for_timeout(moment - at)
                at = moment
                moments.append(await page.evaluate(MOVING))
            await page.wait_for_timeout(4600 - at)
            seen[theme] = [moments, await page.evaluate(LEFT), problems[:3]]
            problems.clear()
    return seen


def differ(was, now):
    """How a theme's win isn't what it was, in words: a list, empty if it's the same."""
    wrong = []
    for moment, a, b in zip(MOMENTS, was[0], now[0]):
        gone = sorted({one for one in a if a.count(one) > b.count(one)})
        new = sorted({one for one in b if b.count(one) > a.count(one)})
        if gone or new:
            wrong.append(f'{moment} ms in: gone {json.dumps(gone[:3])}, new {json.dumps(new[:3])}')
    if now[1] != was[1]:
        wrong.append(f'afterwards (things of the win, changed speeds): {now[1]}, and it was {was[1]}')
    return wrong + now[2]


async def main(a):
    """Watch them all in both, and say where they differ."""
    async with lib.browser() as (page, _):
        ids = await lib.theme_ids(page, a.themes)
    there = lib.old_copy(a.against)
    known = (there / 'js/themes.js').read_text()
    new = [theme for theme in ids if f"'{theme}'" not in known]
    if new:
        print('not on', a.against, 'yet:', *new)
    left = ids = [theme for theme in ids if theme not in new]
    for _ in range(3):
        before, now = await asyncio.gather(watch(there, left), watch(lib.REPO, left))
        wrong = {theme: differ(before[theme], now[theme]) for theme in left}
        left = [theme for theme in left if wrong[theme]]
        if not left:
            break
    for theme in left:
        print(f'✗ {theme}: ' + '\n    '.join(wrong[theme]))
    print(f'{len(ids) - len(left)} of {len(ids)} are the same')


p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument('--themes', default='all', help='ids, or light, semi-dark, dark, special, all')
p.add_argument('--against', metavar='REF', default='main', help='the branch, tag or commit to compare with')
if __name__ == '__main__':
    asyncio.run(main(p.parse_args()))
