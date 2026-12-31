#!/usr/bin/env python3
"""Pictures of the game, in any themes, sizes, screens and languages, all on one sheet, and a list
of what looks wrong: errors, sideways scrolling, text cut off or running off the screen.

    python3 tools/claude/pictures.py --themes reef,swamp              being played, on a phone and wide
    python3 tools/claude/pictures.py --themes semi-dark --sizes 256x560,740x360 --lang es
    python3 tools/claude/pictures.py --themes mint --screens all      every screen (see SCREENS)
    python3 tools/claude/pictures.py --themes mint --screens half     a puzzle half done: words, hints and empty squares
    python3 tools/claude/pictures.py --themes mint --screens won      the Level Complete card
    python3 tools/claude/pictures.py --themes mint --screens winning  the same, while the win plays behind it
    python3 tools/claude/pictures.py --themes mint --screens swiping --perks neonEverywhere
                                            the wheel's line, with the finger still on its way
    python3 tools/claude/pictures.py --themes mint --screens midway   a puzzle half done: words found, letters from
                                            hints, and a finger on its way
    python3 tools/claude/pictures.py --themes mint --screens clue     a clue (a tap on an empty square)
    python3 tools/claude/pictures.py --themes neon --screens clue-marked --perks neonEverywhere
                                                                      the same, with a bulb and a rocket on the corners of its first
                                                                      squares (clue-marked-one: a clue to one word)
    python3 tools/claude/pictures.py --themes mint --screens pet,menu,play --pets otter,owl
                                            the otter's own page, then the menu and a puzzle with both out
    python3 tools/claude/pictures.py --themes volcano --scene         its background with nothing on top
    python3 tools/claude/pictures.py --themes volcano --win 1500,2300 moments of its win (ms after it starts)
    python3 tools/claude/pictures.py --themes mint --click '#btn-bonus'     something tapped first
    python3 tools/claude/pictures.py --themes light --screens menu --crop .logo     one part of it, in many themes
    python3 tools/claude/pictures.py --themes all --scene --still --against main
                                            each beside the same one on that branch, and how much
                                            of it differs (--still: or it's only moved)
    python3 tools/claude/pictures.py --themes mint --screens menu --player new
                                            as a new player has it (or early: some way in)

A scene that's being made:

    python3 tools/claude/pictures.py --themes reef --scene --still --sizes all --tall 500 --names
                                            in windows of every shape, all as tall on the sheet (or
                                            phones, sideways, folding, tablets, square, wide)
    python3 tools/claude/pictures.py --themes reef --at 0,1.5,3 --part 40%,50%,85%,70% --scale 4
                                            a part of it, close up, stopped at these seconds
    python3 tools/claude/pictures.py --themes popup --live 3,16,29
                                            after it has really played this long: for what a script does now
                                            and then (Pop-Up Book's pages, Bakery's rosettes), which --at misses
    python3 tools/claude/pictures.py --themes daylight --scene --try 'left[0] - size * ({} + apart)=0.8,1.1,1.5'
                                            with other values for a number in its code ({}), and the
                                            files left alone
    python3 tools/claude/pictures.py --themes reef --css 'pale=.board { opacity: .5 }'
                                            as it is, and with some CSS added
    python3 tools/claude/pictures.py --themes noir --behind /tmp/sketch.png --sizes 412x883
                                            with a picture in place of its background: a sketch for a
                                            theme that isn't there yet (its colours: --css, with !important)
    python3 tools/claude/pictures.py --themes reef --scene --copy /tmp/idea
                                            from another copy of the repo, with an idea tried out in it

Pictures go in --out (a folder in the temporary folder), with sheet.png holding all of them. Look at
them: the list only finds the plainest mistakes. Needs what lib.py needs.
"""
import argparse, asyncio, base64, itertools, mimetypes, pathlib, re
import numpy as np
from PIL import Image
import lib
import situations

SCREENS = 'menu play levels scores daily-scores stats sky pets global achievements dictionary themes options name'.split()

# Players whose menu, for one, looks different: the chips on it, and the buttons.
PLAYERS = {
    'new': dict(level=1, stars=0, tokens=0, pack=False),
    'early': dict(level=30, stars=340, tokens=6, pack=False, pets=lib.PETS[:2]),
    'late': dict(pets=lib.PETS[:5]),
}

