#!/usr/bin/env python3
"""Does each theme's win still do what it did? For a change to the code that all the wins share
(js/backgrounds.js), which should leave them as they are.

    python3 tools/claude/wins.py                               every theme, against main (about eight minutes)
    python3 tools/claude/wins.py --themes volcano,reef --against HEAD~1
    python3 tools/claude/wins.py --end                         does anything flash as a win ends? (about ten minutes)
    python3 tools/claude/wins.py --start                       does anything flash as one begins? (about ten minutes)

It plays each win here and as things were there, with the dice loaded alike, and compares every animation
in the background at two moments: what moves, how, and how fast. Then it looks whether everything of the
win is gone afterwards, and the scene is back at its own speed. A win that differs is played again, as one
that adds things now and then may only have been a moment late. It says nothing about how a win looks: for a
change to a drawing, see pictures.py --win --against.

A win's animations stop after 4 seconds, and its pieces go a tenth of a second later. --end looks at that
moment in between: a piece of the scene that only an animation of the win hides is seen again then, for a
flash. (Mardi Gras' pelican had his great wings up again after he had landed.) It holds the win still just
before its animations stop, just after, and once its pieces are gone, and says how much is only in the picture
in the middle (a flash), and how much changes at once (a jump). The pictures of what it names are in --out:
the three side by side. What hides a piece must be its own style, not only an animation's last step.

--start looks at something no picture here shows. The browser paints a scene in layers, and still parts that
lie next to each other share one. When a win puts its pieces between them, they're dealt out over new layers,
and a phone may show a frame before it has painted those: the parts are gone for a moment. (Neon's palms and
mountains were.) It names the parts of a scene that are in a new layer once the win has begun, or once it's
over, and how much of the window each may cover. The cure is a layer of their own from the start: `stays` in
js/bg-kit.js.
Needs what lib.py needs.
"""
import argparse, asyncio, io, json, pathlib
from PIL import Image, ImageChops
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


# Starts a win whose end waits until it's called for (by window.endOfWin), and notes when.
START_AND_STAY = """async (theme) => {
  const later = window.setTimeout;
  window.setTimeout = (what, ms, ...more) => (ms === 4100 ? ((window.endOfWin = what), 0) : later(what, ms, ...more));
  (await import('/js/backgrounds.js')).Background.celebrate(theme);
  window.winBegan = document.timeline.currentTime;
}"""

# Holds everything still as it is `at` ms into the win. (Nearly all that a win has begins with it, a few frames
# after it's called for: that counts as 0.) What goes on for ever is as it is when the pieces go, each time, so
# that only what the win does is different. over: the pieces are gone, and what's new since begins its round.
HOLD = """([at, over]) => {
  const now = document.timeline.currentTime - window.winBegan;
  for (const a of document.getElementById('bg').getAnimations({ subtree: true })) {
    a.pause();
    if (a.held === undefined) {
      if (over) { a.currentTime = 0; continue; }
      const from = a.currentTime - now * a.playbackRate;
      a.held = [Math.abs(from) < 200 ? 0 : from, a.playbackRate];
    }
    a.currentTime = a.held[0] + (a.effect.getTiming().iterations === Infinity ? 4100 : at) * a.held[1];
  }
}"""


def only_in(middle, *others):
    """How much of a picture (in %) is plainly different from each of the others."""
    much = None
    for other in others:
        far = ImageChops.difference(middle, other).convert('L').point(lambda v: 255 if v > 24 else 0)
        much = far if much is None else ImageChops.multiply(much, far)
    return 100 * much.histogram()[255] / (middle.width * middle.height)


async def end(a, ids):
    """How each theme's win ends: what's seen only for a flash, and what changes at once."""
    out = lib.folder(a.out)
    found = 0
    for theme in ids:
        # (scale: on a screen that isn't at least as sharp as this, js/slim.js leaves a win as it is)
        async with lib.browser(size=lib.sizes(a.size)[0], scale=2) as (page, problems):
            await lib.open_game(page, lib.save(theme, level=300), 'play', 1200)
            await lib.only_scene(page)
            await page.evaluate(START_AND_STAY, theme)
            await page.wait_for_timeout(3700)
            shots = []
            for at in (3980, 4050, None):
                if at is None:
                    await page.evaluate('window.endOfWin?.()')
                    await page.wait_for_timeout(50)
                await page.evaluate(HOLD, [at or 4100, at is None])
                await page.wait_for_timeout(120)
                shots.append(Image.open(io.BytesIO(await page.screenshot())).convert('RGB'))
        before, between, after = shots
        flash = only_in(between, before, after)
        jumps = only_in(before, between), only_in(between, after)
        look = flash > 0.05 or max(jumps) > 1
        found += look
        if look:
            sheet = Image.new('RGB', (before.width * 3 + 20, before.height), 'magenta')
            for i, shot in enumerate(shots):
                sheet.paste(shot, (i * (before.width + 10), 0))
            sheet.save(pathlib.Path(out) / f'{theme}-end.png')
        print(
            f'{theme:18s}a flash of {flash:5.2f}% of the window; changes at once: {jumps[0]:5.2f}% as the '
            f'animations stop, {jumps[1]:5.2f}% as the pieces go{" <-- look" if look else ""}',
            flush=True,
        )
        for problem in problems[:3]:
            print('   ', problem)
    print(f'{found} of {len(ids)} to look at' + (f': {out}' if found else ''))


