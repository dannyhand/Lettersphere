#!/usr/bin/env python3
"""Does the game do what it should in unusual situations? Each is made in a real browser, and what
comes of it is checked: a list of ✓ and ✗.

    python3 tools/claude/situations.py                     every one of these
    python3 tools/claude/situations.py keys tabs           some of them
    python3 tools/claude/situations.py --engine webkit

  keys       the keyboard: typing, Tab, and Enter and Space while a pop-up is up
  mouse      the other mouse buttons, a second finger
  again      a reset, an import and an online save loaded in the middle of a level
  tabs       the game open in two tabs
  storage    a browser that won't save anything, or has no room left
  late       a slow connection: levels and scores that arrive after the player has moved on
  offline    files that don't arrive at all
  clock      midnight, New Year, leap years, and both sides of the date line
  popups     a question, an event and a new version of the game at the same moment
  unlocked   every level unlocked in Options, and locked again
  end        the last level there is
  damaged    saves with something wrong in them (--tries: how many, from number --first on)

Needs what lib.py needs.
"""
import argparse, asyncio, datetime, json, random
import lib

SITE = lib.SITE
UP = "document.querySelector('.screen.active')?.dataset.screen"  # (the screen that's up)


def daily_words(number):
    """The answers of a Daily Puzzle: number 1 is January 1st's."""
    return [w['word'] for w in json.loads((lib.REPO / 'data/daily/daily.json').read_text())['puzzles'][number - 1]['words']]


async def go(page, screen, wait=700):
    """Go to a screen, as a link would."""
    await page.evaluate("(s) => { location.hash = '#/' + s; }", screen)
    await page.wait_for_timeout(wait)


async def shown(page, id):
    """Can the player see the element with this id?"""
    return await page.locator(f'#{id}').is_visible()


async def text(page, id):
    """The words in the element with this id."""
    return await page.evaluate('(id) => document.getElementById(id).textContent.trim()', id)


async def letters(page):
    """Where each letter of the wheel is, by its own measure (the moment it's given a new place)."""
    return await page.evaluate("[...document.querySelectorAll('#wheel .letter')].map((n) => n.style.left + n.style.top).join()")


async def server(page, answer):
    """A stand-in for the game's server: answer(body) gives what it replies to a request (as an
    object), or None for no connection.
    """

    async def reply(route):
        """One request's answer."""
        got = answer(json.loads(route.request.post_data or '{}'))
        got = await got if asyncio.iscoroutine(got) else got
        await (route.abort() if got is None else route.fulfill(json=got))

    await page.context.route(SITE + 'api/*.php', reply)


# ---------------- the situations ----------------


