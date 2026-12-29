#!/usr/bin/env python3
"""Render the README screenshots into docs/screenshots/: all five, or the ones named.

    python3 tools/make-screenshots.py                    all of them
    python3 tools/make-screenshots.py phone-play         only this one (or several)

Needs: pip install playwright && playwright install chromium
"""
import asyncio, json, mimetypes, pathlib, random, glob, sys
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; BASE='https://lettersphere.local/'
OUT = ROOT/'docs/screenshots'
LV = {}
for f in sorted(glob.glob(str(ROOT/'data/levels/pack-*.json'))):
    for l in json.load(open(f))['levels']: LV[l['level']] = l
async def serve(r):
    """Answer the browser's requests from the repo's own files, so no web server is needed (404
    for anything that isn't a file).
    """
    p = r.request.url[len(BASE):].split('?')[0].split('#')[0] or 'index.html'
    f = ROOT/p
    await (r.fulfill(body=f.read_bytes(), content_type=mimetypes.guess_type(str(f))[0] or 'application/octet-stream') if f.is_file() else r.fulfill(status=404, body=''))
random.seed(4)
# CONFIG.TOKEN_LEVELS from js/config.js: the numbers of levels done that each earn a token
import re
TOKEN_LEVELS = [int(n) for n in re.findall(r'\d+', re.search(r'TOKEN_LEVELS: \[(.*?)\]', (ROOT/'js/config.js').read_text(), re.S).group(1))]
scores = {str(n): [{'name':'Danny','timeMs':random.randint(15000,90000),'hints':0,'freeHints':0,'bonus':random.randint(0,4),'stars':random.choice([12,12,11,10,9,12,8]),'date':'2026-12-12T15:00:00Z'}] for n in range(1,151)}
def init(theme, cur=37, progress=None, extra=''):
    """The script that fills the game's storage before it starts: the theme, the level Play
    continues from (`cur`), a score for every level before it, the tokens those earned, a name,
    a wallet and some stats; `progress` is a level in progress (prog), `extra` any more script
    to run.
    """
    # (Theme Shuffle off, so the theme asked for is the one shown; Help already opened, so its "?" doesn't glow;
    # the new player's gift already given, so no toast about it covers the picture)
    st = {'lettersphere:settings': {'theme':theme,'shadows':True,'themeShuffle':False,'helpSeen':True}, 'lettersphere:currentLevel': cur, 'lettersphere:scores': {k: v for k, v in scores.items() if int(k) < cur},
          'lettersphere:playerName':'Danny', 'lettersphere:wallet': {'points':6,'freeHints':3,'earned':3,'rockets':2}, 'lettersphere:starter': True,
          # (the tokens for the levels done are already counted, or the game would say so in a toast as it starts)
          'lettersphere:themeTokens': {'earned': sum(1 for t in TOKEN_LEVELS if t < cur), 'unlocked': [], 'perks': []},
          'lettersphere:stats': {'wordsFound':512,'bonusFound':87,'hintsUsed':9,'freeHintsUsed':2,'levelsCompleted':41,'playMs':2350000,'shuffles':33}}
    if progress: st['lettersphere:progress'] = progress
    return 'localStorage.clear();' + ''.join(f'localStorage.setItem({json.dumps(k)}, {json.dumps(json.dumps(v))});' for k,v in st.items()) + extra
def prog(n, found, hinted=(), bonus=(), ms=41000, hints=0):
    """Saved progress for level n: which words are found (by number), squares shown by hints,
    bonus words, the time on the clock and hints used.
    """
    return {str(n): {'found':list(found),'hinted':list(hinted),'bonus':list(bonus),'hints':hints,'freeHints':0,'elapsedMs':ms,'clock':True,'letters':LV[n]['letters']}}
async def swipe(page, word):
    """Swipe a word on the wheel with the mouse, letter by letter (a repeated letter uses a
    different one each time).
    """
    pts = await page.evaluate('''(word) => { const nodes=[...document.querySelectorAll('#wheel .letter')]; const used=new Set(); const out=[];
      for (const ch of word.toUpperCase()) { const n=nodes.find((x,i)=>x.textContent===ch && !used.has(i)); used.add(nodes.indexOf(n));
      const r=n.getBoundingClientRect(); out.push([r.left+r.width/2, r.top+r.height/2]); } return out; }''', word)
    await page.mouse.move(*pts[0]); await page.mouse.down()
    for x,y in pts[1:]: await page.mouse.move(x,y,steps=4)
    await page.mouse.up(); await page.wait_for_timeout(120)
