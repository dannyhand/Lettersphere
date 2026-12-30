/*! Mardi Gras, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A night parade in an old town by the sea: a band of animals on the march, a
// pelican king on his float with his pouch full of beads, houses with galleries
// of wrought iron, and a live oak hung with beads. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and mardi-gras.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="mardi-gras.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, player } from './mardi-gras.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = player(240, 'raccoon'); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, kingsFloat, king, takeOff, player, play,
// parade, balcony, cheer, rider, oak, beads, coin, crown, mask, jester, horn,
// townHouse, gasLantern, confetti.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(98), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="mardi-gras mardi-gras-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Mardi Gras: a night parade between balconies of wrought iron. A band of
 * animals marches past, beads hang in the live oak overhead, and the pelican
 * king sits on his float with his pouch full of them.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const line = H * (wide ? 0.68 : 0.665); // (where the houses across the street stand)
  let h =
    defs(PAINT()) +
    el('mardi-gras-glow', {
      background: `linear-gradient(#150932, #2b1258 24%, #55218a ${wide ? 46 : 42}%, #a5479c ${wide ? 68 : 66}%, #a5479c)`,
    });
  // stars, and the moon
  let far = '';
  let stars = '';
  for (let i = 0; i < 60; i++) stars += ring(r() * W, H * 0.4 * r() ** 1.2, between(r, 0.4, 1.3));
  far += `<path d="${stars}" ${ink('#fff3dc', 0.6)}/>`;
  const [mx, my, mq] = wide ? [W * 0.685, H * 0.2, M * 0.066] : [W * 0.405, H * 0.112, M * 0.055];
  far += `<circle cx="${fx(mx)}" cy="${fx(my)}" r="${fx(mq * 3.4)}" style="fill:url(#mardi-gras-halo);fill-opacity:.7"/><circle cx="${fx(mx)}" cy="${fx(my)}" r="${fx(mq)}" ${ink('#ffeec2')}/><path d="${ring(mx - mq * 0.3, my - mq * 0.2, mq * 0.2)}${ring(mx + mq * 0.34, my + mq * 0.3, mq * 0.16)}${ring(mx + mq * 0.1, my - mq * 0.52, mq * 0.11)}" ${ink('#f0d49a')}/>`;
  // two beams of light, far off
  for (const [u, i, a] of [
    [0.36, 2, -13],
    [0.66, 1, 9],
  ])
    // prettier-ignore
    far += `<g transform="translate(${fx(W * u)} ${fx(line)}) rotate(${a}) scale(${fx(H * 0.0085)} ${fx(H * 0.0072)})" style="opacity:.13">${beam(i)}</g>`;
  // the houses across the street, with palms and roofs behind them
  let town = '';
  const n = wide ? 5 : 3;
  const [x0, x1] = wide ? [W * 0.15, W * 0.85] : [W * 0.17, W * 0.83];
  const hw = Math.min((x1 - x0) / n, H * 0.23) * 0.93;
  const mid = (x0 + x1) / 2;
  const pitch = (x1 - x0) / n;
  let roofs = `M0 ${fx(line)}`;
  for (let i = 0; i <= n * 2 + 2; i++) {
    const x = (W * i) / (n * 2 + 2);
    const y = line - hw * between(r, 1.05, 1.55);
    roofs += `V${fx(y)}h${fx(W / (n * 4 + 4))}l${fx(W / (n * 8 + 8))} ${fx(-hw * 0.16)}l${fx(W / (n * 8 + 8))} ${fx(hw * 0.16)}H${fx(x + W / (n * 2 + 2))}`;
  }
  town += `<path d="${roofs}V${fx(line)}Z" ${ink('#57217f')}/>`;
  for (const [u, k, lean] of wide
    ? [
        [0.255, 2.05, 14],
        [0.545, 1.85, -16],
      ]
    : [
        [0.335, 1.95, -9],
        [0.69, 2.15, 10],
      ])
    // prettier-ignore
    town += palm(W * u, line, hw * k, lean, '#2a1150');
  const WALLS = ['#a8456f', '#4a5fb0', '#c07a3e', '#2f7d76', '#8a4aa8'];
  for (let i = 0; i < n; i++)
    town += farHouse(
      mid + (i - (n - 1) / 2) * pitch,
      line + H * 0.004,
      hw * [0.98, 0.92, 1, 0.94, 0.98][i],
      i % 2,
      mix(WALLS[i], '#3a1468', 0.28)
    );
  // the street: its far kerb, light on it from the doors, and paper that has come down already
  const kerb = line + H * 0.012;
  let ground = `<path d="M0 ${fx(line)}H${fx(W)}V${fx(H + 6)}H0Z" style="fill:url(#mardi-gras-street)"/><path d="M0 ${fx(line)}H${fx(W)}V${fx(kerb)}H0Z" ${ink('#c98ab8')}/><path d="M0 ${fx(kerb)}H${fx(W)}V${fx(kerb + H * 0.006)}H0Z" ${ink('#3b1758')}/>`;
  for (let i = 0; i < n; i++)
    ground += `<path d="${oval(mid + (i - (n - 1) / 2) * pitch, kerb + H * 0.035, hw * 0.46, H * 0.026)}" style="fill:url(#mardi-gras-pool)"/>`;
  const litter = ['', '', ''];
  for (let i = 0; i < (wide ? 130 : 70); i++) {
    const v = r();
    litter[i % 3] += oval(
      r() * W,
      kerb + H * 0.02 + (H * 0.99 - kerb) * v,
      between(r, 1.2, 2.4) * (0.7 + v),
      between(r, 0.6, 1.1) * (0.7 + v),
      r() * 180
    );
  }
  ground += litter.map((d, c) => `<path d="${d}" ${ink(mix(TRIO[c], '#ffffff', 0.15), 0.75)}/>`).join('');
  for (const u of wide ? [0.29, 0.43, 0.57, 0.71] : [0.335, 0.665])
    ground += lantern(W * u, kerb + H * 0.01, hw * 0.62);
  // the houses at the sides, with their galleries
  const sw = wide ? Math.min(W * 0.165, H * 0.3) : Math.min(W * 0.27, H * 0.165);
  const s = H * (wide ? 0.375 : 0.262);
  const floors = wide ? [H * 0.445] : [H * 0.276, H * 0.546];
  const foot = H * (wide ? 0.84 : 0.8);
  const left = sideHouse(r, sw, floors, s, foot, '#9a5f38', '#2c7a5a');
  const right = sideHouse(r, sw, floors, s, foot, '#2f7a74', '#6a3aa8');
  h += screen(far + town + ground + left.walls + turned(right.walls, W));
  h += '<div class="mardi-gras-behind"></div>'; // (the win's beams)
  h += onTheGalleries(W, sw, s, floors, [left.rails, right.rails]);

  // the float, the band in front of it, and those in front of us
  const [fx0, fy, q] = wide
    ? [W * 0.985 - 234 * Math.min(H * 0.00141, W * 0.00088), H * 0.9, Math.min(H * 0.00141, W * 0.00088)]
    : [W * 0.491, H * 0.893, Math.min(W * 0.00211, H * 0.00102)];
  // Where he flies to in a win: above the Level Complete card on a tall screen, above his float on a wide one.
  const [hx, hy, hq] = wide
    ? [fx0 + q * 4, H * 0.375, q * 0.86]
    : [W * 0.505, H * 0.137, Math.min((H * 0.186) / 328, q)];
  const flight = {
    '--to-x': `${fx(hx - (fx0 + AT.king[0] * q))}px`,
    '--to-y': `${fx(hy - (fy + AT.king[1] * q))}px`,
    '--grow': fx(hq / q),
    '--u': `${fx(q)}px`,
  };
  h += '<div class="mardi-gras-boughs"></div>'; // (the beads that catch in the oak in a win: behind the king, or they'd hide his face)
  h += theFloat(r, fx0, fy, q, flight);
  const bq = wide ? H * 0.00136 : Math.min(H * 0.00094, W * 0.002);
  const by = H * (wide ? 0.972 : 0.976);
  h += onTheMarch(W, by, bq);
  h += '<div class="mardi-gras-stage"></div>'; // (the win's band)
  const tall = M * (wide ? 0.042 : 0.052);
  crowd(r, W, H, tall).forEach(
    (lot, k) =>
      (h += band(W, H, 'mardi-gras-crowd', { '--delay': `${k * 0.25}s` }, lot, H - M * 0.09, H + tall))
  );

  const bough = H * (wide ? 0.05 : 0.026);
  h += liveOak(r, W, H, M, wide, bough);
  h += paperFall(r, W, H, M);
  layout.mardiGras = { M, wide, line, bough, king: [hx, hy, hq], float: [fx0, fy, q], band: [by, bq] };
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The king flies up
 * over the rooftops and shakes beads and coins out of his bill, the band plays,
 * paper falls, and everyone who's watching jumps for joy.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.mardi-gras-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 2);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.mardi-gras-behind', '.mardi-gras-boughs', '.mardi-gras-stage'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'mardi-gras-win';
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
 * Mardi Gras' win: the band strikes up and the king takes to the air. He beats his great wings up over
 * the rooftops and shakes out his bill, and beads, coins and paper rain on the street. Some of the
 * beads catch in the live oak, as they do every year. (What the scene's own pieces do is in
 * mardi-gras.css, from .mardi-gras-behind:not(:empty) on.)
 */
function drawWin(r, W, H) {
  const { M, wide, line, bough, king, float: float0, band: [by, bq] } = layout.mardiGras; // prettier-ignore
  const [kx, ky, kq] = king;
  const [mx, my] = [kx - 104 * kq, ky - 45 * kq]; // (his bill, when he shakes it)
  // three beams of light from the far side of the street, one in each colour, spread like a fan
  let sky = '';
  for (const i of [0, 1, 2])
    sky += piece('mardi-gras-ray', W * (0.5 + (i - 1) * 0.06), line, H * 0.0066, [11, 100, 11, 0], `<g style="opacity:.48">${beam([0, 2, 1][i])}</g>`, { '--a': deg((i - 1) * (wide ? 36 : 21) - 5), '--delay': `${-i * 0.5}s` }); // prettier-ignore

  // the beads that catch in the oak: they swing there
  let caught = '';
  const spots = wide ? [0.27, 0.4, 0.52, 0.63, 0.75, 0.86] : [0.17, 0.34, 0.68, 0.85];
  for (const [i, u] of spots.entries()) {
    const k = (i * 3) % spots.length; // (when: not from one side to the other)
    const size = Math.max(2.6, M * (wide ? 0.0068 : 0.0082));
    const [w, long] = [size * between(r, 7, 9), size * between(r, 17, 24)];
    const [x, y] = [W * u, bough * 0.7];
    caught += piece('mardi-gras-caught', x, y, 1, [w * 0.8, size + 1, w * 0.8, long + size * 2], necklace(w, long, size, i % 4 === 3 ? 3 : i % 3), { '--dx': `${fx(mx - x)}px`, '--dy': `${fx(my - y)}px`, '--turn': deg(i % 2 ? -400 : 400), '--t': `${fx(0.75 + k * 0.25)}s`, '--d': `${fx(3.25 - k * 0.25)}s` }); // prettier-ignore
  }

  // what he shakes out, all over the street
  let rain = beadRain(r, W, H, M, mx, my);
  // and paper: from the ends of the float as he leaves it, then from the sky
  const [fx0, fy, q] = float0;
  rain +=
    paperBurst(r, fx0 - 200 * q, fy - 130 * q, M * 0.22, 0.25) +
    paperBurst(r, fx0 + 205 * q, fy - 160 * q, M * 0.22, 0.25);
  rain +=
    paperBurst(r, mx, my, M * 0.3, 0.75) +
    paperBurst(r, W * 0.22, H * 0.2, M * 0.26, 1.375) +
    paperBurst(r, W * 0.78, H * 0.24, M * 0.26, 2);
  return [sky, caught, strikingUp(r, W * (wide ? 0.72 : 0.985), by, bq), rain];
}

// ---------------- one thing at a time ----------------

/** The king on his float, in the street at night, filling a box of `w` x `h` px. (`takeOff` makes him fly.) */
export function kingsFloat(w, h) {
  const q = Math.min(w / 500, h / 430);
  const foot = Math.min(h * 0.97, h / 2 + 250 * q);
  return lit(
    w,
    h,
    street(w, h, foot - 66 * q) +
      '<div class="mardi-gras-behind"></div>' +
      theFloat(seeded(7), w / 2, foot, q, hovering(q, foot + AT.king[1] * q, 0.8)),
    'mardi-gras-cut'
  );
}
/** The king by himself on his heap of beads, `size` px across. (`takeOff` makes him fly.) */
export function king(size) {
  const q = size / 400;
  const [x, foot] = [size / 2 + 20 * q, size * 0.95 + 76 * q];
  const [kx, ky] = AT.king;
  return lit(
    size,
    size,
    '<div class="mardi-gras-behind"></div>' +
      piece('', x, foot, q, [138, 132, 138, -76], `<g transform="translate(0 -88)">${nest(seeded(7))}</g>`) +
      theKing(x + kx * q, foot + ky * q, q, hovering(q, foot + ky * q, 0.8))
  );
}
/** Where he flies to (see `theKing`): straight up from `y`, as far as his box has room for his wings above him. q: his size, grow: how big he is up there. */
const hovering = (q, y, grow) => ({
  '--to-x': '0px',
  '--to-y': `${fx(-Math.max(16 * q, Math.min(170 * q, y - 226 * q * grow)))}px`,
  '--grow': fx(grow),
  '--u': `${fx(q)}px`,
});
/** He flies up, hovers, and shakes beads out of his bill for four seconds: place is the element he was put in. */
export function takeOff(place) {
  const him = place.querySelector('.mardi-gras-king');
  const sky = place.querySelector('.mardi-gras-behind');
  if (!him || sky.firstChild || still()) return;
  /** One of the lengths he's placed by, in px. */
  const px = (name) => parseFloat(him.style.getPropertyValue(name));
  const q = px('--u') * px('--grow');
  const [W, H] = [him.parentElement.clientWidth, him.parentElement.clientHeight];
  const beads = document.createElement('div');
  beads.className = 'mardi-gras-win mardi-gras-shower';
  beads.innerHTML = beadRain(
    seeded(Math.random() * 1e9),
    W,
    H,
    Math.min(W, H),
    px('left') + px('--to-x') - 104 * q,
    px('top') + px('--to-y') - 45 * q
  );
  him.parentElement.append(beads);
  sky.innerHTML = '<i></i>'; // (he flies while there's anything in it)
  setTimeout(() => {
    // (he's back on his beads, and can fly again)
    sky.innerHTML = '';
    beads.remove();
  }, WIN_MS);
}

/** One of the band, marching on the spot in a box `size` px across: 'heron' (their leader), 'raccoon', 'bullfrog', 'gator', 'crawfish', 'armadillo' or 'opossum'. (`play` makes them play.) */
export function player(size, who = 'raccoon') {
  const i = PLAYERS.indexOf(who);
  const { left, right, high } = BAND[i];
  const q = (size * 0.94) / Math.max(left + right, high + 4);
  const around = [left + 2, high + 1, right + 2, 3];
  // (their legs are two pictures that take turns)
  const legs = [0, 1].map((pose) =>
    piece('mardi-gras-step', 0, 0, q, around, standing(i, pose), { '--delay': `${-pose * 0.5}s` })
  );
  const all = legs.join('') + piece('mardi-gras-sway', 0, 0, q, around, bandsman(i), { '--delay': '0s' });
  return box(
    size,
    size,
    joint('mardi-gras-player', size / 2 + ((left - right) / 2) * q, size / 2 + (high / 2) * q, all, {
      '--q': fx(q),
      '--who': i,
    })
  );
}
/** The names of the band, in the order of BAND. */
const PLAYERS = ['heron', 'raccoon', 'bullfrog', 'gator', 'crawfish', 'armadillo', 'opossum'];
/** One of the band plays, hopping, for four seconds: place is the element they were put in. */
export function play(place) {
  const them = place.querySelector('.mardi-gras-player');
  if (!them || them.classList.contains('mardi-gras-playing') || still()) return;
  const [q, i] = ['--q', '--who'].map((name) => Number(them.style.getPropertyValue(name)));
  // (out of the horn, but not so near the edge of the box that they leave it; or from over their head)
  const [x, y] = BELLS[i]
    ? [Math.max(BELLS[i][0], 42 - BAND[i].left), BELLS[i][1]]
    : [-10, -BAND[i].high * 0.86];
  const music = document.createElement('div');
  music.className = 'mardi-gras-win mardi-gras-music';
  const r = seeded(Math.random() * 1e9);
  for (let k = 0; k < 6; k++)
    music.innerHTML += note(
      r,
      parseFloat(them.style.left) + x * q,
      parseFloat(them.style.top) + y * q,
      q * 0.9,
      k,
      0.25 + k * 0.4375
    );
  them.classList.add('mardi-gras-playing');
  them.parentElement.append(music);
  setTimeout(() => {
    // (over: they march on)
    them.classList.remove('mardi-gras-playing');
    music.remove();
  }, WIN_MS);
}

/** The whole band marching down the street, filling a box of `w` x `h` px. */
export function parade(w, h) {
  const q = Math.min(h / 200, w / 330);
  const foot = h / 2 + 88 * q;
  return lit(w, h, street(w, h, foot - 26 * q) + onTheMarch(w, foot, q), 'mardi-gras-cut');
}

