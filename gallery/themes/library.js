/*! Library, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A wall of old books by lamplight: shelf upon shelf, a ladder on its brass
// rail, a clock ticking, a globe turning, candles, ivy, an owl that blinks, and
// dust drifting in the light. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and library.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="library.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, owl } from './library.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = owl(200); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, owl, globe, bookshelves, clock, openBook,
// candle, floatingLetters, ivy, pileOfBooks, hourglass, wallLamp, inkwell,
// painting.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(75), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="library library-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Library: a wall of books by lamplight: shelf upon shelf, a rolling ladder
 * on its brass rail, wall lamps, a clock ticking, a globe turning, candles,
 * ivy, and dust drifting in the light.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const uw = M * 0.024; // an upright's width
  const top = M * 0.052; // the cornice
  const foot = M * 0.066; // the plinth
  const bays = Math.max(2, Math.round(W / (M * 0.47)));
  const rows = Math.max(3, Math.round((H - top - foot) / (M * 0.235)));
  const bw = (W - uw * (bays + 1)) / bays;
  const ch = (H - top - foot) / rows; // a shelf's height, board and all
  const bt = M * 0.017; // a board's thickness
  const clear = ch - bt;
  const live = [];
  const lx = uw + Math.floor(bays / 2) * (bw + uw) + bw * 0.34; // where the ladder stands
  const wb = M * 0.13; // its width at the foot
  // the wall lamps: one on each outer upright, between the crossword and the wheel
  const sy = H * (W < H ? 0.59 : 0.45);
  const lamps = [
    [uw + M * 0.062, 1],
    [W - uw - M * 0.062, -1],
  ];
  layout.lamps = lamps.map(([x]) => [x, sy]); // (they flare up in the win)
  const lampRow = Math.min(rows - 1, Math.max(0, Math.floor((sy - top) / ch)));
  // Where the bigger things go: [bay, how far down (0-1), what]. They stand
  // at the outer ends of the outer bays, where the game covers them least.
  const special = new Map();
  // (a lamp close below the board above it: what's on that one would seem to stand on the lamp)
  const perched = sy - M * 0.06 < top + lampRow * ch;
  /** Whether the shelf `row` in `bay` is free for `what`: no lamp in the way, and ivy only hangs down over books. */
  const fits = (bay, row, what) => {
    const outer = bay === 0 || bay === bays - 1;
    if (special.has(`${bay},${row}`)) return false;
    if (outer && (row === lampRow || (perched && row === lampRow - 1))) return false;
    return what === 'ivy' ? !special.has(`${bay},${row + 1}`) : special.get(`${bay},${row - 1}`) !== 'ivy';
  };
  // Give one of the bigger things (`what`) a shelf in `bay`, about `down` of
  // the way down the wall (0 top, 1 bottom), or else the next one below it
  // that's free for it. With only a few shelves, there may be none: then it's left out.
  const place = (bay, down, what) => {
    let row = Math.min(rows - 1, Math.max(0, Math.round(down * (rows - 1))));
    for (let tries = 0; tries < rows; tries++, row = (row + 1) % rows)
      if (fits(bay, row, what)) {
        special.set(`${bay},${row}`, what);
        return;
      }
  };
  place(0, 0.1, 'ivy');
  place(0, 0.72, 'clock');
  place(0, 0.95, 'candle');
  place(bays - 1, 0.3, 'globe');
  place(bays - 1, 0.78, 'candle');
  place(bays - 1, 1, 'ivy');
  place(bays > 2 ? 1 : bays - 1, 0, 'owl');
  if (bays > 2) place(bays - 2, 0.5, 'ivy');

  const wood = '#6a4530';
  let art =
    '<defs>' +
    '<linearGradient id="library-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c0506" stop-opacity=".62"/><stop offset="1" stop-color="#0c0506" stop-opacity="0"/></linearGradient>' +
    '<linearGradient id="library-dim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e0608" stop-opacity=".6"/><stop offset=".24" stop-color="#0e0608" stop-opacity="0"/><stop offset=".72" stop-color="#0e0608" stop-opacity="0"/><stop offset="1" stop-color="#0e0608" stop-opacity=".66"/></linearGradient>' +
    `<linearGradient id="library-mid" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0e0608" stop-opacity="0"/><stop offset=".5" stop-color="#0e0608" stop-opacity="${fx(Math.min(0.42, Math.max(0, (W / M - 1) * 0.3)))}"/><stop offset="1" stop-color="#0e0608" stop-opacity="0"/></linearGradient>` +
    '<radialGradient id="library-lamp"><stop offset="0" stop-color="#ffcf86" stop-opacity=".5"/><stop offset=".45" stop-color="#ffb060" stop-opacity=".17"/><stop offset="1" stop-color="#ffb060" stop-opacity="0"/></radialGradient>' +
    `<linearGradient id="library-rail" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1d58c"/><stop offset="1" stop-color="#96712a"/></linearGradient>` +
    '</defs>' +
    // the back of the case
    `<rect width="${fx(W)}" height="${fx(H)}" style="fill:#2a1613"/>`;
  // shelf by shelf: the books, then the shadow of the board above them
  let shades = '';
  for (let b = 0; b < bays; b++) {
    const x0 = uw + b * (bw + uw);
    for (let row = 0; row < rows; row++) {
      const base = top + (row + 1) * ch - bt;
      const what = special.get(`${b},${row}`);
      // (only books on a shelf that has a wall lamp in front of it)
      const lit = row === lampRow && (b === 0 || b === bays - 1);
      // (as dark as library-dim, below, is just under this shelf)
      const down = Math.min(1, (base + clear * 0.2) / H);
      const dark = Math.max(0, 0.6 * (1 - down / 0.24), 0.66 * ((down - 0.72) / 0.28));
      const behind = [lx - wb * 0.6, lx + wb * 0.6];
      art += shelfRun(
        r,
        x0,
        x0 + bw,
        base,
        clear,
        M,
        live,
        what,
        b === 0 ? 'start' : 'end',
        lit,
        behind,
        dark
      );
      shades += `<rect x="${fx(x0)}" y="${fx(base - clear)}" width="${fx(bw)}" height="${fx(clear * 0.42)}"/>`;
    }
  }
  art += `<g style="fill:url(#library-shade)">${shades}</g>`;
  // the boards, each with a lit front edge and a shadow line under it
  for (let row = 0; row <= rows; row++) {
    const y = top + row * ch - bt;
    if (row === 0) continue;
    art +=
      `<rect y="${fx(y)}" width="${fx(W)}" height="${fx(bt)}" style="fill:${wood}"/>` +
      `<rect y="${fx(y)}" width="${fx(W)}" height="${fx(bt * 0.22)}" style="fill:#9a6d4a"/>` +
      `<rect y="${fx(y + bt * 0.8)}" width="${fx(W)}" height="${fx(bt * 0.2)}" style="fill:#2f1c14"/>`;
  }
  // the uprights between the bays
  for (let b = 0; b <= bays; b++) {
    const x = b * (bw + uw);
    art +=
      `<rect x="${fx(x)}" y="${fx(top)}" width="${fx(uw)}" height="${fx(H - top)}" style="fill:#5d3b28"/>` +
      `<rect x="${fx(x)}" y="${fx(top)}" width="${fx(uw * 0.18)}" height="${fx(H - top)}" style="fill:#8a5f40"/>` +
      `<rect x="${fx(x + uw * 0.8)}" y="${fx(top)}" width="${fx(uw * 0.2)}" height="${fx(H - top)}" style="fill:#2f1c14"/>` +
      `<path d="M${fx(x + uw * 0.42)} ${fx(top)}V${fx(H)}M${fx(x + uw * 0.6)} ${fx(top)}V${fx(H)}" style="stroke:#3f281b;stroke-width:${fx(Math.max(0.6, uw * 0.05))}"/>`;
  }
  // the cornice (with a row of dentils) and the plinth (a panel under each bay)
  {
    let dentils = '';
    const dw = M * 0.012;
    for (let x = dw * 0.5; x < W; x += dw * 2) {
      dentils += `<rect x="${fx(x)}" y="${fx(top * 0.56)}" width="${fx(dw)}" height="${fx(top * 0.22)}"/>`;
    }
    art +=
      `<rect width="${fx(W)}" height="${fx(top)}" style="fill:#4b2d1e"/>` +
      `<rect width="${fx(W)}" height="${fx(top * 0.2)}" style="fill:#7a5237"/>` +
      `<rect y="${fx(top * 0.34)}" width="${fx(W)}" height="${fx(top * 0.1)}" style="fill:#2f1c14"/>` +
      `<g style="fill:#7a5237">${dentils}</g>` +
      `<rect y="${fx(top * 0.9)}" width="${fx(W)}" height="${fx(top * 0.1)}" style="fill:#2a1712"/>` +
      `<rect y="${fx(H - foot)}" width="${fx(W)}" height="${fx(foot)}" style="fill:#4b2d1e"/>` +
      `<rect y="${fx(H - foot)}" width="${fx(W)}" height="${fx(foot * 0.14)}" style="fill:#7a5237"/>`;
    for (let b = 0; b < bays; b++) {
      const x0 = uw + b * (bw + uw);
      art += `<rect x="${fx(x0 + bw * 0.06)}" y="${fx(H - foot * 0.72)}" width="${fx(bw * 0.88)}" height="${fx(foot * 0.5)}" rx="1.5" style="fill:#3a2218;stroke:#6a4530;stroke-width:${fx(Math.max(0.8, M * 0.003))}"/>`;
    }
  }
  // the brass rail the ladder runs on, held off the case by a bracket at each upright
  const railY = top + ch - bt - M * 0.012;
  {
    const rt = M * 0.011;
    for (let b = 0; b <= bays; b++) {
      const x = b * (bw + uw) + uw / 2;
      art += `<rect x="${fx(x - rt * 0.6)}" y="${fx(railY - rt * 0.3)}" width="${fx(rt * 1.2)}" height="${fx(rt * 1.6)}" rx="1" style="fill:#8a6a2c"/>`;
    }
    art += `<rect y="${fx(railY)}" width="${fx(W)}" height="${fx(rt)}" rx="${fx(rt / 2)}" style="fill:url(#library-rail)"/>`;
    // the ladder: hooked over the rail, wheels on the floor, a soft shadow
    // on the books behind it
    const wt = wb * 0.86; // and at the top
    const y0 = railY - M * 0.012;
    const y1 = H - foot * 0.12;
    const rail = M * 0.014;
    // The ladder's shape (two side rails that spread towards the foot, and its
    // rungs), moved by (dx, dy) and filled with `fill` at the opacity `op`:
    // drawn twice below, once as its shadow on the books and once as the
    // ladder.
    const ladder = (dx, dy, fill, op) => {
      let g = '';
      for (const side of [-1, 1]) {
        g += `<path d="M${fx(lx + (side * wt) / 2 - rail / 2 + dx)} ${fx(y0 + dy)}H${fx(lx + (side * wt) / 2 + rail / 2 + dx)}L${fx(lx + (side * wb) / 2 + rail / 2 + dx)} ${fx(y1 + dy)}H${fx(lx + (side * wb) / 2 - rail / 2 + dx)}Z"/>`;
      }
      const n = Math.round((y1 - y0) / (M * 0.07));
      for (let i = 1; i < n; i++) {
        const t = i / n;
        const w = wt + (wb - wt) * t;
        g += `<rect x="${fx(lx - w / 2 + dx)}" y="${fx(y0 + (y1 - y0) * t - rail * 0.4 + dy)}" width="${fx(w)}" height="${fx(rail * 0.8)}" rx="${fx(rail * 0.3)}"/>`;
      }
      return `<g style="fill:${fill};fill-opacity:${op}">${g}</g>`;
    };
    art += ladder(M * 0.012, M * 0.006, '#0c0506', 0.4) + ladder(0, 0, '#a2714a', 1);
    // a lit edge on each side rail, the hooks and the wheels
    for (const side of [-1, 1]) {
      art +=
        `<path d="M${fx(lx + (side * wt) / 2 - rail / 2)} ${fx(y0)}L${fx(lx + (side * wb) / 2 - rail / 2)} ${fx(y1)}" style="stroke:#d09a69;stroke-width:${fx(Math.max(0.8, rail * 0.22))}"/>` +
        `<path d="M${fx(lx + (side * wt) / 2)} ${fx(y0 + M * 0.01)}V${fx(railY - M * 0.012)}a${fx(M * 0.008)} ${fx(M * 0.008)} 0 0 1 ${fx(M * 0.016)} 0V${fx(railY + M * 0.012)}" style="fill:none;stroke:${GILT};stroke-width:${fx(Math.max(1, M * 0.005))}"/>` +
        `<circle cx="${fx(lx + (side * wb) / 2)}" cy="${fx(y1)}" r="${fx(M * 0.012)}" style="fill:#1c1210;stroke:#8a6a2c;stroke-width:${fx(Math.max(0.8, M * 0.003))}"/>`;
    }
  }
  // the light: dim towards the top and the foot (and, on a wide wall, the
  // middle), warm round each lamp
  art +=
    `<rect width="${fx(W)}" height="${fx(H)}" style="fill:url(#library-dim)"/>` +
    `<rect width="${fx(W)}" height="${fx(H)}" style="fill:url(#library-mid)"/>`;
  for (const [lx] of lamps) {
    const R = M * 0.72;
    art += `<rect x="${fx(lx - R)}" y="${fx(sy - R)}" width="${fx(R * 2)}" height="${fx(R * 2)}" style="fill:url(#library-lamp)"/>`;
  }
  // the lamps themselves: a brass plate and arm, a glass globe alight
  for (const [lx, dir] of lamps) {
    const px = lx - dir * M * 0.05; // the plate, on the upright
    const gr = M * 0.03;
    art +=
      `<ellipse cx="${fx(px)}" cy="${fx(sy + M * 0.05)}" rx="${fx(M * 0.012)}" ry="${fx(M * 0.034)}" style="fill:${BRASS}"/>` +
      `<path d="M${fx(px)} ${fx(sy + M * 0.05)}Q${fx(lx)} ${fx(sy + M * 0.085)} ${fx(lx)} ${fx(sy + gr * 1.3)}" style="fill:none;stroke:${BRASS};stroke-width:${fx(Math.max(1.2, M * 0.008))};stroke-linecap:round"/>` +
      `<path d="M${fx(lx - gr * 0.6)} ${fx(sy + gr * 0.95)}H${fx(lx + gr * 0.6)}L${fx(lx + gr * 0.3)} ${fx(sy + gr * 1.5)}H${fx(lx - gr * 0.3)}Z" style="fill:#d2aa52"/>` +
      `<circle cx="${fx(lx)}" cy="${fx(sy)}" r="${fx(gr)}" style="fill:#ffe5a8;stroke:#e9bf63;stroke-width:${fx(Math.max(0.8, M * 0.003))}"/>` +
      `<circle cx="${fx(lx)}" cy="${fx(sy + gr * 0.1)}" r="${fx(gr * 0.56)}" style="fill:#fff8e2"/>`;
  }
  let h = screen(art);
  // each lamp's glow, wavering a little like gaslight
  for (const [lx] of lamps) {
    const R = M * 0.3;
    h += el('library-warm', {
      left: `${fx(lx - R)}px`,
      top: `${fx(sy - R)}px`,
      width: `${fx(R * 2)}px`,
      height: `${fx(R * 2)}px`,
      '--d': `${fx(between(r, 2.6, 3.8))}s`,
      '--delay': `${fx(-r() * 3)}s`,
    });
  }
  h += live.join('');
  // dust in the lamplight, drifting and catching the light by turns
  const motes = Math.round(22 + (W / M) * 6);
  for (let i = 0; i < motes; i++) {
    const [lx] = lamps[i % 2];
    const a = r() * Math.PI * 2;
    const far = M * between(r, 0.04, 0.46);
    const s = between(r, 0.5, 1.2);
    // (one element that drifts and brightens at once: .library-mote in library.css)
    h += el('library-shape library-mote', {
      left: `${fx(Math.min(W - 4, Math.max(4, lx + Math.cos(a) * far)))}px`,
      top: `${fx(sy + Math.sin(a) * far)}px`,
      width: `${fx(s)}cqmin`,
      height: `${fx(s)}cqmin`,
      '--dx': `${fx(between(r, -7, 7))}cqmin`,
      '--dy': `${fx(between(r, -9, 5))}cqmin`,
      '--d': `${fx(between(r, 9, 20))}s`,
      '--delay': `${fx(-r() * 20)}s`,
      '--sd': `${fx(between(r, 3, 7))}s`,
      '--sdelay': `${fx(-r() * 7)}s`,
    });
  }
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The lamps flare up
 * and the books give up their words: gilt letters drift up off the shelves, and
 * a few loose pages with them.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.library-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 2.5);
  const layer = document.createElement('div');
  layer.className = 'library-win';
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  layer.innerHTML = own(
    drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight),
    scene.dataset.n
  );
  scene.append(layer);
  onTheBeat(layer.getAnimations({ subtree: true }));
  setTimeout(() => {
    // (over: the pieces come off, and the scene can play its win again)
    layer.remove();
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
 * Win: the lamps flare up and the books give up their words: gilt letters drift
 * up off the shelves, and a few loose pages with them (the clock races, the
 * flames dance).
 */
function drawWin(r, W, H) {
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const R = Math.min(W, H) * 0.85;
  let h = '';
  for (const [x, y] of layout.lamps)
    h += el('library-flareup', {
      left: `${fx(x - R)}px`,
      top: `${fx(y - R)}px`,
      width: `${fx(R * 2)}px`,
      height: `${fx(R * 2)}px`,
    });
  /** What makes something rise off the shelves: how high, how it turns, and when. */
  const rising = (dy) => {
    const t0 = between(r, -30, 30);
    return {
      left: `${fx(between(r, 2, 92))}%`,
      top: `${fx(between(r, 22, 96))}%`,
      '--dx': `${fx(between(r, -8, 8))}cqmin`,
      '--dy': `${fx(-between(r, ...dy))}cqmin`,
      '--r0': deg(t0),
      '--r1': deg(t0 + between(r, -40, 40)),
      '--d': `${fx(between(r, 1.8, 2.8))}s`,
      '--t': `${fx(r() * 1.5)}s`,
    };
  };
  for (let i = 0; i < 9; i++) {
    const s = between(r, 8, 13);
    h += el(
      'library-letter',
      { ...rising([40, 80]), width: `${fx(s)}cqmin`, height: `${fx(s * 1.3)}cqmin` },
      el(
        'library-tumble',
        {
          width: '100%',
          height: '100%',
          '--sx': '2.4cqmin',
          '--r0': '-16deg',
          '--r1': '18deg',
          '--sd': `${fx(between(r, 0.5, 0.9))}s`,
          '--sdelay': `${fx(-r())}s`,
        },
        PAGE
      )
    );
  }
  for (let i = 0; i < 36; i++)
    h += el(
      'library-letter',
      { ...rising([22, 52]), '--fs': `${fx(between(r, 4, 9))}cqmin` },
      ABC[Math.floor(r() * 26)]
    );
  return h;
}

// ---------------- one thing at a time ----------------

/** A bronze owl that blinks now and then, `size` px tall. */
export const owl = (size) => ornament('owl', size, 1.32, 0.94);

/** A globe on a brass stand, `size` px tall, turning. */
export const globe = (size) => ornament('globe', size, 1.22, 0.97);

/** A wall of books filling a box of `w` x `h` px. Another `seed` fills the shelves another way. */
export function bookshelves(w, h, seed = 6) {
  const r = seeded(seed);
  const m = Math.min(w, h) * (h > w ? 1.25 : 1);
  const rows = Math.max(1, Math.round(h / (m * 0.46)));
  const ch = h / rows; // a shelf's height, its board and all
  const bt = ch * 0.075; // the board's
  const live = [];
  const M = ch * 4.2; // (what the books' thickness is measured by)
  const extra = ['owl', 'globe', 'clock', 'candle', 'hourglass'];
  let art = '';
  let shades = '';
  for (let row = 0; row < rows; row++) {
    const base = (row + 1) * ch - bt;
    art += shelfRun(
      r,
      -M * 0.02,
      w + M * 0.02,
      base,
      ch - bt,
      M,
      live,
      w > ch * 1.6 ? extra[(row + seed) % 5] : '',
      row % 2 ? 'start' : 'end'
    );
    shades += `<rect y="${fx(base - ch + bt)}" width="${fx(w)}" height="${fx(ch * 0.4)}"/>`;
  }
  let boards = '';
  for (let row = 0; row < rows; row++) {
    const y = (row + 1) * ch - bt;
    boards +=
      `<rect y="${fx(y)}" width="${fx(w)}" height="${fx(bt + 1)}" style="fill:#6a4530"/>` +
      `<rect y="${fx(y)}" width="${fx(w)}" height="${fx(bt * 0.24)}" style="fill:#9a6d4a"/><rect y="${fx(y + bt * 0.8)}" width="${fx(w)}" height="${fx(bt * 0.2 + 1)}" style="fill:#2f1c14"/>`;
  }
  return box(
    w,
    h,
    screen(
      `<defs>${lin('library-top', [
        [0, '#0c0506', 0.6],
        [1, '#0c0506', 0],
      ])}</defs><rect width="${fx(w)}" height="${fx(h)}" style="fill:#2a1613"/>${art}<g style="fill:url(#library-top)">${shades}</g>${boards}`
    ) + live.join(''),
    'library-cut'
  );
}

/** A clock in a wooden case, `size` px tall, its pendulum swinging. */
export const clock = (size) => ornament('clock', size, 1.08, 0.94);

/** An open book, `size` px across, letters floating up out of it. */
export function openBook(size) {
  const r = seeded(9);
  let letters = '';
  'LETTERSPHERE'.split('').forEach((letter, i) => {
    letters += el(
      'library-rise',
      {
        left: `${fx(between(r, 24, 68))}%`,
        top: '52%',
        '--fs': `${fx(size * between(r, 0.075, 0.13))}px`,
        '--dx': `${fx(size * between(r, -0.2, 0.2))}px`,
        '--dy': `${fx(-size * between(r, 0.36, 0.48))}px`,
        '--r0': deg(between(r, -20, 20)),
        '--r1': deg(between(r, -40, 40)),
        '--delay': `${fx((-i / 12) * 6)}s`,
      },
      letter
    );
  });
  return box(size, size, `<svg class="library-whole" viewBox="0 0 120 120">${BOOK}</svg>${letters}`);
}

/** A candle in a brass holder, `size` px tall, burning. */
export const candle = (size) => ornament('candle', size, 1.3, 0.95);

/** Gilt letters drifting up over a box of `w` x `h` px. */
export function floatingLetters(w, h) {
  const r = seeded(31);
  const m = Math.min(w, h);
  const n = Math.round(14 + (12 * Math.max(w, h)) / m);
  let out = '';
  for (let i = 0; i < n; i++) {
    const d = between(r, 5, 8);
    out += el(
      'library-rise',
      {
        left: `${fx(((i * 0.618) % 1) * 94)}%`,
        top: `${fx(between(r, 30, 100))}%`,
        '--fs': `${fx(m * between(r, 0.09, 0.2))}px`,
        '--dx': `${fx(m * between(r, -0.12, 0.12))}px`,
        '--dy': `${fx(-m * between(r, 0.35, 0.7))}px`,
        '--r0': deg(between(r, -30, 30)),
        '--r1': deg(between(r, -45, 45)),
        '--d': `${fx(d)}s`,
        '--delay': `${fx(-r() * d)}s`,
      },
      'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[(i * 11 + 2) % 26]
    );
  }
  return box(
    w,
    h,
    el('library-glow', { background: 'radial-gradient(circle at 50% 70%, #7a4c2c, #41261a 75%)' }) + out,
    'library-cut'
  );
}

/** Ivy trailing from its clay pot, `size` px tall, stirring. */
export const ivy = (size) => ornament('ivy', size, 0.78, 0.42);

/** A pile of old books, `size` px across, one of them open on top. */
export function pileOfBooks(size) {
  const r = seeded(23);
  const [g, up] = pile(r, size * 0.12, size * 0.94, size * 0.76, 5, size * 4.6);
  return box(
    size,
    size,
    screen(
      `<ellipse cx="${fx(size / 2)}" cy="${fx(size * 0.945)}" rx="${fx(size * 0.44)}" ry="${fx(size * 0.035)}" style="fill:#120806;fill-opacity:.45"/>${g}<g transform="translate(${fx(size * 0.16)} ${fx(size * 0.94 - up - size * 0.5)}) scale(${fx(size / 176)})">${BOOK}</g>`
    )
  );
}

/** An hourglass, `size` px tall, its sand running. */
export const hourglass = (size) => ornament('hourglass', size, 1.56, 0.93);

/** A brass wall lamp, `size` px across, its light wavering. */
export const wallLamp = (size) =>
  box(
    size,
    size,
    `<svg class="library-whole" viewBox="0 0 100 100">${LAMP}</svg>` +
      el('library-warm', { left: '6%', top: '-6%', width: '100%', height: '100%', '--d': '3s' })
  );

/** A quill in its inkwell, `size` px tall. */
export const inkwell = (size) => ornament('inkwell', size, 1.22, 0.92);

/** A small painting in a gilt frame, `size` px across. */
export const painting = (size) => ornament('frame', size, 1.52, 0.91);

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

// Spines: cloth and leather in old colours. The last two are pale, so what's
// stamped on them is dark, not gilt.
const SPINES = [
  '#7c2f3a',
  '#2f5d50',
  '#2c4770',
  '#a87b32',
  '#2f6f7a',
  '#5a3a6a',
  '#9a4f2c',
  '#6b6b34',
  '#4d5566',
  '#8a3b2e',
  '#3b5a3a',
  '#73452f',
  '#cdbb92',
  '#b9ad8f',
];

const PALE = new Set(['#cdbb92', '#b9ad8f']);

const GILT = '#e2c170';

const BRASS = '#b8923e';

/**
 * A book standing on a shelf, seen spine on: x its left edge, base its foot.
 * `style` is how the spine is dressed: 0 double gilt lines top and bottom,
 * 1 a title label, 2 raised bands, 3 an emblem, 4 a darker head.
 */
function spine(x, base, w, h, color, style) {
  const deco = PALE.has(color) ? '#5b3f25' : GILT;
  const y = base - h;
  // a line across the spine, `t` of the way down it (0 its top, 1 its foot)
  const across = (t) => `M${fx(x + w * 0.12)} ${fx(y + h * t)}h${fx(w * 0.76)}`;
  const lines = [
    across(0.09) + across(0.13) + across(0.87) + across(0.91),
    across(0.07) + across(0.93),
    across(0.18) + across(0.36) + across(0.54) + across(0.72) + across(0.9),
    across(0.1) + across(0.9),
    across(0.22) + across(0.25),
  ][style];
  let g = `<rect x="${fx(x)}" y="${fx(y)}" width="${fx(w)}" height="${fx(h)}" rx="${fx(Math.min(1.6, w * 0.12))}" style="fill:${color}"/>`;
  if (style === 1) {
    g += `<rect x="${fx(x + w * 0.14)}" y="${fx(y + h * 0.18)}" width="${fx(w * 0.72)}" height="${fx(h * 0.22)}" style="fill:${PALE.has(color) ? '#7c2f3a' : '#ead9ad'}"/>`;
  } else if (style === 3) {
    g += `<circle cx="${fx(x + w / 2)}" cy="${fx(y + h * 0.3)}" r="${fx(w * 0.2)}" style="fill:${deco}"/>`;
  } else if (style === 4) {
    g += `<rect x="${fx(x)}" y="${fx(y)}" width="${fx(w)}" height="${fx(h * 0.2)}" rx="${fx(Math.min(1.6, w * 0.12))}" style="fill:#000;fill-opacity:.25"/>`;
  }
  return (
    g +
    `<path d="${lines}" style="stroke:${deco};stroke-opacity:.85;stroke-width:${fx(Math.max(0.6, w * 0.07))}"/>` +
    // a spine is round: darker towards one edge, a line of light near the other
    `<rect x="${fx(x)}" y="${fx(y)}" width="${fx(w * 0.22)}" height="${fx(h)}" style="fill:#000;fill-opacity:.2"/>` +
    `<rect x="${fx(x + w * 0.74)}" y="${fx(y)}" width="${fx(w * 0.1)}" height="${fx(h)}" style="fill:#fff;fill-opacity:.11"/>`
  );
}

/** Books lying flat in a pile `len` long, `n` high. Returns the picture and how high it stands. */
function pile(r, x, base, len, n, M) {
  let g = '';
  let y = base;
  for (let i = 0; i < n; i++) {
    const t = M * between(r, 0.017, 0.027);
    const l = len * between(r, 0.8, 1);
    const x0 = x + (len - l) * r();
    const color = pick(r, SPINES);
    y -= t;
    // a line across the lying book's spine, `f` of the way along it
    const across = (f) => `M${fx(x0 + l * f)} ${fx(y)}v${fx(t)}`;
    g +=
      `<rect x="${fx(x0)}" y="${fx(y)}" width="${fx(l)}" height="${fx(t)}" rx="1.2" style="fill:${color}"/>` +
      `<path d="${across(0.1) + across(0.14) + across(0.86) + across(0.9)}" style="stroke:${PALE.has(color) ? '#5b3f25' : GILT};stroke-opacity:.8;stroke-width:${fx(Math.max(0.6, t * 0.08))}"/>` +
      `<rect x="${fx(x0)}" y="${fx(y)}" width="${fx(l)}" height="${fx(t * 0.22)}" style="fill:#fff;fill-opacity:.1"/>` +
      `<rect x="${fx(x0)}" y="${fx(y + t * 0.74)}" width="${fx(l)}" height="${fx(t * 0.26)}" style="fill:#000;fill-opacity:.22"/>`;
  }
  return [g, base - y];
}

// The world's lands for the globe, on a strip 200 x 100 units: each a list of
// its corners, longitude and latitude in turn.
const LANDS = [
  // North America and Greenland
  [
    -166, 66, -140, 70, -115, 70, -95, 73, -82, 69, -78, 62, -64, 60, -55, 51, -66, 44, -75, 38, -81, 26, -84,
    30, -97, 27, -97, 20, -88, 21, -79, 9, -88, 13, -105, 20, -114, 31, -123, 38, -125, 49, -135, 58, -152,
    60, -165, 55,
  ],
  [-56, 82, -26, 83, -20, 72, -42, 60, -53, 67],
  // South America
  [
    -78, 8, -62, 11, -50, 1, -35, -7, -40, -22, -56, -35, -66, -45, -69, -54, -75, -48, -71, -30, -71, -18,
    -81, -5,
  ],
  // Africa and Madagascar
  [
    -17, 14, -16, 24, -7, 35, 10, 37, 20, 31, 32, 31, 38, 20, 44, 11, 51, 11, 41, -4, 40, -16, 33, -27, 26,
    -34, 18, -34, 12, -17, 9, 1, 4, 6, -8, 5,
  ],
  [44, -24, 47, -25, 50, -15, 46, -16],
  // Europe and Asia, with Britain, Japan and the islands to the south
  [
    -9, 37, -9, 43, -2, 44, -3, 48, 5, 53, 9, 57, 5, 61, 15, 69, 28, 71, 45, 67, 68, 72, 100, 77, 140, 73,
    178, 69, 163, 60, 157, 52, 153, 59, 138, 54, 133, 43, 127, 36, 121, 38, 122, 30, 110, 20, 107, 10, 103, 2,
    98, 12, 90, 22, 80, 15, 77, 8, 72, 20, 60, 25, 57, 20, 45, 13, 35, 30, 36, 36, 27, 37, 24, 38, 19, 41, 13,
    45, 17, 39, 9, 44, 0, 39, -5, 36,
  ],
  [-5, 50, 1, 52, -3, 58, -6, 56],
  [131, 32, 140, 36, 143, 43, 138, 38],
  [96, 5, 105, -5, 114, -8, 106, -3],
  [109, 1, 117, 6, 116, -4],
  [131, -1, 143, -4, 150, -10, 139, -8],
  // Australia and New Zealand
  [
    114, -23, 123, -17, 131, -12, 136, -15, 142, -11, 146, -19, 153, -27, 150, -37, 140, -38, 131, -32, 116,
    -35,
  ],
  [167, -46, 174, -41, 177, -38, 172, -44],
  // Antarctica
  [-180, -76, -120, -73, -60, -66, 0, -70, 60, -67, 140, -67, 180, -76, 180, -90, -180, -90],
];

const WORLD = LANDS.map((land) => {
  let d = '';
  for (let i = 0; i < land.length; i += 2)
    d += `${i ? 'L' : 'M'}${fx((land[i] + 180) / 1.8)} ${fx((90 - land[i + 1]) / 1.8)}`;
  return `${d}Z`;
}).join('');

// Things kept on the shelves among the books. Each is drawn standing on
// `base` around `cx`, sized to a shelf `s` high, and takes `w` shelf-heights
// of room. A moving part is pushed onto `live` (HTML put over the picture, and over the wall's
// shade: `dark` is how dark that is there).
const ORNAMENTS = {
  // a bracket clock, its pendulum swinging behind a little window
  clock: {
    w: 0.62,
    draw(r, cx, base, s, live) {
      const cw = s * 0.5;
      const sh = s * 0.56; // where the case's shoulders are
      const dy = base - sh - s * 0.04;
      let ticks = '';
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ticks += `M${fx(cx + Math.cos(a) * cw * 0.27)} ${fx(dy + Math.sin(a) * cw * 0.27)}L${fx(cx + Math.cos(a) * cw * 0.33)} ${fx(dy + Math.sin(a) * cw * 0.33)}`;
      }
      const wy = base - s * 0.36; // the window's top
      const pl = s * 0.24; // the pendulum's length
      live.push(
        el(
          'library-pend',
          {
            left: `${fx(cx - s * 0.05)}px`,
            top: `${fx(wy + s * 0.01)}px`,
            width: `${fx(s * 0.1)}px`,
            height: `${fx(pl)}px`,
          },
          `<svg viewBox="0 0 20 48"><path d="M10 0V36" style="stroke:${GILT};stroke-width:1.6"/><circle cx="10" cy="39" r="7" style="fill:${GILT}"/><circle cx="8" cy="37" r="2.4" style="fill:#fff;fill-opacity:.5"/></svg>`
        )
      );
      return (
        `<rect x="${fx(cx - cw * 0.6)}" y="${fx(base - s * 0.05)}" width="${fx(cw * 1.2)}" height="${fx(s * 0.05)}" style="fill:#4f2f1d"/>` +
        `<path d="M${fx(cx - cw / 2)} ${fx(base - s * 0.05)}V${fx(base - sh)}A${fx(cw / 2)} ${fx(cw / 2)} 0 0 1 ${fx(cx + cw / 2)} ${fx(base - sh)}V${fx(base - s * 0.05)}Z" style="fill:#7d4c2e;stroke:#4a2b1a;stroke-width:${fx(Math.max(1, s * 0.014))}"/>` +
        `<circle cx="${fx(cx)}" cy="${fx(dy)}" r="${fx(cw * 0.37)}" style="fill:#f3e6c4;stroke:${GILT};stroke-width:${fx(Math.max(1, s * 0.02))}"/>` +
        `<path d="${ticks}" style="stroke:#3a2416;stroke-width:${fx(Math.max(0.7, s * 0.008))}"/>` +
        `<path d="M${fx(cx)} ${fx(dy)}L${fx(cx - cw * 0.14)} ${fx(dy - cw * 0.11)}M${fx(cx)} ${fx(dy)}L${fx(cx + cw * 0.2)} ${fx(dy - cw * 0.14)}" style="stroke:#2b1a12;stroke-width:${fx(Math.max(1, s * 0.016))};stroke-linecap:round"/>` +
        `<rect x="${fx(cx - cw * 0.27)}" y="${fx(wy)}" width="${fx(cw * 0.54)}" height="${fx(s * 0.27)}" rx="2" style="fill:#1b110f;stroke:${GILT};stroke-opacity:.7;stroke-width:${fx(Math.max(0.7, s * 0.01))}"/>`
      );
    },
  },
  // a globe on a brass stand, turning
  globe: {
    w: 0.7,
    draw(r, cx, base, s, live) {
      const gr = s * 0.27;
      const cy = base - s * 0.47;
      live.push(
        el(
          'library-globe',
          {
            left: `${fx(cx - gr)}px`,
            top: `${fx(cy - gr)}px`,
            width: `${fx(gr * 2)}px`,
            height: `${fx(gr * 2)}px`,
            '--d': '36s',
          },
          // (the world twice, end to end, so that the turning never shows a join)
          `<svg viewBox="0 0 400 100"><rect width="400" height="100" style="fill:#2f7391"/><path d="M0 26.7H400M0 50H400M0 73.3H400" style="stroke:#fff;stroke-opacity:.16;stroke-width:.7"/><g style="fill:#9cbd72;stroke:#9cbd72;stroke-width:1.6;stroke-linejoin:round"><path d="${WORLD}"/><path d="${WORLD}" transform="translate(200 0)"/></g></svg>`
        )
      );
      return (
        `<ellipse cx="${fx(cx)}" cy="${fx(base - s * 0.025)}" rx="${fx(s * 0.17)}" ry="${fx(s * 0.03)}" style="fill:#8a6a2c"/>` +
        `<rect x="${fx(cx - s * 0.018)}" y="${fx(base - s * 0.2)}" width="${fx(s * 0.036)}" height="${fx(s * 0.18)}" style="fill:${BRASS}"/>` +
        `<circle cx="${fx(cx)}" cy="${fx(cy)}" r="${fx(gr * 1.1)}" style="fill:none;stroke:${BRASS};stroke-width:${fx(Math.max(1, s * 0.025))}"/>` +
        `<circle cx="${fx(cx)}" cy="${fx(cy)}" r="${fx(gr)}" style="fill:#2f7391"/>`
      );
    },
  },
  // a candle in a brass holder, its flame alive
  candle: {
    w: 0.42,
    draw(r, cx, base, s, live) {
      const top = base - s * 0.44; // the top of the wax
      const fw = s * 0.11;
      const fh = s * 0.21;
      const R = s * 0.62;
      live.push(
        el('library-warm', {
          left: `${fx(cx - R)}px`,
          top: `${fx(top - fh * 0.6 - R)}px`,
          width: `${fx(R * 2)}px`,
          height: `${fx(R * 2)}px`,
          '--d': `${fx(between(r, 1.4, 2.2))}s`,
          '--delay': `${fx(-r() * 2)}s`,
        }),
        el(
          'library-flame',
          {
            left: `${fx(cx - fw / 2)}px`,
            top: `${fx(top - s * 0.025 - fh)}px`,
            width: `${fx(fw)}px`,
            height: `${fx(fh)}px`,
            '--d': `${fx(between(r, 0.5, 0.8))}s`,
          },
          '<svg viewBox="0 0 20 40"><path d="M10 0C16 12 20 20 20 28A10 11 0 0 1 0 28C0 20 4 12 10 0Z" style="fill:#ffb13b"/><path d="M10 12C14 20 15.5 25 15.5 30A5.5 7 0 0 1 4.5 30C4.5 25 6 20 10 12Z" style="fill:#fff3bf"/></svg>'
        )
      );
      return (
        `<ellipse cx="${fx(cx)}" cy="${fx(base - s * 0.02)}" rx="${fx(s * 0.15)}" ry="${fx(s * 0.03)}" style="fill:#8f6f2c"/>` +
        `<path d="M${fx(cx - s * 0.07)} ${fx(base - s * 0.02)}L${fx(cx - s * 0.055)} ${fx(base - s * 0.09)}H${fx(cx + s * 0.055)}L${fx(cx + s * 0.07)} ${fx(base - s * 0.02)}Z" style="fill:${BRASS}"/>` +
        `<circle cx="${fx(cx + s * 0.16)}" cy="${fx(base - s * 0.05)}" r="${fx(s * 0.035)}" style="fill:none;stroke:${BRASS};stroke-width:${fx(Math.max(1, s * 0.016))}"/>` +
        `<rect x="${fx(cx - s * 0.045)}" y="${fx(top)}" width="${fx(s * 0.09)}" height="${fx(s * 0.36)}" rx="${fx(s * 0.01)}" style="fill:#f3e8ce"/>` +
        `<rect x="${fx(cx + s * 0.012)}" y="${fx(top)}" width="${fx(s * 0.033)}" height="${fx(s * 0.36)}" style="fill:#b99a68;fill-opacity:.45"/>` +
        // wax that ran down, and the wick
        `<path d="M${fx(cx - s * 0.045)} ${fx(top)}v${fx(s * 0.14)}q${fx(s * 0.012)} ${fx(s * 0.03)} ${fx(s * 0.024)} 0V${fx(top)}Z" style="fill:#fff7e3"/>` +
        `<path d="M${fx(cx)} ${fx(top)}v${fx(-s * 0.03)}" style="stroke:#2b1a12;stroke-width:${fx(Math.max(0.8, s * 0.01))}"/>`
      );
    },
  },
  // ivy in a clay pot, trailing down over the shelf below
  ivy: {
    w: 0.5,
    draw(r, cx, base, s, live, dark = 0) {
      // one ivy leaf at (x, y), turned `a` degrees and `k` times its size
      const leaf = (x, y, a, k) =>
        `<path transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(a)}) scale(${fx(k)})" d="M0 0C-5-3-6-9 0-13C6-9 5-3 0 0Z"/>`;
      /** `colour` as dark as the wall is there, for the part that trails. */
      const shade = (colour) => mix(colour, '#0e0608', dark * 0.85);
      let vines = '';
      let leaves = '';
      for (let v = 0; v < 4; v++) {
        const x0 = 30 + (v - 1.5) * 7;
        const len = between(r, 50, 96);
        const sway = between(r, 5, 11) * (v % 2 ? 1 : -1);
        vines += `M${fx(x0)} 4C${fx(x0 + sway)} ${fx(len * 0.3)} ${fx(x0 - sway)} ${fx(len * 0.65)} ${fx(x0 + sway * 0.4)} ${fx(len)}`;
        for (let k = 1; k <= 7; k++) {
          const t = k / 7;
          // (a point on that curve)
          const u = 1 - t;
          const x =
            u * u * u * x0 +
            3 * u * u * t * (x0 + sway) +
            3 * u * t * t * (x0 - sway) +
            t * t * t * (x0 + sway * 0.4);
          const y = u * u * u * 4 + 3 * u * u * t * len * 0.3 + 3 * u * t * t * len * 0.65 + t * t * t * len;
          leaves += leaf(
            x,
            y,
            (k % 2 ? 1 : -1) * between(r, 60, 120),
            between(r, 0.5, 0.85) * (1.1 - t * 0.35)
          );
        }
      }
      live.push(
        el(
          'library-ivy',
          {
            left: `${fx(cx - s * 0.3)}px`,
            top: `${fx(base - s * 0.27)}px`,
            width: `${fx(s * 0.6)}px`,
            height: `${fx(s)}px`,
            '--d': `${fx(between(r, 4.5, 6.5))}s`,
            '--delay': `${fx(-r() * 6)}s`,
            '--a': '2deg',
          },
          `<svg viewBox="0 0 60 100" style="overflow:visible"><path d="${vines}" style="fill:none;stroke:${shade('#3c6b3a')};stroke-width:1.2;stroke-linecap:round"/><g style="fill:${shade('#5b9a53')}">${leaves}</g></svg>`
        )
      );
      // the pot, and the leaves standing up out of it: side by side like a fan, taller and darker ones
      // between them at the back, each with a vein down its middle
      const [behind, front] = [[], []];
      /** One that stands `t` of the way from the middle (-0.5: left, 0.5: right), `k` times its size. */
      const upright = (t, k, colour) =>
        `<g transform="translate(${fx(cx + t * s * 0.2)} ${fx(base - s * 0.24)}) rotate(${fx(t * 118)}) scale(${fx((k * s) / 100)})">` +
        `<path d="M0 0C-5-3-6-9 0-13C6-9 5-3 0 0Z" style="fill:${colour}"/>` +
        `<path d="M0 0V-10" style="stroke:#24482a;stroke-width:.6;stroke-opacity:.6"/></g>`;
      for (let i = 0; i < 7; i++) {
        const t = (i + between(r, 0.3, 0.7)) / 7 - 0.5;
        front.push(upright(t, between(r, 1, 1.4), r() < 0.5 ? '#4a8446' : '#5b9a53'));
        if (i) behind.push(upright(i / 7 - 0.5, i % 2 ? 1.55 : 1.85, i % 2 ? '#386b39' : '#2f5c31'));
      }
      const up = behind.join('') + front.join('');
      return (
        up +
        `<path d="M${fx(cx - s * 0.14)} ${fx(base - s * 0.24)}H${fx(cx + s * 0.14)}L${fx(cx + s * 0.1)} ${fx(base)}H${fx(cx - s * 0.1)}Z" style="fill:#b5653a"/>` +
        `<rect x="${fx(cx - s * 0.155)}" y="${fx(base - s * 0.27)}" width="${fx(s * 0.31)}" height="${fx(s * 0.05)}" rx="1.5" style="fill:#c9774a"/>` +
        `<path d="M${fx(cx + s * 0.03)} ${fx(base - s * 0.22)}H${fx(cx + s * 0.14)}L${fx(cx + s * 0.1)} ${fx(base)}H${fx(cx + s * 0.05)}Z" style="fill:#000;fill-opacity:.18"/>`
      );
    },
  },
  // a bronze owl that blinks now and then
  owl: {
    w: 0.52,
    draw(r, cx, base, s, live) {
      const er = s * 0.062; // an eye's radius
      const ey = base - s * 0.5;
      // (rows of feathers down its breast: three, two, then three again)
      let feathers = '';
      for (let row = 0; row < 4; row++) {
        const n = row % 2 ? 2 : 3;
        for (let k = 0; k < n; k++) {
          const x = cx + (k - (n - 1) / 2) * s * 0.062;
          const y = base - s * 0.335 + row * s * 0.062;
          feathers += `M${fx(x - s * 0.027)} ${fx(y)}q${fx(s * 0.027)} ${fx(s * 0.045)} ${fx(s * 0.054)} 0`;
        }
      }
      for (const side of [-1, 1]) {
        live.push(
          el('library-lid', {
            left: `${fx(cx + side * s * 0.085 - er)}px`,
            top: `${fx(ey - er)}px`,
            width: `${fx(er * 2)}px`,
            height: `${fx(er * 2)}px`,
            '--delay': `${fx(-r() * 2)}s`,
          })
        );
      }
      return (
        `<rect x="${fx(cx - s * 0.16)}" y="${fx(base - s * 0.04)}" width="${fx(s * 0.32)}" height="${fx(s * 0.04)}" rx="1" style="fill:#3d2a1c"/>` +
        // ear tufts, body, its paler breast, wings and claws (in units of a hundredth of a shelf)
        `<g transform="translate(${fx(cx)} ${fx(base)}) scale(${+(s / 100).toFixed(4)})">` +
        '<path d="M-16 -50L-17 -68L-5 -60ZM16 -50L17 -68L5 -60Z" style="fill:#7a5a2e"/>' +
        '<path d="M0 -63C22 -63 20 -20 13 -4H-13C-20 -20 -22 -63 0 -63Z" style="fill:#94703a"/>' +
        '<path d="M0 -41C10 -41 12.4 -30 11 -19C10 -11 6 -6 0 -5C-6 -6 -10 -11 -11 -19C-12.4 -30 -10 -41 0 -41Z" style="fill:#b08a4c"/>' +
        '<path d="M-16.8 -42C-19.6 -26 -17.4 -12 -12.4 -4.6C-9.4 -14 -9 -30 -16.8 -42ZM16.8 -42C19.6 -26 17.4 -12 12.4 -4.6C9.4 -14 9 -30 16.8 -42Z" style="fill:#6c4f28"/>' +
        '<path d="M-14.6 -14L-11.4 -19M-15.8 -21L-12 -26.6M-16.2 -28.4L-12.8 -33.6M14.6 -14L11.4 -19M15.8 -21L12 -26.6M16.2 -28.4L12.8 -33.6" style="fill:none;stroke:#8f6d39;stroke-width:1;stroke-linecap:round"/>' +
        '<path d="M-7.6 -4V-6.6M-5.4 -4V-7M-3.2 -4V-6.6M7.6 -4V-6.6M5.4 -4V-7M3.2 -4V-6.6" style="stroke:#d6aa4a;stroke-width:1.8;stroke-linecap:round"/>' +
        '<path d="M-16.4 -59.6C-11 -58.6 -4 -55.6 0 -50.4C4 -55.6 11 -58.6 16.4 -59.6C12 -56 6 -52 1.6 -46.4H-1.6C-6 -52 -12 -56 -16.4 -59.6Z" style="fill:#7a5a2e"/></g>' +
        `<path d="${feathers}" style="fill:none;stroke:#6c4f28;stroke-width:${fx(Math.max(0.7, s * 0.012))};stroke-linecap:round"/>` +
        // eyes and beak
        [-1, 1]
          .map(
            (side) =>
              `<circle cx="${fx(cx + side * s * 0.085)}" cy="${fx(ey)}" r="${fx(er)}" style="fill:#f6e7b6;stroke:${GILT};stroke-width:${fx(Math.max(0.8, s * 0.014))}"/>` +
              `<circle cx="${fx(cx + side * s * 0.085)}" cy="${fx(ey)}" r="${fx(er * 0.48)}" style="fill:#1c1410"/>`
          )
          .join('') +
        `<path d="M${fx(cx - s * 0.025)} ${fx(ey + s * 0.04)}H${fx(cx + s * 0.025)}L${fx(cx)} ${fx(ey + s * 0.1)}Z" style="fill:#d6aa4a"/>`
      );
    },
  },
  // an hourglass, part run through
  hourglass: {
    w: 0.4,
    draw(r, cx, base, s) {
      const a = s * 0.1; // half the glass's width
      const n = s * 0.012; // half the neck's
      const y1 = base - s * 0.52;
      const y2 = base - s * 0.05;
      const ym = (y1 + y2) / 2;
      // one of the hourglass's two wooden ends: a bar across at height y
      const bar = (y) =>
        `<rect x="${fx(cx - s * 0.14)}" y="${fx(y)}" width="${fx(s * 0.28)}" height="${fx(s * 0.045)}" rx="1.5" style="fill:#6a4530"/><rect x="${fx(cx - s * 0.13)}" y="${fx(y + s * 0.005)}" width="${fx(s * 0.26)}" height="${fx(s * 0.011)}" rx="1" style="fill:#a1744f"/>`;
      return (
        `<path d="M${fx(cx - s * 0.12)} ${fx(y1)}V${fx(y2)}M${fx(cx + s * 0.12)} ${fx(y1)}V${fx(y2)}" style="stroke:#8a5e3c;stroke-width:${fx(Math.max(1, s * 0.02))}"/>` +
        // sand below (a heap), above (what's left) and falling
        `<path d="M${fx(cx - a * 0.86)} ${fx(y2)}Q${fx(cx)} ${fx(y2 - s * 0.2)} ${fx(cx + a * 0.86)} ${fx(y2)}Z" style="fill:#e6c57c"/>` +
        `<path d="M${fx(cx - a * 0.5)} ${fx(ym - s * 0.09)}H${fx(cx + a * 0.5)}L${fx(cx)} ${fx(ym - s * 0.005)}Z" style="fill:#e6c57c"/>` +
        `<path d="M${fx(cx)} ${fx(ym)}V${fx(y2 - s * 0.08)}" style="stroke:#e6c57c;stroke-width:${fx(Math.max(0.7, s * 0.008))}"/>` +
        `<path d="M${fx(cx - a)} ${fx(y1)}C${fx(cx - a)} ${fx(ym - s * 0.08)} ${fx(cx - n)} ${fx(ym - s * 0.04)} ${fx(cx - n)} ${fx(ym)}C${fx(cx - n)} ${fx(ym + s * 0.04)} ${fx(cx - a)} ${fx(ym + s * 0.08)} ${fx(cx - a)} ${fx(y2)}H${fx(cx + a)}C${fx(cx + a)} ${fx(ym + s * 0.08)} ${fx(cx + n)} ${fx(ym + s * 0.04)} ${fx(cx + n)} ${fx(ym)}C${fx(cx + n)} ${fx(ym - s * 0.04)} ${fx(cx + a)} ${fx(ym - s * 0.08)} ${fx(cx + a)} ${fx(y1)}Z" style="fill:#cfe8ef;fill-opacity:.2;stroke:#e6f3f6;stroke-opacity:.6;stroke-width:${fx(Math.max(0.7, s * 0.01))}"/>` +
        bar(y1 - s * 0.045) +
        bar(y2)
      );
    },
  },
  // a small painting in a gilt frame, leaning back against the wall
  frame: {
    w: 0.56,
    draw(r, cx, base, s) {
      const w = s * 0.44;
      const h = s * 0.54;
      const x = cx - w / 2;
      const y = base - h;
      const m = w * 0.13; // the frame's width
      return (
        `<g transform="rotate(${fx(between(r, -4, 4))} ${fx(cx)} ${fx(base)})">` +
        `<rect x="${fx(x)}" y="${fx(y)}" width="${fx(w)}" height="${fx(h)}" rx="1.5" style="fill:${BRASS}"/>` +
        `<rect x="${fx(x + m * 0.4)}" y="${fx(y + m * 0.4)}" width="${fx(w - m * 0.8)}" height="${fx(h - m * 0.8)}" style="fill:none;stroke:#e9cf86;stroke-width:${fx(Math.max(0.6, m * 0.16))}"/>` +
        `<rect x="${fx(x + m)}" y="${fx(y + m)}" width="${fx(w - m * 2)}" height="${fx(h - m * 2)}" style="fill:#a9cbd3"/>` +
        `<circle cx="${fx(x + w * 0.64)}" cy="${fx(y + h * 0.36)}" r="${fx(w * 0.08)}" style="fill:#f6d57a"/>` +
        `<path d="M${fx(x + m)} ${fx(y + h * 0.62)}Q${fx(x + w * 0.36)} ${fx(y + h * 0.42)} ${fx(x + w * 0.56)} ${fx(y + h * 0.6)}T${fx(x + w - m)} ${fx(y + h * 0.56)}V${fx(y + h - m)}H${fx(x + m)}Z" style="fill:#5f8a5a"/>` +
        `<path d="M${fx(x + m)} ${fx(y + h * 0.74)}Q${fx(x + w * 0.5)} ${fx(y + h * 0.62)} ${fx(x + w - m)} ${fx(y + h * 0.76)}V${fx(y + h - m)}H${fx(x + m)}Z" style="fill:#3f6b46"/>` +
        '</g>'
      );
    },
  },
  // an inkwell with a quill standing in it
  inkwell: {
    w: 0.5,
    draw(r, cx, base, s) {
      const bw = s * 0.2;
      const bh = s * 0.15;
      const x = cx - s * 0.08;
      // the quill: from the bottle's mouth, up and away to the right
      const qx = x;
      const qy = base - bh - s * 0.03;
      return (
        `<g transform="rotate(24 ${fx(qx)} ${fx(qy)})">` +
        `<path d="M${fx(qx)} ${fx(qy + s * 0.03)}V${fx(qy - s * 0.56)}" style="stroke:#e9dfc6;stroke-width:${fx(Math.max(0.8, s * 0.012))};stroke-linecap:round"/>` +
        `<path d="M${fx(qx)} ${fx(qy - s * 0.12)}C${fx(qx - s * 0.09)} ${fx(qy - s * 0.2)} ${fx(qx - s * 0.085)} ${fx(qy - s * 0.44)} ${fx(qx)} ${fx(qy - s * 0.58)}C${fx(qx + s * 0.085)} ${fx(qy - s * 0.44)} ${fx(qx + s * 0.09)} ${fx(qy - s * 0.2)} ${fx(qx)} ${fx(qy - s * 0.12)}Z" style="fill:#f4ecd6"/>` +
        `<path d="M${fx(qx)} ${fx(qy - s * 0.12)}C${fx(qx + s * 0.09)} ${fx(qy - s * 0.2)} ${fx(qx + s * 0.085)} ${fx(qy - s * 0.44)} ${fx(qx)} ${fx(qy - s * 0.58)}Z" style="fill:#d9ceb2"/>` +
        '</g>' +
        `<rect x="${fx(x - bw / 2)}" y="${fx(base - bh)}" width="${fx(bw)}" height="${fx(bh)}" rx="${fx(s * 0.02)}" style="fill:#1f2a44"/>` +
        `<rect x="${fx(x - bw * 0.3)}" y="${fx(base - bh - s * 0.04)}" width="${fx(bw * 0.6)}" height="${fx(s * 0.05)}" rx="1" style="fill:#2c3a5c"/>` +
        `<rect x="${fx(x - bw * 0.36)}" y="${fx(base - bh * 0.8)}" width="${fx(bw * 0.14)}" height="${fx(bh * 0.6)}" style="fill:#fff;fill-opacity:.22"/>`
      );
    },
  },
};

// (the ones that can turn up anywhere; the rest are placed, one or two each)
const SMALL_ORNAMENTS = ['hourglass', 'frame', 'inkwell'];

/**
 * One shelf's contents between x0 and x1, standing on `base` with `clear`
 * head room: books upright (singly, in matching sets, now and then one
 * leaning on its neighbours), piles lying flat, small things, gaps.
 * `special` is an ornament that must be there (at the `side` end); `plain`
 * keeps other ornaments off the shelf, and `behind` ([from, to]) out of the
 * way of the ladder, which would hide them. `dark`: how dark the wall's shade is there (0-1).
 */
function shelfRun(r, x0, x1, base, clear, M, live, special, side, plain = false, behind = [0, 0], dark = 0) {
  let g = '';
  let x = x0 + M * 0.005;
  let end = x1 - M * 0.005;
  const gap = M * 0.012;
  if (special) {
    const w = ORNAMENTS[special].w * clear;
    if (side === 'start') {
      g += ORNAMENTS[special].draw(r, x + w / 2, base, clear, live, dark);
      x += w + gap;
    } else {
      g += ORNAMENTS[special].draw(r, end - w / 2, base, clear, live, dark);
      end -= w + gap;
    }
  }
  let set = null; // a run of matching volumes still to draw
  let small = !!special || plain; // (one ornament a shelf is plenty; none where `plain`)
  let last = 0; // the height of the book just drawn (0: none to lean on)
  while (x < end - M * 0.02) {
    const left = end - x;
    if (set) {
      g += spine(x, base, set.w, set.h, set.color, set.style);
      x += set.w;
      last = set.h;
      if (--set.n <= 0) set = null;
      continue;
    }
    const roll = r();
    if (roll < 0.13 && left > M * 0.14) {
      set = {
        n: 3 + Math.floor(r() * 4),
        w: M * between(r, 0.024, 0.036),
        h: clear * between(r, 0.7, 0.92),
        color: pick(r, SPINES),
        style: Math.floor(r() * 5),
      };
      continue;
    }
    if (roll < 0.2 && left > M * 0.13) {
      const len = Math.min(left - gap, M * between(r, 0.085, 0.12));
      g += pile(r, x + gap * 0.5, base, len, 2 + Math.floor(r() * 3), M)[0];
      x += len + gap * 1.5;
      last = 0;
      continue;
    }
    if (roll < 0.27 && !small) {
      const kind = pick(r, SMALL_ORNAMENTS);
      const w = ORNAMENTS[kind].w * clear;
      if (left > w + gap && (x > behind[1] || x + w < behind[0])) {
        g += ORNAMENTS[kind].draw(r, x + gap * 0.5 + w / 2, base, clear, live);
        x += w + gap;
        small = true;
        last = 0;
        continue;
      }
    }
    if (roll < 0.31) {
      x += M * between(r, 0.008, 0.03);
      last = 0;
      continue;
    }
    const w = M * between(r, 0.02, 0.04);
    const h = clear * between(r, 0.58, 0.94);
    // now and then a book has slumped against the ones before it
    const lean = between(r, 9, 16);
    const reach = h * Math.sin((lean * Math.PI) / 180);
    if (r() < 0.1 && last > h * 0.8 && left > reach + w + gap) {
      g += `<g transform="rotate(${fx(-lean)} ${fx(x + reach)} ${fx(base)})">${spine(x + reach, base, w, h, pick(r, SPINES), Math.floor(r() * 5))}</g>`;
      x += reach + w + gap * 0.6;
      last = 0;
      continue;
    }
    if (w > left) break;
    g += spine(x, base, w, h, pick(r, SPINES), Math.floor(r() * 5));
    x += w;
    last = h;
  }
  return g;
}

/** A loose page with writing on it, 40 x 52 units. */
const PAGE =
  '<svg viewBox="0 0 40 52"><path d="M2 4Q20 -1 38 3V48Q20 44 2 50Z" style="fill:#f7ecd0"/><path d="M27 1.4Q33 1.6 38 3V48Q33 47 27 46.8Z" style="fill:#d9c398;fill-opacity:.6"/><path d="M7 11.6Q20 8 32 10M7 18.6Q20 15 32 17M7 25.6Q20 22 32 24M7 32.6Q20 29 32 31M7 39.6Q15 37 22 37.4" style="fill:none;stroke:#8a6a4a;stroke-width:1.7;stroke-linecap:round"/></svg>';

/** One of the things kept on the shelves, in a box `size` px across: `k` times as big as it would be on a shelf that high, its foot `foot` of the way down. */
function ornament(name, size, k, foot) {
  const live = []; // (its moving parts)
  const art = ORNAMENTS[name].draw(seeded(4), size / 2, size * foot, size * k, live);
  return box(size, size, screen(art) + live.join(''));
}
// an open book, in a 120 x 120 box
const BOOK = (() => {
  let lines = '';
  for (let i = 0; i < 7; i++) {
    const y = 60.5 + i * 4.4;
    // (each follows the curve of the page; the last on the right is short)
    lines += `M17 ${fx(y - 2.6)}C28 ${fx(y - 5)} 42 ${fx(y - 4)} 53 ${fx(y + 3)}M67 ${fx(y + 3)}C78 ${fx(y - 4)} ${i === 6 ? `82 ${fx(y - 4.6)} 88 ${fx(y - 4.4)}` : `92 ${fx(y - 5)} 103 ${fx(y - 2.6)}`}`;
  }
  return (
    '<ellipse cx="60" cy="102" rx="52" ry="6" style="fill:#120806;fill-opacity:.4"/>' +
    '<path d="M6 55L60 63L114 55V95L64 104Q60 106 56 104L6 95Z" style="fill:#7c2f3a"/><path d="M6 91L56 100Q60 102 64 100L114 91V95L64 104Q60 106 56 104L6 95Z" style="fill:#551f28"/>' +
    '<path d="M10 53C26 47 46 49 60 60C74 49 94 47 110 53V93C94 87 74 89 60 100C46 89 26 87 10 93Z" style="fill:#d8c194"/>' +
    '<path d="M12 51C28 45 47 47 60 58V97C47 86 28 84 12 90ZM108 51C92 45 73 47 60 58V97C73 86 92 84 108 90Z" style="fill:#f8edd2"/>' +
    '<path d="M60 58V97C56 93.6 52 91 48 89.4V50.6C52.4 52.2 56.4 54.8 60 58ZM60 58V97C61.6 95.6 63.4 94.4 65 93.2V54.2C63.2 55.4 61.6 56.6 60 58Z" style="fill:#b99a68;fill-opacity:.35"/>' +
    `<path d="${lines}" style="fill:none;stroke:#8a6a4a;stroke-width:1.3;stroke-linecap:round"/>` +
    '<path d="M61 57L64.6 55V108L62.6 105.6L60.6 108.6Z" style="fill:#c9432b"/>'
  );
})();
// a wall lamp, in a 100 x 100 box: a brass plate and arm, and a glass globe alight
const LAMP =
  '<ellipse cx="20" cy="66" rx="9" ry="25" style="fill:#96712a"/><ellipse cx="18.6" cy="65" rx="7" ry="22" style="fill:#d2aa52"/><circle cx="19" cy="50" r="1.8" style="fill:#96712a"/><circle cx="19" cy="82" r="1.8" style="fill:#96712a"/>' +
  '<path d="M20 68C36 92 57 88 57 66" style="fill:none;stroke:#96712a;stroke-width:7;stroke-linecap:round"/><path d="M20 67C36 90 56 86.6 56 66" style="fill:none;stroke:#d2aa52;stroke-width:4;stroke-linecap:round"/>' +
  '<path d="M42 58H72L66 71H48Z" style="fill:#d2aa52"/><path d="M59 58H72L66 71H58Z" style="fill:#96712a"/><circle cx="57" cy="37" r="24" style="fill:#ffe5a8"/><circle cx="57" cy="39.6" r="14" style="fill:#fffbea"/><path d="M41 28C43.4 22 48 18.4 53 17.6" style="fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round"/>';

// ---------------- small helpers ----------------

let drawings = 0;
/** Give what's in a drawing (its gradients and clip paths) ids that no other drawing on the page has: they end in its number. */
function own(html, n = ++drawings) {
  return html.replace(/( id="|url\(#|href="#)([\w-]+)/g, `$1$2-${n}`);
}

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
function fx(n) {
  return Math.round(n * 100) / 100;
}
/**
 * A <div> of a scene, as HTML (library.css places it absolutely). `cls`: its classes;
 * `vars`: what goes in its style attribute, CSS properties (left, width...) and the variables its
 * animation reads (--d, --delay...); `inner`: what's in it.
 */
function el(cls, vars, inner = '') {
  const style = Object.entries(vars)
    .map(([k, v]) => `${k}:${v}`)
    .join(';');
  return `<div class="${cls}" style="${style}">${inner}</div>`;
}
/** A random number from a to b. */
function between(r, a, b) {
  return a + r() * (b - a);
}
/** An angle for CSS: 12.345 -> "12.35deg". */
const deg = (d) => `${fx(d)}deg`;
/** One of a list, at random. */
const pick = (r, list) => list[Math.floor(r() * list.length)];
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'library-full') =>
  `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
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
/**
 * A colour gradient for <defs>, from (x1, y1) to (x2, y2) in parts of the
 * shape: straight down it, unless told otherwise. stops: [offset 0-1, colour,
 * opacity (1 if left out)] each.
 */
const lin = (id, stops, [x1, y1, x2, y2] = [0, 0, 0, 1]) =>
  `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${gradientStops(stops)}</linearGradient>`;
/** The stops of a gradient: [offset, colour, opacity] each. */
const gradientStops = (stops) =>
  stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`)
    .join('');

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="library ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#7f563d, #553424)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'owl', name: { en: 'Bronze owl', es: 'Búho de bronce' }, draw: (s) => owl(s) },
  { id: 'globe', name: { en: 'Globe', es: 'Globo terráqueo' }, draw: (s) => globe(s) },
  {
    id: 'shelves',
    name: { en: 'Bookshelves', es: 'Estanterías' },
    fills: true,
    wide: true,
    draw: (w, h) => bookshelves(w, h),
  },
  { id: 'clock', name: { en: 'Clock', es: 'Reloj' }, draw: (s) => clock(s) },
  { id: 'open-book', name: { en: 'Open book', es: 'Libro abierto' }, draw: (s) => openBook(s) },
  {
    id: 'letters',
    name: { en: 'Floating letters', es: 'Letras flotantes' },
    fills: true,
    wide: true,
    draw: (w, h) => floatingLetters(w, h),
  },
  { id: 'candle', name: { en: 'Candle', es: 'Vela' }, draw: (s) => candle(s) },
  { id: 'ivy', name: { en: 'Ivy', es: 'Hiedra' }, draw: (s) => ivy(s) },
  { id: 'pile', name: { en: 'Pile of books', es: 'Pila de libros' }, draw: (s) => pileOfBooks(s) },
  { id: 'hourglass', name: { en: 'Hourglass', es: 'Reloj de arena' }, draw: (s) => hourglass(s) },
  { id: 'lamp', name: { en: 'Wall lamp', es: 'Lámpara de pared' }, draw: (s) => wallLamp(s) },
  { id: 'inkwell', name: { en: 'Quill and ink', es: 'Pluma y tintero' }, draw: (s) => inkwell(s) },
  { id: 'painting', name: { en: 'Painting', es: 'Cuadro' }, draw: (s) => painting(s) },
];
