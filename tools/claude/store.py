#!/usr/bin/env python3
"""The pictures for the game's page on Google Play, with the game as it looks today: the feature graphic at the top
(1024 x 500) and the phone screenshots (1080 x 1920).

    python3 tools/claude/store.py                 all of them
    python3 tools/claude/store.py graphic         only the feature graphic
    python3 tools/claude/store.py screenshots     only the screenshots

Make them again when the themes in them, the icon or the main menu have changed. What they show is in GRAPHIC and
SCREENSHOTS. Danny uploads them in Play Console by hand. (The website's pictures of the game are made by
tools/make-images.py, with the levels and the drawing from here.) Needs what lib.py needs.
"""
import argparse, asyncio, base64, io, re
from PIL import Image
import lib

# ---------------- what they show ----------------

# Levels being played, as (theme, level, the words found so far, the word being swiped): levels with a word that suits
# the theme, and with 3-letter words, so that no lock is shown beside the time.
BLOSSOM = ('blossom', 42, ['see', 'seen', 'reset', 'steer'], 'tree')
LANTERN = ('lantern', 72, ['lot', 'also', 'fast', 'flat'], 'float')
AURORA = ('aurora', 38, ['tin', 'hint', 'thin'], 'night')
SEASIDE = ('seaside', 65, ['arm', 'arch', 'each', 'amber', 'reach'], 'beach')
NEWSPAPER = ('newspaper', 110, ['tip', 'pit', 'trip'], 'print')

PHONE = (412, 883)  # an ordinary phone, in CSS px
GRAPHIC = [BLOSSOM, LANTERN, AURORA]  # from left to right
HEARTS = dict(octopus=34, penguin=58, hedgehog=21, rabbit=72, turtle=12, snail=5, dragon=46, owl=27, parrot=9)  # the pets found, on their page
SCREENSHOTS = [  # in the order they're shown in; Google Play takes 8 at most
    ('lantern', lambda page: playing(page, *LANTERN)),
    ('cosmos-won', lambda page: won(page, 'cosmos', 46)),
    ('seaside', lambda page: playing(page, *SEASIDE)),
    ('gallery', lambda page: gallery(page, 'midnight')),
    ('aurora', lambda page: playing(page, *AURORA)),
    ('pets', lambda page: pets(page, 'meadow')),
    ('newspaper', lambda page: playing(page, *NEWSPAPER)),
    ('menu', lambda page: menu(page, 'sunflower', ('rabbit', 'hedgehog', 'owl'))),
]


# ---------------- the game's screens ----------------


def player(theme, level, **more):
    """The save of a player who has got to this level, with all stars and a believable number of everything else."""
    data = lib.save(theme=theme, level=level, stars=(level - 1) * 12, **more)
    data['wallet'].update(freeHints=5, rockets=2)
    data['themeTokens']['earned'] = 8
    data['playerName'] = 'Player'
    data['progress'] = {str(level): begun(level)}
    return data


def begun(level, found=()):
    """What's saved of a level that's being played: the words found, and a time on the clock (another one for each level)."""
    words = lib.level_words(level)
    return dict(found=[words.index(w) for w in found], hinted=[], bonus=[], hints=0, freeHints=0, elapsedMs=(8 + level * 7 % 15) * 1000)


async def playing(page, theme, level, found, swiping):
    """Open a level in the middle of the game: some words are found, and a finger is on the last letter of another."""
    data = player(theme, level)
    data['progress'][str(level)] = begun(level, found)
    await lib.open_game(page, data, 'play', wait=2200)
    left, way = await lib.wheel(page), []
    for letter in swiping.upper():
        one = next(n for n in left if n[0] == letter)
        left.remove(one)
        way.append(one[1:])
    await page.mouse.move(*way[0])
    await page.mouse.down()
    for x, y in way[1:]:
        await page.mouse.move(x, y, steps=6)
    await page.wait_for_timeout(500)


async def won(page, theme, level):
    """The Level Complete card, while the win still plays behind it."""
    await lib.open_game(page, player(theme, level), 'play', wait=2200)
    for word in lib.level_words(level):
        await lib.swipe(page, word)
    await page.wait_for_selector('#win-overlay:not([hidden])')
    await page.wait_for_timeout(1500)


async def gallery(page, theme):
    """The Gallery, with the pictures of the first themes."""
    await lib.open_game(page, player(theme, 60), 'themes', wait=1500)
    await page.click('#btn-gallery')
    await page.wait_for_timeout(3000)


