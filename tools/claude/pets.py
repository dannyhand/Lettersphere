#!/usr/bin/env python3
"""Pictures of the pets: how they move, what they wear and what they ride, on one sheet to look at.

    python3 tools/claude/pets.py moves goat                    everything it does, a row each, moment by moment
    python3 tools/claude/pets.py moves goat --only faint,ride --frames 14
    python3 tools/claude/pets.py moves otter --only paws --at .2,.5,.85 --size 330    these moments of it, big
    python3 tools/claude/pets.py moves goat --only summit --blocks 1,2,3  on words one, two and three blocks wide
    python3 tools/claude/pets.py moves all --only ride --ride otter       everyone on the otter's ride
    python3 tools/claude/pets.py clothes all --items otter,skunk          their hat, glasses and scarf on every pet
    python3 tools/claude/pets.py clothes goat                  everything there is to wear, on the goat
    python3 tools/claude/pets.py parts goat                    each of its parts turned both ways: is there a gap?
    python3 tools/claude/pets.py items all                     every thing by itself, as the pet's page shows it
    python3 tools/claude/pets.py reach goat,otter              how far each move goes, and is it cut off on the pet's page?
    python3 tools/claude/pets.py shapes otter                  an emoji on a numbered grid, and its shapes one by one
    python3 tools/claude/pets.py clothes goat --theme contrast            in that theme's colours

The line under a pet is the top edge of the letter it stands on (--blocks draws the letters: its own, that and
the one in front of it, or one on each side too). The pictures say nothing about how smooth a move is: for
that, look at it in the game (pet debug mode has them all: 937 in the Player ID box).
`reach` also says how far what a trick puts on the ground goes, from the pet's middle: a block goes 58 each
way, or 46 where the pets are big. A trick that puts something wide there needs a `floor` in js/pet-tricks.js.
A new pet's shapes come first, before there's anything of it in the game: `shapes` takes any Noto Emoji's
name (node tools/pet-art.mjs shapes find goat), and needs what pet-art.mjs needs. The rest need what lib.py
needs.
"""
import argparse, asyncio, pathlib, subprocess
import lib

KINDS = ['hat', 'eyes', 'scarf']

# Fills the page with rows of pets: each row is { name, cells: [{ id, look, move, at, part, turn, item, blocks }] }.
# at: the moment of the move (0 to 1). part, turn: one part of it turned by so many degrees. item: a thing
# by itself, [kind, whose]. blocks: how many letters there are for it to stand on. big: how many letters wide a pet is.
SHEET = """async ({ rows, size, room, word, right, across, big }) => {
  const { Pet, itemSvg } = await import('/js/pet-show.js');
  const { MOVES } = await import('/js/pet-moves.js');
  const { ART } = await import('/js/pet-art.js');
  const sheet = document.createElement('div');
  sheet.id = 'sheet';
  sheet.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;background:var(--bg);color:var(--text);font:12px sans-serif;width:max-content';
  document.body.append(sheet);
  for (const { name, cells } of rows) {
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;align-items:center;border-bottom:1px solid #8885';
    const label = document.createElement('div');
    label.style.cssText = 'width:74px;padding:4px;overflow-wrap:anywhere';
    label.textContent = name;
    const boxes = document.createElement('div');
    boxes.style.cssText = `display:flex;flex-wrap:wrap;width:${Math.min(across, cells.length) * Math.ceil(size * room + 1)}px`;
    row.append(label, boxes);
    for (const cell of cells) {
      const box = document.createElement('div');
      box.style.cssText = `position:relative;flex:none;box-sizing:border-box;width:${Math.ceil(size * room + 1)}px;height:${size * room}px;border-right:1px solid #8883;overflow:hidden`;
      boxes.append(box);
      if (cell.item) {
        const svg = itemSvg(...cell.item);
        svg.style.cssText = 'position:absolute;inset:8%;width:84%;height:84%';
        box.append(svg);
        continue;
      }
      const foot = ART[cell.id].foot / 128;
      const line = document.createElement('div'); // (the top edge of a letter)
      line.style.cssText = `position:absolute;left:0;right:0;top:${size * room * 0.8}px;border-top:1px solid #8888`;
      const pet = new Pet(cell.id, { word: () => word, ...cell.look });
      pet.el.style.cssText += `;position:absolute;width:${size}px;height:${size}px;left:${(size * (room - 1)) / 2}px;top:${size * room * 0.8 - size * foot}px`;
      pet.face(right);
      box.append(line);
      for (const at of [[], [0], [0, right ? 1 : -1], [-1, 0, 1]][cell.blocks || 0]) {
        const block = document.createElement('div');
        const w = size / big;
        block.style.cssText = `position:absolute;width:${w}px;height:${w}px;left:${(size * room - w) / 2 + at * w * 1.12}px;top:${size * room * 0.8 - w * 0.05}px;border-radius:22%;background:var(--cell-empty);box-shadow:var(--shadow-sm)`;
        box.append(block);
      }
      box.append(pet.el);
      if (cell.part)
        for (const el of pet.svg.querySelectorAll(`.p-${cell.part}`)) { el.style.transform = `rotate(${cell.turn}deg)`; el.style.opacity = 1; }
      if (!cell.move) continue;
      const move = /^fidget/.test(cell.move) ? MOVES[cell.id].fidgets[cell.move.slice(6) - 1] : pet.find(cell.move);
      const ms = pet.run(move);
      clearTimeout(pet.over); // (or its props would go before the picture's taken)
      for (const a of pet.playing) { a.pause(); a.currentTime = ms * Math.min(cell.at, 0.9999); }
    }
    sheet.append(row);
  }
  const r = sheet.getBoundingClientRect();
  return [Math.ceil(r.width), Math.ceil(r.height)];
}"""

