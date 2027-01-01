/*! Chart Table, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A table below deck at night: a map with an island, a harbor and a course
// between them, and what's used with it: compass, dividers, spyglass, inkwell
// and quill. A candle flickers, a lantern swings as the ship rolls, and the
// moon is on the sea outside the stern windows. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and chart-table.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="chart-table.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, compass } from './chart-table.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = compass(200); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, compass, whirl, map, inkwell, write,
// paperShip, candle, swingingLantern, spyglass, dividers, rolledChart,
// moonlitSea.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(103), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="chart-table chart-table-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/** Chart Table: below deck at night, a map on the table in front of us, and the sea and the moon through the windows in the stern. The ship rolls a little: what's outside goes up and down, and the lantern swings. */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const c = HOURS.night;
  const cx = W / 2;
  let h = nightPaint();

  // ---- outside: the moon over the sea ----
  const wy0 = H * (wide ? 0.13 : 0.125);
  const wy1 = H * (wide ? 0.44 : 0.4);
  const hz = wy0 + (wy1 - wy0) * 0.6;
  // (it rises and falls, so it's drawn a little past the windows)
  let sky = block(-6, 0, W + 12, hz, 'url(#chart-table-sky)');
  const stars = ['', '', ''];
  for (let i = 0; i < 70; i++) stars[i % 3] += ring(r() * W, wy0 + (hz - wy0) * r() ** 1.3, between(r, 0.5, 1.3)); // prettier-ignore
  sky += area(stars[0], '#dbe7ff', 0.8);
  const [mx, my, mq] = [W * (wide ? 0.644 : 0.803), wy0 + (hz - wy0) * (wide ? 0.42 : 0.4), M * 0.036];
  sky += oval(mx, my, M * 0.3, 'url(#chart-table-moon)') + oval(mx, my, mq, '#f7f6ea') + oval(mx - mq * 0.3, my - mq * 0.2, mq * 0.2, '#dcdccf') + oval(mx + mq * 0.25, my + mq * 0.3, mq * 0.27, '#e2e2d4') + oval(mx + mq * 0.3, my - mq * 0.4, mq * 0.13, '#dcdccf'); // prettier-ignore
  sky += block(-6, hz, W + 12, wy1 - hz + M * 0.03, 'url(#chart-table-sea)');
  // (its island, far off)
  const ix = W * (wide ? 0.4 : 0.3);
  sky += area(
    `M${fx(ix - M * 0.1)} ${fx(hz + 1)}Q${fx(ix - M * 0.05)} ${fx(hz - M * 0.02)} ${fx(ix - M * 0.012)} ${fx(hz - M * 0.045)}Q${fx(ix + M * 0.03)} ${fx(hz - M * 0.012)} ${fx(ix + M * 0.11)} ${fx(hz + 1)}Z`,
    '#152748'
  );
  let out = strip(W, H, sky, 0, wy1 + M * 0.03);
  for (const i of [1, 2]) out += band(W, H, 'chart-table-twinkle', { '--d': `${2.2 + i * 1.4}s` }, area(stars[i], '#dbe7ff', 0.95), wy0 - M * 0.01, hz); // prettier-ignore
  // the moon's road on the water, in two lots that take turns
  const road = ['', ''];
  for (let i = 0; i < 24; i++) {
    const t = i / 24;
    const l = M * (0.03 + t * 0.12) * between(r, 0.4, 1.1);
    road[i % 2] +=
      `M${fx(mx - l / 2 + between(r, -1, 1) * M * 0.03)} ${fx(hz + 2 + t * (wy1 - hz))}h${fx(l)}`;
  }
  for (const i of [0, 1]) {
    const inner = line(road[i], '#d8e6ff', 1.5, 0.85) + line(glints(r, 0, W, hz, wy1, Math.round(W / 28), M * 0.06), '#6f95c2', 1.2, 0.6); // prettier-ignore
    out += band(W, H, 'chart-table-shimmer', { '--delay': `${-i * 1.6}s`, '--far': `${fx(M * 0.01)}px` }, inner, hz, wy1 + M * 0.02); // prettier-ignore
  }
  h += `<div class="chart-table-full chart-table-heave" style="--up:${fx(M * 0.011)}px">${out}</div>`;

  // ---- the stern: a wall with windows ----
  const n = wide ? 5 : 3;
  const [from, to] = wide
    ? [cx - Math.min(W * 0.36, M * 0.74), cx + Math.min(W * 0.36, M * 0.74)]
    : [W * 0.045, W * 0.955];
  const each = (to - from) / n;
  const gap = M * 0.03;
  /** The outline of window i, `q` px bigger than its glass. */
  const opening = (i, q) => {
    const [a, b] = [from + i * each + gap / 2 - q, from + (i + 1) * each - gap / 2 + q];
    const spring = wy0 + (b - a) * 0.22;
    return `M${fx(a)} ${fx(wy1 + q)}V${fx(spring)}Q${fx(a)} ${fx(wy0 - q)} ${fx((a + b) / 2)} ${fx(wy0 - q)}T${fx(b)} ${fx(spring)}V${fx(wy1 + q)}Z`;
  };
  const table = H * (wide ? 0.575 : 0.55);
  let wall = '';
  let holes = '';
  for (let i = 0; i < n; i++) holes += opening(i, 0);
  wall += `<path d="M-6 0H${fx(W + 6)}V${fx(table + 4)}H-6Z${holes}" style="fill:url(#chart-table-wall);fill-rule:evenodd"/>`;
  // its planks (not over the glass)
  let seams = '';
  for (let y = wy1 + M * 0.05; y < table; y += M * 0.05) seams += `M-6 ${fx(y)}H${fx(W + 6)}`;
  if (wide)
    for (let y = H * 0.1; y < wy1 + M * 0.05; y += M * 0.05)
      seams += `M-6 ${fx(y)}H${fx(from - M * 0.03)}M${fx(to + M * 0.03)} ${fx(y)}H${fx(W + 6)}`;
  wall += line(seams, c.seam, 1.5, 0.75);
  // bars between the panes, and the frames
  let bars = '';
  for (let i = 0; i < n; i++) {
    const [a, b] = [from + i * each + gap / 2, from + (i + 1) * each - gap / 2];
    for (const t of wide ? [1 / 3, 2 / 3] : [1 / 3, 2 / 3])
      bars += `M${fx(a + (b - a) * t)} ${fx(wy0 + (b - a) * 0.06)}V${fx(wy1)}`;
    for (const t of [0.3, 0.53, 0.77]) bars += `M${fx(a)} ${fx(wy0 + (wy1 - wy0) * t)}H${fx(b)}`;
  }
  wall +=
    line(bars, c.railDark, M * 0.009) +
    `<path d="${bars}" transform="translate(${fx(M * 0.002)} ${fx(-M * 0.002)})" style="stroke:#7f8fb0;stroke-width:1.1;stroke-opacity:.6"/>`;
  for (let i = 0; i < n; i++)
    wall +=
      line(opening(i, M * 0.006), c.railDark, M * 0.022) +
      line(opening(i, M * 0.008), c.rail, M * 0.013) +
      line(opening(i, M * 0.012), c.railLit, M * 0.0035, 0.8);
  // the sill under them, with books and rolled charts on it
  const sy = wy1 + M * 0.03;
  wall +=
    block(from - M * 0.05, sy, to - from + M * 0.1, M * 0.02, c.railLit, 2, 0.9) +
    block(from - M * 0.05, sy + M * 0.012, to - from + M * 0.1, M * 0.018, c.railDark, 2);
  // the beams overhead, the nearest the biggest, on their knees at the sides
  let beams = '';
  for (const [y, t] of wide ? [[0.082, 0.035], [0.022, 0.06]] : [[0.083, 0.024], [0.05, 0.03], [-0.004, 0.044]]) {
    beams += block(-6, H * y, W + 12, H * t, 'url(#chart-table-beam)') + line(`M-6 ${fx(H * (y + t))}H${fx(W + 6)}`, '#a87243', 1.4, 0.8) + block(-6, H * (y + t), W + 12, M * 0.012, '#0d0704', 0, 0.4);
  } // prettier-ignore
  const own = seeded(16);
  const low = wy1 + M * 0.06;
  wall += wear(
    own,
    (a, b) => [a, low + b],
    () => [own() * W, M * 0.05 * (Math.floor(own() * Math.max(1, (table - low) / (M * 0.05))) + 0.3)],
    M * 0.05,
    { knots: 4, cracks: 5, nicks: 7, scuffs: 4 },
    c
  );
  const [by, bt] = wide ? [0.082, 0.035] : [0.083, 0.024];
  beams += wear(
    own,
    (a, b) => [a, H * by + b],
    () => [own() * W, H * bt * 0.5],
    H * bt,
    { knots: 3, cracks: 6, nicks: 6 },
    c
  );
  wall += beams;

  // ---- the table ----
  const eye = H * (wide ? -0.35 : -0.15);
  const on = lying(cx, wide ? Math.min(W * 0.47, M * 0.86) : W * 0.58, table, H * 1.04, eye);
  let top = '';
  /** A four-sided piece of the table, from (u0, v0) to (u1, v1). */
  const quad = (u0, v0, u1, v1, style) =>
    poly([on([u0, v0]), on([u1, v0]), on([u1, v1]), on([u0, v1])], style);
  top += quad(-1.03, -0.035, 1.03, 1, `fill:${c.railDark}`);
  top += quad(-1, 0, 1, 1, 'fill:url(#chart-table-table)');
  const N = TABLE_ROWS;
  for (let i = 0; i < N; i++) {
    const tone = r();
    top += quad(
      -1,
      i / N,
      1,
      (i + 1) / N,
      `fill:${tone < 0.5 ? c.plankLit : c.plankDark};fill-opacity:${fx(Math.abs(tone - 0.5) * 0.7)}`
    );
    if (i)
      top += line(
        `M${on([-1, i / N])
          .map(fx)
          .join(' ')}L${on([1, i / N])
          .map(fx)
          .join(' ')}`,
        c.seam,
        1.6,
        0.8
      );
  }
  let grain = '';
  for (let i = 0; i < 46; i++) {
    const [u, v] = [between(r, -1, 0.8), r()];
    const [[x0, y], [x1]] = [on([u, v]), on([u + between(r, 0.08, 0.3), v])];
    grain += `M${fx(x0)} ${fx(y)}q${fx((x1 - x0) / 2)} ${fx(between(r, -2, 2))} ${fx(x1 - x0)} 0`;
  }
  top += line(grain, c.plankDark, 1, 0.6);
  top += tableWear({ W, H, M, wide }, on, c);
  // (the raised edge that keeps things from sliding off when the ship rolls)
  const rim = [on([-1.02, -0.02]), on([1.02, -0.02])];
  top +=
    block(rim[0][0], rim[0][1] - M * 0.022, rim[1][0] - rim[0][0], M * 0.028, 'url(#chart-table-beam)', 3) +
    block(rim[0][0], rim[0][1] - M * 0.022, rim[1][0] - rim[0][0], M * 0.007, c.railLit, 2, 0.9);
  top += chips(
    seeded(17),
    Math.max(0, rim[0][0]),
    Math.min(W, rim[1][0]),
    rim[0][1] - M * 0.021,
    M * 0.014,
    wide ? 8 : 5,
    c
  );
  // the map
  const upright = H > W * 1.5;
  const chart = CHARTS[upright ? 'upright' : 'across'];
  const place = wide
    ? { u: 0, v: 0.47, w: 0.56, h: 0.42, turn: -0.03 }
    : upright
      ? { u: 0, v: 0.5, w: 0.54, h: 0.385, turn: -0.035 }
      : { u: 0, v: 0.5, w: 0.55, h: 0.31, turn: -0.03 };
  const at = mapAt(on, chart, place);
  top += seaChart(r, at, chart, M);

  // ---- what's on it ----
  /** A place on the table in px, and how big things are there: `size` px to 100 of their units where the far edge is, and more the nearer they are. */
  const spotOf = ([u, v], size) => {
    const [x, y] = on([u, v]);
    return { x, y, k: (((y - eye) / (table - eye)) * size) / 100 };
  };
  /** Something standing (or lying) at a place on the table: see spotOf. */
  const stand = (inner, where, size, turn = 0) => {
    const { x, y, k } = spotOf(where, size);
    return `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${turn}) scale(${k.toFixed(4)})">${inner}</g>`;
  };
  const u = wide ? M * 0.17 : Math.min(W * 0.2, H * 0.105);
  // (where the candle, the inkwell and the compass are, and how big)
  const put3 = wide
    ? [[[-0.76, 0.17], u], [[0.72, 0.17], u * 0.95], [[0.735, 0.5], u * 1.05]]
    : [[[-0.62, 0.1], u], [[0.52, 0.09], u * 0.86], [[-0.02, 0.035], u * 0.95]]; // prettier-ignore
  let things = stand(CANDLE, ...put3[0]) + stand(INKWELL.well, ...put3[1]);
  if (wide)
    things += stand(ROLLED, [-0.86, 0.6], u * 0.95, -14) + stand(SPYGLASS, [0.5, 0.93], u * 0.95, -12);
  else things += stand(ROLLED, [-0.49, 0.98], u * 0.9, -7) + stand(SPYGLASS, [0.02, 0.93], u * 0.86, -9);
  things += stand(COMPASS.bowl, ...put3[2]) + stand(DIVIDERS, ...(wide ? [[0.14, 0.86], u * 0.6, 24] : [[upright ? 0.09 : 0.2, 0.76], u * 0.62, 24])); // prettier-ignore
  const [candle, well, bowl] = put3.map((p) => spotOf(...p));
  h += screen(wall + top + things);
  // the ship on the map, which leaves it in a win
  const [ax, ay, size] = chart.ship;
  const [shipX, shipY] = at([ax, ay]);
  const across = (at([ax + 1, ay])[0] - shipX) * size; // (px to a unit of its drawing, from side to side)
  h += part('chart-table-mapship', [shipX - across * 13, shipY - across * 15, across * 26, across * 26], laid(at, MAP_SHIP, ax, ay, size)); // prettier-ignore
  // the compass's needle, which never quite settles, under its glass
  const cq = 36 * bowl.k;
  h += el(
    'chart-table-dial',
    { left: `${fx(bowl.x - cq)}px`, top: `${fx(bowl.y + 1.6 * bowl.k - cq)}px`, width: `${fx(cq * 2)}px`, height: `${fx(cq * 2)}px` },
    `<div class="chart-table-spun"><svg class="chart-table-needle" viewBox="-36 -36 72 72">${COMPASS.needle}</svg></div>`
  ); // prettier-ignore
  h += part('chart-table-stays', [bowl.x - 50 * bowl.k, bowl.y - 30 * bowl.k, 100 * bowl.k, 60 * bowl.k], put(COMPASS.glass, bowl.x, bowl.y, bowl.k)); // prettier-ignore
  // the quill in the inkwell (its nib is at (3, -42) of the well)
  const nib = [well.x + 3 * well.k, well.y - 42 * well.k];
  h += part(
    'chart-table-quill',
    [well.x - 6 * well.k, well.y - 194 * well.k, 96 * well.k, 154 * well.k],
    put(INKWELL.quill, well.x, well.y, well.k),
    { 'transform-origin': `${fx(9 * well.k)}px ${fx(152 * well.k)}px`, ...quillPath(chart, at, nib) }
  );

  // ---- the light: the lantern over the table, the candle, and the moon ----
  const [lx, ly] = wide ? [cx - M * 0.02, H * 0.085] : [W * 0.2, H * 0.095];
  const lk = (M * (wide ? 0.19 : 0.24)) / 100;
  const flame = [candle.x, candle.y - 105 * candle.k];
  h += el('chart-table-gloom', {
    background: darkness(W, H, 0, '#0a0503', 0.6, [
      [lx, ly + 60 * lk, M * (wide ? 0.95 : 1.15), 0.95],
      [cx, H * (wide ? 0.85 : 0.76), M * (wide ? 0.75 : 0.8), 0.85],
      [...flame, M * 0.42, 0.8],
      [mx, my, M * 0.34, 0.7],
    ]),
  });
  /** A round of light about (x, y), q px to each side, which does what `cls` says. */
  const glow = (cls, x, y, q, o) =>
    part(cls, [x - q, y - q, q * 2, q * 2], oval(x, y, q, 'url(#chart-table-warm)', q, o));
  h += glow('chart-table-candlelight', ...flame, M * 0.3, 0.8);
  const fq = 22 * candle.k;
  h += part('chart-table-flame', [candle.x - fq, candle.y - 130 * candle.k, fq * 2, 40 * candle.k], put(FLAME, candle.x, candle.y, candle.k)); // prettier-ignore
  // (the lantern hangs straight down while the ship rolls, and its light goes with it over the table)
  h += glow('chart-table-pool', cx, H * (wide ? 0.8 : 0.74), M * 0.5, 0.3);
  const lq = M * 0.42;
  h += part(
    'chart-table-lantern',
    [lx - lq, 0, lq * 2, ly + 62 * lk + lq],
    line(`M${fx(lx)} -9V${fx(ly + 2)}`, c.iron, 2.4) +
      oval(lx, ly + 62 * lk, lq, 'url(#chart-table-warm)', lq, 0.85) +
      put(lantern('#ffb845', '#fff3c4', c), lx, ly, lk)
  );
  layout.chart = { M, course: chart.course.map(at), ship: [shipX, shipY], across, moon: [mx, my] };
  return `<div class="chart-table-full chart-table-aboard">${h}</div>`;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The quill draws
 * the course in gold, and the little ship rises off the map, sails over the
 * table and away into the moonlight.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.chart-table-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 1);
  const layer = document.createElement('div');
  layer.className = 'chart-table-win';
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  layer.innerHTML = own(
    drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight),
    scene.dataset.n
  );
  scene.querySelector('.chart-table-aboard').append(layer);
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
 * Win for Chart Table: the quill leaves its well and draws the course on the map again, in gold (it's moved in the stylesheet: see quillPath);
 * then the little ship rises off the paper, sails up over the table, and away into the moonlight.
 */
function drawWin(r, W, H) {
  const { M, course, ship, across, moon } = layout.chart;
  let h = '';
  // ---- the course, dash after dash behind the quill's nib ----
  const N = 24;
  for (let i = 0; i < N; i++) {
    const [a, b] = [onCourse(course, i / N), onCourse(course, (i + 1) / N)];
    const pad = M * 0.03;
    const [x, y] = [Math.min(a[0], b[0]) - pad, Math.min(a[1], b[1]) - pad];
    const d = `M${a.map(fx).join(' ')}L${b.map(fx).join(' ')}`;
    h += part(
      'chart-table-gilt',
      [x, y, Math.abs(a[0] - b[0]) + pad * 2, Math.abs(a[1] - b[1]) + pad * 2],
      line(d, '#ffb347', M * 0.03, 0.22) +
        line(d, '#ffd277', M * 0.015, 0.55) +
        line(d, '#fffbe6', M * 0.0065),
      { '--t': `${fx(0.625 + (i / N) * 1.2)}s` }
    );
  }
  // ---- the ship: from its place on the map, over the table, and off to the moon ----
  const big = M * 0.36; // how wide it is at its nearest
  const k0 = (across * 20) / big;
  const [sx, sy] = ship;
  // its way: a turn towards us, then up to the window: [x, y, scale]
  const way = [
    [sx, sy, k0],
    [sx + W * 0.03, sy - M * 0.1, k0 * 1.9],
    [W * 0.5, H * 0.63, 0.92],
    [W * 0.42, H * 0.46, 1],
    [W * 0.55, H * 0.32, 0.56],
    [moon[0], moon[1] + M * 0.03, 0.12],
  ];
  // stars in its wake
  for (let i = 0; i < 30; i++) {
    const f = r() * (way.length - 1.001);
    const [a, b] = [way[Math.floor(f)], way[Math.floor(f) + 1]];
    const u = f % 1;
    const wide = big * (a[2] + (b[2] - a[2]) * u);
    const q = M * between(r, 0.016, 0.036);
    const x = a[0] + (b[0] - a[0]) * u + between(r, -0.42, 0.42) * wide;
    const y = a[1] + (b[1] - a[1]) * u + between(r, 0.1, 0.5) * wide;
    h += el('chart-table-sparkle chart-table-gold', { left: `${fx(x - q)}px`, top: `${fx(y - q)}px`, width: `${fx(q * 2)}px`, height: `${fx(q * 2)}px`, '--t': `${fx(1.9 + (f / (way.length - 1)) * 1.45)}s` }); // prettier-ignore
  }
  const vars = {};
  // (a place on its way, and how big it is there)
  way.forEach(([x, y, k], i) => {
    vars[`--x${i}`] = `${fx(x)}px`;
    vars[`--y${i}`] = `${fx(y)}px`;
    vars[`--k${i}`] = k.toFixed(4);
  });
  h += el(
    'chart-table-voyage',
    vars,
    `<div class="chart-table-bob">${sprite('', -big * 0.9, -big * 0.9, big * 1.8, big * 1.8, '-117 -125 234 234', oval(0, -10, 112, 'url(#chart-table-warm)', 112, 0.6) + PAPER_SHIP)}</div>`
  );
  return h;
}

// ---------------- one thing at a time ----------------

/** A compass in a brass bowl, `size` px across: its needle never quite settles. whirl() spins it. */
export function compass(size) {
  const k = size / 118;
  const q = 36 * k;
  const y = size * 0.48;
  return painted(
    size,
    size,
    screen(put(COMPASS.bowl, size / 2, y, k)) +
      `<div class="chart-table-dial" style="left:${fx(size / 2 - q)}px;top:${fx(y + 1.6 * k - q)}px;width:${fx(q * 2)}px;height:${fx(q * 2)}px"><div class="chart-table-spun"><svg class="chart-table-needle" viewBox="-36 -36 72 72">${COMPASS.needle}</svg></div></div>` +
      screen(put(COMPASS.glass, size / 2, y, k))
  );
}
/** Whirl a compass's needle: place is the element it was put in. */
export const whirl = (place) => play(place, 'chart-table-spun', 3900);

/** The map, over a box of `w` x `h` px: on its side, or upright in a tall box. */
export function map(w, h) {
  const chart = CHARTS[h > w * 1.1 ? 'upright' : 'across'];
  const k = Math.min(w / (chart.hw * 2 + 12), h / (chart.hh * 2 + 14));
  /** Where a place on it is in the box. */
  const at = ([x, y]) => [w / 2 + x * k, h / 2 + y * k];
  return painted(w, h, screen(seaChart(seeded(6), at, chart, k * 230) + laid(at, MAP_SHIP, ...chart.ship)));
}

/** An inkwell with its quill in it, `size` px tall. write() makes the quill write. */
export const inkwell = (size) =>
  painted(
    size,
    size,
    whole('-86 -196 212 212', INKWELL.well) +
      `<svg class="chart-table-fills chart-table-pen" viewBox="-86 -196 212 212">${INKWELL.quill}</svg>`
  );
/** Make a quill write in the air: place is the element it was put in. */
export const write = (place) => play(place, 'chart-table-pen', 2000);

/** The ship that sails up off the map, `size` px tall, riding the swell. */
export const paperShip = (size) =>
  painted(
    size,
    size,
    `<div class="chart-table-rides chart-table-fills">${whole('-86 -98 176 176', PAPER_SHIP)}</div>`
  );

/** A candle in a brass holder, `size` px tall, its flame flickering. */
export const candle = (size) =>
  painted(
    size,
    size,
    `<svg class="chart-table-candlelight chart-table-fills" viewBox="-68 -128 144 144">${oval(0, -104, 60, 'url(#chart-table-warm)')}</svg>` +
      whole('-68 -128 144 144', CANDLE) +
      sprite('chart-table-flame', size * 0.32, 0, size * 0.305, size * 0.278, '-22 -128 44 40', FLAME)
  );

/** A lantern swinging on its hook, `size` px tall. */
export const swingingLantern = (size) =>
  painted(
    size,
    size,
    sprite(
      'chart-table-lantern',
      0,
      0,
      size,
      size,
      '-90 -40 180 180',
      line('M0-49V2', HOURS.night.iron, 2.4) +
        oval(0, 62, 86, 'url(#chart-table-warm)', 86, 0.85) +
        lantern('#ffb845', '#fff3c4', HOURS.night)
    )
  );

/** A brass spyglass, `size` px across. */
export const spyglass = (size) => middle(size, put(SPYGLASS, -88, -3, 0.9), -32);

/** A pair of dividers for measuring on a map, `size` px tall. */
export const dividers = (size) => middle(size, put(DIVIDERS, 0, 74, 1.7));

/** A chart rolled up and tied with a ribbon, `size` px across. */
export const rolledChart = (size) => middle(size, put(ROLLED, -82, -4, 1.08), -24);

/** Pale moonlight on the sea through a window in the stern, over a box of `w` x `h` px. */
export function moonlitSea(w, h) {
  const r = seeded(5);
  const hz = h * 0.56;
  const [x, y, q] = [w * 0.64, h * 0.27, Math.min(w, h) * 0.085];
  const road = ['', ''];
  for (let i = 0; i < 20; i++) {
    const t = i / 20;
    const l = h * (0.08 + t * 0.34) * between(r, 0.4, 1.1);
    road[i % 2] += `M${fx(x - l / 2 + between(r, -1, 1) * h * 0.05)} ${fx(hz + 3 + t * (h - hz))}h${fx(l)}`;
  }
  let stars = '';
  for (let i = 0; i < 36; i++) stars += ring(r() * w, hz * r() * 0.95, between(r, 0.6, 1.4));
  return painted(
    w,
    h,
    screen(
      block(0, 0, w, hz, 'url(#chart-table-sky)') + area(stars, '#dbe7ff', 0.8) + oval(x, y, q * 6, 'url(#chart-table-moon)') + oval(x, y, q, '#f7f6ea') +
        oval(x - q * 0.3, y - q * 0.2, q * 0.2, '#dcdccf') + oval(x + q * 0.25, y + q * 0.3, q * 0.27, '#e2e2d4') + block(0, hz, w, h - hz, 'url(#chart-table-sea)')
    ) +
      road.map((d, i) => sprite('chart-table-shimmer', 0, 0, w, h, `0 0 ${w} ${h}`, line(d, '#d8e6ff', Math.max(1.5, h * 0.012), 0.85), { '--delay': `${-i * 1.6}s`, '--far': `${fx(h * 0.02)}px` })).join(''),
    'chart-table-cut'
  );
}; // prettier-ignore

// ---------------- how they're drawn ----------------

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

// What the ship is made of, by day, at dusk and at night: planks, the seams between them, the rail
// (its face, its top in the light, and in shade), rope, tarred rope, iron and brass.
const HOURS = {
  day: {
    plank: '#cf9a62',
    plankLit: '#e2b57e',
    plankDark: '#b27c48',
    worn: '#f1c98f',
    seam: '#6f4526',
    rail: '#94552d',
    railLit: '#d99a5c',
    railDark: '#663516',
    rope: '#c9a56c',
    ropeLit: '#f0d9a4',
    ropeDark: '#8a673a',
    tar: '#5b4532',
    tarLit: '#8a6e50',
    iron: '#4a4f58',
    ironLit: '#8b929d',
    brass: '#d9a441',
    brassLit: '#ffe39a',
    brassDark: '#8f6420',
  },
  dusk: {
    plank: '#80545a',
    plankLit: '#a87063',
    plankDark: '#5f3d4d',
    worn: '#cf957a',
    seam: '#2f1c34',
    rail: '#5e3442',
    railLit: '#e59563',
    railDark: '#341d33',
    rope: '#a27a66',
    ropeLit: '#eab98d',
    ropeDark: '#573b46',
    tar: '#2b1b35',
    tarLit: '#8a5058',
    iron: '#2f2a42',
    ironLit: '#8c7488',
    brass: '#cf9040',
    brassLit: '#ffe09a',
    brassDark: '#6f4327',
  },
  night: {
    plank: '#62422b',
    plankLit: '#80583a',
    plankDark: '#432b1a',
    worn: '#a57649',
    seam: '#1f130b',
    rail: '#54331f',
    railLit: '#b47a45',
    railDark: '#2a180d',
    rope: '#947549',
    ropeLit: '#ddbd80',
    ropeDark: '#4d3a20',
    tar: '#241a12',
    tarLit: '#5c4630',
    iron: '#2b2a30',
    ironLit: '#74707a',
    brass: '#c79239',
    brassLit: '#ffe3a0',
    brassDark: '#6b4719',
  },
};

/** Its lantern: brass, with glass of the colour `glass` (`light`: where the flame is), about (0, 0) where it hangs, 56 wide and 104 tall. */
const lantern = (glass, light, c) =>
  line('M-13 14A13 13 0 1 1 13 14', c.brassDark, 3.4) +
  area('M-8 13H8L20 27H-20Z', c.brass) +
  area('M-8 13H-1L-6 27H-20Z', c.brassLit, 0.7) +
  block(-23, 27, 46, 6, c.brassDark, 2) +
  block(-23, 27, 46, 2.4, c.brassLit, 1.2, 0.8) +
  area('M-19 33H19L23 84H-23Z', glass) +
  oval(0, 62, 15, light, 20, 0.55) +
  oval(0, 64, 7, '#ffffff', 12, 0.75) +
  area('M-15 36H-9L-12 81H-18.5Z', '#ffffff', 0.35) +
  // (its bars)
  line('M-19 33L-23 84M19 33L23 84M0 33V84', c.brassDark, 3) +
  line('M-21 58H21', c.brassDark, 2.4) +
  block(-26, 84, 52, 7, c.brass, 2) +
  block(-26, 84, 52, 2.6, c.brassLit, 1.3, 0.85) +
  block(-19, 91, 38, 8, c.brassDark, 2);

/** A smooth closed line that goes round `pts` ([x, y] each), passing between them. */
const round = (pts) => {
  /** Halfway from the i-th to the next one. */
  const half = (i) => {
    const [a, b] = [pts[i % pts.length], pts[(i + 1) % pts.length]];
    return `${fx((a[0] + b[0]) / 2)} ${fx((a[1] + b[1]) / 2)}`;
  };
  return `M${half(pts.length - 1)}${pts.map((p, i) => `Q${fx(p[0])} ${fx(p[1])} ${half(i)}`).join('')}Z`;
};

/**
 * What years at sea have done to a piece of wood: paler stretches where it's worn smooth, knots, cracks along
 * its grain, nicks, and scuffs. q: how wide the piece is (a plank, a rail), px: its marks stay within it.
 * `at(a, b)`: where a place on it is in the picture, a px along its grain and b across it; `spot()`: the middle of a
 * plank somewhere in view, [a, b]; n: how many of each. It's meant to be seen only by someone who looks.
 */
function wear(r, at, spot, q, { worn = 0, knots = 0, cracks = 0, nicks = 0, scuffs = 0 }, c) {
  /** An oval round (a, b), `long` to each side along the grain and `deep` across it, not quite even. */
  const patch = (a, b, long, deep) =>
    round(
      // (one point of its edge)
      Array.from({ length: 9 }, (_, i) => {
        const t = (i / 9) * Math.PI * 2;
        const k = between(r, 0.82, 1.14);
        return at(a + Math.cos(t) * long * k, b + Math.sin(t) * deep * k);
      })
    );
  /** A sliver from (a, b), `long` px along the grain and `deep` at its thickest, turned by `turn` (radians). */
  const sliver = (a, b, long, deep, turn = 0) => {
    const [x, y] = [Math.cos(turn), Math.sin(turn)];
    const [p, u, v, e] = [
      [a, b],
      [a + (x * long) / 2 - y * deep, b + (y * long) / 2 + x * deep],
      [a + (x * long) / 2 + y * deep, b + (y * long) / 2 - x * deep],
      [a + x * long, b + y * long],
    ].map(([i, j]) => at(i, j).map(fx).join(' '));
    return `M${p}Q${u} ${e}Q${v} ${p}Z`;
  };
  let [pale, dark, rims, thin, lit] = ['', '', '', '', ''];
  /** One of those places, moved across the plank by up to `k` of its width. */
  const beside = (k) => {
    const [a, b] = spot();
    return [a, b + between(r, -k, k) * q];
  };
  for (let i = 0; i < worn; i++) {
    const [a, b] = beside(0.04);
    const [long, deep] = [q * between(r, 1.6, 3.4), q * between(r, 0.26, 0.38)];
    pale += patch(a, b, long, deep) + patch(a + long * 0.1, b, long * 0.7, deep * 0.55);
  }
  for (let i = 0; i < knots; i++) {
    const [a, b] = beside(0.14);
    const k = q * between(r, 0.13, 0.22);
    dark += patch(a, b, k * 0.8, k * 0.5);
    rims += patch(a, b, k * 1.5, k * 0.95) + patch(a, b, k * 2.4, k * 1.35);
  }
  for (let i = 0; i < cracks; i++) {
    const [a, b] = beside(0.34);
    const long = q * between(r, 0.9, 2.4);
    const thick = Math.max(0.5, q * 0.026);
    dark +=
      sliver(a, b, long, thick, between(r, -0.02, 0.02)) +
      sliver(a + long * 0.55, b + q * 0.06, long * 0.6, thick * 0.7);
  }
  for (let i = 0; i < nicks; i++) {
    const [a, b] = beside(0.36);
    const [long, turn] = [q * between(r, 0.14, 0.32), between(r, -0.9, 0.9)];
    dark += sliver(a, b, long, q * 0.04, turn);
    lit += sliver(a + q * 0.01, b + q * 0.045, long * 0.9, q * 0.024, turn);
  }
  for (let i = 0; i < scuffs; i++) {
    const [a, b] = beside(0.2);
    const turn = between(r, -0.3, 0.3);
    for (let k = 0; k < 3; k++) {
      const long = q * between(r, 0.35, 0.95);
      const [x, y] = [a + between(r, 0, q * 0.3), b + (k - 1) * q * between(r, 0.06, 0.11)];
      thin += `M${at(x, y).map(fx).join(' ')}L${at(x + Math.cos(turn) * long, y + Math.sin(turn) * long)
        .map(fx)
        .join(' ')}`;
    }
  }
  return (
    (pale && area(pale, c.worn, 0.17)) +
    (rims && line(rims, c.seam, 1, 0.38)) +
    (dark && area(dark, c.seam, 0.62)) +
    (lit && area(lit, c.worn, 0.6)) +
    (thin && line(thin, c.worn, 1.1, 0.5))
  );
}

/** Chips out of the edge of a rail or a beam: `n` of them between x0 and x1, down from its edge at y. q: how big. */
function chips(r, x0, x1, y, q, n, c) {
  let [out, raw] = ['', ''];
  for (let i = 0; i < n; i++) {
    const [x, w, d] = [between(r, x0, x1), q * between(r, 0.7, 1.7), q * between(r, 0.28, 0.5)];
    out += `M${fx(x)} ${fx(y - 0.6)}L${fx(x + w * 0.22)} ${fx(y + d)}L${fx(x + w * 0.6)} ${fx(y + d * 0.7)}L${fx(x + w)} ${fx(y - 0.6)}Z`;
    raw += `M${fx(x + w * 0.22)} ${fx(y + d)}L${fx(x + w * 0.6)} ${fx(y + d * 0.7)}L${fx(x + w)} ${fx(y - 0.6)}`;
  }
  return area(out, c.railDark, 0.75) + line(raw, c.worn, 1, 0.7);
}

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

/** A part of a scene that moves by itself: `inner` is drawn in px of the window, and the part is the box [x, y, w, h] of it. cls: how it moves (chart-table.css); vars: what that reads. */
const part = (cls, [x, y, w, h], inner, vars) =>
  sprite(cls, x, y, w, h, `${fx(x)} ${fx(y)} ${fx(w)} ${fx(h)}`, inner, vars);

/** Light on the water: `n` short dashes between y0 (the horizon) and y1, longer the nearer they are. */
function glints(r, x0, x1, y0, y1, n, long) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const t = r() ** 1.5;
    const l = long * (0.18 + t) * between(r, 0.5, 1.2);
    d += `M${fx(between(r, x0, x1) - l / 2)} ${fx(y0 + 2 + (y1 - y0) * t)}h${fx(l)}`;
  }
  return d;
}

