/*! Greenhouse, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// Inside an old glasshouse: a great fan window of tinted glass in white
// ironwork, with a garden outside and clouds going by, hanging baskets, palms,
// orchids and pots on the potting bench, big leaves in the corners, butterflies
// and a ladybird. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and greenhouse.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="greenhouse.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, butterflyAt } from './greenhouse.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = butterflyAt(160, 1); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, pottedOrchid, orchidFlower, hangingBasket,
// fuchsiaFlower, butterflyAt, monsteraLeaf, palmFrond, roundCactus,
// tallSnakePlant, pottedSucculent, fern, seedlingTray, waterCan, stackedPots,
// compost, woodenCrate, ladybird, archWindow, garden, flower, rainbow, bench.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(80), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="greenhouse greenhouse-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Greenhouse: inside an old glasshouse, with a garden outside: a great fan
 * window of tinted glass in white ironwork, hanging baskets, orchids on the
 * potting bench, big leaves and butterflies.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const bench = H - Math.max(M * 0.13, H * 0.1); // the potting bench's top
  const sill = bench - M * 0.1; // the low wall's top, where the glass begins
  // where the upright glass meets the fan window (lower on a very wide
  // screen, which has little height to spare for the window)
  const eaves = Math.max(M * 0.34, H * (!wide ? 0.3 : W > H * 1.6 ? 0.42 : 0.36));
  const cx = W / 2;
  const rx = Math.min(W * 0.47, M * 0.8);
  const ry = Math.min(eaves - Math.max(M * 0.05, H * 0.07), rx);
  layout.bench = bench;
  layout.fan = [cx, eaves, rx, ry];

  // ---- outside, through the glass ----
  let art = gardenOutside(r, W, M, sill);
  // ---- the glasshouse: panes that catch the light, then the ironwork ----
  const gap = M * 0.17; // between uprights
  const ups = [];
  for (let x = cx % gap; x < W + 1; x += gap) ups.push(x);
  {
    // a few panes are brighter: the sky in them
    for (let i = 0; i < ups.length * 0.7; i++) {
      const x = pick(r, ups);
      const top = r() < 0.5;
      const y0 = top ? eaves + M * 0.03 : (eaves + sill) / 2;
      const y1 = top ? (eaves + sill) / 2 : sill;
      art += `<path d="M${fx(x)} ${fx(y0)}h${fx(gap)}V${fx(y1)}h${fx(-gap)}Z" style="fill:#fff;fill-opacity:${fx(between(r, 0.18, 0.42))}"/>`;
    }
    for (let i = 0; i < ups.length * 0.5; i++) {
      // ...and some have a streak of light across them
      const x = pick(r, ups);
      const y0 = between(r, eaves + M * 0.05, sill - M * 0.2);
      art += `<path d="M${fx(x + gap * 0.15)} ${fx(y0 + gap * 0.7)}L${fx(x + gap * 0.75)} ${fx(y0)}h${fx(gap * 0.12)}L${fx(x + gap * 0.27)} ${fx(y0 + gap * 0.7)}Z" style="fill:#fff;fill-opacity:.5"/>`;
    }
  }
  {
    let thin = '';
    let mid = '';
    // the uprights, and the rail across them halfway up
    ups.forEach((x) => {
      thin += `M${fx(x)} ${fx(eaves)}V${fx(sill)}`;
    });
    mid += `M0 ${fx((eaves + sill) / 2)}H${fx(W)}`;
    // the roof beyond it, sloping away: its bars run on from the spokes
    for (let i = 0; i <= FAN_SPOKES; i++) {
      const a = Math.PI * (i / FAN_SPOKES);
      const x0 = cx - Math.cos(a) * rx;
      const y0 = eaves - Math.sin(a) * ry;
      const far = Math.max(W, H);
      thin += `M${fx(x0)} ${fx(y0)}L${fx(x0 - Math.cos(a) * far)} ${fx(y0 - Math.sin(a) * far * (ry / rx))}`;
    }
    art +=
      `<path d="${thin}" style="${bar(M * 0.006)}"/>` +
      `<path d="${mid}" style="${bar(M * 0.009)}"/>` +
      fanWindow(cx, eaves, rx, ry, M) +
      // the beam the baskets hang from
      `<path d="M0 ${fx(eaves)}H${fx(W)}M0 ${fx(eaves + M * 0.03)}H${fx(W)}" style="${bar(M * 0.012)}"/>`;
    // rings along the beam, between its two rails
    let ringsD = '';
    for (let x = (cx % (gap / 2)) + gap / 4; x < W; x += gap / 2) {
      ringsD += `<circle cx="${fx(x)}" cy="${fx(eaves + M * 0.015)}" r="${fx(M * 0.008)}"/>`;
    }
    art += `<g style="fill:none;stroke:${IRON};stroke-width:${fx(Math.max(1, M * 0.004))}">${ringsD}</g>`;
    // the two columns the arch stands on
    [cx - rx, cx + rx].forEach((x) => {
      if (x < -M * 0.02 || x > W + M * 0.02) return;
      art +=
        `<path d="M${fx(x)} ${fx(eaves + M * 0.03)}V${fx(sill)}" style="${bar(M * 0.024)}"/>` +
        `<path d="M${fx(x - M * 0.022)} ${fx(eaves + M * 0.045)}h${fx(M * 0.044)}M${fx(x - M * 0.022)} ${fx(sill - M * 0.012)}h${fx(M * 0.044)}" style="${bar(M * 0.014)}"/>`;
    });
  }
  art += brickWall(W, H, sill, M);

  // ---- the potting bench and everything on it ----
  let front = '';
  {
    front += pottingBench(r, W, H, M, bench);
    // what stands where: [x as a part of the width, thing]
    const things = [];
    const magenta = ['#c2378f', '#7d1f5d'];
    const white = ['#f8e9f4', '#c2378f'];
    // the size things on the bench are measured in (smaller where a wide window isn't so wide, to keep apart)
    const u = M * 0.11 * (wide ? Math.min(1, W / M / 1.6) : 1);
    if (wide) {
      things.push(
        [0.17, snakePlant(u)],
        [0.26, orchid(r, u * 2.7, ...magenta, 1)],
        [0.36, succulent(u * 0.8)],
        [0.44, wateringCan(u * 1.5)]
      );
      things.push(
        [0.54, seedlings(u * 1.2)],
        [0.63, flowerCactus(u * 0.9)],
        [0.72, orchid(r, u * 2.4, ...white, -1)],
        [0.81, potStack(u * 0.8)],
        [0.88, pottedFern(r, u * 1.1)]
      );
    } else {
      things.push(
        [0.26, orchid(r, u * 2.7, ...magenta, 1)],
        [0.43, succulent(u * 0.8)],
        [0.57, wateringCan(u * 1.4)],
        [0.75, orchid(r, u * 2.3, ...white, -1)]
      );
    }
    layout.blooms = things.filter(([, t]) => t.includes('#fff6c9')).map(([x]) => [W * x, bench - u * 2]);
    things.forEach(([x, thing]) => {
      front += put(thing, W * x, bench + 1, 1);
    });
  }

  // ---- now the layers, back to front ----
  let h = el('greenhouse-glow', { background: 'linear-gradient(#e6f2f1, #eef6ea 45%, #f4f9ee)' });
  // clouds going by outside
  for (let i = 0; i < 3; i++) {
    const cw = between(r, 34, 54);
    let puffs = '';
    for (let k = 0; k < 5; k++)
      puffs += `<ellipse cx="${fx(15 + k * 17.5)}" cy="${fx(14 - (k % 2) * 5)}" rx="${fx(between(r, 12, 18))}" ry="${fx(between(r, 5, 8))}"/>`;
    h += el(
      'greenhouse-shape greenhouse-float',
      {
        left: `${fx(between(r, -8, 70))}%`,
        top: `${fx(between(r, 6, 44))}%`,
        width: `${fx(cw)}cqmin`,
        height: `${fx(cw * 0.22)}cqmin`,
        '--dx': `${fx(between(r, 14, 26) * (i % 2 ? -1 : 1))}cqmin`,
        '--dy': '0cqmin',
        '--d': `${fx(between(r, 50, 80))}s`,
        '--delay': `${fx(-r() * 60)}s`,
      },
      `<svg viewBox="0 0 100 22" preserveAspectRatio="none"><g style="fill:#fff;opacity:.85">${puffs}</g></svg>`
    );
  }
  h += screen(art);
  // sunlight moving across the glass as the clouds pass
  h += el('greenhouse-sunband', {
    left: `${fx(W * 0.5 - M * 0.2)}px`,
    width: `${fx(M * 0.4)}px`,
    '--run': `${fx(W * 0.45 + M * 0.2)}px`,
  });
  // palms at the sides: fronds arching in over the bench, and only as far up as the hanging baskets
  const room = (sill - eaves) / M;
  const tall = M * Math.min(0.5, room * (wide ? 0.9 : 0.76));
  const palms = wide
    ? [
        [-M * 0.02, sill + M * 0.02, 1, tall],
        [W + M * 0.02, sill + M * 0.02, -1, tall * 0.94],
      ]
    : [
        [-M * 0.03, sill - M * 0.02, 1, tall],
        [W + M * 0.03, sill - M * 0.06, -1, tall * 0.92],
      ];
  palms.forEach(([x, y, dir, len]) => {
    for (let i = 0; i < 3; i++) {
      const l = len * (1 - i * 0.16);
      const [lv, rib] = frond(r, l, 0.7 + i * 0.28, l * 0.26, 13);
      const w = l * 1.3;
      const ht = l * 1.2;
      const inner = `<g transform="scale(${dir} 1) rotate(${fx(4 + i * 17)})"><path d="${lv}" style="fill:${LEAF[i]}"/><path d="${rib}" style="fill:none;stroke:${LEAF[0]};stroke-width:${fx(Math.max(1, l * 0.012))};stroke-linecap:round"/></g>`;
      h += sprite(
        'greenhouse-sway',
        x - w,
        y - ht,
        w * 2,
        ht * 1.1,
        `${fx(-w)} ${fx(-ht)} ${fx(w * 2)} ${fx(ht * 1.1)}`,
        inner,
        {
          'transform-origin': `50% ${fx(100 / 1.1)}%`,
          '--d': `${fx(between(r, 5, 8))}s`,
          '--delay': `${fx(-r() * 8)}s`,
          '--turn': deg(1.6),
        }
      );
    }
  });
  // hanging baskets, swinging a little on their chains
  // (further in where there's less height, to hang clear of the palms)
  const inward = 0.2 + Math.max(0, 0.8 - room) * 0.35;
  const hung = wide ? [0.22, 0.4, 0.61, 0.79] : [inward, 1 - inward];
  layout.baskets = [];
  hung.forEach((f, i) => {
    const rb = M * between(r, 0.07, 0.085);
    const c = M * (0.06 + (i % 2) * (wide ? 0.045 : 0.07) + between(r, 0, 0.03));
    const w = rb * 4.4;
    const ht = c + rb * 3.6;
    const x = W * f;
    const y = eaves + M * 0.03;
    layout.baskets.push([x, y + c]);
    h += sprite(
      'greenhouse-sway',
      x - w / 2,
      y,
      w,
      ht,
      `${fx(-w / 2)} 0 ${fx(w)} ${fx(ht)}`,
      basket(r, c, rb),
      {
        'transform-origin': '50% 0',
        '--d': `${fx(between(r, 4.5, 6.5))}s`,
        '--delay': `${fx(-r() * 6)}s`,
        '--turn': deg(1.5),
      }
    );
    // a drop of water falling from it now and then
    if (i % 2 === 0) {
      h += el('greenhouse-drip', {
        left: `${fx(x + rb * 0.3)}px`,
        top: `${fx(y + c + rb * 0.8)}px`,
        '--fall': `${fx(bench - (y + c + rb * 0.8))}px`,
        '--d': `${fx(between(r, 6, 9))}s`,
        '--delay': `${fx(-r() * 6)}s`,
      });
    }
  });
  h += screen(front);
  // a ladybird walking the edge of the bench
  {
    const lw = M * 0.028;
    h += sprite('greenhouse-dart', W * 0.34, bench - lw * 0.62, lw, lw * 0.7, '0 0 20 14', LADYBIRD, {
      '--dx': `${fx(W * 0.3)}px`,
      '--dy': '0px',
      '--d': '38s',
      '--delay': '-9s',
    });
  }
  // big leaves in the corners, nearest of all
  {
    const L = M * (wide ? 0.34 : 0.3);
    // the leaves of one corner, growing from (x, y): `list` gives each leaf's
    // [turn in degrees, size, shade]; `dir` -1 mirrors them for the other side
    const corner = (x, y, dir, list) => {
      list.forEach(([rot, scale, tone], i) => {
        const l = L * scale;
        const inner = `<g transform="scale(${dir} 1) rotate(${rot})"><path d="M0 0V${fx(l * 0.5)}" style="stroke:${LEAF[0]};stroke-width:${fx(Math.max(1.5, l * 0.02))};stroke-linecap:round"/>${monstera(r, l, LEAF[tone], LEAF[tone + 2])}</g>`;
        h += sprite(
          'greenhouse-sway',
          x - l * 1.2,
          y - l * 1.3,
          l * 2.4,
          l * 1.8,
          `${fx(-l * 1.2)} ${fx(-l * 1.3)} ${fx(l * 2.4)} ${fx(l * 1.8)}`,
          inner,
          {
            'transform-origin': `50% ${fx((1.3 / 1.8) * 100)}%`,
            '--d': `${fx(between(r, 5, 8))}s`,
            '--delay': `${fx(-r() * 8)}s`,
            '--turn': deg(1.3 + i * 0.3),
          }
        );
      });
    };
    corner(M * 0.02, H + L * 0.1, 1, [
      [38, 0.9, 1],
      [8, 1, 0],
      [66, 0.7, 2],
    ]);
    corner(W - M * 0.02, H + L * 0.12, -1, [
      [34, 0.82, 0],
      [4, 0.95, 1],
      [62, 0.66, 2],
    ]);
  }
  // butterflies about the flowers
  h += flit(r, W * 0.28, bench - M * 0.34, M * 0.07, M, BUTTERFLIES[0], 19, -3);
  h += flit(r, W * 0.7, bench - M * 0.42, M * 0.06, M, BUTTERFLIES[1], 23, -11);
  h += flit(r, W * 0.5, eaves + M * 0.3, M * 0.055, M, BUTTERFLIES[2], 17, -7);
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. Everything comes
 * into flower: flowers spring up along the bench and blossom bursts out under
 * the baskets, butterflies pour up, and the mist in the roof makes a rainbow.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.greenhouse-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 3);
  const layer = document.createElement('div');
  layer.className = 'greenhouse-win';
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
 * Win: everything comes into flower: flowers spring up along the bench and
 * blossom bursts out under the baskets, butterflies pour up, and the mist in
 * the roof makes a rainbow (everything stirs faster).
 */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const bench = layout.bench || H * 0.88;
  let h = '';
  // a rainbow in the mist, filling the fan window: one piece, fading in and out
  {
    const [cx, eaves, rx, ry] = layout.fan || [W / 2, H * 0.3, W * 0.45, W * 0.45];
    h += el(
      'greenhouse-rainbow',
      {
        left: `${fx(cx - rx)}px`,
        top: `${fx(eaves - ry)}px`,
        width: `${fx(rx * 2)}px`,
        height: `${fx(ry)}px`,
      },
      `<svg viewBox="0 0 100 50" preserveAspectRatio="none" style="width:100%;height:100%">${RAINBOW}</svg>`
    );
  }
  // flowers, up from the bench in a wave from the middle
  const n = Math.max(7, Math.round(W / (M * 0.14)));
  for (let i = 0; i < n; i++) {
    const at = (i + 0.5) / n;
    const s = M * between(r, 0.2, 0.32);
    h += sprite(
      'greenhouse-sprout',
      W * at + M * between(r, -0.02, 0.02) - s * 0.3,
      bench - s,
      s * 0.6,
      s,
      '-33 -110 66 110',
      SPRUNG[(i * 2 + (i > 4 ? 1 : 0)) % SPRUNG.length],
      {
        '--t': `${fx(0.15 + Math.abs(at - 0.5) * 1.3)}s`,
        '--turn': deg(between(r, -7, 7)),
      }
    );
  }
  // blossom: each burst is one piece, opening out from its middle
  const petals = ['#ec5a93', '#f9a8cd', '#ffffff', '#ffd54f'];
  const spots = [...(layout.blooms || []), ...(layout.baskets || []).map(([x, y]) => [x, y + M * 0.1])].slice(
    0,
    6
  );
  spots.forEach(([x, y], i) => {
    const reach = M * between(r, 0.13, 0.19);
    const drawn = petals.map(() => '');
    let eyes = '';
    for (let k = 0; k < 12; k++) {
      const [px, py] = go(0, 0, k * 137.5 + between(r, -14, 14), reach * Math.sqrt(between(r, 0.12, 1)));
      const q = M * between(r, 0.011, 0.019);
      const turn = r() * 72;
      for (let p = 0; p < 5; p++)
        drawn[k % 4] += oval(...go(px, py * 0.85, turn + p * 72, q * 0.8), q * 0.56, q * 0.78, turn + p * 72);
      eyes += oval(px, py * 0.85, q * 0.34, q * 0.34);
    }
    const b = reach * 1.25;
    h += sprite(
      'greenhouse-bloom',
      x - b,
      y - b,
      b * 2,
      b * 2,
      `${fx(-b)} ${fx(-b)} ${fx(b * 2)} ${fx(b * 2)}`,
      drawn.map((d, k) => `<path d="${d}" style="fill:${petals[k]}"/>`).join('') +
        `<path d="${eyes}" style="fill:#e8a23a"/>`,
      {
        '--s': 1,
        '--turn': deg(between(r, -40, 40)),
        '--d': `${fx(between(r, 2.2, 3))}s`,
        '--t': `${fx(0.15 + i * 0.22 + r() * 0.2)}s`,
      }
    );
  });
  // butterflies: up off the bench and away, each on its own curve
  for (let i = 0; i < 10; i++) {
    const size = M * between(r, 0.075, 0.115);
    const x = W * (0.1 + (i / 9) * 0.8) + between(r, -0.04, 0.04) * W;
    h += el(
      'greenhouse-rise',
      {
        left: `${fx(x - size / 2)}px`,
        top: `${fx(bench - M * between(r, 0.05, 0.3))}px`,
        width: `${fx(size)}px`,
        height: `${fx(size * 0.8)}px`,
        '--mx': `${fx(between(r, -1, 1) * M * 0.22)}px`,
        '--dx': `${fx(between(r, -1, 1) * M * 0.3)}px`,
        '--dy': `${fx(-Math.min(H * 0.7, M * 1.4) * between(r, 0.6, 1))}px`,
        '--a0': deg(between(r, -40, 40)),
        '--a1': deg(between(r, -40, 40)),
        '--d': `${fx(between(r, 2.4, 3.3))}s`,
        '--t': `${fx(0.1 + r() * 1.1)}s`,
      },
      `<div class="greenhouse-wings" style="--d:${fx(between(r, 0.14, 0.2))}s"><svg viewBox="0 0 40 32">${BUTTERFLIES[i % BUTTERFLIES.length]}</svg></div>`
    );
  }
  return h;
}

