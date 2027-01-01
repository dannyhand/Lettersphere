/*! Glowshrooms, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A wood at night, lit only by what grows in it: glowing parasols, bells and
// shelf mushrooms, vines with bright berries, a brook, moths, and a frog
// sitting on the biggest cap. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and glowshrooms.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="glowshrooms.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, glowingMushroom } from './glowshrooms.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = glowingMushroom(240, 'aqua'); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, glowingMushroom, bells, shelfMushrooms,
// fairyRing, glowMoth, frog, snail, berryVine, swayingFern, mistyWood.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(76), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="glowshrooms glowshrooms-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Glowshrooms: a wood at night, lit only by what grows in it: parasols,
 * bells and brackets glowing lime, aqua and violet among the roots, on a
 * bough, along a ridge; ferns, hanging vines, mist, moths, and spores drifting
 * up.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W / M > 1.3;
  const caps = []; // the big caps: { x, y, R, hue } (halos, spores and the win start here)
  const paint =
    glowPaint() +
    `<radialGradient id="glowshrooms-moonlit" cx="${fx(W * 0.62)}" cy="${fx(-H * 0.06)}" r="${fx(Math.max(W, H) * 0.75)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#8f9bff" stop-opacity=".3"/><stop offset="1" stop-color="#8f9bff" stop-opacity="0"/></radialGradient>` +
    '<linearGradient id="glowshrooms-mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ea2ff" stop-opacity="0"/><stop offset=".6" stop-color="#8ea2ff" stop-opacity=".13"/><stop offset="1" stop-color="#8ea2ff" stop-opacity="0"/></linearGradient>' +
    `<linearGradient id="glowshrooms-slope" x1="0" y1="${fx(H * 0.58)}" x2="0" y2="${fx(H)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#14123a"/><stop offset=".35" stop-color="#0e0d28"/><stop offset="1" stop-color="#08081a"/></linearGradient>` +
    '<linearGradient id="glowshrooms-earth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d0d20"/><stop offset="1" stop-color="#05050c"/></linearGradient>' +
    lin('glowshrooms-haze', [
      [0, '#8ea2ff', 0],
      [0.45, '#8ea2ff', 0.17],
      [1, '#8ea2ff', 0],
    ]) +
    lin('glowshrooms-fold', [
      [0, '#8ea2ff', 0.13],
      [0.16, '#8ea2ff', 0],
    ]) +
    lin('glowshrooms-brook', [
      [0, '#5a68b8'],
      [0.12, '#343f8c'],
      [0.5, '#191f55'],
      [1, '#0b0f2c'],
    ]) +
    // (the light on the trunks' inner edges: strongest beside the mushrooms, gone by the roots)
    `<linearGradient id="glowshrooms-rim" x1="0" y1="${fx(H * 0.2)}" x2="0" y2="${fx(H * 0.97)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="rgb(${GLOW.aqua.rgb})" stop-opacity="0"/><stop offset=".5" stop-color="rgb(${GLOW.aqua.rgb})" stop-opacity=".2"/><stop offset=".8" stop-color="rgb(${GLOW.lime.rgb})" stop-opacity=".22"/><stop offset="1" stop-color="rgb(${GLOW.lime.rgb})" stop-opacity="0"/></linearGradient>`;
  let far = `<defs>${paint}</defs><rect width="${fx(W)}" height="${fx(H)}" style="fill:url(#glowshrooms-moonlit)"/>`;
  // moonlight slanting down through the leaves
  far += moonbeams(r, W, H, M);
  // the ridge across the middle (level enough for a snail to walk), and
  // behind it, trees going back into the mist
  const ridge = H * (W < H ? 0.6 : 0.66);
  // the ridge's height at x: nearly level, rising and falling a little
  const ry = (x) => ridge + M * 0.006 * Math.sin((x / W) * 11 + 2);
  far += mistyTrees(r, W, ridge + M * 0.02, M);
  far +=
    `<rect y="${fx(ridge - H * 0.26)}" width="${fx(W)}" height="${fx(H * 0.32)}" style="fill:url(#glowshrooms-mist)"/>` +
    // (a glow from over the ridge: more of them, out of sight)
    `<ellipse cx="${fx(W * 0.45)}" cy="${fx(ridge)}" rx="${fx(W * 0.6)}" ry="${fx(M * 0.13)}" style="fill:url(#glowshrooms-halo-lime);fill-opacity:.5"/>`;
  const rpts = [];
  for (let i = -1; i <= 13; i++) rpts.push([(i / 12) * W, ry((i / 12) * W)]);
  let mid = `<path d="M${fx(rpts[0][0])} ${fx(rpts[0][1])}${curve(rpts)}V${fx(H)}H${fx(rpts[0][0])}Z" style="fill:url(#glowshrooms-slope)"/>`;
  // (the ground behind it, paler in the mist)
  let beyond = '';
  for (let x = 0; x < W + M * 0.1; x += M * between(r, 0.1, 0.2)) {
    beyond += oval(x, ridge + M * 0.01, M * between(r, 0.09, 0.17), M * between(r, 0.03, 0.06));
  }
  mid = `<path d="${beyond}" style="fill:#1f1d4e"/>${mid}`;
  // the slope comes down to us in folds, each with a little light on its top
  for (const t of [0.13, 0.3, 0.5, 0.73]) {
    const y = ridge + t * (H - M * 0.06 - ridge);
    const fold = [];
    for (let i = -1; i <= 9; i++) fold.push([(i / 8) * W, y + M * between(r, -0.02, 0.022) * (0.6 + t)]);
    const d = `M${fx(fold[0][0])} ${fx(fold[0][1])}${curve(fold)}V${fx(H)}H${fx(fold[0][0])}Z`;
    mid += `<path d="${d}" style="fill:${mix('#131138', '#0a0a1f', t)}"/><path d="${d}" style="fill:url(#glowshrooms-fold);fill-opacity:${fx(1.1 - t)}"/>`;
  }
  // mossy humps break up its edge
  let humps = '';
  for (let x = between(r, 0, M * 0.1); x < W; x += M * between(r, 0.07, 0.18)) {
    humps += oval(x, ry(x) + M * 0.014, M * between(r, 0.04, 0.12), M * between(r, 0.018, 0.045));
  }
  mid += `<path d="${humps}" style="fill:#14123a"/>`;
  // a brook, winding down from the ridge towards us and widening on its way,
  // with the lights of the wood on it
  const foot = H - M * 0.06; // (hidden by the ground close by)
  /** The brook at a part `t` of the way down to us: [its middle, its width]. */
  const brook = (t) => [
    W * (wide ? 0.6 : 0.53) + M * (wide ? 0.13 : 0.1) * Math.sin(t * 6.2 + 0.4) * (0.35 + t),
    M * (0.003 + 0.281 * t ** 1.15),
  ];
  {
    const left = [];
    const right = [];
    for (let i = 0; i <= 14; i++) {
      const [x, w] = brook(i / 14);
      const y = ridge + (i / 14) * (foot - ridge);
      left.push([x - (w / 2) * between(r, 0.9, 1.1), y]);
      right.push([x + (w / 2) * between(r, 0.9, 1.1), y]);
    }
    const water = `${lumps(left)}L${lumps([...right].reverse()).slice(1)}Z`;
    let shine = '';
    let ripples = '';
    for (let i = 0; i < 9; i++) {
      const t = 0.1 + i * 0.1;
      const [x, w] = brook(t);
      const y = ridge + t * (foot - ridge);
      const side = i % 2 ? 1 : -1;
      shine += `<ellipse cx="${fx(x + side * w * 0.34)}" cy="${fx(y)}" rx="${fx(w * 0.42)}" ry="${fx(M * (0.03 + t * 0.06))}" style="fill:url(#glowshrooms-halo-${['lime', 'aqua', 'aqua', 'violet'][i % 4]})"/>`;
      for (let k = 0; k < 5; k++) {
        const rx = x + w * between(r, -0.42, 0.3);
        ripples += `M${fx(rx)} ${fx(y + M * between(r, -0.03, 0.03))}q${fx(w * 0.07)} ${fx(-M * 0.004)} ${fx(w * between(r, 0.12, 0.2))} 0`;
      }
    }
    mid +=
      `<clipPath id="glowshrooms-brook-edge"><path d="${water}"/></clipPath>` +
      `<path d="${water}" style="fill:#0a0a20;stroke:#0a0a20;stroke-width:${fx(M * 0.016)}"/><path d="${water}" style="fill:url(#glowshrooms-brook)"/>` +
      `<g clip-path="url(#glowshrooms-brook-edge)">${shine}</g>` +
      `<path d="${ripples}" style="fill:none;stroke:#cfe0ff;stroke-opacity:.32;stroke-width:${fx(Math.max(0.8, M * 0.0028))};stroke-linecap:round"/>`;
    // stones along its banks, wet on top
    for (let i = 0; i < 9; i++) {
      const t = 0.08 + i * 0.1 + between(r, 0, 0.05);
      const [x, w] = brook(t);
      const s = M * (0.01 + 0.03 * t) * between(r, 0.7, 1.3);
      mid += wetStone(x + (i % 2 ? 1 : -1) * w * 0.52, ridge + t * (foot - ridge), s);
    }
  }
  // (on a tablet held upright the ridge is just behind the frog, who sits on the biggest mushroom: see `stand` below)
  const level = H - ridge > M * 0.47 && H - ridge < M * 0.61;
  // mushrooms along the ridge, each with its own patch of light
  const along = wide ? [0.2, 0.3, 0.37, 0.47, 0.56, 0.63, 0.72, 0.8] : [0.2, 0.32, 0.44, 0.58, 0.7, 0.8];
  for (const [i, f] of along.entries()) {
    const x = W * (f + between(r, -0.025, 0.025));
    const hue = ['aqua', 'lime', 'violet'][i % 3];
    const h = M * between(r, 0.05, 0.1);
    const cw = M * between(r, 0.05, 0.085);
    const lean = between(r, -10, 10);
    const [cx, cy] = tipOf(x, ry(x), h + cw * 0.2, lean);
    const drawn =
      `<circle cx="${fx(cx)}" cy="${fx(cy)}" r="${fx(cw * 1.7)}" style="fill:url(#glowshrooms-halo-${hue})"/>` +
      `<ellipse cx="${fx(x)}" cy="${fx(ry(x) + M * 0.004)}" rx="${fx(cw * 1.7)}" ry="${fx(cw * 0.26)}" style="fill:url(#glowshrooms-halo-${hue});fill-opacity:.75"/>` +
      (hue === 'violet'
        ? bell(r, x, ry(x), h, cw * 0.55, hue, lean)
        : parasol(r, x, ry(x), h, cw, hue, lean)) +
      button(x + cw * 0.8, ry(x + cw * 0.8), cw * 0.42, hue, between(r, -12, 12)) +
      button(x - cw * 0.7, ry(x - cw * 0.7), cw * 0.3, hue, between(r, -12, 12));
    if (i === 0 && level) continue; // (it would be the frog's hat)
    mid += drawn;
    caps.push({ x: cx, y: cy, R: cw * 1.5, hue, small: true });
  }
  // more of them scattered down the slope towards us, bigger as they come nearer
  {
    const slope = [];
    const room = H - M * 0.16 - ridge;
    const n = Math.max(0, Math.round((room / (M * 0.085)) * (wide ? 1.8 : 1.2)));
    for (let i = 0; i < n; i++) {
      let x = W * between(r, 0.14, 0.86);
      const t = between(r, 0.12, 0.92);
      // (on the bank, not in the brook)
      const [bx, bw] = brook((room * t) / (foot - ridge));
      const keep = bw / 2 + M * (0.05 + 0.05 * t);
      if (Math.abs(x - bx) < keep) x = bx + (x < bx ? -1 : 1) * keep;
      // (nor behind the frog, on the biggest mushroom: see `stand` below)
      const y = ridge + room * t;
      if (Math.abs(x - W * 0.2) > M * 0.19 || y < H - M * 0.62) slope.push([y, x, t]);
    }
    slope.sort((p, q) => p[0] - q[0]);
    for (const [y, x, t] of slope) {
      const hue = pick(r, ['aqua', 'lime', 'violet', 'aqua', 'lime']);
      const cw = M * (0.05 + 0.06 * t) * between(r, 0.8, 1.15);
      const h = cw * between(r, 0.9, 1.5);
      const lean = between(r, -11, 11);
      const tall = hue === 'violet';
      const [cx, cy] = tipOf(x, y, h + cw * (tall ? 0.3 : 0.2), lean);
      mid +=
        `<circle cx="${fx(cx)}" cy="${fx(cy)}" r="${fx(cw * 1.7)}" style="fill:url(#glowshrooms-halo-${hue})"/>` +
        `<ellipse cx="${fx(x)}" cy="${fx(y + M * 0.004)}" rx="${fx(cw * 1.9)}" ry="${fx(cw * 0.3)}" style="fill:url(#glowshrooms-halo-${hue});fill-opacity:.75"/>` +
        (tall ? bell(r, x, y, h, cw * 0.55, hue, lean) : parasol(r, x, y, h, cw, hue, lean)) +
        button(x + cw * 0.75, y + M * 0.004, cw * 0.36, hue, between(r, -12, 12));
      caps.push({ x: cx, y: cy, R: cw * 1.5, hue, small: true });
    }
  }
  // tufts of grass along the ridge
  let tufts = '';
  for (let x = 0; x < W; x += M * between(r, 0.015, 0.04)) {
    const len = M * between(r, 0.012, 0.03);
    tufts += `M${fx(x)} ${fx(ry(x) + 1)}q${fx(between(r, -0.3, 0.3) * len)} ${fx(-len * 0.6)} ${fx(between(r, -0.6, 0.6) * len)} ${fx(-len)}`;
  }
  // and on the slope, longer as they come nearer
  for (let i = Math.round((W / M) * 26); i > 0; i--) {
    const t = between(r, 0.05, 0.9);
    const [bx, bw] = brook(t);
    const x = W * r();
    if (Math.abs(x - bx) < bw * 0.55) continue;
    const y = ridge + t * (foot - ridge);
    for (const a of [-0.5, -0.15, 0.2, 0.55]) {
      const len = M * (0.012 + 0.035 * t) * between(r, 0.7, 1.2);
      tufts += `M${fx(x + a * len * 0.3)} ${fx(y)}q${fx(a * len * 0.2)} ${fx(-len * 0.6)} ${fx(a * len)} ${fx(-len)}`;
    }
  }
  mid +=
    `<path d="${tufts}" style="fill:none;stroke:#1d4a3f;stroke-opacity:.8;stroke-width:${fx(Math.max(0.8, M * 0.0035))};stroke-linecap:round"/>` +
    // mist lying along the ridge
    `<rect y="${fx(ridge - M * 0.09)}" width="${fx(W)}" height="${fx(M * 0.24)}" style="fill:url(#glowshrooms-haze)"/>`;

  // the near ground, rising to the roots at each side
  const gy = (x) =>
    H - M * 0.1 - M * 0.018 * Math.sin((x / W) * 7 + 1) - M * 0.05 * (Math.abs(x / W - 0.5) * 2) ** 2;
  const gpts = [];
  for (let i = -1; i <= 13; i++) gpts.push([(i / 12) * W, gy((i / 12) * W)]);
  /** The ground from its edge, `low` px further down, to the bottom of the screen. */
  const earth = (low) =>
    `<path transform="translate(0 ${fx(low)})" d="M${fx(gpts[0][0])} ${fx(gpts[0][1])}${curve(gpts)}V${fx(H)}H${fx(gpts[0][0])}Z" style="fill:url(#glowshrooms-earth)"/>`;
  let near = '';
  // a bough reaching out from the right-hand trunk across the top, mushrooms
  // growing along it and moss hanging from it
  {
    const p0 = [W - M * 0.03, H * (wide ? 0.42 : 0.4)]; // (inside the trunk, which is drawn over it)
    const p1 = [W * 0.74, H * 0.13];
    const p2 = [W * 0.4, H * 0.115];
    const [outline, up] = limb(p0, p1, p2, M * 0.046, M * 0.008);
    let moss = '';
    let on = '';
    for (let i = 2; i < up.length - 1; i++) {
      const [x, y] = up[i];
      const k = 1 - i / up.length; // (smaller towards the end of the bough)
      if (i % 2 === 0) {
        const hue = i % 4 ? 'aqua' : 'lime';
        const cw = M * (0.035 + 0.04 * k) * between(r, 0.8, 1.1);
        const h = cw * between(r, 0.8, 1.3);
        const lean = between(r, -14, 14);
        const [cx, cy] = tipOf(x, y, h + cw * 0.2, lean);
        on +=
          `<circle cx="${fx(cx)}" cy="${fx(cy)}" r="${fx(cw * 1.7)}" style="fill:url(#glowshrooms-halo-${hue})"/>` +
          parasol(r, x, y + 1, h, cw, hue, lean);
        caps.push({ x: cx, y: cy, R: cw * 1.5, hue, small: true });
      } else {
        on += button(x, y + 1, M * 0.02 * between(r, 0.8, 1.3), 'aqua', between(r, -15, 15));
      }
      const drop = M * between(r, 0.015, 0.05) * (0.5 + k);
      moss += `M${fx(x + between(r, -4, 4))} ${fx(y + M * (0.008 + 0.026 * k))}v${fx(drop)}`;
    }
    near +=
      `<path d="${moss}" style="fill:none;stroke:#14332c;stroke-width:${fx(Math.max(1, M * 0.004))};stroke-linecap:round"/>` +
      `<path d="${outline}" style="fill:#120d26"/>` +
      `<path d="M${up.map((p) => `${fx(p[0])} ${fx(p[1])}`).join('L')}" style="fill:none;stroke:rgba(${GLOW.aqua.rgb}, .3);stroke-width:${fx(Math.max(1, M * 0.004))};stroke-linecap:round"/>` +
      on;
  }
  // two great trunks, one at each side, the light catching their inner edges
  const trunks = [
    [1, M * 0.13],
    [-1, M * 0.11],
  ];
  for (const [dir, a] of trunks) {
    // an x measured from this trunk's own edge of the screen: as it is for the
    // left one, mirrored for the right
    const X = (x) => fx(dir > 0 ? x : W - x);
    const g0 = gy(dir > 0 ? a : W - a);
    /** Its inner edge, from the top down into its roots, or a line of bark a part `f` of the way out to it. */
    const edge = (f) =>
      `M${X(a * f)} -4C${X((a - M * 0.035) * f)} ${fx(H * 0.3)} ${X((a - M * 0.055) * f)} ${fx(H * 0.5)} ${X((a - M * 0.025) * f)} ${fx(g0 - M * 0.17)}C${X(a * f)} ${fx(g0 - M * 0.06)} ${X((a + M * 0.07) * f)} ${fx(g0 - M * 0.015)} ${X((a + M * 0.16) * f)} ${fx(g0 + M * 0.02)}`;
    near += `<path d="${edge(1)}V${fx(H)}H${X(-4)}V-4Z" style="fill:#080612"/>`;
    // the light round its side: soft lines, one inside the other
    for (const [f, w, o] of [
      [0.66, 0.05, 0.35],
      [0.78, 0.045, 0.45],
      [0.88, 0.028, 0.55],
    ])
      near += `<path d="${edge(f)}" style="fill:none;stroke:#1f1840;stroke-opacity:${o};stroke-width:${fx(M * w)}"/>`;
    // its bark: ridges running down into the roots, some of them broken
    for (const f of [0.14, 0.3, 0.44, 0.58, 0.72, 0.86]) {
      const gap = `${fx(M * between(r, 0.12, 0.3))} ${fx(M * between(r, 0.01, 0.03))}`;
      near += `<path d="${edge(f + between(r, -0.03, 0.03))}" style="fill:none;stroke:#06040d;stroke-width:${fx(M * between(r, 0.005, 0.009))};stroke-dasharray:${gap}"/><path d="${edge(f + 0.045)}" style="fill:none;stroke:#3d3270;stroke-opacity:${fx(0.2 + f * 0.4)};stroke-width:${fx(Math.max(0.8, M * 0.0025))};stroke-dasharray:${gap}"/>`;
    }
    near += `<path d="${edge(1)}" style="fill:none;stroke:url(#glowshrooms-rim);stroke-width:${fx(Math.max(1.2, M * 0.006))};stroke-linecap:round"/>`;
    // moss on the top of its root, in patches
    let mossy = '';
    for (let t = 0.04; t < 1; t += 0.02) {
      const u = 1 - t;
      const mx =
        u ** 3 * (a - M * 0.025) +
        3 * u * u * t * a +
        3 * u * t * t * (a + M * 0.07) +
        t ** 3 * (a + M * 0.16);
      const my = g0 - M * (u ** 3 * 0.17 + 3 * u * u * t * 0.06 + 3 * u * t * t * 0.015 - t ** 3 * 0.02);
      const s = M * 0.013 * Math.abs(Math.sin(t * 10 + dir)) * between(r, 0.6, 1.1);
      if (s > M * 0.003) mossy += oval(X(mx - s * 0.7), my + s * 0.7, s * 1.1, s * 0.7);
    }
    near += `<path d="${mossy}" style="fill:#13332d"/>`;
    // bracket fungi up the trunk, lighting the bark round them
    const n = W < H ? 5 : 3;
    for (let i = 0; i < n; i++) {
      const y = H * (0.2 + (i / n) * 0.42 + between(r, 0, 0.05));
      // (the trunk's edge here, near enough)
      const t = Math.min(1, Math.max(0, (y - H * 0.1) / (g0 - M * 0.17 - H * 0.1)));
      const ex = a - M * 0.05 * Math.sin(t * Math.PI * 0.9);
      const w = M * between(r, 0.055, 0.1);
      const hue = dir > 0 ? (i % 2 ? 'lime' : 'aqua') : i % 2 ? 'aqua' : 'violet';
      const bx = dir > 0 ? ex - M * 0.012 : W - ex + M * 0.012;
      near +=
        `<circle cx="${fx(bx + dir * w * 0.5)}" cy="${fx(y + w * 0.12)}" r="${fx(w * 1.25)}" style="fill:url(#glowshrooms-halo-${hue})"/>` +
        bracket(bx, y, w, hue, dir);
      caps.push({ x: bx + dir * w * 0.5, y: y + w * 0.1, R: w * 1.1, hue, small: true });
    }
  }
  // leaves closing in overhead, thickest in the corners: the ones behind a
  // little lighter, and a few in front lit by what glows below
  const leaves = ['', '', ''];
  for (let i = Math.round(12 + (W / M) * 9); i > 0; i--) {
    const x = r() * W;
    const side = Math.abs(x / W - 0.5) * 2;
    const y = M * (side * 0.05 - 0.02);
    leaves[1] += oval(x, y - M * 0.02, M * between(r, 0.07, 0.12), M * between(r, 0.03, 0.05));
    for (let a = 12; a <= 168; a += between(r, 11, 19)) {
      const len = M * between(r, 0.045, 0.085) * (0.8 + side * 0.5);
      const layer = r() < 0.34 ? 0 : r() < 0.93 ? 1 : 2;
      leaves[layer] += pointedLeaf(x + M * 0.0006 * (90 - a), y, a, len * (layer ? 1 : 1.25), len * 0.32);
    }
  }
  near += `<path d="${leaves[0]}" style="fill:#13102c"/><path d="${leaves[1]}" style="fill:#07060f"/><path d="${leaves[2]}" style="fill:#16382f"/>`;
  near += earth(0);
  // The mushrooms close by: [kind, x (part of the width), height and cap
  // width (parts of the screen's short side), colour, lean]. Lime parasols by
  // the left-hand roots, violet bells by the right, aqua between.
  const stand = [
    ['parasol', 0.2, 0.31, 0.27, 'lime', -3],
    ['parasol', 0.065, 0.21, 0.17, 'lime', -11],
    ['parasol', 0.34, 0.13, 0.125, 'lime', 9],
    ['bell', 0.83, 0.33, 0.11, 'violet', 4],
    ['bell', 0.945, 0.3, 0.1, 'violet', 9],
    ['bell', 0.76, 0.2, 0.085, 'violet', -8],
    ['bell', 0.895, 0.16, 0.075, 'violet', -3],
    ['parasol', 0.655, 0.16, 0.155, 'aqua', 5],
    ['parasol', 0.565, 0.095, 0.1, 'aqua', -8],
    ['parasol', 0.455, 0.075, 0.085, 'aqua', 4],
    ...(wide
      ? [
          ['bell', 0.41, 0.18, 0.08, 'violet', 6],
          ['bell', 0.385, 0.11, 0.065, 'violet', -9],
          ['parasol', 0.51, 0.2, 0.19, 'lime', -4],
          ['parasol', 0.28, 0.09, 0.09, 'aqua', -6],
        ]
      : []),
  ]
    .map(([kind, xf, hf, cf, hue, lean]) => ({ kind, x: xf * W, h: hf * M, cw: cf * M, hue, lean }))
    // (the ones standing further back first)
    .sort((p, q) => p.h - q.h);
  let stood = '';
  let pools = '';
  for (const s of stand) {
    const y = gy(s.x) + M * 0.012;
    const capH = s.kind === 'bell' ? s.cw * 0.55 : s.cw * 0.22;
    const [cx, cy] = tipOf(s.x, y, s.h + capH, s.lean);
    const R = s.kind === 'bell' ? s.cw * 2.3 : s.cw * 1.25;
    pools += `<ellipse cx="${fx(s.x)}" cy="${fx(y)}" rx="${fx(R * 1.5)}" ry="${fx(R * 0.24)}" style="fill:url(#glowshrooms-halo-${s.hue});fill-opacity:.8"/>`;
    stood +=
      s.kind === 'bell'
        ? bell(r, s.x, y, s.h, s.cw, s.hue, s.lean)
        : parasol(r, s.x, y, s.h, s.cw, s.hue, s.lean);
    caps.push({ x: cx, y: cy, R, hue: s.hue });
    // (a frog sits on the biggest cap)
    if (s.h === 0.31 * M) {
      const [px, py] = tipOf(s.x, y, s.h + s.cw * 0.43, s.lean);
      const k = M * 0.0019;
      stood += `<g transform="translate(${fx(px + s.cw * 0.06)} ${fx(py)}) rotate(4)">${put(FROG, -30 * k, -41 * k, k)}</g>`;
    }
    // little ones round its foot
    for (let i = 0; i < 3; i++) {
      const bx = s.x + between(r, -1, 1) * s.cw * 0.9;
      stood += button(bx, gy(bx) + M * 0.014, s.cw * between(r, 0.14, 0.26), s.hue, between(r, -14, 14));
    }
  }
  near += pools + stood;
  // grass in front of them, dark against the glow: two shades of it
  const blades = ['', ''];
  for (let x = 0; x < W; x += M * between(r, 0.007, 0.018)) {
    const [len, w] = [M * between(r, 0.025, 0.07), M * between(r, 0.004, 0.0075)];
    const [y, lean] = [gy(x) + M * 0.022, between(r, -0.55, 0.55) * len];
    blades[r() < 0.6 ? 0 : 1] +=
      `M${fx(x - w)} ${fx(y)}Q${fx(x - w * 0.4 + lean * 0.2)} ${fx(y - len * 0.6)} ${fx(x + lean)} ${fx(y - len)}Q${fx(x + w * 0.9 + lean * 0.25)} ${fx(y - len * 0.5)} ${fx(x + w)} ${fx(y)}Z`;
  }
  // (and the ground again, a little lower, over the feet of it all)
  near += `<path d="${blades[1]}" style="fill:#174038"/><path d="${blades[0]}" style="fill:#0a1f1e"/>${earth(M * 0.02)}${pools}`;
  layout.caps = caps;

  let h =
    el('glowshrooms-glow', { background: 'linear-gradient(#090716, #110d29 40%, #131a33 68%, #0a1218)' }) +
    screen(far) +
    screen(mid);
  // ferns on the ridge, swaying
  for (const [xf, len] of [[0.13, level ? 0.1 : 0.17], [0.9, 0.2], ...(wide ? [[0.52, 0.13]] : [])]) {
    const L = M * len;
    h += el(
      'glowshrooms-frond',
      {
        left: `${fx(xf * W - L * 0.8)}px`,
        top: `${fx(ry(xf * W) + M * 0.01 - L)}px`,
        width: `${fx(L * 1.6)}px`,
        height: `${fx(L)}px`,
        '--d': `${fx(between(r, 4.5, 6.5))}s`,
        '--delay': `${fx(-r() * 6)}s`,
        '--a': '1.6deg',
      },
      fern(r, L, 5)
    );
  }
  // a snail making its way along the ridge, in no hurry at all
  {
    const sw = M * 0.085;
    const x0 = W * 0.17;
    h += el(
      'glowshrooms-snail',
      {
        left: `${fx(x0)}px`,
        top: `${fx(ridge - sw * 0.6)}px`,
        width: `${fx(sw)}px`,
        height: `${fx(sw * 0.633)}px`,
        '--dx': `${fx(W * 0.6)}px`,
        '--d': `${fx(Math.max(90, (W * 0.6) / (M * 0.0045)))}s`,
        '--rs': 0.3,
      },
      SNAIL
    );
  }
  h += screen(near);
  // ferns in the bottom corners, in front of everything
  for (const xf of [0.02, 0.99]) {
    const L = M * 0.26;
    h += el(
      'glowshrooms-frond',
      {
        left: `${fx(xf * W - L * 0.8)}px`,
        top: `${fx(H + M * 0.02 - L)}px`,
        width: `${fx(L * 1.6)}px`,
        height: `${fx(L)}px`,
        '--d': `${fx(between(r, 5, 7))}s`,
        '--delay': `${fx(-r() * 7)}s`,
        '--a': '2deg',
      },
      fern(r, L, 6)
    );
  }
  // vines hanging from overhead, their buds alight
  const hang = wide ? [0.17, 0.3, 0.5, 0.63, 0.85] : [0.2, 0.36, 0.86];
  hang.forEach((xf, i) => {
    const vw = M * 0.1;
    const len = H * between(r, 0.14, 0.3);
    h += el(
      'glowshrooms-vine',
      {
        left: `${fx(xf * W - vw / 2)}px`,
        top: `${fx(-M * 0.01)}px`,
        width: `${fx(vw)}px`,
        height: `${fx(len)}px`,
        '--d': `${fx(between(r, 5, 8))}s`,
        '--delay': `${fx(-r() * 8)}s`,
        '--a': `${fx(between(r, 2, 3.5))}deg`,
      },
      vine(r, vw, len, ['aqua', 'lime', 'violet'][i % 3])
    );
  });
  // two moths, wandering about on glowing wings
  for (const [x, y, dir, hue] of wide
    ? [
        [0.4, 0.42, 1, 'aqua'],
        [0.68, 0.34, -1, 'lime'],
      ]
    : [
        [0.3, 0.44, 1, 'aqua'],
        [0.66, 0.36, -1, 'lime'],
      ]) {
    const s = M * 0.085;
    h += el(
      'glowshrooms-moth',
      {
        left: `${fx(W * x)}px`,
        top: `${fx(H * y)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--w': `${fx(M * 0.2 * dir)}px`,
        '--h': `${fx(H * 0.09)}px`,
        '--d': `${fx(between(r, 13, 18))}s`,
      },
      moth(hue)
    );
  }
  // every big cap breathes light
  for (const c of caps) {
    if (c.small) continue;
    const R = c.R * 1.1;
    h += el('glowshrooms-halo', {
      left: `${fx(c.x - R)}px`,
      top: `${fx(c.y - R)}px`,
      width: `${fx(R * 2)}px`,
      height: `${fx(R * 2)}px`,
      background: `radial-gradient(circle, rgba(${GLOW[c.hue].rgb}, .36), rgba(${GLOW[c.hue].rgb}, .12) 45%, transparent 70%)`,
      '--d': `${fx(between(r, 3, 6))}s`,
      '--delay': `${fx(-r() * 6)}s`,
    });
  }
  // Spores lifting off some of the caps and wandering up into the dark, a few
  // at a time: each little puff is ONE moving piece with its spores a little
  // apart inside it, since every moving piece costs the browser a little on
  // each frame it draws (a piece for every spore made this one of the slowest
  // themes to swipe over).
  const from = shuffled(r, caps);
  for (const c of [
    ...from.filter((c) => !c.small).slice(0, 5),
    ...from.filter((c) => c.small).slice(0, wide ? 9 : 7),
  ]) {
    const glow = `radial-gradient(circle, ${GLOW[c.hue].hi}, rgba(${GLOW[c.hue].rgb}, .7) 40%, transparent 72%)`;
    let dots = '';
    for (let k = 0; k < 4; k++) {
      const s = between(r, 0.5, 1.2);
      dots += `<i style="left:${fx(between(r, -4, 4))}cqmin;top:${fx(k * between(r, 1.8, 2.8))}cqmin;width:${fx(s)}cqmin;height:${fx(s)}cqmin;background:${glow}"></i>`;
    }
    const d = between(r, 9, 17);
    h += el(
      'glowshrooms-spore',
      {
        left: `${fx(c.x + between(r, -0.5, 0.5) * c.R)}px`,
        top: `${fx(c.y - c.R * 0.2)}px`,
        '--dy': `${fx(-between(r, 26, 62))}cqmin`,
        '--d': `${fx(d)}s`,
        '--delay': `${fx(-r() * d)}s`,
        '--rs': fx(between(r, 0.15, 0.9)),
        '--sx': `${fx(between(r, 1, 3.4))}cqmin`,
        '--sd': `${fx(between(r, 2.4, 4.6))}s`,
        '--sdelay': `${fx(-r() * 4)}s`,
      },
      dots
    );
  }
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. Every cap flashes
 * and puffs out a cloud of spores, and moths fly up out of the light.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.glowshrooms-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 3);
  const layer = document.createElement('div');
  layer.className = 'glowshrooms-win';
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
 * Win: every cap puffs: a flash of light and a cloud of spores from each, the
 * biggest ones twice, and moths fly up out of them (and they all breathe
 * faster).
 */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const k = PUFF_SCALE;
  const caps = layout.caps || [];
  const big = caps.filter((c) => !c.small);
  // (the big ones, and enough of the small ones to light the whole wood)
  const from = [...big, ...caps.filter((c) => c.small)].slice(0, 18);
  const twice = new Set([...big].sort((a, b) => b.R - a.R).slice(0, 4));
  let h = '';
  from.forEach((c, ci) => {
    const g = GLOW[c.hue];
    const t0 = 0.15 + (ci % 6) * 0.2 + r() * 0.2;
    // (Glows this size cover a good part of the screen between them, and
    // every bit of screen a see-through piece covers has to be mixed again
    // each frame: so the flash stays near its cap, and the widest is held in.)
    const R = Math.min(c.R * (c.small ? 1.7 : 1.2), M * 0.3);
    h += el('glowshrooms-capglow', {
      left: `${fx(c.x - R * k)}px`,
      top: `${fx(c.y - R * k)}px`,
      width: `${fx(R * 2 * k)}px`,
      height: `${fx(R * 2 * k)}px`,
      background: `radial-gradient(closest-side, rgba(${g.rgb}, .7), rgba(${g.rgb}, .22) 57%, transparent)`,
      '--s': fx(1 / k),
      '--t': `${fx(t0)}s`,
    });
    if (c.small) {
      h += sporeCloud(r, c, 7, M * 0.15, M, t0);
    } else {
      // a bigger cap throws its spores further
      const far = Math.max(M * 0.16, Math.min(M * 0.34, c.R * 1.4));
      h += sporeCloud(r, c, 15, far, M, t0);
      // and from the biggest, a second, thinner puff
      if (twice.has(c)) h += sporeCloud(r, c, 10, far, M, t0 + 1.35);
    }
  });
  // moths, up from the big caps and away, each on a bend of its own
  shuffled(r, big)
    .slice(0, 5)
    .forEach((c, i) => {
      const s = M * between(r, 0.09, 0.14);
      const way = c.x < W / 2 ? 1 : -1;
      h += el(
        'glowshrooms-fly',
        {
          left: `${fx(c.x - s / 2)}px`,
          top: `${fx(c.y - s / 2)}px`,
          width: `${fx(s)}px`,
          height: `${fx(s)}px`,
          '--dx': `${fx(way * W * between(r, 0.05, 0.42))}px`,
          '--dy': `${fx(-H * between(r, 0.45, 0.75))}px`,
          '--bend': `${fx(-way * M * between(r, 0.08, 0.2))}px`,
          '--t': `${fx(0.45 + i * 0.22)}s`,
          '--d': `${fx(between(r, 2, 2.5))}s`,
        },
        moth(c.hue)
      );
    });
  return h;
}

// ---------------- one thing at a time ----------------

/** A glowing mushroom with little ones round its foot, `size` px high: 'lime', 'aqua' or 'violet'. */
export function glowingMushroom(size, hue = 'lime', seed = 3) {
  const r = seeded(seed);
  const [x, y] = [size * 0.5, size * 0.94];
  const [h, cw] = [size * 0.5, size * 0.66];
  return box(
    size,
    size,
    lights([[x, y - h - cw * 0.1, size * 0.5, hue]]) +
      screen(
        `<defs>${glowPaint()}</defs><ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(size * 0.44)}" ry="${fx(size * 0.06)}" style="fill:url(#glowshrooms-halo-${hue})"/>` +
          button(size * 0.2, y, size * 0.13, hue, -9) +
          button(size * 0.74, y - size * 0.01, size * 0.17, hue, 7) +
          parasol(r, x, y, h, cw, hue, -3) +
          button(size * 0.31, y + size * 0.03, size * 0.16, hue, 5) +
          button(size * 0.84, y + size * 0.03, size * 0.11, hue, 12)
      )
  );
}