/** What Chart Table is painted with: its gradients. */
const nightPaint = () =>
  defs(
    lin('chart-table-sky', [
      [0, '#0e1a3a'],
      [0.6, '#24406e'],
      [1, '#4a6f98'],
    ]) +
      lin('chart-table-sea', [
        [0, '#35577f'],
        [0.35, '#1d365d'],
        [1, '#0f2040'],
      ]) +
      rad('chart-table-moon', [
        [0, '#f4f8ff', 0.75],
        [0.2, '#cfe0ff', 0.36],
        [1, '#9dbcf0', 0],
      ]) +
      rad('chart-table-warm', [
        [0, '#ffe9b4', 0.9],
        [0.3, '#ffbe62', 0.4],
        [1, '#ff9d3c', 0],
      ]) +
      lin('chart-table-wall', [
        [0, '#38241a'],
        [1, '#5a3a24'],
      ]) +
      lin('chart-table-beam', [
        [0, '#2b1a10'],
        [0.7, '#4a2e1b'],
        [1, '#7d5230'],
      ]) +
      lin('chart-table-table', [
        [0, '#6f4729'],
        [0.4, '#8d5c35'],
        [1, '#6a4225'],
      ]) +
      rad(
        'chart-table-paper',
        [
          [0, '#fbeac1'],
          [0.6, '#eed49b'],
          [1, '#cda667'],
        ],
        0.42,
        0.4,
        0.72
      ) +
      lin(
        'chart-table-brass',
        [
          [0, '#7a5220'],
          [0.3, '#d8a347'],
          [0.45, '#fff0b8'],
          [0.62, '#c98f36'],
          [1, '#6b4517'],
        ],
        [0, 0, 1, 0]
      ) +
      lin('chart-table-tube', [
        [0, '#7a5220'],
        [0.25, '#fff0b8'],
        [0.5, '#d29a40'],
        [1, '#5f3d14'],
      ]) +
      lin('chart-table-leather', [
        [0, '#4a2214'],
        [0.25, '#a65a38'],
        [0.5, '#743620'],
        [1, '#32150b'],
      ]) +
      lin(
        'chart-table-ink',
        [
          [0, '#1a2440'],
          [0.25, '#5f7fb2'],
          [0.5, '#24365e'],
          [1, '#0d1428'],
        ],
        [0, 0, 1, 0]
      ) +
      lin(
        'chart-table-wax',
        [
          [0, '#c9a976'],
          [0.4, '#fff4d6'],
          [1, '#b8935c'],
        ],
        [0, 0, 1, 0]
      ) +
      lin(
        'chart-table-vane',
        [
          [0, '#fffaf0'],
          [0.6, '#efe2cb'],
          [1, '#b9a384'],
        ],
        [0, 0, 1, 1]
      )
  );

