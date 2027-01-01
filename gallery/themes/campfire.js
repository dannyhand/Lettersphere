/*! Campfire, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A camp among the pines at night: a fire with marshmallows toasting by it, a
// tent lit from inside, a dog asleep by a log, a guitar, an owl, a lantern, and
// a lake and mountains under the Milky Way. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and campfire.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="campfire.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, fire } from './campfire.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = fire(300); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, fire, mountainLake, tent, dog, nightOwl,
// lantern, log, guitar, canoe, nightSky.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(82), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="campfire campfire-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Campfire: a camp among the pines at night: the fire and its sparks, a tent
 * lit from inside, a guitar, a dog asleep by a log, an owl, a lantern, and a
 * lake and mountains under the Milky Way.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.32; // (enough for all of the camp in a row: in less the log would be behind the left-hand pine)
  // the clearing's edge, the lake behind it, and the far shore
  const gy = H - Math.max(M * 0.26, H * 0.2);
  const hz = gy - M * 0.17;
  const bank = gy - M * 0.035;
  const moon = [W * (wide ? 0.7 : 0.74), Math.max(M * 0.13, H * 0.12)];
  // The camp: fire, tent, and a log to sit on. On a wide screen they stand in
  // a row, log, fire, tent. A tall one has no room for that: the fire is at
  // the left, the tent behind it at the right, the log in front of the tent.
  const pw = Math.max(M * 0.3, Math.min(M * 0.46, W * 0.3)); // how wide the two framing pines are
  const tw = M * 0.35; // the tent's width
  // (the tent keeps clear of the right-hand pine, and the fire of the tent)
  const tentX = wide ? Math.min(W * 0.45 + M * 0.52, W - pw * 0.5 - tw * 0.56) : W * 0.7;
  const fire = [wide ? Math.min(W * 0.45, tentX - M * 0.4) : W * 0.34, gy + (H - gy) * (wide ? 0.52 : 0.5)];
  const tent = [tentX, gy + (H - gy) * (wide ? 0.34 : 0.28)];
  const logW = M * 0.24;
  const log = wide ? [fire[0] - M * 0.35, gy + (H - gy) * 0.46] : [W * 0.66, gy + (H - gy) * 0.72];
  const turned = wide ? 1 : -1; // (which way the log's cut end, and the dog, face: towards the fire)
  layout.fire = fire;
  layout.campSky = hz - M * 0.3; // (where the mountains begin)

  let art =
    `<defs>${campPaint()}<clipPath id="campfire-lakeclip"><rect y="${fx(hz)}" width="${fx(W)}" height="${fx(bank - hz + 2)}"/></clipPath></defs>` +
    campSky(r, W, hz, M, wide ? -30 : -62) +
    `<circle cx="${fx(moon[0])}" cy="${fx(moon[1])}" r="${fx(M * 0.34)}" style="fill:url(#campfire-moonhaze)"/>` +
    thinMoon(...moon, M * 0.05);
  // two lines of mountains, snow on the tall ones
  const far = mountains(r, W, hz - M * 0.02, M * 0.3, Math.max(3, Math.round(W / (M * 0.42))));
  const near = mountains(r, W, hz + M * 0.01, M * 0.19, Math.max(3, Math.round(W / (M * 0.3))));
  art +=
    `<path d="${far.line}" style="fill:#0e2636"/><path d="${far.lit}" style="fill:#2b566b;fill-opacity:.5"/><path d="${far.snow}" style="fill:#a5c8d4;fill-opacity:.5"/>` +
    `<path d="${near.line}" style="fill:#0a1c28"/><path d="${near.lit}" style="fill:#1b3d4e;fill-opacity:.55"/><path d="${near.snow}" style="fill:#6b93a3;fill-opacity:.45"/>`;
  // pines along the far shore, small with distance
  {
    let d = '';
    for (let x = -M * 0.02; x < W + M * 0.03; x += M * between(r, 0.014, 0.03))
      d += pine(r, x, hz + 1, M * between(r, 0.035, 0.085), 0.2);
    art += `<path d="${d}" style="fill:#081820"/>`;
  }
  // the lake: the mountains upside down in it, and the moon broken into glints
  // (cut to the lake by a group outside the one that's turned over: on the same
  // one the cut would turn over too, and darken the sky above the water)
  art +=
    `<rect y="${fx(hz)}" width="${fx(W)}" height="${fx(bank - hz + 2)}" style="fill:url(#campfire-lake)"/>` +
    `<g clip-path="url(#campfire-lakeclip)"><g transform="translate(0 ${fx(hz * 2)}) scale(1 -1)" style="opacity:.34"><path d="${far.line}" style="fill:#081c28"/><path d="${far.snow}" style="fill:#a5c8d4;fill-opacity:.4"/><path d="${near.line}" style="fill:#071620"/></g></g>`;
  {
    let ripples = '';
    for (let i = 0; i < Math.round(12 + (W / M) * 9); i++) {
      const y = hz + (bank - hz) * between(r, 0.12, 0.95);
      ripples += `M${fx(r() * W)} ${fx(y)}h${fx(M * between(r, 0.03, 0.12))}`;
    }
    art += `<path d="${ripples}" style="stroke:#7fb0bf;stroke-opacity:.2;stroke-width:1;stroke-linecap:round"/>`;
  }
  // the near bank: pines either side, the middle left open to the lake (these
  // and the camp are on a sheet in front of the lake, its glints and its mist)
  let camp = '';
  {
    let d = '';
    const gap = [W * (wide ? 0.4 : 0.3), W * (wide ? 0.78 : 0.8)];
    for (let x = -M * 0.03; x < W + M * 0.06; x += M * between(r, 0.05, 0.1)) {
      const inGap = x > gap[0] && x < gap[1];
      if (inGap && r() < 0.86) continue;
      const edge = Math.min(Math.abs(x - gap[0]), Math.abs(x - gap[1])) / (M * 0.3);
      const h = M * (inGap ? between(r, 0.07, 0.11) : between(r, 0.17, 0.32) * Math.min(1, 0.55 + edge));
      d += pine(r, x, bank + M * 0.02, h, between(r, 0.2, 0.25));
    }
    camp += `<path d="${d}" style="fill:#07151b"/>`;
  }
  // the clearing
  camp += `<path d="M0 ${fx(gy - M * 0.012)}C${fx(W * 0.2)} ${fx(gy - M * 0.03)} ${fx(W * 0.38)} ${fx(gy + M * 0.012)} ${fx(W * 0.56)} ${fx(gy)}C${fx(W * 0.74)} ${fx(gy - M * 0.014)} ${fx(W * 0.88)} ${fx(gy - M * 0.03)} ${fx(W)} ${fx(gy - M * 0.01)}V${fx(H)}H0Z" style="fill:url(#campfire-clearing)"/>`;
  // grass along its edge and across it, the fire's light on what's near
  {
    const tufts = ['', ''];
    for (let i = 0; i < Math.round((W / M) * 90); i++) {
      const x = r() * W;
      const y = gy + (H - gy) * Math.pow(r(), 1.5) * 0.95 - M * 0.004;
      const s = M * between(r, 0.01, 0.024) * (0.7 + ((y - gy) / (H - gy)) * 0.6);
      const by = Math.hypot(x - fire[0], (y - fire[1]) * 2.4) < M * between(r, 0.18, 0.46) ? 1 : 0;
      tufts[by] +=
        `M${fx(x)} ${fx(y)}q${fx(-s * 0.1)} ${fx(-s * 0.6)} ${fx(-s * 0.45)} ${fx(-s)}M${fx(x)} ${fx(y)}q${fx(s * 0.05)} ${fx(-s * 0.7)} ${fx(s * 0.08)} ${fx(-s * 1.3)}M${fx(x)} ${fx(y)}q${fx(s * 0.2)} ${fx(-s * 0.55)} ${fx(s * 0.55)} ${fx(-s * 0.85)}`;
    }
    camp += `<path d="${tufts[0]}" style="fill:none;stroke:#1c3a38;stroke-width:${fx(Math.max(0.9, M * 0.003))};stroke-linecap:round"/><path d="${tufts[1]}" style="fill:none;stroke:#5c5430;stroke-width:${fx(Math.max(0.9, M * 0.003))};stroke-linecap:round"/>`;
  }
  // a canoe pulled up on the bank
  if (wide || W > M * 0.9) {
    const cw = M * 0.23;
    camp += put(CANOE, wide ? tent[0] - tw * 0.6 - cw * 0.76 : W * 0.4, bank + M * 0.004, cw / 84);
  }
  // the tent, a guitar leaning on its side, and the log with two mugs on it
  // (the dog in front is a piece of its own below, so it can breathe)
  const t = logW / 90;
  camp +=
    put(TENT, tent[0] - (tw * 61) / 120, tent[1] - (tw * 73) / 120, tw / 120) +
    `<g transform="translate(${fx(tent[0] - turned * tw * 0.47)} ${fx(tent[1] + M * 0.014)}) rotate(${13 * turned}) scale(${fx(M * 0.0021)}) translate(-14 -86)">${GUITAR}</g>` +
    `<g transform="translate(${fx(log[0])} ${fx(log[1])})"><ellipse cy="${fx(t * 11)}" rx="${fx(logW * 0.54)}" ry="${fx(t * 3.5)}" style="fill:#050b0e;fill-opacity:.45"/>${put(LOG, -turned * t * 45, -t * 13, turned * t, t)}${put(mug('#ece5d3', '#3f6f8f'), -turned * t * 12, -t * 9.5, t)}${put(mug('#c9493a', '#7d231b'), turned * t * 7, -t * 9, t)}</g>`;
  // the fire's bed, and two marshmallows toasting
  const fs = M * 0.21; // the fire's width, stones and all
  camp +=
    fireBed(r, ...fire, fs) +
    marshmallow(fire[0] + fs * 0.68, fire[1] + fs * 0.09, fs * 0.56, 1, -48) +
    marshmallow(fire[0] + fs * 0.76, fire[1] + fs * 0.02, fs * 0.55, 1, -40);

  // the two big pines that frame the camp, and the branch the owl sits on
  // (their feet are well below the screen, so it's their boughs we see, and
  // on a tall screen they are slimmer, to leave the camp its room)
  const ph = Math.min(H * 0.9, M * 1.75) * 1.18;
  const lp = [-M * 0.01, H + ph * 0.16];
  const rp = [W + M * 0.015, H + ph * 0.15];
  const perch = [rp[0] - M * 0.19, H - Math.min(H * 0.9, M * 1.75) * (wide ? 0.6 : 0.52)];
  // ...and the low branch on the left one, where the lantern hangs
  // (the lantern lights its end, so it isn't black like the rest)
  const hook = [M * 0.17, H - Math.min(H * 0.9, M * 1.75) * (wide ? 0.4 : 0.27)];
  /** A branch as a tapering shape, from [x, y] through [x, y] to its tip [x, y], `w` thick to start with. */
  const branch = ([x0, y0], [x1, y1], [x2, y2], w) =>
    `M${fx(x0)} ${fx(y0 - w / 2)}Q${fx(x1)} ${fx(y1 - w * 0.4)} ${fx(x2)} ${fx(y2)}Q${fx(x1)} ${fx(y1 + w * 0.5)} ${fx(x0)} ${fx(y0 + w / 2)}Z`;
  const q = M * 0.024; // (how thick they are)
  const front =
    `<defs>${lin(
      'campfire-lantern-branch',
      [
        [0, '#04090b'],
        [0.45, '#1a120c'],
        [0.8, '#6b4a2c'],
        [1, '#3a281a'],
      ],
      [0, 0, 1, 0]
    )}</defs>` +
    `<path d="${firSide(r, lp[0], lp[1], ph * 0.92, (pw * 0.47) / ph, 1)}${firSide(r, rp[0], rp[1], ph, (pw * 0.47) / ph, -1)}" style="fill:#04090c"/>` +
    // the owl's branch, bare, reaching out of the right-hand pine
    `<path d="${branch([rp[0], perch[1] + M * 0.045], [perch[0] + M * 0.06, perch[1] + M * 0.012], [perch[0] - M * 0.085, perch[1] - M * 0.012], q)}${branch([perch[0] - M * 0.02, perch[1] + M * 0.002], [perch[0] - M * 0.045, perch[1] - M * 0.012], [perch[0] - M * 0.055, perch[1] - M * 0.045], q * 0.42)}${branch([perch[0] + M * 0.07, perch[1] + M * 0.014], [perch[0] + M * 0.05, perch[1] + M * 0.03], [perch[0] + M * 0.045, perch[1] + M * 0.055], q * 0.42)}" style="fill:#04090c"/>` +
    `<path d="${branch([-M * 0.04, hook[1] + M * 0.05], [M * 0.07, hook[1] - M * 0.008], [hook[0] + M * 0.055, hook[1] - M * 0.006], q)}${branch([hook[0] - M * 0.05, hook[1] + M * 0.002], [hook[0] - M * 0.03, hook[1] - M * 0.02], [hook[0] - M * 0.005, hook[1] - M * 0.045], q * 0.4)}" style="fill:url(#campfire-lantern-branch)"/>`;

  // ---- now the layers, back to front ----
  const sky = (hz / H) * 100;
  let h = el('campfire-glow', {
    // (the last light of the day, low behind the mountains)
    background: `linear-gradient(#050c17, #0a1c2b ${fx(sky - (M / H) * 48)}%, #1c4758 ${fx(sky)}%, #0b171a ${fx(sky + 1)}%)`,
  });
  h += screen(art);
  // stars that twinkle (over the mountains, and not in front of the moon)
  for (let i = 0; i < 9; i++) {
    const s = M * between(r, 0.016, 0.03);
    const [x, y] = [W * between(r, 0.03, 0.95), (hz - M * 0.36) * between(r, 0.04, 1)];
    const when = timing(r, 2.4, 5);
    if (Math.hypot(x - moon[0], y - moon[1]) > M * 0.1)
      h += sprite('campfire-twinkle', x, y, s, s, '-10 -10 20 20', STAR_LIGHT, when);
  }
  // the moon's light on the lake, in two lots that take turns
  for (let k = 0; k < 2; k++) h += moonGlints(r, moon[0], hz, bank, M, k);
  // a shooting star now and then
  h += el('campfire-shoot', {
    left: `${fx(W * between(r, 0.2, 0.45))}px`,
    top: `${fx(hz * between(r, 0.12, 0.3))}px`,
    width: `${fx(M * 0.16)}px`,
    '--a': '24deg',
    '--run': `${fx(M * 0.5)}px`,
    '--d': '13s',
    '--delay': '-4s',
  });
  // mist lying on the lake
  for (let i = 0; i < 2; i++) {
    const mw = M * between(r, 0.7, 1);
    h += el('campfire-shape campfire-float campfire-mist', {
      left: `${fx(W * (i ? 0.45 : -0.05))}px`,
      top: `${fx(hz + (bank - hz) * (i ? 0.1 : 0.5) - M * 0.05)}px`,
      width: `${fx(mw)}px`,
      height: `${fx(M * 0.1)}px`,
      '--dx': `${fx(M * (i ? -0.16 : 0.2))}px`,
      '--dy': '0px',
      '--d': `${fx(between(r, 38, 55))}s`,
      '--delay': `${fx(-r() * 40)}s`,
    });
  }
  // (the camp, from the tops of the pines on the bank down)
  h += strip(W, H, camp, bank - M * 0.34);
  // the fire's light on the ground and on everything near it
  h += el('campfire-firelight', {
    left: `${fx(fire[0] - M * 0.62)}px`,
    top: `${fx(fire[1] - M * 0.3)}px`,
    width: `${fx(M * 1.24)}px`,
    height: `${fx(M * 0.5)}px`,
  });
  // smoke going up and off on the wind
  // (a tall screen has more sky to cross)
  const lift = Math.min(H * 0.42, M * 0.95);
  for (let i = 0; i < 8; i++) {
    const s = M * between(r, 0.13, 0.17);
    h += el('campfire-smoke', {
      left: `${fx(fire[0] - s / 2 + between(r, -1, 1) * M * 0.008)}px`,
      top: `${fx(fire[1] - fs * 0.8 - s / 2)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--dx': `${fx(lift * between(r, 0.3, 0.42))}px`,
      '--dy': `${fx(-lift * between(r, 0.86, 1))}px`,
      '--d': '14s',
      '--delay': `${fx(-i * 1.75)}s`,
      '--rest': fx((i + 0.5) / 8), // (how far up it stands when nothing moves)
    });
  }
  h += campFlames(r, fire[0], fire[1] - fs * 0.05, fs, M) + screen(nearStones(r, ...fire, fs));
  // the dog, asleep by the log
  {
    const dw = M * 0.2;
    // (in front of the log's cut end, facing the fire)
    const x = log[0] + turned * logW * (wide ? 0.3 : 0.4) - dw / 2;
    h += sprite(
      'campfire-breathe',
      x,
      log[1] + t * 11 + M * 0.03 - (dw * 40) / 88,
      dw,
      (dw * 40) / 88,
      '0 0 88 40',
      turned < 0 ? `<g transform="translate(88 0) scale(-1 1)">${DOG}</g>` : DOG
    );
  }
  // the framing pines
  h += screen(front);
  // the lantern on its branch, its light, and two moths that can't leave it alone
  h += lanternLight(hook[0], hook[1], M * 0.048, M);
  // the owl, blinking
  h += owl(perch[0], perch[1], M * 0.085);
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The fire roars up
 * and its sparks go up in a whirl, new stars come out all over the sky, and
 * three of them fall.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.campfire-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 3);
  const layer = document.createElement('div');
  layer.className = 'campfire-win';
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

/** Win: the fire roars up and its sparks go up in a whirl, new stars come out all over the sky, and three of them fall. */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const [x, y] = layout.fire || [W * 0.4, H * 0.86];
  const sky = layout.campSky || H * 0.4;
  const fs = M * 0.21;
  let h = '';
  // the blaze: a burst of light, and three great flames over the fire
  h += el('campfire-blaze', {
    left: `${fx(x - M * 0.24)}px`,
    top: `${fx(y - M * 0.32)}px`,
    width: `${fx(M * 0.48)}px`,
    height: `${fx(M * 0.48)}px`,
  });
  for (const [which, w, tall, dx, t] of [
    [2, 0.62, 1.1, -0.17, 0.12],
    [1, 0.6, 1.05, 0.18, 0.25],
    [0, 0.86, 1.6, 0, 0.1],
  ])
    h += sprite(
      'campfire-leap',
      x + fs * (dx - w / 2),
      y - fs * (0.05 + tall),
      fs * w,
      fs * tall,
      '0 0 60 60',
      `<g>${fireOf(which)}</g>`,
      { '--t': `${t}s` }
    ).replace('<svg ', '<svg preserveAspectRatio="none" ');
  // sparks: each whirl is one piece, rising, widening and turning
  for (let i = 0; i < 8; i++) {
    const bits = [];
    const reach = M * between(r, 0.2, 0.34);
    for (let k = 0; k < 11; k++) {
      const a = between(r, -0.75, 0.75);
      const d = reach * between(r, 0.3, 1);
      bits.push([
        Math.sin(a) * d,
        -Math.cos(a) * d,
        M * between(r, 0.008, 0.02),
        dot(pick(r, ['#fff3c8', '#ffe08a']), pick(r, ['255, 170, 70', '255, 130, 50'])),
      ]);
    }
    h += cluster('campfire-whirl', x, y - fs * 0.4, bits, {
      '--up': `${fx(-M * between(r, 0.12, 0.3))}px`,
      '--turn': deg((i % 2 ? -1 : 1) * between(r, 25, 60)),
      '--d': `${fx(between(r, 1.7, 2.5))}s`,
      '--t': `${fx(0.1 + i * 0.26 + r() * 0.15)}s`,
    });
  }
  // new stars, a patch of sky at a time (each patch is one piece)
  const cols = W > H ? 4 : 3;
  const rows = 2;
  for (let c = 0; c < cols; c++) {
    for (let q = 0; q < rows; q++) {
      const bits = [];
      const pw = W / cols;
      const ph = sky / rows;
      for (let k = 0; k < 9; k++) {
        bits.push([
          between(r, 0.06, 0.94) * pw,
          between(r, 0.08, 0.92) * ph,
          M * between(r, 0.006, 0.013),
          `radial-gradient(closest-side, #fff 34%, rgba(${pick(r, ['210, 235, 255', '255, 236, 200'])}, .5) 60%, transparent)`,
        ]);
      }
      h += cluster('campfire-newstars', c * pw, q * ph, bits, {
        '--t': `${fx(0.5 + ((c * 2 + q * 3) % 7) * 0.22 + r() * 0.2)}s`,
      });
    }
  }
  // three falling stars
  for (let i = 0; i < 3; i++) {
    h += el('campfire-meteor', {
      left: `${fx(W * between(r, 0.05, 0.6))}px`,
      top: `${fx(sky * between(r, 0.08, 0.7))}px`,
      width: `${fx(M * between(r, 0.18, 0.26))}px`,
      '--a': deg(between(r, 18, 32)),
      '--run': `${fx(M * between(r, 0.45, 0.7))}px`,
      '--t': `${fx(0.7 + i * 0.85 + r() * 0.3)}s`,
    });
  }
  return h;
}