/** Three tall bell mushrooms, `size` px high. */
export function bells(size, hue = 'violet', seed = 4) {
  const r = seeded(seed);
  const y = size * 0.95;
  return box(
    size,
    size,
    lights([
      [size * 0.52, size * 0.28, size * 0.42, hue],
      [size * 0.24, size * 0.52, size * 0.3, hue],
    ]) +
      screen(
        `<defs>${glowPaint()}</defs><ellipse cx="${fx(size * 0.5)}" cy="${fx(y)}" rx="${fx(size * 0.42)}" ry="${fx(size * 0.05)}" style="fill:url(#glowshrooms-halo-${hue})"/>` +
          bell(r, size * 0.5, y, size * 0.56, size * 0.29, hue, 2) +
          bell(r, size * 0.68, y, size * 0.32, size * 0.22, hue, 11) +
          bell(r, size * 0.33, y, size * 0.36, size * 0.24, hue, -9) +
          button(size * 0.83, y + size * 0.01, size * 0.1, hue, 6)
      )
  );
}

/** Shelf mushrooms growing up the bark of a tree, filling a box of `w` x `h` px. */
export function shelfMushrooms(w, h) {
  const m = Math.min(w, h);
  /** The tree's edge, a part `f` of the way out to it. */
  const edge = (f) =>
    `M${fx(w * 0.42 * f)} 0C${fx(w * 0.34 * f)} ${fx(h * 0.35)} ${fx(w * 0.36 * f)} ${fx(h * 0.68)} ${fx(w * 0.46 * f)} ${fx(h)}`;
  let bark = `<path d="${edge(1)}H0V0Z" style="fill:#0d0a1c"/><path d="${edge(0.84)}" style="fill:none;stroke:#241c4a;stroke-width:${fx(w * 0.12)}"/>`;
  [0.12, 0.3, 0.46, 0.62, 0.78, 0.92].forEach((f, i) => {
    const gap = `${fx(m * (0.3 - i * 0.03))} ${fx(m * 0.03)}`;
    bark += `<path d="${edge(f)}" style="fill:none;stroke:#06040d;stroke-width:${fx(m * 0.014)};stroke-dasharray:${gap}"/><path d="${edge(f + 0.04)}" style="fill:none;stroke:#4a3d86;stroke-opacity:.6;stroke-width:${fx(m * 0.006)};stroke-dasharray:${gap}"/>`;
  });
  // [part of the way across and down, how long, colour] each
  const grown = [
    [0.36, 0.2, 0.34, 'aqua'],
    [0.32, 0.45, 0.48, 'violet'],
    [0.35, 0.68, 0.4, 'lime'],
    [0.42, 0.88, 0.26, 'aqua'],
  ];
  return box(
    w,
    h,
    screen(
      `<defs>${glowPaint()}</defs>${bark}<path d="${edge(1)}" style="fill:none;stroke:#5fe9e0;stroke-opacity:.35;stroke-width:${fx(m * 0.008)}"/>`
    ) +
      lights(grown.map(([x, y, long, hue]) => [w * x + m * long * 0.5, h * y, m * long * 0.75, hue])) +
      screen(grown.map(([x, y, long, hue]) => bracket(w * x, h * y, m * long, hue, 1)).join('')),
    'glowshrooms-cut'
  );
}

