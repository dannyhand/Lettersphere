#!/usr/bin/env python3
"""The game's icon as players see it, on one picture: drawn by three browser engines, cut to the shapes phones
use, at its smallest, in the Android app, and in the tab of real browser windows.

    python3 tools/claude/icon.py

For after a change to icon.svg or favicon.svg: first run `python3 tools/make-images.py icons`. It also checks that
the pictures were made from the drawings as they are now, that every icon the pages, the manifest and the service
worker ask for is there (and the link preview, and the install window's screenshots), and that the release's step for the Android icon still works (it runs that step's own code,
from .github/workflows/release.yml, on a pretend project). Prints a ✓ or ✗ each, and where the picture is.

The real windows need Xvfb and ffmpeg, and are left out without them. Needs what lib.py needs.
"""
import argparse, asyncio, base64, http.server, io, json, os, pathlib, re, shutil, subprocess, sys, tempfile, textwrap, threading
from PIL import Image, ImageChops, ImageDraw, ImageStat
from playwright.async_api import async_playwright
import lib

DRAWINGS = ('icon.svg', 'favicon.svg')
IMG = lib.REPO / 'img'
HIGH = 320  # how high each row is
LIGHT, DARK = '#ffffff', '#202124'  # a browser's tabs


def apart(a, b):
    """How different two pictures are, 0 to 255. They're put on black, and made small, so that the finest edges don't count."""
    a, b = (Image.alpha_composite(Image.new('RGBA', i.size, '#000000'), i.convert('RGBA')).convert('RGB').resize((40, 40), Image.BOX) for i in (a, b))
    return max(ImageStat.Stat(ImageChops.difference(a, b)).mean)


