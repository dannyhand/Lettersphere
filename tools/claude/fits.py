#!/usr/bin/env python3
"""Does everything fit? This opens every page and pop-up, at every size and in every language, and
measures: text (or the top of a letter) that's cut off, sticks out of its button or card, leaves the
window or lies over other text, and buttons over each other. The player is one with long numbers and
a name of twelve W's.

    python3 tools/claude/fits.py                                       Midnight, at eight sizes
    python3 tools/claude/fits.py --themes castle,newspaper --sizes 256x560
    python3 tools/claude/fits.py --only options --lang es
    python3 tools/claude/fits.py --app play --lang en-US               the app from Google Play

A line for each page where something doesn't fit, and a picture of it (--out). Look at the picture
before changing anything: a thing can be over another one on purpose. It takes about half a minute
for each size and language. Needs what lib.py needs.
"""
import argparse, asyncio, json
import lib
import situations

SIZES = '256x560,360x640,412x883,568x320,740x360,883x412,820x1180,1280x800'
LEVEL = 1288
PAGES = 'menu name levels scores daily-scores stats sky pets global achievements dictionary themes options play'.split()


MEASURE = r"""() => {
  const wrong = [];
  const onTop = [...document.querySelectorAll('.overlay')].filter((o) => !o.hidden && o.getClientRects().length).at(-1);
  const root = onTop || document.querySelector('.screen.active');
  const style = (e) => getComputedStyle(e);
  const name = (e) => e.id || String(e.className).split(' ')[0] || e.tagName;
  // is it there to be seen?
  const seen = (el) => { for (let e = el; e && e !== document.documentElement; e = e.parentElement) { const s = style(e); if (s.display === 'none' || s.visibility === 'hidden' || s.opacity < 0.05) return false; } return true; };
  const scrolls = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) if (/auto|scroll/.test(style(e).overflowX) && e.scrollWidth > e.clientWidth + 1) return true; return false; };
  // the part of a rectangle that shows, in everything it's inside of that scrolls or cuts off
  const shows = (r, el) => {
    let { left, right, top, bottom } = r;
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      const s = style(e), q = e.getBoundingClientRect();
      if (s.overflowY !== 'visible') { top = Math.max(top, q.top); bottom = Math.min(bottom, q.bottom); }
      if (/auto|scroll/.test(s.overflowX) || s.textOverflow === 'ellipsis') { left = Math.max(left, q.left); right = Math.min(right, q.right); }
    }
    top = Math.max(top, 0); bottom = Math.min(bottom, innerHeight);
    return right - left > 1 && bottom - top > 2 ? { left, right, top, bottom, width: right - left, height: bottom - top } : null;
  };
  // how much two rectangles share
  const shared = (a, b) => [Math.min(a.right, b.right) - Math.max(a.left, b.left), Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)];

  // every piece of text that shows, with its lines
  const texts = [];
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const el = walk.currentNode.parentElement, words = walk.currentNode.textContent.trim();
    if (!words || el.matches('style, script, title, option') || el.closest('.wheel, .board, .menu-pets, svg, .pet, .next-hint') || !seen(el)) continue;
    const range = document.createRange();
    range.selectNodeContents(walk.currentNode);
    const lines = [...range.getClientRects()].filter((r) => r.width > 1 && r.height > 1).map((r) => shows(r, el)).filter(Boolean);
    if (lines.length) texts.push({ el, lines, words: `"${words.slice(0, 40)}"`, left: Math.min(...lines.map((r) => r.left)), right: Math.max(...lines.map((r) => r.right)), top: Math.min(...lines.map((r) => r.top)), bottom: Math.max(...lines.map((r) => r.bottom)) });
  }
  for (const t of texts) {
    if (scrolls(t.el)) continue;
    if (t.left < -1 || t.right > innerWidth + 1) wrong.push(`${t.words} leaves the window`);
    for (let e = t.el; e && e !== root; e = e.parentElement) {
      const s = style(e), q = e.getBoundingClientRect();
      if (/hidden|clip/.test(s.overflowX) && s.textOverflow !== 'ellipsis' && e.scrollWidth > e.clientWidth + 1 && !e.matches('.screen, .page')) { wrong.push(`${t.words} is cut off by ${name(e)}`); break; }
      if (!e.matches('button, .btn, .card, .stat, .chip, .stat-tile, .perk, .toast, .topbar, .preview')) continue;
      const tight = e.matches('button, .btn, .stat, .chip');
      if (t.left < q.left - 1.5 || t.right > q.right + 1.5 || (tight && (t.top < q.top - 3 || t.bottom > q.bottom + 3))) { wrong.push(`${t.words} sticks out of ${name(e)}`); break; }
    }
  }
  // today, this week, all time: all of them have to show (the row can be scrolled, but nobody would know)
  for (const row of root.querySelectorAll('.period-seg')) if (seen(row) && row.scrollWidth > row.clientWidth + 1) wrong.push(`the choices in ${name(row)} take ${row.scrollWidth} px of ${row.clientWidth}`);
  // letters with their tops or tails cut off, such as the accents on accents in Vietnamese: where their ink
  // comes (a line's box is as tall as the font says, whatever's in it), against what cuts off what's outside it
  const ink = document.createElement('canvas').getContext('2d');
  for (const t of texts) {
    const s = style(t.el), words = t.words.slice(1, -1);
    ink.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    const m = ink.measureText(s.textTransform === 'uppercase' ? words.toLocaleUpperCase(document.documentElement.lang) : words);
    const tall = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
    for (let e = t.el; e && e !== root; e = e.parentElement) {
      if (/auto|scroll/.test(style(e).overflowY)) break; // (it can be scrolled into view)
      if (!/hidden|clip/.test(style(e).overflowY)) continue;
      const q = e.getBoundingClientRect(), box = document.createRange();
      box.selectNodeContents(t.el);
      const r = [...box.getClientRects()].find((r) => r.width > 1 && Math.abs(r.height - tall) < 3);
      if (!r || q.top < 0 || q.bottom > innerHeight || r.top > q.bottom) break; // (not all in view)
      const base = r.top + m.fontBoundingBoxAscent;
      if (base - m.actualBoundingBoxAscent < q.top - 0.5 || (t.lines.length === 1 && base + m.actualBoundingBoxDescent > q.bottom + 0.5)) wrong.push(`the letters of ${t.words} are cut off by ${name(e)}`);
      break;
    }
  }
  // (a longer name than the others would make its row of themes uneven)
  const named = texts.filter((t) => t.el.closest('.theme-swatch')).map((t) => ({ t, top: Math.round(t.el.closest('.theme-swatch').getBoundingClientRect().top) }));
  for (const { t, top } of named) if (named.some((o) => o.top === top && o.t.lines.length < t.lines.length)) wrong.push(`${t.words} takes ${t.lines.length} lines on its theme, and others in its row don't`);
  const lines = texts.flatMap((t) => t.lines.map((r) => ({ t, r })));
  lines.forEach((a, i) => lines.slice(i + 1).forEach((b) => {
    if (a.t === b.t || a.t.el.contains(b.t.el) || b.t.el.contains(a.t.el)) return;
    const [w, h] = shared(a.r, b.r);
    if (w > 3 && h > Math.min(a.r.height, b.r.height) * 0.45) wrong.push(`${a.t.words} and ${b.t.words} are over each other`);
  }));
  const buttons = [...root.querySelectorAll('button:not(.next-hint), .btn, input:not([type=file])')].filter(seen).map((e) => [e, shows(e.getBoundingClientRect(), e.parentElement)]).filter((b) => b[1]).slice(0, 400);
  buttons.forEach(([a, p], i) => buttons.slice(i + 1).forEach(([b, q]) => {
    const [w, h] = shared(p, q);
    if (w > 3 && h > 3 && !a.contains(b) && !b.contains(a)) wrong.push(`the buttons ${name(a)} and ${name(b)} are over each other`);
  }));
  return [...new Set(wrong)];
}"""


