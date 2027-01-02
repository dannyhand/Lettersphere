/*! Volcano, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A volcanic island at dusk: lava runs down to the sea from the lake of it in
// the crater, ash climbs away on the wind with lightning in it, and palms and a
// marine iguana keep watch from the near shore. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and volcano.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="volcano.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, smokingVolcano } from './volcano.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = smokingVolcano(240); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, smokingVolcano, palm, iguanaOnRock, lava,
// ashPlume, lavaFountain, sailingBoat, fireOnTheSea, splash, obsidian.
//
// (Where a style has `--dots` in it, that does nothing by itself. It tells js/slim.js, in Lettersphere's
// repo, what it can make smaller for a phone with little memory.)

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(87), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="volcano volcano-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Volcano: an island volcano at dusk: lava running down to the sea from the
 * lake of it in the crater, ash climbing away on the wind with lightning in
 * it, a boat out on the water, and palms and an iguana on the near shore.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const sea = H * (wide ? 0.68 : 0.7); // the waterline
  const cone = Math.min(M * 0.66, sea * 0.6); // how high the mountain stands
  const peak = [wide ? W * 0.44 : W * 0.5, sea - cone]; // the middle of the crater
  const half = Math.max(M * 0.64, cone * 1.16); // half the mountain's width at the water
  const cw = M * 0.1; // half the crater's width
  const { crater, front: near, middles, feet } = mountain(r, peak, sea, half, M);
  layout.volcano = { crater: peak, sea, middles, cone };

  // ---- the sky ----
  /** A height in px as a percentage of the screen's, for the gradient. */
  const pct = (y) => fx((y / H) * 100);
  let h = el('volcano-glow', {
    // (the last of the sunset, low behind the island)
    background: `linear-gradient(#1b1c40, #2f2a56 ${pct(sea * 0.45)}%, #5a3a6a ${pct(sea * 0.76)}%, #a65464 ${pct(sea * 0.93)}%, #dd865c ${pct(sea)}%, #1b1838 ${pct(sea + H * 0.01)}%)`,
  });
  // a few early stars
  for (let i = 0; i < 9; i++) {
    const s = between(r, 0.35, 0.7);
    h += el('volcano-shape volcano-twinkle', {
      left: `${fx(between(r, 3, 97))}%`,
      top: `${fx(between(r, 2, (sea / H) * 42))}%`,
      width: `${fx(s)}cqmin`,
      height: `${fx(s)}cqmin`,
      'border-radius': '50%',
      background: '#f3ecff',
      '--d': `${fx(between(r, 2.6, 5))}s`,
      '--delay': `${fx(-r() * 5)}s`,
    });
  }
  // long thin clouds, lit from below, and the islands far off
  {
    let art = '';
    for (const [x, y, w, o] of [
      [0.08, 0.8, 0.5, 0.34],
      [0.94, 0.72, 0.6, 0.3],
      [0.8, 0.86, 0.42, 0.42],
      [0.22, 0.9, 0.34, 0.4],
      [0.98, 0.94, 0.4, 0.45],
      [0.02, 0.62, 0.42, 0.18],
    ]) {
      const [cx, cy, c] = [W * x, sea * y, M * w * (wide ? 1.15 : 1)];
      art += `<path d="M${fx(cx - c / 2)} ${fx(cy)}Q${fx(cx - c * 0.12)} ${fx(cy - c * 0.06)} ${fx(cx + c / 2)} ${fx(cy)}Q${fx(cx + c * 0.06)} ${fx(cy + c * 0.032)} ${fx(cx - c / 2)} ${fx(cy)}Z" style="fill:#e0807a;fill-opacity:${o}"/>`;
    }
    for (const [x, w] of [
      [0.03, 0.42],
      [0.93, 0.5],
      [0.74, 0.3],
    ]) {
      const [cx, c] = [W * x, M * w];
      const pts = [[cx - c / 2, sea + 1]];
      for (let i = 1; i < 6; i++)
        pts.push([
          cx - c / 2 + (c * i) / 6,
          sea - c * 0.17 * Math.sin((Math.PI * i) / 6) * between(r, 0.6, 1.2),
        ]);
      art += `<path d="${lumps([...pts, [cx + c / 2, sea + 1]])}Z" style="fill:#4d3862"/>`;
    }
    h += screen(art);
  }
  // the crater's light on the sky above it
  h += el('volcano-craterglow', {
    left: `${fx(peak[0] - M * 0.42)}px`,
    top: `${fx(peak[1] - M * 0.4)}px`,
    width: `${fx(M * 0.84)}px`,
    height: `${fx(M * 0.68)}px`,
  });
  // ash climbing out of it, and lightning in the ash now and then
  const lift = Math.min(peak[1] + M * 0.12, M * 0.95);
  h += ashCloud(r, ...peak, lift, M * 0.55);
  for (let i = 0; i < 2; i++) {
    const w = M * 0.15;
    const [x, y] = [peak[0] + lift * (0.08 + i * 0.2), peak[1] - lift * (0.34 + i * 0.22)];
    h += sprite('volcano-bolt', x - w / 2, y, w, w * 1.8, '-10 0 40 36', bolt(r), {
      '--d': `${i ? 11 : 7.5}s`,
      '--delay': `${i ? -3 : -1}s`,
    });
  }
  h += '<div class="volcano-full volcano-behind"></div>'; // (the win's flash and lightning go here)

  h += stays(screen(crater)); // (its far wall)
  h += '<div class="volcano-full volcano-inside"></div>'; // (the win's fountain goes here: up out of the crater)

  // ---- the mountain, and the sea ----
  let art =
    near +
    '<defs>' +
    lin('volcano-sea', [
      [0, '#5a3d68'],
      [0.3, '#372c5a'],
      [1, '#1a1737'],
    ]) +
    lin('volcano-dark', [
      [0, '#15112c', 0.6],
      [1, '#15112c', 0],
    ]) +
    '</defs>';
  art += `<rect y="${fx(sea)}" width="${fx(W)}" height="${fx(H - sea)}" style="fill:url(#volcano-sea)"/>`;
  // the mountain's dark shape on it, and the fire's light under the crater and each stream
  {
    const deep = Math.min(H - sea, cone * 0.8);
    art += `<path d="M${fx(peak[0] - half)} ${fx(sea)}C${fx(peak[0] - half * 0.5)} ${fx(sea + deep * 0.3)} ${fx(peak[0] - cw * 2)} ${fx(sea + deep * 0.7)} ${fx(peak[0] - cw)} ${fx(sea + deep)}H${fx(peak[0] + cw)}C${fx(peak[0] + cw * 2)} ${fx(sea + deep * 0.7)} ${fx(peak[0] + half * 0.5)} ${fx(sea + deep * 0.3)} ${fx(peak[0] + half)} ${fx(sea)}Z" style="fill:url(#volcano-dark)"/>`;
    let glow = '';
    let heart = '';
    let waves = '';
    feet.forEach((x, si) => {
      const n = si > 2 ? 7 : 13;
      for (let i = 0; i < n; i++) {
        const t = ((i + 0.4) / n) ** 1.2 * (si > 2 ? 0.5 : 1);
        const w = M * (0.035 + t * 0.12) * between(r, 0.6, 1.1);
        const at = [x + between(r, -0.35, 0.35) * w, sea + (H - sea) * (0.015 + t * 0.72)];
        glow += ripple(...at, w);
        if (i % 2 === 0) heart += ripple(...at, w * 0.45);
      }
    });
    for (let i = 0; i < Math.round(W / 16); i++) {
      const t = Math.pow(r(), 1.3);
      waves += ripple(r() * W, sea + (H - sea) * (0.03 + t * 0.9), M * (0.04 + t * 0.14));
    }
    art +=
      `<path d="${waves}" style="fill:#a58fd0;fill-opacity:.2"/>` +
      `<path d="${glow}" style="fill:#ff7a3d;fill-opacity:.72"/><path d="${heart}" style="fill:#ffcf6b;fill-opacity:.8"/>`;
    // the edge of the water
    let foam = '';
    for (let x = peak[0] - half * 1.06; x < peak[0] + half * 1.06; x += M * between(r, 0.05, 0.09))
      foam += ripple(x, sea + M * 0.003, M * between(r, 0.03, 0.07));
    art += `<path d="${foam}" style="fill:#e7d3ea;fill-opacity:.5"/>`;
  }
  h += stays(screen(art));

  // the lava moving down the streams
  {
    const x0 = Math.max(0, Math.min(...feet) - M * 0.1);
    h += flowing([x0, peak[1], Math.min(W, Math.max(...feet) + M * 0.1) - x0, cone], middles, M);
  }
  // sparks out of the crater, and now and then a lump of lava lobbed clear
  for (let i = 0; i < 7; i++) {
    const s = M * between(r, 0.006, 0.012);
    h += el('volcano-spark', {
      left: `${fx(peak[0] + between(r, -1, 1) * cw * 0.6)}px`,
      top: `${fx(peak[1])}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      background: pick(r, ['#ffd27a', '#ffb347', '#ff7a3d']),
      '--mx': `${fx(M * between(r, -0.06, 0.06))}px`,
      '--dx': `${fx(M * between(r, -0.1, 0.14))}px`,
      '--dy': `${fx(-M * between(r, 0.12, 0.3))}px`,
      '--d': `${fx(between(r, 2.2, 4))}s`,
      '--delay': `${fx(-r() * 4)}s`,
    });
  }
  for (let i = 0; i < 4; i++) {
    const s = M * between(r, 0.014, 0.022);
    const dir = i % 2 ? 1 : -1;
    h += el('volcano-bomb', {
      left: `${fx(peak[0] - s / 2)}px`,
      top: `${fx(peak[1] - s / 2)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--dx': `${fx(dir * M * between(r, 0.12, 0.3))}px`,
      '--up': `${fx(-M * between(r, 0.14, 0.26))}px`,
      '--down': `${fx(cone * between(r, 0.25, 0.5))}px`,
      '--d': `${fx(between(r, 5, 8))}s`,
      '--delay': `${fx(-i * 1.9)}s`,
    });
  }
  // steam where each stream meets the sea
  feet.slice(0, 3).forEach((x, si) => {
    for (let i = 0; i < 2; i++) {
      const s = M * between(r, 0.12, 0.15);
      h += sprite('volcano-steam', x - s / 2, sea - s * 0.55, s, s, '-52 -52 104 104', STEAM, {
        '--dx': `${fx(M * between(r, 0.05, 0.1))}px`,
        '--dy': `${fx(-M * between(r, 0.1, 0.16))}px`,
        '--r1': deg(between(r, -50, 50)),
        '--d': '8s',
        '--delay': `${fx(-(i * 4 + si * 1.4))}s`,
        '--rest': fx(0.2 + i * 0.3),
      });
    }
  });
  // glints of fire on the water
  feet.slice(0, 3).forEach((x) => {
    for (let i = 0; i < 2; i++) {
      const s = between(r, 1.2, 2);
      h += el('volcano-shape volcano-twinkle', {
        left: `${fx(x + between(r, -1, 1) * M * 0.08)}px`,
        top: `${fx(sea + (H - sea) * between(r, 0.08, 0.6))}px`,
        width: `${fx(s)}cqmin`,
        height: `${fx(s * 0.3)}cqmin`,
        'border-radius': '50%',
        background: '#ffe9b8',
        '--d': `${fx(between(r, 2.2, 4.5))}s`,
        '--delay': `${fx(-r() * 4)}s`,
      });
    }
  });
  // a boat with its lamp lit, making for somewhere safer: far enough out to pass above the iguana's back
  const s = M * (wide ? 0.24 : 0.28); // (the iguana, below)
  {
    const bw = M * 0.11;
    h += el(
      'volcano-swim',
      {
        top: `${fx(Math.min(sea + (H - sea) * 0.3, H - M * 0.12 - s * 0.46) - bw * 0.62)}px`,
        width: `${fx(bw)}px`,
        height: `${fx(bw * 0.75)}px`,
        '--w': `${fx(bw)}px`,
        '--d': '110s',
        '--delay': '-70s',
        '--rs': 0.7,
      },
      BOAT
    );
  }

  // ---- the near shore ----
  const [left] = rocks(r, -M * 0.06, W * (wide ? 0.25 : 0.42), H, M * 0.13);
  const seat = 3; // (the corner of the rock that the iguana sits on)
  const [right, tops] = rocks(r, W * (wide ? 0.72 : 0.58), W + M * 0.06, H, M * 0.12, seat);
  const palms = [
    palmTree(r, W * (wide ? 0.05 : 0.06), H - M * 0.07, 1, M * (wide ? 0.5 : 0.46), 4.5, 0),
    palmTree(r, W * (wide ? 0.13 : 0.22), H - M * 0.06, 0.6, M * (wide ? 0.32 : 0.27), 5.5, 1.3),
    palmTree(r, W * (wide ? 0.95 : 0.98), H - M * 0.07, -1, M * (wide ? 0.46 : 0.4), 6.5, 2.6),
  ];
  // (the trunks come up from behind the rocks, which hide their feet)
  h +=
    screen(palms.map(([trunk]) => trunk).join('') + left + right) + palms.map(([, crown]) => crown).join('');
  // the iguana on the right-hand rocks, the middle of its feet on that corner
  const [x, y] = tops[seat];
  h += iguana(x - s * 0.5, y - s * 0.487, s);
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. It erupts: a
 * fountain of lava up out of the crater, the sky lit behind the mountain, the
 * streams running bright, and lumps of lava splashing into the sea.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.volcano-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 3);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.volcano-behind', '.volcano-inside'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'volcano-win';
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
 * Win: it erupts: a fountain of lava up out of the crater, the sky behind the
 * mountain lit by it and cracked with lightning, the streams running bright,
 * and lumps of lava flung out to splash into the sea.
 */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const { crater, sea, middles, cone } = layout.volcano;
  const [x, y] = crater;
  // behind the mountain: the flash, and lightning in the ash
  let behind = el('volcano-erupt', {
    left: `${fx(x - M * 0.62)}px`,
    top: `${fx(y - M * 0.66)}px`,
    width: `${fx(M * 1.24)}px`,
    height: `${fx(M * 1.14)}px`,
  });
  for (let i = 0; i < 4; i++) {
    const w = M * 0.24;
    const side = i % 2 ? 1 : -1;
    behind += sprite(
      'volcano-bolt volcano-strike',
      x + side * M * between(r, 0.14, 0.34) - w / 2,
      Math.max(-w * 0.3, y - M * between(r, 0.42, 0.72)),
      w,
      w * 1.8,
      '-10 0 40 36',
      bolt(r),
      { '--t': `${fx(0.4 + i * 0.7 + r() * 0.2)}s` }
    );
  }
  // up out of the crater: the fountain, and the sprays off it: each is one piece, thrown up, then falling
  const fh = Math.min(M * 0.56, y * 1.15);
  let inside = sprite('volcano-gush', x - fh * 0.5, y + M * 0.03 - fh, fh, fh, '-52 -104 104 104', GUSH, {
    '--dots': 2,
  });
  let h = '';
  for (let i = 0; i < 7; i++) {
    const bits = [];
    const reach = M * between(r, 0.28, 0.5);
    for (let k = 0; k < 15; k++) {
      const a = between(r, -0.85, 0.85);
      const d = reach * between(r, 0.25, 1);
      bits.push([
        Math.sin(a) * d,
        -Math.cos(a) * d,
        M * between(r, 0.014, 0.032),
        dot(pick(r, ['#fff3c4', '#ffd75e']), pick(r, ['255, 120, 50', '255, 160, 70', '255, 90, 40'])),
      ]);
    }
    const spray = cluster('volcano-fountain', x, y, bits, {
      '--fall': `${fx(M * between(r, 0.14, 0.3))}px`,
      '--d': `${fx(between(r, 1.7, 2.4))}s`,
      '--t': `${fx(0.1 + i * 0.36 + r() * 0.12)}s`,
    });
    // (some fall behind the mountain, some in front of it)
    if (i % 2) inside += spray;
    else h += spray;
  }
  // the streams run bright, and their light spreads on the sea
  h +=
    sprite(
      'volcano-surge',
      0,
      y,
      W,
      cone,
      `0 ${fx(y)} ${fx(W)} ${fx(cone)}`,
      `<path d="${middles}" style="fill:none;stroke:#ffb347;stroke-opacity:.5;stroke-width:${fx(M * 0.04)};stroke-linecap:round;stroke-linejoin:round"/><path d="${middles}" style="fill:none;stroke:#fff3c4;stroke-width:${fx(M * 0.014)};stroke-linecap:round;stroke-linejoin:round"/>`
    ) + el('volcano-sealight', { top: `${fx(sea)}px`, height: `${fx((H - sea) * 0.9)}px` });
  // lumps of lava flung out over the water, a splash where each comes down
  for (let i = 0; i < 7; i++) {
    const s = M * between(r, 0.028, 0.044);
    const t = 0.25 + i * 0.33;
    const to = [W * (0.1 + 0.8 * ((i * 0.381 + 0.12) % 1)), sea + (H - sea) * between(r, 0.08, 0.5)];
    h += el('volcano-hurl', {
      left: `${fx(x - s / 2)}px`,
      top: `${fx(y - s / 2)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--mx': `${fx((to[0] - x) * 0.45)}px`,
      '--dx': `${fx(to[0] - x)}px`,
      '--up': `${fx(-M * between(r, 0.2, 0.36))}px`,
      '--dy': `${fx(to[1] - y)}px`,
      '--t': `${fx(t)}s`,
    });
    const w = M * (0.1 + 0.1 * ((to[1] - sea) / (H - sea)));
    h += sprite('volcano-splash', to[0] - w / 2, to[1] - w * 0.48, w, w * 0.6, '-50 -48 100 60', SPLASH, {
      '--t': `${fx(t + 1.25)}s`,
    });
  }
  return [behind, inside, h];
}

// ---------------- one thing at a time ----------------

/** A small volcano, `size` px across, smoking, its lava running. */
export function smokingVolcano(size) {
  const r = seeded(87);
  const M = size * 0.72;
  const peak = [size * 0.46, size * 0.47];
  const sea = size * 0.93;
  const { crater, front, middles } = mountain(r, peak, sea, size * 0.44, M);
  let waves = '';
  for (let i = 0; i < 16; i++)
    waves += ripple(
      size * between(r, 0.1, 0.84),
      sea + size * between(r, 0.004, 0.045),
      size * between(r, 0.06, 0.2)
    );
  return box(
    size,
    size,
    el('volcano-craterglow', { left: '16%', top: '18%', width: '60%', height: '54%' }) +
      ashCloud(r, ...peak, size * 0.44, size * 0.34) +
      screen(`${crater}${front}<path d="${waves}" style="fill:#a58fd0;fill-opacity:.55"/>`) +
      flowing([0, peak[1], size, sea - peak[1]], middles, M)
  );
}

/** A palm on a rock, `size` px tall, stirring in the wind. */
export function palm(size) {
  const r = seeded(4);
  const [trunk, crown] = palmTree(r, size * 0.32, size * 0.92, 1, size * 0.66, 5, 0);
  return box(
    size,
    size,
    screen(
      rocks(r, size * 0.08, size * 0.62, size * 0.94, size * 0.1)[0] +
        trunk +
        lapping(size * 0.35, size * 0.95, size * 0.72)
    ) + crown
  );
}

/** A marine iguana on its rock, `size` px across, nodding now and then. */
export function iguanaOnRock(size) {
  const [art] = rocks(seeded(7), size * 0.03, size * 0.97, size * 0.86, size * 0.2);
  return box(
    size,
    size,
    screen(art + lapping(size * 0.5, size * 0.87, size)) + iguana(size * 0.1, size * 0.29, size * 0.8)
  );
}

/** Lava with its crust cooling and cracking, filling a box of `w` x `h` px. */
export function lava(w, h) {
  const r = seeded(12);
  const m = Math.min(w, h);
  const g = m * 0.17; // (from the middle of a slab of crust to its corners)
  const nudge = {};
  /** A corner of the slabs, moved a little off its place: the same for each slab that meets there. */
  const corner = (x, y) =>
    (nudge[`${Math.round(x / 3)},${Math.round(y / 3)}`] ??= [
      x + between(r, -0.26, 0.26) * g,
      y + between(r, -0.26, 0.26) * g,
    ]);
  let side = '';
  let top = '';
  let edge = '';
  let marks = '';
  for (let row = -1; row * g * 1.5 < h + g * 2; row++)
    for (let col = -1; col * g * Math.sqrt(3) < w + g * 2; col++) {
      const cx = (col + (row % 2 ? 0.5 : 0)) * g * Math.sqrt(3);
      const cy = row * g * 1.5;
      const pts = [30, 90, 150, 210, 270, 330].map((a) =>
        corner(cx + Math.cos((a * Math.PI) / 180) * g, cy + Math.sin((a * Math.PI) / 180) * g)
      );
      /** The slab, `k` of its size, moved up by `up`. */
      const slab = (k, up) => pts.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k - up * g]);
      const k = between(r, 0.8, 0.9);
      side += `M${corners(slab(k, 0))}Z`;
      const lid = slab(k * 0.96, 0.05);
      top += `M${corners(lid)}Z`;
      edge += `M${corners([lid[3], lid[4], lid[5]])}`;
      const [mx, my] = [cx + between(r, -0.3, 0.3) * g, cy + between(r, -0.3, 0.3) * g];
      marks += `M${fx(mx)} ${fx(my)}l${fx(g * between(r, 0.1, 0.24))} ${fx(g * between(r, -0.12, 0.12))}l${fx(g * between(r, 0.02, 0.14))} ${fx(g * between(r, 0.08, 0.2))}`;
    }
  let heat = '';
  for (let i = 0; i < 5; i++) {
    const s = m * between(r, 0.5, 0.85);
    heat += el('volcano-heat', {
      left: `${fx(w * ((i * 0.618 + 0.1) % 1) - s / 2)}px`,
      top: `${fx(h * between(r, 0.1, 0.9) - s / 2)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--d': `${fx(between(r, 2.6, 4.4))}s`,
      '--delay': `${fx(-r() * 5)}s`,
    });
  }
  return box(
    w,
    h,
    heat +
      screen(
        `<path d="${side}" style="fill:#7c2a24;stroke:#c8401f;stroke-width:${fx(m * 0.006)};stroke-linejoin:round"/><path d="${top}" style="fill:#2b1b30;stroke:#2b1b30;stroke-width:${fx(m * 0.012)};stroke-linejoin:round"/><path d="${edge}" style="fill:none;stroke:#4d3350;stroke-width:${fx(m * 0.008)};stroke-linejoin:round;stroke-linecap:round"/><path d="${marks}" style="fill:none;stroke:#1b1022;stroke-width:${fx(m * 0.007)};stroke-linecap:round;stroke-linejoin:round"/>`
      ),
    'volcano-cut volcano-molten'
  );
}