def row(pictures, back='#dfe4ec'):
    """Pictures side by side, HIGH px high in all."""
    strip = Image.new('RGB', (sum(i.width + 16 for i in pictures) + 16, HIGH), back)
    x = 16
    for i in pictures:
        strip.paste(i, (x, (HIGH - i.height) // 2), i if i.mode == 'RGBA' else None)
        x += i.width + 16
    return strip


async def drawn(page, svg, size, back=None):
    """A drawing as this page's browser draws it, `size` px a side: on the colour `back`, or see-through without
    one (which Firefox can't).
    """
    await page.set_viewport_size(dict(width=size, height=size))
    data = base64.b64encode(svg.encode()).decode()
    await page.set_content(
        f'<body style="margin:0;background:{back or "none"}"><img style="display:block;width:{size}px;height:{size}px" src="data:image/svg+xml;base64,{data}">')
    await page.wait_for_timeout(300)
    return Image.open(io.BytesIO(await page.screenshot(omit_background=not back)))


async def engines(p, check):
    """Both drawings in each engine, and how far that is from Chromium's."""
    pictures, first = [], {}
    for engine in ('chromium', 'firefox', 'webkit'):
        b = await getattr(p, engine).launch()
        page = await b.new_page()
        for name in DRAWINGS:
            picture = await drawn(page, (lib.REPO / name).read_text(), 280, '#888888')
            pictures.append(picture)
            far = apart(first.setdefault(name, picture), picture)
            if engine != 'chromium':
                check(f'{engine} draws {name} like Chromium', far < 3, f'{far:.1f} apart, of 255')
        await b.close()
    return row(pictures, '#888888')


async def up_to_date(p, check):
    """Were the pictures made from the drawings as they are now?"""
    b = await p.chromium.launch()
    page = await b.new_page()
    detailed, plain = ((lib.REPO / name).read_text() for name in DRAWINGS)
    square = detailed.replace(' rx="112"', '')
    for svg, file in ((detailed, 'icon-192.png'), (square, 'icon-maskable-192.png'), (plain, 'favicon-32.png')):
        made = Image.open(IMG / file)
        far = apart(await drawn(page, svg, made.width), made)
        check(f'img/{file} is made from the drawing as it is now', far < 1.5, f'{far:.1f} apart: run python3 tools/make-images.py icons')
    await b.close()


def asked_for(check):
    """Every icon that the pages, the manifest and the service worker name: is it there, and do the two last agree?
    And the website's pictures of the game: are they there, as large as it's said?
    """
    pages = [lib.REPO / 'index.html', *lib.REPO.glob('*/index.html'), lib.REPO / 'solutions' / 'words.html']
    missing = [f'{page.relative_to(lib.REPO)}: {link}' for page in pages
               for link in re.findall(r'<link rel="(?:apple-touch-)?icon" href="([^"]+)"', page.read_text())
               if not (page.parent / link).is_file()]
    manifest = json.loads((lib.REPO / 'manifest.webmanifest').read_text())
    icons = [i['src'] for i in manifest['icons']]
    missing += [f'manifest.webmanifest: {src}' for src in icons if not (lib.REPO / src.split('?')[0]).is_file()]
    check('every icon that a page or the manifest names is there', not missing, ', '.join(missing))
    worker = (lib.REPO / 'sw.js').read_text()
    unsaved = [src for src in icons if f"'{src}'" not in worker]
    check("sw.js saves the manifest's icons, with the same number after the ?", not unsaved, ', '.join(unsaved))

    def size(file):
        """How large a picture is, as the manifest writes it ('' if it isn't there)."""
        return 'x'.join(map(str, Image.open(lib.REPO / file).size)) if (lib.REPO / file).is_file() else ''

    wrong = [f"{s['src']} is {size(s['src']) or 'not there'}" for s in manifest['screenshots'] if size(s['src']) != s['sizes']]
    check("the install window's screenshots are there, as large as the manifest says", not wrong, ', '.join(wrong))
    preview = {file for page in pages for file in re.findall(r'<meta property="og:image" content="https://lettersphere\.net/([^"]+)"', page.read_text())}
    gone = [f'{file}: {size(file) or "not there"}' for file in preview if size(file) != '1200x630']
    check('the picture for link previews is there, 1200 x 630', bool(preview) and not gone, ', '.join(gone) or 'no page names one')


def cut(picture, shape, size=200):
    """A picture cut to a shape: 'circle', or how round its corners are (0 to .5)."""
    mask = Image.new('L', (size * 4, size * 4))
    box = (0, 0, size * 4 - 1, size * 4 - 1)
    if shape == 'circle':
        ImageDraw.Draw(mask).ellipse(box, fill=255)
    else:
        ImageDraw.Draw(mask).rounded_rectangle(box, int(size * 4 * shape), fill=255)
    picture = picture.convert('RGBA').resize((size, size), Image.LANCZOS)
    picture.putalpha(mask.resize((size, size), Image.LANCZOS))
    return picture


def phones():
    """The website's icon as phones cut it: round, rounded, an iPhone's, and round at the size of one on a phone."""
    phone, apple = Image.open(IMG / 'icon-maskable-512.png'), Image.open(IMG / 'apple-touch-icon.png')
    return row([cut(phone, 'circle'), cut(phone, 0.3), cut(apple, 0.224), cut(phone, 'circle', 60), cut(phone, 0.3, 60), cut(phone, 'circle', 36)])


def android(check):
    """The Android app's icon as launchers show it, still and while it moves, and the splash screen: from the release's own step."""
    release = (lib.REPO / '.github' / 'workflows' / 'release.yml').read_text()
    code = textwrap.dedent(re.search(r"- name: Generate app icons\n.*?python3 - <<'EOF'\n(.*?)\n +EOF\n", release, re.S).group(1))
    with tempfile.TemporaryDirectory(prefix='lettersphere-icon-') as temporary:
        project = pathlib.Path(temporary)
        res = project / 'cap-build' / 'android' / 'app' / 'src' / 'main' / 'res'
        shutil.copytree(IMG, project / 'img')
        for name in ('drawable/splash', 'drawable-port-xhdpi/splash', 'mipmap-xhdpi/ic_launcher', 'mipmap-xhdpi/ic_launcher_foreground'):
            (res / name).parent.mkdir(parents=True, exist_ok=True)
            Image.new('RGB', (8, 8), '#ffffff').save(res / f'{name}.png')  # (stand-ins for Capacitor's own)
        done = subprocess.run([sys.executable, '-c', code], cwd=res, capture_output=True, text=True)
        check("the release's step for the Android icon works", done.returncode == 0, done.stderr[-400:])
        if done.returncode:
            return None
        left = [str(file.relative_to(res)) for file in res.rglob('*.png')]
        check("Capacitor's own pictures are gone", not left, ', '.join(left))
        canvas, icon, largest = (Image.open(res / f'{name}.webp').convert('RGBA') for name in (
            'mipmap-xxxhdpi/ic_launcher_foreground', 'drawable-xhdpi/splash_icon', 'drawable-xxxhdpi/splash_icon'))
        back = re.search(r'<color android:color="(#\w+)"/>', (res / 'drawable' / 'splash.xml').read_text())[1]
    check('the Android icon fills its whole canvas', canvas.getchannel('A').getextrema() == (255, 255), 'parts of it are see-through')
    ours = Image.open(IMG / 'icon-512.png').convert('RGBA')  # (as large as the largest one in the app)
    same = all(ImageChops.difference(*(Image.alpha_composite(Image.new('RGBA', i.size, on), i) for i in (ours, largest))).getbbox(alpha_only=False) is None
               for on in ('#000000', '#ffffff'))
    check('its pictures lose nothing: the largest is img/icon-512.png, dot for dot', same, 'some dots are different')

    def splash(width, height):
        """The splash screen of a phone this large (in dots, 2 to a dp), as Android puts it together."""
        screen = Image.new('RGB', (width, height), back)
        screen.paste(icon, ((width - icon.width) // 2, (height - icon.height) // 2), icon)
        return screen

    def seen(dx=0, dy=0):
        """The 72 of its 108dp that are seen, moved this far."""
        return canvas.crop((72 + dx, 72 + dy, 360 + dx, 360 + dy))

    return row([cut(seen(), 'circle'), cut(seen(), 0.3), cut(seen(60, 60), 'circle'), cut(seen(-60, -60), 0.3),
                splash(720, 1280).resize((162, 288), Image.LANCZOS), splash(1280, 720).resize((288, 162), Image.LANCZOS)])


def smallest():
    """favicon.ico dot by dot, on a light and a dark tab, and what Windows shows, at its real size."""
    pictures = []
    for size in (16, 32, 48):
        ico = Image.open(lib.REPO / 'favicon.ico')
        ico.size = (size, size)
        big = ico.convert('RGBA').resize((192, 192), Image.NEAREST)
        for back in (LIGHT, DARK):
            tab = Image.new('RGB', (208, 208), back)
            tab.paste(big, (8, 8), big)
            pictures.append(tab)
    for size in (16, 24, 32, 48, 64):
        ico = Image.open(lib.REPO / 'desktop' / 'src-tauri' / 'icons' / 'icon.ico')
        ico.size = (size, size)
        pictures.append(ico.convert('RGBA'))
    return row(pictures)


class Listening(http.server.BaseHTTPRequestHandler):
    """Serves a page with nothing but the game's icons, and remembers which were asked for."""

    asked = []

    def do_GET(self):
        """Answer with the page, or an icon."""
        name = self.path.split('?')[0].lstrip('/')
        file = lib.REPO / name
        self.send_response(200 if not name or file.is_file() else 404)
        if name:
            self.asked.append(name)
            self.send_header('Content-Type', 'image/svg+xml' if name.endswith('.svg') else 'image/png' if name.endswith('.png') else 'image/x-icon')
            body = file.read_bytes() if file.is_file() else b''
        else:
            links = ''.join(re.findall(r'<link rel="(?:apple-touch-)?icon"[^>]*>', (lib.REPO / 'index.html').read_text()))
            self.send_header('Content-Type', 'text/html')
            body = f'<!doctype html><html lang="en"><head><title>Lettersphere</title>{links}</head><body></body></html>'.encode()
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        """Print nothing."""


async def windows(p, check):
    """The top of a real window with the game's icon in its tab, in Chromium and Firefox."""
    if not (shutil.which('Xvfb') and shutil.which('ffmpeg')):
        print('No Xvfb or no ffmpeg here, so no real windows.')
        return None
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Listening)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    says, tells = os.pipe()
    screen = subprocess.Popen(['Xvfb', '-displayfd', str(tells), '-screen', '0', '1200x760x24'], pass_fds=[tells], stderr=subprocess.DEVNULL)
    display = ':' + os.read(says, 9).decode().strip()
    pictures = []
    try:
        for engine in ('chromium', 'firefox'):
            Listening.asked.clear()
            b = await getattr(p, engine).launch(
                headless=False, env={**os.environ, 'DISPLAY': display}, args=['--window-position=0,0'] if engine == 'chromium' else [])
            page = await b.new_page()
            await page.goto(f'http://127.0.0.1:{server.server_port}/')
            await page.wait_for_timeout(2500)
            shot = subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 'x11grab', '-video_size', '1200x760', '-i', display, '-frames:v', '1',
                                   '-f', 'image2pipe', '-c:v', 'png', '-'], capture_output=True, check=True).stdout
            await b.close()
            pictures.append(Image.open(io.BytesIO(shot)).convert('RGB').crop((0, 0, 260, 100)).resize((780, 300), Image.NEAREST))
            check(f'{engine} puts favicon.svg in the tab', 'favicon.svg' in Listening.asked, ', '.join(Listening.asked) or 'it asked for no icon')
    finally:
        screen.terminate()
        server.shutdown()
    return row(pictures)


async def main():
    """Make every check, and put the icon on one sheet: as each browser engine draws it, as phones cut it, at its
    smallest, in the Android app, and in the tabs of real windows.
    """
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument('--out', default=lib.OUT, help='the folder for the picture')
    out = lib.folder(args.parse_args().out)
    check = lib.Checks()
    asked_for(check)
    async with async_playwright() as p:
        await up_to_date(p, check)
        rows = [await engines(p, check), phones(), smallest(), android(check), await windows(p, check)]
    parts = []
    for i, strip in enumerate(filter(None, rows)):
        parts.append(io.BytesIO())
        strip.save(parts[i], 'png')
    print('Now look at', lib.sheet(parts, out / 'icon.png', columns=1))
    check.end()


asyncio.run(main())
