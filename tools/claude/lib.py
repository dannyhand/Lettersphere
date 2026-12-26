"""What the scripts in tools/claude/ share: the game open in a real browser with a made-up player's
save, its themes and levels, a slowed-down browser to measure on, and pictures put on one sheet.

No web server is needed: the browser's requests are answered from the repo's own files. The game's
server (api/) isn't there either, which is what the game sees when it's offline.

    import asyncio, lib

    async def main():
        async with lib.browser(size=(412, 883)) as (page, problems):
            await lib.open_game(page, lib.save(theme='reef', level=188), 'play')
            await page.screenshot(path='/tmp/reef.png')
            print(problems)                # errors the page had
    asyncio.run(main())

Needs: pip install playwright pillow numpy && playwright install chromium
(and `playwright install firefox webkit` for the options that ask for those)
"""
import asyncio, atexit, contextlib, io, json, mimetypes, pathlib, shutil, subprocess, tarfile, tempfile
from PIL import Image
from playwright.async_api import async_playwright

REPO = pathlib.Path(__file__).resolve().parents[2]
SITE = 'https://lettersphere.test/'  # (made up: nothing is ever asked of the real web)
PETS = 'octopus penguin hedgehog rabbit turtle snail snake dragon bat owl mouse parrot'.split()
PERKS = ['swipeTrails', 'bestTimePacer', 'secondPet', 'thirdPet']

# Star totals that earn a Star Rank (js/ranks.js): a save says they were all shown already, so that
# no card about one comes up in the middle of a test.
RANKS = [50, 150, 300, 600, 1000, 1337, 2000, 3500, 5000, 7500, 10000, 15000, 20000]


# ---------------- a player's save ----------------


def save(theme='midnight', lang='en-US', level=188, stars=1500, pets=(), out=(), perks=(), settings=None):
    """What the browser's storage holds for a player who is on `level` with this many stars and
    every theme bought. pets: the ones found (all their hearts); out: the ones out; perks: ids
    from PERKS (a bought perk is also switched on). settings: any more of the game's settings.

    Change or add keys in the result for anything else: they're named as in js/storage.js, without
    the "lettersphere:" in front.
    """
    full, rest = divmod(stars, 12)
    scores = {str(n): [score(12, n)] for n in range(1, full + 1)}
    if rest:
        scores[str(full + 1)] = [score(rest, full + 1)]
    return {
        'settings': {'theme': theme, 'language': lang, 'themeShuffle': False, 'sound': False, 'helpSeen': True, **(settings or {})},
        'playerName': 'Tester',
        'currentLevel': level,
        'scores': scores,
        'wallet': {'points': 3, 'freeHints': 40, 'earned': 300, 'rockets': 12},
        'stats': {'wordsFound': 3000, 'bonusFound': 600, 'hintsUsed': 50, 'freeHintsUsed': 26, 'levelsCompleted': full, 'playMs': 9e7, 'shuffles': 400},
        'themeTokens': {'earned': 300, 'unlocked': [], 'perks': list(perks)},
        'storePack': True,
        'starter': True,
        'starRank': {
            'best': stars,
            'at': {str(n): '2026-06-01T10:00:00Z' for n in RANKS if n <= stars},
            'told': sum(n <= stars for n in RANKS),
            'lines': 9999,
        },
        'pets': {
            'have': {pet: {'at': '2026-12-01T10:00:00Z', 'hearts': 100, 'wear': {}} for pet in pets},
            'out': list(out), 'dry': 0, 'news': [], 'gifts': [],
        },
    }


def score(stars, day):
    """One finished level's entry in a save."""
    date = f'2026-{1 + day % 11:02d}-{1 + day % 28:02d}T10:00:00Z'
    return {'name': 'Tester', 'timeMs': 20000 + day, 'hints': 0, 'freeHints': 0, 'bonus': 1, 'stars': stars, 'date': date}


def level_words(number, root=REPO):
    """The answers of a level, in order."""
    for pack in sorted((root / 'data/levels').glob('pack-*.json')):
        for level in json.loads(pack.read_text())['levels']:
            if level['level'] == number:
                return [w['word'] for w in level['words']]
    raise SystemExit(f'There is no level {number}')


# ---------------- the browser ----------------

# Put in every page: __watch(true) starts counting frames and long tasks, __watch(false) stops.
WATCH = """(() => {
  let turn = 0, on = false;
  window.__frames = []; window.__tasks = [];
  window.__watch = (yes) => {
    on = yes;
    const mine = ++turn; // (the last count's frames stop here)
    if (!yes) return;
    __frames.length = __tasks.length = 0;
    let last = 0;
    const tick = (t) => { if (mine !== turn) return; if (last) __frames.push(t - last); last = t; requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  };
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (on) __tasks.push(Math.round(e.duration)); }).observe({ type: 'longtask' }); } catch {}
})();"""


