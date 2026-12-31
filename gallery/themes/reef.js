/*! Reef, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A coral garden in warm, shallow water: corals and sea fans swaying, clownfish
// by their anemone, a seahorse, a clam with a pearl, fish about their business,
// a turtle passing and the sun coming down in shafts. It's all SVG, moved by
// CSS.
//
// To use it in a project of your own, copy this file and reef.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="reef.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, seahorse } from './reef.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = seahorse(200); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, seahorse, turtle, coralGarden, clownfish,
// clam, fishShoal, parrotfish, seaStar, coral, manta, fan, butterflyfish,
// brain, crab, bubbles.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(81), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="reef reef-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/** Reef: a coral garden in warm, shallow water: fans and anemones swaying, fish about their business, a turtle passing, the sun coming down in shafts. */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const floor = H - Math.max(M * 0.2, H * 0.15); // where the sand begins
  layout.reefFloor = floor;

  // ---- far off: the reef going away into the blue ----
  let far =
    '<defs>' +
    '<linearGradient id="reef-shaft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dbe8ff" stop-opacity=".3"/><stop offset="1" stop-color="#dbe8ff" stop-opacity="0"/></linearGradient>' +
    '<linearGradient id="reef-sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8f93cb"/><stop offset="1" stop-color="#6a6ea9"/></linearGradient>' +
    '</defs>';
  {
    // a far ridge of the reef: a lumpy line of `n` points at about the height
    // y, rising up to `amp` above it (more at the sides), filled down to the
    // bottom of the screen
    const ridge = (y, amp, fill, n) => {
      const pts = [[-M * 0.1, H]];
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        // (higher at the sides than in the middle, like the near reef)
        const side = 0.45 + Math.abs(t - 0.5) * 1.5;
        pts.push([W * t + between(r, -0.04, 0.04) * W, y - amp * side * between(r, 0.4, 1)]);
      }
      pts.push([W + M * 0.1, H]);
      return `<path d="${lumps(pts)}Z" style="fill:${fill}"/>`;
    };
    // (on a tall screen the far reef stands higher, so the water isn't empty)
    far += ridge(
      floor - M * 0.1,
      Math.max(M * 0.3, H * 0.25),
      '#34478f',
      Math.max(6, Math.round(W / (M * 0.14)))
    );
    // sea fans on it, small with distance
    for (let i = 0; i < Math.round(W / (M * 0.22)); i++) {
      const x = W * between(r, 0.02, 0.98);
      if (x > W * 0.36 && x < W * 0.64) continue;
      far += put(
        seaFan(r, M * between(r, 0.08, 0.14), '#3d54a2'),
        x,
        floor - M * between(r, 0.1, 0.2) - Math.abs(x / W - 0.5) * Math.max(0, H * 0.25 - M * 0.3),
        1
      );
    }
    far += ridge(
      floor - M * 0.03,
      Math.max(M * 0.2, H * 0.15),
      '#2c3c80',
      Math.max(5, Math.round(W / (M * 0.2)))
    );
  }

  // ---- the sand ----
  let sand = `<path d="M0 ${fx(floor + M * 0.015)}C${fx(W * 0.25)} ${fx(floor - M * 0.02)} ${fx(W * 0.4)} ${fx(floor + M * 0.025)} ${fx(W * 0.6)} ${fx(floor + M * 0.005)}C${fx(W * 0.8)} ${fx(floor - M * 0.018)} ${fx(W * 0.9)} ${fx(floor + M * 0.01)} ${fx(W)} ${fx(floor)}V${fx(H)}H0Z" style="fill:url(#reef-sand)"/>`;
  // ripples in the sand
  {
    let d = '';
    for (let i = 0; i < Math.round(W / 16); i++) {
      const t = Math.pow(r(), 0.8);
      const y = floor + (H - floor) * (0.12 + t * 0.85);
      const w = M * (0.03 + t * 0.07) * between(r, 0.6, 1.2);
      const x = r() * W;
      d += `M${fx(x)} ${fx(y)}q${fx(w / 2)} ${fx(-M * 0.008)} ${fx(w)} 0`;
    }
    sand += `<path d="${d}" style="fill:none;stroke:#5c609c;stroke-opacity:.55;stroke-width:1.2;stroke-linecap:round"/>`;
  }
  // ---- the near reef ----
  let art = '';
  // The outcrops: one each side (the left the bigger), and on a wide screen a
  // low one between. Things that sway are kept apart, to be pieces of their own.
  const crops = [
    { x: W * 0.1, s: 1 },
    { x: W * 0.9, s: 0.9 },
  ];
  if (wide) crops.push({ x: W * 0.57, s: 0.56 });
  const sway = []; // [x, y, w, h, inner, seconds, degrees]
  let nearer = ''; // (what stands in front of those: the tubes beside the anemone)
  const base = floor + M * 0.05;
  const ROCK = ['#4a5aa0', '#6f80c6', '#333f7c'];
  // What grows on each: [what, where (0 the screen's edge, 1 the inward end),
  // how big (in Ms), its colour, how far down the front of the rock it is]
  const GARDEN = [
    [
      ['branch', 0.44, 0.3, '#ff8f7f', 0],
      ['table', 0.07, 0.2, '#c9a8ff', 0.05],
      ['sponge', 0.7, 0.14, '#ffd166', 0, 3],
      ['branch', 0.27, 0.13, '#e667a5', 0.18],
      ['fan', 0.17, 0.27, '#b592ff', 0.12, 5.5],
      ['fan', 0.58, 0.15, '#ff7d8c', 0.16, 4.4],
      ['brain', 0.76, 0.17, '#f0a95a', 0.32],
    ],
    [
      ['branch', 0.46, 0.25, '#ffa64d', 0],
      ['table', 0.05, 0.18, '#ffab8f', 0],
      ['fan', 0.24, 0.23, '#e667a5', 0.1, 5],
      ['sponge', 0.88, 0.12, '#8fc6ff', 0.1, 2],
      ['anemone', 0.68, 0.15, '#ff9ecb', 0.2],
      ['brain', 0.3, 0.15, '#f29ab0', 0.36],
    ],
    [
      ['branch', 0.26, 0.19, '#ff8f7f', 0.05],
      ['sponge', 0.8, 0.1, '#c9a8ff', 0.05, 3],
      ['brain', 0.54, 0.18, '#f2c14e', 0.26],
    ],
  ];
  // each outcrop, and what grows on it
  crops.forEach((crop, ci) => {
    const rw = M * 0.64 * crop.s;
    const rh = M * 0.25 * crop.s;
    const { svg, top } = rock(r, rw, rh, ...ROCK);
    art += put(svg, crop.x, base, 1);
    // (they're spread over the part of the outcrop that is on the screen, so
    // nothing is planted out of sight on a narrow one; the right-hand one is
    // mirrored)
    const [from, to] = [Math.max(crop.x - rw / 2, 0), Math.min(crop.x + rw / 2, W)];
    /**
     * Where a thing `w` px wide at its foot stands, `u` of the way inward along the outcrop (0 to
     * 1) and `down` of its height below its top edge: low enough for all of its foot to be on the
     * rock.
     */
    const seat = (u, w, down) => {
      const x = ci === 1 ? to - u * (to - from) : from + u * (to - from);
      const up = Math.min(...[-0.5, 0, 0.5].map((k) => top(x + k * w - crop.x)));
      return [x, base - Math.max(0, up * 0.95 - down * rh)];
    };
    for (const [what, u, size, colour, down, more] of GARDEN[ci]) {
      const s = size * M;
      const foot =
        s * { branch: 0.24, table: 0.26, sponge: 0.22 * more, fan: 0.06, brain: 1, anemone: 0.84 }[what];
      const [x, y] = seat(u, foot, down);
      if (what !== 'fan')
        art += `<ellipse cx="${fx(x)}" cy="${fx(y + s * 0.015)}" rx="${fx(foot * 0.62)}" ry="${fx(foot * 0.1 + M * 0.004)}" style="fill:#27306b;fill-opacity:.5"/>`;
      if (what === 'branch') art += put(branchCoral(r, s, colour, size < 0.15 ? 1.15 : 1), x, y, 1);
      else if (what === 'table') art += put(tableCoral(r, s, colour), x, y, 1);
      else if (what === 'sponge') {
        const tubes = sponge(r, more, s, colour);
        const [sw, sh] = [s * more * 0.6, s * 1.3]; // (how much room they take)
        if (ci === 1)
          nearer += sprite(
            'reef-shape',
            x - sw / 2,
            y - s * 1.2,
            sw,
            sh,
            `${fx(-sw / 2)} ${fx(-s * 1.2)} ${fx(sw)} ${fx(sh)}`,
            tubes
          );
        else art += put(tubes, x, y, 1);
      } else if (what === 'brain') art += put(brainCoral(r, s, s * 0.52, colour), x, y, 1);
      // a sea fan goes with the pieces that move with the water, put on the page later
      else if (what === 'fan') sway.push([x, y + s * 0.03, s * 1.9, s, seaFan(r, s, colour), more, 2.4]);
      else {
        // the anemone: its foot here, its arms a piece that sways
        art +=
          `<path d="M${fx(x - s * 0.42)} ${fx(y)}C${fx(x - s * 0.36)} ${fx(y - s * 0.1)} ${fx(x - s * 0.36)} ${fx(y - s * 0.16)} ${fx(x - s * 0.4)} ${fx(y - s * 0.22)}H${fx(x + s * 0.4)}C${fx(x + s * 0.36)} ${fx(y - s * 0.16)} ${fx(x + s * 0.36)} ${fx(y - s * 0.1)} ${fx(x + s * 0.42)} ${fx(y)}Q${fx(x)} ${fx(y + s * 0.09)} ${fx(x - s * 0.42)} ${fx(y)}Z" style="fill:#b9508a"/>` +
          `<path d="M${[-0.27, -0.13, 0.01, 0.15, 0.28].map((k) => `${fx(x + k * s)} ${fx(y - s * 0.17)}V${fx(y - s * 0.01)}`).join('M')}" style="fill:none;stroke:#8f3a70;stroke-width:${fx(s * 0.025)};stroke-linecap:round"/>`;
        sway.push([
          x,
          y - s * 0.19,
          s * 1.5,
          s * 0.75,
          arms(r, 19, s * 0.6, 0.95, s * 0.7, colour, '#fff0f7'),
          3.6,
          5,
          'anemone',
        ]);
        layout.anemone = [x, y - s * 0.5];
      }
    }
  });
  // small corals along the very front, and sea grass that sways
  let front = '';
  const taken = []; // where something already is: [x, y, how far round it]
  // (in the middle of the sand there's a clam, with none of them in front of it)
  let clamX = 0;
  {
    const y = H + M * 0.01;
    const n = Math.max(3, Math.round(W / (M * 0.3)));
    const row = Array.from({ length: n }, (_, i) => {
      // (one of them: [where, its drawing, how long it takes to sway if it's grass])
      const x = (W * (i + between(r, 0.2, 0.8))) / n;
      const kind = (i + (wide ? 1 : 0)) % 3;
      if (kind === 0)
        return [
          x,
          branchCoral(r, M * between(r, 0.1, 0.14), pick(r, ['#ff8f7f', '#e667a5', '#ffa64d']), 1.2),
        ];
      if (kind === 1) return [x, brainCoral(r, M * 0.13, M * 0.07, pick(r, ['#f0a95a', '#f29ab0']))];
      return [x, arms(r, 7, M * 0.16, 0.5, M * 0.07, '#7fcf9a', ''), between(r, 4, 6)];
    });
    /** How far the nearest of them is from a place across the window, up to as much room as the clam needs. */
    const room = (at) => Math.min(M * 0.17, ...row.map(([x]) => Math.abs(x - at * W)));
    const spots = [0.52, 0.48, 0.44, 0.56, 0.4];
    clamX = W * spots.reduce((a, b) => (room(b) > room(a) ? b : a));
    for (const [x0, inner, secs] of row) {
      // (one that still is too near makes way)
      const x = Math.abs(x0 - clamX) < M * 0.17 ? clamX + Math.sign(x0 - clamX || 1) * M * 0.17 : x0;
      taken.push([x, y - M * 0.03, M * 0.1]);
      if (secs) sway.push([x, y, M * 0.2, M * 0.17, inner, secs, 4, 'grass']);
      else front += put(inner, x, y, 1);
    }
  }
  // on the open sand: a clam, starfish, urchins, pebbles, and room for the crab to walk
  /** A height on the sand: 0 where the sea floor begins, 1 the bottom of the screen. */
  const sandY = (t) => floor + (H - floor) * t;
  const crab = wide ? [W * 0.28, W * 0.42] : [W * 0.36, W * 0.6];
  taken.push([(crab[0] + crab[1]) / 2, sandY(0.33), (crab[1] - crab[0]) / 2 + M * 0.03]);
  layout.clam = [clamX, sandY(wide ? 0.68 : 0.58)];
  taken.push([...layout.clam, M * 0.1]);
  art += put(CLAM, ...layout.clam, M * 0.0015);
  /**
   * A free spot on the sand for something with `R` px round it: [x, y], or nothing if there's none
   * left. low, high: how far down the sand to look (see sandY).
   */
  const spot = (R, low = 0.45, high = 0.92) => {
    for (let k = 0; k < 40; k++) {
      const [x, y] = [W * between(r, 0.05, 0.95), sandY(between(r, low, high))];
      // (seen at a slant, so things can be closer one behind another than side by side)
      if (taken.some(([tx, ty, tr]) => Math.hypot(x - tx, (y - ty) * 1.7) < tr + R)) continue;
      taken.push([x, y, R]);
      return [x, y];
    }
  };
  /**
   * Put a thing (`inner`, drawn about (0, 0)) on the sand, if there's a free spot for it (R, low,
   * high: see spot).
   */
  const strew = (R, inner, low, high) => {
    const at = spot(R, low, high);
    if (at) art += put(inner, ...at, 1);
  };
  strew(M * 0.045, starfish(M * 0.034, '#ff8f7f'));
  strew(M * 0.036, starfish(M * 0.026, '#ffd166'));
  if (wide) strew(M * 0.04, starfish(M * 0.03, '#e88bd0'));
  for (let i = 0; i < 4; i++) {
    const R = M * between(r, 0.013, 0.018);
    strew(R * 4, urchin(R));
  }
  for (let i = 0; i < 9; i++) {
    // pebbles and shells
    const q = M * between(r, 0.006, 0.013);
    strew(
      q * 1.6,
      `<ellipse rx="${fx(q * 1.4)}" ry="${fx(q)}" style="fill:${pick(r, ['#a9a6d6', '#c9b7d9', '#7a7db8'])}"/><ellipse cx="${fx(-q * 0.4)}" cy="${fx(-q * 0.35)}" rx="${fx(q * 0.5)}" ry="${fx(q * 0.25)}" style="fill:#fff;fill-opacity:.3"/>`,
      0.3,
      0.97
    );
  }

  // ---- now the layers, back to front ----
  let h = el('reef-glow', {
    background: `radial-gradient(ellipse 80% 42% at 32% 0%, rgba(190, 214, 255, .5), transparent 72%), linear-gradient(#5a76cf, #3c52a2 34%, #2c3b80 68%, #232f6b)`,
  });
  // the surface, seen from underneath: two bands of ripples sliding past each other
  for (let i = 0; i < 2; i++) {
    const sh = M * (i ? 0.035 : 0.06);
    const n = 9;
    let d = `M0 0H2000V${fx(sh * 0.4)}`;
    // the same row of scallops twice, so sliding by half its width joins up
    const amps = Array.from({ length: n }, () => between(r, 0.5, 1));
    for (let k = n * 2 - 1; k >= 0; k--) {
      const x1 = (k * 1000) / n;
      d += `Q${fx(x1 + 500 / n)} ${fx(sh * 0.4 + sh * 0.6 * amps[k % n])} ${fx(x1)} ${fx(sh * 0.4)}`;
    }
    h += el(
      `reef-surface${i ? ' reef-rev' : ''}`,
      { height: `${fx(sh)}px`, '--d': `${i ? 34 : 26}s` },
      `<svg viewBox="0 0 2000 ${fx(sh)}" preserveAspectRatio="none" style="width:100%;height:100%"><path d="${d}Z" style="fill:#dfeaff;fill-opacity:${i ? 0.24 : 0.14}"/></svg>`
    );
  }
  h += screen(far);
  // shafts of sunlight, leaning and slowly swinging
  for (let i = 0; i < 5; i++) {
    const sw = M * between(r, 0.1, 0.2);
    const sh = H * between(r, 0.62, 0.9);
    h += el(
      'reef-shaft',
      {
        left: `${fx(W * (0.04 + i * 0.2 + between(r, -0.04, 0.04)) - sw / 2)}px`,
        width: `${fx(sw)}px`,
        height: `${fx(sh)}px`,
        '--a': deg(between(r, 6, 13)),
        '--o': fx(between(r, 0.5, 1)),
        '--d': `${fx(between(r, 7, 12))}s`,
        '--delay': `${fx(-r() * 12)}s`,
      },
      '<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="width:100%;height:100%"><path d="M38 0H62L100 100H0Z" style="fill:url(#reef-shaft)"/></svg>'
    );
  }
  // a manta ray passing far overhead
  {
    const mw = M * 0.3;
    h += el(
      'reef-swim',
      {
        top: `${fx(H * 0.07)}px`,
        width: `${fx(mw)}px`,
        height: `${fx(mw * 0.75)}px`,
        '--w': `${fx(mw)}px`,
        '--d': '95s',
        '--delay': '-30s',
        '--rs': 0.14,
      },
      `<div class="reef-flap" style="--d:3.4s"><svg viewBox="0 0 80 60" style="fill:#2f4190;stroke:#2f4190">${MANTA}</svg></div>`
    );
  }
  // a shoal a long way off, dark against the light
  {
    const sw = M * 0.42;
    const sh = M * 0.16;
    h += el(
      'reef-swim reef-left',
      {
        top: `${fx(H * 0.3)}px`,
        width: `${fx(sw)}px`,
        height: `${fx(sh)}px`,
        '--w': `${fx(sw)}px`,
        '--d': '70s',
        '--delay': '-20s',
        '--rs': 0.5,
      },
      `<div class="reef-bob" style="--d:5s;--dy:${fx(M * 0.012)}px"><svg viewBox="0 0 ${fx(sw)} ${fx(sh)}"><g transform="translate(${fx(sw)} 0) scale(-1 1)">${shoal(r, 22, sw, sh, M * 0.026, [minnow('#33478f', '#33478f', '#33478f')])}</g></svg></div>`
    );
  }
  h += screen(sand);
  // Light playing on the sand: two nets of bright lines taking turns. Each is
  // a mesh pulled out of shape, closer-woven with distance.
  for (let i = 0; i < 2; i++) {
    const rows = 6;
    const grid = [];
    for (let k = 0; k <= rows; k++) {
      const t = k / rows;
      const y = floor + (H - floor) * (0.03 + Math.pow(t, 1.35) * 1.02);
      const step = M * 0.07 * (1 + t * 1.5);
      const gap = ((H - floor) / rows) * (0.5 + t);
      const row = [];
      for (let x = -step * between(r, 1, 2); x <= W + step * 2; x += step * between(r, 0.7, 1.3)) {
        row.push([x, y + between(r, -0.3, 0.3) * gap]);
      }
      grid.push(row);
    }
    let d = grid.map((row) => lumps(row)).join('');
    for (let k = 0; k < rows; k++) {
      grid[k].forEach(([x, y], j) => {
        if ((j + k + i) % 2) return;
        // down to whichever knot of the next row is nearest
        const to = grid[k + 1].reduce((a, b) => (Math.abs(b[0] - x) < Math.abs(a[0] - x) ? b : a));
        d += `M${fx(x)} ${fx(y)}Q${fx(x + (to[0] - x) * 0.2)} ${fx((y + to[1]) / 2)} ${fx(to[0])} ${fx(to[1])}`;
      });
    }
    h += el(
      'reef-caustic',
      {
        left: '0',
        top: `${fx(floor)}px`,
        width: `${fx(W)}px`,
        height: `${fx(H - floor)}px`,
        '--delay': `${-i * 2.1}s`,
      },
      `<svg viewBox="0 ${fx(floor)} ${fx(W)} ${fx(H - floor)}" preserveAspectRatio="none" style="width:100%;height:100%"><path d="${d}" style="fill:none;stroke:#e6eeff;stroke-opacity:.3;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round"/></svg>`
    );
  }
  h += screen(art);
  // the clam's upper shell, opening and closing about its hinge
  h += sprite(
    'reef-gape',
    layout.clam[0] - M * 0.075,
    layout.clam[1] - M * 0.075,
    M * 0.15,
    M * 0.075,
    '-50 -50 100 50',
    CLAM_LID
  );
  // everything that sways
  sway.forEach(([x, y, w, ht, inner, secs, turn, kind]) => {
    h += sprite(
      kind === 'anemone' ? 'reef-waft' : 'reef-sway',
      x - w / 2,
      y - ht,
      w,
      ht,
      `${fx(-w / 2)} ${fx(-ht)} ${fx(w)} ${fx(ht)}`,
      inner,
      {
        '--d': `${fx(secs)}s`,
        '--delay': `${fx(-r() * secs)}s`,
        '--turn': deg(turn),
      }
    );
  });
  h += nearer;
  // a crab on the sand, out sideways and back
  {
    const cw = M * 0.055;
    const [x0, x1] = crab;
    h += sprite('reef-dart', x0, sandY(0.33) - cw * 0.6, cw, cw * 0.7, '0 0 30 21', CRAB, {
      '--dx': `${fx(x1 - x0)}px`,
      '--dy': '0px',
      '--d': '26s',
      '--delay': '-6s',
      '--flip': 1,
    });
  }
  // a seahorse in the still water between the rocks, bobbing
  {
    const k = M * 0.0014;
    h += sprite(
      'reef-hover',
      W * (wide ? 0.385 : 0.52) - 50 * k,
      floor - M * (wide ? 0.13 : 0.11) - 50 * k,
      100 * k,
      100 * k,
      '-50 -56 104 104',
      SEAHORSE
    );
  }
  // two clownfish that never go far from their anemone
  {
    const [ax, ay] = layout.anemone;
    const cw = M * 0.062;
    for (let i = 0; i < 2; i++) {
      h += sprite(
        'reef-dart',
        ax - cw / 2 + (i ? M * 0.05 : -M * 0.04),
        ay - cw * 0.27 - (i ? M * 0.05 : 0.005 * M),
        cw * (i ? 0.8 : 1),
        cw * 0.533 * (i ? 0.8 : 1),
        '0 0 30 16',
        CLOWNFISH,
        {
          '--dx': `${fx(M * (i ? -0.07 : 0.08))}px`,
          '--dy': `${fx(M * (i ? 0.02 : -0.035))}px`,
          '--d': `${i ? 7 : 9}s`,
          '--delay': `${i ? -3 : 0}s`,
        }
      );
    }
  }
  // fish going about: a pair of butterflyfish, a parrotfish, and a shoal
  /**
   * Something that swims right across the screen, over and over: `inner`, an
   * SVG with the viewBox `box`, shown w x ht px with its top at the height
   * `top`. secs: how long it takes; delay: when it starts; bob: how long it
   * takes to rise and sink a little on the way; rest: where it stays (0 to 1
   * of the way across) if less motion is asked for.
   */
  const swimmer = (cls, top, w, ht, box, inner, secs, delay, rest, bob) =>
    el(
      cls,
      {
        top: `${fx(top)}px`,
        width: `${fx(w)}px`,
        height: `${fx(ht)}px`,
        '--w': `${fx(w)}px`,
        '--d': `${secs}s`,
        '--delay': `${delay}s`,
        '--rs': rest,
      },
      `<div class="reef-bob" style="--d:${bob}s;--dy:${fx(M * 0.02)}px"><svg viewBox="${box}">${inner}</svg></div>`
    );
  {
    const bw = M * 0.085;
    const pair = `<g transform="translate(0 6)">${BUTTERFLYFISH}</g><g transform="translate(34 0) scale(.9)">${BUTTERFLYFISH}</g>`;
    h += swimmer('reef-swim', floor - M * 0.36, bw * 2.2, bw * 0.92, '0 0 62 30', pair, 48, -8, 0.7, 3.6);
    const pw = M * 0.17;
    h += swimmer(
      'reef-swim reef-left',
      floor - M * 0.13,
      pw,
      pw / 2,
      '0 0 60 30',
      `<g transform="translate(60 0) scale(-1 1)">${PARROTFISH}</g>`,
      62,
      -40,
      0.34,
      4.6
    );
    const sw = M * 0.5;
    const sh = M * 0.2;
    h += swimmer(
      'reef-swim',
      H * (wide ? 0.34 : 0.44),
      sw,
      sh,
      `0 0 ${fx(sw)} ${fx(sh)}`,
      shoal(r, 16, sw, sh, M * 0.04, MINNOWS.slice(0, 2)),
      40,
      -22,
      0.2,
      4.2
    );
  }
  h += screen(front);
  // bubbles, in three threads
  const threads = [
    [crops[0].x + M * 0.2, base - M * 0.2],
    layout.clam,
    [crops[1].x - M * 0.12, base - M * 0.16],
  ];
  threads.forEach(([x, y], ti) => {
    for (let i = 0; i < 4; i++) {
      const s = M * between(r, 0.008, 0.018);
      const d = between(r, 7, 10);
      h += el('reef-bubble', {
        left: `${fx(x - s / 2)}px`,
        top: `${fx(y - s / 2)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--mx': `${fx(M * between(r, -0.02, 0.02))}px`,
        '--dx': `${fx(M * between(r, -0.03, 0.03))}px`,
        '--dy': `${fx(-(y - H * 0.05) * between(r, 0.7, 1))}px`,
        '--d': `${fx(d)}s`,
        '--delay': `${fx(-(i / 4) * d - ti * 1.3)}s`,
        '--rest': fx((i + 0.5) / 4),
      });
    }
  });
  // the turtle, in no hurry, across the open water above the reef
  {
    const tw = M * 0.3;
    const th = (tw * 80) / 120;
    // one part of the turtle (its body, or a flipper that paddles): the
    // drawing `inner` in the turtle's own 120 × 80 box, with the class that
    // moves it and its CSS variables
    const layer = (cls, inner, vars = {}) =>
      `<div class="${cls}" style="${Object.entries(vars)
        .map(([k, v]) => `${k}:${v}`)
        .join(';')}"><svg viewBox="0 0 120 80">${inner}</svg></div>`;
    h += el(
      'reef-swim',
      {
        top: `${fx(H * (wide ? 0.16 : 0.2))}px`,
        width: `${fx(tw)}px`,
        height: `${fx(th)}px`,
        '--w': `${fx(tw)}px`,
        '--d': '80s',
        '--delay': '-52s',
        '--rs': 0.56,
      },
      `<div class="reef-bob" style="--d:6s;--dy:${fx(M * 0.03)}px">` +
        layer('reef-flipper reef-far', FLIPPER_FAR, { '--d': '2.8s' }) +
        layer('reef-layer', TURTLE) +
        layer('reef-flipper', FLIPPER_NEAR, { '--d': '2.8s' }) +
        '</div>'
    );
  }
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. Shoals of bright
 * fish pour across, the reef fizzes with bubbles, the corals sparkle and the
 * clam's pearl shines out.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.reef-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 3);
  const layer = document.createElement('div');
  layer.className = 'reef-win';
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
 * Win: shoals of bright fish pour across, the reef fizzes with bubbles, the
 * corals sparkle and the clam's pearl shines out (everything swims and sways
 * faster).
 */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const floor = layout.reefFloor;
  let h = '';
  // the pearl: a glow, and rays turning in it
  {
    const [x, y] = [layout.clam[0], layout.clam[1] - M * 0.012];
    const R = M * 0.3;
    let rays = '';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + between(r, -0.08, 0.08);
      const l = i % 2 ? 62 : 96;
      rays += `M${fx(Math.cos(a - 0.09) * 6)} ${fx(Math.sin(a - 0.09) * 6)}L${fx(Math.cos(a) * l)} ${fx(Math.sin(a) * l)}L${fx(Math.cos(a + 0.09) * 6)} ${fx(Math.sin(a + 0.09) * 6)}Z`;
    }
    h += sprite(
      'reef-shine',
      x - R,
      y - R,
      R * 2,
      R * 2,
      '-100 -100 200 200',
      `<defs><radialGradient id="reef-pearl"><stop offset="0" stop-color="#fff"/><stop offset=".12" stop-color="#fdf0ff" stop-opacity=".95"/><stop offset=".4" stop-color="#d9c8ff" stop-opacity=".4"/><stop offset="1" stop-color="#bfe6ff" stop-opacity="0"/></radialGradient></defs><circle r="80" style="fill:url(#reef-pearl)"/><path d="${rays}" style="fill:#fff;fill-opacity:.55"/>`
    );
  }
  // four shoals, each one piece, curving through from either side
  for (let i = 0; i < 4; i++) {
    const sw = M * between(r, 0.5, 0.62);
    const sh = M * between(r, 0.2, 0.26);
    const left = i % 2 === 1; // heading left
    const y0 = H * (0.14 + i * 0.16) + between(r, -0.03, 0.03) * H;
    const fish = shoal(r, 15, sw, sh, M * 0.045, [MINNOWS[i % 3], MINNOWS[(i + 1) % 3]]);
    h += el(
      'reef-shoal',
      {
        left: `${fx(left ? W : -sw)}px`,
        top: `${fx(y0)}px`,
        width: `${fx(sw)}px`,
        height: `${fx(sh)}px`,
        '--dx': `${fx((left ? -1 : 1) * (W + sw))}px`,
        '--arc': `${fx(M * between(r, -0.12, 0.12))}px`,
        '--tilt': deg((left ? 1 : -1) * between(r, 4, 9)),
        '--d': `${fx(between(r, 2.1, 2.7))}s`,
        '--t': `${fx(0.15 + i * 0.42)}s`,
      },
      `<svg viewBox="0 0 ${fx(sw)} ${fx(sh)}" style="width:100%;height:100%">${left ? `<g transform="translate(${fx(sw)} 0) scale(-1 1)">${fish}</g>` : fish}</svg>`
    );
  }
  // bubbles fizzing up off the reef: each burst one piece
  const bubble =
    'radial-gradient(closest-side, transparent 58%, rgba(235, 243, 255, .85) 70%, rgba(235, 243, 255, .85) 86%, transparent)';
  for (let i = 0; i < 7; i++) {
    const bits = [];
    const reach = M * between(r, 0.2, 0.3);
    for (let k = 0; k < 10; k++) {
      const a = between(r, -0.5, 0.5);
      const d = reach * between(r, 0.25, 1);
      bits.push([Math.sin(a) * d, -Math.cos(a) * d, M * between(r, 0.012, 0.03), bubble]);
    }
    h += cluster(
      'reef-fizz',
      W * (0.06 + (i / 6) * 0.88) + between(r, -0.03, 0.03) * W,
      floor - M * between(r, -0.02, 0.14),
      bits,
      {
        '--up': `${fx(-M * between(r, 0.25, 0.5))}px`,
        '--d': `${fx(between(r, 2, 2.8))}s`,
        '--t': `${fx(0.2 + r() * 1.5)}s`,
      }
    );
  }
  // the corals catching the light
  for (let i = 0; i < 4; i++) {
    const bits = [];
    const pw = W / 4;
    for (let k = 0; k < 8; k++) {
      bits.push([
        between(r, 0.05, 0.95) * pw,
        between(r, 0, 1) * M * 0.36,
        M * between(r, 0.012, 0.026),
        dot('#fff', pick(r, ['255, 220, 190', '255, 240, 200', '230, 215, 255']), 0.75),
      ]);
    }
    h += cluster('reef-newstars', i * pw, floor - M * 0.3, bits, {
      '--t': `${fx(0.3 + i * 0.3 + r() * 0.3)}s`,
    });
  }
  return h;
}