// ---------------- one thing at a time ----------------

/** An orchid in its pot, `size` px tall. petal and lip: its flowers' colours. */
export const pottedOrchid = (size, petal = '#c2378f', lip = '#7d1f5d') =>
  box(size, size, screen(put(orchid(seeded(80), size, petal, lip, 1), size * 0.46, size * 0.985, 1)));

/** One orchid flower, `size` px across. petal, lip: its colours. */
export const orchidFlower = (size, petal = '#c2378f', lip = '#7d1f5d') =>
  box(size, size, screen(put(orchidBloom(size * 0.92, petal, lip), size / 2, size * 0.53, 1)));

/** A hanging basket of ferns and fuchsias, `size` px across, swinging a little. Another `seed` plants it another way. */
export function hangingBasket(size, seed = 5) {
  const rb = size / 4.3;
  return box(
    size,
    size,
    sprite(
      'greenhouse-sway',
      0,
      0,
      size,
      size,
      `${fx(-size / 2)} 0 ${fx(size)} ${fx(size)}`,
      basket(seeded(seed), size * 0.22, rb),
      {
        'transform-origin': '50% 0',
        '--d': '5s',
        '--delay': '0s',
        '--turn': '3deg',
      }
    )
  );
}

/** A fuchsia, `size` px tall, hanging. */
export const fuchsiaFlower = (size) => box(size, size, screen(fuchsia(size / 2, size * 0.06, size * 0.285)));