async def keys(o, check):
    """The keyboard."""
    words = lib.level_words(4)
    async with lib.browser(o.engine, (1280, 800)) as (page, problems):
        await lib.open_game(page, lib.save(level=4), 'play')
        for letter in words[0][:2]:
            await page.keyboard.press(letter)
        before = await letters(page)
        await page.click('#btn-shuffle')
        check('Shuffle moves the letters while some are typed', await letters(page) != before)
        check('and they stay typed', await text(page, 'preview') == words[0][:2].upper(), await text(page, 'preview'))
        await page.keyboard.press('Escape')

        # a button that was clicked, then typing
        await page.click('#btn-hint')
        hints = (await lib.saved(page, 'stats'))['freeHintsUsed']
        before = await letters(page)
        await page.keyboard.press(' ')
        check('Space shuffles, though the Hint button was the last one clicked', await letters(page) != before)
        await lib.typed(page, words[0])
        check('Enter gives the word that was typed', await page.locator('.cell.filled').count() == len(words[0]))
        await page.keyboard.press('Enter')
        check('neither of them takes another hint', (seen := (await lib.saved(page, 'stats'))['freeHintsUsed']) == hints, seen - hints)
        # a button reached with Tab
        await page.focus('#btn-bonus')
        await page.keyboard.press('Tab')
        check('(Tab goes from Bonus to Hint)', (seen := await page.evaluate('document.activeElement.id')) == 'btn-hint', seen)
        await page.keyboard.press('Enter')
        await page.wait_for_timeout(200)
        check('Enter presses the Hint button when Tab led to it', (seen := (await lib.saved(page, 'stats'))['freeHintsUsed']) == hints + 1, seen - hints)

        # a question, with the button that asked it still under it
        await page.click('#btn-restart')
        check('Restart asks', await shown(page, 'confirm-overlay'))
        await page.keyboard.press('Enter')
        await page.keyboard.press(' ')
        await page.wait_for_timeout(300)
        check('Enter and Space press nothing under the question', await shown(page, 'confirm-overlay') and await page.locator('.cell.filled').count())
        await page.keyboard.press('Tab')
        check("Tab goes to the question's buttons", await page.evaluate("document.activeElement.closest('#confirm-overlay')?.id"))
        await page.keyboard.press('Escape')
        check('Esc is a no', not await shown(page, 'confirm-overlay') and await page.locator('.cell.filled').count())
        for opens, box in [('#btn-help-play', 'help-overlay'), ('#btn-bonus', 'bonus-overlay'), ('.cell.filled', 'def-overlay')]:
            await page.locator(opens).first.click()
            await page.wait_for_timeout(200)
            up = await shown(page, box)
            await page.keyboard.press('Escape')
            await page.wait_for_timeout(200)
            check(f'Esc closes {box}', up and not await shown(page, box), up)

        # the win card
        await page.evaluate("document.getElementById('btn-restart').focus()")
        for word in words[1:]:
            await lib.typed(page, word)
        await page.wait_for_timeout(1300)
        await page.evaluate("document.getElementById('btn-restart').focus()")
        await page.keyboard.press(' ')
        await page.wait_for_timeout(300)
        check('Space on the win card restarts nothing under it', await shown(page, 'win-overlay') and not await page.locator('.cell:not(.void):not(.filled)').count())
        await page.focus('#btn-win-view')
        await page.keyboard.press('Enter')
        await page.wait_for_timeout(300)
        check('Enter presses the one of its buttons that has the focus', not await shown(page, 'win-overlay') and await text(page, 'play-level-label') == 'Level 4')
        await page.reload()
        await page.wait_for_timeout(1000)
        for word in lib.level_words(5):
            await lib.typed(page, word)
        await page.wait_for_timeout(1300)
        await page.keyboard.press('Enter')
        await page.wait_for_timeout(700)
        check('and else goes to the next level', (seen := await text(page, 'play-level-label')) == 'Level 6', seen)

        # the menu, with the win card left open on the level
        for word in lib.level_words(6):
            await lib.typed(page, word)
        await page.wait_for_timeout(1300)
        await go(page, 'menu')
        await page.focus('.screen.active [data-nav=options]')
        await page.keyboard.press('Enter')
        await page.wait_for_timeout(500)
        check('Enter on the menu presses the button that has the focus', (seen := await page.evaluate(UP)) == 'options', seen)
        await go(page, 'menu')
        await page.evaluate('document.activeElement.blur()')
        await page.keyboard.press('?')
        check('? opens Help there', await shown(page, 'help-overlay'))
        check('no errors', not problems, problems)