def a_player(theme, lang):
    """Someone with a long name and long numbers, tokens to spend and themes still locked."""
    save = lib.save(theme=theme, lang=lang, level=LEVEL, stars=13370, pets=lib.PETS[:9], out=['dragon', 'bat', 'snail'], perks=lib.PERKS)
    save.update(playerName='W' * 12, storePack=False, dailyBest=365, found=lib.level_words(LEVEL)[:2],
                dailyDone=[f'2026-12-{day:02d}' for day in range(1, 27)], wallet={'points': 24.75, 'freeHints': 1288, 'earned': 3000, 'rockets': 128})
    save['themeTokens']['earned'] = 90
    save['stats'].update(wordsFound=123456, bonusFound=54321, hintsUsed=1234, playMs=9e9, shuffles=12345, rocketsRepaired=1234)
    return save


async def tour(page, look):
    """Every page and pop-up, one after another: look(its name) is called at each."""

    async def click(selector):
        """Click something, wherever it is on the page."""
        await page.evaluate('(s) => document.querySelector(s)?.click()', selector)

    async def ask(selector, name):
        """Click something that asks a question, and answer no."""
        await click(selector)
        await look(name)
        await click('#confirm-no')

    for screen in PAGES:
        await page.evaluate("(s) => { location.hash = '#/' + s; }", screen)
        await look(screen, 700 if screen in ('play', 'dictionary') else 350)
        if screen == 'scores':
            for card in (1, 2):
                await click(f'#scores-list .score-card:nth-of-type({card}) .score-head')
            await click('#scores-list .card-block .score-head')
            await look('scores, two open', 500)
        elif screen == 'pets':
            # (a few weren't found, for their long lists of themes: now they all are)
            all_of_them = json.dumps(lib.save(pets=lib.PETS)['pets'])
            await page.evaluate("(s) => localStorage.setItem('lettersphere:pets', s)", all_of_them)
            for pet in lib.PETS:
                await page.evaluate("location.hash = '#/pets'")
                await lib.open_pet(page, pet)
                await look(f'a pet ({pet})')
        elif screen == 'themes':
            await click('.theme-swatch.locked')
            await look('trying a theme')
            await ask('.perk .btn:not(:disabled)', 'unlock a perk')
            await ask('#btn-refund', 'refund')
        elif screen == 'options':
            await ask('#btn-reset', 'reset')
            await ask('#btn-unlock', 'unlock')
            await lib.open_feedback(page)
            await look('feedback')
            await click('#feedback-close')
    await click('#btn-help-play')
    await look('help')
    await click('#help-close')
    await click('#btn-bonus')
    await look('bonus words')
    await click('#btn-bonus-close')
    for words in (1, 2):
        await lib.open_clue(page, words)
        await look(f'a clue to {words}')
        await click('#btn-def-close')
    await lib.open_feedback(page, 'report-clue')
    await look('report a clue')
    await click('#feedback-close')
    await click('#btn-def-close')
    for word in lib.level_words(LEVEL):
        await lib.typed(page, word)
    await page.wait_for_selector('#win-overlay', state='visible')
    await look('won', 1800)
    await click('#btn-win-view')
    await page.wait_for_selector('#win-overlay', state='hidden')
    await look('view', 500)
    await click('.cell.filled')
    await look('a definition', 500)
    await click('#btn-def-close')
    await lib.open_feedback(page, 'report')
    await look('report a word')
    await click('#feedback-close')
    await click('#btn-def-close')
    await page.evaluate("location.hash = '#/menu'")
    await page.wait_for_timeout(300)
    await click('[data-action=daily]')
    await look('a Daily Puzzle', 800)
    await click('#btn-calendar')
    await look('the calendar')
    await click('#cal-close')
    pad = lib.Pad(page)
    await pad.plug_in(known=False, id='One that is new')
    await pad.press('start')
    await look("a controller's first time")
    await pad.press('bottom')


