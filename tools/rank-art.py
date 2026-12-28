#!/usr/bin/env python3
"""The pictures for Star Ranks (js/ranks.js): each rank's constellation and its badge.

  python3 tools/rank-art.py            the GLYPHS, SCALLOP and FIGURES of js/ranks.js, ready to paste in
  python3 tools/rank-art.py --json     the same as JSON (for a preview sheet, or another program)

A constellation (F below) is drawn on a 100-unit square with a few helpers: path()
joins points with lines in the order given, which is the order the sky page draws
them; stars() adds stars with no line. A badge's picture (G) is SVG on a 24-unit
square: class f is a filled shape, s a line, c a shape cut out of a filled one.

To add a rank: its figure in F, its place in ORDER, its picture in G; run this and
paste the output over the three constants in js/ranks.js; then a line in RANKS
there and its name in js/i18n/ (rank.<id>).
"""
import math, json, sys
class Fig:
    """One constellation: p, its stars ([x, y]), and l, its lines (pairs of stars, by number)."""
    def __init__(s): s.p = []; s.l = []  # (empty to begin with)
    def pt(s, x, y):
        """The number of the star at (x, y), added if there's none there yet."""
        q = (round(x), round(y))
        if q in s.p: return s.p.index(q)
        s.p.append(q); return len(s.p) - 1
    def line(s, a, b):
        """A line from a to b (once, whichever way round it's asked for)."""
        i, j = s.pt(*a), s.pt(*b)
        if i != j and [i, j] not in s.l and [j, i] not in s.l: s.l.append([i, j])
    def path(s, pts, closed=False):
        """Lines from each point to the next, and back to the first if it's closed."""
        for a, b in zip(pts, pts[1:]): s.line(a, b)
        if closed: s.line(pts[-1], pts[0])
    def stars(s, *pts):
        """Stars with no lines."""
        for p in pts: s.pt(*p)
def arc(cx, cy, r, n, start=0, sweep=360, ry=None, rot=0):
    """n steps along a circle about (cx, cy), `sweep` degrees round from `start`. ry makes it an oval, turned by `rot`."""
    out = []; c, sn = math.cos(math.radians(rot)), math.sin(math.radians(rot))
    for k in range(n + (0 if sweep >= 360 else 1)):
        a = math.radians(start + sweep * k / n); x, y = r * math.cos(a), (ry or r) * math.sin(a)
        out.append((cx + x * c - y * sn, cy + x * sn + y * c))
    return out
def burst(cx, cy, radii, inner, start=-90):
    """The outline of a star shape about (cx, cy): a tip for each of `radii`, that far out, with a corner `inner`
    out between them. start: the way the first one points (degrees; -90 is up).
    """
    n = len(radii); out = []
    for k, R in enumerate(radii):
        a = math.radians(start + 360 * k / n); out.append((cx + R * math.cos(a), cy + R * math.sin(a)))
        a = math.radians(start + 360 * (k + .5) / n); out.append((cx + inner * math.cos(a), cy + inner * math.sin(a)))
    return out
F = {}
f = F['spark'] = Fig(); f.path(burst(50, 50, [40, 40, 40, 40], 11), True)
f = F['stargazer'] = Fig()
P1, P2 = (24, 60), (72, 28); d = math.hypot(P2[0] - P1[0], P2[1] - P1[1]); nx, ny = -(P2[1] - P1[1]) / d, (P2[0] - P1[0]) / d
f.path([(P1[0] + nx * 4, P1[1] + ny * 4), (P2[0] + nx * 9, P2[1] + ny * 9), (P2[0] - nx * 9, P2[1] - ny * 9), (P1[0] - nx * 4, P1[1] - ny * 4)], True)
f.line(P1, (13, 67)); f.line((50, 52), (34, 90)); f.line((50, 52), (52, 91)); f.line((50, 52), (68, 88)); f.stars((90, 12), (86, 40), (12, 22))
f = F['shooting'] = Fig(); f.path(burst(66, 34, [24] * 5, 10), True)
f.line((50, 48), (10, 88)); f.line((44, 34), (12, 62)); f.line((64, 56), (34, 92)); f.stars((90, 78), (20, 14))
f = F['comet'] = Fig(); f.path(arc(70, 30, 13, 8, 22), True)
f.line((58, 26), (10, 56)); f.line((61, 39), (10, 86)); f.line((73, 43), (34, 92)); f.stars((30, 62), (40, 74), (88, 70), (16, 18))
f = F['moon'] = Fig(); outer = arc(50, 50, 40, 8, 65, 230)
E1, E2 = outer[0], outer[-1]; inner = []
for k in range(1, 6):
    t = k / 6; cx_, cy_ = 26, 50
    inner.append(((1 - t) ** 2 * E2[0] + 2 * t * (1 - t) * cx_ + t * t * E1[0], (1 - t) ** 2 * E2[1] + 2 * t * (1 - t) * cy_ + t * t * E1[1]))
