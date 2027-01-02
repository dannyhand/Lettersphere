/*! Neon Orange, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A concert drawn in neon: a great record turning in a ring of sound,
// loudspeakers thumping at the sides of the stage, a robot at the decks, and a
// wall of dancing lights along the front. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and neon-orange.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="neon-orange.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, robot } from './neon-orange.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = robot(200); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, robot, record, soundRing, speaker, cone,
// lightsWall, soundWaves, note, beams.
//
// (Where a style has `--dots` in it, that does nothing by itself. It tells js/slim.js, in Lettersphere's
// repo, what it can make smaller for a phone with little memory.)

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(37), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="neon-orange neon-orange-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Neon Orange: a concert of its own: a great record turning in a ring of sound,
 * loudspeakers thumping at the sides of a stage, a robot at the decks, and a
 * wall of dancing lights along the front.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  // (on a phone held upright, the menu's sign comes just where the record's label is)
  const [cx, cy] = [W / 2, wide ? H * 0.34 : Math.max(H * 0.13, (H - 735) / 2 + 101)];
  // (all of it is in sight, and what stands out round it)
  const R = wide ? M * 0.165 : Math.min(M * 0.2, (cy - 4) / 1.33);
  const stage = Math.round(H * (wide ? 0.8 : 0.8)); // (where the stage's floor is)
  const box = wide ? [M * 0.235, H * 0.56] : [M * 0.24, H * 0.3]; // (a loudspeaker's size)
  const sides = [M, -M].map((m) => (m > 0 ? 0 : W - box[0]) + m * (wide ? 0.07 : 0.014));
  let h =
    defs(recordPaint() + meterPaint(H - stage)) +
    el('neon-orange-glow', {
      background: `linear-gradient(#170600, #1e0901 ${fx((stage / H) * 70)}%, #341203 ${fx((stage / H) * 100)}%)`,
    });
  // the back of the stage: a net of small lights, and the warmth round the record
  const gap = M * 0.036;
  let net = '';
  for (let y = gap / 2; y < stage; y += gap)
    for (let x = ((Math.round(y / gap) % 2) * gap) / 2; x < W; x += gap) net += `M${fx(x)} ${fx(y)}h.01`;
  const glow = R * 3.4;
  h += pane(
    W,
    0,
    stage,
    `<path d="${net}" style="fill:none;stroke:${FLAME};stroke-opacity:.2;stroke-width:${fx(gap * 0.16)};stroke-linecap:round"/><circle cx="${fx(cx)}" cy="${fx(cy)}" r="${fx(glow)}" style="fill:url(#neon-orange-warmth)"/>`
  );
  h += '<div class="neon-orange-lasers"></div>'; // (the win's beams go here)
  // the ring of sound, the record in it, and its label turning
  const reach = R * 1.62;
  const most = Math.min(1, ((cy - 4) / R - 1.08) / 0.5); // (how long the bars can be)
  soundBars(r, R, most).forEach((d, i) => {
    // (a lot of them, that beats by itself)
    h += sprite(
      'neon-orange-beat',
      cx - reach,
      cy - reach,
      reach * 2,
      reach * 2,
      `${fx(-reach)} ${fx(-reach)} ${fx(reach * 2)} ${fx(reach * 2)}`,
      `<path d="${d}" style="fill:none;stroke:${i === 1 ? AMBER : i ? '#ff9e2c' : FLAME};stroke-opacity:.8;stroke-width:${fx(R * 0.036)};stroke-linecap:round"/>`,
      { '--d': `${[1.2, 0.9, 1.5][i]}s`, '--delay': `${-i * 0.35}s` }
    );
  });
  const edge = R * 1.1;
  /** A drawing about the record's middle, `size` px from there to each side. */
  const onRecord = (cls, size, inner, vars) =>
    sprite(
      cls,
      cx - size,
      cy - size,
      size * 2,
      size * 2,
      `${fx(-size)} ${fx(-size)} ${fx(size * 2)} ${fx(size * 2)}`,
      inner,
      vars
    );
  h +=
    onRecord('neon-orange-shape', edge, recordDisc(R)) +
    onRecord('neon-orange-spin', R, recordLabel(R), { '--d': '9s' });
  // waves of sound across the stage
  const wave = H * (wide ? 0.655 : 0.562);
  for (const [i, [long, high, colour, secs]] of [
    [M * 0.62, M * 0.035, FLAME, 15],
    [M * 0.44, M * 0.022, AMBER, 11],
  ].entries()) {
    const w = W + long;
    h += sprite(
      'neon-orange-wave',
      i ? -long : 0,
      wave - high * 1.6,
      w,
      high * 3.2,
      `0 0 ${fx(w)} ${fx(high * 3.2)}`,
      tube(soundWave(w, long, high, high * 1.6), colour, 1.2, i ? 0.6 : 0.85),
      { '--dx': `${fx(i ? long : -long)}px`, '--d': `${secs}s` }
    );
  }
  // notes rising from the record
  for (let i = 0; i < 4; i++) {
    const s = M * between(r, 0.05, 0.075);
    const side = i % 2 ? 1 : -1;
    h += sprite(
      'neon-orange-note',
      cx + side * R * between(r, 1.2, 1.9),
      cy + R * between(r, 0.2, 1.2),
      s,
      s,
      '-13 -13 26 26',
      tube(NOTES[i % 3], i % 2 ? AMBER : FLAME, 1.3),
      {
        '--dx': `${fx(side * M * between(r, 0.08, 0.2))}px`,
        '--dy': `${fx(-H * between(r, 0.22, 0.34))}px`,
        '--d': `${fx(between(r, 9, 13))}s`,
        '--delay': `${fx(-i * 3)}s`,
      }
    );
  }

  // on the stage: the robot at its decks, and the loudspeakers
  const k = (M * (wide ? 0.3 : 0.4)) / 150; // (how much bigger than their drawings)
  h += pane(W, stage - 60 * k, stage + 2, put(ROBOT_BODY, cx, stage - 20 * k, k));
  h += sprite(
    'neon-orange-nod',
    cx - 26 * k,
    stage - (20 + 22 + 50) * k,
    52 * k,
    53 * k,
    '-26 -50 52 53',
    ROBOT_HEAD
  );
  h += pane(
    W,
    stage - box[1] - 6,
    stage + 2,
    put(DECKS, cx, stage, k) +
      sides
        .map((x) => `<g transform="translate(${fx(x)} ${fx(stage - box[1])})">${speakerBox(...box, 2)}</g>`)
        .join('')
  );
  for (const [i, x] of sides.entries())
    speakerCones(...box, 2).forEach(([sx, sy, q], j) => {
      h += sprite(
        'neon-orange-thump',
        x + sx - q,
        stage - box[1] + sy - q,
        q * 2,
        q * 2,
        '-52 -52 104 104',
        CONE,
        {
          '--delay': `${fx(-(i * 0.6 + j * 0.3))}s`,
        }
      );
    });
  // the front of the stage: the wall of lights
  const tall = H - stage;
  const n = Math.round(W / (M * (wide ? 0.058 : 0.062)));
  const rows = Math.max(8, Math.round(tall / (M * 0.0195)));
  h += `<div class="neon-orange-meter" style="left:0;top:${stage}px;width:100%;height:${tall}px">${levelMeter(r, W, tall, n, rows)}</div>`;
  layout.neonOrange = { M, wide, R, cx, cy, stage, box, sides, n, rows };
  h += pane(W, stage - 10, stage + 10, tube(`M0 ${stage}H${W}`, FLAME, 1.8));
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The bass drops:
 * beams of light fan out from the stage, the wall of lights leaps to the top,
 * the loudspeakers boom, and notes burst out of the record.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.neon-orange-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 3);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.neon-orange-lasers', '.neon-orange-meter'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'neon-orange-win';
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
 * Win: the bass drops. Beams of light fan out from the stage, the wall of
 * lights leaps to the top, the loudspeakers boom, and notes burst out of the
 * record. In three lots: behind the record, on the wall of lights, and on top.
 */