/** A ring of little mushrooms on a mossy mound, spores rising from them, `size` px across. */
export function fairyRing(size, seed = 8) {
  const r = seeded(seed);
  const [x, y] = [size * 0.5, size * 0.68];
  const hues = ['lime', 'aqua', 'violet'];
  const ringOf = [];
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * Math.PI * 2 + 0.3;
    ringOf.push([
      x + Math.cos(a) * size * 0.37,
      y + Math.sin(a) * size * 0.15,
      hues[i % 3],
      between(r, 0.14, 0.19) * (1 + Math.sin(a) * 0.2),
    ]);
  }
  ringOf.sort((p, q) => p[1] - q[1]);
  let tufts = '';
  for (let i = 0; i < 46; i++) {
    const a = r() * Math.PI * 2;
    const [tx, ty] = [
      x + Math.cos(a) * size * 0.45 * Math.sqrt(r()),
      y + size * 0.03 + Math.sin(a) * size * 0.19 * Math.sqrt(r()),
    ];
    tufts += `M${fx(tx)} ${fx(ty)}q${fx(between(r, -2, 2))} ${fx(-size * 0.02)} ${fx(between(r, -0.02, 0.02) * size)} ${fx(-size * between(r, 0.03, 0.06))}`;
  }
  let spores = '';
  for (let i = 0; i < 5; i++) {
    const c = GLOW[hues[i % 3]];
    let dots = '';
    for (let k = 0; k < 4; k++) {
      const s = size * between(r, 0.012, 0.024);
      dots += `<i style="left:${fx(between(r, -0.08, 0.08) * size)}px;top:${fx(k * size * 0.05)}px;width:${fx(s)}px;height:${fx(s)}px;background:radial-gradient(circle, ${c.hi}, rgba(${c.rgb}, .7) 40%, transparent 72%)"></i>`;
    }
    spores += el(
      'glowshrooms-spore glowshrooms-spores',
      {
        left: `${fx(size * (0.2 + i * 0.15))}px`,
        top: `${fx(size * 0.56)}px`,
        '--dy': `${fx(-size * between(r, 0.4, 0.55))}px`,
        '--sx': `${fx(size * 0.03)}px`,
        '--d': `${fx(between(r, 5, 7))}s`,
        '--delay': `${fx(-r() * 7)}s`,
        '--sd': '2.6s',
        '--sdelay': `${fx(-r() * 3)}s`,
      },
      dots
    );
  }
  return box(
    size,
    size,
    lights([[x, y - size * 0.06, size * 0.5, 'aqua']]) +
      screen(
        `<defs>${glowPaint()}</defs><ellipse cx="${fx(x)}" cy="${fx(y + size * 0.05)}" rx="${fx(size * 0.49)}" ry="${fx(size * 0.2)}" style="fill:#0b1a20"/><ellipse cx="${fx(x)}" cy="${fx(y + size * 0.02)}" rx="${fx(size * 0.47)}" ry="${fx(size * 0.18)}" style="fill:#14352f"/>` +
          `<path d="${tufts}" style="fill:none;stroke:#2f7a62;stroke-opacity:.8;stroke-width:${fx(size * 0.007)};stroke-linecap:round"/>` +
          ringOf
            .map(
              ([mx, my, hue, s]) =>
                `<ellipse cx="${fx(mx)}" cy="${fx(my)}" rx="${fx(size * 0.12)}" ry="${fx(size * 0.04)}" style="fill:url(#glowshrooms-halo-${hue})"/>${button(mx, my, size * s, hue, between(r, -10, 10))}`
            )
            .join('')
      ) +
      spores
  );
}