# Notes which parts of the scene can't be seen before the win: nobody notices when one of those is a frame late.
UNSEEN = """() => { window.unseen = new Set([...document.querySelectorAll('#bg *')].filter((el) => {
  const { opacity, visibility } = getComputedStyle(el);
  return opacity === '0' || visibility === 'hidden';
})); }"""

# Whose a layer is: the element of the scene it starts with, in words. Null for one of the win's own pieces,
# and for a part that couldn't be seen before.
WHOSE = """function () {
  const on = this.nodeType === 1 ? this : this.parentElement;
  if (!on?.closest('#bg') || on.closest('.bg-win')) return null;
  for (let el = on; el; el = el.parentElement) if (window.unseen.has(el)) return null;
  const about = (el) => (el.id ? '#' + el.id : el.tagName.toLowerCase() + [...el.classList].map((c) => '.' + c).join(''));
  const inside = on.tagName === 'svg' ? ` (${[...on.querySelectorAll('*')].length} shapes)` : '';
  return `${about(on.parentElement)} > ${about(on)}:nth-child(${[...on.parentElement.children].indexOf(on) + 1})${inside}`;
}"""


async def start(a, ids):
    """Which parts of each scene get a new layer as the win begins, and as it ends."""
    w, h = lib.sizes(a.size)[0]
    found = 0
    for theme in ids:
        # (scale: as in end())
        async with lib.browser(size=(w, h), scale=2) as (page, problems):
            await lib.open_game(page, lib.save(theme, level=300), 'play', 1200)
            await lib.only_scene(page)
            cdp = await page.context.new_cdp_session(page)
            layers = {}

            def told(event):
                """The browser's list of its layers has changed."""
                if event.get('layers') is not None:
                    layers.clear()
                    layers.update({layer['layerId']: layer for layer in event['layers']})

            async def new(known):
                """The parts of the scene in layers that weren't there: [how much of the window (%), whose]."""
                parts = []
                for layer in [one for key, one in layers.items() if key not in known and one['drawsContent']]:
                    try:
                        node = await cdp.send('DOM.resolveNode', {'backendNodeId': layer['backendNodeId']})
                        call = {'objectId': node['object']['objectId'], 'functionDeclaration': WHOSE, 'returnByValue': True}
                        whose = (await cdp.send('Runtime.callFunctionOn', call))['result'].get('value')
                    except Exception:  # (it has gone since, or the browser doesn't say)
                        continue
                    much = 100 * min(w, layer['width']) * min(h, layer['height']) / (w * h)
                    if whose and much >= 1:
                        parts.append([much, whose])
                return sorted(parts, reverse=True)

            cdp.on('LayerTree.layerTreeDidChange', told)
            await cdp.send('DOM.enable')
            await cdp.send('LayerTree.enable')
            await page.evaluate("document.body.style.outline = '1px solid red'")  # (or it has nothing new to tell)
            await page.wait_for_timeout(1500)
            known = set(layers)
            await page.evaluate(UNSEEN)
            await lib.play_win(page, theme)
            await page.wait_for_timeout(500)
            begun, known = await new(known), known | set(layers)
            await page.wait_for_timeout(4300)
            ended = await new(known)
        found += bool(begun or ended)
        print(f'{theme:18s}' + ('nothing' if not begun + ended else ''), flush=True)
        for when, parts in (('begins', begun), ('ends', ended)):
            for much, whose in parts[:6]:
                print(f'    as it {when}: {much:3.0f}%  {whose}')
        for problem in problems[:3]:
            print('   ', problem)
    print(f'{found} of {len(ids)} to look at')


async def main(a):
    """Watch them all in both, and say where they differ (or how they end)."""
    async with lib.browser() as (page, _):
        ids = await lib.theme_ids(page, a.themes)
    if a.end:
        return await end(a, ids)
    if a.start:
        return await start(a, ids)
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
p.add_argument('--end', action='store_true', help='look at how each win ends instead')
p.add_argument('--start', action='store_true', help='look for parts of a scene that may flash off as its win begins')
p.add_argument('--size', default='411x860', help='the window for --end and --start, in CSS pixels')
p.add_argument('--out', default=lib.OUT, help='where the pictures of --end go')
if __name__ == '__main__':
    asyncio.run(main(p.parse_args()))