async def pets(page, theme):
    """The Pets page, with most of them found."""
    data = player(theme, 60, pets=HEARTS, out=('rabbit',))
    for pet, hearts in HEARTS.items():
        data['pets']['have'][pet]['hearts'] = hearts
    await lib.open_game(page, data, 'pets', wait=2200)


async def menu(page, theme, out):
    """The main menu, with these pets on the game's name."""
    await lib.open_game(page, player(theme, 60, pets=HEARTS, out=out, perks=('secondPet', 'thirdPet')), 'menu', wait=2500)


# ---------------- the feature graphic ----------------

W, H = 1024, 500  # its size, and what the drawing is measured in
EDGE = 9  # how much of the cream paper shows round a window
CONSTELLATIONS = [  # small swipes on the blue paper, as on the icon's
    [(266, 66), (312, 104), (362, 80)], [(276, 196), (326, 168), (376, 206)], [(22, 66), (44, 28), (90, 40)], [(20, 236), (34, 290), (16, 344)],
    [(60, 476), (122, 460), (178, 484)], [(252, 464), (318, 485), (384, 462)], [(446, 40), (500, 26), (556, 44)], [(450, 462), (512, 476), (566, 452)],
    [(866, 44), (926, 26), (980, 46)], [(862, 454), (918, 476), (984, 460)],
]


def data_uri(picture):
    """A picture as an address that a page can show."""
    file = io.BytesIO()
    picture.convert('RGB').save(file, 'png')
    return 'data:image/png;base64,' + base64.b64encode(file.getvalue()).decode()


def rounded(x, y, w, h, r):
    """A rectangle with round corners, as a path."""
    return f'M{x + r} {y}H{x + w - r}A{r} {r} 0 0 1 {x + w} {y + r}V{y + h - r}A{r} {r} 0 0 1 {x + w - r} {y + h}H{x + r}A{r} {r} 0 0 1 {x} {y + h - r}V{y + r}A{r} {r} 0 0 1 {x + r} {y}Z'


def banner(screens, width=W, height=H, small=''):
    """The feature graphic as a page: like the icon, it's blue paper with windows cut out, onto the game's logo at
    night and onto three of its themes. In another shape there's more paper above and below. small: another line of
    text, under the others.
    """
    tall_as = W * height / width  # (how high the drawing is then)
    icon = (lib.REPO / 'icon.svg').read_text()
    defs = re.search(r'<defs>(.*)</defs>', icon, re.S).group(1)
    inside = icon[icon.index('</defs>') + 7:icon.index('<!-- the blue sheet')]  # (the night, the logo and the cream round it)
    size = 152  # of the logo's window
    lx, ly = 58, 100
    windows = [(426, 85, 154), (611, 44, 192), (834, 85, 154)]  # x, y and width
    tall = PHONE[1] / PHONE[0]
    holes, larger, pictures = '', '', ''
    for (x, y, w), screen in zip(windows, screens):
        h = round(w * tall)
        r = round(w * 0.12)
        holes += rounded(x, y, w, h, r)
        larger += rounded(x - EDGE, y - EDGE, w + 2 * EDGE, h + 2 * EDGE, r + EDGE)
        pictures += f'<image href="{data_uri(screen)}" x="{x - 2}" y="{y - 2}" width="{w + 4}" height="{h + 4}" preserveAspectRatio="none"/>'
    # a circle round the icon's middle, `r` px from there to its edge, as path data
    round_hole = lambda r: f'M{lx + size / 2 - r} {ly + size / 2}a{r} {r} 0 1 0 {2 * r} 0a{r} {r} 0 1 0 {-2 * r} 0Z'
    sheet = f'M-60 -60H{W + 60}V{H + 60}H-60Z'
    lines = ''.join('M' + 'L'.join(f'{x} {y}' for x, y in line) for line in CONSTELLATIONS)
    dots = ['', '', '']  # (small, middling and large ones, in turn)
    for i, line in enumerate(CONSTELLATIONS):
        for j, (x, y) in enumerate(line):
            dots[(i + 2 * j) % 3] += f'M{x} {y}h.1'
    return f'''<!doctype html><html lang="en"><head><style>
      body {{ margin: 0; width: {width}px; height: {height}px; overflow: hidden; background: #3b64d9 }}
      svg {{ display: block }}
      .name {{ font: 800 54px Inter, 'Nunito', 'Segoe UI', sans-serif; letter-spacing: -1.2px }}
      .line {{ font: 600 23px Inter, 'Nunito', 'Segoe UI', sans-serif }}
      .small {{ font: 600 18px Inter, 'Nunito', 'Segoe UI', sans-serif }}
    </style></head><body>
    <svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 {(H - tall_as) / 2} {W} {tall_as}">
      <defs>{defs}
        <linearGradient id="paper" x2="0" y2="1"><stop stop-color="#4f7efb"/><stop offset="1" stop-color="#274bb8"/></linearGradient>
        <filter id="cream-shadow" color-interpolation-filters="sRGB"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#01030a" flood-opacity=".55"/></filter>
        <filter id="paper-shadow" color-interpolation-filters="sRGB"><feDropShadow dx="0" dy="3" stdDeviation="3.2" flood-color="#0b1c52" flood-opacity=".42"/></filter>
        <filter id="text-shadow" color-interpolation-filters="sRGB"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#0b1c52" flood-opacity=".4"/></filter>
      </defs>
      {pictures}
      <path d="{sheet}{holes}{round_hole(size / 2)}" fill="#fff3dd" fill-rule="evenodd" filter="url(#cream-shadow)"/>
      <svg x="{lx}" y="{ly}" width="{size}" height="{size}" viewBox="86 86 340 340">{inside}</svg>
      <path d="{sheet}{larger}{round_hole(size / 2 + EDGE)}" fill="url(#paper)" fill-rule="evenodd" filter="url(#paper-shadow)"/>
      <g fill="none" stroke="#fff" stroke-linecap="round" opacity=".17">
        <path stroke-width="2" d="{lines}"/><path stroke-width="6" d="{dots[0]}"/><path stroke-width="8" d="{dots[1]}"/><path stroke-width="10" d="{dots[2]}"/>
      </g>
      <g filter="url(#text-shadow)">
        <text class="name" x="50" y="331" fill="#fff">Lettersphere</text>
        <text class="line" x="53" y="370" fill="#dfe8ff">Swipe the letters.</text>
        <text class="line" x="53" y="400" fill="#dfe8ff">Fill the crossword.</text>
        <text class="small" x="53" y="435" fill="#dfe8ff">{small}</text>
      </g>
    </svg></body></html>'''