/**
 * A flat thing seen from above and in front: { on: where a place on it is on the screen, laid: a small drawing
 * put flat on it }. Its far edge is `half` px to each side of cx at the height y0, its near one is at y1, and
 * eye is the height at which it would vanish. A place is [u, v]: u from its left edge (-1) to its right one (1),
 * v from the far edge (0) to the near one (1).
 */
function lying(cx, half, y0, y1, eye) {
  const near = (y0 - eye) / (y1 - eye);
  /** Where a place on it is. */
  const on = ([u, v]) => {
    const k = 1 / (1 + (near - 1) * v);
    return [cx + u * half * k, eye + (y0 - eye) * k];
  };
  return on;
}

/**
 * A place on the map, in its own units ((0, 0) its middle), on the table: `on` is the table's (see lying), and
 * the map lies there a little askew, w and h to each side of (u, v). chart: one of CHARTS.
 */
const mapAt = (on, { hw, hh }, { u, v, w, h, turn }) => {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  // (turned, and then put on the table)
  return ([x, y]) => on([u + ((x * c - y * s) / hw) * w, v + ((x * s + y * c) / hh) * h]);
};

/** A small drawing put flat on what `at` describes, about the place (x, y) there, `k` times as big as it's drawn: it's leaned as the paper is. */
function laid(at, inner, x, y, k = 1) {
  const e = 0.5;
  const [o, a, b] = [at([x, y]), at([x + e, y]), at([x, y + e])];
  const m = [a[0] - o[0], a[1] - o[1], b[0] - o[0], b[1] - o[1]].map((n) => (n / e) * k);
  return `<g transform="matrix(${m.map((n) => +n.toFixed(4)).join(' ')} ${fx(o[0])} ${fx(o[1])})">${inner}</g>`;
}

