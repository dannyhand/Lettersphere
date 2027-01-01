/*! Alleycat, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// An alley at night in the rain, in pixel art: fire escapes up brick walls,
// neon signs, washing on a line, a city beyond, and cats wherever a cat would
// sit. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and alleycat.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="alleycat.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, cat } from './alleycat.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = cat(240); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, cat, catWalking, kittenInBox, neonCatSign,
// sign, rooftops, fireEscape, washing, pawPrints.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(44), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="alleycat alleycat-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Alleycat: an alley in the rain at night, in pixel art: fire escapes up two
 * brick walls with neon signs on them, roofs and a city beyond, washing on a
 * line and a wet street, and cats wherever a cat would sit.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const p = Math.max(3, Math.round(M / (wide ? 128 : 103))); // one of its pixels
  const [GW, GH] = [Math.ceil(W / p), Math.ceil(H / p)];
  const grid = pixelGrid(GW, GH);
  const { fill, art } = grid;
  const side = Math.max(16, Math.floor(GW * 0.17)); // how wide the wall on each side is
  const ground = GH - (wide ? 15 : 14); // where the street starts
  // the night, the city far off, and the blocks behind the alley
  paintNight(
    r,
    grid,
    Math.round(GH * 0.62),
    wide ? [Math.round(GW * 0.66), Math.round(GH * 0.2)] : [Math.round(GW * 0.63), Math.round(GH * 0.115)],
    wide ? 11 : 8
  );
  paintTowers(r, grid, GH * 0.2, GH * 0.42, ground, '#221a3c', '#c08a7a', 0.05);
  const masts = paintTowers(r, grid, GH * 0.3, GH * 0.5, ground, '#191830', '#e8b85a', 0.09);
  const flats = paintFlats(
    r,
    grid,
    side - 4,
    GW - side + 4,
    GH * (wide ? 0.5 : 0.46),
    GH * (wide ? 0.7 : 0.66),
    ground
  );
  // the two walls, with a landing of the fire escape on every storey
  const storey = 33;
  const perches = [];
  const signs = [];
  const coolers = [];
  for (const right of [false, true]) {
    const x0 = right ? GW - side : 0;
    paintBricks(r, grid, x0, 0, side, ground, right);
    const pipe = right ? GW - 3 : 2;
    fill(pipe, 0, 1, ground, '#39415a');
    for (let y = 6; y < ground; y += 24) fill(pipe - 1, y, 3, 1, '#4a5370');
    const floors = [];
    for (let y = Math.round((right ? 0.62 : 0.2) * storey) + (wide ? 8 : 10); y < ground - 12; y += storey)
      floors.push(y);
    const kinds = ['lit', 'dark', 'cat', 'dark', 'plant', 'dark', 'lit'];
    floors.forEach((y, k) => {
      const kind = kinds[(k + (right ? 3 : 0)) % kinds.length];
      const windows = side > 30 ? 2 : 1;
      for (let i = 0; i < windows; i++) {
        const x =
          windows > 1
            ? x0 + Math.round((side * (i + 0.5)) / 2) - 4 + (right ? 2 : -2)
            : x0 + Math.round(side / 2) - 4;
        paintWindow(grid, x, y - 16, i ? (kind === 'dark' ? 'lit' : 'dark') : kind);
      }
      const x = right ? x0 - 7 : 0;
      paintLanding(
        grid,
        x,
        y,
        side + 7,
        right ? GW - 10 - (k % 2) * 5 : 5 + (k % 2) * 5,
        floors[k + 1] ?? (k === floors.length - 1 ? ground : 0)
      );
      perches.push({ x: right ? x0 - 7 : side + 7 - 18, y, flip: !right });
      // under it: a sign on one storey, an air conditioner on some
      if (k === 0)
        signs.push({ x: right ? x0 - 10 : side + 1, y: y + 5, c: right ? '#3fe0d0' : '#ff4f9a', right });
      else if (r() < 0.55 && y + 20 < ground) {
        const ax = right ? x0 - 12 : side;
        paintCooler(grid, ax, y + 9);
        coolers.push([right ? ax + 9 : ax + 2, y + 19]);
        if (r() < 0.5) perches.push({ x: right ? ax - 3 : ax - 3, y: y + 9, flip: !right });
      }
    });
  }
  paintStreet(
    r,
    grid,
    ground,
    signs.map((s) => [s.x + 4, s.c])
  );
  // the lamp in the street, and what's been left there
  const lamp = Math.round(GW * (wide ? 0.6 : 0.33));
  fill(lamp, ground - 46, 1, 47, '#39415a');
  fill(lamp - 1, ground - 4, 3, 5, '#39415a');
  fill(lamp, ground - 47, 7, 1, '#4a5370');
  fill(lamp + 4, ground - 46, 5, 2, '#39415a');
  fill(lamp + 5, ground - 44, 3, 1, '#ffe2a0');
  art(BIG_BIN, BIG_BIN_COLOURS, 3, ground - 10);
  art(BIN, BIN_COLOURS, GW - 11, ground - 9);
  perches.push({ x: 7, y: ground - 10, flip: false });
  // lines across the alley: one with little lamps, one with washing, two bare
  /** Paint a line from row y1 at the left to y2 at the right, hanging `sag` lower between them. Gives the row it's at in column x. */
  const cable = (y1, y2, sag) => {
    /** The row it hangs in, in column x. */
    const row = (x) => Math.round(y1 + ((y2 - y1) * x) / GW + sag * 4 * (x / GW) * (1 - x / GW));
    for (let x = 0; x < GW; x++) {
      const [a, b] = [row(x), row(x + 1)];
      fill(x, Math.min(a, b), 1, Math.abs(a - b) + 1, '#05060b');
    }
    return row;
  };
  // (in a low window the top one hangs further down, or there's no room for the cat that walks on it)
  const high = Math.round(GH * (wide ? 0.13 : 0.085));
  const lower = Math.max(0, 15 - high);
  const [top, sag] = [high + lower, Math.round(GH * (wide ? 0.06 : 0.032))];
  cable(top, top, sag);
  cable(GH * 0.3, GH * 0.24, GH * 0.05);
  const bulbs = [];
  const string = cable(GH * (wide ? 0.24 : 0.16) + lower, GH * (wide ? 0.2 : 0.19) + lower, GH * 0.07);
  for (let x = side + 4; x < GW - side - 3; x += 7) {
    const y = string(x);
    fill(x - 1, y + 1, 3, 4, '#ffb45a', 0.16);
    fill(x, y + 1, 1, 1, '#2b3146');
    fill(x, y + 2, 1, 2, '#ffd890');
    bulbs.push([x, y + 2]);
  }
  const line = cable(GH * (wide ? 0.4 : 0.36), GH * (wide ? 0.42 : 0.345), GH * 0.045);
  // cats: on the landings, the roofs, an air conditioner and the big bin
  for (const [x1, y, n] of flats.roofs)
    if (y < ground - 20) perches.push({ x: x1 + Math.floor(r() * (n - 18)), y, flip: r() < 0.5 });
  // (the free ones: below the top of the window, and clear of the lamp and the signs)
  const free = perches.filter(
    /** Whether a cat on this perch would be in plain sight. */
    (q) =>
      q.y > 21 + GH * 0.03 &&
      // (the lamp's head is ten dots wide and four high)
      (q.x > lamp + 9 || q.x + 20 < lamp || q.y < ground - 47 || q.y - 15 > ground - 43) &&
      !signs.some((s) => q.y > s.y && q.y - 19 < s.y + 23 && Math.abs(q.x + 9 - s.x - 4) < 15)
  );
  const cats = [];
  while (cats.length < (wide ? 7 : 6) && free.length) {
    const q = free.splice(Math.floor(r() * free.length), 1)[0];
    if (cats.some((c) => Math.abs(c.x - q.x) < 24 && Math.abs(c.y - q.y) < 26)) continue;
    const pose = ['sit', 'loaf', 'sit', 'sleep', 'sit', 'loaf'][cats.length % 6];
    cats.push({
      x: q.flip ? q.x - 2 : q.x,
      y: q.y,
      flip: q.flip,
      pose,
      coat: CAT_COATS[cats.length % CAT_COATS.length],
    });
  }
  for (const c of cats)
    art(stillCat(c.pose), catColours(c.coat), c.x, c.y - CAT_POSES[c.pose].length, c.flip);
  const box = [GW - 30, ground - 12]; // (where the box with the kitten is)
  art(BOX, BOX_COLOURS, box[0], box[1] + 7);
  for (const s of signs) fill(s.x, s.y, 9, 23, '#0b0d15');
  // (the windows that light up in the win: those that nothing has been painted over)
  const windows = flats.windows.filter(
    ([wx, wy]) => grid.at(wx, wy) === '#1f2740' && grid.at(wx + 2, wy + 3) === '#0c0f1a'
  );
  layout.alley = { p, bulbs, windows, middle: GW / 2 };
  let h = screen(`<g style="shape-rendering:crispEdges">${grid.paths(p)}</g>`);
  /**
   * A block of light by itself, in pixels of the grid: `across` x `down` of them from (x, y). more:
   * the CSS variables that its class asks for.
   */
  const block = (cls, x, y, across, down, more, inner = '') =>
    el(
      cls,
      {
        left: `${x * p}px`,
        top: `${y * p}px`,
        width: `${across * p}px`,
        height: `${down * p}px`,
        ...more,
      },
      inner
    );
  // the lamp's light, and the signs' on the walls
  h += block('', lamp - 12, ground - 44, 37, 48, {
    background: 'linear-gradient(rgba(255, 214, 140, 0.26), rgba(255, 214, 140, 0.03))',
    'clip-path': 'polygon(46% 0, 54% 0, 100% 100%, 0 100%)',
  });
  for (const s of signs)
    h += block('', s.x - 17, s.y - 14, 43, 51, {
      background: `radial-gradient(closest-side, ${s.c}52, ${s.c}1c 55%, transparent)`,
    });
  // (where the lights come on in the win)
  h += el('alleycat-full alleycat-lights', {});
  // rain far off, seen between the walls
  h += block(
    'alleycat-pan',
    side,
    0,
    GW - side * 2,
    ground,
    { '--px': '0px', '--py': `${44 * p}px`, '--d': '1.3s' },
    pixelRain(r, 'bxAlleyRainA', p, 26, 44, 13, 0.17)
  );
  // washing, moving in the wind (every other piece together), but none in front of a cat
  const washing = [[], []];
  for (let k = 0, x = side + 8 + Math.floor(r() * 6); x < GW - side - 10;) {
    const [rows, colours] = WASHING[k % WASHING.length];
    const n = rows[0].length;
    const y = line(x + (n >> 1)) + 1;
    const cat = cats.find((c) => x < c.x + 21 && x + n > c.x - 1 && y < c.y && y + 9 > c.y - 19);
    if (cat) {
      x = cat.x + 21;
      continue;
    }
    // (nor the lamp's head)
    if (x < lamp + 10 && x + n > lamp - 1 && y < ground - 43 && y + 10 > ground - 48) {
      x = lamp + 10;
      continue;
    }
    // (nor behind a sign)
    const sign = signs.find((s) => x < s.x + 10 && x + n > s.x - 1 && y < s.y + 23 && y + 10 > s.y);
    if (sign) {
      x = sign.x + 10;
      continue;
    }
    washing[k++ % 2].push([rows, colours, x, y]);
    x += n + 3 + Math.floor(r() * 8);
  }
  for (const some of washing) {
    if (!some.length) continue;
    const [x, y] = [some[0][2], Math.min(...some.map(([, , , y1]) => y1))];
    const last = some[some.length - 1];
    h += block(
      'alleycat-cloth',
      x,
      y,
      last[2] + last[0][0].length - x,
      10,
      timing(r, 2.6, 4.4),
      `<svg width="100%" height="100%" style="shape-rendering:crispEdges">${some.map(([rows, colours, x1, y1]) => pixels(rows, colours, p, (x1 - x) * p, (y1 - y) * p)).join('')}</svg>`
    );
  }
  // red lights on masts, a television in somebody's window, a dripping air conditioner
  const red = masts
    .filter(([mx, my]) => mx > side + 2 && mx < GW - side - 2 && my > 2 && grid.at(mx, my + 1) === '#191830')
    .slice(0, 3);
  if (red.length)
    h += block('alleycat-beacon', ...red[0], 1, 1, {
      '--d': '2.4s',
      'box-shadow':
        red
          .slice(1)
          .map(([mx, my]) => `${(mx - red[0][0]) * p}px ${(my - red[0][1]) * p}px #ff4a4a`)
          .join() || 'none',
    });
  const tv = pick(
    r,
    windows.filter(([, y]) => y < ground - 30)
  );
  if (tv) h += block('alleycat-tv', ...tv, 3, 4, {});
  const drip = coolers[0];
  if (drip)
    h += block('alleycat-drip', ...drip, 1, 1, {
      '--d': '2.6s',
      '--fall': `${Math.min(24, ground - drip[1]) * p}px`,
    });
  // the signs: buzzing now and then
  signs.forEach((s) => {
    const sign = neonSign(s.right ? [NEON_FISH, NEON_BOWL, NEON_FISH] : [PAW, NEON_HEART, PAW]);
    h += el(
      'alleycat-neon',
      {
        left: `${s.x * p}px`,
        top: `${s.y * p}px`,
        width: `${9 * p}px`,
        height: `${23 * p}px`,
        '--d': `${fx(between(r, 5, 9))}s`,
        '--delay': `${fx(-r() * 5)}s`,
      },
      pixelArt(sign, { X: s.c }, p)
    );
  });
  // what moves of the cats
  for (const c of cats) h += alleyCat(r, c.pose, c.coat, p, c.x * p, c.y * p, c.flip);
  h += boxedKitten(r, CAT_COATS[3], p, box[0] * p, box[1] * p);
  // one walks along the top line, and a while later does it again
  h += el(
    'alleycat-stroll',
    {
      left: `${-24 * p}px`,
      top: `${(top - 13) * p}px`,
      '--far': `${(GW + 28) * p}px`,
      '--sag': `${sag * p}px`,
      '--d': '38s',
      '--delay': '-4s',
    },
    el('alleycat-dip', { '--d': '38s', '--delay': '-4s' }, walkingCat(CAT_COATS[2], p, 0, 0))
  );
  // and the rain in front of it all
  return (
    h +
    el(
      'alleycat-pan',
      { '--px': '0px', '--py': `${56 * p}px`, '--d': '0.7s' },
      pixelRain(r, 'bxAlleyRainB', p, 34, 56, 10, 0.3)
    )
  );
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. Lights come on in
 * the windows all over the city, a great neon cat lights up with fish and
 * hearts flying from it, and paw prints trot across.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.alleycat-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 3);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.alleycat-lights'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'alleycat-win';
    layer.innerHTML = own(lot, scene.dataset.n);
    (places[i] ? scene.querySelector(places[i]) : scene).append(layer);
    onTheBeat(layer.getAnimations({ subtree: true }));
    return layer;
  });
  setTimeout(() => {
    // (over: the pieces come off, and the scene can play its win again)
    layers.forEach((layer) => layer.remove());
    delete scene.dataset.win;
  }, WIN_MS + 100);
  return true;
}

