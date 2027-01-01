#!/usr/bin/env python3
"""Do new versions reach players on the website, whole, at the right moment, and can they still play offline?

    python3 tools/claude/updates.py                          everything, in Chromium, Firefox and WebKit (fifteen minutes)
    python3 tools/claude/updates.py stays --browser webkit   one part, in one of them
    python3 tools/claude/updates.py --code main              the same with the code of a branch, tag or commit
    python3 tools/claude/updates.py --from v1.0.9            players have that version, and get the one that's here

  opened     an old version is saved on the device, and a new one is on the server: what does a player see who reloads the
             page (by its button, its address or from a script), or opens it in a new tab? And offline after that?
  stays      a tab that stays open: the player comes back to it on the menu, in a level, and with a pop-up open
  offline    a tab that goes offline while it waits to start the new version, and uploads that go wrong
  beta       the game and its beta, in a folder of the same website: does either one's update touch what the other has saved?
  preloaded  not a test of the game: what Safari would do if index.html listed the scripts with modulepreload.
             (It has to be asked for by name.) There it keeps using the old ones when a page is reloaded

The website is a copy in a temporary folder, on an Apache of its own with the game's .htaccess, as what browsers keep
depends on what that says. The new version has another VERSION, a js/app.js that has changed, and another name for a
script that only js/app.js imports. All scripts note which version they're of, so a page with some of each shows.

Needs Apache (sudo apt install apache2), and what lib.py needs, with Firefox and WebKit.
"""
import argparse, asyncio, atexit, contextlib, json, os, pathlib, re, shutil, signal, socket, subprocess, sys, tempfile, time
from playwright.async_api import Error, async_playwright
import lib

MODULES = pathlib.Path('/usr/lib/apache2/modules')
CONFIG = """
ServerRoot {base}
ServerName localhost
PidFile {base}/pid
ErrorLog {base}/errors
LogFormat "%U%q" asked
CustomLog {base}/asked asked
Listen 127.0.0.1:{port}
{modules}
TypesConfig /etc/mime.types
User www-data
Group www-data
DocumentRoot {base}/html
DirectoryIndex index.html
<Directory {base}/html>
  AllowOverride All
  Require all granted
</Directory>
"""
# what's on the website (as in .github/workflows/release.yml), without its server's side
OURS = 'index.html manifest.webmanifest sw.js favicon.ico favicon.svg icon.svg .htaccess css js data img audio solutions privacy gallery'.split()
OLD, NEW, NEWER = '9.0.0', '9.0.1', '9.0.2'
MOVED = 'reminder'  # the script with another name in each new version: only js/app.js imports it