// ---------------- one thing at a time ----------------

/** A seahorse, `size` px tall, bobbing. */
export const seahorse = (size) =>
  box(size, size, sprite('reef-hover', 0, 0, size, size, '-56 -60 116 116', SEAHORSE));

/** A sea turtle, `size` px long, swimming where it is. */
export function turtle(size) {
  /** One part of it, over the last. */
  const layer = (cls, inner) =>
    `<div class="${cls}" style="--d:2s"><svg viewBox="0 0 120 80">${inner}</svg></div>`;
  return box(
    size,
    size,
    el(
      'reef-glide',
      {
        left: '0',
        top: `${fx(size * 0.167)}px`,
        width: `${fx(size)}px`,
        height: `${fx(size * 0.667)}px`,
        '--dy': `${fx(size * 0.03)}px`,
        '--d': '4s',
      },
      layer('reef-flipper reef-far', FLIPPER_FAR) +
        layer('reef-layer', TURTLE) +
        layer('reef-flipper', FLIPPER_NEAR)
    )
  );
}

/** A coral garden on the sea floor, filling a box of `w` x `h` px. Another `seed` grows another one. */
export function coralGarden(w, h, seed = 7) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  const base = h * (h > w ? 0.86 : 0.84);
  const n = Math.max(1, Math.round(w / (m * 1.25)));
  const COLOURS = ['#ff8f7f', '#ffa64d', '#e667a5', '#f2c14e', '#b592ff', '#f29ab0'];
  let art = '';
  let sway = '';
  for (let k = 0; k < n; k++) {
    const [cw, ch] = [(w / n) * 1.3, m * between(r, 0.26, 0.34)];
    const x0 = ((k + 0.5) / n) * w;
    const { svg, top } = rock(r, cw, ch, '#4a5aa0', '#6f80c6', '#333f7c');
    art += put(svg, x0, base, 1);
    /** A colour for each thing on this rock. */
    const colour = (i) => COLOURS[(k * 2 + i) % 6];
    /** Something `foot` px wide growing at `u` (-0.5 to 0.5) across the rock, `down` px down its front. */
    const grow = (u, foot, down, inner) => {
      const x = u * cw;
      const y = base - Math.max(0, Math.min(top(x - foot / 2), top(x + foot / 2)) * 0.95 - down);
      art += `<ellipse cx="${fx(x0 + x)}" cy="${fx(y)}" rx="${fx(foot * 0.6)}" ry="${fx(foot * 0.1 + 1)}" style="fill:#27306b;fill-opacity:.5"/>${put(inner, x0 + x, y, 1)}`;
    };
    grow(-0.12, m * 0.1, 0, branchCoral(r, m * 0.44, colour(0)));
    grow(0.2, m * 0.08, 0, branchCoral(r, m * 0.3, colour(1), 1.1));
    grow(-0.28, m * 0.13, 0, sponge(r, 3, m * 0.21, colour(3)));
    const fx0 = x0 + cw * 0.04;
    sway += sprite(
      'reef-sway',
      fx0 - m * 0.28,
      base - top(cw * 0.04) * 0.75 - m * 0.28,
      m * 0.56,
      m * 0.29,
      `${fx(-m * 0.28)} ${fx(-m * 0.28)} ${fx(m * 0.56)} ${fx(m * 0.29)}`,
      seaFan(r, m * 0.28, colour(2)),
      { '--turn': '3deg', ...timing(r, 4, 5.5) }
    );
    grow(0.23, m * 0.24, ch * 0.2, brainCoral(r, m * 0.24, m * 0.13, colour(5)));
    grow(-0.2, m * 0.2, ch * 0.42, brainCoral(r, m * 0.18, m * 0.1, colour(1)));
  }
  let fish = '';
  for (let i = 0; i < Math.round(3 + ((w * h) / (m * m)) * 2); i++) {
    const s = m * between(r, 0.075, 0.11);
    fish += `<g transform="translate(${fx(r() * w)} ${fx(between(r, 0.06, 0.4) * h)}) scale(${fx(s / 20)})">${MINNOWS[i % 3]}</g>`;
  }
  return box(
    w,
    h,
    el('reef-glow', {
      background:
        'radial-gradient(ellipse 80% 50% at 34% 0%, rgba(190, 214, 255, .55), transparent 72%), linear-gradient(#5a76cf, #3c52a2 40%, #2c3b80)',
    }) +
      screen(
        `${fish}<rect y="${fx(base - m * 0.03)}" width="${fx(w)}" height="${fx(h - base + m * 0.04)}" style="fill:#7a7fba"/>${art}`
      ) +
      sway,
    'reef-cut'
  );
}