const WIN_MS = 4000;

/** Does the device, or the page, ask for less motion? */
const still = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches || !!document.querySelector('.reduce-motion');

/** Speed the scene's own animations up to `peak` times as fast, and back to normal, in small steps over the win. */
function hurry(animations, peak) {
  const ease = (x) => x * x * (3 - 2 * x); // (gentle at both ends)
  /** At `t` of the way through, go at this much of the peak (0 to 1). */
  const at = (t, much) =>
    setTimeout(() => {
      for (const a of animations) a.updatePlaybackRate(1 + (peak - 1) * ease(much));
    }, t * WIN_MS);
  for (let i = 1; i <= 6; i++) {
    at(i / 24, i / 6); // up, over the first quarter
    at(0.7 + i / 20, 1 - i / 6); // down again, over the last 30%
  }
}

/**
 * Move when each piece of the win starts and ends to the nearest beat (an
 * eighth and a quarter of a second): pieces that start and stop at the same
 * moments are much less work for a phone.
 */
function onTheBeat(animations) {
  for (const { effect } of animations) {
    const { delay, duration, iterations } = effect.getComputedTiming();
    if (!Number.isFinite(duration * iterations)) continue; // (one that never ends)
    const start = Math.round(delay / 125) * 125;
    const end = Math.max(start + 250, Math.round((delay + duration * iterations) / 250) * 250);
    effect.updateTiming({ delay: start, duration: (end - start) / iterations });
  }
}

