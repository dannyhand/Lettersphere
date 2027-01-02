#!/usr/bin/env python3
"""Pictures and checks of the Gallery's themes (gallery/themes/). `node tools/check-gallery.mjs` is
the quick check, which the release runs; this one opens them in a browser.

    python3 tools/claude/gallery.py things reef           every thing in it on one sheet, in tiles
    python3 tools/claude/gallery.py big reef crab clam    some of its things, 620 px each
    python3 tools/claude/gallery.py big after-hours hippo --win 0.3,0.8,1.5
                                                          the same at these moments of their own win (seconds)
    python3 tools/claude/gallery.py pages reef,swamp      the page itself: the scene, the win, all of
                                                          it, and each thing opened big
    python3 tools/claude/gallery.py grid reef --sizes 412x883,wide     its things as they lie on its page:
                                                          are the rows full, and is it a good order?
    python3 tools/claude/gallery.py wins all              does every win play? (each theme's, and those
                                                          that a thing has of its own)
    python3 tools/claude/gallery.py repaints reef         is anything painted again every frame? (only
                                                          transform and opacity should be animated)
    python3 tools/claude/gallery.py compare reef          is the scene the same as the game's?
    python3 tools/claude/gallery.py example reef          does the example at the top of its file work?
    python3 tools/claude/gallery.py behaves reef          does the page do what it should? (a list of
                                                          ✓ and ✗, tried on that theme)
    python3 tools/claude/gallery.py shows sky-harbor      for a theme that a script paints: what each of its
                                                          SHOWS costs, and what goes wrong in it (on its page
                                                          that only looks like something that never comes)

pages --cards: only its cards, and each of them opened big. pages and grid: --sizes, --lang es, --engine firefox. pages says when a name is cut off, a page scrolls
sideways or the bars run into each other. compare: the two should match to a few hundredths of
a percent; where they don't, it saves both pictures and a third with the differences lit up.
"all" is every theme in the Gallery. Pictures go in --out. Needs what lib.py needs.
"""
import argparse, asyncio, io, re
import numpy as np
from PIL import Image
import lib

THEMES = lib.REPO / 'gallery/themes'

# An empty page with a theme's own stylesheet, and its things in a grid of tiles as on its page.
TILES = """async ([theme, ids, size]) => {
  const link = document.createElement('link');
  link.rel = 'stylesheet'; link.href = `/gallery/themes/${theme}.css`;
  await new Promise((done) => { link.onload = done; document.head.append(link); });
  const { items, paper } = await import(`/gallery/themes/${theme}.js`);
  const strange = ids.filter((id) => !items.some((i) => i.id === id));
  if (strange.length) return `no such thing: ${strange.join(', ')} (there are ${items.map((i) => i.id).join(', ')})`;
  document.body.style.cssText = `margin:12px;display:grid;grid-template-columns:repeat(${size ? ids.length : 6},${size ? size + 'px' : '1fr'});gap:12px;grid-auto-flow:dense;font:13px sans-serif;text-align:center`;
  window.tiles = [];
  for (const item of items.filter((i) => !ids.length || ids.includes(i.id))) {
    const place = document.createElement('div');
    if (item.fills && !size) place.style.gridColumn = 'span 2';
    place.innerHTML = `<div style="height:${size || 178}px;border-radius:14px;position:relative;overflow:hidden;display:grid;place-items:center;background:${paper}"></div>${item.id}: ${item.name.en} / ${item.name.es}`;
    document.body.append(place);
    const tile = place.firstChild;
    window.tiles.push({ item, tile }); // (for --win)
    const [w, h] = [tile.clientWidth, tile.clientHeight];
    tile.innerHTML = item.fills ? item.draw(w, h) : item.draw(Math.min(w, h) * 0.92);
  }
}"""


def report(theme, problems):
    """Print what went wrong since the last time, and forget it."""
    for problem in problems:
        print(f'{theme}: {problem}')
    problems.clear()


# Has everything on the page that a script paints (Castle's scene and things, say, or those in pixel art) been painted?
PAINTED = '(theme) => !document.querySelector(`${theme}-view:not(.${theme}-on)`)'


async def painted(page, theme):
    """Wait until everything of a theme on the page that a script paints is there, and has faded in."""
    if await page.evaluate('(theme) => !!document.querySelector(`${theme}-view`)', theme):
        await page.wait_for_function(PAINTED, arg=theme)
        await page.wait_for_timeout(450)