async def mouse(o, check):
    """The other mouse buttons, and a second finger."""
    async with lib.browser(o.engine, (1280, 800)) as (page, problems):
        await lib.open_game(page, lib.save(level=4), 'play')
        wheel = await lib.wheel(page)
        picked = "document.querySelectorAll('#wheel .letter.sel').length"
        for button in ('right', 'middle'):
            await page.mouse.move(*wheel[0][1:])
            await page.mouse.down(button=button)
            check(f'the {button} mouse button picks no letter', await page.evaluate(picked) == 0)
            await page.mouse.up(button=button)
        await page.keyboard.press('Escape')  # (a menu of the browser's, if one came up)
        # a finger on one letter, then another on the next, and on the Shuffle button
        await page.evaluate(
            """([a, b]) => {
              const finger = (type, id, [, x, y]) => document.getElementById('wheel').dispatchEvent(new PointerEvent(type, { pointerId: id, clientX: x, clientY: y, bubbles: true, cancelable: true }));
              finger('pointerdown', 11, a); finger('pointerdown', 12, b); finger('pointermove', 12, b); finger('pointerup', 12, b);
            }""", wheel[:2]
        )
        check('a second finger does nothing', await page.evaluate(picked) == 1, await page.evaluate(picked))
        before, count = await letters(page), (await lib.saved(page, 'stats'))['shuffles']
        await page.evaluate("document.getElementById('btn-shuffle').click()")
        check('nor does Shuffle, during a swipe', await letters(page) == before and (await lib.saved(page, 'stats'))['shuffles'] == count)
        check('no errors', not problems, problems)


async def again(o, check):
    """A reset, an import and an online save, each loaded in the middle of a level."""
    word = lib.level_words(4)[0]
    theirs = {'app': 'lettersphere', 'version': 1, 'exported': '2026-12-01T10:00:00Z', 'playerId': '1234567890',
              'data': {'currentLevel': 9, 'scores': {'1': [lib.score(12, 1)]}, 'progress': {}, 'settings': {'theme': 'reef', 'language': 'en-US'}}}

    async def in_a_level(page):
        """A level with a word in it, then Options."""
        await lib.open_game(page, lib.save(level=4), 'play')
        await lib.typed(page, word)
        await go(page, 'options')
        check('(the level is saved)', '4' in await lib.saved(page, 'progress'))

    async with lib.browser(o.engine) as (page, problems):
        await in_a_level(page)
        await page.click('#btn-reset')
        await page.click('#confirm-yes')
        await page.wait_for_timeout(1800)
        check('Reset everything leaves nothing of the level', not await lib.saved(page, 'progress'), await lib.saved(page, 'progress'))
        check('and opens the menu', await page.evaluate(UP) == 'menu')

        await in_a_level(page)
        await page.set_input_files('#import-file', files=[{'name': 'b.json', 'mimeType': 'application/json', 'buffer': json.dumps(theirs).encode()}])
        await page.wait_for_timeout(400)
        await page.click('#confirm-yes')
        await page.wait_for_timeout(1800)
        check('an import brings its own progress, and nothing else', await lib.saved(page, 'progress') == {} and await lib.saved(page, 'currentLevel') == 9)

        await in_a_level(page)
        await server(page, lambda body: {'enc': 'json', 'data': json.dumps(theirs), 'summary': {}, 'saved': '2026-12-01T10:00:00Z'} if body.get('action') == 'get' else None)
        await page.fill('#cloud-load-input', '7K2Q-X9MB-RT4H')
        await page.press('#cloud-load-input', 'Enter')
        await page.wait_for_timeout(700)
        await page.click('#confirm-yes')
        await page.wait_for_timeout(1800)
        check('so does an online save', await lib.saved(page, 'progress') == {} and await lib.saved(page, 'currentLevel') == 9)
        check('no errors', not problems, problems)


