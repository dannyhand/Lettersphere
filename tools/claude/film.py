#!/usr/bin/env python3
"""A short film of a theme, to show someone how it moves: its scene and then its win, one of its
things from the Gallery, or a pet doing its tricks there.

    python3 tools/claude/film.py volcano                       two seconds of its scene, then its win
    python3 tools/claude/film.py volcano --out volcano.mp4     as a video (a .gif when nothing's said)
    python3 tools/claude/film.py reef --thing crab             one thing, for four seconds
    python3 tools/claude/film.py tavern --thing dice --tap     what it does when it's tapped
    python3 tools/claude/film.py reef --before 6 --seconds 6 --part 40%,50%,85%,70% --scale 4
                                                               six seconds of a part of its scene, close up, without
                                                               the win
    python3 tools/claude/film.py meadow --pet goat             a pet: the tricks it learns, and its ride
    python3 tools/claude/film.py meadow --pet goat --moves bleat,words,ride --wear otter
    python3 tools/claude/film.py meadow --pet goat --level 57  on that level's crossword, as small as it is there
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

GAP = 0.45  # seconds between a pet's moves

# A pet on a row of letters that say its name, over the theme's scene, ready to go (START). Gives how
# long all of its moves take, in ms.
STAGE = """async ({ id, moves, wear, word, w, h, gap }) => {
  const { Pet, petFoot, tricksOf } = await import('/js/pet-show.js');
  const { Pets } = await import('/js/pets.js');
  const clothes = wear ? { hat: wear, eyes: wear, scarf: wear } : {};
  const pet = new Pet(id, { word: () => word, tricks: 3, ride: id, ...clothes });
  const list = moves || [...tricksOf(id).slice(4), 'ride'];
  const name = [...Pets.name(id)];
  const size = Math.min(w, h) * 0.38;
  const floor = h * 0.68; // (where it stands)
  const stage = document.createElement('div');
  stage.style.cssText = `position:fixed;inset:0;z-index:9;--cell:${Math.min(size * 0.36, (w * 0.86) / name.length)}px`;
  stage.innerHTML = `<div style="position:absolute;inset:${floor}px 0 auto;display:flex;justify-content:center;gap:4px">${name.map((c) => `<div class="cell filled">${c}</div>`).join('')}</div>`;
  pet.el.style.cssText += `;position:absolute;left:${(w - size) / 2}px;top:${floor - size * petFoot(id) + 2}px;width:${size}px;height:${size}px`;
  pet.el.classList.add('live');
  stage.append(pet.el);
  document.body.append(stage);
  let at = gap;
  const plan = list.map((name) => {
    const when = at;
    at += pet.find(name).ms + gap;
    return [when, name];
  });
  window.startMoves = () => { for (const [when, name] of plan) setTimeout(() => pet.play(name), when); };
  return at;
}"""


# The same for a pet on the crossword of the level that's open: on the word with the most room for it.
ON_LEVEL = """async ({ id, moves, wear, word, gap }) => {
  const { __peek } = await import('/js/pet-places.js');
  const { tricksOf } = await import('/js/pet-show.js');
  const [it] = __peek('onBoard');
  /** How much room there is on a square: a letter on each side of it, and nothing above those. */
  const room = ({ floor, roomy }) => floor.left + floor.right + roomy * 0.5;
  it.spot = __peek('choose')(1).list.sort((a, b) => room(b) - room(a))[0];
  __peek('stand')(it);
  __peek('faceIn')(it);
  clearTimeout(__peek('hopTimer')); // (it stays there, and does only what it's asked to)
  it.pet.stop();
  it.pet.dress({ ...it.pet.look, word: () => word, tricks: 3, ride: id, ...(wear ? { hat: wear, eyes: wear, scarf: wear } : {}) });
  it.pet.el.classList.add('live');
  let at = gap;
  const plan = (moves || [...tricksOf(id).slice(4), 'ride']).map((name) => {
    const when = at;
    at += it.pet.find(name).ms + gap;
    return [when, name];
  });
  window.startMoves = () => { for (const [when, name] of plan) setTimeout(() => it.pet.play(name), when); };
  return at;
}"""


def sheet(files, out, a):
    """All the pictures on one, each with its moment."""
    pictures = [Image.open(file).convert('RGB') for file in files]
    w, h = (n + 4 for n in pictures[0].size)
    whole = Image.new('RGB', (min(a.columns, len(pictures)) * w - 4, -(-len(pictures) // a.columns) * h - 4), '#ff00ff')
    draw = ImageDraw.Draw(whole)
    for n, picture in enumerate(pictures):
        x, y = n % a.columns * w, n // a.columns * h
        whole.paste(picture, (x, y))
        when = a.skip + (n / a.fps - (0 if a.thing or a.pet else a.before)) * 1000
        draw.text((x + 4, y + 3), f'{when:.0f}', fill='white', stroke_width=2, stroke_fill='black')
    whole.save(out)
    print(f'{out}: {len(pictures)} pictures, {whole.width} x {whole.height}')


async def main(a):
    """Take the pictures one by one, and put them together."""
    w, h = lib.sizes(a.size or ('360x360' if a.thing else '412x480' if a.pet and not a.level else '412x883'))[0]
    part = lib.part(a.part, (w, h))
    first = round(a.skip / 1000 * a.fps)
    with tempfile.TemporaryDirectory() as folder:
        async with lib.browser(size=(w, h), scale=a.scale, changes=lib.way_in('js/pet-places.js') if a.level else None) as (page, problems):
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
            elif a.level:
                await lib.open_game(page, lib.save(a.theme, level=a.level, pets=lib.PETS, out=[a.pet]), 'play', 1500 * a.slow)
            else:
                await lib.open_game(page, lib.save(a.theme), 'play', 1500 * a.slow)
                await lib.only_scene(page)
            if a.pet:
                moves = a.moves and a.moves.split(',')
                want = dict(id=a.pet, moves=moves, wear=a.wear, word=a.word.upper(), w=w, h=h, gap=GAP * 1000)
                ready = await page.evaluate(ON_LEVEL if a.level else STAGE, want)
                a.seconds = a.seconds or ready / 1000
            await cdp.send('Animation.setPlaybackRate', {'playbackRate': 1 / a.slow})
            await page.wait_for_timeout(500)
            if a.pet:
                await page.evaluate('startMoves()')
            due = time.monotonic()
            late = 0
            for n in range(round(a.seconds * a.fps)):
                if not a.thing and not a.pet and n == round(a.before * a.fps):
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
        out = pathlib.Path(a.out or lib.folder(lib.OUT) / f'{"-".join(filter(None, [a.theme, a.thing or a.pet]))}.gif')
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
options.add_argument('--pet', help='a pet on a row of letters, doing its tricks')
options.add_argument('--level', type=int, help="the pet on this level's crossword instead")
options.add_argument('--moves', help='its moves, with commas between (the tricks it learns, and ride)')
options.add_argument('--wear', help="that pet's hat, glasses and scarf on it")
options.add_argument('--word', default='hello', help='the word that the parrot says and the goat eats')
options.add_argument('--seconds', type=float, help="how long the film is (6.4, 4 for a thing, or a pet's moves)")
options.add_argument('--before', type=float, default=2, help='seconds of the scene before its win')
options.add_argument('--size', help='the window, in CSS pixels (412x883, 360x360 for a thing, 412x480 for a pet)')
options.add_argument('--scale', type=float, default=1, help='pixels to a CSS pixel')
options.add_argument('--fps', type=int, default=20, help='pictures a second')
options.add_argument('--slow', type=float, default=6, help='how many times slower than life the page runs')
options.add_argument('--part', metavar='X0,Y0,X1,Y1', help='only this part of the window, in CSS pixels or in %% of it')
options.add_argument('--from', dest='skip', type=float, default=0, metavar='MS', help='leave out the first so many ms')
options.add_argument('--columns', type=int, default=8, help='for a .png: pictures in a row')
options.add_argument('--out', help='the .gif or .mp4 to write, or a .png with every picture on it')
asked = options.parse_args()
asked.seconds = asked.seconds or (4 if asked.thing else None if asked.pet else asked.before + 4.4)
asyncio.run(main(asked))