// The map's two lands: the island, and the coast with the harbour (on the right, off the paper's edge).
const ISLAND = [
  [-92, -8],
  [-84, -24],
  [-66, -31],
  [-52, -27],
  [-40, -33],
  [-27, -22],
  [-20, -6],
  [-30, 6],
  [-44, 9],
  [-52, 19],
  [-70, 21],
  [-86, 12],
];

const COAST = [
  [140, -78],
  [118, -82],
  [104, -70],
  [108, -56],
  [92, -46],
  [84, -30],
  [96, -20],
  [88, -8],
  [70, 2],
  [74, 12],
  [92, 12],
  [98, 24],
  [90, 40],
  [106, 52],
  [116, 70],
  [140, 76],
];

/** The harbour's coast, as the upright map has it: narrower, and longer. */
function upCoast([x, y]) {
  return [x - 50, y * 1.22 - 14];
}

/** The island, as the upright map has it: lower down, on the left. */
function upIsland([x, y]) {
  return [(x + 56) * 1.04 - 45, (y + 6) * 1.2 + 42];
}

/**
 * How the map is laid out, in its own units: twice hw by twice hh, with (0, 0) its middle. `across` is for
 * windows on their side and tablets, `upright` for phones, where the other would have to be stretched to fill the
 * table. Hills, the ship, the whale and the title: [x, y, how big]; trees and houses: [x, y].
 */