/**
 * Win: lights come on in the windows all over the city, from the middle
 * outwards; a great neon cat stutters and lights up, with fish and hearts
 * flying from it; and a cat's paw prints trot across.
 */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const { p, windows, bulbs, middle } = layout.alley;
  /** The windows on one side of the middle (-1: the left), in six steps: few things move at once, and none of them is big. */
  const homes = (way) =>
    litWave(
      windows
        .filter(([x]) => (x < middle ? -1 : 1) === way && r() < 0.7)
        .map(([x, y]) => [
          r() < 0.8 ? 'alleycat-home' : 'alleycat-home alleycat-home-pink',
          x * p,
          y * p,
          Math.round((Math.abs(x - middle) * p * 12) / W) / 6,
        ]),
      { secs: 1.1, o: 1, dur: 2.6 }
    );
  const string = litWave(
    bulbs.map(([x, y]) => ['alleycat-home alleycat-bulb', x * p, y * p, 0.3]),
    { secs: 1, o: 1, dur: 3 }
  );
  const lights = el('alleycat-full', { '--p': `${p}px` }, homes(-1) + homes(1) + string);
  let h = el('alleycat-neonflash', {});
  const q = Math.max(3, Math.round(M / 70)); // the neon cat's pixel
  const [sw, sh] = [25 * q, 16 * q];
  const [x, y] = [(W - sw) / 2, H * 0.24 - sh / 2];
  h += el('alleycat-catsign-glow', {
    left: `${fx(x - sw * 0.3)}px`,
    top: `${fx(y - sh * 0.4)}px`,
    width: `${fx(sw * 1.6)}px`,
    height: `${fx(sh * 1.8)}px`,
  });
  h += el(
    'alleycat-catsign',
    { left: `${fx(x)}px`, top: `${fx(y)}px`, width: `${sw}px`, height: `${sh}px` },
    neonCat(q)
  );
  // out of it, once it's lit
  for (let i = 0; i < 14; i++) {
    const a = r() * Math.PI * 2;
    const way = between(r, M * 0.16, M * 0.46);
    const treat = i % 2 === 0;
    const size = treat ? 5 * Math.max(2, Math.round(q * 0.7)) : q;
    h += el(
      'alleycat-spark',
      {
        left: `${fx(W / 2 + Math.cos(a) * sw * 0.3 - size / 2)}px`,
        top: `${fx(y + sh / 2 + Math.sin(a) * sh * 0.3 - size / 2)}px`,
        width: `${size}px`,
        height: `${size}px`,
        ...(treat ? {} : { background: ['#ff4f9a', '#3fe0d0', '#ffd84a', '#fff'][(i >> 1) % 4] }),
        '--x': `${fx(Math.cos(a) * way)}px`,
        '--y': `${fx(Math.sin(a) * way * 0.7)}px`,
        '--t': `${fx(0.55 + r() * 0.6)}s`,
        '--d': treat ? '1.5s' : '0.9s',
      },
      treat ? pixelArt(TREATS[(i >> 1) % 2], { X: (i >> 1) % 2 ? '#ff6fae' : '#5ae8da' }, size / 5) : ''
    );
  }
  // paw prints: a cat trotting across, left paw, right paw
  const pp = Math.max(3, Math.round(M / 110));
  const y0 = H * between(r, 0.62, 0.8);
  const steps = 12;
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    h += el(
      'alleycat-paw',
      {
        left: `${fx(W * (-0.04 + t * 1.08))}px`,
        top: `${fx(y0 - Math.sin(t * Math.PI) * H * 0.12 + (i % 2 ? pp * 3 : -pp * 3))}px`,
        width: `${5 * pp}px`,
        height: `${5 * pp}px`,
        '--t': `${fx(0.3 + t * 1.6)}s`,
      },
      `<svg width="100%" height="100%" style="shape-rendering:crispEdges;transform:rotate(90deg)">${pixels(PAW, { X: '#ff8fc0' }, pp)}</svg>`
    );
  }
  return [lights, h];
}

// ---------------- one thing at a time ----------------

/** How big one pixel is when `n` of them have to fit in `size` px: a whole number of px, so that they're all the same. */
const pixel = (size, n) => Math.max(1, Math.floor(size / n));

/** A cat, `size` px across. pose: 'sit' (its tail swishing), 'loaf' or 'sleep'. coat: 0 ginger, 1 grey, 2 black, 3 white, 4 black and white, 5 brown, 6 cream, 7 smoky blue. */
export function cat(size, pose = 'sit', coat = 0) {
  const p = pixel(size, 23);
  const rows = stillCat(pose);
  const left = Math.round((size - 20 * p) / 2 + (pose === 'sit' ? p : 0));
  const high = rows.length * p;
  return box(
    size,
    size,
    alleyCat(
      seeded(coat + 5),
      pose,
      CAT_COATS[coat],
      p,
      left,
      Math.round((size + high) / 2),
      false,
      pixelArt(rows, catColours(CAT_COATS[coat]), p)
    )
  );
}

/** A cat walking on the spot, `size` px across. */
export function catWalking(size, coat = 1) {
  const p = pixel(size, 26);
  return box(
    size,
    size,
    walkingCat(CAT_COATS[coat], p, Math.round((size - 24 * p) / 2), Math.round((size - 14 * p) / 2))
  );
}

/** A kitten in a cardboard box, `size` px across: it looks out, ducks, and looks out again. */
export function kittenInBox(size, coat = 3) {
  const p = pixel(size, 20);
  const [left, top] = [Math.round((size - 17 * p) / 2), Math.round((size - 15 * p) / 2)];
  return box(
    size,
    size,
    boxedKitten(seeded(2), CAT_COATS[coat], p, left, top) +
      el(
        '',
        { left: `${left}px`, top: `${top + 7 * p}px`, width: `${17 * p}px`, height: `${8 * p}px` },
        pixelArt(BOX, BOX_COLOURS, p)
      )
  );
}

/** The neon cat from the win, `size` px across, buzzing now and then. */
export function neonCatSign(size) {
  const q = pixel(size, 27);
  const [w, h] = [25 * q, 16 * q];
  const [left, top] = [Math.round((size - w) / 2), Math.round((size - h) / 2)];
  return box(
    size,
    size,
    el('', {
      inset: '0',
      background: 'radial-gradient(closest-side, rgba(255, 79, 154, 0.4), transparent)',
    }) +
      el(
        'alleycat-neon',
        { left: `${left}px`, top: `${top}px`, width: `${w}px`, height: `${h}px`, '--d': '6s' },
        neonCat(q)
      )
  );
}

/** A neon sign of three pictures, `size` px high, buzzing now and then. kind: 'paws' or 'fish'. */
export function sign(size, kind = 'paws') {
  const p = pixel(size, 26);
  const [c, icons] =
    kind === 'fish' ? ['#3fe0d0', [NEON_FISH, NEON_BOWL, NEON_FISH]] : ['#ff4f9a', [PAW, NEON_HEART, PAW]];
  const place = {
    left: `${Math.round((size - 9 * p) / 2)}px`,
    top: `${Math.round((size - 23 * p) / 2)}px`,
    width: `${9 * p}px`,
    height: `${23 * p}px`,
  };
  return box(
    size,
    size,
    el('', { inset: '0', background: `radial-gradient(closest-side, ${c}55, transparent)` }) +
      el('', { ...place, background: '#0b0d15' }) +
      el('alleycat-neon', { ...place, '--d': '7s', '--delay': '-2s' }, pixelArt(neonSign(icons), { X: c }, p))
  );
}

/** Blocks of flats by night with the moon over them, filling a box of `w` x `h` px. Another `seed` builds another town. */
export function rooftops(w, h, seed = 6) {
  const r = seeded(seed);
  const p = Math.max(2, Math.round(Math.min(w, h) / 80));
  const [GW, GH] = [Math.ceil(w / p), Math.ceil(h / p)];
  const grid = pixelGrid(GW, GH);
  paintNight(r, grid, Math.round(GH * 0.8), [Math.round(GW * 0.74), Math.round(GH * 0.24)], 9);
  paintTowers(r, grid, GH * 0.32, GH * 0.6, GH, '#221a3c', '#c08a7a', 0.05);
  const masts = paintTowers(r, grid, GH * 0.42, GH * 0.68, GH, '#191830', '#e8b85a', 0.09);
  const { roofs, windows } = paintFlats(r, grid, -4, GW + 4, GH * 0.62, GH * 0.8, GH);
  let out = '';
  // a cat on one of the roofs, a red light on a mast, and somebody watching television
  const roof = roofs.find(([x, , n]) => x > 2 && x + n < GW - 2);
  if (roof) {
    const [x, y] = [roof[0] + ((roof[2] - 18) >> 1), roof[1]];
    grid.art(stillCat('sit'), catColours(CAT_COATS[0]), x, y - 19);
    out += alleyCat(r, 'sit', CAT_COATS[0], p, x * p, y * p);
  }
  /**
   * One block of light, `across` x `down` of the grid's pixels, from (x, y). more: the CSS
   * variables that its class asks for.
   */
  const block = (cls, x, y, across, down, more = {}) =>
    el(cls, {
      left: `${x * p}px`,
      top: `${y * p}px`,
      width: `${across * p}px`,
      height: `${down * p}px`,
      ...more,
    });
  const mast = masts.find(([x, y]) => grid.at(x, y + 1) === '#191830');
  if (mast) out += block('alleycat-beacon', ...mast, 1, 1, { '--d': '2.4s' });
  const tv = windows.filter(([x, y]) => x > 4 && x < GW - 6 && y < GH - 8)[7];
  if (tv) out += block('alleycat-tv', ...tv, 3, 4);
  return box(
    w,
    h,
    screen(`<g style="shape-rendering:crispEdges">${grid.paths(p)}</g>`) + out,
    'alleycat-cut'
  );
}