async def main(a):
    """The tour, in each theme, language and size."""
    total = 0
    async with lib.browser(a.engine, app='android' if a.app == 'play' else a.app) as (page, problems):
        if a.app == 'play':
            await situations.from_google_play(page)
        for theme in a.themes.split(','):
            for lang in a.lang.split(','):
                for width, height in lib.sizes(a.sizes):
                    await page.set_viewport_size(dict(width=width, height=height))

                    async def look(name, wait=350):
                        """Measure what's up now, and say what doesn't fit."""
                        nonlocal total
                        if a.only and a.only not in name:
                            return
                        await page.wait_for_timeout(wait)
                        wrong = await page.evaluate(MEASURE)
                        if wrong:
                            total += len(wrong)
                            picture = a.out / f'{theme}-{lang}-{width}x{height}-{name.replace(" ", "-").replace(",", "")}.png'
                            await page.screenshot(path=picture)
                            more = f' (and {len(wrong) - 4} more)' if len(wrong) > 4 else ''
                            print(f'✗ {theme}, {lang}, {width}x{height}, {name}: {"; ".join(wrong[:4])}{more}\n    {picture}', flush=True)

                    await lib.open_game(page, a_player(theme, lang), 'menu', 900)
                    await tour(page, look)
        if problems:
            print(f'✗ errors: {problems[:5]}')
    print(f"{total} that don't fit" if total else 'Everything fits')


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('--themes', default='midnight', help='with commas between')
    p.add_argument('--sizes', default=SIZES)
    p.add_argument('--lang', default=','.join(lib.LANGUAGES))
    p.add_argument('--only', help='only the pages with this in their name')
    p.add_argument('--engine', default='chromium', choices=['chromium', 'firefox', 'webkit'])
    p.add_argument('--app', choices=['android', 'play', 'desktop'], help='the game as it is in that app (play: the one from Google Play)')
    p.add_argument('--out', type=lib.folder, default='/tmp/lettersphere-fits', help='folder for the pictures')
    asyncio.run(main(p.parse_args()))
