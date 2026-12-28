#!/usr/bin/env python3
"""Builds the real Android app here, with the release's own steps (.github/workflows/release.yml), to find out before
a release whether they still work, and how large the app gets. It isn't signed, so no phone takes it.

    python3 tools/claude/android.py                    the app as the repo is now
    python3 tools/claude/android.py --against main     as it is on that branch too, and what got larger or smaller
    python3 tools/claude/android.py --out FOLDER       where the .apk and .aab go

Each takes 2 or 3 minutes, and longer the first time, when Gradle downloads what it needs (1.6 GB on the disk).

Needs Java 21, Node, rsync, `pip install pillow pyyaml`, and ANDROID_HOME: a folder with Google's Android SDK. Of that,
two parts are enough, both from https://dl.google.com/android/repository/. The one folder in platform-36_r02.zip goes
into ANDROID_HOME as platforms/android-36, and the one in build-tools_r35_linux.zip as build-tools/35.0.0.
"""
import argparse, atexit, collections, os, pathlib, shutil, subprocess, sys, tempfile, time, zipfile
import yaml
import lib

# The release's steps that aren't for here: they need the key that the app is signed with.
NOT_HERE = ('Check the signing secrets are set', 'Sign')
BUILT = {'apk': 'apk/release/app-release-unsigned.apk', 'aab': 'bundle/release/app-release.aab'}


def working_copy():
    """The repo as it is now, changes that aren't committed included, in a temporary folder."""
    folder = pathlib.Path(tempfile.mkdtemp(prefix='lettersphere-now-'))
    atexit.register(shutil.rmtree, folder, ignore_errors=True)
    files = subprocess.run(['git', '-C', str(lib.REPO), 'ls-files', '-coz', '--exclude-standard'], check=True, capture_output=True).stdout
    here = b'\0'.join(f for f in files.split(b'\0') if f and (lib.REPO / os.fsdecode(f)).exists())  # (not the deleted ones)
    subprocess.run(['rsync', '-a', '--from0', '--files-from=-', f'{lib.REPO}/', f'{folder}/'], input=here, check=True)
    return folder


def build(repo, out):
    """Run the release's steps for the Android app in a copy of the repo, and put what they make in `out`."""
    job = yaml.safe_load((repo / '.github/workflows/release.yml').read_text())['jobs']['android']
    env = {**os.environ, 'VERSION': '0.0.0', 'CODE': '1', 'NAME': 'test', 'PIP_BREAK_SYSTEM_PACKAGES': '1'}
    env.pop('NODE_PATH', None)  # (GitHub's computers have none. With TypeScript in it, Capacitor writes its settings in another file)
    for step in job['steps']:
        if 'run' not in step or step.get('name') in NOT_HERE:
            continue
        print('  ', step['name'], flush=True)
        for _ in range(6):
            done = subprocess.run(['bash', '-e', '-c', step['run']], cwd=repo / step.get('working-directory', '.'), env=env, capture_output=True, text=True)
            if not done.returncode or 'Too Many Requests' not in done.stdout + done.stderr:
                break
            time.sleep(20)  # (the first time there's a lot to download, and Maven gives only so much at once: it goes on from there)
        if done.returncode:
            sys.exit(f"✗ \"{step['name']}\" didn't work:\n{(done.stdout + done.stderr)[-4000:]}")
    out.mkdir(parents=True, exist_ok=True)
    for kind, file in BUILT.items():
        shutil.copy(repo / 'cap-build/android/app/build/outputs' / file, out / f'Lettersphere.{kind}')
    return out


def parts(file):
    """How many bytes each part of an .apk or .aab takes in it: the game's folders, and Android's own things."""
    sizes = collections.Counter()
    with zipfile.ZipFile(file) as z:
        for entry in z.infolist():
            path = entry.filename.removeprefix('base/')
            if path.startswith('assets/public/'):
                inside = path.removeprefix('assets/public/').split('/')
                part = f'the game: {inside[0]}/' if len(inside) > 1 else 'the game: its first page and small files'
            elif path.startswith('res/'):
                part = 'the icon and splash screen, and other pictures' if path.endswith(('.png', '.webp')) else "Android's layouts"
            else:
                part = 'the code of the app around the game' if path.endswith('.dex') else 'the rest'
            sizes[part] += entry.compress_size
    return sizes


def compared(now, before):
    """Print how large the app is, and its parts: next to how they were, if there's something to compare with."""
    for kind, what in (('aab', 'the .aab, for Google Play'), ('apk', 'the .apk, for GitHub')):
        files = [folder / f'Lettersphere.{kind}' for folder in (now, before) if folder]
        rows = [(what, *(f.stat().st_size for f in files))]
        found = [parts(f) for f in files]
        rows += [(f'   {part}', *(f[part] for f in found)) for part in sorted(set().union(*found), key=lambda p: -max(f[p] for f in found))]
        print()
        for name, new, *old in rows:
            print(f'{name:<52}{new / 1e6:8.2f} MB' + (f'{(new - old[0]) / 1e3:+10.1f} KB' if old else ''))


args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
args.add_argument('--against', metavar='REF', help='a branch, tag or commit to compare with')
args.add_argument('--out', type=pathlib.Path, default=pathlib.Path(lib.OUT) / 'android', help='the folder for the apps')
a = args.parse_args()
if not (pathlib.Path(os.environ.get('ANDROID_HOME', '')) / 'platforms').is_dir():
    sys.exit('ANDROID_HOME has to say where the Android SDK is: see the top of this file.')
made = []
for name, copy in (('now', working_copy), (a.against, lambda: lib.old_copy(a.against))):
    if name:
        print(f'Building the app: {name}', flush=True)
        folder = copy()
        made.append(build(folder, a.out / name.replace('/', '-')))
        shutil.rmtree(folder, ignore_errors=True)
compared(made[0], made[1] if a.against else None)
print('\nThey are in', a.out)
