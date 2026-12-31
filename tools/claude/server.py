#!/usr/bin/env python3
"""The game's server, tried on this computer: PHP's own web server, with an empty database in a
folder that's thrown away. Nothing here goes near the real one. A list of ✓ and ✗.

    python3 tools/claude/server.py                  all of it
    python3 tools/claude/server.py requests         one part

  requests    over a thousand odd requests, to the leaderboard and to cloud saves: every one gets an
              answer in JSON, none stops the server, and PHP has nothing to complain about
  devices     the game with the server behind it: a name, scores, the boards, and one cloud save
              between three devices
  moderation  the moderation page, with players' names made to cause trouble: every tab at two sizes,
              and everything that can be done to a player, a save, a word, an event and their feedback
  tokens      new token levels, on the beta first: Global Stats counts by them, and the main site, which
              shares the database, doesn't undo that
  codes       the themes' codes: Theme Stats counts each, of two digits or three, and nothing that isn't one;
              and the game names a theme with three

Needs PHP with SQLite, and what lib.py needs.
"""
import argparse, asyncio, base64, contextlib, gzip, json, os, pathlib, random, re, shutil, socket, subprocess, tempfile, time, urllib.error, urllib.request
from playwright.async_api import async_playwright
import lib

PASSWORD = 'a password for testing'
CODE = '7K2QX9MBRT4H'  # (a cloud save's)
HTML = '<img src=x onerror="window.ran=1">'  # (a name that runs a script, if it's ever put in a page as it is)
SUBMIT = {'action': 'submit', 'id': '1234567890', 'name': 'Tester', 'level': '12', 'stars': 5, 'timeMs': 90000, 'hints': 1, 'freeHints': 0,
          'bonus': 2, 'theme': '10', 'shuffle': False, 'totalStars': 30, 'levelsDone': 5, 'highestLevel': 12, 'playedAgo': 5}
FEEDBACK = {'action': 'feedback', 'id': '1234567890', 'name': 'Tester', 'key': 'made-up-for-testing-1', 'kind': 'word', 'reason': 'rude', 'word': 'zymurgy',
            'text': 'why', 'level': '12', 'ago': 5, 'about': {'version': '1.0.3', 'app': 'Android app', 'device': 'Android 14', 'language': 'es', 'theme': 'reef', 'size': '412 × 883'}}
PUT = {'action': 'put', 'code': CODE, 'data': 'H4sIAAAAAAAA', 'enc': 'gzip', 'progress': 5, 'force': False,
       'summary': {'name': 'Tester', 'level': 5, 'stars': 9, 'levels': 5, 'dailies': 0, 'device': 'a phone'}}


@contextlib.contextmanager
def server(folder=None):
    """The game's website with its server. Gives (its address, a function that reads what PHP
    complained about: warnings and errors of its own, not the notes that the game's server writes).
    folder: one with a website of its own in it, in site/lettersphere/. The database goes there too, in
    data/, and all of it is thrown away in the end.
    """
    if not folder:
        folder = pathlib.Path(tempfile.mkdtemp(prefix='lettersphere-server-'))
        (folder / 'site').mkdir()
        (folder / 'site/lettersphere').symlink_to(lib.REPO)
    with socket.socket() as s:
        s.bind(('127.0.0.1', 0))
        port = s.getsockname()[1]
    log = folder / 'errors.txt'
    env = {**os.environ, 'LETTERSPHERE_DATA': str(folder / 'data'), 'PHP_CLI_SERVER_WORKERS': '4'}
    (folder / 'data').mkdir()
    subprocess.run(['php', str(lib.REPO / 'api/admin.php'), 'set-password'], input=f'{PASSWORD}\n{PASSWORD}\n', text=True, env=env, check=True, capture_output=True)
    php = subprocess.Popen(
        ['php', '-d', 'log_errors=1', '-d', f'error_log={log}', '-d', 'display_errors=0', '-S', f'127.0.0.1:{port}', '-t', str(folder / 'site')],
        env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True,
    )
    try:
        for _ in range(50):
            with contextlib.suppress(OSError), socket.create_connection(('127.0.0.1', port), 0.2):
                break
            time.sleep(0.1)
        yield f'http://127.0.0.1:{port}/lettersphere/', lambda: '\n'.join(line for line in log.read_text().splitlines() if 'PHP ' in line) if log.exists() else ''
    finally:
        os.killpg(php.pid, 15)  # (its workers with it)
        shutil.rmtree(folder, ignore_errors=True)