async def tabs(o, check):
    """Two tabs: neither loses what was done in the other."""
    async with lib.browser(o.engine) as (page, problems):
        await lib.open_game(page, lib.save(level=4, stars=24), 'scores')
        other = await page.context.new_page()
        await other.goto(SITE + 'index.html#/scores')  # (it has read the scores and the words found by now)
        await other.wait_for_timeout(1200)
        await go(page, 'play', 1000)
        for word in lib.level_words(4):
            await lib.typed(page, word)
        await page.wait_for_timeout(1300)
        await other.bring_to_front()
        await go(other, 'play', 1000)
        check('the second tab goes on where the first got to', (seen := await text(other, 'play-level-label')) == 'Level 5', seen)
        for word in lib.level_words(5):
            await lib.typed(other, word)
        await other.wait_for_timeout(1300)
        scores, found = await lib.saved(page, 'scores'), await lib.saved(page, 'found')
        check("both tabs' scores are kept", {'1', '2', '4', '5'} <= set(scores), sorted(scores))
        check("and both tabs' words", set(lib.level_words(4) + lib.level_words(5)) <= set(found), len(found))
        await page.bring_to_front()
        await go(page, 'menu')
        total = sum(s[0]['stars'] for s in scores.values())
        check('the first tab counts the stars of the second', (await text(page, 'menu-stars')) == str(total), f"{await text(page, 'menu-stars')}, not {total}")
        check('no errors', not problems, problems)


async def storage(o, check):
    """A browser that won't save anything, and one with no room left."""
    blocked = "Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('no', 'SecurityError'); } });"
    full = "Storage.prototype.setItem = function () { throw new DOMException('full', 'QuotaExceededError'); };"
    for what, script in [('blocked', blocked), ('full', full)]:
        async with lib.browser(o.engine) as (page, problems):
            await page.context.add_init_script(script)
            await page.goto(SITE + 'index.html#/play')
            await page.wait_for_timeout(1500)
            check(f'{what}: the game starts', (seen := await page.evaluate(UP)) == 'play', seen)
            for word in lib.level_words(1):
                await lib.typed(page, word)
            await page.wait_for_timeout(1300)
            await page.keyboard.press('Enter')
            await page.wait_for_timeout(700)
            check('a level can be won, and the next one opens', (seen := await text(page, 'play-level-label')) == 'Level 2', seen)
            await page.wait_for_timeout(4000)
            check('the player is told that nothing is saved', "can't save" in await text(page, 'toast'), await text(page, 'toast'))
            await go(page, 'menu')
            check('the menu knows the stars, for as long as the game is open', await text(page, 'menu-stars') != '0', await text(page, 'menu-stars'))
            await go(page, 'options')
            await page.click('#opt-big')
            await go(page, 'menu')
            await go(page, 'options')
            check('and so do the switches in Options', await page.is_checked('#opt-big'))
            check('no errors', not problems, problems)


async def late(o, check):
    """A slow connection: what arrives when the player has moved on."""
    async with lib.browser(o.engine) as (page, problems):
        hold = asyncio.Event()

        async def slow(route):
            """A pack of levels that takes its time."""
            await hold.wait()
            await lib.serve(route, lib.REPO)

        await lib.open_game(page, lib.save(level=4), 'menu')
        await page.context.route('**/data/levels/pack-*', slow)
        await page.reload()  # (nothing of the levels is there yet but their list)
        await page.wait_for_timeout(900)
        await page.click('.screen.active [data-action=play]')
        await page.click('.screen.active [data-action=daily]')
        await page.wait_for_timeout(900)
        check('(the Daily Puzzle is up first)', 'Daily' in await text(page, 'play-level-label'), await text(page, 'play-level-label'))
        hold.set()
        await page.wait_for_timeout(900)
        check("a level that arrives later doesn't take its place", 'Daily' in await text(page, 'play-level-label'), await text(page, 'play-level-label'))
        hold.clear()
        await go(page, 'menu')
        await page.reload()
        await page.wait_for_timeout(900)
        await page.click('.screen.active [data-action=play]')
        await go(page, 'options')
        hold.set()
        await page.wait_for_timeout(900)
        check('nor one that arrives once the player is in Options', (seen := await page.evaluate(UP)) == 'options', seen)
        await go(page, 'menu')
        await page.click('.screen.active [data-action=play]')
        await page.wait_for_timeout(700)
        check('it opens when it is asked for again', (seen := await page.evaluate(UP)) == 'play', seen)

        # a level's scores, for two periods: the first one asked for comes last
        async def scores(body):
            """The leaderboard, with "all time" the slowest."""
            if body.get('action') != 'top':
                return None
            await asyncio.sleep(1.2 if body['period'] == 'all' else 0.1)
            return {'top': [{'rank': 1, 'name': body['period'], 'stars': 9, 'timeMs': 1000, 'hints': 0, 'date': '2026-12-01T10:00:00Z', 'allStars': 0}], 'mine': [], 'players': 1}

        await server(page, scores)
        await go(page, 'scores')
        await page.evaluate("document.querySelectorAll('#scores-list .score-card:not(.stars-card) .score-head')[0].click()")
        await page.wait_for_timeout(300)
        await page.click('#scores-period [data-period=week]')
        await page.wait_for_timeout(1800)
        seen = await page.evaluate("document.querySelector('#scores-list .score-card.open td.name').textContent")
        check("scores that come late don't take the place of the ones asked for last", seen == 'week', seen)
        check('no errors', not problems, problems)


