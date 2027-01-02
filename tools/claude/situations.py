#!/usr/bin/env python3
"""Does the game do what it should in unusual situations? Each is made in a real browser, and what
comes of it is checked: a list of ✓ and ✗.

    python3 tools/claude/situations.py                     every one of these
    python3 tools/claude/situations.py keys tabs           some of them
    python3 tools/claude/situations.py --engine webkit

  keys       the keyboard: typing, Tab, and Enter and Space while a pop-up is up
  mouse      the other mouse buttons, a second finger
  clues      a tap on a square that isn't solved: its word's meaning, without the word
  glow       the light round a swipe's line, with Neon Everywhere and on a Neon theme
  controller an Xbox controller, or a handheld's own buttons (a stand-in for one)
  again      a reset, an import and an online save loaded in the middle of a level
  feedback   a message, and reports of a word and a clue: what's sent, and what's written offline
  card       the small card on the main menu: the theme's own, also after another theme, and none without its file
  backup     a backup file: everything comes back from it, and other files are refused
  tabs       the game open in two tabs
  storage    a browser that won't save anything, or has no room left
  late       a slow connection: levels and scores that arrive after the player has moved on
  offline    files that don't arrive at all
  clock      midnight, New Year, leap years, and both sides of the date line
  popups     a question, an event and a new version of the game at the same moment
  tokens     a theme tried and unlocked, a perk, and the tokens taken back; and the tokens that a
             player gets when an update has more of them
  unlocked   every level unlocked in Options, and locked again
  pets       tricks that need floor beside the pet, on narrow and wide words, and on the menu
  end        the last level there is
  leaving    the level left at once, before its win card is up
  android    what only the Android app has: reminders, the Shop, and Play Games (with stand-ins)
  release    the website kept for playing offline, and a new release of it
  damaged    saves with something wrong in them (--tries: how many, from number --first on)

Needs what lib.py needs.
"""
import argparse, asyncio, datetime, functools, http.server, json, random, re, threading
from playwright.async_api import async_playwright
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
    """The keyboard: typing and shuffling, a button that Tab led to, Enter and Space while a pop-up or the win
    card is up, and "?" for Help. (`o`: the options; `check`: a lib.Checks, called with everything that's
    looked at. The same for all the situations.)
    """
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
        for _ in range(3):
            await page.keyboard.press('Enter')
        await page.wait_for_timeout(1300)
        check("Enter pressed on after the last word doesn't skip the win card", await shown(page, 'win-overlay') and await text(page, 'play-level-label') == 'Level 5', await text(page, 'play-level-label'))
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
    """The other mouse buttons pick no letters, and a second finger does nothing during a swipe."""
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


def crossword(number):
    """Where a level's words are: { word: [its squares, "row,col"] }, and { "row,col": [its words, across first] }."""
    level = next(level for pack in sorted((lib.REPO / 'data/levels').glob('pack-*.json')) for level in json.loads(pack.read_text())['levels'] if level['level'] == number)
    words, squares = {}, {}
    for word in sorted(level['words'], key=lambda w: w['dir']):
        across = word['dir'] == 'across'
        words[word['word']] = [f"{word['row'] + (not across) * i},{word['col'] + across * i}" for i in range(len(word['word']))]
        for key in words[word['word']]:
            squares.setdefault(key, []).append(word['word'])
    return words, squares


async def clues(o, check):
    """A tap on a square that isn't solved: its clue has the letters known so far and never the word, costs nothing, and starts the clock."""
    look = """() => ({
      ways: [...document.querySelectorAll('#def-list .clue-way')].map((e) => e.textContent),
      squares: [...document.querySelectorAll('#def-list .clue-word')].map((row) => [...row.children].map((sq) => sq.textContent || '_').join('').toLowerCase()),
      text: [...document.querySelectorAll('#def-list .def-body')].map((e) => e.textContent.toLowerCase()),
      names: [...document.querySelectorAll('#def-list h3:not(.clue-way)')].map((e) => e.textContent),
      link: !!document.querySelector('#def-list .dict-link'),
      glow: [...document.querySelectorAll('#board .cell.glow')].map((sq) => sq.dataset.key).join(' '),
    })"""

    async def tap(page, key):
        """Tap this square, and give what's in the pop-up."""
        await page.click(f'#board .cell[data-key="{key}"]')
        await page.wait_for_timeout(400)
        return await page.evaluate(look)

    for number in (9, 188):
        cells, squares = crossword(number)
        single = next(key for key, words in squares.items() if len(words) == 1)
        double = next(key for key, words in squares.items() if len(words) == 2)
        async with lib.browser(o.engine) as (page, problems):
            await lib.open_game(page, lib.save(level=number), 'play', 2500)
            check(f"level {number}: the clock waits", await text(page, 'stat-time') == '0:00', await text(page, 'stat-time'))
            [word] = squares[single]
            got = await tap(page, single)
            check(f'"{word}": empty squares and a meaning', got['squares'] == ['_' * len(word)] and len(got['text'][0]) > 5 and not got['ways'], got)
            check('without the word itself, or a link that has it', word not in got['text'][0] and not got['link'] and not got['names'], got)
            check('its squares glow', sorted(got['glow'].split()) == sorted(cells[word]), got['glow'])
            await page.wait_for_timeout(1000)
            wallet = (await lib.saved(page, 'wallet'))['freeHints']
            check('the clock has started', await text(page, 'stat-time') != '0:00')
            check('and it costs nothing', [await text(page, id) for id in ('stat-hints', 'stat-stars')] == ['0', '12'] and wallet == 40, (await text(page, 'stat-hints'), await text(page, 'stat-stars'), wallet))
            await page.keyboard.press('Escape')
            await page.wait_for_timeout(2300)
            check('closed: the squares stop glowing', not await shown(page, 'def-overlay') and not (await page.evaluate(look))['glow'])
            across, down = squares[double]
            got = await tap(page, double)
            check(f'a square of "{across}" and "{down}" has both their clues', got['squares'] == ['_' * len(across), '_' * len(down)] and got['ways'] == ['Across', 'Down'], got)
            await page.keyboard.press('Escape')
            await lib.typed(page, across)
            await page.wait_for_timeout(300)
            got = await tap(page, double)
            check(f'"{across}" found: that square has its meaning now', got['names'] == [across] and got['link'], got)
            await page.keyboard.press('Escape')
            got = await tap(page, next(key for key in cells[down] if across not in squares[key]))
            known = ''.join(letter if across in squares[key] else '_' for letter, key in zip(down, cells[down]))
            check(f'and the clue to "{down}" shows the letter they share', known in got['squares'] and known != '_' * len(down), (known, got))
            await page.keyboard.press('Escape')
            await page.evaluate("document.getElementById('btn-hint').click()")
            await page.wait_for_timeout(300)
            key = await page.evaluate("document.querySelector('#board .cell.hinted').dataset.key")
            got = await tap(page, key)
            [word, *_] = squares[key]
            check('a letter that a hint showed is in the clue', got['squares'][0][cells[word].index(key)] == word[cells[word].index(key)], (word, got))
            check('no errors', not problems, problems)
    async with lib.browser(o.engine) as (page, problems):
        await lib.open_game(page, lib.save(level=188, lang='es'), 'play', 2500)
        await page.route('**/data/definitions/**', lambda route: route.abort())
        got = await tap(page, double)
        check('in Spanish, and with no connection', got['ways'] == ['Horizontal', 'Vertical'] and all('conexión' in line for line in got['text']), got)
        await page.unroute('**/data/definitions/**')
        await page.keyboard.press('Escape')
        got = await tap(page, double)
        check('there it is once the connection is back', all('conexión' not in line for line in got['text']), got)