/** A butterfly, `size` px across, its wings beating. kind: 0 is orange, 1 blue, 2 yellow, 3 pink, 4 white. */
export const butterflyAt = (size, kind = 0) =>
  box(
    size,
    size,
    el(
      'greenhouse-hover',
      { left: '0', top: `${fx(size * 0.1)}px`, width: `${fx(size)}px`, height: `${fx(size * 0.8)}px` },
      `<div class="greenhouse-wings" style="--d:.42s"><svg viewBox="0 0 40 32">${BUTTERFLIES[kind % BUTTERFLIES.length]}</svg></div>`
    )
  );

/** A monstera leaf, `size` px tall, nodding. Another `seed` splits it another way. */
export function monsteraLeaf(size, seed = 7) {
  const L = size * 0.84;
  const inner =
    `<path d="M0 0V${fx(size * 0.1)}" style="stroke:${LEAF[0]};stroke-width:${fx(Math.max(1.5, L * 0.02))};stroke-linecap:round"/>` +
    monstera(seeded(seed), L, LEAF[1], LEAF[3]);
  return box(size, size, nodding(size, 0.88, inner, 0));
}

/** A palm's frond, `size` px long, nodding. */
export function palmFrond(size) {
  const len = size * 1.02;
  const [leaves, rib] = frond(seeded(4), len, 0.8, len * 0.27, 13);
  const inner =
    `<path d="${leaves}" style="fill:${LEAF[1]}"/>` +
    `<path d="${rib}" style="fill:none;stroke:${LEAF[0]};stroke-width:${fx(Math.max(1, len * 0.012))};stroke-linecap:round"/>`;
  return box(size, size, nodding(size, 0.98, inner, -0.3));
}

/** A round cactus in flower, `size` px tall. */
export const roundCactus = (size) => inPot(size, flowerCactus(size * 0.62));

/** A snake plant, `size` px tall. */
export const tallSnakePlant = (size) => inPot(size, snakePlant(size * 0.63));

/** A succulent, `size` px across. */
export const pottedSucculent = (size) => inPot(size, succulent(size * 0.9), 0.92);

/** A fern in its pot, `size` px across. Another `seed` grows it another way. */
export const fern = (size, seed = 3) => inPot(size, pottedFern(seeded(seed), size * 0.44));

/** A tray of seedlings, `size` px across. */
export const seedlingTray = (size) => inPot(size, seedlings(size * 0.8), 0.68);

/** A watering can, `size` px across. */
export const waterCan = (size) => inPot(size, wateringCan(size * 0.96), 0.84);

/** A stack of empty pots, `size` px tall. */
export const stackedPots = (size) => inPot(size, potStack(size * 0.92));

/** A sack of compost, `size` px across. */
export const compost = (size) => box(size, size, screen(sack(size / 2, size * 0.95, size * 0.86)));

/** A crate, `size` px across. */
export const woodenCrate = (size) => box(size, size, screen(crate(size / 2, size * 0.75, size * 0.8)));

/** A ladybird, `size` px across, walking on the spot. */
export const ladybird = (size) =>
  box(
    size,
    size,
    sprite('greenhouse-waddle', size * 0.04, size * 0.18, size * 0.92, size * 0.644, '0 0 20 14', LADYBIRD)
  );

/** The fan window, filling a box of `w` x `h` px. */
export function archWindow(w, h) {
  const rx = Math.min(w * 0.47, h * 1.05);
  const ry = Math.min(h * 0.74, rx);
  const y = Math.min(h * 0.93, h / 2 + ry * 0.56);
  const M = rx * 1.7;
  const beam = `<path d="M0 ${fx(y)}H${fx(w)}M0 ${fx(y + M * 0.03)}H${fx(w)}" style="${bar(M * 0.012)}"/>`;
  return box(w, h, screen(fanWindow(w / 2, y, rx, ry, M) + beam), 'greenhouse-cut');
}

/** The garden outside, with its fountain and its hedge of roses, filling a box of `w` x `h` px. Another `seed` plants other trees. */
export function garden(w, h, seed = 9) {
  const M = Math.min(w * 1.1, h * 1.9);
  const foot = Math.min(h, h / 2 + M * 0.27);
  return box(
    w,
    h,
    screen(
      gardenOutside(seeded(seed), w, M, foot) +
        `<rect y="${fx(foot - 0.5)}" width="${fx(w)}" height="${fx(h - foot + 1)}" style="fill:#d5e6c5"/>`
    ),
    'greenhouse-cut'
  );
}

/** One of the flowers that spring up in the win, `size` px tall, nodding. kind: 0 is a daisy, 1 a tulip, 2 a cosmos, 3 a yellow one, 4 a lilac one. */
export const flower = (size, kind = 0) =>
  box(
    size,
    size,
    nodding(
      size,
      0.98,
      `<g transform="scale(${fx((size * 0.86) / 100)})">${SPRUNG[kind % SPRUNG.length]}</g>`,
      0
    )
  );

/** The rainbow of the win, filling a box of `w` x `h` px, brightening and fading. */
export function rainbow(w, h) {
  const rw = Math.min(w * 0.9, h * 1.5);
  return box(
    w,
    h,
    el(
      'greenhouse-mist',
      {
        left: `${fx((w - rw) / 2)}px`,
        top: `${fx((h - rw / 2) * (w > h * 1.5 ? 0.8 : 0.5))}px`,
        width: `${fx(rw)}px`,
        height: `${fx(rw / 2)}px`,
      },
      `<svg viewBox="0 0 100 50" style="width:100%;height:100%">${RAINBOW}</svg>`
    ),
    'greenhouse-cut'
  );
}

/** The potting bench in front of its brick wall, with a few pots on it, filling a box of `w` x `h` px (a tall one gets some floor too). */
export function bench(w, h) {
  const foot = h > w * 1.2 ? h * 0.66 : h; // where the bench stands
  const M = Math.min(w * 1.15, foot * 2.1); // (what their sizes are parts of)
  const y = Math.max(foot * 0.62, foot - M * 0.24);
  const u = M * 0.13;
  const things = [
    [0.2, snakePlant(u)],
    [0.5, seedlings(u * 1.25)],
    [0.8, flowerCactus(u)],
  ]
    .map(([x, thing]) => put(thing, w * x, y + 1, 1))
    .join('');
  return box(
    w,
    h,
    screen(
      brickWall(w, foot, y - u * 1.05, M) +
        pottingBench(seeded(2), w, foot, M, y) +
        things +
        (foot < h ? paving(w, h, foot) : '')
    ),
    'greenhouse-cut'
  );
}