async def offline(o, check):
    """Files that don't arrive."""
    async with lib.browser(o.engine) as (page, problems):
        lost = lambda route: route.abort()  # noqa: E731
        await page.context.route('**/data/levels/**', lost)
        await lib.open_game(page, lib.save(level=4), 'play')
        check('with no levels, the game opens on the menu', (seen := await page.evaluate(UP)) == 'menu', seen)
        check('and says so', 'connection' in await text(page, 'toast'), await text(page, 'toast'))
        await go(page, 'levels')
        check('so does Level Select', 'connection' in await text(page, 'levels-map'), await text(page, 'levels-map'))
        await page.context.unroute('**/data/levels/**')
        await go(page, 'menu')
        await go(page, 'levels')
        check('it has them once they come', await page.locator('.lvl-tile').count() > 100, await page.locator('.lvl-tile').count())

        await page.context.route('**/data/levels/pack-*', lost)
        await lib.open_game(page, lib.save(level=4), 'play')
        check('without the level it was opened on, too', (seen := await page.evaluate(UP)) == 'menu', seen)
        await page.context.route('**/data/daily/**', lost)
        await page.reload()
        await page.wait_for_timeout(900)
        await page.click('.screen.active [data-action=daily]')
        await page.wait_for_timeout(500)
        check("a Daily Puzzle that doesn't come is told", 'connection' in await text(page, 'toast'), await text(page, 'toast'))
        check('no errors', not problems, problems)