function drawWin(r, W, H) {
  const { M, wide, R, cx, cy, stage, box, sides, n, rows } = layout.neonOrange;
  // the beams: two fans of them
  let beams = defs(
    [FLAME, AMBER, RED]
      .map(
        (c, i) =>
          `<linearGradient id="neon-orange-ray${i}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${mix(c, '#ffffff', 0.35)}" stop-opacity=".95"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>`
      )
      .join('')
  );
  const rays = ['url(#neon-orange-ray0)', 'url(#neon-orange-ray1)', 'url(#neon-orange-ray2)'];
  const long = stage * 1.08;
  const w = M * 0.05;
  for (const side of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const x = cx + side * (wide ? W * 0.2 : W * 0.34);
      const a = side * (-30 + i * 27);
      beams += sprite(
        'neon-orange-ray',
        x - w / 2,
        stage - long,
        w,
        long,
        '0 0 100 100" preserveAspectRatio="none',
        `<path d="M40 100L0 0H100L60 100Z" style="fill:${rays[(i + (side > 0 ? 1 : 0)) % 3]}"/>`,
        {
          '--a': deg(a - side * 13),
          '--b': deg(a + side * 15),
          '--d': `${fx(0.75 + (i % 3) * 0.25)}s`,
        }
      );
    }
  // the wall of lights: the columns to the top, a few at a time, from the middle outwards
  let wall = '';
  const LOTS = 7;
  for (let i = 0; i < LOTS; i++)
    wall += leapingColumns(
      W,
      H - stage,
      n,
      rows,
      Math.round((n * i) / LOTS),
      Math.round((n * (i + 1)) / LOTS),
      0.25 + Math.abs(i - (LOTS - 1) / 2) * 0.125
    );
  // rings of sound from the record, and from each loudspeaker's cones
  let top = `<div class="neon-orange-drop" style="left:${fx(cx - R * 1.5)}px;top:${fx(cy - R * 1.5)}px;width:${fx(R * 3)}px;height:${fx(R * 3)}px"></div>`;
  for (const [i, x] of sides.entries())
    speakerCones(...box, 2).forEach(([sx, sy, q], j) => {
      top += sprite(
        'neon-orange-boom',
        x + sx - q,
        stage - box[1] + sy - q,
        q * 2,
        q * 2,
        '-50 -50 100 100',
        `<circle r="47" style="fill:none;stroke:${j ? FLAME : AMBER};stroke-width:5"/>`,
        {
          '--t': `${fx(0.25 + ((i + j) % 2) * 0.375)}s`,
        }
      );
    });
  for (let i = 0; i < 4; i++)
    top += sprite(
      'neon-orange-wide',
      cx - R,
      cy - R,
      R * 2,
      R * 2,
      '-50 -50 100 100',
      `<circle r="48.500" style="fill:none;stroke:${i % 2 ? AMBER : FLAME};stroke-width:2.200"/>`,
      {
        '--t': `${fx(0.25 + i * 0.625)}s`,
        '--dots': 4,
      }
    );
  // the notes
  const N = 10;
  for (let i = 0; i < N; i++) {
    const a = (i * 360) / N + between(r, -9, 9);
    const [x, y] = go(cx, cy, a, R * 0.9);
    const [dx, dy] = go(0, 0, a, M * between(r, 0.42, 0.72));
    const s = M * between(r, 0.075, 0.115);
    top += sprite(
      'neon-orange-burst',
      x - s / 2,
      y - s / 2,
      s,
      s,
      '-13 -13 26 26',
      tube(NOTES[i % 3], [AMBER, FLAME, '#fff0c0'][i % 3], 1.5),
      {
        '--dx': `${fx(dx)}px`,
        '--dy': `${fx(dy)}px`,
        '--turn': deg(between(r, -50, 50)),
        '--t': `${fx(0.25 + (i % 3) * 0.75)}s`,
      }
    );
  }
  return [beams, wall, top];
}