@contextlib.asynccontextmanager
async def browser(engine='chromium', size=(412, 883), scale=1, root=REPO):
    """A page that the game, or the Gallery, can be opened in. Gives (page, problems): problems
    fills with the errors the page has. engine: 'chromium', 'firefox' or 'webkit'. scale: how many
    pixels to a CSS pixel in its pictures. root: another copy of the repo, to test that instead.
    """
    problems = []
    async with async_playwright() as p:
        b = await getattr(p, engine).launch()
        context = await b.new_context(
            viewport=dict(width=size[0], height=size[1]), device_scale_factor=scale, has_touch=True, service_workers='block'
        )
        await context.route(SITE + '**', lambda route: serve(route, root))
        await context.add_init_script(WATCH)
        page = await context.new_page()
        page.set_default_timeout(15000)
        page.on('pageerror', lambda e: noted('error', str(e), problems))
        page.on('console', lambda m: noted('console', m.text, problems) if m.type == 'error' else None)
        page.on('response', lambda r: problems.append(f'not found: {r.url[len(SITE):]}') if r.status == 404 else None)
        yield page, problems
        await b.close()


async def serve(route, root):
    """Answer a request from the files in `root`: 404 for what isn't there, and "not available" for
    the game's server. (empty.html is a page with nothing on it.)
    """
    path = route.request.url[len(SITE):].split('?')[0].split('#')[0]
    if path.endswith('/'):
        path += 'index.html'
    file = root / (path or 'index.html')
    if path.startswith('api/'):
        await route.fulfill(status=503, body='')
    elif path == 'empty.html':
        await route.fulfill(body='<!doctype html><html lang="en"><body></body></html>', content_type='text/html')
    elif file.is_file():
        kind = mimetypes.guess_type(file.name)[0] or 'application/octet-stream'
        await route.fulfill(body=file.read_bytes(), content_type=kind)
    else:
        await route.fulfill(status=404, body='')


# Errors that say nothing about the game: a file that didn't come (the missing ones are noted by
# name, and the game's server is never there), and requests cut short by going to the next page
# (Firefox's words for it, then WebKit's).
NOT_OURS = ('Failed to load resource', 'AbortError: The operation was aborted', 'due to access control checks')


def noted(kind, text, problems):
    """Keep an error, unless it's one that says nothing about the game."""
    if not any(words in text for words in NOT_OURS):
        problems.append(f'{kind}: {text[:300]}')


async def open_game(page, data, screen='menu', wait=1500):
    """Open the game on a screen (menu, play, themes, pets...) with this saved data."""
    await page.goto(SITE + 'empty.html')  # (the same address without the game, so its storage can be filled first)
    keys = {f'lettersphere:{k}': json.dumps(v) for k, v in data.items()}
    await page.evaluate('(keys) => { localStorage.clear(); for (const k in keys) localStorage.setItem(k, keys[k]); }', keys)
    await page.goto(f'{SITE}index.html#/{screen}')
    await page.wait_for_timeout(wait)


async def theme_ids(page, which):
    """The themes meant by a list such as "reef,swamp", "all", or a group: "light", "semi-dark",
    "dark", "special" (or several of those).
    """
    if not page.url.startswith(SITE):
        await page.goto(SITE + 'empty.html')
    groups = await page.evaluate("import('/js/themes.js').then((m) => m.THEMES.map((t) => [t.id, t.mode]))")
    ids = []
    for name in which.split(','):
        mode = {'semi-dark': 'semi'}.get(name, name)
        found = [i for i, m in groups if name in ('all', i) or mode == m]
        if not found:
            raise SystemExit(f'No theme or group is called "{name}"')
        ids += found
    return list(dict.fromkeys(ids))


async def show_theme(page, theme, wait=900):
    """Change the theme of the game that's open, background and all."""
    await page.evaluate(
        """async (id) => {
            const { applyTheme } = await import('/js/themes.js');
            const { Background } = await import('/js/backgrounds.js');
            applyTheme(id); Background.render(id, true);
        }""",
        theme,
    )
    await page.wait_for_timeout(wait)


async def only_scene(page):
    """Hide everything but the background (and wait for what fades away to be gone)."""
    await page.evaluate("document.getElementById('app').style.visibility = 'hidden'")
    await page.wait_for_timeout(500)


async def play_win(page, theme):
    """Start the theme's 4-second win effect."""
    await page.evaluate("async (id) => (await import('/js/backgrounds.js')).Background.celebrate(id)", theme)