// ---------------- one thing at a time ----------------

/** A fire in a ring of stones, marshmallows toasting by it, `size` px across. */
export function fire(size, seed = 5) {
  const r = seeded(seed);
  const fs = size * 0.62;
  const [x, y] = [size * 0.45, size * 0.86];
  return box(
    size,
    size,
    el('campfire-firelight', {
      left: `${fx(x - size * 0.5)}px`,
      top: `${fx(y - size * 0.62)}px`,
      width: `${fx(size)}px`,
      height: `${fx(size * 0.8)}px`,
    }) +
      screen(
        fireBed(r, x, y, fs) +
          marshmallow(x + fs * 0.7, y + fs * 0.1, fs * 0.6, 1, -44) +
          marshmallow(x + fs * 0.8, y + fs * 0.04, fs * 0.62, 1, -36)
      ) +
      campFlames(r, x, y - fs * 0.05, fs, size * 1.5) +
      screen(nearStones(r, x, y, fs))
  );
}

/** Mountains and the moon over a lake, filling a box of `w` x `h` px. */
export function mountainLake(w, h, seed = 21) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  const shore = h * 0.68;
  const [mx, my] = [w * 0.72, h * 0.2];
  const far = mountains(r, w, shore - m * 0.02, m * 0.46, Math.max(3, Math.round(w / (m * 0.6))));
  const near = mountains(r, w, shore + m * 0.01, m * 0.28, Math.max(3, Math.round(w / (m * 0.42))));
  let trees = '';
  for (let x = 0; x < w + m * 0.05; x += m * between(r, 0.02, 0.045))
    trees += pine(r, x, shore + 1, m * between(r, 0.06, 0.14), 0.2);
  let ripples = '';
  for (let i = 0; i < 14; i++)
    ripples += `M${fx(r() * w)} ${fx(shore + (h - shore) * between(r, 0.12, 0.95))}h${fx(m * between(r, 0.05, 0.2))}`;
  return box(
    w,
    h,
    el('campfire-full', {
      background: `linear-gradient(#071222, #102d3f 40%, #1c4758 ${fx((shore / h) * 100)}%, #0b1f2a)`,
    }) +
      screen(
        `<defs>${campPaint()}</defs>${starDust(r, Math.round((w * h) / 900), () => [r() * w, r() * shore * 0.8], [0.9, 2.6], [0.3, 0.95])}<circle cx="${fx(mx)}" cy="${fx(my)}" r="${fx(m * 0.5)}" style="fill:url(#campfire-moonhaze)"/>${thinMoon(mx, my, m * 0.08)}` +
          `<path d="${far.line}" style="fill:#0e2636"/><path d="${far.lit}" style="fill:#2b566b;fill-opacity:.5"/><path d="${far.snow}" style="fill:#a5c8d4;fill-opacity:.5"/><path d="${near.line}" style="fill:#0a1c28"/><path d="${near.lit}" style="fill:#1b3d4e;fill-opacity:.55"/><path d="${near.snow}" style="fill:#6b93a3;fill-opacity:.45"/>` +
          `<path d="${trees}" style="fill:#081820"/><rect y="${fx(shore)}" width="${fx(w)}" height="${fx(h - shore)}" style="fill:url(#campfire-lake)"/><path d="${ripples}" style="stroke:#7fb0bf;stroke-opacity:.3;stroke-width:1.200;stroke-linecap:round"/>`
      ) +
      [0, 1].map((k) => moonGlints(r, mx, shore, h, m * 1.4, k)).join(''),
    'campfire-cut'
  );
}