/** A moth on glowing wings, wandering about, `size` px across: 'lime', 'aqua' or 'violet'. */
export function glowMoth(size, hue = 'aqua') {
  const s = size * 0.76;
  return box(
    size,
    size,
    defs(glowPaint()) +
      el(
        'glowshrooms-moth',
        {
          left: `${fx((size - s) / 2)}px`,
          top: `${fx((size - s) / 2)}px`,
          width: `${fx(s)}px`,
          height: `${fx(s)}px`,
          '--w': `${fx(size * 0.05)}px`,
          '--h': `${fx(size * 0.08)}px`,
          '--d': '9s',
        },
        moth(hue)
      )
  );
}

/** A frog sitting on a glowing cap, `size` px across. */
export function frog(size) {
  const r = seeded(5);
  const [x, y, cw] = [size * 0.5, size * 0.8, size * 0.92];
  const k = size * 0.0082;
  return box(
    size,
    size,
    lights([[x, y - cw * 0.12, size * 0.5, 'lime']]) +
      screen(
        `<defs>${glowPaint()}</defs>${parasol(r, x, y, -size * 0.004, cw, 'lime', 0)}${put(FROG, x - 30 * k + size * 0.02, y - cw * 0.43 - 41 * k, k)}`
      ),
    'glowshrooms-cut'
  );
}