# How far each move of pet `id` goes from the pet's own square, in the drawing's units (the square is 128
# across), and how much room there is on its page, which has to be open: { room: { up, side }, moves:
# [{ name, up, left, right, front, back, floor }] }. front and back: how far what it puts on the ground goes from
# the pet's middle; floor: what js/pet-tricks.js says it needs. `rides`: whose rides to try.
REACH = """async ({ id, only, rides, word }) => {
  const { Pet, tricksOf, petFoot } = await import('/js/pet-show.js');
  const { TRICKS } = await import('/js/pet-tricks.js');
  const hero = document.querySelector('.pet-hero'), page = document.querySelector('.screen.active .page');
  const stage = hero.querySelector('.pet').getBoundingClientRect();
  const unit = 128 / stage.width;
  const top = page.getBoundingClientRect().top;
  const room = { up: Math.round((stage.top - top) * unit), side: Math.round(stage.left * unit) };
  const moves = [];
  /** The class of a part, or of a thing that was put there: 'p-head'. */
  const nameOf = (g) => g.getAttribute('class');
  const own = new Set([...new Pet(id, {}).svg.querySelectorAll('g[class]')].map(nameOf));
  const ground = 500 + petFoot(id) * 128;
  const wanted = [...tricksOf(id), 'heart', ...rides.map((from) => `ride ${from}`)].filter((m) => !only || only.includes(m.split(' ')[0]));
  for (const name of wanted) {
    const [move, from] = name.split(' ');
    const pet = new Pet(id, { word: () => word, tricks: 3, ride: from || id });
    pet.el.style.cssText += ';position:fixed;left:500px;top:500px;width:128px;height:128px';
    document.body.append(pet.el);
    const ms = pet.run(pet.find(move));
    clearTimeout(pet.over);
    // each shape, with the groups it's in: hidden with any of them
    const shapes = [...pet.svg.querySelectorAll('path, circle, ellipse, rect, text')].filter((e) => !e.closest('defs')).map((e) => {
      const groups = [];
      for (let g = e.parentElement; g && g !== pet.svg; g = g.parentElement) if (/p-/.test(g.getAttribute('class') || '')) groups.push(g);
      return { e, groups };
    });
    const far = { up: 0, left: 0, right: 0, front: 0, back: 0 };
    for (let i = 0; i <= 60; i++) {
      for (const a of pet.playing) { a.pause(); a.currentTime = Math.min((ms * i) / 60, ms - 1); }
      const gone = new Map();
      /** Is this group see-through now? */
      const hidden = (g) => { if (!gone.has(g)) gone.set(g, getComputedStyle(g).opacity < 0.1); return gone.get(g); };
      for (const { e, groups } of shapes) {
        if (groups.some(hidden)) continue;
        const r = e.getBoundingClientRect();
        if (r.width < 0.5) continue;
        far.up = Math.max(far.up, 500 - r.top);
        far.left = Math.max(far.left, 500 - r.left);
        far.right = Math.max(far.right, r.right - 628);
        // what isn't the pet's own, and stands on the ground
        if (groups.some((g) => own.has(nameOf(g)) && nameOf(g) !== 'p-all') || r.bottom < ground - 5 || r.top > ground + 1) continue;
        far.front = Math.max(far.front, 564 - r.left);
        far.back = Math.max(far.back, r.right - 564);
      }
    }
    pet.stop();
    pet.el.remove();
    const { floor } = TRICKS[id].find((t) => t.name === name) || {};
    moves.push({ name, floor, ...Object.fromEntries(Object.entries(far).map(([k, v]) => [k, Math.round(v)])) });
  }
  return { room, moves };
}"""