/** A fire escape up a brick wall in the rain, with cats on it, filling a box of `w` x `h` px. */
export function fireEscape(w, h, seed = 3) {
  const r = seeded(seed);
  const p = Math.max(2, Math.round(Math.min(w, h) / 70));
  const [GW, GH] = [Math.ceil(w / p), Math.ceil(h / p)];
  const grid = pixelGrid(GW, GH);
  paintBricks(r, grid, 0, 0, GW, GH, true);
  let out = '';
  const kinds = ['lit', 'dark', 'cat', 'plant', 'dark'];
  let sat = 0;
  for (let k = 0, y = Math.round(GH * 0.36); y < GH + 12; k++, y += 34) {
    for (let x = 9, i = 0; x < GW - 6; x += 20, i++)
      paintWindow(grid, x, y - 16, kinds[(i * 2 + k * 3) % kinds.length]);
    paintLanding(grid, 4, y, GW - 8, k % 2 ? GW - 16 : 12, y + 34);
    for (let x = k % 2 ? 24 : 40; x < GW - 26 && y < GH; x += 44) {
      const pose = ['sit', 'loaf', 'sleep'][sat % 3];
      const coat = CAT_COATS[(sat * 3 + 1) % CAT_COATS.length];
      grid.art(stillCat(pose), catColours(coat), x, y - CAT_POSES[pose].length, sat % 2 > 0);
      out += alleyCat(r, pose, coat, p, x * p, y * p, sat % 2 > 0);
      sat++;
    }
  }
  return box(
    w,
    h,
    screen(`<g style="shape-rendering:crispEdges">${grid.paths(p)}</g>`) +
      out +
      el(
        'alleycat-pan',
        { '--px': '0px', '--py': `${56 * p}px`, '--d': '0.8s' },
        pixelRain(r, 'bxAlleyRainC', p, 34, 56, 9, 0.3)
      ),
    'alleycat-cut'
  );
}

/** Washing on a line, moving in the wind, `w` x `h` px. */
export function washing(w, h) {
  const r = seeded(4);
  const p = Math.max(2, Math.round(Math.min(w / 74, h / 24)));
  const [GW, GH] = [Math.ceil(w / p), Math.ceil(h / p)];
  const top = Math.round(GH * 0.3);
  /** The row the line hangs in, in column x. */
  const row = (x) => Math.round(top + (x / GW) * (1 - x / GW) * GH * 0.36);
  const grid = pixelGrid(GW, GH);
  for (let x = 0; x < GW; x++)
    grid.fill(x, Math.min(row(x), row(x + 1)), 1, Math.abs(row(x) - row(x + 1)) + 1, '#4a5370');
  let out = '';
  for (let k = 0, x = 3; ; k++) {
    const [rows, colours] = WASHING[k % WASHING.length];
    const n = rows[0].length;
    if (x + n > GW - 2) break;
    out += el(
      'alleycat-cloth',
      {
        left: `${x * p}px`,
        top: `${(row(x + (n >> 1)) + 1) * p}px`,
        width: `${n * p}px`,
        height: `${rows.length * p}px`,
        ...timing(r, 2, 3.4),
      },
      pixelArt(rows, colours, p)
    );
    x += n + 4 + Math.floor(r() * 4);
  }
  return box(
    w,
    h,
    screen(`<g style="shape-rendering:crispEdges">${grid.paths(p)}</g>`) + out,
    'alleycat-cut'
  );
}

/** A trail of paw prints, coming and going, filling a box of `w` x `h` px. */
export function pawPrints(w, h) {
  const p = Math.max(2, Math.round(Math.min(w, h) / 48));
  const steps = Math.max(5, Math.round(w / (7 * p)));
  let out = '';
  for (let i = 0; i < steps; i++) {
    const t = (i + 0.5) / steps;
    out += el(
      'alleycat-print',
      {
        left: `${Math.round(w * t - 2.5 * p)}px`,
        top: `${Math.round(h * (0.62 - Math.sin(t * Math.PI) * 0.2) + (i % 2 ? 3.5 : -3.5) * p - 2.5 * p)}px`,
        width: `${5 * p}px`,
        height: `${5 * p}px`,
        '--delay': `${fx(t * 3 - 5)}s`,
      },
      `<svg width="100%" height="100%" style="shape-rendering:crispEdges;transform:rotate(90deg)">${pixels(PAW, { X: '#ff8fc0' }, p)}</svg>`
    );
  }
  return box(w, h, out, 'alleycat-cut');
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

/**
 * Pixel art: rows of characters drawn as p-sized squares from (x0, y0), one
 * colour per character (`colors`), runs merged into single rects. Other
 * characters are left empty.
 */
function pixels(rows, colors, p, x0 = 0, y0 = 0) {
  let out = '';
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      let n = 1;
      while (row[x + n] === ch) n++;
      if (colors[ch])
        out += `<rect x="${fx(x0 + x * p)}" y="${fx(y0 + y * p)}" width="${fx(n * p)}" height="${fx(p)}" style="fill:${colors[ch]}"/>`;
      x += n;
    }
  });
  return out;
}

// Pixel cats. O outline (a darker shade of the fur), B fur, S stripes, L light
// fur, P pink (ears, nose), E eye, W the eye's shine. Eyes are also drawn in their
// own layer so they can blink; the tail has two frames, so it swishes.
const CAT_SIT = [
  '..O.......O.......',
  '.OPO.....OPO......',
  '.OPBO...OBPO......',
  '.OBSBOOOBSBO......',
  'OBBBSBSBSBBBO.....',
  'OBBBBBSBBBBBO.....',
  'OBWEBBBBBWEBO.....',
  'OSEEBBBBBEESO.....',
  'OBBBLLPLLBBBO.....',
  '.OBBLLLLLBBO......',
  '..OBBLLLBBBOO.....',
  '..OBLLLBBBBSBO....',
  '.OBBLLLBBBBBSBO...',
  '.OBBLLLBBBSBBBO...',
  '.OBBLLLBBBBSSBBO..',
  '.OBBLLBBBBBBBBBO..',
  '.OBLOLBBBSBBBBBO..',
  '.OLLOLLOBBSBBBBO..',
  '..OOOOOOOOOOOOO...',
];

const CAT_TAILS = [
  [
    '....................',
    '.................OO.',
    '................OBBO',
    '................OBO.',
    '...............OBBO.',
    '..............OBBO..',
    '..............OOO...',
  ],
  [
    '....................',
    '....................',
    '..................O.',
    '.................OBO',
    '................OBO.',
    '..............OOBO..',
    '..............OOO...',
  ],
];

const CAT_LOAF = [
  '..O.......O.........',
  '.OPO.....OPO........',
  '.OPBO...OBPO........',
  '.OBSBOOOBSBOOOOOO...',
  'OBBBSBSBSBBBSBBSBOO.',
  'OBWEBBSBBWEBSBBSBBSO',
  'OBEEBBBBBEEBBSBBSBSO',
  'OBBBLLPLLBBBBBBBBBBO',
  '.OBBLLLLLBBBBBBBBBBO',
  '..OLLOLLOBBBBBBBBBBO',
  '..OOOOOOOOOOOOOOOOO.',
];

// asleep, curled up (eyes shut, so no eye layer)
const CAT_SLEEP = [
  '..O...O.............',
  '.OPO.OPO............',
  '.OBBOBBOOOOOOOO.....',
  'OBBBBBBBBBBBBBBOO...',
  'OBOOBOOBBBBBBBBBBO..',
  'OBBBPBBBBBBBBBBBBBO.',
  'OLLLLLLBBBBBBBBBBBO.',
  '.OLLLLOBBBBBBBBBBBO.',
  '..OOOOBBBBBBBBBBBO..',
  '...OBBBBBBBBBBBOOBO.',
  '....OOOOOOOOOOOBBO..',
  '..............OOO...',
];

// one walking: its body, and two frames of legs
const CAT_WALK = [
  '.OO...............O..O..',
  'OBBO..............OPOPO.',
  'OBO...............OBSBO.',
  'OSO..............OBBBWEO',
  'OBO..............OBBBEEP',
  'OSBOOOOOOOOOOOOOOBBBLLLO',
  '.OBBBBSBBSBBSBBSBBBLLLO.',
  '..OBBBSBBSBBSBBSBBBLOO..',
  '...OBBBBBBBBBBBBBBBBO...',
  '...OBBBBLLLLLLLBBBBBO...',
];

