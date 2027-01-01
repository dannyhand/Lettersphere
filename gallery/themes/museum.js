/*! Museum, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A museum's great hall after closing: a T. rex's skeleton on its stage,
// portraits of animals in gold frames, a suit of armor, a gramophone, moonlight
// through a tall window, and a badger on guard, whose flashlight goes round.
// The skeleton only moves while nobody's looking. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and museum.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="museum.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, portrait } from './museum.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = portrait(240, 'vixen'); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, skeleton, dance, nightGuard, portrait,
// applaud, armor, gramophone, pterosaur, bust, coolDown, fossils,
// moonlitWindow, velvetRope, watchman, person.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(95), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="museum museum-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/** A museum's great hall by night: the skeleton, the paintings, and the guard going round with a flashlight. */
function drawScene(r, W, H) {
  const p = hallPlan(W, H);
  const { M, wide, cx, k, cornice, fy, ground, hx, ww, gx, gy, gk } = p;
  const [wx, wy, wh] = p.window;
  const paintings = hangings(p);
  const things = standing(p);
  // the cords that the paintings hang by (behind them all: a lower one's go up past the one above it)
  const rail = cornice + M * 0.026;
  const cords = paintings
    .map(([, x, y, q]) => {
      // the cord of one painting: from the rail down to both of its top corners
      const top = y - 13 * q;
      const from = `M${fx(x)} ${fx(Math.min(rail, top - 8 * q))}`;
      return line(
        `${from}L${fx(x - 34 * q)} ${fx(top)}${from}L${fx(x + 34 * q)} ${fx(top)}`,
        '#d8a948',
        Math.max(0.8, q * 1.2)
      );
    })
    .join('');
  // the paintings, a brass lamp over each: its glow on the canvas, then the lamp
  const lit =
    area('M12 0H88L104 124H-4Z', 'url(#museum-lampfall)') +
    line('M50-14V-23Q50-27 55-27', '#8a6224', 2.4) +
    block(26, -20, 48, 7, '#8a6224', 3.5) +
    block(26, -20, 48, 3, '#edc566', 1.5) +
    block(30, -14, 40, 2, '#fff3cf', 1);
  const hung =
    cords + paintings.map(([who, x, y, q]) => put(painting(SITTERS[who]) + lit, x - 50 * q, y, q)).join('');
  /** Something (`art`) standing by the wall, its foot at [x, y] px and `q` px a unit, with its shadow on the floor, `half` units to each side. */
  const stand = (art, [x, y, q], half) =>
    oval(x + half * q * 0.2, y, half * q, '#000', half * q * 0.14, 0.45) + put(art, x, y, q);
  // (on a phone, fossils between the window and the panelling)
  const fk = (M * 0.36) / 150;
  const fossils = mixAt(wy + wh + ww * 0.13, p.dado, 0.42) - 35 * fk;
  const lights = [
    ...(wide ? [] : [[cx, fossils + 35 * fk, M * 0.34, 0.7, M * 0.22]]),
    ...paintings.map(([, x, y, q]) => [x, y + 50 * q, 100 * q, 0.95, 115 * q]),
    [cx, wy + wh * 0.5, ww * 0.95, 0.92, wh * 0.72],
    // moonlight across the floor, and on what stands there
    [cx - M * 0.05, ground - M * 0.05, Math.min(W * 0.6, M * 0.9), 0.78, M * 0.3],
    [gx, gy - gk * 80, M * 0.26, 0.75],
    ...Object.values(things).map(([x, y, q]) => [x, y - 120 * q, M * 0.24, 0.62, M * 0.3]),
  ];
  layout.museum = { ...p, paintings, things };
  let h =
    defs(PAINT) +
    screen(
      hallRoom(p) +
        moonWindow(r, wx, wy, ww, wh) +
        hung +
        (wide ? '' : put(FOSSILS, cx - 75 * fk, fossils, fk)) +
        stand(ARMOUR + PLUME + HELM + VISOR, things.armour, 40) +
        stand(PILLAR + put(GRAMOPHONE + HORN, 0, -74, 1), things.gramophone, 32) +
        (things.bust ? stand(PILLAR + put(BUST, 0, -74, 1), things.bust, 32) : '') +
        nightfall(W, H, lights) +
        // the moon's light, coming down through the window
        area(
          `M${fx(cx - ww * 0.36)} ${fx(wy + ww * 0.3)}L${fx(cx + ww * 0.42)} ${fx(wy + ww * 0.3)}L${fx(cx + ww * 0.1)} ${fx(ground)}L${fx(cx - ww * 1.8)} ${fx(ground)}Z`,
          'url(#museum-moonfall)'
        )
    );
  // (the win's first pieces go here, behind what follows: while there are any, the skeletons and the guard dance)
  h += '<div class="museum-behind"></div>';
  // the pterosaur, on its wires in front of the window: it rocks a little, and its wings are joints too (they beat in the win)
  const pk = (M * (wide ? 0.46 : 0.44)) / 300;
  const py = wy + ww * (wide ? 0.62 : 0.66);
  const up = (py - cornice) / pk;
  /** One of its wings: `s` = -1 the left one, 1 the right. */
  const wing = (s) =>
    el(
      'museum-wing',
      { left: `${fx(s * WING_AT[0] * pk)}px`, top: `${fx((up + WING_AT[1]) * pk)}px`, '--m': s },
      drawn(s > 0 ? WING : put(WING, 0, 0, -1, 1), [s > 0 ? -8 : -152, -26, 160, 70], pk)
    );
  h += el(
    'museum-hung',
    { left: `${fx(cx)}px`, top: `${fx(cornice)}px` },
    drawn(
      line(`M-34 ${fx(up + 10)}L-60 0M34 ${fx(up + 10)}L60 0`, '#d9c59c', 0.8, 0.6),
      [-62, 0, 124, up + 14],
      pk
    ) +
      wing(-1) +
      wing(1) +
      drawn(put(PTERO, 0, up, 1), [-80, up - 58, 116, 142], pk)
  );
  // dust in the moonlight
  for (let i = 0; i < 9; i++) {
    const t = between(r, 0.25, 0.95);
    const s = Math.max(1.4, M * between(r, 0.003, 0.006));
    h += el('museum-dust', {
      left: `${fx(cx + ww * (between(r, -0.35, 0.35) - t * 0.75))}px`,
      top: `${fx(mixAt(wy + ww * 0.5, ground, t))}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--dx': `${fx(M * between(r, -0.06, 0.06))}px`,
      '--dy': `${fx(M * between(r, -0.03, 0.08))}px`,
      ...timing(r, 7, 13),
    });
  }
  // the guard
  const box0 = [-34, -170, 68, 174];
  h += el(
    'museum-guard',
    { left: `${fx(gx)}px`, top: `${fx(gy)}px` },
    drawn(oval(0, 0, 26, '#000', 3, 0.45) + GUARD, box0, gk) +
      drawn(GUARD_EYES, box0, gk, 'museum-calm') +
      drawn(GUARD_GLAD, box0, gk, 'museum-glad') +
      drawn(GUARD_NOSE, box0, gk) +
      drawn(put(CAP, 0, -1, 1.06), box0, gk, 'museum-cap')
  );
  // the skeleton's shadow on the stage, and the skeleton
  h += sprite(
    'museum-shadow',
    hx - 105 * k,
    ground - 7 * k,
    190 * k,
    15 * k,
    '-100 -10 200 20',
    oval(0, 0, 98, '#000', 9, 0.4)
  );
  h += rex(hx, ground - HIP * k, k);
  // the guard's arm and the light, in front of it all: from the skeleton's skull, up to the paintings, and back
  const [ax, ay] = [gx - 15 * gk, gy - 98 * gk]; // the shoulder
  const lens = 58 * gk;
  /** The way from the shoulder to a point, as an angle for the arm (0: straight out to the left; more is higher up). */
  const aim = (x, y) => (Math.atan2(ay - y, ax - x) * 180) / Math.PI;
  const skull = [hx - 262 * k, ground - 268 * k];
  const first = paintings.filter(([, x]) => x < cx).sort((a, b) => (wide ? b[1] - a[1] : a[2] - b[2]))[0];
  const far = first ? [first[1], first[2] + 50 * first[3]] : [W * 0.2, H * 0.2];
  const reach = Math.max(
    Math.hypot(ax - skull[0], ay - skull[1]),
    Math.hypot(ax - far[0], ay - far[1]) * 0.92
  );
  const q = M * (wide ? 0.13 : 0.12); // the spot at the end, how big
  h += el(
    'museum-arm',
    {
      left: `${fx(ax)}px`,
      top: `${fx(ay)}px`,
      '--on': deg(aim(...skull)),
      '--off': deg(aim(...far)),
      '--mid': deg(mixAt(aim(...skull), aim(...far), 0.72)),
    },
    `<svg viewBox="${fx(-reach - q)} ${fx(-q)} ${fx(reach + q + lens * 0.2)} ${fx(q * 2)}" style="left:${fx(-reach - q)}px;top:${fx(-q)}px;width:${fx(reach + q + lens * 0.2)}px;height:${fx(q * 2)}px">` +
      `<defs><linearGradient id="museum-ray" gradientUnits="userSpaceOnUse" x1="${fx(-lens)}" y1="0" x2="${fx(-reach)}" y2="0"><stop offset="0" stop-color="#fff6d2" stop-opacity=".62"/><stop offset=".55" stop-color="#ffecb4" stop-opacity=".2"/><stop offset="1" stop-color="#ffecb4" stop-opacity=".04"/></linearGradient></defs>` +
      area(
        `M${fx(-lens)} ${fx(-8 * gk)}L${fx(-reach)} ${fx(-q * 0.96)}V${fx(q * 0.96)}L${fx(-lens)} ${fx(8 * gk)}Z`,
        'url(#museum-ray)'
      ) +
      oval(-reach, 0, q * 0.8, 'url(#museum-spot)', q) +
      put(guardArm(GUARD_PAW), 0, 0, gk) +
      '</svg>'
  );
  // the rope in front
  const n = Math.max(2, Math.round(W / (M * (wide ? 0.42 : 0.5))));
  const u = W / n / 100;
  const ry = H - (wide ? 34 : 30) * u;
  let ropes = '';
  for (let i = -1; i <= n; i++) ropes += put(ROPE, ((i + 0.5) * W) / n, ry, u);
  for (let i = -1; i <= n; i++) ropes += put(POST, ((i + 0.5) * W) / n, ry, u);
  h += strip(W, H, ropes, ry - 8 * u);
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The skeleton
 * dances to the gramophone, the animals in the paintings laugh and clap along,
 * colored spotlights swing, and the guard's cap flies up.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.museum-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 1);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.museum-behind'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'museum-win';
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

/** The win: the skeletons dance to the gramophone, the animals in the paintings laugh and clap along, and the guard's cap flies up. */
function drawWin(r, W, H) {
  const p = layout.museum;
  if (!p) return '';
  const { M, wide, cx, cornice, paintings, things } = p;
  // the hall's lamps come up
  let behind = el('museum-lamps', { inset: 0 });
  paintings.forEach(([who, ...place], i) => (behind += clapper(SITTERS[who], place, i)));
  /** Something (`art`) that stands by the wall, drawn again as it moves: [x, y] its foot in px, `q` px a unit; [bx, by, bw, bh] the box it's drawn in; how it moves, a class and its variables. */
  const moving = (art, [x, y, q], [bx, by, bw, bh], cls, vars = {}) =>
    sprite(cls, x + bx * q, y + by * q, bw * q, bh * q, `${bx} ${by} ${bw} ${bh}`, art, vars);
  // the armour sways, its visor clapping
  behind += el(
    'museum-sway',
    { left: `${fx(things.armour[0])}px`, top: `${fx(things.armour[1] - 12 * things.armour[2])}px` },
    drawn(
      put(ARMOUR + PLUME + HELM + oval(-5, -170, 2.6, '#fff6d8') + oval(5, -170, 2.6, '#fff6d8'), 0, 12, 1),
      [-62, -214, 128, 228],
      things.armour[2]
    ) + drawn(put(VISOR, 0, 12, 1), [-20, -178, 40, 40], things.armour[2], 'museum-visor')
  );
  // the gramophone plays: its horn throbs, and notes come out of it
  const [mx, my, mq] = things.gramophone;
  behind += moving(
    PILLAR + put(GRAMOPHONE, 0, -74, 1),
    things.gramophone,
    [-40, -100, 88, 102],
    'museum-shadow'
  );
  behind += moving(put(HORN, 0, -74, 1), things.gramophone, [-46, -206, 100, 94], 'museum-throb', {
    'transform-origin': '62% 98%',
  });
  // the bust has found some sunglasses
  if (things.bust) {
    behind += moving(PILLAR + put(BUST, 0, -74, 1), things.bust, [-32, -152, 64, 154], 'museum-shadow');
    behind += moving(put(SHADES, 0, -127, 1), things.bust, [-16, -134, 32, 18], 'museum-shades');
  }
  // spotlights in three colours swing across it all, behind the skeleton
  [
    [0.12, '255, 196, 92', 20, -6],
    [0.5, '255, 120, 120', -24, 24],
    [0.88, '127, 224, 190', 6, -20],
  ].forEach(([at, c, from, to], i) => {
    const [w, h] = [M * 0.42, Math.min(H, M * (wide ? 0.95 : 1.9))];
    behind += el('museum-ray', {
      left: `${fx(W * at - w / 2)}px`,
      top: `${fx(cornice * 0.9)}px`,
      width: `${fx(w)}px`,
      height: `${fx(h)}px`,
      '--c': c,
      '--a': deg(from),
      '--b': deg(to),
      '--t': `${fx(-i * 0.3)}s`,
    });
  });
  let front = '';
  const from = [mx + 2 * mq, my - 158 * mq];
  const colours = ['#ffd77a', '#8fe0c4', '#fff3dc', '#ff9a8c'];
  const n = wide ? 13 : 11;
  for (let i = 0; i < n; i++) {
    const s = M * between(r, 0.05, 0.085);
    front += sprite(
      'museum-note',
      from[0] - s / 2,
      from[1] - s / 2,
      s,
      s,
      '-16 -16 32 32',
      NOTES[i % 2](colours[i % 4]),
      {
        '--dx': `${fx(-W * between(r, 0.05, wide ? 0.62 : 0.8))}px`,
        '--dy': `${fx(-from[1] * between(r, 0.35, 0.95))}px`,
        '--sway': `${fx(M * between(r, 0.03, 0.09) * (i % 2 ? 1 : -1))}px`,
        '--a': deg(between(r, 10, 26) * (i % 2 ? 1 : -1)),
        '--t': `${fx(0.15 + (i / n) * 2.3)}s`,
      }
    );
  }
  return [behind, front];
}

// ---------------- one thing at a time ----------------

/** The T. rex's skeleton, across a box of `w` x `h` px, wagging its tail now and then. (`dance` makes it dance.) */
export function skeleton(w, h) {
  const k = Math.min(w / 700, h / 400);
  const [x, ground] = [w / 2 + 20 * k, h / 2 + 184 * k];
  return painted(
    w,
    h,
    '<div class="museum-behind"></div>' +
      sprite(
        'museum-shadow',
        x - 105 * k,
        ground - 7 * k,
        190 * k,
        15 * k,
        '-100 -10 200 20',
        oval(0, 0, 98, '#000', 9, 0.4)
      ) +
      rex(x, ground - HIP * k, k),
    'museum-cut'
  );
}
/** Make a skeleton dance for four seconds: place is the element it was put in. */
export function dance(place) {
  const music = place.querySelector('.museum-behind');
  if (!music || music.firstChild || still()) return;
  music.innerHTML = '<i></i>'; // (the skeleton dances while there's anything in it)
  setTimeout(() => (music.innerHTML = ''), 4000);
}

/** The night guard, a badger, `size` px tall, its flashlight going round. */
export const nightGuard = (size) =>
  onWatch(size, GUARD + GUARD_EYES + GUARD_NOSE + put(CAP, 0, -1, 1.06), GUARD_PAW);

/** A portrait in a gold frame, `size` px tall: 'vixen', 'seaFox', 'hound', 'goat' or 'ewe'. (`applaud` brings it to life.) */
export const portrait = (size, who = 'vixen') => framed(size, SITTERS[who]);
/** Somebody in a painting laughs and claps for four seconds: place is the element the portrait was put in. */
export function applaud(place) {
  const alive = place.querySelector('.museum-alive');
  if (!alive || alive.classList.contains('museum-awake') || still()) return;
  alive.classList.add('museum-awake');
  setTimeout(() => alive.classList.remove('museum-awake'), 4000);
}

/** A suit of armor with a halberd, `size` px tall. Every so often its visor lifts by itself. */
export function armor(size) {
  const k = (size * 0.97) / 226;
  return painted(
    size,
    size,
    screen(
      put(
        oval(4, 2, 44, '#000', 6, 0.35) +
          ARMOUR +
          PLUME +
          HELM +
          oval(-5, -170, 2.6, '#fff6d8') +
          oval(5, -170, 2.6, '#fff6d8'),
        size / 2,
        size * 0.98,
        k
      )
    ) +
      sprite('museum-lift', size / 2 - 20 * k, size * 0.98 - 190 * k, 40 * k, 40 * k, '-20 -190 40 40', VISOR)
  );
}

/** A gramophone on a pillar, `size` px tall, playing: notes come out of its horn. */
export function gramophone(size) {
  const k = (size * 0.95) / 208;
  const [x, foot] = [size * 0.47, size * 0.98];
  let out =
    screen(put(oval(6, 0, 36, '#000', 5, 0.35) + PILLAR + put(GRAMOPHONE, 0, -74, 1), x, foot, k)) +
    sprite(
      'museum-throb museum-softly',
      x - 46 * k,
      foot - 206 * k,
      100 * k,
      94 * k,
      '-46 -206 100 94',
      put(HORN, 0, -74, 1),
      { 'transform-origin': '62% 98%' }
    );
  const colors = ['#ffd77a', '#8fe0c4', '#fff3dc', '#ff9a8c'];
  for (let i = 0; i < 4; i++) {
    const s = size * 0.12;
    out += sprite(
      'museum-tune',
      x + 4 * k - s / 2,
      foot - 158 * k - s / 2,
      s,
      s,
      '-16 -16 32 32',
      NOTES[i % 2](colors[i]),
      {
        '--dx': `${fx(size * [0.4, -0.34, 0.3, -0.42][i])}px`,
        '--dy': `${fx(-size * [0.16, 0.12, 0.2, 0.05][i])}px`,
        '--sway': `${fx(size * (i % 2 ? -0.03 : 0.03))}px`,
        '--a': deg(i % 2 ? -16 : 16),
        '--t': `${fx(i * 0.6)}s`,
      }
    );
  }
  return painted(size, size, out);
}

/** A pterosaur's skeleton hung on wires in a box of `w` x `h` px, gliding. */
export function pterosaur(w, h = w) {
  const k = Math.min((w * 0.91) / 304, h / 180);
  const up = (h * 0.5) / k;
  /** One of its wings: `s` = -1 the left one, 1 the right. */
  const wing = (s) =>
    el(
      'museum-wing museum-glide',
      { left: `${fx(s * WING_AT[0] * k)}px`, top: `${fx((up + WING_AT[1]) * k)}px`, '--m': s },
      drawn(s > 0 ? WING : put(WING, 0, 0, -1, 1), [s > 0 ? -8 : -152, -26, 160, 70], k)
    );
  return painted(
    w,
    h,
    el(
      'museum-hung',
      { left: `${fx(w / 2)}px`, top: '0' },
      drawn(
        line(`M-34 ${fx(up + 10)}L-60 0M34 ${fx(up + 10)}L60 0`, '#d9c59c', 0.8, 0.6),
        [-62, 0, 124, up + 14],
        k
      ) +
        wing(-1) +
        wing(1) +
        drawn(put(PTERO, 0, up, 1), [-80, up - 58, 116, 142], k)
    )
  );
}

/** A marble bust on its pillar, `size` px tall. (`coolDown` gives it sunglasses.) */
export function bust(size) {
  const k = (size * 0.96) / 154;
  const [x, foot] = [size / 2, size * 0.98];
  return painted(
    size,
    size,
    screen(put(oval(6, 0, 36, '#000', 5, 0.35) + PILLAR + put(BUST, 0, -74, 1), x, foot, k)) +
      `<div class="museum-nose" style="left:${fx(x - 16 * k)}px;top:${fx(foot - 134 * k)}px;width:${fx(32 * k)}px;height:${fx(18 * k)}px"></div>`
  );
}
/** Sunglasses drop onto a bust's nose, for four seconds: place is the element it was put in. */
export function coolDown(place) {
  const nose = place.querySelector('.museum-nose');
  if (!nose || nose.firstChild || still()) return;
  nose.innerHTML = `<div class="museum-shades museum-whole"><svg viewBox="-16 -134 32 18">${put(SHADES, 0, -127, 1)}</svg></div>`;
  setTimeout(() => (nose.innerHTML = ''), 4000);
}

/** A slab of fossils in a frame, in a box of `w` x `h` px: a trilobite, an ammonite, a fish and a fern. */
export const fossils = (w, h = w) =>
  painted(w, h, `<svg class="museum-whole" viewBox="-19 -19 188 108">${FOSSILS}</svg>`);

/** A tall window with the moon outside, `size` px tall. */
export const moonlitWindow = (size) =>
  painted(size, size, screen(moonWindow(seeded(7), size * 0.24, size * 0.03, size * 0.52, size * 0.92)));

/** A velvet rope from post to post, across a box of `w` x `h` px. */
export function velvetRope(w, h) {
  const n = Math.max(1, Math.round((w / h) * 0.9));
  const u = w / n / 100;
  let out = '';
  for (const part of [ROPE, POST])
    for (let i = -1; i <= n; i++) out += put(part, ((i + 0.5) * w) / n, h / 2 - 16 * u, u);
  return painted(w, h, screen(out), 'museum-cut');
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

const BONE = ['#d3bf96', '#9f855d', '#f2e3bf', '#6b563b'];

const FAR = ['#927b56', '#735f40', '#a98f66', '#503f2b'];

/** A long bone from (0, 0) down to (0, l): `w` thick, its two knobbly ends `a` and `b` across to each side, in the colours of BONE or FAR. */
function longBone(l, w, a, b, [bone, shade, light] = BONE) {
  const h = w / 2;
  /** The shape of one end: y0 its middle, s which way it points (-1 up, 1 down), e its size. */
  const d =
    `M${fx(-h)} ${fx(a * 1.3)}C${fx(-h)} ${fx(a * 0.7)} ${fx(-a)} ${fx(a * 0.6)} ${fx(-a)} ${fx(-a * 0.15)}` +
    `C${fx(-a)} ${fx(-a * 1.05)} ${fx(-a * 0.2)} ${fx(-a * 1.05)} 0 ${fx(-a * 0.5)}` +
    `C${fx(a * 0.2)} ${fx(-a * 1.05)} ${fx(a)} ${fx(-a * 1.05)} ${fx(a)} ${fx(-a * 0.15)}` +
    `C${fx(a)} ${fx(a * 0.6)} ${fx(h)} ${fx(a * 0.7)} ${fx(h)} ${fx(a * 1.3)}` +
    `L${fx(h * 0.92)} ${fx(l - b * 1.3)}C${fx(h * 0.92)} ${fx(l - b * 0.7)} ${fx(b)} ${fx(l - b * 0.6)} ${fx(b)} ${fx(l + b * 0.15)}` +
    `C${fx(b)} ${fx(l + b * 1.05)} ${fx(b * 0.2)} ${fx(l + b * 1.05)} 0 ${fx(l + b * 0.5)}` +
    `C${fx(-b * 0.2)} ${fx(l + b * 1.05)} ${fx(-b)} ${fx(l + b * 1.05)} ${fx(-b)} ${fx(l + b * 0.15)}` +
    `C${fx(-b)} ${fx(l - b * 0.6)} ${fx(-h * 0.92)} ${fx(l - b * 0.7)} ${fx(-h * 0.92)} ${fx(l - b * 1.3)}Z`;
  return (
    area(d, bone) +
    area(
      `M${fx(h * 0.25)} ${fx(a * 0.2)}C${fx(h * 0.5)} ${fx(-a * 0.8)} ${fx(a)} ${fx(-a * 0.9)} ${fx(a)} ${fx(-a * 0.15)}C${fx(a)} ${fx(a * 0.6)} ${fx(h)} ${fx(a * 0.7)} ${fx(h)} ${fx(a * 1.3)}L${fx(h * 0.92)} ${fx(l - b * 1.3)}C${fx(h * 0.92)} ${fx(l - b * 0.7)} ${fx(b)} ${fx(l - b * 0.6)} ${fx(b)} ${fx(l + b * 0.15)}C${fx(b)} ${fx(l + b * 0.8)} ${fx(b * 0.5)} ${fx(l + b * 0.8)} ${fx(b * 0.2)} ${fx(l + b * 0.4)}Q${fx(h * 0.1)} ${fx(l * 0.5)} ${fx(h * 0.25)} ${fx(a * 0.2)}Z`,
      shade
    ) +
    line(
      `M${fx(-h * 0.5)} ${fx(l * 0.22)}Q${fx(-h * 0.62)} ${fx(l * 0.5)} ${fx(-h * 0.45)} ${fx(l * 0.74)}`,
      light,
      w * 0.13
    )
  );
}

/**
 * A row of the backbone's bones, from its first joint at (0, 0). Each of `list`
 * is [x, y, the way it runs (degrees), how long, how thick, how far its spine
 * stands up, how far that leans, how far the prong under it reaches].
 */
function backbone(list, [bone, shade, light, crack] = BONE) {
  let [body, dark, shine, gaps] = ['', '', '', ''];
  for (const [x, y, a, l, h, up, lean, down] of list) {
    const [c, s] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
    /** A point of this bone: `u` along it and `v` across, from its middle. */
    const p = (u, v) => `${fx(x + u * c - v * s)} ${fx(y + u * s + v * c)}`;
    if (down)
      body += `M${p(-l * 0.18, h * 0.3)}L${p(lean * 0.7 - l * 0.06, h * 0.5 + down)}Q${p(lean * 0.7 + l * 0.1, h * 0.5 + down + 2)} ${p(lean * 0.7 + l * 0.16, h * 0.5 + down - 1)}L${p(l * 0.2, h * 0.3)}Z`;
    if (up) {
      const [w0, w1] = [l * 0.34, l * 0.33];
      body += `M${p(-w0, -h * 0.3)}L${p(lean - w1, -h * 0.5 - up + 2)}Q${p(lean - w1, -h * 0.5 - up - 1.5)} ${p(lean, -h * 0.5 - up - 1.5)}Q${p(lean + w1, -h * 0.5 - up - 1.5)} ${p(lean + w1, -h * 0.5 - up + 2)}L${p(w0, -h * 0.3)}Z`;
      dark += `M${p(l * 0.1, -h * 0.4)}L${p(lean + l * 0.12, -h * 0.5 - up + 1)}Q${p(lean + w1, -h * 0.5 - up - 1)} ${p(lean + w1, -h * 0.5 - up + 2)}L${p(w0, -h * 0.3)}Z`;
      shine += `M${p(lean - w1 + 1.6, -h * 0.5 - up + 1.2)}L${p(-w0 + 1.6, -h * 0.55)}`;
    }
    body += `M${p(-l * 0.48, -h * 0.5)}Q${p(0, -h * 0.34)} ${p(l * 0.48, -h * 0.5)}Q${p(l * 0.56, 0)} ${p(l * 0.48, h * 0.5)}Q${p(0, h * 0.32)} ${p(-l * 0.48, h * 0.5)}Q${p(-l * 0.56, 0)} ${p(-l * 0.48, -h * 0.5)}Z`;
    dark += `M${p(-l * 0.5, h * 0.14)}Q${p(0, h * 0.04)} ${p(l * 0.5, h * 0.14)}L${p(l * 0.48, h * 0.5)}Q${p(0, h * 0.32)} ${p(-l * 0.48, h * 0.5)}Z`;
    gaps += `M${p(l * 0.5, -h * 0.42)}Q${p(l * 0.57, 0)} ${p(l * 0.5, h * 0.42)}`;
  }
  return area(body, bone) + area(dark, shade) + line(shine, light, 1.4, 0.9) + line(gaps, crack, 1.3, 0.8);
}

const HOLE = '#1d0f0c';

/** Numbers written as "x,y,z x,y,z ...", as [[x, y, z], ...]. */
function triples(text) {
  return text.split(' ').map((p) => p.split(',').map(Number));
}

// The skull, its joint at the back of it.
const SKULL_SHAPE =
  'M2-4L4-25Q2-36-8-39L-22-41C-32-52-50-52-58-44C-72-47-96-42-112-35C-132-30-146-18-148-5L-147 3Q-118 11-92 8Q-76 6-66 3L-60 6L-42 14L-22 12L-11 20L-2 18L1 6Z';

/** Teeth along a jaw: `list` is [x, the gum's height there, how long]; `way`: 1 pointing down, -1 up. */
function teeth(list, way) {
  return list
    .map(
      ([x, y, l]) =>
        `M${x - 4} ${y - 2 * way}Q${fx(x - 3)} ${fx(y + l * 0.6 * way)} ${x + 2} ${fx(y + l * way)}Q${fx(x + 4)} ${fx(y + l * 0.4 * way)} ${x + 4} ${y - 2 * way}Z`
    )
    .join('');
}

const SKULL =
  area(
    teeth(
      triples('-143,2,8 -134,4,12 -125,6,14 -116,7.5,16 -107,8,15 -98,8,14 -89,7.5,12 -80,6.5,10 -72,4.5,7'),
      1
    ),
    '#fffaf0'
  ) +
  area(SKULL_SHAPE, BONE[0]) +
  // its shaded side: along the lip, the cheek and the back
  area(
    'M-148-5L-147 3Q-118 11-92 8Q-76 6-66 3L-60 6L-42 14L-22 12L-11 20L-2 18L1 6L2-4L4-25Q2-33-4-37Q-2-14-14-2Q-28 6-44 4Q-58 0-68-6Q-96-2-120-4Q-138-6-148-5Z',
    BONE[1]
  ) +
  line('M-24-44C-34-50-48-50-57-42.5C-72-45-96-40-112-33C-128-29-140-20-144-11', BONE[2], 2.6) +
  // the holes: nose, two in front of the eye, the eye, and the one behind it
  area(
    'M-139-15Q-140-22-131-23Q-124-23-127-17Q-132-12-139-15ZM-107-20Q-101-24-98-18Q-98-10-104-9Q-111-12-107-20ZM-91-21Q-78-33-67-31Q-63-29-64-18L-66-7Q-68-3-76-4L-88-6Q-95-9-91-21ZM-22-29Q-12-31-9-24L-9-9Q-11-2-19-2Q-27-5-28-14Z',
    HOLE
  ) +
  oval(-45, -25, 12, HOLE, 13.5) +
  line('M-57.5-21A12.5 14 0 0 1-38-36.5', BONE[2], 2, 0.8) +
  // cracks in it
  line('M-52-9L-46-2L-49 5M-118-31L-114-24L-117-19M-34-8L-31-2', BONE[3], 1.2, 0.7);

// Its lower jaw, its hinge at (0, 0).
const JAW =
  area(
    teeth(triples('-126,-5,8 -118,-5.5,10 -109,-5,11 -100,-4.5,10 -91,-4,9 -82,-3.5,8 -74,-3.5,7'), -1),
    '#fffaf0'
  ) +
  area(
    'M4-3L3 8L-14 15Q-50 21-96 17Q-118 14-130 5Q-137-2-133-7Q-112-6-96-4L-58-3L-38-12Q-28-15-20-12L-8-5Z',
    BONE[0]
  ) +
  area('M4-1L3 8L-14 15Q-50 21-96 17Q-118 14-130 5Q-110 10-92 9Q-52 11-16 6Z', BONE[1]) +
  area('M-36 0Q-28-4-24 1Q-28 6-35 4Z', HOLE) +
  line('M-130-4Q-112-3-96-1L-60 0', BONE[2], 1.8, 0.8);

// The neck, from the shoulders at (0, 0) up to where the skull hangs, at NECK_END.
const NECK_END = [-62, -58];

const NECK_LIST = [
  [-6, -4, 20, 15, 17, 15, 6, 8],
  [-20, -10, 28, 15, 16.5, 14, 6, 9],
  [-32, -18, 40, 14.5, 16, 12, 5, 10],
  [-42, -29, 54, 14, 15.5, 11, 4, 10],
  [-49, -42, 60, 14, 15, 10, 3, 9],
  [-56, -53, 48, 13, 14, 9, 2, 7],
];

const NECK = backbone(NECK_LIST);

// The body: backbone, ribs and hips, its joint at the hip; the neck starts at SHOULDER.
const SHOULDER = [-164, -14];

const BACK_LIST = Array.from({ length: 12 }, (_, i) => {
  // a bone of the back (backbone() says what its numbers are): they arch up in the middle
  const t = i / 11; // 0 at the hips, 1 at the shoulders
  const x = -2 - i * 14.2;
  return [x, -11 - Math.sin(t * Math.PI * 0.9) * 11 + t * 6, (t - 0.42) * -26, 14.6, 17, 19 - t * 3, 5, 0];
});

/** One rib: from (x, y) on the backbone, `l` long, bulging `b` to the back. */
function rib(x, y, l, b) {
  return `M${fx(x)} ${fx(y)}C${fx(x + b)} ${fx(y + l * 0.12)} ${fx(x + b * 1.1)} ${fx(y + l * 0.62)} ${fx(x - l * 0.13)} ${fx(y + l)}`;
}

const RIBS = [58, 76, 90, 98, 100, 95, 84, 68, 48];

/** All the ribs of one side, moved by `dx`. */
function ribs(dx) {
  return RIBS.map((l, i) => {
    // rib number `i`, counted from the shoulders, hangs from its bone of the back
    const [x, y] = BACK_LIST[11 - i];
    return rib(x + dx, y + 5, l, 15 - i * 0.5);
  }).join('');
}

const TORSO =
  // the ribs of the far side, then the near ones
  line(ribs(9), FAR[1], 5.4) +
  backbone(BACK_LIST) +
  line(ribs(0), BONE[1], 7.4) +
  line(ribs(-0.6), BONE[0], 5.2) +
  line(ribs(-1.6), BONE[2], 1.3, 0.75) +
  // the belly's thin ribs
  line(
    'M-160 74Q-148 88-132 90M-140 88Q-124 98-106 96M-118 96Q-100 102-84 96M-94 97Q-76 98-62 88M-72 90Q-58 88-46 76',
    BONE[1],
    4
  ) +
  line(
    'M-160 73Q-148 87-132 89M-140 87Q-124 97-106 95M-118 95Q-100 101-84 95M-94 96Q-76 97-62 87M-72 89Q-58 87-46 75',
    BONE[0],
    2.6
  ) +
  // the hips: the two bones that point down, and the blade above the leg's joint
  area('M-14 8L2 14L-20 74Q-10 84 4 88L2 94Q-20 98-40 90Q-46 84-36 78Z', BONE[0]) +
  area('M-4 12L2 14L-20 74Q-10 84 4 88L2 94Q-20 98-40 90Q-24 90-30 78Z', BONE[1]) +
  area('M10 10L24 8L54 66Q56 74 48 72Z', BONE[0]) +
  area('M18 9L24 8L54 66Q56 74 50 72Z', BONE[1]) +
  area(
    'M-48-8Q-46-26-20-29Q14-32 42-24Q52-20 48-10Q40-4 28 0Q22 16 4 16Q-14 16-20 2Q-34 2-42 4Q-50 2-48-8Z',
    BONE[0]
  ) +
  area('M48-10Q40-4 28 0Q22 16 4 16Q-14 16-20 2Q-34 2-42 4Q-48 3-48.5-3Q-30-10-14-8Q14-12 49-17Z', BONE[1]) +
  line('M-42-16Q-34-24-18-25Q10-28 36-22', BONE[2], 2.4, 0.9) +
  oval(4, 4, 8, HOLE, 7) +
  // the shoulder blade
  area('M-110-10Q-102-10-104-2L-140 40Q-142 52-154 52Q-166 48-162 36Q-158 26-148 24Z', BONE[0]) +
  area('M-104-4L-140 40Q-142 52-154 52Q-160 50-162 45Q-150 46-146 34Z', BONE[1]) +
  line('M-111-7L-148 26', BONE[2], 1.8, 0.9);

/**
 * Part of the tail: `n` bones, each a little smaller than the last, running to
 * the right from (0, 0). How long they are, how thick, how far their spines
 * stand up and how far the prongs under them reach: each is [the first bone's,
 * the last one's]. `bend`: how far the middle of it sags. Returns [drawing, how
 * long it is].
 */
function tailPart(n, [l0, l1], [h0, h1], [u0, u1], [d0, d1], bend) {
  const list = [];
  let x = 0;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    /** The way from a to b at this bone. */
    const m = (a, b) => a + (b - a) * t;
    const l = m(l0, l1);
    list.push([x + l / 2, bend * 4 * (t * t - t), 180, l * 0.98, m(h0, h1), -m(d0, d1), 0, -m(u0, u1)]);
    x += l;
  }
  // (turned round, spines up: it's drawn as the rest of the back is, running left, then flipped)
  const up = list.map(([px, py, , l, h, d, , u]) => [px, py, 0, l, h, -u, l * 0.35, -d]);
  return [backbone(up), x];
}

const TAIL = [
  tailPart(5, [17, 16.5], [17, 15], [18, 15], [20, 17], 1.5),
  tailPart(5, [16.5, 16], [15, 12], [15, 10], [17, 12], 1.5),
  tailPart(6, [15.5, 14], [12, 8.5], [10, 4], [12, 6], 1.5),
  tailPart(7, [13.5, 11], [8.5, 4], [4, 0], [6, 0], 1.5),
];

// The legs. Each is three drawings: thigh, shin, and foot (with its toes, as it stands).
const THIGH = 88;

const SHIN = 84;

/** A thigh bone, in the colours `c` (as BONE). */
const thigh = (c) => longBone(THIGH, 17, 13, 13.5, c);

/** The two bones below the knee, in the colours `c`. */
const shin = (c) => line(`M-7 6Q-12 40-5 ${SHIN - 6}`, c[1], 4) + longBone(SHIN, 14, 12, 10, c);

// (the ankle at (0, 0); the ground is 50 below)
const foot = (c) => {
  const claw = c === BONE ? '#fffaf0' : c[2];
  return (
    // the long bones of the foot, three side by side
    line('M5 0Q0 20-12 37', c[1], 8.5) +
    line('M-2-1Q-10 18-22 36', c[0], 6.5) +
    line('M5 0Q-1 20-13 37', c[0], 5) +
    line('M-5 2Q-12 18-22 31', c[2], 1.5, 0.8) +
    line('M1 6Q-6 22-15 34', c[3], 1.1, 0.6) +
    // the toe at the back, held off the ground
    line('M2 21Q9 25 11 30', c[1], 4.5) +
    area('M8.5 29.5Q13 28.5 14 31Q16 36 14.5 40Q9.5 35 8.5 29.5Z', claw) +
    // three to the front
    line('M-12 38Q-2 38 5 43.5', c[1], 7.5) +
    line('M-12 37.5Q-2 37 5 42.5', c[0], 5.5) +
    line('M-22 38Q-34 37-43 43.5', c[1], 7.5) +
    line('M-22 37.5Q-34 36-43 42.5', c[0], 5.5) +
    line('M-17 39Q-19 42-21 45', c[1], 8) +
    line('M-17 38.5Q-19 41-21 44', c[0], 6) +
    area(
      'M3 39.5Q11 39.5 14 44Q17 48 17 50.5Q8 51 2 47ZM-41 39Q-50 39-54 44Q-57 48-58 50.5Q-48 51.5-40 47.5ZM-24 41.5Q-17 40.5-16.5 45Q-19 50-27 51.5Q-27 46-24 41.5Z',
      claw
    )
  );
};

/** The upper part of the little arm, in the colours `c`. */
const ARM = (c) => longBone(30, 8, 6, 5.5, c);

/** The forearm of the little arm, with its two claws, in the colours `c`. */
const FOREARM = (c) =>
  longBone(22, 6, 5, 4, c) +
  line('M-1 24Q-7 30-8 36M2 24Q4 31 1 37', c[0], 3.4) +
  area('M-10 33Q-6 34-6 37Q-8 42-14 43Q-11 38-10 33ZM-1 35Q3 35 4 38Q2 43-4 45Q-1 40-1 35Z', '#fffaf0');

/**
 * Something that turns on a joint at [x, y] (units, `k` px each, from the joint
 * it hangs from). `cls`: a class of its own; `angle`: how far it's turned as it
 * stands (degrees); `inner`: what hangs from it; `pose`: its transform at each
 * step of the dance.
 */
const joint = (cls, [x, y], k, angle, inner, pose = []) =>
  el(
    `museum-joint ${cls}`,
    {
      left: `${fx(x * k)}px`,
      top: `${fx(y * k)}px`,
      '--r': deg(angle),
      ...Object.fromEntries(pose.map((t, i) => [`--k${i}`, t])),
    },
    inner
  );

/** A bone's drawing (`art`), for a joint: it fills a box at [x, y] from the joint, `w` x `h`, in units of `k` px. `cls`: a class, for one that moves by itself. */
const drawn = (art, [x, y, w, h], k, cls = '') =>
  `<svg${cls && ` class="${cls}"`} viewBox="${x} ${y} ${w} ${h}" style="left:${fx(x * k)}px;top:${fx(y * k)}px;width:${fx(w * k)}px;height:${fx(h * k)}px">${art}</svg>`;

// How the skeleton stands: the hips' height, each foot's ankle (from the hips), and how far each joint turns.
const HIP = 200;

const STAND = {
  hips: [0, 0],
  body: 7,
  neck: 6,
  skull: -10,
  jaw: -7,
  arm: 28,
  forearm: 38,
  tail: [-3, -7, -10, -12],
  near: [-8, 150, 0], // the ankle, and how far the foot is turned
  far: [36, 150, 0],
};

/** How far the thigh and the shin turn to put the ankle at [x, y] from the hip, the knee to the front. */
function legTurns([x, y]) {
  const d = Math.min(Math.hypot(x, y), THIGH + SHIN - 0.5);
  const way = Math.atan2(-x, y);
  const hip = way + Math.acos((THIGH ** 2 + d * d - SHIN ** 2) / (2 * THIGH * d));
  const [kx, ky] = [-Math.sin(hip) * THIGH, Math.cos(hip) * THIGH];
  const knee = Math.atan2(-(x - kx), y - ky);
  return [hip, knee].map((a) => (a * 180) / Math.PI);
}

/** Every joint's turn in a pose (as STAND), as CSS transforms. */
function transforms({ hips, body, neck, skull, jaw, arm, forearm, tail, near, far }, k) {
  /** A turn of `a` degrees, as a transform. */
  const turn = (a) => `rotate(${deg(a)})`;
  const out = {
    hips: `translate(${fx(hips[0] * k)}px,${fx(hips[1] * k)}px)`,
    body: turn(body),
    neck: turn(neck),
    skull: turn(skull),
    jaw: turn(jaw),
    arm: turn(arm),
    forearm: turn(forearm),
  };
  tail.forEach((a, i) => (out[`tail${i}`] = turn(a)));
  for (const [name, [x, y, tip]] of [
    ['near', near],
    ['far', far],
  ]) {
    // (the feet stay where they are on the ground when the hips move)
    const [hip, knee] = legTurns([x - hips[0], y - hips[1]]);
    out[`${name}thigh`] = turn(hip);
    out[`${name}shin`] = turn(knee - hip);
    out[`${name}foot`] = turn(tip - knee);
  }
  return out;
}

// Its dance in the win: eight poses, half a beat apart, played over and over
// (css: museum-dance). Each is what's different from STAND. It goes down on the beat
// and up between, a foot kicking out each time it comes up, and hops once.
const DANCE = [
  {},
  {
    hips: [-10, -8],
    body: 13,
    neck: 14,
    skull: 2,
    jaw: -4,
    arm: 70,
    forearm: 10,
    tail: [9, 9, 10, 10],
    near: [-44, 122, 22],
  },
  {
    hips: [-4, 13],
    body: 1,
    neck: -4,
    skull: -20,
    jaw: -17,
    arm: 10,
    forearm: 60,
    tail: [-14, -13, -14, -15],
  },
  {
    hips: [8, -7],
    body: 13,
    neck: 14,
    skull: 4,
    jaw: -4,
    arm: 72,
    forearm: 8,
    tail: [9, 9, 10, 10],
    far: [66, 126, -26],
  },
  {
    hips: [2, 16],
    body: -1,
    neck: -6,
    skull: -22,
    jaw: -18,
    arm: 8,
    forearm: 62,
    tail: [-16, -13, -14, -15],
  },
  {
    hips: [0, -32],
    body: 14,
    neck: 12,
    skull: 2,
    jaw: -26,
    arm: 96,
    forearm: -6,
    tail: [12, 9, 6, 4],
    near: [-16, 124, -14],
    far: [30, 126, -14],
  },
  { hips: [0, 18], body: 2, neck: -6, skull: -18, jaw: -8, arm: 12, forearm: 56, tail: [-18, -15, -15, -16] },
  { hips: [-3, -2], body: 9, neck: 10, skull: -2, jaw: -20, arm: 50, forearm: 24, tail: [8, 12, 13, 13] },
].map((pose) => ({ ...STAND, ...pose }));

/** The T. rex's skeleton, its hips at (x, y) px and `k` px a unit. */
function rex(x, y, k) {
  const poses = DANCE.map((p) => transforms(p, k));
  /** The joint called `name` (as in STAND): its `place`, what's on it (`inner`), and a class (`cls`) if it moves by itself too. */
  const j = (name, place, inner, cls = '') => {
    const rest = transforms(STAND, k)[name];
    return joint(
      cls,
      place,
      k,
      parseFloat(rest.slice(7)) || 0,
      inner,
      poses.map((p) => p[name])
    );
  };
  /** A whole leg, hung from the hips: its `side` is 'near' or 'far', its colours `c`. */
  const leg = (side, c) =>
    j(
      `${side}thigh`,
      [4, 4],
      drawn(thigh(c), [-16, -15, 32, 120], k) +
        j(
          `${side}shin`,
          [0, THIGH],
          drawn(shin(c), [-16, -14, 32, 112], k) +
            j(`${side}foot`, [0, SHIN], drawn(foot(c), [-60, -8, 80, 62], k))
        )
    );
  /** A little arm in the colours `c`, hung from the shoulder. */
  const arm = (c) =>
    j(
      'arm',
      [-156, 40],
      drawn(ARM(c), [-9, -9, 18, 48], k) + j('forearm', [0, 30], drawn(FOREARM(c), [-18, -8, 30, 56], k))
    );
  // the tail, from its tip back to the hips
  const reach = [
    [-4, -36, 94, 72],
    [-4, -30, 90, 60],
    [-4, -24, 98, 48],
    [-4, -16, 96, 32],
  ];
  let tail = '';
  for (let i = 3; i >= 0; i--)
    tail = j(
      `tail${i}`,
      i ? [TAIL[i - 1][1], 0] : [6, -11],
      drawn(TAIL[i][0], reach[i], k) + tail,
      'museum-tail'
    );
  const head = j(
    'neck',
    SHOULDER,
    drawn(NECK, [-84, -88, 104, 108], k) +
      j(
        'skull',
        NECK_END,
        j('jaw', [-6, 17], drawn(JAW, [-140, -20, 150, 46], k), 'museum-jaw') +
          drawn(SKULL, [-152, -56, 164, 84], k) +
          // a spark in its eye, for when it isn't being watched
          drawn(
            oval(-46, -23, 6, '#fff3c4', 6, 0.35) + oval(-46, -23, 3.4, '#fffdf2'),
            [-53, -30, 14, 14],
            k,
            'museum-eye'
          ),
        'museum-skull'
      )
  );
  return joint(
    'museum-hips',
    [x / k, y / k],
    k,
    0,
    leg('far', FAR) +
      j(
        'body',
        [0, 0],
        arm(FAR).replace('left:', 'margin-left:' + fx(10 * k) + 'px;left:') +
          tail +
          drawn(TORSO, [-186, -46, 246, 150], k) +
          head +
          arm(BONE)
      ) +
      leg('near', BONE),
    poses.map((p) => p.hips)
  );
}

/** A drawing (`g`) and its mirror image, either side of x = 0. */
function both(g) {
  return g + put(g, 0, 0, -1, 1);
}

/** What's behind somebody: `colour`, a little lighter round their head. */
function canvas(colour) {
  return block(0, 0, 100, 124, colour) + block(0, 0, 100, 124, 'url(#museum-halo)');
}

const INK = '#22161a';

// Foxes' colours: the fur, its shaded side and where it catches the light, the
// tips of the ears and what's inside them, the white cheeks and their shade, the eyes.
const RED = {
  fur: '#d9692f',
  shade: '#b24d20',
  light: '#ee8d4a',
  tip: '#33211f',
  inner: '#f3c6a6',
  cheek: '#fff3e2',
  cheekShade: '#e6cdb2',
  iris: '#e9b13c',
};

const RUSSET = {
  fur: '#b4552b',
  shade: '#8a3c1c',
  light: '#cf7340',
  tip: '#4a2a20',
  inner: '#e6bfa2',
  cheek: '#f6efe4',
  cheekShade: '#d3c8b8',
  iris: '#8fb0a8',
};

/** A fox's head, 60 across its cheeks, the middle of its eyes at (0, 0), in `coat` (RED or RUSSET): solemn, or laughing (glad). */
function foxHead({ fur, shade, light, tip, inner, cheek, cheekShade, iris }, glad) {
  return (
    // the ears
    both(
      area('M-24-7C-27.5-19-28-31-24.5-41C-16.5-36.5-8.5-27-5-15Z', fur) +
        area(
          'M-26.6-26C-26.8-31.5-26-36.8-24.5-41C-19.5-38.2-14.5-33.3-10.7-27.5C-16-29-21.5-28.6-26.6-26Z',
          tip
        ) +
        area('M-21.8-11C-24-20-24.2-27-23-32.5C-17.5-28.5-12.5-21.5-10-14.5Z', inner) +
        line('M-21-13Q-22.2-19-21.7-24.5M-17.8-14.5Q-18.2-19-17.3-23', cheek, 1.7)
    ) +
    // its lower jaw, as it laughs
    (glad ? area('M-8 22Q-8.5 37.5 0 38Q8.5 37.5 8 22Z', cheek) : '') +
    area(
      'M0-21C9-21 17-18 21-11C24-5 25 1 30.5 8C27.5 8.2 26 9 24.8 10C26 12 26.6 14 27.5 17C23 16.5 20 17 17 20C13 25 10 29.5 5 31.5Q0 33.5-5 31.5C-10 29.5-13 25-17 20C-20 17-23 16.5-27.5 17C-26.6 14-26 12-24.8 10C-26 9-27.5 8.2-30.5 8C-25 1-24-5-21-11C-17-18-9-21 0-21Z',
      fur
    ) +
    // the shaded side, and the light on its brow and down its nose
    area(
      'M14.5-17.6C18-16 19.9-13.7 21-11C24-5 25 1 30.5 8C25.5 5.8 22 5.2 19 5.9C22-1 20.5-11 14.5-17.6Z',
      shade,
      0.7
    ) +
    area('M0-3C-2 4-3.4 10-3.6 18H3.6C3.4 10 2 4 0-3Z', light, 0.8) +
    area('M-7-18.5C-13-17-17.5-13-19-8C-15-11.5-10-14-7-18.5Z', light, 0.9) +
    // white cheeks, down to its chin (the two overlap a little there, or a seam would show)
    both(
      area(
        'M-30.5 8C-25 5-19.5 5.2-15 8.5C-9.5 11-6 14.5-4.6 19L.5 22.5V32.5Q-3 32.4-5 31.5C-10 29.5-13 25-17 20C-20 17-23 16.5-27.5 17C-26.6 14-26 12-24.8 10C-26 9-27.5 8.2-30.5 8Z',
        cheek
      )
    ) +
    area(
      'M30.5 8C27.5 8.2 26 9 24.8 10C26 12 26.6 14 27.5 17C23 16.5 20 17 17 20C13 25 10 29.5 5 31.5Q2 32.7-2 32.3C5 30 9.5 26 13 20.5C17 15 23 11.5 30.5 8Z',
      cheekShade,
      0.85
    ) +
    line('M-22 9.5Q-20 10.5-18.5 13M-24 13.5Q-21.5 13.5-19.5 15.5', cheekShade, 1.2) +
    // mouth and nose
    (glad
      ? area('M-7.6 25Q0 28.5 7.6 25Q7 34.5 0 35.5Q-7 34.5-7.6 25Z', '#6d1f22') +
        area('M-4.4 31Q0 28.6 4.4 31Q3.2 35 0 35.3Q-3.2 35-4.4 31Z', '#ec8a80') +
        line('M0 23V26M-8.6 23.8Q-4 27.6 0 26Q4 27.6 8.6 23.8', INK, 1.4)
      : line('M0 23V26M0 26Q-3.4 28.8-7.4 26.6M0 26Q3.4 28.8 7.4 26.6', INK, 1.4)) +
    area('M-5 17.6Q0 14.8 5 17.6Q4.8 22 0 24Q-4.8 22-5 17.6Z', '#1d1417') +
    oval(-1.7, 18.2, 1.7, '#8d7d80', 0.9) +
    // eyes: with heavy lids, or shut
    both(
      glad
        ? line('M-16.5 1Q-11.5-6-6 1.5', INK, 2.2)
        : area('M-17.2-1.5Q-13-8-6.8-4.2Q-4.8-1-5 2.8Q-12 6.8-17.2-1.5Z', '#fdf3dc') +
            oval(-10.8, -0.4, 3.9, iris, 4.3) +
            oval(-10.8, -0.4, 2.1, INK, 2.7) +
            oval(-12, -1.7, 1, '#fff') +
            area('M-17.8-1.5Q-13-9.5-6-5Q-4.4-2.5-4.5 2.5Q-8-3.8-17.8-1.5Z', shade) +
            line('M-18.2-1.8Q-8.5-4.6-5 2.6L-3.9 6.2', INK, 1.7) +
            line('M-15 1Q-11 5.2-5.5 3', INK, 0.9)
    )
  );
}

/** A goat's head, long and narrow, the middle of its eyes at (0, 0): solemn, or laughing (glad). (Its horns go through its cap: they're apart.) */
function goatHead(glad) {
  const [fur, shade, light] = ['#b98a5c', '#936640', '#f2e8d6'];
  return (
    // ears, hanging out to the sides
    both(
      area('M-12-11C-19-15-30-12-36-2C-29 3.5-19 2-12.5-3Z', shade) +
        area('M-15-8C-21-10-28-8-32.5-2.5C-26 .5-19-1-15-5Z', '#e0b097')
    ) +
    (glad ? area('M-9.5 24Q-9 39 0 40Q9 39 9.5 24Z', light) : '') +
    area(
      'M0-22C9-22 14.5-18 15.5-10C16.5-3 15 4 13 11C11.5 17 12 22 10.5 27C8 33 4 34 0 34S-8 33-10.5 27C-12 22-11.5 17-13 11C-15 4-16.5-3-15.5-10C-14.5-18-9-22 0-22Z',
      fur
    ) +
    area(
      'M6-21C11-19.5 14.7-16 15.5-10C16.5-3 15 4 13 11C11.5 17 12 22 10.5 27C9.5 29.5 8.5 31 7 32C8 24 6 16 9 6C11-3 11-14 6-21Z',
      shade,
      0.65
    ) +
    // the white down its nose
    area(
      'M0-22C3-22 4.5-14 4-4C3.6 4 5 10 8 17C10.5 22 11 25 10.5 27C8 33 4 34 0 34S-8 33-10.5 27C-11 25-10.5 22-8 17C-5 10-3.6 4-4-4C-4.5-14-3-22 0-22Z',
      light
    ) +
    (glad
      ? area('M-7.5 28.5Q0 31.5 7.5 28.5Q7 37 0 38Q-7 37-7.5 28.5Z', '#6d1f22') +
        area('M-3.6 34Q0 32.4 3.6 34L3 37.3Q0 38.3-3 37.3Z', '#ec8a80') +
        area('M-3 29.7Q0 30.5 3 29.7V32.2H-3Z', '#fff') +
        line('M0 25V29.5M-8.5 27.5Q-4 31 0 29.5Q4 31 8.5 27.5', INK, 1.3)
      : line('M0 25V29M0 29Q-3.5 31.5-7 29.5M0 29Q3.5 31.5 7 29.5', INK, 1.4)) +
    area('M-6.5 20.5Q0 17 6.5 20.5Q5.5 25 0 26Q-5.5 25-6.5 20.5Z', '#a86a5c') +
    both(
      line('M-4.6 21.5Q-3 20.8-2.2 23', '#4e2a24', 1.4) +
        (glad
          ? line('M-14.5 1.5Q-10-5-5.5 1.5', INK, 1.9)
          : area('M-15.5-.5Q-10-7-4.5 1Q-10 6-15.5-.5Z', '#fdf3dc') +
            oval(-10, 0, 3, '#d9a035', 3.2) +
            oval(-10, 0.1, 2, INK, 1.7) +
            area('M-16-.5Q-10-8-4 1Q-9.5-2.9-16-.5Z', shade) +
            line('M-16-.6Q-10-3.7-4.2 1.1', INK, 1.5))
    )
  );
}

/** A sheep's face, the middle of its eyes at (0, 0), with paint on its eyelids and drops in its ears: solemn, or laughing (glad). */
function sheepFace(glad) {
  const [fur, shade, light] = ['#a07f74', '#7b5d56', '#b99a8e'];
  return (
    both(
      area('M-11-9.5C-18-15-28-13-33-5C-27 1-17 .5-11.5-3.5Z', shade) +
        area('M-15.5-7.5C-20-11-26-9.5-29.5-5C-25-1.5-19-1.8-15.5-4.5Z', '#d59a96') +
        line('M-30-4V-1', '#e6b751', 1) +
        area(ring(-30, 1.4, 2.3), '#7fd0b5')
    ) +
    (glad ? area('M-7.5 14Q-7 27.5 0 28Q7 27.5 7.5 14Z', fur) : '') +
    area(
      'M0-17C8.5-17 13-13 13.5-6C14 2 11.5 8 10 14C9 21 5 24 0 24S-9 21-10 14C-11.5 8-14 2-13.5-6C-13-13-8.5-17 0-17Z',
      fur
    ) +
    area(
      'M5-16.3C10.5-15 13.1-12 13.5-6C14 2 11.5 8 10 14C9.3 19 7.2 21.9 4.5 23.2C7 17 6 9 8 2C9.5-5 9-12 5-16.3Z',
      shade,
      0.7
    ) +
    line('M-2.5-9Q-3.5 1-4 8', light, 3.4, 0.7) +
    (glad
      ? area('M-6 18.5Q0 21 6 18.5Q5.5 25.5 0 26.3Q-5.5 25.5-6 18.5Z', '#5b1a20') +
        area('M-3.2 23.2Q0 21.5 3.2 23.2Q2.5 25.9 0 26.1Q-2.5 25.9-3.2 23.2Z', '#ec8a80') +
        line('M0 15.5V19.2M-7 17.6Q-3 20.6 0 19.2Q3 20.6 7 17.6', INK, 1.3)
      : line('M0 15.5V19M0 19Q-2.7 21.2-5.6 19.4M0 19Q2.7 21.2 5.6 19.4', INK, 1.4)) +
    area('M-5 11.5Q0 9 5 11.5Q4 15.5 0 16.5Q-4 15.5-5 11.5Z', '#e8a7a4') +
    both(
      line('M-3.2 12.5L-1.7 13.6', '#7c3d42', 1.2) +
        oval(-9, 7.5, 2.8, '#d9736f', 1.9, 0.45) +
        (glad
          ? line('M-12.2 .5Q-8.3-5-4.2 .5M-12.5-.3L-14.3-1.8', INK, 1.7)
          : area('M-12.8-.3Q-8.5-6.6-3.4 .8Q-8.5 5.2-12.8-.3Z', '#fdf8ee') +
            oval(-7.9, -0.2, 2.7, '#4d6f5e', 2.9) +
            oval(-7.9, -0.1, 1.5, INK, 1.7) +
            oval(-8.9, -1.1, 0.7, '#fff') +
            area('M-13.2-.3Q-8.5-7.6-3-.2Q-8-3-13.2-.3Z', '#d69a94') +
            line('M-14.8-1.6L-13.1-.6Q-8-3.7-3.2 .9', INK, 1.4))
    ) +
    // (its beauty spot)
    area(ring(7.2, 13.5, 0.95), '#1d1113')
  );
}

// a gown with puffed sleeves, slashed with cream, and a jewelled front
const GOWN =
  area('M4 124C4 106 18 94 36 90H64C82 94 96 106 96 124Z', '#2f6f68') +
  area(
    'M4 124C4 104 14 97 26 95C32 104 32 116 29 124ZM96 124C96 104 86 97 74 95C68 104 68 116 71 124Z',
    '#3f8a80'
  ) +
  line(
    'M12 106Q16 113 14 123M21 100Q25 110 23 123M88 106Q84 113 86 123M79 100Q75 110 77 123',
    '#f3dfb0',
    2.4
  ) +
  area('M40 90H60L54 124H46Z', '#e3c98f') +
  line('M42 98L58 104M58 98L43 105M44 108L56 114M56 108L45 115', '#a8742f', 1) +
  area(ring(50, 101, 2) + ring(50, 111.5, 1.8), '#b3283a');

// the great ruff that goes with it
const RUFF =
  oval(50, 82, 35, '#b9ae97', 14.5) +
  oval(50, 80.5, 35, '#fbf7ec', 14) +
  line(
    Array.from({ length: 22 }, (_, i) => {
      // one fold of it, from the neck out to its edge
      const a = (i / 22) * Math.PI * 2;
      return `M${fx(50 + Math.cos(a) * 15)} ${fx(80 + Math.sin(a) * 5)}L${fx(50 + Math.cos(a) * 33)} ${fx(80.5 + Math.sin(a) * 13)}`;
    }).join(''),
    '#cfc5ae',
    1.3
  );

// a captain's coat, with epaulettes and a medal
const COAT =
  area('M4 124C4 104 20 94 36 90H64C80 94 96 104 96 124Z', '#234a5c') +
  area('M50 92L30 92C34 104 40 116 44 124H56C60 116 66 104 70 92Z', '#f1ead8') +
  area('M36 90L27 95L41 124H47ZM64 90L73 95L59 124H53Z', '#18333f') +
  line('M36.5 90L47 123M63.5 90L53 123', '#e6b751', 2) +
  area(ring(50, 104, 1.7) + ring(50, 113, 1.7) + ring(50, 121, 1.7), '#d9a441') +
  [-1, 1]
    .map(
      // (one epaulette: on the left for -1, on the right for 1)
      (s) =>
        line([0, 1, 2, 3, 4].map((i) => `M${50 + s * (27 + i * 4.2)} 99v9`).join(''), '#b9832f', 2.6) +
        area(
          `M${50 + s * 24} 100Q${50 + s * 26} 91 ${50 + s * 38} 93Q${50 + s * 48} 95 ${50 + s * 47} 102Q${50 + s * 36} 98 ${50 + s * 24} 100Z`,
          '#edc566'
        )
    )
    .join('') +
  area('M72 108H80V114L76 117L72 114Z', '#a8322e') +
  area(ring(76, 119.5, 3.4), '#edc566');

const CRAVAT =
  area('M39 84Q50 92 61 84L64 93Q50 101 36 93Z', '#fffdf5') +
  area('M45 90Q50 88 55 90L58 106Q50 110 42 106Z', '#fffdf5') +
  line('M47 93L45.5 105M50 92V107M53 93L54.5 105', '#cfc6b0', 1);

/** The cockade on a captain's hat, its middle at (x, y). */
function cockade(x, y) {
  return area(ring(x, y, 5), '#f1ead8') + area(ring(x, y, 3.2), '#234a5c') + area(ring(x, y, 1.4), '#e6b751');
}

// a scholar's robe, edged with fur
const ROBE =
  area('M4 124C4 104 18 95 34 90H66C82 95 96 104 96 124Z', '#38543a') +
  area(
    'M34 88C26 92 22 104 24 124H40C36 112 38 98 44 92ZM66 88C74 92 78 104 76 124H60C64 112 62 98 56 92Z',
    '#b48a56'
  ) +
  line('M28 100L33 98M26 108L32 106M26 116L33 114M72 100L67 98M74 108L68 106M74 116L67 114', '#8a6438', 1.6);

/** A duchess's dress with a lace collar, `skin` the colour of what's above it. */
function dress(skin) {
  return (
    area('M8 124C8 106 22 98 38 94H62C78 98 92 106 92 124Z', '#b8586e') +
    area('M32 97Q50 116 68 97L62 94H38Z', skin) +
    area('M30 97Q50 121 70 97L74 100Q50 130 26 100Z', '#fbf7ec') +
    line('M34 104L32 108M41 111L39.5 115M50 114V118M59 111L60.5 115M66 104L68 108', '#cfc5ae', 1.1) +
    area('M50 113L56 118L50 124L44 118Z', '#7fd0b5')
  );
}

// her tall white hair, and the ship that sails on it, on a sea of curls
const TALL_HAIR = area(
  'M30 74C22 66 24 54 28 48C20 40 24 28 32 26C32 16 42 13 50 16C58 13 68 16 68 26C76 28 80 40 72 48C76 54 78 66 70 74Z',
  '#e9e4da'
);

const SHIP =
  area('M38 13H62Q60 20 55 20.5H45Q40 20 38 13Z', '#8a5430') +
  area('M38 13H62L61.3 15.5H38.7Z', '#e6b751') +
  line('M46 13V2M54 13V3.5', '#5b3820', 1.2) +
  area('M47 2.5Q54 5 47.5 10.5ZM55 4Q61 6 55.5 11ZM45 4Q40 6 41 11H45Z', '#fffdf5') +
  line('M30 23Q34 19 38 22T46 22T54 22T62 22T70 23', '#fffdf6', 2.6);

/** A curl of that hair, its middle at (x, y). */
function curl(x, y) {
  return oval(x, y, 5, '#f7f4ec', 4.3) + line(`M${x - 2.5} ${y}q2.5-3 5 0`, '#c2baa9', 1);
}

// Their right hands, drawn about where the two meet at (0, 0) as they clap.
/** A paw (`skin`: its colour and its shade). */
function paw([skin, shade]) {
  return (
    area('M0-3C0-11 5-15 10-14C16-13 18-5 16 3L15 11H4C1 7 0 2 0-3Z', skin) +
    line('M4-13.5Q3-10 4-7M9-14.5V-8M13.5-12.5Q13-9 12.5-7', shade, 1.4)
  );
}

/** A hoof, cleft in two (`skin`: the colour of the leg, and its shade). */
function hoof([skin, shade]) {
  return (
    area('M2-6C1 1 2 7 4 11H15C17 6 17.5 0 16-6Z', skin) +
    area('M11-6C12.5 0 12 6 10.5 11H15C17 6 17.5 0 16-6Z', shade, 0.7) +
    area('M.8-4.5C-.5-12 3-19 8.4-19.2L9-14L9.6-19.2C15-19 18.5-12 17.2-4.5Q9-1.5 .8-4.5Z', '#3b2b2a') +
    line('M9-14V-4.5', '#1d1414', 1.2) +
    line('M3-7Q3-12.5 5.5-15.5', '#6d5550', 1.3)
  );
}

// Who's in the paintings. `skin`, `sleeve`, `cuff` and `hand` are for the hands
// that clap in the win; art(glad) draws the portrait, laughing if it's glad.
const SITTERS = {
  // a fox with a great ruff, and pearls across her brow
  vixen: {
    skin: ['#4a2c25', '#24130f'],
    hand: paw,
    sleeve: '#2f6f68',
    cuff: '#f6f0e2',
    // her portrait (glad: does she laugh, as in the win?)
    art: (glad) =>
      canvas('#2a2118') +
      GOWN +
      RUFF +
      put(foxHead(RED, glad), 50, 50, 1) +
      area(
        [
          [29.5, 34.5],
          [33.6, 37.2],
          [38, 39.2],
          [42.4, 40.6],
          [57.6, 40.6],
          [62, 39.2],
          [66.4, 37.2],
          [70.5, 34.5],
        ]
          .map(([x, y]) => ring(x, y, 1.9))
          .join(''),
        '#fff8ea'
      ) +
      area(ring(50, 41.4, 4), '#e6b751') +
      area(ring(50, 41.4, 2.3), '#b3283a') +
      oval(50, 47.2, 1.6, '#fff8ea', 2),
  },
  // an old sea captain, a fox going white about the eyes, his ears through his hat
  seaFox: {
    skin: ['#5a3022', '#2c1610'],
    hand: paw,
    sleeve: '#234a5c',
    cuff: '#e6b751',
    // his portrait (glad: does he laugh, as in the win?)
    art: (glad) =>
      canvas('#221f18') +
      COAT +
      area('M35 70Q35 85 26.5 94Q50 103 73.5 94Q65 85 65 70Z', RUSSET.shade) +
      put(CRAVAT, 0, 2, 1) +
      // the hat: behind his ears, then in front of them
      area('M8 40C20 19 36 11 50 11C64 11 80 19 92 40C78 34 64 33 50 33C36 33 22 34 8 40Z', '#1b191d') +
      area('M8 40C22 33 36 32 50 32C64 32 78 33 92 40C78 37 64 38 50 38C36 38 22 37 8 40Z', '#e6b751') +
      line('M17 30Q30 17 46 14.5', '#4a4650', 1.8) +
      put(foxHead(RUSSET, glad), 50, 55, 1) +
      area('M24 38Q50 26 76 38L74 44Q50 33 26 44Z', '#e6b751') +
      area('M27 38C32 24 42 17 50 17C58 17 68 24 73 38Q50 28 27 38Z', '#1b191d') +
      cockade(50, 25) +
      // his brows and whiskers
      put(
        both(
          line('M-18.5-7.5Q-12-13-5.5-5.5', '#f7f3e8', 3) +
            line('M-9 23Q-18 22.5-25 27M-9.5 25.5Q-17 27-22 32', '#f7f3e8', 1.1)
        ),
        50,
        glad ? 53.5 : 55,
        1
      ),
  },
  // a noble hound in a lace collar
  hound: {
    skin: ['#f0dcb8', '#c9a878'],
    hand: paw,
    sleeve: '#8d2430',
    cuff: '#fbf7ec',
    // its portrait (glad: is it happy, as in the win?)
    art: (glad) =>
      canvas('#1f2a24') +
      area('M6 124C6 104 20 95 34 91H66C80 95 94 104 94 124Z', '#8d2430') +
      line('M50 100V124', '#5d1420', 1.6) +
      area([104, 112, 120].map((y) => ring(44, y, 1.8) + ring(56, y, 1.8)).join(''), '#e6b751') +
      line('M30 96L40 124M70 96L60 124', '#e6b751', 2) +
      // the lace
      area(
        'M26 88Q50 78 74 88Q80 96 74 102Q68 97 62 104Q56 98 50 106Q44 98 38 104Q32 97 26 102Q20 96 26 88Z',
        '#fbf7ec'
      ) +
      line('M32 90L30 98M41 88L39 100M50 87V102M59 88L61 100M68 90L70 98', '#cfc5ae', 1.1) +
      // the head: cream, with brown over the eyes and long brown ears
      area(
        'M30 44C30 26 40 18 50 18C60 18 70 26 70 44C70 52 66 58 64 64C62 78 58 84 50 84C42 84 38 78 36 64C34 58 30 52 30 44Z',
        '#f0dcb8'
      ) +
      area(
        'M50 18C60 18 70 26 70 44C70 52 66 58 63 60C56 56 54 46 53.5 36Q53 26 50 18ZM50 18C40 18 30 26 30 44C30 52 34 58 37 60C44 56 46 46 46.5 36Q47 26 50 18Z',
        '#9a5a30'
      ) +
      area(
        'M32 28C22 24 15 32 14 46C13 62 16 76 24 78C32 78 35 62 33 48Q32 36 37 26ZM68 28C78 24 85 32 86 46C87 62 84 76 76 78C68 78 65 62 67 48Q68 36 63 26Z',
        '#6b3a1e'
      ) +
      line('M22 40Q18 56 23 70M78 40Q82 56 77 70', '#8a4f2a', 2) +
      // muzzle, nose, mouth
      oval(43.5, 70, 9.5, '#fbeed2', 8.5) +
      oval(56.5, 70, 9.5, '#fbeed2', 8.5) +
      area('M43 59Q50 55 57 59Q57 65 50 68Q43 65 43 59Z', '#1f1614') +
      oval(47.5, 59.5, 2, '#6b5a54', 1.2) +
      (glad
        ? area('M41 74Q50 78 59 74Q58 80 55 82Q55 92 50 92Q45 92 45 82Q42 80 41 74Z', '#5d1f1c') +
          area('M46 79Q50 81 54 79V87Q54 91.5 50 91.5Q46 91.5 46 87Z', '#e8857c') +
          line('M50 82V88', '#c25d58', 1)
        : line('M50 68V73M50 73Q46 78 40 75.5M50 73Q54 78 60 75.5', '#5a3a28', 1.5)) +
      area(ring(39, 71, 0.8) + ring(42, 74, 0.8) + ring(61, 71, 0.8) + ring(58, 74, 0.8), '#a88a60') +
      (glad
        ? line('M36.5 46.5q4-5.5 8 0M55.5 46.5q4-5.5 8 0', '#1f1614', 2)
        : oval(40.5, 46, 3.7, '#1f1614', 4) +
          oval(59.5, 46, 3.7, '#1f1614', 4) +
          oval(39.3, 44.5, 1.2, '#ffffff') +
          oval(58.3, 44.5, 1.2, '#ffffff') +
          line('M36 43.5Q40.5 40.5 45 43.5M55 43.5Q59.5 40.5 64 43.5', '#5a2f18', 1.8)) +
      line(
        glad ? 'M35 37Q39 33 44 36M56 36Q61 33 65 37' : 'M36 38Q40 36 44 39M56 37Q60 33 65 36',
        '#f0dcb8',
        2
      ),
  },
  // a learned goat with a long white beard, its horns through its cap
  goat: {
    skin: ['#b98a5c', '#936640'],
    hand: hoof,
    sleeve: '#38543a',
    cuff: '#b48a56',
    // its portrait (glad: does it laugh, as in the win?)
    art: (glad) =>
      canvas('#2b1c14') +
      ROBE +
      area('M41 66H59C60 78 63 88 67 94Q50 104 33 94C37 88 40 78 41 66Z', '#936640') +
      // the beard, down to its chest
      area('M40 74C38 88 40 100 45 109Q50 121 55 109C60 100 62 88 60 74Q50 82 40 74Z', '#f4f0e6') +
      line('M44 86Q45 100 48.5 111M50 86V115M56 86Q55 100 51.5 111', '#cdc6b6', 1.3) +
      put(goatHead(glad), 50, 46, 1) +
      // round spectacles
      line(
        ring(39.8, 46.6, 6.6) +
          ring(60.2, 46.6, 6.6) +
          'M46.4 45.5Q50 43.5 53.6 45.5M33.2 45.5L31 44M66.8 45.5L69 44',
        '#dcae52',
        1.5
      ) +
      // a soft red cap, fallen to one side, the horns, and a feather
      area('M33 33C27 18 40 9 55 10C74 11 84 22 78 32C74 36 68 34 66 31Q50 25 33 33Z', '#a3302c') +
      area('M78 32C84 22 74 12 55 10C69 15 74 24 66 31C68 34 74 36 78 32Z', '#7a1f20') +
      line('M33.5 32.5Q50 25.5 67 31', '#6e1a1c', 3) +
      line('M39 22Q45 14 55 14', '#d0584c', 1.8) +
      put(
        both(
          area('M-12.5-17C-14-28-19-36-28-41C-17-42-6-34-4.5-20Q-8-21-12.5-17Z', '#b9a07a') +
            line('M-12.5-23L-6-25.5M-14.7-28.5L-8.7-31.5M-18-33.5L-12.8-36.5', '#8d744f', 1.3)
        ),
        50,
        46,
        1
      ) +
      area('M66 20C76 8 89 5 96 7C93 16 83 22 68 24Z', '#f1ead8') +
      line('M68 22.5Q82 15 93.5 8.5', '#b7a684', 1.1),
  },
  // a duchess, a sheep: her wool's done up so high that there's a ship sailing on it
  ewe: {
    skin: ['#a07f74', '#7b5d56'],
    hand: hoof,
    sleeve: '#b8586e',
    cuff: '#fbf7ec',
    // her portrait (glad: does she laugh, as in the win?)
    art: (glad) =>
      canvas('#232a30') +
      dress('#efe9dd') +
      // the wool of her neck, and a choker
      area('M39 78H61Q64 90 60 99Q50 105 40 99Q36 90 39 78Z', '#e4dccd') +
      line('M40 98.5q2.5-3.5 5 0t5 0t5 0t5 0', '#c2baa9', 1.3) +
      line('M38.5 91Q50 96 61.5 91', '#1b191d', 3) +
      area(ring(50, 94, 2.2), '#7fd0b5') +
      TALL_HAIR +
      line(
        'M30 34Q36 28 42 33T54 32T68 34M27 44Q34 38 41 41M59 41Q66 38 73 44M36 24Q43 19 50 23T64 24',
        '#c2baa9',
        1.6
      ) +
      [31, 69].map((x) => curl(x, 70.5) + curl(x + (x < 50 ? 2 : -2), 78)).join('') +
      put(sheepFace(glad), 50, 63.5, 1) +
      // the wool over her brow
      area(
        'M34 53.5C31 47.5 33 41.5 38 40.5C40 35.5 47 34.5 50 37.5C53 34.5 60 35.5 62 40.5C67 41.5 69 47.5 66 53.5C64 56.5 60 55.5 59 52.5C57 55.5 52 55.5 50 52.5C48 55.5 43 55.5 41 52.5C40 55.5 36 56.5 34 53.5Z',
        '#fbf8f0'
      ) +
      line('M37 48.5q3-4 5.5 0M46.5 47.5q3.5-4 7 0M57.5 48.5q3-4 5.5 0', '#c2baa9', 1.4) +
      SHIP,
  },
};

/** The right hand of somebody clapping, in its sleeve (`sitter`: one of SITTERS), drawn about where the palms meet at (0, 0). */
const palm = ({ skin, sleeve, cuff, hand }) =>
  area('M3 15H17L24 44H4Z', sleeve) + area('M2 10Q10 6.5 18 11L18.5 18Q10 14 3 17.5Z', cuff) + hand(skin);

// The gold frame round a painting: its opening is 100 x 124 at (0, 0), and it's 13 wide all round.
const FRAME = (() => {
  /** A rim round the opening, from `a` out to `b`, in the colour `c`, its corners rounded by `q`. */
  const rim = (a, b, c, q = 0) =>
    `<path d="M${-b + q} ${-b}H${100 + b - q}Q${100 + b} ${-b} ${100 + b} ${-b + q}V${124 + b - q}Q${100 + b} ${124 + b} ${100 + b - q} ${124 + b}H${-b + q}Q${-b} ${124 + b} ${-b} ${124 + b - q}V${-b + q}Q${-b} ${-b} ${-b + q} ${-b}ZM${-a} ${-a}V${124 + a}H${100 + a}V${-a}Z" style="fill:${c};fill-rule:evenodd"/>`;
  // the leaves at a corner, for the top left one
  const leaf =
    area(
      'M-16-4C-18-14-14-18-4-16C6-16 14-13 22-14C16-8 8-5 0-4C-2 2-5 10-12 20C-14 12-14 4-16-4Z',
      '#8a6224'
    ) +
    area(
      'M-14.5-5C-16-13-13-16-5-14.5C4-14.5 11-12 18-12.5C12-8.5 6-6.5-1.5-5.5C-3.5 0-6 7-11.5 16C-12.5 9-13 2-14.5-5Z',
      '#e2b757'
    ) +
    line('M-11-11Q-3-9 12-11.5M-11-11Q-9-2-11 11M-10.5-10.5L-3-6', '#8a6224', 1.2) +
    oval(-10.5, -10.5, 2.6, '#fbe6a4');
  return (
    rim(0, 13, '#a87a2e', 3) +
    rim(9.5, 13, '#d8a948', 3) +
    rim(3.5, 9.5, '#c4933c') +
    rim(0, 3.5, '#7a551f') +
    line('M-12-11.5H112M-12 135V-11.5', '#fbe6a4', 1.2, 0.85) +
    line('M-3 127H103V-3', '#fbe6a4', 1, 0.6) +
    `<path d="M-6.5-6.5H106.5V130.5H-6.5Z" style="stroke:#f3d584;stroke-width:2.6;stroke-linecap:round;stroke-dasharray:0 6.85"/>` +
    put(leaf, 0, 0, 1) +
    put(leaf, 100, 0, -1, 1) +
    put(leaf, 0, 124, 1, -1) +
    put(leaf, 100, 124, -1) +
    // its name plate
    block(34, 128, 32, 7, '#7a551f', 1.5) +
    block(35, 128.6, 30, 5.4, '#efcf82', 1) +
    line('M39 131.3H61', '#8a6224', 1)
  );
})();

/** Somebody's painting (`sitter`: one of SITTERS) in its frame, the canvas's corner at (0, 0), and the shadow it throws on the wall. */
const painting = (sitter) =>
  area('M-11-6H117V145H-11Z', '#000', 0.34) +
  sitter.art(false) +
  block(0, 0, 100, 124, 'url(#museum-varnish)') +
  FRAME;

const STAR = 'M0-5L1.5-1.7L5-1.5L2.3.8L3.2 4.2L0 2.3L-3.2 4.2L-2.3.8L-5-1.5L-1.5-1.7Z';

// the uniform: all but that arm
const UNIFORM =
  // legs and shoes
  area('M-15-62H15L13-4H2L0-44L-2-4H-13Z', '#26322d') +
  area('M4-62H15L13-4H8Z', '#18211d') +
  area('M-19-1Q-19-8-10-8H-1V0H-19ZM19-1Q19-8 10-8H1V0H19Z', '#15110f') +
  // the jacket
  area('M-20-98Q-20-108-8-110H8Q20-108 20-98L18-56H-18Z', '#3d5147') +
  area('M8-110Q20-108 20-98L18-56H8Q12-84 8-110Z', '#2b3a33') +
  area('M-6-110L0-98L6-110Z', '#f4eee0') +
  area('M-2-108H2L3-92L0-87L-3-92Z', '#8a2a2a') +
  line('M-7-110L0-95V-58M7-110L0-95', '#24302a', 1.6) +
  area(ring(3.5, -84, 1.5) + ring(3.5, -76, 1.5) + ring(3.5, -68, 1.5), '#e6b751') +
  area('M-18-66H18.5V-60H-18.5Z', '#1a1512') +
  block(-4, -67, 8, 8, '#e6b751', 1) +
  block(-2, -65, 4, 4, '#1a1512') +
  area('M-15-93H-7V-91H-15ZM-14-91H-8V-84H-14Z', '#2b3a33') +
  put(area(STAR, '#e6b751'), -11, -95, 0.8) +
  // the arm that's on the hip, and the keys hanging beside it
  line('M18-101L29-84L20-68', '#33443b', 9.5) +
  line('M19-103L29.5-85', '#4a6154', 2.2, 0.8) +
  line(ring(12, -53, 4), '#e6b751', 1.4) +
  line('M10-50L7.5-40M12.5-49L12.5-39M15-50.5L17.5-41', '#d3d9dc', 1.8);

const BADGER = { white: '#f3efe8', grey: '#8c8b8e', black: '#211d20', claw: '#cfc8bd' };

const GUARD =
  UNIFORM +
  // the paw on the hip
  oval(18.5, -66.5, 4.8, BADGER.black, 4.2) +
  line('M14.5-65L12.8-63M15.5-63.3L14.3-61', BADGER.claw, 1.1) +
  // the fur of its neck, its ears
  area('M-12-114H12L9-105Q0-99-9-105Z', BADGER.grey) +
  both(oval(-16.5, -129.5, 4.6, BADGER.black, 4.8) + oval(-17, -130.5, 2.8, BADGER.white, 2.6)) +
  // its head: white, with grey cheeks and a black stripe down over each eye
  area(
    'M0-139C10-139 16.5-133 17.5-125C19.5-121 19-116.5 21-112.5C17-112 14-109.5 11-107.5C7-104 3-102.5 0-102.5S-7-104-11-107.5C-14-109.5-17-112-21-112.5C-19-116.5-19.5-121-17.5-125C-16.5-133-10-139 0-139Z',
    BADGER.white
  ) +
  both(
    area(
      'M-17.5-125C-19.5-121-19-116.5-21-112.5C-17-112-14-109.5-11-107.5C-12.5-111-15.5-118-17.5-125Z',
      BADGER.grey
    ) +
      area(
        'M-14.5-133.5C-9.5-137.5-6.5-132-5.5-125C-4.8-120-4-115-2.8-111.5C-6.5-111-10.5-113.5-12.8-118C-15.5-123-17-130-14.5-133.5Z',
        BADGER.black
      )
  ) +
  area(
    'M6-138Q16.5-135 17.5-125C19.5-121 19-116.5 21-112.5C17-112 14-109.5 11-107.5C16-116 14-131 6-138Z',
    '#5b5560',
    0.35
  );

// its face as it looks at what the light's on, and in the win; its nose; and the cap
const GUARD_EYES =
  both(oval(-8.5, -122, 2.7, '#f6e7bf', 2.9)) +
  oval(-9.3, -121.8, 1.6, '#120e10', 1.9) +
  oval(7.7, -121.8, 1.6, '#120e10', 1.9) +
  line('M0-109V-106.5M0-106.5Q-2.5-104.8-5-106.3M0-106.5Q2.5-104.8 5-106.3', BADGER.black, 1.2);

const GUARD_GLAD =
  both(line('M-11.5-120.5Q-8.5-125.5-5.8-120.5', '#f6e7bf', 1.8)) +
  area('M-6.5-108Q0-105.5 6.5-108Q6-99.5 0-98.8Q-6-99.5-6.5-108Z', '#6d1f22') +
  area('M-3.6-102.5Q0-104.5 3.6-102.5Q2.6-99.2 0-99Q-2.6-99.2-3.6-102.5Z', '#ec8a80');

const GUARD_NOSE =
  area('M-4.6-112.5Q0-115.5 4.6-112.5Q4.2-108.5 0-107.3Q-4.2-108.5-4.6-112.5Z', '#17100f') +
  oval(-1.5, -112.3, 1.5, '#8d8080', 0.8);

const CAP =
  area('M-14.5-129Q-15-134-13-136H13Q15-134 14.5-129Q0-133.5-14.5-129Z', '#1f2925') +
  area('M-13-135Q-19-139-17-143Q-10-151 0-151Q10-151 17-143Q19-139 13-135Q0-139-13-135Z', '#3d5147') +
  area('M4-150.5Q12-149 17-143Q19-139 13-135Q9-136.5 5-137Q9-143 4-150.5Z', '#2b3a33') +
  area('M-15-129.5Q0-135 15-129.5Q14-126 10-126Q0-130-10-126Q-14-126-15-129.5Z', '#0f0d0c') +
  line('M-12-129.5Q0-133 12-129.5', '#4b5652', 1.1) +
  put(area(STAR, '#efcf82'), 0, -142, 1);

/** The guard's other arm, held straight out to the left from the shoulder at (0, 0), and the flashlight, its lens at (-58, 0). `hand`: what holds it. */
const guardArm = (hand) =>
  line('M0 0L-27 1', '#3d5147', 10.5) +
  line('M-1-3L-26-2.5', '#526b5e', 2.4, 0.9) +
  block(-32, -4, 5, 10, '#f4eee0', 1.5) +
  block(-46, -4, 20, 8, '#23262a', 2) +
  line('M-43-2H-30', '#6b737a', 1.4) +
  hand +
  area('M-46-4.5L-57-8V8L-46 4.5Z', '#3a4046') +
  area('M-46-4.5L-57-8V-4L-46-1.5Z', '#7d868d') +
  oval(-57.5, 0, 2, '#fff8dc', 8);

const GUARD_PAW =
  oval(-34.5, 1, 5.2, BADGER.black) +
  line('M-38.5-2.3L-40.8-2.8M-39-.2H-41.4M-38.5 2L-40.6 2.8', BADGER.claw, 1.2);

const STEEL = ['#87939c', '#4f5a63', '#c9d3d9', '#2a3238'];

// A knight's suit of armour with a halberd, 200 tall with its foot, standing on (0, 0) (its visor and plume are apart: they move).
const ARMOUR = (() => {
  const [c, shade, light, gap] = STEEL;
  return (
    // what it stands on
    area('M-38-12H38L42 0H-42Z', '#4b2417') +
    area('M-38-12H38L38.8-9.5H-38.8Z', '#8a4c30') +
    // the halberd
    line('M37-14V-186', '#5b3820', 3.6) +
    line('M36-16V-184', '#8d5f38', 1.1) +
    area('M37-206L41-190L38.5-176H35.5L33-190Z', light) +
    area('M39-184Q54-190 58-178Q56-166 39-168Z', c) +
    area('M39-184Q54-190 58-178L55-177Q50-184 39-180Z', light) +
    area('M35-182L22-176L35-170Z', shade) +
    // legs: foot, shin, knee, thigh
    both(
      area('M-28-12Q-29-19-20-21H-9V-12Z', c) +
        area('M-28-12Q-28-15-22-16H-9V-12Z', shade) +
        area('M-21-20Q-25-38-20-54H-7Q-5-38-9-20Z', c) +
        area('M-12-20Q-10-38-12-54H-7Q-5-38-9-20Z', shade) +
        line('M-18-24Q-21-38-17-51', light, 2) +
        area('M-23-62Q-24-52-14-51Q-4-52-5-62Q-14-68-23-62Z', c) +
        area('M-14-51Q-4-52-5-62L-9-64Q-9-55-14-51Z', shade) +
        oval(-15.5, -59, 3, light, 2.4) +
        area('M-24-92L-22-63H-6L-2-92Z', c) +
        area('M-10-92L-10-63H-6L-2-92Z', shade) +
        line('M-20-88L-18.5-67', light, 2)
    ) +
    // the skirt of plates, the breastplate with its ridge
    area('M-25-104H25L28-84Q14-78 0-82Q-14-78-28-84Z', c) +
    line('M-26-97Q0-91 26-97M-27-90.5Q0-84.5 27-90.5M0-104V-83', gap, 1.5) +
    area('M4-104H25L28-84Q18-80 10-80Q8-94 4-104Z', shade, 0.8) +
    area('M-28-146Q-30-118-20-104H20Q30-118 28-146Q14-152 0-150Q-14-152-28-146Z', c) +
    area('M0-150Q14-152 28-146Q30-118 20-104H0Q8-128 0-150Z', shade) +
    line('M-22-140Q-23-122-17-110', light, 3) +
    line('M0-149Q3-126 0-105', light, 1.4, 0.8) +
    line('M-22-108Q0-102 22-108', '#c9973f', 2.2) +
    // arms: shoulder, upper arm, elbow, gauntlet
    both(
      area('M-27-150Q-44-150-45-134Q-43-126-33-126Q-26-136-27-150Z', c) +
        area('M-45-134Q-43-126-33-126Q-28-132-27.5-140Q-36-130-45-134Z', shade) +
        line('M-41-140Q-38-146-30-146.5', light, 2.2) +
        area('M-42-128H-31L-32-112H-41Z', shade) +
        oval(-36.5, -109, 6.5, c, 6) +
        oval(-38, -111, 2.4, light, 2) +
        area('M-42-104H-31L-30.5-88H-41Z', c) +
        line('M-39-102V-90', light, 1.6)
    ) +
    area('M-43-90H-30L-31-78Q-37-73-42-78Z', shade) +
    line('M-41-86H-32M-41-82H-32', light, 1) +
    area('M29-94H44L43-80Q37-74 31-80Z', c) +
    line('M31-89H43M31-85H43', gap, 1.2) +
    // the neck
    area('M-13-160H13L17-147Q0-141-17-147Z', shade) +
    line('M-15-150Q0-144 15-150', light, 1.4, 0.8)
  );
})();

// Its helmet: the skull of it, and the visor that lifts (about its hinges at (0, -176)).
const HELM =
  area('M-15-160Q-19-184-10-193Q0-199 10-193Q19-184 15-160Q0-154-15-160Z', '#1a2025') +
  area(
    'M-15-160Q-19-184-10-193Q0-199 10-193Q19-184 15-160L11-159Q14-178 8-184H-8Q-14-178-11-159Z',
    STEEL[0]
  ) +
  area('M4-196Q8-195 10-193Q19-184 15-160L11-159Q14-178 8-184Q9-191 4-196Z', STEEL[1]) +
  line('M-11-181Q-10-190-3-193', STEEL[2], 2.2) +
  line('M0-196V-184', STEEL[3], 1.4);

const VISOR =
  area('M-14-184Q0-190 14-184L15-172Q9-160 0-155Q-9-160-15-172Z', STEEL[0]) +
  area('M0-187.5Q8-187 14-184L15-172Q9-160 0-155Z', STEEL[1]) +
  line('M-11-178Q0-182-1-181M1-181Q6-180 11-178', '#0f1316', 2.8) +
  line('M-11.5-181.5Q-6-184.5 0-185', STEEL[2], 1.5) +
  line('M-8-170V-167M-4.5-168V-164M4.5-168V-164M8-170V-167', '#0f1316', 1.5) +
  area(ring(-14, -178, 2.4) + ring(14, -178, 2.4), '#c9973f');

const PLUME =
  area(
    'M0-194C-3-206-14-214-24-208C-32-203-32-192-28-184C-24-192-16-196-10-194C-6-192-3-192 0-194Z',
    '#a8322e'
  ) + line('M-2-196C-8-206-18-208-25-200M-7-197C-13-201-20-200-25-193', '#d9604f', 1.8);

// A gramophone, 74 wide, standing on (0, 0): its box and turntable, and its horn (which throbs in the win, about its elbow).
const GRAMOPHONE =
  area('M-34-20H34L37 0H-37Z', '#5a2a1a') +
  area('M-34-20H34L34.5-16H-34.5Z', '#a35a38') +
  area('M8-20H34L37 0H8Z', '#3f1b10', 0.6) +
  block(-24, -13, 26, 8, '#7a3b24', 1.5) +
  line('M-22-9H0', '#c9973f', 1.3) +
  line('M37-10H44V-16', '#c9973f', 2.4) +
  oval(44, -18, 2.6, '#2b1710') +
  oval(-6, -21, 26, '#1a1412', 5.5) +
  oval(-6, -22, 25, '#2d2624', 5) +
  line('M-24-22.5A18 3.3 0 0 1 12-22.5M-18-22A12 2.2 0 0 0 6-22', '#5b524e', 0.9) +
  oval(-6, -22, 7, '#a8322e', 1.6) +
  // the arm that holds the needle, and the bracket at the back
  line('M26-20V-34Q26-42 17-42', '#8a6420', 5) +
  line('M25-21V-34Q25-40.5 17-40.5', '#edc566', 1.8) +
  line('M17-42Q8-42 4-30L2-24', '#b98a35', 3) +
  oval(2, -25, 3, '#edc566', 2);

const HORN =
  // from the elbow up, opening like a morning glory: its outside, its petals, its throat
  area('M14-44C14-60 6-66-4-74L20-92C24-76 24-58 21-41Z', '#b98a35') +
  area('M18-43C20-60 18-74 14-86L20-92C24-76 24-58 21-41Z', '#7a551f') +
  `<g transform="translate(2 -86) rotate(-34)">` +
  area(
    Array.from({ length: 9 }, (_, i) => {
      // one petal of the horn's edge, bulging out between two points of an oval
      const [a, b] = [i * 40, i * 40 + 40].map((t) => (t * Math.PI) / 180);
      const m = (a + b) / 2;
      return `${i ? '' : `M${fx(Math.cos(a) * 37)} ${fx(Math.sin(a) * 27)}`}Q${fx(Math.cos(m) * 44)} ${fx(Math.sin(m) * 33)} ${fx(Math.cos(b) * 37)} ${fx(Math.sin(b) * 27)}`;
    }).join('') + 'Z',
    '#edc566'
  ) +
  oval(0, 0, 34, '#c9973f', 24.5) +
  line(
    Array.from({ length: 9 }, (_, i) => {
      // a crease from the edge down into the throat
      const a = (i * 40 * Math.PI) / 180;
      return `M${fx(Math.cos(a) * 36)} ${fx(Math.sin(a) * 26)}Q${fx(Math.cos(a) * 20)} ${fx(Math.sin(a) * 14)} ${fx(Math.cos(a) * 8 + 3)} ${fx(Math.sin(a) * 6 + 2)}`;
    }).join(''),
    '#8a6420',
    1.4
  ) +
  oval(1, 1, 22, '#8a6224', 15.5) +
  oval(2, 1.5, 14, '#4a3010', 9.5) +
  oval(3, 2, 7.5, '#1a0f06', 5) +
  line('M-30-10A34 24 0 0 1-4-24.5', '#fff0b8', 2.4, 0.85) +
  '</g>';

// A fluted pillar of pale marble to stand things on, 60 wide and 74 tall, standing on (0, 0).
const PILLAR =
  area('M-30-10H30V0H-30Z', '#8f7f6f') +
  area('M-26-16H26L30-10H-30Z', '#b7a693') +
  area('M-21-62H21L23-16H-23Z', '#c9b9a5') +
  area('M6-62H21L23-16H8Z', '#8f7f6f') +
  line('M-15-60L-16-18M-8-60L-8.5-18M-.5-60V-18M7-60L7.5-18M14-60L15-18', '#7c6d5e', 1.6, 0.8) +
  area('M-26-68H26L21-62H-21Z', '#a89884') +
  area('M-30-74H30V-68H-30Z', '#d8cab6') +
  line('M-29.5-73.5H29.5', '#f1e6d6', 1.2);

// A marble bust on its foot, 52 wide and 78 tall, standing on (0, 0).
const BUST =
  area('M-13-7H13V0H-13Z', '#8f7f6f') +
  area('M-7-14H7L11-7H-11Z', '#b7a693') +
  area('M-26-18C-26-30-12-34-7-36H7C12-34 26-30 26-18Q14-10 0-11Q-14-10-26-18Z', '#d8cab6') +
  area('M7-36C12-34 26-30 26-18Q14-10 4-11Q14-22 7-36Z', '#a89884') +
  line('M-20-22Q-8-26-2-14M16-26Q6-22 0-13', '#9c8b78', 1.5) +
  area('M-7-44H7V-33Q0-29-7-33Z', '#b7a693') +
  oval(0, -55, 13, '#e2d5c2', 16) +
  area('M5-70Q14-66 13-54Q11-41 0-39Q9-46 8.5-56Q8-65 5-70Z', '#a89884') +
  // curls, a wreath, and a stern face
  area(
    [
      [-11, -63],
      [-8, -69],
      [-2, -72],
      [4, -71.5],
      [9, -68],
      [12, -62],
      [-13, -57],
    ]
      .map(([x, y]) => ring(x, y, 4.6))
      .join(''),
    '#cbbba6'
  ) +
  line(
    [
      [-11, -63],
      [-8, -69],
      [-2, -72],
      [4, -71.5],
      [9, -68],
      [12, -62],
    ]
      .map(([x, y]) => `M${x - 2} ${y + 1}q2-3 4 0`)
      .join(''),
    '#8f7f6f',
    1.1
  ) +
  line('M-13-61Q0-68 13-61', '#c9973f', 2.4) +
  line('M-9-57.5Q-6-59.5-2.5-57.5M2.5-57.5Q6-59.5 9-57.5', '#8f7f6f', 1.8) +
  line(
    'M-8.5-54Q-5.8-55.8-3-54M3-54Q5.8-55.8 8.5-54M0-55L-1.5-48.5H1.8M-3.5-44Q0-45.2 3.5-44',
    '#8f7f6f',
    1.3
  );

// Two brass posts' worth of the rope in front: a post, its ball at the top at (0, 0); and the velvet rope to the next, 100 on.
const POST =
  block(-3.4, 3, 6.8, 60, '#8a6420') +
  block(-3.4, 3, 2.6, 60, '#d8a948') +
  block(-5.5, 6, 11, 4, '#edc566', 1.5) +
  oval(0, -1, 6.4, '#c9973f') +
  oval(0, -1, 6.4, 'url(#museum-ball)') +
  oval(-2.2, -3.2, 1.7, '#fff6d8');

const ROPE =
  line('M4 8Q50 34 96 8', '#5a0f16', 7.6) +
  line('M4 7.2Q50 33 96 7.2', '#a3202e', 5.2) +
  '<path d="M4 6.2Q50 32 96 6.2" style="stroke:#e0596a;stroke-opacity:.75;stroke-width:2;stroke-dasharray:3.5 3"/>' +
  line('M2.5 8L9 11.2M97.5 8L91 11.2', '#edc566', 5);

// A pteranodon's skeleton, 300 across, hung on wires with its wings spread: its
// body here, about (0, 0), and one wing (the other is its mirror), about its shoulder at WING_AT.
const WING_AT = [9, -4];

const PTERO =
  // the neck, bent round to the left, and the long head with its crest
  backbone([
    [0, 14, 90, 9, 8, 5, 2, 0],
    [0, 5, 90, 9, 9, 6, 2, 0],
    [0, -4, 90, 9, 9.5, 6, 2, 0],
    [-2, -13, 78, 9, 8, 0, 0, 0],
    [-5, -21, 66, 9, 7.5, 0, 0, 0],
    [-10, -28, 50, 9, 7, 0, 0, 0],
  ]) +
  area(
    'M-12-36C-4-44 14-52 30-54C20-46 6-34-4-28C-10-25-18-26-26-28L-74-20Q-78-21-74-24L-34-37Q-22-42-12-36Z',
    BONE[0]
  ) +
  area('M-74-20Q-78-21-74-23.5L-30-31Q-18-34-8-31Q8-40 30-54C20-46 6-34-4-28C-10-25-18-26-26-28Z', BONE[1]) +
  oval(-18, -34, 3.6, HOLE, 3.2) +
  area('M-42-31L-28-35L-27-31L-40-28Z', HOLE) +
  area('M-24-25L-66-15Q-70-15-67-18L-24-29Z', BONE[1]) +
  // ribs, hips, a short tail, two small legs trailing
  line(
    'M-1-2C-13 0-15 12-8 20M1-2C13 0 15 12 8 20M-1 5C-11 7-13 16-7 23M1 5C11 7 13 16 7 23M-1 12C-8 14-9 20-5 26M1 12C8 14 9 20 5 26',
    BONE[1],
    3
  ) +
  line(
    'M-1-2.5C-13-.5-15 11.5-8 19.5M1-2.5C13-.5 15 11.5 8 19.5M-1 4.5C-11 6.5-13 15.5-7 22.5M1 4.5C11 6.5 13 15.5 7 22.5',
    BONE[0],
    1.9
  ) +
  area('M-7 26Q0 22 7 26L4 36H-4Z', BONE[0]) +
  line('M0 36V52', BONE[1], 2.4) +
  line('M-5 32L-14 52L-9 72M5 32L14 52L9 72', BONE[1], 4) +
  line('M-5 32L-14 52L-9 72M5 32L14 52L9 72', BONE[0], 2.6) +
  line('M-9 72L-13 79M-9 72L-8 80M9 72L13 79M9 72L8 80', BONE[0], 1.8);

const WING =
  // upper arm, forearm (two bones), then the one huge finger that held the wing
  line('M0 0L34 16', BONE[1], 6.4) +
  line('M0-.8L34 15', BONE[0], 4.4) +
  line('M34 16L76-10M36 18L77-7', BONE[1], 4.6) +
  line('M34 15L76-11M36 17L77-8', BONE[0], 2.6) +
  line('M77-9L104-2L128 14L148 38', BONE[1], 4.4) +
  line('M77-10L104-3L128 13L148 37', BONE[0], 2.8) +
  area(ring(34, 16, 4) + ring(77, -9, 4.4) + ring(104, -2, 3) + ring(128, 14, 2.6), BONE[0]) +
  // the three little claws
  line('M77-11L73-21M79-11L79-22M81-10L85-19', BONE[0], 1.8) +
  // where the skin of the wing would have been
  line('M148 38Q110 34 78 40T6 34', '#d9c59c', 1, 0.28);

/** Where the parts of the hall go, in a window of this shape and size. */
function hallPlan(W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 0.95; // (in a square window too: there the armour would stand in front of a painting)
  // the skeleton: right across a phone, or most of a wide screen
  const k = wide ? Math.min((W * 0.8) / 680, (H * 0.6) / 330) : (W * 1.01) / 680;
  const cornice = M * (wide ? 0.07 : 0.08); // the ceiling's edge, how deep
  const fy = H * (wide ? 0.735 : 0.775); // where the floor meets the wall
  const cx = W / 2;
  const ww = M * (wide ? 0.27 : 0.3); // the window's width
  // On a wide screen one painting hangs between the window and the skeleton's skull, which is in front
  // of bare wall. There's less room for it in one that's not much wider than high, so there they're smaller.
  const skull = [357 * k, 203 * k]; // how far to the left of its hips the skull begins, and ends
  const beside = cx - ww / 2 - M * 0.05; // the right-hand edge of that painting's frame
  const pk = Math.min(M * 0.235, (beside - M * 0.01 - (skull[0] - skull[1]) + M * 0.02) / 1.26) / 100; // px a unit
  const hx = wide ? Math.min(W * 0.52, beside - 126 * pk + M * 0.02 + skull[1]) : W * 0.535; // its hips
  const ground = H * (wide ? 0.885 : 0.943); // what the skeleton stands on
  // The guard, his face clear of its tail: under that if there's room, or else above it, with the tail across his chest
  const gx = wide ? cx + Math.min(M * 0.3, W * 0.19) : W * 0.655;
  const tail = ground - k * (202 + ((gx - hx) / k - 222) * 0.83); // (about how high it is there)
  let gy = fy + M * (wide ? 0.085 : 0.035);
  if (wide)
    gy = tail + M * 0.29 < ground ? Math.max(gy, tail + M * 0.29) : Math.max(fy + M * 0.03, tail + M * 0.15);
  return {
    W,
    H,
    M,
    wide,
    cx,
    k,
    cornice,
    fy,
    ground,
    hx,
    pk,
    skull: [hx - skull[0], hx - skull[1]], // from where to where the skull is
    ww,
    window: [cx - ww / 2, cornice + M * (wide ? 0.05 : 0.09), wide ? H * 0.43 : H * 0.37], // its left, top, and how tall
    dado: fy - M * (wide ? 0.15 : 0.2), // the top of the wall's panelling
    gx,
    gy,
    gk: (M * (wide ? 0.27 : 0.29)) / 152,
  };
}

/** The wall, its cornice and panelling, and the floor of marble tiles. */
function hallRoom({ W, H, M, cx, cornice, fy, dado, ground }) {
  // striped wallpaper
  const s = M * 0.062;
  let stripes = '';
  for (let x = (cx % (s * 2)) - s * 2.5; x < W; x += s * 2)
    stripes += `M${fx(x)} 0h${fx(s)}V${fx(dado)}h${fx(-s)}Z`;
  let edges = '';
  for (let x = (cx % s) - s * 0.5; x < W; x += s) edges += `M${fx(x)} 0V${fx(dado)}`;
  // the cornice: a row of little blocks under it
  const b = cornice * 0.3;
  let blocks = '';
  for (let x = (cx % (b * 1.7)) - b * 2.2; x < W; x += b * 1.7)
    blocks += `M${fx(x)} ${fx(cornice * 0.72)}h${fx(b)}v${fx(b * 0.8)}h${fx(-b)}Z`;
  // the panelling: a frame of moulding on each panel
  const pw = M * 0.25;
  const ph = fy - dado;
  let [panels, lit, dark] = ['', '', ''];
  for (let x = (cx % pw) - pw * 1.5; x < W + pw; x += pw) {
    const [x0, y0, w, h] = [x + pw * 0.1, dado + ph * 0.24, pw * 0.8, ph * 0.52];
    panels += `M${fx(x0)} ${fx(y0)}h${fx(w)}v${fx(h)}h${fx(-w)}Z`;
    lit += `M${fx(x0)} ${fx(y0 + h)}h${fx(w)}v${fx(-h)}`;
    dark += `M${fx(x0)} ${fx(y0 + h)}v${fx(-h)}h${fx(w)}`;
  }
  // the floor: tiles in rows that get deeper towards us
  const vy = fy - (H - fy) * 1.15; // where its lines would meet
  const rows = [];
  for (let y = fy, d = (H - fy) * 0.085; y < H; y += d, d *= 1.32) rows.push(y);
  rows.push(H + 4);
  const tw = M * 0.115; // a tile's width at the wall
  const n = Math.ceil(W / 2 / tw) + 1;
  const tiles = ['', ''];
  /** How much wider a tile is at height y than at the wall. */
  const grow = (y) => (y - vy) / (fy - vy);
  rows.slice(0, -1).forEach((y, j) => {
    // one row of tiles, light and dark by turns, wider at the front than at the back
    const [g0, g1] = [grow(y), grow(rows[j + 1])];
    for (let i = -n; i < n; i++)
      tiles[(i + j + 100) % 2] +=
        `M${fx(cx + i * tw * g0)} ${fx(y)}L${fx(cx + (i + 1) * tw * g0)} ${fx(y)}L${fx(cx + (i + 1) * tw * g1)} ${fx(rows[j + 1])}L${fx(cx + i * tw * g1)} ${fx(rows[j + 1])}Z`;
  });
  // the low stage that the skeleton stands on
  const [py, half] = [ground, Math.min(W * 0.47, M * 0.78)];
  const [rise, lip] = [M * 0.032, M * 0.022];
  return (
    block(0, 0, W, fy, '#6b2426') +
    area(stripes, '#7a2d2d') +
    line(edges, '#a8564a', M * 0.0016, 0.5) +
    // the picture rail, a brass rod
    block(0, cornice + M * 0.022, W, M * 0.007, '#c9973f') +
    block(0, cornice + M * 0.029, W, M * 0.006, '#000', 0, 0.3) +
    // the cornice
    block(0, 0, W, cornice, '#c7ab86') +
    block(0, cornice * 0.12, W, cornice * 0.12, '#e8d3ae') +
    block(0, cornice * 0.3, W, cornice * 0.34, '#a88b67') +
    block(0, cornice * 0.3, W, cornice * 0.07, '#7d6446') +
    area(blocks, '#e8d3ae') +
    block(0, cornice * 0.96, W, cornice * 0.08, '#7d6446') +
    block(0, cornice, W, M * 0.02, '#000', 0, 0.25) +
    // the panelling
    block(0, dado, W, ph, '#5b2a1c') +
    area(panels, '#6d3524') +
    line(dark, '#33140d', M * 0.0045) +
    line(lit, '#a8603f', M * 0.003) +
    block(0, dado - M * 0.012, W, M * 0.024, '#7f4129', M * 0.003) +
    block(0, dado - M * 0.012, W, M * 0.006, '#bb7850', M * 0.003) +
    block(0, fy - M * 0.034, W, M * 0.034, '#42190f') +
    block(0, fy - M * 0.034, W, M * 0.005, '#8f5236') +
    // the floor
    area(tiles[0], '#b79c80') +
    area(tiles[1], '#5b2f28') +
    line(
      rows
        .slice(1, -1)
        .map((y) => `M0 ${fx(y)}H${W}`)
        .join(''),
      '#3a1a16',
      M * 0.0016,
      0.6
    ) +
    block(0, fy, W, M * 0.03, 'url(#museum-foot)') +
    // the stage: its top, its front, a line of brass
    area(
      `M${fx(cx - half * 0.955)} ${fx(py - rise)}H${fx(cx + half * 0.955)}L${fx(cx + half)} ${fx(py + rise * 0.55)}H${fx(cx - half)}Z`,
      '#7a4a33'
    ) +
    area(
      `M${fx(cx - half * 0.955)} ${fx(py - rise)}H${fx(cx + half * 0.955)}L${fx(cx + half * 0.965)} ${fx(py - rise * 0.6)}H${fx(cx - half * 0.965)}Z`,
      '#9a6243'
    ) +
    block(cx - half, py + rise * 0.55, half * 2, lip, '#451d14') +
    block(cx - half, py + rise * 0.55, half * 2, lip * 0.2, '#e0b458') +
    block(cx - half * 0.99, py + rise * 0.55 + lip, half * 1.98, M * 0.012, '#000', 0, 0.45)
  );
}

/** The tall window over the hall: `w` wide and `h` tall from (x, y), round at the top, the moon outside. (`r` puts the stars in the sky.) */
function moonWindow(r, x, y, w, h) {
  const q = w / 2;
  const t = w * 0.085; // the stone round it, thick
  /** The arch of a window, `d` smaller all round. */
  const arch = (d) =>
    `M${fx(x + d)} ${fx(y + h)}V${fx(y + q)}A${fx(q - d)} ${fx(q - d)} 0 0 1 ${fx(x + w - d)} ${fx(y + q)}V${fx(y + h)}Z`;
  const cx = x + q;
  // panes: two posts, bars across, and a fan at the top
  let bars = `M${fx(cx - q * 0.36)} ${fx(y + h)}V${fx(y + q)}M${fx(cx + q * 0.36)} ${fx(y + h)}V${fx(y + q)}M${fx(x + t)} ${fx(y + q)}H${fx(x + w - t)}`;
  const step = (h - q) / Math.max(2, Math.round((h - q) / (w * 0.42)));
  for (let v = y + q + step; v < y + h - 2; v += step) bars += `M${fx(x + t)} ${fx(v)}H${fx(x + w - t)}`;
  for (const a of [-52, -18, 18, 52])
    bars += `M${go(cx, y + q, a, q * 0.36)
      .map(fx)
      .join(' ')}L${go(cx, y + q, a, q - t)
      .map(fx)
      .join(' ')}`;
  bars += `M${fx(cx - q * 0.36)} ${fx(y + q)}A${fx(q * 0.36)} ${fx(q * 0.36)} 0 0 1 ${fx(cx + q * 0.36)} ${fx(y + q)}`;
  let stars = '';
  for (let i = 0; i < 16; i++)
    stars += ring(
      cx + between(r, -0.8, 0.8) * q,
      y + h * between(r, 0.08, 0.66),
      w * between(r, 0.004, 0.009)
    );
  // roofs and trees at the foot of it
  const [fl, u] = [y + h, w / 100];
  const roofs = `M${fx(x + t)} ${fx(fl)}v${fx(-24 * u)}l${fx(8 * u)} ${fx(-9 * u)}l${fx(8 * u)} ${fx(9 * u)}v${fx(8 * u)}h${fx(6 * u)}v${fx(-26 * u)}l${fx(5 * u)} ${fx(-16 * u)}l${fx(5 * u)} ${fx(16 * u)}v${fx(20 * u)}h${fx(9 * u)}v${fx(-12 * u)}l${fx(10 * u)} ${fx(-8 * u)}l${fx(10 * u)} ${fx(8 * u)}v${fx(6 * u)}q${fx(4 * u)} ${fx(-12 * u)} ${fx(11 * u)} ${fx(-6 * u)}q${fx(7 * u)} ${fx(-6 * u)} ${fx(11 * u)} ${fx(4 * u)}V${fx(fl)}Z`;
  return (
    area(arch(-t * 0.35), '#3a120f', 0.55) +
    area(arch(0), '#b79a7b') +
    area(arch(t * 0.32), '#8a6d54') +
    area(arch(t * 0.86), '#e2cba8') +
    area(arch(t), 'url(#museum-night)') +
    area(stars, '#eef6ee', 0.9) +
    oval(cx + q * 0.3, y + q * 0.92, q * 0.62, 'url(#museum-moonglow)') +
    oval(cx + q * 0.3, y + q * 0.92, q * 0.2, '#f6f7e6') +
    area(
      ring(cx + q * 0.25, y + q * 0.87, q * 0.045) +
        ring(cx + q * 0.36, y + q * 0.98, q * 0.032) +
        ring(cx + q * 0.34, y + q * 0.83, q * 0.024),
      '#d3dccb'
    ) +
    area(roofs, '#12272a') +
    area(
      `M${fx(x + 25 * u)} ${fx(fl - 14 * u)}h${fx(3 * u)}v${fx(4 * u)}h${fx(-3 * u)}ZM${fx(x + 52 * u)} ${fx(fl - 12 * u)}h${fx(3 * u)}v${fx(4 * u)}h${fx(-3 * u)}Z`,
      '#ffd27a'
    ) +
    line(bars, '#5b4334', t * 0.36) +
    line(bars, '#c4a684', t * 0.1, 0.8) +
    // the keystone, and the sill
    area(
      `M${fx(cx - t * 0.7)} ${fx(y - t * 0.6)}H${fx(cx + t * 0.7)}L${fx(cx + t * 0.45)} ${fx(y + t * 1.15)}H${fx(cx - t * 0.45)}Z`,
      '#dcc4a2'
    ) +
    area(
      `M${fx(cx + t * 0.1)} ${fx(y - t * 0.6)}H${fx(cx + t * 0.7)}L${fx(cx + t * 0.45)} ${fx(y + t * 1.15)}H${fx(cx + t * 0.1)}Z`,
      '#a88b67'
    ) +
    block(x - t * 0.7, y + h, w + t * 1.4, t * 0.75, '#dcc4a2', t * 0.1) +
    block(x - t * 0.7, y + h + t * 0.5, w + t * 1.4, t * 0.4, '#8a6d54', t * 0.1) +
    block(x - t * 0.4, y + h + t * 0.9, w + t * 0.8, t * 0.6, '#000', 0, 0.3)
  );
}

/** Where the paintings hang: [whose (a name in SITTERS), x of its middle, the canvas's top, px a unit] each. */
function hangings({ W, H, M, wide, cx, cornice, ww, dado, pk, skull, window: [, wy] }) {
  const out = [];
  if (wide) {
    // a row to each side of the window, as far as there's room, with a gap for the skeleton's skull
    const k = pk;
    const step = 126 * k + M * 0.04;
    const y = cornice + M * 0.085;
    const sitters = ['seaFox', 'vixen', 'ewe', 'hound', 'goat'];
    const first = ww / 2 + M * 0.05 + 63 * k; // (how far from the middle)
    const places = [cx - first];
    for (let x = first; x + 40 * k < W / 2; x += step) places.push(cx + x);
    for (let x = skull[0] - M * 0.03 - 63 * k; x > 40 * k; x -= step) places.push(x);
    places.forEach((x, i) => out.push([sitters[i % sitters.length], x, y, k]));
  } else {
    // two columns, beside the window and below it
    const room = (W - ww) / 2;
    const k = Math.min(room * 0.72, M * 0.255) / 100;
    const tall = 150 * k;
    const sitters = [
      ['vixen', 'seaFox'],
      ['goat', 'hound'],
      ['ewe', 'vixen'],
    ];
    const n = Math.max(1, Math.min(3, Math.floor((dado - wy - M * 0.36) / (tall + M * 0.05))));
    for (let j = 0; j < n; j++)
      [room * 0.485, W - room * 0.485].forEach((x, i) =>
        out.push([sitters[j][i], x, wy + 16 * k + j * (tall + M * 0.05), k])
      );
  }
  return out;
}

// A slab of stone with fossils in it, 150 x 70 from (0, 0), in a plain wooden frame: an ammonite, a trilobite, a fish and a fern.
const FOSSILS = (() => {
  // the ammonite: a shell winding in, ribbed
  let [coil, ribs] = ['', ''];
  for (let i = 0; i <= 90; i++) {
    const a = (i / 90) * Math.PI * 5.4;
    const q = 24 * 0.86 ** (a / 1.55);
    coil += `${i ? 'L' : 'M'}${fx(75 + Math.cos(a) * q)} ${fx(35 + Math.sin(a) * q)}`;
    if (i < 62) {
      const q2 = 24 * 0.86 ** ((a + Math.PI * 2) / 1.55);
      ribs += `M${fx(75 + Math.cos(a) * q * 0.96)} ${fx(35 + Math.sin(a) * q * 0.96)}Q${fx(75 + Math.cos(a + 0.12) * (q + q2) * 0.5)} ${fx(35 + Math.sin(a + 0.12) * (q + q2) * 0.5)} ${fx(75 + Math.cos(a + 0.06) * q2 * 1.06)} ${fx(35 + Math.sin(a + 0.06) * q2 * 1.06)}`;
    }
  }
  return (
    area('M-6-3H159V80H-6Z', '#000', 0.34) +
    block(-7, -7, 164, 84, '#4b2417', 2) +
    line('M-6-6H156M-6 76V-6', '#9a5a3a', 1.4) +
    block(0, 0, 150, 70, '#a8906f') +
    area('M0 0H150V9Q120 5 96 12T40 8T0 16ZM0 70V58Q30 64 62 57T118 62T150 54V70Z', '#947d5e', 0.8) +
    oval(76.5, 37, 25.5, '#6f5a40', 25.5) +
    oval(75, 35, 25, '#c9b189', 25) +
    line(ribs, '#8a7150', 1.5) +
    line(coil, '#5f4c35', 2) +
    // the trilobite
    area('M27 14C38 14 41 24 40 30C40 44 35 56 27 59C19 56 14 44 14 30C13 24 16 14 27 14Z', '#6f5a40') +
    area(
      'M26 12.5C37 12.5 40 22.5 39 28.5C39 42.5 34 54.5 26 57.5C18 54.5 13 42.5 13 28.5C12 22.5 15 12.5 26 12.5Z',
      '#c9b189'
    ) +
    line(
      'M13.5 27Q26 22 38.5 27M14 31.5H38M14.5 35.5H37.5M15.5 39.5H36.5M17 43.5H35M19 47.5H33M21.5 51.5H30.5M21 25V48Q23 54 26 57M31 25V48Q29 54 26 57',
      '#7a6446',
      1.4
    ) +
    area(ring(19, 20, 1.9) + ring(33, 20, 1.9), '#5f4c35') +
    // the fish: a backbone and its ribs
    line('M108 22H138', '#5f4c35', 1.8) +
    line(
      'M112 17L114 27M116.5 16L118.5 28M121 16L123 28M125.5 17L127 27M130 18L131 26M133.5 19.5L134 24.5',
      '#5f4c35',
      1.4
    ) +
    area('M108 16Q100 16 97 22Q100 28 108 28Q110 22 108 16Z', '#c9b189') +
    line('M108 16Q100 16 97 22Q100 28 108 28', '#5f4c35', 1.3) +
    area(ring(102.5, 20.5, 1.4), '#5f4c35') +
    line('M138 22L145 16M138 22L145 28', '#5f4c35', 2) +
    // the fern
    line('M106 60Q122 52 142 42', '#5f4c35', 1.6) +
    line(
      'M110 58L108 50M114 56L113 47M118.5 54L118 45M123 51.5L123.5 43M128 49L129.5 41M133 46.5L135.5 39.5M110 58L117 63M114 56L122 61M118.5 54L127 58M123 51.5L132 54.5M128 49L136.5 51M133 46.5L140 47.5',
      '#5f4c35',
      2
    )
  );
})();

/**
 * Where the things stand that are along the wall: { armour, gramophone, bust }, each as [x, y of its foot, px a
 * unit]. (An upright window has no bust, nor has a wide one with too little room for it under the skull.)
 */
function standing({ W, M, wide, hx, fy, k, skull, ground }) {
  const y = fy + M * 0.028;
  const a = (M * (wide ? 0.42 : 0.47)) / 200; // px a unit
  if (!wide) return { armour: [M * 0.125, y, a], gramophone: [W - M * 0.125, y, a * 0.94] };
  // the gramophone and the armour beyond the end of the skeleton's tail, and the bust under its skull, if
  // that's high enough
  const armour = Math.min(W - M * 0.1, hx + 360 * k + M * 0.22);
  const room = ground - 262 * k < y - 152 * a + M * 0.045;
  return {
    armour: [armour, y, a],
    gramophone: [Math.min(hx + 360 * k, armour - M * 0.18), y, a * 0.98],
    ...(room && { bust: [Math.max(M * 0.1, (skull[0] + skull[1]) / 2), y, a * 0.96] }),
  };
}

/** The dark that lies over the hall, `W` x `H` px, but for pools of light. `lights`: [x, y, how far, how bright (0 to 1), how far up and down if that's different] each. */
function nightfall(W, H, lights) {
  return (
    `<mask id="museum-dark" maskUnits="userSpaceOnUse" x="0" y="0" width="${fx(W)}" height="${fx(H)}">${block(0, 0, W, H, '#fff')}${lights.map(([x, y, q, b, ry = q]) => `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(q)}" ry="${fx(ry)}" style="fill:url(#museum-pool);fill-opacity:${b}"/>`).join('')}</mask>` +
    `<rect width="${fx(W)}" height="${fx(H)}" mask="url(#museum-dark)" style="fill:#120506;fill-opacity:.8"/>`
  );
}

/** The number `t` of the way (0 to 1) from a to b. */
const mixAt = (a, b, t) => a + (b - a) * t;

const PAINT =
  rad(
    'museum-halo',
    [
      [0, '#ffe9c4', 0.26],
      [1, '#ffe9c4', 0],
    ],
    0.46,
    0.4,
    0.62
  ) +
  rad(
    'museum-varnish',
    [
      [0, '#1a0d08', 0],
      [0.55, '#1a0d08', 0],
      [1, '#120805', 0.75],
    ],
    0.45,
    0.4,
    0.85
  ) +
  rad(
    'museum-ball',
    [
      [0, '#fff', 0.3],
      [0.35, '#fff', 0],
      [0.35, '#1a0c05', 0],
      [1, '#1a0c05', 0.6],
    ],
    0.34,
    0.28,
    0.78
  ) +
  lin('museum-night', [
    [0, '#10242b'],
    [0.6, '#2f5557'],
    [1, '#7fa294'],
  ]) +
  rad('museum-moonglow', [
    [0, '#f2f8e4', 0.75],
    [0.35, '#d5ecd8', 0.3],
    [1, '#d5ecd8', 0],
  ]) +
  lin('museum-moonfall', [
    [0, '#cfeadb', 0],
    [0.42, '#cfeadb', 0.17],
    [1, '#cfeadb', 0.03],
  ]) +
  lin('museum-lampfall', [
    [0, '#ffe3a4', 0.42],
    [0.5, '#ffd88c', 0.1],
    [1, '#ffd88c', 0],
  ]) +
  lin('museum-foot', [
    [0, '#1a0806', 0.6],
    [1, '#1a0806', 0],
  ]) +
  rad('museum-spot', [
    [0, '#fff6d2', 0.5],
    [0.72, '#ffecb4', 0.34],
    [1, '#ffecb4', 0],
  ]) +
  rad('museum-pool', [
    [0, '#000'],
    [0.4, '#000', 0.78],
    [1, '#000', 0],
  ]);

// Notes of music, about 24 tall, each about (0, 0): one, and a pair.
const NOTES = [
  (c) => oval(-4, 9, 5.4, c, 4.2) + line('M1 8V-12Q3-6 9-3Q11 0 8 5', c, 2.4), // a quaver
  // two quavers joined
  (c) =>
    oval(-9, 9, 5, c, 3.9) +
    oval(7, 6, 5, c, 3.9) +
    line('M-4.5 8.5V-9L11.5-12V5.5', c, 2.2) +
    area('M-5.5-9.5L12.5-12.9V-7.5L-5.5-4.1Z', c),
];

// Sunglasses for the bust, 27 wide, about the middle of its face.
const SHADES =
  area('M-13.5-4H13.5V-1.5L12 5Q7 8 3 4.5L1.2-1H-1.2L-3 4.5Q-7 8-12 5L-13.5-1.5Z', '#14100f') +
  line('M-10.5-1.5L-6.5 3.5M4.5-1.5L8.5 3.5', '#8fa6a0', 1.6, 0.8);

/** Somebody in a painting (`sitter`: one of SITTERS), awake: laughing, and clapping in time. (x, y): the top of the canvas, in its middle; `q` px a unit. `i`: their number, as they don't all clap at once. */
function clapper(sitter, [x, y, q], i) {
  /** One of their hands (`s` = -1 or 1), which claps with the other. */
  const hand = (s) =>
    sprite(
      'museum-palm',
      (50 - 26) * q,
      (97 - 22) * q,
      52 * q,
      70 * q,
      '-26 -22 52 70',
      put(palm(sitter), 0, 0, s, 1),
      { '--dx': `${fx(s * 9 * q)}px`, '--a': `${s * 13}deg`, '--t': `${-0.06 * (i % 3)}s` }
    );
  return el(
    'museum-canvas',
    { left: `${fx(x - 50 * q)}px`, top: `${fx(y)}px`, width: `${fx(100 * q)}px`, height: `${fx(124 * q)}px` },
    sprite('museum-nod', -3 * q, -3 * q, 106 * q, 131.4 * q, '0 0 100 124', sitter.art(true), {
      '--t': `${-0.06 * (i % 3)}s`,
    }) +
      hand(-1) +
      hand(1) +
      sprite(
        'museum-snap',
        30 * q,
        58 * q,
        40 * q,
        16 * q,
        '30 58 40 16',
        line('M50 70V61M41 71.5L36 65M59 71.5L64 65', '#fff6d8', 2.4),
        { '--t': `${-0.06 * (i % 3)}s` }
      ) +
      `<svg viewBox="0 0 100 124" style="width:100%;height:100%">${block(0, 0, 100, 124, 'url(#museum-varnish)', 0, 0.55)}${area('M12 0H88L104 124H-4Z', 'url(#museum-lampfall)')}</svg>`
  );
}

/** How solid a shape is, as a bit of CSS (nothing when it's fully solid). */
function see(name, o) {
  return o < 1 ? `;${name}-opacity:${o}` : '';
}

/** A filled shape. `o`: how solid (0 to 1). */
function area(d, colour, o = 1) {
  return `<path d="${d}" style="fill:${colour}${see('fill', o)}"/>`;
}

/** A line `w` thick, round at its ends. o: how strong. */
function line(d, colour, w, o = 1) {
  return `<path d="${d}" style="stroke:${colour};stroke-width:${fx(w)};stroke-linecap:round;stroke-linejoin:round${see('stroke', o)}"/>`;
}

/** A box, its corners rounded by `q`. o: how strong. */
function block(x, y, w, h, colour, q = 0, o = 1) {
  return `<rect x="${fx(x)}" y="${fx(y)}" width="${fx(w)}" height="${fx(h)}"${q ? ` rx="${fx(q)}"` : ''} style="fill:${colour}${see('fill', o)}"/>`;
}

/** An oval (a circle if `ry` is left out). o: how strong. */
function oval(x, y, rx, colour, ry = rx, o = 1) {
  return `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(rx)}" ry="${fx(ry)}" style="fill:${colour}${see('fill', o)}"/>`;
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
 * A <div> of a scene, as HTML (museum.css places it absolutely). `cls`: its classes;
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
/** A random number from a to b. */
const between = (r, a, b) => a + r() * (b - a);
/** An angle for CSS: 12.345 -> "12.35deg". */
const deg = (d) => `${fx(d)}deg`;
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'museum-full') =>
  `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
/** SVG drawn in its own units, put at (x, y) and scaled by s (sx, sy to stretch or flip). */
function put(inner, x, y, sx, sy = sx) {
  return `<g transform="translate(${fx(x)} ${fx(y)}) scale(${+sx.toFixed(4)} ${+sy.toFixed(4)})">${inner}</g>`;
}
/** A small picture as its own element: its top left at (x, y), w wide and h tall, the SVG in a `box` viewBox. */
const sprite = (cls, x, y, w, h, box, inner, vars = {}) =>
  el(
    cls,
    { left: `${fx(x)}px`, top: `${fx(y)}px`, width: `${fx(w)}px`, height: `${fx(h)}px`, ...vars },
    `<svg viewBox="${box}" style="width:100%;height:100%">${inner}</svg>`
  );
/**
 * A colour gradient for <defs>, from (x1, y1) to (x2, y2) in parts of the
 * shape: straight down it, unless told otherwise. stops: [offset 0-1, colour,
 * opacity (1 if left out)] each.
 */
function lin(id, stops, [x1, y1, x2, y2] = [0, 0, 0, 1]) {
  return `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${gradientStops(stops)}</linearGradient>`;
}
/** A round colour gradient for <defs>: its middle at (cx, cy) and its reach r, in parts of the shape. */
function rad(id, stops, cx = 0.5, cy = 0.5, r = 0.5) {
  return `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${gradientStops(stops)}</radialGradient>`;
}
/** The stops of a gradient: [offset, colour, opacity] each. */
function gradientStops(stops) {
  return stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`)
    .join('');
}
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
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
const go = (x, y, a, d) => [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];