async def glow(o, check):
    """The light round the line, with Neon Everywhere and on the Neon themes: it follows the line, goes
    when the line goes, and nothing is seen of the stroke it's made from (js/wheel.js: drawGlow).
    """
    # lit: how many of its pixels are; other: how many of those aren't in its colour; along: it's
    # lit in the middle of each piece of the line; line: how many corners the line has
    look = """() => {
      const canvas = document.querySelector('#wheel .glow-layer'), size = canvas.width;
      const d = canvas.getContext('2d').getImageData(0, 0, size, size).data;
      const colour = getComputedStyle(canvas).color.match(/[\\d.]+/g).map(Number);
      const lit = [...Array(size * size).keys()].filter((i) => d[i * 4 + 3] > 100);
      const other = lit.filter((i) => [0, 1, 2].some((n) => Math.abs(d[i * 4 + n] - colour[n]) > 8));
      const line = (document.querySelector('#wheel svg.lines > polyline').getAttribute('points') || '').split(' ').filter(Boolean).map((p) => p.split(',').map(Number));
      const inside = ([x, y]) => x > 0 && y > 0 && x < 100 && y < 100;
      const middles = line.slice(1).map(([x, y], i) => [(x + line[i][0]) / 2, (y + line[i][1]) / 2]).filter(inside);
      const along = middles.every(([x, y]) => d[(Math.floor((y / 100) * size) * size + Math.floor((x / 100) * size)) * 4 + 3] > 150);
      return { lit: lit.length, other: other.length, along, line: line.length };
    }"""
    finger = """([type, x, y]) => {
      const box = document.getElementById('wheel').getBoundingClientRect();
      const more = { pointerId: 11, clientX: box.left + (box.width * x) / 100, clientY: box.top + (box.height * y) / 100 };
      document.getElementById('wheel').dispatchEvent(new PointerEvent(type, { ...more, bubbles: true, cancelable: true }));
    }"""

    async def drawn(page):
        """Wait until the line is drawn where the finger is now (it's drawn once a frame), and look at its light."""
        await page.evaluate('new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))')
        return await page.evaluate(look)

    async def swiping(page):
        """Put a finger on the top letter and move it to the middle of the wheel."""
        await page.evaluate(finger, ['pointerdown', 50, 18])
        await page.evaluate(finger, ['pointermove', 48, 55])
        return await drawn(page)

    for theme, perks in (('reef', ['neonEverywhere']), ('notebook', ['neonEverywhere']), ('neon-blue', [])):
        async with lib.browser(o.engine) as (page, problems):
            await lib.open_game(page, lib.save(theme, level=30, perks=perks), 'play')
            got = await swiping(page)
            check(f'{theme}: a swipe\'s line has light round it, in its own colour', got['lit'] > 500 and got['along'] and not got['other'], got)
            for x, y in ((700, 90), (-900, 400), (1500, -300)):
                await page.evaluate(finger, ['pointermove', x, y])
                got = await drawn(page)
                check(f'{theme}: also with the finger far away ({x}, {y})', got['lit'] > 300 and not got['other'], got)
            await page.evaluate(finger, ['pointercancel', 50, 50])
            got = await page.evaluate(look)
            check(f'{theme}: the finger lifted: no line, and no light', not got['lit'] and not got['line'], got)
            for letter, _, _ in (await lib.wheel(page))[:3]:
                await page.keyboard.press(letter)
            await page.evaluate("document.getElementById('btn-shuffle').click()")
            await page.wait_for_timeout(500)
            got = await page.evaluate(look)
            check(f'{theme}: letters typed, then shuffled: the light goes with the line', got['line'] == 3 and got['along'], got)
            await page.keyboard.press('Escape')
            got = await page.evaluate(look)
            check(f'{theme}: let go with Escape: no light', not got['lit'] and not got['line'], got)
            check('no errors', not problems, problems)
    async with lib.browser(o.engine) as (page, problems):
        await lib.open_game(page, lib.save('reef', level=30), 'play')
        got = await swiping(page)
        check('without the perk: a line, and no light', got['line'] == 2 and not got['lit'], got)
        check('no errors', not problems, problems)


