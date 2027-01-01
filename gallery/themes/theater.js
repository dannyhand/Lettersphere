/*! Theater, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A theater before the show, seen from the stalls: red velvet, gold boxes with
// animals in them, crystal chandeliers, footlights, two spotlights with dust
// drifting through them, and a lion conductor keeping time. It's all SVG, moved
// by CSS.
//
// To use it in a project of your own, copy this file and theater.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="theater.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, masks } from './theater.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = masks(240); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, masks, crystalChandelier, stageCurtain,
// operaBox, lionConductor, paintedSea, spotlight, rose, velvetSeat, paperMoon,
// fan, footlight, musicStand, fallingPetals, conductor.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(93), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="theater theater-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/** A theater before the show, from the stalls: velvet, gold boxes, a chandelier, footlights and two spotlights. */
function drawScene(r, W, H) {
  const p = theaterPlan(W, H);
  const { M, wide, cx, ow, x0, x1, frame, stage, top, hem, seats } = p;
  const house = theaterHouse(r, p);
  const { halves, swags } = theaterVelvet(p);
  const gold = theaterFrame(p);
  // one big chandelier over the arch, or (where that would hide the masks) a
  // smaller one to each side of them: [x of each], px a unit
  const lk = wide ? (M * 0.27) / 200 : Math.min((M * 0.42) / 200, (top - M * 0.105) / 168);
  const apart = Math.max(ow * 0.29, M * 0.265); // (clear of the masks)
  const lustres = wide ? [cx - apart, cx + apart] : [cx];
  const lights = [
    [cx, hem, ow * 0.62, 0.9],
    [cx - ow * 0.3, stage, M * 0.42, 0.7],
    [cx + ow * 0.3, stage, M * 0.42, 0.7],
    ...lustres.map((x) => [x, lk * 90, M * (wide ? 0.5 : 0.72), wide ? 0.75 : 0.9]),
    ...house.lamps.map(([x, y]) => [x, y, M * 0.26, 0.6]),
  ];
  // the lamps' glow, painted once
  const sn = Math.round(ow / (M * 0.082));
  const glows =
    house.lamps.map(([x, y]) => oval(x, y, M * 0.062, 'url(#theater-lampglow)')).join('') +
    house.stands
      .map(([x, y]) => oval(x, y - M * 0.045, M * 0.05, 'url(#theater-lampglow)', M * 0.05, 0.7))
      .join('') +
    Array.from({ length: sn }, (_, i) =>
      oval(x0 + ((i + 0.5) / sn) * ow, stage - M * 0.022, M * 0.05, 'url(#theater-lampglow)', M * 0.05, 0.85)
    ).join('');
  layout.theater = { ...p, lustres, lk, lamps: house.lamps };
  let h =
    defs(PAINT) +
    screen(
      house.back +
        halves.join('') +
        block(x0, top, ow, hem - top, 'url(#theater-highshade)') +
        block(x0, hem - M * 0.3, ow, M * 0.3, 'url(#theater-footlit)') +
        house.front +
        swags +
        gold +
        house.boxes +
        lustres.map((x) => put(LUSTRE.art, x, 0, lk)).join('') +
        house.pit +
        gloom('theaterDim', W, H, '#14040a', 0.72, lights) +
        glows +
        house.shells
    );
  // the spotlights and their beams, dust drifting through the light
  const sy = wide ? H * 0.045 : top * 0.72;
  const lamps = wide ? [x0 - frame * 2.6, x1 + frame * 2.6] : [W * 0.06, W * 0.94];
  const spots = wide
    ? [
        [cx + ow * 0.16, H * 0.6, M * 0.17],
        [cx - ow * 0.22, H * 0.64, M * 0.16],
      ]
    : [
        [cx + W * 0.09, H * 0.7, M * 0.19],
        [cx - W * 0.1, H * 0.52, M * 0.18],
      ];
  spots.forEach(([tx, ty, q], i) => (h += beam(r, lamps[i], sy, tx, ty, q, [9, 11][i])));
  h += lamps
    .map((x, i) =>
      sprite(
        'theater-still',
        x - M * 0.045,
        sy - M * 0.045,
        M * 0.09,
        M * 0.09,
        '-26 -26 52 52',
        i ? put(SPOTLIGHT, 0, 0, -1, 1) : SPOTLIGHT
      )
    )
    .join('');
  for (let i = 0; i < 16; i++) {
    const [tx, ty] = spots[i % 2];
    const t = between(r, 0.2, 1);
    const [x, y] = [
      mixAt(lamps[i % 2], tx, t) + M * between(r, -0.1, 0.1) * t,
      mixAt(sy, ty, t) + M * between(r, -0.1, 0.1) * t,
    ];
    const s = Math.max(1.5, M * between(r, 0.003, 0.0075));
    h += el('theater-dust', {
      left: `${fx(x)}px`,
      top: `${fx(y)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--dx': `${fx(M * between(r, -0.07, 0.07))}px`,
      '--dy': `${fx(M * between(r, -0.03, 0.09))}px`,
      ...timing(r, 7, 13),
    });
  }
  // the chandelier's light, never quite still, and its crystals catching it
  for (const x of lustres) {
    h += el('theater-lustre', {
      left: `${fx(x - lk * 150)}px`,
      top: `${fx(lk * 85 - lk * 130)}px`,
      width: `${fx(lk * 300)}px`,
      height: `${fx(lk * 260)}px`,
      ...timing(r, 4, 6),
    });
    for (let i = 0; i < (wide ? 5 : 9); i++) {
      const [a, b] = pick(r, LUSTRE.lamps);
      const s = lk * between(r, 9, 15);
      h += sprite(
        'theater-twinkle',
        x + lk * a * 0.96 - s / 2,
        lk * (b + 12) - s / 2,
        s,
        s,
        '-10 -10 20 20',
        area('M0-10Q1.2-1.2 10 0Q1.2 1.2 0 10Q-1.2 1.2-10 0Q-1.2-1.2 0-10Z', '#fffdf2'),
        timing(r, 2.5, 5)
      );
    }
  }
  // the footlights' glow on the hem
  h += el('theater-footglow', {
    left: `${fx(x0 + frame * 0.35)}px`,
    top: `${fx(stage - M * 0.17)}px`,
    width: `${fx(ow - frame * 0.7)}px`,
    height: `${fx(M * 0.17)}px`,
  });
  // a fan or two going in the boxes
  house.fans.forEach(([x, y, k], i) => {
    h += sprite('theater-sway', x - 13 * k, y - 17 * k, 26 * k, 19 * k, '-13 -17 26 19', FAN, {
      'transform-origin': '50% 90%',
      '--turn': '13deg',
      '--d': `${[0.9, 1.1, 1][i % 3]}s`,
      '--delay': `${fx(-r())}s`,
    });
  });
  // the conductor, his baton keeping time, and his tail too
  const ck = (M * (wide ? 0.225 : 0.215)) / 98;
  const cy = seats + M * (wide ? 0.07 : 0.03); // (his baton clear of the curtain, which opens in the win)
  const man = [cx - 48 * ck, cy - 98 * ck, 104 * ck, 100 * ck, '-48 -98 104 100'];
  /** A part of him that turns about (x, y), `turn` degrees each way in `secs` seconds. */
  const moving = (art, x, y, turn, secs) =>
    sprite('theater-sway', ...man, art, {
      'transform-origin': `${fx((x + 48) * ck)}px ${fx((y + 98) * ck)}px`,
      '--turn': `${turn}deg`,
      '--d': `${secs}s`,
      '--delay': '0s',
    });
  h += moving(LION_TAIL, 12, -6, 7, 1.1) + sprite('theater-still', ...man, CONDUCTOR);
  h += moving(BATON_ARM, 16, -43, 9, 1.1) + moving(LION_HEAD, 0, -50, 2.5, 2.2);
  h += strip(W, H, house.stalls, seats - 2);
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The curtain sweeps
 * open on a painted sea with a ship on it, the lights blaze, and roses rain
 * onto the stage.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.theater-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 2.5);
  const layer = document.createElement('div');
  layer.className = 'theater-win';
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

/** The win: the curtain sweeps open on a painted sea, the lights blaze and roses rain onto the stage. */
function drawWin(r, W, H) {
  const p = layout.theater;
  if (!p) return '';
  const { M, wide, cx, ow, x0, top, hem, stage, lustres, lk, frame, lamps } = p;
  const { halves, swags } = theaterVelvet(p);
  const [w, h] = [ow, hem - top];
  // ---------- the set, behind the curtain ----------
  /**
   * One of the set's pieces: at (x, y) in the opening, `pw` x `ph` px, drawn (`g`) in screen
   * pixels. cls and vars: how it moves.
   */
  const piece = (cls, x, y, pw, ph, g, vars) => sprite(cls, x, y, pw, ph, `0 0 ${fx(pw)} ${fx(ph)}`, g, vars);
  let set = '';
  // where the moon goes (beside the win card, on a wide screen), and how big
  const mq = (M * (wide ? 0.18 : 0.17)) / 60;
  const mx = wide ? w * 0.82 : w * 0.27;
  const my = p.drop + mq * (wide ? 44 : 40);
  // stars on strings (they hang still: the moon does the swinging)
  const strings = Math.max(8, Math.round(w / (M * 0.085)));
  let [cords, stars] = ['', ''];
  for (let i = 0; i < strings; i++) {
    const [x, y] = [
      (w * (i + 0.5 + between(r, -0.25, 0.25))) / strings,
      p.drop + (wide ? H * 0.32 : H * 0.42) * between(r, 0.04, 0.9),
    ];
    const q = M * between(r, 0.014, 0.026);
    if (Math.hypot(x - mx, y - my) < mq * 46) continue; // (that would be on the moon)
    cords += `M${fx(x)} 0V${fx(y - q)}`;
    for (let v = 0; v < 10; v++)
      stars += `${v ? 'L' : 'M'}${go(x, y, v * 36, v % 2 ? q * 0.45 : q)
        .map(fx)
        .join(' ')}`;
    stars += 'Z';
  }
  const low = p.drop + (wide ? H * 0.32 : H * 0.42) + M * 0.03;
  set += piece('theater-still', 0, 0, w, low, line(cords, '#c8d4f4', 0.8, 0.6) + area(stars, '#ffd866'));
  set += el(
    'theater-sway',
    {
      left: `${fx(mx - mq * 34)}px`,
      top: '0px',
      width: `${fx(mq * 68)}px`,
      height: `${fx(my + mq * 34)}px`,
      'transform-origin': '50% 0',
      '--turn': '2.4deg',
      '--d': '1.9s',
    },
    `<svg viewBox="0 0 68 ${fx(my / mq + 34)}" style="width:100%;height:100%">${line(`M24 0V${fx(my / mq - 26)}M42 0V${fx(my / mq - 28)}`, '#c8d4f4', 0.8, 0.7)}${put(STAGE_MOON, 34, my / mq, 1)}</svg>`
  );
  // the sea, a row of boards behind another, rocking to and fro, and the ship between them
  const q = M * (wide ? 0.13 : 0.115);
  /** One row of waves, its crests `up` px above the stage, its boards going down to `to` px above it (behind the next row). */
  const row = (up, to, colour, crest, dx, secs) =>
    piece(
      'theater-wave',
      -q * 0.9,
      h - up,
      w + q * 1.8,
      up - to,
      boardWaves(w + q * 1.8, q, up - to, colour, crest),
      {
        '--dx': `${fx(dx * q)}px`,
        '--dy': `${fx(q * 0.1)}px`,
        '--d': `${secs}s`,
      }
    );
  const sk = (M * (wide ? 0.23 : 0.25)) / 92;
  const shipX = wide ? w * 0.1 + sk * 50 : w * 0.42;
  set += row(M * 0.2, M * 0.06, '#2f6ea8', '#a9d4ee', 0.5, 1.5);
  set += el(
    'theater-sail',
    {
      left: `${fx(shipX - sk * 50)}px`,
      top: `${fx(h - M * 0.125 - sk * 92)}px`,
      width: `${fx(sk * 112)}px`,
      height: `${fx(sk * 96)}px`,
      '--dx': `${fx(w * (wide ? 0.05 : 0.16))}px`,
    },
    sprite('theater-sway', 0, 0, sk * 112, sk * 96, '-50 -92 112 96', STAGE_SHIP, {
      'transform-origin': '45% 94%',
      '--turn': '5deg',
      '--d': '1.05s',
    })
  );
  set +=
    row(M * 0.14, 0, '#2a86b4', '#d2eefa', -0.5, 1.3) +
    row(M * 0.075, -q * 0.4, '#35a3bd', '#ffffff', 0.45, 1.1);
  // ---------- the curtain, sweeping open ----------
  halves.forEach((g, i) => {
    const hw = ow / 2;
    set += sprite(
      `theater-curtain${i ? ' theater-right' : ''}`,
      i * hw,
      0,
      hw,
      h,
      `${fx(x0 + i * hw)} ${fx(top)} ${fx(hw)} ${fx(h)}`,
      g +
        block(x0 + i * hw, top, hw, h, 'url(#theater-highshade)') +
        block(x0 + i * hw, hem - M * 0.3, hw, M * 0.3, 'url(#theater-footlit)')
    );
  });
  // the swags, the masks and the chandeliers go back in front of it all
  const deep = p.drop * 1.15;
  set += sprite('theater-still', 0, 0, w, deep, `${fx(x0)} ${fx(top)} ${fx(w)} ${fx(deep)}`, swags);
  let out = el(
    'theater-set',
    {
      left: `${fx(x0)}px`,
      top: `${fx(top)}px`,
      width: `${fx(w)}px`,
      height: `${fx(h)}px`,
      'border-radius': `${fx(frame * 1.05)}px ${fx(frame * 1.05)}px 0 0`, // (as the gold round it is)
    },
    set
  );
  const [a, b] = [M * 0.15, M * 0.09];
  out += sprite(
    'theater-still',
    cx - a,
    top - frame * 0.5 - b,
    a * 2,
    b * 2,
    `${fx(-a)} ${fx(-b)} ${fx(a * 2)} ${fx(b * 2)}`,
    put(MASKS, 0, 0, (M * 0.29) / 150)
  );
  if (wide)
    for (const x of lustres)
      out += sprite('theater-still', x - lk * 100, 0, lk * 200, lk * 170, '-100 0 200 170', LUSTRE.art);
  // ---------- the lights blaze ----------
  for (const x of lustres)
    out += el('theater-blaze', {
      left: `${fx(x - lk * 210)}px`,
      top: `${fx(-lk * 130)}px`,
      width: `${fx(lk * 420)}px`,
      height: `${fx(lk * 420)}px`,
    });
  out += el('theater-footflare', {
    left: `${fx(x0 - M * 0.05)}px`,
    top: `${fx(stage - M * 0.3)}px`,
    width: `${fx(ow + M * 0.1)}px`,
    height: `${fx(M * 0.32)}px`,
  });
  lamps.forEach(([x, y], i) => {
    if (x < -M * 0.05 || x > W + M * 0.05) return;
    out += el('theater-lampflare', {
      left: `${fx(x - M * 0.11)}px`,
      top: `${fx(y - M * 0.11)}px`,
      width: `${fx(M * 0.22)}px`,
      height: `${fx(M * 0.22)}px`,
      '--t': `${fx(0.25 + (i % 5) * 0.12)}s`,
    });
  });
  // ---------- roses: some fall from above, some are thrown from the boxes ----------
  const n = 14;
  for (let i = 0; i < n; i++) {
    const thrown = i % 2;
    const s = (M * between(r, 0.085, 0.11)) / 74;
    // (each lands on its own part of the stage's edge)
    const to = [
      x0 + ow * (0.04 + (0.92 * (((i * 5) % n) + r() * 0.7)) / n),
      between(r, hem - M * 0.012, stage + M * 0.004),
    ];
    const side = i % 4 === 1 ? 0 : 1;
    const from = thrown
      ? [
          side ? W - Math.max(0, p.side) * between(r, 0.2, 0.7) : Math.max(0, p.side) * between(r, 0.2, 0.7),
          H * between(r, 0.3, 0.55),
        ]
      : [to[0] + M * between(r, -0.12, 0.12), -M * 0.12];
    out += sprite('theater-rose', from[0] - 20 * s, from[1] - 40 * s, 40 * s, 80 * s, '-20 -42 40 80', ROSE, {
      '--dx': `${fx(to[0] - from[0])}px`,
      '--dy': `${fx(to[1] - from[1])}px`,
      '--up': `${fx(thrown ? -M * between(r, 0.12, 0.22) : 0)}px`,
      '--a': deg(between(r, -60, 60)),
      '--b': deg(pick(r, [-1, 1]) * between(r, 430, 470)),
      '--t': `${fx(0.75 + i * 0.15)}s`,
    });
  }
  // petals after them, a few at a time (big loose sheets of them were slow to draw)
  for (let i = 0; i < 7; i++) {
    const bits = [];
    const [pw, ph] = [M * 0.3, M * 0.26];
    for (let j = 0; j < 6; j++)
      bits.push([
        pw * between(r, -0.5, 0.5),
        ph * between(r, -0.5, 0.5),
        M * between(r, 0.014, 0.028),
        petal(r),
      ]);
    out += cluster(
      'theater-petals',
      (W * (((i * 3) % 7) + 0.5 + between(r, -0.3, 0.3))) / 7,
      -ph * 0.6,
      bits,
      {
        '--dy': `${fx(H * between(r, 0.72, 0.96))}px`,
        '--dx': `${fx(M * between(r, -0.14, 0.14))}px`,
        '--t': `${fx(0.6 + i * 0.28)}s`,
      }
    );
  }
  return out;
}

// ---------------- one thing at a time ----------------

/** The two masks of the theater, laughing and crying, `size` px across. */
export const masks = (size) =>
  painted(
    size,
    size,
    `<svg class="theater-whole" viewBox="-78 -79 156 156">${MASKS}</svg>` +
      glint(size * 0.13, size * 0.25, size * 0.12, 0) +
      glint(size * 0.86, size * 0.25, size * 0.1, -1.6)
  );

/** A chandelier of gold and crystal, `size` px across, never quite still. */
export function crystalChandelier(size) {
  const r = seeded(6);
  const k = (size * 0.98) / 200;
  const top = size * 0.07;
  let sparkles = '';
  for (let i = 0; i < 9; i++) {
    const [a, b] = LUSTRE.lamps[(i * 5 + 1) % LUSTRE.lamps.length];
    sparkles += glint(
      100 * k + a * k * 0.96,
      (b + 12) * k,
      k * between(r, 13, 19),
      -r() * 4,
      between(r, 2.5, 4.5)
    );
  }
  return painted(
    size,
    size,
    el('theater-lustre', {
      left: '-14%',
      top: '-8%',
      width: '128%',
      height: '116%',
      '--d': '4.4s',
      '--delay': '0s',
    }) +
      el(
        'theater-sway',
        {
          left: `${fx(size / 2 - 100 * k)}px`,
          top: `${fx(top)}px`,
          width: `${fx(200 * k)}px`,
          height: `${fx(170 * k)}px`,
          'transform-origin': '50% 0',
          '--turn': '1.2deg',
          '--d': '4s',
          '--delay': '0s',
        },
        `<svg viewBox="-100 0 200 170">${LUSTRE.art}</svg>${sparkles}`
      )
  );
}

/** A stage curtain over a box of `w` x `h` px, opening on a night sky and closing again. */
export function stageCurtain(w, h) {
  const m = Math.min(w, h);
  const { halves, swags } = theaterVelvet({
    x0: 0,
    x1: w,
    cx: w / 2,
    ow: w,
    top: 0,
    drop: m * 0.24,
    hem: h,
    M: m,
  });
  let out = starsOnStrings(seeded(12), w, h * 0.62, m) + paperMoonOnStrings(w / 2, h * 0.5, (m * 0.36) / 60);
  halves.forEach((g, i) => {
    out += sprite(
      `theater-curtain${i ? ' theater-right' : ''}`,
      (i * w) / 2,
      0,
      w / 2,
      h,
      `${fx((i * w) / 2)} 0 ${fx(w / 2)} ${fx(h)}`,
      g + block((i * w) / 2, h * 0.6, w / 2, h * 0.4, 'url(#theater-footlit)')
    );
  });
  return painted(w, h, out + screen(swags), 'theater-cut theater-show');
}

/**
 * A box at the side of a theater, `size` px tall, with two animals in it. who: which ones (0: a rabbit with
 * a fan and a bear, 1: a crocodile and a mouse, 2: a giraffe and a hedgehog, 3: an elephant with a fan and a
 * bird on its head, 4: a stag and a fox).
 */
export function operaBox(size, who = 0) {
  const k = (size * 0.96) / 126;
  const [x, y] = [size / 2 - 50 * k, size * 0.01];
  const [, ...held] = GUESTS[who];
  const [fanX, fanY] = held.length ? inBox(-1, ...held) : [];
  return painted(
    size,
    size,
    `<svg class="theater-whole" viewBox="${fx(-x / k)} ${fx(-y / k)} ${fx(size / k)} ${fx(size / k)}">${theaterBox(who)}</svg>` +
      sprite(
        'theater-lustre theater-glow',
        x + 26 * k,
        y + 62.5 * k,
        48 * k,
        48 * k,
        '-24 -24 48 48',
        oval(0, 0, 24, 'url(#theater-lampglow)'),
        { '--d': '3.4s', '--delay': '0s' }
      ) +
      (held.length
        ? sprite(
            'theater-sway',
            x + (fanX - 13) * k,
            y + (fanY - 17) * k,
            26 * k,
            19 * k,
            '-13 -17 26 19',
            FAN,
            { 'transform-origin': '50% 90%', '--turn': '13deg', '--d': '1s', '--delay': '0s' }
          )
        : '')
  );
}

/** A lion conducting, seen from behind, `size` px tall, his baton and his tail keeping time. */
export const lionConductor = (size) =>
  onPodium(
    size,
    CONDUCTOR,
    [[LION_TAIL, 12, -6, 7, 0.9]],
    [
      [BATON_ARM, 16, -43, 12, 0.9],
      [LION_HEAD, 0, -50, 2.5, 1.8],
    ]
  );

/** A painted sea rocking to and fro on a stage, with a ship and a moon, over a box of `w` x `h` px. */
export function paintedSea(w, h) {
  const m = Math.min(w, h);
  const q = m * 0.24;
  /** A row of wooden waves, its crests at `top`, rocking `dx` waves to the side. */
  const row = (top, colour, crest, dx, secs) =>
    sprite(
      'theater-wave',
      -q,
      top,
      w + q * 2,
      h - top + q,
      `0 0 ${fx(w + q * 2)} ${fx(h - top + q)}`,
      boardWaves(w + q * 2, q, h - top + q, colour, crest),
      { '--dx': `${fx(dx * q)}px`, '--dy': `${fx(q * 0.1)}px`, '--d': `${secs}s` }
    );
  const k = (m * 0.6) / 92;
  const x = w * (w > h ? 0.3 : 0.44);
  return painted(
    w,
    h,
    starsOnStrings(seeded(5), w, h - m * 0.56, m) +
      paperMoonOnStrings(w * (w > h ? 0.78 : 0.7), (h - m * 0.5) * 0.52 + m * 0.06, (m * 0.3) / 60) +
      row(h - m * 0.42, '#2f6ea8', '#a9d4ee', 0.5, 1.9) +
      sprite(
        'theater-sway',
        x - 50 * k,
        h - m * 0.24 - 92 * k,
        112 * k,
        96 * k,
        '-50 -92 112 96',
        STAGE_SHIP,
        { 'transform-origin': '45% 94%', '--turn': '5deg', '--d': '1.6s', '--delay': '0s' }
      ) +
      row(h - m * 0.3, '#2a86b4', '#d2eefa', -0.5, 1.7) +
      row(h - m * 0.16, '#35a3bd', '#ffffff', 0.45, 1.5),
    'theater-cut theater-set'
  );
}

/** A spotlight and its beam, across a box `size` px wide, dust drifting through it. */
export function spotlight(size) {
  const r = seeded(15);
  const [lx, ly, tx, ty] = [size * 0.17, size * 0.2, size * 0.66, size * 0.76];
  let dust = '';
  for (let i = 0; i < 9; i++) {
    const t = between(r, 0.25, 1);
    const s = size * between(r, 0.008, 0.018);
    dust += el('theater-dust', {
      left: `${fx(mixAt(lx, tx, t) + size * between(r, -0.14, 0.14) * t)}px`,
      top: `${fx(mixAt(ly, ty, t) + size * between(r, -0.14, 0.14) * t)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--dx': `${fx(size * between(r, -0.1, 0.1))}px`,
      '--dy': `${fx(size * between(r, -0.04, 0.12))}px`,
      ...timing(r, 5, 9),
    });
  }
  return painted(
    size,
    size,
    beam(r, lx, ly, tx, ty, size * 0.2, 4) +
      dust +
      sprite(
        'theater-still',
        lx - size * 0.15,
        ly - size * 0.15,
        size * 0.3,
        size * 0.3,
        '-26 -26 52 52',
        SPOTLIGHT
      )
  );
}

/** A long-stemmed rose, `size` px tall. */
export const rose = (size) =>
  painted(
    size,
    size,
    sprite('theater-sway', size * 0.27, size * 0.01, size * 0.46, size * 0.98, '-19 -44 38 81', ROSE, {
      'transform-origin': '50% 98%',
      '--turn': '4deg',
      '--d': '3s',
      '--delay': '0s',
    })
  );

/** A velvet seat from the stalls, seen from behind, `size` px tall. */
export const velvetSeat = (size) =>
  painted(size, size, `<svg class="theater-whole" viewBox="-5.4 0 67 67">${SEAT}</svg>`);

/** The moon asleep on its strings, `size` px tall, swinging. */
export const paperMoon = (size) =>
  painted(size, size, paperMoonOnStrings(size / 2, size * 0.62, (size * 0.66) / 60));

/** A fan, `size` px across, going to and fro. */
export const fan = (size) =>
  painted(
    size,
    size,
    sprite('theater-sway', size * 0.06, size * 0.17, size * 0.88, size * 0.64, '-12.4 -17 24.8 18', FAN, {
      'transform-origin': '50% 95%',
      '--turn': '13deg',
      '--d': '0.95s',
      '--delay': '0s',
    })
  );

/** A footlight in its gold shell, `size` px across. */
export const footlight = (size) =>
  painted(
    size,
    size,
    sprite(
      'theater-lustre theater-glow',
      -size * 0.1,
      -size * 0.16,
      size * 1.2,
      size * 1.2,
      '-20 -20 40 40',
      oval(0, 0, 20, 'url(#theater-lampglow)'),
      { '--d': '3.8s', '--delay': '0s' }
    ) + `<svg class="theater-whole" viewBox="-17 -26 34 34">${oval(0, -13, 6, '#fff6da', 6)}${SHELL}</svg>`
  );

/** A player's music on its stand, `size` px tall, a little lamp lighting it. */
export const musicStand = (size) =>
  painted(
    size,
    size,
    sprite(
      'theater-lustre theater-glow',
      size * 0.1,
      -size * 0.1,
      size * 0.8,
      size * 0.8,
      '-16 -16 32 32',
      oval(0, 0, 16, 'url(#theater-lampglow)'),
      { '--d': '3.2s', '--delay': '0s' }
    ) +
      `<svg class="theater-whole" viewBox="-20 -23 40 40">${line('M0 14V16M0 14L-7 17M0 14L7 17', '#0d0406', 1.8)}${STAND}</svg>`
  );

/** Rose petals drifting down over a box of `w` x `h` px. */
export function fallingPetals(w, h) {
  const r = seeded(20);
  const m = Math.min(w, h);
  let out = '';
  const n = Math.round(4 + (4 * Math.max(w, h)) / m);
  for (let i = 0; i < n; i++) {
    const bits = [];
    for (let j = 0; j < 7; j++)
      bits.push([
        m * between(r, -0.42, 0.42),
        m * between(r, -0.3, 0.3),
        m * between(r, 0.035, 0.075),
        petal(r),
      ]);
    out += cluster('theater-petals theater-falling', (w * (((i * 3) % n) + 0.5)) / n, -m * 0.34, bits, {
      '--dy': `${fx(h + m * 0.7)}px`,
      '--dx': `${fx(m * between(r, -0.3, 0.3))}px`,
      '--t': `${fx((-7 * i) / n)}s`,
    });
  }
  return painted(w, h, out, 'theater-cut theater-velvet');
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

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

// Gradients the rooms' things share. theater-round makes a thing look round: laid
// over it, it darkens both edges and leaves a line of light. theater-ball does that
// for a ball, lit from the upper left. (The colour changes where nothing of it
// shows: a gradient from white straight to black goes through a chalky grey.)
const PAINT =
  lin('theater-foot', [
    [0, '#1a0c05', 0.6],
    [1, '#1a0c05', 0],
  ]) +
  rad('theater-pool', [
    [0, '#000'],
    [0.35, '#000', 0.75],
    [1, '#000', 0],
  ]) +
  lin(
    'theater-fold',
    [
      [0, '#1c0206', 0.78],
      [0.2, '#1c0206', 0.28],
      [0.33, '#1c0206', 0],
      [0.33, '#ffb3a4', 0],
      [0.47, '#ffb3a4', 0.34],
      [0.62, '#ffb3a4', 0],
      [0.62, '#1c0206', 0],
      [1, '#1c0206', 0.8],
    ],
    [0, 0, 1, 0]
  ) +
  lin('theater-highshade', [
    [0, '#12030a', 0.5],
    [0.7, '#12030a', 0],
  ]) +
  lin('theater-footlit', [
    [0, '#ffb066', 0],
    [1, '#ffb066', 0.4],
  ]) +
  rad('theater-spot', [
    [0, '#fff3d0', 0.34],
    [0.8, '#ffe3ac', 0.26],
    [1, '#ffe3ac', 0],
  ]) +
  rad('theater-lampglow', [
    [0, '#ffe9b0', 0.95],
    [0.22, '#ffd98a', 0.5],
    [1, '#ffb347', 0],
  ]);

// A candle's flame, about 11 x 17, its foot at (0, 0).
const LICK =
  area('M0-15C5.5-6 5 1 0 1.5C-5 1-5.5-6 0-15Z', '#ffb347') +
  area('M0-11C3.6-5 3.4 .6 0 1C-3.4 .6-3.6-5 0-11Z', '#ffe08a') +
  area('M0-6.5Q2.2-2 0 .5Q-2.2-2 0-6.5Z', '#fffbe6');

/** The number `t` of the way (0 to 1) from a to b. */
const mixAt = (a, b, t) => a + (b - a) * t;

/** The dark that lies over a room but for pools of light: `lights` are [x, y, how far, how bright (0 to 1)]. */
function gloom(id, W, H, colour, o, lights) {
  const pools = lights
    .map(
      ([x, y, q, b]) =>
        `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(q)}" style="fill:url(#theater-pool);fill-opacity:${b}"/>`
    )
    .join('');
  return (
    `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${fx(W)}" height="${fx(H)}">${block(0, 0, W, H, '#fff')}${pools}</mask>` +
    `<rect width="${fx(W)}" height="${fx(H)}" mask="url(#${id})" style="fill:${colour};fill-opacity:${o}"/>`
  );
}

// A gold chandelier hung with crystal: 200 wide and 168 tall, from (0, 0).
const LUSTRE = (() => {
  // its two rings of lamps: [half its width, how deep the ring looks, its height, how many lamps]
  const tiers = [
    [44, 7, 66, 5],
    [82, 13, 104, 9],
  ];
  const lamps = tiers.flatMap(([rx, ry, y, n]) =>
    Array.from({ length: n }, (_, i) => {
      const a = ((i / (n - 1)) * 184 - 2) * (Math.PI / 180);
      return [-Math.cos(a) * rx, y + Math.sin(a) * ry];
    })
  );
  /** A string of crystals from one point to another, hanging `sag` low. */
  const beads = (x0, y0, x1, y1, sag) =>
    `M${fx(x0)} ${fx(y0)}Q${fx((x0 + x1) / 2)} ${fx((y0 + y1) / 2 + sag * 2)} ${fx(x1)} ${fx(y1)}`;
  let [arms, strings, drops] = ['', '', ''];
  for (const [x, y] of lamps) {
    const up = y < 85 ? 66 : 104;
    arms += `M0 ${up - 8}Q${fx(x * 0.35)} ${fx(y + 26)} ${fx(x * 0.86)} ${fx(y + 11)}T${fx(x)} ${fx(y)}`;
    drops += `M${fx(x)} ${fx(y + 6)}L${fx(x + 2.2)} ${fx(y + 12)}L${fx(x)} ${fx(y + 17)}L${fx(x - 2.2)} ${fx(y + 12)}Z`;
  }
  for (const [rx, , y] of tiers) {
    for (const s of [-1, 1]) {
      strings += beads(s * 9, 24, s * rx, y, y * 0.14) + beads(s * 6, 28, s * rx * 0.55, y + 4, y * 0.14);
    }
  }
  const lower = lamps.slice(5);
  for (let i = 1; i < lower.length; i++) strings += beads(...lower[i - 1], ...lower[i], 9);
  for (const s of [-1, -0.5, 0, 0.5, 1]) strings += beads(s * 60, 122 - Math.abs(s) * 8, 0, 152, 6);
  const crystal = `stroke-linecap:round;stroke-dasharray:0 4.6`;
  return {
    lamps,
    art:
      line('M0 0V14', '#8a6420', 2.4) +
      area('M-13 14H13L9 22Q0 27-9 22Z', '#e9c25f') +
      area('M4 14H13L9 22Q6 24.5 3 25Z', '#a87a26') +
      `<path d="${strings}" style="stroke:#d9e6f2;stroke-width:3.4;${crystal}"/><path d="${strings}" style="stroke:#ffffff;stroke-width:1.5;${crystal}"/>` +
      // the stem: an urn, a ball, a bowl
      area('M-3 24H3V40Q12 46 8 56Q5 62 3 66H-3Q-5 62-8 56Q-12 46-3 40Z', '#d8aa48') +
      area('M0 24H3V40Q12 46 8 56Q5 62 3 66H0Z', '#99701f') +
      area('M-4 66H4V92Q15 98 13 108Q8 120 0 122Q-8 120-13 108Q-15 98-4 92Z', '#d8aa48') +
      area('M0 66H4V92Q15 98 13 108Q8 120 0 122Z', '#99701f') +
      line(arms, '#8a6420', 3.6) +
      line(arms, '#efcb6e', 1.5) +
      area(drops, '#e6f1fb', 0.9) +
      area('M0 150L4.5 158L0 168L-4.5 158Z', '#ffffff', 0.95) +
      // the lamps: a gold cup, a candle
      lamps
        .map(
          ([x, y]) =>
            area(
              `M${fx(x - 5.5)} ${fx(y - 2)}H${fx(x + 5.5)}Q${fx(x + 4)} ${fx(y + 5)} ${fx(x)} ${fx(y + 5.5)}Q${fx(x - 4)} ${fx(y + 5)} ${fx(x - 5.5)} ${fx(y - 2)}Z`,
              '#efcb6e'
            ) +
            block(x - 2, y - 13, 4, 11.5, '#fff4dc') +
            put(LICK, x, y - 14, 0.62)
        )
        .join(''),
  };
})();

// The two masks of the theater, laughing and crying, on a gold cartouche: 150 x 84, its middle at (0, 0).
const MASKS = (() => {
  /** A mask 40 wide, its face and its shade: laughing (`glad`) or crying. */
  const face = (glad) =>
    area('M-20-22Q0-29 20-22C23-6 19 12 8 21Q0 27-8 21C-19 12-23-6-20-22Z', '#fff1d2') +
    area('M6-26Q14-25 20-22C23-6 19 12 8 21Q4 24 0 25C12 12 14-8 6-26Z', '#d9b98a') +
    area(
      glad
        ? 'M-14-6Q-9-13-3.5-6Q-9-9-14-6ZM14-6Q9-13 3.5-6Q9-9 14-6Z'
        : 'M-14-9Q-9-5-3.5-10Q-6-2-10-2.5Q-13-3-14-9ZM14-9Q9-5 3.5-10Q6-2 10-2.5Q13-3 14-9Z',
      '#4a1a16'
    ) +
    line(glad ? 'M-15-13Q-9-18-4-14M15-13Q9-18 4-14' : 'M-15-12Q-9-14-4-18M15-12Q9-14 4-18', '#8a5a30', 1.8) +
    line('M0-6Q-3 2-1 4H2', '#b98f60', 1.5) +
    area(
      glad ? 'M-12 6Q0 13 12 6Q9 19 0 19.5Q-9 19-12 6Z' : 'M-10 18Q-7 7 0 7Q7 7 10 18Q0 11-10 18Z',
      '#4a1a16'
    ) +
    line('M-20-22Q0-29 20-22C23-6 19 12 8 21Q0 27-8 21C-19 12-23-6-20-22Z', '#c9973f', 1.6);
  return (
    // scrolls to both sides
    [-1, 1]
      .map((s) =>
        put(
          area(
            'M10-30C34-44 54-36 60-22C66-6 52 2 45-6C41-12 48-18 52-14C50-24 38-26 32-14C40 8 60 6 74 22C54 22 36 24 22 36L4 40Z',
            '#d8aa48'
          ) +
            line('M14-26C36-38 52-32 57-20M34-6C44 8 58 8 70 20', '#fbe6a4', 1.8) +
            line('M20 34C34 23 50 20 66 20', '#8a6420', 1.8),
          0,
          0,
          s,
          1
        )
      )
      .join('') +
    area('M0-40Q26-40 30-14Q32 14 0 42Q-32 14-30-14Q-26-40 0-40Z', '#7d1420') +
    line('M0-40Q26-40 30-14Q32 14 0 42Q-32 14-30-14Q-26-40 0-40Z', '#efcb6e', 3) +
    `<g transform="translate(17 5) rotate(13) scale(.86)">${face(false)}</g>` +
    `<g transform="translate(-15 -3) rotate(-11) scale(.94)">${face(true)}</g>`
  );
})();

// The animals in the dark of a box, 42 x 40, up from y = 0, looking to the right:
// [their outlines, where one of them holds a fan: x, y (if one does)].
const GUESTS = [
  // a rabbit with one ear bent, fanning herself, and a bear
  [
    'M0 0Q0-9 6-11.5Q3.5-14 4.5-18Q5-20 6.300-21.300Q4-27 5-33.500Q6.300-37 8.200-33.800Q9.800-28 9.700-22.700Q10.300-28.500 12.300-33Q14.300-35.500 16-32.500Q17.500-30.200 20.500-30.700Q22-29 19.300-27.500Q16-26 13.800-22Q16.500-20.500 17.800-17.800Q18.800-15 16.500-13.700Q15-13 13.500-13Q17.500-10.500 18 0Z' +
      'M20 0Q19.500-10.500 25-13.500Q22-16.500 22.300-21Q20.500-23 21.700-25.500Q24-27.500 26.300-25.600Q29.500-27 32.700-25.600Q35.500-27.300 37.300-25Q38.300-22.500 36.800-20.800Q41-18.500 41.500-15.800Q41-13.500 36-13.200Q41.500-10 41.500 0Z',
    17,
    -2.4,
  ],
  // a crocodile in a top hat, and a mouse
  [
    'M0 0Q0-12 4-18Q2.500-23 5-27.500H2V-29.500H5L4.500-40H15.500L15-29.500H18V-27.500H15.500Q18-27.500 19.500-25.500L31-24.800Q33-27.300 35.500-26Q37.800-23.800 36-21.800L34-21L33-19.300L31.500-21L29.500-19.200L28-20.900L25.800-18.900L24-20.600L20-18.300L16.500-18.500Q17.500-9 17.500 0Z' +
      'M23 0Q23-5.500 25.800-7.200Q24-8 23.300-10Q20.800-11.500 21.500-14Q23-16.500 26-15.300Q27.700-14.500 28-12.800Q29-15.800 32-15.300Q35-14 34.200-11Q38-9 39.800-6.800Q37.500-5.600 34.500-5.800Q37-3.500 37 0Z',
  ],
  // a giraffe with her head up under the drapes, and a hedgehog
  [
    'M0 0Q1-8 5-13Q6-22 6.500-28Q5-29.500 4-31.500Q6.500-32 8-31Q7.700-33.500 7-35.500Q8-37 9.200-35.800L10-32.500L11.500-32.700Q11.300-35 11.200-36.700Q12.700-37.800 13.700-36.300L14-32.300Q18-30 20.500-26.800Q21-24.500 18.500-23.800Q15-23.500 12.800-24.500Q12.500-17 15-12Q18-8 18 0Z' +
      'M21.500 0L19.500-2.500L22-4L19.800-7L23-8L21.700-11.500L25-11.700L24.800-15.300L28-14.500L29-18L31.500-16.200L33.700-19L35-15.500Q37-13.500 37.500-11.500Q40.500-10.300 42.500-8Q41.500-6.500 38-6.300Q39.500-4 39.500 0Z',
  ],
  // an elephant with a fan in its trunk, and a bird on its head
  [
    'M2 0Q1-10 6-13Q0-15 .5-21.500Q2-28.500 8.500-28Q12-31 17.500-30Q23-28.500 23.500-22Q24-17.500 26-16Q28.500-15.800 29-19Q29-22.500 32-24Q34.500-24 33.500-22Q32.300-21 32.500-18Q32.300-11.500 27-10.800Q24-10.800 22.500-12.500Q26-8 26 0Z' +
      'M12.500-29.500Q10-31 7.500-34.500Q11-34.500 13-33Q13-36.500 16-37Q18-37 18.500-35.300L21-34.700L18.600-33.700Q18.500-30.500 16-29.500Z',
    33,
    -22,
  ],
  // a stag, and a fox
  [
    'M0 0Q0-9 6-12Q8-15 7.500-18.500Q4.500-19 2.500-21Q5.500-22 8-20.800Q6.500-24.500 4-26.500Q1.500-29 2-34L3.300-30.500Q4.500-29 6-28.300Q5-32 6.500-36L7.300-29.500Q9-26 9.500-22.300Q11-26 12.500-29.500L13.500-36.500Q15.500-32 14.200-28.500Q16-29 17-30.500L18.500-33.500Q19-28.500 16.300-26.200Q13.500-24.500 12.500-21.500Q18-19 21.300-15Q21.500-13 19.500-12.500Q15.500-12.500 13.500-13.500Q17.500-9 18 0Z' +
      'M22 0Q22-8 26.500-11Q24.500-13.500 25-17L24.500-24L29-20Q31-20.300 32.500-19.700L36.500-24L36.500-17.500Q39.500-14.500 43.500-12.800Q43.500-11 41-10.800Q37.500-10.300 35-10.500Q39-7 39 0Z',
  ],
];

/** Where a place in the drawings of GUESTS is in a box on the left (s: -1) or right (1) of the stage: they all look at it. */
const inBox = (s, x, y) => [50 + s * (25 - x * 1.25), 75 + y * 1.25];

/**
 * A box at the side of the theater, 100 x 118 (the top of its alcove at y = 0): drapes, animals in the dark, a
 * gold front with a lamp on it. who: which of GUESTS; s: -1 on the left of the stage, 1 on the right.
 */
const theaterBox = (who, s = -1) =>
  // the alcove, its gold arch and red drapes
  area('M8 78V34Q8 2 50 2Q92 2 92 34V78Z', '#c9973f') +
  area('M12.5 78V35Q12.5 6.5 50 6.5Q87.5 6.5 87.5 35V78Z', '#2a0a10') +
  oval(50, 64, 36, '#a34a2a', 36, 0.75) +
  // (each with the light of the stage along its edge)
  put(area(GUESTS[who][0], '#d9763f', 0.8), ...inBox(s, 0.55, -0.35), -s * 1.25, 1.25) +
  put(area(GUESTS[who][0], '#170508'), ...inBox(s, 0, 0), -s * 1.25, 1.25) +
  // (a drape at each side)
  [1, -1]
    .map((side) =>
      put(
        area('M12.5 78V35Q12.5 6.5 50 6.5Q36 14 31 32Q26 48 17 54Q20 66 19 78Z', '#8f1b28') +
          line('M44 8Q28 16 24 36Q21 48 15 53M33 11Q20 20 18 40M17 60Q18.5 68 16.5 77', '#c9404c', 1.6, 0.8) +
          area('M12.5 52Q18 51 19.5 54L18.5 57.5Q15 55.5 12.5 56Z', '#efcb6e'),
        side > 0 ? 0 : 100,
        0,
        side,
        1
      )
    )
    .join('') +
  area(
    'M12.5 35Q12.5 6.5 50 6.5Q87.5 6.5 87.5 35Q80 20 66 24Q58 16 50 24Q42 16 34 24Q20 20 12.5 35Z',
    '#a8202e'
  ) +
  line('M12.5 35Q20 20 34 24Q42 16 50 24Q58 16 66 24Q80 20 87.5 35', '#efcb6e', 1.8) +
  // the front: it bulges out, with a velvet rail along its top
  area('M2 76Q50 84 98 76L95 103Q50 118 5 103Z', '#d8b56a') +
  area('M2 76Q50 84 98 76L97.5 82Q50 90.5 2.5 82Z', '#a87a26') +
  area('M10 87Q28 90.5 44 91V107Q26 106 12 101ZM56 91Q72 90.5 90 87L88 101Q74 106 56 107Z', '#f3dfae') +
  line('M14 91Q20 101 28 94Q36 102 41 95M59 95Q64 102 72 94Q80 101 86 91', '#c08f3a', 2) +
  area(ring(28, 93, 2.2) + ring(72, 93, 2.2), '#a8202e') +
  area('M5 103Q50 118 95 103L93 107Q50 123 7 107Z', '#8a6420') +
  area('M44 113.5Q50 114.5 56 113.5Q54 122 50 124Q46 122 44 113.5Z', '#c9973f') +
  area('M0 71Q50 79 100 71V77Q50 85.5 0 77Z', '#a8202e') +
  line('M1 72.5Q50 80.5 99 72.5', '#de5a62', 1.5) +
  // the lamp: two globes on a gold bracket
  line('M50 101V93M43 90Q43 96 50 96Q57 96 57 90', '#8a6420', 1.8) +
  oval(43, 86.5, 4, '#fff3cf') +
  oval(57, 86.5, 4, '#fff3cf');

/** One of the conductor's paws, held up, its middle at (x, y). */
function paw(x, y) {
  return (
    oval(x, y, 5.4, '#d9984a', 5.6) +
    line(`M${fx(x - 1.8)} ${fx(y - 5)}v2.6M${fx(x + 1.8)} ${fx(y - 5)}v2.6`, '#a8692a', 1.1)
  );
}

// The conductor, a lion seen from behind, standing on (0, 0): his body, and what moves by itself:
// his tail (from where it grows), the arm with the baton (about the shoulder) and his head.
const CONDUCTOR =
  area('M-19 0L-21-36Q-21-47-9-51H9Q21-47 21-36L19 0Z', '#1c0d13') +
  area('M-19 0L-21-36Q-21-47-9-51H-2V0Z', '#2c151d') +
  line('M0-46V-2', '#0d0508', 1.2) +
  // his left arm, held out over the players
  line('M-16-43L-32-41L-39-58', '#2c151d', 8.5) +
  line('M-39.5-60L-40-62.5', '#f7ecd8', 7.5) +
  paw(-41, -68);

const LION_TAIL =
  line('M12-6Q36 0 41-17Q44-27 40-34', '#d9984a', 3.4) +
  area('M40-32Q34-37 38-47Q40-42 44-46Q47-37 42-32Q41-31 40-32Z', '#8a4518');

const BATON_ARM =
  line('M16-43L31-47L37-64', '#1c0d13', 8.5) +
  line('M37.5-66L38-68.5', '#f7ecd8', 7.5) +
  line('M37.5-72L53-95', '#fff6e0', 1.7) +
  paw(38.5, -74);

const LION_HEAD =
  // his ears, dark at the back, and his mane, down over his collar
  [-1, 1]
    .map((s) => oval(s * 14, -79.5, 5.8, '#d9984a', 5.6) + oval(s * 14.7, -80.2, 3.4, '#5a2f18', 3.2))
    .join('') +
  area(
    'M0-83C-12-84-19-77-20.500-67C-21.500-59-20.500-54-25-48.500Q-19-47.500-16.500-50Q-16.500-45.500-19.500-41.500Q-12.500-41.500-9.500-46Q-7.500-41-10-36.500Q-3-38.500-1-44.500Q2-39.500 7.500-37Q7-42 8.500-46Q12.500-41 19-41Q16.500-45.500 16.500-50Q19.500-47.500 25-48.500Q20.500-54 20.500-67C19-77 12-84 0-83Z',
    '#8a4518'
  ) +
  area(
    'M0-81C-9-81.500-15-75.500-16-66.500C-16.500-60-16-56.500-19-52.500Q-14.500-52-12.500-54.500Q-12.500-50.500-14-47.500Q-8.500-48-6.500-52Q-4.500-48-1-44.500Q-.5-48.500 2.500-52Q5-48 11-47Q9.500-50.500 10.500-54.500Q13.500-52 18.500-52.500Q15.500-56.500 15.500-66.500C14.500-75.500 9-81.500 0-81Z',
    '#b05f27'
  ) +
  area(
    'M0-79C-6-79-10.500-74-11-67C-11.500-61.500-10.500-59-12.500-56Q-8.500-56-7-58.500Q-6-54.500-3.500-52Q-2.500-55.500-1-58Q1.500-54 5-52.500Q5-56 6-58.500Q8.500-56 12-56Q10.500-59 10.500-67C10-74 6-79 0-79Z',
    '#cf8338'
  ) +
  line('M-1-76Q-7-71-7.500-62M1-76Q0-69-1.500-63M3-75.500Q7.500-70 7-62', '#a65a24', 1.3);

// A seat of the stalls from behind, 56 x 66: its top at y = 0.
const SEAT =
  area('M2 66V18Q2 0 28 0Q54 0 54 18V66Z', '#a87a26') +
  area('M4.5 66V18.5Q4.5 2.8 28 2.8Q51.5 2.8 51.5 18.5V66Z', '#e9c25f') +
  area('M7.5 66V20Q7.5 6 28 6Q48.5 6 48.5 20V66Z', '#7d1420') +
  area('M10.5 66V22Q10.5 9 28 9Q45.5 9 45.5 22V66Z', '#a3202e') +
  area('M10.5 40V22Q10.5 9 28 9Q38 9 42 13Q28 12 20 20Q14 28 13.5 44Z', '#cf4450', 0.55) +
  line('M19 24L28 32L37 24M19 42L28 34L37 42M28 34V32', '#7d1420', 1.2, 0.8) +
  area(
    ring(19, 23, 1.5) + ring(37, 23, 1.5) + ring(28, 33, 1.5) + ring(19, 43, 1.5) + ring(37, 43, 1.5),
    '#efcb6e'
  );

// A footlight's gold shell, 30 x 19, its foot in the middle at (0, 0) (its lamp is behind it).
const SHELL =
  area('M-6 0C-16-1-17-13-11-16C-8-19-4-18.5-3-18Q0-20.5 3-18C4-18.5 8-19 11-16C17-13 16-1 6 0Z', '#d8aa48') +
  line('M-3 0L-9.5-14M-1-1L-3-17M1-1L3-17M3 0L9.5-14', '#8a6420', 1.4) +
  line('M-13-12Q-9-17.5-4-17Q0-19.5 4-17Q9-17.5 13-12', '#fff0b8', 1.3) +
  block(-8, -2, 16, 3.5, '#a87a26', 1);

/** A swag of velvet hung between x0 and x1 at height y, `deep` px low in the middle, fringed with gold. */
function swag(x0, x1, y, deep) {
  const [mid, w] = [(x0 + x1) / 2, x1 - x0];
  /** The sweep of one fold: `e` px in from each side, `d` px low in the middle. */
  const curve = (e, d) => `M${fx(x0 + e)} ${fx(y)}Q${fx(mid)} ${fx(y + d * 2)} ${fx(x1 - e)} ${fx(y)}`;
  const tones = ['#7a121d', '#b52a37', '#8f1a26', '#c63945', '#9c1f2b', '#d14c57'];
  const fringe = deep * 0.13;
  return (
    `<path d="${curve(0, deep)}" style="stroke:#a87a26;stroke-width:${fx(fringe)};stroke-linecap:butt"/>` +
    `<path d="${curve(0, deep)}" style="stroke:#f6dc92;stroke-width:${fx(fringe)};stroke-linecap:butt;stroke-dasharray:${fx(fringe * 0.16)} ${fx(fringe * 0.2)}"/>` +
    tones.map((c, i) => area(`${curve(w * 0.028 * i, deep * (0.96 - i * 0.16))}Z`, c)).join('')
  );
}

/** The tail of velvet that hangs between two swags, its middle at x, `w` wide and `h` long, with a tassel in front. */
function jabot(x, y, w, h) {
  /** A point of it: `u` widths from the middle, `v` of the way down. */
  const p = (u, v) => `${fx(x + w * u)} ${fx(y + h * v)}`;
  const hem = `M${p(-0.5, 0.56)}L${p(-0.26, 0.7)}L${p(-0.2, 0.66)}L${p(0, 0.82)}L${p(0.2, 0.66)}L${p(0.26, 0.7)}L${p(0.5, 0.56)}`;
  const tw = w * 0.2;
  return (
    line(hem, '#efcb6e', w * 0.1) +
    area(`${hem}V${fx(y)}H${fx(x - w * 0.5)}Z`, '#a8202e') +
    area(
      `M${p(-0.26, 0)}V${fx(y + h * 0.7)}L${p(-0.2, 0.66)}V${fx(y)}ZM${p(0.26, 0)}V${fx(y + h * 0.7)}L${p(0.2, 0.66)}V${fx(y)}Z`,
      '#5f0c16'
    ) +
    area(
      `M${p(-0.5, 0)}V${fx(y + h * 0.56)}L${p(-0.42, 0.607)}V${fx(y)}ZM${p(-0.06, 0)}V${fx(y + h * 0.77)}L${p(0.04, 0.785)}V${fx(y)}Z`,
      '#d14c57',
      0.65
    ) +
    // the cord, its ball and its skirt
    line(`M${fx(x)} ${fx(y)}V${fx(y + h * 0.74)}`, '#c9973f', w * 0.05) +
    area(
      `M${fx(x - tw * 0.55)} ${fx(y + h * 0.82)}H${fx(x + tw * 0.55)}L${fx(x + tw)} ${fx(y + h * 1.08)}Q${fx(x)} ${fx(y + h * 1.13)} ${fx(x - tw)} ${fx(y + h * 1.08)}Z`,
      '#e9c25f'
    ) +
    line(
      [-0.5, -0.17, 0.17, 0.5]
        .map(
          (u) => `M${fx(x + tw * u * 0.8)} ${fx(y + h * 0.86)}L${fx(x + tw * u * 1.3)} ${fx(y + h * 1.08)}`
        )
        .join(''),
      '#a87a26',
      w * 0.02
    ) +
    oval(x, y + h * 0.79, tw * 0.62, '#f6dc92') +
    block(x - tw * 0.6, y + h * 0.83, tw * 1.2, h * 0.03, '#a87a26')
  );
}

/**
 * Half of the stage curtain, over [x, y, w, h]: `n` folds of red velvet with a
 * gold border near the hem and a fringe along it.
 */
function velvet(r, [x, y, w, h], n) {
  const hem = w * 0.018; // how far each fold's foot dips
  const widths = Array.from({ length: n }, () => between(r, 0.75, 1.3));
  const sum = widths.reduce((a, b) => a + b, 0);
  let [foot, shade] = ['', ''];
  let fold = x;
  for (const u of widths) {
    const fw = (u / sum) * w;
    foot += `Q${fx(fold + fw / 2)} ${fx(y + h + hem * 2)} ${fx(fold + fw)} ${fx(y + h)}`;
    shade += `<path d="M${fx(fold)} ${fx(y)}V${fx(y + h)}Q${fx(fold + fw / 2)} ${fx(y + h + hem * 2)} ${fx(fold + fw)} ${fx(y + h)}V${fx(y)}Z" style="fill:url(#theater-fold)"/>`;
    fold += fw;
  }
  const shape = `M${fx(x)} ${fx(y)}V${fx(y + h)}${foot}V${fx(y)}Z`;
  const gold = w * 0.1;
  return (
    area(shape, '#ad1f2d') +
    block(x, y + h - gold * 2.1, w, gold * 0.95, '#c9973f') +
    block(x, y + h - gold * 2.25, w, gold * 0.12, '#f6dc92') +
    block(x, y + h - gold * 1.1, w, gold * 0.12, '#f6dc92') +
    `<path d="M${fx(x + gold * 0.4)} ${fx(y + h - gold * 1.63)}H${fx(x + w)}" style="stroke:#fff0b8;stroke-width:${fx(gold * 0.4)};stroke-linecap:round;stroke-dasharray:0 ${fx(gold * 0.78)}"/>` +
    line(`M${fx(x)} ${fx(y + h)}${foot}`, '#d8aa48', gold * 0.34) +
    shade
  );
}

/** Where the parts of the theater go, in a window of this shape and size. */
function theaterPlan(W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const cx = W / 2;
  // the stage's opening leaves room for a column of boxes at each side
  const ow = wide ? Math.min(M * 1.24, W - M * 0.66) : W * 0.66;
  const frame = M * 0.042; // the gold round it, thick
  const stage = H * (wide ? 0.8 : 0.868); // the stage's front edge
  const top = wide ? H * 0.12 : Math.max(M * 0.37, H * 0.19); // the opening's top
  return {
    W,
    H,
    M,
    wide,
    cx,
    ow,
    x0: cx - ow / 2,
    x1: cx + ow / 2,
    frame,
    stage,
    top,
    drop: M * (wide ? 0.15 : 0.14), // how low the swags along the top hang
    hem: stage - M * 0.026, // where the curtain meets the boards
    seats: H * (wide ? 0.905 : 0.948), // the top of the front row
    side: (W - ow) / 2 - frame, // the wall at each side
  };
}

/** The velvet over the stage: both halves of the curtain ([left, right]), and the swags along the top of the opening. */
function theaterVelvet({ x0, x1, cx, ow, top, drop, hem, M }) {
  const r = seeded(17); // (numbers of its own, so the win draws the very same curtain)
  const n = Math.max(6, Math.round(ow / 2 / (M * 0.052)));
  const half = [x0, cx].map((x) => [x, top, ow / 2, hem - top]);
  const count = Math.max(3, Math.round(ow / (M * 0.24)));
  const sw = ow / count;
  let swags =
    block(x0, top, ow, drop * 0.5, '#5f0c16') +
    block(x0, top + drop * 0.5, ow, drop * 1.1, 'url(#theater-foot)');
  for (let i = 0; i < count; i++) swags += swag(x0 + sw * i, x0 + sw * (i + 1), top, drop * 0.82);
  for (let i = 0; i <= count; i++) swags += jabot(x0 + sw * i, top, sw * 0.34, drop);
  swags +=
    block(x0, top - M * 0.002, ow, drop * 0.14, '#a87a26') +
    block(x0, top - M * 0.002, ow, drop * 0.05, '#f6dc92') +
    `<path d="M${fx(x0)} ${fx(top + drop * 0.095)}H${fx(x1)}" style="stroke:#fff0b8;stroke-width:${fx(drop * 0.05)};stroke-linecap:round;stroke-dasharray:0 ${fx(drop * 0.11)}"/>`;
  return { halves: half.map((b) => velvet(r, b, n)), swags };
}

/** The gold round the stage's opening, and the masks over the middle of it. */
function theaterFrame({ x0, x1, top, frame, stage, cx, M }) {
  const q = frame * 1.6; // the round of its corners
  const foot = stage - frame; // (inside the blocks it stands on)
  /** A line all the way round the opening, `d` px out from it. */
  const round = (d) =>
    `M${fx(x0 - d)} ${fx(foot)}V${fx(top - d + q)}Q${fx(x0 - d)} ${fx(top - d)} ${fx(x0 - d + q)} ${fx(top - d)}H${fx(x1 + d - q)}Q${fx(x1 + d)} ${fx(top - d)} ${fx(x1 + d)} ${fx(top - d + q)}V${fx(foot)}`;
  /** One moulding of it, `d` px out and `w` px thick. */
  const rim = (d, w, c, dash = ';stroke-linecap:butt') =>
    `<path d="${round(d)}" style="stroke:${c};stroke-width:${fx(w)}${dash}"/>`;
  return (
    rim(frame * 0.5, frame * 1.25, '#7a5318') +
    rim(frame * 0.5, frame, '#c9973f') +
    rim(frame * 0.16, frame * 0.2, '#8a6420') +
    rim(frame * 0.1, frame * 0.1, '#fbe6a4') +
    rim(frame * 0.9, frame * 0.16, '#fbe6a4') +
    rim(frame * 0.52, frame * 0.4, '#e9c25f') +
    rim(
      frame * 0.52,
      frame * 0.26,
      '#fff3c9',
      `;stroke-linecap:round;stroke-dasharray:0 ${fx(frame * 0.62)}`
    ) +
    [x0 - frame * 0.5, x1 + frame * 0.5]
      .map(
        (x) =>
          block(x - frame * 0.85, stage - frame * 1.5, frame * 1.7, frame * 1.5, '#c9973f', frame * 0.1) +
          block(x - frame * 0.85, stage - frame * 1.5, frame * 1.7, frame * 0.3, '#fbe6a4', frame * 0.1) +
          block(x - frame * 0.55, stage - frame * 1.05, frame * 1.1, frame * 0.8, '#8f1b28', frame * 0.1)
      )
      .join('') +
    put(MASKS, cx, top - frame * 0.5, (M * 0.29) / 150)
  );
}

// A player's stand, a little lamp lighting its music: 27 wide, the foot of the music at (0, 0).
const STAND =
  area('M-13-14L-11-1H11L13-14Z', '#e9cf9a') +
  line('M-9-10.5H9M-8.5-7H8.5M-8-3.5H8M0-13.5V-1', '#8a6a48', 0.9) +
  line('M0 0V16', '#0d0406', 2) +
  line('M-13.5-14.5H13.5', '#0d0406', 1.6) +
  oval(0, -16, 2, '#ffe7a8');

/** The house round the stage: its walls and ceiling, the boxes, the stage's edge and footlights, the pit and the front row. */
function theaterHouse(r, p) {
  const { W, H, M, wide, cx, x0, x1, frame, stage, top, side, hem, seats } = p;
  // damask on the walls
  let motif = '';
  const step = M * 0.075;
  for (let y = 0, j = 0; y < stage + step; y += step * 0.72, j++) {
    for (let x = (cx % step) - (j % 2 ? step / 2 : 0); x < W + step; x += step) {
      if (x > x0 && x < x1 && y > top) continue;
      const q = step * 0.2;
      motif += `M${fx(x)} ${fx(y - q * 1.4)}Q${fx(x + q * 1.1)} ${fx(y - q * 0.2)} ${fx(x)} ${fx(y + q * 1.4)}Q${fx(x - q * 1.1)} ${fx(y - q * 0.2)} ${fx(x)} ${fx(y - q * 1.4)}Z`;
    }
  }
  let back = block(0, 0, W, H, '#66202a') + area(motif, '#8a3440', 0.5);
  // the ceiling: a painted dome the chandelier hangs from
  const [dw, dh] = [M * (wide ? 0.95 : 0.62), wide ? top * 0.62 : top * 0.56];
  back +=
    block(0, 0, W, dh * 0.5, '#4c141c') +
    oval(cx, 0, dw, '#c9973f', dh) +
    oval(cx, 0, dw * 0.975, '#5f1c2c', dh * 0.955) +
    oval(cx, 0, dw * 0.9, '#e9c25f', dh * 0.86) +
    oval(cx, 0, dw * 0.885, '#35203f', dh * 0.835);
  let stars = '';
  for (let i = 0; i < 34; i++) {
    const [t, q] = [r() * Math.PI, Math.sqrt(r()) * 0.8];
    stars += ring(cx + Math.cos(t) * dw * q, Math.sin(t) * dh * q, M * between(r, 0.0015, 0.0034));
  }
  back += area(stars, '#f6dc92', 0.85);
  // the boxes, tier above tier, out to the edges of the window (each a little taller than it's wide: on a
  // wide window they're small enough for the two tiers to stay clear of each other)
  const tiers = wide ? [H * 0.115, H * 0.455] : [];
  const bw = wide ? Math.min(M * 0.36, side * 0.98, (tiers[1] - tiers[0]) / 1.2) : side * 1.5;
  const k = bw / 100;
  if (!wide) for (let y = stage - bw * 1.75; y > top * 0.7; y -= bw * 1.62) tiers.push(y);
  const [lamps, fans] = [[], []];
  let boxes = '';
  const columns = wide ? Math.max(1, Math.round(side / (bw * 1.08))) : 1;
  tiers.forEach((y, j) => {
    // a gold ledge along the wall, under each tier
    for (const [a, w] of [
      [0, x0 - frame],
      [x1 + frame, W - x1 - frame],
    ]) {
      boxes += block(a, y + k * 92, w, k * 7, '#8a6420') + block(a, y + k * 92, w, k * 2.2, '#efcb6e');
    }
    for (let c = 0; c < columns; c++) {
      for (const s of [-1, 1]) {
        const x = wide
          ? cx +
            s *
              (p.ow / 2 +
                frame +
                side * 0.5 * (columns > 1 ? 0 : 1) +
                (columns > 1 ? bw * (0.54 + c * 1.08) : 0))
          : s < 0
            ? side - bw * 0.46
            : W - side + bw * 0.46;
        const who = (j * 2 + (s > 0 ? 1 : 0) + c * 4) % GUESTS.length; // (never the same ones next to each other)
        boxes += put(theaterBox(who, s), x - bw / 2, y, k);
        lamps.push([x, y + k * 86.5]);
        const [, ...fan] = GUESTS[who];
        if (fan.length) {
          const [fanX, fanY] = inBox(s, ...fan);
          fans.push([x + k * (fanX - 50), y + k * fanY, k]);
        }
      }
    }
  });
  // the stage: its boards, and the front of it
  const face = M * 0.05;
  let boards = '';
  for (let i = -16; i <= 16; i++) {
    const x = cx + (i / 16) * (p.ow / 2 + frame);
    boards += `M${fx(cx + (x - cx) * 0.965)} ${fx(hem - M * 0.03)}L${fx(x)} ${fx(stage)}`;
  }
  const [sx, sw] = [x0 - frame * 1.7, p.ow + frame * 3.4];
  const front =
    block(x0 - frame * 0.5, hem - M * 0.03, p.ow + frame, stage - hem + M * 0.03, '#a86a3a') +
    line(boards, '#6b3d1e', M * 0.0025) +
    block(sx, stage, sw, face, '#5a121c') +
    block(sx, stage, sw, face * 0.2, '#efcb6e') +
    block(sx, stage + face * 0.86, sw, face * 0.14, '#a87a26');
  let panels = '';
  const pn = Math.round(sw / (M * 0.16));
  for (let i = 0; i < pn; i++) {
    const w = sw / pn;
    panels += `M${fx(sx + w * (i + 0.12))} ${fx(stage + face * 0.36)}h${fx(w * 0.76)}v${fx(face * 0.34)}h${fx(-w * 0.76)}Z`;
  }
  // the footlights' shells
  const sn = Math.round(p.ow / (M * 0.082));
  let shells = '';
  for (let i = 0; i < sn; i++)
    shells += put(SHELL, x0 + ((i + 0.5) / sn) * p.ow, stage + face * 0.1, (M * 0.052) / 30);
  // the pit: players' stands, their little lamps lighting the music
  const py = stage + face;
  let pit = block(0, py, W, H - py, '#1a070b');
  const stands = [];
  const reach = p.ow / 2 + frame;
  for (const t of [-0.86, -0.62, -0.38, 0.38, 0.62, 0.86])
    stands.push([cx + reach * t, py + (seats - py) * (Math.abs(t) > 0.7 ? 0.55 : 0.8)]);
  const mk = (M * 0.085) / 30;
  pit += stands.map(([x, y]) => put(STAND, x, y, mk)).join('');
  // the front row of the stalls
  const seat = M * (wide ? 0.13 : 0.142);
  const rows = Math.ceil(W / seat / 2 + 0.5);
  let stalls = '';
  for (let i = -rows; i < rows; i++) stalls += put(SEAT, cx + i * seat, seats, (seat * 0.99) / 56);
  return {
    back,
    boxes,
    front: front + area(panels, '#8f1b28') + line(panels, '#c9973f', M * 0.0018),
    shells,
    pit,
    stalls,
    lamps,
    fans,
    stands,
  };
}

// A fan, 24 wide, held at (0, 0); and a spotlight, 34 x 26, its lens at (0, 0), pointing down to the right.
const FAN =
  area('M0 0L-11-5Q-9-14 0-15.5Q9-14 11-5Z', '#a88b62') +
  line('M0 0L-9-6.5M0 0L-5.5-11.5M0 0V-14M0 0L5.5-11.5M0 0L9-6.5', '#6d1621', 0.9) +
  line('M-11-5Q-9-14 0-15.5Q9-14 11-5', '#7a5a28', 1.4);

const SPOTLIGHT =
  line('M-9-9V-22', '#2b2430', 2.6) +
  `<g transform="rotate(38)">${block(-23, -7.5, 20, 15, '#2b2430', 3) + block(-21, -5.5, 16, 3, '#564a60', 1.5) + area('M-4-8.5L2-10.5V10.5L-4 8.5Z', '#3d3344') + oval(2, 0, 2.4, '#fff6da', 9.5)}</g>`;

/**
 * A beam of light from a lamp at (x, y) to a spot at (tx, ty), `q` px round: it swings a little
 * about the lamp. cls: the class that moves it.
 */
function beam(r, x, y, tx, ty, q, secs, cls = 'theater-sway') {
  const d = Math.hypot(tx - x, ty - y);
  const [ux, uy] = [(tx - x) / d, (ty - y) / d];
  const pad = q * 1.3; // the piece holds the whole beam, with the lamp at (0, 0) in it
  const [l, rt] = [Math.max(0, x - tx) + pad, Math.max(0, tx - x) + pad];
  const [up, dn] = [pad * 0.2, ty - y + pad];
  const id = `theater-beam${tx > x ? 'l' : 'r'}`;
  const end = [ux * d, uy * d];
  const w = q * 0.96;
  const shape = `M${fx(-uy * q * 0.06)} ${fx(ux * q * 0.06)}L${fx(end[0] - uy * w)} ${fx(end[1] + ux * w)}L${fx(end[0] + uy * w)} ${fx(end[1] - ux * w)}L${fx(uy * q * 0.06)} ${fx(-ux * q * 0.06)}Z`;
  return sprite(
    cls,
    x - l,
    y - up,
    l + rt,
    up + dn,
    `${fx(-l)} ${fx(-up)} ${fx(l + rt)} ${fx(up + dn)}`,
    `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${fx(end[0])}" y2="${fx(end[1])}"><stop offset="0" stop-color="#fff3d0" stop-opacity=".5"/><stop offset=".6" stop-color="#ffe3ac" stop-opacity=".17"/><stop offset="1" stop-color="#ffe3ac" stop-opacity="0"/></linearGradient></defs>` +
      area(shape, `url(#${id})`) +
      oval(end[0], end[1], q, 'url(#theater-spot)', q * 0.86),
    {
      'transform-origin': `${fx(l)}px ${fx(up)}px`,
      '--turn': '3deg',
      '--d': `${secs}s`,
      '--delay': `${fx(-r() * secs)}s`,
    }
  );
}

// A long-stemmed rose, 30 x 74, its bloom at the top, about its middle (0, 0).
const ROSE =
  line('M0-18Q5 6-1 36', '#3f7a3a', 2.6) +
  area('M2-2Q14-10 17-1Q10 7 2-2ZM1 12Q-12 6-15 14Q-8 22 1 12Z', '#4f9447') +
  line('M3-2.5L14-2.5M0 12.5L-12 14.5', '#2f5f2c', 0.9) +
  area('M-8-20Q0-10 8-20L5-14Q0-10-5-14Z', '#3f7a3a') +
  area('M-12-30C-13-38-6-43 0-42C7-43 13-38 12-29C12-21 6-16 0-16C-7-16-12-21-12-30Z', '#a3142a') +
  area('M-12-30C-9-24-4-22 1-23C6-24 9-28 12-32C13-22 7-16 0-16C-7-16-12-21-12-30Z', '#d3263d') +
  area('M-8-34C-8-40-2-42 2-41C8-40 9-34 6-31C3-28-3-28-5-31Z', '#d3263d') +
  line('M-5-35Q-3-39 1-38.5Q5-37.5 3.5-34.5Q1-32.5-1.5-34.5M-11-29Q-4-22 4-25Q9-27 11.5-31', '#7d0c1d', 1.4) +
  line('M-10-25Q-6-19 1-19', '#f0697a', 1.3, 0.7);

// A little ship of the kind that sails across a stage, 92 x 92, its hull's foot in the middle at (0, 0).
const STAGE_SHIP =
  // masts, sails, flags
  line('M-13-24V-82M17-24V-72', '#6b3d1e', 2.8) +
  area('M-33-32Q-24-48-31-72Q-14-78 5-72Q-1-52 6-32Q-14-27-33-32Z', '#fff3d8') +
  area('M-8-74.8Q0-74.5 5-72Q-1-52 6-32Q-2-29.5-9-29Q-2-52-8-74.8Z', '#e0cba2') +
  area('M7-30Q11-46 6-62Q20-68 34-62Q30-46 36-30Q22-26 7-30Z', '#fff3d8') +
  area('M25-64.5Q30-64 34-62Q30-46 36-30Q31-28 25-27.5Q29-46 25-64.5Z', '#e0cba2') +
  area('M-14-63L-11.5-56H-4.5L-10-51.5L-8-44.5L-14-48.5L-20-44.5L-18-51.5L-23.5-56H-16.5Z', '#c8323f') +
  area(
    'M-13-83Q-6-88 0-83T10-84Q4-79 8-76Q1-74-4-77T-13-75ZM17-73Q23-77 28-73T36-74Q31-70 34-67Q28-66 24-68T17-66Z',
    '#efb94a'
  ) +
  // the hull: high at the stern, a gold rail, round windows
  area('M-43-26H33L46-32Q44-10 28 0H-26Q-40-8-43-26Z', '#8a4a26') +
  area('M-43-26H33L46-32L44.5-24H-42.5Z', '#efb94a') +
  area('M-40.5-14Q-6-6 41-14Q36-5 28 0H-26Q-36-5-40.5-14Z', '#5f2f17') +
  area(
    ring(-24, -18, 2.6) +
      ring(-11, -17.2, 2.6) +
      ring(2, -17, 2.6) +
      ring(15, -17.3, 2.6) +
      ring(28, -18.5, 2.6),
    '#ffe7a0'
  ) +
  line('M44-31L60-40M17-68L58-39M-13-78L17-68', '#6b3d1e', 1.2);

// The moon that hangs over it, asleep, 60 across its middle at (0, 0).
const STAGE_MOON =
  area(
    'M12-28C-10-34-31-18-31 2C-31 22-12 34 10 29C-4 22-10 12-6 3Q-3-2 3-1Q-1-6-2-10C0-18 5-24 12-28Z',
    '#f6cf62'
  ) +
  area('M12-28C-10-34-31-18-31 2C-31 22-12 34 10 29C-14 27-26 14-24-2C-23-14-10-26 12-28Z', '#fff0b0') +
  line('M-17-6Q-13-2-8.5-5.5M-14 11Q-10 14-6.5 11', '#9a6a1c', 1.9) +
  oval(-19, 6, 3, '#eda04a', 2.2, 0.8);

/** A row of painted wooden waves for the stage's sea: `w` wide and `h` tall, each wave `q` px long. */
function boardWaves(w, q, h, colour, crest) {
  const n = Math.ceil(w / q) + 2;
  let [d, foam] = [`M${fx(-q)} ${fx(h)}V${fx(q * 0.34)}`, ''];
  for (let i = -1; i < n; i++) {
    const x = i * q;
    // each rises, curls over and drops
    const top = `C${fx(x + q * 0.28)} ${fx(q * 0.34)} ${fx(x + q * 0.38)} ${fx(-q * 0.02)} ${fx(x + q * 0.74)} ${fx(q * 0.02)}C${fx(x + q * 0.62)} ${fx(q * 0.1)} ${fx(x + q * 0.7)} ${fx(q * 0.34)} ${fx(x + q)} ${fx(q * 0.34)}`;
    d += top;
    foam += `M${fx(x)} ${fx(q * 0.34)}${top}`;
  }
  return area(`${d}V${fx(h)}Z`, colour) + line(foam, crest, q * 0.055);
}

/** A rose petal for a `cluster`: an oval of red, lying one way or the other. */
const petal = (r) =>
  `radial-gradient(${pick(r, ['50% 28%', '30% 50%', '46% 38%'])} at 50% 50%, ${pick(r, ['#ff7f8f', '#ea4a60', '#c92742'])} 88%, transparent)`;

/**
 * A conductor on his podium, `size` px tall. body: his drawing, standing on (0, 0); behind, before: what moves
 * by itself, drawn behind and before him: [its drawing, the x and y it turns about, degrees, seconds].
 */
function onPodium(size, body, behind, before) {
  const k = (size * 0.94) / 108;
  const place = [size / 2 - 51 * k, size * 0.02, 104 * k, 108 * k, '-48 -98 104 108'];
  /** One thing that moves by itself. */
  const moving = ([art, x, y, turn, secs]) =>
    sprite('theater-sway', ...place, art, {
      'transform-origin': `${fx((x + 48) * k)}px ${fx((y + 98) * k)}px`,
      '--turn': `${turn}deg`,
      '--d': `${secs}s`,
      '--delay': '0s',
    });
  const podium =
    area('M-34-8H34V10H-34Z', '#7a4c26') +
    line('M-26-3V6M-10-3V6M10-3V6M26-3V6', '#4a2814', 1.6) +
    block(-37, -13, 74, 6.5, '#c9973f', 2) +
    block(-37, -13, 74, 2.2, '#fbe6a4', 1.1);
  return painted(
    size,
    size,
    behind.map(moving).join('') +
      sprite('theater-still', ...place, body + podium) +
      before.map(moving).join('')
  );
}
/** Stars hanging on strings over a set `w` px wide, the lowest `low` px down. m: what they're measured by. */
function starsOnStrings(r, w, low, m) {
  const n = Math.max(6, Math.round(w / (m * 0.17)));
  let [cords, stars] = ['', ''];
  for (let i = 0; i < n; i++) {
    const [x, y, q] = [
      (w * (i + 0.5 + between(r, -0.25, 0.25))) / n,
      low * between(r, 0.12, 0.96),
      m * between(r, 0.028, 0.05),
    ];
    cords += `M${fx(x)} 0V${fx(y - q)}`;
    for (let v = 0; v < 10; v++)
      stars += `${v ? 'L' : 'M'}${go(x, y, v * 36, v % 2 ? q * 0.45 : q)
        .map(fx)
        .join(' ')}`;
    stars += 'Z';
  }
  return screen(line(cords, '#c8d4f4', m * 0.004, 0.6) + area(stars, '#ffd866'));
}
/** The sleeping moon, its middle at (x, y), `k` px a unit, swinging on its two strings from the top edge. */
const paperMoonOnStrings = (x, y, k) =>
  el(
    'theater-sway',
    {
      left: `${fx(x - 34 * k)}px`,
      top: '0px',
      width: `${fx(68 * k)}px`,
      height: `${fx(y + 34 * k)}px`,
      'transform-origin': '50% 0',
      '--turn': '3deg',
      '--d': '2.2s',
      '--delay': '0s',
    },
    `<svg viewBox="0 0 68 ${fx(y / k + 34)}">${line(`M24 0V${fx(y / k - 26)}M42 0V${fx(y / k - 28)}`, '#c8d4f4', 0.9, 0.8)}${put(STAGE_MOON, 34, y / k, 1)}</svg>`
  );
/**
 * A glint of light about (x, y), `s` px across, coming and going every `secs` seconds. late: when
 * it begins (below 0: it's already under way).
 */
const glint = (x, y, s, late, secs = 3.2) =>
  sprite(
    'theater-twinkle',
    x - s / 2,
    y - s / 2,
    s,
    s,
    '-10 -10 20 20',
    area('M0-10Q1.2-1.2 10 0Q1.2 1.2 0 10Q-1.2 1.2-10 0Q-1.2-1.2 0-10Z', '#fffdf2'),
    { '--d': `${fx(secs)}s`, '--delay': `${fx(late)}s` }
  );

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
 * A <div> of a scene, as HTML (theater.css places it absolutely). `cls`: its classes;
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
/** One of a list, at random. */
const pick = (r, list) => list[Math.floor(r() * list.length)];
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'theater-full') =>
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
// A win's clusters are laid out at this part of their full size and grown the
// rest of the way by their animation (--s), which quarters the memory each
// takes. They are small soft things, so it doesn't show.
const CLUSTER = 0.5;
/**
 * Many small things as ONE moving piece: `bits` are [x, y, size, paint],
 * measured from (cx, cy), where they are at full size; paint is a CSS image
 * that fills a bit's square (a gradient, say). The piece grows and turns
 * about (cx, cy). The bits are on a sheet inside the piece that moves, not on
 * the piece itself: the browser looks again at a moving piece's style every
 * frame, and a long list of bits is slow to look at.
 */
function cluster(cls, cx, cy, bits, vars = {}) {
  const k = CLUSTER;
  const x0 = Math.min(0, ...bits.map(([x, , s]) => x - s / 2));
  const y0 = Math.min(0, ...bits.map(([, y, s]) => y - s / 2));
  const x1 = Math.max(0, ...bits.map(([x, , s]) => x + s / 2));
  const y1 = Math.max(0, ...bits.map(([, y, s]) => y + s / 2));
  const sheet = bits
    .map(
      ([x, y, s, paint]) =>
        `${paint} ${fx((x - s / 2 - x0) * k)}px ${fx((y - s / 2 - y0) * k)}px / ${fx(s * k)}px ${fx(s * k)}px no-repeat`
    )
    .join(',');
  return el(
    `theater-cluster ${cls}`,
    {
      left: `${fx(cx + x0 * k)}px`,
      top: `${fx(cy + y0 * k)}px`,
      width: `${fx((x1 - x0) * k)}px`,
      height: `${fx((y1 - y0) * k)}px`,
      'transform-origin': `${fx(-x0 * k)}px ${fx(-y0 * k)}px`,
      '--s': fx(1 / k),
      ...vars,
    },
    `<i style="background:${sheet}"></i>`
  );
}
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

/** A box with the colours that shade the drawings in it. */
const painted = (w, h, inside, cls) => box(w, h, defs(PAINT) + inside, cls);

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="theater ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- extras ----------------
// (These aren't in the scene, and nothing above needs them. To do without them, delete this part, the
// one at the end of theater.css, and their lines in the list of items below.)

// A man conducting, seen from behind, standing on (0, 0): his body, and the arm with the baton (it moves
// by itself, about the shoulder).
const MAN =
  area('M-19 0L-21-36Q-21-47-9-51H9Q21-47 21-36L19 0Z', '#1c0d13') +
  area('M-19 0L-21-36Q-21-47-9-51H-2V0Z', '#2c151d') +
  line('M0-46V-2', '#0d0508', 1.2) +
  // his left arm, held out over the players
  line('M-16-43L-32-41L-39-58', '#2c151d', 8.5) +
  line('M-39.5-60L-40-62.5', '#f7ecd8', 7.5) +
  oval(-41, -67, 4, '#e9b893', 4.6) +
  // collar, neck and hair
  area('M-7-53H7V-49.5H-7Z', '#f7ecd8') +
  oval(-9.8, -62, 2.2, '#d9a078', 3) +
  oval(9.8, -62, 2.2, '#d9a078', 3) +
  area('M-10-60C-13-76 13-76 10-60C10-54 6-51 0-51C-6-51-10-54-10-60Z', '#5b3a28') +
  line('M-6-66Q-3-71 1-70M3-60Q6-64 5-69', '#7d543a', 1.3);
const MAN_ARM =
  line('M16-43L31-47L37-64', '#1c0d13', 8.5) +
  line('M37.5-66L38-68.5', '#f7ecd8', 7.5) +
  oval(38.5, -73, 4, '#e9b893', 4.6) +
  line('M37.5-72L53-95', '#fff6e0', 1.7);

/** A conductor, seen from behind, `size` px tall, his baton keeping time. */
export const conductor = (size) => onPodium(size, MAN, [], [[MAN_ARM, 16, -43, 12, 0.9]]);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#7a2531, #451019)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'masks', name: { en: 'Masks', es: 'Máscaras' }, draw: (s) => masks(s) },
  {
    id: 'chandelier',
    name: { en: 'Crystal chandelier', es: 'Araña de cristal' },
    draw: (s) => crystalChandelier(s),
  },
  {
    id: 'curtain',
    name: { en: 'Stage curtain', es: 'Telón' },
    fills: true,
    wide: true,
    draw: (w, h) => stageCurtain(w, h),
  },
  { id: 'box', name: { en: 'Opera box', es: 'Palco' }, draw: (s) => operaBox(s) },
  { id: 'lion', name: { en: 'Lion conductor', es: 'León director' }, draw: (s) => lionConductor(s) },
  {
    id: 'sea',
    name: { en: 'Painted sea', es: 'Mar pintado' },
    fills: true,
    wide: true,
    draw: (w, h) => paintedSea(w, h),
  },
  { id: 'spotlight', name: { en: 'Spotlight', es: 'Foco' }, draw: (s) => spotlight(s) },
  { id: 'rose', name: { en: 'Rose', es: 'Rosa' }, draw: (s) => rose(s) },
  { id: 'moon', name: { en: 'Paper moon', es: 'Luna de papel' }, draw: (s) => paperMoon(s) },
  { id: 'seat', name: { en: 'Velvet seat', es: 'Butaca' }, draw: (s) => velvetSeat(s) },
  {
    id: 'petals',
    name: { en: 'Falling petals', es: 'Pétalos cayendo' },
    fills: true,
    wide: true,
    draw: (w, h) => fallingPetals(w, h),
  },
  { id: 'fan', name: { en: 'Fan', es: 'Abanico' }, draw: (s) => fan(s) },
  { id: 'footlight', name: { en: 'Footlight', es: 'Candileja' }, draw: (s) => footlight(s) },
  { id: 'stand', name: { en: 'Music stand', es: 'Atril' }, draw: (s) => musicStand(s) },
  // (the extras: they aren't in the scene)
  { id: 'conductor', name: { en: 'Conductor', es: 'Director' }, draw: (s) => conductor(s) },
];