/** A house's galleries of wrought iron, with ferns, lit windows and those who watch the parade, filling a box of `w` x `h` px. (`cheer` makes them jump.) */
export function balcony(w, h) {
  const r = seeded(4);
  const floors = Math.max(1, Math.round(h / (w * 0.62)));
  const s = h / floors; // (how high a storey is)
  const [wall, shutters, q] = ['#a4603c', '#2c7a5a', Math.max(1.3, s * 0.008)];
  const across = Math.max(2, Math.round(w / (s * 0.62))); // (its windows)
  let back = `<path d="M0 0H${fx(w)}V${fx(h)}H0Z" ${ink(wall)}/>`;
  let [people, rails] = ['', ''];
  for (let i = 0; i < floors; i++) {
    const [y, top] = [s * (i + 0.93), s * (i + 0.07)];
    const rail = s * 0.27;
    for (let k = 0; k < across; k++) {
      const x = (w * (k + 0.5)) / across;
      back += `<path d="${oval(x, y - s * 0.3, s * 0.36, s * 0.42)}" style="fill:url(#mardi-gras-halo)"/>${frenchWindow(x, y, s * 0.2, s * 0.68, shutters)}`;
      if (k)
        back += `${fern(r, (w * k) / across, top, s * 0.17)}<path d="M${fx((w * k) / across)} ${fx(y)}V${fx(top)}" ${pen(IRON, q * 1.6)}/>`;
      // (two of them, that's enough: one to the left of the window and one to the right)
      const who = (i * across + k) % 6;
      const at = x + s * 0.17 * (k % 2 ? 1 : -1);
      people += piece(
        'mardi-gras-watcher',
        at,
        y - s * 0.196,
        s * 0.0055,
        [32, 68, 32, 37],
        k % 2 ? turned(WATCHERS[who]) : WATCHERS[who],
        { '--delay': `${fx((k % 4) * 0.125)}s` }
      );
    }
    back += `<path d="M0 ${fx(top)}H${fx(w)}" ${pen(IRON, q * 2.4)}/><path d="M0 ${fx(y)}H${fx(w)}V${fx(y + s * 0.05)}H0Z" ${ink(mix(wall, '#12062b', 0.6))}/>`;
    rails +=
      lace(0, w, y - rail, y, Math.round(w / (s * 0.17)), q) +
      swags(0, w, y - rail * 0.98, Math.round(w / (s * 0.31)), rail * 0.36, i) +
      `<path d="M0 ${fx(y - rail)}H${fx(w)}" ${pen(mix(IRON, '#ffffff', 0.32), q * 1.5)}/>`;
  }
  return lit(
    w,
    h,
    screen(back) +
      '<div class="mardi-gras-behind"></div>' +
      people +
      sprite('mardi-gras-piece', 0, 0, w, h, `0 0 ${fx(w)} ${fx(h)}`, rails),
    'mardi-gras-cut'
  );
}
/** Those on a balcony jump for joy for four seconds: place is the element it was put in. */
export function cheer(place) {
  const joy = place.querySelector('.mardi-gras-behind');
  if (!joy || joy.firstChild || still()) return;
  joy.innerHTML = '<i></i>'; // (they jump while there's anything in it)
  setTimeout(() => (joy.innerHTML = ''), WIN_MS);
}

/** One of those who ride on the float, `size` px tall, bouncing: 'duckling' or 'fox'. */
export function rider(size, who = 'duckling') {
  const [draw, high] = who === 'fox' ? [fox, 72] : [duckling, 94];
  const q = (size * 0.9) / Math.max(high, 80);
  return box(
    size,
    size,
    piece('mardi-gras-rider', size * 0.49, size / 2 + (high / 2) * q, q, [36, high, 42, 2], draw(), {
      '--delay': '0s',
    })
  );
}

/** The live oak, with the beads that caught in it, across the top of a box of `w` x `h` px. */
export const oak = (w, h) =>
  lit(
    w,
    h,
    street(w, h, h) +
      liveOak(seeded(12), w, Math.min(h, w) * 4.2, Math.min(w * 0.9, h * 2.2), w > h, Math.min(h, w) * 0.2),
    'mardi-gras-cut'
  );

/** Strings of beads on a nail, `size` px across, swinging a little. */
export function beads(size) {
  const q = size * 0.021;
  let h = '';
  // (for each: the angle it hangs at, how long and how wide it is, and its colour)
  for (const [i, [turn, long, wide, c]] of [
    [-15, 0.9, 0.3, 0],
    [14, 0.86, 0.28, 1],
    [-2, 0.92, 0.3, 2],
    [5, 0.66, 0.24, 3],
  ].entries()) {
    // prettier-ignore
    const [l, w] = [size * long, size * wide];
    const d = `M0 0C${fx(-w * 0.9)} ${fx(l * 0.62)} ${fx(-w * 0.66)} ${fx(l)} 0 ${fx(l)}C${fx(w * 0.66)} ${fx(l)} ${fx(w * 0.9)} ${fx(l * 0.62)} 0 0`;
    h += `<div class="mardi-gras-tilt" style="left:${fx(size / 2)}px;top:${fx(size * 0.05)}px;transform:rotate(${turn}deg)">${piece('mardi-gras-hang', 0, 0, 1, [w * 0.8, q * 2, w * 0.8, l + q * 2], strung(d, q, c), { '--d': `${4.4 + i * 0.7}s`, '--delay': `${-i * 1.7}s` })}</div>`;
  }
  return box(size, size, h + screen(bead(size / 2, size * 0.05, size * 0.03, BRASS_LIGHT)));
}

/** A coin of the parade, `size` px across, turning. c: 'gold', 'green' or 'purple'. */
export const coin = (size, c = 'gold') =>
  box(
    size,
    size,
    sprite(
      'mardi-gras-turning',
      size * 0.12,
      size * 0.12,
      size * 0.76,
      size * 0.76,
      '-10.5 -10.5 21 21',
      doubloon(METALS[['gold', 'green', 'purple'].indexOf(c)])
    )
  );

/** The king's crown, `size` px across. */
export const crown = (size) => box(size, size, screen(put(CROWN, size / 2, size * 0.8, size * 0.0116)));

/** A mask with feathers, `size` px across. */
export function mask(size) {
  const holes = 'M-9.4-1.6Q-6-4.6-2.6-1Q-5.4 2.4-8.2 1.6ZM9.4-1.6Q6-4.6 2.600-1Q5.400 2.400 8.200 1.600Z';
  const shape =
    'M-13.5-4Q-7-9.500 0-4.600Q7-9.500 13.500-4Q14.500 7.500 6.500 7Q2 6.600 0 2.400Q-2 6.600-6.500 7Q-14.500 7.500-13.500-4Z';
  const feathers =
    fan(9, -152, -28, 25, 25, 4.4, (i) => mix(TRIO[i % 3], '#12062b', 0.16)) +
    fan(8, -144, -36, 19, 19, 3.8, (i) => TRIO[(i + 1) % 3]);
  const front = `<path d="${shape}${holes}" style="fill:${PURPLE};fill-rule:evenodd"/><path d="${shape}${holes}" ${pen(GOLD, 0.9)}/><g transform="translate(0 -3.6) scale(.3)">${FLEUR.replaceAll('#5b21a8', GOLD)}</g>${bead(-13.4, -4, 1.1, GOLD)}${bead(13.4, -4, 1.1, GOLD)}`;
  return box(
    size,
    size,
    screen(put(`<g transform="translate(0 -3)">${feathers}</g>${front}`, size / 2, size * 0.7, size * 0.0215))
  );
}

/** A jester's cap with a bell on each of its horns, `size` px across. */
export const jester = (size) => box(size, size, screen(put(jesterCap, size / 2, size * 0.7, size * 0.0122)));

/** A trumpet, `size` px across. */
export const horn = (size) =>
  box(size, size, screen(put(trumpet(28, 7, 1, 14), size / 2, size / 2, size * 0.0148)));

/** A house with a gallery and its lamps lit, `size` px tall. kind: 0 with a hipped roof, 1 with a stepped front. */
export const townHouse = (size, kind = 0) =>
  lit(size, size, screen(farHouse(size / 2, size * 0.97, size * 0.64, kind, kind ? '#3f6fae' : '#b0486f')));

/** A gas lantern on its post, `size` px tall, lit. */
export const gasLantern = (size) => lit(size, size, screen(lantern(size / 2, size * 0.97, size * 0.88)));

/** Paper falling through the night, filling a box of `w` x `h` px. */
export const confetti = (w, h) =>
  lit(
    w,
    h,
    street(w, h, h) + [3, 8, 14].map((seed) => paperFall(seeded(seed), w, h, Math.max(w, h))).join(''),
    'mardi-gras-cut'
  );

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

const NIGHT = '#1d1036';

const PURPLE = '#8a3fe0';

const GREEN = '#1fae5c';

const GOLD = '#ffc531';

const BRASS = '#f7bd3e';

const BRASS_LIGHT = '#ffe28a';

const BRASS_DARK = '#b87614';

const BRASS_DEEP = '#6b3c0c';

/** Text for a style: one flat colour (and how solid it is). */
function ink(c, o = 1) {
  return `style="fill:${c}${o < 1 ? `;fill-opacity:${o}` : ''}"`;
}

/** Text for a style: a line of one colour, `w` thick, with round ends. */
function pen(c, w, o = 1) {
  return `style="fill:none;stroke:${c};stroke-width:${w};stroke-linecap:round;stroke-linejoin:round${o < 1 ? `;stroke-opacity:${o}` : ''}"`;
}

/** An eye about (x, y), `q` its size: white, with a pupil that looks left, and a glint. */
function eye(x, y, q = 1, turn = 0) {
  return `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${turn}) scale(${fx(q)})"><ellipse rx="3.6" ry="4.2" ${ink('#ffffff')}/><ellipse cx="-.9" cy=".2" rx="2.1" ry="2.7" ${ink(NIGHT)}/><circle cx="-1.6" cy="-.9" r=".8" ${ink('#ffffff')}/></g>`;
}

/** A bandsman's tall hat, the middle of its brim at (x, y): `coat` its colour, `plume` its feather's. */
function shako(x, y, q = 1, turn = 0, coat = PURPLE, plume = GREEN) {
  return `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${turn}) scale(${fx(q)})">
  <path d="M0-15Q-9-21-6-30Q-4-38 1-39Q8-37 7-28Q6-20 2-15Z" ${ink(plume)}/><path d="M1-16Q-3-24 0-34" ${pen(mix(plume, '#ffffff', 0.45), 1.3)}/>
  <path d="M-8 0L-10-15Q0-18.500 10-15L8 0Q0 2.600-8 0Z" ${ink(coat)}/><path d="M2 1.200L3-17Q7-16.500 10-15L8 0Q5 1 2 1.200Z" ${ink('#12062b', 0.3)}/>
  <path d="M-10-15Q0-18.500 10-15Q0-11.500-10-15Z" ${ink(mix(coat, '#ffffff', 0.3))}/>
  <path d="M-8.200-1Q0 1.700 8.200-1L8.600-4.200Q0-1.500-8.600-4.200Z" ${ink(GOLD)}/><path d="M-3.500-9.500L-1.500-12.500L.500-9.500L-1.500-6.500Z" ${ink(GOLD)}/>
  <path d="M-8.300-.8Q-14 .6-14 3Q-7 3.600-.5 1.800Q-5 1-8.300-.8Z" ${ink(NIGHT)}/></g>`;
}

/** A bandsman's coat, buttoned down the front, about (0, 0): 30 wide and 34 high, from its collar at y = -34. */
function jacket(coat, trim = GOLD) {
  return `<path d="M-11-33Q-17-22-17-6Q-17 1-9 2H10Q17 0 17-8Q17-24 10-33Q0-37-11-33Z" ${ink(coat)}/><path d="M5-34.500Q9-20 6 2H10Q17 0 17-8Q17-24 10-33Q8-34 5-34.500Z" ${ink('#12062b', 0.28)}/>
  <path d="M-8-29Q-10-14-9 1M-13-24L-4-23M-14-17L-4.500-16M-14.500-10L-5-9" ${pen(trim, 1.7)}/><path d="${ring(-4, -23, 1.6)}${ring(-4.5, -16, 1.6)}${ring(-5, -9, 1.6)}" ${ink(mix(trim, '#ffffff', 0.4))}/>
  <path d="M8-34Q17-33 18-26Q12-24 6-27Z" ${ink(trim)}/><path d="M7.500-26.500v3M10.500-26v3.200M13.500-25.800v3M16.500-26v2.600" ${pen(trim, 1.4)}/>`;
}

/** The leader of the band: a heron with his bill in the air, stepping high, a mace in his wing. */
function heron() {
  return `<path d="M20-62L38-46L30-46L33-38L18-46Z" ${ink('#4b5f98')}/>
  <path d="M-3-70Q-26-73-21-90Q-17-101-12-108" ${pen('#eef2fc', 8)}/><path d="M-1-68Q-21-71-17-89Q-13-100-9-107" ${pen('#b9c5e4', 2.4)}/>
  <ellipse cx="6" cy="-62" rx="22" ry="14.500" transform="rotate(24 6 -62)" ${ink('#7f98d0')}/>
  <path d="M-17-71Q-14-83-4-80Q14-74 26-56Q10-49-5-53Q-15-58-17-71Z" ${ink(PURPLE)}/><path d="M-4-80Q14-74 26-56Q18-53 10-52Q4-68-4-80Z" ${ink('#12062b', 0.25)}/>
  <path d="M-15-76Q-5-70 0-52M-9-81Q4-72 10-53" ${pen(GOLD, 2)}/>
  <path d="M-12-114Q2-114 10-106Q3-106-3-107Q3-102 4-97Q-6-103-12-106Z" ${ink('#2c2650')}/>
  <path d="M-14-114.500Q-34-121-52-129Q-38-113-14-105.500Z" ${ink('#ffb62e')}/><path d="M-14-109.500Q-36-118-52-129Q-38-113-14-105.500Z" ${ink('#d98916')}/>
  <ellipse cx="-12.500" cy="-109.500" rx="8.500" ry="7" ${ink('#eef2fc')}/>
  <path d="M-16.500-110.500Q-13.500-113-10.500-110" ${pen(NIGHT, 1.6)}/>
  ${shako(-9, -115, 1.18, 14, GOLD, GREEN)}
  <path d="M-30-36L4-96" ${pen('#f6e6b0', 2.6)}/><path d="${ring(5, -98, 5.4)}" ${ink(GOLD)}/><path d="${ring(3.4, -99.8, 1.7)}" ${ink('#fff3c4')}/><path d="M-31-33L-27-41" ${pen(GOLD, 4)}/>
  <path d="M8-72Q-6-74-17-64Q-22-60-20-57Q-16-56-13-58Q-15-55-12-54Q-9-54-7-57Q-7-54-4-55Q8-58 13-64Z" ${ink('#6680be')}/>`;
}

/** A raccoon with a trumpet. (He brought his own mask.) */
function raccoon() {
  return `<path d="M12-14Q34-10 35-30Q35-44 27-50" ${pen('#a59db8', 13)}/><path d="M12-14Q34-10 35-30Q35-44 27-50" style="fill:none;stroke:#3a3350;stroke-width:13;stroke-dasharray:6 7;stroke-dashoffset:-9"/><path d="M27-50l-1-3" ${pen('#3a3350', 12)}/>
  <g transform="translate(1 -10)">${jacket(PURPLE)}</g>
  <path d="M-19-66Q-24-79-14-81Q-7-80-6-73ZM17-66Q22-79 12-81Q5-80 4-73Z" ${ink('#6f6785')}/><path d="M-17-68Q-19-76-14-77Q-10-76-9-72ZM15-68Q17-76 12-77Q8-76 7-72Z" ${ink('#e8b9c6')}/>
  <path d="M-27-55Q-24-73-2-74Q21-74 23-55Q22-42-1-41Q-20-42-27-55Z" ${ink('#a59db8')}/><path d="M6-73.500Q21-71 23-55Q22-42-1-41Q14-50 6-73.500Z" ${ink('#12062b', 0.16)}/>
  <path d="M-25-59Q-14-67-4-60Q5-67 21-60Q21-48 9-48Q0-50-4-53Q-10-46-19-49Q-25-52-25-59Z" ${ink('#3a3350')}/>
  <path d="M-23-62Q-14-69-6-63M0-63Q8-69 19-63" ${pen('#f3eefb', 3)}/>
  <path d="M-27-50Q-20-55-11-54Q-4-49-9-43Q-17-39-24-43Z" ${ink('#f3eefb')}/><ellipse cx="-26" cy="-50.500" rx="4" ry="3.200" ${ink(NIGHT)}/>
  ${eye(-14, -57, 0.95)}${eye(7, -56.5, 0.95)}
  ${shako(-2, -73, 0.95, 8, PURPLE, GOLD)}
  ${trumpet(-27, -46, 1, -6)}
  <path d="M8-32Q-6-24-22-34Q-34-38-35-44" ${pen(PURPLE, 8.5)}/><path d="M-31-39l3 4" ${pen(GOLD, 3)}/><path d="${ring(-36, -47, 5)}${ring(-46, -47, 4.4)}" ${ink('#3a3350')}/>`;
}

/** A trumpet with its mouthpiece at (x, y), pointing left. */
function trumpet(x, y, q = 1, turn = 0) {
  return `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${turn}) scale(${fx(q)})"><path d="M0 0H-36" ${pen(BRASS_DARK, 4.2)}/><path d="M0-.8H-36" ${pen(BRASS, 2.8)}/>
  <path d="M-10 0Q-6 9-14 9H-28Q-36 9-32 0" ${pen(BRASS_DARK, 3.4)}/><path d="M-10-.6Q-6 8-14 8H-28Q-36 8-32-.6" ${pen(BRASS, 2)}/>
  <path d="M-34-2.200Q-46-3-53-14L-56 14Q-47 4-34 2.200Z" ${ink(BRASS)}/><path d="M-34 .4Q-47 1-55.500 10L-56 14Q-47 4-34 2.200Z" ${ink(BRASS_DARK)}/><ellipse cx="-54.500" cy="0" rx="3.400" ry="14.200" transform="rotate(6 -54.500 0)" ${ink(BRASS_LIGHT)}/><ellipse cx="-54.900" cy="0" rx="2" ry="11.500" transform="rotate(6 -54.900 0)" ${ink(BRASS_DEEP)}/>
  <path d="M-16-9V3M-21-9V3M-26-9V3" ${pen(BRASS_LIGHT, 3)}/><path d="M-17.500-10h3M-22.500-10h3M-27.500-10h3" ${pen('#fff3c4', 2)}/></g>`;
}