async def controller(o, check):
    """A controller: the wheel, the highlight, menus and pop-ups, and the Gallery."""
    words = lib.level_words(4)
    picked = "[...document.querySelectorAll('#wheel .letter.sel')].length"
    async with lib.browser(o.engine) as (page, problems):
        await lib.open_game(page, lib.save(level=4, settings={'theme': 'midnight'}), 'play')
        pad = lib.Pad(page)

        # the first time
        await pad.plug_in(known=False)
        await pad.press('west')
        check('one that is new gets a card that says what it does', await shown(page, 'pad-overlay') and await page.evaluate("document.querySelectorAll('#pad-rows .help-row').length") == 6)
        await pad.press('right')
        turned = list((await lib.saved(page, 'settings'))['controllers'].values())
        check('the button that is pressed there is the bottom one from now on', not await shown(page, 'pad-overlay') and turned == [True], turned)
        await page.evaluate("import('/js/controller.js').then((m) => m.setSwapped(m.usedId, false))")

        # spelling
        await pad.spell(words[0])
        check('a stick spells', (seen := await text(page, 'preview')) == words[0].upper(), seen)
        await pad.press('bottom')
        check('the bottom button enters the word', await page.locator('.cell.filled').count() == len(words[0]))
        await pad.hold('bottom')
        await pad.spell(words[1], stick=1)
        await pad.hold('bottom', False)
        await page.wait_for_timeout(150)
        check('so does letting go of it, held down all the while, and the other stick spells too', await page.locator('.cell.filled').count() > len(words[0]) and await page.evaluate(picked) == 0)
        push = """async (steps) => {
          for (const [x, y, frames] of steps) {
            [__pad.axes[0], __pad.axes[1]] = [x, y];
            for (let i = 0; i < frames; i++) await new Promise((r) => requestAnimationFrame(r));
          }
        }"""
        await pad.press('start')
        await page.evaluate(push, [[0, -1, 2], [0, 0, 4]])
        check('a quick flick is enough', await page.evaluate(picked) == 1, await page.evaluate(picked))
        await page.evaluate(push, [[1, 0, 8], [-0.7, 0, 1], [0, 0, 4]])
        check('and a stick that springs back past the middle picks nothing there', await page.evaluate(picked) == 2, await page.evaluate(picked))
        await pad.press('right', ms=600)
        await page.wait_for_timeout(700)
        await pad.flick(0, -1)
        await pad.tilt(1, 0)
        await page.wait_for_timeout(150)
        await pad.press('bottom')  # (two letters: not a word)
        await page.wait_for_timeout(150)
        check("a stick that's still pushed picks nothing for the next word", await page.evaluate(picked) == 0, await page.evaluate(picked))
        await pad.tilt(0, 0)

        # taking letters back
        await page.wait_for_timeout(60)
        for x, y in [(0, -1), (1, 0), (0, 1)]:
            await pad.flick(x, y)
        await pad.press('right')
        check('the right button takes the last letter back', await page.evaluate(picked) == 2, await page.evaluate(picked))
        await pad.press('right', ms=600)
        check('or all of them, when it is held', await page.evaluate(picked) == 0)
        await pad.press('right')
        check("one press too many doesn't leave the level", await page.evaluate(UP) == 'play')

        # the other two buttons, and the highlight
        before = await letters(page)
        await pad.press('top')
        check('the top button shuffles', await letters(page) != before)
        used = (await lib.saved(page, 'stats'))['freeHintsUsed']
        await pad.press('left')
        check('the left one highlights Hint, without using it', (seen := await pad.at()) == 'btn-hint' and (await lib.saved(page, 'stats'))['freeHintsUsed'] == used, seen)
        await pad.press('bottom')
        check('the bottom button uses it', (await lib.saved(page, 'stats'))['freeHintsUsed'] == used + 1)
        await pad.press('west')
        check('the D-pad moves on', (seen := await pad.at()) == 'btn-shuffle', seen)
        await pad.flick(0, -1)
        check('and a stick goes back to the wheel', await pad.at() is None and await page.evaluate(picked) == 1, await pad.at())
        await pad.press('right')
        for _ in range(12):  # (up from the wheel, to a solved square)
            await pad.press('up', 40, 60)
            if (await pad.at() or '').startswith('square'):
                break
        square = await pad.at()
        await pad.press('bottom')
        await page.wait_for_timeout(300)
        check('a solved square shows its meaning', await shown(page, 'def-overlay'), square)
        await pad.press('right')
        await page.wait_for_timeout(200)
        check('the right button closes that, and the square is highlighted again', not await shown(page, 'def-overlay') and await pad.at() == square, (square, await pad.at()))
        await pad.press('right')
        check('then lets go of it', await pad.at() is None and await page.evaluate(UP) == 'play', await pad.at())

        # winning
        for word in words[2:]:
            await pad.spell(word)
            await pad.press('bottom', 40, 40)
        await pad.press('bottom', 40, 40)
        await pad.press('bottom', 40, 40)
        await page.wait_for_timeout(1000)
        check("pressing on after the last word doesn't skip the win card", await shown(page, 'win-overlay') and await text(page, 'play-level-label') == 'Level 4', await text(page, 'play-level-label'))
        await page.wait_for_timeout(900)  # (for half a second it doesn't listen: whoever was still pressing doesn't miss it)
        check('Next level is highlighted on it', (seen := await pad.at()) == 'btn-next', seen)
        await pad.press('bottom')
        await page.wait_for_timeout(700)
        check('and leads there, to the wheel', await text(page, 'play-level-label') == 'Level 5' and await pad.at() is None, await pad.at())

        # menus
        await page.wait_for_timeout(500)
        await pad.press('right')
        await page.wait_for_timeout(300)
        check('back to the menu, on Play', await page.evaluate(UP) == 'menu' and (seen := await pad.at()) == 'play', await pad.at())
        await pad.press('right')
        check('where there is nothing to go back to', await page.evaluate(UP) == 'menu' and not await shown(page, 'confirm-overlay'))
        for _ in range(9):
            await pad.press('down', 40, 60)
        check('down leads to the last row', (seen := await pad.at()) in ('dictionary', 'options'), seen)
        await page.evaluate("location.hash = '#/options'")
        await page.wait_for_timeout(500)
        await pad.tilt(0, 1)
        await page.wait_for_timeout(1500)
        await pad.tilt(0, 0)
        far = await page.evaluate("document.querySelector('[data-screen=options] .page').scrollTop")
        check('the left stick moves down a page, and goes on while it is held', far > 100, far)
        await pad.tilt(0, -1, stick=1)
        for _ in range(20):
            await page.wait_for_timeout(200)
            if await page.evaluate("document.querySelector('.pick-ring').classList.contains('gone')"):
                break
        await pad.tilt(0, 0, stick=1)
        gone = "document.querySelector('.pick-ring').classList.contains('gone')"
        before, out = await page.evaluate('JSON.stringify(localStorage)'), await page.evaluate(gone)
        await pad.press('bottom')
        check("a press doesn't tap what it scrolled out of sight, but highlights something there", out and not await page.evaluate(gone) and await page.evaluate('JSON.stringify(localStorage)') == before, (out, await pad.at()))
        check('the right one scrolls', (seen := await page.evaluate("document.querySelector('[data-screen=options] .page').scrollTop")) < far, (far, seen))
        await page.evaluate("document.getElementById('btn-reset').click()")
        await page.wait_for_timeout(800)
        check('a question that warns has No highlighted', (seen := await pad.at()) == 'confirm-no', seen)
        await pad.press('bottom')
        check('which is a no', not await shown(page, 'confirm-overlay') and await lib.saved(page, 'scores'))
        await go(page, 'name')
        await pad.press('start')
        for _ in range(4):
            if await pad.at() == 'name-input':
                break
            await pad.press('up')
        await pad.press('bottom')
        check('a text box can be typed in', await page.evaluate('document.activeElement.id') == 'name-input', await page.evaluate('document.activeElement.id'))
        await pad.press('right')
        check('until the right button', await page.evaluate(UP) == 'name' and await page.evaluate('document.activeElement.id') != 'name-input')
        await pad.press('right')
        await page.wait_for_timeout(200)
        check('and then back', await page.evaluate(UP) == 'menu')
        await pad.press('start')
        for at in (100, 115, 130):
            await page.mouse.move(at, at)
        check('the mouse takes the highlight away', await pad.at() is None, await pad.at())
        await page.evaluate("document.hasFocus = () => false")
        await pad.press('down')
        await pad.press('down')
        check("and a window that isn't in front leaves the controller alone", await pad.at() is None, await pad.at())
        check('no errors', not problems, problems)

    # the Gallery: a page of its own on the website, and in a frame in the apps
    for app in (None, 'android'):
        where = 'in the app' if app else 'on the website'
        async with lib.browser(o.engine, app=app) as (page, problems):
            await lib.open_game(page, lib.save(level=4), 'themes')
            pad = lib.Pad(page)
            await pad.plug_in()
            await pad.press('start')
            check(f'{where}: the Gallery button comes first in Themes & Perks', (seen := await pad.at()) == 'btn-gallery', seen)
            await pad.press('bottom')
            await page.wait_for_timeout(1500)
            if not app:  # (another page: the browser has to be told of the controller again)
                await pad.plug_in()
            gallery = page.frames[-1] if app else page
            # (in the frame, it's the same controller)
            await gallery.evaluate("() => { if (window !== top) { navigator.getGamepads = () => top.navigator.getGamepads(); dispatchEvent(new Event('gamepadconnected')); } }")
            await page.wait_for_timeout(400)
            await pad.press('start')
            ring = "document.querySelector('.pick-ring:not([hidden])') && 'yes'"
            check('the Gallery has the highlight', await gallery.evaluate(ring) == 'yes' and (not app or not await page.evaluate(ring)))
            await page.wait_for_timeout(900)  # (it scrolls to the theme in use)
            await pad.press('bottom', ms=200)
            await page.wait_for_timeout(1500)
            check('a theme opens', '/' in (seen := await gallery.evaluate('location.hash.slice(2) + "/"')) and len(seen) > 2, seen)
            await gallery.evaluate("document.querySelector('.g-grid a').click()")
            await page.wait_for_timeout(700)
            first = await gallery.evaluate('location.hash')
            await pad.press('east')
            await page.wait_for_timeout(300)
            check('in the big view, right goes to the next thing', await gallery.evaluate('location.hash') != first)
            for _ in range(2):
                await pad.press('right')
                await page.wait_for_timeout(800)
            check('back goes up a page at a time', (seen := await gallery.evaluate('location.hash')) in ('', '#/'), seen)
            await pad.press('right')
            await page.wait_for_timeout(1500)
            check('and out of the Gallery in the end', (seen := await page.evaluate(f'{UP} ?? location.href')) == 'themes', seen)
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


