#!/usr/bin/env python3
"""Does the game work in its apps? This opens it with the files that the Android app and the desktop
app are made with, and a stand-in for the app around it (lib.py, APPS), and tries what's different
there: the Gallery in a frame, no files to download, Android's Back button, keeping clear of the
notch, F11.

    python3 tools/claude/apps.py                      both apps: a list of ✓ and ✗
    python3 tools/claude/apps.py android --theme reef --size 883x412 --lang es
    python3 tools/claude/apps.py desktop --engine webkit       what Macs and Linux have in the desktop app

It takes pictures on the way (--out). It can't show how a phone's own browser part or the desktop
app's behaves, so a try of the real ones is still worth it. Needs what lib.py needs.
"""
import argparse, asyncio
import lib

# The frame that the Gallery is in, from the game's page.
FRAME = '#gallery-page iframe'
NOTCH = dict(top=48, right=12, bottom=30, left=14)  # (wider at the sides than any phone's, to see each one)


async def tried(a, app):
    """Go from Themes & Perks to the Gallery, through its pages and back again, in one of the apps."""
    print(f'\n{app}')
    check = lib.Checks()
    notch = NOTCH if a.engine == 'chromium' else dict.fromkeys(NOTCH, 0)  # (the others can't make one up)
    async with lib.browser(a.engine, a.size, app=app) as (page, problems):

        async def shot(name):
            """A picture of what's on screen."""
            await page.screenshot(path=a.out / f'{app}-{name}.png')

        async def where():
            """Which screen of the game is up, and which of the Gallery's pages is in its frame."""
            await page.wait_for_timeout(800)
            return await page.evaluate(
                """(frame) => {
                  const f = document.querySelector(frame);
                  return [document.querySelector('.screen.active').dataset.screen, f && (f.contentWindow.location.hash || '#/') + (f.contentDocument.querySelector('.g-look') ? ' big' : '')].filter(Boolean).join(' ');
                }""", FRAME
            )

        async def back(link):
            """Android's Back button, or in the desktop app a click on the page's own way back."""
            if app == 'android':
                await page.evaluate('__back()')
            else:
                await page.frame_locator(FRAME).locator(link).click()

        async def colour():
            """The theme's colour that the app was last given for the phone's bars."""
            return await page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--bg') + ' ' + __calls.filter((c) => c[0] === 'SystemBars').at(-1)?.[2].style")

        async def clear(**sides):
            """Make up a notch and bars that the page has to keep clear of (its env(safe-area-inset-...))."""
            cdp = await page.context.new_cdp_session(page)
            await cdp.send('Emulation.setSafeAreaInsetsOverride', {'insets': {**sides, **{f'{k}Max': v for k, v in sides.items()}}})

        if notch['top']:
            await clear(**notch)
        save = lib.save(theme='daylight', lang=a.lang, pets=lib.PETS[:5], out=['owl'], settings={'updateCheck': False})
        save['themeTokens']['earned'] = 0  # (so there are locked themes to try)
        save['storePack'] = False
        await lib.open_game(page, save, 'themes')
        await page.evaluate('window.__same = true')  # (gone if the page is ever loaded again)
        bars = await colour()
        await page.evaluate("document.querySelector('[data-screen=\"themes\"] .page').scrollTop = 40")
        await shot('before')

        for _ in range(2):  # (tapped twice: one frame, all the same)
            await page.evaluate("document.getElementById('btn-gallery').click()")
        check('Themes & Perks stays up until the Gallery is ready', await page.evaluate("document.querySelector('.screen.active').dataset.screen") == 'themes')
        check('the button there opens the Gallery', (seen := await where()) == 'gallery #/', seen)
        check('in one frame', await page.locator(FRAME).count() == 1, await page.locator(FRAME).count())
        check('nothing moves behind it', (n := await page.evaluate("document.getAnimations().filter((a) => a.playState === 'running').length")) == 0, f'{n} animations')
        gallery = page.frame_locator(FRAME)
        await shot('gallery')
        look = "(e) => { const s = getComputedStyle(e); return [s.paddingTop, s.paddingRight, s.paddingLeft].map(parseFloat); }"
        pads = await gallery.locator('.g-top').evaluate(look)
        check('it keeps clear of the notch', pads[0] == max(8, notch['top']) and pads[1] >= notch['right'] and pads[2] >= notch['left'], pads)
        check('in the colours that the game had', await gallery.locator('html').get_attribute('data-theme') == 'daylight')

        await gallery.locator(f'.g-theme[data-id="{a.theme}"]').click()
        check('a theme opens', (seen := await where()) == f'gallery #/{a.theme}', seen)
        await shot('theme')
        links = await gallery.locator('a[download], a[href$=".js"], a[href$=".css"], .g-use').count()
        check('it has no files to download', links == 0, f'{links} links')
        if app == 'android':
            scheme = await gallery.locator('html').get_attribute('data-scheme')
            style = await page.evaluate("__calls.filter((c) => c[0] === 'SystemBars').at(-1)[2].style")
            check('the phone\'s bars go with that theme', style.lower() == scheme, f'{style} on a {scheme} theme')
        else:
            await page.keyboard.press('F11')
            check('F11 fills the screen', (calls := await page.evaluate('__calls')) and calls[-1][0] == 'set_fullscreen', calls)
            menu = "() => !document.body.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }))"
            check('no right-click menu', await gallery.locator('html').evaluate(menu))
            await gallery.locator('[data-item]').first.click(button='middle')
            await page.wait_for_timeout(500)
            check('a middle click opens no other window', len(page.context.pages) == 1)
        thing = await gallery.locator('[data-item]').first.get_attribute('data-item')
        await gallery.locator(f'[data-item="{thing}"]').click()
        check('a thing opens big', (seen := await where()) == f'gallery #/{a.theme}/{thing} big', seen)
        await shot('thing')
        low = await gallery.locator('.g-caption').evaluate('(e) => innerHeight - e.getBoundingClientRect().bottom')
        check('its name keeps clear of the bar at the bottom', low >= notch['bottom'] or a.size[1] <= 480, low)
        await page.keyboard.press('ArrowRight')
        check('the arrow keys go to the next', (seen := await where()) != f'gallery #/{a.theme}/{thing} big' and seen.endswith('big'), seen)

        await page.set_viewport_size(dict(width=a.size[1], height=a.size[0]))
        await page.wait_for_timeout(500)
        if notch['top']:  # (the phone tells how far to keep clear a moment after it has turned)
            await clear(top=24, right=30, bottom=16, left=48)
            await page.wait_for_timeout(200)
            pads = await gallery.locator('.g-look .g-bar').evaluate(look)
            check('turned on its side, it keeps clear there too', pads[0] == 24 and pads[1] == 30 and pads[2] == 48, pads)
        await shot('turned')
        await page.set_viewport_size(dict(width=a.size[0], height=a.size[1]))
        if notch['top']:
            await clear(**notch)
        await page.wait_for_timeout(500)

        way = 'Back' if app == 'android' else 'the way back'
        await back('.g-look .back-btn')
        check(f'{way} goes up to the theme', (seen := await where()) == f'gallery #/{a.theme}', seen)
        await back('.g-bar .back-btn')
        check(f'{way} goes up to the first page', (seen := await where()) == 'gallery #/', seen)
        await back('.g-leave')
        check(f'{way} goes to Themes & Perks', (seen := await where()) == 'themes', seen)
        check('the game wasn\'t started again', await page.evaluate('window.__same') is True)
        check('the frame is gone', await page.locator(FRAME).count() == 0)
        check('the game has its background again', await page.evaluate("document.getElementById('bg').dataset.bg") == 'daylight')
        check('and its colours', (seen := await colour()) == bars, f'{seen}, before: {bars}')
        check('the page is as far down as it was', (seen := await page.evaluate("document.querySelector('[data-screen=\"themes\"] .page').scrollTop")) == 40, seen)
        await shot('after')

        # with a locked theme being tried: its colours in the Gallery, and it's still being tried afterwards
        locked = await page.evaluate("(() => { const b = document.querySelector('.theme-swatch.locked'); b.click(); return b.textContent.trim(); })()")
        await page.wait_for_timeout(600)
        tried = await page.evaluate('document.documentElement.dataset.theme')
        await page.click('#btn-gallery')
        await where()
        check(f'a locked theme that\'s being tried ({locked}) gives the Gallery its colours', tried != 'daylight' and await gallery.locator('html').get_attribute('data-theme') == tried, tried)
        await gallery.locator('.g-leave').click()
        check('its own link goes back too', (seen := await where()) == 'themes', seen)
        check('and the theme is still being tried', await page.locator('.preview-bar').count() == 1 and await page.evaluate('document.documentElement.dataset.theme') == tried)
        await page.evaluate("document.getElementById('btn-gallery').click(); document.querySelector('[data-screen=\"themes\"] .back-btn').click()")
        check('a tap on something else, before the Gallery is there, is the one that counts', (seen := await where()) == 'menu', seen)
        check('the player\'s own theme is back', await page.evaluate('document.documentElement.dataset.theme') == 'daylight')
        await page.evaluate("location.hash = '#/gallery'")
        check('its address with nothing in it shows Themes & Perks', (seen := await where()) == 'themes', seen)
        away = []
        for name in await page.evaluate("[...document.querySelectorAll('[data-screen]')].map((s) => s.dataset.screen).filter((s) => !['gallery', 'pet'].includes(s))"):
            await page.evaluate("(name) => { location.hash = '#/' + name; }", name)
            await page.wait_for_timeout(250)
            at = await page.evaluate("(({ top, height }) => [Math.round(top), Math.round(height)])(document.querySelector('.screen.active').getBoundingClientRect())")
            if at != [0, a.size[1]]:
                away.append(f'{name} at {at}')
        check('every page of the game is in the window', not away, ', '.join(away))
        await page.evaluate("location.hash = '#/menu'")
        await page.wait_for_timeout(300)
        if app == 'android':
            await back('')
            await page.wait_for_timeout(300)
            check('Back on the menu asks before leaving the app', await page.locator('#confirm-overlay').is_visible())
        check('no errors', not problems, problems)
    check.end()


async def main(a):
    """Try the apps that were asked for, one after the other."""
    for app in [a.app] if a.app else lib.APPS:
        await tried(a, app)
    print(f'\nPictures: {a.out}')


options = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
options.add_argument('app', nargs='?', choices=list(lib.APPS), help='only this one')
options.add_argument('--theme', default='midnight', help='the theme to open in the Gallery (midnight)')
options.add_argument('--size', default='412x883', type=lambda text: lib.sizes(text)[0], help='the window, in CSS pixels (412x883)')
options.add_argument('--lang', default='en-US', help='en-US or es')
options.add_argument('--engine', default='chromium', help='chromium (as in Android and Windows), or webkit')
options.add_argument('--out', default=lib.OUT, type=lib.folder, help='the folder for the pictures')
asyncio.run(main(options.parse_args()))