/** Ash climbing over a box of `w` x `h` px, with lightning in it. */
export function ashPlume(w, h) {
  const r = seeded(3);
  const m = Math.min(w, h);
  let bolts = '';
  for (let i = 0; i < 3; i++) {
    const s = m * 0.34;
    bolts += sprite(
      'volcano-bolt',
      w * (0.4 + i * 0.16) - s / 2,
      h * (0.42 - i * 0.12),
      s,
      s * 1.8,
      '-10 0 40 36',
      bolt(r),
      {
        '--d': `${5 + i * 1.7}s`,
        '--delay': `${-1.5 * i}s`,
      }
    );
  }
  return box(
    w,
    h,
    el('volcano-craterglow', {
      left: `${fx(w * 0.36 - m * 0.7)}px`,
      top: `${fx(h - m * 0.6)}px`,
      width: `${fx(m * 1.4)}px`,
      height: `${fx(m * 1.2)}px`,
    }) +
      ashCloud(r, w * 0.36, h * 1.04, h * 1.05, Math.min(w, h * 1.1) * 0.8) +
      bolts,
    'volcano-cut volcano-dusk'
  );
}

/** A fountain of lava, `size` px tall, playing. */
export function lavaFountain(size) {
  const r = seeded(21);
  let sprays = '';
  for (let i = 0; i < 3; i++) {
    const bits = [];
    for (let k = 0; k < 13; k++) {
      const a = between(r, -0.75, 0.75);
      const d = size * 0.66 * between(r, 0.3, 1);
      bits.push([
        Math.sin(a) * d,
        -Math.cos(a) * d,
        size * between(r, 0.018, 0.04),
        dot(pick(r, ['#fff3c4', '#ffd75e']), pick(r, ['255, 120, 50', '255, 160, 70'])),
      ]);
    }
    sprays += cluster('volcano-fountain volcano-again', size / 2, size * 0.86, bits, {
      '--fall': `${fx(size * 0.3)}px`,
      '--d': '2.4s',
      '--t': `${fx(i * 0.8)}s`,
    });
  }
  return box(
    size,
    size,
    el('volcano-craterglow', { left: '6%', top: '2%', width: '88%', height: '88%' }) +
      sprite('volcano-play', size * 0.18, size * 0.17, size * 0.64, size * 0.74, '-52 -104 104 104', GUSH) +
      sprays +
      '<svg class="volcano-whole" viewBox="0 0 100 100"><path d="M14 100L24 92L33 90L39 84L44 87.6L50 85.6L56 87.6L62 83.6L68 90L78 92L87 100Z" style="fill:#2b1f3c"/><path d="M39 84L44 87.6L50 85.6L56 87.6L62 83.6" style="fill:none;stroke:#ff9a4d;stroke-width:1.4;stroke-linejoin:round;stroke-linecap:round"/><path d="M33 90L39 84L41 100H28ZM56 87.6L62 83.6L68 90L66 100H57Z" style="fill:#3c2b4e"/></svg>'
  );
}

