#!/usr/bin/env python3
"""Make every picture of the game's icon, and the website's own pictures of the game: the one that chats and social
sites show with a link to it, and the screenshots in the window that offers to install it.

  python3 tools/make-images.py               all of them
  python3 tools/make-images.py icons         only the icons
  python3 tools/make-images.py website       only the website's pictures

The icon has two drawings: icon.svg, and favicon.svg, a plainer one that's still clear when it's tiny. Run this
after a change to either, or when the themes in the website's pictures have changed. The pictures are never changed
by hand.

Needs:  pip install playwright pillow && playwright install chromium
No web server is needed: the browser's requests are answered from the repo's own files (tools/claude/lib.py).
"""
import argparse, asyncio, io, pathlib, sys
from PIL import Image
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools' / 'claude'))
import store  # (the levels in the pictures, and the drawing round them: Google Play's are made with those too)

OUT = ROOT / 'img'
WEBSITE = OUT / 'website'  # (the apps are made without this folder)
DESKTOP = ROOT / 'desktop' / 'src-tauri' / 'icons'
ROUND = ' rx="112"'  # what gives icon.svg its round corners
PLAIN_UP_TO = 48  # icons this small, in px, are made from favicon.svg

# The install window's screenshots, for phones and for computers. manifest.webmanifest lists them, with their sizes;
# how-to-play/ and index.html have the first one as well.
PHONE = {
    'phone-lantern': lambda page: store.playing(page, *store.LANTERN),
    'phone-cosmos': lambda page: store.won(page, 'cosmos', 46),
    'phone-seaside': lambda page: store.playing(page, *store.SEASIDE),
    'phone-pets': lambda page: store.pets(page, 'meadow'),
}
COMPUTER = {
    'wide-blossom': lambda page: store.playing(page, *store.BLOSSOM),
    'wide-lantern': lambda page: store.playing(page, *store.LANTERN),
    'wide-seaside': lambda page: store.playing(page, *store.SEASIDE),
    'wide-aurora': lambda page: store.playing(page, *store.AURORA),
}


async def picture(page, svg, size, margin=0, shadow=''):
    """A drawing as a picture `size` px a side, see-through where the drawing is; with a margin
    round it, and a CSS shadow, if there are any.
    """
    await page.set_viewport_size({'width': size, 'height': size})
    await page.set_content(
        f'<style>body {{ margin: {margin}px }} svg {{ display: block; width: {size - 2 * margin}px; height: {size - 2 * margin}px; filter: {shadow or "none"} }}</style>{svg}'
    )
    return Image.open(io.BytesIO(await page.screenshot(omit_background=True))).convert('RGBA')


async def icons(page):
    """The icon in every size: for the website and phones (img/), for browser tabs
    (favicon.ico and img/favicon-32.png), and for the desktop apps (desktop/src-tauri/icons/).
    """
    detailed, plain = ((ROOT / f).read_text() for f in ('icon.svg', 'favicon.svg'))
    square = detailed.replace(ROUND, '')  # phones cut a shape of their own from it, so it fills the whole square
    if square == detailed:
        raise SystemExit(f"icon.svg has no{ROUND} any more, so its corners can't be made square")

    def drawing(size):
        """The drawing that's clearest at this size."""
        return plain if size <= PLAIN_UP_TO else detailed

    # the website, phones, and the Android app (.github/workflows/release.yml)
    for size in (192, 512):
        (await picture(page, detailed, size)).save(OUT / f'icon-{size}.png', optimize=True)
        (await picture(page, square, size)).convert('RGB').save(OUT / f'icon-maskable-{size}.png', optimize=True)
    (await picture(page, square, 180)).convert('RGB').save(OUT / 'apple-touch-icon.png', optimize=True)

    # a browser's tab
    tab = {size: await picture(page, plain, size) for size in (16, 32, 48)}
    tab[32].save(OUT / 'favicon-32.png', optimize=True)
    save_ico(tab, ROOT / 'favicon.ico')

    # Linux, and Windows
    for name, size in (('32x32', 32), ('128x128', 128), ('128x128@2x', 256), ('icon', 512)):
        (await picture(page, drawing(size), size)).save(DESKTOP / f'{name}.png', optimize=True)
    save_ico({size: await picture(page, drawing(size), size) for size in (16, 24, 32, 48, 64, 256)}, DESKTOP / 'icon.ico')

    # A Mac's icons have a margin and a shadow of their own: without them this one would
    # be larger than the others in the Dock.
    mac = [
        await picture(page, drawing(size), size, round(size * 100 / 1024), f'drop-shadow(0 {size / 85:.2f}px {size / 73:.2f}px rgb(0 0 0 / .3))')
        for size in (1024, 512, 256, 128, 64, 32)
    ]
    mac[0].save(DESKTOP / 'icon.icns', append_images=mac[1:])


def save_ico(pictures, file):
    """An .ico file with all of these pictures in it ({size: picture})."""
    largest = pictures[max(pictures)]
    largest.save(file, sizes=[(size, size) for size in pictures], append_images=list(pictures.values()))


def save_jpeg(picture, name):
    """Save one of the website's pictures. (As a JPEG: a PNG of a theme is four times as large, and WhatsApp shows no
    link preview of more than 600 KB.)
    """
    picture.save(WEBSITE / f'{name}.jpg', quality=88, subsampling=0, optimize=True, progressive=True)


async def website():
    """The 1200 x 630 link preview, and the install window's screenshots."""
    WEBSITE.mkdir(exist_ok=True)
    save_jpeg(await store.drawn(1200, 630, 'Free · 2,000 levels · Daily Puzzle'), 'link-preview')
    for shots, size, scale in ((PHONE, store.PHONE, 2), (COMPUTER, (1280, 720), 1.5)):
        for name, show in shots.items():
            save_jpeg(await store.taken(show, size, scale), name)


async def main():
    """Make what was asked for, and print each file's size at the end."""
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument('what', nargs='?', choices=('all', 'icons', 'website'), default='all')
    what = args.parse_args().what
    if what != 'website':
        async with async_playwright() as p:
            browser = await p.chromium.launch()
            await icons(await browser.new_page())
            await browser.close()
    if what != 'icons':
        await website()
    for f in sorted([*OUT.glob('*.png'), *WEBSITE.iterdir(), *DESKTOP.iterdir(), ROOT / 'favicon.ico']):
        im = Image.open(f)
        sizes = ', '.join(str(s[0] * (s[2] if len(s) > 2 else 1)) for s in sorted(im.info['sizes'])) if 'sizes' in im.info else f'{im.width} x {im.height}'
        print(f'{f.relative_to(ROOT)}: {sizes}, {f.stat().st_size / 1024:.1f} KB')


asyncio.run(main())