const CAT_LEGS = [
  [
    '..OBBOOBBOOOOOBBOOBBO...',
    '.OBBO..OBO...OBO..OBBO..',
    '.OLO...OLO...OLO...OLLO.',
    '.OOO...OOO...OOO...OOOO.',
  ],
  [
    '...OBBBBOOOOOOOOBBBO....',
    '....OBBO.......OBBO.....',
    '....OLLO.......OLLO.....',
    '....OOOO.......OOOO.....',
  ],
];

// a kitten's head, looking out of a box
const KITTEN = [
  '..O.....O..',
  '.OPO...OPO.',
  '.OBBOOOBBO.',
  'OBBSBSBSBBO',
  'OBWEBBBWEBO',
  'OBEEBBBEEBO',
  'OBBLLPLLBBO',
  '.OBLLLLLBO.',
];

const CAT_COATS = [
  { O: '#8a4416', B: '#e5893a', S: '#c56a26', L: '#f8e8d2', W: '#d8ff9a' }, // ginger
  { O: '#4b505c', B: '#959baa', S: '#767c8c', L: '#e0e4ea', W: '#ffe07a' }, // grey
  { O: '#5e5e78', B: '#26262f', S: '#26262f', L: '#3a3a48', W: '#c6ff5a' }, // black
  { O: '#7d7a72', B: '#ece8df', S: '#ece8df', L: '#ffffff', W: '#9fe8ff' }, // white
  { O: '#5e5e78', B: '#23232c', S: '#23232c', L: '#f0eee8', W: '#9fe8ff' }, // tuxedo
  { O: '#5a3a22', B: '#a87b52', S: '#80583a', L: '#e8d5bd', W: '#ffd84a' }, // brown tabby
  { O: '#6b5140', B: '#e6d3b3', S: '#c9ae8a', L: '#fff6e4', W: '#9fe8ff' }, // cream
  { O: '#36465f', B: '#6c83a6', S: '#54698a', L: '#c9d7ea', W: '#ffd84a' }, // smoky blue
];

// the win: a neon cat's head that flickers on (D: the dark board behind it), and paw prints
const NEON_CAT = [
  '....X...............X....',
  '....XX.............XX....',
  '....XDX...........XDX....',
  '....XDDX.........XDDX....',
  '....XDDDXXXXXXXXXDDDX....',
  '...XDDDDDDDDDDDDDDDDDX...',
  '...XDDDDDDDDDDDDDDDDDX...',
  '..XDDDDYYDDDDDDDYYDDDDX..',
  '..XDDDDYYDDDDDDDYYDDDDX..',
  '..XDDDDDDDDDDDDDDDDDDDX..',
  'WWXDDDDDDDDDPDDDDDDDDDXWW',
  '..XDDDDDDDDPDPDDDDDDDDX..',
  'WWWXDDDDPDDDDDDDPDDDDXWWW',
  '....XDDDDPPPPPPPDDDDX....',
  '.....XXDDDDDDDDDDDXX.....',
  '.......XXXXXXXXXXX.......',
];

const PAW = ['.X.X.', 'X...X', '.XXX.', 'XXXXX', '.XXX.'];

const ZED = ['XXX', '..X', '.X.', 'X..', 'XXX'];

/**
 * A picture made of big square pixels, `w` x `h` of them:
 *   fill(x, y, across, down, colour, strength)  paints a block; strength: how much it covers what's there (0 to 1)
 *   art(rows, colours, x, y, flip)              paints pixel art; flip: the other way round
 *   at(x, y)                                    the colour that's there
 *   paths(p)                                    all of it, p px to a pixel: one SVG path for each colour
 */
function pixelGrid(w, h) {
  const cells = new Array(w * h).fill('');
  /** Paint a block of `across` x `down` pixels, its top left corner at (x, y) (strength: see above). */
  const fill = (x, y, across, down, colour, strength = 1) => {
    for (let j = Math.max(y, 0); j < Math.min(y + down, h); j++)
      for (let i = Math.max(x, 0); i < Math.min(x + across, w); i++) {
        const k = j * w + i;
        cells[k] = strength < 1 ? mix(cells[k] || colour, colour, strength) : colour;
      }
  };
  /**
   * Paint a small picture, its top left corner at (x, y): `rows` of letters, each standing for one
   * of `colours` (any other is see-through). flip: the other way round.
   */
  const art = (rows, colours, x, y, flip = false) =>
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = colours[row[i]];
        if (c) fill(flip ? x + row.length - 1 - i : x + i, y + j, 1, 1, c);
      }
    });
  /** The whole of it as SVG. */
  const paths = (p) => {
    const drawn = new Map(); // colour -> its blocks, as path commands
    const done = new Uint8Array(w * h);
    for (let k = 0; k < w * h; k++) {
      const c = cells[k];
      if (!c || done[k]) continue;
      const [x, y] = [k % w, Math.floor(k / w)];
      // as far across as it goes in one colour, then as far down as all of that does
      let across = 1;
      while (x + across < w && cells[k + across] === c && !done[k + across]) across++;
      let down = 1;
      while (y + down < h) {
        const row = k + down * w;
        let same = 0;
        while (same < across && cells[row + same] === c && !done[row + same]) same++;
        if (same < across) break;
        down++;
      }
      for (let j = 0; j < down; j++) done.fill(1, k + j * w, k + j * w + across);
      drawn.set(c, `${drawn.get(c) ?? ''}M${x * p} ${y * p}h${across * p}v${down * p}h${-across * p}z`);
    }
    return [...drawn].map(([c, d]) => `<path d="${d}" style="fill:${c}"/>`).join('');
  };
  // (at: the colour of the pixel there)
  return { w, h, fill, art, at: (x, y) => cells[y * w + x], paths };
}

/**
 * Pixel art (`rows` of letters, each standing for one of `colours`) by itself, filling the element
 * it's in: p px to a pixel, starting y0 px down.
 */
const pixelArt = (rows, colours, p, y0 = 0) =>
  `<svg width="100%" height="100%" style="shape-rendering:crispEdges">${pixels(rows, colours, p, 0, y0)}</svg>`;

/** The night sky down to row `bottom`, lighter towards the city, its colours running into each other in dots; a moon, q pixels from its middle to its edge, at `moon` [x, y]. */
function paintNight(r, { w, fill }, bottom, [mx, my], q) {
  const colours = ['#070812', '#0b0c1b', '#110f26', '#1a1433', '#271a41', '#39224c', '#4d2b55'];
  /** Of every 4 x 4 dots, which take the next colour first. */
  const order = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
  ];
  for (let y = 0; y < bottom; y++) {
    const t = (y / bottom) * (colours.length - 1);
    const k = Math.min(Math.floor(t), colours.length - 2);
    fill(0, y, w, 1, colours[k]);
    const dots = ((t - k - 0.6) / 0.4) * 16;
    if (dots > 0)
      for (let x = 0; x < w; x++) if (order[y % 4][x % 4] < dots) fill(x, y, 1, 1, colours[k + 1]);
  }
  /** A round patch, `s` from its middle to its edge. */
  const disc = (x, y, s, c, strength) => {
    for (let j = -s; j <= s; j++) {
      const half = Math.round(Math.sqrt((s + 0.4) ** 2 - j * j));
      fill(x - half, y + j, half * 2 + 1, 1, c, strength);
    }
  };
  disc(mx, my, Math.round(q * 2.4), '#8f86c8', 0.07);
  disc(mx, my, Math.round(q * 1.6), '#8f86c8', 0.1);
  disc(mx, my, q, '#d9dcf0');
  disc(mx - Math.round(q * 0.25), my - Math.round(q * 0.25), Math.round(q * 0.72), '#eceefb');
  for (const [x, y, s] of [
    [-0.35, -0.25, 0.2],
    [0.3, 0.3, 0.26],
    [0.35, -0.4, 0.13],
    [-0.3, 0.45, 0.13],
  ])
    disc(mx + Math.round(x * q), my + Math.round(y * q), Math.max(1, Math.round(s * q)), '#b3b7d6');
  // clouds: rows of different lengths, their tops lit by the moon
  for (let i = 0; i < Math.round(w / 22); i++) {
    const long = Math.round(between(r, 14, 34));
    const x = i ? Math.round(between(r, -10, w - 10)) : mx - Math.round(long * 0.35);
    // (the first lies across the moon's foot, and leaves no sliver of it below)
    const y = i ? Math.round(between(r, 0.04, 0.5) * bottom) : my + q - 3;
    [0.42, 0.86, 1, 0.7].forEach((part, j) => {
      const n = Math.round(long * part);
      fill(x + Math.round((long - n) * between(r, 0.2, 0.8)), y + j, n, 1, j ? '#3b2f63' : '#6d619c', 0.72);
    });
  }
}