/** A snail with a shining shell, going along a mossy branch, filling a box of `w` x `h` px. */
export function snail(w, h) {
  const m = Math.min(w, h);
  const y = h * 0.72; // (the top of the branch)
  const s = m * 0.5;
  /** The branch's top or its underside: a bend across the box, at y. */
  const bend = (y0) => `${fx(y0)}Q${fx(w * 0.5)} ${fx(y0 - m * 0.08)}`;
  return box(
    w,
    h,
    defs(glowPaint()) +
      screen(
        `<path d="M0 ${bend(y)} ${fx(w)} ${fx(y + m * 0.02)}V${fx(y + m * 0.17)}Q${fx(w * 0.5)} ${fx(y + m * 0.07)} 0 ${fx(y + m * 0.15)}Z" style="fill:#1d1838"/><path d="M0 ${bend(y)} ${fx(w)} ${fx(y + m * 0.02)}" style="fill:none;stroke:#2f7a62;stroke-width:${fx(m * 0.024)}"/>` +
          button(w * 0.1, y - m * 0.012, m * 0.15, 'aqua', -8) +
          button(w * 0.88, y - m * 0.004, m * 0.2, 'lime', 7) +
          button(w * 0.97, y + m * 0.012, m * 0.12, 'lime', 14)
      ) +
      el(
        'glowshrooms-crawl',
        {
          left: `${fx(w * 0.44 - s / 2)}px`,
          top: `${fx(y - m * 0.035 - s * 0.61)}px`,
          width: `${fx(s)}px`,
          height: `${fx(s * 0.633)}px`,
        },
        SNAIL
      ),
    'glowshrooms-cut'
  );
}

/** A vine hanging down, its berries alight, `size` px high. */
export function berryVine(size, seed = 6) {
  const r = seeded(seed);
  /** One vine, its middle at x, `long` px long. */
  const one = (x, long, w, hue, secs) =>
    el(
      'glowshrooms-vine',
      {
        left: `${fx(x - w / 2)}px`,
        top: '0',
        width: `${fx(w)}px`,
        height: `${fx(long)}px`,
        '--d': `${secs}s`,
        '--a': '2.5deg',
      },
      vine(r, w, long, hue)
    );
  return box(
    size,
    size,
    defs(glowPaint()) +
      one(size * 0.27, size * 0.66, size * 0.3, 'violet', 5) +
      one(size * 0.72, size * 0.52, size * 0.26, 'lime', 6) +
      one(size * 0.5, size * 0.88, size * 0.34, 'aqua', 7),
    'glowshrooms-cut'
  );
}

/** A fern with a light behind it, swaying, `size` px across. */
export function swayingFern(size, seed = 2) {
  const r = seeded(seed);
  const long = size * 0.61;
  const y = size * 0.9;
  return box(
    size,
    size,
    lights([
      [size * 0.5, size * 0.56, size * 0.5, 'aqua'],
      [size * 0.5, size * 0.76, size * 0.36, 'lime'],
    ]) +
      el(
        'glowshrooms-frond',
        {
          left: `${fx(size * 0.012)}px`,
          top: `${fx(y - long)}px`,
          width: `${fx(long * 1.6)}px`,
          height: `${fx(long)}px`,
          '--d': '5s',
          '--a': '2deg',
        },
        fern(r, long, 8)
      ) +
      screen(
        `<defs>${glowPaint()}</defs>${button(size * 0.4, y + size * 0.02, size * 0.17, 'lime', -10)}${button(size * 0.59, y + size * 0.03, size * 0.13, 'lime', 9)}${button(size * 0.5, y + size * 0.045, size * 0.1, 'aqua', 2)}`
      )
  );
}

/** The wood in the mist, with moonlight slanting down, filling a box of `w` x `h` px. */
export function mistyWood(w, h, seed = 12) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  const foot = h * 0.86;
  let out = `<defs>${glowPaint()}${lin('glowshrooms-mist', [
    [0, '#8ea2ff', 0],
    [0.7, '#8ea2ff', 0.24],
    [1, '#8ea2ff', 0],
  ])}</defs>${moonbeams(r, w, h, m)}${mistyTrees(r, w, foot + m * 0.03, m * 1.5)}<rect y="${fx(h * 0.4)}" width="${fx(w)}" height="${fx(h * 0.56)}" style="fill:url(#glowshrooms-mist)"/>`;
  let mounds = '';
  for (let x = 0; x < w + m * 0.2; x += m * between(r, 0.12, 0.3))
    mounds += oval(x, foot + m * 0.05, m * between(r, 0.14, 0.26), m * between(r, 0.05, 0.09));
  out += `<path d="${mounds}M0 ${fx(foot + m * 0.03)}H${fx(w)}V${fx(h)}H0Z" style="fill:#0e0d28"/>`;
  for (let x = m * 0.12, i = 0; x < w; x += m * between(r, 0.16, 0.34), i++) {
    const hue = ['aqua', 'lime', 'violet'][i % 3];
    const s = m * between(r, 0.12, 0.2);
    out += `<circle cx="${fx(x)}" cy="${fx(foot - s * 0.6)}" r="${fx(s * 1.1)}" style="fill:url(#glowshrooms-halo-${hue})"/>`;
    out +=
      hue === 'violet'
        ? bell(r, x, foot + m * 0.02, s * 0.9, s * 0.55, hue, between(r, -8, 8))
        : parasol(r, x, foot + m * 0.02, s * 0.8, s, hue, between(r, -8, 8));
  }
  return box(
    w,
    h,
    el('glowshrooms-full', { background: 'linear-gradient(#1a1840, #2a2a5c 70%, #12112e)' }) + screen(out),
    'glowshrooms-cut'
  );
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

/** A smooth line through points [[x, y]...], as the middle of an SVG path (no "M"). */
function curve(pts) {
  let d = '';
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const mx = (x0 + x1) / 2;
    d += `C${fx(mx)} ${fx(y0)} ${fx(mx)} ${fx(y1)} ${fx(x1)} ${fx(y1)}`;
  }
  return d;
}

// The three lights in the wood: a cap's colour, its brightest and its
// deepest, and the same colour as "r, g, b" for glows.
const GLOW = {
  lime: { cap: '#b9f15a', hi: '#f1ffc9', deep: '#4c8a24', rgb: '185, 241, 90' },
  aqua: { cap: '#5fe9e0', hi: '#d6fffb', deep: '#1b7c85', rgb: '95, 233, 224' },
  violet: { cap: '#d58bff', hi: '#f7e0ff', deep: '#6c36a4', rgb: '213, 139, 255' },
};

// Where a bracket grows out of the bark: it fades away into it.
const TUCKED = [
  [0.06, '#fff', 0],
  [0.24, '#fff'],
];

/** The gradients the mushrooms are painted with, in each of the three lights, and the masks that fade the backs of the brackets. */
function glowPaint() {
  let out = '';
  for (const [hue, c] of Object.entries(GLOW)) {
    out +=
      // a cap glows from underneath: bright at the rim, deep on top
      `<radialGradient id="glowshrooms-cap-${hue}" cx=".5" cy="1" r="1"><stop offset="0" stop-color="${c.hi}"/><stop offset=".42" stop-color="${c.cap}"/><stop offset="1" stop-color="${c.deep}"/></radialGradient>` +
      `<linearGradient id="glowshrooms-stem-${hue}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.hi}" stop-opacity=".98"/><stop offset=".4" stop-color="${c.cap}" stop-opacity=".88"/><stop offset="1" stop-color="${c.deep}" stop-opacity=".8"/></linearGradient>` +
      `<radialGradient id="glowshrooms-halo-${hue}"><stop offset="0" stop-color="rgb(${c.rgb})" stop-opacity=".5"/><stop offset=".45" stop-color="rgb(${c.rgb})" stop-opacity=".16"/><stop offset="1" stop-color="rgb(${c.rgb})" stop-opacity="0"/></radialGradient>`;
  }
  return (
    out +
    lin('glowshrooms-tucked-right', TUCKED, [0, 0, 1, 0]) +
    lin('glowshrooms-tucked-left', TUCKED, [1, 0, 0, 0]) +
    '<mask id="glowshrooms-tuck-right" maskContentUnits="objectBoundingBox"><rect width="1" height="1" style="fill:url(#glowshrooms-tucked-right)"/></mask>' +
    '<mask id="glowshrooms-tuck-left" maskContentUnits="objectBoundingBox"><rect width="1" height="1" style="fill:url(#glowshrooms-tucked-left)"/></mask>'
  );
}

/** Where the end of a stalk `len` long is, standing at (x, y) and leaning `lean` degrees. */
const tipOf = (x, y, len, lean) => [
  x + len * Math.sin((lean * Math.PI) / 180),
  y - len * Math.cos((lean * Math.PI) / 180),
];

// Where a parasol's spots are: [across (parts of the cap's width), up (parts of its height there), size].
const CAP_SPOTS = [
  [-0.02, 0.86, 0.75],
  [-0.2, 0.68, 1],
  [0.18, 0.72, 0.85],
  [-0.35, 0.4, 0.7],
  [0.01, 0.5, 1.2],
  [0.33, 0.42, 0.85],
  [-0.17, 0.27, 0.7],
  [0.19, 0.24, 0.6],
];

/**
 * A parasol mushroom standing at (x, y): h to the cap's rim, the cap cw wide. hue: the light it
 * gives, one of GLOW; lean: how far it leans (degrees).
 */