# What's wrong with what's on screen: the game's page isn't where it belongs (or can't be seen at
# all), or some text can't be read whole: outside the window, or cut off in its own box.
LOOK = """() => {
  const found = [];
  const up = document.querySelector('.screen.active'); // (its offset: where it belongs, even while it still slides in)
  if (!up || up.offsetTop || up.offsetHeight < innerHeight - 1 || !up.checkVisibility({ visibilityProperty: true })) found.push(`THE PAGE ISN'T IN THE WINDOW: ${up?.dataset.screen} is at ${up?.offsetTop} px`);
  const over = document.documentElement.scrollWidth - innerWidth;
  if (over > 0) found.push(`the page scrolls sideways by ${over} px`);
  const slides = (e) => { for (; e && e !== document.body; e = e.parentElement) if (/auto|scroll/.test(getComputedStyle(e).overflowX) && e.scrollWidth > e.clientWidth) return true; };
  for (const e of document.querySelectorAll('#app *, .overlay *')) {
    if (e.closest('svg') || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const r = e.getBoundingClientRect();
    const text = e.textContent.trim().replace(/\\s+/g, ' ').slice(0, 40);
    if (r.width < 2 || r.height < 2) continue; // (only for screen readers)
    if ((r.left < -1 || r.right > innerWidth + 1) && !slides(e)) found.push(`off the side: "${text}"`);
    if (getComputedStyle(e).overflowX !== 'visible' && e.scrollWidth > e.clientWidth + 1 && !slides(e)) found.push(`cut off: "${text}"`);
  }
  return [...new Set(found)];
}"""


def ways(a, root):
    """The ways it's to be shown in: the name of each, the CSS to add, and the files that it changes. Only as it
    is, if nothing was asked for with --css or --try.
    """
    found = [('', '', {})] if a.css or not a.tries else []
    for text in a.css:
        name, css = text.split('=', 1)
        found.append((name, css, {}))
    for text in a.tries:
        place, values = text.rsplit('=', 1)
        found += [(value, '', lib.changed_code(place, value, root)) for value in values.split(',')]
    return [(re.sub(r'[^\w.-]+', '_', name), css, changes) for name, css, changes in found]


async def put_behind(page, file):
    """Show a picture (stretched to fill the window) in place of the theme's background. A small one keeps its
    dots sharp, as pixel art.
    """
    kind = mimetypes.guess_type(file)[0] or 'image/png'
    data = base64.b64encode(pathlib.Path(file).read_bytes()).decode()
    small = Image.open(file).width < page.viewport_size['width']
    await page.evaluate(
        """async ([src, small]) => {
            const bg = document.getElementById('bg');
            bg.innerHTML = `<img src="${src}" style="position:absolute;width:100%;height:100%;${small ? 'image-rendering:pixelated' : ''}">`;
            await bg.firstChild.decode();
        }""",
        [f'data:{kind};base64,{data}', small],
    )


def moments(a):
    """The moments to show: ('win', ms) of a win, ('at', seconds) or ('live', seconds) of a scene, or ('', 0) for just as it is."""
    if a.win:
        return [('win', int(ms)) for ms in a.win.split(',')]
    if a.live:
        return [('live', float(seconds)) for seconds in a.live.split(',')]
    return [('at', float(seconds)) for seconds in a.at.split(',')] if a.at else [('', 0)]


def cut(file, part, scale):
    """Keep only this part of a picture (as lib.part gives it), which has `scale` pixels to a CSS pixel."""
    x, y, w, h = (part[side] * scale for side in ('x', 'y', 'width', 'height'))
    Image.open(file).crop([round(n) for n in (x, y, x + w, y + h)]).save(file)


async def finish(page, level, winning=False):
    """Play the level that's open to its end, and wait for the Level Complete card. With `winning`,
    the win effect is still playing behind it, and the card is see-through.
    """
    for word in lib.level_words(level):
        await lib.swipe(page, word)
    await page.wait_for_selector('#win-overlay:not([hidden])')
    await page.wait_for_timeout(1000 if winning else 5000)  # (5000: the win is over, the card solid)


async def start_swipe(page):
    """A swipe under way, with the finger still on the wheel: to and fro between opposite letters, so
    that the line crosses itself, and then toward the last letter.
    """
    at = [(x, y) for _, x, y in await lib.wheel(page)]
    far = len(at) // 2
    middle = [sum(spot[n] for spot in at) / len(at) for n in (0, 1)]
    halfway = [(a + b) / 2 for a, b in zip(middle, at[-1])]
    await page.mouse.move(*at[0])
    await page.mouse.down()
    for spot in (at[far], at[1], at[far + 1], halfway):
        await page.mouse.move(*spot, steps=8)
    await page.wait_for_timeout(700)


async def half_done(page, number):
    """Play the first of a level: over half of its words, and two hints."""
    words = lib.level_words(number)
    for word in words[: round(len(words) * 0.6)]:
        await lib.typed(page, word)
    for _ in range(2):
        await page.click('#btn-hint')
        await page.wait_for_timeout(500)
    await page.wait_for_timeout(6000)  # (till the message about the hint has gone)