// ---------------- one thing at a time ----------------

/** The robot disc jockey at its decks, `size` px across, nodding to the beat. */
export function robot(size) {
  const k = size / 158;
  const [x, y] = [size / 2, size * 0.76];
  return box(
    size,
    size,
    screen(put(ROBOT_BODY, x, y - 20 * k, k)) +
      sprite('neon-orange-nod', x - 26 * k, y - 92 * k, 52 * k, 53 * k, '-26 -50 52 53', ROBOT_HEAD) +
      screen(put(DECKS, x, y, k))
  );
}

/** A record going round, `size` px across. */
export function record(size) {
  const R = size * 0.45;
  /** A drawing about the middle of the record, reaching `far` px from it. */
  const about = (cls, far, inner, vars) =>
    sprite(
      cls,
      size / 2 - far,
      size / 2 - far,
      far * 2,
      far * 2,
      `${fx(-far)} ${fx(-far)} ${fx(far * 2)} ${fx(far * 2)}`,
      inner,
      vars
    );
  return box(
    size,
    size,
    defs(recordPaint()) +
      about('neon-orange-shape', size / 2, recordDisc(R)) +
      about('neon-orange-spin', R, recordLabel(R), { '--d': '9s' })
  );
}

/** The record in its ring of sound, `size` px across. */
export function soundRing(size) {
  const R = size * 0.3;
  const half = size / 2;
  /** A drawing about the middle. */
  const about = (cls, inner, vars) =>
    sprite(cls, 0, 0, size, size, `${fx(-half)} ${fx(-half)} ${fx(size)} ${fx(size)}`, inner, vars);
  return box(
    size,
    size,
    defs(recordPaint()) +
      soundBars(seeded(8), R)
        .map((d, i) =>
          about(
            'neon-orange-beat',
            `<path d="${d}" style="fill:none;stroke:${[FLAME, AMBER, '#ff9e2c'][i]};stroke-opacity:.8;stroke-width:${fx(R * 0.036)};stroke-linecap:round"/>`,
            {
              '--d': `${[1.2, 0.9, 1.5][i]}s`,
              '--delay': `${-i * 0.35}s`,
            }
          )
        )
        .join('') +
      about('neon-orange-shape', recordDisc(R)) +
      about('neon-orange-spin', recordLabel(R), { '--d': '9s' })
  );
}

/** A loudspeaker, `size` px tall, thumping on the beat. */
export function speaker(size) {
  const [w, h] = [size * 0.42, size * 0.94];
  const [x, y] = [(size - w) / 2, size * 0.03];
  return box(
    size,
    size,
    defs(recordPaint()) +
      screen(`<g transform="translate(${fx(x)} ${fx(y)})">${speakerBox(w, h, 2)}</g>`) +
      speakerCones(w, h, 2)
        .map(([sx, sy, q], i) =>
          sprite('neon-orange-thump', x + sx - q, y + sy - q, q * 2, q * 2, '-52 -52 104 104', CONE, {
            '--delay': `${-i * 0.3}s`,
          })
        )
        .join('')
  );
}

/** One cone of a loudspeaker, `size` px across, with rings of sound coming off it. */
export function cone(size) {
  const q = size * 0.27;
  return box(
    size,
    size,
    defs(recordPaint()) +
      [0, 1]
        .map((i) =>
          sprite(
            'neon-orange-ripple',
            size / 2 - q,
            size / 2 - q,
            q * 2,
            q * 2,
            '-50 -50 100 100',
            `<circle r="48" style="fill:none;stroke:${i ? FLAME : AMBER};stroke-width:2.500"/>`,
            {
              '--delay': `${-i * 1.2}s`,
            }
          )
        )
        .join('') +
      sprite('neon-orange-thump', size / 2 - q, size / 2 - q, q * 2, q * 2, '-52 -52 104 104', CONE, {
        '--delay': '0s',
      })
  );
}

