#!/usr/bin/env python3
"""A short film of a theme, to show someone how it moves: its scene and then its win, or one of its
things from the Gallery.

    python3 tools/claude/film.py volcano                       two seconds of its scene, then its win
    python3 tools/claude/film.py volcano --out volcano.mp4     as a video (a .gif when nothing's said)
    python3 tools/claude/film.py reef --thing crab             one thing, for four seconds
    python3 tools/claude/film.py tavern --thing dice --tap     what it does when it's tapped
    python3 tools/claude/film.py reef --before 6 --seconds 6 --part 40%,50%,85%,70% --scale 4
                                                               six seconds of a part of its scene, close up, without
                                                               the win
    python3 tools/claude/film.py tavern --out hop.png --before 0 --fps 16 --part 0,660,200,870
                                                               every picture of a part of it, on one sheet

The last is for looking at a movement step by step: is it smooth, and does everything meet when it should? Each
picture says when it was, in ms (of the win, if there is one). --from leaves out what comes before that.
The page runs several times slower than life while its pictures are taken, so the film is smooth
however slow this computer is. (If it says it fell behind, ask for a bigger --slow.)
Needs what lib.py needs (Chromium only), and ffmpeg.
"""
import argparse, asyncio, pathlib, subprocess, tempfile, time
from PIL import Image, ImageDraw
import lib


def sheet(files, out, a):
    """All the pictures on one, each with its moment."""
    pictures = [Image.open(file).convert('RGB') for file in files]
    w, h = (n + 4 for n in pictures[0].size)
    whole = Image.new('RGB', (min(a.columns, len(pictures)) * w - 4, -(-len(pictures) // a.columns) * h - 4), '#ff00ff')
    draw = ImageDraw.Draw(whole)
    for n, picture in enumerate(pictures):
        x, y = n % a.columns * w, n // a.columns * h
        whole.paste(picture, (x, y))
        when = a.skip + (n / a.fps - (0 if a.thing else a.before)) * 1000
        draw.text((x + 4, y + 3), f'{when:.0f}', fill='white', stroke_width=2, stroke_fill='black')
    whole.save(out)
    print(f'{out}: {len(pictures)} pictures, {whole.width} x {whole.height}')


async def main(a):
    """Take the pictures one by one, and put them together."""
    w, h = lib.sizes(a.size or ('360x360' if a.thing else '412x883'))[0]
    part = lib.part(a.part, (w, h))
    first = round(a.skip / 1000 * a.fps)
    with tempfile.TemporaryDirectory() as folder:
        async with lib.browser(size=(w, h), scale=a.scale) as (page, problems):
            # (the page's timers wait as much longer as its animations take, and its clock goes as slowly:
            # what a script draws goes by that)
            await page.add_init_script(
                f'''const wait = window.setTimeout, now = performance.now.bind(performance), frame = window.requestAnimationFrame;
                window.setTimeout = (f, ms = 0, ...a) => wait(f, ms * {a.slow}, ...a);
                performance.now = () => now() / {a.slow};
                window.requestAnimationFrame = (f) => frame(() => f(performance.now()));'''
            )
            cdp = await page.context.new_cdp_session(page)
            await cdp.send('Animation.enable')
            if a.thing:
                await page.goto(lib.SITE + 'empty.html')
                await page.evaluate(
                    """async ([theme, id, w, h]) => {
                        document.head.insertAdjacentHTML('beforeend', `<link rel="stylesheet" href="/gallery/themes/${theme}.css">`);
                        const { items, paper } = await import(`/gallery/themes/${theme}.js`);
                        const item = items.find((i) => i.id === id);
                        document.body.style.cssText = `margin:0;height:${h}px;display:grid;place-items:center;overflow:hidden;background:${paper}`;
                        document.body.innerHTML = item.fills ? item.draw(w, h) : item.draw(Math.min(w, h) * 0.9);
                        window.__tap = () => item.win(document.body);
                    }""",
                    [a.theme, a.thing, w, h],
                )
            else:
                await lib.open_game(page, lib.save(a.theme), 'play', 1500 * a.slow)
                await lib.only_scene(page)
            await cdp.send('Animation.setPlaybackRate', {'playbackRate': 1 / a.slow})
            await page.wait_for_timeout(500)
            due = time.monotonic()
            late = 0
            for n in range(round(a.seconds * a.fps)):
                if not a.thing and n == round(a.before * a.fps):
                    await lib.play_win(page, a.theme)
                if a.tap and n == 0:
                    await page.evaluate('__tap()')
                due += a.slow / a.fps
                late = max(late, time.monotonic() - due)
                await asyncio.sleep(max(0, due - time.monotonic()))
                if n >= first:
                    await page.screenshot(path=f'{folder}/{n - first:04d}.png', clip=part)
            for problem in problems + ([f'fell {late:.1f} s behind: ask for a bigger --slow'] if late > a.slow / a.fps else []):
                print(problem)
        out = pathlib.Path(a.out or lib.folder(lib.OUT) / f'{a.theme}{"-" + a.thing if a.thing else ""}.gif')
        if out.suffix == '.png':
            return sheet(sorted(pathlib.Path(folder).iterdir()), out, a)
        colours = 'split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4'
        look = ['-vf', colours] if out.suffix == '.gif' else ['-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2', '-pix_fmt', 'yuv420p', '-crf', '20', '-movflags', '+faststart']
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(a.fps), '-i', f'{folder}/%04d.png', *look, str(out)], check=True)
        print(f'{out}: {out.stat().st_size / 1e6:.1f} MB')


options = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
options.add_argument('theme')
options.add_argument('--thing', help='one of its things (their ids: gallery.py things <theme>)')
options.add_argument('--tap', action='store_true', help='tap the thing first, if it does something then')
options.add_argument('--seconds', type=float, help='how long the film is (6.4, or 4 for a thing)')
options.add_argument('--before', type=float, default=2, help='seconds of the scene before its win')
options.add_argument('--size', help='the window, in CSS pixels (412x883, or 360x360 for a thing)')
options.add_argument('--scale', type=float, default=1, help='pixels to a CSS pixel')
options.add_argument('--fps', type=int, default=20, help='pictures a second')
options.add_argument('--slow', type=float, default=6, help='how many times slower than life the page runs')
options.add_argument('--part', metavar='X0,Y0,X1,Y1', help='only this part of the window, in CSS pixels or in %% of it')
options.add_argument('--from', dest='skip', type=float, default=0, metavar='MS', help='leave out the first so many ms')
options.add_argument('--columns', type=int, default=8, help='for a .png: pictures in a row')
options.add_argument('--out', help='the .gif or .mp4 to write, or a .png with every picture on it')
asked = options.parse_args()
asked.seconds = asked.seconds or (4 if asked.thing else asked.before + 4.4)
asyncio.run(main(asked))