/** A tent, lit from inside by a lamp that flickers a little, `size` px across. */
export const tent = (size) =>
  box(
    size,
    size,
    el('campfire-lamplight', {
      left: '0',
      top: `${fx(size * 0.08)}px`,
      width: `${fx(size)}px`,
      height: `${fx(size * 0.9)}px`,
    }) +
      screen(
        `<defs>${campPaint()}</defs><ellipse cx="${fx(size * 0.5)}" cy="${fx(size * 0.78)}" rx="${fx(size * 0.49)}" ry="${fx(size * 0.085)}" style="fill:#152a2a"/>${put(TENT, size * 0.5 - size * 0.0062 * 61, size * 0.77 - size * 0.0062 * 73, size * 0.0062)}`
      )
  );

/** A dog asleep, breathing, and dreaming, `size` px across. */
export function dog(size) {
  const w = size * 0.94;
  const y = size * 0.82;
  let dream = '';
  for (let i = 0; i < 3; i++)
    dream += sprite(
      'campfire-dream',
      size * 0.76,
      y - w * 0.42,
      size * 0.1,
      size * 0.1,
      '0 0 10 10',
      '<path d="M1.500 1.500H8L2 8.500H8.500" style="fill:none;stroke:#f3e3c4;stroke-width:1.600;stroke-linecap:round;stroke-linejoin:round"/>',
      { '--up': `${fx(-size * 0.36)}px`, '--delay': `${-i * 1.3}s` }
    );
  return box(
    size,
    size,
    sprite('campfire-breathe', size * 0.03, y - (w * 40) / 88, w, (w * 40) / 88, '0 0 88 40', DOG) + dream
  );
}

/** An owl on a bare branch in front of the moon, blinking, filling a box of `w` x `h` px. */
export function nightOwl(w, h) {
  const m = Math.min(w, h);
  const x = w * 0.5;
  const y = h * 0.8; // (where its feet are)
  /** A place on the branch, in parts of m from its feet. */
  const at = (dx, dy) => `${fx(x + m * dx)} ${fx(y + m * dy)}`;
  return box(
    w,
    h,
    screen(
      `<defs>${campPaint()}</defs><circle cx="${fx(x)}" cy="${fx(h * 0.42)}" r="${fx(m * 0.9)}" style="fill:url(#campfire-moonhaze)"/><circle cx="${fx(x)}" cy="${fx(h * 0.42)}" r="${fx(m * 0.34)}" style="fill:#f8f3de;fill-opacity:.16"/>` +
        `<path d="M${fx(w)} ${fx(y + m * 0.03)}Q${at(0.12, -0.02)} ${at(-0.44, -0.05)}Q${at(0.12, 0.04)} ${fx(w)} ${fx(y + m * 0.13)}ZM${at(-0.2, -0.02)}Q${at(-0.32, -0.08)} ${at(-0.35, -0.2)}Q${at(-0.28, -0.08)} ${at(-0.13, -0.025)}ZM${at(0.24, 0.02)}Q${at(0.18, 0.09)} ${at(0.2, 0.16)}Q${at(0.24, 0.08)} ${at(0.31, 0.04)}Z" style="fill:#2b1f18"/>`
    ) + owl(x, y, m * 0.5),
    'campfire-cut'
  );
}

/** A lantern on a branch, two moths going round its light, filling a box of `w` x `h` px. */
export function lantern(w, h) {
  const m = Math.min(w, h);
  const [x, y] = [w * 0.5, h * 0.16]; // (where it hangs)
  /** A place on the branch, in parts of m from there. */
  const at = (dx, dy) => `${fx(x + m * dx)} ${fx(y + m * dy)}`;
  return box(
    w,
    h,
    screen(
      `<defs>${lin(
        'campfire-lit-branch',
        [
          [0, '#1a120c'],
          [0.55, '#7a5533'],
          [1, '#2c1d13'],
        ],
        [0, 0, 1, 0]
      )}</defs><path d="M0 ${fx(y + m * 0.06)}Q${at(-0.05, -0.04)} ${at(0.46, 0)}Q${at(-0.05, 0.035)} 0 ${fx(y + m * 0.17)}ZM${at(0.1, -0.012)}Q${at(0.23, -0.05)} ${at(0.28, -0.15)}Q${at(0.27, -0.04)} ${at(0.18, 0)}Z" style="fill:url(#campfire-lit-branch)"/>`
    ) + lanternLight(x, y, m * 0.38, m * 3.1),
    'campfire-cut'
  );
}