/** A bullfrog, his cheeks full, on the trombone. */
function bullfrog() {
  return `${trombone(-31, -44, 'bell')}<g transform="translate(1 -8)scale(1.080 .960)">${jacket(GOLD, PURPLE)}</g>
  <path d="M-28-52Q-28-68-3-69Q24-69 26-51Q26-38 0-37Q-24-38-28-52Z" ${ink('#46b25d')}/><path d="M8-68Q24-66 26-51Q26-38 0-37Q17-46 8-68Z" ${ink('#12062b', 0.18)}/>
  <path d="${ring(-14, -67, 9.6)}${ring(13, -68, 9.6)}" ${ink('#46b25d')}/><path d="M13-77.600A9.600 9.600 0 0 1 13-58.400A15 15 0 0 0 13-77.600Z" ${ink('#12062b', 0.18)}/>
  ${eye(-14, -68, 1.35)}${eye(13, -69, 1.35)}
  <path d="M-27-47Q-10-38 23-46" ${pen('#256b3a', 2)}/><path d="M-30-49Q-35-39-25-36Q-14-35-14-44Q-20-49-30-49Z" ${ink('#7fd486')}/><path d="M18-50Q30-46 25-37Q16-34 10-41Z" ${ink('#7fd486')}/>
  <path d="M-20-40a2 2 0 1 0 .1 0M20-41a2 2 0 1 0 .1 0" ${ink('#f58fa0', 0.6)}/>
  ${trombone(-31, -44, 'slide')}
  <path d="M9-30Q-4-20-18-27Q-31-31-36-37" ${pen(GOLD, 8.5)}/><path d="M-32-34l3 4" ${pen(PURPLE, 3)}/><path d="${ring(-39, -40, 5)}${ring(-55, -36, 5)}" ${ink('#46b25d')}/>
  <g transform="translate(1 -74) rotate(6)"><path d="M-9 0L-9-8Q0-11 9-8L9 0Q0 3-9 0Z" ${ink(PURPLE)}/><path d="M-9-8Q0-11 9-8Q0-5-9-8Z" ${ink(mix(PURPLE, '#ffffff', 0.35))}/><path d="M-9-1Q0 2 9-1" ${pen(GOLD, 2)}/><path d="M3-9Q2-19 11-22Q14-14 6-8Z" ${ink(GREEN)}/></g>`;
}

/**
 * A trombone with its mouthpiece at (x, y), pointing left. part: its 'bell', on a tube that goes back
 * past the player's head and round behind him, or its 'slide', which reaches out in front.
 */
function trombone(x, y, part) {
  return part === 'bell'
    ? `<g transform="translate(${fx(x)} ${fx(y)})"><path d="M-14-12H58Q72-12 72-4Q72 5 58 5H44" ${pen(BRASS_DARK, 4.4)}/><path d="M-14-12.900H58Q71-12.900 71-4.600Q71 4 58 4H44" ${pen(BRASS, 2.8)}/>
  <path d="M-12-14.500Q-28-15-36-29L-41 5Q-30-7-12-9.500Z" ${ink(BRASS)}/><path d="M-12-11.500Q-30-10-40.500 1L-41 5Q-30-7-12-9.500Z" ${ink(BRASS_DARK)}/><ellipse cx="-38.500" cy="-12" rx="4" ry="17.200" transform="rotate(8 -38.500 -12)" ${ink(BRASS_LIGHT)}/><ellipse cx="-39" cy="-12" rx="2.400" ry="13.800" transform="rotate(8 -39 -12)" ${ink(BRASS_DEEP)}/></g>`
    : `<g transform="translate(${fx(x)} ${fx(y)})"><path d="M4 0H-40M4 11H-40M-40 0a5.500 5.500 0 0 0 0 11M2 0V11" ${pen(BRASS_DARK, 3.4)}/><path d="M4-.6H-40M4 10.400H-40" ${pen(BRASS_LIGHT, 1.7)}/></g>`;
}

/** An alligator in dark glasses, wound up in a sousaphone. */
function gator() {
  return `<path d="M4-20Q30-20 44-8Q56 1 70-7Q60 9 40 5Q22 1 4 0Z" ${ink('#2f8f4e')}/><path d="M16-19.500l5-6 3 7.500 6-5 2 7.500 7-4 1 7 7-2 1 6" ${ink('#1f6d3a')}/>
  <path d="M-15-52Q-19-30-15-6Q-13 1-4 1H12Q20 0 20-10Q21-38 12-54Z" ${ink('#3aa65b')}/><path d="M-14-46Q-17-26-13-5Q-8 0-1-1Q4-22-2-47Z" ${ink('#e4e89a')}/><path d="M-15-36Q-7-34-.5-36M-15.500-27Q-7-25 0-27M-15.500-18Q-8-16 0-18M-14.500-9Q-8-7-.5-9" ${pen('#b9c26a', 1.5)}/>
  <path d="M14-46Q32-60 27-82Q24-92 14-96" ${pen(BRASS_DARK, 11)}/><path d="M13-46Q30-60 25-82Q22-91 13-95" ${pen(BRASS, 7)}/>
  <ellipse cx="4" cy="-106" rx="21" ry="25" transform="rotate(-14 4 -106)" ${ink(BRASS_DARK)}/><ellipse cx="2.500" cy="-106.500" rx="20" ry="24" transform="rotate(-14 2.500 -106.500)" ${ink(BRASS_LIGHT)}/><ellipse cx="2" cy="-106.500" rx="17" ry="21" transform="rotate(-14 2 -106.500)" ${ink(BRASS)}/><ellipse cx="3" cy="-105" rx="12" ry="15.500" transform="rotate(-14 3 -105)" ${ink(BRASS_DARK)}/><ellipse cx="5" cy="-103" rx="6.500" ry="9" transform="rotate(-14 5 -103)" ${ink(BRASS_DEEP)}/><path d="M-12-118Q-7-127 1-129" ${pen('#fff8dc', 2.4)}/>
  <path d="M-10-72Q12-74 18-62Q20-48 4-47L-12-50Z" ${ink('#3aa65b')}/>
  <path d="M-10-51L-46-50Q-52-49-51-54Q-50-57-45-57L-6-58Z" ${ink('#2f8f4e')}/>
  <path d="M-4-74Q-10-72-14-67L-42-64Q-52-65-52-58Q-52-55-47-55L4-56V-72Z" ${ink('#3aa65b')}/><path d="M-46-55.500l2 3.600 2-3.700 2 3.600 2-3.700 2 3.600 2-3.700 2 3.600 2-3.700 2 3.600 2-3.700 2 3.600 2-3.700 2 3.600 2-3.700" ${ink('#ffffff')}/><path d="${ring(-47, -61.5, 1.5)}" ${ink('#1f6d3a')}/>
  <path d="M-15-72H8Q9-66 3-65H-1Q-4-65-4.500-69Q-6-65-10-65Q-15-65-15-72Z" ${ink(NIGHT)}/><path d="M-13-70.500l3 0M0-70.500l3.500 0" ${pen('#b88aff', 1.3)}/>
  <ellipse cx="1" cy="-34" rx="28" ry="23" transform="rotate(-16 1 -34)" ${pen(BRASS_DARK, 11)}/><ellipse cx="0" cy="-35" rx="28" ry="23" transform="rotate(-16 0 -35)" ${pen(BRASS, 7.4)}/><path d="M-26-38Q-24-54-8-57" ${pen(BRASS_LIGHT, 2.6)}/>
  <path d="M-28-34Q-40-44-52-56" ${pen(BRASS_DARK, 4)}/><path d="M-28-35Q-40-45-52-57" ${pen(BRASS, 2.4)}/>
  <path d="M-16-24v-9M-10-21v-9M-4-19v-9" ${pen(BRASS_LIGHT, 3.4)}/><path d="M16-42Q8-28-6-28" ${pen('#2f8f4e', 9)}/><path d="${ring(-8, -28, 5.6)}" ${ink('#3aa65b')}/>`;
}

/** A crawfish playing a snare drum: he has the arms for it. */
function crawfish() {
  return `<path d="M6-78Q24-98 48-92M2-79Q12-104 38-108" ${pen('#ff8a5a', 1.7)}/>
  <path d="M10-24Q30-20 30-6Q30 4 18 3Q8 1 4-10Z" ${ink('#c22f22')}/><path d="M12-23Q15-13 9-5M20-20Q23-10 17-1" ${pen('#ff8a5a', 1.6)}/><path d="M22 2Q30-6 40-4Q38 4 24 5ZM20 3Q30 2 36 9Q26 10 18 5Z" ${ink('#e5452f')}/>
  <path d="M-15-52Q-15-74 1-75Q17-74 18-50Q18-24 3-20Q-13-23-15-52Z" ${ink('#ea4c33')}/><path d="M6-74.500Q17-70 18-50Q18-24 3-20Q14-44 6-74.500Z" ${ink('#7d1408', 0.35)}/><path d="M-15-46Q0-40 18-46M-13-34Q2-28 16-35" ${pen('#ff9a6a', 1.5)}/>
  <path d="M12-38l12 4M12-32l12 6M10-26l9 8" ${pen('#c22f22', 2.6)}/>
  <path d="M-9-74L-12-81M7-75L10-82" ${pen('#ea4c33', 3)}/><path d="${ring(-12.5, -83, 3.6)}${ring(10.5, -84, 3.6)}" ${ink(NIGHT)}/><path d="${ring(-13.6, -84.2, 1.2)}${ring(9.4, -85.2, 1.2)}" ${ink('#ffffff')}/>
  <path d="M-10-62Q-5-58 1-61" ${pen('#7d1408', 1.8)}/>
  ${shako(-1, -77, 0.72, 0, PURPLE, GREEN)}
  <path d="M12-60Q0-40-14-28" ${pen(GOLD, 2.4)}/>
  <g transform="translate(-25 -20)"><path d="M-17-8V6Q0 13 17 6V-8Z" ${ink(PURPLE)}/><path d="M6-3V9.600Q13 8.500 17 6V-8Z" ${ink('#12062b', 0.3)}/><path d="M-17 5L-12-4L-6 8L0-2L6 8L12-4L17 5" ${pen('#fff3c4', 1.3)}/><path d="M-17.500 5Q0 13 17.500 5" ${pen(GOLD, 2.6)}/><ellipse cy="-8" rx="17.500" ry="5.600" ${ink(GOLD)}/><ellipse cy="-8.600" rx="15.400" ry="4.300" ${ink('#fff6df')}/></g>
  <path d="M-10-58Q-22-60-28-54" ${pen('#c22f22', 5)}/><path d="M-26-56Q-24-68-35-72Q-32-65-36-62Q-41-64-42-69Q-48-60-41-53Q-34-49-26-56Z" ${ink('#ea4c33')}/><path d="M-38-58L-26-32" ${pen('#f3d9a0', 2.2)}/>
  <path d="M10-52Q-2-46-10-48" ${pen('#ea4c33', 5.6)}/><path d="M-8-46Q-4-58-14-65Q-13-58-17-56Q-21-59-21-64Q-28-56-22-48Q-15-42-8-46Z" ${ink('#ff5f42')}/><path d="M-19-54L-31-36" ${pen('#fff0c8', 2.2)}/>`;
}

/** An armadillo behind a bass drum. */
function armadillo() {
  return `<path d="M22-14Q36-10 46-1Q34 0 20-5Z" ${ink('#a8877f')}/><path d="M27-12v8M33-9.500v7" ${pen('#7c5f5c', 1.5)}/>
  <path d="M-4-8Q-8-52 12-56Q34-52 32-22Q30-6 20-4Z" ${ink('#c9a496')}/><path d="M12-56Q34-52 32-22Q30-6 20-4Q28-30 12-56Z" ${ink('#12062b', 0.18)}/><path d="M9-55Q18-32 14-5M17-55Q26-32 21-5M25-49Q31-32 27-9" ${pen('#96756c', 2)}/>
  <path d="M-8-70Q-6-83 1-84Q6-81 3-69ZM5-69Q12-80 18-77Q19-71 12-65Z" ${ink('#d9a9a0')}/>
  <path d="M-34-62Q-32-67-22-69Q-8-76 6-71Q15-65 12-55Q4-48-10-52L-31-57Q-35-59-34-62Z" ${ink('#c9a496')}/><path d="M-6-73Q8-73 13-63Q12-52-2-51Q8-62-6-73Z" ${ink('#96756c', 0.55)}/><ellipse cx="-33" cy="-61" rx="3" ry="2.600" ${ink('#7a4b56')}/><path d="M-26-57Q-20-54-14-56" ${pen('#7c5f5c', 1.6)}/>
  ${eye(-14, -63, 0.92)}
  ${shako(0, -72, 0.85, 10, GREEN, PURPLE)}
  <circle cx="-13" cy="-28" r="27" ${ink(BRASS_DARK)}/><circle cx="-14.500" cy="-28" r="26.500" ${ink(PURPLE)}/><circle cx="-14.500" cy="-28" r="22.500" ${ink(GOLD)}/><circle cx="-14.500" cy="-28" r="20.500" ${ink('#fff6df')}/><path d="M-9-47.800A20.500 20.500 0 0 1-9-8.200A27 27 0 0 0-9-47.800Z" ${ink('#d9c69a', 0.7)}/>
  <g transform="translate(-15 -28) scale(.920)">${FLEUR}</g>
  <path d="M22-44Q10-34 8-40" ${pen('#c9a496', 8)}/><path d="M12-40L-1-26" ${pen('#f3d9a0', 3)}/><path d="${ring(-2, -25, 5.4)}" ${ink('#ffffff')}/><path d="M-1-20.500a5.400 5.400 0 0 0 4-6" ${pen('#d5cfe6', 1.5)}/>`;
}

/** A lily of three petals (the old sign of the Gulf Coast's French towns), about (0, 0) and 26 high, in purple. */
const FLEUR = `<path d="M0-14Q6-6 3.500 1Q5 1 5.500-1.500Q6-8 12-6.500Q15-4 12.500 0Q11 2 9.500 .5Q9 4 3.500 4.500L5.500 11Q2 9.500 0 13Q-2 9.500-5.500 11L-3.500 4.500Q-9 4-9.500 .5Q-11 2-12.500 0Q-15-4-12-6.500Q-6-8-5.500-1.500Q-5 1-3.500 1Q-6-6 0-14Z" ${ink('#5b21a8')}/><path d="M-6.500 3H6.500" ${pen('#e0a21a', 2.2)}/>`;

/** An opossum dancing along behind, under a fringed parasol. */
function opossum() {
  return `<path d="M12-12Q34-10 34-26Q34-37 25-35Q20-32 24-27" ${pen('#f2a9b4', 4)}/>
  <g transform="translate(1 -8) scale(.940)">${jacket(GREEN)}</g>
  <path d="M-10-74Q-15-85-7-86Q0-83 0-74ZM9-74Q10-86 17-84Q23-79 16-70Z" ${ink('#3a3350')}/>
  <path d="M-38-49Q-28-62-14-71Q2-78 14-70Q23-60 18-50Q10-42-6-43Q-24-44-38-49Z" ${ink('#f3eefb')}/><path d="M4-74.500Q14-72 18-62Q20-52 14-47Q8-43-2-43Q12-54 4-74.500Z" ${ink('#8f87a6')}/>
  <ellipse cx="-38" cy="-50" rx="4" ry="3.400" ${ink('#f58fa0')}/><path d="M-32-47Q-22-42-12-46" ${pen('#6f6785', 1.7)}/><path d="${ring(-6, -50, 3.4)}" ${ink('#f58fa0', 0.45)}/>
  <ellipse cx="-13" cy="-60" rx="5.400" ry="5" transform="rotate(-20 -13 -60)" ${ink('#8f87a6')}/>${eye(-14, -60, 0.88)}
  <path d="M10-36Q24-44 24-62" ${pen(GREEN, 8)}/><path d="${ring(24, -66, 4.6)}" ${ink('#f3eefb')}/>
  <path d="M25-52L22-108" ${pen('#f6e6b0', 2.4)}/>
  <path d="M-14-96Q-10-122 22-124Q54-122 58-96Q51-100 46-95Q40-100 34-94.500Q28-99 22-94Q16-99 10-94.500Q4-100-2-95Q-7-100-14-96Z" ${ink(PURPLE)}/><path d="M22-124Q4-116-2-95Q4-100 10-94.500Q12-114 22-124ZM22-124Q40-116 46-95Q51-100 58-96Q54-122 22-124Z" ${ink(GREEN)}/><path d="M22-124Q12-114 10-94.500Q16-99 22-94Q28-99 34-94.500Q32-114 22-124Z" ${ink(GOLD)}/>
  <path d="M-14-95l1 5M-8-97l.5 5M-2-94v5M4-97v5M10-93.500v5M16-97v5M22-93v5M28-97v5M34-93.500v5M40-97v5M46-94v5M52-97l-.5 5M58-95l-1 5" ${pen('#fff0b8', 1.6)}/><path d="M22-124v-7" ${pen(GOLD, 2.6)}/><path d="${ring(22, -132, 2.6)}" ${ink('#fff0b8')}/>
  <path d="M-9-33Q-20-22-34-27" ${pen(GREEN, 8)}/><path d="M-38-29Q-50-34-61-30Q-59-24-64-19Q-54-14-50-17Q-45-20-37-25Z" ${ink('#ffffff')}/><path d="M-57-28Q-55-22-58-18M-48-31Q-46-24-49-18" ${pen('#c9c2dc', 1.2)}/><path d="${ring(-36.5, -27.5, 4.6)}" ${ink('#f3eefb')}/>`;
}