/** A paved floor, its far edge at y, down to the bottom of a picture `w` x `h` px. */
function paving(w, h, y) {
  const away = y - (h - y) * 0.6; // the height that its lines run away to
  /** Where the k'th joint (0: the middle one) is by the time it's `down` px down the picture. */
  const joint = (k, down) => `${fx(w * (0.5 + (k * 0.2 * (down - away)) / (y - away)))} ${fx(down)}`;
  let lines = '';
  for (let row = 0, top = y; top < h; row++) {
    const end = top + (top - away) * 0.16;
    for (let k = -5 + (row % 2) / 2; k < 5.5; k++) lines += `M${joint(k, top)}L${joint(k, end)}`;
    lines += `M0 ${fx(end)}H${fx(w)}`;
    top = end;
  }
  return (
    `<rect y="${fx(y)}" width="${fx(w)}" height="${fx(h - y)}" style="fill:#d9cfbd"/>` +
    `<path d="${lines}" style="fill:none;stroke:#bfb29c;stroke-width:1.6"/>`
  );
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

// Leaf greens, dark to light; and a clay pot's colours: its side, its rim, its shaded side.
const LEAF = ['#2f7d4f', '#3f8f5a', '#5aa96a', '#86c784', '#b4dd9a'];

const CLAY = ['#d98458', '#e9a077', '#b9683f'];

/** A leaf blade from (x0, y0) to its tip (x1, y1), about w across the middle, bowed to one side by `bend`. */
function blade(x0, y0, x1, y1, w, bend = 0) {
  const len = Math.hypot(x1 - x0, y1 - y0) || 1;
  const nx = -(y1 - y0) / len;
  const ny = (x1 - x0) / len;
  const mx = (x0 + x1) / 2 + nx * bend * len;
  const my = (y0 + y1) / 2 + ny * bend * len;
  return `M${fx(x0)} ${fx(y0)}Q${fx(mx + nx * w)} ${fx(my + ny * w)} ${fx(x1)} ${fx(y1)}Q${fx(mx - nx * w)} ${fx(my - ny * w)} ${fx(x0)} ${fx(y0)}Z`;
}

/** A flower pot, w wide at the rim and h high, standing on (0, 0). */
function pot(w, h, tone = CLAY) {
  const rim = h * 0.22;
  return (
    `<path d="M${fx(-w * 0.43)} ${fx(-h + rim)}L${fx(-w * 0.31)} 0H${fx(w * 0.31)}L${fx(w * 0.43)} ${fx(-h + rim)}Z" style="fill:${tone[0]}"/>` +
    `<path d="M${fx(w * 0.12)} ${fx(-h + rim)}L${fx(w * 0.09)} 0H${fx(w * 0.31)}L${fx(w * 0.43)} ${fx(-h + rim)}Z" style="fill:${tone[2]};fill-opacity:.5"/>` +
    `<rect x="${fx(-w / 2)}" y="${fx(-h)}" width="${fx(w)}" height="${fx(rim)}" rx="${fx(rim * 0.25)}" style="fill:${tone[1]}"/>`
  );
}

/**
 * A frond: a rib rising from (0, 0), `len` long, arching over to the right
 * by `bow`, with n pairs of leaflets (the longest `leaflet` long). Returns
 * [leaflets, rib] as SVG paths.
 */
function frond(r, len, bow, leaflet, n) {
  const p1 = [bow * len * 0.12, -len * 0.62];
  const p2 = [bow * len * 0.9, -len * (0.94 - Math.abs(bow) * 0.2)];
  let leaves = '';
  for (let i = 1; i <= n; i++) {
    const t = 0.1 + (i / n) * 0.9;
    const u = 1 - t;
    const x = 2 * u * t * p1[0] + t * t * p2[0];
    const y = 2 * u * t * p1[1] + t * t * p2[1];
    const a = Math.atan2(2 * u * p1[1] + 2 * t * (p2[1] - p1[1]), 2 * u * p1[0] + 2 * t * (p2[0] - p1[0]));
    const l = leaflet * Math.pow(Math.sin(Math.PI * (0.14 + 0.86 * t * 0.92)), 0.75) * between(r, 0.86, 1.08);
    [-1, 1].forEach((side) => {
      const b = a + side * between(r, 0.85, 1.15);
      leaves += blade(x, y, x + Math.cos(b) * l, y + Math.sin(b) * l, l * 0.2, side * 0.1);
    });
  }
  return [leaves, `M0 0Q${fx(p1[0])} ${fx(p1[1])} ${fx(p2[0])} ${fx(p2[1])}`];
}

/** A monstera leaf, L long: stem end at (0, 0), tip at (0, -L), split to the rib between its lobes, holes near it. */
function monstera(r, L, fill, vein) {
  // half the leaf's width at `t` of the way from the stem (0) to the tip (1):
  // widest below the middle, coming to a point
  const hw = (t) => 0.5 * L * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.62)), 0.75);
  const cuts = [0.07, 0.26, 0.44, 0.61, 0.77, 0.9];
  // the outline of one half of the leaf, with its slits (sx 1: the right half,
  // -1: the left)
  const side = (sx) => {
    // one side's edge, from the stem round to the tip
    let d = '';
    for (let k = 0; k < cuts.length; k++) {
      const t0 = cuts[k];
      const t1 = k + 1 < cuts.length ? cuts[k + 1] : 1;
      const tm = (t0 + t1) / 2;
      if (k + 1 === cuts.length) {
        d += `Q${fx(sx * hw(tm) * 1.2)} ${fx(-L * tm)} 0 ${fx(-L)}`;
        break;
      }
      // out round the lobe, then the split in towards the rib and back out
      d +=
        `Q${fx(sx * hw(tm) * 1.16)} ${fx(-L * (tm - 0.02))} ${fx(sx * hw(t1 - 0.035))} ${fx(-L * (t1 - 0.035))}` +
        `L${fx(sx * hw(t1) * between(r, 0.24, 0.4))} ${fx(-L * (t1 - 0.1))}` +
        `L${fx(sx * hw(t1 + 0.01) * 0.97)} ${fx(-L * (t1 + 0.012))}`;
    }
    return d;
  };
  const start = `M0 0C${fx(L * 0.1)} ${fx(L * 0.1)} ${fx(hw(0.07) * 1.3)} ${fx(L * 0.06)} ${fx(hw(0.07))} ${fx(-L * 0.07)}`;
  const startL = `M0 0C${fx(-L * 0.1)} ${fx(L * 0.1)} ${fx(-hw(0.07) * 1.3)} ${fx(L * 0.06)} ${fx(-hw(0.07))} ${fx(-L * 0.07)}`;
  let holes = '';
  [0.3, 0.48, 0.64].forEach((t, i) => {
    [-1, 1].forEach((sx) => {
      if (r() < 0.25) return;
      const cx = sx * hw(t) * 0.2;
      const cy = -L * (t + 0.03 * (i % 2));
      const rx = L * 0.03;
      const ry = L * 0.05;
      holes += `M${fx(cx - rx)} ${fx(cy)}a${fx(rx)} ${fx(ry)} 0 1 0 ${fx(rx * 2)} 0a${fx(rx)} ${fx(ry)} 0 1 0 ${fx(-rx * 2)} 0Z`;
    });
  });
  let veins = `M0 0V${fx(-L * 0.96)}`;
  cuts.slice(0, -1).forEach((t0, k) => {
    const tm = (t0 + cuts[k + 1]) / 2;
    [-1, 1].forEach((sx) => {
      veins += `M0 ${fx(-L * (tm - 0.1))}L${fx(sx * hw(tm) * 0.82)} ${fx(-L * (tm - 0.01))}`;
    });
  });
  return (
    `<path fill-rule="evenodd" d="${start}${side(1)}Z${startL}${side(-1)}Z${holes}" style="fill:${fill}"/>` +
    `<path d="${veins}" style="fill:none;stroke:${vein};stroke-width:${fx(Math.max(1, L * 0.012))};stroke-linecap:round"/>`
  );
}

/** One orchid flower, s across, centred on (0, 0). petal, lip: their colours. */
function orchidBloom(s, petal, lip) {
  // an ellipse (a petal), its numbers all in parts of the flower's size `s`,
  // turned `rot` degrees about its own middle
  const e = (cx, cy, rx, ry, rot, fill) =>
    `<ellipse cx="${fx(cx * s)}" cy="${fx(cy * s)}" rx="${fx(rx * s)}" ry="${fx(ry * s)}" transform="rotate(${rot} ${fx(cx * s)} ${fx(cy * s)})" style="fill:${fill}"/>`;
  const back = mix(petal, '#7a2a66', 0.14);
  return (
    e(0, -0.3, 0.13, 0.26, 0, back) +
    e(-0.24, 0.2, 0.13, 0.26, 52, back) +
    e(0.24, 0.2, 0.13, 0.26, -52, back) +
    e(-0.28, -0.05, 0.24, 0.19, -14, petal) +
    e(0.28, -0.05, 0.24, 0.19, 14, petal) +
    `<path d="M${fx(-0.1 * s)} ${fx(0.02 * s)}C${fx(-0.15 * s)} ${fx(0.2 * s)} ${fx(-0.06 * s)} ${fx(0.3 * s)} 0 ${fx(0.32 * s)}C${fx(0.06 * s)} ${fx(0.3 * s)} ${fx(0.15 * s)} ${fx(0.2 * s)} ${fx(0.1 * s)} ${fx(0.02 * s)}Z" style="fill:${lip}"/>` +
    `<circle r="${fx(0.07 * s)}" style="fill:#fff6c9"/>`
  );
}

/**
 * An orchid in its pot, h high in all, standing on (0, 0): strap leaves, and a stem that arches
 * over with flowers along it. petal, lip: the flowers' colours; lean: which way it arches (1 right,
 * -1 left).
 */
function orchid(r, h, petal, lip, lean = 1) {
  const ph = h * 0.22;
  let s = '';
  // the leaves, arching out either side
  [-1, 1, -0.5, 0.6].forEach((side, i) => {
    const l = h * (i < 2 ? 0.36 : 0.26);
    s += `<path d="${blade(0, -ph, side * l, -ph - l * (i < 2 ? 0.22 : 0.62), l * 0.2, -side * 0.24)}" style="fill:${LEAF[i < 2 ? 0 : 1]}"/>`;
  });
  // the stem: up, then over
  const p1 = [-lean * h * 0.06, -h * 1.02];
  const p2 = [lean * h * 0.42, -h * 0.86];
  s += `<path d="M0 ${fx(-ph)}Q${fx(p1[0])} ${fx(p1[1])} ${fx(p2[0])} ${fx(p2[1])}" style="fill:none;stroke:${LEAF[1]};stroke-width:${fx(Math.max(1, h * 0.012))};stroke-linecap:round"/>`;
  // the point `t` of the way along the stem's curve (0 where it leaves the
  // leaves, 1 its tip)
  const at = (t) => {
    const u = 1 - t;
    return [2 * u * t * p1[0] + t * t * p2[0], u * u * -ph + 2 * u * t * p1[1] + t * t * p2[1]];
  };
  // buds at the tip, flowers behind them, the biggest lowest
  [0.97, 0.9].forEach((t, i) => {
    const [x, y] = at(t);
    s += `<ellipse cx="${fx(x)}" cy="${fx(y + h * 0.015)}" rx="${fx(h * (0.016 + i * 0.005))}" ry="${fx(h * (0.024 + i * 0.006))}" style="fill:${mix(petal, '#b4dd9a', 0.45)}"/>`;
  });
  [0.8, 0.66, 0.52, 0.4].forEach((t, i) => {
    const [x, y] = at(t);
    s += put(
      orchidBloom(h * (0.15 + i * 0.012), petal, lip),
      x + (i % 2 ? -1 : 1) * h * 0.025,
      y + h * 0.03,
      1
    );
  });
  return s + pot(h * 0.24, ph);
}