function parasol(r, x, y, h, cw, hue, lean) {
  const c = GLOW[hue];
  const ch = cw * 0.44; // the cap's height
  const sw = cw * 0.1; // the stem's width under the cap
  const t = -h;
  let spots = '';
  for (const [across, up, size] of CAP_SPOTS) {
    const u = (across + between(r, -0.025, 0.025)) * cw;
    const dome = ch * Math.sqrt(1 - (u / (cw / 2)) ** 2);
    const rx = cw * 0.052 * size * between(r, 0.75, 1.05);
    // (flatter, and turned with the cap, towards its edges)
    spots += oval(
      u,
      t - dome * (up + between(r, -0.04, 0.04)),
      rx * (1 - Math.abs(across) * 0.9),
      rx * 0.74,
      across * 100
    );
  }
  // the gills, fanning out from the stem to the edge of the cap's underside
  let gills = '';
  for (let a = -84; a <= 84; a += 8) {
    const [sin, cos] = [Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)];
    gills += `M${fx(sin * sw * 0.5)} ${fx(t + ch * 0.06)}L${fx(sin * cw * 0.455)} ${fx(t + ch * (0.07 + 0.2 * cos))}`;
  }
  const f = t * 0.8; // (where the frill hangs from)
  return (
    `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(lean)})">` +
    // the stem, flaring a little at the foot, and the frill round it
    `<path d="M${fx(-sw / 2)} ${fx(t)}C${fx(-sw * 0.7)} ${fx(t * 0.6)} ${fx(-sw * 0.9)} ${fx(t * 0.25)} ${fx(-sw * 1.3)} 0H${fx(sw * 1.3)}C${fx(sw * 0.9)} ${fx(t * 0.25)} ${fx(sw * 0.7)} ${fx(t * 0.6)} ${fx(sw / 2)} ${fx(t)}Z" style="fill:url(#glowshrooms-stem-${hue})"/>` +
    `<path d="M${fx(-sw * 0.55)} ${fx(f)}Q0 ${fx(f + sw * 0.2)} ${fx(sw * 0.55)} ${fx(f)}L${fx(sw * 1.1)} ${fx(f + sw * 0.8)}Q${fx(sw * 0.82)} ${fx(f + sw * 0.72)} ${fx(sw * 0.6)} ${fx(f + sw * 1.02)}Q${fx(sw * 0.28)} ${fx(f + sw * 0.86)} 0 ${fx(f + sw * 1.14)}Q${fx(-sw * 0.28)} ${fx(f + sw * 0.86)} ${fx(-sw * 0.6)} ${fx(f + sw * 1.02)}Q${fx(-sw * 0.82)} ${fx(f + sw * 0.72)} ${fx(-sw * 1.1)} ${fx(f + sw * 0.8)}Z" style="fill:${c.hi};fill-opacity:.72"/>` +
    // under the cap: the gills, lit from within
    `<ellipse cy="${fx(t + ch * 0.07)}" rx="${fx(cw * 0.465)}" ry="${fx(ch * 0.21)}" style="fill:${c.deep}"/>` +
    `<path d="${gills}" style="stroke:${c.hi};stroke-opacity:.6;stroke-width:${fx(Math.max(0.5, cw * 0.008))}"/>` +
    // the cap with a sheen on it, its spots, and its rim (the brightest line of all)
    `<path d="M${fx(-cw / 2)} ${fx(t)}C${fx(-cw / 2)} ${fx(t - ch * 1.35)} ${fx(cw / 2)} ${fx(t - ch * 1.35)} ${fx(cw / 2)} ${fx(t)}Q0 ${fx(t + ch * 0.26)} ${fx(-cw / 2)} ${fx(t)}Z" style="fill:url(#glowshrooms-cap-${hue})"/>` +
    `<path d="M${fx(-cw * 0.42)} ${fx(t - ch * 0.42)}C${fx(-cw * 0.36)} ${fx(t - ch * 0.84)} ${fx(-cw * 0.14)} ${fx(t - ch * 1)} ${fx(cw * 0.08)} ${fx(t - ch * 0.97)}C${fx(-cw * 0.12)} ${fx(t - ch * 0.88)} ${fx(-cw * 0.3)} ${fx(t - ch * 0.72)} ${fx(-cw * 0.42)} ${fx(t - ch * 0.42)}Z" style="fill:${c.hi};fill-opacity:.4"/>` +
    `<path d="${spots}" style="fill:${c.hi};fill-opacity:.66"/>` +
    `<path d="M${fx(-cw / 2)} ${fx(t)}Q0 ${fx(t + ch * 0.26)} ${fx(cw / 2)} ${fx(t)}" style="fill:none;stroke:${c.hi};stroke-opacity:.9;stroke-width:${fx(Math.max(0.8, cw * 0.018))};stroke-linecap:round"/>` +
    '</g>'
  );
}

/**
 * A bell mushroom standing at (x, y): a tall ribbed cap, cw wide, on a thin bent stem h high. hue,
 * lean: as for a parasol.
 */
function bell(r, x, y, h, cw, hue, lean) {
  const c = GLOW[hue];
  const ch = cw * 1.12;
  const sw = cw * 0.09;
  const t = -h;
  const bend = between(r, -1, 1) * cw * 0.3;
  let ribs = '';
  for (let k = -3; k <= 3; k++) {
    ribs += `M0 ${fx(t - ch * 0.96)}Q${fx(k * cw * 0.1)} ${fx(t - ch * 0.5)} ${fx(k * cw * 0.15)} ${fx(t + ch * 0.03 * (1 - Math.abs(k) / 3))}`;
  }
  return (
    `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(lean)})">` +
    `<path d="M${fx(-sw / 2)} ${fx(t)}Q${fx(bend - sw / 2)} ${fx(t * 0.5)} ${fx(-sw * 0.8)} 0H${fx(sw * 0.8)}Q${fx(bend + sw / 2)} ${fx(t * 0.5)} ${fx(sw / 2)} ${fx(t)}Z" style="fill:url(#glowshrooms-stem-${hue})"/>` +
    `<ellipse cy="${fx(t + ch * 0.02)}" rx="${fx(cw * 0.46)}" ry="${fx(ch * 0.075)}" style="fill:${c.deep}"/>` +
    `<path d="M${fx(-cw / 2)} ${fx(t)}C${fx(-cw * 0.5)} ${fx(t - ch * 0.55)} ${fx(-cw * 0.26)} ${fx(t - ch)} 0 ${fx(t - ch)}C${fx(cw * 0.26)} ${fx(t - ch)} ${fx(cw * 0.5)} ${fx(t - ch * 0.55)} ${fx(cw / 2)} ${fx(t)}Q0 ${fx(t + ch * 0.1)} ${fx(-cw / 2)} ${fx(t)}Z" style="fill:url(#glowshrooms-cap-${hue})"/>` +
    `<path d="${ribs}" style="fill:none;stroke:${c.deep};stroke-opacity:.55;stroke-width:${fx(Math.max(0.6, cw * 0.02))}"/>` +
    `<path d="M${fx(-cw / 2)} ${fx(t)}Q0 ${fx(t + ch * 0.1)} ${fx(cw / 2)} ${fx(t)}" style="fill:none;stroke:${c.hi};stroke-opacity:.9;stroke-width:${fx(Math.max(0.8, cw * 0.03))};stroke-linecap:round"/>` +
    '</g>'
  );
}

/** A little round mushroom, s across, standing at (x, y). hue, lean: as for a parasol. */
function button(x, y, s, hue, lean = 0) {
  return (
    `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(lean)})">` +
    `<rect x="${fx(-s * 0.12)}" y="${fx(-s * 0.56)}" width="${fx(s * 0.24)}" height="${fx(s * 0.56)}" rx="${fx(s * 0.08)}" style="fill:url(#glowshrooms-stem-${hue})"/>` +
    `<path d="M${fx(-s / 2)} ${fx(-s * 0.5)}A${fx(s / 2)} ${fx(s * 0.46)} 0 0 1 ${fx(s / 2)} ${fx(-s * 0.5)}Q0 ${fx(-s * 0.36)} ${fx(-s / 2)} ${fx(-s * 0.5)}Z" style="fill:url(#glowshrooms-cap-${hue})"/>` +
    '</g>'
  );
}

/** A bracket fungus growing out of a trunk at (x, y), w long, to the right (dir 1) or the left (-1): lit underneath, with rings on top, its back fading into the bark. */
function bracket(x, y, w, hue, dir) {
  const c = GLOW[hue];
  /** A distance out along the bracket, as a part `f` of its length: to the right or the left, by `dir`. */
  const X = (f) => fx(dir * w * f);
  /** And down it. */
  const Y = (f) => fx(w * f);
  return (
    `<g transform="translate(${fx(x)} ${fx(y)})" style="mask:url(#${dir > 0 ? 'glowshrooms-tuck-right' : 'glowshrooms-tuck-left'})">` +
    // its lit underside with its pores, then the shelf itself with its rings
    `<path d="M${X(-0.14)} ${Y(0.08)}C${X(0.3)} ${Y(0.15)} ${X(0.74)} ${Y(0.14)} ${X(1)} ${Y(0)}C${X(0.8)} ${Y(0.27)} ${X(0.3)} ${Y(0.36)} ${X(-0.14)} ${Y(0.27)}Z" style="fill:${c.hi};fill-opacity:.85"/>` +
    `<path d="M${X(0.1)} ${Y(0.21)}h.01M${X(0.26)} ${Y(0.22)}h.01M${X(0.42)} ${Y(0.21)}h.01M${X(0.58)} ${Y(0.19)}h.01M${X(0.74)} ${Y(0.14)}h.01M${X(0.18)} ${Y(0.27)}h.01M${X(0.34)} ${Y(0.27)}h.01M${X(0.5)} ${Y(0.25)}h.01" style="stroke:${c.deep};stroke-opacity:.5;stroke-width:${fx(w * 0.035)};stroke-linecap:round"/>` +
    `<path d="M${X(-0.14)} ${Y(-0.1)}C${X(0.42)} ${Y(-0.26)} ${X(1)} ${Y(-0.15)} ${X(1)} ${Y(0)}C${X(0.76)} ${Y(0.17)} ${X(0.3)} ${Y(0.19)} ${X(-0.14)} ${Y(0.13)}Z" style="fill:url(#glowshrooms-cap-${hue})"/>` +
    `<path d="M${X(0)} ${Y(-0.03)}Q${X(0.3)} ${Y(-0.1)} ${X(0.42)} ${Y(0)}Q${X(0.3)} ${Y(0.07)} ${X(0)} ${Y(0.06)}M${X(0.2)} ${Y(-0.12)}Q${X(0.62)} ${Y(-0.14)} ${X(0.7)} ${Y(-0.01)}Q${X(0.56)} ${Y(0.09)} ${X(0.24)} ${Y(0.1)}" style="fill:none;stroke:${c.deep};stroke-opacity:.45;stroke-width:${fx(Math.max(0.6, w * 0.022))};stroke-linecap:round"/>` +
    `<path d="M${X(0.98)} ${Y(-0.03)}C${X(0.76)} ${Y(0.16)} ${X(0.3)} ${Y(0.18)} ${X(-0.1)} ${Y(0.12)}" style="fill:none;stroke:${c.hi};stroke-opacity:.9;stroke-width:${fx(Math.max(0.8, w * 0.03))};stroke-linecap:round"/>` +
    '</g>'
  );
}

/**
 * A branch along a curve from p0 to p2 (bent towards p1), w0 thick at the start
 * and w1 at the end. Returns its outline and the points along its upper side
 * (where things can grow). n: how many steps the curve is drawn in.
 */