/** A shoe with a white spat, its ankle at (0, 0), its toe to the left. */
const SHOE = `<path d="M-3-3H3.400L4 4Q-4 6-10 4Q-10.500 .500-3-.500Z" ${ink(NIGHT)}/><path d="M-3-4H3.600V1.500Q0 3-4 .800Z" ${ink('#f3eefb')}/>`;

/** A bare foot with toes (webbed, or with claws), as SHOE. c: its colour. */
function paw(c) {
  return `<path d="M-3-4H4L5 4H-11Q-13 2.500-10 1.500Q-11-.500-8-.500Q-6-2-3-4Z" ${ink(c)}/><path d="M-9.500 3.500l-2.500 1M-6 4l-1.500 1.400" ${pen(mix(c, '#12062b', 0.35), 1.2)}/>`;
}

/**
 * Two legs stepping to the left, from hips at the height y. pose: 0, both feet
 * down in a stride; 1, one knee up high. c: their colour, w: how thick, foot: what's on their ends.
 */
function legs(pose, y, c, foot = SHOE, w = 7.5, x = 0) {
  const far = mix(c, '#12062b', 0.35);
  /** One leg: from the hip by way of the knee to its foot, which is turned by `a` degrees. */
  const leg = ([hx, hy], [kx, ky], [ax, ay], a, colour) =>
    `<path d="M${fx(hx)} ${fx(hy)}Q${fx(kx)} ${fx(ky)} ${fx(ax)} ${fx(ay)}" ${pen(colour, w)}/><g transform="translate(${fx(ax)} ${fx(ay)}) rotate(${a})">${foot}</g>`;
  return pose
    ? leg([x + 5, y], [x + 6, y * 0.5], [x + 4, -4], 0, far) +
        leg([x - 5, y], [x - 17, y * 0.9], [x - 12, y * 0.36 - 3], -24, c)
    : leg([x + 5, y], [x + 7, y * 0.5], [x + 14, -7], 38, far) +
        leg([x - 5, y], [x - 9, y * 0.5], [x - 14, -5], 10, c);
}

/** The heron's long legs, as `legs`: his knees bend backwards. */
function stilts(pose) {
  /** One leg as a line through its points, and three toes at its end, turned by `a` degrees. */
  const leg = (pts, a, c) => {
    const [x, y] = pts[pts.length - 1];
    return `<path d="M${pts.map((p) => p.join(' ')).join('L')}" ${pen(c, 3)}/><path transform="translate(${x} ${y}) rotate(${a})" d="M0 0L-11 1.500M0 0L-8-2.500M0 0L5 1.500" ${pen(c, 2.4)}/>`;
  };
  return pose
    ? leg([[9, -50], [13, -26], [9, -2]], 0, '#c47a1c') + leg([[2, -50], [-19, -47], [-14, -25]], -28, '#f0a132') // prettier-ignore
    : leg([[9, -50], [22, -28], [25, -4]], 34, '#c47a1c') + leg([[2, -50], [-3, -27], [-18, -2]], 6, '#f0a132'); // prettier-ignore
}

/**
 * The band, from its leader back: each one's drawing, how far it stands off the ground on its legs, what
 * those are like (`on`: what `legs` needs besides the pose; the heron has stilts), and how much room
 * it takes (to its left and right, and upwards).
 */
const BAND = [
  { who: heron, lift: 0, left: 53, right: 34, high: 163 },
  { who: raccoon, lift: 10, on: [-22, '#4a2390'], left: 83, right: 42, high: 123 },
  { who: bullfrog, lift: 9, on: [-20, '#3c9e52', paw('#46b25d')], left: 77, right: 43, high: 106 },
  { who: gator, lift: 11, on: [-20, '#2f8f4e', paw('#3aa65b'), 10], left: 54, right: 70, high: 147 },
  { who: crawfish, lift: 13, on: [-30, '#c22f22', SHOE, 5.5], left: 45, right: 49, high: 123 },
  { who: armadillo, lift: 9, on: [-17, '#a8877f', paw('#a8877f'), 8, 4], left: 42, right: 47, high: 124 },
  { who: opossum, lift: 10, on: [-21, '#5b5270', SHOE, 7], left: 65, right: 61, high: 147 },
];

/** The legs of one of them (i), in a pose (0 or 1, as for `legs`). */
const standing = (i, pose) => (BAND[i].on ? legs(pose, ...BAND[i].on) : stilts(pose));

/** The rest of one of them (i), as high off the ground as its legs hold it. */
const bandsman = (i) => `<g transform="translate(0 ${-BAND[i].lift})">${BAND[i].who()}</g>`;

const TRIO = [PURPLE, GREEN, GOLD];

/** A bead about (x, y), `q` its size, with a shine. c: its colour. */
function bead(x, y, q, c) {
  return `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(q)}" ${ink(c)}/><circle cx="${fx(x - q * 0.32)}" cy="${fx(y - q * 0.36)}" r="${fx(q * 0.3)}" ${ink('#ffffff', 0.75)}/>`;
}

/**
 * Beads on a string that runs along the path `d`, each `q` from its middle to its edge. c: their
 * colour, 0 to 2, or 3 for all three by turns; gap: from the middle of one to the next (for a loop, its
 * length divided by how many there are). Each bead is a dash with no length but with round ends, so a
 * whole string is a few short lines of SVG.
 */
function strung(d, q, c = 3, gap = q * 2.05) {
  /** Every `each`th bead, beginning with number `from`: dots `w` wide, moved up and to the left by `up` px. */
  const lot = (colour, w, up, each, from) =>
    `<path d="${d}" transform="translate(${fx(-up)} ${fx(-up)})" style="fill:none;stroke:${colour};stroke-width:${fx(w)};stroke-linecap:round;stroke-dasharray:.01 ${fx(gap * each - 0.01)};stroke-dashoffset:${fx(-gap * from)}"/>`;
  let h = '';
  for (const i of c < 3 ? [c] : [0, 1, 2]) {
    const [each, from] = c < 3 ? [1, 0] : [3, i];
    h +=
      lot(mix(TRIO[i], '#12062b', 0.32), q * 2, 0, each, from) + lot(TRIO[i], q * 1.7, q * 0.11, each, from);
  }
  return h + lot('#ffffffcc', q * 0.56, q * 0.36, 1, 0);
}

/** A coin of the parade (a doubloon) about (0, 0), 20 across, with a mask on it. c: its metal: gold, green or purple. */
function doubloon(c = GOLD) {
  return `<circle r="10" ${ink(mix(c, '#12062b', 0.35))}/><circle cx="-.4" cy="-.4" r="9.400" ${ink(mix(c, '#ffffff', 0.3))}/><circle cx="-.2" cy="-.2" r="7.800" ${ink(c)}/><path d="M-6-2Q-3.500-4.500 0-2.400Q3.500-4.500 6-2Q6.500 3 3 3Q1 3 0 1Q-1 3-3 3Q-6.500 3-6-2Z" ${ink(mix(c, '#12062b', 0.42))}/><path d="M-4.300-.900Q-3-2-1.700-.500Q-3 .900-4.300-.900ZM4.300-.900Q3-2 1.700-.500Q3 .900 4.300-.900Z" ${ink(mix(c, '#ffffff', 0.4))}/>`;
}

/** A feather lying along the x axis from (0, 0), `long` px, `w` px each way at its widest, with its rib. */
function quill(long, w, c) {
  return `<path d="M0 0Q${fx(long * 0.25)} ${fx(-w * 1.05)} ${fx(long * 0.8)} ${fx(-w)}Q${fx(long * 1.06)} ${fx(-w * 0.7)} ${fx(long)} ${fx(w * 0.15)}Q${fx(long * 0.92)} ${fx(w)} ${fx(long * 0.72)} ${fx(w)}Q${fx(long * 0.25)} ${fx(w * 0.95)} 0 0Z" ${ink(c)}/><path d="M${fx(long * 0.1)} 0Q${fx(long * 0.5)} ${fx(-w * 0.22)} ${fx(long * 0.93)} ${fx(-w * 0.1)}" ${pen(mix(c, '#ffffff', 0.35), Math.max(1, w * 0.14))}/>`;
}

/** Feathers fanned out about (0, 0): n of them from the angle a0 to a1 (degrees, 0 to the right), their length from l0 to l1. */
function fan(n, a0, a1, l0, l1, w, colour) {
  let h = '';
  for (let i = 0; i < n; i++) {
    const t = n > 1 ? i / (n - 1) : 0;
    h += `<g transform="rotate(${fx(a0 + (a1 - a0) * t)})">${quill(l0 + (l1 - l0) * t, w, colour(i))}</g>`;
  }
  return h;
}

/** The pelican's near wing, folded along his back: its shoulder at (0, 0). */
const foldedWing = () =>
  fan(6, 58, 24, 104, 158, 14, (i) => mix(PURPLE, '#12062b', 0.12 - i * 0.02)) +
  fan(6, 72, 22, 82, 118, 13, () => GREEN) +
  fan(5, 84, 18, 58, 78, 13, () => GOLD) +
  `<ellipse cx="13" cy="9" rx="33" ry="25" transform="rotate(34 13 9)" ${ink(CREAM)}/><path d="M-13 14Q-4 36 22 38Q38 38 42 28Q28 34 12 27Q-4 20-13 4Z" ${ink(CREAM_SHADE)}/>`;

/** One of his wings held high, its shoulder at (0, 0): it reaches up and back. dark: how much darker it is than the near one (0 to 1). */
function openWing(dark = 0) {
  /** A colour, as dark as this wing is. */
  const c = (colour) => mix(colour, '#12062b', dark);
  return `${fan(8, 14, -78, 142, 208, 20, (i) => c(mix(PURPLE, '#ffffff', 0.03 * i)))}${fan(7, 20, -74, 104, 152, 19, () => c(GREEN))}${fan(6, 28, -70, 68, 100, 18, () => c(GOLD))}<ellipse cx="29" cy="-14" rx="43" ry="28" transform="rotate(-26 29 -14)" ${ink(c(CREAM))}/><path d="M-6 6Q10 20 38 11Q62 0 66-22Q50-2 28-2Q8 0-6-6Z" ${ink(c(CREAM_SHADE))}/>`;
}

const CREAM = '#fff4e2';

const CREAM_SHADE = '#e6cfd4';

/** His feet, webbed, under his belly: they're behind the float's rail until he flies. */
const FEET = [[-14, -86], [26, -84]] // prettier-ignore
  .map(
    ([x, y]) =>
      `<path d="M${x} ${y}l5 17" ${pen('#d9641b', 7)}/><path d="M${x + 7} ${y + 13}L${x - 17} ${y + 27}Q${x - 12} ${y + 31} ${x - 5} ${y + 28}Q${x + 1} ${y + 33} ${x + 7} ${y + 28}Q${x + 13} ${y + 30} ${x + 16} ${y + 24}Z" ${ink('#ff9a34')}/>`
  )
  .join('');

/** The pelican without his head and wings, on his nest at y = -84: his chest to the left, his tail to the right. */
const pelicanBody = () =>
  `<g transform="translate(92 -138)">${fan(5, 26, -34, 62, 74, 11, (i) => TRIO[(i + 1) % 3])}</g>
  <path d="M-58-214Q-104-186-96-128Q-88-84-22-80H44Q104-82 122-128Q126-146 104-158Q70-204 8-216Q-24-222-58-214Z" ${ink(CREAM)}/>
  <path d="M-94-140Q-92-86-22-80H44Q104-82 122-128Q100-104 40-104Q-50-102-94-140Z" ${ink(CREAM_SHADE)}/>
  <path d="M-84-176q-6 6-5 14M-70-166q-6 7-4 15M-86-150q-5 6-3 12M-56-150q-6 7-4 14" ${pen('#efd9d6', 3)}/>`;

/** His neck, from its foot at (0, 0) up to where his head turns on it, (4, -86). */
const NECK = `<path d="M-30 6Q-48-34-26-62Q-14-78-16-94H26Q28-66 14-44Q2-20 24 8Z" ${ink(CREAM)}/><path d="M26-94Q28-66 14-44Q2-20 24 8L6 8Q-6-24 6-50Q14-70 10-94Z" ${ink(CREAM_SHADE)}/>`;

/** A jester's collar round the foot of his neck, about (0, 0): points of cloth, a bell on each. */
function ruff() {
  let h = '';
  for (let i = 0; i < 7; i++) {
    const a = 152 - i * 21; // (degrees round from the right, going down)
    const [x, y] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
    const [bx, by] = [x * 34, y * 12 - 2];
    const [tx, ty] = [x * 66, y * 44 + 2];
    h += `<path d="M${fx(bx - 13)} ${fx(by)}Q${fx((bx + tx) / 2 - 10)} ${fx((by + ty) / 2 + 3)} ${fx(tx)} ${fx(ty)}Q${fx((bx + tx) / 2 + 10)} ${fx((by + ty) / 2 + 3)} ${fx(bx + 13)} ${fx(by)}Z" ${ink(TRIO[(i + 2) % 3])}/>${bead(tx, ty + 3, 5, GOLD)}`;
  }
  return `${h}<ellipse rx="42" ry="13" ${ink(PURPLE)}/><ellipse cy="-3" rx="37" ry="9" ${ink(mix(PURPLE, '#ffffff', 0.3))}/>`;
}

/** The lower half of his bill and the pouch under it, full of beads, about the hinge of his jaw at (0, 0). */
const pouch = () =>
  `${strung('M-20-6Q-70-14-132 22', 8)}${strung('M-34-8Q-76-12-112 12', 7.4)}
  <path d="M8-8Q-62 6-146 36Q-150 40-144 44Q-134 84-88 100Q-34 114 0 74Q16 40 8-8Z" ${ink('#ff9a34')}/>
  <path d="M8-8Q10 24-8 48Q-40 86-112 87Q-100 97-88 100Q-34 114 0 74Q16 40 8-8Z" ${ink('#df6a1e')}/>
  <path d="M-122 42Q-108 66-84 76M-92 30Q-78 58-54 68M-60 20Q-48 44-28 54" ${pen('#ffb866', 3)}/>
  <path d="M8-8Q-62 6-146 36" ${pen('#ffc95e', 6)}/>
  ${strung('M-104 18Q-122 60-104 76Q-86 62-90 14', 5.4)}${strung('M-56 6Q-66 34-54 44Q-42 34-44 2', 5)}`;

/** The upper half of his bill, about the same hinge: long, with a hook at its end. */
const upperBill = () =>
  `<path d="M10-24Q-66-22-146 16Q-160 24-157 38Q-154 44-148 40Q-147 33-138 30Q-62 2 10 4Z" ${ink('#ffb93a')}/><path d="M10-6Q-68-8-148 40Q-147 33-138 30Q-62 2 10 4Z" ${ink('#e98a22')}/><path d="M0-20Q-66-16-132 14" ${pen('#ffe08a', 3)}/><path d="M-22-14l-9 2" ${pen('#a95f12', 2.4)}/>`;

/** A king's crown, the middle of its foot at (0, 0): 56 wide. */
const CROWN = `<path d="M-25 0Q-30-20-32-32Q-22-22-14-18Q-8-32 0-42Q8-32 14-18Q22-22 32-32Q30-20 25 0Q0 7-25 0Z" ${ink('#8a3fe0')}/><path d="M-26 1L-34-34L-15-16L0-44L15-16L34-34L26 1Q0 9-26 1Z" ${ink(GOLD)}/><path d="M6 5.200L8-28L15-16L34-34L26 1Q17 4.500 6 5.200Z" ${ink('#d98916', 0.75)}/><path d="M-27-3Q0 5 27-3L26 3Q0 11-26 3Z" ${ink('#ffe28a')}/>
  <path d="M0-30L5-20L0-11L-5-20Z" ${ink(GREEN)}/><path d="${ring(-17, -9, 3.4)}${ring(17, -9, 3.4)}" ${ink(PURPLE)}/>${bead(-34, -37, 4.4, '#ffe28a')}${bead(0, -48, 5, '#ffe28a')}${bead(34, -37, 4.4, '#ffe28a')}`;

/** His head, about the point it turns on; the hinge of his jaw is at (-14, -4). The crown isn't in it. */
const pelicanHead = () =>
  `<path d="M-32-6Q-34-38 0-41Q34-40 35-8Q34 18 4 20Q-30 18-32-6Z" ${ink(CREAM)}/><path d="M20-36Q36-28 35-8Q34 18 4 20Q-6 20-14 17Q26 14 20-36Z" ${ink(CREAM_SHADE)}/>
  <path d="M30-22Q46-26 52-36Q52-18 34-8Q50-10 56-16Q52 0 33 4Z" ${ink(GOLD)}/>
  <ellipse cx="-13" cy="-15" rx="15" ry="16" ${ink('#ffdcb0')}/><ellipse cx="-13" cy="-16" rx="10.500" ry="12" ${ink('#ffffff')}/><ellipse cx="-15.500" cy="-14.500" rx="6.400" ry="8" ${ink(NIGHT)}/><circle cx="-18" cy="-18" r="2.500" ${ink('#ffffff')}/><circle cx="-13" cy="-10.500" r="1.200" ${ink('#ffffff')}/><path d="M-24-22Q-14-32-2-22M-4-24l4.500-3.500M-1.500-20l5-2" ${pen(NIGHT, 2.6)}/><path d="M-22-33Q-12-42 1-34" ${pen('#a9776c', 3.2)}/>
  <path d="M-15 8Q-9 14-2 11" ${pen('#c98a86', 2.4)}/>
  <ellipse cx="6" cy="3" rx="7" ry="4.500" ${ink('#ff9a8a', 0.6)}/>`;