def ask(address, body, **headers):
    """Send a request (an object, or bytes as they are), and more headers if there are any. Gives the status and the reply's bytes."""
    data = body if isinstance(body, bytes) else json.dumps(body).encode()
    try:
        with urllib.request.urlopen(urllib.request.Request(address, data=data, headers={'Content-Type': 'text/plain', **headers}), timeout=20) as reply:
            return reply.status, reply.read()
    except urllib.error.HTTPError as e:
        return e.code, e.read()


# What an odd request can have in the place of anything.
JUNK = [None, True, False, 0, -1, 1.5, 1e308, 2**63, -(2**63), '', 'x', 'é', '\0', "'; DROP TABLE scores;--", HTML, '../../etc/passwd', 'a' * 5000,
        [], {}, [None], {'a': 1}, ['x', ['y']], '😀' * 20, '\u202eabc', '1234567890', '0000000000', 'daily-2026-02-30', 'daily-9999-12-31',
        'daily-2025-12-31', '12', '0', '-1', '99999', '01']
# Requests that aren't even an object.
BROKEN = [b'', b'null', b'[]', b'{}', b'"x"', b'{', b'\xff\xfe', b'{"id":"1234567890"', b'[' * 3000, json.dumps(SUBMIT).encode() + b' ' * 5000,
          b'{"action":"submit","id":"1234567890","name":"\xff\xff"}']


def odd(request, dice, actions):
    """The request, for any one of `actions`, with up to three of its fields changed to something odd, or left
    out. dice: the random numbers.
    """
    request = {**json.loads(json.dumps(request)), 'action': dice.choice(actions)}
    for key in dice.sample(list(request), dice.choice([0, 1, 1, 2, 3])):
        if isinstance(request[key], dict) and dice.random() < 0.7:
            request[key][dice.choice(list(request[key]))] = dice.choice(JUNK)
        else:
            request[key] = dice.choice(JUNK)
        if dice.random() < 0.15:
            del request[key]
    return request


async def requests(check):
    """Odd requests (odd() and BROKEN), over a thousand, to the leaderboard and to cloud saves: every one gets an
    answer in JSON, and PHP has nothing to complain about.
    """
    dice = random.Random(5)
    board = {**SUBMIT, 'offset': 25, 'period': 'week', 'event': 1}
    asked = [(file, raw) for raw in BROKEN for file in ('leaderboard.php', 'cloud.php')]
    asked += [('leaderboard.php', odd(board, dice, ['submit', 'top', 'stars', 'events', 'claim', 'global', 'words', 'x', ''])) for _ in range(900)]
    asked += [('leaderboard.php', {**odd(FEEDBACK, dice, ['feedback']), 'id': f'{dice.randrange(10**10):010d}'}) for _ in range(300)]
    asked += [('cloud.php', odd(PUT, dice, ['put', 'get', 'delete', 'x'])) for _ in range(300)]
    with server() as (address, complaints):
        wrong, answers = [], {}
        for file, body in asked:
            status, reply = ask(f'{address}api/{file}', body)
            answers[status] = answers.get(status, 0) + 1
            try:
                json.loads(reply)
            except ValueError:
                wrong.append(f'{file} {status}: not JSON, for {str(body)[:150]}')
            if status >= 500:
                wrong.append(f'{file} {status}: {reply[:100]}, for {str(body)[:150]}')
        check(f'{len(asked)} odd requests: every one gets an answer ({", ".join(f"{n} × {status}" for status, n in sorted(answers.items()))})', not wrong, wrong[:5])
        check('and PHP has nothing to complain about', not complaints(), complaints()[:800])
        # (none of those got in after the first ten: that many from one address in ten minutes)
        check('and only ten messages from one address in ten minutes', answers.get(429, 0) > 0 and ask(f'{address}api/leaderboard.php', {**FEEDBACK, 'key': 'another-one-for-testing'})[0] == 429, answers)
        status, reply = ask(f'{address}api/leaderboard.php', {**SUBMIT, 'level': '30', 'stars': 12, 'timeMs': 10, 'hints': 0, 'bonus': 0})
        check("a level can't be won in no time at all", json.loads(reply).get('rejected') or status >= 400, reply[:200])