/** Towers far off, from row `high` to `low` at their tops, down to `bottom`, in one colour with a few small lights. Gives where their masts end, [[x, y]...]. */
function paintTowers(r, { w, fill }, high, low, bottom, colour, light, lit) {
  const masts = [];
  for (let x = -3; x < w;) {
    const n = 5 + Math.floor(r() * 9);
    const top = Math.round(between(r, high, low));
    fill(x, top, n, bottom - top, colour);
    fill(x, top, n, 1, mix(colour, '#8f86c8', 0.14));
    const kind = r();
    if (kind < 0.3) fill(x + 2, top - 3, n - 4, 3, colour); // (a smaller storey on top)
    if (kind > 0.72) {
      fill(x + (n >> 1), top - 6, 1, 6, colour);
      masts.push([x + (n >> 1), top - 7]);
    }
    for (let y = top + 2; y < bottom; y += 3)
      for (let i = x + 1; i < x + n - 1; i += 2)
        if (r() < lit) fill(i, y, 1, 1, r() < 0.8 ? light : '#4fd6c8', 0.6);
    x += n + (r() < 0.3 ? 1 : 0);
  }
  return masts;
}

/** Things that stand on roofs: [rows, colours]. */
const ROOF_THINGS = [
  // a tank of water
  [
    [
      '.....X.....',
      '...XXXXX...',
      '.XXXXXXXXX.',
      'XXXXXXXXXXX',
      '.LBDBBDBBD.',
      '.LBDBBDBBD.',
      '.GGGGGGGGG.',
      '.LBDBBDBBD.',
      '.LBDBBDBBD.',
      '.GGGGGGGGG.',
      '.LBDBBDBBD.',
      '..X..X..X..',
      '..X.XXX.X..',
      '..XX.X.XX..',
      '..X..X..X..',
    ],
    { X: '#262338', L: '#5e4540', B: '#483430', D: '#33252a', G: '#5f5c6b' },
  ],
  // the hut over the stairs, with a lamp by its door
  [
    [
      '.XXXXXXXXXXXX',
      'XXXXXXXXXXXXX',
      '.BBBBBBBBBBB.',
      '.BBBDDDDDBYB.',
      '.BBBDGGGDBBB.',
      '.BBBDGGGDBBB.',
      '.BBBDDDDDBBB.',
      '.BBBDDDWDBBB.',
      '.BBBDDDDDBBB.',
      '.BBBDDDDDBBB.',
    ],
    { X: '#39415a', B: '#262c40', D: '#171b29', G: '#5a4a3a', Y: '#ffd27a', W: '#8a93a8' },
  ],
  // a chimney with two pots
  [
    ['.T...T.', '.T...T.', '.TT.TT.', 'XXXXXXX', '.BBCBB.', '.CBBBC.', '.BBCBB.', '.CBBBC.'],
    { T: '#6d4438', X: '#39415a', B: '#3d2b33', C: '#2c2029' },
  ],
  // an aerial
  [
    ['X.X.X.X', 'XXXXXXX', 'X.X.X.X', '...X...', '...X...', '...X...', '...X...', '..XXX..'],
    { X: '#39415a' },
  ],
  // a vent turning in the wind
  [['.XXX.', 'XGXGX', 'XGXGX', '.XXX.', '..D..', '.DDD.'], { X: '#7a849a', G: '#4a5368', D: '#39415a' }],
];

/** Blocks of flats from x0 to x1, their roofs between rows `high` and `low`, down to `bottom`. Gives { roofs: [[x, y, width]...], windows: the dark ones, [[x, y]...] }. */
function paintFlats(r, { fill, art }, x0, x1, high, low, bottom) {
  const [roofs, windows] = [[], []];
  let last = -1;
  for (let x = x0; x < x1;) {
    const n = Math.min(16 + 4 * Math.floor(r() * 4), Math.max(16, x1 - x));
    let top = Math.round(between(r, high, low));
    if (Math.abs(top - last) < 5) top += top > (high + low) / 2 ? -7 : 7;
    last = top;
    const wall = pick(r, ['#171b2b', '#1a1d30', '#15192a']);
    const thing = r() < 0.8 ? pick(r, ROOF_THINGS) : null;
    if (thing)
      art(...thing, x + 2 + Math.floor(r() * Math.max(1, n - thing[0][0].length - 3)), top - thing[0].length);
    fill(x, top, n, bottom - top, wall);
    fill(x, top, 1, bottom - top, mix(wall, '#6a74a0', 0.16));
    fill(x + n - 1, top, 1, bottom - top, '#0c0e18');
    fill(x - 1, top, n + 2, 1, '#4a5370');
    fill(x - 1, top + 1, n + 2, 1, '#2b3146');
    fill(x, top + 2, n, 1, '#0c0e18');
    for (let y = top + 5; y < bottom - 6; y += 7)
      for (let i = x + 2; i < x + n - 3; i += 4 + (n % 8 ? 0 : 1)) {
        const kind = r();
        fill(i, y + 4, 3, 1, mix(wall, '#6a74a0', 0.3)); // (its sill)
        if (kind < 0.12) {
          // someone's in: light, and a curtain or a blind
          const c = r() < 0.75 ? '#e9b45a' : '#ff7fb2';
          fill(i, y, 3, 4, c, 0.85);
          if (r() < 0.5) fill(i, y, 1, 4, mix(c, '#5a2f2a', 0.45));
          else fill(i, y, 3, 1 + Math.floor(r() * 2), mix(c, '#5a2f2a', 0.4));
        } else {
          fill(i, y, 3, 4, '#0c0f1a');
          fill(i, y, 1, 2, '#1f2740');
          windows.push([i, y]);
        }
      }
    if (n > 18 && x > x0 && !(thing && thing[0][0].length > 9)) roofs.push([x, top, n]);
    x += n;
  }
  return { roofs, windows };
}

/**
 * A brick wall in a block of the grid, `across` x `down` pixels from (x, y); `right`: its corner is
 * on its left-hand side.
 */
function paintBricks(r, { fill }, x, y, across, down, right) {
  fill(x, y, across, down, '#0c0d16');
  for (let j = 0; j < down; j += 3)
    for (let i = (j / 3) % 2 ? -3 : 0; i < across; i += 6) {
      const c = pick(r, ['#171a28', '#171a28', '#1a1d2d', '#141623', '#20233a']);
      const [a, b] = [Math.max(i, 0), Math.min(i + 5, across)];
      if (b > a) fill(x + a, y + j, b - a, Math.min(2, down - j), c);
    }
  // the corner: longer and shorter stones
  for (let j = 0; j < down; j += 6) {
    const long = (j / 6) % 2 ? 3 : 5;
    fill(right ? x : x + across - long, y + j, long, Math.min(5, down - j), '#272b3f');
    fill(right ? x : x + across - 1, y + j, 1, Math.min(5, down - j), '#3a4058');
  }
}

/** A window in the brick wall, 9 x 13 with its sill, its top left corner at (x, y). kind: 'dark', 'lit', 'cat' (one looking out) or 'plant'. */
function paintWindow({ fill, art }, x, y, kind) {
  fill(x, y, 9, 12, '#2f354b');
  fill(x - 1, y + 12, 11, 1, '#4a5370');
  const light = kind === 'dark' ? '#10131f' : '#e9b45a';
  fill(x + 1, y + 1, 7, 10, light);
  if (kind === 'dark') {
    for (let k = 0; k < 4; k++) fill(x + 5 - k, y + 2 + k, 2, 1, '#1f2a44');
  } else {
    fill(x + 1, y + 1, 7, 2, '#f6d07e');
    // curtains, drawn back
    fill(x + 1, y + 1, 1, 10, '#a34a4a');
    fill(x + 7, y + 1, 1, 10, '#a34a4a');
    fill(x + 2, y + 1, 1, 3, '#a34a4a');
    fill(x + 6, y + 1, 1, 3, '#a34a4a');
    if (kind === 'cat') art(['X.X', 'XXX', 'XXX', '.XX', 'XXX', 'XXX'], { X: '#2a1a22' }, x + 3, y + 5);
    if (kind === 'plant')
      art(['X.X', '.X.', 'XXX', '.X.', 'TTT'], { X: '#3f7a45', T: '#a0522d' }, x + 3, y + 6);
  }
  fill(x + 4, y + 1, 1, 10, '#2f354b', kind === 'dark' ? 1 : 0.4);
  fill(x + 1, y + 6, 7, 1, '#2f354b', kind === 'dark' ? 1 : 0.4);
}

/** A landing of a fire escape from x to x + across at row y: its floor, a railing, and a ladder at `ladder` down to row `next`. */
function paintLanding({ fill }, x, y, across, ladder, next) {
  if (next) {
    for (let j = y + 3; j < next; j += 3) fill(ladder, j, 5, 1, '#39425c');
    fill(ladder, y + 2, 1, next - y - 2, '#4a5574');
    fill(ladder + 4, y + 2, 1, next - y - 2, '#2b3248');
  }
  for (let i = x; i < x + across; i += 3) fill(i, y - 9, 1, 9, '#2b3248');
  fill(x, y - 10, across, 1, '#4a5574');
  fill(x + across - 1, y - 10, 1, 10, '#4a5574');
  fill(x, y - 10, 1, 10, '#4a5574');
  fill(x, y, across, 1, '#6a7698');
  for (let i = x; i < x + across; i += 2) fill(i, y + 1, 1, 1, '#39425c');
  for (let i = x + 1; i < x + across; i += 2) fill(i, y + 1, 1, 1, '#0a0b13');
  fill(x, y + 2, across, 1, '#06070c');
}