class Site:
    """The website, on a server of its own."""

    def __init__(self, root, preloaded=False):
        """Put this copy of the game there, as version OLD. preloaded: list its scripts with modulepreload."""
        self.base = pathlib.Path(tempfile.mkdtemp(prefix='lettersphere-updates-'))
        atexit.register(shutil.rmtree, self.base, ignore_errors=True)
        self.base.chmod(0o755)  # (Apache is somebody else)
        self.html = self.base / 'html'
        self.preloaded = preloaded
        # (what's new on a server isn't kept for long by the browser itself, which would hide what sw.js doesn't have)
        self.time = time.time() - 150
        self.seen = 0
        self.put(root, OLD)
        with socket.socket() as s:
            s.bind(('127.0.0.1', 0))
            self.port = s.getsockname()[1]
        self.address = f'http://127.0.0.1:{self.port}/'
        modules = '\n'.join(f'LoadModule {m}_module {MODULES}/mod_{m}.so' for m in 'mpm_prefork authz_core mime dir rewrite headers deflate filter'.split())
        (self.base / 'config').write_text(CONFIG.format(base=self.base, port=self.port, modules=modules))
        self.up()
        atexit.register(self.down)

    def put(self, root, version, place=''):
        """Upload the game from a folder: as this version, and with the script that changes its name called after it.
        place: to this folder of the website ('beta/')."""
        html = self.html / place
        html.mkdir(exist_ok=True)
        for name in OURS:
            if (root / name).is_dir():
                shutil.copytree(root / name, html / name, dirs_exist_ok=True)
            else:
                shutil.copy(root / name, html / name)
        for old in (html / 'js').glob(f'{MOVED}-*.js'):
            old.unlink()
        moved = f'{MOVED}-{version}'
        (html / f'js/{MOVED}.js').rename(html / f'js/{moved}.js')
        self.change(f'{place}js/app.js', f"'./{MOVED}.js'", f"'./{moved}.js'")
        self.change(f'{place}sw.js', f"'{MOVED}'", f"'{moved}'")
        self.change(f'{place}js/config.js', r"VERSION: '[^']*'", f"VERSION: '{version}'")
        for script in (html / 'js').rglob('*.js'):
            # (one that has changed says so; the others are the same in both versions)
            mine = version if script.stem in ('app', 'config', moved) else 'any'
            name = script.relative_to(html / 'js')
            with script.open('a') as file:
                file.write(f"\n(globalThis.scriptsOf ??= {{}})['{name}'] = '{mine}';\n")
        if self.preloaded:
            links = ''.join(f'<link rel="modulepreload" href="js/{s.name}" />' for s in sorted((html / 'js').glob('*.js')) if s.stem != 'paint-worker')
            self.change(f'{place}index.html', '</title>', f'</title>{links}')
        # (unzipping gives every file the time of the version, and the server only knows whole seconds)
        self.time += 30
        for name in OURS:
            for file in [html / name, *(html / name).rglob('*')]:
                os.utime(file, (self.time, self.time))

    def change(self, name, old, new):
        """Change something in a file that's there. old: a regular expression, which has to be in it."""
        text, times = re.subn(old, lambda _: new, (self.html / name).read_text(), count=1)
        assert times, f'{old} is not in {name}'
        (self.html / name).write_text(text)

    def up(self):
        """Start the server."""
        self.server = subprocess.Popen(['apache2', '-DFOREGROUND', '-f', str(self.base / 'config')], start_new_session=True)
        for _ in range(100):
            with contextlib.suppress(OSError), socket.create_connection(('127.0.0.1', self.port), 1):
                return
            time.sleep(0.1)
        sys.exit('Apache did not start: is it installed? (sudo apt install apache2)')

    def down(self):
        """Stop it: to the page that's the same as having no connection."""
        if self.server.poll() is None:
            os.killpg(self.server.pid, signal.SIGTERM)
            self.server.wait()

    def asked(self):
        """What it was asked for since the last time."""
        lines = (self.base / 'asked').read_text().splitlines()
        self.seen, new = len(lines), lines[self.seen :]
        return new


# ---------------- the player ----------------

# Every time that a page of the game is loaded: does it start, and of which versions are its scripts? (Kept in the
# browser's storage, as the page may be loaded again at any moment.)
NOTES = """(() => {
    const id = String(performance.timeOrigin);
    // write down how it is now
    const note = () => {
        try {
            const loads = JSON.parse(localStorage.getItem('test-loads') ?? '{}');
            const versions = new Set(Object.values(globalThis.scriptsOf ?? {}).filter((v) => v !== 'any'));
            const started = !!document.getElementById('menu-level-label')?.textContent;
            loads[id] = { started, scripts: [...versions].sort().join(' and ') };
            localStorage.setItem('test-loads', JSON.stringify(loads));
        } catch {} // (a page without storage, such as about:blank)
    };
    setInterval(note, 50);
    addEventListener('pagehide', note);
})();"""

# So many ms later (the page's clock is ahead from then on), the player comes back from another tab.
RETURNS = """(ms) => {
    const now = Date.now.bind(Date);
    Date.now = () => now() + ms;
    for (const hidden of [true, false]) {
        Object.defineProperty(document, 'hidden', { value: hidden, configurable: true });
        Object.defineProperty(document, 'visibilityState', { value: hidden ? 'hidden' : 'visible', configurable: true });
        document.dispatchEvent(new Event('visibilitychange'));
    }
}"""