const CHARTS = {
  across: {
    hw: 150,
    hh: 100,
    island: ISLAND,
    coast: COAST,
    hills: [[-62, -8, 1.35], [-48, -10, 0.9], [118, -48, 1.2], [128, -34, 0.9], [122, 34, 1]],
    trees: [[-76, 2], [-70, 7], [-60, 8], [-38, -3], [-33, -11], [-80, -10], [106, -34], [112, 48], [120, 56], [126, 8]],
    houses: [[86, 1], [94, -2], [93, 6], [102, 2], [106, -6], [110, 5]],
    course: [[-20, 2], [-4, 20], [20, 30], [44, 22], [58, 8], [70, 7]],
    ship: [24, 19, 1.25],
    whale: [14, -38, 1.1],
    rose: [-96, 58, 1.15],
    title: [0, -72, 1],
    stains: [[-118, 62, 17], [52, -70, 12], [128, 82, 20]],
  }, // prettier-ignore
  upright: {
    hw: 100,
    hh: 135,
    island: ISLAND.map(upIsland),
    coast: COAST.map(upCoast),
    hills: [...[[-62, -8, 1.35], [-48, -10, 0.9]].map(([x, y, k]) => [...upIsland([x, y]), k]), [68, -73, 1.2], [78, -54, 0.9], [72, 28, 1]],
    trees: [...[[-76, 2], [-70, 7], [-60, 8], [-38, -3], [-33, -11], [-80, -10]].map(upIsland), [58, -58], [62, 46], [72, 56], [80, 2]],
    houses: [[36, -13], [44, -17], [43, -7], [52, -12], [57, -21], [60, -8]],
    course: [[-8, 46], [4, 60], [22, 56], [24, 34], [8, 18], [6, 2], [20, -9]],
    ship: [15, 24, 1.35],
    whale: [-42, -48, 1.45],
    rose: [-52, 97, 1.15],
    title: [0, -108, 1.16],
    stains: [[-74, -96, 15], [44, 96, 19], [70, -20, 11]],
  }, // prettier-ignore
};

// the ship on the map, about its middle: some 20 wide and as tall
const MAP_SHIP =
  area('M-9 3Q0 7 10 1L7 7H-6Z', '#8a4f2a') +
  area('M-5 1V-11Q2-9 1 1ZM2 0V-13Q10-9 8 0Z', '#fdf3d6') +
  line('M-9 3Q0 7 10 1L7 7H-6ZM-5 1V-11Q2-9 1 1ZM2 0V-13Q10-9 8 0Z', '#5d3a1d', 1.1);

