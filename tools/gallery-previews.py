#!/usr/bin/env python3
"""Render the pictures on the Gallery's first page: gallery/themes/<id>.webp, one for each theme.

    python3 tools/gallery-previews.py              every theme in gallery/themes/
    python3 tools/gallery-previews.py mint coral   only these

Each is the theme's own whole background (what its <id>.js and <id>.css draw), 640 x 480, a
moment after it starts moving. Run it after adding a theme to the Gallery or changing the art of
one. Needs: pip install playwright pillow && playwright install chromium
"""
import asyncio, io, mimetypes, pathlib, sys
from PIL import Image
from playwright.async_api import async_playwright

THEMES = pathlib.Path(__file__).resolve().parent.parent / 'gallery/themes'
SITE = 'https://gallery.local/'
SIZE = (640, 480)


async def serve(route):
    """Answer the browser's requests from gallery/themes/, so no web server is needed (404 for
    anything that isn't a file there).
    """
    name = route.request.url[len(SITE):].split('?')[0]
    file = THEMES / name
    if not name:
        await route.fulfill(body='<!doctype html><style>body{margin:0}</style>', content_type='text/html')
    elif file.is_file():
        kind = mimetypes.guess_type(name)[0] or 'text/plain'
        await route.fulfill(body=file.read_bytes(), content_type=kind)
    else:
        await route.fulfill(status=404, body='')


async def main(ids):
    """Draw each theme's background on an empty page, twice as big as the picture will be, and
    save it shrunk.
    """
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        for theme in ids:
            page = await browser.new_page(viewport=dict(width=SIZE[0], height=SIZE[1]), device_scale_factor=2)
            page.on('pageerror', lambda e: print(f'  {e}'))
            await page.route(SITE + '**', serve)
            await page.goto(SITE)
            await page.add_style_tag(url=f'{SITE}{theme}.css')
            scripted = await page.evaluate(
                """async ([theme, w, h]) => {
                    const { background, begin } = await import(`/${theme}.js`);
                    document.body.innerHTML = background(w, h);
                    begin?.(document.body); // (what a script moves in it, in the few that have some)
                    return !!begin;
                }""",
                [theme, *SIZE],
            )
            await page.wait_for_timeout(5000 if scripted else 700)  # (time for that to show)
            # (Castle and Treasure paint themselves, which takes a moment)
            await page.wait_for_function('(id) => !document.querySelector(`${id}-view:not(.${id}-on)`)', arg=theme)
            await page.wait_for_timeout(500)
            shot = Image.open(io.BytesIO(await page.screenshot())).convert('RGB').resize(SIZE, Image.LANCZOS)
            out = THEMES / f'{theme}.webp'
            shot.save(out, quality=82, method=6)
            print(f'{out.name}: {out.stat().st_size / 1024:.0f} KB')
            await page.close()
        await browser.close()


asyncio.run(main(sys.argv[1:] or sorted(f.stem for f in THEMES.glob('*.js'))))
