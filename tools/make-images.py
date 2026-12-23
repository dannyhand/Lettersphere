#!/usr/bin/env python3
"""Render the PWA icons, favicons, link-preview image and install screenshots.

Needs:  pip install playwright pillow && playwright install chromium
Run from anywhere:  python3 tools/make-images.py
The game must be reachable for the screenshots; this script serves the repo
to Chromium through request interception, so no web server is needed.
"""
import asyncio, io, json, mimetypes, pathlib
from PIL import Image
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
BRAND = ROOT / 'tools' / 'brand'
OUT = ROOT / 'img'
BASE = 'https://lettersphere.local/'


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


async def svg_png(page, svg, size, transparent):
    """One of the brand SVGs (tools/brand/) as a square PNG, `size` pixels a side; `transparent`
    leaves the background clear (for the rounded icon).
    """
    await page.set_viewport_size({'width': size, 'height': size})
    await page.goto(BASE + f'tools/brand/{svg}')
    return await page.screenshot(omit_background=transparent)


async def main():
    """Make every image: the app icons and favicons from the brand SVGs, the 1200 x 630 link
    preview from og.html, and two screenshots of a level in progress for the install sheet.
    Prints each file's size at the end.
    """
    OUT.mkdir(exist_ok=True)
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        ctx = await browser.new_context()
        await ctx.route(BASE + '**', serve)
        page = await ctx.new_page()

        # app icons
        for size in (192, 512):
            (OUT / f'icon-{size}.png').write_bytes(await svg_png(page, 'icon-rounded.svg', size, True))
            (OUT / f'icon-maskable-{size}.png').write_bytes(await svg_png(page, 'icon-fullbleed.svg', size, False))
        (OUT / 'apple-touch-icon.png').write_bytes(await svg_png(page, 'icon-fullbleed.svg', 180, False))
        fav = Image.open(io.BytesIO(await svg_png(page, 'icon-rounded.svg', 256, True)))
        fav.resize((32, 32), Image.LANCZOS).save(OUT / 'favicon-32.png')
        fav.save(ROOT / 'favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)])

        # 1200x630 link preview
        await page.set_viewport_size({'width': 1200, 'height': 630})
        await page.goto(BASE + 'tools/brand/og.html')
        await page.wait_for_timeout(300)
        png = await page.screenshot()
        Image.open(io.BytesIO(png)).convert('RGB').save(OUT / 'og-image.png', optimize=True)

        # install screenshots (shown in the "Install app" sheet on Android/desktop)
        level = 20
        await page.goto(BASE + 'index.html#/menu')
        await page.evaluate(f'''() => {{
            localStorage.clear();
            localStorage.setItem('lettersphere:currentLevel', '{level}');
            localStorage.setItem('lettersphere:progress', JSON.stringify({{ '{level}': {{ found: [0, 3, 5], hinted: [], bonus: ['tie'], hints: 0, freeHints: 0, elapsedMs: 21000 }} }}));
        }}''')
        for name, w, h, dpr in (('screenshot-narrow', 390, 844, 2), ('screenshot-wide', 1280, 720, 1)):
            c2 = await browser.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dpr)
            await c2.route(BASE + '**', serve)
            await c2.add_init_script(f'''localStorage.setItem('lettersphere:currentLevel','{level}');
              localStorage.setItem('lettersphere:progress', JSON.stringify({{'{level}': {{found:[0,3,5],hinted:[],bonus:['tie'],hints:0,freeHints:0,elapsedMs:21000}}}}));''')
            pg = await c2.new_page()
            await pg.goto(BASE + 'index.html#/play')
            await pg.wait_for_timeout(1200)
            (OUT / f'{name}.png').write_bytes(await pg.screenshot())
            await c2.close()
        await browser.close()
    for f in sorted(OUT.iterdir()):
        print(f.name, Image.open(f).size, f.stat().st_size // 1024, 'KB')


asyncio.run(main())