# The names of the game's copies on the device, and how many files are in each
COPIES = """(async () => {
    const found = {};
    for (const name of await caches.keys()) found[name] = (await (await caches.open(name)).keys()).length;
    return found;
})()"""
# The copies that have all the levels of the game in this folder ('/' or '/beta/')
WHOLE = """(async () => {
    const found = [];
    for (const name of await caches.keys())
        if (await (await caches.open(name)).match('%sdata/levels/pack-040.json', { ignoreSearch: true })) found.push(name);
    return found;
})()"""
WORDS = "(async () => !!(await caches.match('data/words/words-12.txt?v=%s')))()"  # is the last list of long words saved?


class Player:
    """Somebody with the game open in a tab."""

    def __init__(self, browser, site):
        """In this browser (Playwright's BrowserType), on this website."""
        self.browser, self.site = browser, site

    async def arrive(self):
        """Play for the first time, until all of the game is saved on the device, and come again."""
        # (with a profile on disk. Without one it's like a private window, where Safari's engine loses saved files)
        profile = tempfile.mkdtemp(prefix='lettersphere-profile-')
        atexit.register(shutil.rmtree, profile, ignore_errors=True)
        self.context = await self.browser.launch_persistent_context(profile, viewport=dict(width=412, height=883))
        data = {f'lettersphere:{k}': json.dumps(v) for k, v in lib.save().items()}
        fill = f'if (!localStorage.length) for (const [k, v] of Object.entries({json.dumps(data)})) localStorage.setItem(k, v);'
        await self.context.add_init_script(fill + NOTES)
        await self.new_tab()
        if not await self.until(f'(async () => {WORDS % OLD} && !!navigator.serviceWorker.controller)()', 90):
            sys.exit('The game was not saved on the device')
        self.first = await self.loads()
        await self.page.reload()
        await self.until("!!document.getElementById('menu-level-label')?.textContent")
        # (and until the browser has looked at sw.js, as it does by itself a moment after a page was loaded)
        await self.page.wait_for_timeout(6000)
        return self

    async def new_tab(self, where=''):
        """Open the game in a new tab. where: on this screen."""
        self.page = await self.context.new_page()
        await self.page.goto(self.site.address + where)

    async def until(self, code, seconds=20):
        """Wait until this is true on the page. Gives whether it was in time. (It may be loaded again meanwhile.)"""
        end = time.time() + seconds
        while time.time() < end:
            with contextlib.suppress(Error):
                if await self.page.evaluate(code):
                    return True
            await asyncio.sleep(0.15)
        return False

    async def loads(self):
        """How often the page was loaded since forget(): for each, whether it started and of which version it was."""
        for _ in range(20):
            with contextlib.suppress(Error):
                loads = await self.page.evaluate("JSON.parse(localStorage.getItem('test-loads') ?? '{}')")
                return [load['scripts'] if load['started'] else f"not started ({load['scripts']})" for _, load in sorted(loads.items(), key=lambda one: float(one[0]))]
            await asyncio.sleep(0.2)
        return ['nothing']

    async def forget(self):
        """Count the loads from here on. (The page that's open isn't one of them.)"""
        await self.page.evaluate("localStorage.removeItem('test-loads')")
        await self.page.wait_for_timeout(150)
        return await self.loads()

    async def version(self):
        """Which version is running now."""
        return (await self.loads())[-1]

    async def returns(self, seconds):
        """Come back to the tab, this much later."""
        await self.page.evaluate(RETURNS, seconds * 1000)

    async def saved(self, version):
        """Wait for a version to be saved on the device, and to be the only one there."""
        return await self.until(f"{COPIES}.then((c) => Object.keys(c).join() === 'lettersphere-{version}')", 40)

    async def leave(self):
        """Close everything."""
        await self.context.close()


# ---------------- the parts ----------------