/** An air conditioner on the wall, 12 x 10 with its two brackets, its top left corner at (x, y). */
function paintCooler({ fill }, x, y) {
  fill(x, y, 12, 8, '#4a5268');
  fill(x, y, 12, 1, '#76809a');
  fill(x, y + 7, 12, 1, '#2b3146');
  fill(x + 1, y + 2, 6, 5, '#1f2434');
  fill(x + 3, y + 3, 2, 3, '#39415a');
  fill(x + 2, y + 4, 4, 1, '#39415a');
  for (let k = 2; k < 7; k += 2) fill(x + 8, y + k, 3, 1, '#2b3146');
  fill(x + 2, y + 8, 1, 2, '#2b3146');
  fill(x + 9, y + 8, 1, 2, '#2b3146');
}

// What's left in the alley: a big bin, two small ones, a box, and washing.
const BIG_BIN = [
  '.LLLLLLLLLLLLLLLLLLLLLLL.',
  'GGGGGGGGGGGGGGGGGGGGGGGGG',
  'DDDDDDDDDDDDDDDDDDDDDDDDD',
  '.LBBBBBBBBBBBBBBBBBBBBBD.',
  '.LBDBBBDBBBDBBBDBBBDBBBD.',
  'GLBDBBBDBBBDBBBDBBBDBBBDG',
  'GLBDBBBDBBBDBBBDBBBDBBBDG',
  '.LBDBBBDBBBDBBBDBBBDBBBD.',
  '.LBDBBBDBBBDBBBDBBBDBBBD.',
  '.LBBBBBBBBBBBBBBBBBBBBBD.',
  '.DDDDDDDDDDDDDDDDDDDDDDD.',
  '...KK...............KK...',
];

const BIG_BIN_COLOURS = { G: '#527a72', L: '#3a625b', B: '#2a4a46', D: '#1a302e', K: '#06070c' };

const BIN = [
  '...GGG...',
  '.GGGGGGG.',
  'LGGGGGGGD',
  '.DDDDDDD.',
  '.LBDBDBD.',
  '.LBDBDBD.',
  '.LBDBDBD.',
  '.LBDBDBD.',
  '.LBDBDBD.',
  '.LBDBDBD.',
  '.DDDDDDD.',
];

const BIN_COLOURS = { G: '#7a849a', L: '#5f6980', B: '#485066', D: '#2b3146' };

const BOX = [
  'KKKKKKKKKKKKKKKKK',
  'KTTTTTTTTTTTTTTTK',
  '.KBBBBBBTTBBBBBK.',
  '.KBBBBBBTTBBBBBK.',
  '.KBBBBBBBBBBBBBK.',
  '.KBBBBBBBBBBDDBK.',
  '.KBBBBBBBBBBBBBK.',
  '.KKKKKKKKKKKKKKK.',
];

const BOX_COLOURS = { K: '#4a3020', T: '#c08a52', B: '#96663a', D: '#6a4426' };

/** Washing on a line: [rows, colours]. */
const WASHING = [
  [
    ['.XX...XX.', 'XXXXXXXXX', 'XXXXXXXXX', 'X.XXXXX.X', '..XXXXX..', '..YYYYY..', '..XXXXX..', '..XXXXX..'],
    { X: '#a84a68', Y: '#e8c8d2' },
  ],
  [
    ['XXXXXXX', 'XXXXXXX', 'XXX.XXX', 'XX...XX', 'XX...XX', 'XX...XX', 'XX...XX', 'YY...YY'],
    { X: '#34588a', Y: '#5a80b4' },
  ],
  [['XX..', 'XX..', 'YY..', 'XX..', 'XXXX', '.XXX'], { X: '#b88438', Y: '#e8d2a0' }],
  [
    ['XXXXXXXX', 'YYYYYYYY', 'XXXXXXXX', 'XXXXXXXX', 'YYYYYYYY', 'XXXXXXXX', 'X.X.X.X.'],
    { X: '#3d7a74', Y: '#9ccfc6' },
  ],
  [['XX..', 'XX..', 'YY..', 'XX..', 'XXXX', '.XXX'], { X: '#7a5ab0', Y: '#cbb8ea' }],
];

/** The street by night, wet, from row `top` down; neon: [[x, colour]...], the signs that it mirrors. */
function paintStreet(r, { w, h, fill }, top, neon) {
  fill(0, top, w, 1, '#3a425c');
  fill(0, top + 1, w, 3, '#1d2234');
  for (let x = 4; x < w; x += 11) fill(x, top + 1, 1, 3, '#12151f');
  fill(0, top + 4, w, 1, '#07080e');
  fill(0, top + 5, w, h - top - 5, '#0d0f1a');
  const spots = [
    ...neon,
    ...Array.from({ length: Math.round(w / 14) }, () => [
      Math.floor(r() * w),
      pick(r, ['#e9b45a', '#6a74a0', '#6a74a0']),
    ]),
  ];
  for (const [x, c] of spots)
    for (let y = top + 6; y < h; y += 2) {
      const n = Math.round(between(r, 2, 11));
      fill(x - (n >> 1) + Math.round(between(r, -2, 2)), y, n, 1, c, between(r, 0.18, 0.5));
    }
}

/** The pictures on the neon signs, 5 x 5 each. */
const NEON_FISH = ['.....', 'X.XX.', 'XXXXX', 'X.XX.', '.....'];

const NEON_HEART = ['XX.XX', 'XXXXX', 'XXXXX', '.XXX.', '..X..'];

const NEON_BOWL = ['.X.X.', 'X.X..', '.....', 'XXXXX', '.XXX.'];

/** A neon sign of three pictures in a frame, 9 x 23, for `pixels`: X where it shines. */
const neonSign = (icons) => [
  'XXXXXXXXX',
  'X.......X',
  ...icons.flatMap((icon, i) => [
    ...(i ? ['X.......X', 'X.......X'] : []),
    ...icon.map((row) => `X.${row}.X`),
  ]),
  'X.......X',
  'XXXXXXXXX',
];

/**
 * The colours for the letters in a cat's drawing: its coat's own, and what every cat has: a pink
 * nose and ears (P) and dark pupils (E).
 */
const catColours = (coat) => ({ ...coat, P: '#f29bb0', E: '#1a2412' });

/** The cats' poses. */
const CAT_POSES = { sit: CAT_SIT, loaf: CAT_LOAF, sleep: CAT_SLEEP };

/** What stands still of a cat in some pose, 20 pixels wide: all but its tail, its eyes shut (the top row of each eye fur, the bottom row a lid). */
const stillCat = (pose) =>
  CAT_POSES[pose].map((row) =>
    (row.includes('W') ? row.replace(/[WE]/g, 'B') : row.replace(/E/g, 'O')).padEnd(20, '.')
  );

/**
 * What moves of a cat with its feet at `bottom` and its left side at `left`
 * (px), p px to a pixel: its open eyes, its tail, and Zs from one that's
 * asleep. pose: 'sit', 'loaf' or 'sleep'; flip: it looks the other way;
 * still: what stands still of it, if that isn't drawn already.
 */
function alleyCat(r, pose, coat, p, left, bottom, flip = false, still = '') {
  const art = CAT_POSES[pose];
  const [wide, high] = [20 * p, art.length * p];
  const colours = catColours(coat);
  let h = still;
  if (pose !== 'sleep')
    h += el(
      'alleycat-blink',
      { '--d': `${fx(between(r, 4, 8))}s`, '--delay': `${fx(-r() * 6)}s` },
      pixelArt(
        art.map((row) => row.replace(/[^WE]/g, '.')),
        colours,
        p
      )
    );
  if (pose === 'sit') h += flipBook(CAT_TAILS, colours, p, 12 * p, `${fx(between(r, 1.6, 2.6))}s`);
  let out = el(
    `alleycat-cat${flip ? ' alleycat-flip' : ''}`,
    { left: `${fx(left)}px`, top: `${fx(bottom - high)}px`, width: `${wide}px`, height: `${high}px` },
    h
  );
  // Zs drifting up from one that's asleep
  if (pose === 'sleep')
    for (let k = 0; k < 2; k++)
      out += el(
        'alleycat-zed',
        {
          left: `${fx(left + (flip ? wide - 5 * p : 5 * p))}px`,
          top: `${fx(bottom - high - 3 * p)}px`,
          width: `${3 * p}px`,
          height: `${5 * p}px`,
          '--d': '4s',
          '--delay': `${-k * 2}s`,
          '--up': `${-7 * p}px`,
        },
        pixelArt(ZED, { X: '#cfd6ff' }, p)
      );
  return out;
}

