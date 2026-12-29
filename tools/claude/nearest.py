#!/usr/bin/env python3
"""How near two moving things in a scene come to each other, in windows of any shape. A picture shows one
moment; two things that swing can be well apart in it and still touch now and then.

    python3 tools/claude/nearest.py daylight '.bc-hang' ':nth-child(2 of .bc-kite)' --sizes all
    python3 tools/claude/nearest.py daylight '.bc-hang' '.bc-flyer' --seconds 60

Each is named by a CSS selector (all that it finds in the background counts as one thing). Goes through
the first 40 seconds of everything that moves, and prints the smallest distance between the two, in CSS
pixels, and when that is: under 0, they overlap. Then `pictures.py --at <that second>` shows it. Only
for what's drawn as SVG and moved by CSS, and not with <use>. Needs what lib.py needs.
"""
import argparse, asyncio
import lib

# Follows the outlines of both through their animations, a tenth of a second at a time.
FOLLOW = """([one, other, seconds]) => {
  const SHAPES = 'path, circle, ellipse, rect, line, polygon, polyline';
  /** Points along the outline of each shape in what the selector finds (in its own units), and half as wide as its line is. */
  const outlines = (css) =>
    [...document.querySelectorAll('#bg *')]
      .filter((e) => e.matches(SHAPES) && e.closest(css) && !e.closest('defs, clipPath, mask'))
      .map((e) => {
        const long = e.getTotalLength(), n = Math.max(8, Math.min(60, Math.round(long / 3)));
        const { stroke, strokeWidth } = getComputedStyle(e);
        return { e, half: stroke === 'none' ? 0 : parseFloat(strokeWidth) / 2, points: Array.from({ length: n + 1 }, (_, i) => e.getPointAtLength((long * i) / n)) };
      });
  /** Where those are on the screen now, each shape with the box round it: from x0, y0 to x1, y1. */
  const placed = (shapes) => shapes.map(({ e, half, points }) => {
    const m = e.getScreenCTM(), r = half * Math.hypot(m.a, m.b);
    const at = points.map((p) => [m.a * p.x + m.c * p.y + m.e, m.b * p.x + m.d * p.y + m.f]);
    const [xs, ys] = [at.map((p) => p[0]), at.map((p) => p[1])];
    return { at, x0: Math.min(...xs) - r, x1: Math.max(...xs) + r, y0: Math.min(...ys) - r, y1: Math.max(...ys) + r, r };
  });
  const [a, b] = [outlines(one), outlines(other)];
  if (!a.length || !b.length) return null;
  const moves = document.getAnimations();
  let best = [Infinity, 0];
  for (let t = 0; t <= seconds; t += 0.1) {
    moves.forEach((m) => { m.pause(); m.currentTime = t * 1000; });
    const others = placed(b);
    for (const p of placed(a)) for (const q of others) {
      // (their boxes are further apart than that already)
      if (Math.hypot(Math.max(0, q.x0 - p.x1, p.x0 - q.x1), Math.max(0, q.y0 - p.y1, p.y0 - q.y1)) >= best[0]) continue;
      for (const [x, y] of p.at) for (const [u, v] of q.at) {
        const far = Math.hypot(x - u, y - v) - p.r - q.r;
        if (far < best[0]) best = [far, t];
      }
    }
  }
  return best;
}"""


async def main(a):
    """Measure it in each window."""
    async with lib.browser() as (page, problems):
        for w, h in lib.sizes(a.sizes):
            await page.set_viewport_size(dict(width=w, height=h))
            await lib.open_game(page, lib.save(a.theme), 'play', 700)
            found = await page.evaluate(FOLLOW, [a.one, a.other, a.seconds])
            if not found:
                raise SystemExit('One of them is not in the background (or is drawn with <use>)')
            print(f'{w}x{h}: {found[0]:.0f} px apart, at {found[1]:.1f} s{"  <-- they touch" if found[0] <= 0 else ""}', flush=True)
        print(*problems)


options = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
options.add_argument('theme')
options.add_argument('one', help='a CSS selector')
options.add_argument('other', help='another')
options.add_argument('--sizes', default='412x883,1280x800', help=f'windows, in CSS pixels, or any of: {" ".join(lib.SIZES)} all')
options.add_argument('--seconds', type=float, default=40, help='how long to follow them')
asyncio.run(main(options.parse_args()))
