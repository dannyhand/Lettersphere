#!/usr/bin/env python3
"""Pieces of a picture (SVG) while they're being drawn, before they go into the game: big, and as small as
they'll be there.

    python3 tools/claude/sketch.py animals.mjs                          every drawing in the file
    python3 tools/claude/sketch.py animals.mjs raccoon,skunk --big 900 --small 55,104 --grid 10
    python3 tools/claude/sketch.py animals.mjs --paper 'linear-gradient(#cfe2ff, #eef4ff)'

The file is a script that exports each drawing as its SVG and its viewBox, or a function that gives
those, for one that's made by code (it can import from the game: '/js/...'). `defs`, if it's there, is the
SVG of the gradients that they use.

    export const raccoon = ['<path d="M-16-43C..." style="fill:#cdc9d6"/>', '-60 -110 120 116'];

As in the game's scenes, a path has no fill until it's given one, and its lines have round ends. --grid
puts a line at every so many units, with numbers: places to point at while drawing. A copy of the game to
try them out in: `git archive HEAD | tar x -C /tmp/idea`, change that one, and `pictures.py --copy /tmp/idea`.
Needs what lib.py needs.
"""
import argparse, asyncio, pathlib
import lib

PAGE = """async ([names, big, small, grid, paper]) => {
  const { defs = '', ...drawings } = await import('/sketch.mjs');
  document.head.insertAdjacentHTML('beforeend', `<style>
    body { margin: 0; font: 13px system-ui, sans-serif; display: flex; flex-wrap: wrap; }
    figure { margin: 0; padding: 22px 8px 8px; display: flex; gap: 14px; align-items: end; position: relative; background: ${paper}; }
    figcaption { position: absolute; left: 8px; top: 3px; }
    svg { overflow: visible; flex: none; } svg path { fill: none; stroke-linecap: round; stroke-linejoin: round; }
    .grid path { stroke: #0006; stroke-width: 1px; vector-effect: non-scaling-stroke; } .grid text { fill: #000a; }
  </style>`);
  /** The lines and numbers over a drawing with this viewBox. */
  const lines = ([x, y, w, h]) => {
    const px = h / big; // (in units)
    let s = '';
    for (let at = Math.ceil(x / grid) * grid; at < x + w; at += grid) s += `<path d="M${at} ${y}V${y + h}"/><text x="${at + 2 * px}" y="${y + h - 3 * px}">${at}</text>`;
    for (let at = Math.ceil(y / grid) * grid; at < y + h; at += grid) s += `<path d="M${x} ${at}H${x + w}"/><text x="${x + 2 * px}" y="${at + 13 * px}">${at}</text>`;
    return `<g class="grid" style="font-size:${13 * px}px">${s}</g>`;
  };
  let body = `<svg width="0" height="0" style="position:absolute"><defs>${defs}</defs></svg>`;
  for (const name of names.length ? names : Object.keys(drawings)) {
    if (!drawings[name]) throw new Error(`There is no drawing called ${name}`);
    const [art, box] = typeof drawings[name] === 'function' ? drawings[name]() : drawings[name];
    const [x, y, w, h] = box.split(' ').map(Number);
    /** It as it is, this many px tall. */
    const at = (tall, more = '') => `<svg viewBox="${box}" width="${(tall * w) / h}" height="${tall}">${art}${more}</svg>`;
    body += `<figure><figcaption>${name}</figcaption>${at(big, grid ? lines([x, y, w, h]) : '')}${small.map((tall) => at(tall)).join('')}</figure>`;
  }
  document.body.innerHTML = body;
}"""


async def main(a):
    """Draw them all on one page, and take a picture of it."""
    out = lib.folder(a.out) / f'{pathlib.Path(a.file).stem}.png'
    async with lib.browser(size=(a.width, 100), scale=a.scale, changes={'sketch.mjs': pathlib.Path(a.file).read_text()}) as (page, problems):
        await page.goto(lib.SITE + 'empty.html')
        small = [float(tall) for tall in a.small.split(',') if tall]
        try:
            await page.evaluate(PAGE, [a.names.split(',') if a.names else [], a.big, small, a.grid, a.paper])
        except Exception as e:  # (a mistake in the file: what it is, without all that led to it)
            raise SystemExit('\n'.join(str(e).split('\n')[:3]))
        await page.screenshot(path=out, full_page=True)
        print(*problems, out)


options = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
options.add_argument('file', help='the script with the drawings')
options.add_argument('names', nargs='?', default='', help='only these, with commas between')
options.add_argument('--big', type=float, default=500, help='how tall the big ones are, in pixels')
options.add_argument('--small', default='55,104', help='and the small ones beside them')
options.add_argument('--grid', type=float, default=0, metavar='UNITS', help='lines over the big ones, so many units apart')
options.add_argument('--paper', default='#dfeaff', help="what's behind them (CSS)")
options.add_argument('--width', type=int, default=1500, help='of the whole sheet')
options.add_argument('--scale', type=float, default=1, help='pixels to a CSS pixel')
options.add_argument('--out', default=lib.OUT, help='the folder for the picture')
asyncio.run(main(options.parse_args()))