# What pets there are, and what each can do: { id: [names of its moves] }
KNOWN = """async () => {
  const { tricksOf } = await import('/js/pet-show.js');
  const { MOVES } = await import('/js/pet-moves.js');
  const { ART } = await import('/js/pet-art.js');
  return Object.fromEntries(Object.keys(MOVES).map((id) => [id, {
    moves: [...MOVES[id].fidgets.map((_, i) => `fidget${i + 1}`), ...tricksOf(id)],
    parts: [...new Set([...ART[id].svg.matchAll(/class="p-(\\w+)"/g)].map((m) => m[1]))],
  }]));
}"""


def look(whose):
    """All that one pet earns, as what a pet has on (with all its tricks learned)."""
    return {**{kind: whose for kind in KINDS}, 'tricks': 3}


def rows(a, known):
    """The rows of the sheet that was asked for."""
    ids = list(known) if a.pets == 'all' else a.pets.split(',')
    items = list(known) if a.items == 'all' else a.items.split(',')
    for name in [*ids, *items, a.ride or ids[0], a.wear or ids[0]]:
        if name not in known:
            raise SystemExit(f'There is no pet called {name}. There are: {" ".join(known)}')
    only = a.only.split(',') if a.only else None
    wear = look(a.wear) if a.wear else {'tricks': 3}
    if a.what == 'items':
        return [{'name': kind, 'cells': [{'item': [kind, whose]} for whose in ids]} for kind in [*KINDS, 'ride']]
    out = []
    for pet in ids:
        if a.what == 'moves':
            every = [*known[pet]['moves'], 'cheer', 'heart']
            for move in [m for m in only if m in every or m == 'ride'] if only else every:
                on = {**wear, 'ride': a.ride or pet}
                ats = [float(at) for at in a.at.split(',')] if a.at else [i / (a.frames - 1) for i in range(a.frames)]
                for blocks in [int(n) for n in a.blocks.split(',')]:
                    cells = [{'id': pet, 'look': on, 'move': move, 'at': at, 'blocks': blocks} for at in ats]
                    out.append({'name': f'{pet} {move}' + (f' on {blocks}' if blocks else ''), 'cells': cells})
        elif a.what == 'clothes':
            for kind in only or KINDS:
                out.append({'name': f'{pet} {kind}', 'cells': [{'id': pet, 'look': {kind: whose}} for whose in items]})
        elif a.what == 'parts':
            parts = [p for p in known[pet]['parts'] if p not in ('all', 'heart') and (not only or p in only)]
            for turn in (-a.turn, a.turn):
                out.append({'name': f'{pet} {turn}°', 'cells': [{'id': pet, 'part': p, 'turn': turn} for p in parts]})
            print(pet, 'parts:', ' '.join(parts))
    return out


async def shapes(a):
    """A picture of the page that pet-art.mjs makes of an emoji's shapes."""
    done = subprocess.run(['node', lib.REPO / 'tools/pet-art.mjs', 'shapes', *a.pets.split(',')], capture_output=True, text=True)
    if done.returncode:
        raise SystemExit(done.stderr)
    print(done.stdout)
    async with lib.browser(size=(1330, 700)) as (page, _):
        await page.goto('file://' + done.stdout.split()[-1])
        await page.screenshot(path=a.out, full_page=True)
    print(a.out)