/** A fuchsia hanging from (x, y), 3 f across: a pink tube, four sepals swept back from it, a purple skirt and long stamens. */
function fuchsia(x, y, f) {
  const sepals = [
    'M-.3 .72C-.8 .5-1.35 .62-1.6 .2-1.62.95-1 1.45-.3 1.3Z',
    'M-.34 .9C-.72 1.1-1 1.7-.98 2.05-.55 1.85-.12 1.6-.04 1.1Z',
  ];
  /** One of those and its twin on the other side. */
  const both = (d, fill) =>
    `<path d="${d}" style="fill:${fill}"/><path d="${d}" transform="scale(-1 1)" style="fill:${fill}"/>`;
  return put(
    '<path d="M-.14 2.1-.24 3M0 2.1V3.2M.14 2.1.24 3" style="fill:none;stroke:#d9408f;stroke-width:.09;stroke-linecap:round"/><path d="M-.24 3h.01M0 3.2h.01M.24 3h.01" style="stroke:#f7d774;stroke-width:.2;stroke-linecap:round"/>' +
      both(sepals[0], '#c23380') +
      '<path d="M-.42 1C-.78 1.5-.8 2.1-.6 2.32-.44 2.5-.22 2.32 0 2.46.22 2.32.44 2.5.6 2.32.8 2.1.78 1.5.42 1Z" style="fill:#7a3fb0"/><path d="M0 1.1C.3 1.6.26 2.1.1 2.42.3 2.36.46 2.48.6 2.32.8 2.1.78 1.5.42 1Z" style="fill:#62309a"/>' +
      both(sepals[1], '#e0509b') +
      '<path d="M-.16 0C-.24.4-.4.7-.42 1.1-.2 1.3.2 1.3.42 1.1.4.7.24.4.16 0Z" style="fill:#d9408f"/><ellipse cy="-.02" rx=".17" ry=".16" style="fill:#5aa96a"/>',
    x,
    y,
    f
  );
}

/** A hanging basket: its hook at (0, 0), chains c long down to a bowl rb across, ferns and trailing stems spilling out of it, fuchsias on some. */
function basket(r, c, rb) {
  let s = `<path d="M0 0L${fx(-rb)} ${fx(c)}M0 0L${fx(rb)} ${fx(c)}M0 0V${fx(c)}" style="stroke:#a9b6ad;stroke-width:1"/>`;
  // stems trailing down behind the bowl, leaves along them, a flower at the end of some
  let stems = '';
  let leaves = '';
  let flowers = '';
  for (let i = 0; i < 7; i++) {
    const x0 = between(r, -0.9, 0.9) * rb;
    const len = rb * between(r, 1, 2.3);
    const dx = between(r, -0.25, 0.25) * rb + x0 * 0.25;
    const x1 = x0 + dx;
    const y1 = c + len;
    stems += `M${fx(x0)} ${fx(c)}Q${fx(x0 + dx * 0.1)} ${fx(c + len * 0.6)} ${fx(x1)} ${fx(y1)}`;
    const n = Math.round(len / (rb * 0.3));
    for (let k = 1; k <= n; k++) {
      const t = k / (n + 0.5);
      const u = 1 - t;
      const x = u * u * x0 + 2 * u * t * (x0 + dx * 0.1) + t * t * x1;
      const y = u * u * c + 2 * u * t * (c + len * 0.6) + t * t * y1;
      const side = k % 2 ? 1 : -1;
      leaves += blade(x, y, x + side * rb * 0.2, y + rb * 0.1, rb * 0.12, 0);
    }
    if (i % 2 === 0) {
      flowers += fuchsia(x1, y1, rb * 0.13);
    }
  }
  s += `<path d="${stems}" style="fill:none;stroke:${LEAF[1]};stroke-width:1.2"/><path d="${leaves}" style="fill:${LEAF[2]}"/>${flowers}`;
  // fern fronds spilling over the rim
  for (let i = 0; i < 6; i++) {
    const side = i % 2 ? 1 : -1;
    const [lv, rib] = frond(r, rb * between(r, 0.9, 1.3), side * between(r, 0.9, 1.5), rb * 0.26, 9);
    s += `<g transform="translate(${fx(side * rb * between(r, 0.1, 0.6))} ${fx(c)}) rotate(${fx(side * between(r, 15, 50))})"><path d="${lv}" style="fill:${LEAF[i < 2 ? 0 : i < 4 ? 1 : 2]}"/><path d="${rib}" style="fill:none;stroke:${LEAF[0]};stroke-width:1"/></g>`;
  }
  // the bowl, of woven fibre
  s +=
    `<path d="M${fx(-rb)} ${fx(c)}A${fx(rb)} ${fx(rb * 0.78)} 0 0 0 ${fx(rb)} ${fx(c)}Z" style="fill:#b48a5c"/>` +
    `<path d="M${fx(-rb * 0.7)} ${fx(c + rb * 0.2)}l${fx(rb * 0.25)} ${fx(rb * 0.42)}M${fx(-rb * 0.3)} ${fx(c + rb * 0.1)}l${fx(rb * 0.2)} ${fx(rb * 0.62)}M${fx(rb * 0.15)} ${fx(c + rb * 0.1)}l${fx(-rb * 0.1)} ${fx(rb * 0.64)}M${fx(rb * 0.6)} ${fx(c + rb * 0.14)}l${fx(-rb * 0.22)} ${fx(rb * 0.5)}" style="stroke:#8f6a42;stroke-width:1.2;stroke-linecap:round"/>` +
    `<path d="M${fx(-rb * 1.04)} ${fx(c)}H${fx(rb * 1.04)}" style="stroke:#8f6a42;stroke-width:${fx(Math.max(1.5, rb * 0.07))};stroke-linecap:round"/>`;
  // and a mound of leaves on top
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (1 + (i + 0.5) / 9);
    s += `<path d="${blade(Math.cos(a) * rb * 0.3, c, Math.cos(a) * rb * 0.85, c + Math.sin(a) * rb * between(r, 0.4, 0.75), rb * 0.26, 0)}" style="fill:${LEAF[(i * 2) % 4]}"/>`;
  }
  return s;
}

// A butterfly from above, in a 40 x 32 box, its body up the middle: wing colour and edge colour.
function butterfly(wing, edge) {
  return (
    `<g style="fill:${wing};stroke:${edge};stroke-width:1.4;stroke-linejoin:round">` +
    '<path d="M20 15C16 5 7 0 3 4C0 10 6 16 20 17Z"/><path d="M20 15C24 5 33 0 37 4C40 10 34 16 20 17Z"/>' +
    '<path d="M20 17C13 16 7 20 8 26C11 31 17 27 20 20Z"/><path d="M20 17C27 16 33 20 32 26C29 31 23 27 20 20Z"/></g>' +
    `<g style="fill:${mix(wing, '#ffffff', 0.6)}"><circle cx="8" cy="8" r="1.6"/><circle cx="32" cy="8" r="1.6"/><circle cx="12" cy="24" r="1.2"/><circle cx="28" cy="24" r="1.2"/></g>` +
    '<path d="M20 10L17 4.5M20 10L23 4.5" style="fill:none;stroke:#3a2a22;stroke-width:.8;stroke-linecap:round"/>' +
    '<ellipse cx="20" cy="16.5" rx="1.5" ry="7" style="fill:#3a2a22"/>'
  );
}

const BUTTERFLIES = [
  butterfly('#f59a2e', '#7a3f12'),
  butterfly('#5aa9f5', '#1f4f8f'),
  butterfly('#f7e36a', '#9a7a14'),
  butterfly('#e36bb4', '#8a2463'),
  butterfly('#fdfaf3', '#8a8f86'),
];

/** A butterfly on the wing: its place, size, and the loop it flies (in px, from where it starts). */
function flit(r, x, y, size, M, kind, secs, delay) {
  // a random distance for one leg of the loop: up to 0.16 of the screen's
  // shorter side, either way
  const hop = () => `${fx(between(r, -1, 1) * M * 0.16)}px`;
  return el(
    'greenhouse-flit',
    {
      left: `${fx(x - size / 2)}px`,
      top: `${fx(y - size * 0.4)}px`,
      width: `${fx(size)}px`,
      height: `${fx(size * 0.8)}px`,
      '--x1': hop(),
      '--y1': hop(),
      '--x2': hop(),
      '--y2': hop(),
      '--x3': hop(),
      '--y3': hop(),
      '--a0': deg(between(r, -30, 30)),
      '--a1': deg(between(r, -60, 60)),
      '--a2': deg(between(r, -60, 60)),
      '--d': `${fx(secs)}s`,
      '--delay': `${fx(delay)}s`,
    },
    `<div class="greenhouse-wings" style="--d:${fx(between(r, 0.26, 0.4))}s"><svg viewBox="0 0 40 32">${kind}</svg></div>`
  );
}

/** A round cactus in a pot, s across, with ribs and a pink flower on top, standing on (0, 0) (as all of these do). */
const flowerCactus = (s) =>
  pot(s * 0.9, s * 0.55) +
  `<ellipse cx="0" cy="${fx(-s * 0.9)}" rx="${fx(s * 0.36)}" ry="${fx(s * 0.4)}" style="fill:${LEAF[1]}"/>` +
  `<path d="M0 ${fx(-s * 1.3)}V${fx(-s * 0.52)}M${fx(-s * 0.18)} ${fx(-s * 1.24)}Q${fx(-s * 0.3)} ${fx(-s * 0.9)} ${fx(-s * 0.16)} ${fx(-s * 0.54)}M${fx(s * 0.18)} ${fx(-s * 1.24)}Q${fx(s * 0.3)} ${fx(-s * 0.9)} ${fx(s * 0.16)} ${fx(-s * 0.54)}" style="fill:none;stroke:${LEAF[3]};stroke-width:${fx(Math.max(1, s * 0.03))}"/>` +
  put(orchidBloom(s * 0.34, '#ff8fb8', '#ffd84d'), 0, -s * 1.32, 1);

/** A snake plant: six stiff upright leaves in a pot. */
const snakePlant = (s) => {
  let d = '';
  [-0.5, -0.2, 0.1, 0.4, -0.35, 0.25].forEach((o, i) => {
    d += `<path d="${blade(o * s * 0.3, -s * 0.4, o * s * 0.9 + (i % 2 ? 1 : -1) * s * 0.05, -s * (1.5 - Math.abs(o) * 0.7 - (i > 3 ? 0.3 : 0)), s * 0.16, o * 0.12)}" style="fill:${LEAF[i % 2]};stroke:#d9cf6a;stroke-width:${fx(Math.max(0.8, s * 0.016))}"/>`;
  });
  return d + pot(s * 0.8, s * 0.5);
};