/** The wall of dancing lights, filling a box of `w` x `h` px. */
export function lightsWall(w, h) {
  const size = Math.max(14, Math.min(w, h) * 0.1);
  const n = Math.max(4, Math.round(w / size));
  const rows = Math.max(6, Math.round(h / (size * 0.36)));
  return box(
    w,
    h,
    defs(meterPaint(h)) +
      `<div class="neon-orange-meter" style="inset:0">${levelMeter(seeded(5), w, h, n, rows)}</div>`,
    'neon-orange-cut'
  );
}

/** Waves of sound, going both ways, filling a box of `w` x `h` px. */
export function soundWaves(w, h) {
  const m = Math.min(w, h * 1.6);
  let out = '';
  for (const [i, [long, high, colour, o, secs]] of [
    [m * 1.1, m * 0.13, FLAME, 0.9, 9],
    [m * 0.74, m * 0.085, AMBER, 0.8, 6],
    [m * 0.5, m * 0.055, RED, 0.7, 4],
  ].entries()) {
    const wide = w + long;
    out += sprite(
      'neon-orange-wave',
      i % 2 ? -long : 0,
      h / 2 - high * 1.6,
      wide,
      high * 3.2,
      `0 0 ${fx(wide)} ${fx(high * 3.2)}`,
      tube(soundWave(wide, long, high, high * 1.6), colour, Math.max(1.2, m * 0.007), o),
      {
        '--dx': `${fx(i % 2 ? long : -long)}px`,
        '--d': `${secs}s`,
      }
    );
  }
  return box(
    w,
    h,
    el('neon-orange-glow', { background: 'radial-gradient(ellipse at 50% 50%, #3a1403, #170600)' }) + out,
    'neon-orange-cut'
  );
}

/** A note of music, `size` px across, bobbing. kind: 0, 1 or 2. */
export const note = (size, kind = 0, colour = AMBER) =>
  box(
    size,
    size,
    sprite(
      'neon-orange-float',
      size * 0.1,
      size * 0.1,
      size * 0.8,
      size * 0.8,
      '-13 -13 26 26',
      tube(NOTES[kind], colour, 1.4),
      {
        '--dx': '0px',
        '--dy': `${fx(-size * 0.05)}px`,
        '--d': `${1.2 + kind * 0.3}s`,
        '--delay': '0s',
      }
    )
  );