function limb(p0, p1, p2, w0, w1, n = 14) {
  const up = [];
  const down = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
    const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
    // the way the curve is heading here, and the direction square to it (upwards)
    const dx = 2 * u * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
    const dy = 2 * u * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
    const len = Math.hypot(dx, dy) || 1;
    let nx = -dy / len;
    let ny = dx / len;
    if (ny > 0) [nx, ny] = [-nx, -ny];
    const w = (w0 + (w1 - w0) * t) / 2;
    up.push([x + nx * w, y + ny * w]);
    down.push([x - nx * w, y - ny * w]);
  }
  // points as path data, joined by straight lines: "x y L x y L …"
  const line = (pts) => pts.map((p) => `${fx(p[0])} ${fx(p[1])}`).join('L');
  return [`M${line(up)}L${line([...down].reverse())}Z`, up];
}

/**
 * A fern: `n` fronds fanning out from a point, each `len` long, in a box
 * len*1.6 wide and len high (its foot at the middle of the bottom).
 */
function fern(r, len, n) {
  let g = '';
  for (let f = 0; f < n; f++) {
    const a = ((f / (n - 1 || 1)) * 2 - 1) * 58 + between(r, -6, 6); // degrees from upright
    const L = len * between(r, 0.7, 1);
    const droop = (a / 58) * L * 0.35;
    // the midrib: up and out, drooping at the tip
    const p0 = [0, 0];
    const p1 = [Math.sin((a * Math.PI) / 180) * L * 0.55, -Math.cos((a * Math.PI) / 180) * L * 0.75];
    const p2 = [Math.sin((a * Math.PI) / 180) * L + droop, -Math.cos((a * Math.PI) / 180) * L * 0.86];
    let leaflets = '';
    const pairs = 11;
    for (let k = 1; k <= pairs; k++) {
      const t = k / (pairs + 1);
      const u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      const dir =
        (Math.atan2(
          2 * u * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]),
          2 * u * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0])
        ) *
          180) /
        Math.PI;
      const s = L * 0.17 * Math.sin(Math.PI * (0.12 + t * 0.84)); // longest in the middle of the frond
      for (const side of [-1, 1]) {
        leaflets += `<path transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(dir + side * 62)})" d="M0 0Q${fx(s * 0.5)} ${fx(-s * 0.2)} ${fx(s)} 0Q${fx(s * 0.5)} ${fx(s * 0.2)} 0 0Z"/>`;
      }
    }
    g +=
      `<g style="fill:${f % 2 ? '#123a31' : '#0d2a25'}">${leaflets}</g>` +
      `<path d="M0 0Q${fx(p1[0])} ${fx(p1[1])} ${fx(p2[0])} ${fx(p2[1])}" style="fill:none;stroke:#1a4a3d;stroke-width:${fx(Math.max(0.8, len * 0.012))};stroke-linecap:round"/>`;
  }
  return `<svg viewBox="${fx(-len * 0.8)} ${fx(-len)} ${fx(len * 1.6)} ${fx(len)}" style="overflow:visible">${g}</svg>`;
}

/** A hanging vine `len` long in a strip `w` wide, with a few glowing buds towards its end. */
function vine(r, w, len, hue) {
  const c = GLOW[hue];
  const steps = 5;
  let d = `M${fx(w / 2)} 0`;
  let px = w / 2;
  let leaves = '';
  let buds = '';
  for (let i = 1; i <= steps; i++) {
    const y0 = ((i - 1) / steps) * len;
    const y1 = (i / steps) * len;
    const x = w / 2 + (i % 2 ? 1 : -1) * w * between(r, 0.12, 0.32);
    d += `C${fx(px)} ${fx((y0 + y1) / 2)} ${fx(x)} ${fx((y0 + y1) / 2)} ${fx(x)} ${fx(y1)}`;
    const s = w * between(r, 0.2, 0.3);
    const way = i % 2 ? 1 : -1;
    leaves += `<g transform="translate(${fx(x)} ${fx(y1 - len * 0.02)}) rotate(${way * 24 + (way > 0 ? 0 : 180)}) scale(${fx(s / 10)} ${fx((way * s) / 10)})"><path d="M0 0C4-7 13-7 20-1C14 5 5 6 0 0Z"/><path d="M1 0Q10-2 17-1" style="fill:none;stroke:#2f7a62;stroke-opacity:.8;stroke-width:.8"/></g>`;
    if (i >= steps - 2) {
      const br = w * between(r, 0.09, 0.14);
      buds +=
        `<circle cx="${fx(x)}" cy="${fx(y1 + br)}" r="${fx(br * 5)}" style="fill:url(#glowshrooms-halo-${hue})"/>` +
        `<circle cx="${fx(x)}" cy="${fx(y1 + br)}" r="${fx(br)}" style="fill:${c.cap}"/>` +
        `<circle cx="${fx(x - br * 0.25)}" cy="${fx(y1 + br * 0.7)}" r="${fx(br * 0.4)}" style="fill:${c.hi}"/>`;
    }
    px = x;
  }
  return `<svg viewBox="0 0 ${fx(w)} ${fx(len)}" style="overflow:visible"><path d="${d}" style="fill:none;stroke:#14332c;stroke-width:${fx(Math.max(1, w * 0.045))};stroke-linecap:round"/><g style="fill:#123a31">${leaves}</g>${buds}</svg>`;
}

/** A snail with a glowing shell, in a 60 x 38 box, heading right. */
const SNAIL =
  '<svg viewBox="0 0 60 38" style="overflow:visible">' +
  '<circle cx="25" cy="18" r="30" style="fill:url(#glowshrooms-halo-aqua)"/>' +
  '<path d="M1 35.500C8 31 20 32 32 31C42 30 48 27 50 20C51 15.500 52 13 54.500 13C58 13 59.500 16.500 58.500 21C57 29 52 36 43 36.500H6Q2 36.500 1 35.500Z" style="fill:#4d7390"/>' +
  '<path d="M8 35.200H42C50 34 55 28 56.500 21" style="fill:none;stroke:#8fc4d4;stroke-opacity:.6;stroke-width:1.200;stroke-linecap:round"/>' +
  '<path d="M53.500 14 51.500 5.500M56.500 14 59.500 6.500" style="fill:none;stroke:#4d7390;stroke-width:1.700;stroke-linecap:round"/>' +
  '<circle cx="51.300" cy="4.800" r="1.700" style="fill:#d6fffb"/><circle cx="59.800" cy="5.800" r="1.700" style="fill:#d6fffb"/>' +
  '<path d="M40 24C41 10 33 2 24 2.500C14 3 8.500 11 10 20C11.500 28 18 32 26 31.500H37Q39.500 29 40 24Z" style="fill:#1f8f95"/><path d="M38 14C35 6 29 3 23.500 3.700C15.500 4.500 10.500 11 11.200 18.500C14 10 27 5 38 14Z" style="fill:#5fe9e0;fill-opacity:.55"/>' +
  '<path d="M38.500 24C39.500 9 14 7 14 19.500C14 29.500 33 29 33 19.500C33 12 19 12 19 19.500C19 25.500 28.500 25 28.500 19.500C28.500 16 23.500 16 23.500 19.500" style="fill:none;stroke:#d6fffb;stroke-width:1.900;stroke-linecap:round"/>' +
  '</svg>';

/** A little frog with glowing spots, in a 60 x 44 box, looking up to the right. */
const FROG =
  '<ellipse cx="29" cy="42" rx="26" ry="3" style="fill:#05050c;fill-opacity:.5"/>' +
  // its back leg, body and pale throat
  '<path d="M7 41C1 35 5 23 15 20C24 17 30 24 28 32C27 37 23 39 19 39H28Q29 41.500 27 42H10Q8 42 7 41Z" style="fill:#1c5f56"/>' +
  '<path d="M9 33C7 24 15 15 27 10C35 6.500 47 7 53 13C57 17 56 22 51 25C46 28 44 31 43 35C40 38 30 39 24 38C16 38 10 37 9 33Z" style="fill:#2c8573"/>' +
  '<path d="M55 17C54 23 50 25 47 27.500C43 31 43.500 34 42 36C36 37 33 34 34 29C35 23 45 22 55 17Z" style="fill:#c9f0b0"/>' +
  // front legs and toes
  '<path d="M36 27C41 29 42 35 41 39L46 41Q47 42.500 45 42.500H37Q35 42 35.500 39Q35 34 31 31Z" style="fill:#236d60"/>' +
  '<path d="M17 25C24 22 29 28 27 34C26 37 22 39 19 39" style="fill:none;stroke:#174b45;stroke-width:1.200;stroke-linecap:round"/>' +
  // spots that glow
  '<circle cx="22" cy="19" r="8" style="fill:url(#glowshrooms-halo-lime)"/><circle cx="31" cy="15" r="7" style="fill:url(#glowshrooms-halo-lime)"/>' +
  '<g style="fill:#b9f15a"><circle cx="22" cy="19" r="2.200"/><circle cx="31" cy="15" r="1.900"/><circle cx="14.500" cy="25" r="1.700"/><circle cx="29" cy="22" r="1.500"/><circle cx="15" cy="32" r="1.800"/></g>' +
  // its smile and its eye
  '<path d="M55 17.500C51 21 46 21 41 20.500" style="fill:none;stroke:#174b45;stroke-width:1.200;stroke-linecap:round"/>' +
  '<circle cx="42" cy="10" r="6" style="fill:#2c8573"/><circle cx="42.800" cy="9.600" r="4.300" style="fill:#f1ffc9"/><ellipse cx="43.600" cy="9.600" rx="2.300" ry="3" style="fill:#0b1a1c"/><circle cx="44.500" cy="8.400" r=".9" style="fill:#fff"/>';

/** A wet stone, its middle at (x, y) and s from there to its end, with the light on its top. */
const wetStone = (x, y, s) =>
  `<g transform="translate(${fx(x)} ${fx(y)}) scale(${fx(s / 20)})">` +
  '<path d="M-20 3C-20-7-11-12-1-12C10-12 20-7 20 2C20 9 11 12 0 12C-12 12-20 9-20 3Z" style="fill:#121130"/>' +
  '<path d="M-18-1C-16-8-9-12-1-12C9-12 17-8 19-1C14 3 7 1 0 3C-7 5-13 3-18-1Z" style="fill:#2b2d63"/>' +
  '<path d="M-14-5Q-8-10.500 0-10.500Q7-10.500 11-8" style="fill:none;stroke:#8fa4e6;stroke-opacity:.7;stroke-width:1.500;stroke-linecap:round"/></g>';

/** A straight piece of wood from [x, y] to [x, y], w0 wide at the start and w1 at the end, as path data (always wound the same way, so pieces can overlap in one path). */
function stick([x0, y0], [x1, y1], w0, w1) {
  const len = Math.hypot(x1 - x0, y1 - y0) || 1;
  const [nx, ny] = [-(y1 - y0) / len / 2, (x1 - x0) / len / 2];
  return `M${fx(x0 + nx * w0)} ${fx(y0 + ny * w0)}L${fx(x1 + nx * w1)} ${fx(y1 + ny * w1)}L${fx(x1 - nx * w1)} ${fx(y1 - ny * w1)}L${fx(x0 - nx * w0)} ${fx(y0 - ny * w0)}Z`;
}