async def wheel(page):
    """The middle of each letter on the wheel: [[letter, x, y], ...]."""
    return await page.evaluate(
        """() => [...document.querySelectorAll('#wheel .letter')].map((n) => {
            const r = n.getBoundingClientRect(); return [n.textContent, r.left + r.width / 2, r.top + r.height / 2]; })"""
    )


async def swipe(page, word):
    """Swipe a word on the wheel."""
    left = await wheel(page)
    at = []
    for letter in word.upper():
        found = next(n for n in left if n[0] == letter)
        left.remove(found)
        at.append(found[1:])
    await page.mouse.move(*at[0])
    await page.mouse.down()
    for x, y in at[1:]:
        await page.mouse.move(x, y, steps=5)
    await page.mouse.up()
    await page.wait_for_timeout(250)


# ---------------- speed ----------------


async def slow_down(page, rate=4):
    """Slow the page's processor down (Chromium only): 4 times is about a mid-range phone of 2020."""
    cdp = await page.context.new_cdp_session(page)
    await cdp.send('Emulation.setCPUThrottlingRate', {'rate': rate})
    return cdp


async def frames(page, ms=0, during=None):
    """How smooth the page is while during() runs, and for `ms` more: dict(fps, late: % of frames
    that took over 25 ms, worst: the longest in ms, tasks: main-thread tasks over 50 ms, when: at
    how many seconds each late frame came, and how many ms it took).
    """
    await page.evaluate('__watch(true)')
    if during:
        await during()
    await page.wait_for_timeout(ms)
    times, tasks = await page.evaluate('() => { __watch(false); return [__frames, __tasks]; }')
    times = times or [999]
    when = [(sum(times[: i + 1]) / 1000, t) for i, t in enumerate(times) if t > 25]
    return dict(fps=1000 * len(times) / sum(times), late=100 * len(when) / len(times), worst=max(times), tasks=tasks, when=when)


async def traced(cdp, kinds, during):
    """What the browser says it did while during() ran, as a list of events (Chromium only). kinds:
    the categories to ask for, with commas between: 'devtools.timeline' has style, layout and paint.
    """
    events = []
    done = asyncio.get_running_loop().create_future()

    def take(e):
        """Keep the events that have come."""
        events.extend(e['value'])

    cdp.on('Tracing.dataCollected', take)
    cdp.once('Tracing.tracingComplete', lambda e: done.set_result(True))
    await cdp.send('Tracing.start', {'transferMode': 'ReportEvents', 'categories': kinds})
    await during()
    await cdp.send('Tracing.end')
    await done
    cdp.remove_listener('Tracing.dataCollected', take)
    return events


def old_copy(ref):
    """The repo as it was at a branch, tag or commit, in a temporary folder: something to compare
    with. The folder goes when the script ends. A branch that's behind the one of its name on
    GitHub (main often is: it's merged there) is taken as it is there.
    """
    git = ['git', '-C', str(REPO)]
    behind = subprocess.run([*git, 'merge-base', '--is-ancestor', ref, f'origin/{ref}'], capture_output=True)
    if behind.returncode == 0:
        ref = f'origin/{ref}'
    folder = pathlib.Path(tempfile.mkdtemp(prefix='lettersphere-old-'))
    atexit.register(shutil.rmtree, folder, ignore_errors=True)
    tar = subprocess.run([*git, 'archive', ref], check=True, capture_output=True).stdout
    with tarfile.open(fileobj=io.BytesIO(tar)) as t:
        t.extractall(folder, filter='data')
    return folder


# ---------------- pictures ----------------


def sheet(pictures, out, columns=6, shrink=1.0):
    """Put pictures side by side on one, `columns` to a row, each made smaller by `shrink`."""
    images = [Image.open(p).convert('RGB') for p in pictures]
    images = [i.resize((max(1, round(i.width * shrink)), max(1, round(i.height * shrink))), Image.LANCZOS) for i in images]
    rows = [images[i:i + columns] for i in range(0, len(images), columns)]
    width = max(sum(i.width + 6 for i in row) for row in rows)
    whole = Image.new('RGB', (width, sum(max(i.height for i in row) + 6 for row in rows)), (255, 0, 255))
    y = 0
    for row in rows:
        x = 0
        for image in row:
            whole.paste(image, (x, y))
            x += image.width + 6
        y += max(i.height for i in row) + 6
    whole.save(out)
    return out


# ---------------- options ----------------


def sizes(text):
    """'412x883,1280x800' as [(412, 883), (1280, 800)]."""
    return [tuple(int(n) for n in size.split('x')) for size in text.split(',')]


def folder(path):
    """The folder pictures go in, made if it isn't there."""
    path = pathlib.Path(path)
    path.mkdir(parents=True, exist_ok=True)
    return path


OUT = str(pathlib.Path(tempfile.gettempdir()) / 'lettersphere')  # where pictures go when nothing else is asked for