async def tiles(a, ids=(), size=0):
    """things and big: a theme's things on an empty page, with only its own two files."""
    window = ((size + 12) * len(ids) + 12, size + 50) if size else (1180, 800)
    async with lib.browser(size=window) as (page, problems):
        for theme in a.themes:
            await page.goto(lib.SITE + 'empty.html')
            wrong = await page.evaluate(TILES, [theme, list(ids), size])
            if wrong:
                raise SystemExit(f'{theme}: {wrong}')
            await page.wait_for_timeout(1000)
            await painted(page, theme)
            file = a.out / f'{theme}-{"big" if size else "things"}.png'
            if size and a.win:
                await moments(page, a, file)
            else:
                await page.screenshot(path=file, full_page=True)
            report(theme, problems)
            print(file)


async def moments(page, a, file):
    """big --win: the things on the page at some moments of their own wins, one row below the other. Each moment is of
    a win that's started for it, as taking a picture takes time.
    """
    shots = []
    for moment in a.win.split(','):
        await page.evaluate('() => { window.began = performance.now(); for (const { item, tile } of window.tiles) item.win?.(tile); }')
        await page.wait_for_function('(ms) => performance.now() - window.began >= ms', arg=float(moment) * 1000, polling=5)
        shots.append(file.with_name(f'{file.stem}-{moment}.png'))
        await page.screenshot(path=shots[-1], full_page=True)
        await page.wait_for_timeout(max(0, 4500 - float(moment) * 1000))
    lib.sheet(shots, file, 1, 0.5)


# Paints and plays everything a painted theme has to show, here on the page, 170 by 170 dots.
SHOWS = """async () => {
  const { SHOWS } = await import('/painted.js');
  const lines = [];
  for (const [name, show] of Object.entries(SHOWS)) {
    try {
      const began = performance.now();
      const pics = show.paint ? [...show.paint(170, 170)] : [];
      const ready = performance.now();
      const draw = show.play(170, 170, pics);
      const ctx = Object.assign(document.createElement('canvas'), { width: 170, height: 170 }).getContext('2d');
      draw(ctx, 1, null);
      /** What one picture takes, over 48 of them: calm, or all through a win. */
      const each = (win) => {
        const from = performance.now();
        for (let n = 0; n < 48; n++) draw(ctx, 2 + n / 12, win ? n / 12 : null);
        ctx.getImageData(0, 0, 1, 1); // (so that the browser has done it)
        return ((performance.now() - from) / 48).toFixed(2);
      };
      lines.push(`  ✓ ${name}: painting ${(ready - began).toFixed(0)} ms, a picture ${each(false)} ms, in its win ${each(true)}`);
    } catch (error) {
      lines.push(`  ✗ ${name}: ${error.stack.split('\\n').slice(0, 3).join(' | ')}`);
    }
  }
  return lines.join('\\n');
}"""


async def shows(a):
    """shows: everything that a painted theme has to show, painted and played on the page itself, where its errors can be seen."""
    async with lib.browser(a.engine) as (page, problems):
        for theme in a.themes:
            text = (THEMES / f'{theme}.js').read_text()
            if 'const SHOWS = {' not in text:
                print(f"{theme}: isn't painted by a script")
                continue
            await page.route('**/painted.js', lambda route: route.fulfill(body=text + '\nexport { SHOWS };', content_type='text/javascript'))
            await page.goto(lib.SITE + 'empty.html')
            print(f'{theme}\n{await page.evaluate(SHOWS)}')
            report(f'  {theme}', problems)


# What's wrong with the page that's open.
LOOK = """() => {
  const found = [];
  if (document.documentElement.scrollWidth > innerWidth) found.push('scrolls sideways');
  for (const n of document.querySelectorAll('.g-name')) if (n.scrollWidth > n.clientWidth + 1 || n.scrollHeight > n.clientHeight + 1) found.push(`cut off: "${n.textContent}"`);
  const name = document.querySelector('.g-caption')?.getBoundingClientRect(), back = document.querySelector('.g-look .g-back')?.getBoundingClientRect();
  if (name && (name.left < 0 || name.right > innerWidth || name.bottom > innerHeight)) found.push('the name runs off the screen');
  const suits = document.querySelector('.g-suits')?.getBoundingClientRect(), card = document.querySelector('.g-one svg[viewBox="0 0 88 128"]')?.getBoundingClientRect();
  /** Do these two lie over each other? */
  const over = (a, b) => a && b && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
  if (over(card, suits) || over(card, name) || over(card, back) || over(suits, name) || over(suits, back)) found.push('a card, its suits, its name and the back button are not clear of each other');
  if (suits && (suits.left < 0 || suits.right > innerWidth || suits.bottom > innerHeight)) found.push('the suits run off the screen');
  if (name && name.left < back.right && name.top < back.bottom) found.push('the name is on top of the back button');
  return found;
}"""