async def feedback(o, check):
    """A message from Options, and reports of a word and of a clue: the clock waits, what's written stays when the card
    is closed, and what can't be sent waits until it can, also after a reset.
    """
    sent, online = [], True

    def take(body):
        """The server: notes the feedback that it gets, or can't be reached."""
        if body.get('action') != 'feedback':
            return {}
        if not online:
            return None
        sent.append(body)
        return {'ok': True}

    async def waiting(page):
        """The messages that are kept to be sent later."""
        return await lib.saved(page, 'feedbackOutbox') or []

    level, words = 9, lib.level_words(9)
    async with lib.browser(o.engine) as (page, problems):
        await lib.open_game(page, lib.save(level=level), 'play')
        await server(page, take)
        await lib.typed(page, words[0])
        await page.click('#board .cell.filled')
        await page.wait_for_timeout(500)
        await page.click('.report-link')
        await page.wait_for_timeout(300)
        time = await text(page, 'stat-time')
        await page.wait_for_timeout(2300)
        check('the card says which word it is, and the clock waits', (await text(page, 'feedback-word')).lower() == words[0] and await text(page, 'stat-time') == time, (await text(page, 'feedback-word'), time, await text(page, 'stat-time')))
        check("nothing can be sent before there's a reason", await page.is_disabled('#feedback-send'))
        await page.click('[data-choice=other]')
        check('"Something else" has to be explained', await page.is_disabled('#feedback-send'))
        await page.fill('#feedback-text', 'word')
        await page.keyboard.press('Escape')
        await page.wait_for_timeout(300)
        check("Escape closes it, and only it", not await shown(page, 'feedback-overlay') and await shown(page, 'def-overlay'))
        await page.click('.report-link')
        await page.wait_for_timeout(300)
        check('opened again, what was written is still there', await page.input_value('#feedback-text') == 'word' and await page.get_attribute('[data-choice=other]', 'aria-pressed') == 'true')
        await page.click('[data-choice=meaning]')
        await page.click('#feedback-send')
        await page.wait_for_timeout(900)
        got = sent.pop() if sent else {}
        check('the report is sent, with the level and the game', got.get('kind') == 'word' and got['reason'] == 'meaning' and got['word'] == words[0] and got['text'] == 'word' and got['level'] == '9' and got['about']['version'] and got['about']['size'] == '412 × 883', got)
        check('with a thank you, and nothing left to send', 'Thank you' in await text(page, 'toast') and not await waiting(page), await waiting(page))
        await page.click('#btn-def-close')

        await lib.open_clue(page, 1)
        await page.wait_for_timeout(400)
        await page.click('.report-link')
        await page.wait_for_timeout(300)
        card = (await text(page, 'feedback-card')).lower()
        await page.click('[data-choice=gives]')
        online = False
        await page.click('#feedback-send')
        await page.wait_for_timeout(900)
        kept = await waiting(page)
        check("a clue's card doesn't say the word", len(kept) == 1 and kept[0]['kind'] == 'clue' and kept[0]['word'] in words and kept[0]['word'] not in card, (kept, card))
        await page.click('#btn-def-close')

        await go(page, 'options')
        await page.click('#btn-feedback')
        await page.wait_for_timeout(300)
        check('a message needs something written', await page.is_disabled('#feedback-send'))
        await page.fill('#feedback-text', '  ' + 'x' * 950)
        check('nearly full: how much room is left', '48' in await text(page, 'feedback-left'), await text(page, 'feedback-left'))
        await page.fill('#feedback-text', 'Hello 😀\nline two')
        await page.click('#feedback-send')
        await page.wait_for_timeout(700)
        check('with no answer from the server, both wait', [m['kind'] for m in await waiting(page)] == ['clue', 'other'] and not sent, await waiting(page))
        await page.click('#btn-reset')
        await page.click('#confirm-yes')
        await page.wait_for_timeout(1800)
        check('and "Reset everything" keeps them', len(await waiting(page)) == 2)
        online = True
        await page.evaluate("dispatchEvent(new Event('online'))")
        await page.wait_for_timeout(1500)
        check('online again: they go out, oldest first', [m['kind'] for m in sent] == ['clue', 'other'] and sent[1]['text'] == 'Hello 😀\nline two' and sent[0]['ago'] >= 1 and not sent[1]['level'] and not await waiting(page), sent)
        check('no errors', not problems, problems)


async def card(o, check):
    """The small card on the main menu: from the deck of the theme that's on, a link to Danny's other games in a new
    tab, and simply not there while its file can't be had. In every window it's clear of the logo, the name, the
    buttons, and pets in the tallest hat there is; and a pet that comes by in a trick is in front of it.
    """
    near = """() => {
      const svg = document.querySelector('#menu-card svg'), sway = svg.getAnimations()[0], c = { l: 1e9, t: 1e9, r: -1e9, b: -1e9 };
      const take = (r) => { c.l = Math.min(c.l, r.left); c.t = Math.min(c.t, r.top); c.r = Math.max(c.r, r.right); c.b = Math.max(c.b, r.bottom); };
      for (sway.pause(), sway.currentTime = 0; sway.currentTime < 7000; sway.currentTime += 500) take(svg.getBoundingClientRect()); // (the whole of its way)
      sway.play();
      const gap = (r) => Math.max(r.left - c.r, c.l - r.right, r.top - c.b, c.t - r.bottom);
      const found = [], ring = document.querySelector('.logo-ring').getBoundingClientRect(), [x, y] = [ring.left + ring.width / 2, ring.top + ring.height / 2];
      if (Math.hypot(Math.max(c.l - x, 0, x - c.r), Math.max(c.t - y, 0, y - c.b)) < ring.width / 2 + 2) found.push('the logo');
      const name = document.createRange();
      name.selectNodeContents(document.querySelector('.logo h1'));
      if (gap(name.getBoundingClientRect()) < 2) found.push('the name');
      for (const part of document.querySelectorAll('#menu-pets :is(path, circle, ellipse, rect)')) {
        const r = part.getBoundingClientRect();
        if (r.width && !part.closest('defs, clipPath, mask') && part.checkVisibility({ opacityProperty: true }) && gap(r) < 1) { found.push('a pet'); break; }
      }
      if ([...document.querySelectorAll('[data-screen=menu] :is(.menu-help, .menu-english, .btn, .menu-pills > *)')].some((e) => e.getClientRects().length && gap(e.getBoundingClientRect()) < 2)) found.push('a button');
      if (c.l < 0 || c.t < 0 || c.r > innerWidth) found.push('the edge');
      return found;
    }"""
    windows = lib.sizes('all') + [(300, 640), (268, 900), (400, 320), (480, 320), (480, 260), (533, 320), (561, 320), (568, 260), (740, 260)]
    whose = "document.querySelector('#menu-card:not([hidden]) clipPath')?.id.replace(/-card-.*/, '')"  # (the theme whose card it is)

    async def pick(page, name):
        """Another theme, from Themes & Perks, and back to the menu."""
        await go(page, 'themes')
        await page.click(f'.theme-swatch:has(span:text-is("{name}"))')
        await go(page, 'menu', 1800)

    async with lib.browser(o.engine) as (page, problems):
        await lib.open_game(page, lib.save('reef'), 'menu', 2000)
        check("it's the theme's own card", (seen := await page.evaluate(whose)) == 'reef', seen)
        link = await page.evaluate("(() => { const a = document.getElementById('menu-card'); return [a.href, a.target, a.rel, a.getAttribute('aria-label')]; })()")
        check('a link to the other games, in a new tab', link == ['https://atmos.cards/', '_blank', 'noopener', 'More games at atmos.cards'], link)
        sways = "document.querySelector('#menu-card svg').getAnimations().length"
        check('it sways', await page.evaluate(sways) == 1)
        await pick(page, 'Midnight')
        check('another theme: another card', (seen := await page.evaluate(whose)) == 'midnight', seen)
        # (one that Atmospheric Solitaire has no deck for yet, if there is any)
        bare = await page.evaluate("import('/js/themes.js').then(({ THEMES, WITHOUT_CARDS }) => THEMES.find((t) => WITHOUT_CARDS.includes(t.id))?.name)")
        if bare:
            await pick(page, bare)
            check('a theme that has no deck: no card, and none is asked for', not await shown(page, 'menu-card') and not problems, problems)
            await pick(page, 'Midnight')
            check('...and the last one is back after it', await shown(page, 'menu-card') and await page.evaluate(whose) == 'midnight')
        lost = lambda route: route.abort()  # noqa: E731
        await page.context.route('**/gallery/cards/**', lost)
        await pick(page, 'Daylight')
        check("without its file there's none, not even the last one", await page.evaluate(whose) is None and not await shown(page, 'menu-card'))
        await page.context.unroute('**/gallery/cards/**')
        problems.clear()  # (the browser names the file that it couldn't get)
        await go(page, 'options')
        await go(page, 'menu', 1800)
        check('the next time that the menu is shown, it is there', (seen := await page.evaluate(whose)) == 'daylight', seen)
        await lib.open_game(page, lib.save('reef', settings={'reduceMotion': True}), 'menu', 2000)
        check('with less motion it stands still', await page.evaluate(whose) == 'reef' and await page.evaluate(sways) == 0)
        for lang in lib.LANGUAGES:
            data = lib.save('reef', lang, pets=lib.PETS, out=['snake', 'owl'], perks=['secondPet'])
            for pet in ('snake', 'owl'):
                data['pets']['have'][pet]['wear'] = {'hat': 'bat'}  # (a top hat)
            await page.set_viewport_size(dict(width=412, height=883))
            await lib.open_game(page, data, 'menu', 2200)
            over, beside = [], []
            for w, h in windows:
                await page.set_viewport_size(dict(width=w, height=h))
                await page.wait_for_timeout(150)
                found = await page.evaluate(near)
                for _ in range(5):  # (a pet can be there in the middle of a trick: is it when it's back?)
                    if found == ['a pet']:
                        await page.wait_for_timeout(1500)
                        found = await page.evaluate(near)
                over += [(f'{w}x{h}', *found)] if found else []
                beside += [(w, h)] if await page.evaluate("document.getElementById('menu-card').offsetTop < 20") else []
            check(f'{lang}: in {len(windows)} windows, over nothing', not over, over)
            check('it is beside the "?" but for the smallest' if lang == 'en-US' else 'and always under it', len(beside) == (len(windows) - 8 if lang == 'en-US' else 0), beside)
        await page.set_viewport_size(dict(width=412, height=883))
        front = """(() => {
          const pet = document.querySelector('#menu-pets .pet'), [a, b] = [document.getElementById('menu-card'), pet].map((e) => e.getBoundingClientRect());
          pet.style.translate = `${a.left + a.width / 2 - b.left - b.width / 2}px ${a.top + a.height / 2 - b.top - b.height / 2}px`;
          return pet.contains(document.elementFromPoint(a.left + a.width / 2, a.top + a.height / 2));
        })()"""
        check('a pet that comes by is in front of it', await page.evaluate(front))
        check('no errors', not problems, problems)