async def clock(o, check):
    """Midnight, New Year, leap years, and both sides of the date line."""
    chicago = datetime.timezone(datetime.timedelta(hours=-6))
    data = lib.save(level=30, stars=300)
    data['dailyDone'] = [f'2026-12-{day}' for day in range(25, 31)]
    async with lib.browser(o.engine, now=datetime.datetime(2026, 12, 31, 23, 50, tzinfo=chicago), zone='America/Chicago') as (page, problems):
        await lib.open_game(page, data)
        check("New Year's Eve: six days in a row so far", '6' in await text(page, 'menu-daily-label'), await text(page, 'menu-daily-label'))
        await page.click('.screen.active [data-action=daily]')
        await page.wait_for_timeout(700)
        answers = daily_words(365)
        for word in answers[:-1]:
            await lib.typed(page, word)
        await page.clock.fast_forward(15 * 60 * 1000)
        await lib.typed(page, answers[-1])
        await page.wait_for_timeout(1300)
        check('a puzzle finished after midnight counts for its own day', (await lib.saved(page, 'dailyDone'))[-1] == '2026-12-31')
        check('the seventh', '7-day' in await text(page, 'win-note'), await text(page, 'win-note'))
        check("the new year's first is offered", await page.evaluate("document.getElementById('btn-next').dataset.day") == '2027-01-01')
        await page.click('#btn-next')
        await page.wait_for_timeout(700)
        for word in daily_words(1):
            await lib.typed(page, word)
        await page.wait_for_timeout(1300)
        check('and it makes eight', '8-day' in await text(page, 'win-note'), await text(page, 'win-note'))
        await page.click('#btn-win-view')
        await page.click('#btn-calendar')
        await page.wait_for_timeout(200)
        days = await page.evaluate("[...document.querySelectorAll('.cal-day:not(:disabled)')].map((d) => d.textContent)")
        check('the calendar has one day so far', days == ['1'] and await page.is_disabled('#cal-prev'), days)
        await go(page, 'daily-scores')
        cards = page.locator('#daily-list .score-card')
        check('Daily Scores: one day of 2027', await text(page, 'daily-year') == '2027' and await cards.count() == 1, await cards.count())
        await page.click('#daily-year-prev')
        await page.wait_for_timeout(1500)
        check('and all of 2026', await cards.count() == 365, await cards.count())
        check('no errors', not problems, problems)
    for day, number in [('2028-02-29', 60), ('2028-03-01', 61), ('2028-12-31', 366), ('2027-03-01', 60), ('2027-12-31', 365)]:
        at = datetime.datetime.fromisoformat(f'{day}T12:00').replace(tzinfo=chicago)
        async with lib.browser(o.engine, now=at, zone='America/Chicago') as (page, problems):
            await lib.open_game(page, data)
            await page.click('.screen.active [data-action=daily]')
            await page.wait_for_timeout(700)
            await lib.typed(page, word := daily_words(number)[-1])
            check(f"{day} is the year's puzzle {number}", await page.locator('.cell.filled').count() >= len(word))
    noon = datetime.datetime(2026, 12, 31, 11, tzinfo=datetime.timezone.utc)
    for zone, day in [('Pacific/Kiritimati', 1), ('Asia/Kolkata', 365), ('Pacific/Pago_Pago', 365)]:
        async with lib.browser(o.engine, now=noon, zone=zone) as (page, problems):
            await lib.open_game(page, data)
            await page.click('.screen.active [data-action=daily]')
            await page.wait_for_timeout(700)
            await lib.typed(page, word := daily_words(day)[-1])
            check(f"{zone} has its own day's puzzle", await page.locator('.cell.filled').count() >= len(word))


async def popups(o, check):
    """A question, an event and a new version of the game at the same moment."""
    event = {'id': 7, 'message': 'Hello from the test', 'icon': 'star', 'freeHints': 5, 'rockets': 1, 'theme': '', 'ends': '2026-12-31'}
    async with lib.browser(o.engine) as (page, problems):
        await server(page, lambda body: {'events': [event], 'boosts': []} if body.get('action') == 'events' else {'ok': True})
        await page.context.add_init_script("""
          // (a service worker that can say that it's a new one: window.__newVersion())
          const worker = new EventTarget();
          Object.assign(worker, { controller: {}, register: async () => ({}), ready: new Promise(() => {}) });
          Object.defineProperty(navigator, 'serviceWorker', { get: () => worker });
          window.__newVersion = () => worker.dispatchEvent(new Event('controllerchange'));""")
        await lib.open_game(page, lib.save(level=4), 'menu', 2000)
        check("an event's message is up", await shown(page, 'event-overlay'))
        await page.evaluate('window.__same = true')
        await page.evaluate('__newVersion()')
        await page.wait_for_timeout(1200)
        check("a new version waits until it's been read", await page.evaluate('window.__same === true') and await shown(page, 'event-overlay'))
        await page.evaluate("document.getElementById('event-close').click()")
        await page.wait_for_timeout(2500)
        check('and starts then', not await page.evaluate('window.__same === true'))
        wallet = await lib.saved(page, 'wallet')
        check('the gift came once', wallet['freeHints'] == 45 and wallet['rockets'] == 13, wallet)
        await page.evaluate('window.__same = true')
        await go(page, 'play', 900)
        await page.evaluate('__newVersion()')
        await page.wait_for_timeout(900)
        check("a level isn't cut short by one", await page.evaluate('window.__same === true'))
        await go(page, 'menu', 1500)
        check('it starts on the way back to the menu', not await page.evaluate('window.__same === true') and await page.evaluate(UP) == 'menu')
        check('no errors', not problems, problems)