/** A succulent in a blue-grey pot: three rings of pale leaves, the smallest innermost. */
const succulent = (s) => {
  let d = pot(s * 0.95, s * 0.5, ['#9fb6c9', '#b9cbd9', '#7f97ab']);
  for (let ring = 0; ring < 3; ring++) {
    const n = 7 - ring * 2;
    for (let i = 0; i < n; i++) {
      const a = Math.PI * (1 + (i + 0.5) / n);
      const l = s * (0.52 - ring * 0.13);
      d += `<path d="${blade(0, -s * 0.5, Math.cos(a) * l, -s * 0.5 + Math.sin(a) * l * 0.8, l * 0.42, 0)}" style="fill:${['#8fc4ad', '#a9d6c0', '#c6e6d4'][ring]}"/>`;
    }
  }
  return d;
};

/** A watering can, seen from the side. */
const wateringCan = (s) =>
  put(
    '<path d="M40 22L59 7L56.5 4.5L39 15Z" style="fill:#93abc0"/>' +
      '<ellipse cx="58.5" cy="5.5" rx="2.2" ry="4.6" transform="rotate(38 58.5 5.5)" style="fill:#7f97ab"/>' +
      '<path d="M14 16C2 14 0 30 12 33" style="fill:none;stroke:#93abc0;stroke-width:2.6;stroke-linecap:round"/>' +
      '<path d="M13 13H41L43 40H11Z" style="fill:#a9bfd0"/>' +
      '<path d="M33 13H41L43 40H34Z" style="fill:#8aa3b8;fill-opacity:.6"/>' +
      '<path d="M12.2 22H41.8M11.6 31H42.4" style="stroke:#8aa3b8;stroke-width:1.2"/>' +
      '<ellipse cx="27" cy="13" rx="14" ry="2.6" style="fill:#c4d5e2"/>',
    -s * 0.5,
    -s * 0.68,
    s / 60
  );

/** A tray of six seedlings, each a stalk with two small leaves. */
const seedlings = (s) => {
  let d = `<path d="M${fx(-s * 0.6)} ${fx(-s * 0.2)}H${fx(s * 0.6)}L${fx(s * 0.54)} 0H${fx(-s * 0.54)}Z" style="fill:#6f5b47"/><rect x="${fx(-s * 0.56)}" y="${fx(-s * 0.24)}" width="${fx(s * 1.12)}" height="${fx(s * 0.07)}" style="fill:#4d3d2f"/>`;
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * s * 0.19;
    d += `<path d="M${fx(x)} ${fx(-s * 0.22)}v${fx(-s * 0.14)}" style="stroke:${LEAF[2]};stroke-width:1.2"/><path d="${blade(x, -s * 0.36, x - s * 0.08, -s * 0.44, s * 0.06)}${blade(x, -s * 0.36, x + s * 0.08, -s * 0.44, s * 0.06)}" style="fill:${LEAF[3]}"/>`;
  }
  return d;
};

/** A stack of three empty pots. */
const potStack = (s) =>
  put(pot(s * 0.8, s * 0.5), s * 0.05, -s * 0.5, 1) +
  put(pot(s * 0.8, s * 0.5), -s * 0.02, -s * 0.25, 1) +
  pot(s * 0.8, s * 0.5);

/** A fern in a pot: seven fronds arching out to both sides. */
const pottedFern = (r, s) => {
  let d = '';
  for (let i = 0; i < 7; i++) {
    const side = i % 2 ? 1 : -1;
    const [lv, rib] = frond(r, s * between(r, 0.8, 1.15), side * between(r, 0.5, 1.3), s * 0.22, 10);
    d += `<g transform="translate(0 ${fx(-s * 0.42)}) rotate(${fx(side * between(r, 4, 34))})"><path d="${lv}" style="fill:${LEAF[i % 3]}"/><path d="${rib}" style="fill:none;stroke:${LEAF[0]};stroke-width:1"/></g>`;
  }
  return d + pot(s * 0.8, s * 0.48);
};

/** A sack of compost, s across, tied at the neck, standing at (x, y). */
const sack = (x, y, s) =>
  `<path d="M${fx(x - s * 0.5)} ${fx(y)}C${fx(x - s * 0.62)} ${fx(y - s * 0.5)} ${fx(x - s * 0.4)} ${fx(y - s * 0.82)} ${fx(x - s * 0.14)} ${fx(y - s * 0.86)}L${fx(x - s * 0.2)} ${fx(y - s)}H${fx(x + s * 0.2)}L${fx(x + s * 0.14)} ${fx(y - s * 0.86)}C${fx(x + s * 0.4)} ${fx(y - s * 0.82)} ${fx(x + s * 0.62)} ${fx(y - s * 0.5)} ${fx(x + s * 0.5)} ${fx(y)}Z" style="fill:#d9c49a"/>` +
  `<path d="M${fx(x - s * 0.16)} ${fx(y - s * 0.86)}h${fx(s * 0.32)}" style="stroke:#9a7f52;stroke-width:${fx(Math.max(1, s * 0.05))};stroke-linecap:round"/>` +
  `<rect x="${fx(x - s * 0.22)}" y="${fx(y - s * 0.56)}" width="${fx(s * 0.44)}" height="${fx(s * 0.26)}" rx="${fx(s * 0.04)}" style="fill:${LEAF[2]};fill-opacity:.8"/>`;

/** A crate of slats, 1.2 s across, standing at (x, y): three to a side, nailed to a post at each end. */
function crate(x, y, s) {
  let g = `<rect x="${fx(x - s * 0.58)}" y="${fx(y - s * 0.6)}" width="${fx(s * 1.16)}" height="${fx(s * 0.58)}" style="fill:#7d5b38"/>`;
  for (let i = 0; i < 3; i++)
    g += `<rect x="${fx(x - s * 0.6)}" y="${fx(y - s * (0.62 - i * 0.215))}" width="${fx(s * 1.2)}" height="${fx(s * 0.19)}" style="fill:${i % 2 ? '#ae8455' : '#ba9062'}"/>`;
  let nails = '';
  for (const side of [-1, 1]) {
    g += `<rect x="${fx(x + side * s * 0.52 - s * 0.055)}" y="${fx(y - s * 0.64)}" width="${fx(s * 0.11)}" height="${fx(s * 0.64)}" style="fill:#94693f"/>`;
    for (let i = 0; i < 3; i++) nails += `M${fx(x + side * s * 0.52)} ${fx(y - s * (0.525 - i * 0.215))}h.01`;
  }
  return g + `<path d="${nails}" style="stroke:#5f4327;stroke-width:${fx(s * 0.032)};stroke-linecap:round"/>`;
}

// A ladybird walking to the right, in a 20 x 14 box: its legs, feelers and
// head, then its shell, with a shaded foot, spots and a shine.
const LADYBIRD =
  '<path d="M5.2 11.3L3.9 12.4 3.6 13.6M9.2 11.5L8.8 12.6 9.3 13.6M13 11.2L14.2 12.4 14.2 13.6" style="fill:none;stroke:#2a2224;stroke-width:.75;stroke-linecap:round;stroke-linejoin:round"/>' +
  '<path d="M17.3 6.9C17.5 5.5 18.2 4.6 19.2 4.4M16.2 6.4C16.1 5 16.6 3.9 17.5 3.4" style="fill:none;stroke:#2a2224;stroke-width:.42;stroke-linecap:round"/>' +
  '<path d="M12.6 6.4C16 5.2 18.8 7 18.8 9.3C18.8 11.3 17 12.1 14 11.8Z" style="fill:#2a2224"/>' +
  '<path d="M14.9 6.6C16.2 6.7 16.6 7.7 16 8.6L14.9 8.4Z" style="fill:#fff"/><circle cx="17.4" cy="8.7" r=".42" style="fill:#fff"/>' +
  '<path d="M1.1 11.3C.9 5.2 4.9 1 9.5 1C13.4 1 15.7 5.4 15.7 11.2C11.4 12.1 5.5 12.1 1.1 11.3Z" style="fill:#e23b2e"/>' +
  '<path d="M1.1 11.3C1.1 10.5 1.15 9.8 1.3 9.1C5.5 10.6 11.6 10.6 15.6 9.3Q15.7 10.2 15.7 11.2C11.4 12.1 5.5 12.1 1.1 11.3Z" style="fill:#b92b24"/>' +
  '<g style="fill:#2a2224"><ellipse cx="4.9" cy="6.9" rx="1.35" ry="1.5"/><ellipse cx="9.7" cy="4.4" rx="1.45" ry="1.35"/><ellipse cx="9.2" cy="8.7" rx="1.3" ry="1.2"/><ellipse cx="13.2" cy="7.2" rx="1" ry="1.35"/></g>' +
  '<path d="M3.6 4.7C4.4 3.5 5.5 2.7 6.8 2.2" style="fill:none;stroke:#fff;stroke-opacity:.6;stroke-width:.75;stroke-linecap:round"/>';

const IRON = '#b9ccb5';

/** The style of a bar of the ironwork, `w` px thick (never under 1). */
const bar = (w) => `fill:none;stroke:${IRON};stroke-width:${fx(Math.max(1, w))};stroke-linecap:round`;

const FAN_SPOKES = 12;