async def opened(browser, roots, check, preloaded=False):
    """The page is loaded again after an update, in every way there is."""
    for how in ('reloads the page', 'goes to its address again', 'opens it in a new tab', 'chooses another language (the page loads itself again)'):
        site = Site(roots[0], preloaded)
        player = await Player(browser, site).arrive()
        if how.startswith('reloads'):
            check("a first visit doesn't load itself again when the game is saved", player.first == [OLD], player.first)
        await player.forget()
        site.put(roots[1], NEW)
        if how.startswith('reloads'):
            await player.page.reload()
        elif how.startswith('goes'):
            await player.page.goto(site.address)
        elif how.startswith('opens'):
            await player.page.close()
            await player.new_tab()
        else:
            await player.page.evaluate('location.reload()')
        await player.page.wait_for_timeout(7000)
        # (the first is the page from before, which still wrote on its way out)
        loads = (await player.loads())[0 if how.startswith('opens') else 1 :]
        if how.startswith('opens') and loads[:1] == [OLD]:
            loads.pop(0)
        check(f'who {how} has the new version at once, and all of it', loads[:1] == [NEW], loads)
        check('   and it stays there, without loading itself again', len(loads) == 1, loads)
        check('   it is saved on the device, and the old one is gone', await player.saved(NEW), await player.page.evaluate(COPIES))
        check('   with the lists of long words', await player.until(WORDS % NEW), 'not there')
        site.down()
        await player.forget()
        await player.page.reload()
        await player.page.wait_for_timeout(1500)
        check('   and it can be played offline', await player.version() == NEW, await player.loads())
        await player.leave()


async def stays(browser, roots, check):
    """A tab that stays open while new versions come."""
    menu = "!!document.querySelector('[data-screen=\"menu\"].active')"
    site = Site(roots[0])
    player = await Player(browser, site).arrive()
    page = player.page
    site.put(roots[1], NEW)
    site.asked()
    await player.returns(5)
    await page.wait_for_timeout(1500)
    check('who is back after some seconds causes no check', not any('newest' in one for one in site.asked()), 'it was asked')
    await player.returns(3600)
    there = await player.until(f"{menu} && globalThis.scriptsOf?.['app.js'] === '{NEW}'", 30)
    check('who comes back to the menu later gets the new version', there, await player.loads())
    check('   all of it', await player.version() == NEW, await player.loads())
    if not there:  # (the rest would wait for what doesn't come)
        return await player.leave()

    # in a level
    await player.saved(NEW)
    await page.wait_for_timeout(2500)
    await page.click('[data-action="play"]')
    await page.wait_for_timeout(1500)
    site.put(roots[1], NEWER)
    await player.returns(3600)
    check('in a level it is fetched too', await player.saved(NEWER), await page.evaluate(COPIES))
    await page.wait_for_timeout(2500)
    playing = "!!document.querySelector('[data-screen=\"play\"].active')"
    check('   but the level goes on', await page.evaluate(playing) and await player.version() == NEW, await player.loads())
    site.asked()
    await player.returns(3600)
    await page.wait_for_timeout(1500)
    check('   and nothing is asked for twice', not any('newest' in one for one in site.asked()), 'it was asked')
    await page.evaluate("location.hash = '#/menu'")
    check('   until the player is back at the menu', await player.until(f"{menu} && globalThis.scriptsOf?.['app.js'] === '{NEWER}'"), await player.loads())

    # with a pop-up open on the menu
    await player.saved(NEWER)
    await page.wait_for_timeout(2500)
    await page.click('#btn-help-menu')
    site.put(roots[1], '9.0.3')
    await player.returns(3600)
    await player.saved('9.0.3')
    await page.wait_for_timeout(2500)
    shown = "!document.getElementById('help-overlay').hidden"
    check('with a pop-up open on the menu, it waits', await page.evaluate(shown) and await player.version() == NEWER, await player.loads())
    await page.keyboard.press('Escape')
    check('   until that is closed', await player.until("globalThis.scriptsOf?.['app.js'] === '9.0.3'"), await player.loads())

    # browsers look at sw.js now and then by themselves, under the number of the version that's in use
    await player.saved('9.0.3')
    await page.wait_for_timeout(6000)
    await player.forget()
    await player.returns(3600)
    await page.wait_for_timeout(1000)
    site.put(roots[1], '9.0.4')
    await page.evaluate('navigator.serviceWorker.getRegistration().then((r) => r.update()).then(() => {})')
    check('a browser that finds the new sw.js first gets the new version too', await player.until("globalThis.scriptsOf?.['app.js'] === '9.0.4'", 40), await player.loads())
    check('   and it is saved under its own number', await player.saved('9.0.4'), await page.evaluate(COPIES))
    await page.wait_for_timeout(4000)
    loads = await player.loads()
    check('   and the page was loaded again only once', loads == ['9.0.3', '9.0.4'], loads)
    await player.leave()