/** The map: paper with its edges worn, the two lands, a course between them, a compass rose and the game's name. at: see mapAt; chart: one of CHARTS. */
function seaChart(r, at, chart, M) {
  const { hw, hh } = chart;
  /** A line through these places on the map (a smooth one: `soft`), closed or not. */
  const through = (pts, { soft = true, close = false } = {}) => {
    const p = pts.map(at);
    if (!soft) return `M${p.map(([x, y]) => `${fx(x)} ${fx(y)}`).join('L')}${close ? 'Z' : ''}`;
    return close ? round(p) : lumps(p);
  };
  const INK = '#5d3a1d';
  const thin = Math.max(0.8, M * 0.0016);
  // the paper: its edge isn't straight any more
  const edge = [];
  for (const [[ax, ay], [bx, by]] of [
    [[-hw, -hh], [hw, -hh]],
    [[hw, -hh], [hw, hh]],
    [[hw, hh], [-hw, hh]],
    [[-hw, hh], [-hw, -hh]],
  ])
    for (let i = 0; i < 12; i++) {
      const t = i / 12;
      const q = i ? between(r, -1.7, 1.7) : 0;
      edge.push([ax + (bx - ax) * t + (ay === by ? 0 : q), ay + (by - ay) * t + (ay === by ? q : 0)]);
    } // prettier-ignore
  const sheet = through(edge, { soft: false, close: true });
  let h = `<path d="${sheet}" transform="translate(${fx(M * 0.012)} ${fx(M * 0.016)})" style="fill:#1c0f06;fill-opacity:.5"/>`;
  h += area(sheet, 'url(#chart-table-paper)') + line(sheet, '#a87d43', thin * 1.4, 0.8);
  // stains, and where it was folded
  for (const [x, y, q] of chart.stains) h += laid(at, oval(0, 0, q, '#a9793c', q * 0.8, 0.14) + `<path d="${ring(0, 0, q)}" style="stroke:#8f6330;stroke-width:1;stroke-opacity:.22"/>`, x, y); // prettier-ignore
  h += line([-hw / 3, hw / 3].map((x) => through([[x, -hh], [x, hh]], { soft: false })).join('') + through([[-hw, 0], [hw, 0]], { soft: false }), '#a47a42', thin, 0.5); // prettier-ignore
  // the frame, black and white by turns
  const frame = (q) => through([[-hw + q, -hh + q], [hw - q, -hh + q], [hw - q, hh - q], [-hw + q, hh - q]], { soft: false, close: true }); // prettier-ignore
  h += line(frame(7) + frame(11), INK, thin);
  let ticks = '';
  // (as many as come out even, about 12 long)
  const [nx, ny] = [Math.round((hw - 9) / 12), Math.round((hh - 9) / 12)];
  const [lx, ly] = [(hw - 9) / nx, (hh - 9) / ny];
  for (let i = 0; i < nx; i++) for (const y of [9 - hh, hh - 9]) { const x = 9 - hw + i * 2 * lx; ticks += through([[x, y - 1.7], [x + lx, y - 1.7], [x + lx, y + 1.7], [x, y + 1.7]], { soft: false, close: true }); } // prettier-ignore
  for (let i = 0; i < ny; i++) for (const x of [9 - hw, hw - 9]) { const y = 9 - hh + i * 2 * ly; ticks += through([[x - 1.7, y], [x + 1.7, y], [x + 1.7, y + ly], [x - 1.7, y + ly]], { soft: false, close: true }); } // prettier-ignore
  h += area(ticks, INK, 0.85);
  // lines from the rose to every quarter
  const [ox, oy, big] = chart.rose;
  let winds = '';
  for (let i = 0; i < 16; i++) {
    const [dx, dy] = go(0, 0, i * 22.5, 1);
    let far = 300;
    // (as far as the frame)
    if (dx) far = Math.min(far, ((dx > 0 ? hw - 12 : 12 - hw) - ox) / dx);
    if (dy) far = Math.min(far, ((dy > 0 ? hh - 12 : 12 - hh) - oy) / dy);
    winds += through([[ox + dx * 18, oy + dy * 18], [ox + dx * far, oy + dy * far]], { soft: false }); // prettier-ignore
  }
  h += line(winds, '#96683a', thin * 0.8, 0.45);
  // the lands: the shallows round them, then the ground, its shore, and what grows there
  for (const [land, open] of [[chart.island, false], [chart.coast, true]]) {
    const shore = open ? `${lumps(land.map(at))}Z` : through(land, { close: true });
    h += line(shore, '#8fb3a4', M * 0.026, 0.4) + line(shore, '#7aa598', M * 0.012, 0.45);
    h += area(shore, '#dcb873') + line(open ? lumps(land.map(at)) : shore, INK, thin * 1.8);
  } // prettier-ignore
  const HILL =
    area('M-9 0Q-4-11 0-13Q5-10 9 0Z', '#c99d58') +
    line('M-9 0Q-4-11 0-13Q5-10 9 0', INK, 1.3) +
    line('M2-10L4-2M4.500-8L6.500-1.500', INK, 0.9);
  const TREE = oval(0, -5, 3.2, '#7f9a5a', 3.6) + line('M0-1V2M-3.200-5A3.200 3.600 0 1 1 3.200-5', INK, 1);
  const HOUSE = area('M-3.500 3V-2L0-5L3.500-2V3Z', '#c4704a') + line('M-3.500 3V-2L0-5L3.500-2V3Z', INK, 1);
  for (const [x, y, k] of chart.hills) h += laid(at, HILL, x, y, k);
  for (const [x, y] of chart.trees) h += laid(at, TREE, x, y, 1.1);
  for (const [x, y] of chart.houses) h += laid(at, HOUSE, x, y, 1.2);
  // the course, from the island to the harbour
  const course = lumps(chart.course.map(at));
  h += `<path d="${course}" style="stroke:#2f6d7e;stroke-width:${fx(M * 0.0055)};stroke-dasharray:${fx(M * 0.014)} ${fx(M * 0.011)};stroke-linecap:round"/>`;
  // a whale
  h += laid(at, area('M-14 4Q-12-7 0-7Q11-6 14 1Q19 0 21-6Q24-1 19 5Q10 9-2 8Q-12 8-14 4Z', '#8aa7a3') + line('M-14 4Q-12-7 0-7Q11-6 14 1Q19 0 21-6Q24-1 19 5Q10 9-2 8Q-12 8-14 4ZM-4-10Q-5-15-9-14M-3-10Q-2-16 2-15M-9 1h.1', INK, 1.1), ...chart.whale); // prettier-ignore
  // the compass rose
  let rose = `<path d="${ring(0, 0, 13)}" style="fill:#efd9a6;stroke:${INK};stroke-width:1.2"/>`;
  for (const [n, long, half, colour] of [[45, 13, 3, '#2f6d7e'], [0, 20, 4, '#b4552f']])
    for (let i = 0; i < 4; i++) {
      const a = n + i * 90;
      const [[x, y], [lx, ly], [rx, ry]] = [go(0, 0, a, long), go(0, 0, a - 45, half), go(0, 0, a + 45, half)];
      rose += poly([[0, 0], [lx, ly], [x, y]], `fill:${colour}`) + poly([[0, 0], [rx, ry], [x, y]], `fill:#fdf0cc;stroke:${INK};stroke-width:.6`);
    } // prettier-ignore
  h += laid(at, rose, ox, oy, big);
  // the game's name, in a frame at the top
  const [tx, ty, tk] = chart.title;
  const plate = through([[-62, -12], [62, -12], [67, 0], [62, 12], [-62, 12], [-67, 0]].map(([x, y]) => [tx + x * tk, ty + y * tk]), { soft: false, close: true }); // prettier-ignore
  h += area(plate, '#f8e6b9') + line(plate, INK, thin * 1.4);
  [...'LETTERSPHERE'].forEach(
    (l, i) => (h += laid(at, line(LETTERS[l], INK, 3), tx + (i * 10 - 55) * tk, ty, 0.5 * tk))
  );
  return h;
}

/** An inkwell with its quill in it, standing on (0, 0): the well is 60 wide, the feather's tip some 190 up. The two apart, for the quill moves. */
const INKWELL = {
  well:
    oval(3, 1, 36, '#150b04', 9, 0.5) +
    area('M-29-3Q-31-26-18-32H18Q31-26 29-3Q0 8-29-3Z', 'url(#chart-table-ink)') +
    area('M-24-6Q-26-22-16-28H-10Q-18-20-17-4Z', '#a9c6ee', 0.5) +
    area('M-14-42H14V-31Q0-26-14-31Z', 'url(#chart-table-brass)') +
    oval(0, -42, 14, '#f3cf7c', 4.6) +
    oval(0, -42, 9.5, '#0b1020', 3),
  quill:
    area('M4-46Q9-96 40-148Q58-178 82-190Q86-160 72-124Q58-88 26-66Q14-58 8-46Z', 'url(#chart-table-vane)') +
    area('M8-52Q22-104 82-190Q86-160 72-124Q58-88 26-66Q14-58 8-46Z', '#a58d6c', 0.35) +
    line('M3-40Q14-104 80-188', '#fffaf0', 2.6) +
    line('M22-92L37-93M28-108L47-108M37-125L58-124M47-142L68-139M58-158L77-153', '#a58d6c', 1.3, 0.8) +
    line('M17-90L20-100M26-114L31-123M41-141L47-150', '#cbb692', 1.3, 0.9),
};