/** The fan window: spokes from a hub at (cx, y) and rings round it, rx px out to each side and ry px up. M sets how thick its bars are. */
function fanWindow(cx, y, rx, ry, M) {
  /** A half ring, `f` of the way out from its middle. */
  const arc = (f) =>
    `M${fx(cx - rx * f)} ${fx(y)}A${fx(rx * f)} ${fx(ry * f)} 0 0 1 ${fx(cx + rx * f)} ${fx(y)}`;
  let thin = arc(0.46) + arc(0.74);
  for (let i = 1; i < FAN_SPOKES; i++) {
    const a = Math.PI * (i / FAN_SPOKES);
    thin += `M${fx(cx - Math.cos(a) * rx * 0.2)} ${fx(y - Math.sin(a) * ry * 0.2)}L${fx(cx - Math.cos(a) * rx)} ${fx(y - Math.sin(a) * ry)}`;
  }
  // its glass is tinted, each colour in every other pane: two rings of them, and a rising sun in the hub
  const tints = { '#ffd0dc': '', '#fff0b8': '', '#cfe6f7': '', '#d9f0d0': '' };
  const colours = Object.keys(tints);
  /** The corner of a pane, `f` of the way out and `i` spokes round. */
  const at = (f, i) => {
    const a = Math.PI * (i / FAN_SPOKES);
    return `${fx(cx - Math.cos(a) * rx * f)} ${fx(y - Math.sin(a) * ry * f)}`;
  };
  for (let i = 0; i < FAN_SPOKES; i++)
    for (const [from, to, first] of [
      [0.2, 0.46, 0],
      [0.74, 1, 2],
    ])
      tints[colours[first + (i % 2)]] +=
        `M${at(from, i)}L${at(to, i)}A${fx(rx * to)} ${fx(ry * to)} 0 0 1 ${at(to, i + 1)}L${at(from, i + 1)}A${fx(rx * from)} ${fx(ry * from)} 0 0 0 ${at(from, i)}Z`;
  return (
    colours.map((c) => `<path d="${tints[c]}" style="fill:${c};fill-opacity:.5"/>`).join('') +
    `<path d="${thin}" style="${bar(M * 0.006)}"/>` +
    // the arch itself, and the hub
    `<path d="${arc(1)}" style="${bar(M * 0.016)}"/>` +
    `<path d="${arc(0.2)}Z" style="fill:#fff3c4;stroke:${IRON};stroke-width:${fx(Math.max(1, M * 0.009))}"/>`
  );
}

/**
 * The garden outside, pale with distance, seen through the glass down to
 * `foot`: trees, a lawn with a fountain in the middle, and a hedge of roses.
 * M: what its sizes are parts of.
 */
function gardenOutside(r, W, M, foot) {
  const lawn = foot - M * 0.085; // where the grass begins
  const parts = { '#e4f0e0': '', '#d8e9d6': '', '#cbe1cb': '', '#c8d8c2': '', '#bcd9bd': '' };
  const [far, mid, near, trunk, hedge] = Object.keys(parts);
  /** A tree with a lumpy round head, q px from its middle to its edge, its foot at (x, y). */
  const tree = (colour, x, y, q, tall) => {
    const top = y - tall;
    parts[colour] +=
      oval(x, top, q, q * 0.95) +
      oval(x - q * 0.62, top + q * 0.42, q * 0.66, q * 0.62) +
      oval(x + q * 0.6, top + q * 0.46, q * 0.7, q * 0.62) +
      oval(x - q * 0.34, top - q * 0.5, q * 0.6, q * 0.56);
    parts[trunk] +=
      `M${fx(x - q * 0.09)} ${fx(y)}L${fx(x - q * 0.05)} ${fx(top + q * 0.4)}H${fx(x + q * 0.05)}L${fx(x + q * 0.09)} ${fx(y)}Z`;
  };
  for (let x = -M * 0.04; x < W + M * 0.1; x += M * between(r, 0.1, 0.16)) {
    const q = M * between(r, 0.075, 0.12);
    parts[far] += oval(x, lawn - q * 0.5, q, q * 1.1);
  }
  // poplars in pairs, then trees with trunks, leaving the middle clear for the fountain
  for (const [f, tall] of [
    [0.35, 0.34],
    [0.41, 0.28],
    [0.6, 0.3],
    [0.66, 0.36],
  ])
    parts[mid] += oval(W * f, lawn - M * tall * 0.5, M * 0.026, M * tall * 0.54);
  for (const [f, q, tall, colour] of [
    [0.06, 0.12, 0.2, mid],
    [0.2, 0.1, 0.15, near],
    [0.8, 0.11, 0.17, near],
    [0.95, 0.13, 0.22, mid],
  ])
    tree(colour, W * f, lawn + M * 0.012, M * q, M * tall);
  // the hedge, clipped flat
  const h = M * 0.045;
  for (const [x0, x1] of [
    [-M * 0.02, W / 2 - M * 0.17],
    [W / 2 + M * 0.17, W + M * 0.02],
  ])
    parts[hedge] +=
      `M${fx(x0)} ${fx(foot)}V${fx(foot - h)}Q${fx(x0)} ${fx(foot - h * 1.2)} ${fx(x0 + h * 0.3)} ${fx(foot - h * 1.2)}H${fx(x1 - h * 0.3)}Q${fx(x1)} ${fx(foot - h * 1.2)} ${fx(x1)} ${fx(foot - h)}V${fx(foot)}Z`;
  const roses = { '#f2c4d9': '', '#fbe9ee': '' };
  for (let x = M * 0.03, k = 0; x < W; x += M * between(r, 0.035, 0.06), k++)
    if (Math.abs(x - W / 2) > M * 0.19)
      roses[k % 2 ? '#fbe9ee' : '#f2c4d9'] += oval(
        x,
        foot - h * between(r, 0.3, 1.05),
        M * 0.0085,
        M * 0.0085
      );
  // the fountain: two bowls on a stem, and the water falling from each
  const u = M * 0.01;
  const stone = `M-8.500 0L-7 -3.400H7L8.500 0ZM-1.300 -3H1.300L.9 -9H-.9ZM-5.200 -10.400H5.200Q4 -7.600 0 -7.600Q-4 -7.600 -5.200 -10.400ZM-.8 -10H.8V-14H-.8ZM-2.700 -15.200H2.700Q2 -13.400 0 -13.400Q-2 -13.400 -2.700 -15.200Z`;
  const water =
    'M0-15.500V-18.500M-.1-18.300Q-1.200-20.300-2.300-15.600M.1-18.300Q1.200-20.300 2.300-15.600M-.1-18.300Q-.6-20.600-1.100-15.800M.1-18.300Q.6-20.600 1.100-15.800M-2.600-15.200Q-3.900-15-4.100-10.800M2.600-15.200Q3.900-15 4.100-10.800M-2-15.200Q-2.900-14.500-3-10.800M2-15.200Q2.900-14.500 3-10.800M-5.100-10.400Q-6.500-10-6.700-3.600M5.100-10.400Q6.500-10 6.700-3.600M-4.400-10Q-5.500-9.500-5.600-3.600M4.400-10Q5.500-9.500 5.600-3.600M-3.400-9.500Q-4.300-9-4.400-3.600M3.400-9.500Q4.300-9 4.400-3.600';
  /** A drawing for each colour in a list of them: { colour: path data }. */
  const paths = (list) => Object.entries(list).map(([c, d]) => `<path d="${d}" style="fill:${c}"/>`);
  const [a, b, c, d, e] = paths(parts);
  return (
    a +
    b +
    d +
    c +
    `<rect y="${fx(lawn)}" width="${fx(W)}" height="${fx(foot - lawn + 1)}" style="fill:#e0efcf"/><path d="M${fx(W / 2 - M * 0.05)} ${fx(lawn)}H${fx(W / 2 + M * 0.05)}L${fx(W / 2 + M * 0.13)} ${fx(foot)}H${fx(W / 2 - M * 0.13)}Z" style="fill:#f1ede0"/>` +
    `<g transform="translate(${fx(W / 2)} ${fx(foot - M * 0.02)}) scale(${fx(u)})"><path d="${water}" style="fill:none;stroke:#fff;stroke-width:.42;stroke-linecap:round"/><path d="${stone}" style="fill:#cdd8ce"/></g>` +
    e +
    paths(roses).join('')
  );
}

/** The low brick wall from `y` down, and the stone sill along its top. M sets how big its bricks are. */
function brickWall(W, H, y, M) {
  const [bw, bh] = [M * 0.08, M * 0.03];
  let mortar = '';
  for (let row = 0, at = y + bh; at < H; row++, at += bh) {
    mortar += `M0 ${fx(at)}H${fx(W)}`;
    for (let x = (row % 2 ? 0 : bw / 2) + ((W / 2) % bw); x < W; x += bw)
      mortar += `M${fx(x)} ${fx(at - bh)}v${fx(bh)}`;
  }
  return (
    `<rect y="${fx(y)}" width="${fx(W)}" height="${fx(H - y)}" style="fill:#ecd9c8"/>` +
    `<path d="${mortar}" style="fill:none;stroke:#f8efe5;stroke-width:1.4"/>` +
    `<rect y="${fx(y - M * 0.012)}" width="${fx(W)}" height="${fx(M * 0.024)}" rx="${fx(M * 0.006)}" style="fill:#dfe7da"/>`
  );
}