async def offline(browser, roots, check):
    """A tab that stays open without a connection, and uploads that go wrong."""
    site = Site(roots[0])
    player = await Player(browser, site).arrive()
    page = player.page
    await page.click('[data-action="play"]')
    await page.wait_for_timeout(1500)
    # no connection, when it looks for a new version
    site.down()
    await player.returns(3600)
    await page.wait_for_timeout(1500)
    site.up()
    check('without a connection nothing happens', await player.version() == OLD, await player.loads())
    # an upload without one of the files that are saved
    site.put(roots[1], NEW)
    lost = site.html / 'js/wheel.js'
    kept = lost.rename(site.base / 'wheel.js')
    await player.returns(3600)
    await page.wait_for_timeout(6000)
    copies = await page.evaluate(COPIES)
    check("a new version that isn't whole isn't taken", await player.version() == OLD and copies.get(f'lettersphere-{OLD}', 0) > 150, copies)
    kept.rename(lost)
    await player.returns(3600)
    check('   it is when it is whole', await player.saved(NEW), await page.evaluate(COPIES))
    check('   with the lists of long words', await player.until(WORDS % NEW), 'not there')
    # the old version is still in the tab, in a level, and its copy is gone: a level from a pack that it hasn't read yet,
    # and words as long as it hasn't needed yet
    site.down()
    level = "import('/js/levels.js').then(({ Levels }) => Levels.get(1500)).then((level) => !!level, () => false)"
    check('offline, the old version can still go to other levels', await page.evaluate(level), 'no level')
    words = f"fetch('data/words/words-12.txt?v={OLD}').then((r) => r.ok, () => false)"
    check('   and read its lists of words', await page.evaluate(words), 'no words')
    await page.evaluate("location.hash = '#/menu'")
    started = "globalThis.scriptsOf?.['app.js'] === '%s' && !!document.getElementById('menu-level-label')?.textContent" % NEW
    check('   and at the menu the new one starts, offline too', await player.until(started), await player.loads())
    check('   all of it', await player.version() == NEW, await player.loads())
    await player.leave()
    # something on the way (a company's proxy, say) keeps giving old files, though there's a new number
    site = Site(roots[0])
    player = await Player(browser, site).arrive()
    (site.html / 'js/number.js').write_text(f"VERSION: '{NEW}',")
    with (site.html / '.htaccess').open('a') as file:
        file.write('\nRewriteEngine On\nRewriteCond %{QUERY_STRING} ^newest$\nRewriteRule ^js/config\\.js$ js/number.js [L]\n')
    await player.forget()
    await player.returns(3600)
    await player.page.wait_for_timeout(25000)
    loads = await player.loads()
    check("an old version that won't go away doesn't load itself again and again", loads in ([OLD], [OLD, OLD]), loads)
    await player.leave()