async def backup(o, check):
    """A backup file: everything comes back from it, and other files are refused."""
    save = lib.save(theme='reef', level=9, stars=96, pets=lib.PETS[:3], out=['penguin'], perks=lib.PERKS)
    save.update(
        dailyDone=['2026-12-25', '2026-12-26'], dailyBest=2, bulbs=['16', '16#2', '40#rocket8'], bonusSeen=['ant', 'tan'], found=['ant', 'tan', 'stone'],
        achievements={'earned': {'first-win': '2026-12-01'}, 'events': {'fast': True}}, rocketLetters={'9': [0]}, pace={'8': [1000, 2000]}, eventsSeen=[1, 2], unlockAll=True,
    )
    everything = "() => Object.fromEntries(Object.keys(localStorage).filter((k) => k.startsWith('lettersphere:')).map((k) => [k.slice(13), JSON.parse(localStorage.getItem(k))]))"
    async with lib.browser(o.engine) as (page, problems):

        async def load(name, contents):
            """Choose a file to import."""
            await page.set_input_files('#import-file', files=[{'name': name, 'mimeType': 'application/json', 'buffer': contents}])
            await page.wait_for_timeout(500)

        await lib.open_game(page, save, 'play')
        await lib.typed(page, lib.level_words(9)[0])
        await go(page, 'options')
        before = await page.evaluate(everything)
        async with page.expect_download() as got:
            await page.click('#btn-export')
        file = await got.value
        contents = open(await file.path(), 'rb').read()
        check('Export saves a file', re.fullmatch(r'lettersphere-backup-[-\d]+\.json', file.suggested_filename), file.suggested_filename)
        await page.click('#btn-reset')
        await page.click('#confirm-yes')
        await page.wait_for_timeout(1800)
        check('(after a reset, the scores are gone)', not await lib.saved(page, 'scores'))
        await go(page, 'options')
        for name, other in [('empty.json', b''), ('picture.json', b'\x89PNG\r\n'), ('other.json', b'{"app": "chess", "data": {}}'), ('list.json', b'{"app": "lettersphere", "data": []}')]:
            await load(name, other)
            check(f'{name} is refused', not await shown(page, 'confirm-overlay') and 'backup' in await text(page, 'toast'), await text(page, 'toast'))
        await load(file.suggested_filename, contents)
        check('the backup is not, once the player says yes', await shown(page, 'confirm-overlay'))
        await page.click('#confirm-yes')
        await page.wait_for_timeout(1800)
        after = await page.evaluate(everything)
        lost = {key: (value, after.get(key)) for key, value in before.items() if after.get(key) != value}
        check('everything is back as it was', not lost, json.dumps(lost)[:600])
        await go(page, 'play')
        check('with the level where it was left', await page.locator('.cell.filled').count() == len(lib.level_words(9)[0]), await page.locator('.cell.filled').count())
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
    """Files that don't arrive (the levels, their packs, the Daily Puzzles): the game opens on the menu and says
    so, and it has the levels once they come.
    """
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
          // (a service worker that can say that a newer one has taken over: window.__newVersion(). By then the page
          // has been open for an hour: in its first minute the game doesn't start one)
          const worker = new EventTarget();
          const controller = { scriptURL: new URL('/sw.js?v=99.0.0', location.href).href };
          Object.assign(worker, { controller, register: async () => ({}), ready: new Promise(() => {}) });
          Object.defineProperty(navigator, 'serviceWorker', { get: () => worker });
          window.__newVersion = () => {
            const now = Date.now;
            Date.now = () => now() + 3600e3;
            worker.dispatchEvent(new Event('controllerchange'));
          };""")
        await page.context.route('**/js/config.js?newest', lambda route: route.fulfill(body="VERSION: '99.0.0'", content_type='text/javascript'))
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


async def tokens(o, check):
    """A theme tried and unlocked, a perk, and the tokens taken back. And an update with more token levels: a
    player who's past them already gets their tokens as soon as the game starts.
    """
    save = lib.save(level=16, stars=180, settings={'theme': 'midnight'})  # (15 levels done: tokens for 3, 5, 10 and 15)
    save.update(storePack=False, themeTokens={'earned': 4, 'unlocked': [], 'perks': []})
    colours = 'document.documentElement.dataset.theme'
    reef = '.theme-swatch:has(span:text-is("Reef"))'
    async with lib.browser(o.engine) as (page, problems):

        async def held():
            """The tokens left to spend, as the page says."""
            return await text(page, 'tok-held')

        async def perk(name):
            """Press the button of the perk with this name, and say yes."""
            await page.locator('.perk', has=page.get_by_text(name, exact=True)).locator('.btn').click()
            await page.click('#confirm-yes')
            await page.wait_for_timeout(300)

        await lib.open_game(page, save, 'themes')
        check('four tokens', await held() == '4', await held())
        await page.click(reef)
        check('a locked theme can be tried', await page.evaluate(colours) == 'reef')
        await go(page, 'menu')
        check('until the player leaves', await page.evaluate(colours) == 'midnight', await page.evaluate(colours))
        await go(page, 'themes')
        await page.click(reef)
        await page.click('.preview-bar .btn-primary')
        await page.wait_for_timeout(300)
        check('unlocking it takes one, and chooses it', await held() == '3' and (await lib.saved(page, 'settings'))['theme'] == 'reef', await held())
        await perk('Streak Shield')
        check('a perk takes two', await held() == '1', await held())
        check("one that costs more than is left can't be bought", await page.locator('.perk', has=page.get_by_text('Double Free Hints', exact=True)).locator('.btn').is_disabled())
        await page.reload()
        await page.wait_for_timeout(1200)
        check('all that is saved', await held() == '1' and await page.evaluate(colours) == 'reef', await held())
        await page.click('#btn-refund')
        await page.click('#confirm-alt')
        await page.wait_for_timeout(300)
        bought = await lib.saved(page, 'themeTokens')
        check('taken back, but for the shield', await held() == '2' and bought['perks'] == ['streakShield'] and not bought['unlocked'], (await held(), bought))
        check('and the theme is one the player has', await page.evaluate(colours) == 'midnight', await page.evaluate(colours))
        await page.click('#btn-refund')
        await page.click('#confirm-yes')
        await page.wait_for_timeout(300)
        check('all four are back in the end', await held() == '4' and not await shown(page, 'btn-refund'), await held())
        check('no errors', not problems, problems)
    levels = re.search(r'TOKEN_LEVELS: \[([^\]]*)', (lib.REPO / 'js/config.js').read_text())[1]
    due = sum(int(n) <= 300 for n in re.findall(r'\d+', levels))
    save = lib.save(level=301, stars=3600)
    save.update(storePack=False, themeTokens={'earned': due - 8, 'unlocked': ['reef', 'dunes'], 'perks': ['streakShield']})
    async with lib.browser(o.engine) as (page, problems):
        await lib.open_game(page, save, 'menu')
        await page.wait_for_timeout(1500)
        now = await lib.saved(page, 'themeTokens')
        check('eight more token levels in an update: 300 levels done, so all eight are there at the start', now['earned'] == due, (now, due))
        check('and what was bought is still there', (now['unlocked'], now['perks']) == (['reef', 'dunes'], ['streakShield']), now)
        check('the player is told how many there are to spend', f'{due - 4} ' in await text(page, 'toast'), await text(page, 'toast'))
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


# Taps each pet on the screen (`where`: #board or #menu-pets) until it has done everything it can twice, and
# says what it did of the tricks that put something on the ground, and where there's ground beside it. (First
# it waits until the crossword has had the same size for a while, with the pets on their squares.)
TAPPED = """async (where) => {
  const NEEDS = { goat: { rock: 'both' }, otter: { sea: 'both', chute: 'both' }, skunk: { bottle: 'front' } };
  for (let same = 0, was = ''; same < 12; ) {
    const now = [...document.querySelectorAll('#board .cell, .pet')].map((e) => [e.offsetLeft, e.offsetTop, e.offsetWidth]).join(' ');
    same = now === was ? same + 1 : 0;
    was = now;
    await new Promise(requestAnimationFrame);
  }
  const cells = [...document.querySelectorAll('#board .cell:not(.void)')].map((e) => ({ key: e.dataset.key, x: e.offsetLeft, y: e.offsetTop, w: e.offsetWidth }));
  return [...document.querySelectorAll(`${where} .pet`)].map((pet) => {
    const id = pet.className.match(/pet-(\\w+)/)[1];
    const right = !!pet.querySelector('.pet-turn.right');
    let floor, own;
    if (where === '#menu-pets') floor = { left: !pet.matches('.at-left'), right: !pet.matches('.at-right') };
    else {
      const middle = pet.offsetLeft + pet.offsetWidth / 2, foot = pet.offsetTop + parseFloat(pet.style.getPropertyValue('--foot-n')) * pet.offsetHeight;
      own = cells.find((c) => Math.abs(c.x + c.w / 2 - middle) < 3 && Math.abs(c.y - foot) < c.w * 0.2);
      const pitch = Math.min(...cells.map((c) => Math.max(Math.abs(c.x - own.x), Math.abs(c.y - own.y))).filter((d) => d > own.w * 0.9));
      /** Is there a square this many to the side of its own, and this many up? */
      const at = (dx, dy) => cells.some((c) => Math.abs(c.x - own.x - dx * pitch) < 4 && Math.abs(c.y - own.y + dy * pitch) < 4);
      floor = { left: at(-1, 0) && !at(-1, 1), right: at(1, 0) && !at(1, 1) };
    }
    const seen = new Set();
    for (let i = 0; i < 18; i++) {
      pet.click();
      for (const part of Object.keys(NEEDS[id])) if (pet.querySelector(`.p-${part}`)) seen.add(part);
    }
    return Object.entries(NEEDS[id]).map(([part, need]) => {
      const fits = need === 'both' ? floor.left && floor.right : right ? floor.right : floor.left;
      return { id, on: own?.key, part, fits, done: seen.has(part) };
    });
  }).flat();
}"""


# Hops the pets on the crossword from place to place, and has them pick what to do next, many times over (at
# once: nothing is played). Counts the picks, those with no floor for them, the same one twice in a row, and
# the hops with such a trick next in line where a wide place was free, and how many of them went to one.
HOPS = """async () => {
  const { __peek } = await import('/js/pet-places.js');
  const onBoard = __peek('onBoard'), out = { picks: 0, bad: 0, twice: 0, could: 0, went: 0 };
  for (let i = 0; i < 300; i++) for (const it of onBoard) {
    it.pet.halt();
    it.pet.busyUntil = 0;
    const name = it.pet.pick();
    out.picks++;
    if (!it.pet.fits(name)) out.bad++;
    if (name === it.pet.last) out.twice++;
    it.pet.last = name;
    const wide = __peek('choose')(onBoard.length).list.filter((s) => s.floor.left && s.floor.right && s.key !== it.spot.key &&
      onBoard.every((o) => o === it || Math.hypot(o.spot.r - s.r, o.spot.c - s.c) >= 1.5));
    const could = it.pet.needsRoom && wide.length > 0;
    __peek('hop')(it);
    __peek('faceIn')(it);
    if (could) { out.could++; if (it.spot.floor.left && it.spot.floor.right) out.went++; }
  }
  return out;
}"""


async def pets(o, check):
    """Tricks that put something on the ground (a mountain, the sea) only where there's ground for it, and pets
    that hop to where there is when one of those comes next.
    """
    three = ['goat', 'otter', 'skunk']
    async with lib.browser(o.engine) as (page, problems):
        said = []
        levels = [3, 21, 57, 101, 188, 240, 333, 512, 777, 1204, 1350, 1500, 1777, 1900]
        for level in levels:
            await lib.open_game(page, lib.save('midnight', 'en-US', level, pets=three, out=three, perks=['secondPet', 'thirdPet']), 'play', 600)
            said += [(f'level {level}', one) for one in await page.evaluate(TAPPED, '#board')]
        wrong = [f"{where}: {one}" for where, one in said if one['fits'] != one['done']]
        narrow = sum(not one['fits'] for _, one in said)
        # (where they stand is up to chance, so it can be only a few of the 56 that have room)
        check(f'on {len(levels)} crosswords: {len(said) - narrow} tricks had room and were done, {narrow} had none and were left out', not wrong and 0 < narrow < len(said), wrong[:3])
        for order in (three, three[1:] + three[:1], three[2:] + three[:2]):
            await lib.open_game(page, lib.save('midnight', pets=three, out=order, perks=['secondPet', 'thirdPet']), 'menu', 900)
            said = await page.evaluate(TAPPED, '#menu-pets')
            check(f'on the menu, {" ".join(order)}: only the one in the middle has room on both sides', len(said) == 4 and all(one['fits'] == one['done'] for one in said), said)
        # on its own page there's room for everything
        for pet, parts in (('goat', ['rock']), ('otter', ['sea', 'chute']), ('skunk', ['bottle'])):
            await go(page, 'pets')
            await lib.open_pet(page, pet)
            seen = await page.evaluate(
                '(parts) => { const seen = new Set(); for (const b of document.querySelectorAll(".pet-trick")) { b.click(); for (const p of parts) if (document.querySelector(`.pet-hero .p-${p}`)) seen.add(p); } return [...seen]; }',
                parts,
            )
            check(f'on the {pet}\'s own page all of its tricks can be done', sorted(seen) == sorted(parts), seen)
        check('no errors', not problems, problems[:3])
    # many hops and picks in a moment, from inside js/pet-places.js
    got = {}
    async with lib.browser(o.engine, changes=lib.way_in('js/pet-places.js')) as (page, problems):
        for level in [57, 188, 512, 1500]:
            await lib.open_game(page, lib.save('midnight', 'en-US', level, pets=three, out=three, perks=['secondPet', 'thirdPet']), 'play', 600)
            for key, value in (await page.evaluate(HOPS)).items():
                got[key] = got.get(key, 0) + value
        check('many picks later: none without room for it, none twice in a row', not got['bad'] and not got['twice'] and got['picks'] > 3000, got)
        check('with such a trick next, they hop to where there is room for it', got['could'] == got['went'] and got['could'] > 50, got)
        check('no errors in the hops', not problems, problems[:3])


async def end(o, check):
    """The last level there is: nothing comes after it, the menu says that all are done, Play leads to Level
    Select, and the pages that count levels and stars still open.
    """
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


async def leaving(o, check):
    """The level left at once, before its win card is up: a new rank and achievements are told all the same."""
    save = lib.save(level=9, stars=48)
    save.update(achievements={'earned': {}, 'events': {}}, scores={str(n): [lib.score(6, n)] for n in range(1, 9)}, starRank={'best': 48, 'at': {}, 'told': 0, 'lines': 0})
    async with lib.browser(o.engine) as (page, problems):
        await lib.open_game(page, save, 'play')
        for word in lib.level_words(9):
            await lib.typed(page, word)
        await go(page, 'menu', 1500)
        check('the achievements are told in a toast', 'chievement' in await text(page, 'toast'), await text(page, 'toast'))
        await page.wait_for_timeout(1500)
        check('and the new rank gets its card', await shown(page, 'rank-overlay'))
        await page.click('#rank-card-close')
        await page.wait_for_timeout(900)
        if await shown(page, 'pet-overlay'):  # (now and then a pet was found as well: up to chance)
            await page.keyboard.press('Escape')
            await page.wait_for_timeout(500)
        await page.click('.screen.active [data-action=play]')
        await page.wait_for_timeout(900)
        check("the next level is up, with no win card over it", await text(page, 'play-level-label') == 'Level 10' and not await shown(page, 'win-overlay'))
        check('no errors', not problems, problems)


# Stand-ins for what the Android app has: its reminders, Google Play Games and the store. __log
# notes what the game asks of them; __planned has the reminders; __cancel, __fail and __pending
# make the next purchase go that way, and __last is the last one that went through.
PLUGINS = r"""(() => {
  const log = (window.__log = []);
  const kept = (key) => JSON.parse(sessionStorage.getItem(key) || 'null');
  const plugins = {
    LocalNotifications: {
      checkPermissions: async () => ({ display: 'granted' }),
      requestPermissions: async () => ({ display: 'granted' }),
      cancel: async () => { window.__planned = []; },
      schedule: async (o) => { window.__planned = o.notifications.map((n) => ({ id: n.id, body: n.body, at: String(n.schedule.at) })); },
      addListener: (name, tapped) => { window.__tapped = tapped; },
    },
    GameSaves: {
      status: async () => ({ available: true, signedIn: true, service: 'play-games' }),
      read: async () => ({ saves: kept('__save') ? [{ data: kept('__save') }] : [] }),
      write: async (o) => { log.push(['write']); sessionStorage.setItem('__save', JSON.stringify(o.data)); },
    },
  };
  const others = window.Capacitor.Plugins;
  window.Capacitor.Plugins = new Proxy({}, { get: (_, name) => plugins[name] || others[name] });

  const on = (window.__on = {}), owned = new Set(kept('__owned') || []);
  const prices = { unlock_everything: 1.99, hints_small: 0.99, hints_large: 1.99 };
  const chain = {
    productUpdated: (f) => ((on.updated = f), chain), approved: (f) => ((on.approved = f), chain), receiptUpdated: (f) => ((on.receipt = f), chain),
  };
  window.CdvPurchase = {
    Platform: { GOOGLE_PLAY: 'google', APPLE_APPSTORE: 'apple' }, ProductType: { NON_CONSUMABLE: 'once', CONSUMABLE: 'again' }, ErrorCode: { PAYMENT_CANCELLED: 6777006 },
    store: {
      register() {}, error: (f) => (on.error = f), when: () => chain, update() {}, restorePurchases: async () => on.receipt(),
      initialize: async () => { setTimeout(() => { on.updated(); on.receipt(); }, 50); },
      get: (id) => ({ pricing: { price: '$' + prices[id], priceMicros: prices[id] * 1e6 }, getOffer: () => ({ id }) }),
      owned: (id) => owned.has(id),
      order: async ({ id }) => {
        if (window.__cancel) return { code: 6777006, message: 'cancelled' };
        if (window.__fail) return { code: 1, message: 'The card was refused' };
        if (window.__pending) return;
        window.__count = (window.__count || 0) + 1;
        window.__last = { transactionId: 'tx' + window.__count, products: [{ id }], finish: () => log.push(['finish', id]) };
        if (id === 'unlock_everything') { owned.add(id); sessionStorage.setItem('__owned', JSON.stringify([...owned])); on.receipt(); }
        on.approved(window.__last);
      },
    },
  };
})();"""


async def from_google_play(page):
    """Make a page of the Android app the build that's on Google Play, with stand-ins for the phone's parts: its Shop is there then."""

    async def store_build(route):
        """The game's settings, as they are in that build."""
        await route.fulfill(body=(lib.REPO / 'js/config.js').read_text().replace('PLAY_STORE_BUILD: false', 'PLAY_STORE_BUILD: true'), content_type='text/javascript')

    await page.context.add_init_script(PLUGINS)
    await page.context.route('**/js/config.js*', store_build)