/** A little sailing boat with its lamp lit, `size` px across, rocking on the water. */
export const sailingBoat = (size) =>
  box(
    size,
    size,
    `<div class="volcano-rock">${BOAT}</div>` +
      `<svg class="volcano-whole" viewBox="0 0 100 100"><path d="${ripple(50, 82, 84) + ripple(36, 88, 44) + ripple(70, 90, 40)}" style="fill:#a58fd0;fill-opacity:.6"/><path d="${ripple(82, 85, 15) + ripple(81, 90, 11) + ripple(83, 94, 8)}" style="fill:#ffcf6b"/></svg>`
  );

/** The sea at dusk with firelight on it, filling a box of `w` x `h` px. */
export function fireOnTheSea(w, h) {
  const r = seeded(9);
  const m = Math.min(w, h);
  let waves = '';
  for (let i = 0; i < Math.round(26 + (34 * w) / m); i++) {
    const t = r() ** 1.3;
    waves += ripple(r() * w, h * (0.02 + t * 0.96), m * (0.08 + t * 0.34));
  }
  let shine = '';
  for (let set = 0; set < 2; set++) {
    let d = '';
    let heart = '';
    [0.2, 0.52, 0.83].forEach((x) => {
      for (let i = 0; i < 13; i++) {
        const t = ((i + 0.3 + set * 0.5) / 13) ** 1.2;
        const rw = m * (0.06 + t * 0.26) * between(r, 0.6, 1.1);
        const at = [w * x + between(r, -0.4, 0.4) * rw, h * (0.02 + t * 0.94)];
        d += ripple(...at, rw);
        heart += ripple(...at, rw * 0.45);
      }
    });
    shine += `<svg class="volcano-whole volcano-shimmer" style="--delay:${set ? -1.3 : 0}s" viewBox="0 0 ${fx(w)} ${fx(h)}"><path d="${d}" style="fill:#ff7a3d;fill-opacity:.8"/><path d="${heart}" style="fill:#ffcf6b;fill-opacity:.85"/></svg>`;
  }
  return box(
    w,
    h,
    screen(`<path d="${waves}" style="fill:#a58fd0;fill-opacity:.24"/>`) + shine,
    'volcano-cut volcano-dusk'
  );
}