async def go(page, screen, wait=900):
    """Go to a screen of the game, as a link would."""
    await page.evaluate("(s) => { location.hash = '#/' + s; }", screen)
    await page.wait_for_timeout(wait)


async def device(browser, address, on='#/menu', changes=None):
    """A new device with the game open on it. page.problems fills with its errors. changes: files to give it
    instead of the real ones, as in lib.browser().
    """
    context = await browser.new_context(viewport=dict(width=412, height=883), service_workers='block', accept_downloads=True)
    await context.route(lambda url: url.startswith('http') and not url.startswith(address), lambda route: route.abort())
    for file, text in (changes or {}).items():
        await context.route(address + file, lambda route, request, text=text: route.fulfill(body=text, content_type='text/javascript'))
    page = await context.new_page()
    page.problems = []
    page.on('pageerror', lambda e: lib.noted('error', str(e), page.problems))
    page.on('console', lambda m: lib.noted('console', m.text, page.problems) if m.type == 'error' else None)
    await page.clock.install()
    await page.goto(address + on)
    await page.wait_for_timeout(1500)
    return page


async def win(page, level):
    """Win the level that's open, in a time that the server believes."""
    *words, last = lib.level_words(level)
    for word in words:
        await lib.typed(page, word)
    await page.clock.fast_forward(25000)
    await lib.typed(page, last)
    await page.wait_for_timeout(1500)


