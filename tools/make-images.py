#!/usr/bin/env python3
"""Make every picture of the game's icon, the link-preview image and the install screenshots.

  python3 tools/make-images.py               all of them
  python3 tools/make-images.py icons         only the icons, and the link preview, which has the icon on it
  python3 tools/make-images.py screenshots   only the install screenshots

The icon has two drawings: icon.svg, and favicon.svg, a plainer one that's still clear when it's tiny. Run this
after a change to either. The pictures are never changed by hand.

Needs:  pip install playwright pillow && playwright install chromium
The game must be reachable for the screenshots; this script serves the repo
to Chromium through request interception, so no web server is needed.
"""
import argparse, asyncio, io, json, mimetypes, pathlib
from PIL import Image
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'img'
DESKTOP = ROOT / 'desktop' / 'src-tauri' / 'icons'
BASE = 'https://lettersphere.local/'
ROUND = ' rx="112"'  # what gives icon.svg its round corners
PLAIN_UP_TO = 48  # icons this small, in px, are made from favicon.svg


async def serve(route):
    """Answer the browser's requests from the repo's own files, so no web server is needed (404
    for anything that isn't a file).
    """
    path = route.request.url[len(BASE):].split('?')[0].split('#')[0] or 'index.html'
    f = ROOT / path
    if f.is_file():
        await route.fulfill(body=f.read_bytes(), content_type=mimetypes.guess_type(str(f))[0] or 'application/octet-stream')
    else:
        await route.fulfill(status=404, body='')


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


async def link_preview(page):
    """The 1200 x 630 picture that chats and social sites show with a link to the game, from
    tools/brand/og.html.
    """
    await page.set_viewport_size({'width': 1200, 'height': 630})
    await page.goto(BASE + 'tools/brand/og.html')
    await page.wait_for_timeout(300)
    png = await page.screenshot()
    Image.open(io.BytesIO(png)).convert('RGB').save(OUT / 'og-image.png', optimize=True)


async def screenshots(browser):
    """Two screenshots of a level in progress, a phone's and a laptop's, for the "Install app"
    sheet on Android and computers.
    """
    level = 20
    progress = json.dumps({level: {'found': [0, 3, 5], 'hinted': [], 'bonus': ['tie'], 'hints': 0, 'freeHints': 0, 'elapsedMs': 21000}})
    for name, w, h, dpr in (('screenshot-narrow', 390, 844, 2), ('screenshot-wide', 1280, 720, 1)):
        ctx = await browser.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dpr)
        await ctx.route(BASE + '**', serve)
        await ctx.add_init_script(f'''localStorage.setItem('lettersphere:currentLevel', '{level}');
          localStorage.setItem('lettersphere:progress', {json.dumps(progress)});''')
        page = await ctx.new_page()
        await page.goto(BASE + 'index.html#/play')
        await page.wait_for_timeout(1200)
        (OUT / f'{name}.png').write_bytes(await page.screenshot())
        await ctx.close()


async def main():
    """Make what was asked for, and print each file's size at the end."""
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument('what', nargs='?', choices=('all', 'icons', 'screenshots'), default='all')
    what = args.parse_args().what
    OUT.mkdir(exist_ok=True)
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        if what != 'screenshots':
            ctx = await browser.new_context()
            await ctx.route(BASE + '**', serve)
            page = await ctx.new_page()
            await icons(page)
            await link_preview(page)
            await ctx.close()
        if what != 'icons':
            await screenshots(browser)
        await browser.close()
    for f in sorted([*OUT.iterdir(), *DESKTOP.iterdir(), ROOT / 'favicon.ico']):
        im = Image.open(f)
        sizes = ', '.join(str(s[0] * (s[2] if len(s) > 2 else 1)) for s in sorted(im.info['sizes'])) if 'sizes' in im.info else f'{im.width} x {im.height}'
        print(f'{f.relative_to(ROOT)}: {sizes}, {f.stat().st_size / 1024:.1f} KB')


asyncio.run(main())