f.path(outer + inner, True); f.stars((80, 30), (88, 56), (76, 74))
f = F['elite'] = Fig()
f.path([(8, 38), (17, 28), (17, 72)])
for x in (29, 53): f.path([(x, 28), (x + 16, 28), (x + 16, 50), (x + 16, 72), (x, 72)]); f.line((x + 4, 50), (x + 16, 50))
f.path([(76, 28), (93, 28), (82, 72)]); f.stars((50, 10), (20, 90), (84, 88))
f = F['planet'] = Fig(); f.path(arc(50, 50, 20, 10, 18), True)
ring = arc(50, 50, 43, 14, 0, 360, 11, -18)
for a, b in zip(ring, ring[1:] + ring[:1]):
    mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
    if math.hypot(mx - 50, my - 50) > 21.5: f.line(a, b)
f.stars((14, 16), (86, 84), (82, 14))
f = F['sun'] = Fig(); f.path(arc(50, 50, 17, 8, 22.5), True)
for k in range(8):
    a = math.radians(45 * k - 90); r2 = 42 if k % 2 == 0 else 35
    f.line((50 + 25 * math.cos(a), 50 + 25 * math.sin(a)), (50 + r2 * math.cos(a), 50 + r2 * math.sin(a)))
f = F['nova'] = Fig(); f.path(burst(50, 50, [43, 27] * 4, 11), True)
f = F['supernova'] = Fig(); f.path(burst(50, 50, [43, 30] * 6, 15), True); f.path(arc(50, 50, 6, 4, 45), True)
f = F['nebula'] = Fig()
blob = []
for k in range(16):
    t = 2 * math.pi * k / 16; r = 30 + 6 * math.sin(3 * t + 1) + 4 * math.sin(5 * t)
    blob.append((50 + 1.3 * r * math.cos(t), 50 + .95 * r * math.sin(t)))
f.path(blob, True); f.path(arc(40, 46, 13, 4, 150, 200)); f.path(arc(62, 54, 12, 4, -30, 200)); f.stars((50, 50), (30, 60), (72, 40), (56, 34), (44, 66))
f = F['galaxy'] = Fig()
def arm(th0):
    """One arm of the galaxy, winding out from the middle; th0: the way it sets off (degrees)."""
    out = []
    for k in range(16):
        r = 3 + 2.7 * k; t = math.radians(th0 + 31 * k); x, y = r * math.cos(t), r * math.sin(t) * .62
        c, s_ = math.cos(math.radians(-22)), math.sin(math.radians(-22)); out.append((50 + x * c - y * s_, 50 + x * s_ + y * c))
    return out
a1, a2 = arm(0), arm(180); f.path(a1); f.path(a2); f.line(a1[0], a2[0]); f.stars((14, 14), (88, 90), (86, 16), (12, 84))
f = F['universe'] = Fig(); lem = []
for k in range(24):
    t = 2 * math.pi * k / 24 + math.pi / 2; dn = 1 + math.sin(t) ** 2
    lem.append((50 + 44 * math.cos(t) / dn, 50 + 44 * 1.5 * math.sin(t) * math.cos(t) / dn))
