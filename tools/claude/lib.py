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
import asyncio, atexit, collections, contextlib, io, json, math, mimetypes, pathlib, re, shutil, subprocess, tarfile, tempfile
from PIL import Image, ImageDraw, ImageOps
from playwright.async_api import async_playwright

REPO = pathlib.Path(__file__).resolve().parents[2]
SITE = 'https://lettersphere.test/'  # (made up: nothing is ever asked of the real web)
PETS = 'octopus penguin hedgehog rabbit turtle snail snake dragon bat owl mouse parrot otter skunk goat'.split()
LANGUAGES = ['en-US', *sorted(f.stem for f in (REPO / 'js/i18n').glob('*.js') if f.stem != 'en-US')]  # the game's
PERKS = ['swipeTrails', 'bestTimePacer', 'secondPet', 'thirdPet', 'neonEverywhere']

# Star totals that earn a Star Rank (js/ranks.js): a save says they were all shown already, so that
# no card about one comes up in the middle of a test.
RANKS = [50, 150, 300, 600, 1000, 1337, 2000, 3500, 5000, 7500, 10000, 15000, 20000]


# ---------------- a player's save ----------------


def save(theme='midnight', lang='en-US', level=188, stars=1500, pets=(), out=(), perks=(), settings=None, tokens=300, pack=True):
    """What the browser's storage holds for a player who is on `level` with this many stars and
    every theme bought. pets: the ones found (all their hearts); out: the ones out; perks: ids
    from PERKS (a bought perk is also switched on). settings: any more of the game's settings. tokens:
    how many were earned (js/config.js says at which levels). pack: whether the Shop's pack, with every
    theme, was bought; without it, this theme was a gift.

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
        'themeTokens': {'earned': tokens, 'unlocked': [], 'free': [] if pack else [theme], 'perks': list(perks)},
        'storePack': pack,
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


# What the apps put around the game, made up: enough for it to believe that it's in one. The calls
# that it makes to the app are kept in window.__calls, and __back() is Android's Back button.
# (As in the real apps, a page in a frame gets no answer: only the game's own page does.)
APPS = {
    'android': """(() => {
      const own = window === window.top, back = [];
      const plugin = (name) => new Proxy({}, { get: (_, method) => (...args) => {
        if (!own) { console.error(`${name}.${method} was called from inside a frame`); return new Promise(() => {}); }
        __calls.push(JSON.parse(JSON.stringify([name, method, ...args]))); // (a copy, as the app gets: what's in a frame isn't kept alive by it)
        if (args[0] === 'backButton') back.push(args[1]);
        return Promise.resolve({});
      } });
      window.__calls = [];
      window.__back = () => back.forEach((f) => f());
      window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', Plugins: new Proxy({}, { get: (_, name) => plugin(name) }) };
    })();""",
    'desktop': """if (window === window.top) {
      window.__calls = [];
      window.__TAURI__ = { core: { invoke: async (...call) => (__calls.push(call), true) } };
    }""",
}


def app_files(app):
    """The folder of files that an app is made with: the desktop app's own (desktop/prepare.mjs), or a
    copy of the repo without what the release leaves out of the Android app (release.yml).
    """
    if app == 'desktop':
        subprocess.run(['node', 'desktop/prepare.mjs'], cwd=REPO, check=True, stdout=subprocess.DEVNULL)
        return REPO / 'desktop/dist'
    release = (REPO / '.github/workflows/release.yml').read_text()
    left_out = re.findall(r"--exclude '([^']+)'", re.search(r'rsync -a.*?cap-build/www/', release, re.S).group())
    folder = pathlib.Path(tempfile.mkdtemp(prefix='lettersphere-android-'))
    atexit.register(shutil.rmtree, folder, ignore_errors=True)
    shutil.copytree(REPO, folder, ignore=shutil.ignore_patterns(*left_out), dirs_exist_ok=True)
    for inside in left_out:
        if '/' in inside:  # (something in another folder: ignore_patterns knows only names)
            for path in list(folder.glob(inside)):
                shutil.rmtree(path) if path.is_dir() else path.unlink()
    return folder


@contextlib.asynccontextmanager
async def browser(engine='chromium', size=(412, 883), scale=1, root=REPO, app=None, zone=None, now=None, changes=None):
    """A page that the game, or the Gallery, can be opened in. Gives (page, problems): problems
    fills with the errors the page has. engine: 'chromium', 'firefox' or 'webkit'. scale: how many
    pixels to a CSS pixel in its pictures. root: another copy of the repo, to test that instead.
    app: 'android' or 'desktop', for the game as it is in that app. now, zone: the time on its
    clock (a datetime; page.clock.fast_forward(ms) moves it on), and where in the world it is.
    changes: files to give the page instead of the ones on the disk ({'js/pets.js': text}; see
    changed_code). It can be filled or emptied later, for the next time the game is opened.
    """
    problems = []
    if app:
        root = app_files(app)
    async with async_playwright() as p:
        b = await getattr(p, engine).launch()
        context = await b.new_context(
            viewport=dict(width=size[0], height=size[1]), device_scale_factor=scale, has_touch=True, service_workers='block',
            timezone_id=zone,
        )
        # (nothing goes to the real web: the apps ask the game's real server. "blob:" addresses are pictures the game made itself)
        await context.route(lambda url: url.startswith('http') and not url.startswith(SITE), lambda route: route.abort())
        await context.route(SITE + '**', lambda route: serve(route, root, app, changes))
        await context.add_init_script(WATCH)
        if app:
            await context.add_init_script(APPS[app])
        page = await context.new_page()
        if now:
            await page.clock.install(time=now)
        page.set_default_timeout(15000)
        page.on('pageerror', lambda e: noted('error', str(e), problems))
        page.on('console', lambda m: noted('console', m.text, problems) if m.type == 'error' else None)
        # (Firefox gets the icon for a phone's home screen too, which the apps haven't got and never ask for)
        extra = {'img/apple-touch-icon.png'} if app else set()
        page.on('response', lambda r: problems.append(f'not found: {r.url[len(SITE):]}') if r.status == 404 and r.url[len(SITE):] not in extra else None)
        yield page, problems
        await b.close()


async def serve(route, root, app=None, changes=None):
    """Answer a request from the files in `root`: 404 for what isn't there, and "not available" for the game's
    server. app: 'android' answers as that app does. changes: files that are as they are here instead (or
    that are only here).
    (empty.html is a page with nothing on it.)
    """
    path = route.request.url[len(SITE):].split('?')[0].split('#')[0]
    if app == 'android' and '.' not in path.rstrip('/').split('/')[-1]:
        path = 'index.html'  # (Capacitor gives the game's page for every address that isn't a file's)
    if path.endswith('/'):
        path += 'index.html'
    file = root / (path or 'index.html')
    if path.startswith('api/'):
        await route.fulfill(status=503, body='')
    elif path == 'empty.html':
        await route.fulfill(body='<!doctype html><html lang="en"><body></body></html>', content_type='text/html')
    elif path in (changes or {}) or file.is_file():
        kind = mimetypes.guess_type(file.name)[0] or 'application/octet-stream'
        await route.fulfill(body=(changes or {}).get(path) or file.read_bytes(), content_type=kind)
    else:
        await route.fulfill(status=404, body='')


def changed_code(text, value, root=REPO):
    """The game's code with another value in one place, without changing the files: {file: its text}, for
    browser(changes=...). text: the code round the value, with {} for the value itself, as in
    'size * {}'. It must be in js/ or css/ exactly once.
    """
    before, after = text.split('{}')
    place = re.compile(f'(?<={re.escape(before)})[-+\\w.#%]+(?={re.escape(after)})')
    files = [*sorted((root / 'js').rglob('*.js')), *sorted((root / 'css').rglob('*.css'))]
    found = [(file, len(place.findall(file.read_text()))) for file in files]
    if sum(times for _, times in found) != 1:
        raise SystemExit(f'"{text}" must be in the code once, and it\'s there {sum(times for _, times in found)} times')
    file = next(file for file, times in found if times)
    return {str(file.relative_to(root)): place.sub(lambda _: value, file.read_text())}


def way_in(file):
    """One of the game's files (such as 'js/pet-places.js') with a way in to what it keeps to itself, for
    browser(changes=...): `const { __peek } = await import('/js/pet-places.js')` then gives a function that
    runs code in there, such as __peek('onBoard').
    """
    return {file: (REPO / file).read_text() + '\nexport const __peek = (code) => eval(code);\n'}


# Errors that say nothing about the game: a file that didn't come (the missing ones are noted by
# name, and the game's server is never there; Firefox and WebKit have words of their own for it),
# requests cut short by going to the next page (Firefox, then WebKit), and WebKit's note that
# something told of its new size will be told of the next one a frame later.
NOT_OURS = (
    'Failed to load resource', 'Cross-Origin Request Blocked', 'Response served by service worker is an error',
    'AbortError: The operation was aborted', 'due to access control checks', 'ResizeObserver loop',
)


def noted(kind, text, problems):
    """Add an error (`kind`: what sort it is, `text`: what it says) to `problems`, unless it's one that says
    nothing about the game.
    """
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


async def hold_at(page, seconds):
    """Stop everything that moves in a background as it is this many seconds after it started. (Not what a
    script draws, as in Castle: only the browser's own animations.)
    """
    await page.evaluate("(ms) => document.getAnimations().forEach((a) => { a.pause(); a.currentTime = ms; })", seconds * 1000)
    await page.wait_for_timeout(80)


async def play_win(page, theme):
    """Start the theme's 4-second win effect."""
    await page.evaluate("async (id) => (await import('/js/backgrounds.js')).Background.celebrate(id)", theme)


async def wheel(page):
    """The middle of each letter on the wheel: [[letter, x, y], ...]."""
    return await page.evaluate(
        """() => [...document.querySelectorAll('#wheel .letter')].map((n) => {
            const r = n.getBoundingClientRect(); return [n.textContent, r.left + r.width / 2, r.top + r.height / 2]; })"""
    )


async def open_pet(page, pet):
    """A pet's own page, from the Pets page."""
    await page.wait_for_selector('.pet-open')  # (the pets' drawings are loaded the first time)
    await page.evaluate("(id) => document.querySelector(`[data-pet='${id}'] .pet-open`).click()", pet)
    await page.wait_for_timeout(600)


async def open_feedback(page, about='feedback'):
    """Open the feedback card, with something picked and written on it. about: 'feedback' (a message, from
    Options), or on a level 'report' (a word that's found) or 'report-clue' (one that isn't).
    """
    if about == 'feedback':
        await page.evaluate("document.getElementById('btn-feedback').click()")
    else:
        if about == 'report-clue':
            await open_clue(page, 1)
        else:
            await page.evaluate("document.querySelector('#board .cell.filled').click()")
        await page.wait_for_timeout(500)
        await page.evaluate("document.querySelector('.report-link').click()")
    await page.evaluate("document.querySelector('#feedback-choices button').click()")
    await page.fill('#feedback-text', 'The picture behind the crossword is gone after I turn my phone.')
    await page.wait_for_timeout(500)


async def open_clue(page, words=2, marked=False):
    """Tap a square that isn't solved, for its clue: one that this many words share (1 or 2). Of those, the
    one with the longest word. Gives the square's key ("row,col"), or None if there's no such square.
    marked: the words' first squares have a letter, and a bulb or a rocket on the corner (they stick out of
    the square). Across it's a letter that was found (they glow in some themes), and down one from a hint.
    """
    key = await page.evaluate(
        """(words) => {
            const at = (r, c) => document.querySelector(`#board .cell[data-key="${r},${c}"]`);
            /** How long the word is that goes through here, down (1, 0) or across (0, 1). */
            const long = (r, c, dr, dc) => { let n = 1; for (const way of [1, -1]) for (let i = way; at(r + i * dr, c + i * dc); i += way) n++; return n; };
            const spots = [...document.querySelectorAll('#board .cell:not(.void, .filled)')].flatMap((cell) => {
                const [r, c] = cell.dataset.key.split(',').map(Number);
                const runs = [long(r, c, 1, 0), long(r, c, 0, 1)].filter((n) => n > 1);
                return runs.length === words ? [{ key: cell.dataset.key, n: Math.max(...runs) }] : [];
            });
            return spots.sort((a, b) => b.n - a.n)[0]?.key ?? null; }""",
        words,
    )
    if key and marked:
        await page.evaluate(
            """([key, words]) => {
                const at = (r, c) => document.querySelector(`#board .cell[data-key="${r},${c}"]`);
                const [row, col] = key.split(',').map(Number);
                [[0, 1, 'filled', 'bulb'], [1, 0, words > 1 ? 'hinted' : 'filled', 'rocket']].forEach(([dr, dc, ...looks]) => {
                    let [r, c] = [row, col];
                    while (at(r - dr, c - dc)) { r -= dr; c -= dc; }
                    if (!at(r + dr, c + dc)) return; // (no word this way)
                    at(r, c).classList.add(...looks);
                    at(r, c).textContent = 'S';
                }); }""",
            [key, words],
        )
    if key:
        await page.click(f'#board .cell[data-key="{key}"]')
        await page.wait_for_function("[...document.querySelectorAll('#def-list .def-body')].every((body) => body.querySelector('p'))")
        await page.wait_for_timeout(450)  # (the popup has faded in)
    return key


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


async def round_and_round(page, seconds):
    """Swipe over the letters in circles, as fast as fingers go."""
    letters = [n[1:] for n in await wheel(page)]
    cx, cy = (sum(n[i] for n in letters) / len(letters) for i in (0, 1))
    far = math.dist(letters[0], (cx, cy))
    await page.mouse.move(*letters[0])
    await page.mouse.down()
    clock = asyncio.get_running_loop().time
    end = clock() + seconds
    turn = 0
    while clock() < end:
        turn += 0.13
        await page.mouse.move(cx + far * math.cos(turn), cy + far * math.sin(turn))
        await asyncio.sleep(0.012)
    await page.mouse.up()


async def typed(page, word):
    """Type a word and Enter: surer than a swipe on a wheel with many letters, where the straight
    way from one to another can lead over a third.
    """
    for letter in word:
        await page.keyboard.press(letter)
    await page.keyboard.press('Enter')
    await page.wait_for_timeout(120)


# A stand-in for a controller: navigator.getGamepads() gives this one once it's plugged in.
PAD = """(() => {
  const pad = { id: 'Test pad (Vendor: 0000 Product: 0000)', index: 0, connected: true, mapping: 'standard', timestamp: 0, looks: 0,
    axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })) };
  window.__pad = pad;
  navigator.getGamepads = () => { pad.looks++; return pad.here ? [pad, null, null, null] : [null, null, null, null]; };
})();"""


class Pad:
    """A controller for a page (after open_game): `pad = Pad(page)`, `await pad.plug_in()`, then
    `await pad.press('bottom')`, `await pad.push(angle)`. The page's own clock runs on meanwhile.
    """

    BUTTONS = dict(bottom=0, right=1, left=2, top=3, start=9, up=12, down=13, west=14, east=15)

    def __init__(self, page):
        """The controller of this page."""
        self.page = page

    async def plug_in(self, known=True, id=None):
        """The browser says that it's there. known: it has been used before, so no card comes up."""
        await self.page.evaluate(PAD)
        await self.page.evaluate(
            """async ([known, id]) => {
              if (id) __pad.id = id;
              const { Settings } = await import('/js/storage.js');
              if (known) Settings.set('controllers', { ...Settings.get('controllers'), [__pad.id]: false });
              __pad.here = true;
              dispatchEvent(new Event('gamepadconnected'));
            }""", [known, id]
        )
        await self.page.wait_for_timeout(300)

    async def hold(self, button, down=True):
        """Press a button and keep it down, or let it go."""
        try:
            await self.page.evaluate('([n, down]) => window.__pad && Object.assign(__pad.buttons[n], { pressed: down, value: +down })', [self.BUTTONS[button], down])
        except Exception:
            if down:  # (it can lead to another page: then there's nothing to let go of any more)
                raise

    async def press(self, button, ms=60, wait=120):
        """Press a button for a moment, then wait a little."""
        await self.hold(button)
        await self.page.wait_for_timeout(ms)
        await self.looked()
        await self.hold(button, False)
        await self.page.wait_for_timeout(wait)

    async def looked(self):
        """Wait until the page has looked at the controller a few more times: a busy computer can take longer over it than a press lasts."""
        try:
            looks = await self.page.evaluate('window.__pad?.looks ?? -9')
            await self.page.wait_for_function('(n) => !window.__pad || __pad.looks >= n', arg=looks + 3, timeout=3000)
        except Exception:
            pass  # (another page has come up, or the window isn't in front)

    async def tilt(self, x, y, stick=0):
        """Put a stick (0: the left one) somewhere, from -1 to 1 each way."""
        await self.page.evaluate('([x, y, n]) => { __pad.axes[2 * n] = x; __pad.axes[2 * n + 1] = y; }', [x, y, stick])

    async def flick(self, x, y, stick=0, ms=130):
        """Push a stick somewhere and let it spring back, as a thumb does."""
        for part in (0.4, 0.8, 1):
            await self.tilt(x * part, y * part, stick)
            await self.page.wait_for_timeout(14)
        await self.page.wait_for_timeout(ms)
        for part in (0.5, 0):
            await self.tilt(x * part, y * part, stick)
            await self.page.wait_for_timeout(18)

    async def spell(self, word, stick=0, ms=130):
        """Spell a word with a stick, a push to each letter (it isn't entered yet)."""
        letters = await self.page.evaluate(
            """(word) => {
              const nodes = [...document.querySelectorAll('#wheel .letter')], used = [];
              return [...word.toUpperCase()].map((c) => {
                const n = nodes.findIndex((node, i) => node.textContent === c && !used.includes(i));
                used.push(n);
                const [x, y] = [parseFloat(nodes[n].style.left) - 50, parseFloat(nodes[n].style.top) - 50], far = Math.hypot(x, y);
                return [x / far, y / far];
              });
            }""", word
        )
        for x, y in letters:
            await self.flick(x, y, stick, ms)

    async def at(self):
        """What the highlight is on, in short: its id, or what it says ('square A' on the board; None: nothing)."""
        return await self.page.evaluate(
            """() => {
              const ring = document.querySelector('.pick-ring');
              if (!ring || ring.hidden) return null;
              const r = ring.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
              const el = document.elementFromPoint(x, y)?.closest('button, a, label, input, select, [role=button], .cell, .pet, .chip');
              if (el?.matches('.cell')) return `square ${el.textContent}`;
              return el && (el.id || el.querySelector('input, select')?.id || el.dataset.nav || el.dataset.action || el.dataset.level || el.dataset.key || el.textContent.trim().slice(0, 30));
            }"""
        )


async def saved(page, key):
    """What the game has saved under this key (as js/storage.js names it), or None."""
    return await page.evaluate("(k) => JSON.parse(localStorage.getItem('lettersphere:' + k))", key)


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


# Why the browser says it can't run an animation by itself: only the reasons met so far.
REASONS = {64: 'two on one property', 1 << 17: 'it changes nothing'}


def left_to_page(events):
    """The animations that the browser didn't run by itself, but left to the page to do frame by frame, from what
    traced() gave for 'blink.animations': {(name, why): how often}. One that a script started has no name (None).
    """
    names, left = {}, collections.Counter()
    for e in events:
        if e.get('name') != 'Animation':
            continue
        told = e.get('args', {}).get('data') or {}
        it = e.get('id2', {}).get('local') or e.get('id')
        names[it] = told.get('displayName') or names.get(it)
        if why := told.get('compositeFailed'):
            left[names[it], REASONS.get(why, f'reason {why}')] += 1
    return left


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


# ---------------- checks ----------------


class Checks:
    """A list of what's right (✓) and wrong (✗), printed as it's found out."""

    def __init__(self):
        """Nothing wrong so far."""
        self.wrong = 0

    def __call__(self, what, right, seen=''):
        """Say whether something (`what`) is as it should be (`right`), and what was `seen` instead, if not."""
        self.wrong += not right
        print(f'✓ {what}' if right else f'✗ {what}: {seen}')

    def end(self):
        """The last line: how many were wrong."""
        print(f'{self.wrong} wrong' if self.wrong else 'All as it should be')


# ---------------- pictures ----------------


def sheet(pictures, out, columns=6, shrink=1.0, tall=0, names=False):
    """Put pictures side by side on one, `columns` to a row, each made smaller by `shrink`. tall: make each
    of them this many pixels tall instead, with as many to a row as fit in 2600. names: with its file's
    name above each.
    """
    images = []
    for picture in pictures:
        image = Image.open(picture).convert('RGB')
        by = tall / image.height if tall else shrink
        image = image.resize((max(1, round(image.width * by)), max(1, round(image.height * by))), Image.LANCZOS)
        if names:
            image = ImageOps.expand(image, (0, 24, 0, 0), (30, 30, 30))
            ImageDraw.Draw(image).text((6, 3), pathlib.Path(picture).stem, fill=(255, 255, 255), font_size=15)
        images.append(image)
    rows = [images[i:i + columns] for i in range(0, len(images), columns)]
    if tall:
        rows = [[]]
        for image in images:
            if rows[-1] and sum(i.width + 6 for i in rows[-1]) + image.width > 2600:
                rows.append([])
            rows[-1].append(image)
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


# Windows of every shape, by name: --sizes takes these too, and 'all' for the lot.
SIZES = {
    'phones': '256x560,280x653,320x568,360x640,360x740,412x883,430x932',
    'sideways': '568x320,640x360,740x360,915x412',  # (phones on their side)
    'folding': '673x841,841x701,717x512',  # (opened out)
    'tablets': '600x960,768x1024,820x1180,1024x768,1180x820',
    'square': '800x800,960x900,1000x900',  # (a window on a computer can be any shape)
    'wide': '1280x800,1366x768,1920x1080,2560x1080',
}


def sizes(text):
    """'412x883,1280x800' as [(412, 883), (1280, 800)]. A name from SIZES stands for all of its windows."""
    named = {**SIZES, 'all': ','.join(SIZES.values())}
    return [tuple(int(n) for n in size.split('x')) for part in text.split(',') for size in named.get(part, part).split(',')]


def part(text, size):
    """A part of a window of this size, the way page.screenshot(clip=...) wants it. text: 'x0,y0,x1,y1', two of
    its corners, in CSS pixels or in % of the window ('40%,50%,85%,70%'), which suits any size; None for all of it.
    """
    corners = (text or '0,0,100%,100%').split(',')
    x0, y0, x1, y1 = (float(n[:-1]) / 100 * size[i % 2] if n.endswith('%') else float(n) for i, n in enumerate(corners))
    return {'x': x0, 'y': y0, 'width': x1 - x0, 'height': y1 - y0}


def folder(path):
    """The folder pictures go in, made if it isn't there."""
    path = pathlib.Path(path)
    path.mkdir(parents=True, exist_ok=True)
    return path


OUT = str(pathlib.Path(tempfile.gettempdir()) / 'lettersphere')  # where pictures go when nothing else is asked for
