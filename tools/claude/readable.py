#!/usr/bin/env python3
"""Can everything be read? This opens every page and pop-up in each theme, the Gallery and the Privacy page too, and
measures how far each letter stands out from what's right behind it: the theme's moving scene, a card, a button.

    python3 tools/claude/readable.py --themes dark                      a list of what's hard to read
    python3 tools/claude/readable.py --themes haunted,tavern --only achievements,dictionary
    python3 tools/claude/readable.py --themes all --sizes 412x883,1280x800 --save /tmp/all.jsonl
    python3 tools/claude/readable.py --sum /tmp/all.jsonl               that run's results again

What's measured is the contrast that the web's guidelines (WCAG) use, from 1 (the same colour) to 21 (black on
white). They ask for 4.5, or 3 for big text (24 px, or 18.7 px bold), and nothing of what's switched off (here:
3 too). A letter gets the contrast that three quarters of what's within 1.5 px of it have, dark or light edges
(text-shadow) included. A text is listed when several of its letters have too little: "weak" under what's
asked, "HARD" under two thirds of it.

Everything is held still while it's measured, so a scene is seen at one moment: run it again (or with
another --wait) for what moves. It takes a minute and a half for a theme, so two hours for all of them, or
half of that as two runs side by side (light,semi-dark and dark,special). Needs what lib.py needs.
"""
import argparse, asyncio, collections, io, json
import numpy as np
from PIL import Image
import fits, lib, situations

# Everything stands still while it's measured (what fades is at its end; and a message, or the Gallery's title bar,
# covers what's behind it, though taps go through it)...
STILL = '''*, *::before, *::after { transition: none !important; animation-play-state: paused !important; caret-color: transparent !important; }
.toast.show, .g-bar.g-solid { pointer-events: auto !important; }'''
# ...its letters are drawn thicker, so that even the thinnest shows its real colour somewhere...
THICK = '*, *::before, *::after, *::placeholder { -webkit-text-stroke: 1px currentcolor !important; }'
# ...and then they go, but not the shadows behind them (which got thicker as well).
BARE = '*, *::before, *::after, *::placeholder { -webkit-text-fill-color: transparent !important; -webkit-text-stroke: 1px transparent !important; }'

# Put in every page: while __timers.on, what a timer would do waits (a message that goes away, the next picture of
# Castle's scene) until __timers.go().
TIMERS = """(() => {
  const [later, never] = [window.setTimeout, window.clearTimeout];
  const waiting = new Map(); // (what's to be done, by the timer's number)
  window.__timers = { on: false, go() { const all = [...waiting.values()]; waiting.clear(); all.forEach((f) => f()); } };
  // (each timer is as it was, but looks when its time has come whether it has to wait)
  window.setTimeout = (f, ms, ...rest) => {
    const id = later(() => (__timers.on ? waiting.set(id, () => f(...rest)) : f(...rest)), ms);
    return id;
  };
  window.clearTimeout = (id) => (waiting.delete(id), never(id));
})();"""

# Hold everything still (true), or let it go on (false): timers, and animations. A page or a card that's still coming
# in is moved on to the end of that.
HOLD = """(yes) => {
  __timers.on = yes;
  if (!yes) {
    __held.forEach((a) => a.play());
    return __timers.go();
  }
  const moving = document.getAnimations().filter((a) => a.playState === 'running' && !(a instanceof CSSTransition));
  // (is this something of the page's own, over in a moment?)
  const comesIn = (a) => a.effect.getComputedTiming().endTime < 1500 && !a.effect.target?.closest('#bg');
  moving.filter(comesIn).forEach((a) => a.finish());
  window.__held = moving.filter((a) => !comesIn(a));
  __held.forEach((a) => a.pause());
}"""