/** Two clownfish at home in their anemone, `size` px across. */
export function clownfish(size) {
  const r = seeded(5);
  const s = size / 100;
  const foot =
    '<ellipse cx="50" cy="91" rx="34" ry="5" style="fill:#27306b;fill-opacity:.4"/><path d="M22 91C27 84 27 78 23 72H77C73 78 73 84 78 91Q50 97 22 91Z" style="fill:#b9508a"/><path d="M33 76V89M42 76V91M51 76V91.6M60 76V91M68 76V89" style="fill:none;stroke:#8f3a70;stroke-width:1.6;stroke-linecap:round"/>';
  let fish = '';
  for (const [x, y, w, dx, dy, d] of [
    [18, 26, 40, 26, -7, 7],
    [50, 48, 30, -22, -10, 5.4],
  ])
    fish += sprite('reef-dart', x * s, y * s, w * s, w * 0.533 * s, '0 0 30 16', CLOWNFISH, {
      '--dx': `${fx(dx * s)}px`,
      '--dy': `${fx(dy * s)}px`,
      '--d': `${d}s`,
    });
  /** The anemone's arms: some behind the fish, some in front. */
  const wave = (n, h, colour, d) =>
    sprite(
      'reef-waft',
      2 * s,
      14 * s,
      96 * s,
      60 * s,
      '-48 -60 96 60',
      arms(r, n, h, 0.78, 46, colour, '#fff0f7'),
      { '--d': `${d}s`, '--turn': '4deg' }
    );
  return box(
    size,
    size,
    `${wave(17, 55, '#e57fb4', 3.8)}${fish}${wave(15, 34, '#ff9ecb', 3.2)}<svg class="reef-whole" viewBox="0 0 100 100">${foot}</svg>`
  );
}