/** The heap he sits on, about (0, 0), 270 wide: strings of beads thrown over one another, and coins. */
function nest(r) {
  let h = `<path d="M-136 4Q-110-34 0-40Q110-34 136 4Z" ${ink('#3b1a78')}/>`;
  for (let row = 2; row >= 0; row--)
    for (let i = 0; i < 6 - row; i++) {
      const u = (i + 0.5) / (6 - row) - 0.5;
      const [x, y] = [u * (250 - row * 46) + between(r, -5, 5), 2 - row * 11 + u * u * 20];
      const [a, b] = [between(r, 24, 31), between(r, 36, 48)]; // (half as wide as the string's arch, and its height)
      h += strung(
        `M${fx(x - a)} ${fx(y)}Q${fx(x + between(r, -9, 9))} ${fx(y - b)} ${fx(x + a)} ${fx(y)}`,
        between(r, 5.6, 7.2),
        (i * 3 + row) % 4
      );
    }
  // (each lies a little higher the nearer it is to the middle, some of them tipped)
  for (const [i, x] of [-112, -70, -18, 34, 82, 118].entries())
    h += put(
      doubloon(TRIO[(i + 2) % 3]),
      x,
      -12 - 16 * (1 - (x / 130) ** 2) + between(r, -3, 3),
      1.15,
      i % 2 ? 0.7 : 1.05
    );
  return h;
}

/** Where the float's bulbs are: along its deck and its hem, [x, y] each. */
const FLOAT_BULBS = [
  ...Array.from({ length: 17 }, (_, i) => [-164 + i * 20.5, -84.5 - 5 * (1 - ((i - 8) / 8) ** 2)]),
  ...Array.from({ length: 15 }, (_, i) => [-154 + i * 22, -26.5 + 8 * (1 - ((i - 7) / 7) ** 2)]),
];

/** A wheel of the float, its middle at (x, y): gold, with eight spokes. */
const wheel = (x, y) => {
  let spokes = '';
  for (let i = 0; i < 4; i++) {
    const [u, v] = [Math.cos((i * Math.PI) / 4) * 15, Math.sin((i * Math.PI) / 4) * 15];
    spokes += `M${fx(x - u)} ${fx(y - v)}L${fx(x + u)} ${fx(y + v)}`;
  }
  return `<circle cx="${x}" cy="${y}" r="16" ${pen('#8a4f0c', 6)}/><circle cx="${x}" cy="${y}" r="16" ${pen(GOLD, 3.4)}/><path d="${spokes}" ${pen('#e0a021', 2.4)}/><circle cx="${x}" cy="${y}" r="4.6" ${ink('#ffe28a')}/>`;
};

/** The float he rides on: a deck with a scroll at each end, cloth hung round it, and its wheels showing under that. */
function deck() {
  let h = `<path d="${oval(0, -1, 184, 11)}" ${ink('#0d0420', 0.55)}/>${[-132, -44, 44, 132].map((x) => wheel(x, -18)).join('')}`;
  // its scrolls, which curl outwards: the one behind is higher
  const prow = 'M-150-52C-196-50-203-84-194-110C-187-132-207-145-217-131C-224-119-210-109-204-119';
  const stern = 'M150-52C200-48 210-98 197-138C189-166 213-180 224-163C232-147 214-136 208-149';
  h += `<path d="${prow}${stern}" ${pen('#c97f14', 17)}/><path d="${prow}${stern}" ${pen(GOLD, 11.5)}/><path d="M-160-56C-192-56-198-86-190-111M160-56C196-54 204-98 192-137" ${pen('#ffe28a', 3)}/>`;
  // the cloth, in pleats, with a hem of gold
  h += `<path d="M-172-82Q0-93 172-82L160-27Q0-12-160-27Z" ${ink('#6a2bc0')}/>`;
  for (let i = 0; i < 12; i++) {
    const [a, b] = [-172 + i * 28.67, -172 + i * 28.67 + 12.5];
    h += `<path d="M${fx(a)} -84L${fx(b)} -84L${fx(b * 0.93)} -20L${fx(a * 0.93)} -22Z" ${ink('#12062b', 0.2)}/>`;
  }
  h += `<path d="M-161-30Q0-15 161-30L160-22Q0-7-160-22Z" ${ink(GOLD)}/><path d="M-160.500-25.500Q0-10.500 160.500-25.500L160-22Q0-7-160-22Z" ${ink('#d98916')}/>`;
  // swags of green along the top, fringed with gold
  for (let i = 0; i < 8; i++) {
    const x = -150.5 + i * 43;
    const y = -82 + ((i - 3.5) / 3.5) ** 2 * 3;
    h += `<path d="M${fx(x - 21.5)} ${fx(y)}Q${fx(x)} ${fx(y + 40)} ${fx(x + 21.5)} ${fx(y)}Z" ${ink('#d98916')}/><path d="M${fx(x - 21.5)} ${fx(y - 1)}Q${fx(x)} ${fx(y + 33)} ${fx(x + 21.5)} ${fx(y - 1)}Z" ${ink(GREEN)}/><path d="M${fx(x - 12)} ${fx(y)}Q${fx(x)} ${fx(y + 18)} ${fx(x + 12)} ${fx(y)}" ${pen('#4fd488', 2)}/>`;
  }
  // three great coins on its side
  for (const x of [-104, 0, 104]) h += put(doubloon(GOLD), x, -47, 1.95);
  // the rail along the top, and the bulbs (their light is a picture of its own)
  h += `<path d="M-175-86Q0-96 175-86L174-76Q0-86-174-76Z" ${ink('#ffd55c')}/><path d="M-174.500-80Q0-90 174.500-80L174-76Q0-86-174-76Z" ${ink('#d98916')}/>`;
  return `${h}<path d="${FLOAT_BULBS.map(([x, y]) => ring(x, y, 3.6)).join('')}" ${ink('#ffe9a8')}/>`;
}

/** A domino mask on a face, about (0, 0), 24 wide. */
function domino(c) {
  return `<path d="M-12-3Q-6-8 0-4Q6-8 12-3Q12 6 6 6Q2 6 0 2Q-2 6-6 6Q-12 6-12-3Z" ${ink(c)}/>`;
}

/** A jester's cap with three horns, the middle of its brim at (0, 0). */
const jesterCap = `<path d="M-12 1Q-13-14-25-17Q-35-16-34-6Q-29-10-25-7Q-21-2-12 3Z" ${ink(PURPLE)}/><path d="M-12-1Q-16-10-25-7Q-21-2-12 3Z" ${ink('#12062b', 0.25)}/><path d="M12 1Q13-14 25-17Q35-16 34-6Q29-10 25-7Q21-2 12 3Z" ${ink(GREEN)}/><path d="M12-1Q16-10 25-7Q21-2 12 3Z" ${ink('#12062b', 0.25)}/><path d="M-14 1Q-13-20 1-31Q14-20 14 1Q0 6-14 1Z" ${ink(GOLD)}/><path d="M1-31Q14-20 14 1Q9 3 4 3.4Q9-16 1-31Z" ${ink('#d98916', 0.75)}/><path d="M-14.4-3.400Q0 2 14.4-3.400L14 1.800Q0 7-14 1.800Z" ${ink(mix(PURPLE, '#ffffff', 0.3))}/>${bead(-34, -4, 3.6, '#ffe28a')}${bead(34, -4, 3.6, '#ffe28a')}${bead(1, -32, 3.8, '#ffe28a')}`;

/** A duckling riding on the float, 62 high, her wings up for beads. */
const duckling = () =>
  `<path d="M-18-6Q-24-34-6-36Q18-36 22-16Q24 0 4 0Q-14 1-18-6Z" ${ink('#ffd84a')}/><path d="M6-36Q22-32 22-16Q24 0 4 0Q16-14 6-36Z" ${ink('#e3a52a')}/>
  <path d="M-15-26Q-34-34-34-50Q-24-50-18-42Q-10-36-8-26Z" ${ink('#ffd84a')}/><path d="M14-26Q32-36 33-52Q22-50 16-42Q10-34 8-26Z" ${ink('#f0b833')}/>
  <circle cx="-1" cy="-46" r="17" ${ink('#ffd84a')}/><path d="M6-61.500A17 17 0 0 1 2-29.300Q18-42 6-61.500Z" ${ink('#e3a52a')}/>
  <path d="M-30-44Q-20-50-10-45Q-10-38-16-37Q-26-37-30-44Z" ${ink('#ff8f2a')}/>
  <g transform="translate(-4 -50)">${domino(PURPLE)}</g><path d="${ring(-10, -50, 3)}${ring(3, -50, 3)}" ${ink('#ffffff')}/><path d="${ring(-11, -50, 1.7)}${ring(2, -50, 1.7)}" ${ink(NIGHT)}/>
  <g transform="translate(0 -60) rotate(6) scale(.86)">${jesterCap}</g>`;

/** A fox riding on the float, 70 high, in a mask and a cape. */
const fox = () =>
  `<path d="M12-6Q40-6 40-30Q30-26 26-18Q20-10 10-14Z" ${ink('#ef7a2e')}/><path d="M40-30Q30-28 28-20Q36-16 40-30Z" ${ink('#ffffff')}/>
  <path d="M-15 0Q-20-30-4-36Q16-36 18-10L18 0Z" ${ink(GREEN)}/><path d="M6-36Q17-30 18-10V0H8Q14-20 6-36Z" ${ink('#12062b', 0.25)}/>
  <path d="M-20-66L-16-46L-4-56ZM18-68L16-47L4-56Z" ${ink('#ef7a2e')}/><path d="M-17-60L-15-50L-9-55ZM15-61L14-51L8-56Z" ${ink('#5a2a3a')}/>
  <path d="M-20-48Q-14-60 0-60Q14-60 19-48Q16-34 0-28Q-6-30-10-33Q-22-32-30-36Q-24-40-20-48Z" ${ink('#ef7a2e')}/><path d="M-30-36Q-20-42-10-40Q2-40 12-38Q8-31 0-28Q-6-30-10-33Q-22-32-30-36Z" ${ink('#ffffff')}/><circle cx="-29.500" cy="-37" r="2.600" ${ink(NIGHT)}/>
  <g transform="translate(-3 -47)">${domino('#6a2bc0')}</g><path d="${ring(-9, -47, 3)}${ring(4, -47, 3)}" ${ink('#ffffff')}/><path d="${ring(-10, -47, 1.7)}${ring(3, -47, 1.7)}" ${ink(NIGHT)}/>
  <path d="M12-26Q26-34 30-52" ${pen(GREEN, 8)}/><path d="${ring(31, -55, 4.6)}" ${ink('#5a2a3a')}/><path d="M-10-24Q-22-22-28-32" ${pen(GREEN, 8)}/><path d="${ring(-29, -35, 4.6)}" ${ink('#5a2a3a')}/>`;

const IRON = '#1a0d38';

const LIT = '#ffd06a';

/** Wrought iron like lace, from (x0, y0) to (x1, y1): `n` patterns side by side, between two bars. q: how thick its lines are. */
function lace(x0, x1, y0, y1, n, q) {
  const w = (x1 - x0) / n;
  const h = y1 - y0;
  let d = `M${fx(x0)} ${fx(y0)}H${fx(x1)}M${fx(x0)} ${fx(y1)}H${fx(x1)}M${fx(x0)} ${fx(y0 + h * 0.14)}H${fx(x1)}`;
  for (let i = 0; i < n; i++) {
    const x = x0 + i * w;
    /** A point in this pattern, u across it and v down it (0 to 1). */
    const p = (u, v) => `${fx(x + w * u)} ${fx(y0 + h * v)}`;
    d += `M${p(0, 0)}V${fx(y1)}M${p(0.5, 0.2)}Q${p(0.02, 0.42)} ${p(0.5, 0.62)}Q${p(0.98, 0.42)} ${p(0.5, 0.2)}M${p(0.06, 0.98)}Q${p(0.1, 0.62)} ${p(0.36, 0.7)}Q${p(0.5, 0.8)} ${p(0.32, 0.86)}M${p(0.94, 0.98)}Q${p(0.9, 0.62)} ${p(0.64, 0.7)}Q${p(0.5, 0.8)} ${p(0.68, 0.86)}`;
  }
  return `<path d="${d}M${fx(x1)} ${fx(y0)}V${fx(y1)}" ${pen(IRON, fx(q))}/>`;
}

/** Cloth looped along a rail from x0 to x1 at the height y, `n` loops `deep` px deep, in purple, green and gold by turns. */
function swags(x0, x1, y, n, deep, from = 0) {
  const w = (x1 - x0) / n;
  let h = '';
  for (let i = 0; i < n; i++) {
    const [a, b, c] = [x0 + i * w, x0 + (i + 1) * w, TRIO[(i + from) % 3]];
    h += `<path d="M${fx(a)} ${fx(y)}Q${fx((a + b) / 2)} ${fx(y + deep * 2)} ${fx(b)} ${fx(y)}Z" ${ink(mix(c, '#12062b', 0.12))}/><path d="M${fx(a + w * 0.2)} ${fx(y)}Q${fx((a + b) / 2)} ${fx(y + deep * 1.15)} ${fx(b - w * 0.2)} ${fx(y)}" ${pen(mix(c, '#ffffff', 0.3), Math.max(1, deep * 0.1))}/>`;
    h += `<path d="M${fx(a)} ${fx(y - deep * 0.1)}l${fx(-deep * 0.16)} ${fx(deep * 0.95)}h${fx(deep * 0.32)}Z" ${ink(mix(TRIO[(i + from + 1) % 3], '#12062b', 0.05))}/>`;
  }
  return h;
}

/** A fern in a basket, hanging from (x, y); q: how far its fronds reach. */
function fern(r, x, y, q) {
  const lots = ['', '', ''];
  const [cx, cy] = [x, y + q * 0.62];
  for (let i = 0; i < 17; i++) {
    const side = (i / 16) * 2 - 1 + between(r, -0.05, 0.05); // (-1 far left, 1 far right)
    const long = q * between(r, 0.82, 1.08);
    const [tx, ty] = [cx + side * long, cy - q * 0.42 * (1 - side * side) + q * 0.62 * Math.abs(side) ** 1.6]; // (its tip)
    const [mx, my] = [cx + side * long * 0.62, cy - q * 0.62 * (1 - 0.45 * side * side)];
    const w = q * 0.075;
    lots[i % 3] +=
      `M${fx(cx)} ${fx(cy)}Q${fx(mx - w)} ${fx(my - w)} ${fx(tx)} ${fx(ty)}Q${fx(mx + w * (side < 0 ? 1.6 : -1.6))} ${fx(my + w * 2.2)} ${fx(cx)} ${fx(cy)}Z`;
  }
  return `<path d="M${fx(x)} ${fx(y)}L${fx(x - q * 0.24)} ${fx(cy)}M${fx(x)} ${fx(y)}L${fx(x + q * 0.24)} ${fx(cy)}" ${pen(IRON, 1.2)}/><path d="${lots[0]}" ${ink('#1a6243')}/><path d="M${fx(x - q * 0.28)} ${fx(cy - q * 0.02)}h${fx(q * 0.56)}Q${fx(x + q * 0.22)} ${fx(cy + q * 0.36)} ${fx(x)} ${fx(cy + q * 0.36)}Q${fx(x - q * 0.22)} ${fx(cy + q * 0.36)} ${fx(x - q * 0.28)} ${fx(cy - q * 0.02)}Z" ${ink('#6b3f28')}/><path d="${lots[1]}" ${ink('#27895a')}/><path d="${lots[2]}" ${ink('#3aa86c')}/>`;
}

/** A tall French window with a lamp lit behind it, its foot's middle at (x, y), w wide and h high, a shutter on each side in the colour c. */
function frenchWindow(x, y, w, h, c) {
  const top = y - h;
  const half = w / 2;
  const leaf = w * 0.42; // (a shutter)
  /** One shutter, its edge at sx and going `side` (-1 or 1) from there, with its slats. */
  const shutter = (sx, side) => {
    let slats = '';
    for (let i = 1; i < 9; i++)
      slats += `M${fx(sx + side * leaf * 0.18)} ${fx(top + h * (0.08 + i * 0.1))}h${fx(side * leaf * 0.64)}`;
    return `<path d="M${fx(sx)} ${fx(top + h * 0.05)}h${fx(side * leaf)}V${fx(y)}h${fx(-side * leaf)}Z" ${ink(c)}/><path d="${slats}" ${pen('#12062b', Math.max(1, w * 0.035), 0.35)}/>`;
  };
  return `<path d="M${fx(x - half)} ${fx(y)}V${fx(top + half * 0.62)}Q${fx(x)} ${fx(top - half * 0.42)} ${fx(x + half)} ${fx(top + half * 0.62)}V${fx(y)}Z" style="fill:url(#mardi-gras-lamp)"/>
  <path d="M${fx(x - half)} ${fx(y)}V${fx(top + half * 0.62)}Q${fx(x)} ${fx(top - half * 0.42)} ${fx(x + half)} ${fx(top + half * 0.62)}V${fx(y)}M${fx(x)} ${fx(y)}V${fx(top + half * 0.1)}M${fx(x - half)} ${fx(top + half * 0.66)}H${fx(x + half)}M${fx(x - half)} ${fx(y - h * 0.3)}H${fx(x + half)}M${fx(x - half)} ${fx(y - h * 0.55)}H${fx(x + half)}" ${pen('#fff1c9', Math.max(1, w * 0.05))}/>${shutter(x - half, -1)}${shutter(x + half, 1)}`;
}