# Every text that shows: where it is in the page, its words, whether it counts as big, whether it's on a solid
# card or button, and the box of each of its letters.
TEXTS = r"""() => {
  const popup = [...document.querySelectorAll('.overlay')].filter((o) => !o.hidden && o.getClientRects().length).at(-1);
  const texts = [];
  /** A short name for the place of an element: what's nearest with an id, and its own classes. */
  const place = (el) => {
    // (one element's: its id, or two of its classes, but not those for a state it's in)
    const own = (e) => (e.id ? `#${e.id}` : [...e.classList].filter((c) => !/^(active|show|on|open|sel|selected|small|center)$/.test(c)).slice(0, 2).map((c) => `.${c}`).join('') || e.tagName.toLowerCase());
    const names = [own(el)];
    for (let e = el.parentElement; e && e !== document.body && names.length < 4; e = e.parentElement) {
      if (names[0].startsWith('#')) break;
      if (e.id || e.classList.length) names.unshift(own(e));
    }
    return names.join(' ');
  };
  /** How much of what's behind everything the boxes round an element hide: 1 for a card. */
  const hides = (el) => {
    let through = 1;
    for (let e = el; e && e !== document.body && !e.matches('.screen, #app'); e = e.parentElement) {
      const colour = getComputedStyle(e).backgroundColor.match(/[\d.]+(?=\)$)|[\d.]+/g) ?? [];
      const alpha = /^(rgba|color)/.test(getComputedStyle(e).backgroundColor) && /[,/] ?[\d.]+\)$/.test(getComputedStyle(e).backgroundColor) ? Number(colour.at(-1)) : 1;
      through *= 1 - (getComputedStyle(e).backgroundColor === 'rgba(0, 0, 0, 0)' ? 0 : alpha);
    }
    return 1 - through;
  };
  /** Is this spot of the element there to be seen, with nothing over it? */
  const onTop = (el, x, y) => {
    if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return false;
    if (getComputedStyle(el).pointerEvents === 'none') return true; // (it can't be asked)
    const top = document.elementFromPoint(x, y);
    return !!top && (top === el || el.contains(top) || top.contains(el));
  };
  /** The part of the window that an element's text can show in: what it's inside of may cut it off, or end it with "…". */
  const frame = (el) => {
    let [left, right] = [0, innerWidth];
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.overflowX === 'visible') continue;
      const r = e.getBoundingClientRect();
      const dots = s.textOverflow === 'ellipsis' && e.scrollWidth > e.clientWidth + 1;
      [left, right] = [Math.max(left, r.left - 1), Math.min(right, r.right + 1 - (dots ? parseFloat(s.fontSize) * 2 : 0))];
    }
    return [left, right];
  };
  /** Note a text, if any of it shows. */
  const note = (el, words, boxes) => {
    if (!boxes.length) return;
    const s = getComputedStyle(el);
    const size = parseFloat(s.fontSize);
    texts.push({ place: place(el), words: words.trim().replace(/\s+/g, ' ').slice(0, 60), size, big: size >= 24 || (size >= 18.66 && s.fontWeight >= 700), solid: hides(el) > 0.9, off: !!el.closest(':disabled, .locked, [aria-disabled=true]'), boxes });
  };
  const walk = document.createTreeWalker(popup ?? document.body, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walk.nextNode()) {
    const node = walk.currentNode;
    const el = node.parentElement;
    if (!node.data.trim() || el.closest('#bg, .g-scene, .g-art, .g-one, svg, script, style, title, option, template, noscript')) continue; // (words in a picture)
    if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const boxes = [];
    const [from, to] = frame(el);
    for (const { index, 0: letter } of node.data.matchAll(/[\p{L}\p{N}]/gu)) {
      range.setStart(node, index);
      range.setEnd(node, index + letter.length);
      const r = range.getBoundingClientRect();
      // (all of it: at the edge of a page that's scrolled, half a letter may be under the title bar)
      const whole = r.left >= from && r.right <= to && [0.2, 0.5, 0.8].every((down) => onTop(el, r.x + r.width / 2, r.y + r.height * down));
      if (r.width > 1 && r.height > 1 && whole) boxes.push([r.left, r.top, r.right, r.bottom]);
    }
    note(el, node.data, boxes);
  }
  // what's typed in a box, or what it says while it's empty
  for (const el of (popup ?? document.body).querySelectorAll('input:not([type=checkbox], [type=file], [type=range]), textarea, select')) {
    const words = el.value || el.placeholder;
    if (!words || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const r = el.getBoundingClientRect();
    if (onTop(el, r.x + r.width / 2, r.y + r.height / 2)) note(el, words, [[r.left + 4, r.top + 4, r.right - 4, r.bottom - 4]]);
  }
  return texts;
}"""