/** A lump of lava hitting the water, `size` px across, again and again. */
export const splash = (size) =>
  box(
    size,
    size,
    el('volcano-falling', { left: '43%', top: '8%', width: '14%', height: '14%' }) +
      sprite(
        'volcano-splash volcano-again',
        size * 0.08,
        size * 0.33,
        size * 0.84,
        size * 0.504,
        '-50 -48 100 60',
        SPLASH,
        { '--t': '0s' }
      )
  );

/** A lump of obsidian, the black glass that lava can set into, `size` px across. */
export const obsidian = (size) =>
  box(
    size,
    size,
    '<svg class="volcano-whole" viewBox="0 0 100 100"><ellipse cx="51" cy="82" rx="38" ry="5" style="fill:#120f24;fill-opacity:.4"/>' +
      '<path d="M12 66L20 38L38 18L60 13L80 28L90 54L84 76L62 84L30 82Z" style="fill:#1d1730"/>' +
      '<path d="M20 38L38 18L45 40L30 56Z" style="fill:#5a4c86"/><path d="M38 18L60 13L58 34L45 40Z" style="fill:#8474b4"/><path d="M60 13L80 28L70 46L58 34Z" style="fill:#443868"/><path d="M80 28L90 54L74 62L70 46Z" style="fill:#2b2346"/><path d="M45 40L58 34L70 46L62 62L44 60Z" style="fill:#33295280"/><path d="M12 66L20 38L30 56L26 70Z" style="fill:#352a56"/><path d="M30 56L45 40L44 60L36 72L26 70Z" style="fill:#271f40"/><path d="M62 62L70 46L74 62L84 76L62 84L56 74Z" style="fill:#3d325f"/><path d="M36 72L44 60L62 62L56 74L62 84L30 82Z" style="fill:#4d4076"/>' +
      '<path d="M42 21.6L56.6 17.6L55.6 31L46.6 35Z" style="fill:#c6baf0;fill-opacity:.75"/><path d="M24 40L37 25.6L41 38.6L31.4 49.6Z" style="fill:#a093d6;fill-opacity:.35"/><path d="M12 66L20 38L38 18L60 13" style="fill:none;stroke:#c6baf0;stroke-opacity:.6;stroke-width:1.2;stroke-linejoin:round"/></svg>' +
      el(
        'volcano-twinkle volcano-glint',
        { '--d': '3.6s', '--delay': '0s' },
        '<svg viewBox="-10 -10 20 20"><path d="M0 -10C1 -2.5 2.5 -1 10 0C2.5 1 1 2.5 0 10C-1 2.5 -2.5 1 -10 0C-2.5 -1 -1 -2.5 0 -10Z" style="fill:#fff"/></svg>'
      )
  );

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

/** A fork of lightning in a box 40 wide (from -10) and 36 tall: it jags from side to side on its way down, with one branch off it; a thin bright line over a wider glow. */
function bolt(r) {
  let d = 'M10 0';
  let x = 10;
  for (let k = 1; k <= 9; k++) {
    x += (k % 2 ? 1 : -1) * between(r, 3, 8) + between(r, -1.5, 1.5);
    d += `L${fx(x)} ${k * 4}`;
    if (k === 4) {
      const side = r() < 0.5 ? 1 : -1;
      d += `l${fx(side * between(r, 4, 7))} ${fx(between(r, 3, 5))}l${fx(side * between(r, 1, 4))} ${fx(between(r, 4, 6))}M${fx(x)} ${k * 4}`;
    }
  }
  return (
    `<path d="${d}" style="fill:none;stroke:#c9a8ff;stroke-opacity:.45;stroke-width:2.6;stroke-linejoin:round;stroke-linecap:round"/>` +
    `<path d="${d}" style="fill:none;stroke:#f4e9ff;stroke-width:.9;stroke-linejoin:round;stroke-linecap:round"/>`
  );
}

/**
 * A billow of smoke, in a box from -50 to 50: round heaps, lighter towards the
 * top. heaps: [x, y, how big] each; colours: [the light on their undersides,
 * the smoke, its lighter side, the lightest].
 */