async def reach(a):
    """How far the pets' moves go, and which of them would be cut off on the pet's own page."""
    async with lib.browser(size=(412, 883)) as (page, _):
        await lib.open_game(page, lib.save(a.theme, pets=lib.PETS), 'menu', 700)
        for pet in lib.PETS if a.pets == 'all' else a.pets.split(','):
            await page.evaluate("location.hash = '#/pets'")
            await lib.open_pet(page, pet)
            rides = [a.ride or pet] if a.ride != 'all' else lib.PETS
            got = await page.evaluate(REACH, dict(id=pet, only=a.only and a.only.split(','), rides=rides, word=a.word.upper()))
            up, side = got['room']['up'], got['room']['side']
            print(f'{pet}: room for {up} up and {side} to a side')
            for m in got['moves']:
                over = m['up'] - up, max(m['left'], m['right']) - side
                cut = ', '.join(f'{n} {way}' for n, way in zip(over, ('at the top', 'at the side')) if n > 0)
                ground = f"   on the ground: {m['front']} in front, {m['back']} behind" if m['front'] or m['back'] else ''
                floor = f" (floor: {m['floor']})" if m.get('floor') else ''
                print(f"  {'✗' if cut else ' '} {m['name']:16} up {m['up']:4}  left {m['left']:4}  right {m['right']:4}{ground}{floor}" + (f'   cut off: {cut}' if cut else ''))


async def main(a):
    """Open the game, put the sheet over it and take its picture."""
    if a.what in ('shapes', 'reach'):
        return await (shapes if a.what == 'shapes' else reach)(a)
    async with lib.browser(a.engine, size=(1280, 900)) as (page, problems):
        await lib.open_game(page, lib.save(a.theme), 'menu', 700)
        known = await page.evaluate(KNOWN)
        # (three letters side by side, and a little more)
        room = a.room or (1.7 if a.blocks == '0' else 3.4 / a.big)
        want = dict(rows=rows(a, known), size=a.size, room=room, word=a.word.upper(), right=a.right, across=a.across, big=a.big)
        w, h = await page.evaluate(SHEET, want)
        await page.set_viewport_size(dict(width=w, height=h))
        await page.wait_for_timeout(300)
        out = pathlib.Path(a.out)
        out.parent.mkdir(parents=True, exist_ok=True)
        await page.screenshot(path=str(out), clip=dict(x=0, y=0, width=w, height=h))
        print(out, f'{w}x{h}')
        for problem in problems:
            print('problem:', problem)


p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument('what', choices=['moves', 'clothes', 'parts', 'items', 'reach', 'shapes'])
p.add_argument('pets', help="ids, with commas between, or all (shapes: emojis' names)")
p.add_argument('--only', help='only these moves (fidget1, a trick, ride, cheer), kinds of clothes, or parts')
p.add_argument('--items', default='all', help="clothes: only these pets' things")
p.add_argument('--ride', help="moves: on this pet's ride (else its own; reach can have all)")
p.add_argument('--wear', help='moves: with all that this pet earns on')
p.add_argument('--frames', type=int, default=10, help='moves: how many moments of each')
p.add_argument('--at', help='moves: these moments instead, from 0 to 1, with commas between')
p.add_argument('--blocks', default='0', help='moves: on so many letters (1, 2 or 3; 1,2,3 for a row of each)')
p.add_argument('--big', type=float, default=1.1, help='with --blocks: how many letters wide a pet is (1.1, or 1.4 where there is room)')
p.add_argument('--across', type=int, default=99, help='how many pictures side by side, before the next line')
p.add_argument('--turn', type=float, default=12, help='parts: how far they are turned, in degrees')
p.add_argument('--size', type=int, default=88, help='how big a pet is, in pixels')
p.add_argument('--room', type=float, help="a cell's size, in pets")
p.add_argument('--word', default='hello', help="the word that the parrot says and the goat eats")
p.add_argument('--right', action='store_true', help='facing right, as half of them do in the game')
p.add_argument('--theme', default='daylight')
p.add_argument('--engine', default='chromium', choices=['chromium', 'firefox', 'webkit'])
p.add_argument('--out', default='/tmp/lettersphere/pets.png')
if __name__ == '__main__':
    asyncio.run(main(p.parse_args()))