/** The potting bench, its top at y, with spare pots, sacks and crates on the shelf under it. M sets how thick it is. */
function pottingBench(r, W, H, M, y) {
  let front = '';
  const bt = Math.max(4, M * 0.022); // the top's thickness
  const under = H - y - bt; // the space beneath it
  const apron = under * 0.2;
  const shelf = H - Math.max(3, under * 0.14);
  // under the bench: the wall in its shade, and a shelf of spare pots, a sack of compost, a crate
  front += `<rect y="${fx(y + bt)}" width="${fx(W)}" height="${fx(under)}" style="fill:#c9b29b"/>`;
  const lw = Math.max(4, M * 0.03); // how wide its legs are
  const spans = Math.max(2, Math.round(W / (M * 0.55)));
  const legs = Array.from({ length: spans + 1 }, (_, i) => (W - lw) * (i / spans));
  {
    const s = Math.min(M * 0.085, (shelf - y - bt - apron) * 0.95);
    const n = Math.max(3, Math.round(W / (M * 0.3)));
    for (let i = 0; i < n; i++) {
      let x = (W * (i + between(r, 0.25, 0.75))) / n;
      // (not behind a leg)
      for (const leg of legs) {
        const off = x - leg - lw / 2;
        const clear = s * 0.72 + lw / 2;
        if (Math.abs(off) < clear) x += (off < 0 ? -clear : clear) - off;
      }
      const kind = i % 3;
      if (kind === 0) {
        front +=
          put(pot(s * 0.8, s * 0.5), x, shelf, 1) +
          put(pot(s * 0.8, s * 0.5), x + s * 0.04, shelf - s * 0.26, 1);
      } else if (kind === 1) {
        front += sack(x, shelf, s);
      } else {
        front += crate(x, shelf, s);
      }
    }
  }
  // its legs, the shelf, the board under the top, and the top itself
  front +=
    `<rect y="${fx(shelf)}" width="${fx(W)}" height="${fx(H - shelf)}" style="fill:#b78a5e"/>` +
    `<g style="fill:#a67c52">${legs.map((x) => `<rect x="${fx(x)}" y="${fx(y + bt)}" width="${fx(lw)}" height="${fx(under)}"/>`).join('')}</g>` +
    `<rect y="${fx(y + bt)}" width="${fx(W)}" height="${fx(apron)}" style="fill:#c0935f"/>` +
    `<path d="M0 ${fx(y + bt + apron)}H${fx(W)}" style="stroke:#946a42;stroke-opacity:.55;stroke-width:1.2"/>` +
    `<rect y="${fx(y)}" width="${fx(W)}" height="${fx(bt)}" style="fill:#d9b182"/>` +
    `<path d="M0 ${fx(y + bt)}H${fx(W)}" style="stroke:#946a42;stroke-opacity:.6;stroke-width:1.2"/>`;
  return front;
}

// A rainbow: six bands arching across a 100 x 50 box.
const RAINBOW = ['#ff8a8a', '#ffc27a', '#fff09a', '#a9e6a3', '#9ccdf7', '#c7a9f2']
  .map((c, i) => {
    const R = 48.5 - i * 2.4;
    return `<path d="M${fx(50 - R)} 50A${fx(R)} ${fx(R)} 0 0 1 ${fx(50 + R)} 50" style="fill:none;stroke:${c};stroke-width:2.5;stroke-linecap:butt"/>`;
  })
  .join('');

// The flowers that spring up in the win, each on its stem with its foot at (0, 0), about 100 tall.
const SPRUNG = (() => {
  /** A stem `h` tall with a leaf to each side, and what grows on top of it. */
  const stem = (h, head) =>
    `<path d="M0 0C3 ${-h * 0.4} -3 ${-h * 0.7} 0 ${-h}" style="fill:none;stroke:${LEAF[1]};stroke-width:3;stroke-linecap:round"/><path d="M1 ${-h * 0.2}C14 ${-h * 0.26} 20 ${-h * 0.42} 22 ${-h * 0.56}C10 ${-h * 0.5} 3 ${-h * 0.38} 1 ${-h * 0.2}ZM0 ${-h * 0.34}C-13 ${-h * 0.4} -18 ${-h * 0.54} -19 ${-h * 0.66}C-9 ${-h * 0.6} -2 ${-h * 0.5} 0 ${-h * 0.34}Z" style="fill:${LEAF[2]}"/><g transform="translate(0 ${-h})">${head}</g>`;
  /** Petals all round, `n` of them, `long` by `wide`, and an eye. */
  const daisy = (n, long, wide, c, shade, eye) =>
    `<path d="${Array.from({ length: n }, (_, k) => oval(...go(0, 0, (k * 360) / n, long * 0.62), wide / 2, long / 2, (k * 360) / n)).join('')}" style="fill:${c};stroke:${shade};stroke-width:1"/><circle r="${long * 0.27}" style="fill:${eye}"/>`;
  return [
    stem(78, daisy(11, 19, 8, '#ffffff', '#dfe6e4', '#ffd84d')),
    stem(
      84,
      '<path d="M-14 -20C-16 -5 -9 6 0 6C9 6 16 -5 14 -20C10 -14 6 -13 0 -24C-6 -13 -10 -14 -14 -20Z" style="fill:#ec5a93"/><path d="M0 -24C-6 -14 -5 -2 0 6C5 -2 6 -14 0 -24Z" style="fill:#ff8fb8"/>'
    ),
    stem(70, daisy(8, 20, 13, '#f58ac0', '#d95fa0', '#fff0a8')),
    stem(88, daisy(6, 19, 14, '#ffd54f', '#e8b52c', '#b8742a')),
    stem(74, daisy(9, 18, 10, '#c79bf0', '#a474d6', '#fff0a8')),
  ];
})();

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
 * A <div> of a scene, as HTML (greenhouse.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'greenhouse-full') =>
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
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
function go(x, y, a, d) {
  return [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];
}

/** Something standing in the middle of a box `size` px across, its foot `down` of the way down. */
const inPot = (size, thing, down = 0.98) => box(size, size, screen(put(thing, size / 2, size * down, 1)));

/** Something growing from (0, 0), nodding from there: `down` of the way down a box `size` px across, `over` of it to the side. */
const nodding = (size, down, inner, over) =>
  sprite(
    'greenhouse-sway',
    0,
    0,
    size,
    size,
    `${fx(-size * (0.5 + over))} ${fx(-size * down)} ${fx(size)} ${fx(size)}`,
    inner,
    {
      'transform-origin': `${fx((0.5 + over) * 100)}% ${fx(down * 100)}%`,
      '--d': '5s',
      '--delay': '0s',
      '--turn': '3deg',
    }
  );

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="greenhouse ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#e6f2f1, #eef6ea 45%, #f4f9ee)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'orchid', name: { en: 'Orchid', es: 'Orquídea' }, draw: (s) => pottedOrchid(s) },
  {
    id: 'blue-butterfly',
    name: { en: 'Blue butterfly', es: 'Mariposa azul' },
    draw: (s) => butterflyAt(s, 1),
  },
  {
    id: 'window',
    name: { en: 'Fan window', es: 'Ventana de abanico' },
    fills: true,
    wide: true,
    draw: (w, h) => archWindow(w, h),
  },
  { id: 'basket', name: { en: 'Hanging basket', es: 'Cesta colgante' }, draw: (s) => hangingBasket(s) },
  { id: 'cactus', name: { en: 'Cactus in flower', es: 'Cactus en flor' }, draw: (s) => roundCactus(s) },
  { id: 'monstera', name: { en: 'Monstera leaf', es: 'Hoja de monstera' }, draw: (s) => monsteraLeaf(s) },
  {
    id: 'orange-butterfly',
    name: { en: 'Orange butterfly', es: 'Mariposa naranja' },
    draw: (s) => butterflyAt(s, 0),
  },
  {
    id: 'garden',
    name: { en: 'Garden', es: 'Jardín' },
    fills: true,
    wide: true,
    draw: (w, h) => garden(w, h),
  },
  { id: 'daisy', name: { en: 'Daisy', es: 'Margarita' }, draw: (s) => flower(s, 0) },
  { id: 'watering-can', name: { en: 'Watering can', es: 'Regadera' }, draw: (s) => waterCan(s) },
  {
    id: 'white-orchid',
    name: { en: 'White orchid', es: 'Orquídea blanca' },
    draw: (s) => pottedOrchid(s, '#f8e9f4', '#c2378f'),
  },
  {
    id: 'bench',
    name: { en: 'Potting bench', es: 'Mesa de cultivo' },
    fills: true,
    wide: true,
    draw: (w, h) => bench(w, h),
  },
  { id: 'tulip', name: { en: 'Tulip', es: 'Tulipán' }, draw: (s) => flower(s, 1) },
  { id: 'ladybird', name: { en: 'Ladybug', es: 'Mariquita' }, draw: (s) => ladybird(s) },
  { id: 'snake-plant', name: { en: 'Snake plant', es: 'Sansevieria' }, draw: (s) => tallSnakePlant(s) },
  {
    id: 'yellow-butterfly',
    name: { en: 'Yellow butterfly', es: 'Mariposa amarilla' },
    draw: (s) => butterflyAt(s, 2),
  },
  { id: 'cosmos', name: { en: 'Cosmos', es: 'Cosmos' }, draw: (s) => flower(s, 2) },
  { id: 'succulent', name: { en: 'Succulent', es: 'Suculenta' }, draw: (s) => pottedSucculent(s) },
  {
    id: 'orchid-flower',
    name: { en: 'Orchid flower', es: 'Flor de orquídea' },
    draw: (s) => orchidFlower(s),
  },
  { id: 'fern', name: { en: 'Potted fern', es: 'Helecho en maceta' }, draw: (s) => fern(s) },
  {
    id: 'rainbow',
    name: { en: 'Rainbow', es: 'Arcoíris' },
    fills: true,
    wide: true,
    draw: (w, h) => rainbow(w, h),
  },
  { id: 'palm', name: { en: 'Palm frond', es: 'Hoja de palmera' }, draw: (s) => palmFrond(s) },
  {
    id: 'pink-butterfly',
    name: { en: 'Pink butterfly', es: 'Mariposa rosa' },
    draw: (s) => butterflyAt(s, 3),
  },
  { id: 'seedlings', name: { en: 'Seedlings', es: 'Plántulas' }, draw: (s) => seedlingTray(s) },
  { id: 'fuchsia', name: { en: 'Fuchsia', es: 'Fucsia' }, draw: (s) => fuchsiaFlower(s) },
  { id: 'pots', name: { en: 'Stack of pots', es: 'Pila de macetas' }, draw: (s) => stackedPots(s) },
  {
    id: 'white-butterfly',
    name: { en: 'White butterfly', es: 'Mariposa blanca' },
    draw: (s) => butterflyAt(s, 4),
  },
  { id: 'compost', name: { en: 'Sack of compost', es: 'Saco de compost' }, draw: (s) => compost(s) },
  { id: 'crate', name: { en: 'Wooden crate', es: 'Caja de madera' }, draw: (s) => woodenCrate(s) },
];