function billow(heaps, [under, body, light, top]) {
  /** Every heap in one colour, `k` of its size and moved by dx, dy of that. */
  const all = (colour, k, dx, dy) =>
    `<path d="${heaps.map(([x, y, R]) => oval(x + dx * R, y + dy * R, R * k, R * k)).join('')}" style="fill:${colour}"/>`;
  return (
    all(under, 1, 0, 0) +
    all(body, 0.98, 0, -0.07) +
    all(light, 0.7, -0.16, -0.3) +
    all(top, 0.34, -0.3, -0.56)
  );
}

// ash, the lava's light just touching it from below
const ASH = billow(
  // prettier-ignore
  [[0, 4, 30], [-25, 9, 19], [25, 7, 20], [-14, -15, 21], [15, -17, 20], [0, -27, 14], [-33, -4, 12], [34, -7, 12], [-10, 21, 17], [14, 21, 17]],
  ['#7d4558', '#3c3155', '#4a3e66', '#5b4d79']
);

// steam off the sea
const STEAM = billow(
  // prettier-ignore
  [[0, 10, 27], [-25, 16, 18], [25, 14, 19], [-10, -12, 20], [14, -9, 17]],
  ['#b98291', '#9a87b2', '#b3a2c8', '#cdbfdb']
);

/** Ash climbing out of a crater at (x, y) and away on the wind, `lift` px up: billows about `size` px across, one after another. */
function ashCloud(r, x, y, lift, size) {
  const N = Math.max(9, Math.round((lift / size) * 5.3)); // (enough of them to leave no gaps)
  const secs = N * 3;
  let h = '';
  for (let i = 0; i < N; i++) {
    const s = size * between(r, 0.92, 1.1);
    h += sprite('volcano-ash', x - s / 2, y - s / 2, s, s, '-52 -52 104 104', ASH, {
      '--dx': `${fx(lift * between(r, 0.5, 0.62))}px`,
      '--dy': `${fx(-lift * between(r, 0.84, 0.98))}px`,
      '--r0': deg(between(r, -40, 40)),
      '--r1': deg(between(r, 10, 60)),
      '--d': `${secs}s`,
      '--delay': `${fx((-i * secs) / N)}s`,
      '--rest': fx((i + 0.5) / N),
      '--dots': 1.3,
    });
  }
  return h;
}

/** Points as a path's corners. */
const corners = (pts) => pts.map(([x, y]) => `${fx(x)} ${fx(y)}`).join('L');

/**
 * The mountain: the middle of its crater at `peak` ([x, y]), its foot at the
 * height `sea`, `half` px out from there to each side; M: what the smaller
 * things on it are measured by. Gives back { crater: its far wall, with the
 * lava lying in it, front: the rest, which hides the bottom of that, middles: a
 * path down the middle of every stream of lava, feet: where each meets the sea
 * (x) }.
 */
function mountain(r, peak, sea, half, M) {
  const cone = sea - peak[1]; // how high it stands
  const cw = M * 0.1; // half the crater's width
  /** A point on the face of the mountain, `u` of the way down it from the rim (1: the sea); lean: -1 its left edge, 1 its right. */
  const on = (lean, u) => {
    const v = 1 - u;
    const out = v * v * v * cw + 3 * v * v * u * cw * 2.2 + 3 * v * u * u * half * 0.5 + u * u * u * half;
    return [peak[0] + lean * out, peak[1] + cone * (3 * v * v * u * 0.3 + 3 * v * u * u * 0.8 + u * u * u)];
  };

  // The lava: streams wandering down from the notches in the crater's lip, each
  // [where it starts (a lean, and how far down), where it meets the sea, how
  // wide]; the last splits off the first. Kept as the points down its middle.
  const streams = [
    [-0.52, 0, -0.42, 1],
    [0.07, 0, 0.16, 0.9],
    [0.6, 0, 0.55, 1],
    [-0.47, 0.6, -0.6, 0.6],
  ].map(([l0, u0, l1, size], si) => {
    const pts = [];
    const n = u0 ? 4 : 8;
    for (let i = 0; i <= n; i++) {
      const u = u0 + ((1 - u0) * i) / n;
      const [x, y] = on(l0 + (l1 - l0) * (i / n), u);
      pts.push([x + (i ? between(r, -0.026, 0.026) * M * (0.4 + u) : 0), i ? y : y + M * 0.016]);
    }
    return { pts, size, si };
  });
  // (the last starts where the first is, so there's no gap between them)
  streams[3].pts[0] = [...streams[0].pts[5]];
  const middles = streams.map((s) => lumps(s.pts)).join('');
  const feet = streams.map((s) => s.pts[s.pts.length - 1][0]);

  // the crater: its far wall, lit by the lava lying in it
  /** Points across the crater, each [a lean, how far below the rim]. */
  const across = (list) => list.map(([x, y]) => [peak[0] + x * cw, peak[1] + y * M]);
  // prettier-ignore
  const far = across([[-1, 0], [-0.7, -0.017], [-0.42, -0.021], [-0.2, -0.031], [0.12, -0.027], [0.36, -0.035], [0.66, -0.02], [1, -0.006]]);
  // (three notches in its near lip, where the streams run out)
  // prettier-ignore
  const lip = across([[-1, 0], [-0.86, 0.013], [-0.66, 0.018], [-0.59, 0.034], [-0.46, 0.035], [-0.4, 0.019], [-0.1, 0.016], [-0.01, 0.037], [0.14, 0.037], [0.21, 0.018], [0.46, 0.014], [0.54, 0.034], [0.66, 0.033], [0.75, 0.012], [0.9, 0.009], [1, -0.006]]);
  const crater =
    `<defs>${lin('volcano-wall', [
      [0, '#4a2a45'],
      [0.55, '#a8483f'],
      [1, '#ff9a4d'],
    ])}</defs>` +
    `<path d="M${corners(far)}L${corners([...lip].reverse())}Z" style="fill:url(#volcano-wall)"/>` +
    `<path d="${oval(peak[0], peak[1] + M * 0.024, cw * 0.9, M * 0.022)}" style="fill:#ffb347"/><path d="${oval(peak[0] - cw * 0.06, peak[1] + M * 0.022, cw * 0.62, M * 0.012)}" style="fill:#ffe08a"/>`;

  // its near side
  let art =
    '<defs>' +
    lin('volcano-cone', [
      [0, '#4a3658'],
      [0.5, '#33284c'],
      [1, '#231d3e'],
    ]) +
    rad(
      'volcano-lit',
      [
        [0, '#ff7a3d', 0.55],
        [1, '#ff7a3d', 0],
      ],
      0.5,
      0,
      0.42
    ) +
    '</defs>';
  /** The mountain's side, from the rim down to the sea (dir: -1 the left, 1 the right). */
  const down = (dir) =>
    `C${fx(peak[0] + dir * cw * 2.2)} ${fx(peak[1] + cone * 0.3)} ${fx(peak[0] + dir * half * 0.5)} ${fx(sea - cone * 0.2)} ${fx(peak[0] + dir * half)} ${fx(sea)}`;
  const body = `M${corners(lip)}${down(1)}H${fx(peak[0] - half)}C${fx(peak[0] - half * 0.5)} ${fx(sea - cone * 0.2)} ${fx(peak[0] - cw * 2.2)} ${fx(peak[1] + cone * 0.3)} ${fx(peak[0] - cw)} ${fx(peak[1])}Z`;
  art += `<path d="${body}" style="fill:url(#volcano-cone)"/>`;
  // spurs and gullies running down it: each a long wedge with a broken edge,
  // the dark ones in shadow, the light ones catching the sunset on their right
  {
    let dark = '';
    let light = '';
    /**
     * The outline of one of those: its left side runs down at `lean` (see `on`), from `u0` to `u1`
     * of the way down, and it's `w` wide at its foot.
     */
    const wedge = (lean, u0, u1, w) => {
      const a = [];
      const b = [];
      for (let i = 0; i <= 6; i++) {
        const t = i / 6;
        const u = u0 + (u1 - u0) * t;
        const jag = i && i < 6 ? (i % 2 ? 0.34 : -0.16) * w : 0;
        a.push(on(lean + jag * t, u));
        b.push(on(lean + w * t + jag * between(r, 0.4, 1) * t, u));
      }
      return `M${corners([...a, ...b.reverse()])}Z`;
    };
    for (const [lean, u0, u1, w] of [
      [-0.98, 0.02, 1, 0.2],
      [-0.78, 0.05, 1, 0.12],
      [-0.3, 0.04, 1, 0.13],
      [-0.1, 0.12, 0.82, 0.1],
      [0.3, 0.03, 1, 0.11],
      [0.42, 0.3, 0.9, 0.06],
      [0.76, 0.05, 1, 0.09],
    ])
      dark += wedge(lean, u0, u1, w);
    for (const [lean, u0, u1, w] of [
      [-0.16, 0.05, 1, 0.07],
      [-0.64, 0.25, 0.95, 0.05],
      [0.42, 0.06, 1, 0.05],
      [0.86, 0.08, 1, 0.08],
    ])
      light += wedge(lean, u0, u1, w);
    art += `<path d="${dark}" style="fill:#171230;fill-opacity:.5"/><path d="${light}" style="fill:#7a4d68;fill-opacity:.34"/>`;
  }
  art += `<path d="${body}" style="fill:url(#volcano-lit)"/><path d="M${corners(lip)}" style="fill:none;stroke:#ff9a4d;stroke-opacity:.8;stroke-width:${fx(M * 0.0045)};stroke-linejoin:round"/>`;
  // the streams: their light on the slopes, the lava, wider as it goes down, and its bright heart
  {
    /** A stream as a shape, `k` of its width. */
    const ribbon = ({ pts, size }, k) => {
      const l = [];
      const rr = [];
      pts.forEach(([x, y], i) => {
        const w = M * size * (0.0078 + 0.0097 * (i / (pts.length - 1))) * (i % 2 ? 1.12 : 0.92) * k;
        l.push([x - w, y]);
        rr.push([x + w, y]);
      });
      return `${lumps(l)}L${lumps(rr.reverse()).slice(1)}Z`;
    };
    /** All the streams, `k` of their width. */
    const all = (k) => streams.map((s) => ribbon(s, k)).join('');
    art +=
      [0.11, 0.085, 0.062, 0.042, 0.03]
        .map(
          (w) =>
            `<path d="${middles}" style="fill:none;stroke:#ff5a2a;stroke-opacity:.09;stroke-width:${fx(M * w)};stroke-linecap:round;stroke-linejoin:round"/>`
        )
        .join('') +
      `<path d="${all(1)}" style="fill:#f2542d"/><path d="${all(0.66)}" style="fill:#ff8a3d"/><path d="${all(0.3)}" style="fill:#ffcf6b"/>`;
  }
  // jungle along the foot, open where the lava comes through
  {
    let trees = '';
    const step = M * 0.022;
    for (let x = peak[0] - half * 1.02; x < peak[0] + half * 1.02; x += step * between(r, 0.6, 1.1)) {
      if (feet.some((f) => Math.abs(x - f) < M * 0.03)) continue;
      const R = step * between(r, 0.5, 1.05);
      trees += oval(x, sea - R * between(r, 0.1, 0.7), R, R * 0.8);
    }
    art += `<path d="${trees}" style="fill:#191430"/>`;
  }
  return { crater, front: art, middles, feet };
}