# Move the page that's up (or the pop-up) `down` by this much of its height, to its end ('end'), or back to its top (0).
# Gives how far it went. (The game's screens scroll inside the page; the Gallery is a page that scrolls itself.)
SCROLL = """(down) => {
  const popup = [...document.querySelectorAll('.overlay')].filter((o) => !o.hidden && o.getClientRects().length).at(-1);
  const up = popup ?? document.querySelector('.screen.active');
  const long = up ? [...up.querySelectorAll('*')].filter((e) => /auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 1) : [document.scrollingElement];
  const e = long.sort((a, b) => b.clientHeight - a.clientHeight)[0];
  if (!e) return 0;
  const from = e.scrollTop;
  e.scrollTop = down === 'end' ? e.scrollHeight : down ? from + e.clientHeight * down : 0;
  return e.scrollTop - from;
}"""


# How much light each of a screen's 256 steps of red, green or blue is (0 to 1).
LIGHT = np.array([((n / 255 + 0.055) / 1.055) ** 2.4 if n > 10 else n / 255 / 12.92 for n in range(256)], np.float32)


def brightness(picture):
    """How bright each pixel of a picture is (0 to 1), as the contrast is worked out from."""
    return LIGHT[picture] @ np.array([0.2126, 0.7152, 0.0722], np.float32)


async def shot(page):
    """A picture of the page, as numbers. (On a busy computer, one of a big scene can take a while.)"""
    return np.asarray(Image.open(io.BytesIO(await page.screenshot(timeout=90000))).convert('RGB'))


def wider(mask, by):
    """A mask, `by` pixels wider all round."""
    for axis in (0, 1):
        out = mask.copy()
        for step in range(1, by + 1):
            ahead, behind = [slice(None)] * 2, [slice(None)] * 2
            ahead[axis], behind[axis] = slice(step, None), slice(None, -step)
            out[tuple(ahead)] |= mask[tuple(behind)]
            out[tuple(behind)] |= mask[tuple(ahead)]
        mask = out
    return mask


def contrast(change, with_text, without, box, scale):
    """The contrast of the letter in a box: how its own colour compares with three quarters of what's round it. 1 if it
    can't be told from what's behind it. change: how much each pixel changes when the letters go.
    """
    near = round(1.5 * scale)
    left, top, right, bottom = (int(round(n * scale)) for n in box)
    area = np.s_[max(0, top - near):bottom + near, max(0, left - near):right + near]
    change = change[area]
    if change.size == 0:
        return None
    most = change.max()
    if most < 5:
        return 1.0
    own = float(with_text[area][change >= most * 0.93].mean())
    behind = without[area][wider(change >= most * 0.35, near)]
    ratio = (np.maximum(own, behind) + 0.05) / (np.minimum(own, behind) + 0.05)
    return float(np.percentile(ratio, 25))


async def measure(page, scale, bare_only=False, picture=None):
    """Every text that's on the page now: [{place, words, big, solid, off, letters: the contrast of each, verdict}].
    bare_only: only what's right on the scene. picture: a file for a picture of each that's hard to read, without
    its ending: "-1.png" and so on are added.
    """
    await page.evaluate(HOLD, True)
    still = await page.add_style_tag(content=STILL)
    texts = [text for text in await page.evaluate(TEXTS) if not (bare_only and text['solid'])]
    pictures = []
    for style in (THICK, BARE) if texts else ():
        tag = await page.add_style_tag(content=style)
        pictures.append(await shot(page))
        await tag.evaluate('(tag) => tag.remove()')
    if texts:
        change = np.abs(pictures[0].astype(np.int16) - pictures[1]).max(axis=2)
        one, two = (brightness(p) for p in pictures)
        for text in texts:
            found = [contrast(change, one, two, box, scale) for box in text['boxes']]
            text['letters'] = [round(c, 2) for c in found if c is not None]
            text['verdict'] = verdict(text) if text['letters'] else ''
        hard = [text for text in texts if text['verdict'] == 'HARD']
        if picture and hard:
            whole = Image.fromarray(await shot(page))
            for n, text in enumerate(hard, 1):
                left, top, right, bottom = zip(*text['boxes'])
                area = [min(left) - 24, min(top) - 16, max(right) + 24, max(bottom) + 16]
                text['picture'] = f'{picture}-{n}.png'
                whole.crop([max(0, round(v * scale)) for v in area]).save(text['picture'])
    await still.evaluate('(tag) => tag.remove()')
    await page.evaluate(HOLD, False)
    for text in texts:
        del text['boxes']
    return [text for text in texts if text['letters']]