async def to_page(page, theme, lang):
    """Open a theme's own page in the Gallery, in this language."""
    await page.goto(lib.SITE + 'empty.html')
    await page.evaluate("(language) => localStorage.setItem('lettersphere:settings', JSON.stringify({ language }))", lang)
    await page.goto(f'{lib.SITE}gallery/#/{theme}')
    await page.wait_for_timeout(1300)
    await painted(page, theme)


# How many columns the grid of a theme's things has, and how many places in its rows are empty.
PLACES = """() => {
  const grid = document.querySelector('.g-grid'), tiles = [...grid.children];
  const columns = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
  const one = Math.min(...tiles.map((e) => e.offsetWidth)); // (a wide one takes two places)
  const rows = new Set(tiles.map((e) => e.offsetTop)).size;
  return [columns, rows * columns - tiles.reduce((n, e) => n + Math.round(e.offsetWidth / one), 0)];
}"""


# Scrolls the page to y, and waits until it has been shown there.
SCROLLED = """(y) => new Promise((done) => {
  scrollTo(0, y);
  let frames = 4;
  const next = () => (--frames ? requestAnimationFrame(next) : done());
  requestAnimationFrame(next);
})"""


async def grid(a):
    """grid: all of each theme's things as they lie on its page, in each size of window."""
    async with lib.browser(a.engine) as (page, problems):
        for theme in a.themes:
            shots = []
            for w, h in lib.sizes(a.sizes):
                await page.set_viewport_size(dict(width=w, height=h))
                await to_page(page, theme, a.lang)
                # (the bar would stay at the top of the window, in the middle of a long grid, and what's far from it is hidden)
                await page.add_style_tag(content='.g-bar { visibility: hidden } .g-art.g-asleep > * { visibility: visible !important }')
                for y in range(0, await page.evaluate('document.documentElement.scrollHeight'), h // 2):
                    # (a thing is drawn when it comes near the window: on a busy computer that takes a few frames)
                    await page.evaluate(SCROLLED, y)
                    await page.wait_for_timeout(60)
                await painted(page, theme)
                shots.append(a.out / f'{theme}-grid-{w}x{h}.png')
                await page.locator('.g-grid').first.screenshot(path=shots[-1])
                columns, empty = await page.evaluate(PLACES)
                print(f'{theme} {w}x{h}: {columns} columns, {f"{empty} EMPTY" if empty else "all full"}')
                report(theme, problems)
            print(lib.sheet(shots, a.out / f'{theme}-grid.png', len(shots), 0.7, names=True))


async def cards(page, shot):
    """The theme's cards on its page, and each one big; the last in each suit."""
    await page.evaluate("scrollTo(0, document.documentElement.scrollHeight)")
    await page.wait_for_timeout(500)
    await shot('page')
    await page.evaluate("document.querySelector('[data-item=\"card-back\"]').click()")
    for thing in ('back', 'ace', 'jack', 'queen', 'king'):
        await page.wait_for_timeout(600)
        await shot(thing)
        if thing != 'king':
            await page.click('.g-look [data-step="1"]')
    for suit in ('spades', 'hearts', 'clubs'):
        await page.click(f'.g-suits [data-suit="{suit}"]')
        await page.wait_for_timeout(350)
        await shot(suit)


async def pages(a):
    """pages: each theme's page as people see it."""
    async with lib.browser(a.engine) as (page, problems):
        for theme in a.themes:
            for w, h in lib.sizes(a.sizes):
                await page.set_viewport_size(dict(width=w, height=h))
                await to_page(page, theme, a.lang)
                shots = []

                async def shot(name, whole=False):
                    """One picture, and what's wrong with what it shows."""
                    file = a.out / f'{theme}-{w}x{h}-{name}.png'
                    await page.screenshot(path=file, full_page=whole)
                    shots.append(file)
                    report(f'{theme} {w}x{h} {name}', problems + await page.evaluate(LOOK))
                    problems.clear()

                await shot('scene')
                if a.cards:
                    await cards(page, shot)
                    print(lib.sheet(shots, a.out / f'{theme}-{w}x{h}-cards.png', 8 if w < h else 4, 0.5))
                    continue
                await page.mouse.click(w / 2, h * 0.4)
                await page.wait_for_timeout(1500)
                await shot('win')
                ids = await page.evaluate("[...document.querySelectorAll('[data-item]')].map((e) => e.dataset.item)")
                await page.evaluate("document.querySelector('[data-item]').click()")
                await page.wait_for_timeout(900)
                for thing in ids:
                    await painted(page, theme)
                    await shot(thing)
                    await page.click('.g-look [data-step="1"]')
                    await page.wait_for_timeout(600)
                print(lib.sheet(shots, a.out / f'{theme}-{w}x{h}.png', 8 if w < h else 5, 0.5), f'({len(ids)} things)')


# Opens a theme's files on an empty page, with one place to draw in: its things' ids, "" for its scene.
ONE_PLACE = """async (theme) => {
  const link = document.createElement('link');
  link.rel = 'stylesheet'; link.href = `/gallery/themes/${theme}.css`;
  await new Promise((done) => { link.onload = done; document.head.append(link); });
  window.art = await import(`/gallery/themes/${theme}.js`);
  document.body.innerHTML = '<div id="place" style="width:360px;height:360px;position:relative;overflow:hidden"></div>';
  return ['', ...art.items.map((i) => i.id)];
}"""
DRAW = """(id) => {
  const item = art.items.find((i) => i.id === id);
  document.getElementById('place').innerHTML = !item ? art.background(360, 360) : item.fills ? item.draw(360, 360) : item.draw(300);
}"""


async def repaints(a):
    """repaints: each scene and thing by itself: how often is it painted in 0.4 seconds, once it's
    there? What moves by transform and opacity alone never is.
    """
    async with lib.browser(size=(700, 700)) as (page, problems):
        cdp = await page.context.new_cdp_session(page)
        for theme in a.themes:
            await page.goto(lib.SITE + 'empty.html')
            found = []
            for thing in await page.evaluate(ONE_PLACE, theme):
                await page.evaluate(DRAW, thing)
                await page.wait_for_timeout(350)
                events = await lib.traced(cdp, 'devtools.timeline', lambda: page.wait_for_timeout(400))
                times = sum(e.get('ph') == 'X' and e['name'] == 'Paint' for e in events)
                if times > 4:
                    found.append(f'{thing or "the scene"} ({times} times)')
            print(f'✗ {theme}: painted again and again: {", ".join(found)}' if found else f'✓ {theme}', flush=True)
            report(theme, problems)


async def compare(a):
    """compare: the scene held still in the game, and then drawn by the Gallery's copy."""
    async with lib.browser() as (page, problems):
        in_game = await lib.theme_ids(page, 'all')
        for theme in a.themes:
            if theme not in in_game:
                print(f'{theme} is only in the Gallery (an extra)')
                continue
            for w, h in lib.sizes(a.sizes):
                await page.set_viewport_size(dict(width=w, height=h))
                await lib.open_game(page, lib.save(theme, settings={'reduceMotion': True}), 'play')
                await lib.only_scene(page)
                game = await page.screenshot()
                await page.evaluate(
                    """async (theme) => {
                        const behind = getComputedStyle(document.body).backgroundColor;
                        document.head.querySelectorAll('link[rel=stylesheet], style').forEach((e) => e.remove());
                        document.documentElement.className = 'reduce-motion';
                        document.documentElement.style.cssText = '';
                        document.body.className = '';
                        document.body.style.cssText = `margin:0;background:${behind}`;
                        const link = document.createElement('link');
                        link.rel = 'stylesheet'; link.href = `/gallery/themes/${theme}.css`;
                        await new Promise((done) => { link.onload = done; document.head.append(link); });
                        const { background } = await import(`/gallery/themes/${theme}.js`);
                        document.body.innerHTML = background(innerWidth, innerHeight);
                    }""",
                    theme,
                )
                # (one that a script paints comes when that's done, however busy the computer is, and then fades in)
                await page.wait_for_function(
                    "(theme) => { const it = document.querySelector(theme + '-view'); return !it || it.classList.contains(theme + '-on'); }",
                    arg=theme,
                )
                await page.wait_for_timeout(900)
                copy = await page.screenshot()
                one, two = (np.asarray(Image.open(io.BytesIO(p)).convert('RGB')).astype(int) for p in (game, copy))
                far = np.abs(one - two).max(axis=2)
                share = 100 * (far > 8).mean()
                print(f'{theme} {w}x{h}: {share:.3f}% of it differs')
                if share > 0.1:
                    (a.out / f'{theme}-{w}x{h}-game.png').write_bytes(game)
                    (a.out / f'{theme}-{w}x{h}-gallery.png').write_bytes(copy)
                    Image.fromarray(np.clip(far * 4, 0, 255).astype('uint8')).save(a.out / f'{theme}-{w}x{h}-differences.png')
                    print(f'  pictures in {a.out}')
                problems.clear()  # (the game's own, about the page that went from under it)


# Plays the wins of a theme on an empty page, and gives what's wrong with them.
WINS = """async (theme) => {
  document.body.innerHTML = '';
  const link = document.createElement('link');
  link.rel = 'stylesheet'; link.href = `/gallery/themes/${theme}.css`;
  await new Promise((done) => { link.onload = done; document.head.append(link); });
  const { background, win, items } = await import(`/gallery/themes/${theme}.js`);
  const wrong = [];
  /** Play one in the place it's drawn in: does it start, and add anything? (A thing's own may only change what's there.) */
  const play = (what, place, start, look = () => place.querySelectorAll('*').length) => {
    const before = look();
    try {
      if (start() === false) wrong.push(`${what} doesn't start`);
      else if (look() === before) wrong.push(`${what} adds nothing`);
    } catch (e) { wrong.push(`${what} stops with an error: ${e.message}`); }
  };
  const stage = document.createElement('div');
  document.body.append(stage);
  // (a scene that a script paints: its win can start once it's painted, and shows as a mark on what plays it)
  const painted = `${theme}-view`;
  const ready = async () => {
    for (let i = 0; i < 100 && stage.querySelector(`${painted}:not(.${theme}-on)`); i++) await new Promise((on) => setTimeout(on, 50));
    return stage.querySelector(painted) ? () => stage.innerHTML : undefined;
  };
  for (const [w, h] of [[innerWidth, innerHeight], [innerHeight, innerWidth]]) {
    stage.innerHTML = background(w, h);
    const look = await ready();
    play(`its win at ${w} x ${h}`, stage, () => win(stage), look);
  }
  for (const item of items.filter((i) => i.win)) {
    stage.innerHTML = item.fills ? item.draw(360, 360) : item.draw(300);
    await ready();
    // (one that only moves what's there, by script, shows in the animations)
    play(
      `the win of "${item.id}"`,
      document.body,
      () => item.win(stage),
      () => document.body.innerHTML + stage.getAnimations({ subtree: true }).length
    );
  }
  await new Promise((done) => setTimeout(done, 400));
  link.remove();
  return wrong;
}"""


async def wins(a):
    """wins: every theme's win, and the ones its things have, started in a page of their own."""
    async with lib.browser(a.engine) as (page, problems):
        for theme in a.themes:
            await page.goto(lib.SITE + 'empty.html')
            problems += await page.evaluate(WINS, theme)
            print(f'{"✗" if problems else "✓"} {theme}')
            report(f'  {theme}', problems)


async def example(a):
    """example: the page in the comment at the top of the theme's file, run just as it's written,
    with only the theme's two files beside it.
    """
    async with lib.browser(size=(900, 860), root=THEMES) as (page, problems):
        for theme in a.themes:
            text = (THEMES / f'{theme}.js').read_text()
            html = '\n'.join(line[2:] for line in re.search(r'^//   <link[\s\S]*?^//   </script>', text, re.M)[0].split('\n'))
            await page.route(lib.SITE + 'empty.html', lambda route: route.fulfill(body=f'<!doctype html><body>{html}</body>', content_type='text/html'))
            await page.goto(lib.SITE + 'empty.html')
            await page.wait_for_timeout(700)
            await page.wait_for_function(PAINTED, arg=theme)
            await page.click('#scene')
            await page.wait_for_timeout(1200)
            drawn = await page.evaluate(
                "(theme) => [`.${theme}-scene`, `.${theme}-win, ${theme}-view[data-win]`, '#thing *'].map((s) => document.querySelectorAll(s).length)", theme
            )
            await page.screenshot(path=a.out / f'{theme}-example.png')
            print(f'{theme}: {"works" if all(drawn) and not problems else "DOES NOT WORK"} (scene {drawn[0]}, win {drawn[1]}, pieces in the thing {drawn[2]})')
            report(theme, problems)


async def behaves(a):
    """behaves: the way there from the game and back, what's loaded and when, moving between
    the pages, taps, keys and swipes, a file that won't come, a window that changes size, and less
    motion. (On the website: apps.py tries it as it is in the apps.)
    """
    theme = a.themes[0]
    home = lib.SITE + 'gallery/'
    check = lib.Checks()
    async with lib.browser(a.engine) as (page, problems):
        asked, had = [], set()  # (the files asked for since the last look, and all those before)
        page.on('request', lambda r: asked.append(r.url[len(lib.SITE):].split('?')[0]))

        async def at():
            """The address, and the thing that's open big."""
            await page.wait_for_timeout(800)
            return await page.evaluate("location.hash + (document.querySelector('.g-look') ? ' big' : '')")

        async def art():
            """The theme's own files that were asked for since the last time."""
            files = [f for f in asked if f.startswith('gallery/themes/') and not f.endswith('.webp')]
            asked.clear()
            # (a scene that a script paints is painted by a worker, which runs the same file)
            if await page.evaluate('(theme) => !!customElements.get(`${theme}-view`)', theme):
                files = [f for f in dict.fromkeys(files) if f not in had]
            had.update(files)
            return files

        async def wins():
            """How many layers the win that's playing has (or 1, for one that a script paints)."""
            return await page.evaluate("(theme) => document.querySelectorAll(`.${theme}-win, ${theme}-view[data-win]`).length", theme)

        await lib.open_game(page, lib.save(theme='reef'), 'themes')
        await page.click('#btn-gallery')
        check('the button in Themes & Perks opens it, at its own address', (where := await at()) == '' and page.url == home, page.url)
        check('in the colours that the game had', await page.evaluate('document.documentElement.dataset.theme') == 'reef')
        await page.click(f'.g-theme[data-id="{theme}"]')
        await at()
        cards = f' cards/{theme}-cards.js' if (lib.REPO / f'gallery/cards/{theme}-cards.js').exists() else ''  # (a new theme has none yet)
        check('a theme has its two files to download, and its cards', await page.evaluate("[...document.querySelectorAll('a[download]')].map((a) => a.getAttribute('href')).join(' ')") == f'themes/{theme}.js themes/{theme}.css{cards}')
        await page.click('.g-back')
        await at()
        await page.click('.g-leave')
        check('its way back goes back to the game', (where := await at()) == '#/themes' and page.url == f'{lib.SITE}index.html#/themes', page.url)
        await page.go_forward()
        await at()
        check('which is where the browser\'s Back goes too', page.url == home, page.url)
        await page.go_back()
        await at()
        async with page.context.expect_page() as other:
            await page.evaluate("window.open('gallery/')")  # (as "Open in new tab" does)
        other = await other.value
        await other.wait_for_selector('.g-leave')
        await other.click('.g-leave')
        await other.wait_for_url(lambda url: 'gallery' not in url)
        await other.wait_for_selector('[data-screen="themes"].active')
        check('in a tab of its own, it opens the game there, at Themes & Perks', other.url == f'{lib.SITE}#/themes', other.url)
        await other.close()
        asked.clear()

        await page.goto(home)
        await page.wait_for_timeout(1000)
        check('the first page loads no theme\'s art', not (files := await art()), files)
        await page.click(f'.g-theme[data-id="{theme}"]')
        check('a theme opens', (where := await at()) == f'#/{theme}', where)
        check('it loads only its own two files', sorted(files := await art()) == [f'gallery/themes/{theme}.css', f'gallery/themes/{theme}.js'], files)
        await page.click('.g-back')
        check('back to the first page', (where := await at()) in ('', '#/'), where)
        check('the card it was opened from has the focus', await page.evaluate('document.activeElement.dataset.id') == theme)
        await page.click(f'.g-theme[data-id="{theme}"]')
        await at()
        check('opened again, it loads nothing', not (files := await art()), files)

        await page.mouse.click(200, 350)
        await page.wait_for_timeout(300)
        first = await wins()
        await page.mouse.click(200, 350)
        await page.wait_for_timeout(100)
        check('a tap plays the win, and a second tap does nothing', first > 0 and await wins() == first, f'{first} layers, then {await wins()}')
        await page.wait_for_timeout(4200)
        check('the win clears up after itself', await wins() == 0, await wins())
        await page.mouse.click(200, 350)
        await page.wait_for_timeout(300)
        check('and can be played again', await wins() == first, await wins())
        await page.wait_for_timeout(4200)

        ids = await page.evaluate("[...document.querySelectorAll('[data-item]')].map((e) => e.dataset.item)")
        one, two, last = f'#/{theme}/{ids[0]} big', f'#/{theme}/{ids[1]} big', f'#/{theme}/{ids[-1]} big'
        await page.click(f'[data-item="{ids[0]}"]')
        check('a thing opens big', (where := await at()) == one, where)
        await page.keyboard.press('ArrowRight')
        check('the right arrow key goes to the next one', (where := await at()) == two, where)
        await page.click('.g-look [data-step="-1"]')
        await at()
        await page.click('.g-look [data-step="-1"]')
        check('the back arrow goes round from the first to the last', (where := await at()) == last, where)
        await page.mouse.move(300, 400)
        await page.mouse.down()
        await page.mouse.move(120, 405, steps=4)
        await page.mouse.up()
        check('a swipe to the left goes to the next one', (where := await at()) == one, where)
        await page.keyboard.press('Escape')
        check('Escape closes it', (where := await at()) == f'#/{theme}', where)
        check('its tile has the focus', await page.evaluate('document.activeElement.dataset.item') == ids[0])
        await page.go_back()
        check('the browser\'s Back goes straight to the first page', (where := await at()) in ('', '#/'), where)
        await page.go_forward()
        check('and Forward to the theme', (where := await at()) == f'#/{theme}', where)

        await page.goto(lib.SITE + 'empty.html')
        await page.goto(f'{home}#/{theme}/{ids[1]}')
        check('a thing opens by its address', (where := await at()) == two, where)
        await page.click('.g-look .g-back')
        check('and goes up to its theme', (where := await at()) == f'#/{theme}', where)
        # its cards (a new theme has none yet)
        if await page.locator('[data-item="card-queen"]').count():
            suit = "document.querySelector('.g-suits [aria-pressed=\"true\"]').dataset.suit"
            shown = "document.querySelector('.g-one svg').innerHTML.replace(/card-\\d+/g, '')"
            await page.click('[data-item="card-queen"]')
            await page.wait_for_selector('.g-look')  # (Safari's engine takes its time over the first one)
            check('a card opens big', (where := await at()) == f'#/{theme}/card-queen big', where)
            was, first = await page.evaluate(suit), await page.evaluate(shown)
            await page.click('.g-one')
            await page.wait_for_timeout(400)
            check('a tap on it changes its suit', await page.evaluate(suit) != was and await page.evaluate(shown) != first, was)
            await page.click('.g-suits [data-suit="hearts"]')
            await page.click('.g-look [data-step="1"]')
            await at()
            check('a chosen suit is kept on the next card', await page.evaluate(suit) == 'hearts')
            await page.mouse.move(120, 400)
            await page.mouse.down()
            await page.mouse.move(300, 405, steps=4)
            await page.mouse.up()
            check('a swipe goes to the card before, and leaves the suit alone', (where := await at()) == f'#/{theme}/card-queen big' and await page.evaluate(suit) == 'hearts', where)
            await page.click('.g-look [data-step="1"]')
            await at()
            await page.click('.g-look [data-step="1"]')
            check('after the last card comes the first thing', (where := await at()) == one, where)
            await page.click('.g-look .g-back')
            await at()

        for size in ((883, 412), (1280, 800), (412, 883)):
            await page.set_viewport_size(dict(width=size[0], height=size[1]))
            await page.wait_for_timeout(700)
            seen = await page.evaluate(
                "(theme) => ['.g-scene', `.${theme}-scene`].map((s) => document.querySelector(s).getBoundingClientRect()).map((r) => [Math.ceil(r.width), Math.ceil(r.height)])", theme
            )
            check(f'the scene is drawn again to fill a window of {size[0]}x{size[1]}', seen[1][0] >= seen[0][0] and seen[1][1] >= seen[0][1], seen)
        await page.evaluate("location.hash = '#/no-such-theme'")
        check('an address that isn\'t there shows the first page', (where := await at()) in ('', '#/') or await page.locator('.g-theme').count() > 0, where)

        await page.goto(lib.SITE + 'empty.html')
        await page.route(f'**/gallery/themes/{theme}.js*', lambda route: route.abort())
        await page.goto(home)
        await page.wait_for_timeout(700)
        await page.click(f'.g-theme[data-id="{theme}"]')
        await at()
        check('a theme whose files don\'t come says so', bool(await page.evaluate("document.querySelector('.g-problem')?.textContent")))
        await page.unroute(f'**/gallery/themes/{theme}.js*')
        await page.click(f'.g-theme[data-id="{theme}"]')
        check('and opens when they do', (where := await at()) == f'#/{theme}', where)

        await page.goto(lib.SITE + 'empty.html')
        await page.route(f'**/gallery/cards/{theme}-cards.js*', lambda route: route.abort())
        await page.goto(f'{home}#/{theme}')
        check('a theme whose cards don\'t come opens without them', (where := await at()) == f'#/{theme}' and not await page.locator('.g-cards').count(), where)
        await page.unroute(f'**/gallery/cards/{theme}-cards.js*')

        # a theme that has only cards
        await page.goto(lib.SITE + 'empty.html')
        await page.route('**/gallery/cards/mono-cards.js*', lambda route: route.abort())
        await page.goto(home)
        await page.wait_for_timeout(700)
        asked.clear()
        await page.click('.g-theme[data-id="mono"]')
        await at()
        check('a theme with only cards says so when they don\'t come', bool(await page.evaluate("document.querySelector('.g-problem')?.textContent")))
        await page.unroute('**/gallery/cards/mono-cards.js*')
        await page.click('.g-theme[data-id="mono"]')
        check('and opens when they do', (where := await at()) == '#/mono' and await page.locator('.g-cards svg').count() == 5, where)
        check('it asks for no scene', not (files := [f for f in asked if 'themes/mono' in f and not f.endswith('.webp')]), files)
        check('and has only its cards to download', await page.evaluate("[...document.querySelectorAll('a[download]')].map((a) => a.getAttribute('href')).join(' ')") == 'cards/mono-cards.js')
        await page.set_viewport_size(dict(width=883, height=412))
        await page.wait_for_timeout(500)
        await page.set_viewport_size(dict(width=412, height=883))
        await page.wait_for_timeout(500)
        await page.click('[data-item="card-back"]')
        await page.wait_for_selector('.g-look')
        await at()
        await page.click('.g-look [data-step="-1"]')
        check('its cards go round', (where := await at()) == '#/mono/card-king big', where)
        await page.keyboard.press('Escape')
        await at()
        await page.click('.g-back')
        check('its way back goes to the first page', (where := await at()) in ('', '#/'), where)

        for how in ('the game\'s switch', 'the device'):
            await page.goto(lib.SITE + 'empty.html')
            await page.evaluate("(on) => localStorage.setItem('lettersphere:settings', JSON.stringify({ reduceMotion: on }))", how != 'the device')
            await page.emulate_media(reduced_motion='reduce' if how == 'the device' else 'no-preference')
            await page.goto(f'{home}#/{theme}')
            await page.wait_for_timeout(1000)
            await page.mouse.click(200, 350)
            await page.wait_for_timeout(300)
            moving = await page.evaluate("document.getAnimations().filter((a) => a.playState === 'running').length")
            check(f'nothing moves when {how} asks for less motion', not moving and not await wins(), f'{moving} animations, {await wins()} win layers')
        problems = [p for p in problems if f'{theme}.js' not in p and f'{theme}-cards.js' not in p and 'mono-cards.js' not in p]  # (those that were stopped on purpose)
        check('no errors', not problems, problems)
    check.end()


async def main(a):
    """Do what was asked for, with the themes it was asked for."""
    a.out = lib.folder(a.out)
    if a.themes == 'all':
        # (three themes have only cards: gallery/cards/)
        a.themes = sorted(f.stem.removesuffix('-cards') for f in (THEMES.parent / 'cards' if a.cards else THEMES).glob('*.js'))
    else:
        a.themes = a.themes.split(',')
    if a.what == 'things':
        await tiles(a)
    elif a.what == 'big':
        await tiles(a, a.ids, 620)
    else:
        await dict(pages=pages, grid=grid, wins=wins, repaints=repaints, compare=compare, example=example, behaves=behaves, shows=shows)[a.what](a)


options = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
options.add_argument('what', choices=['things', 'big', 'pages', 'grid', 'wins', 'repaints', 'compare', 'example', 'behaves', 'shows'])
options.add_argument('themes', help='one or more ids, with commas between, or all')
options.add_argument('ids', nargs='*', help='big: which things')
options.add_argument('--win', help='big: at these moments of their own win, in seconds, with commas between')
options.add_argument('--cards', action='store_true', help='pages: only its cards')
options.add_argument('--sizes', help=f'windows, in CSS pixels, or any of: {" ".join(lib.SIZES)} all (pages: 412x883; compare: 412x883,1280x800,256x560)')
options.add_argument('--lang', default='en-US', help='the tag of one of the game\'s languages (js/i18n/)')
options.add_argument('--engine', default='chromium', help='chromium, firefox or webkit')
options.add_argument('--out', default=lib.OUT, help='the folder for the pictures')
asked = options.parse_args()
asked.sizes = asked.sizes or ('412x883,1280x800,256x560' if asked.what == 'compare' else '412x883')
asyncio.run(main(asked))