/** A compass in a brass bowl, seen from above and in front, about (0, 0): 100 wide. The needle apart, for it moves: it's drawn flat, and leaned as the face is. */
const COMPASS = {
  bowl:
    oval(5, 11, 53, '#150b04', 31, 0.5) +
    area('M-50 0V9A50 29 0 0 0 50 9V0Z', 'url(#chart-table-brass)') +
    oval(0, 0, 50, '#f3cf7c', 29) +
    oval(0, 0.8, 46.5, '#7a5220', 26.6) +
    oval(0, 1.6, 43, '#f6e7c1', 24.4) +
    `<g transform="translate(0 1.6) scale(1 .567)">` +
    `<path d="${ring(0, 0, 38)}${ring(0, 0, 27)}" style="stroke:#6b4a26;stroke-width:1"/>` +
    line(
      // (one mark of the dial, a longer one at every fourth)
      Array.from({ length: 32 }, (_, i) => {
        const [a, b] = [go(0, 0, i * 11.25, i % 4 ? 35 : 31), go(0, 0, i * 11.25, 38)];
        return `M${a.map(fx).join(' ')}L${b.map(fx).join(' ')}`;
      }).join(''),
      '#6b4a26',
      1.2
    ) +
    [0, 90, 180, 270]
      .map(
        (a) =>
          `<g transform="rotate(${a})">${area('M0-26L4-4H0Z', '#8a6234')}${area('M0-26L-4-4H0Z', '#cfa969')}</g>`
      )
      .join('') +
    '</g>',
  needle:
    area('M0-31L4.500 0H-4.500Z', '#c2402c') +
    area('M0 31L4.500 0H-4.500Z', '#31506b') +
    oval(0, 0, 4, '#f3cf7c'),
  glass:
    area('M-36-9A40 22 0 0 1 6-20Q-18-14-27 3Z', '#ffffff', 0.4) +
    line('M-46 6A46 26 0 0 0 20 24', '#fff0b8', 1.6, 0.5),
};

/** A candle in a brass holder, standing on (0, 0): 74 wide, its wick 92 up. */
const CANDLE =
  oval(4, 3, 44, '#150b04', 11, 0.5) +
  oval(0, -2, 37, '#7a5220', 10) +
  oval(0, -5, 37, 'url(#chart-table-brass)', 9.5) +
  oval(0, -5.5, 29, '#a5732a', 6.4) +
  line('M35-8Q54-14 50-2Q46 6 34-1', '#d8a347', 4) +
  area('M-13-24H13L11-7Q0-2-11-7Z', 'url(#chart-table-brass)') +
  oval(0, -24, 13, '#f3cf7c', 3.8) +
  area('M-9.500-82Q0-86 9.500-82V-24Q0-20-9.500-24Z', 'url(#chart-table-wax)') +
  area('M-9.500-82Q-11-66-9-56Q-6-52-5.500-60Q-5-72-3-76Q0-66 3-68Q5-78 9.500-80V-84H-9.500Z', '#fff7e0') +
  line('M0-84V-91', '#2b1a10', 1.8);

const FLAME =
  area('M0-126Q10-108 7-99Q5-91 0-91Q-6-91-7-99Q-8-108 0-126Z', '#ffb63d') +
  area('M0-116Q5-106 4-99Q3-93 0-93Q-4-93-4-99Q-4-106 0-116Z', '#fff4c0');

/** A spyglass lying on the table, 200 long from its eyepiece at (0, 0) to the right, and 26 thick at its wide end. */
const SPYGLASS =
  area('M4 13H198L204 20H10Z', '#150b04', 0.45) +
  block(-4, -6.5, 9, 13, 'url(#chart-table-tube)', 2.5) +
  block(5, -7.5, 46, 15, 'url(#chart-table-tube)') +
  block(48, -9.5, 52, 19, 'url(#chart-table-tube)', 1.5) +
  block(97, -12, 80, 24, 'url(#chart-table-leather)', 1.5) +
  block(174, -14, 24, 28, 'url(#chart-table-tube)', 3) +
  block(94, -13, 7, 26, 'url(#chart-table-tube)', 2) +
  block(46, -10.5, 5, 21, 'url(#chart-table-tube)', 2) +
  oval(198, 0, 4.4, '#26406a', 12) +
  oval(199, -3, 1.6, '#a9c6ee', 5);

/** A pair of dividers for measuring on the map, open, their points 60 apart at y = 0 and their hinge 96 up. */
const DIVIDERS =
  line('M-28 2L10-66L32 2', '#3a2412', 4, 0.28) +
  poly(
    [
      [-30, 0],
      [-4, -84],
      [3, -84],
      [-26, -6],
    ],
    'fill:#c8ccd4'
  ) +
  poly(
    [
      [30, 0],
      [4, -84],
      [-3, -84],
      [26, -6],
    ],
    'fill:#8d929d'
  ) +
  poly(
    [
      [-13, -52],
      [-6, -88],
      [5, -88],
      [-6, -50],
    ],
    'fill:#e3b45a'
  ) +
  poly(
    [
      [13, -52],
      [6, -88],
      [-5, -88],
      [6, -50],
    ],
    'fill:#a9762c'
  ) +
  oval(0, -88, 8, '#7a5220') +
  oval(-1, -89, 6, '#f3cf7c') +
  oval(0, -88, 2, '#7a5220');

/** A chart rolled up, 150 long from (0, 0) to the right and 24 thick, tied with a ribbon. */
const ROLLED =
  area('M4 12H152L158 19H10Z', '#150b04', 0.45) +
  block(0, -12, 150, 24, 'url(#chart-table-wax)', 3) +
  area('M0-12H150V-6H0Z', '#8f6c3a', 0.35) +
  area('M0 5H150V12H0Z', '#5f431e', 0.45) +
  oval(150, 0, 4.5, '#d9bd86', 12) +
  `<path d="M150-8A3 8 0 0 1 150 8A2 5 0 0 1 150-4" style="stroke:#8f6c3a;stroke-width:1.2"/>` +
  block(66, -12.6, 11, 25.2, '#8c2f2a', 1) +
  area('M70 12Q60 22 62 30L69 26L73 32Q76 22 74 12Z', '#a83c34');

// how many planks the table is made of
const TABLE_ROWS = 6;

/** What years of use have done to the table: scuffs and nicks, a pale ring where a mug stood, wax by the candle and ink by the inkwell. */
function tableWear({ W, H, M, wide }, on, c) {
  const r = seeded(15);
  // (its places in px: as wide as it is at the bottom of the window, and half as deep again as it looks)
  const [long, deep] = [on([1, 1])[0] - on([-1, 1])[0], H * 0.75];
  /** A place on it, for `wear`: a px along it, b towards us. */
  const at = (a, b) => on([-1 + (2 * a) / long, b / deep]);
  /** The middle of one of its planks, in the window and mostly beside the map, which would hide it. */
  const spot = () => {
    for (let i = 0; ; i++) {
      const p = [r() * long, ((Math.floor(r() * TABLE_ROWS) + 0.5) * deep) / TABLE_ROWS];
      const [x] = at(...p);
      if (i > 60 || (x > -W * 0.02 && x < W * 0.98 && Math.abs(p[0] / long - 0.5) > 0.22)) return p;
    }
  };
  const many = wide ? 1.7 : 1;
  let h = wear(
    r,
    at,
    spot,
    deep / TABLE_ROWS,
    { worn: 4 * many, knots: 3 * many, cracks: 5 * many, nicks: 9 * many, scuffs: 7 * many },
    c
  );
  /** A round mark on it about [u, v], `q` px. */
  const spotAt = ([u, v], q, k = 0) => { const [a, b] = [((u + 1) / 2) * long, v * deep]; return round(Array.from({ length: 10 }, (_, i) => at(a + Math.cos(i * 0.6283) * q * between(r, 1 - k, 1 + k), b + Math.sin(i * 0.6283) * q * between(r, 1 - k, 1 + k)))); }; // prettier-ignore
  // where a mug stood
  const mug = wide ? [-0.8, 0.86] : [-0.64, 0.42];
  h +=
    line(spotAt(mug, M * 0.05), '#2a180d', M * 0.0075, 0.3) +
    line(spotAt([mug[0] + 0.045, mug[1] + 0.05], M * 0.05), '#2a180d', M * 0.004, 0.2);
  // drops of wax, and of ink
  const [wax, ink] = wide ? [[-0.63, 0.27], [0.6, 0.25]] : [[-0.42, 0.045], [0.32, 0.035]]; // prettier-ignore
  let [drops, blots] = ['', ''];
  for (const [du, dv, q] of [[0, 0, 0.013], [0.04, 0.035, 0.008], [-0.05, 0.05, 0.006]]) drops += spotAt([wax[0] + du, wax[1] + dv], M * q, 0.2); // prettier-ignore
  for (const [du, dv, q] of [[0, 0, 0.012], [-0.045, 0.03, 0.006], [0.03, 0.055, 0.0045], [-0.015, -0.03, 0.004]]) blots += spotAt([ink[0] + du, ink[1] + dv], M * q, 0.24); // prettier-ignore
  return h + area(drops, '#e8cf9c', 0.85) + area(blots, '#14203f', 0.8);
}

