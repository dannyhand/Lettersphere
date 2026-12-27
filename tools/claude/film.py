#!/usr/bin/env python3
"""A short film of a theme, to show someone how it moves: its scene and then its win, or one of its
things from the Gallery.

    python3 tools/claude/film.py volcano                       two seconds of its scene, then its win
    python3 tools/claude/film.py volcano --out volcano.mp4     as a video (a .gif when nothing's said)
    python3 tools/claude/film.py reef --thing crab             one thing, for four seconds

The page runs several times slower than life while its pictures are taken, so the film is smooth
however slow this computer is. (If it says it fell behind, ask for a bigger --slow.)
Needs what lib.py needs (Chromium only), and ffmpeg.
"""
import argparse, asyncio, pathlib, subprocess, tempfile, time
import lib


async def main(a):
    """Take the pictures one by one, and put them together."""
    w, h = lib.sizes(a.size or ('360x360' if a.thing else '412x883'))[0]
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
                due += a.slow / a.fps
                late = max(late, time.monotonic() - due)
                await asyncio.sleep(max(0, due - time.monotonic()))
                await page.screenshot(path=f'{folder}/{n:04d}.png')
            for problem in problems + ([f'fell {late:.1f} s behind: ask for a bigger --slow'] if late > a.slow / a.fps else []):
                print(problem)
        out = pathlib.Path(a.out or lib.folder(lib.OUT) / f'{a.theme}{"-" + a.thing if a.thing else ""}.gif')
        colours = 'split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4'
        look = ['-vf', colours] if out.suffix == '.gif' else ['-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2', '-pix_fmt', 'yuv420p', '-crf', '20', '-movflags', '+faststart']
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(a.fps), '-i', f'{folder}/%04d.png', *look, str(out)], check=True)
        print(f'{out}: {out.stat().st_size / 1e6:.1f} MB')


options = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
options.add_argument('theme')
options.add_argument('--thing', help='one of its things (their ids: gallery.py things <theme>)')
options.add_argument('--seconds', type=float, help='how long the film is (6.4, or 4 for a thing)')
options.add_argument('--before', type=float, default=2, help='seconds of the scene before its win')
options.add_argument('--size', help='the window, in CSS pixels (412x883, or 360x360 for a thing)')
options.add_argument('--scale', type=float, default=1, help='pixels to a CSS pixel')
options.add_argument('--fps', type=int, default=20, help='pictures a second')
options.add_argument('--slow', type=float, default=6, help='how many times slower than life the page runs')
options.add_argument('--out', help='the .gif or .mp4 to write')
asked = options.parse_args()
asked.seconds = asked.seconds or (4 if asked.thing else asked.before + 4.4)
asyncio.run(main(asked))