/** A mossy log with two hot drinks on it, `size` px across. */
export function log(size) {
  const t = size * 0.0098;
  const y = size * 0.68;
  let steam = '';
  for (const [x, i] of [
    [0.36, 0],
    [0.57, 1],
  ])
    for (let k = 0; k < 2; k++)
      steam += sprite(
        'campfire-steam',
        size * (x - 0.08),
        y - size * 0.62,
        size * 0.16,
        size * 0.32,
        '-10 -40 20 40',
        '<path d="M-1 0C-8-8 6-13 0-21C-5-28 4-32 1-39C10-31 3-27 7-20C10-13 0-9 3 0Z" style="fill:#e8eef0;fill-opacity:.4"/>',
        { '--delay': `${-(i * 0.8 + k * 1.7)}s` }
      );
  return box(
    size,
    size,
    steam +
      screen(
        `<ellipse cx="${fx(size * 0.5)}" cy="${fx(y + t * 11)}" rx="${fx(size * 0.48)}" ry="${fx(t * 3.4)}" style="fill:#050b0e;fill-opacity:.45"/>${put(LOG, size * 0.5 - t * 45, y - t * 13, t)}${put(mug('#ece5d3', '#3f6f8f'), size * 0.36, y - t * 9.5, t)}${put(mug('#c9493a', '#7d231b'), size * 0.57, y - t * 9, t)}`
      )
  );
}

/** A guitar with a tune coming out of it, `size` px high. */
export function guitar(size) {
  const k = size * 0.0098;
  let notes = '';
  for (let i = 0; i < 4; i++)
    notes += sprite(
      'campfire-note',
      size * 0.52,
      size * 0.5,
      size * 0.13,
      size * 0.13,
      '0 0 20 20',
      i % 2
        ? '<path d="M7 16.500V4L16 2V14" style="fill:none;stroke:#ffd28a;stroke-width:1.700;stroke-linejoin:round"/><ellipse cx="4.700" cy="16.500" rx="2.800" ry="2.100" style="fill:#ffd28a"/><ellipse cx="13.700" cy="14.200" rx="2.800" ry="2.100" style="fill:#ffd28a"/>'
        : '<path d="M10 16V3Q11 7 15.500 8.500" style="fill:none;stroke:#ffb866;stroke-width:1.700;stroke-linecap:round"/><ellipse cx="7.500" cy="16" rx="3" ry="2.300" style="fill:#ffb866"/>',
      {
        '--dx': `${fx(size * [0.3, 0.12, 0.36, 0.2][i])}px`,
        '--dy': `${fx(-size * [0.4, 0.46, 0.24, 0.34][i])}px`,
        '--delay': `${fx(-i * 1.05)}s`,
      }
    );
  return box(
    size,
    size,
    el(
      'campfire-strum',
      { left: '0', top: '0', width: `${fx(size)}px`, height: `${fx(size)}px` },
      screen(
        `<g transform="translate(${fx(size * 0.4)} ${fx(size * 0.97)}) rotate(14) scale(${fx(k * 1.08)}) translate(-14 -86)">${GUITAR}</g>`
      )
    ) + notes,
    'campfire-cut'
  );
}

/** A canoe on still water, rocking, `size` px across. */
export function canoe(size) {
  const w = size * 0.92;
  const y = size * 0.6;
  return box(
    size,
    size,
    sprite('campfire-adrift', size * 0.04, y - (w * 12) / 84, w, (w * 18) / 84, '0 0 84 18', CANOE) +
      screen(
        `<path d="M${fx(size * 0.04)} ${fx(y + size * 0.05)}h${fx(size * 0.34)}M${fx(size * 0.46)} ${fx(y + size * 0.06)}h${fx(size * 0.48)}M${fx(size * 0.16)} ${fx(y + size * 0.1)}h${fx(size * 0.52)}M${fx(size * 0.36)} ${fx(y + size * 0.15)}h${fx(size * 0.36)}" style="stroke:#7fb0bf;stroke-opacity:.75;stroke-width:${fx(size * 0.011)};stroke-linecap:round"/><path d="M${fx(size * 0.26)} ${fx(y + size * 0.075)}h${fx(size * 0.4)}" style="stroke:#c25c46;stroke-opacity:.5;stroke-width:${fx(size * 0.016)};stroke-linecap:round"/>`
      )
  );
}

/** The night sky: the Milky Way, a thin moon and a shooting star, filling a box of `w` x `h` px. */
export function nightSky(w, h, seed = 9) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  let twinkles = '';
  for (let i = 0; i < 8; i++) {
    const s = m * between(r, 0.04, 0.09);
    twinkles += sprite(
      'campfire-twinkle',
      w * between(r, 0.04, 0.9),
      h * between(r, 0.05, 0.9),
      s,
      s,
      '-10 -10 20 20',
      STAR_LIGHT,
      timing(r, 2.4, 5)
    );
  }
  return box(
    w,
    h,
    el('campfire-full', { background: 'linear-gradient(#050c17, #0d2436 70%, #14384a)' }) +
      screen(
        `<defs>${campPaint()}</defs>${campSky(r, w, h, m * 1.2, h > w ? -62 : -30)}<circle cx="${fx(w * 0.76)}" cy="${fx(h * 0.3)}" r="${fx(m * 0.5)}" style="fill:url(#campfire-moonhaze)"/>${thinMoon(w * 0.76, h * 0.3, m * 0.12)}`
      ) +
      twinkles +
      el('campfire-shoot', {
        left: `${fx(w * 0.12)}px`,
        top: `${fx(h * 0.3)}px`,
        width: `${fx(m * 0.4)}px`,
        '--a': '24deg',
        '--run': `${fx(m * 0.9)}px`,
        '--d': '6s',
        '--delay': '-4s',
      }),
    'campfire-cut'
  );
}

// ---------------- how they're drawn ----------------

/**
 * The outline of a pine standing on (x, y), `h` tall: a trunk, and tiers of
 * boughs one over another, each hanging lower at its tips, with ragged ends.
 * Part of a path. fat: how far the lowest boughs reach, as a part of h.
 */
function pine(r, x, y, h, fat = 0.2) {
  const tiers = Math.min(13, Math.round(6 + h / 45));
  const leg = h * 0.013;
  let d = `M${fx(x - leg)} ${fx(y)}H${fx(x + leg)}L${fx(x + leg * 0.7)} ${fx(y - h * 0.6)}H${fx(x - leg * 0.7)}Z`;
  const deep = (h * 0.9) / tiers; // one tier to the next
  for (let i = 0; i < tiers; i++) {
    const top = y - h + (i ? deep * (i - 0.8) : 0);
    const low = y - h + deep * (i + 1);
    const reach = h * fat * (0.13 + 0.87 * ((i + 1) / tiers) ** 0.92);
    const [a, b] = [reach * between(r, 0.8, 1.16), reach * between(r, 0.8, 1.16)];
    const [ya, yb] = [low + deep * between(r, 0, 0.3), low + deep * between(r, 0, 0.3)];
    d += `M${fx(x)} ${fx(top)}Q${fx(x - a * 0.3)} ${fx(low - deep * 0.25)} ${fx(x - a)} ${fx(ya)}`;
    // back along underneath, from one tip to the other: ends of boughs hanging down
    const n = 3 + Math.round(reach / (h * 0.045));
    for (let k = 1; k < n * 2; k++) {
      const u = k / (n * 2);
      const arch = 4 * u * (1 - u); // (the middle hangs less than the tips)
      const px = x - a + (a + b) * (u + between(r, -0.012, 0.012));
      const py =
        ya + (yb - ya) * u - deep * 0.3 * arch + (k % 2 ? -deep * 0.2 : deep * between(r, 0.02, 0.2));
      d += `L${fx(px)} ${fx(py)}`;
    }
    d += `L${fx(x + b)} ${fx(yb)}Q${fx(x + b * 0.3)} ${fx(low - deep * 0.25)} ${fx(x)} ${fx(top)}Z`;
  }
  return d;
}

// Flames in a 60 x 60 box, standing on its bottom edge: each with several tongues.
const FIRES = [
  'M31 1C32 12 41 18 40.500 29C44 25 44.500 19 43 13C50 20 55 31 54 41C53 53 43 60 30 60C17 60 7 53 6 41C5.500 32 10 26 13 19C13.500 25 15 29 19 31C18 20 29 13 31 1Z',
  'M22 3C21 14 31 20 32 32C36 28 37 22 35 15C44 21 50 30 51 40C52 52 43 60 30 60C17 60 9 52 9 41C9 34 11 30 9 24C13 26 15 29 17 32C14 21 18 12 22 3Z',
  'M36 0C33 11 24 17 23 29C20 26 19 21 20 16C12 23 7 32 7 42C7 53 17 60 30 60C43 60 53 53 53 41C53 32 48 27 46 20C45 25 43 28 40 30C42 19 39 10 36 0Z',
];

const FIRE_COLOURS = ['#e8481a', '#ff7f27', '#ffbe4d', '#fff0b8'];

/** A flame of a wood fire out of doors: four of the same shape, one inside another, from the outside in. i: which of FIRES. */
const fireOf = (i, colours = FIRE_COLOURS) =>
  [
    [1, 1, 0.72],
    [0.74, 0.76, 0.85],
    [0.5, 0.54, 0.95],
    [0.27, 0.3, 1],
  ]
    .map(
      ([x, y, o], k) =>
        `<path d="${FIRES[i % 3]}" transform="translate(${fx(30 - 30 * x)} ${fx(60 - 60 * y)}) scale(${x} ${y})" style="fill:${colours[k]};fill-opacity:${o}"/>`
    )
    .join('');

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

/**
 * One side of a big fir close by, as part of a path: its trunk stands on (x, y), h high, and its boughs
 * reach to the right (way 1) or the left (-1), `fat` of h at the bottom. Each droops and turns up again at
 * its tip, with needles hanging from it.
 */