async def devices(check):
    """The game with the server behind it, on three devices."""

    async def saves(page):
        """Wait until it has saved online, or been told that it's behind."""
        await page.clock.fast_forward(16500)
        for _ in range(40):  # (10 s at most: on a busy computer it can take a while)
            await page.wait_for_timeout(250)
            if not await lib.saved(page, 'cloudDirty') or (await lib.saved(page, 'cloudStatus') or {}).get('behind'):
                break
        await page.wait_for_timeout(300)

    async def load(page, code):
        """Load the save with this code, in Options."""
        await page.fill('#cloud-load-input', code)
        await page.keyboard.press('Enter')
        await page.wait_for_timeout(900)
        await page.click('#confirm-yes')
        await page.wait_for_timeout(2000)

    with server() as (address, complaints):
        async with async_playwright() as p:
            browser = await p.chromium.launch()
            one = await device(browser, address, '#/name')
            await one.fill('#name-input', 'Zoë 😀 Long name')
            await one.keyboard.press('Enter')
            await one.wait_for_timeout(700)
            name = await lib.saved(one, 'playerName')
            check('a long name is cut to 12', len(name.encode('utf-16-le')) // 2 <= 12, name)
            await one.click('.screen.active [data-action=play]')
            await one.wait_for_timeout(900)
            await win(one, 1)
            await one.keyboard.press('Enter')
            await one.wait_for_timeout(700)
            await win(one, 2)
            await go(one, 'scores')
            for card in ('.stars-card', '.score-card:not(.stars-card)'):
                await one.evaluate('(card) => document.querySelector(`#scores-list ${card} .score-head`).click()', card)
                await one.wait_for_timeout(900)
                check(f"the player is on {'the Stars board' if card == '.stars-card' else 'a level’s'}", name in await one.inner_text(f'#scores-list {card}.open'))
            await go(one, 'global', 1500)
            check('Global Stats have numbers', '2' in await one.inner_text('#global-page'), await one.inner_text('#global-page'))
            await go(one, 'play')
            await one.keyboard.press('Enter')
            await one.wait_for_timeout(700)
            await one.click('#btn-hint')

            # cloud save: on, and loaded on a second device
            await go(one, 'options')
            await one.click('#cloud-code')
            code = await one.inner_text('#cloud-code')
            player = await lib.saved(one, 'playerId')
            await saves(one)
            two = await device(browser, address, '#/options')
            await load(two, code)
            check('a second device has the progress', await lib.saved(two, 'currentLevel') == 3 and await lib.saved(two, 'playerId') == player)
            started = (await lib.saved(two, 'progress') or {}).get('3')
            check('and the level as it was left', started and len(started['hinted']) == 1, started)
            await go(two, 'play')
            await win(two, 3)
            await two.keyboard.press('Enter')
            await two.wait_for_timeout(700)
            await win(two, 4)
            await saves(two)

            # the first one is behind it now
            await go(one, 'play')
            await win(one, 3)
            await go(one, 'options')
            await saves(one)
            check('the first is told that it is behind, and keeps its own until the player chooses', await one.is_visible('#cloud-behind') and await lib.saved(one, 'currentLevel') == 4)
            await one.click('#btn-cloud-take')
            await one.wait_for_timeout(900)
            await one.click('#confirm-yes')
            await one.wait_for_timeout(2000)
            check('it can take the online save', await lib.saved(one, 'currentLevel') == 5 and not await one.is_visible('#cloud-behind'), await lib.saved(one, 'currentLevel'))

            # a new player ID goes online by itself
            await go(one, 'options')
            await one.click('#player-id')
            await one.fill('#player-id', '9876543210')
            await one.keyboard.press('Enter')
            await one.wait_for_timeout(300)
            await saves(one)
            three = await device(browser, address, '#/options')
            await load(three, code)
            check('a changed player ID is in the online save', await lib.saved(three, 'playerId') == '9876543210', await lib.saved(three, 'playerId'))
            await go(three, 'options')
            await three.click('#opt-cloud')
            await three.wait_for_timeout(400)
            await three.click('#confirm-yes')
            await three.wait_for_timeout(1200)
            check('cloud save can be switched off', not await three.is_checked('#opt-cloud'))
            for number, page in enumerate((one, two, three), 1):
                check(f'no errors on device {number}', not page.problems, page.problems)
            await browser.close()
        check('and PHP has nothing to complain about', not complaints(), complaints()[:800])


async def moderation(check):
    """The moderation page, with names made to cause trouble: signing in, every tab at two sizes, and everything
    that can be done to a player, a save, a word and an event.
    """
    names = ['<b>x</b>', 'o\'Neil "q"', '&lt;i&gt;', '😀😀😀', 'Ana', 'Jose']
    save = {**PUT, 'data': base64.b64encode(gzip.compress(json.dumps({'app': 'lettersphere', 'version': 1, 'data': {'currentLevel': 5}}).encode())).decode()}
    with server() as (address, complaints):
        for i, name in enumerate(names):
            status, reply = ask(f'{address}api/leaderboard.php', {**SUBMIT, 'id': f'100000000{i}', 'name': name, 'timeMs': 90000 + i, 'totalStars': 30 + i})
            assert status == 200, reply
        ask(f'{address}api/leaderboard.php', {**SUBMIT, 'id': '1000000000', 'name': names[0], 'stars': 12, 'timeMs': 10, 'hints': 0, 'bonus': 0})  # (one for Rejected)
        # what they played on: made to cause trouble, not said (an older app: the request comes from it), and an older score that comes later
        for i, more, headers in (
            (3, {'device': HTML}, {}),
            (4, {}, {'Origin': 'https://localhost'}),
            (5, {'device': 'Windows app'}, {}),
            (5, {'device': 'Android app', 'level': '11', 'playedAgo': 9000}, {}),
        ):
            status, reply = ask(f'{address}api/leaderboard.php', {**SUBMIT, 'id': f'100000000{i}', 'name': names[i], **more}, **headers)
            assert status == 200, reply
        for code in (CODE, CODE[:-1] + 'J'):
            status, reply = ask(f'{address}api/cloud.php', {**save, 'code': code, 'summary': {**PUT['summary'], 'name': HTML[:40], 'device': HTML[:40]}})
            assert status == 200, reply
        ask(f'{address}api/cloud.php', {'action': 'delete', 'code': CODE[:-1] + 'J'})  # (switched off: a copy is kept for a while)
        answer = lib.level_words(12)[0]
        for more in (
            {'id': '1000000000', 'name': names[0], 'key': 'feedback-for-testing-1'},
            {'id': '1000000000', 'name': names[0], 'key': 'feedback-for-testing-1', 'text': 'sent twice'},  # (the same one: kept once)
            {'id': '1000000000', 'name': names[0], 'key': 'feedback-for-testing-2', 'reason': 'notWord', 'text': HTML},  # (takes the place of the first)
            {'id': '1000000001', 'key': 'feedback-for-testing-3', 'name': HTML[:12], 'about': {'app': HTML, 'device': 7, 'language': HTML, 'more': 'x'}},
            {'id': '1000000009', 'key': 'feedback-for-testing-4', 'kind': 'clue', 'reason': 'gives', 'word': answer, 'text': ''},
            {'id': '1000000009', 'key': 'feedback-for-testing-5', 'kind': 'problem', 'reason': '', 'word': '', 'text': f'{HTML}\n\n\n\nline two', 'level': '', 'ago': 90000},
        ):
            status, reply = ask(f'{address}api/leaderboard.php', {**FEEDBACK, **more})
            assert status == 200, reply
        bad = [{'kind': 'x'}, {'reason': 'x'}, {'word': ''}, {'word': 'not one'}, {'reason': 'other', 'text': ' \n '}, {'kind': 'idea', 'reason': '', 'word': ''}, {'key': 'short'}]
        bad[5]['text'] = ''
        got = [ask(f'{address}api/leaderboard.php', {**FEEDBACK, 'key': 'feedback-for-testing-6', **more})[0] for more in bad]
        check("feedback with something wrong in it isn't taken, for good (422)", set(got) == {422}, got)
        async with async_playwright() as p:
            browser = await p.chromium.launch()
            for width, height in [(412, 883), (1280, 900)]:
                context = await browser.new_context(viewport=dict(width=width, height=height), accept_downloads=True)
                await context.route(lambda url: url.startswith('http') and not url.startswith(address), lambda route: route.abort())
                page, problems = await context.new_page(), []
                page.on('pageerror', lambda e: lib.noted('error', str(e), problems))
                page.on('console', lambda m: lib.noted('console', m.text, problems) if m.type == 'error' else None)
                page.on('dialog', lambda d: asyncio.ensure_future(d.accept()))

                async def sign_in(password):
                    """Type a password and press Enter."""
                    await page.fill('#password', password)
                    await page.keyboard.press('Enter')
                    await page.wait_for_timeout(1300)

                async def tab(which):
                    """Open one of the tabs."""
                    await page.click(f'[data-tab={which}]')
                    await page.wait_for_timeout(700)

                await page.goto(address + 'admin/')
                await sign_in('not the password')
                check(f'{width} px: a wrong password is refused', await page.inner_text('#signin-error') and not await page.is_visible('#app'))
                await sign_in(PASSWORD)
                check('the right one is not', await page.is_visible('#app'))
                for which in ('players', 'feedback', 'rejected', 'log', 'events', 'words', 'saves'):
                    await tab(which)
                    words = await page.inner_text('#app')
                    odd_ones = [word for word in ('undefined', 'NaN', '[object') if word in words]
                    wide = await page.evaluate('document.scrollingElement.scrollWidth - innerWidth')
                    check(f'{which}: nothing odd, and no sideways scrolling', not odd_ones and wide <= 0, (odd_ones, wide))
                check("nothing in a player's name is run as HTML", not await page.evaluate("window.ran || document.querySelectorAll('#app img').length"))

            # (the big window from here) feedback: a word with two reports, a clue, and a message
            async def thing(which):
                """What the Feedback tab says about one of them (by some text that's in it), or '' if it isn't there."""
                found = page.locator('#feedback .row', has_text=which)
                return await found.first.inner_text() if await found.count() else ''

            async def press(which, button):
                """Press one of the buttons under it. (It may ask first: yes.) Gives the number on the tab."""
                await page.locator('#feedback .row', has_text=which).first.locator(f'[data-fb={button}]').click()
                await page.wait_for_timeout(900)
                return await page.inner_text('#feedback-count')

            async def show(which):
                """Waiting ('open'), or 'done'."""
                await page.click(f'[data-show={which}]')
                await page.wait_for_timeout(700)

            await tab('feedback')
            check('three things are waiting: the tab says so, and the title', await page.inner_text('#feedback-count') == '3' and (await page.title()).startswith('(3)'), await page.title())
            word = await thing('ZYMURGY')
            check('a word reported by two players is one thing, with what it means', '2 reports' in word and 'Rude' in word and 'Not a real word' in word and HTML in word and 'zymology' in word, word)
            check('with a new report of it instead of the old one', 'why' in word and word.count('Tester') + word.count(names[0]) >= 1, word)
            clue = await thing('Gives the word away')
            check("an answer says where it is, and can't be taken out here", 'Answer on level 12' in clue and 'Remove from the game' not in clue, clue)
            check('a message as it was written, with no more than one empty line', f'{HTML}\n\nline two' in await thing('line two') and '1 d ago' in await thing('line two'), await thing('line two'))
            check('Remove from the game: done, and off the list', await press('ZYMURGY', 'remove') == '2' and not await thing('ZYMURGY'))
            check('and the game is told', 'zymurgy' in ask(f'{address}api/leaderboard.php', {'action': 'words', 'id': '1000000005'})[1].decode())
            await page.fill('#feedback-search', '1000000009')
            await page.keyboard.press('Enter')
            await page.wait_for_timeout(700)
            check("a player's feedback, found by the ID", await page.locator('#feedback .row').count() == 2)
            await page.fill('#feedback-search', '')
            await page.keyboard.press('Enter')
            await page.wait_for_timeout(700)
            await show('done')
            check('it is under Done, marked as removed', 'Removed' in await thing('ZYMURGY'), await thing('ZYMURGY'))
            check('Not done yet: it waits again', await press('ZYMURGY', 'open') == '3' and not await thing('ZYMURGY'))
            await show('open')
            check('Done', await press('Gives the word away', 'done') == '2')
            check('Delete', await press('line two', 'delete') == '1' and not await thing('line two'))
            await page.locator('#feedback .fb-who').first.click()
            await page.wait_for_timeout(700)
            check("a name leads to the player's page", await page.is_visible('#detail-body h2'))
            await page.click('#back')
            await tab('words')
            await page.click('[data-list=remove] [data-undo=zymurgy]')
            await page.wait_for_timeout(900)

            # one player, found by the ID
            async def do(action):
                """Press one of the buttons on a player's page. (It asks first: yes.)"""
                await page.click(f'#detail-body [data-act={action}]')
                await page.wait_for_timeout(900)
                return await page.inner_text('#detail-body')

            async def find(who):
                """Search for a player: what the list shows."""
                await tab('players')
                await page.fill('#search', who)
                await page.keyboard.press('Enter')
                await page.wait_for_timeout(700)
                return await page.inner_text('#players')

            for i, device in ((2, ''), (3, HTML), (4, 'Android app'), (5, 'Windows app')):
                line = (await find(f'100000000{i}')).splitlines()[-1]
                check(f'what they last played on: {device or "not known yet"}', line == f'{device} · last active just now'.removeprefix(' · '), line)
            await page.click('#players .row')
            await page.wait_for_timeout(700)
            check("and on a player's own page", 'Last played on\nWindows app' in await page.inner_text('#detail-body'), await page.inner_text('#detail-body .facts'))
            await page.click('#back')
            check('a player is found by the ID, with the name as it was typed', names[0] in await find('1000000000'))
            await page.click('#players .row')
            await page.wait_for_timeout(700)
            check('the page has the score that was turned away', 'None' not in (await page.inner_text('#detail-body')).split('Scores on the board (')[0].split('Rejected scores')[-1])
            check('Hide', 'Hidden from the boards' in await do('hide'))
            check('Show again', 'Hidden from the boards' not in await do('unhide'))
            check('Rename to Player', 'Renamed from' in await do('rename'))
            await do('deleteScores')
            check('Delete scores', await page.is_disabled('#detail-body [data-act=deleteScores]'))
            await do('deletePlayer')
            check('Delete player, and back to the list', await page.is_visible('#lists') and names[0] not in await find('1000000000'))
            await tab('feedback')
            check('their feedback has gone with them', 'Not a real word' not in await thing('ZYMURGY') and 'Rude' in await thing('ZYMURGY'), await thing('ZYMURGY'))

            await tab('saves')
            async with page.expect_download() as got:
                await page.click('#saves [data-do=export] >> nth=0')
            text = pathlib.Path(await (await got.value).path()).read_text()
            check('a save is downloaded as a backup file', json.loads(text)['data']['currentLevel'] == 5, text[:200])
            before = await page.locator('#saves .row').count()
            await page.click('#saves [data-do=delete] >> nth=0')
            await page.wait_for_timeout(900)
            check('or deleted', await page.locator('#saves .row').count() == before - 1)

            await tab('words')
            await page.fill('#word-input', 'zymurgy')
            await page.click('[data-change=remove]')
            await page.wait_for_timeout(1500)
            check('a word is taken out', 'zymurgy' in await page.inner_text('[data-list=remove] .chips'), await page.inner_text('#word-result'))
            status, reply = ask(f'{address}api/leaderboard.php', {'action': 'words', 'id': '1000000005'})
            check('and the game is told', 'zymurgy' in reply.decode(), reply[:200])
            await page.click('[data-list=remove] [data-undo=zymurgy]')
            await page.wait_for_timeout(1200)
            check('then put back', 'zymurgy' not in await page.inner_text('[data-list=remove] .chips'))

            await tab('events')
            await page.click('#event-new')
            await page.fill('#ev-name', HTML[:40])
            await page.fill('#ev-message', HTML)
            await page.click('#event-form [type=submit]')
            await page.wait_for_timeout(900)
            check('an event is added, and is on', 'on now' in await page.inner_text('#events'), await page.inner_text('#ev-error'))
            status, reply = ask(f'{address}api/leaderboard.php', {'action': 'events', 'id': '1000000005'})
            check('the game is told, with the words as they were typed', any(e['message'] == HTML for e in json.loads(reply)['events']), reply[:300])
            await page.click('#events .row >> nth=0')
            await page.click('#ev-delete')
            await page.wait_for_timeout(900)
            check('and deleted', 'on now' not in await page.inner_text('#events'), await page.inner_text('#events'))

            # signed out in the middle of a player's page
            await find('')
            await context.clear_cookies()
            await page.click('#players .row')
            await page.wait_for_timeout(900)
            check('signed out: the page asks for the password', await page.is_visible('#signin'))
            await sign_in(PASSWORD)
            check('and goes back to the list of players', await page.is_visible('#players') and await page.locator('#players .row').count() > 2)
            check('no errors', not problems, problems)
            check("still nothing that's run as HTML", not await page.evaluate("window.ran || document.querySelectorAll('#app img').length"))
            await browser.close()
        check('and PHP has nothing to complain about', not complaints(), complaints()[:800])


def install(site, levels, repo=lib.REPO):
    """Put the game in this folder, as far as its server needs it, with tokens at these numbers of levels.
    repo: where the game comes from.
    """
    for name in ('api', 'js', 'data/levels', 'data/daily'):
        shutil.copytree(repo / name, site / name, dirs_exist_ok=True)
    config = site / 'js/config.js'
    config.write_text(re.sub(r'(TOKEN_LEVELS: \[)[^\]]*', lambda m: m[1] + ', '.join(map(str, levels)), config.read_text()))


async def tokens(check):
    """New token levels, on the beta first. Global Stats counts by them, and the main site, which shares the
    database and still has the old ones, doesn't undo that. Once it's updated, its wins since then count by the
    new ones too.
    """
    old, new = [3, 5, 30], [3, 5, 25, 50]
    folder = pathlib.Path(tempfile.mkdtemp(prefix='lettersphere-server-'))
    main_site = folder / 'site/lettersphere'
    install(main_site, old)
    install(main_site / 'beta', old)
    with server(folder) as (address, complaints):

        def wins(player, *levels, on=''):
            """A player beats these levels for the first time, on the main site or on the beta (on='beta/')."""
            replies = [ask(f'{address}{on}api/leaderboard.php', {**SUBMIT, 'id': player * 10, 'level': str(level)}) for level in levels]
            assert all(status == 200 for status, _ in replies), replies

        def earned(on=''):
            """All the tokens that players earned, as Global Stats says there."""
            (folder / 'data/global-stats.json').unlink(missing_ok=True)  # (kept for a minute)
            return json.loads(ask(f'{address}{on}api/leaderboard.php', {'action': 'global', 'id': '1234567890'})[1])['periods']['all']['tokens']

        wins('1', 3, 5, 25, 30, 50)
        check('three tokens by the old list, on both', (earned(), earned('beta/')) == (3, 3), (earned(), earned('beta/')))
        install(main_site / 'beta', new)
        check('the beta gets the new one: four', earned('beta/') == 4, earned('beta/'))
        check("the main site doesn't undo it", (earned(), earned('beta/')) == (4, 4), (earned(), earned('beta/')))
        wins('2', 25, on='beta/')
        check('a win on the beta counts by the new list', earned() == 5, earned())
        wins('3', 25, 30, 50)
        check('and one on the main site by the old one', earned() == 6, earned())
        install(main_site, new)
        check('until it has the new one too', (earned(), earned('beta/')) == (7, 7), (earned(), earned('beta/')))
        check('and PHP has nothing to complain about', not complaints(), complaints()[:800])


def counted(address):
    """Theme Stats for today, as Global Stats has them: {a theme's code: how many scores}."""
    return json.loads(ask(f'{address}api/leaderboard.php', {'action': 'global', 'id': '1234567890'})[1])['themes']['day']


async def codes(check):
    """The themes' codes (THEME_CODES in js/themes.js), which come with every score. Each theme has its own, Theme
    Stats counts them, of two digits or of three, and what isn't a code is left out. Then the game itself, with
    three digits for Midnight's: a win counts for it, and Global Stats names it.
    """
    code = (lib.REPO / 'js/themes.js').read_text()
    listed = re.findall(r"^  '?([a-z-]+)'?: '(\d+)',", code, re.M)
    themes = re.findall(r"\btheme\(\s*'([a-z-]+)'", code)
    check(f'every theme has a code ({len(themes)})', not set(themes) - {name for name, _ in listed}, set(themes) - {name for name, _ in listed})
    check('and no two have the same', len({n for _, n in listed}) == len(listed), [n for _, n in listed])
    with server() as (address, complaints):
        good, bad = ['01', '10', '99', '100', '101', '250'], ['7', '010', '1000', '1a0', ' 100', '-10', 100, '']
        replies = [ask(f'{address}api/leaderboard.php', {**SUBMIT, 'id': f'{n:010d}', 'theme': theme})[0] for n, theme in enumerate(good + bad, 1)]
        check('a score is taken, whatever is said of its theme', set(replies) == {200}, replies)
        check('Theme Stats counts what is a code, and nothing else', counted(address) == dict.fromkeys(good, 1), counted(address))
        check('and PHP has nothing to complain about', not complaints(), complaints()[:800])
    with server() as (address, complaints):
        async with async_playwright() as p:
            browser = await p.chromium.launch()
            page = await device(browser, address, '#/play', changes={'js/themes.js': code.replace("midnight: '10'", "midnight: '100'")})
            # (Theme Shuffle is on for a new player, and a win then counts for that instead)
            await page.evaluate("localStorage.setItem('lettersphere:settings', JSON.stringify({ theme: 'midnight', themeShuffle: false }))")
            await page.reload()
            await page.wait_for_timeout(1500)
            await win(page, 1)
            check('the game sends three digits', counted(address) == {'100': 1}, counted(address))
            await go(page, 'global', 1500)
            most = await page.inner_text('.global-row:last-child b')
            check('and Global Stats names the theme that has them', most.strip() == 'Midnight', most)
            check('no errors', not page.problems, page.problems)
            await browser.close()
        check('and PHP has nothing to complain about', not complaints(), complaints()[:800])


PARTS = [requests, devices, moderation, tokens, codes]


async def main(which):
    """Every part asked for, one after another."""
    check = lib.Checks()
    for part in PARTS:
        if not which or part.__name__ in which:
            print(f'\n{part.__name__}', flush=True)
            await part(check)
    check.end()


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('which', nargs='*', choices=[[], *(part.__name__ for part in PARTS)], metavar='part')
    asyncio.run(main(p.parse_args().which))