/** Beams of light swinging to and fro over a stage, filling a box of `w` x `h` px. */
export function beams(w, h) {
  const long = Math.hypot(w, h) * 0.95;
  const wide = Math.min(w, h) * 0.12;
  let out = defs(
    [FLAME, AMBER, RED]
      .map(
        (c, i) =>
          `<linearGradient id="neon-orange-ray${i}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${mix(c, '#ffffff', 0.35)}" stop-opacity=".95"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>`
      )
      .join('')
  );
  const rays = ['url(#neon-orange-ray0)', 'url(#neon-orange-ray1)', 'url(#neon-orange-ray2)'];
  for (const side of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const a = side * (-40 + i * 24);
      out += sprite(
        'neon-orange-ray',
        w * (0.5 + side * 0.24) - wide / 2,
        h * 0.96 - long,
        wide,
        long,
        '0 0 100 100" preserveAspectRatio="none',
        `<path d="M40 100L0 0H100L60 100Z" style="fill:${rays[(i + (side > 0 ? 1 : 0)) % 3]}"/>`,
        {
          '--a': deg(a - side * 12),
          '--b': deg(a + side * 14),
          '--d': `${2.2 + (i % 3) * 0.7}s`,
        }
      );
    }
  return box(
    w,
    h,
    el('neon-orange-glow', { background: 'linear-gradient(#170600, #3a1403)' }) +
      out +
      screen(
        `<path d="M0 ${fx(h * 0.96)}H${fx(w)}V${fx(h)}H0Z" style="fill:#170600"/>${tube(`M0 ${fx(h * 0.96)}H${fx(w)}`, FLAME, 1.6)}`
      ),
    'neon-orange-cut'
  );
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

/** A neon tube that follows the line `d`: the light in it, nearly white, and its glow in `colour`. w: how thick it is; o: how bright (0 to 1). */
function tube(d, colour, w, o = 1) {
  return [
    [colour, 0.09, w * 8],
    [colour, 0.2, w * 4.2],
    [colour, 0.55, w * 2],
    [mix(colour, '#ffffff', 0.62), 1, w],
  ]
    .map(
      ([c, a, k]) =>
        `<path d="${d}" style="fill:none;stroke:${c};stroke-opacity:${fx(a * o)};stroke-width:${fx(k)};stroke-linecap:round;stroke-linejoin:round"/>`
    )
    .join('');
}

/** A still picture right across a place W wide, from the height `top` down to `bottom` (px). */
const pane = (W, top, bottom, inner) =>
  `<svg style="position:absolute;left:0;top:${fx(top)}px;width:${fx(W)}px;height:${fx(bottom - top)}px" viewBox="0 ${fx(top)} ${fx(W)} ${fx(bottom - top)}">${inner}</svg>`;

/** The pictures on the city's neon signs, each about (0, 0) and 20 across, as lines. */
const SIGNS = {
  fish: 'M-9 0Q-3-7 4 0Q-3 7-9 0ZM4 0L9-4.500Q7.500 0 9 4.500ZM-5-1V-.9M-1.500-3Q.8 0-1.500 3',
  bowl: 'M-9-1H9Q8 7 3 7.500H-3Q-8 7-9-1ZM-4-4Q-5.500-6-4-8M0-4Q-1.500-6 0-8M4-4Q2.500-6 4-8',
  cup: 'M-7-3H5V2Q5 8-1 8Q-7 8-7 2ZM5-1Q10-1.500 9 2Q8.500 4.500 4.500 4.500M-3-5.500Q-4.500-7.500-3-9.500M1-5.500Q-.5-7.500 1-9.500',
  umbrella:
    'M-9 0Q-8-8 0-8.500Q8-8 9 0Q6-2.500 4.500 0Q2-2.500 0 0Q-2-2.500-4.500 0Q-6-2.500-9 0ZM0 0V6.500Q0 9-2 9Q-4 9-4 7',
  star: 'M0-9L2.600-3L9-2.700L4 1.500L5.700 8L0 4.300L-5.700 8L-4 1.500L-9-2.700L-2.600-3Z',
  bolt: 'M2-9L-6 1.500H-.5L-2 9L6-2H.5Z',
  moon: 'M3-8.500A8.700 8.700 0 1 0 8.500 4A7 7 0 0 1 3-8.500Z',
  note: 'M-3 6V-7L6-8.500V4M-3 6a2.700 2.300 0 1 1-5.400 0a2.700 2.300 0 1 1 5.400 0M6 4a2.700 2.300 0 1 1-5.400 0a2.700 2.300 0 1 1 5.400 0M-3-3.500L6-5',
};

const FLAME = '#ff7a18';

const AMBER = '#ffd23f';

const RED = '#ff3b1f';

/**
 * A record about (0, 0), R its radius: the parts that keep still (its grooves,
 * and the light lying across them), and, in recordLabel, the ones that turn.
 * (Its page needs recordPaint.)
 */
function recordDisc(R) {
  let grooves = '';
  for (let k = 0.42; k < 0.97; k += 0.045) grooves += ring(0, 0, R * k);
  /** A wedge of light across the grooves, `a` degrees round, and `wide` degrees to each side of that. */
  const shine = (a, wide) =>
    `M${go(0, 0, a - wide, R * 0.4)
      .map(fx)
      .join(' ')}L${go(0, 0, a - wide, R * 0.97)
      .map(fx)
      .join(' ')}A${fx(R * 0.97)} ${fx(R * 0.97)} 0 0 1 ${go(0, 0, a + wide, R * 0.97)
      .map(fx)
      .join(' ')}L${go(0, 0, a + wide, R * 0.4)
      .map(fx)
      .join(' ')}Z`;
  return `<circle r="${fx(R)}" style="fill:#0d0300"/><path d="${shine(38, 13)}${shine(218, 13)}" style="fill:url(#neon-orange-shine)"/><path d="${shine(30, 4)}${shine(210, 4)}" style="fill:${AMBER};fill-opacity:.16"/><path d="${grooves}" style="fill:none;stroke:${FLAME};stroke-opacity:.2;stroke-width:.8"/>${tube(ring(0, 0, R), FLAME, Math.max(1.2, R * 0.014), 0.95)}`;
}

/** The record's label, which turns: the game's own sign (three letters joined by a swipe), and a few marks on the grooves that show it's going round. */
const recordLabel = (R) =>
  `<circle r="${fx(R * 0.36)}" style="fill:${FLAME}"/><circle r="${fx(R * 0.36)}" style="fill:none;stroke:${AMBER};stroke-width:${fx(R * 0.02)}"/>` +
  `<path d="M${fx(-R * 0.17)} ${fx(R * 0.13)}H${fx(R * 0.17)}L${fx(R * 0.02)} ${fx(-R * 0.17)}" style="fill:none;stroke:#4a1500;stroke-width:${fx(R * 0.045)};stroke-linejoin:round"/><path d="${ring(-R * 0.17, R * 0.13, R * 0.07)}${ring(R * 0.17, R * 0.13, R * 0.07)}${ring(R * 0.02, -R * 0.17, R * 0.07)}" style="fill:#fff0e2"/><circle r="${fx(R * 0.03)}" style="fill:#170600"/>` +
  `<path d="${[20, 150, 265]
    .map(
      (a, i) =>
        `M${go(0, 0, a, R * (0.55 + i * 0.13))
          .map(fx)
          .join(' ')}A${fx(R * (0.55 + i * 0.13))} ${fx(R * (0.55 + i * 0.13))} 0 0 1 ${go(
          0,
          0,
          a + 42,
          R * (0.55 + i * 0.13)
        )
          .map(fx)
          .join(' ')}`
    )
    .join('')}" style="fill:none;stroke:${AMBER};stroke-opacity:.4;stroke-width:1"/>`;

/** The bars of sound that stand out all round the record, in 3 lots that beat in turn: each is an SVG path about (0, 0). R: the record's radius, most: how long they get (1: about half of R). */
function soundBars(r, R, most = 1) {
  const N = 72;
  const lots = ['', '', ''];
  for (let i = 0; i < N; i++) {
    const a = (i * 360) / N;
    // (they start under the record's edge, so there's never a gap when they grow; the same on both sides)
    const long = most * R * (0.16 + 0.24 * Math.abs(Math.sin(i * 0.52) * Math.cos(i * 0.21)) + 0.08 * r());
    lots[(i * 5) % 3] += `M${go(0, 0, a, R * 0.92)
      .map(fx)
      .join(' ')}L${go(0, 0, a, R * 1.06 + long)
      .map(fx)
      .join(' ')}`;
  }
  return lots;
}

/** A loudspeaker's box, w wide and h high from (0, 0): its edges in light, a small speaker for the high notes and `cones` big ones, whose middles speakerCones gives. */
function speakerBox(w, h, cones) {
  const spots = speakerCones(w, h, cones);
  const tr = Math.min(w * 0.14, h * 0.07);
  const [tx, ty] = [w / 2, h * 0.1];
  let screws = '';
  for (const [x, y, q] of spots)
    for (let a = 45; a < 360; a += 90) screws += ring(...go(x, y, a, q * 1.16), w * 0.012);
  const box = `M4 0H${fx(w - 4)}Q${fx(w)} 0 ${fx(w)} 4V${fx(h)}H0V4Q0 0 4 0Z`;
  return (
    `<path d="${box}" style="fill:#1f0a02"/><path d="M${fx(w * 0.06)} ${fx(w * 0.06)}H${fx(w * 0.94)}V${fx(h - w * 0.06)}H${fx(w * 0.06)}Z" style="fill:#120500;stroke:${FLAME};stroke-opacity:.35;stroke-width:1"/>` +
    `<path d="${ring(tx, ty, tr)}" style="fill:#2a0e02;stroke:${AMBER};stroke-opacity:.8;stroke-width:1.200"/><path d="${ring(tx, ty, tr * 0.45)}" style="fill:${AMBER};fill-opacity:.7"/>` +
    spots.map(([x, y, q]) => `<path d="${ring(x, y, q * 1.08)}" style="fill:#2a0e02"/>`).join('') +
    `<path d="${screws}" style="fill:${AMBER};fill-opacity:.55"/>${tube(box, FLAME, 1.2, 0.85)}`
  );
}

/** Where a loudspeaker's big cones are: [x, y, radius] each. */
function speakerCones(w, h, cones) {
  const each = (h * 0.8) / cones;
  const q = Math.min(w * 0.36, each * 0.42);
  return Array.from({ length: cones }, (_, i) => [w / 2, h * 0.185 + each * (i + 0.5), q]);
}

/** A loudspeaker's cone, about (0, 0) and 100 across: the part that moves in and out. (Its page needs recordPaint.) */
const CONE =
  '<circle r="49" style="fill:url(#neon-orange-cone)"/><path d="M-40 0A40 40 0 1 1 40 0A40 40 0 1 1-40 0M-31 0A31 31 0 1 1 31 0A31 31 0 1 1-31 0" style="fill:none;stroke:#ff7a18;stroke-opacity:.35;stroke-width:1.200"/><circle r="17" style="fill:#3f1806;stroke:#ffd23f;stroke-opacity:.7;stroke-width:1.400"/><path d="M-10-7Q-5-13 4-12" style="fill:none;stroke:#ffd23f;stroke-opacity:.75;stroke-width:2;stroke-linecap:round"/>' +
  tube('M-49 0A49 49 0 1 1 49 0A49 49 0 1 1-49 0', FLAME, 1.4, 0.9);

/** What the record and the loudspeakers are painted with. */
const recordPaint = () =>
  rad('neon-orange-shine', [
    [0.35, FLAME, 0.05],
    [0.75, FLAME, 0.34],
    [1, FLAME, 0.1],
  ]) +
  rad('neon-orange-cone', [
    [0, '#5a2408'],
    [0.5, '#381304'],
    [0.86, '#1d0802'],
    [1, '#4a1b05'],
  ]) +
  rad('neon-orange-warmth', [
    [0, FLAME, 0.34],
    [0.45, FLAME, 0.1],
    [1, FLAME, 0],
  ]);

/** A robot disc jockey with headphones on, from the waist up: its middle at (0, 0) at the bottom, 60 across and 66 high. (The head is ROBOT_HEAD, which nods.) */
const ROBOT_BODY =
  '<path d="M-22 0V-14Q-22-24-12-24H12Q22-24 22-14V0Z" style="fill:#2a0e02;stroke:#ff7a18;stroke-width:1.200"/><path d="M-10-17H10V-8H-10Z" style="fill:#120500;stroke:#ffd23f;stroke-opacity:.7;stroke-width:.8"/><path d="M-7-11v-3M-3.500-11v-4.500M0-11v-2M3.500-11v-4M7-11v-3" style="fill:none;stroke:#ffd23f;stroke-width:1.500"/>' +
  '<path d="M-21-17Q-33-14-31 0M21-17Q33-14 31 0" style="fill:none;stroke:#ff7a18;stroke-width:3.400;stroke-linecap:round"/><path d="M-21-17Q-33-14-31 0M21-17Q33-14 31 0" style="fill:none;stroke:#2a0e02;stroke-width:1.400;stroke-linecap:round"/>';

/** The robot's head, about the bottom of its neck, 40 across. */
const ROBOT_HEAD =
  '<path d="M-3.500 2V-7H3.500V2Z" style="fill:#7a320c"/><path d="M-3.500-4.500H3.500M-3.500-1.500H3.500" style="fill:none;stroke:#ffd23f;stroke-opacity:.6;stroke-width:.8"/><path d="M-14-7Q-17-7-17-10V-28Q-17-33-12-33H12Q17-33 17-28V-10Q17-7 14-7Z" style="fill:#2a0e02"/>' +
  '<path d="M-13-13V-25Q-13-28-10-28H10Q13-28 13-25V-13Q13-11 11-11H-11Q-13-11-13-13Z" style="fill:#0d0300"/>' +
  tube('M-14-7Q-17-7-17-10V-28Q-17-33-12-33H12Q17-33 17-28V-10Q17-7 14-7Z', FLAME, 0.9, 0.9) +
  // (closed eyes, a smile: it's enjoying the music)
  '<path d="M-9-20Q-6.500-24-4-20M4-20Q6.500-24 9-20M-4-15.500Q0-12.500 4-15.500" style="fill:none;stroke:#ffd23f;stroke-width:1.600;stroke-linecap:round"/>' +
  // the headphones, and the aerial
  '<path d="M-18-22Q-19-39 0-39Q19-39 18-22" style="fill:none;stroke:#ffd23f;stroke-width:2.200"/><path d="M-22-27H-17V-14H-22Q-24-14-24-16V-25Q-24-27-22-27ZM22-27H17V-14H22Q24-14 24-16V-25Q24-27 22-27Z" style="fill:#ff7a18"/><path d="M0-39V-45" style="fill:none;stroke:#ff7a18;stroke-width:1.200"/><circle cy="-47" r="2.200" style="fill:#ffd23f"/>';

/** The robot's desk: about (0, 0), its foot's middle, 150 across and 30 high, with a turntable at each end. */
const DECKS =
  '<path d="M-75-22H75L70 0H-70Z" style="fill:#1f0a02"/><path d="M-60-19H60L57-3H-57Z" style="fill:none;stroke:#ff7a18;stroke-opacity:.35;stroke-width:.8"/>' +
  '<path d="M-24-15v8M-16-15v8M-8-15v8M0-15v8M8-15v8M16-15v8M24-15v8" style="fill:none;stroke:#5a2408;stroke-width:1.200"/><path d="M-26-10h4M-18-13h4M-10-9h4M-2-12h4M6-10h4M14-13h4M22-9h4" style="fill:none;stroke:#ffd23f;stroke-width:2"/>' +
  '<ellipse cx="-50" cy="-25" rx="19" ry="4.600" style="fill:#0d0300;stroke:#ffd23f;stroke-width:1"/><ellipse cx="50" cy="-25" rx="19" ry="4.600" style="fill:#0d0300;stroke:#ffd23f;stroke-width:1"/><ellipse cx="-50" cy="-25" rx="6" ry="1.500" style="fill:#ff7a18"/><ellipse cx="50" cy="-25" rx="6" ry="1.500" style="fill:#ff7a18"/>' +
  tube('M-75-22H75L70 0H-70Z', FLAME, 1, 0.9);

/** Notes of music, each about (0, 0) and 20 across, as lines. */
const NOTES = [
  SIGNS.note,
  'M1 6V-8Q3-3 7-2.500Q8.500 0 6 3M1 6a3 2.500 0 1 1-6 0a3 2.500 0 1 1 6 0',
  'M-1 6V-8H5M-1 6a3 2.500 0 1 1-6 0a3 2.500 0 1 1 6 0',
];

/** A wave of sound as a line, `long` px from one crest to the next and `high` px each way, along y = `mid`, from 0 to `w`. */
function soundWave(w, long, high, mid) {
  let d = `M0 ${fx(mid)}`;
  // (every other hump the other way up; two sizes of hump, so it isn't too even)
  for (let i = 0, x = 0; x < w; i++, x += long / 4) {
    const k = i % 4 < 2 ? 1 : 0.55;
    d += `Q${fx(x + long / 8)} ${fx(mid + (i % 2 ? 1 : -1) * high * 2 * k)} ${fx(x + long / 4)} ${fx(mid)}`;
  }
  return d;
}

/**
 * The lights of a level meter, w x h px: `n` columns of small lights, red low
 * down and yellow at the top. Each column has a cover that hides the lights
 * above its level, and goes up and down by whole lights. rows: how many lights
 * high it is.
 */
function levelMeter(r, w, h, n, rows) {
  const across = w / n;
  const step = h / rows;
  /** Lights from row a (0 is the top one) up to row b, in every column from c0 to c1. */
  const lights = (a, b, c0, c1) => {
    let d = '';
    for (let j = a; j < b; j++)
      for (let i = c0; i < c1; i++)
        d += `M${fx((i - c0 + 0.14) * across)} ${fx((j - a) * step + step * 0.2)}h${fx(across * 0.72)}v${fx(step * 0.6)}h${fx(-across * 0.72)}Z`;
    return d;
  };
  let covers = '';
  for (let i = 0; i < n; i++) {
    // (how high each stands: a curve with a few hills, a little different each time)
    const t = i / (n - 1);
    const at = 0.3 + 0.2 * Math.sin(t * 9.4 + 0.6) + 0.12 * Math.sin(t * 23) + between(r, -0.05, 0.08);
    const level = Math.max(3, Math.round(rows * at));
    covers += el(
      'neon-orange-cover',
      {
        left: `${fx(i * across)}px`,
        top: `${fx(-level * step)}px`,
        width: `${fx(across + 0.5)}px`,
        height: `${fx(h)}px`,
        '--p': `${fx(step)}px`,
        animation: `neon-orange-level${1 + (i % 4)} ${fx(between(r, 3.2, 5.4))}s step-end ${fx(-r() * 5)}s infinite`,
      },
      `<svg width="100%" height="100%"><path d="${lights(0, rows, 0, 1)}" style="fill:#2c1004"/><path d="${lights(rows - 1, rows, 0, 1).replace(/M([\d.]+) [\d.]+/, (_, x) => `M${x} ${fx(h - step * 0.8)}`)}" style="fill:#fff0c0"/></svg>`
    );
  }
  return `<svg style="position:absolute;inset:0;width:100%;height:100%"><path d="${lights(0, rows, 0, n)}" style="fill:url(#neon-orange-meter)"/></svg>${covers}`;
}

/** Columns c0 to c1 of a level meter w x h px (n columns, `rows` lights high), all their lights lit, that leap to the top t seconds from now and fall back. (Its page needs meterPaint.) */
function leapingColumns(w, h, n, rows, c0, c1, t) {
  const [across, step] = [w / n, h / rows];
  let d = '';
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < c1 - c0; i++)
      d += `M${fx((i + 0.14) * across)} ${fx(j * step + step * 0.2)}h${fx(across * 0.72)}v${fx(step * 0.6)}h${fx(-across * 0.72)}Z`;
  return el(
    'neon-orange-leap',
    {
      left: `${fx(c0 * across)}px`,
      top: 0,
      width: `${fx((c1 - c0) * across + 0.5)}px`,
      height: `${fx(h)}px`,
      '--t': `${fx(t)}s`,
    },
    `<svg width="100%" height="100%"><path d="${d}" style="fill:url(#neon-orange-meter)"/></svg>`
  );
}