async def beta(browser, roots, check):
    """The game at the top of the website and its beta in a folder, both open in one browser."""
    site = Site(roots[0])
    player = await Player(browser, site).arrive()

    async def both(what, main, beta):
        """After this happened: is there one whole copy of each, and do they start offline, as these versions?"""
        for folder in ('/', '/beta/'):
            await player.until(f'{WHOLE % folder}.then((names) => names.length === 1)', 15)
        copies = [await player.page.evaluate(WHOLE % folder) for folder in ('/', '/beta/')]
        check(f'{what}: one copy of each is on the device', all(len(names) == 1 for names in copies), copies)
        site.down()
        for name, folder, version in (('game', '', main), ('beta', 'beta/', beta)):
            await player.page.close()
            with contextlib.suppress(Error):  # (the browser's own page, when there's nothing to show)
                await player.new_tab(folder)
            await player.page.wait_for_timeout(1500)
            level = "import('%s').then(({ Levels }) => Levels.get(1900)).then((level) => !!level, () => false)" % f'/{folder}js/levels.js'
            plays = False
            with contextlib.suppress(Error):
                plays = await player.version() == version and await player.page.evaluate(level)
            check(f'   and the {name} can be played offline', plays, await player.loads())
        site.up()

    async def visit(folder):
        """Open one of the two, and give it the time to save itself."""
        with contextlib.suppress(Error):
            await player.page.close()
        await player.new_tab(folder)
        await player.page.wait_for_timeout(8000)

    site.put(roots[1], NEW, 'beta/')
    await visit('beta/')
    await both('the beta was opened', OLD, NEW)
    strays = """(async () => {
        let found = 0;
        for (const name of await caches.keys()) {
            const files = (await (await caches.open(name)).keys()).map(({ url }) => new URL(url).pathname);
            const own = files.filter((file) => file.startsWith('/beta/')).length;
            found += Math.min(own, files.length - own);
        }
        return found;
    })()"""
    check("   and no copy has files of the other's", await player.page.evaluate(strays) == 0, await player.page.evaluate(strays))
    site.put(roots[1], NEW)
    await visit('')
    await both('the game got the same version', NEW, NEW)
    site.put(roots[1], NEWER, 'beta/')
    await visit('beta/')
    await both('the beta got a new one', NEW, NEWER)

    # the Offline dictionary (with only two files, and another version of it on the beta)
    definitions = "import('%sjs/offline-dictionary.js').then(({ OfflineDictionary: d }) => %s)"
    for place, version in (('', 'one'), ('beta/', 'two')):
        (site.html / place / 'data/definitions/manifest.json').write_text(json.dumps({'version': version, 'bytes': 9, 'files': ['aa', 'ab']}))
        await visit(place)
        await player.page.evaluate(definitions % (f'/{place}', 'd.download().then(() => {})'))
        check(f"the Offline dictionary is saved on {'the beta' if place else 'the game'}", await player.page.evaluate(definitions % (f'/{place}', 'd.savedVersion()')) == version, await player.page.evaluate(COPIES))
    await visit('')
    check("   and that doesn't take the game's", await player.page.evaluate(definitions % ('/', 'd.savedVersion()')) == 'one', await player.page.evaluate(COPIES))
    await visit('beta/')
    await player.page.evaluate(definitions % ('/beta/', 'd.remove()'))
    await visit('')
    check('   and nor does deleting it there', await player.page.evaluate(definitions % ('/', 'd.savedVersion()')) == 'one', await player.page.evaluate(COPIES))
    site.put(roots[1], NEWER)
    (site.html / 'data/definitions/manifest.json').write_text(json.dumps({'version': 'one', 'bytes': 9, 'files': ['aa', 'ab']}))
    await visit('')
    check("the game's own update keeps its dictionary", await player.page.evaluate(definitions % ('/', 'd.savedVersion()')) == 'one', await player.page.evaluate(COPIES))
    await player.leave()


PARTS = {'opened': opened, 'stays': stays, 'offline': offline, 'beta': beta}


async def main(a):
    """The parts asked for, in every browser asked for."""
    here = lib.old_copy(a.code) if a.code else lib.REPO
    roots = (lib.old_copy(a.before) if a.before else here), here
    check = lib.Checks()
    async with async_playwright() as p:
        for name in a.browser.split(','):
            browser = getattr(p, name)
            for part in a.parts or PARTS:
                print(f'\n{name}: {part}', flush=True)
                if part == 'preloaded':
                    await opened(browser, roots, check, preloaded=True)
                else:
                    await PARTS[part](browser, roots, check)
    check.end()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('parts', nargs='*', metavar='part', help='opened, stays, offline, beta or preloaded (without any: all but the last)')
    parser.add_argument('--browser', default='chromium,firefox,webkit', help='one or more of these')
    parser.add_argument('--code', metavar='REF', help='with the code of this branch, tag or commit')
    parser.add_argument('--from', dest='before', metavar='REF', help="players have this version's code at first")
    asyncio.run(main(parser.parse_args()))