def verdict(text):
    """'HARD', 'weak' or '' for a text: a fifth of its letters (two at least, or all of a short one) have too little
    contrast. (What's switched off is meant to be fainter: it's asked for no more than big text is.)
    """
    asked = (3 if text['big'] or text['off'] else 4.5) - 0.1  # (a picture's colours are a little off)
    letters = sorted(text['letters'])
    nth = min(len(letters), max(2, len(letters) // 5)) - 1
    return 'HARD' if letters[nth] < asked / 1.5 else 'weak' if letters[nth] < asked else ''


# ---------------- the places that fits.py's tour doesn't come by ----------------

PERIODS = ('day', 'week', 'month', 'all')
EVENT = {'id': 7, 'message': 'Happy New Year! Here is a gift for everyone.', 'icon': 'star', 'freeHints': 5, 'rockets': 1, 'theme': '', 'themeChoice': True, 'ends': '2030-12-31'}


def server(going_on):
    """What the game's server would answer: scores, everyone's numbers, and the events in `going_on`."""
    names = ['Ada', 'Grace', 'Tester', 'Alan', 'Katherine', 'Edsger']
    scores = [dict(rank=n + 1, name=name, stars=12 * (90 - n), levels=90 - n, timeMs=20000 + 900 * n, hints=n, date='2026-12-01T10:00:00Z', me=name == 'Tester') for n, name in enumerate(names)]
    numbers = dict(players=1234, nameless=56, beaten=7890, scores=12345, perfect=678, hints=910, free_hints=1112, tokens=131, theme='01')

    def answer(body):
        """The answer to one request."""
        return {
            'top': dict(top=scores, mine=[scores[2]], players=1234),
            'stars': dict(top=scores, mine=[scores[2]], players=1234),
            'global': dict(periods={p: numbers for p in PERIODS}, themes={p: {'01': 120, '12': 90, '60': 7, 'shuffle': 300} for p in PERIODS}, at=''),
            'events': dict(events=list(going_on), boosts=[]),
            'words': dict(remove=[], add=[]),
        }.get(body.get('action'), dict(ok=True))

    return answer


async def more(page, look, player):
    """What's only there with the server, for a moment, or once in a while: look(its name) is called at each."""
    going_on = []
    await situations.server(page, server(going_on))
    await lib.open_game(page, player, 'scores', 1500)
    await look('scores, online')
    await page.evaluate("location.hash = '#/global'")
    await look('global, online', 900)
    # letters from hints, and the bubble that a word is spelled in: while it's swiped, and after each kind of word
    await page.evaluate("location.hash = '#/play'")
    await page.wait_for_timeout(700)
    for _ in range(5):
        await page.click('#btn-hint')
        await page.wait_for_timeout(250)
    await look('letters from hints')
    for kind in ('', 'good', 'bonus', 'bad', 'dupe'):
        await page.evaluate("(kind) => { const p = document.getElementById('preview'); p.textContent = 'hello'; p.className = `preview show ${kind}`; p.style.animation = 'none'; }", kind)
        await look(f"the bubble of a word{f', {kind}' if kind else ''}", 300)
    await page.evaluate("() => { const p = document.getElementById('preview'); p.className = 'preview'; p.style.animation = ''; }")
    # a toast, on the menu, where most of the scene is; and two cards that come up by themselves
    await page.evaluate("location.hash = '#/menu'")
    await page.wait_for_timeout(500)
    await page.evaluate("() => { const t = document.getElementById('toast'); t.textContent = 'Name saved'; t.classList.add('show'); }")
    await look('a toast')
    await page.evaluate("document.getElementById('toast').classList.remove('show')")
    for card, title in (('rank', 'Galaxy'), ('pet', 'Octopus')):
        await page.evaluate("([card, title]) => { for (const part of ['title', 'text']) document.getElementById(`${card}-card-${part}`).textContent = title; document.getElementById(`${card}-overlay`).hidden = false; }", [card, title])
        await look(f'a new {card}')
        await page.evaluate("(card) => (document.getElementById(`${card}-overlay`).hidden = true)", card)
    # perks that cost more tokens than there are, and a dud rocket's repair with too few hints for it
    poor = {**player, 'themeTokens': {'earned': 0, 'unlocked': [], 'perks': []}}
    await lib.open_game(page, poor, 'themes', 900)
    await look('perks that cost too much')
    going_on.append(EVENT)
    await lib.open_game(page, player, 'menu', 2200)
    await look('an event')
    await page.evaluate("document.getElementById('event-gift').click()")
    await look('an event, opened', 900)


async def only_colours(page, theme, wait):
    """Give a page that has no scene of its own a theme's colours. True: it can be measured."""
    await page.evaluate("async (id) => (await import('/js/themes.js')).applyTheme(id)", theme)
    await page.wait_for_timeout(min(wait, 200))
    return True


async def in_gallery(page, theme, wait):
    """Go to a theme's own page in the Gallery. Gives whether it has one."""
    await page.goto(f'{lib.SITE}gallery/index.html#/{theme}')
    await page.wait_for_timeout(wait + 500)
    return await page.evaluate("!!document.querySelector('.g-sheet')")


async def thing_in_gallery(page, theme, wait):
    """Open the first of the things in a theme there, to fill the window. Gives whether there's one."""
    if not await in_gallery(page, theme, 0):
        return False
    await page.evaluate("location.hash = document.querySelector('.g-grid a').hash")
    await page.wait_for_timeout(wait)
    return True


async def beyond(page, look):
    """The pages that aren't the game's own."""
    await page.goto(f'{lib.SITE}gallery/index.html#/')
    await look('the Gallery', 900, only_colours)
    await look("a theme's page in the Gallery", 0, in_gallery)
    await look('a thing in the Gallery', 0, thing_in_gallery)
    await page.goto(f'{lib.SITE}privacy/index.html')
    await look('Privacy', 500, only_colours)


async def shop(page, look, player):
    """The Shop, in Themes & Perks: only the app from Google Play has it."""
    await situations.from_google_play(page)
    await lib.open_game(page, player, 'themes', 1500)
    await look('the Shop')


def summed(rows, limit):
    """Print what's hard to read, one line for each place: in how many themes, the worst of them, and what it says."""
    places = collections.defaultdict(list)
    for row in rows:
        if row['verdict']:
            places[row['page'], row['place']].append(row)
    order = sorted(places.items(), key=lambda p: (-len({r['theme'] for r in p[1] if r['verdict'] == 'HARD'}), -len({r['theme'] for r in p[1]})))
    for (name, place), found in order[:limit]:
        hard = sorted({r['theme'] for r in found if r['verdict'] == 'HARD'})
        weak = {r['theme'] for r in found} - set(hard)
        worst = min(found, key=lambda r: np.mean(r['letters']))
        on = 'on a card' if worst['solid'] else 'on the scene'
        print(f"{name}: {place} ({on}{', switched off' if worst['off'] else ''}): HARD in {len(hard)}, weak in {len(weak)} more")
        print(f"    worst in {worst['theme']} {worst['size_of_window']}: \"{worst['words']}\" {np.mean(worst['letters']):.1f}" + (f"; HARD in {', '.join(hard[:14])}{'…' if len(hard) > 14 else ''}" if hard else ''))
    if not places:
        print('Everything can be read')


async def main(a):
    """The tour, with every theme shown at each page of it."""
    if a.sum:
        rows = [json.loads(line) for path in a.sum for line in open(path)]
        summed([row | dict(verdict=verdict(row)) for row in rows], a.lines)  # (as they're judged now)
        return
    rows = []
    kept = open(a.save, 'w') if a.save else None

    def looks_at(page, themes, size):
        """What a tour of this page calls at everything it opens: look(its name)."""

        async def note(theme, name, screenful=0):
            """Measure what's up now, and keep it."""
            picture = a.out / f"{theme}-{size}-{name.replace(',', '').replace(' ', '-')}-{screenful}" if a.out else None
            for text in await measure(page, a.scale, a.bare, picture):
                rows.append(dict(theme=theme, page=name, screenful=screenful, size_of_window=size, **text))
                if kept:
                    kept.write(json.dumps(rows[-1]) + '\n')

        async def look(name, wait=350, show=lib.show_theme):
            """Measure a page in each theme, and of a long one the next screenful and the last too. show: what
            puts a theme on (and says False if the page isn't there in that one).
            """
            await page.wait_for_timeout(wait)
            if a.only and not any(part in name for part in a.only.split(',')):
                return
            before = await page.evaluate('document.documentElement.dataset.theme')
            for theme in themes:
                if await show(page, theme, a.wait) is False:
                    continue
                for screenful, down in enumerate((0, 0.8, 'end')):
                    if screenful and await page.evaluate(SCROLL, down) < 40:
                        break
                    await page.wait_for_timeout(60)
                    await note(theme, name, screenful)
                await page.evaluate(SCROLL, 0)
                # the two pages whose cards are see-through while a win plays behind them, at three moments of it
                card = {'won': '#win-overlay', 'themes': '[data-screen=themes]'}.get(name)
                for ms in (900, 1900, 2900) if card else ():
                    await page.evaluate("(card) => document.querySelector(card).classList.add('see-through')", card)
                    await lib.play_win(page, theme)
                    await page.wait_for_timeout(ms)
                    await note(theme, f'{name}, over a win', ms)
                if card:
                    await page.evaluate("(card) => document.querySelector(card).classList.remove('see-through')", card)
            if kept:
                kept.flush()
            print(f'{size} {name}: measured', flush=True)
            if show is lib.show_theme:
                await show(page, before, 100)

        return look

    # (a browser of its own for each size, and for the app: the last things a tour does stay with the page)
    for size, app in [(size, app) for size in lib.sizes(a.sizes) for app in (None, 'android')]:
        async with lib.browser(a.engine, size=size, scale=a.scale, app=app) as (page, problems):
            await page.add_init_script(TIMERS)
            themes = await lib.theme_ids(page, a.themes)
            player = fits.a_player(themes[0], a.lang)
            player['pets'] = lib.save(pets=lib.PETS)['pets']  # (all found: no card about a new one comes up over a win)
            # (levels that were finished without all their stars have a look of their own in the list)
            player['scores'].update({str(n): [lib.score(9, n)] for n in range(2, player['currentLevel'], 3)})
            if a.no_neon:
                player['themeTokens']['perks'].remove('neonEverywhere')
            look = looks_at(page, themes, '{}x{}'.format(*size))
            if app:
                await shop(page, look, player)
            else:
                await lib.open_game(page, player, 'menu', 900)
                await fits.tour(page, look)
                await more(page, look, player)
                await beyond(page, look)
            if problems:
                print(f'✗ errors: {problems[:5]}')
    summed(rows, a.lines)


if __name__ == '__main__':
    options = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    options.add_argument('--themes', default='midnight', help='ids, or light, semi-dark, dark, special, all')
    options.add_argument('--sizes', default='412x883', help='windows, in CSS pixels')
    options.add_argument('--only', help='only the pages with one of these in their name')
    options.add_argument('--lang', default='en-US', help='the tag of one of the game\'s languages (js/i18n/)')
    options.add_argument('--wait', type=int, default=700, help='ms from a theme coming on to its being measured')
    options.add_argument('--scale', type=int, default=2, help='pixels to a CSS pixel')
    options.add_argument('--engine', default='chromium', choices=['chromium', 'firefox', 'webkit'])
    options.add_argument('--lines', type=int, default=40, help='how many places to list')
    options.add_argument('--no-neon', action='store_true', help='without the Neon Everywhere perk, whose glow is round some of the words')
    options.add_argument('--bare', action='store_true', help="only the text that's right on the scene, not on a card or a button")
    options.add_argument('--out', type=lib.folder, help="a folder for a picture of each text that's HARD to read")
    options.add_argument('--save', metavar='FILE', help='keep all that was measured, a line of JSON for each text')
    options.add_argument('--sum', metavar='FILE', nargs='+', help='only list what an earlier run kept')
    asyncio.run(main(options.parse_args()))