async def unlocked(o, check):
    """Every level unlocked in Options, and locked again."""
    async with lib.browser(o.engine) as (page, problems):
        await lib.open_game(page, lib.save(level=4, stars=36), 'options')
        await page.click('#btn-unlock')
        asked = await text(page, 'confirm-text')
        await page.click('#confirm-yes')
        await go(page, 'levels')
        await page.evaluate("document.querySelector('.lvl-tile[data-level=\"400\"]').click()")
        await page.wait_for_timeout(900)
        for word in lib.level_words(400):
            await lib.typed(page, word)
        await page.wait_for_timeout(1300)
        check('a level far ahead can be won', '400' in await lib.saved(page, 'scores'))
        check('and the one after it is offered', not await page.is_disabled('#btn-next'))
        await go(page, 'menu')
        check('Play goes on where it was, as promised', 'level 4.' in asked and await text(page, 'menu-level-label') == 'Level 4', f"{asked} {await text(page, 'menu-level-label')}")
        await go(page, 'options')
        await page.click('#btn-unlock')
        check('locked again after that one', '4' in (await text(page, 'toast')).split(), await text(page, 'toast'))
        await go(page, 'levels')
        shut = "(n) => document.querySelector(`.lvl-tile[data-level=\"${n}\"]`).disabled"
        seen = [await page.evaluate(shut, n) for n in (4, 5, 399, 400, 401)]
        check('but the level that was won can be played again', seen == [False, True, True, False, True], seen)
        check('no errors', not problems, problems)


async def end(o, check):
    """The last level there is."""
    index = json.loads((lib.REPO / 'data/levels/index.json').read_text())
    last = max(p['last'] for p in index['packs'])
    async with lib.browser(o.engine) as (page, problems):
        await lib.open_game(page, lib.save(level=last, stars=(last - 1) * 12), 'play')
        check('the last level opens', await text(page, 'play-level-label') == f'Level {last}', await text(page, 'play-level-label'))
        check('with nothing after it', await page.is_disabled('#btn-nextlvl'))
        for word in lib.level_words(last):
            await lib.typed(page, word)
        await page.wait_for_timeout(1500)
        check('its win card offers no next level', await page.is_disabled('#btn-next'), await text(page, 'btn-next'))
        await go(page, 'menu')
        check('the menu says that all are done', str(last) not in await text(page, 'menu-level-label'), await text(page, 'menu-level-label'))
        await page.click('.screen.active [data-action=play]')
        await page.wait_for_timeout(900)
        check('and Play leads to Level Select', (seen := await page.evaluate(UP)) == 'levels', seen)
        for screen in ('scores', 'stats', 'sky', 'achievements', 'themes'):
            await go(page, screen)
            check(f'{screen} opens', (seen := await page.evaluate(UP)) == screen, seen)
        check('no errors', not problems, problems)


# What a damaged save can have in the place of anything.
JUNK = [None, True, False, 0, -1, 1.5, 1e308, '', 'x', '<b>x</b>', [], {}, [None], [0], ['x'], [[]], [{}], {'a': None},
        {'1': None}, {'1': {}}, {'1': []}, {'1': [None]}, {'1': [{}]}, {'1': [{'timeMs': 'x'}]}, {'1': 'x'}, {'have': None},
        {'have': {'owl': {}}, 'out': ['owl', 'owl', 7]}, {'earned': 'x', 'events': 3}, {'points': 'x', 'freeHints': None, 'rockets': -5}]