async def part(page, selector):
    """The part of the window that something on the page is in, with a little round it."""
    box = await page.evaluate(
        """(selector) => {
            const found = [...document.querySelectorAll(selector)].find((e) => e.getClientRects().length);
            if (!found) return null;
            const r = found.getBoundingClientRect();
            const [left, top] = [Math.max(0, r.left - 12), Math.max(0, r.top - 12)];
            return { x: left, y: top, width: Math.min(innerWidth, r.right + 12) - left, height: Math.min(innerHeight, r.bottom + 12) - top };
        }""",
        selector,
    )
    if not box or min(box['width'], box['height']) <= 0:
        raise SystemExit(f'Nothing on the screen is "{selector}"')
    return box


async def take(a, out, root=lib.REPO, more=''):
    """Take the pictures asked for, in the repo or another copy of it, and print what's wrong in each.
    Gives the files' names, which end with `more`.
    """
    files = []
    screens = SCREENS if a.screens == 'all' else a.screens.split(',')
    bare = a.scene or a.win or a.at or a.live
    player = {**PLAYERS[a.player], **({'level': a.level} if a.level else {})}
    perks = [perk for perk in a.perks.split(',') if perk]
    if a.pets:
        pets = lib.PETS if a.pets == 'all' else a.pets.split(',')
        player.update(pets=pets, out=pets[:3])
        perks += [perk for perk in ['secondPet', 'thirdPet'][: len(pets[:3]) - 1] if perk not in perks]
    changes = {}
    async with lib.browser(a.engine, scale=a.scale, root=root, changes=changes, app='android' if a.app == 'play' else a.app) as (page, problems):
        if a.app == 'play':
            await situations.from_google_play(page)
        for theme in await lib.theme_ids(page, a.themes):
            for w, h in lib.sizes(a.sizes):
                await page.set_viewport_size(dict(width=w, height=h))
                for screen, (way, css, changed) in itertools.product(['play'] if bare else screens, ways(a, root)):
                    changes.clear()
                    changes.update(changed)
                    data = lib.save(theme, a.lang, perks=perks, settings={'reduceMotion': a.still}, **player)
                    ends = screen in ('won', 'winning')
                    if ends or screen == 'half':
                        data['scores'].pop(str(data['currentLevel']), None)  # (as a first win)
                    shown = 'play' if ends or screen in ('half', 'swiping', 'midway', 'clue', 'clue-marked', 'clue-marked-one', 'definition', 'report', 'report-clue') else screen
                    shown = {'pet': 'pets', 'feedback': 'options'}.get(shown, shown)
                    await lib.open_game(page, data, shown, 100 if css else a.wait)
                    if css:
                        await page.add_style_tag(content=css)
                        await page.wait_for_timeout(a.wait)
                    if a.behind:
                        await put_behind(page, a.behind)
                    if screen == 'pet':
                        await lib.open_pet(page, player['pets'][0])
                    if ends:
                        await finish(page, data['currentLevel'], screen == 'winning')
                    if screen in ('half', 'midway'):
                        await half_done(page, data['currentLevel'])
                    if screen in ('swiping', 'midway'):
                        await start_swipe(page)
                    if screen.startswith('clue'):
                        await lib.open_clue(page, 1 if screen == 'clue-marked-one' else 2, marked=screen != 'clue')
                    if screen in ('definition', 'report'):
                        await lib.typed(page, lib.level_words(data['currentLevel'])[0])
                    if screen == 'definition':
                        await page.click('#board .cell.filled')
                        await page.wait_for_timeout(700)
                    if screen in ('feedback', 'report', 'report-clue'):
                        await lib.open_feedback(page, screen)
                    if bare:
                        await lib.only_scene(page)
                    for selector in a.click:
                        await page.click(selector)
                        await page.wait_for_timeout(500)
                    if a.live:
                        await lib.show_theme(page, theme, 0)  # (it begins again, from now on)
                        began = await page.evaluate('performance.now()')
                    for kind, when in moments(a):
                        if kind == 'win':
                            await lib.play_win(page, theme)
                            await page.wait_for_timeout(when)
                        if kind == 'at':
                            await lib.hold_at(page, when)
                        if kind == 'live':
                            await page.wait_for_timeout(max(0, when * 1000 - (await page.evaluate('performance.now()') - began)))
                        parts = [theme, '' if bare else screen, f'{w}x{h}', a.lang if a.lang != 'en-US' else '', way, f'{kind}{when:g}' if kind else '', more]
                        name = '-'.join(part for part in parts if part)
                        files.append(out / f'{name}.png')
                        await page.screenshot(path=files[-1], clip=await part(page, a.crop) if a.crop else None)
                        for note in problems + ([] if bare else await page.evaluate(LOOK)):
                            print(f'{name}: {note}')
                        problems.clear()
                        if a.part:
                            cut(files[-1], lib.part(a.part, (w, h)), a.scale)
                        if kind == 'win':
                            await page.wait_for_timeout(4300 - when)  # (to its end, before the next one)
                    if screen in ('swiping', 'midway'):
                        await page.mouse.up()
    return files