/** A giant clam with a pearl in it, `size` px across, opening and closing. */
export const clam = (size) =>
  box(
    size,
    size,
    sprite('reef-shape', 0, 0, size, size, '-52 -62 104 104', CLAM) +
      sprite(
        'reef-gape',
        size * 0.0192,
        size * 0.115,
        size * 0.9615,
        size * 0.4808,
        '-50 -50 100 50',
        CLAM_LID
      )
  );

/** A shoal of small fish, going round over a box of `w` x `h` px. */
export function fishShoal(w, h) {
  const r = seeded(11);
  const m = Math.min(w, h);
  const lots = Math.max(2, Math.round(h / (m * 0.45)));
  let out = '';
  for (let i = 0; i < lots; i++) {
    const [sw, sh] = [Math.max(w * 0.8, m * 0.9), m * 0.42];
    const left = i % 2 === 1;
    const fish = shoal(r, Math.round((sw / m) * 11), sw, sh, m * 0.15, [
      MINNOWS[i % 3],
      MINNOWS[(i + 1) % 3],
    ]);
    out += el(
      'reef-pass',
      {
        left: `${fx(left ? w : -sw)}px`,
        top: `${fx(((i + 0.5) / lots) * h - sh / 2)}px`,
        width: `${fx(sw)}px`,
        height: `${fx(sh)}px`,
        '--dx': `${fx((left ? -1 : 1) * (w + sw))}px`,
        '--d': `${fx(9 + i)}s`,
        '--delay': `${fx(-3.6 - i * 1.3)}s`,
      },
      `<svg class="reef-whole" viewBox="0 0 ${fx(sw)} ${fx(sh)}">${left ? `<g transform="translate(${fx(sw)} 0) scale(-1 1)">${fish}</g>` : fish}</svg>`
    );
  }
  return box(w, h, out, 'reef-cut');
}

/** A parrotfish, `size` px long, swimming where it is. */
export const parrotfish = (size) =>
  box(
    size,
    size,
    el(
      'reef-glide',
      { left: '3%', top: '26%', width: '94%', height: '47%', '--dy': `${fx(size * 0.04)}px`, '--d': '2.6s' },
      `<svg class="reef-whole" viewBox="0 0 60 30">${PARROTFISH}</svg>`
    )
  );

/** A starfish, `size` px across. */
export const seaStar = (size, colour = '#ff8f7f') =>
  box(size, size, sprite('reef-inch', 0, 0, size, size, '-50 -50 100 100', starfish(42, colour)));