async def android(o, check):
    """What only the Android app has: reminders, the Shop, and Play Games; and what Google Play's version leaves
    out: links that lead to a page with a way to donate.
    """
    nine = datetime.datetime(2026, 12, 27, 9, tzinfo=datetime.timezone(datetime.timedelta(hours=-6)))
    async with lib.browser(o.engine, app='android', now=nine, zone='America/Chicago') as (page, problems):
        await from_google_play(page)
        save = lib.save(level=30, stars=300, settings={'dailyReminder': True, 'reminderTime': '18:00', 'updateCheck': False})
        save['storePack'] = False

        # the Daily Puzzle's reminders, with these days done
        async def planned(*done):
            """What's planned, and which of them are about a streak."""
            await lib.open_game(page, {**save, 'dailyDone': list(done)})
            plan = await page.evaluate('window.__planned')
            return plan, [i for i, one in enumerate(plan) if 'streak' in one['body']]

        plan, streak = await planned()
        check('reminders for two weeks, with nothing about a streak that is not there', len(plan) == 14 and not streak, plan[:2])
        plan, streak = await planned('2026-12-25', '2026-12-26')
        check("with a streak, today's asks to keep it", streak == [0] and 'Dec 27 2026 18:00' in plan[0]['at'], plan[:2])
        plan, streak = await planned('2026-12-26', '2026-12-27')
        check("and tomorrow's, when today's puzzle is done", streak == [0] and 'Dec 28' in plan[0]['at'] and len(plan) == 13, plan[:2])
        await page.evaluate("__tapped({ notification: { id: __planned[0].id } })")
        await page.wait_for_timeout(900)
        check("a tap on one opens the day's puzzle", (await text(page, 'play-level-label')).startswith('Daily'), await text(page, 'play-level-label'))

        async def wallet():
            """The free hints and rockets."""
            have = await lib.saved(page, 'wallet')
            return have['freeHints'], have['rockets']

        async def buy(item, how=None):
            """Press one of the Shop's three buttons (how: '__cancel', '__fail' or '__pending')."""
            for flag in ('__cancel', '__fail', '__pending'):
                await page.evaluate('([flag, on]) => { window[flag] = on; }', [flag, flag == how])
            await page.evaluate("(i) => document.querySelectorAll('#shop-items .btn')[i].click()", item)
            await page.wait_for_timeout(300)

        await go(page, 'themes')
        check('the Shop has its prices', '$0.99' in await text(page, 'shop-card') and '$1.99' in await text(page, 'shop-card'), await text(page, 'shop-card'))
        before = await wallet()
        await buy(1)
        after = await wallet()
        check('a pack of hints gives what it says', (after[0] - before[0], after[1] - before[1]) == (200, 20), (before, after))
        await page.evaluate('__on.approved(__last)')
        await page.wait_for_timeout(200)
        check('once, though the store tells of it twice', await wallet() == after, await wallet())
        await buy(2, '__cancel')
        check('a cancelled purchase gives nothing', await wallet() == after)
        await buy(2, '__fail')
        check('one that fails says why', 'refused' in await text(page, 'toast'), await text(page, 'toast'))
        await buy(2, '__pending')
        waits = 'aiting' in await text(page, 'shop-items')
        await page.clock.fast_forward(16000)
        await page.wait_for_timeout(300)
        check("one that's waiting for approval says so, then lets the player go on", waits and 'aiting' not in await text(page, 'shop-items'))
        await go(page, 'menu', 2500)
        asked = await page.evaluate("performance.getEntriesByType('resource').filter((r) => r.name.includes('-cards.js')).length")
        check("the menu has no playing card, which leads to the website's other games", not await shown(page, 'menu-card') and not asked, asked)
        await go(page, 'options')
        links = await page.evaluate("[...document.querySelectorAll('[data-screen=options] a')].filter((a) => a.getClientRects().length).map((a) => a.href)")
        check('Options says who made it, with no link but the privacy policy', 'by Danny Hand' in (await text(page, 'version-label')).replace('\u00a0', ' ') and links == ['https://lettersphere.net/privacy/?store'], links)
        # every link to another site, on any page or pop-up (a word's card is filled in by then too)
        ways = set()
        for screen in 'menu name levels scores daily-scores stats sky pets global achievements dictionary themes options play'.split():
            await go(page, screen, 300)
            if screen == 'play':
                await page.evaluate("document.getElementById('btn-help-play').click()")
                await page.wait_for_timeout(400)
                check('Help says who made it too', 'Danny Hand' in (await page.evaluate("document.querySelector('.help-footer').textContent")).replace('\u00a0', ' '))
            ways.update(await page.evaluate("[...document.querySelectorAll('a[href^=http]')].filter((a) => !a.closest('[hidden]') || a.closest('.overlay')).map((a) => new URL(a.href).host + new URL(a.href).pathname)"))
        allowed = ('lettersphere.net/', 'en.wiktionary.org/', 'play.google.com/')
        check('no page links to one with donation links', not (seen := [way for way in ways if not way.startswith(allowed)]) and 'lettersphere.net/privacy/' in ways, seen or ways)
        await page.evaluate("document.getElementById('help-close').click()")
        await go(page, 'themes')
        await buy(0)
        check('Unlock Everything unlocks every theme', await lib.saved(page, 'storePack') is True and not await page.locator('.theme-swatch.locked').count())
        check('the store is told that each has arrived', (seen := await page.evaluate("__log.filter((x) => x[0] === 'finish').length")) == 3, seen)

        await page.clock.fast_forward(25000)
        await page.wait_for_timeout(1500)
        check('progress goes to Play Games', await page.evaluate("__log.some((x) => x[0] === 'write')"))
        # the same account on a new phone
        await page.goto(SITE + 'empty.html')
        await page.evaluate('localStorage.clear()')
        await page.goto(SITE + 'index.html#/play')
        await page.wait_for_timeout(1500)
        check('a new phone is offered it', 'Play Games' in await text(page, 'confirm-overlay') and await shown(page, 'confirm-overlay'), await text(page, 'confirm-overlay'))
        await page.click('#confirm-yes')
        await page.wait_for_timeout(2000)
        check('and has it then, with nothing of the level it was on', await lib.saved(page, 'currentLevel') == 30 and '1' not in (await lib.saved(page, 'progress') or {}))
        check('and what was bought', await lib.saved(page, 'storePack') is True)
        # the privacy policy, as this app opens it, and as the others do
        links = []
        for address in ('privacy/index.html?store', 'privacy/index.html'):
            await page.goto(SITE + address)
            links.append(await page.evaluate("[...document.querySelectorAll('a')].map((a) => a.getAttribute('href')).filter((to) => !to.startsWith('mailto:'))"))
        check('its privacy policy has no way to a donation button', links[0] == [] and len(links[1]) == 3, links)
        check('no errors', not problems, problems)