/** Those who watch from the galleries, arms up: each stands on the floor at y = 36, behind a rail whose top is at y = -13. */
const WATCHERS = [
  // a cat in a mask
  `<path d="M-12 36L-13 6Q-15-14-8-20H9Q15-14 13 6L12 36Z" ${ink('#6b4fd0')}/><path d="M-9-14Q-22-20-22-32M10-14Q22-20 23-34" ${pen('#6b4fd0', 6)}/><path d="${ring(-22, -34, 4)}${ring(23, -36, 4)}" ${ink('#565070')}/><path d="M-15-30L-14-46L-5-39H6L15-46L16-30Q15-16 0-16Q-14-16-15-30Z" ${ink('#565070')}/><g transform="translate(0 -30)">${domino(GOLD)}</g><path d="${ring(-6, -30, 2.6)}${ring(6, -30, 2.6)}" ${ink('#ffffff')}/><path d="${ring(-6, -29.6, 1.5)}${ring(6, -29.6, 1.5)}" ${ink(NIGHT)}/><path d="M-4-22Q0-18 4-22" ${pen('#ffffff', 1.6)}/>`,
  // a rabbit with beads round its neck
  `<path d="M-13 36L-12 6Q-14-14-8-19H8Q14-14 12 6L13 36Z" ${ink('#e8508a')}/><path d="M-9-13Q-20-16-24-28M9-13Q20-16 24-30" ${pen('#e8508a', 6)}/><path d="${ring(-25, -31, 4)}${ring(25, -33, 4)}" ${ink('#f6efff')}/><path d="M-9-38Q-16-60-9-62Q-1-60-2-38ZM2-38Q1-62 10-63Q17-59 9-38Z" ${ink('#f6efff')}/><path d="M-7.500-41Q-11-55-8.500-57Q-5-55-4-41ZM4.500-41Q5-57 9-58Q11.500-55 7.500-41Z" ${ink('#f7b3c4')}/><path d="M-14-30Q-14-43 0-43Q14-43 14-30Q13-17 0-17Q-13-17-14-30Z" ${ink('#f6efff')}/><path d="${ring(-5.5, -31, 2.2)}${ring(5.5, -31, 2.2)}" ${ink(NIGHT)}/><path d="M-2-26H2L0-24Z" ${ink('#f58fa0')}/><path d="M-4-22Q0-18.500 4-22" ${pen(NIGHT, 1.4)}/><path d="${ring(-10, -14, 2.3)}${ring(-2, -9.6, 2.3)}${ring(6, -11, 2.3)}" ${ink(GOLD)}/><path d="${ring(-6.4, -11, 2.3)}${ring(2.4, -9.6, 2.3)}${ring(10, -14, 2.3)}" ${ink(GREEN)}/>`,
  // a bear in a jester's cap
  `<path d="M-14 36L-15 6Q-17-14-10-20H11Q17-14 15 6L14 36Z" ${ink(GREEN)}/><path d="M-11-13Q-24-16-26-30M11-13Q24-16 25-28" ${pen(GREEN, 7)}/><path d="${ring(-26, -33, 4.6)}${ring(25, -31, 4.6)}" ${ink('#8a5a3c')}/><path d="${ring(-12, -39, 5.4)}${ring(12, -39, 5.4)}" ${ink('#8a5a3c')}/><path d="M-16-30Q-16-45 0-45Q16-45 16-30Q15-16 0-16Q-15-16-16-30Z" ${ink('#8a5a3c')}/><ellipse cy="-24" rx="8" ry="6.500" ${ink('#e0b98f')}/><path d="${ring(-6.5, -32, 2.1)}${ring(6.5, -32, 2.1)}" ${ink(NIGHT)}/><path d="M-3-27.500H3L0-24.500ZM0-24.500V-22M-4-21Q0-18.500 4-21" style="fill:${NIGHT};stroke:${NIGHT};stroke-width:1.200;stroke-linecap:round"/><g transform="translate(0 -41) scale(.720)">${jesterCap}</g>`,
  // an owl with a crown of feathers
  `<path d="M-6 28V35M6 28V35" ${pen('#ff9a34', 3)}/><path d="M-9 31Q-16 22-15 6Q-18-24-12-36Q0-46 12-36Q18-24 15 6Q16 22 9 31Z" ${ink('#a87a52')}/><path d="M-14-20Q-28-24-30-38Q-18-38-12-26ZM14-20Q28-24 30-38Q18-38 12-26Z" ${ink('#8a5f3e')}/><path d="M-8 24Q-10-16 0-18Q10-16 8 24Z" ${ink('#f0dcbf')}/><path d="${ring(-6.5, -29, 7)}${ring(6.5, -29, 7)}" ${ink('#f6efe2')}/><path d="${ring(-6, -29, 3.4)}${ring(6, -29, 3.4)}" ${ink(NIGHT)}/><path d="${ring(-7, -30.4, 1.1)}${ring(5, -30.4, 1.1)}" ${ink('#ffffff')}/><path d="M-3-24H3L0-18.500Z" ${ink('#ff9a34')}/><g transform="translate(0 -36)"><g transform="rotate(-128) scale(.200)">${quill(100, 26, PURPLE)}</g><g transform="rotate(-90) scale(.240)">${quill(100, 24, GOLD)}</g><g transform="rotate(-52) scale(.200)">${quill(100, 26, GREEN)}</g></g>`,
  // a mouse with a coin
  `<path d="M-13 36L-12 6Q-14-14-8-19H8Q14-14 12 6L13 36Z" ${ink(GOLD)}/><path d="M-9-13Q-20-15-24-26M9-13Q20-17 22-32" ${pen(GOLD, 6)}/><path d="${ring(-25, -29, 4)}${ring(22.5, -35, 4)}" ${ink('#b7a7d6')}/><g transform="translate(23 -43) scale(.8)">${doubloon(GOLD)}</g><path d="${ring(-13, -42, 9)}${ring(13, -42, 9)}" ${ink('#9a89be')}/><path d="${ring(-13, -42, 5.6)}${ring(13, -42, 5.6)}" ${ink('#f7b3c4')}/><path d="M-14-29Q-14-42 0-42Q14-42 14-29Q12-17 0-16Q-12-17-14-29Z" ${ink('#b7a7d6')}/><path d="${ring(-5.5, -30, 2.4)}${ring(5.5, -30, 2.4)}" ${ink(NIGHT)}/><path d="${ring(-6.2, -30.8, 0.8)}${ring(4.8, -30.8, 0.8)}" ${ink('#ffffff')}/><path d="${ring(0, -24.5, 2.2)}" ${ink('#f58fa0')}/><path d="M-4-20.500Q0-17.500 4-20.500M-8-24l-8-1.500M-8-22l-8 1.500M8-24l8-1.500M8-22l8 1.500" ${pen('#5d4d80', 1.1)}/>`,
  // a puppy with its ears flying, in a mask
  `<path d="M-12 36L-13 6Q-15-14-9-19H9Q15-14 13 6L12 36Z" ${ink(PURPLE)}/><path d="M-10-13Q-22-18-24-32M10-13Q22-17 25-28" ${pen(PURPLE, 6)}/><path d="${ring(-24.5, -35, 4.2)}${ring(25.5, -31, 4.2)}" ${ink('#f3d3a4')}/><path d="M-14-30Q-14-44 0-44Q14-44 14-30Q13-16 0-16Q-13-16-14-30Z" ${ink('#f3d3a4')}/><path d="M-10-42Q-22-48-27-38Q-24-30-14-31ZM10-42Q22-48 27-38Q24-30 14-31Z" ${ink('#a8683a')}/><g transform="translate(0 -32)">${domino(GREEN)}</g><path d="${ring(-6, -32, 2.7)}${ring(6, -32, 2.7)}" ${ink('#ffffff')}/><path d="${ring(-6, -31.6, 1.6)}${ring(6, -31.6, 1.6)}" ${ink(NIGHT)}/><path d="M-3.500-26.500H3.500L0-23Z" ${ink(NIGHT)}/><path d="M-4-21.500Q0-19 4-21.500Q3-15 0-15Q-3-15-4-21.500Z" ${ink('#f0687e')}/>`,
];

/**
 * A house at the side of the screen, seen from the front: its outer edge at x = 0 and its wall `w` px
 * wide, with a gallery of wrought iron that reaches further. floors: the heights (y) that its
 * galleries stand at, the highest first; s: how high a storey is; foot: the street. It comes in
 * parts, as those who watch jump for joy behind their rails in a win: { walls, rails: [each gallery's
 * rail and its cloth, and the part of the screen it takes: left, top, right, bottom] }.
 */
function sideHouse(r, w, floors, s, foot, wall, shutters) {
  const rails = [];
  const top = floors[0] - s * 0.9;
  const out = w * 1.2; // (how far the galleries reach)
  const q = Math.max(1.3, w * 0.013);
  let h = `<path d="M-20 ${fx(top)}H${fx(w)}V${fx(foot)}H-20Z" ${ink(wall)}/><path d="M${fx(w * 0.94)} ${fx(top)}H${fx(w)}V${fx(foot)}H${fx(w * 0.94)}Z" ${ink('#ffffff', 0.1)}/>`;
  // its roof's edge
  h += `<path d="M-20 ${fx(top - s * 0.1)}H${fx(w * 1.14)}L${fx(w * 1.06)} ${fx(top + s * 0.02)}H-20Z" ${ink(mix(wall, '#12062b', 0.55))}/><path d="M-20 ${fx(top - s * 0.1)}H${fx(w * 1.14)}" ${pen(mix(wall, '#ffffff', 0.25), q * 1.3)}/>`;
  const under = foot - floors[floors.length - 1]; // (the ground floor)
  h += `<path d="${oval(w * 0.5, foot - under * 0.2, w * 0.62, under * 0.4)}" style="fill:url(#mardi-gras-halo)"/>${frenchWindow(w * 0.5, foot - s * 0.05, w * 0.42, under * 0.68, mix(shutters, '#12062b', 0.2))}<path d="M-20 ${fx(foot - s * 0.05)}H${fx(w * 1.03)}V${fx(foot)}H-20Z" ${ink(mix(wall, '#12062b', 0.45))}/><path d="M-20 ${fx(foot - s * 0.05)}H${fx(w * 1.03)}" ${pen(mix(wall, '#ffffff', 0.3), w * 0.012)}/><path d="${oval(w * 0.45, foot + s * 0.012, w * 0.72, s * 0.022)}" ${ink('#12062b', 0.45)}/>`;
  for (const [i, y] of floors.entries()) {
    const ceiling = y - s * 0.86;
    const rail = s * 0.25;
    // the light that falls out over the gallery, and its window
    h += `<path d="${oval(w * 0.5, y - s * 0.3, w * 0.62, s * 0.44)}" style="fill:url(#mardi-gras-halo)"/>${frenchWindow(w * 0.5, y, w * 0.36, s * 0.66, shutters)}`;
    // posts, and lace in the corners under the ceiling
    let posts = '';
    for (const x of [w * 0.06, out - q]) posts += `M${fx(x)} ${fx(y)}V${fx(ceiling)}`;
    h += `<path d="${posts}" ${pen(IRON, q * 1.9)}/>`;
    for (const [x, side] of [
      [w * 0.06, 1],
      [out - q, -1],
    ]) {
      // prettier-ignore
      const c = s * 0.17 * side;
      h += `<path d="M${fx(x)} ${fx(ceiling + s * 0.17)}Q${fx(x + c * 0.1)} ${fx(ceiling + s * 0.02)} ${fx(x + c)} ${fx(ceiling)}M${fx(x + c * 0.1)} ${fx(ceiling + s * 0.04)}a${fx(s * 0.03)} ${fx(s * 0.03)} 0 1 0 ${fx(s * 0.03)} ${fx(-s * 0.03)}" ${pen(IRON, q)}/>`;
    }
    h += `<path d="M-20 ${fx(ceiling)}H${fx(out)}" ${pen(IRON, q * 2.4)}/>`;
    if (i === 0 || floors.length < 3) h += fern(r, w * (i % 2 ? 0.2 : 0.86), ceiling, s * 0.17);
    // the rail, and its cloth
    rails.push([
      `${lace(-w * 0.1, out, y - rail, y, 7, q)}${swags(-w * 0.1, out, y - rail * 0.98, 4, rail * 0.36, i)}<path d="M-20 ${fx(y - rail)}H${fx(out + q)}" ${pen(mix(IRON, '#ffffff', 0.32), q * 1.5)}/>`,
      [0, y - rail - q * 2, out + q * 2, y + q * 2],
    ]);
    // the floor of the gallery, and the brackets that hold it up
    h += `<path d="M-20 ${fx(y)}H${fx(out + q * 2)}V${fx(y + s * 0.045)}H-20Z" ${ink(mix(wall, '#12062b', 0.6))}/><path d="M-20 ${fx(y)}H${fx(out + q * 2)}" ${pen(mix(wall, '#ffffff', 0.22), q)}/><path d="M${fx(w)} ${fx(y + s * 0.2)}Q${fx(w * 1.02)} ${fx(y + s * 0.07)} ${fx(out * 0.98)} ${fx(y + s * 0.045)}" ${pen(IRON, q * 1.6)}/>`;
  }
  return { walls: h, rails };
}

/**
 * A house across the street, its foot's middle at (x, y) and w px wide: doors with round tops below,
 * a gallery, and windows above, all lit. kind: 0 a hipped roof with a dormer, 1 a stepped front.
 */
function farHouse(x, y, w, kind, wall) {
  const [l, floor] = [x - w / 2, w * 0.5];
  const top = y - floor * 2;
  const dark = mix(wall, '#12062b', 0.5);
  let h = '';
  if (kind)
    h += `<path d="M${fx(l)} ${fx(top + 1)}V${fx(top - w * 0.1)}H${fx(l + w * 0.2)}V${fx(top - w * 0.2)}H${fx(l + w * 0.36)}V${fx(top - w * 0.29)}H${fx(l + w * 0.64)}V${fx(top - w * 0.2)}H${fx(l + w * 0.8)}V${fx(top - w * 0.1)}H${fx(l + w)}V${fx(top + 1)}Z" ${ink(wall)}/><path d="${ring(x, top - w * 0.13, w * 0.06)}" ${ink(LIT)}/>`;
  else
    h += `<path d="M${fx(l - w * 0.04)} ${fx(top + 1)}L${fx(l + w * 0.16)} ${fx(top - w * 0.3)}H${fx(l + w * 0.84)}L${fx(l + w * 1.04)} ${fx(top + 1)}Z" ${ink(dark)}/><path d="M${fx(l + w * 0.74)} ${fx(top - w * 0.2)}v${fx(-w * 0.24)}h${fx(w * 0.1)}v${fx(w * 0.24)}Z" ${ink(dark)}/><path d="M${fx(x - w * 0.13)} ${fx(top - w * 0.02)}v${fx(-w * 0.17)}L${fx(x)} ${fx(top - w * 0.29)}L${fx(x + w * 0.13)} ${fx(top - w * 0.19)}v${fx(w * 0.17)}Z" ${ink(wall)}/><path d="M${fx(x - w * 0.055)} ${fx(top - w * 0.04)}v${fx(-w * 0.12)}h${fx(w * 0.11)}v${fx(w * 0.12)}Z" ${ink(LIT)}/>`;
  h += `<path d="M${fx(l)} ${fx(y)}V${fx(top)}h${fx(w)}V${fx(y)}Z" ${ink(wall)}/><path d="M${fx(l + w * 0.8)} ${fx(y)}V${fx(top)}h${fx(w * 0.2)}V${fx(y)}Z" ${ink(dark, 0.4)}/><path d="M${fx(l - w * 0.03)} ${fx(top)}h${fx(w * 1.06)}" ${pen(mix(wall, '#ffffff', 0.25), w * 0.025)}/>`;
  let glass = '';
  for (const u of [0.2, 0.5, 0.8]) {
    const [cx, a] = [l + w * u, w * 0.075];
    glass += `M${fx(cx - a)} ${fx(y)}v${fx(-floor * 0.52)}a${fx(a)} ${fx(a)} 0 0 1 ${fx(a * 2)} 0v${fx(floor * 0.52)}ZM${fx(cx - a * 0.85)} ${fx(y - floor * 1.02)}v${fx(-floor * 0.66)}h${fx(a * 1.7)}v${fx(floor * 0.66)}Z`;
  }
  h += `<path d="${glass}" ${ink(LIT)}/><path d="M${fx(l + w * 0.2)} ${fx(y)}v${fx(-floor * 0.62)}M${fx(x)} ${fx(y)}v${fx(-floor * 0.62)}M${fx(l + w * 0.8)} ${fx(y)}v${fx(-floor * 0.62)}M${fx(l + w * 0.12)} ${fx(y - floor * 1.42)}h${fx(w * 0.76)}" ${pen(dark, w * 0.014)}/>`;
  const q = Math.max(0.9, w * 0.011);
  h +=
    lace(l - w * 0.05, l + w * 1.05, y - floor * 1.24, y - floor * 0.98, 9, q) +
    swags(l - w * 0.05, l + w * 1.05, y - floor * 1.23, 5, w * 0.045, kind);
  return `${h}<path d="M${fx(l - w * 0.05)} ${fx(y - floor * 0.98)}h${fx(w * 1.1)}v${fx(w * 0.03)}h${fx(-w * 1.1)}Z" ${ink(dark)}/><path d="M${fx(l - w * 0.03)} ${fx(y)}V${fx(y - floor * 0.96)}M${fx(l + w * 0.35)} ${fx(y)}V${fx(y - floor * 0.96)}M${fx(l + w * 0.65)} ${fx(y)}V${fx(y - floor * 0.96)}M${fx(l + w * 1.03)} ${fx(y)}V${fx(y - floor * 0.96)}" ${pen(IRON, q * 1.8)}/>`;
}