/** A long low ripple on the sea about (x, y), `w` across. */
const ripple = (x, y, w) => {
  const k = w * 0.055;
  return `M${fx(x - w / 2)} ${fx(y)}Q${fx(x)} ${fx(y - k)} ${fx(x + w / 2)} ${fx(y)}Q${fx(x)} ${fx(y + k)} ${fx(x - w / 2)} ${fx(y)}Z`;
};

/** The lava moving, in the box [x, y, w, h]: bright patches along the path `d`, in three sets lit one after another. */
function flowing([x, y, w, h], d, M) {
  let out = '';
  for (let set = 0; set < 3; set++)
    out += sprite(
      'volcano-flow',
      x,
      y,
      w,
      h,
      `${fx(x)} ${fx(y)} ${fx(w)} ${fx(h)}`,
      `<path d="${d}" style="fill:none;stroke:#fff0ba;stroke-width:${fx(M * 0.0065)};stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:${fx(M * 0.03)} ${fx(M * 0.075)};stroke-dashoffset:${fx(-set * M * 0.035)}"/>`,
      { '--delay': `${fx(set * 0.8 - 2.4)}s` }
    );
  return out;
}

// A marine iguana on a rock, looking left at the volcano, in a box 140 x 70
// (its feet near the bottom edge); its head is a piece of its own, which nods
// about (43, 42).
const IGUANA =
  // the tail, its tip curling up, and the bands across it
  '<path d="M88 42C106 42 116 50 124 58C130 64 135 61 136 53C142 62 137 71 126 70C114 69 106 61 88 61Z" style="fill:#4a3a60"/><path d="M103 47L99 60M111 51.4L106 64M119 57L114.6 67" style="stroke:#2f2445;stroke-width:3"/>' +
  '<path d="M38 36C48 27 68 26 82 32C94 37 100 46 97 56C92 65 60 67 45 62C35 58 31 46 38 36Z" style="fill:#54436c"/><path d="M41 54C54 61 80 61 95 53C94 65 60 67 45 62C42.6 60.6 41.4 57.6 41 54Z" style="fill:#7a5c7c"/>' +
  // the crest down its back and along the tail, and the fire's light on it
  '<path d="M37 37L41 21L46 30L50.6 17L55.6 27L61 16L65 26L71 18L74 28.4L80 22.4L82 32L88 28L89 37L96 34.6L96 43L102 41L103 46.6L109.6 45L110 51L116 50.4L116.6 56L90 46L60 34Z" style="fill:#7d3f56"/><path d="M41 21L46 30L50.6 17L55.6 27L61 16L65 26L71 18L74 28.4L80 22.4L82 32L88 28L89 37" style="fill:none;stroke:#ff9a5c;stroke-width:1.5;stroke-linejoin:round;stroke-linecap:round"/>' +
  // its legs, the claws spread
  '<path d="M73 48C82 41 95 46 94 58C93.6 61 92 63 90 64.4L99 69H79C74 64 69 54 73 48Z" style="fill:#66527e"/><path d="M81 69L84 65.4M87.6 69L88.6 65.6M94 69L92 65.8" style="stroke:#2f2445;stroke-width:1.5;stroke-linecap:round"/><path d="M45 46C54 42 61 49 58 57L55 63L62 69H41L47 62.6C41 57 40 50 45 46Z" style="fill:#66527e"/><path d="M45 69L48 65.4M51 69L51.8 65.6M57 69L55 65.8" style="stroke:#2f2445;stroke-width:1.5;stroke-linecap:round"/>';

const IGUANA_HEAD =
  '<path d="M27 23L26 11L32 18.6L35 7L39.4 18L44 9.6L46 24L51 20L50 34L40 36Z" style="fill:#7d3f56"/><path d="M26 11L32 18.6L35 7L39.4 18L44 9.6L46 24L51 20" style="fill:none;stroke:#ff9a5c;stroke-width:1.5;stroke-linejoin:round;stroke-linecap:round"/>' +
  // (its throat hangs a little below the jaw)
  '<path d="M47 33C52 45 46 54 38 53C35 59 28 58 27 51.6C18 51 9 48 5.6 42C3 36.6 4 30.6 9 27.6C14 23 22 20.4 31 21.6C39 22.6 45 27 47 33Z" style="fill:#5f4c77"/><path d="M5.6 42C9 48 18 51 27 51.6C28 58 35 59 38 53C32 52 27 48 21 46.4C15 45 9 45 5.6 42Z" style="fill:#7a5c7c"/><path d="M5 40.4Q17 44.6 29 40" style="fill:none;stroke:#241a38;stroke-width:1.7;stroke-linecap:round"/>' +
  '<path d="M9 27.6C4 30.6 3 36.6 5.6 42C7 44.8 9.4 46.8 12.4 48.3" style="fill:none;stroke:#ff9a5c;stroke-width:1.8;stroke-linecap:round"/><path d="M11.4 25.4a2 2 0 1 1 .1 0ZM16.6 22.8a2.2 2.2 0 1 1 .1 0ZM22.4 21.4a2.2 2.2 0 1 1 .1 0Z" style="fill:#7a6592"/><circle cx="8.6" cy="33" r="1.1" style="fill:#241a38"/>' +
  '<circle cx="21" cy="31.4" r="5" style="fill:#241a38"/><circle cx="20.6" cy="31.2" r="3.4" style="fill:#ffc65c"/><path d="M20 28.4V34" style="stroke:#241a38;stroke-width:1.7;stroke-linecap:round"/>';