function firSide(r, x, y, h, fat, way) {
  let d = `M${fx(x)} ${fx(y)}V${fx(y - h)}`;
  const n = 32;
  // (the dark heart of it, behind the boughs)
  for (let i = 0; i <= 8; i++)
    d += `L${fx(x + way * h * fat * 0.4 * (i / 8) ** 0.9)} ${fx(y - h + (h * i) / 8)}`;
  d += 'Z';
  for (let i = 0; i < n; i++) {
    const t = (i + 0.6) / n; // how far down the trunk it grows
    const [x0, y0] = [x, y - h + h * t * 0.95];
    const long = h * fat * (0.1 + 0.9 * t ** 0.92) * between(r, 0.7, 1.16);
    const drop = long * between(r, 0.3, 0.52);
    const thick = h * 0.0045 * (0.5 + t);
    /** The place k of the way along the bough (0 at the trunk, 1 its tip). */
    const at = (k) => [x0 + way * long * k, y0 + drop * (1.5 * k - 0.62 * k ** 3)];
    // out along its upper side, with short needles, and back underneath with long ones
    const m = Math.max(7, Math.round(long / (h * 0.0135)));
    let [over, under] = ['', ''];
    for (let j = 1; j <= m; j++) {
      const k = j / m;
      const [px, py] = at(k);
      const [qx, qy] = at(k - 0.5 / m);
      const needle =
        h * 0.021 * (0.55 + 0.75 * Math.sin(Math.PI * Math.min(1, k * 0.86 + 0.1))) * between(r, 0.75, 1.25);
      over += `L${fx(qx + way * needle * 0.35)} ${fx(qy - thick - needle * 0.3)}L${fx(px)} ${fx(py - thick)}`;
      under = `L${fx(px)} ${fx(py + thick)}L${fx(qx + way * needle * 0.62)} ${fx(qy + thick + needle)}${under}`;
    }
    const [tx, ty] = at(1);
    d += `M${fx(x0)} ${fx(y0 - thick)}${over}L${fx(tx + way * h * 0.013)} ${fx(ty - h * 0.004)}${under}L${fx(x0)} ${fx(y0 + thick)}Z`;
  }
  return d;
}

/**
 * A line of mountains across w, its valleys along y and its peaks up to amp
 * above: { line, lit, snow } as SVG paths: their outline, the sides of the
 * peaks that face the moon (on the right), and the snow on the tall ones.
 */
function mountains(r, w, y, amp, peaks) {
  const span = w / peaks;
  const foot = fx(y + amp * 0.25);
  const turns = []; // the peaks and the valleys, by turns (a peak first): [x, y]
  for (let i = -1; i <= peaks * 2 + 1; i++) {
    const high = i % 2 ? between(r, 0.5, 1) : between(r, 0.08, 0.3);
    turns.push([(i * span) / 2 + between(r, -0.18, 0.18) * span, y - amp * high]);
  }
  // the slopes between them, each with a few knocks in it, and steepest at the peak
  const slopes = turns.slice(1).map(([x1, y1], i) => {
    const [x0, y0] = turns[i];
    // (its two ends, and the knocks t of the way along)
    return [0, 0.22, 0.47, 0.74, 1].map((t) => [
      x0 + (x1 - x0) * t,
      y0 +
        (y1 - y0) * (y1 > y0 ? 1 - (1 - t) ** 1.75 : t ** 1.75) +
        (t % 1 ? amp * between(r, -0.03, 0.03) : 0),
    ]);
  });
  /** Points as the middle of a path. */
  const along = (pts) => pts.map(([px, py]) => `L${fx(px)} ${fx(py)}`).join('');
  let lit = '';
  let snow = '';
  for (let i = 1; i + 1 < slopes.length; i += 2) {
    const [up, down] = [slopes[i], slopes[i + 1]]; // (up to a peak, and down from it)
    const [px, py] = down[0]; // the peak
    // its ridge comes down from the peak in a zigzag: what's right of it is lit
    let ridge = '';
    for (let t = 0.94, side = 1; t > 0.06; t -= 0.15, side = -side)
      ridge += `L${fx(px + span * (0.06 * t + side * between(r, 0.015, 0.04) * (0.4 + t)))} ${fx(py + (foot - py) * t)}`;
    // (from the valley on, its slope goes on down in front of the next mountain's side in the shade)
    const [right, low] = down[4];
    lit += `M${fx(px)} ${fx(py)}${along(down)}L${fx(right + span * 0.13)} ${fx(low + (foot - low) * 0.42)}L${fx(right + span * 0.2)} ${fx(low + (foot - low) * 0.55)}L${fx(right + span * 0.38)} ${foot}H${fx(px + span * 0.06)}${ridge}Z`;
    if (y - py < amp * 0.62) continue;
    // a cap of snow: down each slope to its second knock, with a ragged lower edge
    const [left, end] = [up.slice(2).reverse(), down.slice(0, 3)];
    const [a, b] = [left[2], end[2]].map(([x1, y1], k) => {
      const [x0, y0] = (k ? end : left)[1];
      const t = between(r, 0.2, 0.7);
      return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
    });
    let edge = '';
    for (let k = 5; k > 0; k--)
      edge += `L${fx(a[0] + ((b[0] - a[0]) * k) / 6)} ${fx(a[1] + ((b[1] - a[1]) * k) / 6 + (k % 2 ? -1 : 1) * amp * between(r, 0.02, 0.055))}`;
    snow += `M${fx(a[0])} ${fx(a[1])}${along([left[1], ...end.slice(0, 2), b])}${edge}Z`;
  }
  return { line: `M${fx(turns[0][0])} ${foot}${slopes.map(along).join('')}V${foot}Z`, lit, snow };
}

// The tent, lit from inside, in a 120 x 74 box (its foot along the bottom). Needs campPaint.
const TENT =
  '<ellipse cx="61" cy="73" rx="66" ry="4.500" style="fill:#050b0e;fill-opacity:.55"/>' +
  // guy lines and their pegs
  '<path d="M15 40L-10 71M107 40L132 71" style="stroke:#d9c59a;stroke-opacity:.55;stroke-width:.7"/><path d="M-9 67.500L-11.500 74M131 67.500L133.500 74" style="stroke:#a08a68;stroke-width:1.500;stroke-linecap:round"/>' +
  // the dome in four panels, darker the further from the lamp
  '<path d="M4 73C6 34 32 6 62 4C92 6 114 34 118 73Z" style="fill:url(#campfire-tent)"/><path d="M62 4C92 6 114 34 118 73H98C96 42 84 16 62 4Z" style="fill:#7a3414;fill-opacity:.4"/><path d="M62 4C32 6 6 34 4 73H22C25 42 38 16 62 4Z" style="fill:#7a3414;fill-opacity:.3"/>' +
  '<path d="M62 4C38 16 25 42 22 73M62 4C84 16 96 42 98 73" style="fill:none;stroke:#8f4418;stroke-opacity:.8;stroke-width:1.100"/>' +
  // the doorway: the lamp, a sleeping bag and a pillow inside
  '<path d="M37 73C37 49 45 27 60 15C75 28 82 50 82 73Z" style="fill:url(#campfire-inside)"/>' +
  '<path d="M48 73C46 66 50 62 58 62C68 61 80 65 81 73Z" style="fill:#3f7c93"/><path d="M54 63Q58 68 56 73M65 62Q69 67 68 73" style="fill:none;stroke:#2a5b70;stroke-width:1"/><path d="M41 73C39 68 42 64 47 65C53 65 56 69 54 73Z" style="fill:#fbf3df"/>' +
  '<path d="M60 15V25" style="stroke:#8a5a2c;stroke-width:.8"/><circle cx="60" cy="29.500" r="11" style="fill:#fffbe6;fill-opacity:.5"/><circle cx="60" cy="29.500" r="4.400" style="fill:#fffdf0"/>' +
  // the two flaps, rolled back and tied
  '<path d="M37 73C37 49 45 27 60 15C49 31 45 47 46 56C46.500 63 43 67 44 73Z" style="fill:#d67a33"/><path d="M82 73C82 50 75 28 60 15C71 32 74 47 73 56C72.500 63 76 67 75 73Z" style="fill:#b85f26"/><path d="M39 55.500Q43 58 47 56.500M80.500 55.500Q77 58 72.500 56.500" style="fill:none;stroke:#ffe2a8;stroke-width:1.400;stroke-linecap:round"/>' +
  // the fly over the top, and the hem along the ground
  '<path d="M62 1C80 2 98 15 109 38C94 30 78 26 61 26C44 26 28 30 14 38C26 15 44 2 62 1Z" style="fill:#b8442b"/><path d="M62 1C80 2 98 15 109 38C97 32 86 28.500 74 27C76 17 71 7 62 1Z" style="fill:#8a2f20"/><path d="M62 1C44 2 26 15 14 38L17 36.500C29 16 45 5 62 4.500Z" style="fill:#e88a5a;fill-opacity:.7"/>' +
  '<path d="M4 73H37M82 73H118" style="stroke:#6b2f12;stroke-width:2;stroke-opacity:.8"/>';

// A log lying on its side, in a 90 x 26 box: its cut end faces the fire.
const LOG =
  '<path d="M62 5C60-1 63-4 67-5L70-2C68 0 68 3 70 5Z" style="fill:#4d3524"/><ellipse cx="68.300" cy="-3.600" rx="2.200" ry="1.400" transform="rotate(38 68.300 -3.600)" style="fill:#b98455"/>' +
  '<path d="M10 4H79a8 10 0 0 1 0 20H10C5 24 2 20 2 14C2 8 5 4 10 4Z" style="fill:#432d1f"/>' +
  '<path d="M10 4H79Q82 4 84 6.500Q46 12 3.500 9Q5.500 4 10 4Z" style="fill:#75522f"/>' +
  '<path d="M12 12h14M34 15.500h20M20 19h16M58 11.500h12M48 20.500h18M9 16h6" style="stroke:#2a1b12;stroke-width:1.200;stroke-linecap:round"/><path d="M40 11.500q4-2.500 8 0q-4 2.500-8 0Z" style="fill:#2a1b12"/>' +
  '<path d="M4 7.500C8 2 14 4 17 3C22 1 27 4 33 3.500C35 6 31 8 27 7.500C24 11 20 8 16 9C12 12 8 9 4 7.500Z" style="fill:#4d7a3e"/><path d="M8 5.500Q14 3.500 18 5M22 4.500Q27 3.500 30 5" style="fill:none;stroke:#86b45f;stroke-width:1;stroke-linecap:round"/>' +
  '<ellipse cx="79" cy="14" rx="7.600" ry="10" style="fill:#d59a5f"/><ellipse cx="79" cy="14" rx="5.400" ry="7.300" style="fill:none;stroke:#9a6637;stroke-width:1"/><ellipse cx="79" cy="14" rx="3" ry="4.200" style="fill:none;stroke:#9a6637;stroke-width:1"/><path d="M79 14L84.500 8" style="stroke:#7d4f28;stroke-width:1"/>';