/** Leaves of the live oak in a clump about (x, y), `q` px across: dark ones behind, brighter ones in front. */
function leaves(r, x, y, q) {
  const lots = ['', '', ''];
  for (let i = 0; i < 34; i++) {
    const [a, d] = [r() * 360, q * 0.5 * Math.sqrt(r())];
    const [cx, cy] = go(x, y, a, d);
    lots[i < 14 ? 0 : i < 27 ? 1 : 2] += oval(cx, cy * 1 - (cy - y) * 0.35, q * 0.105, q * 0.045, r() * 180);
  }
  return `<path d="${oval(x, y, q * 0.46, q * 0.26)}" ${ink('#12382f')}/><path d="${lots[0]}" ${ink('#174a38')}/><path d="${lots[1]}" ${ink('#22694a')}/><path d="${lots[2]}" ${ink('#378f5f')}/>`;
}

/** A string of beads hung over a branch at (0, 0), `long` px down and `w` px across, its beads `q` in size; c: their colour, as for `strung`. */
const necklace = (w, long, q, c) =>
  strung(
    `M${fx(-w / 2)} 0C${fx(-w * 0.68)} ${fx(long * 1.32)} ${fx(w * 0.68)} ${fx(long * 1.32)} ${fx(w / 2)} 0`,
    q,
    c
  );

/** A palm tree, dark against the sky: its foot at (x, y), h px high, leaning `lean` px to the side. */
function palm(x, y, h, lean, c) {
  const [tx, ty] = [x + lean, y - h];
  let d = '';
  for (const a of [-172, -146, -118, -84, -52, -24, 4]) {
    const long = h * (a > -130 && a < -40 ? 0.26 : 0.34);
    const [vx, vy] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
    const [ex, ey] = [tx + vx * long, ty + vy * long * 0.75 + long * 0.34];
    const [mx, my] = [tx + vx * long * 0.55, ty + vy * long * 0.8 - long * 0.12];
    d += `M${fx(tx)} ${fx(ty)}Q${fx(mx)} ${fx(my - long * 0.1)} ${fx(ex)} ${fx(ey)}Q${fx(mx)} ${fx(my + long * 0.16)} ${fx(tx)} ${fx(ty)}Z`;
  }
  return `<path d="M${fx(x - h * 0.03)} ${fx(y)}Q${fx(x + lean * 0.25)} ${fx(y - h * 0.5)} ${fx(tx - h * 0.014)} ${fx(ty)}h${fx(h * 0.028)}Q${fx(x + lean * 0.4)} ${fx(y - h * 0.5)} ${fx(x + h * 0.03)} ${fx(y)}Z" ${ink(c)}/><path d="${d}" ${ink(c)}/>`;
}

/** A gas lantern on its post, its foot at (x, y), h px high, lit. */
const lantern = (x, y, h) =>
  `<circle cx="${fx(x)}" cy="${fx(y - h * 0.87)}" r="${fx(h * 0.5)}" style="fill:url(#mardi-gras-halo)"/><path d="M${fx(x)} ${fx(y)}V${fx(y - h * 0.76)}M${fx(x - h * 0.05)} ${fx(y - h * 0.7)}h${fx(h * 0.1)}" ${pen(IRON, h * 0.04)}/><path d="M${fx(x - h * 0.07)} ${fx(y)}h${fx(h * 0.14)}l${fx(-h * 0.04)} ${fx(-h * 0.1)}h${fx(-h * 0.06)}Z" ${ink(IRON)}/><path d="M${fx(x - h * 0.05)} ${fx(y - h * 0.77)}h${fx(h * 0.1)}l${fx(h * 0.035)} ${fx(-h * 0.15)}h${fx(-h * 0.17)}Z" style="fill:#ffe9a8;stroke:${IRON};stroke-width:${fx(h * 0.018)}"/><path d="M${fx(x - h * 0.1)} ${fx(y - h * 0.92)}h${fx(h * 0.2)}L${fx(x)} ${fx(y - h * 1.02)}Z" ${ink(IRON)}/>`;

/**
 * The ears and paws of those in front of us, along the foot of the screen, W px wide; q: how high. Dark,
 * as the light is behind them. In two lots (every other one), which take turns to jump in a win.
 */
function crowd(r, W, H, q) {
  const ears = [
    // a cat, a rabbit, a bear, a mouse, a dog, a pair of paws in the air (each about (0, 0), 1 high)
    'M-.62 0Q-.7-.5-.5-1L-.2-.68Q0-.74.2-.68L.5-1Q.7-.5.62 0Z',
    'M-.5 0Q-.56-.36-.32-.5Q-.56-1.300-.24-1.320Q.02-1.250-.06-.56H.06Q0-1.250.26-1.320Q.56-1.300.32-.5Q.56-.36.5 0Z',
    'M-.66 0Q-.68-.4-.54-.56A.2 .2 0 1 1-.28-.74Q0-.86.28-.74A.2 .2 0 1 1 .54-.56Q.68-.4.66 0Z',
    'M-.5 0Q-.5-.3-.42-.42A.3 .3 0 1 1-.1-.62H.1A.3 .3 0 1 1 .42-.42Q.5-.3.5 0Z',
    'M-.6 0Q-.6-.6-.36-.74Q-.84-.9-.86-.4Q-.7-.3-.56-.36M.6 0Q.6-.6.36-.74Q.84-.9.86-.4Q.7-.3.56-.36M-.6 0Q-.6-.8 0-.82Q.6-.8.6 0Z',
    'M-.58 0L-.54-.9A.15 .15 0 1 1-.28-.9L-.26 0ZM.26 0L.3-1.100A.15 .15 0 1 1 .56-1.100L.58 0Z',
  ];
  const lots = ['', ''];
  let x = -q * 0.2;
  let last = -1;
  for (let i = 0; x < W + q; i++) {
    let n = Math.floor(r() * 6);
    if (n === last) n = (n + 1) % 6;
    last = n;
    lots[i % 2] +=
      `<path transform="translate(${fx(x)} ${fx(H + 2)}) rotate(${fx(between(r, -7, 7))}) scale(${fx(q * between(r, 0.86, 1.1))})" d="${ears[n]}"/>`;
    x += q * between(r, 1.25, 1.75);
  }
  // (what's under them shows when they're up in the air)
  return lots.map((lot) => `<g ${ink('#170a33')}>${lot}<path d="M0 ${fx(H)}H${fx(W)}V${fx(H + q)}H0Z"/></g>`);
}

/** What it's painted with: a lamp's light behind a window, the light round one, light on the street, and a beam of light into the sky in each colour. */
const PAINT = () =>
  lin('mardi-gras-lamp', [
    [0, '#ffb648'],
    [0.5, '#ffd873'],
    [1, '#ffe9a8'],
  ]) +
  rad('mardi-gras-halo', [
    [0, '#ffcf6a', 0.6],
    [0.5, '#ffb65a', 0.24],
    [1, '#ffb65a', 0],
  ]) +
  rad('mardi-gras-pool', [
    [0, '#ffd9a0', 0.55],
    [0.5, '#ff9fc0', 0.2],
    [1, '#ff9fc0', 0],
  ]) +
  lin('mardi-gras-street', [
    [0, '#8a4590'],
    [0.3, '#5a2a78'],
    [1, '#2c1250'],
  ]) +
  rad('mardi-gras-bulb', [
    [0, '#fff6d8'],
    [0.32, '#ffe28a'],
    [0.4, '#ffc531', 0.55],
    [1, '#ffc531', 0],
  ]) +
  // (each of the three: its beam, which fades at both ends)
  TRIO.map((c, i) =>
    lin(`mardi-gras-beam${i}`, [
      [0, mix(c, '#ffffff', i === 2 ? 0.6 : 0.3), 0],
      [0.82, mix(c, '#ffffff', i === 2 ? 0.6 : 0.3), 0.8],
      [1, mix(c, '#ffffff', i === 2 ? 0.6 : 0.3), 0],
    ])
  ).join('');

/** A place that things turn about, (x, y) px from the corner of what it's in: an element with no size, and `inside` in it. */
const joint = (cls, x, y, inside, vars = {}) =>
  el(`mardi-gras-piece${cls && ` ${cls}`}`, { left: `${fx(x)}px`, top: `${fx(y)}px`, ...vars }, inside);

/**
 * A picture that turns about a point: `inner` is drawn about (0, 0), which goes at (x, y) in px, at q px
 * to each of its units; [l, u, r, d]: how far it reaches from there (left, up, right, down, in its
 * units).
 */
const piece = (cls, x, y, q, [l, u, r, d], inner, vars = {}) =>
  sprite(
    `mardi-gras-piece${cls && ` ${cls}`}`,
    x - l * q,
    y - u * q,
    (l + r) * q,
    (u + d) * q,
    `${-l} ${-u} ${l + r} ${u + d}`,
    inner,
    { 'transform-origin': `${fx(l * q)}px ${fx(u * q)}px`, ...vars }
  );

/** A beam of light into the sky from (0, 0), 100 long and soft at its edges, in the colour i of the three. */
const beam = (i) =>
  [11, 8, 5]
    .map(
      (k) =>
        `<path d="M${fx(-k * 0.15)} 0L${-k} -100H${k}L${fx(k * 0.15)} 0Z" style="fill:url(#mardi-gras-beam${i})"/>`
    )
    .join('');

/** Where the float's parts are, in its own units: the middle of the king, the turning points of his head, his neck and his two wings, and where his two riders stand. */
const AT = {
  king: [-10, -200],
  head: [-32, -292],
  neck: [-36, -206],
  near: [8, -188],
  far: [-20, -194],
  duck: [-146, -84],
  fox: [148, -84],
};

/**
 * The king himself, the middle of him at (x, y), at q px to each of his units. Every part that moves is
 * a picture of its own: in a win he flies (mardi-gras-king), beating his wings (mardi-gras-flap), and shakes the beads
 * out of his bill (mardi-gras-toss turns his head, mardi-gras-gape opens the bill); the rest of the time he only nods.
 */
function theKing(x, y, q, vars) {
  /** A place on him, in px from his middle. */
  const on = ([u, v]) => [(u - AT.king[0]) * q, (v - AT.king[1]) * q];
  const still = `${FEET}<g transform="translate(0 -2)">${pelicanBody()}</g><g transform="translate(${AT.neck.join(' ')})">${NECK}</g>${put(ruff(), ...AT.neck, 1)}`;
  const jaw = [-14 * q, -4 * q];
  const head =
    piece('mardi-gras-pouch', ...jaw, q, [151, 18, 13, 106], pouch()) +
    joint('mardi-gras-gape', ...jaw, piece('mardi-gras-bill', 0, 0, q, [160, 26, 12, 44], upperBill())) +
    piece('', 0, 0, q, [34, 43, 58, 22], pelicanHead()) +
    piece('mardi-gras-crown', 6 * q, -37 * q, q, [36, 55, 48, 14], `<g transform="rotate(12)">${CROWN}</g>`);
  return joint(
    'mardi-gras-king',
    x,
    y,
    joint(
      'mardi-gras-bob',
      0,
      0,
      piece(
        'mardi-gras-flap mardi-gras-far',
        ...on(AT.far),
        q,
        [51, 213, 153, 29],
        `<g transform="rotate(-20)">${openWing(0.3)}</g>`
      ) +
        piece(
          '',
          0,
          0,
          q,
          [91, 102, 175, 149],
          `<g transform="translate(${-AT.king[0]} ${-AT.king[1]})">${still}</g>`
        ) +
        joint('mardi-gras-toss', ...on(AT.head), joint('mardi-gras-head', 0, 0, head)) +
        piece('mardi-gras-wing', ...on(AT.near), q, [30, 32, 154, 101], foldedWing()) +
        piece('mardi-gras-flap', ...on(AT.near), q, [24, 212, 166, 56], openWing())
    ),
    vars
  );
}

/** The float with the king on it, the middle of its foot at (x, y), at q px to each of its units. flight: where he goes in a win (what mardi-gras-king reads). */
function theFloat(r, x, y, q, flight) {
  /** A place on the float, in px on the screen. */
  const at = ([u, v]) => [x + u * q, y + v * q];
  let h =
    stays(piece('', x, y, q, [138, 132, 138, -76], `<g transform="translate(0 -88)">${nest(r)}</g>`)) +
    theKing(...at(AT.king), q, flight) +
    piece('', x, y, q, [229, 181, 237, 12], deck());
  h += piece('mardi-gras-rider', ...at(AT.duck), q * 0.95, [36, 92, 35, 2], duckling(), { '--delay': '0s' });
  h += piece('mardi-gras-rider', ...at(AT.fox), q * 0.95, [36, 70, 42, 2], fox(), { '--delay': '-.8s' });
  // the light of its bulbs, every other one by turns
  for (const k of [0, 1]) {
    const lit = FLOAT_BULBS.filter((_, i) => i % 2 === k).map(([u, v]) => `<circle cx="${fx(u)}" cy="${fx(v)}" r="11" style="fill:url(#mardi-gras-bulb)"/>`); // prettier-ignore
    h += piece('mardi-gras-bulbs', x, y, q, [176, 102, 176, -7], lit.join(''), {
      '--delay': `${-k * 0.75}s`,
    });
  }
  return h;
}

/** The band on the march, its feet at the height y and q px to each of its units. It crosses the screen from right to left, all in step. */
function onTheMarch(W, y, q) {
  const gap = 12;
  let long = -gap; // (how far they reach, one behind the other)
  const spots = [];
  for (const { left, right } of BAND) {
    spots.push(long + gap + left);
    long += gap + left + right;
  }
  /** All of them as one picture, `up` high: what `draw` gives for each. */
  const row = (cls, up, draw, vars) => {
    let inner = '';
    for (let i = 0; i < BAND.length; i++)
      inner += `<g transform="translate(${fx(spots[i])} 0)">${draw(i)}</g>`;
    return sprite(cls, 0, -up * q, long * q, (up + 3) * q, `0 ${-up} ${fx(long)} ${up + 3}`, inner, vars);
  };
  // their legs are two pictures that take turns, and every other one of them goes up as the rest come down
  const inner =
    row('mardi-gras-step', 53, (i) => standing(i, i % 2), { '--delay': '0s' }) +
    row('mardi-gras-step', 53, (i) => standing(i, 1 - (i % 2)), { '--delay': '-.5s' }) +
    row('mardi-gras-sway', 163, (i) => (i % 2 ? '' : bandsman(i)), { '--delay': '0s' }) +
    row('mardi-gras-sway', 163, (i) => (i % 2 ? bandsman(i) : ''), { '--delay': '-.5s' });
  const far = W + long * q;
  const secs = far / (q * 46);
  const vars = {
    left: '0',
    top: `${fx(y)}px`,
    width: `${fx(long * q)}px`,
    height: '0',
    '--from': `${fx(W)}px`,
    '--to': `${fx(-long * q)}px`,
    '--rest': `${fx(Math.max(-long * q * 0.02, (W - long * q) * 0.42))}px`,
    '--d': `${fx(secs)}s`,
    '--delay': `${fx(-secs * (W / far) * 0.97)}s`,
  };
  return el('mardi-gras-march', vars, inner);
}

/** A drawing turned over, left to right, as the right side of the street is: what was at x = 0 is at `by` then. */
const turned = (inner, by = 0) => `<g transform="translate(${fx(by)} 0) scale(-1 1)">${inner}</g>`;

// Who watches from each gallery, on the left side of the street and on the right: [which of WATCHERS, how
// far along it (as a part of the wall's width)] each.
const WATCHING = [
  [
    [
      [0, 0.27],
      [1, 0.9],
    ],
    [[4, 0.62]],
  ],
  [
    [
      [2, 0.3],
      [3, 0.92],
    ],
    [[5, 0.62]],
  ],
];

/** Those who watch from the galleries, and the rails in front of them. The sizes are as for sideHouse; rails: the ones it gave, for the left side and the right. */
function onTheGalleries(W, w, s, floors, rails) {
  let h = '';
  for (const k of [0, 1])
    for (let i = 0; i < floors.length; i++)
      for (const [n, u] of WATCHING[k][i]) {
        const [x, y] = [k ? W - w * u : w * u, floors[i] - s * 0.18];
        const who = k ? turned(WATCHERS[n]) : WATCHERS[n];
        h += piece('mardi-gras-watcher', x, y, s * 0.0051, [32, 68, 32, 37], who, {
          '--delay': `${fx(((n * 3) % 4) * 0.125)}s`,
        });
      }
  for (const k of [0, 1])
    for (const [inner, [x0, y0, x1, y1]] of rails[k]) {
      const x = k ? W - x1 : x0;
      const box = `${fx(x)} ${fx(y0)} ${fx(x1 - x0)} ${fx(y1 - y0)}`;
      h += sprite('mardi-gras-piece', x, y0, x1 - x0, y1 - y0, box, k ? turned(inner, W) : inner);
    }
  return h;
}

/** Paper falling: a few bits at a time, in the three colours, turning as they come down over a place W x H px. */
function paperFall(r, W, H, M) {
  let h = '';
  const lots = Math.round(Math.min(12, Math.max(7, (W * H) / 60000)));
  for (let i = 0; i < lots; i++) {
    const s = M * 0.13 + 18;
    const bits = ['', '', ''];
    for (let k = 0; k < 6; k++) {
      const [x, y, a, b] = [r() * 86 + 7, r() * 86 + 7, between(r, 2.2, 3.6), between(r, 1.4, 2.4)];
      const t = r() * Math.PI;
      const [c, d] = [Math.cos(t), Math.sin(t)];
      bits[k % 3] +=
        `M${fx(x - a * c + b * d)} ${fx(y - a * d - b * c)}L${fx(x + a * c + b * d)} ${fx(y + a * d - b * c)}L${fx(x + a * c - b * d)} ${fx(y + a * d + b * c)}L${fx(x - a * c - b * d)} ${fx(y - a * d + b * c)}Z`;
    }
    h += sprite(
      'mardi-gras-paper',
      ((i + between(r, 0.1, 0.9)) / lots) * W - s / 2,
      0,
      s,
      s,
      '0 0 100 100',
      bits.map((d, c) => `<path d="${d}" ${ink(mix(TRIO[c], '#ffffff', 0.18))}/>`).join(''),
      {
        '--from': `${fx(-s)}px`,
        '--to': `${fx(H)}px`,
        '--drift': `${fx(between(r, -50, 50))}px`,
        '--turn': deg(between(r, -300, 300)),
        '--rest': fx(((i * 0.618) % 1) * 0.86),
        '--d': `${fx(between(r, 12, 19))}s`,
        '--delay': `${fx(-r() * 19)}s`,
      }
    );
  }
  return h;
}