/** The iguana, `s` px across, its left and top at (x, y), nodding now and then. */
const iguana = (x, y, s) =>
  el(
    'volcano-iguana',
    { left: `${fx(x)}px`, top: `${fx(y)}px`, width: `${fx(s)}px`, height: `${fx(s / 2)}px` },
    `<svg viewBox="0 0 140 70">${IGUANA}</svg><svg class="volcano-nod" viewBox="0 0 140 70">${IGUANA_HEAD}</svg>`
  );

/**
 * Black rock standing on the line `foot` from x0 to x1, about `top` high, its
 * upper edges catching the fire's light. ledge: the corner in the middle of a
 * flat place on it, if somebody sits there. Gives back [the drawing, the corners
 * along its top].
 */
function rocks(r, x0, x1, foot, top, ledge) {
  const n = 7;
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const hill = Math.sin((Math.PI * i) / n) ** 0.7; // (it comes up out of the water)
    pts.push([
      x0 + ((x1 - x0) * (i + (i && i < n ? between(r, -0.2, 0.2) : 0))) / n,
      foot - top * hill * between(r, 0.86, 1.08),
    ]);
  }
  if (ledge) pts[ledge - 1][1] = pts[ledge + 1][1] = pts[ledge][1];
  let art = `<path d="M${fx(x0)} ${fx(foot + 4)}L${corners(pts)}L${fx(x1)} ${fx(foot + 4)}Z" style="fill:#130f26"/>`;
  // (each top a paler face, sloping down towards us)
  for (let i = 0; i < n; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    const drop = top * between(r, 0.16, 0.34);
    art += `<path d="M${corners([a, b, [b[0] - (b[0] - a[0]) * 0.18, b[1] + drop], [a[0] + (b[0] - a[0]) * 0.3, a[1] + drop * 0.8]])}Z" style="fill:${i % 2 ? '#2a1f3c' : '#221933'}"/>`;
  }
  art += `<path d="M${corners(pts.slice(1, -1))}" style="fill:none;stroke:#c9604a;stroke-opacity:.75;stroke-width:${fx(top * 0.032)};stroke-linejoin:round;stroke-linecap:round"/>`;
  return [art, pts];
}

/**
 * A palm growing from (x, y), `ph` tall, leaning the way of `lean` (1 right, -1
 * left): [its trunk, its crown (a piece of its own, which sways: `secs` each
 * way, `late` seconds into it)].
 */
function palmTree(r, x, y, lean, ph, secs, late) {
  const [tx, ty] = [x + lean * ph * 0.34, y - ph];
  const [mx, my] = [x + lean * ph * 0.03, y - ph * 0.6];
  const w = ph * 0.036;
  const side = lean < 0 ? 1 : -1; // (the side the fire's light is on: the way it leans)
  let rings = '';
  for (let i = 1; i < 12; i++) {
    const t = i / 12;
    const u = 1 - t;
    const [px, py] = [u * u * x + 2 * u * t * mx + t * t * tx, u * u * y + 2 * u * t * my + t * t * ty];
    const k = w * (1 - t * 0.55) * 0.86;
    rings += `M${fx(px - k)} ${fx(py - k * 0.3)}Q${fx(px)} ${fx(py + k * 0.5)} ${fx(px + k)} ${fx(py - k * 0.3)}`;
  }
  // (broad at the foot, thin at the top, ringed where old leaves were)
  const trunk =
    `<path d="M${fx(x - w)} ${fx(y)}Q${fx(mx - w * 0.6)} ${fx(my)} ${fx(tx - w * 0.42)} ${fx(ty)}H${fx(tx + w * 0.42)}Q${fx(mx + w * 0.7)} ${fx(my)} ${fx(x + w)} ${fx(y)}Z" style="fill:#1a1430"/>` +
    `<path d="${rings}" style="fill:none;stroke:#3a2a48;stroke-width:${fx(Math.max(0.8, w * 0.22))}"/>` +
    `<path d="M${fx(x - side * w * 0.9)} ${fx(y - ph * 0.1)}Q${fx(mx - side * w * 0.56)} ${fx(my)} ${fx(tx - side * w * 0.36)} ${fx(ty)}" style="fill:none;stroke:#c9604a;stroke-opacity:.7;stroke-width:${fx(Math.max(0.8, w * 0.2))}"/>`;
  const len = ph * 0.5;
  const crown = rocker(
    tx,
    ty,
    [len * 1.35, len * 1.2, len * 1.35, len * 1.3],
    palmCrown(r, len, lean, '#160f29', '#2b1f3f'),
    { turn: 2.2, secs, delay: late }
  );
  return [trunk, crown];
}

// A little sailing boat, its lamp lit, in a box 40 x 30.
const BOAT =
  '<svg viewBox="0 0 40 30"><path d="M21 19V2C27 6 32 13 33 19Z" style="fill:#5c4468"/><path d="M19.4 19V5C15 8 10 14 8 19Z" style="fill:#46345a"/><path d="M20.2 1V22" style="stroke:#120f24;stroke-width:1.2;stroke-linecap:round"/><path d="M2 21C12 23.4 28 23.4 38 20L34 27Q20 29.6 7 27Z" style="fill:#140f27"/><path d="M2 21C12 23.4 28 23.4 38 20" style="fill:none;stroke:#8d5560;stroke-width:1;stroke-linecap:round"/><circle cx="35.4" cy="17" r="3.4" style="fill:#ffb347;fill-opacity:.35"/><circle cx="35.4" cy="17" r="1.5" style="fill:#ffe39a"/></svg>';

// The fountain of an eruption, 100 across and 104 tall, standing on (0, 0): the
// lava, brighter towards its middle, and drops thrown off the top.
const GUSH =
  '<path d="M-11 2C-12 -22 -27 -36 -31 -57C-33 -65 -39 -68 -41 -60C-45 -79 -31 -87 -24 -79C-27 -93 -13 -99 -8 -89C-6 -102 7 -104 9 -90C14 -100 28 -93 25 -80C32 -87 44 -78 41 -61C38 -69 33 -65 31 -57C27 -36 12 -22 11 2Z" style="fill:#f2542d"/>' +
  '<path d="M-8 2C-9 -22 -19 -36 -22 -56C-23 -62 -28 -65 -29 -58C-32 -73 -21 -78 -17 -71C-18 -83 -8 -87 -5 -79C-3 -90 5 -91 6.4 -80C10 -87 19 -82 18 -71C22 -77 32 -71 29 -58C27 -64 23 -62 22 -56C19 -36 9 -22 8 2Z" style="fill:#ff8a3d"/>' +
  '<path d="M-4.6 2C-5 -22 -10 -38 -12 -56C-11 -62 -7 -60 -6 -66C-4 -76 4 -77 6 -66C7 -60 11 -62 12 -56C10 -38 5 -22 4.6 2Z" style="fill:#ffe08a"/>' +
  `<path d="${[
    [-37, -84, 2.6],
    [-19, -97, 2],
    [2, -101, 1.6],
    [20, -98, 2.4],
    [38, -88, 2],
    [-46, -70, 1.7],
    [46, -72, 2.3],
  ]
    .map(([x, y, q]) => oval(x, y, q, q * 1.3))
    .join('')}" style="fill:#ffb347"/>`;

// A lump of lava hitting the sea, 100 across: drops flying up, and the ring it leaves.
const SPLASH =
  '<path d="M-44 0A44 9 0 1 1 44 0A44 9 0 1 1 -44 0Z" style="fill:none;stroke:#ffd9a0;stroke-width:3"/><path d="M-26 0A26 5 0 1 1 26 0A26 5 0 1 1 -26 0Z" style="fill:#ffb347;fill-opacity:.55"/>' +
  '<path d="M-7 0C-12 -12 -20 -18 -28 -22C-20 -10 -18 -4 -16 0ZM7 0C12 -12 20 -18 28 -22C20 -10 18 -4 16 0ZM-6 0C-5 -16 -2 -26 0 -36C2 -26 5 -16 6 0Z" style="fill:#ffe9c4"/><path d="M-32 -27A2.4 2.4 0 1 0 -31.9 -27ZM30 -30A2.8 2.8 0 1 0 30.1 -30ZM4 -42A2.2 2.2 0 1 0 4.1 -42Z" style="fill:#ffe9c4"/>';