/** An enamel mug standing on (0, 0), 13 wide, its handle to the right: `body` and `rim` its colours. */
const mug = (body, rim) =>
  `<path d="M5-8.500C10.500-9 10.500-2.500 4.500-2.800" style="fill:none;stroke:${body};stroke-width:1.800"/><path d="M-6-11L-5.200-1Q-5-.2-4 0H4Q5-.2 5.200-1L6-11Z" style="fill:${body}"/><path d="M2-11L2.300 0H4Q5-.2 5.200-1L6-11Z" style="fill:#000;fill-opacity:.16"/><ellipse cy="-11" rx="6" ry="1.700" style="fill:#4a2a18;stroke:${rim};stroke-width:1.100"/>`;

// A guitar, in a 28 x 86 box, its body at the bottom.
const GUITAR =
  '<path d="M11.500 9L10.500-1Q14-3 17.500-1L16.500 9Z" style="fill:#2e1c12"/><path d="M9 1.500h2M9 4.500h2M17 1.500h2M17 4.500h2" style="stroke:#d8c79c;stroke-width:1.400;stroke-linecap:round"/>' +
  '<path d="M14 86C4 86-.5 79.500 .8 71.500C1.700 66 5 64 5 59.500C5 55.500 3 53.500 3 49C3 42.500 8 39 14 39C20 39 25 42.500 25 49C25 53.500 23 55.500 23 59.500C23 64 26.300 66 27.200 71.500C28.500 79.500 24 86 14 86Z" style="fill:#7a431b"/>' +
  '<path d="M14 84.300C5.500 84.300 1.500 78.800 2.500 72C3.300 67 6.500 65 6.500 59.500C6.500 55 4.500 53 4.500 49C4.500 43.500 8.700 40.500 14 40.500C19.300 40.500 23.500 43.500 23.500 49C23.500 53 21.500 55 21.500 59.500C21.500 65 24.700 67 25.500 72C26.500 78.800 22.500 84.300 14 84.300Z" style="fill:#d08a42"/><path d="M4.500 49C4.500 43.500 8.700 40.500 14 40.500L11 84C5 83 1.700 78 2.500 72C3.300 67 6.500 65 6.500 59.500C6.500 55 4.500 53 4.500 49Z" style="fill:#e8ad63;fill-opacity:.55"/>' +
  '<rect x="12" y="7" width="4" height="50" rx=".6" style="fill:#3b2417"/><path d="M12 13h4M12 19h4M12 25h4M12 31h4M12 36h4M12 41h4" style="stroke:#c9b27c;stroke-width:.5"/>' +
  '<circle cx="14" cy="59" r="4.600" style="fill:#2a160b;stroke:#f3d9a4;stroke-width:.9"/><rect x="8.500" y="72" width="11" height="2.600" rx="1" style="fill:#3b2417"/><path d="M12.800 7V73M14 7V73M15.200 7V73" style="stroke:#fff3d6;stroke-opacity:.7;stroke-width:.3"/>';

// A dog asleep, its chin on its paws, in an 88 x 40 box (facing right).
const DOG =
  '<ellipse cx="42" cy="37.500" rx="42" ry="3" style="fill:#050b0e;fill-opacity:.45"/>' +
  '<path d="M9 34C1 32-1 25 4 20" style="fill:none;stroke:#8f5a31;stroke-width:5;stroke-linecap:round"/><path d="M3.200 21.500Q2.800 20 4 18.500" style="fill:none;stroke:#f0d3ab;stroke-width:4;stroke-linecap:round"/>' +
  '<path d="M6 37C2 24 12 10 31 9C46 8 57 13 61 22C63 28 62 34 61 37Z" style="fill:#a96b3a"/><path d="M13 18C19 11.500 29 9 40 10.500C48 11.500 55 15 58.500 20C48 14 26 12 13 18Z" style="fill:#cf8f55"/>' +
  '<path d="M9 37C7 27 14 19 24 19C35 19 40 27 39 37Z" style="fill:#bb7b45"/><path d="M25 37H41a2.900 2.900 0 0 0 0-5.800C37 30.500 32 31 28 33Z" style="fill:#e0a873"/>' +
  // the collar, the paws, and the head on them
  '<path d="M52 19C48 24 49 31 53 35" style="fill:none;stroke:#c8452f;stroke-width:3.400"/><circle cx="51.500" cy="35" r="2" style="fill:#f2c45c"/>' +
  '<path d="M52 37H78a3.300 3.300 0 0 0 .3-6.600C70 29.500 60 30 53 32Z" style="fill:#e0a873"/><path d="M76.500 33.500v3M73 33.500v3" style="stroke:#a96b3a;stroke-width:.8"/>' +
  '<path d="M53 25C52 16 58 10.500 66 11.500C73 12.500 76 17 78 20.500C83 21.500 87 23.500 87 27.500C87 31 83 32 78 32C71 33 63 33.500 58 31.500C55 30.500 53.500 28 53 25Z" style="fill:#bb7b45"/>' +
  '<path d="M71 21.500C77 19.500 86 22.500 87 27.500C87 31 83 32 78 32C73 32.500 69 31 68 28C67.500 25 69 22.500 71 21.500Z" style="fill:#eec597"/><path d="M83.200 22.300C86 22 88 23.500 87.600 25.500C87 27 84.500 27 83.200 25.500C82.300 24.300 82.300 22.800 83.200 22.300Z" style="fill:#2b1a12"/><path d="M85.500 28.500C81.500 30 76 29.300 73.500 28" style="fill:none;stroke:#8f5a31;stroke-width:.9;stroke-linecap:round"/>' +
  '<path d="M67.500 20.500q2.500 2.200 5 .3" style="fill:none;stroke:#2b1a12;stroke-width:1.100;stroke-linecap:round"/><path d="M57 13C50 15 47 24 50 31.500C54.500 33.500 60 29 61 22.500C62 17 61 13 57 13Z" style="fill:#74461f"/><path d="M54.500 17C52 20 51 25 52 29" style="fill:none;stroke:#9a6233;stroke-width:1.200;stroke-linecap:round"/>';

// An owl on its perch, in a 30 x 40 box; its eyes are a piece of their own, so they can blink.
const OWL =
  '<path d="M6 9.500L4 .5L12 5ZM24 9.500L26 .5L18 5Z" style="fill:#3a322b"/>' +
  '<path d="M15 4.500C6 4.500 3.500 13 3.500 24C3.500 33 9 38 15 38C21 38 26.500 33 26.500 24C26.500 13 24 4.500 15 4.500Z" style="fill:#574a3e"/>' +
  '<path d="M15 21C10 21 8 26 9 31C10 35 12.500 37.500 15 37.500C17.500 37.500 20 35 21 31C22 26 20 21 15 21Z" style="fill:#8d7c66"/><path d="M11.500 25l1.500 1.500l1.500-1.500M15.500 25l1.500 1.500l1.500-1.500M13.500 28.500l1.500 1.500l1.500-1.500M11.300 31.500l1.500 1.500l1.500-1.500M15.700 31.500l1.500 1.500l1.500-1.500" style="fill:none;stroke:#4a3d31;stroke-width:.9;stroke-linecap:round"/>' +
  '<path d="M4 18C2 26 4 34 10 37.500C6.500 32 6.500 25 7.500 19ZM26 18C28 26 26 34 20 37.500C23.500 32 23.500 25 22.500 19Z" style="fill:#3a322b"/><path d="M4.600 24Q5 29 7.500 33M25.400 24Q25 29 22.500 33" style="fill:none;stroke:#6d5e4e;stroke-width:.7;stroke-linecap:round"/>' +
  '<path d="M15 19C13 21 5.500 20.500 5 14C4.800 9.500 10 7.500 15 11.500C20 7.500 25.200 9.500 25 14C24.500 20.500 17 21 15 19Z" style="fill:#a3927a"/>' +
  '<path d="M15 14.500L13.200 18.300Q15 20.500 16.800 18.300Z" style="fill:#e9ad4c"/>' +
  '<path d="M11 37.500v2.300M13 38v2M17 38v2M19 37.500v2.300" style="stroke:#d0a14c;stroke-width:1.200;stroke-linecap:round"/>';

const OWL_EYES =
  '<circle cx="10.200" cy="14" r="3.400" style="fill:#ffd75e"/><circle cx="19.800" cy="14" r="3.400" style="fill:#ffd75e"/>' +
  '<circle cx="10.500" cy="14" r="1.700" style="fill:#1a1410"/><circle cx="19.500" cy="14" r="1.700" style="fill:#1a1410"/><circle cx="11.100" cy="13.300" r=".6" style="fill:#fff"/><circle cx="20.100" cy="13.300" r=".6" style="fill:#fff"/>';