/**
 * The live oak overhead, right across W px: its bough (`bough` px thick), its leaves, and the beads that
 * caught in it in other years, swinging a little. M: the shorter side of the place it's in, H px high.
 */
function liveOak(r, W, H, M, wide, bough) {
  let oak = `<path d="M${fx(W + 10)} ${fx(-bough * 0.6)}Q${fx(W * 0.72)} ${fx(bough * 1.1)} ${fx(W * 0.44)} ${fx(bough * 0.62)}Q${fx(W * 0.2)} ${fx(bough * 0.2)} -10 ${fx(bough * 0.9)}L-10 ${fx(bough * 0.5)}Q${fx(W * 0.2)} ${fx(-bough * 0.4)} ${fx(W * 0.44)} ${fx(bough * 0.12)}Q${fx(W * 0.72)} ${fx(bough * 0.3)} ${fx(W + 10)} ${fx(-bough * 1.9)}Z" ${ink('#2a1a3e')}/>`;
  const clumps = wide ? 13 : 7;
  for (let i = 0; i < clumps; i++) {
    const x = (W * (i + between(r, 0.2, 0.8))) / clumps;
    oak += leaves(r, x, bough * between(r, -0.35, 0.75), M * (wide ? 0.13 : 0.2) * between(r, 0.85, 1.15));
  }
  const n = wide ? 12 : 8;
  let beads = '';
  for (let i = 0; i < n; i++) {
    const u = (i + between(r, 0.25, 0.75)) / n;
    // (short ones in the middle, where the game's name is)
    const long =
      H *
      between(r, wide ? 0.08 : 0.05, wide ? 0.17 : 0.105) *
      (Math.abs(u - 0.5) < (wide ? 0.09 : 0.2) ? 0.55 : 1);
    const size = Math.max(2.3, M * (wide ? 0.0062 : 0.0072));
    const w = size * between(r, 6, 9);
    beads += piece('mardi-gras-hang', W * u, bough * 0.55, 1, [w * 0.8, size + 1, w * 0.8, long + size * 2], necklace(w, long, size, i % 4 === 3 ? 3 : i % 3), { '--d': `${fx(between(r, 4.2, 6.4))}s`, '--delay': `${fx(-r() * 6)}s` }); // prettier-ignore
  }
  return beads + strip(W, H, oak, 0, bough + M * 0.12);
}

/** Strings of beads as they fly through the air: the loop each makes, some 90 across, about (0, 0), and the gap between its beads (its length, divided by a number that all three colours go into). */
const LOOPS = [
  ['M0-44C32-44 34-8 28 14C22 44-22 44-28 14C-34-8-32-44 0-44Z', 9.556],
  ['M-38-12C-36-46 8-42 26-26C52-4 38 36 14 36C-6 38-2 14-18 12C-34 10-40 4-38-12Z', 10.006],
  ['M-30-34C-8-52 10-24 28-30C50-34 44 6 28 22C10 42-6 22-24 32C-46 40-48-16-30-34Z', 9.705],
];

/** What the coins he throws are made of: brighter than the three colours, to be seen as they spin. */
const METALS = [GOLD, '#46cf86', '#ab74f5'];

/** Music in the air: a quaver, and two of them joined, about (0, 0) and some 34 high. */
const NOTES = [
  `<ellipse cx="-5" cy="14" rx="7.500" ry="5.600" transform="rotate(-20 -5 14)"/><path d="M-1 14V-18H2Q4-9 11-5Q16 0 11 9Q11-1 3-5V14Z"/>`,
  `<ellipse cx="-13" cy="15" rx="7" ry="5.200" transform="rotate(-20 -13 15)"/><ellipse cx="11" cy="10" rx="7" ry="5.200" transform="rotate(-20 11 10)"/><path d="M-9.500 14V-12L18-18V10H14.500V-8L-6-4V14Z"/>`,
];

/** Bits of paper thrown out from (x, y), as one picture that grows: they reach `far` px. */
function paperBurst(r, x, y, far, t) {
  const bits = ['', '', ''];
  for (let i = 0; i < 42; i++) {
    const [u, v] = go(0, 0, r() * 360, 10 + 37 * Math.sqrt(r()));
    const [a, b, turn] = [between(r, 1.3, 2.2), between(r, 0.7, 1.2), r() * Math.PI];
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    bits[i % 3] +=
      `M${fx(u - a * c + b * s)} ${fx(v - a * s - b * c)}L${fx(u + a * c + b * s)} ${fx(v + a * s - b * c)}L${fx(u + a * c - b * s)} ${fx(v + a * s + b * c)}L${fx(u - a * c - b * s)} ${fx(v - a * s + b * c)}Z`;
  }
  const inner = bits.map((d, c) => `<path d="${d}" ${ink(mix(TRIO[c], '#ffffff', 0.2))}/>`).join('');
  return piece('mardi-gras-burst', x, y, far / 50, [50, 50, 50, 50], inner, { '--t': `${fx(t)}s` });
}

/** A note out of a horn at (x, y), at q px to each of its units: it floats up and away. n: which note, and in which colour; t: when. */
const note = (r, x, y, q, n, t) =>
  piece(
    'mardi-gras-note',
    x,
    y,
    q * between(r, 0.85, 1.1),
    [22, 20, 20, 23],
    `<g ${ink(['#ffe28a', '#74f0ab', '#dcbcff'][n % 3])}>${NOTES[n % 2]}</g>`,
    {
      '--t': `${fx(t)}s`,
      '--dx': `${fx(q * between(r, -34, 6))}px`,
      '--up': `${fx(-q * between(r, 70, 104))}px`,
      '--turn': deg(between(r, -16, 16)),
    }
  );

/** Where a horn's music comes out, from its player's feet: the trumpet's, the trombone's and the sousaphone's (which of BAND: [x, y]). */
const BELLS = { 1: [-82, -62], 2: [-70, -74], 3: [6, -128] };

/**
 * The band striking up, their feet at the height y and q px to each of their units: as many of them as
 * there's room for in `room` px from the left, hopping by turns, with notes coming out of the horns.
 */
function strikingUp(r, room, y, q) {
  let left = room / q;
  const here = [];
  for (const i of [3, 2, 1, 4, 0, 5, 6]) {
    const need = BAND[i].left + BAND[i].right;
    if (need > left) break;
    left -= need;
    here.push(i);
  }
  here.sort((a, b) => a - b);
  const gap = left / (here.length + 1);
  let [x, band, music] = [0, '', ''];
  for (const [n, i] of here.entries()) {
    const { left: l, right, high } = BAND[i];
    x += gap + l;
    band += piece('mardi-gras-jam', x * q, y, q, [l + 2, high + 1, right + 2, 3], standing(i, n % 2) + bandsman(i), { '--delay': `${fx((n % 2) * -0.25)}s` }); // prettier-ignore
    for (let k = 0; BELLS[i] && k < 3; k++)
      music += note(
        r,
        (x + BELLS[i][0]) * q,
        y + BELLS[i][1] * q,
        q,
        i + k,
        0.375 + k * 0.875 + (n % 3) * 0.25
      );
    x += right;
  }
  return band + music;
}

/**
 * What the king shakes out of his bill at (mx, my): strings of beads and coins, a lot at a time. They
 * come down all over a place W x H px. M: its shorter side.
 */
function beadRain(r, W, H, M, mx, my) {
  let rain = '';
  const [each, times] = [7, 4];
  for (let i = 0; i < each * times; i++) {
    const lot = Math.floor(i / each);
    const coin = i % each > each - 3;
    const x = (((i * 0.618 + 0.21) % 1) * 1.04 - 0.02) * W;
    // (what goes to the right passes under him, or it would hide his face)
    const rise = x > mx ? between(r, 0.08, 0.18) : -between(r, 0.02, 0.1);
    const size = M * (coin ? between(r, 0.05, 0.068) : between(r, 0.13, 0.215));
    const t = 0.75 + lot * 0.5 + (i % each) * 0.0625;
    const vars = {
      '--dx': `${fx(x - mx)}px`,
      '--up': `${fx(M * rise)}px`,
      '--dy': `${fx(H + size - my)}px`,
      '--turn': deg((i % 2 ? -1 : 1) * between(r, 160, 420)),
      '--t': `${fx(t)}s`,
      '--d': `${fx(Math.min(between(r, 1.3, 1.7), 4 - t))}s`, // (down before the win is over)
    };
    rain += coin
      ? piece(
          'mardi-gras-coin',
          mx,
          my,
          size / 21,
          [10.5, 10.5, 10.5, 10.5],
          doubloon(METALS[(i + lot) % 3]),
          vars
        )
      : piece(
          'mardi-gras-loop',
          mx,
          my,
          size / 100,
          [49, 50, 50, 44],
          strung(LOOPS[i % 3][0], LOOPS[i % 3][1] * 0.485, (i + lot) % 4, LOOPS[i % 3][1]),
          vars
        );
  }
  return rain;
}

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
 * An ellipse as path data (its middle, its radii, and how far it's turned, in
 * degrees). Many of one colour can then be a single <path>, which a phone
 * shows much sooner than hundreds of little elements.
 */
function oval(cx, cy, rx, ry, turn = 0) {
  const x = rx * Math.cos((turn * Math.PI) / 180);
  const y = rx * Math.sin((turn * Math.PI) / 180);
  const arc = `A${fx(rx)} ${fx(ry)} ${fx(turn)} 1 1 `;
  return `M${fx(cx - x)} ${fx(cy - y)}${arc}${fx(cx + x)} ${fx(cy + y)}${arc}${fx(cx - x)} ${fx(cy - y)}Z`;
}
/**
 * A <div> of a scene, as HTML (mardi-gras.css places it absolutely). `cls`: its classes;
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
const between = (r, a, b) => a + r() * (b - a);
/** An angle for CSS: 12.345 -> "12.35deg". */
const deg = (d) => `${fx(d)}deg`;
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'mardi-gras-full') =>
  `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
/** SVG drawn in its own units, put at (x, y) and scaled by s (sx, sy to stretch or flip). */
const put = (inner, x, y, sx, sy = sx) =>
  `<g transform="translate(${fx(x)} ${fx(y)}) scale(${+sx.toFixed(4)} ${+sy.toFixed(4)})">${inner}</g>`;
/** A small picture as its own element: its top left at (x, y), w wide and h tall, the SVG in a `box` viewBox. */
const sprite = (cls, x, y, w, h, box, inner, vars = {}) =>
  el(
    cls,
    { left: `${fx(x)}px`, top: `${fx(y)}px`, width: `${fx(w)}px`, height: `${fx(h)}px`, ...vars },
    `<svg viewBox="${box}" style="width:100%;height:100%">${inner}</svg>`
  );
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
/** A round colour gradient for <defs>: its middle at (cx, cy) and its reach r, in parts of the shape. */
const rad = (id, stops, cx = 0.5, cy = 0.5, r = 0.5) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${gradientStops(stops)}</radialGradient>`;
/** The stops of a gradient: [offset, colour, opacity] each. */
const gradientStops = (stops) =>
  stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`)
    .join('');
/** An SVG that shows nothing itself: it holds the gradients (and clip paths) a design's other pictures use. */
const defs = (inner) => `<svg style="position:absolute;width:0;height:0"><defs>${inner}</defs></svg>`;
/** A circle as path commands, so many can share one <path>. */
function ring(x, y, q) {
  return `M${fx(x - q)} ${fx(y)}a${fx(q)} ${fx(q)} 0 1 1 ${fx(q * 2)} 0a${fx(q)} ${fx(q)} 0 1 1 ${fx(-q * 2)} 0`;
}
/** An SVG in the scene's own pixels, but only its part from `top` down to `bottom`: the phone needn't keep a picture of the rest. */
const strip = (W, H, inner, top, bottom = H) => {
  const y = Math.max(0, Math.floor(top));
  const h = Math.ceil(bottom) - y;
  return `<svg style="position:absolute;left:0;top:${y}px;width:100%;height:${h}px" viewBox="0 ${y} ${fx(W)} ${h}" preserveAspectRatio="none">${inner}</svg>`;
};
/**
 * A still part of a scene (one element, such as `strip` and `screen` give), in a layer of its own from the
 * start: for the first one after a place where a win puts its pieces. Otherwise it shares a layer with what's under it, until those pieces
 * come between them: then it gets a new one, and a phone may show a frame before it has painted that, with
 * the part gone.
 */
const stays = (part) =>
  part.replace(
    /^<(\w+)(?: class="([^"]*)")?/,
    (_, tag, cls) => `<${tag} class="${cls ? `${cls} ` : ''}mardi-gras-stays"`
  );
/** A part of the scene that moves or fades: an SVG in the scene's own pixels, no bigger than from `top` down to `bottom`. */
function band(W, H, cls, vars, inner, top, bottom = H) {
  const y = Math.max(0, Math.floor(top));
  const h = Math.ceil(bottom) - y;
  return sprite(cls, 0, y, W, h, `0 ${y} ${fx(W)} ${h}`, inner, vars);
}
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
const go = (x, y, a, d) => [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];

/** A box with what its drawing is painted with: the lamps' light, the street, and so on. */
const lit = (w, h, inside, cls) => box(w, h, defs(PAINT()) + inside, cls);
/** The evening sky in a box of `w` x `h` px, and the street in front of it from `y` down. */
const street = (w, h, y) =>
  el('mardi-gras-glow', {
    background: `linear-gradient(#1b0b3c, #3a1a70 ${fx((y / h) * 55)}%, #a5479c ${fx((y / h) * 100)}%)`,
  }) +
  (y < h
    ? screen(
        `<path d="M0 ${fx(y)}H${fx(w)}V${fx(h)}H0Z" style="fill:url(#mardi-gras-street)"/><path d="M0 ${fx(y)}H${fx(w)}" ${pen('#c98ab8', Math.max(2, h * 0.008))}/>`
      )
    : '');

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="mardi-gras ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#4a2588, #2a1259)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  {
    id: 'float',
    name: { en: 'King’s float', es: 'Carroza del rey' },
    fills: true,
    wide: true,
    draw: (w, h) => kingsFloat(w, h),
    win: takeOff,
  },
  { id: 'raccoon', name: { en: 'Raccoon', es: 'Mapache' }, draw: (s) => player(s, 'raccoon'), win: play },
  { id: 'gator', name: { en: 'Alligator', es: 'Caimán' }, draw: (s) => player(s, 'gator'), win: play },
  {
    id: 'balcony',
    name: { en: 'Balcony', es: 'Balcón' },
    fills: true,
    wide: true,
    draw: (w, h) => balcony(w, h),
    win: cheer,
  },
  { id: 'king', name: { en: 'Pelican king', es: 'Rey pelícano' }, draw: (s) => king(s), win: takeOff },
  { id: 'heron', name: { en: 'Heron', es: 'Garza' }, draw: (s) => player(s, 'heron'), win: play },
  {
    id: 'bullfrog',
    name: { en: 'Bullfrog', es: 'Rana toro' },
    draw: (s) => player(s, 'bullfrog'),
    win: play,
  },
  {
    id: 'crawfish',
    name: { en: 'Crawfish', es: 'Cangrejo de río' },
    draw: (s) => player(s, 'crawfish'),
    win: play,
  },
  {
    id: 'band',
    name: { en: 'Band on the march', es: 'Banda en marcha' },
    fills: true,
    wide: true,
    draw: (w, h) => parade(w, h),
  },
  {
    id: 'armadillo',
    name: { en: 'Armadillo', es: 'Armadillo' },
    draw: (s) => player(s, 'armadillo'),
    win: play,
  },
  { id: 'opossum', name: { en: 'Opossum', es: 'Zarigüeya' }, draw: (s) => player(s, 'opossum'), win: play },
  { id: 'duckling', name: { en: 'Duckling', es: 'Patito' }, draw: (s) => rider(s, 'duckling') },
  { id: 'fox', name: { en: 'Fox', es: 'Zorro' }, draw: (s) => rider(s, 'fox') },
  {
    id: 'oak',
    name: { en: 'Live oak with beads', es: 'Roble con collares' },
    fills: true,
    wide: true,
    draw: (w, h) => oak(w, h),
  },
  { id: 'beads', name: { en: 'Strings of beads', es: 'Collares de cuentas' }, draw: (s) => beads(s) },
  { id: 'mask', name: { en: 'Feathered mask', es: 'Antifaz con plumas' }, draw: (s) => mask(s) },
  { id: 'crown', name: { en: 'Crown', es: 'Corona' }, draw: (s) => crown(s) },
  { id: 'cap', name: { en: 'Jester’s cap', es: 'Gorro de bufón' }, draw: (s) => jester(s) },
  { id: 'coin', name: { en: 'Parade coin', es: 'Moneda del desfile' }, draw: (s) => coin(s) },
  { id: 'trumpet', name: { en: 'Trumpet', es: 'Trompeta' }, draw: (s) => horn(s) },
  { id: 'house', name: { en: 'Town house', es: 'Casa del centro' }, draw: (s) => townHouse(s) },
  { id: 'lantern', name: { en: 'Gas lantern', es: 'Farol de gas' }, draw: (s) => gasLantern(s) },
  { id: 'paper', name: { en: 'Confetti', es: 'Confeti' }, fills: true, draw: (w, h) => confetti(w, h) },
];