# Saved values that lib.save() doesn't fill in.
MORE = ['unlockAll', 'progress', 'bulbs', 'bonusSeen', 'found', 'dailyDone', 'dailyBest', 'achievements', 'rocketLetters', 'pace', 'eventsSeen',
        'playerId', 'cloudCode', 'cloudStatus', 'cloudDirty', 'scoreOutbox', 'eventBoosts', 'wordChanges', 'themeDebug', 'petDebug', 'petsDebug',
        'themeDebugUnlocked', 'themeDebugPerks', 'galleryTheme', 'purchasesGiven', 'gameSavesKept']


def spoil(value, dice, depth=0):
    """The value with something wrong somewhere in it."""
    if depth < 5 and dice.random() < 0.75:
        if isinstance(value, dict) and value:
            key = dice.choice(list(value))
            return {**value, key: spoil(value[key], dice, depth + 1)}
        if isinstance(value, list) and value:
            i = dice.randrange(len(value))
            return value[:i] + [spoil(value[i], dice, depth + 1)] + value[i + 1:]
    return dice.choice(JUNK)


async def damaged(o, check):
    """Saves with something wrong in them: every page opens all the same, and a level can be played."""
    async with lib.browser(o.engine) as (page, problems):
        for n in range(o.first, o.first + o.tries):
            dice = random.Random(n)
            save = lib.save(theme='reef', level=dice.choice([1, 9, 120]), stars=800, pets=lib.PETS[:4], out=lib.PETS[:2], perks=lib.PERKS)
            if n < len(JUNK):  # the first ones have the same in every place
                save = dict.fromkeys([*save, *MORE], JUNK[n])
                what = f'everything is {json.dumps(JUNK[n])}'
            else:
                spoiled = dice.sample([*save, *MORE], dice.choice([1, 2, 4]))
                save.update({key: spoil(save.get(key), dice) for key in spoiled})
                what = ', '.join(f'{key}: {json.dumps(save[key])[:90]}' for key in spoiled)
            problems.clear()
            wrong = []
            await lib.open_game(page, save, 'menu', 500)
            for screen in 'menu levels scores daily-scores stats sky pets achievements dictionary themes options name play'.split():
                await go(page, screen, 700 if screen == 'play' else 200)
                while await shown(page, 'confirm-overlay'):
                    await page.click('#confirm-no')
                    await page.wait_for_timeout(100)
                if (seen := await page.evaluate(UP)) != screen:
                    wrong.append(f'{screen} is {seen}')
                if seen := await page.evaluate(r"document.body.innerText.match(/\b(undefined|NaN|\[object|Invalid Date)\b.{0,40}/)?.[0]"):
                    wrong.append(f'{screen} says "{seen}"')
            before = await page.locator('.cell.hinted, .cell.filled').count()
            await page.evaluate("document.getElementById('btn-hint').click()")
            await page.wait_for_timeout(150)
            if await page.locator('.cell.hinted, .cell.filled').count() == before:
                wrong.append('the level gives no hint')
            check(f'{n}: {what}', not wrong and not problems, f'{wrong} {problems[:3]}')


SITUATIONS = [keys, mouse, again, tabs, storage, late, offline, clock, popups, unlocked, end, damaged]


async def main(o):
    """Every situation asked for, one after another."""
    check = lib.Checks()
    for situation in SITUATIONS:
        if not o.which or situation.__name__ in o.which:
            print(f'\n{situation.__name__}', flush=True)
            await situation(o, check)
    check.end()


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('which', nargs='*', choices=[[], *(s.__name__ for s in SITUATIONS)], metavar='situation')
    p.add_argument('--engine', default='chromium', choices=['chromium', 'firefox', 'webkit'])
    p.add_argument('--tries', type=int, default=40, help='how many damaged saves')
    p.add_argument('--first', type=int, default=0, help='the number of the first of them')
    asyncio.run(main(p.parse_args()))