/** A box with the colors that shade the drawings in it. */
const painted = (w, h, inside, cls) => box(w, h, defs(PAINT) + inside, cls);
/** Somebody on guard at night, `size` px tall: `guard` is the drawing, all but the arm, and `hand` what holds the flashlight, which goes round. */
function onWatch(size, guard, hand) {
  const k = (size * 0.94) / 176;
  const [x, foot] = [size * 0.66, size * 0.98];
  const frame = [-34, -170, 68, 174];
  const [reach, q] = [size * 0.62, size * 0.13];
  const lens = 58 * k;
  return painted(
    size,
    size,
    el(
      'museum-guard',
      { left: `${fx(x)}px`, top: `${fx(foot)}px` },
      drawn(oval(0, 0, 26, '#000', 3, 0.45) + guard, frame, k)
    ) +
      el(
        'museum-arm',
        {
          left: `${fx(x - 15 * k)}px`,
          top: `${fx(foot - 98 * k)}px`,
          '--on': '-14deg',
          '--off': '44deg',
          '--mid': '26deg',
        },
        `<svg viewBox="${fx(-reach - q)} ${fx(-q)} ${fx(reach + q + lens * 0.2)} ${fx(q * 2)}" style="left:${fx(-reach - q)}px;top:${fx(-q)}px;width:${fx(reach + q + lens * 0.2)}px;height:${fx(q * 2)}px">` +
          `<defs><linearGradient id="museum-beam" gradientUnits="userSpaceOnUse" x1="${fx(-lens)}" y1="0" x2="${fx(-reach)}" y2="0"><stop offset="0" stop-color="#fff6d2" stop-opacity=".62"/><stop offset="1" stop-color="#ffecb4" stop-opacity=".06"/></linearGradient></defs>` +
          area(
            `M${fx(-lens)} ${fx(-8 * k)}L${fx(-reach)} ${fx(-q * 0.96)}V${fx(q * 0.96)}L${fx(-lens)} ${fx(8 * k)}Z`,
            'url(#museum-beam)'
          ) +
          oval(-reach, 0, q * 0.8, 'url(#museum-spot)', q) +
          put(guardArm(hand), 0, 0, k) +
          '</svg>'
      )
  );
}
/** Somebody's portrait (`sitter`: one of SITTERS) in a gold frame, `size` px tall, and the same one awake, out of sight. */
function framed(size, sitter) {
  const q = (size * 0.97) / 164;
  const [x, y] = [size / 2, size * 0.485 - 62 * q];
  return painted(
    size,
    size,
    screen(put(painting(sitter), x - 50 * q, y, q)) +
      `<div class="museum-alive">${clapper(sitter, [x, y, q], 0)}</div>`
  );
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="museum ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- extras ----------------
// (These aren't in the scene, and nothing above needs them. To do without them, delete this part, the
// one at the end of museum.css, and their lines in the list of items below.)

// The people who were in the hall before the animals moved in.

/** The night guard's colleague, a man with a great moustache, `size` px tall. */
export const watchman = (size) => onWatch(size, UNIFORM + WATCHMAN + CAP, WATCHMAN_HAND);
/** Somebody's portrait, as `portrait` draws the animals': 'lady', 'captain', 'scholar' or 'duchess'. */
export const person = (size, who = 'lady') => framed(size, PEOPLE[who]);

// How they're drawn.

/**
 * A face's features: the middle of the eyes at (50, y), `w` from there to each
 * eye. Solemn, with heavy lids; or, when glad, laughing. `ink`: the colour of
 * lashes and brows, `shade`: a darker skin, `lip`: the mouth.
 */
function features(y, w, { ink, shade, lip, iris = '#4a3020', brow = ink, chin = 13 }, glad) {
  /** The same on both sides of the nose: `f` draws it for -1 (left) and 1 (right). */
  const both = (f) => [-1, 1].map((s) => f(s)).join('');
  const eyes = glad
    ? line(
        both((s) => `M${50 + s * w - 3.6} ${y + 0.8}q3.6-4.4 7.2 0`),
        ink,
        1.7
      )
    : both(
        // (one eye: its white, its iris, and the lid over it)
        (s) =>
          area(`M${50 + s * w - 3.8} ${y}q3.8-3 7.6 0q-3.8 3.4-7.6 0Z`, '#fbf6ea') +
          oval(50 + s * w + 0.6, y - 0.1, 1.55, iris) +
          line(`M${50 + s * w - 4} ${y - 0.4}q4-3 8 0`, ink, 1.25)
      );
  const mouth = glad
    ? area(
        `M43.5 ${y + chin}Q50 ${y + chin + 1.5} 56.5 ${y + chin}Q55 ${y + chin + 8} 50 ${y + chin + 8}Q45 ${y + chin + 8} 43.5 ${y + chin}Z`,
        '#6d1f22'
      ) +
      area(
        `M44.6 ${y + chin + 0.4}Q50 ${y + chin + 1.6} 55.4 ${y + chin + 0.4}L54.7 ${y + chin + 2.4}Q50 ${y + chin + 3.2} 45.3 ${y + chin + 2.4}Z`,
        '#ffffff'
      ) +
      area(
        `M47 ${y + chin + 6.6}Q50 ${y + chin + 4.6} 53 ${y + chin + 6.6}Q51.5 ${y + chin + 8} 50 ${y + chin + 8}Q48.5 ${y + chin + 8} 47 ${y + chin + 6.6}Z`,
        '#e08078'
      )
    : line(`M46.2 ${y + chin + 1}Q50 ${y + chin + 2} 53.8 ${y + chin + 0.6}`, lip, 1.7);
  return (
    line(
      both((s) => `M${50 + s * (w - 4.2)} ${y - (glad ? 8 : 6)}q${s * 4}-2.8 ${s * 8.6} ${glad ? 0 : 0.8}`),
      brow,
      1.5
    ) +
    eyes +
    line(`M50.5 ${y + 1}Q53.5 ${y + 7} 50 ${y + 8.2}Q48.5 ${y + 8.4} 47.8 ${y + 7.6}`, shade, 1.25) +
    both((s) => oval(50 + s * (w + 2.2), y + 8.5, 3.6, '#e0705c', 2.4, glad ? 0.5 : 0.28)) +
    mouth
  );
}

/** A head: an oval of `skin`, `rx` x `ry` across to each side, its shaded side in `shade`, and the ears, all about (50, y). */
const headOf = (y, rx, ry, skin, shade) =>
  oval(50 - rx - 0.5, y + 1, 2.6, shade, 4) +
  oval(50 + rx + 0.5, y + 1, 2.6, shade, 4) +
  area(
    `M${50 - rx} ${y - ry * 0.3}C${50 - rx} ${y - ry * 1.15} ${50 + rx} ${y - ry * 1.15} ${50 + rx} ${y - ry * 0.3}C${50 + rx} ${y + ry * 0.55} ${50 + rx * 0.45} ${y + ry} 50 ${y + ry}C${50 - rx * 0.45} ${y + ry} ${50 - rx} ${y + ry * 0.55} ${50 - rx} ${y - ry * 0.3}Z`,
    skin
  ) +
  area(
    `M${50 + rx * 0.35} ${y - ry * 0.92}C${50 + rx * 0.95} ${y - ry * 0.7} ${50 + rx} ${y - ry * 0.5} ${50 + rx} ${y - ry * 0.3}C${50 + rx} ${y + ry * 0.55} ${50 + rx * 0.45} ${y + ry} 50 ${y + ry}C${50 + rx * 0.75} ${y + ry * 0.4} ${50 + rx * 0.8} ${y - ry * 0.3} ${50 + rx * 0.35} ${y - ry * 0.92}Z`,
    shade,
    0.55
  );

/** A hand (`skin`: its colour and its shade). */
const fingers = ([skin, shade]) =>
  area('M0-14C1-18 4-18 5-15C6-19 9.5-19 10-15C11.5-17.5 14-16 14-12.5L15 2Q15 8 13 11H4Q0 6 0-2Z', skin) +
  line('M5-14.5L5.5-4M9.7-14L9.7-4', shade, 1.1) +
  area('M4 3C0 1-3-3-3.5-6C-3-8.5-.5-8.5 1-6L7-.5Z', skin) +
  line('M-2.5-4.5Q0 1 4.5 3.2', shade, 0.9);

// Who's in their portraits, in the same clothes as the animals.
const PEOPLE = {
  // a lady with a great ruff, pearls in her hair
  lady: {
    skin: ['#f3cdac', '#d9a27e'],
    hand: fingers,
    sleeve: '#2f6f68',
    cuff: '#f6f0e2',
    // her portrait (glad: does she smile, as in the win?)
    art: (glad) =>
      canvas('#2a2118') +
      GOWN +
      // the hair behind, then the ruff
      area('M50 22C38 14 24 22 25 38C22 50 27 62 34 66H66C73 62 78 50 75 38C76 22 62 14 50 22Z', '#8f3d1f') +
      RUFF +
      headOf(53, 14.5, 20, '#f3cdac', '#d9a27e') +
      // the hair in front: two waves, a widow's peak
      area(
        'M50 38C42 30 32 34 32 48C30 54 32 58 35 60C27 58 23 48 25 37C27 22 40 17 50 24C60 17 73 22 75 37C77 48 73 58 65 60C68 58 70 54 68 48C68 34 58 30 50 38Z',
        '#b5532a'
      ) +
      line('M30 40Q32 28 44 27M70 40Q68 28 56 27', '#d9824a', 1.8) +
      area(
        [
          [28, 34],
          [32.5, 27.5],
          [39, 23.5],
          [61, 23.5],
          [67.5, 27.5],
          [72, 34],
        ]
          .map(([x, y]) => ring(x, y, 1.9))
          .join(''),
        '#fff8ea'
      ) +
      area(ring(50, 24, 3.2), '#e6b751') +
      area(ring(50, 24, 1.8), '#b3283a') +
      features(52, 6.4, { ink: '#5b2c18', shade: '#cf946e', lip: '#b8383f', iris: '#3f6b4a' }, glad) +
      area(ring(34.5, 62, 2) + ring(65.5, 62, 2), '#fff8ea'),
  },
  // an old sea captain, his hat on
  captain: {
    skin: ['#80533a', '#5d3826'],
    hand: fingers,
    sleeve: '#234a5c',
    cuff: '#e6b751',
    // his portrait (glad: does he smile, as in the win?)
    art: (glad) =>
      canvas('#221f18') +
      COAT +
      CRAVAT +
      // grey hair, curled at the sides
      area('M32 40H68V64H32Z', '#d8d2c4') +
      headOf(56, 15, 21, '#80533a', '#5d3826') +
      [-1, 1]
        // the three curls on this side of his head
        .map((s) =>
          [50, 58, 66]
            .map(
              (y) =>
                oval(50 + s * 18.5, y, 4.8, '#efeadd', 4.2) +
                line(`M${50 + s * 16} ${y}q${s * 2.5}-3 ${s * 5} 0`, '#b7b0a0', 1)
            )
            .join('')
        )
        .join('') +
      features(
        54,
        6.6,
        { ink: '#2a1a12', shade: '#5a3522', lip: '#4a2018', iris: '#2a1a12', brow: '#efeadd', chin: 14.5 },
        glad
      ) +
      // a white moustache
      area(
        'M50 63.5C46 61.5 40 63.5 36.5 68.5C41 69.5 46 69 50 66.5C54 69 59 69.5 63.5 68.5C60 63.5 54 61.5 50 63.5Z',
        '#f7f3e8'
      ) +
      // the hat
      area(
        'M14 42C24 20 38 14 50 14C62 14 76 20 86 42C74 35 62 33.5 50 33.5C38 33.5 26 35 14 42Z',
        '#1b191d'
      ) +
      area(
        'M14 42C26 35 38 33.5 50 33.5C62 33.5 74 35 86 42C74 38.5 62 37.5 50 37.5C38 37.5 26 38.5 14 42Z',
        '#e6b751'
      ) +
      cockade(66, 26) +
      line('M22 32Q34 19 48 17.5', '#4a4650', 1.8),
  },
  // a scholar with a long white beard
  scholar: {
    skin: ['#ecbf98', '#cd9268'],
    hand: fingers,
    sleeve: '#38543a',
    cuff: '#b48a56',
    // his portrait (glad: does he smile, as in the win?)
    art: (glad) =>
      canvas('#2b1c14') +
      ROBE +
      area('M32 46H68V66H32Z', '#e9e4d8') +
      headOf(54, 15, 20, '#ecbf98', '#cd9268') +
      // the beard, down to his chest
      area(
        'M34.5 56C33 72 34 92 42 106Q50 122 58 106C66 92 67 72 65.5 56C64 66 59 68 50 66.5C41 68 36 66 34.5 56Z',
        '#f4f0e6'
      ) +
      line(
        'M40 74Q41 92 47 106M46 78Q47 94 49.5 110M54 78Q54 94 51.5 110M60 74Q59 92 54 106',
        '#cdc6b6',
        1.3
      ) +
      features(
        51,
        6.6,
        { ink: '#6b5140', shade: '#cb8f66', lip: '#a84a3a', iris: '#4a6a8a', brow: '#f4f0e6', chin: 14 },
        glad
      ) +
      area(
        'M50 62C45.5 60 40 62 38 67C42 68.5 47 67.5 50 65C53 67.5 58 68.5 62 67C60 62 54.5 60 50 62Z',
        '#fffdf6'
      ) +
      // round spectacles
      line(
        ring(43.4, 51.2, 5.2) +
          ring(56.6, 51.2, 5.2) +
          'M48.6 50.5Q50 49.5 51.4 50.5M38 50L34.5 49M62 50L65.5 49',
        '#c9973f',
        1.3
      ) +
      // a soft red cap, fallen to one side, and its feather
      area('M31 42C24 26 40 16 56 17C76 18 86 30 80 40C76 45 70 43 68 40Q50 34 31 42Z', '#a3302c') +
      area('M80 40C86 30 76 18 56 17C70 22 76 32 68 40C70 43 76 45 80 40Z', '#7a1f20') +
      line('M31.5 41.5Q50 34 69 40', '#6e1a1c', 3) +
      line('M37 30Q44 21 56 21', '#d0584c', 1.8) +
      area('M62 26C74 12 90 8 97 10C94 20 82 28 64 30Z', '#f1ead8') +
      line('M64 28.5Q80 20 94 11.5', '#b7a684', 1.1),
  },
  // a duchess, her wig so tall that there's a ship sailing on it
  duchess: {
    skin: ['#c98a62', '#a3673f'],
    hand: fingers,
    sleeve: '#b8586e',
    cuff: '#fbf7ec',
    // her portrait (glad: does she smile, as in the win?)
    art: (glad) =>
      canvas('#232a30') +
      dress('#c98a62') +
      area('M43 80H57V97Q50 101 43 97Z', '#a3673f') +
      line('M42.5 89Q50 93 57.5 89', '#1b191d', 3) +
      area(ring(50, 92, 2.2), '#7fd0b5') +
      // the wig: a cloud of white curls
      TALL_HAIR +
      headOf(63, 13.5, 18, '#c98a62', '#a3673f') +
      area('M36 58C36 48 44 46 50 46C56 46 64 48 64 58C68 52 68 46 64 42H36C32 46 32 52 36 58Z', '#f7f4ec') +
      line(
        'M30 34Q36 28 42 33T54 32T68 34M27 44Q34 38 41 43T56 42T72 44M28 56Q31 50 34 53M72 56Q69 50 66 53M36 24Q43 19 50 23T64 24',
        '#c2baa9',
        1.6
      ) +
      [28, 72].map((x) => curl(x, 66) + curl(x, 75)).join('') +
      features(
        62,
        6,
        { ink: '#3a2118', shade: '#a3673f', lip: '#b3283a', iris: '#3a2118', chin: 11.5 },
        glad
      ) +
      area(ring(58.5, 71, 0.9), '#2a1712') +
      SHIP,
  },
};

// The guard, all but the uniform: his other hand, his head, his eyes, and his moustache; and the hand that holds the flashlight.
const WATCHMAN =
  oval(18.5, -66.5, 4.6, '#eab68c', 4) +
  // his head: ears, face, a great moustache
  area('M-6-116H6V-107Q0-103-6-107Z', '#cf9468') +
  oval(-13, -122, 2.8, '#cf9468', 3.8) +
  oval(13, -122, 2.8, '#cf9468', 3.8) +
  oval(0, -123, 13, '#eab68c', 13.5) +
  area('M5-135.5Q13-133 13-123Q12-111 0-109.5Q9-115 9-124Q9-131 5-135.5Z', '#cf9468', 0.6) +
  area('M-13-128Q-14-120-12-117L-10-123ZM13-128Q14-120 12-117L10-123Z', '#a4552a') +
  oval(-7.5, -117, 3, '#dd7a5e', 2.2, 0.45) +
  oval(7.5, -117, 3, '#dd7a5e', 2.2, 0.45) +
  oval(-1.5, -119.5, 3.4, '#e39c74', 2.8) +
  oval(-6, -124.5, 1.7, '#2a1a12', 2) +
  oval(4, -124.5, 1.7, '#2a1a12', 2) +
  line('M-9.5-128.5q3-1.8 5.5-.4M1.5-129q3-1.4 5.5 .4', '#8a4422', 1.5) +
  area(
    'M-1.5-116.5C-5-118.5-11-117-15-111.5C-10-111-5-111.5-1.5-113.5C2-111.5 7-111 12-111.5C8-117 2-118.5-1.5-116.5Z',
    '#a4552a'
  ) +
  line('M-2.5-115.5Q-8-116-12.5-112.5M-.5-115.5Q5-116 9.5-112.5', '#cf7c42', 1.2);
const WATCHMAN_HAND = oval(-34.5, 1, 5, '#eab68c', 5) + line('M-37-2.5V4M-34.5-3V4.5', '#cf9468', 1);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#84393a, #4d1d1f)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  {
    id: 'rex',
    name: { en: 'T. rex skeleton', es: 'Esqueleto de T. rex' },
    fills: true,
    wide: true,
    draw: (w, h) => skeleton(w, h),
    win: dance,
  },
  {
    id: 'badger',
    name: { en: 'Badger on guard', es: 'Tejón de guardia' },
    wide: true,
    draw: (s) => nightGuard(s),
  },
  {
    id: 'vixen',
    name: { en: 'Fox with pearls', es: 'Zorro con perlas' },
    draw: (s) => portrait(s, 'vixen'),
    win: applaud,
  },
  {
    id: 'sea-fox',
    name: { en: 'Fox captain', es: 'Zorro capitán' },
    draw: (s) => portrait(s, 'seaFox'),
    win: applaud,
  },
  {
    id: 'hound',
    name: { en: 'Noble hound', es: 'Perro noble' },
    draw: (s) => portrait(s, 'hound'),
    win: applaud,
  },
  { id: 'armor', name: { en: 'Suit of armor', es: 'Armadura' }, draw: (s) => armor(s) },
  { id: 'gramophone', name: { en: 'Gramophone', es: 'Gramófono' }, draw: (s) => gramophone(s) },
  {
    id: 'pterosaur',
    name: { en: 'Pterosaur', es: 'Pterosaurio' },
    fills: true,
    wide: true,
    draw: (w, h) => pterosaur(w, h),
  },
  {
    id: 'goat',
    name: { en: 'Goat scholar', es: 'Cabra sabia' },
    draw: (s) => portrait(s, 'goat'),
    win: applaud,
  },
  {
    id: 'ewe',
    name: { en: 'Sheep duchess', es: 'Oveja duquesa' },
    draw: (s) => portrait(s, 'ewe'),
    win: applaud,
  },
  { id: 'window', name: { en: 'Moonlit window', es: 'Ventana con luna' }, draw: (s) => moonlitWindow(s) },
  { id: 'bust', name: { en: 'Marble bust', es: 'Busto de mármol' }, draw: (s) => bust(s), win: coolDown },
  {
    id: 'fossils',
    name: { en: 'Fossils', es: 'Fósiles' },
    fills: true,
    wide: true,
    draw: (w, h) => fossils(w, h),
  },
  {
    id: 'rope',
    name: { en: 'Velvet rope', es: 'Cordón de terciopelo' },
    fills: true,
    wide: true,
    draw: (w, h) => velvetRope(w, h),
  },
  { id: 'guard', name: { en: 'Night guard', es: 'Guardia nocturno' }, draw: (s) => watchman(s) },
  { id: 'lady', name: { en: 'Lady', es: 'Dama' }, draw: (s) => person(s, 'lady'), win: applaud },
  { id: 'captain', name: { en: 'Captain', es: 'Capitán' }, draw: (s) => person(s, 'captain'), win: applaud },
  { id: 'scholar', name: { en: 'Scholar', es: 'Sabio' }, draw: (s) => person(s, 'scholar'), win: applaud },
  { id: 'duchess', name: { en: 'Duchess', es: 'Duquesa' }, draw: (s) => person(s, 'duchess'), win: applaud },
];