/** What a level meter h px high is painted with. */
const meterPaint = (h) =>
  `<linearGradient id="neon-orange-meter" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${fx(h)}"><stop offset="0" stop-color="#fff07a"/><stop offset=".35" stop-color="${AMBER}"/><stop offset=".68" stop-color="${FLAME}"/><stop offset="1" stop-color="${RED}"/></linearGradient>`;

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
 * A <div> of a scene, as HTML (neon-orange.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'neon-orange-full') =>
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
const ring = (x, y, q) =>
  `M${fx(x - q)} ${fx(y)}a${fx(q)} ${fx(q)} 0 1 1 ${fx(q * 2)} 0a${fx(q)} ${fx(q)} 0 1 1 ${fx(-q * 2)} 0`;
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
const go = (x, y, a, d) => [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="neon-orange ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'radial-gradient(circle at 50% 40%, #3a1403, #170600)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'robot', name: { en: 'Robot at the decks', es: 'Robot en los platos' }, draw: (s) => robot(s) },
  { id: 'record', name: { en: 'Record', es: 'Disco de vinilo' }, draw: (s) => record(s) },
  {
    id: 'lights-wall',
    name: { en: 'Wall of lights', es: 'Muro de luces' },
    fills: true,
    wide: true,
    draw: (w, h) => lightsWall(w, h),
  },
  { id: 'speaker', name: { en: 'Loudspeaker', es: 'Altavoz' }, draw: (s) => speaker(s) },
  { id: 'sound-ring', name: { en: 'Ring of sound', es: 'Anillo de sonido' }, draw: (s) => soundRing(s) },
  {
    id: 'sound-waves',
    name: { en: 'Sound waves', es: 'Ondas de sonido' },
    fills: true,
    wide: true,
    draw: (w, h) => soundWaves(w, h),
  },
  { id: 'two-notes', name: { en: 'Joined notes', es: 'Notas unidas' }, draw: (s) => note(s) },
  { id: 'cone', name: { en: 'Speaker cone', es: 'Cono de altavoz' }, draw: (s) => cone(s) },
  {
    id: 'beams',
    name: { en: 'Beams of light', es: 'Rayos de luz' },
    fills: true,
    wide: true,
    draw: (w, h) => beams(w, h),
  },
  { id: 'note', name: { en: 'Music note', es: 'Nota musical' }, draw: (s) => note(s, 1, FLAME) },
  { id: 'square-note', name: { en: 'Square note', es: 'Nota cuadrada' }, draw: (s) => note(s, 2) },
];