/** The place t of the way (0 to 1) along the course through `pts`, which goes as `lumps` draws it: [x, y]. */
function onCourse(pts, t) {
  const last = pts.length - 1;
  const f = Math.min(t, 0.9999) * last;
  const i = Math.floor(f);
  const u = f % 1;
  /** Halfway from the k-th point to the next one. */
  const half = (k) => [0, 1].map((d) => (pts[k][d] + pts[k + 1][d]) / 2);
  const from = i ? half(i) : pts[0];
  if (i === last - 1) return from.map((n, d) => n + (pts[last][d] - n) * u);
  const to = half(i + 1);
  return from.map((n, d) => (1 - u) ** 2 * n + 2 * u * (1 - u) * pts[i + 1][d] + u * u * to[d]);
}

/**
 * The way the quill goes in a win, as variables for the stylesheet: from its well to the start of the course on the map,
 * along that in seven steps, and back (--x0 to --x7 and --y0 to --y7, px from where it stands). nib: where its point is.
 */
function quillPath(chart, at, [nx, ny]) {
  const pts = chart.course.map(at);
  const vars = {};
  for (let i = 0; i <= 7; i++) {
    const [x, y] = onCourse(pts, i / 7);
    vars[`--x${i}`] = `${fx(x - nx)}px`;
    vars[`--y${i}`] = `${fx(y - ny)}px`;
  }
  return vars;
}

/** The ship that sails up off the map, about its middle, some 130 wide and 140 tall, going to the right: drawn as the map's own is, in ink on paper. */
const PAPER_SHIP =
  area('M-58 34Q-20 46 22 42Q44 39 60 24L48 58Q0 70-44 58Z', '#8a4f2a') +
  area('M-58 34Q-20 46 22 42Q44 39 60 24L57 32Q40 46 20 49Q-20 53-55 42Z', '#c47d48') +
  area('M-36 34C-26 14-26-14-36-34C-14-32 2-16 4 36Q-16 40-36 34Z', '#fdf3d6') +
  area('M-14-30C0-34 4-38 4-40C26-30 40-4 38 32Q22 38 8 37C8 8 2-14-14-30Z', '#f6e3b4') +
  area('M-34-40C-30-50-30-58-34-66C-20-64-10-56-10-38Q-22-34-34-40Z', '#f6e3b4') +
  area('M2-46C6-56 6-64 2-72C18-70 28-60 28-42Q14-38 2-46Z', '#fdf3d6') +
  line('M-34 38V-72M4 42V-80M40 34L70 12', '#5d3a1d', 3) +
  line(
    'M-58 34Q-20 46 22 42Q44 39 60 24L48 58Q0 70-44 58ZM-36 34C-26 14-26-14-36-34C-14-32 2-16 4 36Q-16 40-36 34ZM4-40C26-30 40-4 38 32Q22 38 8 37M-34-40C-30-50-30-58-34-66C-20-64-10-56-10-38Q-22-34-34-40ZM2-46C6-56 6-64 2-72C18-70 28-60 28-42Q14-38 2-46Z',
    '#5d3a1d',
    2.2
  ) +
  area('M4-80L20-86L4-90ZM-34-72L-20-77L-34-81Z', '#b4552f');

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
 * A <div> of a scene, as HTML (chart-table.css places it absolutely). `cls`: its classes;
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
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'chart-table-full') =>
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
 * The letters of the game's name, each a line about the middle of its place, 16 wide and 22 tall: for
 * a scene that has LETTERSPHERE on something (an arch, a lamp).
 */
const LETTERS = {
  L: 'M-5-10V10H6',
  E: 'M6-10H-5V10H6M-5 0H4',
  T: 'M-7-10H7M0-10V10',
  R: 'M-5 10V-10H1A5.6 5.6 0 0 1 1 1.2H-5M1 1.2L7 10',
  S: 'M6-7C4-11.6-6-11.6-6-5C-6 1 6-1 6 5.4C6 11.6-5 11.6-7 6.4',
  P: 'M-5 10V-10H1.6A6 6 0 0 1 1.6 2H-5',
  H: 'M-6-10V10M6-10V10M-6 0H6',
};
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
 * The dark, for a CSS background: `colour` all over a box W x H px that starts `y` px down, but
 * for pools of light. `lights`: [x, y, how far they reach, how bright (0 to 1), and `true` for one
 * with an edge, as a flashlight's has] each. It's a picture of its own, so the browser works it out
 * once: with a mask on the page, it does it again for every frame in which the dark fades or
 * anything moves behind it.
 */
function darkness(W, H, y, colour, alpha, lights) {
  const pools = lights
    .map(
      ([x, ly, q, a, sharp]) =>
        `<circle cx="${fx(x)}" cy="${fx(ly)}" r="${fx(q)}" fill="url(#${sharp ? 's' : 'p'})" fill-opacity="${a}"/>`
    )
    .join('');
  const falls =
    rad('p', [
      [0, '#000'],
      [0.3, '#000', 0.86],
      [0.65, '#000', 0.36],
      [1, '#000', 0],
    ]) +
    rad('s', [
      [0, '#000'],
      [0.88, '#000', 0.92],
      [0.95, '#000', 0.8],
      [1, '#000', 0],
    ]);
  const all = `y="${fx(y)}" width="${fx(W)}" height="${fx(H)}"`;
  return `url('data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${fx(W)}" height="${fx(H)}" viewBox="0 ${fx(y)} ${fx(W)} ${fx(H)}"><defs>${falls}<mask id="m" maskUnits="userSpaceOnUse" x="0" ${all}><rect ${all} fill="#fff"/>${pools}</mask></defs><rect ${all} fill="${colour}" fill-opacity="${alpha}" mask="url(#m)"/></svg>`
  )}') 0 0/100% 100%`;
}
/** An SVG that shows nothing itself: it holds the gradients (and clip paths) a design's other pictures use. */
const defs = (inner) => `<svg style="position:absolute;width:0;height:0"><defs>${inner}</defs></svg>`;
/** A closed shape through `pts` ([x, y] each), as an SVG polygon. */
function poly(pts, style) {
  return `<polygon points="${pts.map(([x, y]) => `${fx(x)},${fx(y)}`).join(' ')}" style="${style}"/>`;
}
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
/** A part of the scene that moves or fades: an SVG in the scene's own pixels, no bigger than from `top` down to `bottom`. */
function band(W, H, cls, vars, inner, top, bottom = H) {
  const y = Math.max(0, Math.floor(top));
  const h = Math.ceil(bottom) - y;
  return sprite(cls, 0, y, W, h, `0 ${y} ${fx(W)} ${h}`, inner, vars);
}
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
function go(x, y, a, d) {
  return [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];
}

/** A box with the colors that shade the drawings in it. */
const painted = (w, h, inside, cls) => box(w, h, nightPaint() + inside, cls);
/** A picture that fills its place. */
const whole = (view, drawing) => `<svg class="chart-table-fills" viewBox="${view}">${drawing}</svg>`;
/** A drawing made about (0, 0), 200 units across, turned `a` degrees, in the middle of a box `size` px across. */
const middle = (size, drawing, a = 0) =>
  painted(size, size, whole('-100 -100 200 200', `<g transform="rotate(${a})">${drawing}</g>`));
/** Have the stylesheet play something: mark the first `cls` in `place` for `ms`. Returns whether it did (not while it's still playing). */
function play(place, cls, ms) {
  const it = place.querySelector(`.${cls}`);
  if (!it || 'playing' in it.dataset || still()) return false;
  it.dataset.playing = '';
  setTimeout(() => delete it.dataset.playing, ms);
  return true;
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="chart-table ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#4a3324, #2a1c12)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'compass', name: { en: 'Compass', es: 'Brújula' }, draw: (s) => compass(s), win: whirl },
  {
    id: 'inkwell',
    name: { en: 'Quill and ink', es: 'Pluma y tintero' },
    draw: (s) => inkwell(s),
    win: write,
  },
  { id: 'map', name: { en: 'Map', es: 'Mapa' }, fills: true, wide: true, draw: (w, h) => map(w, h) },
  { id: 'ship', name: { en: 'Ship off the map', es: 'Barco del mapa' }, draw: (s) => paperShip(s) },
  { id: 'candle', name: { en: 'Candle', es: 'Vela' }, draw: (s) => candle(s) },
  { id: 'lantern', name: { en: 'Swinging lantern', es: 'Farol' }, draw: (s) => swingingLantern(s) },
  { id: 'spyglass', name: { en: 'Spyglass', es: 'Catalejo' }, draw: (s) => spyglass(s) },
  {
    id: 'moonlight',
    name: { en: 'Moonlit sea', es: 'Mar a la luz de la luna' },
    fills: true,
    wide: true,
    draw: (w, h) => moonlitSea(w, h),
  },
  { id: 'dividers', name: { en: 'Dividers', es: 'Compás de puntas' }, draw: (s) => dividers(s) },
  { id: 'rolled', name: { en: 'Rolled chart', es: 'Carta enrollada' }, draw: (s) => rolledChart(s) },
];