async def main(a):
    """Take the pictures, compare them if that's asked for, and put them all on one sheet."""
    out = lib.folder(a.out)
    files = await take(a, out, pathlib.Path(a.copy).resolve() if a.copy else lib.REPO)
    if a.against:
        before = await take(a, out, lib.old_copy(a.against), 'before')
        for old, new in zip(before, files):
            one, two = (np.asarray(Image.open(f).convert('RGB')).astype(int) for f in (old, new))
            print(f'{new.stem}: {100 * (np.abs(one - two).max(axis=2) > 8).mean():.3f}% of it differs')
        files = [f for pair in zip(before, files) for f in pair]
    print(f'{len(files)} pictures in {out}')
    print(lib.sheet(files, out / 'sheet.png', a.columns, a.shrink / a.scale, a.tall, a.names or a.css or a.tries))


options = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
options.add_argument('--themes', default='midnight', help='ids, or light, semi-dark, dark, special, all')
options.add_argument('--sizes', default='412x883,1280x800', help=f'windows, in CSS pixels, or any of: {" ".join(lib.SIZES)} all')
options.add_argument('--screens', default='play', help=f'any of: {" ".join(SCREENS)} pet half swiping midway clue clue-marked clue-marked-one definition report report-clue feedback won winning, or all')
options.add_argument('--lang', default='en-US', help='the tag of one of the game\'s languages (js/i18n/)')
options.add_argument('--level', type=int, help='the level being played (188, or that player\'s)')
options.add_argument('--player', default='late', choices=PLAYERS, help='new, early (some way in) or late (has everything)')
options.add_argument('--pets', help='the pets found, or all: the first three are out, and `pet` is the page of the first')
options.add_argument('--perks', default='', help='perks switched on, such as neonEverywhere,swipeTrails (js/unlocks.js)')
options.add_argument('--scene', action='store_true', help='only the background')
options.add_argument('--win', help='only the background, this many ms into its win (or several: 700,1500)')
options.add_argument('--at', help='only the background, stopped this many seconds after it started to move (or several: 0,1.5)')
options.add_argument('--live', help='only the background, after it has played for this many seconds (or several: 3,16,29)')
options.add_argument('--part', metavar='X0,Y0,X1,Y1', help='only this part of the window, in CSS pixels or in %% of it (40%%,50%%,85%%,70%%)')
options.add_argument('--still', action='store_true', help='with Reduce Motion on')
options.add_argument('--css', action='append', default=[], metavar='NAME=CSS', help='also with this added (can be repeated)')
options.add_argument('--try', action='append', default=[], dest='tries', metavar='CODE=VALUES', help='with other values where {} is in this piece of the code (can be repeated)')
options.add_argument('--behind', metavar='FILE', help='this picture in place of the background')
options.add_argument('--copy', metavar='FOLDER', help='from another copy of the repo')
options.add_argument('--against', metavar='REF', help='also as it is on this branch, tag or commit')
options.add_argument('--click', action='append', default=[], metavar='SELECTOR', help='tap this first (can be repeated)')
options.add_argument('--crop', metavar='SELECTOR', help='only this part of the page')
options.add_argument('--engine', default='chromium', help='chromium, firefox or webkit')
options.add_argument('--app', choices=['android', 'play', 'desktop'], help='the game as it is in that app (play: the one from Google Play)')
options.add_argument('--scale', type=float, default=1, help='pixels to a CSS pixel in the pictures')
options.add_argument('--wait', type=int, default=1800, help='ms from opening to the picture')
options.add_argument('--columns', type=int, default=7, help='pictures in a row of the sheet')
options.add_argument('--shrink', type=float, default=0.6, help='how big they are on the sheet')
options.add_argument('--tall', type=int, default=0, help='or: all of them this many pixels tall on it, whatever their shapes')
options.add_argument('--names', action='store_true', help='with their names on the sheet')
options.add_argument('--out', default=lib.OUT, help='the folder for the pictures')
asyncio.run(main(options.parse_args()))