// A storm lantern, in a 14 x 24 box, hanging from the top of its handle.
const LANTERN =
  '<path d="M2.500 9C1.500-1 12.500-1 11.500 9" style="fill:none;stroke:#7d8b96;stroke-width:.9"/>' +
  '<path d="M5 4.500h4l1.500 2.800h-7Z" style="fill:#5b6873"/><rect x="2.800" y="7" width="8.400" height="1.900" rx=".8" style="fill:#76848f"/>' +
  '<path d="M4 8.900h6C11.500 12 11.500 15.500 10 18.700H4C2.500 15.500 2.500 12 4 8.900Z" style="fill:#ffe9a8"/><path d="M7 10.500C9 13.300 9.600 15 7 17.500C4.400 15 5 13.300 7 10.500Z" style="fill:#ff9e35"/><path d="M7 13.200C8 14.700 8.200 15.700 7 17.200C5.800 15.700 6 14.700 7 13.200Z" style="fill:#fff6cf"/>' +
  '<path d="M3.600 9C2 12.500 2 15 3.600 18.700M10.400 9C12 12.500 12 15 10.400 18.700M2.600 13.800h8.800" style="fill:none;stroke:#4a555f;stroke-width:.6"/>' +
  '<path d="M3 18.700h8l1 1.500v2.300H2v-2.300Z" style="fill:#5b6873"/><path d="M2 21h10" style="stroke:#7d8b96;stroke-width:.7"/>';

// A canoe with its paddle, in an 84 x 18 box.
const CANOE =
  '<path d="M52-3L30 11" style="stroke:#d9b57c;stroke-width:1.600;stroke-linecap:round"/><path d="M52-3L58-8.500Q61-9.500 60.500-6.500L55.500-1Z" style="fill:#d9b57c"/>' +
  '<path d="M0 1C3 3 8 4.500 16 5.200C32 6.600 52 6.600 68 5.200C76 4.500 81 3 84 1C81 12 72 16.500 42 16.500C12 16.500 3 12 0 1Z" style="fill:#8f3426"/><path d="M4 8.500C14 12 28 13 42 13C56 13 70 12 80 8.500C74 14.500 62 16.500 42 16.500C22 16.500 10 14.500 4 8.500Z" style="fill:#5f1f18"/>' +
  '<path d="M0 1C3 3 8 4.500 16 5.200C32 6.600 52 6.600 68 5.200C76 4.500 81 3 84 1C80 6.500 66 8 42 8C18 8 4 6.500 0 1Z" style="fill:#d9b57c"/><path d="M8 4.500C24 7 60 7 76 4.500C64 6.200 52 6.700 42 6.700C32 6.700 20 6.200 8 4.500Z" style="fill:#4a2c18"/>' +
  '<path d="M22 6v9.800M62 6v9.800" style="stroke:#5f1f18;stroke-width:.8"/>';

/** The gradients the camp is painted with: the tent and its inside, the lake, and the ground by the fire. */
const campPaint = () =>
  '<radialGradient id="campfire-tent" cx="60" cy="42" r="66" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffd58a"/><stop offset=".45" stop-color="#f39c43"/><stop offset="1" stop-color="#b9551f"/></radialGradient>' +
  '<radialGradient id="campfire-inside" cx="60" cy="32" r="46" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fffbe2"/><stop offset=".5" stop-color="#ffe3a0"/><stop offset="1" stop-color="#eea04a"/></radialGradient>' +
  lin('campfire-lake', [
    [0, '#235061'],
    [0.5, '#143341'],
    [1, '#0b1f2a'],
  ]) +
  lin('campfire-clearing', [
    [0, '#0c191c'],
    [0.35, '#122426'],
    [1, '#0a1416'],
  ]) +
  rad('campfire-moonhaze', [
    [0, '#cfeef0', 0.34],
    [0.16, '#b5dfe6', 0.2],
    [0.45, '#8fc7d4', 0.07],
    [1, '#7fb9c9', 0],
  ]) +
  rad('campfire-band', [
    [0, '#9fd0dc', 0.15],
    [0.55, '#8fc0d0', 0.05],
    [1, '#8fc0d0', 0],
  ]);

/** A thin moon, tipped back, `R` its size to each side, at (x, y): the rest of it is just there. */
const thinMoon = (x, y, R) =>
  `<g transform="translate(${fx(x)} ${fx(y)}) rotate(-28) scale(${fx(R / 20)})"><circle r="20" style="fill:#7fb0bf;fill-opacity:.1"/><path d="M0-20A20 20 0 0 1 0 20A11.500 20 0 0 0 0-20Z" style="fill:#f8f3de"/><path d="M12-10.500a2 3 0 1 0 .1 0M15 3a1.600 2.600 0 1 0 .1 0M9.500 11a1.500 2 0 1 0 .1 0" style="fill:#d9d0b2;fill-opacity:.8"/></g>`;

/** What a fire `fs` px across burns on, at (x, y): the far stones of its ring, the logs, and the embers under them. */
function fireBed(r, x, y, fs) {
  let stones = '';
  for (let i = 0; i < 8; i++) {
    const a = Math.PI + ((i + 0.3) / 7.6) * Math.PI; // (the far half of the ring)
    stones += ringStone(
      r,
      x + Math.cos(a) * fs * 0.48,
      y - fs * 0.03 + Math.sin(a) * fs * 0.13,
      fs * between(r, 0.062, 0.082),
      1
    );
  }
  /** One log of the fire, lying across its middle, turned `a` degrees: charred, with fire in its cracks. */
  const burning = (a, len, c) =>
    `<g transform="translate(${fx(x)} ${fx(y - fs * 0.04)}) rotate(${a}) scale(${fx(fs / 100)})"><path d="M${-len / 2} 0H${len / 2}" style="stroke:${c};stroke-width:10;stroke-linecap:round"/><path d="M${-len / 2 + 2}-3.200H${len / 2 - 2}" style="stroke:#7a5232;stroke-width:1.600;stroke-linecap:round"/><path d="M-17 1.500l5-2 4 2.500 5-3 5 3 5-2.500 5 2.500 6-2" style="fill:none;stroke:#ff8a2e;stroke-width:1.500;stroke-linecap:round;stroke-linejoin:round"/><ellipse cx="${len / 2}" rx="3" ry="4.600" style="fill:#c98d55"/></g>`;
  return (
    `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(fs * 0.52)}" ry="${fx(fs * 0.14)}" style="fill:#160f0d"/>${stones}` +
    `<ellipse cx="${fx(x)}" cy="${fx(y - fs * 0.02)}" rx="${fx(fs * 0.3)}" ry="${fx(fs * 0.075)}" style="fill:#c9401a"/>` +
    burning(-25, 74, '#33211a') +
    burning(203, 76, '#3f2a1d') +
    burning(-5, 58, '#291a14') +
    `<ellipse cx="${fx(x)}" cy="${fx(y - fs * 0.05)}" rx="${fx(fs * 0.2)}" ry="${fx(fs * 0.05)}" style="fill:#ff8a2e"/><ellipse cx="${fx(x)}" cy="${fx(y - fs * 0.055)}" rx="${fx(fs * 0.11)}" ry="${fx(fs * 0.03)}" style="fill:#ffdc82"/>`
  );
}

/** A stone of the ring round a fire: its middle at (x, y), `s` px to each side. lit: how much light the fire throws on it. */
function ringStone(r, x, y, s, lit) {
  const c = pick(r, lit ? ['#5d4c40', '#50443b', '#6a5949'] : ['#3a332f', '#443a34', '#312b28']);
  const [w, h] = [s, s * between(r, 0.68, 0.8)];
  return (
    `<path d="M${fx(x - w)} ${fx(y + h * 0.3)}Q${fx(x - w)} ${fx(y - h * 0.8)} ${fx(x - w * 0.25)} ${fx(y - h)}Q${fx(x + w * 0.8)} ${fx(y - h * 1.05)} ${fx(x + w)} ${fx(y)}Q${fx(x + w * 0.95)} ${fx(y + h * 0.85)} ${fx(x + w * 0.1)} ${fx(y + h * 0.9)}Q${fx(x - w * 0.9)} ${fx(y + h * 0.95)} ${fx(x - w)} ${fx(y + h * 0.3)}Z" style="fill:${c}"/>` +
    `<path d="M${fx(x - w * 0.62)} ${fx(y - h * 0.62)}Q${fx(x)} ${fx(y - h * 1.08)} ${fx(x + w * 0.62)} ${fx(y - h * 0.66)}" style="fill:none;stroke:#e8924a;stroke-opacity:${lit ? 0.45 : 0.8};stroke-width:${fx(Math.max(0.8, s * 0.17))};stroke-linecap:round"/>`
  );
}

/** The near stones of the ring round a fire `fs` px across at (x, y), in front of its flames. */
function nearStones(r, x, y, fs) {
  let stones = '';
  for (let i = 0; i < 7; i++) {
    const a = ((i + 0.1) / 6.2) * Math.PI;
    stones += ringStone(
      r,
      x + Math.cos(a) * fs * 0.5,
      y + fs * 0.01 + Math.sin(a) * fs * 0.13,
      fs * between(r, 0.072, 0.092),
      0
    );
  }
  return stones;
}