async def shot(browser, name, w, h, dpr, script, hash_, action=None, wait=900):
    """One screenshot, saved as docs/screenshots/<name>.png: a w x h window at pixel density dpr,
    storage filled by `script`, the game opened at #/<hash_>, then `action(page)` if there is
    one. Nothing, if only others were asked for.
    """
    if sys.argv[1:] and name not in sys.argv[1:]: return
    ctx = await browser.new_context(viewport={'width':w,'height':h}, device_scale_factor=dpr, has_touch=False)
    await ctx.route(BASE+'**', serve); await ctx.add_init_script(f'if(!sessionStorage.done){{{script};sessionStorage.done=1}}')
    page = await ctx.new_page(); await page.goto(BASE+'index.html#/'+hash_); await page.wait_for_timeout(wait)
    if action: await action(page)
    await page.screenshot(path=str(OUT/f'{name}.png')); await ctx.close(); print(name)
async def main():
    """Take the five README screenshots: three phone-sized (a level with a swipe under way, the
    Level Complete card, Level Select) and two tablet-sized levels.
    """
    unknown = set(sys.argv[1:]) - {f.stem for f in OUT.glob('*.png')}
    if unknown: raise SystemExit(f'There is no screenshot called {", ".join(unknown)}')
    async with async_playwright() as p:
        b = await p.chromium.launch()
        # phone 1: mid-level, Daylight, with a swipe in progress
        n=24; l=LV[n]
        async def midswipe(page):
            """Swipe a word and stop with the mouse still down, a little past its last letter, so
            the picture shows a swipe in progress.
            """
            # (a short word: above the wheel, a longer one would cover the raccoon's face)
            w = 'yet'
            pts = await page.evaluate('''(word) => { const nodes=[...document.querySelectorAll('#wheel .letter')]; const used=new Set(); const out=[];
              for (const ch of word.toUpperCase()) { const n=nodes.find((x,i)=>x.textContent===ch && !used.has(i)); used.add(nodes.indexOf(n));
              const r=n.getBoundingClientRect(); out.push([r.left+r.width/2, r.top+r.height/2]); } return out; }''', w)
            await page.mouse.move(*pts[0]); await page.mouse.down()
            for x,y in pts[1:]: await page.mouse.move(x,y,steps=4)
            await page.mouse.move(pts[-1][0]+20, pts[-1][1]+25, steps=3); await page.wait_for_timeout(150)
        await shot(b,'phone-play',390,844,2, init('daylight',n,prog(n,[0,1,3],bonus=['bet'],ms=38000)), 'play', midswipe)
        # phone 2: win screen, Midnight
        n=12; l=LV[n]
        async def win(page):
            """Finish the level by swiping its last two words, then wait for the win effect to
            end.
            """
            # all but the last two words were already found (timer at 0:29: quick enough for 12 stars)
            for w in l['words'][-2:]: await swipe(page, w['word'])
            # wait for the background's win effect to finish so the card is solid again
            await page.wait_for_timeout(6200)
        await shot(b,'phone-win',390,844,2, init('midnight',12,prog(12,range(len(l['words'])-2),ms=29000)), 'play', win)
        # phone 3: level select, Dusk (semi-dark)
        await shot(b,'phone-levels',390,844,2, init('dusk',37), 'levels', None, 1000)
        # tablet 1: a 9-letter challenge level in progress, Lagoon
        n=137; l=LV[n]
        await shot(b,'tablet-play',1180,820,1.5, init('lagoon',n,prog(n,[0,3,4,6,8],hinted=[],ms=96000)), 'play', None, 1200)
        # tablet 2: Plum, 8-letter level
        n=151; l=LV[n]
        await shot(b,'tablet-play-dark',1180,820,1.5, init('plum',n,prog(n,[1,2,5,7,8],bonus=['chat'],ms=62000)), 'play', None, 1200)
        await b.close()
asyncio.run(main())