async def taken(show, size, scale=1, app=None):
    """A picture of the game: `show` is given the page, and opens on it what the picture is of. (size, scale,
    app: as for lib.browser.)
    """
    async with lib.browser(size=size, scale=scale, app=app) as (page, problems):
        await show(page)
        picture = Image.open(io.BytesIO(await page.screenshot())).convert('RGB')  # (Google takes none that are see-through)
        if problems:
            print(problems)
    return picture


async def drawn(width=W, height=H, small=''):
    """The feature graphic, with fresh pictures of its levels, in this size."""
    screens = [await taken(lambda page: playing(page, *scene), PHONE, 2) for scene in GRAPHIC]

    async def show(page):
        """Put the drawing on the page."""
        await page.set_content(banner(screens, width, height, small))
        await page.wait_for_timeout(700)

    big = await taken(show, (width, height), 2)
    return big.resize((width, height), Image.LANCZOS)  # (drawn twice as large first: it comes out sharper)


async def make_graphic(out):
    """Make the feature graphic."""
    file = out / 'feature-graphic.png'
    (await drawn()).save(file, optimize=True)
    return [file]


async def make_screenshots(out):
    """Take the screenshots, as the Android app has the game."""
    files = []
    for i, (name, show) in enumerate(SCREENSHOTS, 1):
        files.append(out / f'screenshot-{i}-{name}.png')
        (await taken(show, (432, 768), 2.5, app='android')).save(files[-1], optimize=True)
    lib.sheet(files, out / 'sheet.png', columns=8, shrink=0.3)
    return files


async def main():
    """Make what was asked for."""
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument('what', nargs='?', choices=('all', 'graphic', 'screenshots'), default='all')
    args.add_argument('--out', default=lib.OUT + '/store', help='the folder for the pictures')
    args = args.parse_args()
    out = lib.folder(args.out)
    files = await make_graphic(out) if args.what != 'screenshots' else []
    files += await make_screenshots(out) if args.what != 'graphic' else []
    for file in files:
        print(f'{file}: {" x ".join(map(str, Image.open(file).size))}, {file.stat().st_size / 1024:.0f} KB')


if __name__ == '__main__':  # (tools/make-images.py uses some of it too)
    asyncio.run(main())