/** A palm's frond growing from (0, 0) at angle `a` (0 is up), `L` long, its spine w thick: leaflets along both sides of it. */
function palmFrond(a, L, w, colour) {
  // its spine goes out along its angle, then bends over under its weight: the more, the further it
  // reaches to the side, but never so far that it curls back under itself
  const side = a < 0 ? -1 : 1;
  const over = Math.min(172, Math.abs(a) + 58 + 46 * Math.abs(Math.sin((a * Math.PI) / 180)));
  const n = 19; // (how many steps there are along it)
  /** Which way the spine is going, t of the way along it (0 to 1). */
  const heading = (t) => side * (Math.abs(a) + (over - Math.abs(a)) * t ** 1.25);
  const spine = [[0, 0]];
  for (let k = 1; k <= n; k++) spine.push(go(...spine[k - 1], heading((k - 0.5) / n), (L * 1.1) / n));
  // a leaflet to each side at every step, and one straight ahead at the tip (but none close to the
  // tree, where it's a bare stem)
  let d = '';
  for (let k = 3; k <= n; k++) {
    const t = k / n;
    const [x, y] = spine[k];
    const dir = heading(t);
    const len = L * (0.05 + 0.23 * Math.sin(Math.PI * Math.min(1, 0.14 + t * 0.84)) ** 0.8);
    for (const s of k < n ? [-1, 1] : [0]) {
      // (they lie closer to the spine the nearer they are to its tip, and those on the inside of
      // the bend are shorter, or they'd run into each other)
      const [px, py] = go(x, y, dir + s * (62 - 36 * t), len * (s === side ? 0.84 : 1));
      const [bx, by] = go(x, y, dir, L * 0.036);
      d += `M${fx(x)} ${fx(y)}Q${fx((x + px) / 2 - 0.1 * (py - y) * s)} ${fx((y + py) / 2 + 0.1 * (px - x) * s)} ${fx(px)} ${fx(py + len * 0.1)}Q${fx((bx + px) / 2)} ${fx((by + py) / 2)} ${fx(bx)} ${fx(by)}Z`;
    }
  }
  const stem = spine.map(([x, y], i) => `${i ? 'L' : 'M'}${fx(x)} ${fx(y)}`).join('');
  return `<path d="${stem}" style="fill:none;stroke:${colour};stroke-width:${fx(Math.max(1, w))};stroke-linecap:round;stroke-linejoin:round"/><path d="${d}" style="fill:${colour}"/>`;
}

/** The fronds of a palm whose heart is at (0, 0), each about `R` long. lean: which way the tree leans (-1 or 1). */
function palmCrown(r, R, lean, colour, back) {
  let far = '';
  let near = '';
  const list = [-128, -100, -72, -46, -18, 14, 44, 70, 98, 126];
  list.forEach((a0, i) => {
    const a = a0 + between(r, -6, 6) + lean * 8;
    const L = R * between(r, 0.84, 1.08) * (1 - Math.abs(a0) / 700);
    const d = palmFrond(a, L, R * 0.022, i % 2 ? back : colour);
    if (i % 2) far += d;
    else near += d;
  });
  return `${far}${near}<circle cx="${fx(R * 0.03)}" cy="${fx(R * 0.07)}" r="${fx(R * 0.05)}" style="fill:${colour}"/><circle cx="${fx(-R * 0.05)}" cy="${fx(R * 0.06)}" r="${fx(R * 0.045)}" style="fill:${colour}"/>`;
}

/** The sea lapping round the foot of something: ripples about (x, y), `w` across in all. */
const lapping = (x, y, w) =>
  `<path d="${[
    [0, 0, 0.9],
    [-0.2, 0.035, 0.42],
    [0.24, 0.03, 0.4],
    [0.02, 0.06, 0.34],
  ]
    .map(([dx, dy, k]) => ripple(x + dx * w, y + dy * w, k * w))
    .join('')}" style="fill:#a58fd0;fill-opacity:.7"/>`;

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
 * A <div> of a scene, as HTML (volcano.css places it absolutely). `cls`: its classes;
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
/** One of a list, at random. */
const pick = (r, list) => list[Math.floor(r() * list.length)];
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'volcano-full') =>
  `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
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
    `volcano-cluster ${cls}`,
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
/** A lumpy line through points [[x, y]...]: smooth, passing between them. */
function lumps(pts) {
  let d = `M${fx(pts[0][0])} ${fx(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    d += `Q${fx(pts[i][0])} ${fx(pts[i][1])} ${fx((pts[i][0] + pts[i + 1][0]) / 2)} ${fx((pts[i][1] + pts[i + 1][1]) / 2)}`;
  }
  const last = pts[pts.length - 1];
  return `${d}L${fx(last[0])} ${fx(last[1])}`;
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
/**
 * A still part of a scene (one element, such as `strip` and `screen` give), in a layer of its own from the
 * start: for the first one after a place where a win puts its pieces. Otherwise it shares a layer with what's under it, until those pieces
 * come between them: then it gets a new one, and a phone may show a frame before it has painted that, with
 * the part gone.
 */
const stays = (part) =>
  part.replace(
    /^<(\w+)(?: class="([^"]*)")?/,
    (_, tag, cls) => `<${tag} class="${cls ? `${cls} ` : ''}volcano-stays"`
  );
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
const go = (x, y, a, d) => [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];
/**
 * A picture that rocks about its foot (volcano-sway): `inner` is drawn about (0, 0),
 * the foot, which goes at (x, y); `box` is how far the drawing reaches from
 * there: [left, up, right, down] in px. `turn`: how many degrees it rocks.
 * `secs`: how long one swing takes; `delay`: how many seconds into it this one
 * is.
 */
function rocker(x, y, box, inner, { turn = 1.2, secs = 7, delay = 0 } = {}) {
  const [l, u, rt, d] = box;
  const w = l + rt;
  const h = u + d;
  return sprite('volcano-sway', x - l, y - u, w, h, `${fx(-l)} ${fx(-u)} ${fx(w)} ${fx(h)}`, inner, {
    'transform-origin': `${fx(l)}px ${fx(u)}px`,
    '--turn': deg(turn),
    '--d': `${fx(secs)}s`,
    '--delay': `${fx(-delay)}s`,
  });
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="volcano ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#3b2f60, #8f5271)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'volcano', name: { en: 'Volcano', es: 'Volcán' }, draw: (s) => smokingVolcano(s) },
  { id: 'iguana', name: { en: 'Marine iguana', es: 'Iguana marina' }, draw: (s) => iguanaOnRock(s) },
  {
    id: 'lava',
    name: { en: 'Cooling lava', es: 'Lava enfriándose' },
    fills: true,
    wide: true,
    draw: (w, h) => lava(w, h),
  },
  { id: 'palm', name: { en: 'Palm', es: 'Palmera' }, draw: (s) => palm(s) },
  { id: 'fountain', name: { en: 'Lava fountain', es: 'Fuente de lava' }, draw: (s) => lavaFountain(s) },
  {
    id: 'ash',
    name: { en: 'Ash and lightning', es: 'Ceniza y rayos' },
    fills: true,
    wide: true,
    draw: (w, h) => ashPlume(w, h),
  },
  { id: 'boat', name: { en: 'Sailing boat', es: 'Velero' }, draw: (s) => sailingBoat(s) },
  { id: 'splash', name: { en: 'Splash', es: 'Salpicadura' }, draw: (s) => splash(s) },
  {
    id: 'sea',
    name: { en: 'Firelight on the sea', es: 'Luz de fuego en el mar' },
    fills: true,
    wide: true,
    draw: (w, h) => fireOnTheSea(w, h),
  },
  { id: 'obsidian', name: { en: 'Obsidian', es: 'Obsidiana' }, draw: (s) => obsidian(s) },
];