/** The flames of a fire `fs` px across, standing on (x, base), each flickering in its own time, and its sparks. M: how far the sparks may go is a part of this. */
function campFlames(r, x, base, fs, M) {
  /** One flame, `w` wide and `tall` high, `dx` to one side of the middle and leaning `tilt` degrees; which: its shape (0-2). */
  const flame = (which, w, tall, dx, tilt, d, delay) =>
    el(
      'campfire-tongue',
      {
        left: `${fx(x + dx - w / 2)}px`,
        top: `${fx(base - tall)}px`,
        width: `${fx(w)}px`,
        height: `${fx(tall)}px`,
        transform: `rotate(${tilt}deg)`,
      },
      el(
        'campfire-flame',
        { '--d': `${d}s`, '--delay': `${delay}s` },
        `<svg viewBox="0 0 60 60" preserveAspectRatio="none">${fireOf(which)}</svg>`
      )
    );
  let h =
    flame(1, fs * 0.36, fs * 0.5, -fs * 0.16, -9, 1.3, -0.4) +
    flame(2, fs * 0.34, fs * 0.46, fs * 0.17, 9, 1.1, -0.8) +
    flame(0, fs * 0.56, fs * 0.92, 0, 0, 1.5, 0) +
    flame(1, fs * 0.3, fs * 0.42, fs * 0.03, 2, 0.85, -0.5);
  // sparks carried up
  for (let i = 0; i < 9; i++) {
    const s = M * between(r, 0.005, 0.01);
    h += el('campfire-spark', {
      left: `${fx(x + between(r, -1, 1) * fs * 0.16)}px`,
      top: `${fx(base - fs * between(r, 0.35, 0.7))}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      background: pick(r, ['#ffd27a', '#ffb347', '#ff8a3d']),
      '--mx': `${fx(M * between(r, -0.04, 0.05))}px`,
      '--dx': `${fx(M * between(r, -0.03, 0.12))}px`,
      '--dy': `${fx(-M * between(r, 0.22, 0.42))}px`,
      '--d': `${fx(between(r, 2.6, 4.6))}s`,
      '--delay': `${fx(-r() * 4.6)}s`,
    });
  }
  return h;
}

/** A marshmallow toasting on a stick `L` long that leans in from (x, y): `dir` 1 to the left, -1 to the right. */
const marshmallow = (x, y, L, dir, tilt) =>
  `<g transform="translate(${fx(x)} ${fx(y)}) scale(${fx((dir * L) / 60)} ${fx(L / 60)}) rotate(${tilt})"><path d="M0 0L0-58" style="stroke:#7d5836;stroke-width:1.900;stroke-linecap:round"/><rect x="-5" y="-66" width="10" height="10.500" rx="3" style="fill:#fff4dc"/><path d="M-5-61V-63Q-5-66-2-66H2Q5-66 5-63V-61Q0-63.500-5-61Z" style="fill:#c98544"/></g>`;

/** A little star, 20 x 20 about (0, 0). */
const STAR_LIGHT = '<path d="M0-10Q.9-.9 10 0Q.9.9 0 10Q-.9.9-10 0Q-.9-.9 0-10Z" style="fill:#f4fbff"/>';

/** The camp's night sky, w x h px: the Milky Way as a band of haze and faint stars, turned `tilt` degrees, and the brighter stars everywhere. */
function campSky(r, w, h, M, tilt) {
  const long = Math.hypot(w, h) * 0.62;
  /** How far off the band's middle: mostly near it. */
  const off = () => (r() + r() + r() - 1.5) * M * 0.2;
  let haze = '';
  for (let i = 0; i < 9; i++) {
    const rx = M * between(r, 0.24, 0.46);
    haze += `<ellipse cx="${fx(((i + r()) / 4.5 - 1) * long)}" cy="${fx(off() * 0.6)}" rx="${fx(rx)}" ry="${fx(rx * between(r, 0.34, 0.55))}" style="fill:url(#campfire-band)"/>`;
  }
  const colours = ['#ffffff', '#ffffff', '#d9efff', '#ffe9c9'];
  return (
    `<g transform="translate(${fx(w * 0.44)} ${fx(h * 0.42)}) rotate(${tilt})">${haze}${starDust(r, Math.round(260 + (long / M) * 150), () => [between(r, -1, 1) * long, off()], [0.7, 1.7], [0.2, 0.7], colours)}</g>` +
    starDust(
      r,
      Math.round(70 + (w / M) * 46),
      () => [r() * w, r() * h * 0.97],
      [0.9, 2.9],
      [0.3, 0.95],
      colours
    )
  );
}

/** Half of the moon's glints on a lake from y0 down to y1 (lot 0 or 1), under a moon at x: they fade in and out. */
function moonGlints(r, x, y0, y1, M, lot) {
  let d = '';
  for (let i = 0; i < 13; i++) {
    const t = r();
    const y = y0 + (y1 - y0) * (0.08 + t * 0.86);
    const w = M * (0.012 + t * 0.075) * between(r, 0.5, 1);
    const at = x + between(r, -1, 1) * M * (0.015 + t * 0.07) - w / 2;
    const q = 0.5 + t * 1.1;
    d += `M${fx(at)} ${fx(y)}q${fx(w / 2)} ${fx(-q)} ${fx(w)} 0q${fx(-w / 2)} ${fx(q)} ${fx(-w)} 0Z`;
  }
  const [left, wide] = [x - M * 0.14, M * 0.28];
  return sprite(
    'campfire-glints',
    left,
    y0,
    wide,
    y1 - y0,
    `${fx(left)} ${fx(y0)} ${fx(wide)} ${fx(y1 - y0)}`,
    `<path d="${d}" style="fill:#eef7ee;fill-opacity:.8"/>`,
    { '--d': `${2.6 + lot * 0.7}s`, '--delay': `${-lot * 1.4}s` }
  );
}

/** A lantern `lw` px wide hanging from (x, y), the light round it, and two moths going round that. M: the light's reach is a part of this. */
function lanternLight(x, y, lw, M) {
  const lh = (lw * 24) / 14;
  const cy = y + lh * 0.6;
  let h = el('campfire-halo', {
    left: `${fx(x - M * 0.14)}px`,
    top: `${fx(cy - M * 0.14)}px`,
    width: `${fx(M * 0.28)}px`,
    height: `${fx(M * 0.28)}px`,
  });
  h += sprite('campfire-still', x - lw / 2, y - lh * 0.04, lw, lh, '0 0 14 24', LANTERN);
  for (let i = 0; i < 2; i++) {
    const R = M * (i ? 0.058 : 0.04);
    h += el(
      i ? 'campfire-spin' : 'campfire-spin-rev',
      {
        left: `${fx(x - R)}px`,
        top: `${fx(cy - R)}px`,
        width: `${fx(R * 2)}px`,
        height: `${fx(R * 2)}px`,
        '--d': `${i ? 3.7 : 2.9}s`,
        '--delay': `${-i * 1.3}s`,
      },
      `<i class="campfire-moth" style="--d:${i ? 0.9 : 1.3}s;width:${fx(M * 0.011)}px;height:${fx(M * 0.007)}px"></i>`
    );
  }
  return h;
}

/** An owl `w` px wide sitting at (x, y), blinking now and then. */
function owl(x, y, w) {
  const h = (w * 40) / 30;
  const place = [x - w / 2, y - h * 0.97, w, h, '0 0 30 40'];
  return (
    sprite('campfire-still', ...place, OWL) + sprite('campfire-blink', ...place, OWL_EYES, { '--d': '7.5s' })
  );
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
const fx = (n) => Math.round(n * 100) / 100;
/**
 * A <div> of a scene, as HTML (campfire.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'campfire-full') =>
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
    `campfire-cluster ${cls}`,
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
 * A soft round dot of colour, for `cluster`: `core` (any CSS colour) in the middle, `rgb` ('r, g,
 * b') at the opacity `a` round that, gone at the edge.
 */
const dot = (core, rgb, a = 0.8) =>
  `radial-gradient(closest-side, ${core}, rgba(${rgb}, ${a}) 62%, transparent)`;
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
/** An SVG in the scene's own pixels, but only its part from `top` down to `bottom`: the phone needn't keep a picture of the rest. */
const strip = (W, H, inner, top, bottom = H) => {
  const y = Math.max(0, Math.floor(top));
  const h = Math.ceil(bottom) - y;
  return `<svg style="position:absolute;left:0;top:${y}px;width:100%;height:${h}px" viewBox="0 ${y} ${fx(W)} ${h}" preserveAspectRatio="none">${inner}</svg>`;
};
const STARLIGHT = ['#ffffff', '#dfe8ff', '#b9ceff', '#ffe9c4'];
/**
 * Many stars as a few paths, one for each colour and brightness. spot() says
 * where one goes ([x, y]); size (across) and light are [from, to], and most
 * stars are near the small, faint end.
 */
function starDust(r, n, spot, size, light, colours = STARLIGHT) {
  const lots = new Map(); // 'colour|how big and bright (0 to 4)' -> path
  for (let i = 0; i < n; i++) {
    const [x, y] = spot();
    const key = `${pick(r, colours)}|${Math.round(r() ** 2.4 * 4)}`;
    lots.set(key, `${lots.get(key) ?? ''}M${fx(x)} ${fx(y)}h.01`); // (a dot: its round ends)
  }
  let h = '';
  for (const [key, d] of lots) {
    const [colour, step] = key.split('|');
    /** As much of a [from, to] as this lot has. */
    const of = ([from, to]) => fx(from + ((to - from) * step) / 4);
    h += `<path d="${d}" style="stroke:${colour};stroke-opacity:${of(light)};stroke-width:${of(size)}"/>`;
  }
  return `<g style="fill:none;stroke-linecap:round">${h}</g>`;
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="campfire ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'radial-gradient(circle, #1f4252, #0a161d)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'fire', name: { en: 'Campfire', es: 'Fogata' }, draw: (s) => fire(s) },
  {
    id: 'lake',
    name: { en: 'Mountain lake', es: 'Lago de montaña' },
    fills: true,
    wide: true,
    draw: (w, h) => mountainLake(w, h),
  },
  { id: 'tent', name: { en: 'Tent', es: 'Tienda de campaña' }, draw: (s) => tent(s) },
  { id: 'dog', name: { en: 'Sleeping dog', es: 'Perro dormido' }, draw: (s) => dog(s) },
  { id: 'owl', name: { en: 'Owl', es: 'Búho' }, fills: true, draw: (w, h) => nightOwl(w, h) },
  {
    id: 'lantern',
    name: { en: 'Lantern and moths', es: 'Farol y polillas' },
    fills: true,
    draw: (w, h) => lantern(w, h),
  },
  { id: 'sky', name: { en: 'Night sky', es: 'Cielo nocturno' }, fills: true, draw: (w, h) => nightSky(w, h) },
  { id: 'guitar', name: { en: 'Guitar', es: 'Guitarra' }, draw: (s) => guitar(s) },
  { id: 'log', name: { en: 'Hot drinks', es: 'Bebidas calientes' }, draw: (s) => log(s) },
  { id: 'canoe', name: { en: 'Canoe', es: 'Canoa' }, draw: (s) => canoe(s) },
];
