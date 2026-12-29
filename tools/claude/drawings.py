#!/usr/bin/env python3
"""Drawings from one of the game's files, by themselves and up close: for looking at one thing in a
theme's scene while it's being drawn.

    python3 tools/claude/drawings.py js/backgrounds-cozy.js "hen(0, 0)" "goose(0, 0)"
    python3 tools/claude/drawings.py js/backgrounds-cozy.js "0 0 60 80 | hen(30, 70)" --on "#54401d" --width 300

Each drawing is JavaScript that gives SVG text, and it can use any name in the file, exported or not.
The part of the page to show (a viewBox) can go in front, with a | between. Without one the drawing is
measured, and all of it shows: where it begins and ends is printed (left, top, right, bottom), which also
helps to put it in its place. Needs what lib.py needs.
"""
import argparse, asyncio
from PIL import Image
import lib

# Puts the drawings on a page of their own, in a box with the background's id, so that its styles hold.
# Gives what's wrong, and each one's viewBox.
SHOW = """async ({ file, list, on, columns, width, defs, theme }) => {
  // the game's styles, without the game
  const index = new DOMParser().parseFromString(await (await fetch('/index.html')).text(), 'text/html');
  await Promise.all([...index.querySelectorAll('link[rel=stylesheet]')].map((link) => {
    const copy = document.createElement('link');
    copy.rel = 'stylesheet';
    copy.href = '/' + link.getAttribute('href');
    document.head.append(copy);
    return new Promise((done) => { copy.onload = copy.onerror = done; });
  }));
  (await import('/js/themes.js')).applyTheme(theme);
  const { __peek } = await import('/' + file);
  const wrong = [], boxes = [];
  document.body.innerHTML = `<div id="bg" style="position:static;contain:none;overflow:visible;display:grid;grid-template-columns:repeat(${columns},${width}px);gap:10px;padding:10px;width:max-content;background:${on}"></div>`;
  document.documentElement.style.cssText += ';overflow:auto;height:auto';
  document.body.style.cssText = `overflow:auto;height:auto;margin:0;background:${on}`;
  const page = document.getElementById('bg');
  // (the gradients that a file's drawings share)
  try {
    const paint = __peek(defs), text = typeof paint === 'function' ? paint() : paint;
    if (typeof text === 'string') page.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute"><defs>${text}</defs></svg>`);
  } catch {}
  for (const { box, code } of list) {
    let inside = '';
    try { inside = __peek(code); } catch (e) { wrong.push(`${code}: ${e.message}`); boxes.push(null); continue; }
    page.insertAdjacentHTML('beforeend', `<div style="position:relative;inset:auto;height:auto;align-self:end"><svg viewBox="${box || '0 0 100 100'}" style="display:block;position:relative;inset:auto;width:${width}px;height:${width}px;overflow:hidden;outline:1px dashed #8886"><g>${inside}</g></svg><b style="font:11px sans-serif;color:#999;overflow-wrap:anywhere">${code.replace(/</g, '&lt;')}</b></div>`);
    const svg = page.lastChild.firstChild, all = svg.firstChild;
    /** As tall as its part of the page is, for its width. */
    const fit = () => { const { width: w, height: h } = svg.viewBox.baseVal; svg.style.height = `${Math.round((width * h) / w)}px`; };
    if (box) { fit(); boxes.push(null); continue; }
    // round everything in it, lines and all
    let [x0, y0, x1, y1] = [1e9, 1e9, -1e9, -1e9];
    for (const s of all.querySelectorAll('path, circle, ellipse, rect, polygon, polyline, line, text')) {
      if (s.closest('defs, clipPath, mask')) continue;
      const to = all.getCTM().inverse().multiply(s.getCTM()), b = s.getBBox(), look = getComputedStyle(s);
      const edge = look.stroke === 'none' ? 0 : parseFloat(look.strokeWidth) / 2;
      for (const [x, y] of [[b.x - edge, b.y - edge], [b.x + b.width + edge, b.y - edge], [b.x - edge, b.y + b.height + edge], [b.x + b.width + edge, b.y + b.height + edge]]) {
        const p = new DOMPoint(x, y).matrixTransform(to);
        [x0, y0, x1, y1] = [Math.min(x0, p.x), Math.min(y0, p.y), Math.max(x1, p.x), Math.max(y1, p.y)];
      }
    }
    if (x1 < x0) { wrong.push(`${code}: this draws nothing`); boxes.push(null); continue; }
    const room = Math.max(x1 - x0, y1 - y0) * 0.06;
    svg.setAttribute('viewBox', [x0 - room, y0 - room, x1 - x0 + 2 * room, y1 - y0 + 2 * room].join(' '));
    fit();
    boxes.push([x0, y0, x1, y1].map((v) => Math.round(v * 10) / 10));
  }
  return { wrong, boxes };
}"""


async def main(a):
    """Give the page the file with a way in to all of its names, draw, and take the picture."""
    drawings = [part.split('|', 1) if '|' in part.split('(')[0] else ['', part] for part in a.drawings]
    drawings = [dict(box=box.strip(), code=code.strip()) for box, code in drawings]
    source = (lib.REPO / a.file).read_text() + '\nexport const __peek = (code) => eval(code);\n'
    async with lib.browser(size=(1200, 900), scale=a.scale) as (page, problems):

        async def give(route):
            """The file, with that at its end."""
            await route.fulfill(body=source, content_type='text/javascript')

        await page.route(f'**/{a.file}*', give)
        await page.goto(lib.SITE + 'empty.html')
        columns = min(a.columns, len(drawings))
        got = await page.evaluate(SHOW, dict(file=a.file, list=drawings, on=a.on, columns=columns, width=a.width, defs=a.defs, theme=a.theme))
        await page.wait_for_timeout(200)
        await page.locator('#bg').screenshot(path=a.out)
        for drawing, box in zip(drawings, got['boxes']):
            if box:
                print(f"{drawing['code'][:60]:60} from {box[0]}, {box[1]} to {box[2]}, {box[3]}")
        for wrong in got['wrong'] + problems:
            print('✗', wrong)
    print(a.out, 'x'.join(str(n) for n in Image.open(a.out).size))


p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument('file', help='such as js/backgrounds-cozy.js')
p.add_argument('drawings', nargs='+', help='each as "viewBox | code", or only the code')
p.add_argument('--on', default='#8fb8c9', help='the colour behind them')
p.add_argument('--theme', default='midnight', help="whose colours the page has, for drawings that use them")
p.add_argument('--columns', type=int, default=5, help='how many in a row')
p.add_argument('--width', type=int, default=220, help='how wide each one is, in pixels')
p.add_argument('--scale', type=float, default=1, help='pixels to a CSS pixel')
p.add_argument('--defs', default='PAINT', help="the name of the file's shared gradients, if it has any")
p.add_argument('--out', default=str(lib.folder(lib.OUT) / 'drawings.png'))
if __name__ == '__main__':
    asyncio.run(main(p.parse_args()))