async def release(o, check):
    """The website kept for playing offline, and a new release of it."""
    released = {}  # (the version that the server has, once there's a new one)
    version = re.search(r"VERSION: '([^']+)'", (lib.REPO / 'js/config.js').read_text())[1]

    class Site(http.server.SimpleHTTPRequestHandler):
        """The repo as a website."""

        def log_message(self, *_):
            """Say nothing."""

        def do_GET(self):
            """A file, or the config with the new version's number in it."""
            if self.path.split('?')[0] != '/js/config.js' or not released:
                return super().do_GET()
            body = (lib.REPO / 'js/config.js').read_text().replace(f"'{version}'", f"'{released['version']}'").encode()
            self.send_response(200)
            self.send_header('Content-Type', 'text/javascript')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)

    def open_site(port=0):
        """The website on this computer. (Closing it is "offline": a browser's own switch for that
        stops Firefox and WebKit before they've asked the service worker.)
        """
        site = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Site, directory=str(lib.REPO)))
        threading.Thread(target=site.serve_forever, daemon=True).start()
        return site

    def close_site(site):
        """No connection any more."""
        site.shutdown()
        site.server_close()

    site = open_site()
    port = site.server_port
    here = f'http://127.0.0.1:{port}/'
    has = "async (file) => { for (const k of await caches.keys()) if (await (await caches.open(k)).match(file, { ignoreSearch: true })) return true; return false; }"
    async with async_playwright() as p:
        b = await getattr(p, o.engine).launch()
        context = await b.new_context(viewport=dict(width=412, height=883), has_touch=True)
        await context.route(lambda url: url.startswith('http') and not url.startswith(here), lambda route: route.abort())
        page, errors = await context.new_page(), []
        page.on('pageerror', lambda e: lib.noted('error', str(e), errors))
        await page.goto(here + 'robots.txt')  # (a page with nothing of the game's in it)
        await page.evaluate('(all) => { for (const key in all) localStorage.setItem("lettersphere:" + key, JSON.stringify(all[key])); }', lib.save(level=1900, stars=1899 * 12, pets=lib.PETS, out=['owl']))
        await page.goto(here)
        for _ in range(120):  # (it keeps the word lists last)
            await page.wait_for_timeout(500)
            if await page.evaluate(has, here + 'data/words/words-12.txt'):
                break
        close_site(site)
        await page.reload()
        await page.wait_for_timeout(1500)
        opened = []
        for screen in 'menu levels scores daily-scores stats sky pets achievements dictionary themes options name play'.split():
            await go(page, screen, 900)
            opened += [screen] if await page.evaluate(UP) == screen else []
        check('after one visit, every page opens offline', len(opened) == 13, opened)
        check('with the level the player is on, and the pet', '1900' in await text(page, 'play-level-label') and await page.locator('#board .pet').count() == 1, await text(page, 'play-level-label'))
        await go(page, 'dictionary', 3000)
        words = int(re.sub(r'\D', '', await text(page, 'dict-status')) or 0)
        check('and all the words', words > 400_000, words)
        spoken = {}  # (the menu's first button in every language, picked with no connection)
        for lang in lib.LANGUAGES:
            await page.evaluate("(lang) => { const s = JSON.parse(localStorage['lettersphere:settings']); localStorage['lettersphere:settings'] = JSON.stringify({ ...s, language: lang }); }", lang)
            await page.reload()
            await page.wait_for_timeout(1200)
            await go(page, 'menu', 500)
            spoken[lang] = await page.evaluate("[document.documentElement.lang, document.querySelector('[data-i18n=\"menu.play\"]').textContent]")
        check('every language is there offline', [s[0] for s in spoken.values()] == [lang.split('-')[0] for lang in spoken] and len({s[1] for s in spoken.values()}) == len(spoken), spoken)

        released['version'] = '99.9.9'
        site = open_site(port)
        await go(page, 'menu')
        loads = []
        page.on('load', lambda _: loads.append(1))
        await page.reload()
        await page.wait_for_timeout(9000)
        await go(page, 'options')
        check('a new release is there at the next visit, with at most one more load', '99.9.9' in await text(page, 'version-label') and len(loads) <= 2, (await text(page, 'version-label'), len(loads)))
        kept = await page.evaluate('caches.keys()')
        check('and the old one is cleared away', not any(key.endswith(version) for key in kept), kept)
        close_site(site)
        await page.reload()
        await page.wait_for_timeout(1500)
        check('it works offline too', await page.evaluate(UP) == 'options', await page.evaluate(UP))
        check('no errors', not errors, errors)
        await b.close()


