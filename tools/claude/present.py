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
takes a few minutes, most of them for the video. (show.py puts any other pictures on a sheet like these.)
Needs what pictures.py and film.py need.
"""
import argparse, pathlib, re, subprocess, sys, tempfile
import lib

HERE = pathlib.Path(__file__).parent


def called(kind, id):
    """The English name of a theme or a pet."""
    words = (lib.REPO / 'js/i18n/en-US.js').read_text()
    # (one with an apostrophe is in double quotes there, and does without it in a file's name)
    return re.search(rf"'{kind}\.{re.escape(id)}': (['\"])(.+?)\1", words)[2].replace("'", '')


def run(tool, *options):
    """Run another of these tools, and pass on what it says is wrong."""
    done = subprocess.run([sys.executable, HERE / tool, *options], capture_output=True, text=True)
    if done.returncode:
        raise SystemExit(done.stderr)
    for line in done.stdout.splitlines():
        if not re.search(r'pictures in |sheet\.png|: [\d.]+ MB', line):
            print(line)


def a_theme(id, a, folder):
    """A theme's two pictures and its win."""
    name = called('theme', id)
    shoot = ['pictures.py', '--themes', id, '--scale', '2', '--out', folder]
    run(*shoot, '--screens', 'menu,play,winning', '--sizes', '412x883')
    run(*shoot, '--scene', '--sizes', '1280x800')
    run(*shoot, '--win', a.win, '--sizes', '1280x800')
    run('show.py', a.out / f'{name} - phone.jpg', *(f'{folder}/{id}-{screen}-412x883.png' for screen in ('menu', 'play', 'winning')))
    run('show.py', a.out / f'{name} - computer.jpg', *(f'{folder}/{id}-1280x800{win}.png' for win in ('', f'-win{a.win}')), '--rows')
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
        run('show.py', a.out / f'{name} - phone.jpg', *(f'{folder}/{theme}-{screen}-412x883.png' for screen in ('menu', 'play', 'pet')))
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
