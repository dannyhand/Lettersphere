#!/usr/bin/env python3
"""What to send someone who wants to see a new theme or pet: a few pictures, and a video.

    python3 tools/claude/present.py pharaoh                    a theme: on a phone, on a computer, its win
    python3 tools/claude/present.py pharaoh --win 2300         with that moment of its win in the pictures
    python3 tools/claude/present.py goat --on meadow           a pet: with the player, and at its tricks
    python3 tools/claude/present.py otter,skunk,goat --on blossom,lavender,meadow
                                                               several, each on a theme of its own

For a theme: "Pharaoh - phone.jpg" (the menu, a puzzle, and the win behind the Level Complete card),
"Pharaoh - computer.jpg" (its scene and its win) and "Pharaoh - win.mp4". For pets: "Goat - phone.jpg" (the
menu, a puzzle and its own page) and "Goat - tricks.mp4" (all of them in one video). They go in --out. It
takes a few minutes, most of them for the video. Needs what pictures.py and film.py need.
"""
import argparse, pathlib, re, subprocess, sys, tempfile
from PIL import Image
import lib

HERE = pathlib.Path(__file__).parent
DARK = (18, 18, 20)  # between the pictures


def called(kind, id):
    """The English name of a theme or a pet."""
    words = (lib.REPO / 'js/i18n/en-US.js').read_text()
    return re.search(rf"'{kind}\.{re.escape(id)}': '([^']+)'", words)[1]


def run(tool, *options):
    """Run another of these tools, and pass on what it says is wrong."""
    done = subprocess.run([sys.executable, HERE / tool, *options], capture_output=True, text=True)
    if done.returncode:
        raise SystemExit(done.stderr)
    for line in done.stdout.splitlines():
        if not re.search(r'pictures in |sheet\.png|: [\d.]+ MB', line):
            print(line)


def join(files, out, down=False, shrink=1.0):
    """Pictures side by side (or one under the other), saved as a JPEG."""
    images = [Image.open(file).convert('RGB') for file in files]
    gap = 24
    long, wide = (1, 0) if down else (0, 1)
    size = [0, 0]
    size[long] = sum(i.size[long] for i in images) + gap * (len(images) - 1)
    size[wide] = max(i.size[wide] for i in images)
    whole = Image.new('RGB', size, DARK)
    at = 0
    for image in images:
        whole.paste(image, (0, at) if down else (at, 0))
        at += image.size[long] + gap
    whole = whole.resize([round(n * shrink) for n in whole.size], Image.LANCZOS)
    whole.save(out, quality=90, subsampling=0)
    print(out, 'x'.join(str(n) for n in whole.size))


def a_theme(id, a, folder):
    """A theme's two pictures and its win."""
    name = called('theme', id)
    shoot = ['pictures.py', '--themes', id, '--scale', '2', '--out', folder]
    run(*shoot, '--screens', 'menu,play,winning', '--sizes', '412x883')
    run(*shoot, '--scene', '--sizes', '1280x800')
    run(*shoot, '--win', a.win, '--sizes', '1280x800')
    join([f'{folder}/{id}-{screen}-412x883.png' for screen in ('menu', 'play', 'winning')], a.out / f'{name} - phone.jpg', shrink=0.78)
    join([f'{folder}/{id}-1280x800{win}.png' for win in ('', f'-win{a.win}')], a.out / f'{name} - computer.jpg', down=True, shrink=0.7)
    video = a.out / f'{name} - win.mp4'
    run('film.py', id, '--scale', '2', '--fps', '30', '--seconds', '7', '--slow', a.slow, '--out', video)
    print(video)


def some_pets(ids, a, folder):
    """The pets with the player, and a video of what each can do."""
    names = [called('pet', id) for id in ids]
    themes = a.on.split(',')
    clips = []
    for i, (id, name) in enumerate(zip(ids, names)):
        theme = themes[i % len(themes)]
        run('pictures.py', '--themes', theme, '--scale', '2', '--out', folder, '--screens', 'menu,play,pet', '--sizes', '412x883', '--pets', ','.join([id, *(one for one in ids if one != id)]))
        join([f'{folder}/{theme}-{screen}-412x883.png' for screen in ('menu', 'play', 'pet')], a.out / f'{name} - phone.jpg', shrink=0.78)
        clips.append(f'{folder}/{id}.mp4')
        more = ['--moves', a.moves] if a.moves else []
        run('film.py', theme, '--pet', id, '--scale', '2', '--fps', '30', '--slow', a.slow, '--out', clips[-1], *more)
    video = a.out / f'{" ".join(names)} - tricks.mp4'
    pathlib.Path(folder, 'clips.txt').write_text(''.join(f"file '{clip}'\n" for clip in clips))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{folder}/clips.txt', '-c', 'copy', '-movflags', '+faststart', video], check=True)
    print(video)


p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument('what', help="a theme's id, or pets' (with commas between)")
p.add_argument('--win', default='1700', help='themes: the moment of the win in the pictures, in ms')
p.add_argument('--on', default='daylight', help='pets: the theme each of them is shown on')
p.add_argument('--moves', help='pets: the moves in the video (the tricks it learns, and ride)')
p.add_argument('--slow', default='16', help="how many times slower than life it's filmed (see film.py)")
p.add_argument('--out', type=lib.folder, default=lib.OUT, help='the folder for them')
if __name__ == '__main__':
    asked = p.parse_args()
    ids = asked.what.split(',')
    with tempfile.TemporaryDirectory() as folder:
        some_pets(ids, asked, folder) if ids[0] in lib.PETS else a_theme(ids[0], asked, folder)