/** A branching coral, `size` px tall. Another `seed` grows it another way. */
export const coral = (size, colour = '#ffa64d', seed = 14) =>
  box(size, size, screen(put(branchCoral(seeded(seed), size * 0.78, colour), size / 2, size * 0.93, 1)));

/** A manta ray seen from below, `size` px across, its wings beating. */
export const manta = (size) =>
  box(
    size,
    size,
    `<div class="reef-flap" style="--d:2.6s"><svg class="reef-whole" viewBox="-1 -11 84 84" style="fill:#2f4190;stroke:#2f4190">${MANTA}</svg></div>`
  );

/** A sea fan, `size` px across, rocking in the swell. Another `seed` grows it another way. */
export const fan = (size, colour = '#b592ff', seed = 21) =>
  box(
    size,
    size,
    sprite(
      'reef-sway',
      0,
      0,
      size,
      size * 0.96,
      `${fx(-size / 2)} ${fx(-size * 0.95)} ${fx(size)} ${fx(size * 0.96)}`,
      seaFan(seeded(seed), size * 0.84, colour),
      { '--turn': '3deg', '--d': '4.4s' }
    )
  );

/** A butterflyfish, `size` px long, swimming where it is. */
export const butterflyfish = (size) =>
  box(
    size,
    size,
    el(
      'reef-glide',
      {
        left: '6%',
        top: '15%',
        width: '88%',
        height: '70.4%',
        '--dy': `${fx(size * 0.035)}px`,
        '--d': '2.2s',
      },
      `<svg class="reef-whole" viewBox="0 0 30 24">${BUTTERFLYFISH}</svg>`
    )
  );

/** A brain coral, `size` px across. */
export const brain = (size, colour = '#f0a95a') =>
  box(
    size,
    size,
    screen(put(brainCoral(seeded(8), size * 0.88, size * 0.56, colour), size / 2, size * 0.76, 1))
  );

/** A crab going sideways and back, `size` px across. */
export const crab = (size) =>
  box(
    size,
    size,
    sprite('reef-dart', size * 0.1, size * 0.27, size * 0.68, size * 0.476, '0 0 30 21', CRAB, {
      '--dx': `${fx(size * 0.12)}px`,
      '--dy': '0px',
      '--d': '4s',
      '--flip': 1,
    })
  );