f.path(lem, True)
for (x, y, r) in ((50, 16, 7), (50, 84, 7), (14, 18, 5), (86, 82, 5)): f.line((x - r, y), (x + r, y)); f.line((x, y - r), (x, y + r))
f.stars((86, 20), (14, 80))
ORDER = ['spark', 'stargazer', 'shooting', 'comet', 'moon', 'elite', 'planet', 'sun', 'nova', 'supernova', 'nebula', 'galaxy', 'universe']
# a number with one decimal at most
def r1(v): return f'{v:.1f}'.rstrip('0').rstrip('.')
# a star with five points, R out and r in
def star5(cx, cy, R, r, start=-90): return 'M' + 'L'.join(f'{r1(x)} {r1(y)}' for x, y in burst(cx, cy, [R] * 5, r, start)) + 'z'
# burst(), as path text
def burstp(cx, cy, radii, inner): return 'M' + 'L'.join(f'{r1(x)} {r1(y)}' for x, y in burst(cx, cy, radii, inner)) + 'z'
# glyphs: class f = filled, s = a line
G = {
 'spark': '<path class="f" d="M12 4Q13.1 10.9 20 12Q13.1 13.1 12 20Q10.9 13.1 4 12Q10.9 10.9 12 4z"/>',
 'stargazer': '<path class="f" d="M5.6 12.6 15.4 6.4 17.6 9.9 7 15z"/><path class="s" d="M10.8 13.2 8.4 19.2M11.4 13 11.6 19.6M12 12.8 15 19M4.2 14.6 5.9 13.5"/><path class="f" d="M19 3.4Q19.3 5.2 21.1 5.5Q19.3 5.8 19 7.6Q18.7 5.8 16.9 5.5Q18.7 5.2 19 3.4z"/>',
 'shooting': f'<path class="f" d="{star5(14.6, 9.4, 5.6, 2.3)}"/><path class="s" d="M10 13.2 4.6 18.6M8 10 4 13.6M13.6 15.4 9.4 19.8"/>',
 'comet': '<path class="f" d="M12.4 5.8 3.2 20.8 18.6 11.4z" opacity=".5"/><circle class="f" cx="15.7" cy="8.3" r="3.7"/>',
 'moon': '<path class="f" d="M14.6 4.2A8 8 0 1 0 19.8 15.6 6.6 6.6 0 0 1 14.6 4.2z"/>',
 'elite': '<path class="f" d="M3 8.6h18v2.2h-1.2v2.4h-1.2v1.2h-4.8v-1.2h-1.2v-2.4h-1.2v2.4h-1.2v1.2H5.4v-1.2H4.2v-2.4H3z"/>',
 'planet': '<circle class="f" cx="12" cy="12" r="4.9"/><path class="s" d="M7.3 13.6C4.4 15 2.9 16.4 3.4 17.3c.7 1.3 5.4.1 10.4-2.7S22.1 8.2 21.4 6.9c-.4-.8-2.3-.6-4.8.2"/>',
 'sun': '<circle class="f" cx="12" cy="12" r="4.2"/><path class="s" d="M12 3.2v2.4M12 18.4v2.4M3.2 12h2.4M18.4 12h2.4M5.8 5.8l1.7 1.7M16.5 16.5l1.7 1.7M5.8 18.2l1.7-1.7M16.5 7.5l1.7-1.7"/>',
 'nova': f'<path class="f" d="{burstp(12, 12, [9, 5.4] * 4, 2.3)}"/>',
 'supernova': f'<path class="f" d="{burstp(12, 12, [6.6, 4.6] * 4, 2.4)}"/><path class="s" d="M12 2.4v1.6M12 20v1.6M2.4 12H4M20 12h1.6M5.2 5.2l1.1 1.1M17.7 17.7l1.1 1.1M5.2 18.8l1.1-1.1M17.7 6.3l1.1-1.1"/>',
 'nebula': '<path class="f" d="M7.6 17.2a3.9 3.9 0 0 1-.9-7.7 4.6 4.6 0 0 1 8.7-1.3 4 4 0 0 1 1.5 7.8 3.2 3.2 0 0 1-2.5 1.2z"/><path class="c" d="M11.9 9Q12.4 12 15.4 12.5Q12.4 13 11.9 16Q11.4 13 8.4 12.5Q11.4 12 11.9 9z"/><circle class="f" cx="18.6" cy="5.6" r="1"/><circle class="f" cx="5.2" cy="19.4" r=".9"/><circle class="f" cx="19.6" cy="18.6" r=".7"/>',
 'galaxy': '<circle class="f" cx="12" cy="12" r="2.1"/><path class="s" d="M12 8.2c3.4-1.4 6.8.6 7 4.2.1 2.6-1.5 4.6-3.6 5.4M12 15.8c-3.4 1.4-6.8-.6-7-4.2-.1-2.6 1.5-4.6 3.6-5.4"/>',
 'universe': '<path class="s" d="M12 12c-1.6-2.2-3.2-3.6-5-3.6a3.6 3.6 0 0 0 0 7.2c1.8 0 3.4-1.4 5-3.6s3.2-3.6 5-3.6a3.6 3.6 0 0 1 0 7.2c-1.8 0-3.4-1.4-5-3.6z" style="stroke-width:2"/><circle class="f" cx="12" cy="5" r="1"/><circle class="f" cx="12" cy="19" r="1"/>',
}
def scallop(n=14, r=10.3):
    """The badge's edge: n round bumps on a circle of radius r, as path text."""
    ps = [(12 + r * math.cos(2 * math.pi * k / n), 12 + r * math.sin(2 * math.pi * k / n)) for k in range(n)]
    ch = math.hypot(ps[1][0] - ps[0][0], ps[1][1] - ps[0][1]); rr = ch / 2 * 1.08
    return 'M' + f'{r1(ps[0][0])} {r1(ps[0][1])}' + ''.join(f'A{rr:.2f} {rr:.2f} 0 0 1 {r1(x)} {r1(y)}' for x, y in ps[1:] + ps[:1]) + 'z'
if __name__ == '__main__':
    if '--json' in sys.argv:
        print(json.dumps({'order': ORDER, 'figs': {k: {'p': [list(q) for q in F[k].p], 'l': F[k].l} for k in ORDER}, 'glyphs': G, 'scallop': scallop()}))
    else:
        print('const GLYPHS = {')
        for k in ORDER: print(f"  {k}:\n    '{G[k]}',")
        print('};')
        print(f"const SCALLOP =\n  '{scallop()}';")
        print('const FIGURES = {')
        for k in ORDER:
            print(f"  {k}: {{\n    p: '{' '.join(f'{x},{y}' for x, y in F[k].p)}',\n    l: '{' '.join(f'{a}-{b}' for a, b in F[k].l)}',\n  }},")
        print('};')