/** Two pictures of the same size taking turns, `secs` for both, y px down in a cat's box: they're side by side on one strip, which jumps from one to the other. */
const flipBook = ([one, two], colours, p, y, secs) => {
  const [w, h] = [one[0].length, one.length];
  return el(
    'alleycat-book',
    { inset: `${y}px auto auto 0`, width: `${w * p}px`, height: `${h * p}px` },
    el(
      'alleycat-pages',
      { width: `${2 * w * p}px`, height: `${h * p}px`, '--d': secs },
      `<svg width="100%" height="100%" style="shape-rendering:crispEdges">${pixels(one, colours, p)}${pixels(two, colours, p, w * p)}</svg>`
    )
  );
};

/** A cat walking to the right, 24 x 14 pixels, its top left corner at (left, top) px, p px to a pixel. */
const walkingCat = (coat, p, left, top) =>
  el(
    'alleycat-cat',
    { left: `${fx(left)}px`, top: `${fx(top)}px`, width: `${24 * p}px`, height: `${14 * p}px` },
    pixelArt(CAT_WALK, catColours(coat), p) + flipBook(CAT_LEGS, catColours(coat), p, 10 * p, '0.5s')
  );

/** A kitten in a cardboard box, 17 x 15 pixels, its top left corner at (left, top) px, p px to a pixel: it looks out, ducks, and looks out again. (The box isn't drawn: it goes 7 pixels down.) */
function boxedKitten(r, coat, p, left, top) {
  const colours = catColours(coat);
  const shut = KITTEN.map((row) => (row.includes('W') ? row.replace(/[WE]/g, 'B') : row.replace(/E/g, 'O')));
  const eyes = KITTEN.map((row) => row.replace(/[^WE]/g, '.'));
  const size = { width: `${11 * p}px`, height: `${8 * p}px` };
  return el(
    'alleycat-peep',
    { left: `${fx(left + 3 * p)}px`, top: `${fx(top)}px`, ...size },
    el(
      'alleycat-duck alleycat-cat',
      { ...size, '--d': '11s', '--delay': `${fx(-r() * 9)}s` },
      pixelArt(shut, colours, p) +
        el('alleycat-blink', { '--d': '5.2s', '--delay': `${fx(-r() * 5)}s` }, pixelArt(eyes, colours, p))
    )
  );
}

/** Rain in pixels, as a tile that glides down (in a alleycat-pan layer): `w` x `h` pixels with n streaks of it; `id` must be unique. */
function pixelRain(r, id, p, w, h, n, strength) {
  let drops = '';
  for (let i = 0; i < n; i++) {
    const [x, y, long] = [Math.floor(r() * w), Math.floor(r() * h), 3 + Math.floor(r() * 4)];
    for (const from of [y, y - h])
      drops += `M${x * p} ${from * p}h${fx(p * 0.5)}v${long * p}h${fx(-p * 0.5)}z`;
  }
  return `<svg width="100%" style="top:${-h * p}px;left:0;height:calc(100% + ${h * p}px);shape-rendering:crispEdges"><defs><pattern id="${id}" width="${w * p}" height="${h * p}" patternUnits="userSpaceOnUse"><path d="${drops}" style="fill:#b9c6ea;fill-opacity:${strength}"/></pattern></defs><rect width="100%" height="100%" fill="url(#${id})"/></svg>`;
}

/** What flies out of the neon cat: a little fish and a heart, 5 x 5 each. */
const TREATS = [NEON_FISH, NEON_HEART];

/** The neon cat's head, 25 x 16 pixels of q px, on a dark board of its own shape. */
const neonCat = (q) =>
  pixelArt(NEON_CAT, { X: '#ff4f9a', P: '#ff4f9a', Y: '#3fe0d0', W: '#ffd84a', D: '#0b0d15' }, q);

// ---------------- small helpers ----------------

let drawings = 0;
/** Give what's in a drawing (its gradients and clip paths) ids that no other drawing on the page has: they end in its number. */
function own(html, n = ++drawings) {
  return html.replace(/( id="|url\(#|href="#)([\w-]+)/g, `$1$2-${n}`);
}

/** One of a list, at random. */
const pick = (r, list) => list[Math.floor(r() * list.length)];
/** A random number from a to b. */
const between = (r, a, b) => a + r() * (b - a);
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'alleycat-full') =>
  `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
/** Random numbers (0 to 1) from a seed: the same seed always gives the same ones. */
function seeded(seed) {
  let a = seed;
  return () => {
    // the next number (this way of making them is called mulberry32)
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** A number cut to 2 decimals, to keep the HTML short. */
const fx = (n) => Math.round(n * 100) / 100;
/**
 * A <div> of a scene, as HTML (alleycat.css places it absolutely). `cls`: its classes;
 * `vars`: what goes in its style attribute, CSS properties (left, width...) and the variables its
 * animation reads (--d, --delay...); `inner`: what's in it.
 */
function el(cls, vars, inner = '') {
  const style = Object.entries(vars)
    .map(([k, v]) => `${k}:${v}`)
    .join(';');
  return `<div class="${cls}" style="${style}">${inner}</div>`;
}
/**
 * Timing variables: a duration of `min` to `max` seconds, and a negative delay so elements start
 * out of step.
 */
function timing(rand, min, max) {
  const d = min + rand() * (max - min);
  return { '--d': `${fx(d)}s`, '--delay': `${fx(-rand() * d)}s` };
}
/**
 * A wave of tiles lighting up. Each tile is [cls, left px, top px, f] where f
 * (0..1) is how far along the wave it is; the wave crosses in `secs`.
 * Tiles that light at about the same moment share one animated layer (30
 * steps across the wave), so a big screen animates ~30 layers, not ~1,000 tiles.
 */
function litWave(tiles, { secs = 2, o = 0.5, dur = 1.3 } = {}) {
  const STEPS = 30;
  const groups = new Map();
  for (const [cls, x, y, f] of tiles) {
    const step = Math.round(Math.min(Math.max(f, 0), 1) * STEPS);
    if (!groups.has(step)) groups.set(step, '');
    groups.set(step, groups.get(step) + `<div class="${cls}" style="left:${fx(x)}px;top:${fx(y)}px"></div>`);
  }
  let h = '';
  for (const [step, inner] of groups) {
    h += el(
      'alleycat-lit',
      { '--t': `${fx(0.25 + (step / STEPS) * secs)}s`, '--o': o, '--dur': `${dur}s` },
      inner
    );
  }
  return h;
}
/** Two colours ('#rrggbb') mixed: t = 0 is all a, 1 all b. */
function mix(a, b, t) {
  const A = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const B = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${A.map((v, i) =>
    // (red, green or blue: part of the way from a's to b's, as two hex digits)
    Math.round(v + (B[i] - v) * t)
      .toString(16)
      .padStart(2, '0')
  ).join('')}`;
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="alleycat ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'radial-gradient(circle, #231c40, #0c0d18)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'cat', name: { en: 'Alley cat', es: 'Gato callejero' }, draw: (s) => cat(s) },
  {
    id: 'rooftops',
    name: { en: 'Rooftops at night', es: 'Azoteas de noche' },
    fills: true,
    wide: true,
    draw: (w, h) => rooftops(w, h),
  },
  { id: 'kitten', name: { en: 'Kitten in a box', es: 'Gatito en una caja' }, draw: (s) => kittenInBox(s) },
  { id: 'neon-cat', name: { en: 'Neon cat', es: 'Gato de neón' }, draw: (s) => neonCatSign(s) },
  {
    id: 'fire-escape',
    name: { en: 'Fire escape', es: 'Escalera de incendios' },
    fills: true,
    wide: true,
    draw: (w, h) => fireEscape(w, h),
  },
  { id: 'walking', name: { en: 'Cat walking', es: 'Gato caminando' }, draw: (s) => catWalking(s) },
  { id: 'asleep', name: { en: 'Cat asleep', es: 'Gato dormido' }, draw: (s) => cat(s, 'sleep', 6) },
  {
    id: 'washing',
    name: { en: 'Washing on a line', es: 'Ropa tendida' },
    fills: true,
    draw: (w, h) => washing(w, h),
  },
  { id: 'loaf', name: { en: 'Loafing cat', es: 'Gato descansando' }, draw: (s) => cat(s, 'loaf', 5) },
  { id: 'sign', name: { en: 'Neon sign', es: 'Letrero de neón' }, draw: (s) => sign(s) },
  {
    id: 'paws',
    name: { en: 'Paw prints', es: 'Huellas de gato' },
    fills: true,
    draw: (w, h) => pawPrints(w, h),
  },
];