# What a damaged save can have in the place of anything.
JUNK = [None, True, False, 0, -1, 1.5, 1e308, '', 'x', '<b>x</b>', [], {}, [None], [0], ['x'], [[]], [{}], {'a': None},
        {'1': None}, {'1': {}}, {'1': []}, {'1': [None]}, {'1': [{}]}, {'1': [{'timeMs': 'x'}]}, {'1': 'x'}, {'have': None},
        {'have': {'owl': {}}, 'out': ['owl', 'owl', 7]}, {'earned': 'x', 'events': 3}, {'points': 'x', 'freeHints': None, 'rockets': -5}]
# Saved values that lib.save() doesn't fill in.
MORE = ['unlockAll', 'progress', 'bulbs', 'bonusSeen', 'found', 'dailyDone', 'dailyBest', 'achievements', 'rocketLetters', 'pace', 'eventsSeen',
        'playerId', 'cloudCode', 'cloudStatus', 'cloudDirty', 'scoreOutbox', 'eventBoosts', 'wordChanges', 'themeDebug', 'petDebug', 'petsDebug',
        'themeDebugUnlocked', 'themeDebugPerks', 'galleryTheme', 'purchasesGiven', 'gameSavesKept']


def spoil(value, dice, depth=0):
    """The value with something wrong somewhere in it, at most five levels down (`depth`: how far down this is).
    dice: the random numbers.
    """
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


SITUATIONS = [keys, mouse, clues, glow, controller, again, feedback, card, backup, tabs, storage, late, offline, clock, popups, tokens, unlocked, pets, end, leaving, android, release, damaged]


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