/** Bubbles going up over a box of `w` x `h` px. */
export function bubbles(w, h) {
  const r = seeded(9);
  const m = Math.min(w, h);
  const n = Math.round(10 + (8 * Math.max(w, h)) / m);
  let out = '';
  for (let i = 0; i < n; i++) {
    const s = m * between(r, 0.04, 0.12);
    const d = between(r, 5, 9);
    out += el('reef-bubble', {
      left: `${fx(((i * 0.618) % 1) * w - s / 2)}px`,
      top: `${fx(h + s * 0.2)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--mx': `${fx(m * between(r, -0.04, 0.04))}px`,
      '--dx': `${fx(m * between(r, -0.08, 0.08))}px`,
      '--dy': `${fx(-(h + s * 1.4))}px`,
      '--d': `${fx(d)}s`,
      '--delay': `${fx(-(i / n) * d * 3)}s`,
    });
  }
  return box(w, h, out, 'reef-cut');
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

// The water's colour at the reef's depth: shaded and far things lean towards it.
const WATER = '#2f4189';

/**
 * A mound of rock, w wide and h high, centred on x = 0 with its foot along
 * y = 0: lit along the top, pitted below. Returns its picture, and top(x): how
 * high it stands at x, for things to be planted on it.
 */
function rock(r, w, h, fill, light, shade) {
  const pts = [[-w / 2, 0]];
  const n = 9;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const dome = Math.pow(Math.sin(Math.PI * t), 0.6);
    pts.push([-w / 2 + w * t + between(r, -0.02, 0.02) * w, -h * dome * between(r, 0.86, 1.06)]);
  }
  pts.push([w / 2, 0]);
  /** How high it stands at x (0 beyond its ends). */
  const top = (x) => {
    const k = pts.findIndex((p) => p[0] >= x);
    if (k < 1) return 0;
    const [[x0, y0], [x1, y1]] = [pts[k - 1], pts[k]];
    return -(y0 + (y1 - y0) * ((x - x0) / (x1 - x0 || 1)));
  };
  // the light from above lies along the top: a crescent, thickest in the middle
  const inner = pts.slice(1, -1).map(([x, y], i) => [x * 0.95, y + h * 0.17 * Math.sin((Math.PI * i) / n)]);
  let pits = '';
  let crust = '';
  for (let i = 0; i < 12; i++) {
    const x = (between(r, -0.42, 0.42) * w * (i % 3 ? 1 : 0.7)) | 0;
    const y = -top(x) * between(r, 0.12, 0.62);
    const spot = oval(x, y, w * between(r, 0.012, 0.03), h * between(r, 0.02, 0.045));
    if (i % 2) pits += spot;
    else crust += spot;
  }
  return {
    svg:
      `<ellipse cx="0" cy="0" rx="${fx(w * 0.54)}" ry="${fx(h * 0.16)}" style="fill:#3a4283;fill-opacity:.45"/>` +
      `<path d="${lumps(pts)}Z" style="fill:${fill}"/>` +
      `<path d="${lumps(pts.slice(1, -1))}L${lumps(inner.reverse()).slice(1)}Z" style="fill:${light};fill-opacity:.6"/>` +
      `<path d="${pits}" style="fill:${shade};fill-opacity:.55"/><path d="${crust}" style="fill:${light};fill-opacity:.4"/>`,
    top,
  };
}

/**
 * A branching coral, h tall, growing from (0, 0): antlers that fork and fork again, paler at the
 * tips. spread: more, and its branches grow further apart.
 */
function branchCoral(r, h, colour, spread = 1) {
  const WIDTHS = [0.085, 0.062, 0.045, 0.032];
  const d = ['', '', '', ''];
  let tips = '';
  // grow one branch from (x, y), `len` long at the angle `a` (0 is straight
  // up), then the branches that fork from its end, and so on to the tips
  // (`depth` counts the forks, and picks the line's width)
  const grow = (x, y, a, len, depth) => {
    const x1 = x + Math.sin(a) * len;
    const y1 = y - Math.cos(a) * len;
    d[depth] += `M${fx(x)} ${fx(y)}L${fx(x1)} ${fx(y1)}`;
    if (depth === 3) {
      tips += `<circle cx="${fx(x1)}" cy="${fx(y1)}" r="${fx(h * 0.021)}"/>`;
      return;
    }
    const n = r() < 0.3 ? 3 : 2;
    for (let i = 0; i < n; i++) {
      const side = n === 2 ? (i ? 1 : -1) : i - 1;
      // (each fork leans back towards straight up, so the coral doesn't droop)
      grow(x1, y1, a * 0.7 + side * between(r, 0.3, 0.55) * spread, len * between(r, 0.62, 0.8), depth + 1);
    }
  };
  [-1, 0, 1].forEach((side) =>
    grow(
      side * h * 0.07,
      0,
      side * between(r, 0.25, 0.5) * spread + between(r, -0.1, 0.1),
      h * between(r, 0.3, 0.4),
      0
    )
  );
  const tones = [mix(colour, WATER, 0.2), mix(colour, WATER, 0.1), colour, colour];
  return (
    d
      .map(
        (path, i) =>
          `<path d="${path}" style="fill:none;stroke:${tones[i]};stroke-width:${fx(h * WIDTHS[i])};stroke-linecap:round"/>`
      )
      .join('') + `<g style="fill:${mix(colour, '#ffffff', 0.5)}">${tips}</g>`
  );
}

/** A sea fan, R high: a flat fan of fine twigs on a short stem, standing on (0, 0). */
function seaFan(r, R, colour) {
  const WIDTHS = [0.05, 0.036, 0.026, 0.018, 0.013];
  const d = ['', '', '', '', ''];
  // grow one twig from (x, y), `len` long at the angle `a` (0 is straight up),
  // then two or three finer ones from its end, five deep (`depth` picks the
  // line's width)
  const grow = (x, y, a, len, depth) => {
    const x1 = x + Math.sin(a) * len;
    const y1 = y - Math.cos(a) * len;
    d[depth] += `M${fx(x)} ${fx(y)}L${fx(x1)} ${fx(y1)}`;
    if (depth === 4) return;
    grow(x1, y1, a - between(r, 0.12, 0.3), len * between(r, 0.72, 0.86), depth + 1);
    grow(x1, y1, a + between(r, 0.12, 0.3), len * between(r, 0.72, 0.86), depth + 1);
    if (depth > 1 && r() < 0.4) grow(x1, y1, a + between(r, -0.07, 0.07), len * 0.8, depth + 1);
  };
  d[0] = `M0 0V${fx(-R * 0.1)}`;
  for (let i = -2; i <= 2; i++)
    grow(0, -R * 0.08, i * 0.33 + between(r, -0.05, 0.05), R * between(r, 0.25, 0.31), 1);
  const dark = mix(colour, WATER, 0.3);
  return d
    .map(
      (path, i) =>
        `<path d="${path}" style="fill:none;stroke:${i < 2 ? dark : colour};stroke-width:${fx(Math.max(1, R * WIDTHS[i]))};stroke-linecap:round"/>`
    )
    .join('');
}

/** A brain coral: a dome w wide and h high on (0, 0), furrowed. */
function brainCoral(r, w, h, colour) {
  let furrows = '';
  for (let k = 1; k <= 4; k++) {
    const f = k / 4.7;
    const [n, at] = [4 + k * 2, between(r, 0, 6)];
    const line = [];
    for (let i = 0; i <= 34; i++) {
      const a = Math.PI * (0.02 + (i / 34) * 0.96);
      const wob = 1 + (Math.sin(a * n + at) * 0.055 + Math.sin(a * (n * 2 + 3) + k) * 0.03);
      line.push([-Math.cos(a) * (w / 2) * f * wob, -Math.sin(a) * h * f * wob]);
    }
    furrows += lumps(line);
  }
  const half = w / 2;
  const dome = `M${fx(-half)} ${fx(-h * 0.06)}C${fx(-half * 1.02)} ${fx(-h * 0.72)} ${fx(-half * 0.56)} ${fx(-h)} 0 ${fx(-h)}C${fx(half * 0.56)} ${fx(-h)} ${fx(half * 1.02)} ${fx(-h * 0.72)} ${fx(half)} ${fx(-h * 0.06)}Q${fx(half * 0.7)} ${fx(h * 0.1)} 0 ${fx(h * 0.1)}Q${fx(-half * 0.7)} ${fx(h * 0.1)} ${fx(-half)} ${fx(-h * 0.06)}Z`;
  return (
    `<path d="${dome}" style="fill:${colour}"/>` +
    // (its right side turned from the light)
    `<path d="M${fx(half * 0.3)} ${fx(-h * 0.95)}C${fx(half * 0.86)} ${fx(-h * 0.84)} ${fx(half * 1.02)} ${fx(-h * 0.5)} ${fx(half)} ${fx(-h * 0.06)}Q${fx(half * 0.7)} ${fx(h * 0.1)} ${fx(half * 0.1)} ${fx(h * 0.1)}C${fx(half * 0.6)} ${fx(-h * 0.1)} ${fx(half * 0.7)} ${fx(-h * 0.6)} ${fx(half * 0.3)} ${fx(-h * 0.95)}Z" style="fill:${mix(colour, '#3a2a66', 0.45)};fill-opacity:.35"/>` +
    `<path d="${furrows}" style="fill:none;stroke:${mix(colour, '#3a2a66', 0.45)};stroke-width:${fx(Math.max(1, w * 0.022))};stroke-linecap:round;stroke-linejoin:round"/>` +
    `<ellipse cx="${fx(-w * 0.17)}" cy="${fx(-h * 0.74)}" rx="${fx(w * 0.13)}" ry="${fx(h * 0.08)}" transform="rotate(-24 ${fx(-w * 0.17)} ${fx(-h * 0.74)})" style="fill:#fff;fill-opacity:.28"/>`
  );
}

/** A clump of tube sponges, the tallest h high, standing on (0, 0). */
function sponge(r, n, h, colour) {
  const dark = mix(colour, '#33265e', 0.5);
  let s = '';
  for (let i = 0; i < n; i++) {
    const hh = h * between(r, 0.55, 1);
    const ww = h * between(r, 0.17, 0.23);
    const x = (i - (n - 1) / 2) * h * 0.2 + between(r, -0.03, 0.03) * h;
    s +=
      `<g transform="translate(${fx(x)} 0) rotate(${fx((i - (n - 1) / 2) * between(r, 5, 11))})">` +
      `<path d="M${fx(-ww / 2)} 0L${fx(-ww * 0.58)} ${fx(-hh)}H${fx(ww * 0.58)}L${fx(ww / 2)} 0Q0 ${fx(ww * 0.34)} ${fx(-ww / 2)} 0Z" style="fill:${colour}"/>` +
      `<path d="M${fx(ww / 2)} 0L${fx(ww * 0.58)} ${fx(-hh)}H${fx(ww * 0.18)}L${fx(ww * 0.14)} ${fx(ww * 0.15)}Q${fx(ww * 0.34)} ${fx(ww * 0.12)} ${fx(ww / 2)} 0Z" style="fill:${dark};fill-opacity:.32"/>` +
      `<path d="M${fx(-ww * 0.36)} ${fx(-hh * 0.1)}L${fx(-ww * 0.42)} ${fx(-hh * 0.86)}" style="stroke:#fff;stroke-opacity:.35;stroke-width:${fx(ww * 0.13)};stroke-linecap:round"/>` +
      `<ellipse cx="0" cy="${fx(-hh)}" rx="${fx(ww * 0.58)}" ry="${fx(ww * 0.2)}" style="fill:${mix(colour, '#ffffff', 0.25)}"/>` +
      `<ellipse cx="0" cy="${fx(-hh)}" rx="${fx(ww * 0.4)}" ry="${fx(ww * 0.12)}" style="fill:${dark}"/>` +
      '</g>';
  }
  return s;
}

/** A table coral: a wide knobbly plate, w across, on a short stalk on (0, 0). */
function tableCoral(r, w, colour) {
  const hh = w * between(r, 0.32, 0.42);
  let dots = '';
  for (let i = 0; i < 14; i++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r()) * 0.86;
    dots += oval(
      Math.cos(a) * d * w * 0.44,
      -hh - w * 0.025 + Math.sin(a) * d * w * 0.075,
      w * 0.016,
      w * 0.011
    );
  }
  // the plate's edge: a wobbly oval, and the same again lower down for its thickness
  const edge = Array.from({ length: 20 }, (_, i) => {
    const a = (i / 20) * Math.PI * 2;
    const k = between(r, 0.93, 1.05);
    return [Math.cos(a) * (w / 2) * k, Math.sin(a) * w * 0.108 * k];
  });
  /** The plate, its middle at y. */
  const plate = (y) => `${lumps([...edge, edge[0], edge[1]].map(([x, dy]) => [x, dy + y]))}Z`;
  const under = mix(colour, WATER, 0.42);
  let ribs = '';
  for (let i = -3; i <= 3; i++)
    ribs += `M${fx(i * w * 0.012)} ${fx(-hh * 0.45)}Q${fx(i * w * 0.05)} ${fx(-hh * 0.86)} ${fx(i * w * 0.125)} ${fx(-hh + w * 0.03)}`;
  return (
    `<path d="M${fx(-w * 0.13)} ${fx(w * 0.02)}C${fx(-w * 0.05)} ${fx(-hh * 0.2)} ${fx(-w * 0.05)} ${fx(-hh * 0.5)} ${fx(-w * 0.34)} ${fx(-hh)}H${fx(w * 0.34)}C${fx(w * 0.05)} ${fx(-hh * 0.5)} ${fx(w * 0.05)} ${fx(-hh * 0.2)} ${fx(w * 0.13)} ${fx(w * 0.02)}Q0 ${fx(w * 0.05)} ${fx(-w * 0.13)} ${fx(w * 0.02)}Z" style="fill:${under}"/>` +
    `<path d="${ribs}" style="fill:none;stroke:${mix(colour, WATER, 0.2)};stroke-width:${fx(Math.max(1, w * 0.012))};stroke-linecap:round"/>` +
    `<path d="${plate(-hh + w * 0.018)}" style="fill:${mix(colour, WATER, 0.25)}"/><path d="${plate(-hh - w * 0.02)}" style="fill:${colour}"/>` +
    `<path d="${dots}" style="fill:${mix(colour, '#ffffff', 0.55)}"/>`
  );
}

/**
 * Soft things that wave, from a foot on (0, 0) that's `footW` wide: n tapering arms, about h long,
 * fanned over `fan` radians each way. tip: the colour of a dot at the end of each (left out: none).
 */
function arms(r, n, h, fan, footW, colour, tip) {
  let s = '';
  let dots = '';
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const a = (t - 0.5) * 2 * fan + between(r, -0.08, 0.08);
    const len = h * between(r, 0.7, 1) * (1 - Math.abs(t - 0.5) * 0.35);
    const x0 = (t - 0.5) * footW;
    const b = Math.max(1.2, h * 0.035);
    const bend = between(r, -0.3, 0.3);
    const cx = x0 + Math.sin(a + bend) * len * 0.55;
    const cy = -Math.cos(a + bend) * len * 0.55;
    const x1 = x0 + Math.sin(a) * len;
    const y1 = -Math.cos(a) * len;
    s += `<path d="M${fx(x0 - b)} 0Q${fx(cx - b * 0.6)} ${fx(cy)} ${fx(x1)} ${fx(y1)}Q${fx(cx + b * 0.6)} ${fx(cy)} ${fx(x0 + b)} 0Z"/>`;
    if (tip) dots += `<circle cx="${fx(x1)}" cy="${fx(y1)}" r="${fx(b * 0.8)}"/>`;
  }
  return `<g style="fill:${colour}">${s}</g>${tip ? `<g style="fill:${tip}">${dots}</g>` : ''}`;
}

/** A small fish in a 20 x 10 box, facing right. body, belly, fin: its colours. */
function minnow(body, belly, fin) {
  return (
    `<path d="M6 5L.5 1.3V8.7Z" style="fill:${fin}"/>` +
    `<ellipse cx="11.5" cy="5" rx="7.5" ry="3.7" style="fill:${body}"/>` +
    `<path d="M5 5.8C8 8.9 15 8.9 18.6 5.6C15 7.2 8 7.3 5 5.8Z" style="fill:${belly}"/>` +
    `<path d="M9 1.7L12.5 .3L14 1.9Z" style="fill:${fin}"/>` +
    '<circle cx="15.8" cy="4.2" r=".9" style="fill:#1b1f3a"/>'
  );
}

// The small fish of the reef: yellow, pink and pale blue ones.
const MINNOWS = [
  minnow('#ffd95e', '#fff2b0', '#f0b93a'),
  minnow('#ff9d8a', '#ffd9c9', '#f0705f'),
  minnow('#bfe0ff', '#f1f8ff', '#8fb8f5'),
];

/**
 * A shoal: n small fish scattered through a w x h box, each about `len`
 * long, all heading right. `kinds` are the fish to pick from.
 */
function shoal(r, n, w, h, len, kinds) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r());
    const k = (len / 20) * between(r, 0.8, 1.15);
    const x = w / 2 + Math.cos(a) * d * (w / 2 - len * 0.6) - k * 10;
    const y = h / 2 + Math.sin(a) * d * (h / 2 - len * 0.35) - k * 5;
    s += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(between(r, -9, 9))} ${fx(k * 10)} ${fx(k * 5)}) scale(${fx(k)})">${pick(r, kinds)}</g>`;
  }
  return s;
}

// A clownfish in a 30 x 16 box, facing right.
const CLOWNFISH =
  '<path d="M7.5 8L1 3.5C0 6.5 0 9.5 1 12.5Z" style="fill:#ff8a1f;stroke:#1b1b24;stroke-width:.6"/>' +
  '<path d="M12 2.7L15.5 .4L19.5 2.6Z" style="fill:#ff8a1f;stroke:#1b1b24;stroke-width:.6"/>' +
  '<ellipse cx="16" cy="8" rx="10.5" ry="5.6" style="fill:#ff8a1f"/>' +
  '<path d="M11.3 3C10.1 6.3 10.1 9.7 11.3 13L13.9 13.4C12.9 10 12.9 6 13.9 2.6Z" style="fill:#fff;stroke:#1b1b24;stroke-width:.5"/>' +
  '<path d="M19.8 3.2C18.9 6.5 18.9 9.5 19.8 12.8L22.2 12.1C21.5 9.5 21.5 6.5 22.2 3.9Z" style="fill:#fff;stroke:#1b1b24;stroke-width:.5"/>' +
  '<path d="M14.5 10.5C13 12.5 13.5 14.5 15.5 15.2C17 13.8 17 12 16.2 10.5Z" style="fill:#ff8a1f;stroke:#1b1b24;stroke-width:.5"/>' +
  '<circle cx="23.8" cy="6.8" r="1" style="fill:#1b1b24"/>';

// A butterflyfish in a 30 x 24 box, facing right.
const BUTTERFLYFISH =
  '<path d="M5 12L.5 7.5V16.5Z" style="fill:#ffd84d"/>' +
  '<path d="M28.5 12C25 4.5 16 1 10 4C6 6 4.5 9 4.5 12C4.5 15 6 18 10 20C16 23 25 19.5 28.5 12Z" style="fill:#fff6da"/>' +
  '<path d="M13 2.9C8 4.5 4.5 8 4.5 12C4.5 16 8 19.5 13 21.1C11 15 11 9 13 2.9Z" style="fill:#ffd84d"/>' +
  '<path d="M21.5 5.2C23 9.5 23 14.5 21.5 18.8" style="fill:none;stroke:#1b1f3a;stroke-width:2.4;stroke-linecap:round"/>' +
  '<circle cx="9.3" cy="7.3" r="1.7" style="fill:#1b1f3a"/>' +
  '<circle cx="22.6" cy="10.3" r=".7" style="fill:#fff"/>';

// A parrotfish in a 60 x 30 box, facing right.
const PARROTFISH =
  '<path d="M9 15L0 4.5C3 11 3 19 0 25.5Z" style="fill:#86a8ff"/>' +
  '<path d="M18 4.5C26 -.5 40 -.5 47 5.5C38 3.5 27 3.5 18 4.5Z" style="fill:#86a8ff"/>' +
  '<path d="M56 15C52 5 38 1.5 24 3.5C14 5 8 9.5 6 15C8 20.5 14 25 24 26.5C38 28.5 52 25 56 15Z" style="fill:#ff8fb0"/>' +
  '<path d="M10 19.5C19 25.5 40 27 54 17.5C42 22.5 24 23 10 19.5Z" style="fill:#ffd88a"/>' +
  '<path d="M16 10q3 2.5 0 5M22 8q3 3 0 6M28 7q3.5 3.5 0 7M34 7q3.5 3.5 0 7M19 15q3 2.5 0 5M25 14.5q3 3 0 6M31 14.5q3 3 0 6M40 8q3 3 0 6M37 14.5q3 3 0 6" style="fill:none;stroke:#e86c96;stroke-width:.9;stroke-linecap:round"/>' +
  '<path d="M39 16C34 19 32 23 34 25.5C38 23.5 40 20 39 16Z" style="fill:#86a8ff"/>' +
  '<path d="M56 15L52 12.3V17.7Z" style="fill:#fff3da"/>' +
  '<circle cx="48" cy="11.3" r="2.5" style="fill:#fff"/><circle cx="48.4" cy="11.3" r="1.5" style="fill:#1b1f3a"/>';

// A sea turtle from above, in a 120 x 80 box, swimming right: its body, and
// its two front flippers as pieces of their own, so they can stroke.
const TURTLE =
  '<path d="M31 51C23 57 17 65 21 69C28 67 35 61 39 55ZM31 29C23 23 17 15 21 11C28 13 35 19 39 25Z" style="fill:#8fa56e"/>' +
  '<path d="M27 40L15 38V42Z" style="fill:#8fa56e"/>' +
  '<rect x="86" y="34.5" width="10" height="11" style="fill:#9fb37a"/>' +
  '<ellipse cx="100" cy="40" rx="11" ry="8.5" style="fill:#9fb37a"/>' +
  '<path d="M96 35.5h3v2.5h-3zM101.5 41h3v2.5h-3zM95.5 42h2.5v2.5h-2.5zM103 35h2.5v2.5H103z" style="fill:#7f9460"/>' +
  '<circle cx="105.5" cy="36.5" r="1.3" style="fill:#1b1f3a"/><circle cx="105.5" cy="43.5" r="1.3" style="fill:#1b1f3a"/>' +
  '<ellipse cx="58" cy="40" rx="35" ry="25.5" style="fill:#55653a"/>' +
  '<ellipse cx="58" cy="40" rx="32" ry="22.5" style="fill:#6f8148"/>' +
  '<path d="M58 25L71 32.5V47.5L58 55L45 47.5V32.5Z" style="fill:#83975a"/>' +
  '<path d="M58 25L71 32.5V47.5L58 55L45 47.5V32.5ZM71 32.5L84.5 25.5M71 47.5L84.5 54.5M45 32.5L31.5 25.5M45 47.5L31.5 54.5M58 25V17.6M58 55V62.4M71 40H90M45 40H26" style="fill:none;stroke:#a9bb72;stroke-width:1.3;stroke-linejoin:round"/>';

const FLIPPER_NEAR =
  '<path d="M79 55C88 61 86 73 71 79.5C67 80.5 64.5 77.5 66.5 74.5C70.5 68.5 72.5 61 72.5 56Z" style="fill:#9fb37a"/><path d="M77 62.5h2.5v2.5H77zM74 69h2.5v2.5H74zM70.5 74h2.5v2.5h-2.5z" style="fill:#7f9460"/>';

const FLIPPER_FAR =
  '<path d="M79 25C88 19 86 7 71 .5C67 -.5 64.5 2.5 66.5 5.5C70.5 11.5 72.5 19 72.5 24Z" style="fill:#869a66"/><path d="M77 15h2.5v2.5H77zM74 8.5h2.5V11H74zM70.5 3.5h2.5V6h-2.5z" style="fill:#6c8052"/>';

// A manta ray from below, in an 80 x 60 box, heading right: a dark shape far
// overhead. Wide wings, two horns at the mouth, a whip of a tail.
const MANTA =
  '<path d="M66 25C60 14 48 6 35 1C39 11 37 21 30 26.5L3 30L30 33.5C37 39 39 49 35 59C48 54 60 46 66 35C64.5 32 64.5 28 66 25Z"/>' +
  '<path d="M65.5 25.5C69 25 72 23 73 19.5M65.5 34.5C69 35 72 37 73 40.5" style="fill:none;stroke-width:2.4;stroke-linecap:round"/>';

/** A starfish, R from its middle to the end of an arm, lying on (0, 0). */
function starfish(R, colour) {
  let d = '';
  let shade = '';
  let dots = '';
  /** A point at an angle (deg, 0 straight up) and a distance (in parts of R). */
  const at = (a, k) => {
    const t = ((a - 90) * Math.PI) / 180;
    return `${fx(Math.cos(t) * k * R)} ${fx(Math.sin(t) * k * R)}`;
  };
  for (let i = 0; i < 5; i++) {
    const a = i * 72;
    // (round the end of an arm, then down into the corner between it and the next)
    d += `${i ? 'L' : 'M'}${at(a - 11, 0.86)}Q${at(a, 1.12)} ${at(a + 11, 0.86)}Q${at(a + 26, 0.46)} ${at(a + 36, 0.42)}Q${at(a + 46, 0.46)} ${at(a + 61, 0.86)}`;
    shade += `M0 0L${at(a, 0.98)}L${at(a + 11, 0.86)}Q${at(a + 26, 0.46)} ${at(a + 36, 0.42)}Z`;
    for (const k of [0.3, 0.52, 0.72]) {
      const [x, y] = at(a, k).split(' ').map(Number);
      dots += oval(x, y, R * 0.055, R * 0.055);
    }
  }
  return (
    `<path d="${d}Z" transform="translate(${fx(R * 0.08)} ${fx(R * 0.13)})" style="fill:#3a4283;fill-opacity:.5"/>` +
    `<path d="${d}Z" style="fill:${colour}"/><path d="${shade}" style="fill:${mix(colour, '#6a2a5a', 0.5)};fill-opacity:.35"/><path d="${dots}" style="fill:${mix(colour, '#ffffff', 0.6)}"/>`
  );
}

// A giant clam lying on (0, 0), 92 across: its lower shell and the mantle in
// its mouth, with a pearl; its upper shell is by itself, as it opens and closes
// (about its hinge, along y = 0).
const CLAM =
  '<ellipse cx="0" cy="14" rx="50" ry="8" style="fill:#3a4283;fill-opacity:.45"/>' +
  '<path d="M-45 -3C-40 -14 -22 -18 0 -18C22 -18 40 -14 45 -3C36 8 -36 8 -45 -3Z" style="fill:#45307f"/>' +
  '<path d="M-44 -4Q-38 -13 -29 -8Q-22 -16 -12 -10Q-5 -17 3 -11Q12 -17 20 -9Q30 -14 35 -7Q41 -10 44 -4Q38 5 29 1Q20 9 11 3Q1 10 -9 3Q-18 9 -27 1Q-38 6 -44 -4Z" style="fill:#8a5cf0"/><path d="M-36 -4Q-30 -8 -25 -4Q-18 -9 -11 -5Q-4 -10 3 -5Q11 -10 18 -4Q26 -8 34 -4Q26 0 18 -1Q10 3 2 -1Q-7 3 -14 -1Q-24 2 -36 -4Z" style="fill:#5fd6e8"/>' +
  '<circle cx="1" cy="-7" r="6.6" style="fill:#fdf6ff"/><path d="M5 -12.4A6.6 6.6 0 0 1 -2.6 -1.4A7.6 7.6 0 0 0 5 -12.4Z" style="fill:#c9b7ea"/><circle cx="-1.4" cy="-9.6" r="1.7" style="fill:#fff"/>' +
  '<path d="M-46 -3Q-36 9 -27 1Q-18 11 -9 3Q0 12 9 3Q18 11 27 1Q36 9 46 -3C46 9 28 18 0 18C-28 18 -46 9 -46 -3Z" style="fill:#d8cff2"/>' +
  '<path d="M-27 1C-24 9 -18 14 -10 17.6M-9 3C-8 9 -5 14 -2 18M9 3C8 9 5 14 2 18M27 1C24 9 18 14 10 17.6" style="fill:none;stroke:#9a8cc9;stroke-width:1.6;stroke-linecap:round"/><path d="M27 1Q36 9 46 -3C46 9 28 18 0 18C16 16 26 10 27 1Z" style="fill:#8f80c4;fill-opacity:.45"/>';

const CLAM_LID =
  '<path d="M-45 -3C-48 -16 -42 -26 -34 -28Q-28 -39 -19 -33Q-11 -43 -1 -36Q10 -44 18 -34Q28 -39 33 -28C42 -26 48 -16 45 -3C30 -13 -30 -13 -45 -3Z" style="fill:#b7abe0"/><path d="M-34 -28C-32 -20 -27 -14 -20 -10.6M-19 -33C-18 -24 -14 -16 -9 -10.8M-1 -36V-10.4M18 -34C17 -24 13 -16 8 -10.8M33 -28C31 -20 26 -14 19 -10.6" style="fill:none;stroke:#8778bd;stroke-width:1.8;stroke-linecap:round"/><path d="M-43 -7C-28 -15 28 -15 43 -7" style="fill:none;stroke:#efe9ff;stroke-width:1.8;stroke-linecap:round"/>';

// A crab in a 30 x 21 box, looking at us.
const CRAB =
  '<ellipse cx="15" cy="19.6" rx="12" ry="1.5" style="fill:#3a4283;fill-opacity:.4"/>' +
  '<path d="M7 13.4L2.4 14.4L1 18.6M8.4 15.4L5 17L4.4 20.4M23 13.4L27.6 14.4L29 18.6M21.6 15.4L25 17L25.6 20.4M8 11L3 10.8L.8 14M22 11L27 10.8L29.2 14" style="fill:none;stroke:#d64a38;stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round"/>' +
  '<path d="M8.4 9.4L4.6 7L4.6 4M21.6 9.4L25.4 7L25.4 4" style="fill:none;stroke:#e0523f;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round"/>' +
  '<path d="M4.6 4.8C1.4 5 -.4 1.6 1.4 -1.4C2 -.4 3 .4 4.2 .6C4.4 -.8 5 -1.8 6.4 -2.4C8.8 .4 7.8 4.4 4.6 4.8ZM25.4 4.8C28.6 5 30.4 1.6 28.6 -1.4C28 -.4 27 .4 25.8 .6C25.6 -.8 25 -1.8 23.6 -2.4C21.2 .4 22.2 4.4 25.4 4.8Z" style="fill:#ff6b57"/>' +
  '<path d="M15 6.4C20.6 6.4 24.6 9 24.4 12.4C24 16 20 18 15 18C10 18 6 16 5.6 12.4C5.4 9 9.4 6.4 15 6.4Z" style="fill:#ff6b57"/><path d="M24.4 12.4C24 16 20 18 15 18C10 18 6 16 5.6 12.4C8 15 11.6 15.8 15 15.8C18.4 15.8 22 15 24.4 12.4Z" style="fill:#d64a38;fill-opacity:.6"/>' +
  '<path d="M8.4 10Q10 8.2 13 7.8" style="fill:none;stroke:#ffb3a4;stroke-width:1;stroke-linecap:round"/><path d="M12.2 13.4Q15 15.6 17.8 13.4" style="fill:none;stroke:#8f2a20;stroke-width:.8;stroke-linecap:round"/>' +
  '<path d="M12 7V4.4M18 7V4.4" style="stroke:#e0523f;stroke-width:1.3"/><circle cx="12" cy="3.4" r="2" style="fill:#fff"/><circle cx="18" cy="3.4" r="2" style="fill:#fff"/><circle cx="12.3" cy="3.6" r="1.1" style="fill:#1b1f3a"/><circle cx="17.7" cy="3.6" r="1.1" style="fill:#1b1f3a"/>';

/** A sea urchin sitting on (0, 0): a dark ball, R from its middle to its edge, spines all round. */
function urchin(R) {
  let spines = '';
  for (let k = 0; k < 22; k++) {
    const a = (k / 22) * Math.PI * 2;
    const l = R * (k % 2 ? 1.8 : 2.25);
    spines += `M${fx(Math.cos(a) * R * 0.7)} ${fx(-R * 0.75 + Math.sin(a) * R * 0.7)}L${fx(Math.cos(a) * l)} ${fx(-R * 0.75 + Math.sin(a) * l * 0.86)}`;
  }
  return (
    `<ellipse cx="0" cy="${fx(R * 0.2)}" rx="${fx(R * 1.9)}" ry="${fx(R * 0.5)}" style="fill:#3a4283;fill-opacity:.45"/>` +
    `<path d="${spines}" style="stroke:#252c5e;stroke-width:${fx(Math.max(0.8, R * 0.13))};stroke-linecap:round"/><circle cy="${fx(-R * 0.75)}" r="${fx(R)}" style="fill:#2b3268"/><circle cx="${fx(-R * 0.3)}" cy="${fx(-R * 1.1)}" r="${fx(R * 0.34)}" style="fill:#5863ab;fill-opacity:.8"/>`
  );
}

/** A seahorse, 100 tall, about (0, 0), facing right. */
const SEAHORSE =
  // the fin on its back, its body from the head down to its curled tail
  '<path d="M-12 -14C-25 -13 -27 3 -14 10Z" style="fill:#ffd98a"/><path d="M-23 -7L-12 -5M-23.6 0L-13 1M-20 6L-13 6" style="stroke:#e79a3a;stroke-width:1.2;stroke-linecap:round"/>' +
  '<path d="M-2 -46C6 -48 13 -42 14 -36L30 -33C32.4 -32 32.4 -28 30 -27.4L13 -27C11 -22 8 -20 9 -14C16 -4 14 10 7 18C2 24 -2 28 0 35C2 41 10 40 9 34C8.4 30.6 4.4 31.4 5 34.4C1.6 33 2 26.8 7.6 26.4C14.6 26 18 34 14 40.6C9 48.6 -5 48 -9 37C-12 28 -8 21 -10 13C-13 4 -16 -4 -13 -14C-11 -20 -12 -24 -13 -30C-14 -39 -9 -45 -2 -46Z" style="fill:#ffb347"/>' +
  '<path d="M9 -14C16 -4 14 10 7 18C2 24 -2 28 0 35C-6 30 -3 22 1 15C5 7 4 -5 -1 -13C2 -17 6 -17 9 -14Z" style="fill:#ffe0a0"/>' +
  '<path d="M2 -10Q6 -8.6 10.6 -10M3.6 -3.6Q8 -2 13 -3.6M3.6 3.4Q8 5 12.6 3.4M1.6 10Q6 12 10 10.4M-2.6 17Q1 19 4.6 19" style="fill:none;stroke:#e79a3a;stroke-width:1.5;stroke-linecap:round"/>' +
  // its crown, cheek and eye
  '<path d="M-10 -42L-12.4 -51L-6.6 -46.6L-3 -54L.6 -46.6L6.4 -50L6 -43.6Z" style="fill:#ff8f5a"/><path d="M-13.6 -34L-19 -36L-14 -29Z" style="fill:#ff8f5a"/><circle cx="4" cy="-36.6" r="4.4" style="fill:#fff"/><circle cx="5" cy="-36.4" r="2.6" style="fill:#1b1f3a"/><circle cx="5.9" cy="-37.4" r=".9" style="fill:#fff"/><circle cx="1" cy="-27.6" r="3" style="fill:#ff8f5a;fill-opacity:.55"/>';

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
 * A <div> of a scene, as HTML (reef.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'reef-full') => `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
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
    `reef-cluster ${cls}`,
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
/** A lumpy line through points [[x, y]...]: smooth, passing between them. */
function lumps(pts) {
  let d = `M${fx(pts[0][0])} ${fx(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    d += `Q${fx(pts[i][0])} ${fx(pts[i][1])} ${fx((pts[i][0] + pts[i + 1][0]) / 2)} ${fx((pts[i][1] + pts[i + 1][1]) / 2)}`;
  }
  const last = pts[pts.length - 1];
  return `${d}L${fx(last[0])} ${fx(last[1])}`;
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="reef ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#5f7dd6, #4159ad 60%, #364a96)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'seahorse', name: { en: 'Seahorse', es: 'Caballito de mar' }, draw: (s) => seahorse(s) },
  { id: 'clownfish', name: { en: 'Clownfish', es: 'Peces payaso' }, draw: (s) => clownfish(s) },
  {
    id: 'garden',
    name: { en: 'Coral reef', es: 'Arrecife de coral' },
    fills: true,
    wide: true,
    draw: (w, h) => coralGarden(w, h),
  },
  { id: 'turtle', name: { en: 'Sea turtle', es: 'Tortuga marina' }, draw: (s) => turtle(s) },
  { id: 'clam', name: { en: 'Clam with a pearl', es: 'Almeja con perla' }, draw: (s) => clam(s) },
  {
    id: 'shoal',
    name: { en: 'Shoal of fish', es: 'Banco de peces' },
    fills: true,
    wide: true,
    draw: (w, h) => fishShoal(w, h),
  },
  { id: 'starfish', name: { en: 'Starfish', es: 'Estrella de mar' }, draw: (s) => seaStar(s) },
  { id: 'coral', name: { en: 'Coral', es: 'Coral' }, draw: (s) => coral(s) },
  { id: 'parrotfish', name: { en: 'Parrotfish', es: 'Pez loro' }, draw: (s) => parrotfish(s) },
  { id: 'crab', name: { en: 'Crab', es: 'Cangrejo' }, draw: (s) => crab(s) },
  { id: 'manta', name: { en: 'Manta ray', es: 'Mantarraya' }, draw: (s) => manta(s) },
  { id: 'fan', name: { en: 'Sea fan', es: 'Abanico de mar' }, draw: (s) => fan(s) },
  { id: 'butterflyfish', name: { en: 'Butterflyfish', es: 'Pez mariposa' }, draw: (s) => butterflyfish(s) },
  { id: 'brain-coral', name: { en: 'Brain coral', es: 'Coral cerebro' }, draw: (s) => brain(s) },
  { id: 'bubbles', name: { en: 'Bubbles', es: 'Burbujas' }, fills: true, draw: (w, h) => bubbles(w, h) },
];