/** A bare tree in the mist, as path data: its foot at (x, y), w wide there, reaching up past the top of the screen, leaning `lean` px, with a few broken branches. */
function mistTree(r, x, y, w, lean) {
  const top = [x + lean, -10];
  /** The point a part `t` of the way up it. */
  const at = (t) => [x + lean * t, y + (top[1] - y) * t];
  let d =
    stick([x, y], top, w, w * 0.62) +
    stick([x - w * 0.9, y + w * 0.1], at(w / y), w * 0.7, w * 0.5) +
    stick([x + w * 0.9, y + w * 0.1], at(w / y), w * 0.7, w * 0.5);
  for (let i = Math.floor(between(r, 0, 3.4)); i > 0; i--) {
    const side = r() < 0.5 ? -1 : 1;
    const [bx, by] = at(between(r, 0.2, 0.85));
    const len = w * between(r, 1.3, 3);
    const tip = [bx + side * len, by - len * between(r, 0.4, 1)];
    d +=
      stick([bx, by], tip, w * 0.3, w * 0.1) +
      stick(
        [bx + side * len * 0.5, by + (tip[1] - by) * 0.5],
        [bx + side * len * 0.7, tip[1] - len * 0.3],
        w * 0.16,
        w * 0.05
      );
  }
  return d;
}

/** A pointed leaf as path data: from (x, y), `len` long and `w` wide, pointing `a` degrees round from the right. */
function pointedLeaf(x, y, a, len, w) {
  const [cos, sin] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
  /** A point `f` of the way along it and `g` to its side. */
  const at = (f, g) => `${fx(x + cos * len * f - sin * w * g)} ${fx(y + sin * len * f + cos * w * g)}`;
  return `M${fx(x)} ${fx(y)}C${at(0.25, -0.7)} ${at(0.7, -0.55)} ${at(1, 0)}C${at(0.7, 0.55)} ${at(0.25, 0.7)} ${fx(x)} ${fx(y)}Z`;
}

/** The trees standing back in the mist, across `w` px, their feet at `foot`: the furthest first, and palest. `M` is the shorter side of the picture. */
function mistyTrees(r, w, foot, M) {
  let out = '';
  for (const [shade, every, thick] of [
    ['#262456', 0.09, 0.022],
    ['#1b1846', 0.17, 0.045],
  ]) {
    let trees = '';
    for (let x = M * between(r, 0, every * 0.6); x < w; x += M * every * between(r, 0.6, 1.4)) {
      const tw = M * thick * between(r, 0.65, 1.2);
      trees += mistTree(r, x, foot, tw, between(r, -tw, tw) * 1.5);
    }
    out += `<path d="${trees}" style="fill:${shade}"/>`;
  }
  return out;
}

/** Moonlight slanting down through the leaves, across a picture w x h px. */
function moonbeams(r, w, h, M) {
  let out = '';
  for (let i = 0; i < 5; i++) {
    const x = w * between(r, 0.3, 0.95);
    const bw = M * between(r, 0.04, 0.1);
    const slant = h * between(r, 0.25, 0.4);
    out += `<path d="M${fx(x)} 0H${fx(x + bw)}L${fx(x + bw * 1.6 - slant)} ${fx(h * 0.8)}H${fx(x - slant - bw * 0.6)}Z" style="fill:#9aa8ff;fill-opacity:${fx(between(r, 0.025, 0.05))}"/>`;
  }
  return out;
}

/** A moth with long tails on glowing wings, 100 x 100 about its middle: its wings beat by themselves (glowshrooms-wings). Its page needs the halos' colours (glowshrooms-halo-...). */
function moth(hue) {
  const c = GLOW[hue];
  // one side's wings, to the right of its body
  const wing =
    `<path d="M2 2C13 0 25 8 25 18C25 28 22 33 26 47C16 42 14 30 11 22C7 15 3 10 2 2Z" style="fill:${c.deep}"/><path d="M4 5C12 5 21 10 21 18C21 27 20 33 23 43C17 37 16 28 13 20C10 14 6 10 4 5Z" style="fill:${c.cap};fill-opacity:.75"/>` +
    `<path d="M1-3C9-23 31-33 46-28C45-14 28 3 2 4Z" style="fill:${c.cap}"/><path d="M1-3C9-23 31-33 46-28" style="fill:none;stroke:${c.hi};stroke-width:2.200;stroke-linecap:round"/><path d="M6-3Q22-10 40-21M6 0Q20-3 32-8" style="fill:none;stroke:${c.deep};stroke-opacity:.5;stroke-width:1"/><circle cx="25" cy="-14" r="4.200" style="fill:${c.hi}"/><circle cx="25" cy="-14" r="1.900" style="fill:${c.deep}"/><circle cx="16" cy="17" r="2.800" style="fill:${c.hi}"/>`;
  return (
    `<svg viewBox="-50 -50 100 100" style="overflow:visible"><circle r="62" style="fill:url(#glowshrooms-halo-${hue})"/></svg>` +
    `<svg class="glowshrooms-wings" viewBox="-50 -50 100 100" style="overflow:visible">${wing}<g transform="scale(-1 1)">${wing}</g></svg>` +
    `<svg viewBox="-50 -50 100 100"><path d="M-2-9Q-8-22-15-24M2-9Q8-22 15-24" style="fill:none;stroke:${c.hi};stroke-width:1.500;stroke-linecap:round"/><ellipse cy="3" rx="3.400" ry="12" style="fill:${c.hi}"/><circle cy="-8" r="3.400" style="fill:${c.hi}"/></svg>`
  );
}

// The win's pieces are kept few. A cloud of spores is one piece with its dots
// painted on it, growing out of its cap; a piece for every spore (there are
// some two hundred) made the win stutter on phones, where each moving piece
// costs a little every frame. Clouds and flashes are also laid out at this
// part of their full size and grown the rest of the way by the animation,
// which quarters the memory they take. They are soft glows: it doesn't show.
const PUFF_SCALE = 0.5;

/** One cloud of spores from the cap c: n dots that end up fanned out above it, `far` away or so. */
function sporeCloud(r, c, n, far, M, t0) {
  const g = GLOW[c.hue];
  const k = PUFF_SCALE;
  // where each dot ends up, measured from the cap: [x, y, size]
  const dots = [];
  for (let i = 0; i < n; i++) {
    const a = between(r, -1.2, 1.2); // up, fanning out
    const reach = far * between(r, 0.45, 1.2);
    dots.push([Math.sin(a) * reach, -Math.cos(a) * reach, M * between(r, 0.01, 0.026)]);
  }
  // the box that just holds them all (and the cap, which it grows out of)
  const x0 = Math.min(0, ...dots.map(([x, , s]) => x - s / 2));
  const y0 = Math.min(0, ...dots.map(([, y, s]) => y - s / 2));
  const x1 = Math.max(0, ...dots.map(([x, , s]) => x + s / 2));
  const y1 = Math.max(0, ...dots.map(([, y, s]) => y + s / 2));
  const spots = dots.map(
    ([x, y, s]) =>
      `radial-gradient(closest-side, ${g.hi}, rgba(${g.rgb}, .8) 64%, transparent) ${fx((x - s / 2 - x0) * k)}px ${fx((y - s / 2 - y0) * k)}px / ${fx(s * k)}px ${fx(s * k)}px no-repeat`
  );
  // (The dots are on a sheet inside the piece that moves, not on the piece
  // itself: the browser looks again at a moving piece's style every frame,
  // and this long list of dots is slow to look at.)
  return el(
    'glowshrooms-puff',
    {
      left: `${fx(c.x + x0 * k)}px`,
      top: `${fx(c.y + y0 * k)}px`,
      width: `${fx((x1 - x0) * k)}px`,
      height: `${fx((y1 - y0) * k)}px`,
      'transform-origin': `${fx(-x0 * k)}px ${fx(-y0 * k)}px`,
      '--s': fx(1 / k),
      // (the cloud curls outwards as it thins)
      '--turn': `${fx((r() < 0.5 ? -1 : 1) * between(r, 4, 10))}deg`,
      '--d': `${fx(between(r, 1.4, 2.2))}s`,
      '--t': `${fx(t0 + r() * 0.2)}s`,
    },
    `<i style="background:${spots.join(',')}"></i>`
  );
}

/** Soft lights that swell and fade: [x, y, how far it reaches, hue] each, in px. */
const lights = (list) =>
  list
    .map(([x, y, reach, hue], i) =>
      el('glowshrooms-halo', {
        left: `${fx(x - reach)}px`,
        top: `${fx(y - reach)}px`,
        width: `${fx(reach * 2)}px`,
        height: `${fx(reach * 2)}px`,
        background: `radial-gradient(circle, rgba(${GLOW[hue].rgb}, .4), rgba(${GLOW[hue].rgb}, .14) 42%, transparent 70%)`,
        '--d': `${3 + (i % 3) * 0.8}s`,
        '--delay': `${-i * 1.3}s`,
      })
    )
    .join('');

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
/** A list's things in another order, chosen by `r` (the list itself stays as it was). Sorting by random numbers would come out differently in each browser. */
function shuffled(r, list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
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
 * A <div> of a scene, as HTML (glowshrooms.css places it absolutely). `cls`: its classes;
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
/** One of a list, at random. */
const pick = (r, list) => list[Math.floor(r() * list.length)];
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'glowshrooms-full') =>
  `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
/** SVG drawn in its own units, put at (x, y) and scaled by s (sx, sy to stretch or flip). */
const put = (inner, x, y, sx, sy = sx) =>
  `<g transform="translate(${fx(x)} ${fx(y)}) scale(${+sx.toFixed(4)} ${+sy.toFixed(4)})">${inner}</g>`;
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
/** An SVG that shows nothing itself: it holds the gradients (and clip paths) a design's other pictures use. */
const defs = (inner) => `<svg style="position:absolute;width:0;height:0"><defs>${inner}</defs></svg>`;

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="glowshrooms ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'radial-gradient(circle, #2b2960, #100f28)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'mushroom', name: { en: 'Glowing mushroom', es: 'Seta brillante' }, draw: (s) => glowingMushroom(s) },
  {
    id: 'wood',
    name: { en: 'Misty wood', es: 'Bosque con niebla' },
    fills: true,
    wide: true,
    draw: (w, h) => mistyWood(w, h),
  },
  { id: 'frog', name: { en: 'Frog', es: 'Rana' }, draw: (s) => frog(s) },
  { id: 'moth', name: { en: 'Moth', es: 'Polilla' }, draw: (s) => glowMoth(s) },
  { id: 'bells', name: { en: 'Bell mushrooms', es: 'Setas campana' }, draw: (s) => bells(s) },
  {
    id: 'shelves',
    name: { en: 'Shelf mushrooms', es: 'Setas de repisa' },
    fills: true,
    draw: (w, h) => shelfMushrooms(w, h),
  },
  { id: 'ring', name: { en: 'Fairy ring', es: 'Corro de brujas' }, draw: (s) => fairyRing(s) },
  { id: 'snail', name: { en: 'Snail', es: 'Caracol' }, fills: true, draw: (w, h) => snail(w, h) },
  { id: 'vine', name: { en: 'Glowing berries', es: 'Bayas brillantes' }, draw: (s) => berryVine(s) },
  { id: 'fern', name: { en: 'Fern', es: 'Helecho' }, draw: (s) => swayingFern(s) },
];
