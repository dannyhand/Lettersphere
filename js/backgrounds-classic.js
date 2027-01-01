// Backgrounds and win effects for nine of the themes everyone has from the
// start: Midnight (the one a new player begins with), Daylight, Dusk, Sage,
// Clay, Stone, Graphite, Plum and Noir. Same rules as the other background
// files (js/backgrounds.js explains them): only transform and opacity animate,
// and layouts come from a seeded random generator, so a theme always looks the
// same.
//
// Each is a scene that keeps the idea the theme began with (Sage's honeycomb,
// Stone's cubes, Dusk's planets...) and its colours. The scenes keep most of
// their detail at the edges, along the bottom, and in the gap between the
// crossword and the wheel.
// Styles: css/backgrounds-classic.css (classes start with bc-).
//
// Each theme here is a design function (`name(r)`, r: the theme's seeded
// random numbers) returning the background's HTML, and a win effect
// (`nameWin(r, W, H)`: W and H the window in px) returning the extra layer's
// HTML. They're exported at the bottom and joined to the rest in
// js/backgrounds.js.

import {
  shuffled,
  fx,
  oval,
  tint,
  el,
  between,
  deg,
  pick,
  screen,
  put,
  sprite,
  cluster,
  dot,
  mix,
  lumps,
  timing,
  litShapes,
  view,
  strip,
  band,
  land,
  go,
  rocker,
  lin,
  rad,
  defs,
  poly,
  ring,
  rainSheet,
  starDust,
  GLINT,
  stays,
} from './bg-kit.js';
import { drifter } from './backgrounds-extra.js';

// Where things the win effects start from were drawn (set by the designs:
// a win only plays over its own theme's background, so the design ran first).
const layout = {};

// ======================================================================
// Midnight
// ======================================================================
/** The moon a few days before it's full, in a box 100 across about (0, 0). */
const MIDNIGHT_MOON =
  `<defs>${rad('bc-moonlight', [
    [0.3, '#c9d8ff', 0.3],
    [0.6, '#9db6f5', 0.09],
    [1, '#9db6f5', 0],
  ])}</defs><circle r="50" style="fill:url(#bc-moonlight)"/>` +
  '<circle r="17" style="fill:#dfe6f8"/>' +
  `<path d="${oval(6, -6, 4.6, 3.8, 20)}${oval(-1, 2, 3, 3.4)}${oval(8, 6, 3.4, 2.8, -20)}${oval(2, 10.5, 2, 1.6)}${oval(0, -9, 1.7, 1.5)}" style="fill:#c0cbe6"/>` +
  '<path d="M0-17.200A17.200 17.200 0 0 0 0 17.200A9.500 17.200 0 0 1 0-17.200Z" style="fill:#1b2846"/>' +
  '<path d="M0-17A9.500 17 0 0 0 0 17A6.500 17 0 0 1 0-17Z" style="fill:#7f8eb4;fill-opacity:.6"/>';

/** One of the station's solar panels, 6.4 x 12.4, about (0, 0): two rows of cells either side of its spine. */
const PANEL =
  '<path d="M-3.200-6.200h6.400v12.400h-6.400z" style="fill:#3c5fb4"/><path d="M-3.200-6.200h3.200v12.400h-3.200z" style="fill:#5279cf"/>' +
  '<path d="M-3.200-4.100h6.400M-3.200-2.050h6.400M-3.200 0h6.400M-3.200 2.050h6.400M-3.200 4.100h6.400" style="stroke:#2b478f;stroke-width:.35"/>' +
  '<path d="M0-6.600V6.600" style="stroke:#c9d6f2;stroke-width:.55"/>';

/** A space station: its long truss with eight solar panels, and the rooms in the middle, in a 60 x 40 box about (0, 0). */
const STATION =
  [-24.6, -16.8, 16.8, 24.6].map((x) => put(PANEL, x, -9, 1) + put(PANEL, x, 9, 1)).join('') +
  '<path d="M-28.400-1.300H28.400V1.300H-28.400Z" style="fill:#93a2c4"/>' +
  '<path d="M-28.400-1.300l2.600 2.600l2.600-2.600l2.600 2.600l2.600-2.600l2.600 2.600l2.600-2.600l2.600 2.600l2.600-2.600M28.400-1.300l-2.600 2.600l-2.600-2.600l-2.600 2.600l-2.600-2.600l-2.600 2.600l-2.600-2.600l-2.600 2.600l-2.600-2.600" style="stroke:#d9e2f6;stroke-width:.5"/>' +
  '<path d="M-11.500 2.200h4.600v7.600h-4.600zM6.900 2.200h4.600v7.600h-4.600z" style="fill:#e9eefb"/><path d="M-9.200 2.200v7.600M9.200 2.200v7.600" style="stroke:#b3c0de;stroke-width:.5"/>' +
  '<rect x="-7.600" y="-3.900" width="15.200" height="7.400" rx="3.200" style="fill:#e3e9f8"/><path d="M-7.400 1h14.800A3.200 3.200 0 0 1 4.400 3.500H-4.400A3.200 3.200 0 0 1-7.400 1Z" style="fill:#b4c1df"/>' +
  '<rect x="-2.700" y="-10.400" width="5.400" height="20.400" rx="2.400" style="fill:#f2f5fd"/><path d="M.7-10.400A2.400 2.400 0 0 1 2.700-8V7.600A2.400 2.400 0 0 1 .7 10Z" style="fill:#c3cee8"/>' +
  '<path d="M-2.700-5.600h5.400M-2.700 5h5.400" style="stroke:#9fadcf;stroke-width:.6"/>' +
  '<path d="M-1.700 10h3.400l-.8 3h-1.800z" style="fill:#aab8d8"/><circle cx="-.4" cy="-7.900" r=".8" style="fill:#ffd98a"/><circle cx="-.4" cy="7.300" r=".8" style="fill:#ffd98a"/><circle cx="-5" cy="-.6" r=".8" style="fill:#ffd98a"/><circle cx="5" cy="-.6" r=".8" style="fill:#ffd98a"/>' +
  '<path d="M0-10.400v-3.200" style="stroke:#c9d6f2;stroke-width:.6"/><circle cy="-14.200" r="1.100" style="fill:#ffc145"/>';

/** The colours the planet and its air are painted with. As parts of the planet's radius: how far the air's `glow` reaches out from its edge, and the `veil` of it over the ground reaches in. */
const worldPaint = (glow, veil) =>
  defs(
    rad('bc-air', [
      [1 / (1 + glow) - 0.004, '#8fbcff', 0],
      [1 / (1 + glow), '#8fbcff', 0.62],
      [(1 + glow * 0.07) / (1 + glow), '#5488f2', 0.36],
      [(1 + glow * 0.25) / (1 + glow), '#3a67cf', 0.17],
      [(1 + glow * 0.55) / (1 + glow), '#2c4fa8', 0.06],
      [1, '#2a4a9c', 0],
    ]) +
      rad('bc-globe', [
        [0, '#0a1223'],
        [0.9, '#0a1223'],
        [1, '#0d1a31'],
      ]) +
      rad('bc-veil', [
        [1 - veil, '#2a62a4', 0],
        [1 - veil * 0.5, '#2a62a4', 0.16],
        [1 - veil * 0.2, '#2f6cb2', 0.42],
        [1, '#4a8ad6', 0.8],
      ]) +
      rad('bc-town', [
        [0, '#ffbe6b', 0.42],
        [0.5, '#ff9d45', 0.14],
        [1, '#ff9d45', 0],
      ]) +
      rad('bc-cloud', [
        [0, '#b4ceff', 0.2],
        [0.6, '#a4c2fb', 0.1],
        [1, '#a4c2fb', 0],
      ]) +
      lin(
        'bc-rim',
        [
          [0, '#8dbcff', 0.1],
          [0.3, '#a9ceff', 0.5],
          [0.64, '#f4f9ff', 0.9],
          [0.85, '#a9ceff', 0.45],
          [1, '#8dbcff', 0.12],
        ],
        [0, 0, 1, 0]
      )
  );

/**
 * What's on the part of the planet we can see: { ground: dark land with the
 * lights of its towns, more of them along the coasts, and thin cloud; towns:
 * the brightest lights again, for the win }. (0, 0) is the planet's middle and
 * R its radius; span: how far round from the top it's drawn, in degrees; far:
 * how far across the ground, in px.
 */
function sleepingLand(r, R, M, span, far) {
  const px = 180 / (Math.PI * R); // the degrees that one px along the edge is
  /** A place: `a` degrees round from the top, and `g` px in from the edge as measured on the ground, which we see more and more from the side towards the edge. */
  const at = (a, g) => go(0, 0, a, R * Math.cos(Math.max(0, g) / R));
  const lands = [];
  for (let a = -span; a < span; a += between(r, 0.3, 0.42) * M * px) {
    const size = M * between(r, 0.13, 0.24);
    const bumps = Array.from({ length: 13 }, () => between(r, 0.62, 1.15));
    lands.push({ a, g: far * between(r, 0.3, 0.95), size, bumps });
  }
  /** How far a land reaches from its middle, in the direction `t` (0 to 1, once round). */
  const reach = ({ size, bumps }, t) => {
    const i = Math.floor(t * 13) % 13;
    const k = (1 - Math.cos((t * 13 - Math.floor(t * 13)) * Math.PI)) / 2; // (smoothly from one bump to the next)
    return size * (bumps[i] * (1 - k) + bumps[(i + 1) % 13] * k);
  };
  /** A point of a land: `t` of the way round it and `k` of the way out. */
  const place = (land, t, k) => {
    const d = reach(land, t) * k;
    return [land.a + Math.cos(t * 2 * Math.PI) * d * 1.35 * px, land.g + Math.sin(t * 2 * Math.PI) * d];
  };
  let land = '';
  for (const one of lands) {
    // (the coast is ragged, but each point goes along with its neighbours: seen from the side, single ones look like steps)
    const ragged = Array.from({ length: 90 }, () => between(r, 0.95, 1.05));
    const edge = ragged.map((k, i) =>
      at(...place(one, i / 90, (ragged[(i + 89) % 90] + k * 2 + ragged[(i + 1) % 90]) / 4))
    );
    land += closed(edge);
  }
  let ground = `<path d="${land}" style="fill:#14233d"/>`;
  const lots = ['', '', '']; // the lights: bright, middling and faint
  let glow = '';
  const across = [1.4 + M * 0.0016, 1 + M * 0.0011, 0.8 + M * 0.0007];
  for (const one of lands) {
    // towns: a few big ones, more small ones, most of them near the coast
    for (let i = 0; i < 9; i++) {
      const [a, g] = place(one, r(), 0.35 + 0.6 * r() ** 0.6);
      if (g < M * 0.06) continue; // (too near the edge to see)
      const big = r() ** 2.2;
      const w = M * (0.008 + 0.034 * big);
      const flat = 0.12 + 0.88 * Math.sin(g / R);
      const [x, y] = at(a, g);
      glow += `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(w * 1.5)}" ry="${fx(w * 1.5 * flat)}" transform="rotate(${fx(a)} ${fx(x)} ${fx(y)})" style="fill:url(#bc-town)"/>`;
      for (let k = 0; k < 6 + 40 * big; k++) {
        const t = r() * Math.PI * 2;
        const d = r() ** 1.5 * w;
        const [lx, ly] = at(a + Math.cos(t) * d * px, g + Math.sin(t) * d);
        lots[k < 1 + 4 * big ? 0 : k < 4 + 14 * big ? 1 : 2] += `M${fx(lx)} ${fx(ly)}h.01`;
      }
    }
    // villages, here and there
    for (let i = 0; i < 26; i++) {
      const [x, y] = at(...place(one, r(), r() ** 0.45));
      lots[2] += `M${fx(x)} ${fx(y)}h.01`;
    }
  }
  ground += glow;
  lots.forEach((d, i) => {
    ground += `<path d="${d}" style="stroke-linecap:round;stroke:${['#fff1d2', '#ffd083', '#ffb869'][i]};stroke-opacity:${[0.95, 0.8, 0.55][i]};stroke-width:${fx(across[i])}"/>`;
  });
  // cloud: soft patches lying on the ground, a few in a row
  for (let a = -span; a < span; a += between(r, 0.12, 0.26) * M * px) {
    const g = far * between(r, 0.2, 1);
    const slope = between(r, -0.35, 0.35);
    for (let i = 0; i < 6; i++) {
      const d = M * 0.036 * (i - 2.5) + M * between(r, -0.01, 0.01);
      const [ca, cg] = [a + d * px, g + d * slope + M * between(r, -0.012, 0.012)];
      const [x, y] = at(ca, cg);
      const w = M * between(r, 0.022, 0.05);
      const flat = 0.12 + 0.88 * Math.sin(Math.max(0, cg) / R);
      ground += `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(w)}" ry="${fx(w * flat * 0.75)}" transform="rotate(${fx(ca)} ${fx(x)} ${fx(y)})" style="fill:url(#bc-cloud)"/>`;
    }
  }
  return {
    ground,
    towns: `${glow}<path d="${lots[0]}" style="stroke-linecap:round;stroke:#fff;stroke-width:${fx(across[0] * 1.5)}"/>`,
  };
}

/**
 * The Milky Way across a sky W x H, through (mx, my), leaning `lean` degrees:
 * patches of haze along a line, darker ones down its middle, and dust-fine
 * stars.
 */
function milkyWay(r, W, H, lean, mx, my) {
  const M = Math.min(W, H);
  const long = Math.hypot(W, H) * 0.6;
  /** A point `k` (-1 to 1) of the way along it, and `off` px to its side. */
  const along = (k, off) => go(...go(mx, my, 90 + lean, k * long), lean, off);
  /**
   * A soft patch on it: where (`k`, `off`: see along), how far it reaches along it (`w`) and across
   * it (`t`), and the gradient it's painted with.
   */
  const patch = (k, off, w, t, paint) => {
    const [x, y] = along(k, off);
    return `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(w)}" ry="${fx(t)}" transform="rotate(${fx(lean + between(r, -14, 14))} ${fx(x)} ${fx(y)})" style="fill:url(#${paint})"/>`;
  };
  let haze = '';
  for (let k = -1; k <= 1; k += 0.25)
    haze += patch(k, between(r, -0.03, 0.03) * M, long * 0.26, M * between(r, 0.16, 0.22), 'bc-haze');
  for (let i = 0; i < 26; i++)
    haze += patch(
      between(r, -1, 1),
      between(r, -0.09, 0.09) * M,
      M * between(r, 0.09, 0.22),
      M * between(r, 0.035, 0.075),
      'bc-haze'
    );
  for (let i = 0; i < 15; i++)
    haze += patch(
      between(r, -1, 1),
      between(r, -0.025, 0.03) * M,
      M * between(r, 0.08, 0.2),
      M * between(r, 0.012, 0.03),
      'bc-rift'
    );
  const dust = starDust(
    r,
    Math.round(620 * Math.min(2.4, (W * H) / 360000)),
    () => along(between(r, -1, 1), (r() + r() + r() - 1.5) * M * 0.17),
    [0.6, 1.5],
    [0.2, 0.7]
  );
  return `<defs>${rad('bc-haze', [
    [0, '#9db8ff', 0.1],
    [0.5, '#7391e6', 0.045],
    [1, '#5570c8', 0],
  ])}${rad('bc-rift', [
    [0, '#0c1322', 0.5],
    [1, '#0c1322', 0],
  ])}</defs>${haze}${dust}`;
}

/**
 * The planet along the bottom of a W x H scene: R is its radius, and `top`
 * where its edge is highest. Its air glows round it, and what's on it turns
 * with it. Returns its HTML and what the win needs: its middle's height (cy),
 * how far round from the top we see (span), its edge (rim) and its brightest
 * lights (towns).
 */
function sleepingWorld(r, W, H, R, top) {
  const M = Math.min(W, H);
  const cy = top + R;
  const glow = (M * (W > H * 1.15 ? 0.3 : 0.36)) / R;
  /** A circle about its middle. */
  const disc = (q, paint) =>
    `<circle cx="${fx(W / 2)}" cy="${fx(cy)}" r="${fx(q)}" style="fill:url(#${paint})"/>`;
  let h = worldPaint(glow, (M * 0.075) / R);
  h += stays(strip(disc(R * (1 + glow), 'bc-air') + disc(R, 'bc-globe'), top - R * glow));
  // the ground: it's drawn a little further round than we see, as it turns
  const turn = 5;
  const span = (Math.asin(Math.min(1, W / 2 / R)) * 180) / Math.PI + turn;
  const [x0, y0] = go(0, 0, -span, R);
  const deep = H - top; // how much of it we see, at the most
  const tall = Math.max(deep, R + y0) + M * 0.02;
  const { ground, towns } = sleepingLand(r, R, M, span, R * Math.acos(Math.max(0, 1 - deep / R)));
  const box = `${fx(x0)} ${fx(-R)} ${fx(-x0 * 2)} ${fx(tall)}`;
  h += sprite('bc-turn', W / 2 + x0, top, -x0 * 2, tall, box, ground, {
    'transform-origin': `50% ${fx(R)}px`,
    '--turn': deg(turn),
  });
  // its air over the ground, and its bright edge: most of the light comes from the right
  const rim = `M${fx(W / 2 + x0)} ${fx(cy + y0)}A${fx(R)} ${fx(R)} 0 0 1 ${fx(W / 2 - x0)} ${fx(cy + y0)}`;
  h += strip(
    `${disc(R, 'bc-veil')}<path d="${rim}" style="stroke:url(#bc-rim);stroke-width:${fx(1 + M * 0.002)}"/>`,
    top - 4
  );
  return { h, cy, span, rim, towns: `<svg viewBox="${box}" class="bg-full">${towns}</svg>` };
}

/** The station's way over, from one side to the other: `s` its size, `up` how high above the edge of a planet (its middle at (x, cy), its edge highest at `top`). */
const stationOver = (x, top, cy, s, up, out) =>
  sprite('bc-station', x - s / 2, top - up - s / 3, s, s / 1.5, '-30 -20 60 40', STATION, {
    'transform-origin': `50% ${fx(cy - top + up + s / 3)}px`,
    '--out': deg(out),
  });

/**
 * The night from high above a sleeping world. Stars at every depth, the Milky
 * Way, the moon and a shooting star now and then, and along the bottom the
 * edge of a planet: the thin bright line of its air, and the lights of its
 * towns. It's the first thing a new player sees, so it's kept quiet: nothing
 * bright behind the crossword, and nothing in a hurry.
 */
function midnight(r) {
  const { W, H, M, wide } = view();
  const top = H * (wide ? 0.85 : 0.885); // where the planet's edge is highest
  const [lean, mx, my] = wide ? [-24, W * 0.5, H * 0.36] : [-56, W * 0.56, H * 0.37];
  let h =
    el('bg-full', {
      background: 'linear-gradient(#0f1626, #0c1220 26%, #0f1729 52%, #121d38 80%, #162747)',
    }) +
    strip(
      milkyWay(r, W, H, lean, mx, my) +
        starDust(
          r,
          Math.round(190 * Math.min(2.4, (W * H) / 360000)),
          () => [r() * W, r() ** 1.12 * top],
          [0.8, 3],
          [0.3, 0.95]
        ),
      0,
      top + M * 0.05
    );
  // the moon
  const S = M * (wide ? 0.17 : 0.24);
  const [lx, ly] = wide ? [W * 0.875, H * 0.17] : [W * 0.845, H * 0.15];
  h += `<svg style="position:absolute;left:${fx(lx - S / 2)}px;top:${fx(ly - S / 2)}px;width:${fx(S)}px;height:${fx(S)}px" viewBox="-50 -50 100 100"><g transform="rotate(-24)">${MIDNIGHT_MOON}</g></svg>`;
  // a few stars that twinkle, some of them with rays
  for (let i = 0; i < 16; i++) {
    const rays = i < 4;
    const s = rays ? 9 + M * between(r, 0.014, 0.026) : 1.6 + M * between(r, 0.001, 0.0035);
    const [x, y] = [between(r, 0.04, 0.96) * W, between(r, 0.03, 0.82) * top];
    h += rays
      ? sprite('bg-twinkle', x - s / 2, y - s / 2, s, s, '-20 -20 40 40', GLINT, timing(r, 5, 9))
      : el('bg-shape bg-twinkle', {
          left: `${fx(x)}px`,
          top: `${fx(y)}px`,
          width: `${fx(s)}px`,
          height: `${fx(s)}px`,
          'border-radius': '50%',
          background: i % 5 ? '#e6eeff' : '#ffc145',
          ...timing(r, 3, 7),
        });
  }
  h += el('bg-shoot', {
    '--d': '14s',
    '--delay': '-4s',
    background: `linear-gradient(90deg, transparent, ${tint('text', 55)})`,
  });
  h += '<div class="bg-full bc-heavens"></div>'; // (the win's meteors go here: behind the planet)
  const world = sleepingWorld(r, W, H, W * (wide ? 1.15 : 1.3), top);
  layout.midnight = { ...world, top };
  // (and a space station going over, now and then)
  return h + world.h + stationOver(W / 2, top, world.cy, M * (wide ? 0.034 : 0.05), M * 0.075, world.span);
}

/**
 * Win: a shower of meteors goes down behind the planet, light runs along its
 * edge like a dawn that's in a hurry, and the lights of the towns brighten.
 */
function midnightWin(r, W, H) {
  const M = Math.min(W, H);
  const { cy, top, span, rim, towns } = layout.midnight;
  // the light behind the edge, going round it from one side to the other
  const [w, t] = [M * 1.25, M * 0.6];
  let sky = el('bc-dawn', {
    left: `${fx(W / 2 - w / 2)}px`,
    top: `${fx(top - t / 2)}px`,
    width: `${fx(w)}px`,
    height: `${fx(t)}px`,
    'transform-origin': `50% ${fx(cy - top + t / 2)}px`,
    '--out': deg(span * 0.9),
  });
  const n = 34;
  for (let i = 0; i < n; i++) {
    const L = M * between(r, 0.16, 0.42);
    // (they come in from above and from the left, all much the same way)
    const from = (((i * 0.618) % 1) * 1.5 - 0.5) * (W + H * 0.5);
    sky += el('bc-meteor bc-coolmeteor', {
      left: `${fx(Math.max(-L, from))}px`,
      top: `${fx(from < 0 ? -from * 0.55 : H * between(r, -0.06, 0.12))}px`,
      width: `${fx(L)}px`,
      '--a': deg(between(r, 38, 46)),
      '--from': '0px',
      '--to': `${fx(Math.max(W, H) * between(r, 0.5, 0.85))}px`,
      '--d': `${fx(between(r, 0.9, 1.4))}s`,
      '--t': `${fx(0.05 + (i / n) * 2.6)}s`,
    });
  }
  // stars that flash
  for (let i = 0; i < 12; i++) {
    const s = M * between(r, 0.05, 0.085);
    sky += sprite(
      'bc-wink',
      between(r, 0.02, 0.96) * W - s / 2,
      between(r, 0.02, 0.8) * top,
      s,
      s,
      '-20 -20 40 40',
      GLINT,
      {
        '--t': `${fx(0.2 + (i / 12) * 2.4)}s`,
      }
    );
  }
  const edge = strip(
    `<path d="${rim}" style="stroke:#d8e9ff;stroke-width:${fx(2 + M * 0.006)};stroke-opacity:.8"/>`,
    top - 8
  );
  return [
    sky,
    `<div class="bg-full bc-glowup">${towns}</div>`,
    `<div class="bg-full bc-glowup">${edge}</div>`,
  ];
}

// ======================================================================
// Daylight
// ======================================================================
/** A cloud's paint, for lin(): white on top (`top`), and a little blue underneath (`foot`). */
const cloudTones = (top, foot) => [
  [
    [0.18, top],
    [0.95, foot],
  ],
  [0.62, 0, 0.38, 1],
];
// What the clouds are painted with: near ones, ones in the middle, and ones far off.
const cloudPaint = () =>
  lin('bc-puff', ...cloudTones('#ffffff', '#c3d6fb')) +
  lin('bc-puff2', ...cloudTones('#f8fbff', '#b9cffa')) +
  lin('bc-puff3', ...cloudTones('#e9f1ff', '#b3cbf8'));

/**
 * A fair-weather cloud, w long and about h high, sitting on (0, 0): puffs, the
 * lower ones in front, biggest near the middle, each white on top and blue
 * underneath. fill: what they're painted with (see cloudPaint).
 */
function puffy(r, w, h, fill) {
  const n = Math.max(7, Math.round((w / h) * 4.6));
  const puffs = [];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const hump = Math.sin(Math.PI * t) ** 0.75;
    const R = h * (0.17 + 0.27 * hump) * between(r, 0.75, 1.25);
    puffs.push([(t - 0.5) * w * 0.9, -h * hump * between(r, 0.1, 0.66), R]);
  }
  puffs.sort((a, b) => a[1] - b[1]);
  return `<g style="fill:${fill}">${puffs.map(([x, y, R]) => `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(R)}"/>`).join('')}</g>`;
}

/** A bank of clouds right across `W` px, standing about `y` px down, each about `s` high (M: the scene's shorter side; long: how long they are, 1 as usual). */
function cloudRow(r, W, M, y, s, fill, long = 1) {
  const n = Math.max(3, Math.round(W / (M * 0.55)));
  let row = '';
  for (let i = 0; i <= n; i++)
    row += `<g transform="translate(${fx((W * (i + between(r, -0.2, 0.2))) / n)} ${fx(y + M * between(r, -0.03, 0.03))})">${puffy(r, M * between(r, 0.7, 0.95) * long, s, fill)}</g>`;
  return row;
}

const SPAR = 'stroke:#fff;stroke-width:2.200;stroke-opacity:.7;stroke-linecap:round';
const SHADE = 'fill:#0b1c4a;fill-opacity:.12'; // the half of a kite turned from the sun
// The stitching just inside a sail's edge.
const HEM = 'stroke:#fff;stroke-opacity:.75;stroke-width:1.300;stroke-dasharray:4 3.500';
/** Eight rays of a star about (0, 0), from `q` out to `R`, as path data. */
const starRays = (q, R) => {
  let d = '';
  for (let i = 0; i < 8; i++)
    d += `M${go(0, 0, i * 45 - 15, q)
      .map(fx)
      .join(' ')}L${go(0, 0, i * 45, R)
      .map(fx)
      .join(' ')}L${go(0, 0, i * 45 + 15, q)
      .map(fx)
      .join(' ')}Z`;
  return d;
};
// The kites' sails, about (0, 0) in a 200-unit drawing. Each: [how far below
// the middle its tail is tied on, what draws it in three colours].
const SAILS = {
  diamond: [
    92,
    (a, b, c) =>
      `<path d="M0-84L60-14L0 92L-60-14Z" style="fill:${a}"/><path d="M0-84V-14H60ZM0-14V92L-60-14Z" style="fill:${b}"/>` +
      `<path d="M0-52L33-14L0 45L-33-14Z" style="fill:#fff"/><path d="M0-44L26-14L0 32L-26-14Z" style="fill:${c}"/>` +
      `<path d="M0-84L60-14L0 92Z" style="${SHADE}"/><path d="M0-75L53-13.500L0 81L-53-13.500Z" style="${HEM}"/><path d="M0-84V92M-60-14H60" style="${SPAR}"/>`,
  ],
  delta: [
    68,
    (a, b, c) => {
      // each wing in strips from the nose out to its tip
      const [nose, tip, back] = [
        [0, -58],
        [104, 44],
        [0, 26],
      ];
      /** The point `t` of the way from p to the wing's tip, on one side (s: 1 right, -1 left). */
      const at = (p, t, s) => `${fx(s * (p[0] + (tip[0] - p[0]) * t))} ${fx(p[1] + (tip[1] - p[1]) * t)}`;
      let strips = '';
      [a, b, c, b, a].forEach((colour, i) => {
        const [t0, t1] = [i / 5, (i + 1) / 5];
        strips += `<path d="${[1, -1].map((s) => `M${at(nose, t0, s)}L${at(nose, t1, s)}L${at(back, t1, s)}L${at(back, t0, s)}Z`).join('')}" style="fill:${colour}"/>`;
      });
      return (
        `<path d="M-30 32L0 70L30 32L0 24Z" style="fill:${c}"/><path d="M-15 36L0 57L15 36L0 31Z" style="fill:${b}"/>${strips}` +
        `<path d="M0-58L104 44L0 26ZM0 26L30 32L0 70Z" style="${SHADE}"/><path d="M0-50L88 37L0 21L-88 37Z" style="${HEM}"/><path d="M0-58V68M0-58L-104 44M0-58L104 44" style="${SPAR}"/>`
      );
    },
  ],
  six: [
    80,
    (a, b, c) =>
      `<path d="M0-80L56-40V40L0 80L-56 40V-40Z" style="fill:${a}"/><path d="M-56-40L0-80L56-40L42-37L0-67L-42-37ZM-56 40L0 80L56 40L42 37L0 67L-42 37Z" style="fill:${c}"/>` +
      `<path d="${starRays(21, 46)}" style="fill:${b}"/><circle r="23" style="fill:${b}"/><circle r="15" style="fill:${c}"/>` +
      `<path d="M0-80L56-40V40L0 80Z" style="${SHADE}"/><path d="M0-72L49.500-37V37L0 72L-49.500 37V-37Z" style="${HEM}"/><path d="M0-80V80M-56-40H56M-56 40H56" style="${SPAR}"/>`,
  ],
  // a carp, seen from above
  carp: [
    80,
    (a, b, c) => {
      let scales = '';
      for (let row = 0; row < 8; row++) {
        const y = -40 + row * 11.5;
        const wide = 27 - row * 2.7; // (the body narrows towards the tail)
        const n = row % 2 ? 3 : 4;
        const q = wide / n;
        for (let i = 0; i < n; i++)
          scales += `M${fx(-wide + i * q * 2)} ${fx(y)}a${fx(q)} ${fx(q * 0.95)} 0 0 0 ${fx(q * 2)} 0`;
      }
      return (
        `<path d="M-25-46C-46-50-66-34-70-12C-54-20-40-20-27-14ZM25-46C46-50 66-34 70-12C54-20 40-20 27-14ZM-17 12C-30 12-40 22-42 36C-32 30-22 30-13 32ZM17 12C30 12 40 22 42 36C32 30 22 30 13 32Z" style="fill:${c}"/>` +
        `<path d="M-8 46C-14 62-36 72-42 94C-26 86-10 84 0 74C10 84 26 86 42 94C36 72 14 62 8 46Z" style="fill:${c}"/><path d="M-4 56C-8 66-20 74-27 83M4 56C8 66 20 74 27 83M-31-37C-44-38-54-32-60-24M31-37C44-38 54-32 60-24" style="stroke:#fff;stroke-opacity:.6;stroke-width:2;stroke-linecap:round"/>` +
        `<path d="M0-88C21-86 33-64 32-38C31-8 16 24 9 50H-9C-16 24-31-8-32-38C-33-64-21-86 0-88Z" style="fill:${a}"/><path d="${scales}" style="stroke:${b};stroke-width:3.200;stroke-linecap:round"/>` +
        `<path d="M0-88C19-86 30-69 32-48C16-39-16-39-32-48C-30-69-19-86 0-88Z" style="fill:${b}"/><path d="M-24-66m-8.500 0a8.500 8.500 0 1 0 17 0a8.500 8.500 0 1 0-17 0M24-66m-8.500 0a8.500 8.500 0 1 0 17 0a8.500 8.500 0 1 0-17 0" style="fill:#fff"/><path d="M-24-67m-4.500 0a4.500 4.500 0 1 0 9 0a4.500 4.500 0 1 0-9 0M24-67m-4.500 0a4.500 4.500 0 1 0 9 0a4.500 4.500 0 1 0-9 0" style="fill:#1c2333"/>` +
        `<path d="M0-88C21-86 33-64 32-38C31-8 16 24 9 50H0Z" style="${SHADE}"/><path d="M-6-79Q0-74 6-79" style="stroke:#0b1c4a;stroke-opacity:.4;stroke-width:2.400;stroke-linecap:round"/>`
      );
    },
  ],
  butterfly: [
    46,
    (a, b, c) => {
      const top = 'M0-14C-16-62-62-88-92-70C-112-56-94-8-4 6Z';
      const low = 'M-3 2C-46 0-78 22-68 52C-56 82-16 62 0 24Z';
      /** Both wings of a shape drawn for the left one. */
      const both = (d, style) =>
        `<g style="${style}"><path d="${d}"/><path d="${d}" transform="scale(-1 1)"/></g>`;
      return (
        both(top, `fill:${a}`) +
        both(low, `fill:${c}`) +
        both('M-14-22C-28-52-58-70-80-60C-92-52-76-20-14-8Z', `fill:${b}`) +
        both('M-14 13C-38 12-58 26-54 45C-46 62-20 48-8 26Z', `fill:${b}`) +
        both(
          'M-66-50a8 8 0 1 0 16 0a8 8 0 1 0-16 0M-46-29a5.500 5.500 0 1 0 11 0a5.500 5.500 0 1 0-11 0M-44 36a6 6 0 1 0 12 0a6 6 0 1 0-12 0',
          'fill:#fff'
        ) +
        `<path d="${top}${low}" transform="scale(-1 1)" style="${SHADE}"/>` +
        both('M0-14L-92-68M-2 10L-66 54', SPAR) +
        '<path d="M0-22C6-22 7-14 6-4C5 14 4 34 0 46C-4 34-5 14-6-4C-7-14-6-22 0-22Z" style="fill:#33405f"/><path d="M-2-20C-4-36-12-46-22-50M2-20C4-36 12-46 22-50" style="stroke:#33405f;stroke-width:2.400;stroke-linecap:round"/>'
      );
    },
  ],
};
// A bow of ribbon, tied at (0, 0): its two loops.
const BOW =
  'M0 0C-4-9-12-12-16-9C-18-3-18 3-16 9C-12 12-4 9 0 0C4-9 12-12 16-9C18-3 18 3 16 9C12 12 4 9 0 0Z';
/**
 * A kite's ribbon tail, tied on at (0, 0) and blowing down to one side (lean: 1
 * right, -1 left), with bows along it.
 */
function kiteTail([a, b, c], lean) {
  const L = lean;
  let bows = '';
  // (each is on the ribbon, and across it: [x, y, how it's turned])
  for (const [i, [x, y, turn]] of [
    [0, 40, 15],
    [24, 92, -44],
    [51, 130, 4],
    [36, 178, 8],
    [71, 218, -58],
  ].entries()) {
    const q = 1.02 - i * 0.08;
    bows += `<g transform="translate(${x * L} ${y}) rotate(${turn * L}) scale(${fx(q)})"><path d="${BOW}" style="fill:${i % 2 ? c : b}"/><path d="M-3-3.500h6v7h-6Z" style="fill:#0b1c4a;fill-opacity:.24"/></g>`;
  }
  const way = `M0 0C${18 * L} 26 ${-20 * L} 48 ${10 * L} 78S${66 * L} 118 ${42 * L} 160S${70 * L} 214 ${104 * L} 236`;
  return `<path d="${way}" style="stroke:${a};stroke-width:4;stroke-linecap:round"/><path d="${way}" style="stroke:#fff;stroke-opacity:.45;stroke-width:1.200;stroke-linecap:round"/>${bows}`;
}
/**
 * A kite flying at (x, y), S across: it pulls about on its string while its
 * tail swings. tilt: how far it leans (degrees); kind: which of SAILS; cols:
 * its three colours; lean: the side its tail blows to (1 right, -1 left); `cls`
 * and `vars`: how the whole of it moves.
 */
function flying(x, y, S, tilt, kind, cols, lean, cls, vars) {
  const k = S / 200;
  const [foot, sail] = SAILS[kind];
  // the tail's own box: from where it's tied, 140 to the side it blows and 30 to the other
  const left = lean > 0 ? -30 : -140;
  return el(
    cls,
    {
      left: `${fx(x - S * 0.6)}px`,
      top: `${fx(y - S * 0.6)}px`,
      width: `${fx(S * 1.2)}px`,
      height: `${fx(S * 1.2)}px`,
      '--tilt': deg(tilt),
      ...vars,
    },
    sprite(
      'bc-tail',
      S * 0.6 + left * k,
      S * 0.6 + foot * k,
      170 * k,
      245 * k,
      `${left} 0 170 245`,
      kiteTail(cols, lean),
      {
        'transform-origin': `${fx(-left * k)}px 0`,
        '--d': vars['--d'],
      }
    ) + `<svg viewBox="-120 -120 240 240">${sail(...cols)}</svg>`
  );
}
// ---------------- Daylight's hilltop, and who's on it ----------------

/** The hill's height at `t` of the way along it (0 to 1), 1 at its top. */
const domeAt = (t) =>
  Math.sin(Math.PI * Math.min(1, Math.max(0, t))) ** 0.8 *
  (1 + 0.035 * Math.sin(t * 19) + 0.02 * Math.sin(t * 43));

/**
 * A grassy hilltop, `w` px wide, its top `h` px above its foot, which lies on
 * (0, 0): lit from the right, with tufts, flowers and a few stones. s: how big
 * those are (px).
 */
function hilltop(r, w, h, s) {
  /** A place on the hill: `t` along it, and `down` of the way from its top edge to its foot. */
  const spot = (t, down) => [(t - 0.5) * w, -h * domeAt(t) * (1 - down)];
  const edge = Array.from({ length: 41 }, (_, i) => spot(i / 40, 0));
  const shape = `${lumps(edge)}V${fx(h * 0.5)}H${fx(-w / 2)}Z`;
  let [dark, light, stems, flowers, hearts, stones] = ['', '', '', '', '', ''];
  /** A tuft of grass at (x, y), q px high, as path data. */
  const tuft = (x, y, q) => {
    let d = '';
    for (const k of [-0.7, -0.25, 0.2, 0.65])
      d += `M${fx(x + q * k * 0.4)} ${fx(y)}Q${fx(x + q * k * 0.45)} ${fx(y - q * 0.6)} ${fx(x + q * (k - 0.25))} ${fx(y - q * between(r, 0.8, 1.15))}`;
    return d;
  };
  for (let i = 0; i < Math.round((w / s) * 2.6); i++) {
    const [x, y] = spot(between(r, 0.02, 0.98), i % 4 ? between(r, 0.05, 0.8) : 0);
    if (i % 2) dark += tuft(x, y + s * 0.12, s * between(r, 0.35, 0.6));
    else light += tuft(x, y + s * 0.12, s * between(r, 0.35, 0.6));
  }
  for (let i = 0; i < Math.round((w / s) * 0.8); i++) {
    const [x, y] = spot(between(r, 0.05, 0.95), between(r, 0.08, 0.6));
    const q = s * between(r, 0.09, 0.14);
    stems += `M${fx(x)} ${fx(y)}V${fx(y + s * 0.28)}`;
    for (let p = 0; p < 5; p++) flowers += oval(...go(x, y, p * 72, q), q * 0.62, q * 0.62);
    hearts += oval(x, y, q * 0.55, q * 0.55);
  }
  for (const [t, down, q] of [
    [0.2, 0.42, 0.9],
    [0.235, 0.5, 0.55],
    [0.83, 0.34, 0.75],
  ]) {
    const [x, y] = spot(t, down);
    const Q = s * q;
    stones += `<path d="M${fx(x - Q)} ${fx(y)}Q${fx(x - Q)} ${fx(y - Q * 0.8)} ${fx(x - Q * 0.2)} ${fx(y - Q * 0.95)}Q${fx(x + Q * 0.8)} ${fx(y - Q)} ${fx(x + Q)} ${fx(y)}Z" style="fill:#a9b6c9"/><path d="M${fx(x - Q * 0.2)} ${fx(y - Q * 0.95)}Q${fx(x + Q * 0.8)} ${fx(y - Q)} ${fx(x + Q)} ${fx(y)}Q${fx(x + Q * 0.35)} ${fx(y - Q * 0.55)} ${fx(x - Q * 0.2)} ${fx(y - Q * 0.95)}Z" style="fill:#dbe3ee"/>`;
  }
  return (
    `<path d="${shape}" style="fill:url(#bc-grass)"/>` +
    // (the side away from the sun)
    `<path d="${shape}" style="fill:url(#bc-grassy)"/>` +
    `<path d="${dark}" style="stroke:#5da04a;stroke-width:${fx(s * 0.07)};stroke-linecap:round"/><path d="${light}" style="stroke:#d3ee9c;stroke-width:${fx(s * 0.07)};stroke-linecap:round"/>` +
    `<path d="${stems}" style="stroke:#5da04a;stroke-width:${fx(s * 0.05)}"/><path d="${flowers}" style="fill:#fff"/><path d="${hearts}" style="fill:#ffc53d"/>${stones}`
  );
}

/** The reel a kite's string is wound on, its middle at (x, y), turned by `turn` degrees. c: its colour, ends: its ends'. */
const reel = (x, y, turn, c, ends) =>
  `<g transform="translate(${x} ${y}) rotate(${turn})"><path d="M-5.500-4h11v8h-11Z" style="fill:${c}"/><path d="M-7-5h14M-7 5h14" style="stroke:${ends};stroke-width:2.400;stroke-linecap:round"/></g>`;

// Who's flying the kites, each standing on (0, 0), about 100 tall, leaning back as it looks up to
// the left at its kite. body: all of it but its tail; tail: that, which grows from `root`;
// reel: where its string leaves the reel.
const RACCOON = {
  root: [12, -14],
  reel: [-31.4, -53.9],
  body:
    // its far arm and its feet
    '<g transform="rotate(5)"><path d="M-6-50C-14-48-24-51-32-55" style="stroke:#77738a;stroke-width:7;stroke-linecap:round"/><path d="M-17 0Q-18-8-9-8.500L-2-8Q.500-3-1.500 0ZM3 0Q2-8 10-8.500L17-7Q20-3 18.500 0Z" style="fill:#35323f"/>' +
    // its body, pale in front and in the shade behind
    '<path d="M-16-43.500C-19.600-35.700-20.900-27.100-19.500-18C-18-8-12-4-2-4L0-20L-2-44Z" style="fill:#cdc9d6"/><path d="M-10-53C-12.400-50-14.400-46.800-16-43.500L-8-44C-12.500-29-13-13-8.700-4.800C-6.800-4.300-4.500-4-2-4C11-4 20.500-8 21.500-22C22.500-39 16-54 7-60C1-64-7-60-10-53Z" style="fill:#9a96a5"/><path d="M7-60C16-54 22.500-39 21.500-22C20.500-8 11-4-2-4C9-11 15-25 14-41C13.500-49 11-55.500 7-60Z" style="fill:#77738a;fill-opacity:.55"/>' +
    reel(-36, -51, -14, '#ffb020', '#b8720a') +
    '<path d="M-1-46C-9-39-20-42-30-48" style="stroke:#9a96a5;stroke-width:8;stroke-linecap:round"/><path d="M-28.500-47L-34-50" style="stroke:#35323f;stroke-width:7.500;stroke-linecap:round"/></g>' +
    // its head: ears, fur, a pale face, the mask, an eye, its nose and its mouth
    '<g transform="translate(2 -73) rotate(20)"><path d="M-13-13C-16-20.500-14-26-10-26C-5-25.500-1.500-21-1-16Z" style="fill:#77738a"/><path d="M-1-17C0-24.500 5-28.500 9.500-27.500C15.500-26 17-17.500 14.500-9.500Z" style="fill:#9a96a5"/><path d="M3.500-17.500C4.500-21.500 7-24.200 9.500-23.700C12.800-22.700 13.600-17.500 12.500-12.800Z" style="fill:#35323f"/>' +
    '<path d="M15.500-2C16.500-13.500 8-20-2-19.500C-10-19-15.500-13.500-18-7L-27-1.500C-29.500.500-28.500 5-25 6L-15 8.500C-8 15.500 6 16 12.800 10.300C17 6.800 15.200 3 15.500-2Z" style="fill:#9a96a5"/><path d="M-18-7C-14-14-5-16 1.500-11C6.500-7 10 1 8.500 9C4 14.500-7 13.500-15 8.500L-25 6C-28.500 5-29.500.500-27-1.500Z" style="fill:#f4f2f7"/>' +
    '<path d="M-20.500-2.500C-15.500-9.500-7.500-10-2.500-6C2-2.200 4.600 4 4 9.500C-3 11-9.500 8.500-13.500 5.200C-17 2.600-19.500.800-20.500-2.500Z" style="fill:#35323f"/><circle cx="-8.600" cy="-1.200" r="3" style="fill:#fff"/><circle cx="-9.400" cy="-1.800" r="1.800" style="fill:#1d1b26"/><circle cx="-28" cy="-.200" r="3.200" style="fill:#1d1b26"/><path d="M-24 6.200Q-20 6.600-17 4.800" style="stroke:#77738a;stroke-width:1.400;stroke-linecap:round"/></g>',
  // (with rings)
  tail: '<path d="M12-14C27-6 45-13 44-31C43.500-42 36-46 39-58" style="stroke:#9a96a5;stroke-width:16;stroke-linecap:round"/><path d="M12-14C27-6 45-13 44-31C43.500-42 36-46 39-58" style="stroke:#35323f;stroke-width:16;stroke-linecap:butt;stroke-dasharray:0 12 6.500 6.500 6.500 6.500 6.500 6.500 6.500 99"/><path d="M38.300-54.500L39-58" style="stroke:#35323f;stroke-width:16.600;stroke-linecap:round"/>',
};
const SKUNK = {
  root: [12, -14],
  reel: [-31.8, -46.3],
  body:
    '<g transform="rotate(4)"><path d="M-5-46C-13-42-22-43-30-47" style="stroke:#4a4760;stroke-width:6.500;stroke-linecap:round"/><path d="M-16 0Q-17-7-9-7.500L-2-7Q0-3-1.500 0ZM2 0Q1-7 9-7.500L15-6.500Q18-3 16.500 0Z" style="fill:#4a4760"/>' +
    // its body, white all down its back
    '<path d="M-9-50C-17-40-20-28-18-16C-16.500-7-11-3.500-2-3.500C10-3.500 18.500-7.500 19.500-20C20.500-36 14.500-50 6-56C0-60-6-57-9-50Z" style="fill:#2f2d3c"/><path d="M6.200-56.500C15-50.300 21-36 20-20C19.400-12 16-7.500 10-5.300C14-18 14-34 8-46C6-50 4-54 2-58C3.300-57.900 4.900-57.400 6.200-56.500Z" style="fill:#fff"/>' +
    reel(-35, -44, -12, '#f2605a', '#a93632') +
    '<path d="M-2-41C-10-35-20-37-29-42" style="stroke:#2f2d3c;stroke-width:7.500;stroke-linecap:round"/><path d="M-29-42L-32-43.500" style="stroke:#4a4760;stroke-width:7;stroke-linecap:round"/></g>' +
    // its head: white over the top of it, an ear, an eye, a pink nose and cheek, and its mouth
    '<g transform="translate(1 -67) rotate(22)"><path d="M14.500 0C15.500-12 7.500-18-2-17.500C-10-17-14.500-11-17.500-5.500L-26 0C-28.500 2-27.500 6-24 6.500L-13 8.500C-6 14 6 14 11.500 9C15 6 14.300 3.500 14.500 0Z" style="fill:#2f2d3c"/><path d="M-20-4.600C-15.500-14-9.500-18.700-1.500-18.200C8.200-18.600 16.300-12 15 1C10.500-7 4-10.500-3-10.500C-9-10.500-14.500-8.500-20-4.600Z" style="fill:#fff"/>' +
    '<circle cx="5.500" cy="-14.500" r="5.200" style="fill:#2f2d3c"/><circle cx="5.200" cy="-14.200" r="2.700" style="fill:#f58ea2"/><circle cx="-10" cy="-1.800" r="3" style="fill:#fff"/><circle cx="-10.800" cy="-2.400" r="1.800" style="fill:#1d1b26"/><circle cx="-26.500" cy="1.400" r="3" style="fill:#f58ea2"/><ellipse cx="-4" cy="5" rx="3.200" ry="2.300" style="fill:#f58ea2;fill-opacity:.65"/><path d="M-22.500 6.600Q-18 7.600-15 5.400" style="stroke:#4a4760;stroke-width:1.400;stroke-linecap:round"/></g>',
  // (straight up behind it, and over at the top)
  tail: '<path d="M4-5C22 0 39-7 46-24C52-39 48-56 46.500-68C45.500-78 50-86 58-90C50-100 30-101 21.500-89C13-77 19-61 21-48C22.500-37 18-28 5-27Z" style="fill:#2f2d3c"/><path d="M8-11C24-7 35-16 39-29C43-43 39.500-57 38.500-69C38-78 41.500-86 48-91C40-95 31-93 27-84.500C22.500-74.500 27-61 28.500-49C30-35 25-22 8-20Z" style="fill:#fff"/>',
};

/**
 * One of the two on the hill (RACCOON or SKUNK), standing at (x, y), `size` px for 100 of its
 * units: it rocks on its feet, while its tail sways behind it.
 */
const onHill = ({ body, tail, root }, x, y, size, secs, delay) => {
  const view = 'viewBox="-60 -110 120 116"';
  return el(
    'bc-flyer',
    {
      left: `${fx(x - size * 0.6)}px`,
      top: `${fx(y - size * 1.1)}px`,
      width: `${fx(size * 1.2)}px`,
      height: `${fx(size * 1.16)}px`,
      '--d': `${secs}s`,
      '--delay': `${-delay}s`,
    },
    `<svg class="bc-brush" ${view} style="transform-origin:${fx((root[0] + 60) / 1.2)}% ${fx((root[1] + 110) / 1.16)}%">${tail}</svg><svg ${view}>${body}</svg>`
  );
};
/** Where one of them has its string, standing at (x, y), `size` px for 100 of its units. */
const reelOf = ({ reel: [rx, ry] }, x, y, size) => [x + (size * rx) / 100, y + (size * ry) / 100];

// An opossum hanging head down by its tail, which is wound round a string at (0, 0): 34 across, 64 long.
const OPOSSUM =
  '<path d="M0 3C-4 1-4-5 0-5C4-5 5 0 1 3C-1.500 6 2 12 0 18" style="stroke:#f0a9a6;stroke-width:3;stroke-linecap:round"/>' +
  // its body and its feet, and its arms held out
  '<path d="M-6 20L-8 16.500M7 20L9.500 16.500" style="stroke:#f0a9a6;stroke-width:3;stroke-linecap:round"/><path d="M-8 24C-9 17-4 14 1 14C7 14 11 18 10.500 26C10 36 7 42 1 42C-6 42-7.500 34-8 24Z" style="fill:#c9c6d1"/><path d="M-8 24C-9 17-4 14 1 14C-2 22-3 33-1 42C-6 41-7.500 34-8 24Z" style="fill:#e6e4ec"/><path d="M-6 30L-13 36M8 30L15 35" style="stroke:#8e8a98;stroke-width:3.600;stroke-linecap:round"/><circle cx="-14" cy="37" r="2.200" style="fill:#f0a9a6"/><circle cx="16" cy="36" r="2.200" style="fill:#f0a9a6"/>' +
  // its face
  '<g transform="translate(1 48)"><path d="M-10-2C-10-9-5-12 0-12C5-12 10-9 10-2C9 3 4 6 1 13Q0 15-1 13C-4 6-9 3-10-2Z" style="fill:#fff"/><circle cx="-9" cy="-8" r="4" style="fill:#3f3b4c"/><circle cx="9" cy="-8" r="4" style="fill:#3f3b4c"/><circle cx="-4" cy="-2" r="1.900" style="fill:#1d1b26"/><circle cx="4" cy="-2" r="1.900" style="fill:#1d1b26"/><circle cx="-5.200" cy="2.400" r="1.800" style="fill:#f58ea2;fill-opacity:.6"/><circle cx="5.200" cy="2.400" r="1.800" style="fill:#f58ea2;fill-opacity:.6"/><circle cy="12.500" r="2.400" style="fill:#f58ea2"/></g>';
/** The opossum hanging from a string at (x, y), `size` px for 100 of its units, swinging. */
const hanging = (x, y, size) =>
  sprite('bc-hang', x - size * 0.24, y - size * 0.08, size * 0.48, size * 0.74, '-24 -8 48 74', OPOSSUM);

/** The middle of the curve that a string hangs in, from a kite at (x, y) down to (tx, ty). */
const sag = ([x, y], [tx, ty]) => [x * 0.42 + tx * 0.58, y + (ty - y) * 0.68];
/** That curve, as path data. */
const stringTo = (kite, end) =>
  `M${kite.map(fx).join(' ')}Q${sag(kite, end).map(fx).join(' ')} ${end.map(fx).join(' ')}`;
/** A place on it, `away` px or so from its lower end. */
const upString = (kite, end, away) => {
  const middle = sag(kite, end);
  const t = 1 - away / (2 * Math.hypot(end[0] - middle[0], end[1] - middle[1]));
  return [0, 1].map((i) => (1 - t) ** 2 * kite[i] + 2 * t * (1 - t) * middle[i] + t * t * end[i]);
};

// A hill far off, 124 wide, its foot 40 below (0, 0): two round trees and a cottage on it, pale with the distance.
const FAR_HILL =
  '<path d="M-62 40C-46 0-26-14-8-17C10-20 40-12 62 40Z" style="fill:#b2dfba"/><path d="M-62 40C-46 0-26-14-8-17C-22-6-30 14-30 40Z" style="fill:#7dbfa6;fill-opacity:.4"/>' +
  '<path d="M1-19.500H15V-11H1Z" style="fill:#f7f9ff"/><path d="M-2-19L4-26H13L18-19Z" style="fill:#e79a92"/><path d="M4-17h3v3.500h-3ZM9.500-17h3v3.500h-3Z" style="fill:#8fb0e6"/>' +
  '<path d="M-14-16V-24M-23-12V-18" style="stroke:#9a8f94;stroke-width:1.600"/><path d="M-20.500-27a6.500 6.500 0 1 1 13 0a6.500 6.500 0 1 1-13 0M-28-20.500a5 5 0 1 1 10 0a5 5 0 1 1-10 0" style="fill:#79bfa0"/><path d="M-13.500-31a3 3 0 1 1 6 0a3 3 0 1 1-6 0M-22.500-23.500a2.200 2.200 0 1 1 4.400 0a2.200 2.200 0 1 1-4.400 0" style="fill:#a5dab6"/>';

const KITES = {
  blue: '#3d6df2',
  sun: '#ffb020',
  red: '#f2605a',
  teal: '#22b8a6',
  white: '#ffffff',
  navy: '#27459f',
};

// What the hill is painted with: its grass, and the shade on the side away from the sun.
const grassPaint = () =>
  lin('bc-grass', [
    [0, '#cdeb8c'],
    [0.22, '#aadb76'],
    [0.75, '#6cb45f'],
  ]) +
  lin(
    'bc-grassy',
    [
      [0, '#2f8a5a', 0.42],
      [0.62, '#2f8a5a', 0],
    ],
    [0, 0.3, 1, 0]
  );
// What the sun and its beams are painted with.
const sunPaint = () =>
  rad('bc-sun', [
    [0, '#fffbe8'],
    [0.6, '#fff0b8'],
    [1, '#ffdf80'],
  ]) +
  rad('bc-beam', [
    [0.26, '#fff3c4', 0.95],
    [0.62, '#fff3c4', 0.4],
    [1, '#fff3c4', 0],
  ]);
/** The sun at (x, y), its beams reaching `S` px and turning slowly. (Its page needs sunPaint.) */
function sunAt(x, y, S) {
  let beams = '';
  for (let i = 0; i < 12; i++) {
    const [a, w] = [i * 30, i % 2 ? 4.5 : 7];
    beams += `M${go(0, 0, a - w, 26)
      .map(fx)
      .join(' ')}L${go(0, 0, a - w, 100)
      .map(fx)
      .join(' ')}L${go(0, 0, a + w, 100)
      .map(fx)
      .join(' ')}L${go(0, 0, a + w, 26)
      .map(fx)
      .join(' ')}Z`;
  }
  return (
    sprite(
      'bg-spin',
      x - S,
      y - S,
      S * 2,
      S * 2,
      '-100 -100 200 200',
      `<path d="${beams}" style="fill:url(#bc-beam)"/>`,
      { '--d': '110s' }
    ) +
    sprite(
      'bg-shape',
      x - S / 2,
      y - S / 2,
      S,
      S,
      '-50 -50 100 100',
      '<circle r="49" style="fill:#fff6d6;fill-opacity:.5"/><circle r="38" style="fill:#fff3c4;fill-opacity:.75"/><circle r="29" style="fill:url(#bc-sun)"/>'
    )
  );
}

/**
 * Daylight: a bright windy morning above the clouds: a raccoon and a skunk on
 * a hilltop, flying kites, an opossum hanging from a string by its tail, more
 * kites on strings from below, the sun, clouds going by.
 */
function daylight(r) {
  const { W, H, M, wide } = view();
  const sun = wide ? [W * 0.84, H * 0.2] : [W * 0.83, H * 0.13];
  layout.daylight = { sun };
  let h =
    defs(cloudPaint() + grassPaint() + sunPaint()) +
    el('bg-glow', {
      background: `radial-gradient(circle at ${fx(sun[0])}px ${fx(sun[1])}px, rgba(255, 246, 214, 0.95), rgba(255, 250, 234, 0.5) ${fx(M * 0.3)}px, rgba(255, 252, 244, 0) ${fx(M * 0.8)}px), linear-gradient(#8dbcff, #bcd7ff 30%, #e3eeff 58%, #fff6e8 72%)`,
    });
  h += sunAt(...sun, M * 0.24);
  // small clouds going by, far off: [x, y, length, how solid]
  const passing = wide
    ? [
        [0.16, 0.16, 0.34, 0.95],
        [0.5, 0.12, 0.24, 0.85],
        [0.69, 0.4, 0.28, 0.9],
        [0.33, 0.45, 0.2, 0.8],
      ]
    : [
        [0.22, 0.2, 0.44, 0.95],
        [0.7, 0.33, 0.36, 0.9],
        [0.12, 0.42, 0.36, 0.9],
      ];
  for (const [x, y, w, o] of passing) {
    const cw = M * w;
    h += sprite(
      'bg-float',
      W * x - cw * 0.6,
      H * y - cw * 0.4,
      cw * 1.2,
      cw * 0.5,
      `${fx(-cw * 0.6)} ${fx(-cw * 0.4)} ${fx(cw * 1.2)} ${fx(cw * 0.5)}`,
      `<g style="opacity:${o}">${puffy(r, cw, cw * 0.32, 'url(#bc-puff)')}</g>`,
      { '--dx': `${fx(-M * between(r, 0.12, 0.2))}px`, '--dy': '0px', ...timing(r, 24, 36) }
    );
  }
  // the clouds below: a bank standing still far off, and nearer ones in front of it
  // the hills standing out of them: [x, y of its foot, w, h], and the far one: [x, y, w]
  const hill = wide ? [0.6, 1.02, 0.95, 0.42] : [0.75, 0.79, 0.9, 0.37];
  // (clear of the clouds in front of it, which reach higher in a square window)
  const afar = wide ? [0.21, 0.67, 0.3] : [0.29, 0.775 - (0.193 * M) / H, 0.34];
  const sky = H * (wide ? 0.62 : 0.655); // where the clouds end and the sky begins
  h += strip(
    cloudRow(r, W, M, H * (wide ? 0.72 : 0.71), M * 0.2, 'url(#bc-puff3)', 0.8) +
      `<g transform="translate(${fx(W * afar[0])} ${fx(H * afar[1])}) scale(${fx((M * afar[2]) / 100)})">${FAR_HILL}</g>` +
      `<path d="M0 ${fx(H * (wide ? 0.8 : 0.775))}H${W}V${H}H0Z" style="fill:#d9e5fd"/>` +
      cloudRow(r, W, M, H * (wide ? 0.8 : 0.775), M * 0.24, 'url(#bc-puff2)', 0.9),
    sky - M * 0.2
  );
  // the near hill: the raccoon and the skunk stand a little either side of its top
  const [hx, hy, hw, hh] = [W * hill[0], H * hill[1], M * hill[2], M * hill[3]];
  /** A place on its ridge, `t` along it. */
  const ridge = (t) => [hx + (t - 0.5) * hw, hy - hh * domeAt(t) + M * 0.003];
  const size = M * (wide ? 0.13 : 0.134); // (theirs)
  const [left, right] = wide ? [ridge(0.385), ridge(0.545)] : [ridge(0.375), ridge(0.56)];
  // the kites' strings, down to the two reels or to somewhere below
  const { blue, sun: gold, red, teal, white } = KITES;
  const [first, second] = [reelOf(RACCOON, ...left, size), reelOf(SKUNK, ...right, size)];
  // (on a tablet the hill's higher up, so the kite over the skunk goes higher too, clear of its tail,
  // or where the sun would be in the way, over to the left, and further off)
  const above = H * 0.79 - M * 0.78;
  const over =
    above > H * 0.13 + M * 0.16
      ? [W * 0.9, Math.min(H * 0.385, above), 0.17, 0.66]
      : [W * 0.6, Math.max(M * 0.09, above), 0.13, 0.33]; // (its string goes off over the skunk there)
  // (in a window that's hardly wide, the two on the left are smaller, to keep apart, and so they are
  // in one that's hardly tall, where one flies over the other)
  const apart = wide ? Math.min(1, W / H / 1.45) : Math.max(0.6, Math.min(1, H / W / 1.9));
  // the kites: [x, y, size, tilt, sail, colours, where its string goes to: x, y]
  const kites = wide
    ? [
        [W * 0.12, H * 0.3, 0.25 * apart, -16, 'diamond', [blue, gold, red], ...first],
        [
          Math.min(W * 0.4, left[0] - size * (1.1 + apart)),
          H * 0.31,
          0.2 * apart,
          -13,
          'carp',
          [red, white, gold],
          ...second,
        ],
        [W * 0.93, H * 0.56, 0.19, -8, 'six', [teal, white, gold], W * 1.03, H * 0.9],
        [
          Math.max(W * 0.05, M * 0.11),
          H * 0.74,
          0.15,
          -12,
          'butterfly',
          [gold, red, blue],
          W * 0.12,
          H * 1.02,
        ],
        [W * 0.62, H * 0.17, 0.12, -10, 'delta', [blue, white, red], W * 0.86, H * 1.02],
        [W * 0.255, H * 0.53, 0.05, -10, 'diamond', [red, white, blue], W * 0.262, H * 0.64],
      ]
    : [
        [W * 0.17, H * 0.115, 0.25 * apart, -14, 'diamond', [blue, gold, red], ...first],
        [W * 0.14, H * 0.47, 0.2 * apart, -16, 'carp', [red, white, gold], ...second],
        [...over.slice(0, 3), -8, 'delta', [teal, gold, blue], W * 1.04, H * over[3]],
        [W * 0.12, H * 0.8, 0.15, -10, 'butterfly', [gold, red, blue], W * 0.2, H * 1.02],
        [W * 0.94, H * 0.87, 0.14, -8, 'six', [blue, white, gold], W * 1.04, H * 1.02],
      ];
  let lines = '';
  for (const [x, y, , , , , ...end] of kites) lines += stringTo([x, y], end);
  h += screen(
    `<g transform="translate(${fx(hx)} ${fx(hy)})">${hilltop(r, hw, hh, M * 0.032)}</g><path d="${lines}" style="fill:none;stroke:#4d68ad;stroke-opacity:.42;stroke-width:1"/>`
  );
  h += onHill(SKUNK, ...right, size, 3.3, 1.7) + onHill(RACCOON, ...left, size, 2.8, 0);
  // the opossum, a little way up the raccoon's string
  h += hanging(...upString(kites[0].slice(0, 2), first, size * (wide ? 0.72 : 1.12)), size * 0.92);
  for (const [i, [y, s]] of (wide
    ? [
        [1.02, 0.23],
        [1.1, 0.32],
      ]
    : [
        [0.885, 0.27],
        [0.995, 0.32],
      ]
  ).entries()) {
    h += band(
      'bg-shape bg-float',
      {
        '--dx': `${fx((i ? 1 : -1) * M * 0.05)}px`,
        '--dy': '0px',
        '--d': `${i ? 21 : 27}s`,
        '--delay': `${-i * 8}s`,
      },
      cloudRow(r, W, M, H * y, M * s, 'url(#bc-puff)'),
      H * y - M * 0.34
    );
  }
  for (const [x, y, s, tilt, kind, cols] of kites) {
    h += flying(x, y, M * s, tilt, kind, cols, -1, 'bc-kite', {
      '--dx': `${fx(M * between(r, -0.014, 0.004))}px`,
      '--dy': `${fx(M * between(r, -0.02, -0.012))}px`,
      '--d': `${fx(between(r, 2.6, 4))}s`,
      '--delay': `${fx(-r() * 6)}s`,
    });
  }
  return h;
}

// ---------------- the dragon kite of its win ----------------

// Its head, looking left, about (0, 0), some 150 across with its whiskers and its mane.
const DRAGON_HEAD =
  // the mane, the horns, a beard
  '<path d="M4-36C20-54 36-54 48-60C46-48 42-40 34-34C48-38 58-36 70-38C62-28 54-22 44-20C56-16 64-10 72-4C60-2 50-2 40-4C48 6 52 14 54 26C42 22 34 16 28 8C28 20 24 30 18 38C12 28 6 20 4 10Z" style="fill:#22b8a6"/><path d="M8-30C20-42 30-42 40-48C36-38 32-32 26-28C38-28 46-28 56-28C48-20 40-16 32-14C42-10 48-6 54-2C44 0 36-2 28-6C34 4 38 10 40 18C30 14 24 8 20 0L8 6Z" style="fill:#ffb020"/>' +
  '<path d="M-2-36C-6-52 2-64 16-72C14-64 14-60 16-56C20-60 26-62 32-62C24-54 14-46 10-34Z" style="fill:#fff0c2"/><path d="M-2-36C-6-52 2-64 16-72C8-60 4-50 4-35Z" style="fill:#f0c566"/><path d="M-26 34C-30 44-38 50-46 52C-40 44-40 40-40 32Z" style="fill:#ffb020"/>' +
  // the lower jaw and the tongue, then the snout and brow
  '<path d="M-52 24C-50 36-32 42-14 38C2 34 14 26 16 10L-10 12Z" style="fill:#c9413f"/><path d="M-50 15C-40 26-22 28-8 20L-4 8L-46 6Z" style="fill:#7a1f2b"/><path d="M-46 20C-38 28-24 28-14 22C-20 17-30 14-40 15Z" style="fill:#ff9f8a"/>' +
  '<path d="M-66-4C-67-16-56-24-44-20C-40-32-26-42-6-42C18-42 30-26 28-6C26 10 12 18-4 17C-12 16-16 11-24 11C-36 11-46 17-56 13C-62 10-66 4-66-4Z" style="fill:#f2605a"/><path d="M-66-4C-67-16-56-24-44-20C-40-32-26-42-6-42C4-42 12-39 18-34C4-34-14-34-24-24C-32-16-44-14-52-14C-60-14-64-10-66-4Z" style="fill:#ff8f80"/>' +
  '<path d="M-52 12.500L-49 21L-44 13ZM-38 12L-34.500 19.500L-31 11.300Z" style="fill:#fff"/><path d="M-57-9C-54-13-49-12-49-8C-51-6-55-6-57-9Z" style="fill:#7a1f2b"/><path d="M3 1C5-2 1-6-3-4C-8-1-6 7 1 7C9 7 12-3 7-9" style="fill:none;stroke:#ffd98a;stroke-width:3;stroke-linecap:round"/>' +
  // the eye, its brow and the whiskers
  '<circle cx="-16" cy="-19" r="10" style="fill:#fff"/><circle cx="-18.500" cy="-18" r="5.600" style="fill:#1c2333"/><circle cx="-20.500" cy="-20.500" r="1.900" style="fill:#fff"/><path d="M-32-28C-26-36-12-38-2-28C-10-31-22-32-32-28Z" style="fill:#ffb020"/>' +
  '<path d="M-58-15C-72-22-80-14-76-6C-73 0-66-3-69-8M-50-18C-58-32-74-34-82-28" style="fill:none;stroke:#ffd25e;stroke-width:3;stroke-linecap:round"/>';
/**
 * One of the painted discs a dragon kite is made of, about (0, 0), 48 across, on its cane with a
 * feather at each end; `turn`: how the cane lies (degrees).
 */
const dragonDisc = ([a, b, c], turn) =>
  `<g transform="rotate(${turn})"><path d="M-36 0H36" style="stroke:#b98645;stroke-width:2.400;stroke-linecap:round"/><path d="M-33 0C-37-6-44-8-51-7L-48-3L-53 0L-48 3L-51 7C-44 8-37 6-33 0ZM33 0C37-6 44-8 51-7L48-3L53 0L48 3L51 7C44 8 37 6 33 0Z" style="fill:${c === '#ffffff' ? b : c}"/></g>` +
  `<circle r="24" style="fill:${a}"/><circle r="17.500" style="fill:${b}"/><path d="${starRays(8, 16)}" style="fill:${a}"/><circle r="7" style="fill:${c}"/>` +
  `<path d="M17-17A24 24 0 1 1-17 17A30 30 0 0 0 17-17Z" style="fill:#0b1c4a;fill-opacity:.12"/><circle r="23" style="fill:none;stroke:#fff;stroke-opacity:.65;stroke-width:1.200;stroke-dasharray:3.400 3"/>`;

/**
 * A long dragon kite, its head at (0, 0) and the rest behind it, going the way
 * `a` (radians, 0 is right): `n` discs `q` px across, and ribbons at the end.
 * Every piece swings from side to side (`swing` px) a little later than the
 * one in front of it, so it winds like a snake.
 */
function dragonKite(q, n, a, swing) {
  const { blue, sun, red, teal, white } = KITES;
  const turn = fx((a * 180) / Math.PI + 90);
  const gap = q * 0.72; // from one disc to the next
  const beat = 0.75; // how long it takes to swing from one side to the other (s)
  const looks = [
    [red, white, sun],
    [sun, red, white],
    [teal, white, sun],
    [blue, sun, white],
  ];
  const k = q / 48;
  /**
   * A piece (`inner`) `i` discs back from the head, swinging; [l, u, w, h]: its drawing's box
   * (left, top, width, height).
   */
  const swinging = (i, [l, u, w, h], inner) =>
    sprite(
      'bc-swing',
      -i * gap * Math.cos(a) + l * k,
      -i * gap * Math.sin(a) + u * k,
      w * k,
      h * k,
      `${l} ${u} ${w} ${h}`,
      inner,
      {
        '--wx': `${fx(-Math.sin(a) * swing)}px`,
        '--wy': `${fx(Math.cos(a) * swing)}px`,
        '--d': `${beat}s`,
        '--delay': `${fx(-4 + i * 0.085)}s`,
      }
    );
  let body = '';
  // (from the tail to the head, so each lies on the one behind it)
  body += swinging(
    n + 0.9,
    [-70, -70, 140, 140],
    `<g transform="rotate(${turn})"><path d="M-8-30C-20 0 0 14-14 44M0-30C-6 4 12 20 2 58M8-30C20-4 8 18 22 42" style="fill:none;stroke-linecap:round;stroke-width:5;stroke:${sun}"/><path d="M0-30C-6 4 12 20 2 58" style="fill:none;stroke-linecap:round;stroke-width:5;stroke:${red}"/></g>`
  );
  for (let i = n; i > 0; i--) body += swinging(i, [-56, -56, 112, 112], dragonDisc(looks[i % 4], turn));
  const back = Math.cos(a) < 0; // (its head is drawn looking left)
  body += swinging(
    -0.35,
    [-100, -92, 190, 170],
    `<g transform="rotate(${fx((a * 180) / Math.PI + (back ? 180 : 0))}) scale(${back ? 1.15 : -1.15} 1.15)">${DRAGON_HEAD}</g>`
  );
  return body;
}

/** Win: a flock of kites goes up from below the clouds, tails streaming, a long dragon kite winds its way through them, and the sun flares. */
function daylightWin(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const [sx, sy] = layout.daylight.sun;
  const S = M * 0.95;
  let h = el('bc-flare bc-dayflare', {
    left: `${fx(sx - S / 2)}px`,
    top: `${fx(sy - S / 2)}px`,
    width: `${fx(S)}px`,
    height: `${fx(S)}px`,
  });
  const { blue, sun, red, teal, white } = KITES;
  const looks = [
    [blue, sun, red],
    [red, white, sun],
    [teal, sun, blue],
    [sun, red, blue],
    [blue, white, sun],
  ];
  const kinds = shuffled(r, ['diamond', 'delta', 'six', 'carp', 'butterfly', 'carp']);
  kinds.forEach((kind, i) => {
    const size = M * between(r, 0.14, 0.23);
    const x = W * ((i * 0.618 + 0.16 + r() * 0.08) % 1); // (spread about: no two in a row side by side)
    h += flying(x, H + size * 0.8, size, between(r, -16, 6), kind, looks[i % looks.length], -1, 'bc-launch', {
      '--dx': `${fx(-M * between(r, 0.08, 0.3))}px`,
      '--up': `${fx(-H * between(r, 1.15, 1.4) - size)}px`,
      '--d': `${fx(between(r, 2.5, 3.1))}s`,
      '--t': `${fx(0.02 + i * 0.16)}s`,
    });
  });
  const q = M * (wide ? 0.115 : 0.135);
  const n = wide ? 11 : 10;
  // (from the lower right to the upper left, on the wind)
  const [x0, y0, x1, y1] = wide
    ? [W * 1.08, H * 0.86, -W * 0.55, H * 0.1]
    : [W * 1.2, H * 0.92, -W * 0.35, -H * 0.12];
  h += el(
    'bc-soar',
    {
      left: `${fx(x0)}px`,
      top: `${fx(y0)}px`,
      '--dx': `${fx(x1 - x0)}px`,
      '--dy': `${fx(y1 - y0)}px`,
      '--d': '3.4s',
      '--t': '0.1s',
    },
    dragonKite(q, n, Math.atan2(y1 - y0, x1 - x0), M * (wide ? 0.1 : 0.13))
  );
  return h;
}

// ======================================================================
// Dusk
// ======================================================================
/** Firs standing at `spots` ([x, y] each), about s tall: three tiers of branches, one above the other, on a bit of trunk. All in one shape. */
const pines = (r, spots, s, colour) =>
  `<path d="${spots
    .map(([x, y]) => {
      // (one fir, t tall)
      const t = s * between(r, 0.65, 1.2);
      // (the right-hand side from the top down, then the left-hand one back up: [across, up], of its height)
      const edge = [
        [0.12, 0.6],
        [0.055, 0.625],
        [0.17, 0.33],
        [0.08, 0.36],
        [0.215, 0.07],
        [0.025, 0.1],
        [0.025, -0.02],
      ];
      const points = [[0, 1], ...edge, ...edge.map(([a, b]) => [-a, b]).reverse()];
      return `M${points.map(([a, b]) => `${fx(x + a * t)} ${fx(y - b * t)}`).join('L')}Z`;
    })
    .join('')}" style="fill:${colour}"/>`;
// A telescope pointing straight up, held at (0, 0).
const TELESCOPE = `<path d="M-6 -44H6V-2H-6Z" style="fill:#39425f"/><rect x="-8" y="-50" width="16" height="9" rx="2" style="fill:#2a3149"/><path d="M-6 -41H-2V-2H-6Z" style="fill:#5b678c"/>`;
// (the rest of it, inside the dome)
const TELESCOPE_FOOT =
  '<path d="M-6 -3H6V36H-6Z" style="fill:#2f3751"/><path d="M-6 -3H-2V36H-6Z" style="fill:#4b5577"/><path d="M-9 9H9V13H-9Z" style="fill:#232a40"/>';
// The slit in the observatory's dome.
const SLIT = 'M-32 -41A54 54 0 0 1 -6 -90A54 54 0 0 1 9 -90.4A62 62 0 0 0 -9 -41Z';
// An observatory standing on (0, 0), its dome 100 across: the dome open, the
// telescope looking out, light in the windows, and the keeper's house against
// its right-hand side.
const OBSERVATORY =
  `<path d="M44 1V-20H86V1Z" style="fill:#6f7b9e"/><path d="M41 -19L65 -34L90 -19Z" style="fill:#4a5474"/><path d="M60 -15h10v9h-10Z" style="fill:#ffdf9a"/>` +
  // (the light inside, seen through the slit in the dome, and the telescope's foot in there. The walls
  // and the dome come in front of that, and the rest of the telescope comes out of the slit)
  `<path d="${SLIT}" style="fill:#ffcf75"/><path d="M-32 -41A54 54 0 0 1 -6 -90L1 -90.8A60 60 0 0 0 -21 -41Z" style="fill:#fff0c4"/>` +
  `<g transform="translate(-17 -62) rotate(-32)">${TELESCOPE_FOOT}</g>` +
  `<path d="M-47 1V-34H47V1Z" style="fill:url(#bc-wall)"/><path d="M-54 -34H54V-41H-54Z" style="fill:#8f9bbd"/><path d="M-54 -34H54V-37H-54Z" style="fill:#5c6787"/>` +
  `<path d="M-50 -41A50 50 0 0 1 50 -41Z${SLIT}" style="fill:url(#bc-dome);fill-rule:evenodd"/><path d="${SLIT}" style="fill:none;stroke:#8c98ba;stroke-width:1.4"/>` +
  `<g transform="translate(-17 -62) rotate(-32)">${TELESCOPE}</g>` +
  `<path d="M16 -88A50 50 0 0 1 34 -41M30 -81A50 50 0 0 1 44 -41" style="fill:none;stroke:#7683a8;stroke-width:1.4"/>` +
  `<path d="M-8 1V-20A8 8 0 0 1 8 -20V1Z" style="fill:#ffd98a"/><path d="M0 1V-28" style="stroke:#6b5a4a;stroke-width:1.6"/>` +
  `<path d="M-35 -24h11v12h-11ZM24 -24h11v12h-11Z" style="fill:#ffdf9a"/>`;
/**
 * The houses of the village, each standing on (0, 0): how far it reaches to the `left` and the `right`, and
 * paths of its walls, their `side` that's in the shade, its roof (with the chimneys), and the rows of tiles on
 * that. panes: its windows ([left, top, width, height] each), door: the lit part of its door, and arches: a
 * church's tall windows.
 */
const HOUSES = {
  cottage: {
    left: 20,
    right: 20,
    walls: 'M-16 0V-15H16V0Z',
    side: 'M8 0V-15H16V0Z',
    roof: 'M8 -26V-35H12.6V-26ZM7 -34.6V-36.600H13.600V-34.600ZM-20 -13.500L-15 -28.500H15L20 -13.500Z',
    tiles: 'M-18.300 -18.500H18.300M-16.700 -23.300H16.700',
    panes: [
      [-12.5, -11, 7.4, 7],
      [5.6, -11, 7.4, 7],
    ],
    door: [-2.6, -9.6, 5.2, 9.6],
  },
  tall: {
    left: 15,
    right: 15,
    walls: 'M-12 0V-26L0 -38L12 -26V0Z',
    side: 'M5 0V-33L12 -26V0Z',
    roof: 'M6 -34V-44H10.400V-29.500ZM5 -43.600V-45.600H11.400V-43.600ZM-15.500 -22.500L0 -41.500L15.500 -22.500L13 -21.500L0 -36.500L-13 -21.500Z',
    tiles: '',
    panes: [
      [-8.4, -23, 6, 7],
      [2.4, -23, 6, 7],
      [-8.4, -11, 6, 7],
      [-2, -32, 4, 4.6],
    ],
    door: [2.6, -10, 5.4, 10],
  },
  long: {
    left: 30,
    right: 30,
    walls: 'M-27 0V-14H27V0Z',
    side: 'M15 0V-14H27V0Z',
    roof: 'M-21 -24V-33H-16.600V-24ZM17 -24V-33H21.400V-24ZM-22 -32.600V-34.600H-15.600V-32.600ZM16 -32.600V-34.600H22.400V-32.600ZM-31 -12.500L-26 -26.500H26L31 -12.500Z',
    tiles: 'M-29.300 -17.200H29.300M-27.700 -21.800H27.700',
    // (a window in the roof)
    dormer: 'M-5 -13V-24L0 -29L5 -24V-13Z',
    gable: 'M-7.500 -21.500L0 -30.500L7.500 -21.500L5.800 -20.600L0 -27.600L-5.800 -20.600Z',
    panes: [
      [-24, -10.6, 7, 6.6],
      [-13.6, -10.6, 7, 6.6],
      [6.6, -10.6, 7, 6.6],
      [17.6, -10.6, 7, 6.6],
      [-2.7, -21, 5.4, 5.6],
    ],
    door: [-3, -10.4, 6, 10.4],
  },
  ell: {
    left: 25,
    right: 25,
    walls: 'M-21 0V-15L-13 -26L-5 -15H22V0Z',
    side: 'M13 0V-15H22V0Z',
    roof: 'M11 -24V-33H15.400V-24ZM10 -32.600V-34.600H16.400V-32.600ZM-9 -13.500L-14 -27H21L25.500 -13.500Z',
    tiles: 'M-8 -18H24M-6 -22.600H22.400',
    dormer: 'M-21 -14V-17L-13 -27L-5 -17V-14Z',
    gable: 'M-24.500 -13.500L-13 -30L-1.500 -13.500L-4 -12.600L-13 -25.500L-22 -12.600Z',
    panes: [
      [-17, -11.6, 8, 7.2],
      [6, -10.8, 7, 6.6],
      [-15, -21, 4, 4.6],
    ],
    door: [-1.6, -10, 5.2, 10],
  },
  church: {
    left: 20,
    right: 29,
    walls: 'M-17 0V-35H-4V-16H26V0Z',
    side: 'M-7.500 0V-35H-4V0ZM18 0V-16H26V0Z',
    roof: 'M-5 -15L-3 -30H23L29 -15ZM-19.500 -34L-10.500 -62L-1.500 -34Z',
    tiles: 'M-4 -20H26.600M-4 -25H24.700M-16.800 -42H-4.200M-14.500 -49H-6.500',
    spire: 'M-10.500 -61V-69M-13 -66.300H-8',
    panes: [],
    arches: [
      [0.4, -13, 4.6, 9.4],
      [8.6, -13, 4.6, 9.4],
      [16.8, -13, 4.6, 9.4],
      [-12.6, -31, 4.2, 7],
    ],
    door: [-13.2, -10, 5.4, 10],
  },
};
// The colours of the row of houses beyond, and of those close by: wall, wall in the shade, roof, tiles, a dark window, frames.
const FAR_HOUSES = ['#2f3757', '#272e4a', '#1b2137', '#2c3555', '#1a2034', '#1a2034'];
const NEAR_HOUSES = ['#262d48', '#1e243b', '#101424', '#232a45', '#0f1322', '#101424'];
/** A window or a door, with a round top if it's one of a church's, as a path. */
const opening = ([x, y, w, h], arched) =>
  arched
    ? `M${x} ${y + h}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y + h}Z`
    : `M${x} ${y}h${w}v${h}h${-w}Z`;
/** One of the HOUSES by night, in these colours, with nobody at home. */
function darkHouse(name, [wall, side, roof, tiles, dark]) {
  const {
    walls,
    side: shaded,
    roof: top,
    tiles: rows,
    dormer,
    gable,
    spire,
    panes,
    arches = [],
    door,
  } = HOUSES[name];
  const openings = panes.map((p) => opening(p)).join('') + arches.map((p) => opening(p, true)).join('');
  return (
    `<path d="${walls}" style="fill:${wall}"/><path d="${shaded}" style="fill:${side}"/><path d="${top}" style="fill:${roof}"/>` +
    `<path d="${rows}" style="stroke:${tiles};stroke-width:1"/>` +
    (dormer ? `<path d="${dormer}" style="fill:${wall}"/><path d="${gable}" style="fill:${roof}"/>` : '') +
    (spire ? `<path d="${spire}" style="stroke:${roof};stroke-width:1.300"/>` : '') +
    `<path d="${openings}${opening(door, arches.length)}" style="fill:${dark}"/>`
  );
}
/** The lamps in that house: its windows that are lit (all but a few), the light over its door, and what falls on the ground before that. frame: the colour of the bars across the windows. */
function lampsIn(r, name, frame) {
  const { panes, arches = [], door } = HOUSES[name];
  const lit = pick(r, LAMPS);
  const on = panes.filter((_, i) => r() < 0.8 || !i);
  const bars = on.map(([x, y, w, h]) => `M${fx(x + w / 2)} ${y}v${h}M${x} ${fx(y + h * 0.48)}h${w}`).join('');
  const [dx, dy, dw] = door;
  return (
    `<ellipse cx="${fx(dx + dw / 2)}" cy="1.500" rx="15" ry="4.500" style="fill:url(#bc-lamplight)"/>` +
    `<path d="${on.map((p) => opening(p)).join('')}${arches.map((p) => opening(p, true)).join('')}" style="fill:${lit}"/>` +
    `<path d="M${fx(dx + 1)} ${fx(dy + 1.2)}h${fx(dw - 2)}v2.600h${fx(2 - dw)}Z" style="fill:${lit}"/>` +
    (bars && `<path d="${bars}" style="stroke:${frame};stroke-width:.9"/>`)
  );
}
/**
 * A row of houses along the window, from the left: { name, x, k: px a unit } each. names: which may be in it, by
 * turns (but only one church); size: how many px a unit is, [least, most]; gap: how much room is between two,
 * [least, most] px. taken: a stretch of the row that stays empty.
 */
function street(r, W, names, size, gap, taken = [0, 0]) {
  const out = [];
  let x = -between(r, 0, 20) * size[0];
  for (let i = 0; x < W; i++) {
    const next = names[i % names.length];
    const name = next === 'church' && out.some((o) => o.name === next) ? 'ell' : next;
    const k = between(r, ...size);
    const { left, right } = HOUSES[name];
    if (x < taken[1] && x + (left + right) * k > taken[0]) x = taken[1];
    out.push({ name, x: x + left * k, k });
    x += (left + right) * k + between(r, ...gap);
  }
  return out;
}
// What goes round in Dusk's sky, each in a 100-unit drawing about (0, 0).
const PLANETS = {
  gold: `<circle r="46" style="fill:url(#bc-gold)"/>`,
  banded: `<circle r="46" style="fill:#e9cfae"/><path d="M-43 -16H43A46 46 0 0 1 45.6 -5H-45.6A46 46 0 0 1 -43 -16ZM-44.7 11H44.7A46 46 0 0 1 40 23H-40A46 46 0 0 1 -44.7 11Z" style="fill:#c98f6b"/><path d="M-34 -31H34A46 46 0 0 1 38 -26H-38A46 46 0 0 1 -34 -31Z" style="fill:#d9ac86"/><ellipse cx="18" cy="17" rx="9" ry="4.6" style="fill:#b5583e"/><circle r="46" style="fill:url(#bc-dark)"/>`,
  ringed: `<path d="M-72 22A76 20 -17 0 1 72 -22" style="fill:none;stroke:#cdb98f;stroke-width:9;stroke-opacity:.75"/><circle r="32" style="fill:#ecd49a"/><path d="M-31 -8L30 -12V-4L-32 1Z" style="fill:#d8b878"/><circle r="32" style="fill:url(#bc-dark)"/><path d="M-72 22A76 20 -17 0 0 72 -22" style="fill:none;stroke:#e8d7ac;stroke-width:9"/>`,
  red: `<circle r="40" style="fill:#e58a68"/><path d="M-22 -33.4A40 40 0 0 1 22 -33.4Q0 -24 -22 -33.4Z" style="fill:#fbe9dd"/><path d="M-30 6Q-10 -6 8 6T36 4Q30 20 10 18T-30 6Z" style="fill:#c56a4c"/><circle r="40" style="fill:url(#bc-dark)"/>`,
  blue: `<circle r="44" style="fill:#8fb0ff"/><path d="M-41 -16Q0 -6 41 -16A44 44 0 0 1 42.7 -10.6Q0 -.6 -42.7 -10.6A44 44 0 0 1 -41 -16ZM-43.6 6Q0 16 43.6 6A44 44 0 0 1 42.5 11.4Q0 21.4 -42.5 11.4A44 44 0 0 1 -43.6 6Z" style="fill:#b9ceff"/><circle r="44" style="fill:url(#bc-dark)"/>`,
  // (its dark side is there too, faintly lit: no stars show through it)
  moon: `<circle r="47.5" style="fill:#333e63"/><path d="M14 -46A48 48 0 1 0 46 14A38 38 0 1 1 14 -46Z" style="fill:#fff3d6"/>`,
};
const LAMPS = ['#ffd27a', '#ffc35c', '#ffe3a6']; // lamplight, in windows
/** A lamp post standing on (0, 0), 30 tall, lit. */
const LAMP_POST =
  `<circle cy="-26" r="17" style="fill:url(#bc-lamplight)"/><path d="M0 0V-22" style="stroke:#1c2135;stroke-width:1.8;stroke-linecap:round"/>` +
  `<path d="M-3.4 -22H3.4L4.4 -29H-4.4Z" style="fill:#ffe0a0"/><path d="M-5.4 -28.6L0 -33L5.4 -28.6Z" style="fill:#1c2135"/>`;

// The paints of Dusk's drawings: the observatory's walls and dome, the bright
// planet, the dark side of the others, and lamplight.
const DUSK_PAINTS = defs(
  lin(
    'bc-wall',
    [
      [0, '#d5dbec'],
      [0.5, '#a7b0cc'],
      [1, '#737e9f'],
    ],
    [0, 0, 1, 0]
  ) +
    lin(
      'bc-dome',
      [
        [0, '#f4f6fc'],
        [0.45, '#c3cbe0'],
        [1, '#76819f'],
      ],
      [0, 0, 1, 0]
    ) +
    rad(
      'bc-gold',
      [
        [0, '#fffbe6'],
        [0.6, '#ffe9a8'],
        [1, '#ffcf5c'],
      ],
      0.4,
      0.38,
      0.6
    ) +
    lin(
      'bc-dark',
      [
        [0.35, '#1d2338', 0],
        [1, '#1d2338', 0.6],
      ],
      [0, 0, 1, 0.4]
    ) +
    rad('bc-lamplight', [
      [0, '#ffd98a', 0.6],
      [0.35, '#ffb95e', 0.24],
      [1, '#ffb95e', 0],
    ])
);

/**
 * Dusk: the sun just gone down behind the hills: planets and the moon going
 * round where it was, an observatory with its dome open, and a village with its
 * lamps lit.
 */
function dusk(r) {
  const { W, H, M, wide } = view();
  const hy = H * (wide ? 0.74 : 0.7); // where the sun went down
  const at = (y) => fx((hy / H) * 100 * y); // a height in the sky as a % of the window: 0 the top, 1 the horizon
  let h =
    DUSK_PAINTS +
    el('bg-glow', {
      background: `radial-gradient(ellipse ${wide ? 60 : 95}% 30% at 50% ${at(1)}%, rgba(255, 190, 110, 0.75), rgba(240, 150, 120, 0.35) 50%, transparent), linear-gradient(#27304d, #39456a 32%, #5a6090 ${at(0.72)}%, #8f7a96 ${at(0.9)}%, #d99a86 ${at(1)}%)`,
    });
  let sky = '';
  for (let i = 0; i < 90; i++) {
    const y = r() ** 1.5 * hy * 0.8;
    sky += `<circle cx="${fx(r() * W)}" cy="${fx(y)}" r="${fx(between(r, 0.5, 1.5))}" style="fill:#fff;fill-opacity:${fx(between(r, 0.25, 0.8) * (1 - y / hy))}"/>`;
  }
  // the orbits, all about where the sun went down: [radius (of the window's
  // height), what goes round it, its size, where it starts (degrees)]
  const orbits = wide
    ? [
        [0.3, 'gold', 0.034, 212],
        [0.47, 'red', 0.036, 318],
        [0.63, 'ringed', 0.085, 226],
        [0.8, 'moon', 0.09, 305],
        [0.98, 'banded', 0.075, 212],
      ]
    : [
        [0.21, 'gold', 0.055, 238],
        [0.32, 'red', 0.05, 312],
        [0.43, 'blue', 0.05, 222],
        [0.555, 'ringed', 0.14, 292],
        [0.66, 'moon', 0.13, 256],
      ];
  let tracks = '';
  for (const [k] of orbits) tracks += ring(W / 2, hy, H * k);
  h += strip(
    `${sky}<path d="${tracks}" style="fill:none;stroke:#fff;stroke-opacity:.2;stroke-width:1;stroke-dasharray:1.5 5;stroke-linecap:round"/>`,
    0,
    hy + M * 0.1
  );
  h += el('bg-shoot', {
    '--d': '17s',
    '--delay': '-6s',
    background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.6))',
  });
  orbits.forEach(([k, what, s, a], i) => {
    const S = M * s;
    h += el(
      'bg-moon bc-planet',
      {
        left: `${fx(W / 2 - S / 2)}px`,
        top: `${fx(hy - S / 2)}px`,
        width: `${fx(S)}px`,
        height: `${fx(S)}px`,
        '--a': deg(a),
        '--R': `${fx(H * k)}px`,
        '--d': `${170 + i * 80}s`,
      },
      `<svg viewBox="-50 -50 100 100" style="transform:rotate(${-a}deg)">${PLANETS[what]}</svg>`
    );
  });
  h += '<div class="bg-full bc-heavens"></div>'; // (the win's meteors go here: behind the hills)
  // hills behind hills: the tops of a row of them, as points across the screen: about `base` (px
  // down), `amp` (of M) high, in `n` steps; ph: where in a wave they start
  const line = (base, amp, n, ph) =>
    Array.from({ length: n + 1 }, (_, i) => [
      (W * i) / n,
      base + M * amp * Math.sin(i * 1.7 + ph) + M * between(r, -0.012, 0.012),
    ]);
  let hills =
    land(line(hy - M * 0.02, 0.05, 8, 0.4), W, H, '#8a7393') +
    land(line(hy + M * 0.06, 0.045, 7, 2.1), W, H, '#6a6488') +
    land(line(hy + M * 0.17, 0.04, 9, 1.1), W, H, '#4f5577');
  const wood = [];
  for (let x = 0; x < W; x += M * 0.035)
    if (r() < 0.6) wood.push([x + between(r, -4, 4), hy + M * (0.2 + 0.03 * Math.sin(x / (M * 0.14)))]);
  hills += pines(r, wood, M * 0.07, '#454b6b');
  // the observatory on its hill, level at the top
  const ox = W * (wide ? 0.545 : 0.27);
  const oy = H * (wide ? 0.6 : 0.605);
  const k = (M * 0.23) / 100;
  const hill = wide
    ? [
        [0, H * 0.86],
        [ox - M * 0.62, H * 0.82],
        [ox - M * 0.34, oy + M * 0.1],
        [ox - M * 0.2, oy + M * 0.012],
      ]
    : [
        [0, oy + M * 0.05],
        [ox - M * 0.18, oy + M * 0.02],
      ];
  hill.push(
    [ox - M * 0.1, oy - M * 0.004],
    [ox + M * 0.1, oy - M * 0.004],
    [ox + M * 0.24, oy],
    [ox + M * 0.36, oy + M * 0.11],
    [ox + M * 0.52, oy + M * 0.24],
    [ox + M * 0.8, oy + M * 0.38],
    [Math.max(W, ox + M), oy + M * (wide ? 0.44 : 0.42)]
  );
  let near = land(hill, W, H, '#363d58');
  // (the path up to the door, from the village)
  const foot = wide ? H * 0.9 : H * 0.87;
  const bend = (foot - oy) * 0.5;
  // its edges, from the door down: two bends one after the other. [how far to the right of the door (of M), how far down (of `bend`)]
  const edges = [
    [
      [-0.0138, 0],
      [-0.05, 0.45],
      [0.05, 0.85],
      [0.15, 1.25],
      [0.03, 2],
    ],
    [
      [0.0138, 0],
      [0, 0.25],
      [0.085, 0.8],
      [0.17, 1.35],
      [0.13, 2],
    ],
  ];
  const [a, b] = edges.map((edge) => edge.map(([x, y]) => `${fx(ox + M * x)} ${fx(oy + 1 + bend * y)}`));
  near += `<path d="M${a[0]}Q${a[1]} ${a[2]}Q${a[3]} ${a[4]}L${b[4]}Q${b[3]} ${b[2]}Q${b[1]} ${b[0]}Z" style="fill:#465071"/>`;
  // lamps beside the path, on one side and then the other: how far down it each stands (of `bend`)
  for (const [i, down] of [0.26, 0.48, 0.7, 0.92, 1.14, ...(wide ? [] : [1.42, 1.74])].entries()) {
    const edge = edges[i % 2];
    const bends = down > edge[2][1] ? edge.slice(2) : edge.slice(0, 3);
    /** Where that bend is, u of its way along (0 to 1): across (n: 0) or down (n: 1). */
    const at = (u, n) => bends[0][n] * (1 - u) ** 2 + 2 * bends[1][n] * u * (1 - u) + bends[2][n] * u * u;
    // (how far along it is that far down: found by halving what's left, as it goes down all the way)
    let [from, to] = [0, 1];
    for (let n = 0; n < 12; n++) {
      const u = (from + to) / 2;
      if (at(u, 1) < down) from = u;
      else to = u;
    }
    const size = 0.028 + 0.018 * down;
    near += put(
      LAMP_POST,
      ox + M * (at(from, 0) + (i % 2 ? 1 : -1) * size * 0.28),
      oy + bend * down,
      (M * size) / 30
    );
  }
  near += pines(
    r,
    // (three on each side of the observatory, each standing on the slope)
    [-0.24, -0.2, -0.155, 0.27, 0.31, 0.35].map((d) => [
      ox + M * d,
      oy + M * (d < 0 ? 0.034 + (-d - 0.15) * (wide ? 0.5 : 0.28) : 0.075 + (d - 0.27) * 1.05),
    ]),
    M * 0.11,
    '#2a3048'
  );
  near += put(OBSERVATORY, ox, oy, k);
  // the village below: a row of houses beyond, with its church, and one close by, low enough not to hide their windows
  const row = Math.min(H * 0.885, H * 0.965 - M * 0.12);
  near += land(line(row - M * 0.012, 0.012, 6, 3), W, H, '#2f3650');
  const lane = [ox + M * 0.02, ox + M * 0.14]; // (where the path comes down)
  const beyond = street(r, W, ['long', 'church', 'cottage', 'tall', 'ell', 'cottage', 'long', 'tall'], [M * 0.0019, M * 0.0022], [M * 0.012, M * 0.045], lane); // prettier-ignore
  near += pines(
    r,
    beyond.map(({ name, x, k }) => [x + (HOUSES[name].right + 6) * k, row + M * 0.004]).filter(([x]) => x < lane[0] - M * 0.02 || x > lane[1] + M * 0.02), // prettier-ignore
    M * 0.075,
    '#262d47'
  );
  for (const { name, x, k } of beyond)
    near += put(
      darkHouse(name, FAR_HOUSES) + lampsIn(r, name, FAR_HOUSES[5]),
      x,
      row + M * between(r, 0.004, 0.014),
      k
    );
  near += land(line(H * 0.93, 0.012, 7, 0.2), W, H, '#232941');
  // the close houses' lamps go on and off, a third of them at a time; one third stay lit
  const lamps = ['', '', ''];
  const close = street(r, W, ['cottage', 'ell', 'long'], [M * 0.0028, M * 0.0032], [M * 0.03, M * 0.075]);
  layout.dusk = { hy, lamps: '', from: H * 0.965 - M * 0.11 };
  close.forEach(({ name, x, k }, i) => {
    // (one house, and its lamps)
    const y = H * 0.965 + M * between(r, -0.01, 0.015);
    near += put(darkHouse(name, NEAR_HOUSES), x, y, k);
    const lit = put(lampsIn(r, name, NEAR_HOUSES[5]), x, y, k);
    lamps[i % 3] += lit;
    layout.dusk.lamps += lit;
  });
  near += lamps[0] + land(line(H * 0.99, 0.012, 8, 1.4), W, H, '#191d30');
  h += stays(strip(hills + near, Math.min(oy - M * 0.24, hy - M * 0.12)));
  for (const [i, l] of lamps.slice(1).entries())
    h += band(
      'bg-pulse bc-lamps',
      { '--o': 1, '--rs': 1, '--d': `${i ? 19 : 14}s`, '--delay': `${-i * 6 - 4}s` },
      l,
      layout.dusk.from
    );
  // the light inside the dome, brightening and dimming as the keeper moves about
  const g = M * 0.2;
  h += el('bg-pulse bc-domelight', {
    left: `${fx(ox - k * 14 - g / 2)}px`,
    top: `${fx(oy - k * 66 - g / 2)}px`,
    width: `${fx(g)}px`,
    height: `${fx(g)}px`,
    '--o': 0.9,
    '--rs': 0.6,
    '--d': '6s',
  });
  return h;
}

/**
 * Win: a meteor shower, streaking out of one point high in the sky and down
 * behind the hills, while the planets race and every lamp in the village comes on.
 */
function duskWin(r, W, H) {
  const M = Math.min(W, H);
  const { hy, lamps, from } = layout.dusk;
  const G = Math.max(W * 0.9, M * 1.3);
  let sky = el('bc-flare bc-afterglow', {
    left: `${fx(W * 0.5 - G / 2)}px`,
    top: `${fx(hy - G * 0.32)}px`,
    width: `${fx(G)}px`,
    height: `${fx(G * 0.5)}px`,
  });
  const n = 26;
  for (let i = 0; i < n; i++) {
    const L = M * between(r, 0.3, 0.6);
    sky += el('bc-meteor', {
      left: `${fx(W * 0.55)}px`,
      top: `${fx(H * 0.1)}px`,
      width: `${fx(L)}px`,
      '--a': deg(((i * 137.5) % 200) - 10 + between(r, -8, 8)), // (out to the sides and down)
      '--from': `${fx(M * between(r, 0.05, 0.25))}px`,
      '--to': `${fx(Math.max(W, H) * between(r, 0.5, 0.8))}px`,
      '--d': `${fx(between(r, 0.7, 1.1))}s`,
      '--t': `${fx(0.05 + (i / n) * 2.7)}s`,
    });
  }
  return [sky, band('bc-lampson', {}, lamps, from)];
}

// ======================================================================
// Sage
// ======================================================================
/** The corners of a six-sided cell round (cx, cy), s from its middle to a corner (one corner at the top). */
const hexagon = (cx, cy, s) => Array.from({ length: 6 }, (_, k) => go(cx, cy, k * 60, s));
// The paints of a comb: its wax walls, light and dark honey, a cell closed with
// wax, and an empty one.
const COMB_PAINTS = defs(
  lin('bc-wax', [
    [0, '#e9bd6a'],
    [1, '#a87327'],
  ]) +
    lin('bc-honey', [
      [0, '#b9701a'],
      [0.55, '#eba236'],
      [1, '#ffd06a'],
    ]) +
    lin('bc-deep', [
      [0, '#8a4c10'],
      [0.6, '#c57a1f'],
      [1, '#e9a23b'],
    ]) +
    lin('bc-cap', [
      [0, '#e6c07d'],
      [1, '#c89850'],
    ]) +
    lin('bc-empty', [
      [0, '#4b2f12'],
      [1, '#7d5321'],
    ])
);
/** Calls each(x, y) for every cell of a honeycomb over 0..W, y0..y1: cells s from middle to corner. */
function eachCell(W, y0, y1, s, each) {
  const dx = s * Math.sqrt(3);
  for (let j = 0, y = y0; y < y1 + s; j++, y += s * 1.5)
    for (let x = j % 2 ? dx / 2 : 0; x < W + dx; x += dx) each(x, y);
}
/**
 * A piece of honeycomb: every cell (cs from its middle to a corner) where
 * depth(x, y) is above 0. Near the edge many are empty; deeper in they're full
 * of honey, or closed with wax. Cells of light honey are added to `full`.
 */
function comb(r, W, y0, y1, cs, depth, full = []) {
  let wax = '';
  let cells = '';
  let shine = '';
  let lids = '';
  eachCell(W, y0, y1, cs, (x, y) => {
    const d = depth(x, y);
    if (d <= 0) return;
    wax += poly(hexagon(x, y, cs * 1.09), 'fill:url(#bc-wax)');
    const roll = r();
    let kind = 'deep';
    if (d < 0.35) kind = roll < 0.55 ? 'empty' : 'honey';
    else if (roll < 0.16) kind = 'cap';
    else if (roll < 0.24) kind = 'empty';
    else if (roll < 0.62) kind = 'honey';
    cells += poly(hexagon(x, y, cs * 0.86), `fill:url(#bc-${kind})`);
    if (kind === 'honey') full.push([x, y]);
    if (kind === 'honey' || kind === 'deep')
      shine += `M${fx(x - cs * 0.52)} ${fx(y + cs * 0.12)}V${fx(y - cs * 0.3)}L${fx(x - cs * 0.12)} ${fx(y - cs * 0.55)}`;
    if (kind === 'cap')
      lids += `M${fx(x - cs * 0.4)} ${fx(y - cs * 0.1)}q${fx(cs * 0.4)} ${fx(-cs * 0.34)} ${fx(cs * 0.8)} 0`;
  });
  const stroke = `fill:none;stroke:#fff6d2;stroke-width:${fx(cs * 0.11)};stroke-linecap:round;stroke-linejoin:round`;
  return `${wax}${cells}<path d="${shine}" style="${stroke};stroke-opacity:.8"/><path d="${lids}" style="${stroke};stroke-opacity:.55"/>`;
}
// A drop of honey, in a 20 x 32 box about (0, 0): its darker side, and a shine.
const HONEY_DROP =
  '<path d="M0 -19C2 -10 9 -4 9 3A9 9 0 0 1 -9 3C-9 -4 -2 -10 0 -19Z" style="fill:#f3b144"/><path d="M0 -19C2 -10 9 -4 9 3A9 9 0 0 1 -1 11.9C6 8 6.5 0 3.5 -6C1.6 -10 .4 -14 0 -19Z" style="fill:#d98a1f"/><path d="M-5.4 2.4A5.4 5.4 0 0 0 -1.4 8" style="fill:none;stroke:#fff3cf;stroke-width:2;stroke-linecap:round"/>';
/**
 * A long soft sage leaf growing up from (0, 0), L long, in three colours: its light half, its dark
 * half, its veins.
 */
function sageLeaf(L, [light, dark, vein]) {
  let veins = `M0 0V${fx(-L * 0.93)}`;
  for (const t of [0.2, 0.36, 0.52, 0.68])
    veins += `M${fx(-L * 0.09)} ${fx(-L * (t + 0.08))}L0 ${fx(-L * t)}L${fx(L * 0.09)} ${fx(-L * (t + 0.08))}`;
  return (
    `<path d="M0 0C${fx(-L * 0.2)} ${fx(-L * 0.2)} ${fx(-L * 0.17)} ${fx(-L * 0.72)} 0 ${fx(-L)}Z" style="fill:${light}"/>` +
    `<path d="M0 0C${fx(L * 0.2)} ${fx(-L * 0.2)} ${fx(L * 0.17)} ${fx(-L * 0.72)} 0 ${fx(-L)}Z" style="fill:${dark}"/>` +
    `<path d="${veins}" style="fill:none;stroke:${vein};stroke-width:${fx(Math.max(0.6, L * 0.016))};stroke-linecap:round"/>`
  );
}
const SAGE_LEAVES = [
  ['#a9c9ae', '#86ab8f', '#d3e6d3'],
  ['#98bca1', '#769c82', '#c4dcc7'],
  ['#b8d4b8', '#93b699', '#dcecd9'],
];
/**
 * A sprig of sage in flower growing up from (0, 0), S tall and bending to one
 * side: leaves in pairs, then rings of violet flowers to the tip.
 */
function sageSprig(r, S, bend) {
  const at = (t) => [S * bend * t * t, -S * t]; // the stem, `t` of the way up
  const [mx, my] = at(0.55);
  const [tx, ty] = at(1);
  let h = `<path d="M0 0Q${fx(mx * 0.7)} ${fx(my)} ${fx(tx)} ${fx(ty)}" style="fill:none;stroke:#6d8f74;stroke-width:${fx(S * 0.016)};stroke-linecap:round"/>`;
  for (let i = 0; i < 5; i++) {
    const [x, y] = at(0.04 + i * 0.115);
    for (const side of [-1, 1])
      h += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(side * (62 - i * 6 + between(r, -8, 8)))})">${sageLeaf(S * (0.34 - i * 0.04), pick(r, SAGE_LEAVES))}</g>`;
  }
  for (let i = 0; i < 9; i++) {
    const [x, y] = at(0.56 + i * 0.05);
    const s = S * 0.052 * (1 - i * 0.07);
    h += `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(s * 0.8)}" ry="${fx(s * 0.5)}" style="fill:#5d5a8c"/>`;
    for (const a of [-64, 64, -30, 30])
      h += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(a + between(r, -8, 8))}) scale(${fx(s / 10)})"><path d="M-2 0C-5 -8 -6 -15 0 -19C6 -15 5 -8 2 0Z" style="fill:${pick(r, ['#a79cf5', '#8f86e6', '#bdb2ff'])}"/><path d="M-3 -14Q0 -9 3 -14L6 -17Q0 -24 -6 -17Z" style="fill:#d9d2ff"/></g>`;
  }
  return h;
}
// A honeybee flying to the right, in a 40 x 30 box about (0, 0).
const BEE =
  `<ellipse cx="-3" cy="-9" rx="5.4" ry="10" transform="rotate(-24 -3 -9)" style="fill:#f4fbff;fill-opacity:.75"/><ellipse cx="4" cy="-9" rx="5" ry="9.4" transform="rotate(16 4 -9)" style="fill:#fff;fill-opacity:.85"/>` +
  `<ellipse cx="-3" cy="2" rx="13" ry="8" style="fill:#f7b733"/><path d="M-9 -5.1Q-6.4 2 -9 9.1A13 8 0 0 1 -12.6 7.4Q-15 2 -12.6 -3.4A13 8 0 0 1 -9 -5.1ZM-1.4 -5.94Q1.4 2 -1.4 9.94A13 8 0 0 1 -5.2 9.88Q-2.8 2 -5.2 -5.88A13 8 0 0 1 -1.4 -5.94Z" style="fill:#3a2413"/>` +
  `<circle cx="10" cy="1" r="6.4" style="fill:#5a3a1c"/><circle cx="12.4" cy="-.4" r="1.7" style="fill:#120a04"/><circle cx="13" cy="-1" r=".6" style="fill:#fff"/><path d="M12 -4.6Q14 -9 17.4 -9.4M9.6 -5Q10.4 -9.4 13.4 -11" style="fill:none;stroke:#3a2413;stroke-width:1.1;stroke-linecap:round"/><path d="M-15.8 .8L-19.8 2.6L-15.8 3.6Z" style="fill:#3a2413"/>`;
/** A bee S across at (x, y): `cls` and `vars` say where it flies, and it bobs as it goes. */
const bee = (cls, x, y, S, vars) =>
  el(
    cls,
    {
      left: `${fx(x - S / 2)}px`,
      top: `${fx(y - S * 0.4)}px`,
      width: `${fx(S)}px`,
      height: `${fx(S * 0.75)}px`,
      ...vars,
    },
    `<div class="bc-buzz"><svg viewBox="-20 -18 40 30"><g transform="rotate(-8)">${BEE}</g></svg></div>`
  );

/**
 * Sage: a honeycomb full of honey along the bottom and in a corner, sage in
 * flower beside it, and bees going back and forth between the two.
 */
function sage(r) {
  const { W, H, M, wide } = view();
  const cs = M * (wide ? 0.05 : 0.062);
  let h =
    COMB_PAINTS +
    el('bg-glow', {
      background:
        'radial-gradient(circle at 50% 108%, rgba(246, 194, 107, 0.42), transparent 58%), linear-gradient(#36483f, #44594e 55%, #4d6353)',
    });
  /** Is this cell's middle in the window? (A glow that nobody can see makes every frame of a swipe or a win more work.) */
  const seen = ([x, y]) => x < W && y < H;
  // the faint comb behind everything, a few of its cells glowing in turn
  const s = M * 0.075;
  let faint = '';
  const spots = [];
  // (one cell: the three of its sides that no other cell draws, and is it one of those that glow?)
  eachCell(W, 0, H, s, (x, y) => {
    faint += `M${hexagon(x, y, s)
      .slice(0, 4)
      .map(([px, py]) => `${fx(px)} ${fx(py)}`)
      .join('L')}`;
    if (r() < 0.12 && seen([x, y])) spots.push([x, y]);
  });
  h += screen(`<path d="${faint}" style="fill:none;stroke:#dff0e4;stroke-opacity:.1;stroke-width:1.2"/>`);
  // a cell lit up: honey-coloured light in the shape of it, which swells to the opacity `o` and
  // fades again, once in `min` to `max` seconds
  const lit = ([x, y], size, o, colour, min, max) =>
    sprite(
      'bg-pulse',
      x - size,
      y - size,
      size * 2,
      size * 2,
      '-1 -1 2 2',
      poly(hexagon(0, 0, 0.93), `fill:${colour}`),
      {
        '--o': o,
        '--rs': fx(r()),
        ...timing(r, min, max),
      }
    );
  for (let i = 0; i < 9 && spots.length; i++)
    h += lit(spots.splice(Math.floor(r() * spots.length), 1)[0], s, 0.2, '#f6c26b', 6, 11);
  h += '<div class="bg-full bc-behindcomb"></div>'; // (the win lights that faint comb here)
  // the comb: along the bottom, climbing the left side, and a piece in the top right corner
  /** How far down its upper edge is at x (px): it waves a little, and goes up at the left. */
  const top = (x) =>
    H * (wide ? 0.86 : 0.845) +
    M * (0.05 * Math.sin((x / M) * 5.2 + 0.6) + 0.03 * Math.sin((x / M) * 11 + 2)) -
    M * (wide ? 0.42 : 0.3) * Math.exp(-x / (M * (wide ? 0.3 : 0.16)));
  const full = [];
  const y0 = Math.max(0, H * 0.84 - M * 0.5);
  h += stays(
    strip(
      comb(r, W, y0, H, cs, (x, y) => (y - top(x)) / (M * 0.2), full),
      y0
    )
  );
  const honey = [...full]; // (for the win)
  const glowing = full.filter(seen);
  for (let i = 0; i < 6 && glowing.length; i++)
    h += lit(glowing.splice(Math.floor(r() * glowing.length), 1)[0], cs * 0.92, 0.75, '#fff0b0', 5, 9);
  const [cw, ch] = [M * 0.62, M * 0.5];
  // how deep a place is inside the corner piece: 0 its edge, more further in
  const hang = (x, y) =>
    (M * 0.34 - Math.hypot((x - W * (wide ? 1 : 1.02)) * 0.8, y * 1.05) + M * 0.03 * Math.sin(x * 0.07)) /
    (M * 0.16);
  const corner = [];
  h += stays(
    `<svg style="position:absolute;right:0;top:0;width:${fx(cw)}px;height:${fx(ch)}px" viewBox="${fx(W - cw)} 0 ${fx(cw)} ${fx(ch)}">${comb(r, W, 0, M * 0.45, cs, hang, corner)}</svg>`
  );
  h += '<div class="bg-full bc-oncomb"></div>'; // (and the honey in the comb here, behind the flowers)
  layout.sage = { s, cs, honey: [...honey, ...corner].map((at) => at.map(fx)) };
  // honey gathering at the foot of that piece's lowest cell of light honey, and falling
  const [dx, dy] = corner
    .filter(([x]) => x < W - cs)
    .reduce((low, at) => (at[1] > low[1] ? at : low), [W - cs, 0]);
  const drop = M * 0.03;
  h += sprite('bc-drip', dx - drop / 2, dy + cs * 0.98, drop, drop * 1.6, '-10 -20 20 32', HONEY_DROP, {
    '--fall': `${fx(H * 0.62)}px`,
  });
  // sage in flower: [x, y, size, lean, bend], the tallest one first. That one ends below the piece of
  // comb over it, and the others stay shorter than it is
  const under = (x) =>
    Math.sqrt(Math.max(0, (M * 0.37) ** 2 - ((x - W * (wide ? 1 : 1.02)) * 0.8) ** 2)) / 1.05 + cs;
  const [sx, tallest] = wide ? [W * 0.95 - M * 0.17, M * 0.7] : [W * 0.93 - M * 0.16, M * 0.98];
  const tall = Math.min(tallest, H * 1.01 - under(sx) - M * 0.05);
  const sprigs = wide
    ? [
        [0.95, 1.02, 0.7, -9, -0.1],
        [0.88, 1.03, 0.52, -24, -0.06],
        [1, 1, 0.5, 6, 0.04],
        [0.2, 1.03, 0.46, 12, 0.08],
      ]
    : [
        [0.93, 1.01, 0.98, -5, -0.08],
        [0.72, 1.03, 0.56, -20, -0.05],
        [1.03, 0.99, 0.72, 3, 0.03],
        [0.16, 1.03, 0.5, 12, 0.08],
      ];
  for (const [x, y, k, a, b] of sprigs) {
    const S = Math.min(M * k, k * M === tallest ? tall : tall * 0.76);
    const lean = ((a + b * 60) * Math.PI) / 180;
    h += rocker(
      W * x,
      H * y,
      // (how far it reaches each way: its leaves, and its flowers when it leans)
      [
        S * (a < 0 ? 0.24 + Math.sin(-lean) : 0.4),
        S * 1.03,
        S * (a > 0 ? 0.24 + Math.sin(lean) : 0.4),
        S * 0.08,
      ],
      `<g transform="rotate(${a})">${sageSprig(r, S, b)}</g>`,
      {
        turn: 1.6,
        secs: between(r, 5, 8),
        delay: r() * 8,
      }
    );
  }
  // the bees: [from x, y, to x, y, size]
  const trips = wide
    ? [
        [0.76, 0.86, 0.93, 0.42, 0.075],
        [0.1, 0.62, 0.21, 0.62, 0.065],
        [0.78, 0.2, 0.97, 0.36, 0.055],
        [0.58, 0.36, 0.7, 0.8, 0.05],
      ]
    : [
        [0.3, 0.8, 0.8, 0.56, 0.105],
        [0.18, 0.62, 0.4, 0.545, 0.08],
        [0.2, 0.09, 0.72, 0.13, 0.095],
        [0.62, 0.9, 0.9, 0.67, 0.075],
      ];
  for (const [x, y, x1, y1, k] of trips)
    h += bee('bc-bee', W * x, H * y, M * k, {
      '--dx': `${fx(W * (x1 - x))}px`,
      '--dy': `${fx(H * (y1 - y))}px`,
      ...timing(r, 13, 19),
    });
  return h;
}

/** Win: the whole comb fills with light from the bottom up, its honey shines, and a swarm goes over. */
function sageWin(r, W, H) {
  const M = Math.min(W, H);
  const { s, cs, honey } = layout.sage;
  const cells = [];
  eachCell(W, 0, H, s, (x, y) =>
    cells.push([
      hexagon(x, y, s * 0.92),
      1 - y / H + 0.08 * Math.sin(x / s),
      pick(r, ['#ffd67c', '#f9bf5a', '#f4b047']),
    ])
  );
  const shining = honey.map(([x, y]) => [hexagon(x, y, cs * 0.86), 1 - y / H, '#fff0b0']);
  let swarm = '';
  for (let i = 0; i < 12; i++) {
    const S = M * between(r, 0.07, 0.13);
    swarm += bee('bc-swarm', -S, H * between(r, 0.25, 0.95), S, {
      '--dx': `${fx(W + S * 3)}px`,
      '--dy': `${fx(-H * between(r, 0.1, 0.35))}px`,
      '--d': `${fx(between(r, 1.4, 2.1))}s`,
      '--t': `${fx(0.2 + i * 0.15)}s`,
    });
  }
  return [
    litShapes(cells, W, H, { secs: 2.1, o: 0.6, dur: 1.2 }),
    litShapes(shining, W, H, { secs: 2.1, o: 0.75, dur: 1.2 }),
    swarm,
  ];
}

// ======================================================================
// Clay
// ======================================================================
const UNDER = '#2b1512'; // the shadow side of the clay
const CLAY = {
  terra: '#c8694c',
  coral: '#ff9d82',
  cream: '#f6dcc3',
  mint: '#8fd3c7',
  rose: '#d98a94',
  brown: '#7c5148',
  sand: '#e3a873',
  teal: '#4f9c92',
  leaf: '#6fb39f',
};
/**
 * A piece of modelling clay in the shape `d`: a soft shadow under it, light
 * along its upper left and shade along its lower right. t: how thick it looks.
 */
const lump = (d, colour, t = 3) =>
  `<path d="${d}" transform="translate(${fx(t * 0.7)} ${fx(t * 1.1)})" style="fill:${UNDER};fill-opacity:.32"/>` +
  `<path d="${d}" style="fill:${colour};stroke:${mix(colour, UNDER, 0.28)};stroke-width:${fx(t * 0.8)};stroke-linejoin:round"/>` +
  `<path d="${d}" transform="translate(${fx(-t * 0.16)} ${fx(-t * 0.2)})" style="fill:${colour}"/><path d="${d}" style="fill:url(#bc-clay)"/>`;
/** A ball of clay pressed a little flat. */
const ball = (x, y, R, colour) => lump(`${ring(x, y, R)}Z`, colour, R * 0.16);
/**
 * A rolled coil of clay along the path `d`, w thick: its shadow, side, body,
 * the light along its top, and the dents left by the fingers that rolled it.
 */
function coil(d, w, colour) {
  // the same line again: its colour, width, strength, how far it's shifted, and its dashes (none: a
  // whole line)
  const line = (c, k, o = 1, dx = 0, dy = 0, dash = '') =>
    `<path d="${d}" transform="translate(${fx(dx)} ${fx(dy)})" style="fill:none;stroke:${c};stroke-opacity:${o};stroke-width:${fx(k)};stroke-linecap:round;stroke-linejoin:round${dash && `;stroke-dasharray:${dash}`}"/>`;
  return (
    line(UNDER, w, 0.34, w * 0.1, w * 0.16) +
    line(mix(colour, UNDER, 0.26), w) +
    line(colour, w * 0.82, 1, -w * 0.05, -w * 0.06) +
    line(
      mix(colour, '#ffffff', 0.35),
      w * 0.2,
      0.75,
      -w * 0.17,
      -w * 0.2,
      [1.7, 0.8, 0.5, 0.7].map((k) => fx(w * k)).join(' ')
    ) +
    line(UNDER, w * 0.5, 0.1, w * 0.1, w * 0.1, `${fx(w * 0.2)} ${fx(w * 1.3)}`)
  );
}
/** A fingerprint pressed into the clay at (x, y), s across, turned `a` degrees. */
const thumb = (x, y, s, a) =>
  `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(a)}) scale(${fx(s / 20)})" style="fill:none;stroke:#fff;stroke-opacity:.11;stroke-width:1.3">${[
    3, 6, 9, 12, 15,
  ]
    .map(
      (k) =>
        `<path d="M${fx(-k * 0.72)} ${fx(k * 0.9)}V${fx(-k * 0.2)}A${fx(k * 0.72)} ${fx(k * 0.9)} 0 0 1 ${fx(k * 0.72)} ${fx(-k * 0.2)}V${k}"/>`
    )
    .join('')}</g>`;
/** A clay flower standing on (0, 0), s tall: a coil for its stem, five balls for petals. */
function clayFlower(s, c) {
  let h = coil(`M0 0q${fx(s * 0.08)} ${fx(-s * 0.4)} 0 ${fx(-s * 0.8)}`, s * 0.09, '#5fa58f');
  for (const a of [0, 72, 144, 216, 288]) h += ball(...go(0, -s * 0.86, a, s * 0.2), s * 0.15, c);
  return h + ball(0, -s * 0.86, s * 0.12, '#ffd08a');
}
// The light on every piece of clay: brighter at its upper left, darker at its lower right.
const CLAY_PAINT = defs(
  lin(
    'bc-clay',
    [
      [0, '#ffffff', 0.26],
      [0.42, '#ffffff', 0],
      [0.62, UNDER, 0],
      [1, UNDER, 0.24],
    ],
    [0.1, 0, 0.75, 1]
  )
);
/** Clay's sun about (0, 0), sr from its middle to its edge: a flat ball with a coil wound on it and pegs all round. */
function claySun(sr) {
  let sun = '';
  for (let i = 0; i < 12; i++) {
    const [x0, y0] = go(0, 0, i * 30, sr * 1.28);
    const [x1, y1] = go(0, 0, i * 30, sr * (i % 2 ? 1.62 : 1.8));
    sun += coil(`M${fx(x0)} ${fx(y0)}L${fx(x1)} ${fx(y1)}`, sr * 0.2, CLAY.sand);
  }
  let spiral = '';
  for (let k = 0; k <= 120; k++) {
    const [x, y] = go(0, 0, k * 8.5, sr * 0.0065 * k);
    spiral += `${k ? 'L' : 'M'}${fx(x)} ${fx(y)}`;
  }
  return `${sun}${ball(0, 0, sr, '#ffb98f')}<path d="${spiral}" transform="translate(0 ${fx(sr * 0.03)})" style="fill:none;stroke:${UNDER};stroke-opacity:.2;stroke-width:${fx(sr * 0.1)};stroke-linecap:round;stroke-linejoin:round"/><path d="${spiral}" style="fill:none;stroke:#ffd9bd;stroke-opacity:.75;stroke-width:${fx(sr * 0.06)};stroke-linecap:round;stroke-linejoin:round"/>`;
}
/** A clay cloud about (0, 0), q wide: balls pressed together. */
const clayCloud = (q, c) =>
  [
    [-0.62, 0.06, 0.34],
    [0.6, 0.08, 0.32],
    [-0.2, -0.14, 0.44],
    [0.26, -0.06, 0.4],
    [0, 0.16, 0.36],
  ]
    .map(([a, b, k]) => ball(a * q, b * q, k * q, c))
    .join('');
/** A clay tree standing on (0, 0), q tall: balls on a peg. */
const clayTree = (q, c) =>
  coil(`M0 0V${fx(-q * 0.6)}`, q * 0.13, CLAY.brown) +
  ball(0, -q * 0.82, q * 0.32, c) +
  ball(-q * 0.2, -q * 0.62, q * 0.2, c) +
  ball(q * 0.22, -q * 0.64, q * 0.19, c);
/** A clay cactus standing on (x, y), s tall: coils with arms, and a flower on top. */
const cactus = (x, y, s) =>
  coil(`M${fx(x)} ${fx(y)}V${fx(y - s)}`, s * 0.24, CLAY.leaf) +
  coil(`M${fx(x - s * 0.06)} ${fx(y - s * 0.42)}h${fx(-s * 0.22)}v${fx(-s * 0.24)}`, s * 0.15, CLAY.leaf) +
  coil(`M${fx(x + s * 0.06)} ${fx(y - s * 0.32)}h${fx(s * 0.22)}v${fx(-s * 0.3)}`, s * 0.15, CLAY.leaf) +
  ball(x, y - s * 1.14, s * 0.09, CLAY.rose);
/** A clay snail crawling to the right on (0, 0), q long. */
function claySnail(q) {
  let shell = '';
  for (let k = 0; k <= 80; k++) {
    const [x, y] = go(q * 0.05, -q * 0.42, k * 11, q * 0.00375 * k);
    shell += `${k ? 'L' : 'M'}${fx(x)} ${fx(y)}`;
  }
  return (
    coil(
      `M${fx(-q * 0.5)} ${fx(-q * 0.08)}H${fx(q * 0.5)}Q${fx(q * 0.62)} ${fx(-q * 0.12)} ${fx(q * 0.6)} ${fx(-q * 0.42)}`,
      q * 0.17,
      CLAY.cream
    ) +
    coil(`M${fx(q * 0.54)} ${fx(-q * 0.48)}l${fx(-q * 0.03)} ${fx(-q * 0.2)}`, q * 0.05, CLAY.cream) +
    coil(`M${fx(q * 0.62)} ${fx(-q * 0.48)}l${fx(q * 0.1)} ${fx(-q * 0.2)}`, q * 0.05, CLAY.cream) +
    ball(q * 0.05, -q * 0.42, q * 0.36, CLAY.rose) +
    `<path d="${shell}" style="fill:none;stroke:#fbe3d8;stroke-opacity:.8;stroke-width:${fx(q * 0.06)};stroke-linecap:round"/><circle cx="${fx(q * 0.66)}" cy="${fx(-q * 0.4)}" r="${fx(q * 0.035)}" style="fill:${UNDER}"/>`
  );
}
/** A slab of clay across a picture W x H px, from about `base` down: n lumps along its top, amp high. t: how thick it looks. */
function claySlab(W, H, base, amp, n, ph, c, t) {
  const pts = Array.from({ length: n + 1 }, (_, i) => [(W * i) / n, base + amp * Math.sin(i * 1.9 + ph)]);
  return lump(
    `${lumps([[-W * 0.1, pts[0][1]], ...pts, [W * 1.1, pts[n][1]]])}V${fx(H * 1.1)}H${fx(-W * 0.1)}Z`,
    c,
    t
  );
}
/** A rainbow rolled in coils w thick: arches about (cx, cy), the first R0 out, their ends going down to `foot`. */
const clayRainbow = (cx, cy, R0, w, foot) =>
  [CLAY.mint, CLAY.cream, CLAY.rose, CLAY.coral, CLAY.terra]
    .map((c, i) => {
      const R = R0 + w * 1.02 * (i + 0.5);
      return coil(
        `M${fx(cx - R)} ${fx(foot)}V${fx(cy)}A${fx(R)} ${fx(R)} 0 0 1 ${fx(cx + R)} ${fx(cy)}V${fx(foot)}`,
        w,
        c
      );
    })
    .join('');

/**
 * Clay: a little world made of modelling clay: a rainbow rolled in coils, a
 * sun, clouds, hills with trees and cactuses on them, flowers in front and a
 * snail going past, all moving a step at a time like a stop-motion film.
 */
function clay(r) {
  const { W, H, M, wide } = view();
  const C = CLAY;
  let h = CLAY_PAINT + el('bg-glow', { background: 'linear-gradient(#4b3734, #5f4843 45%, #7a5a50)' });
  // the rainbow, rolled in coils, standing behind the hills, with thumbprints on the wall behind
  const [cx, cy] = wide ? [W * 0.5, H * 1.02] : [W * 0.5, H * 0.79];
  // (in a window about as wide as it's tall, it leaves room for the sun)
  const w = wide ? H * 0.075 : Math.min(W * 0.066, H * 0.052);
  const R0 = wide ? H * 0.52 : Math.min(W * 0.42, H * 0.36);
  let back = '';
  for (let i = 0; i < 11; i++)
    back += thumb(r() * W, r() * H * 0.5, M * between(r, 0.045, 0.065), between(r, -50, 50));
  back += clayRainbow(cx, cy, R0, w, H * 1.05);
  layout.clay = { cx, cy, R: R0 + w * 5.1 };
  h += screen(back);
  // the sun, turning
  const [sx, sy, sr] = wide ? [W * 0.92, H * 0.18, M * 0.1] : [W * 0.17, H * 0.105, M * 0.105];
  const S = sr * 2.05;
  h += sprite(
    'bc-stepspin',
    sx - S,
    sy - S,
    S * 2,
    S * 2,
    `${fx(-S)} ${fx(-S)} ${fx(S * 2)} ${fx(S * 2)}`,
    claySun(sr)
  );
  // clouds: [x, y, size, colour]
  const clouds = wide
    ? [
        [0.12, 0.26, 0.13, C.cream],
        [0.3, 0.14, 0.09, C.cream],
        [0.67, 0.13, 0.1, '#f3cdb8'],
      ]
    : [
        [0.86, 0.17, 0.13, C.cream],
        [0.62, 0.05, 0.085, '#f3cdb8'],
        [0.1, 0.505, 0.1, C.cream],
      ];
  for (const [x, y, s, c] of clouds) {
    const q = M * s;
    h += sprite(
      'bg-float bc-steps',
      W * x - q * 1.1,
      H * y - q * 0.7,
      q * 2.2,
      q * 1.4,
      `${fx(-q * 1.1)} ${fx(-q * 0.7)} ${fx(q * 2.2)} ${fx(q * 1.4)}`,
      clayCloud(q, c),
      {
        '--dx': `${fx(M * between(r, 0.08, 0.13))}px`,
        '--dy': `${fx(-M * 0.012)}px`,
        '--n': 18,
        ...timing(r, 7, 10),
      }
    );
  }
  /**
   * One of the hills, a slab of clay: where its top is (px), how high its lumps are (of M), how
   * many, where in a wave they start, and its colour.
   */
  const slab = (base, amp, n, ph, c) => claySlab(W, H, base, M * amp, n, ph, c, M * 0.012);
  h += strip(slab(H * 0.845, 0.055, 4, 0.6, C.teal), H * 0.845 - M * 0.08);
  // trees, rocking on the spot, with cactuses between them (below): the same few again and again, side by
  // side, as often as they fit
  const spots = Math.max(1, Math.round(W / M));
  const part = W / spots;
  /** Where the top of that hill is, `x` px from the left. */
  const hill = (x) => H * 0.845 + M * 0.055 * Math.sin((x / W) * 4 * 1.9 + 0.6);
  // a tree or a flower standing at (x, y), rocking `turn` degrees; box: how
  // far its drawing reaches: [left, up, right, down], in parts of s
  const rock = (x, y, s, box, inner, turn) => {
    const [l, u, rt, d] = box.map((k) => k * s);
    return sprite(
      'bc-rock',
      x - l,
      y - u,
      l + rt,
      u + d,
      `${fx(-l)} ${fx(-u)} ${fx(l + rt)} ${fx(u + d)}`,
      inner,
      {
        'transform-origin': `${fx(l)}px ${fx(u)}px`,
        '--turn': deg(turn),
        '--d': `${fx(pick(r, [0.9, 1.2, 1.5]))}s`,
        '--delay': `${fx(-r() * 2)}s`,
      }
    );
  };
  for (let k = 0; k < spots; k++) {
    // [where it stands (of its part of the window), size, colour]; the first one further from the edge
    // when there are others next to it
    for (const [at, s, c] of [
      [k ? 0.32 : 0.07, 0.2, C.coral],
      [0.92, 0.23, C.rose],
      [0.79, 0.14, C.sand],
    ]) {
      const q = M * s;
      const x = part * (k + at);
      h += rock(x, hill(x) + M * 0.006, q, [0.5, 1.2, 0.5, 0.1], clayTree(q, c), 1.6);
    }
  }
  let front = slab(H * 0.915, 0.04, 5, 2.4, C.terra);
  // (fingerprints on that slab, half under the next one)
  for (let i = 0; i < 6; i++)
    front += thumb(r() * W, H * between(r, 0.95, 0.965), M * 0.045, between(r, -60, 60));
  for (let k = 0; k < spots; k++)
    front += cactus(part * (k + 0.2), H * 0.925, M * 0.13) + cactus(part * (k + 0.6), H * 0.92, M * 0.09);
  front += slab(H * 0.965, 0.022, 6, 0.9, C.sand);
  h += strip(front, H * 0.915 - M * 0.18);
  for (let i = 0; i < Math.round((W / M) * 8); i++) {
    const s = M * between(r, 0.09, 0.13);
    h += rock(
      M * 0.125 * (i + between(r, 0.25, 0.75)),
      H * 0.99 + M * between(r, -0.015, 0.015),
      s,
      [0.45, 1.3, 0.45, 0.06],
      clayFlower(s, pick(r, [C.coral, C.cream, C.mint, C.rose])),
      5
    );
  }
  // a snail crawling along the sand, in front of the flowers
  const q = M * 0.085;
  h += sprite(
    'bc-crawl',
    -q * 1.4,
    H * 0.994 - q,
    q * 1.6,
    q * 1.2,
    `${fx(-q * 0.8)} ${fx(-q)} ${fx(q * 1.6)} ${fx(q * 1.2)}`,
    claySnail(q),
    { '--to': `${fx(W + q * 3)}px` }
  );
  return h;
}

/**
 * Win: great clay flowers pop up out of the ground, and balls of clay burst out
 * all along the rainbow, a step at a time.
 */
function clayWin(r, W, H) {
  const M = Math.min(W, H);
  const C = CLAY;
  const { cx, cy, R } = layout.clay;
  const cols = [C.coral, C.cream, C.mint, C.rose, C.sand];
  let h = '';
  const n = 14;
  for (let i = 0; i < n; i++) {
    const [x, y] = go(cx, cy, -84 + (168 * i) / (n - 1), R + M * between(r, 0, 0.09));
    const s = M * between(r, 0.05, 0.085);
    const [dx, dy] = go(0, 0, -84 + (168 * i) / (n - 1), M * between(r, 0.08, 0.2));
    h += sprite(
      'bc-burst',
      x - s,
      y - s,
      s * 2,
      s * 2,
      `${fx(-s)} ${fx(-s)} ${fx(s * 2)} ${fx(s * 2)}`,
      ball(0, 0, s * 0.8, cols[i % 5]),
      {
        '--dx': `${fx(dx)}px`,
        '--dy': `${fx(dy)}px`,
        '--t': `${fx(0.1 + i * 0.12)}s`,
      }
    );
  }
  const m = Math.max(5, Math.min(9, Math.round((W / M) * 5)));
  for (let i = 0; i < m; i++) {
    const s = M * between(r, 0.3, 0.46);
    const x = (W * (i + between(r, 0.3, 0.7))) / m;
    h += sprite(
      'bc-pop',
      x - s * 0.45,
      H * 1.01 - s * 1.3,
      s * 0.9,
      s * 1.36,
      `${fx(-s * 0.45)} ${fx(-s * 1.3)} ${fx(s * 0.9)} ${fx(s * 1.36)}`,
      clayFlower(s, cols[(i * 2) % 5]),
      {
        '--t': `${fx(0.15 + ((i * 3) % m) * 0.16)}s`,
      }
    );
  }
  return h;
}

// ======================================================================
// Stone
// ======================================================================
const ROCK = ['#a39c8e', '#998f80', '#aea698', '#938b7e'];
const POOL = ['#6f9fd0', '#7dacdb', '#6897c9'];
const GROUT = '#2e2a26'; // what the shaded sides of the blocks are mixed with
// Carvings, each in a 20 x 20 square.
const CARVINGS = [
  'M10 4V16M5 9L10 4L15 9M6 16H14',
  'M10 4A6 6 0 1 1 4 10M10 8A2 2 0 1 1 8 10',
  'M5 5H15V15H5ZM10 5V15M5 10H15',
  'M4 14L10 4L16 14ZM10 9V14',
  'M4 8Q7 4 10 8T16 8M4 14Q7 10 10 14T16 14',
];
/** The four corners of a block's top, or a floor tile, about (x, y): u half its width, v half its depth. */
const rhombus = (x, y, u, v) => [
  [x, y - v],
  [x + u, y],
  [x, y + v],
  [x - u, y],
];
/** A carving holding a golden light: a soft glow with a bright line down the middle. */
const carved = (d, bright = 1) =>
  `<path d="${d}" style="fill:none;stroke:#f2c46d;stroke-opacity:${fx(0.32 * bright)};stroke-width:4.4;stroke-linecap:round;stroke-linejoin:round"/><path d="${d}" style="fill:none;stroke:#ffe2a0;stroke-opacity:${bright};stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round"/>`;
/**
 * A block of stone seen from above one corner, the middle of its top at (x, y)
 * and `tall` blocks high. size: [u, v, z], half its width, half the depth of
 * its top, and the height of one block. moss: green on top. carving: the number
 * of one cut into its left side (or its right side, with `side` 1); its light is
 * added to `glows` ([left, top, art]), and only a dim one is drawn here.
 */
function block(r, [u, v, z], x, y, tall, tone, { moss = false, carving = -1, side = -1, glows = null } = {}) {
  const d = z * tall;
  const rim = `M${fx(x - u)} ${fx(y)}L${fx(x)} ${fx(y + v)}L${fx(x + u)} ${fx(y)}`;
  let joints = '';
  for (let k = 1; k < tall; k++)
    joints += `M${fx(x - u)} ${fx(y + z * k)}L${fx(x)} ${fx(y + v + z * k)}L${fx(x + u)} ${fx(y + z * k)}`;
  let s =
    poly(
      [
        [x - u, y],
        [x, y + v],
        [x, y + v + d],
        [x - u, y + d],
      ],
      `fill:${mix(tone, GROUT, 0.34)}`
    ) +
    poly(
      [
        [x + u, y],
        [x, y + v],
        [x, y + v + d],
        [x + u, y + d],
      ],
      `fill:${mix(tone, GROUT, 0.6)}`
    ) +
    poly(rhombus(x, y, u, v), `fill:${moss ? pick(r, ['#8fa065', '#7f9159', '#9bab70']) : tone}`) +
    `<path d="${rim}" style="fill:none;stroke:#fff;stroke-opacity:.28;stroke-width:1"/>`;
  if (joints)
    s += `<path d="${joints}" style="fill:none;stroke:#26221e;stroke-opacity:.4;stroke-width:1.1"/>`;
  if (moss)
    s += `<path d="${rim}V${fx(y + z * 0.16)}L${fx(x + u * 0.7)} ${fx(y + v * 0.3 + z * 0.3)}L${fx(x + u * 0.4)} ${fx(y + v * 0.6 + z * 0.12)}L${fx(x)} ${fx(y + v + z * 0.26)}L${fx(x - u * 0.35)} ${fx(y + v * 0.65 + z * 0.12)}L${fx(x - u * 0.65)} ${fx(y + v * 0.35 + z * 0.3)}L${fx(x - u)} ${fx(y + z * 0.12)}Z" style="fill:#5f7043"/>`;
  if (carving >= 0) {
    const from = side < 0 ? x - u : x;
    /** Something drawn in a 20 x 20 square, laid on that side of the block. */
    const on = (inner) =>
      `<g transform="matrix(${fx(u / 20)} ${fx((-side * v) / 20)} 0 ${fx(z / 20)} ${fx(from)} ${fx(side < 0 ? y : y + v)})">${inner}</g>`;
    s += on(carved(CARVINGS[carving], glows ? 0.4 : 1));
    glows?.push([from, y, on(carved(CARVINGS[carving]))]);
  }
  return s;
}
// The golden light inside the gate.
const STONE_PAINT = defs(
  lin('bc-gold2', [
    [0, '#fff3cf'],
    [0.6, '#ffd27a'],
    [1, '#f2c46d'],
  ])
);
/**
 * The gate, standing on (gx, gy) with golden light in it: gw half its width, gh its height, gd how deep it
 * looks. It faces us squarely, so of the rest of it only its top can be seen, straight above its front
 * (the blocks stand with a corner towards us, and show two sides).
 */
function stoneGate(gx, gy, gw, gh, gd) {
  const [aw, spring] = [gw * 0.55, gy - gh * 0.42]; // the arch: half its width, and where it begins to bend
  const arch = `V${fx(spring)}A${fx(aw)} ${fx(gw * 0.6)} 0 0 0 ${fx(gx - aw)} ${fx(spring)}V${fx(gy)}`;
  // the joints between its stones: those round the arch point to its middle
  let joints = `M${fx(gx - gw * 0.76)} ${fx(spring)}A${fx(gw * 0.76)} ${fx(gw * 0.84)} 0 0 1 ${fx(gx + gw * 0.76)} ${fx(spring)}`;
  for (let i = 0; i <= 7; i++) {
    const a = (i / 7) * Math.PI;
    const [c, d] = [Math.cos(a), Math.sin(a)];
    joints += `M${fx(gx + c * aw)} ${fx(spring - d * gw * 0.6)}L${fx(gx + c * gw * 0.76)} ${fx(spring - d * gw * 0.84)}`;
  }
  // (the rest lie in rows, as far as the arch's own stones)
  for (const side of [-1, 1]) {
    joints += `M${fx(gx + side * gw)} ${fx(gy - gh * 0.21)}H${fx(gx + side * aw)}`;
    joints += `M${fx(gx + side * gw)} ${fx(spring)}H${fx(gx + side * gw * 0.76)}`;
    joints += `M${fx(gx + side * gw)} ${fx(gy - gh * 0.7)}H${fx(gx + side * gw * 0.42)}V${fx(gy - gh - gd)}`;
    joints += `M${fx(gx + side * gw * 0.78)} ${fx(gy - gh * 0.21)}V${fx(gy)}`;
  }
  return (
    `<path d="M${fx(gx - gw)} ${fx(gy - gh)}v${fx(-gd)}h${fx(gw * 2)}v${fx(gd)}Z" style="fill:#b8b0a1"/>` +
    `<path d="M${fx(gx - gw)} ${fx(gy)}V${fx(gy - gh)}H${fx(gx + gw)}V${fx(gy)}H${fx(gx + aw)}${arch}Z" style="fill:#8b8477"/><path d="M${fx(gx + aw)} ${fx(gy)}${arch}Z" style="fill:url(#bc-gold2)"/>` +
    // (the thickness of the wall inside the arch, catching the light)
    `<path d="M${fx(gx + aw)} ${fx(gy)}${arch}" style="fill:none;stroke:#fff3cf;stroke-opacity:.8;stroke-linecap:butt;stroke-width:${fx(Math.max(1.5, gw * 0.05))}"/>` +
    `<path d="${joints}" style="fill:none;stroke:#3a352f;stroke-opacity:.45;stroke-width:1.1"/>` +
    put(carved(CARVINGS[1]), gx - gw * 0.24, gy - gh * 0.97, (gw * 0.48) / 20)
  );
}
/** Blocks that hang in the air, their middle about (0, 0): a stair ('stair'), or one with a tree on it ('tree'). */
function stoneIsland(r, size, kind) {
  const [u, v, z] = size;
  if (kind === 'stair')
    return [0, 1, 2]
      .map((k) =>
        block(r, size, k * u, k * v - (2 - k) * z, 3 - k, ROCK[k], { carving: k ? -1 : 3, moss: k === 2 })
      )
      .join('');
  return `${block(r, size, 0, 0, 2, ROCK[0], { moss: true, carving: 0 })}<path d="M0 0V${fx(-z * 1.1)}" style="stroke:#5a4632;stroke-width:${fx(u * 0.14)}"/><circle cx="0" cy="${fx(-z * 1.5)}" r="${fx(u * 0.55)}" style="fill:#7f9159"/><circle cx="${fx(-u * 0.18)}" cy="${fx(-z * 1.64)}" r="${fx(u * 0.34)}" style="fill:#9bab70"/>`;
}

/**
 * Stone: a ruin of blocks round a sunken court, a gate with golden light in it,
 * carvings that glow in turn, and small islands of stone hanging in the air.
 */
function stone(r) {
  const { W, H, M, wide } = view();
  const u = M / (wide ? 13 : 11);
  const v = u * 0.577;
  const z = u * 0.86;
  const size = [u, v, z];
  let h =
    STONE_PAINT +
    el('bg-glow', {
      background: `radial-gradient(ellipse 80% 40% at 50% ${wide ? 60 : 56}%, rgba(242, 196, 109, 0.32), transparent 70%), linear-gradient(#34322f, #4a4743 40%, #6a6053 75%, #57514a)`,
    });
  // pale towers of blocks far behind
  let far = '';
  for (let i = 0; i < Math.round((W / M) * 7); i++) {
    const [x, y, k] = [W * r(), H * between(r, 0.5, 0.72), u * between(r, 0.5, 0.75)];
    far +=
      poly(
        [
          [x - k, y],
          [x, y - k * 0.577],
          [x + k, y],
          [x + k, H],
          [x - k, H],
        ],
        'fill:#6b645a;fill-opacity:.4'
      ) +
      poly(
        [
          [x, y + k * 0.577],
          [x + k, y],
          [x + k, H],
          [x, H],
        ],
        'fill:#3c3833;fill-opacity:.35'
      );
  }
  // the gate at the back of the court, golden light inside it, standing across its second row of stones
  const y0 = H * (wide ? 0.72 : 0.7) - v * 2; // where the court's floor begins
  const gx = W / 2;
  const gy = y0 + v;
  const [gw, gh, gd] = [u * 1.55, u * 3.74, v * 0.7]; // half its width, its height, how deep it looks
  // the ruin: columns of blocks, high at the two sides, low in the middle
  let near = '';
  let gate = ''; // (the gate, with the floor behind it)
  const glows = [];
  const tops = [];
  const pools = [];
  const rows = Math.ceil((H - y0 + z * 9) / v);
  const half = Math.ceil(W / (2 * u)) + 1;
  const heights = new Map(); // (worked out first: what a block shows depends on the ones in front of it)
  for (let j = 0; j < rows; j++)
    for (let i = -half; i <= half; i++) {
      if ((i + j) % 2) continue;
      const side = Math.abs(i * u) / (W / 2); // 0 the middle, 1 the edge of the window
      const climb = Math.max(0, side - (wide ? 0.5 : 0.55)) / (wide ? 0.5 : 0.45);
      heights.set(
        `${i} ${j}`,
        Math.round(climb * (wide ? 6.4 : 6) * (j < 11 ? 1 : 0.7)) + (climb > 0.1 && r() < 0.22 ? 1 : 0)
      );
    }
  /** How many blocks high the column at (i, j) is. */
  const height = (i, j) => heights.get(`${i} ${j}`) ?? 0;
  for (let j = 0; j < rows; j++) {
    if (j === 2) [gate, near] = [near + stoneGate(gx, gy, gw, gh, gd), ''];
    for (let i = -half; i <= half; i++) {
      if ((i + j) % 2) continue;
      const x = gx + i * u;
      const ground = y0 + j * v;
      const side = Math.abs(x - gx) / (W / 2);
      const high = height(i, j);
      const y = ground - high * z;
      if (y - v > H + 4) continue;
      // a pool in the middle of the court, its water a little lower than the stones round it
      if (
        !high &&
        side < (wide ? 0.3 : 0.42) &&
        Math.abs(ground - (wide ? H * 0.9 : H * 0.93)) / v + Math.abs(i) * 0.6 < 3.6
      ) {
        const water = y + z * 0.3;
        pools.push([x, water]);
        near += poly(rhombus(x, water, u, v), `fill:${pick(r, POOL)}`);
        continue;
      }
      const roll = r();
      // the columns in front of this one: to its left, to its right, and straight ahead
      const [left, right, ahead] = [height(i - 1, j + 1), height(i + 1, j + 1), height(i, j + 2)];
      // (a carving faces the court, and only where the whole of that side can be seen)
      const facing = x < gx ? 1 : -1;
      const carve = high && roll > 0.6 && Math.max(facing < 0 ? left : right, ahead) < high;
      near += block(r, size, x, y, Math.max(1, Math.min(high + 2, 12)), pick(r, ROCK), {
        moss: roll < 0.24,
        carving: carve ? Math.floor(r() * CARVINGS.length) : -1,
        side: facing,
        glows,
      });
      // for the win: the halves of its top that can be seen (1 the left, 2 the right, 3 both)
      const shows = ahead > high ? 0 : (left > high ? 0 : 1) + (right > high ? 0 : 2);
      if (shows && y > H * 0.3) tops.push([fx(x), fx(y), shows]);
    }
  }
  const from = Math.min(gy - gh * 1.4, y0 - z * 8.5);
  h += strip(far + gate + near, from);
  layout.stone = { u, v, tops, gate: [gx, gy - gh * 0.4, gw] };
  // the gate's light swelling
  h += el('bg-pulse bc-gatelight', {
    left: `${fx(gx - gw * 2.6)}px`,
    top: `${fx(gy - gh * 1.5)}px`,
    width: `${fx(gw * 5.2)}px`,
    height: `${fx(gh * 2.1)}px`,
    '--o': 0.95,
    '--rs': 0.7,
    '--d': '7s',
  });
  // the carvings glowing, each in its own time (a dozen of those in the window: the rest stay dim)
  const glowing = glows.filter(([x, y]) => x + u / 2 > 0 && x + u / 2 < W && y + v / 2 > 0 && y + v / 2 < H);
  for (let k = 0; k < 12 && glowing.length; k++) {
    const [x, y, art] = glowing.splice(Math.floor(r() * glowing.length), 1)[0];
    h += sprite('bg-pulse', x, y, u, v + z, `${fx(x)} ${fx(y)} ${fx(u)} ${fx(v + z)}`, art, {
      '--o': 1,
      '--rs': 0.7,
      ...timing(r, 5, 9),
    });
  }
  // light on the pool, two sets of glints taking turns
  if (pools.length) {
    const edge = [Math.min(...pools.map((p) => p[0])) - u, Math.min(...pools.map((p) => p[1])) - v];
    const span = [
      Math.max(...pools.map((p) => p[0])) + u - edge[0],
      Math.max(...pools.map((p) => p[1])) + v - edge[1],
    ];
    for (let k = 0; k < 2; k++) {
      let glints = '';
      for (const [x, y] of pools)
        glints += `M${fx(x + u * between(r, -0.45, 0))} ${fx(y + v * between(r, -0.35, 0.35))}h${fx(u * between(r, 0.25, 0.5))}`;
      h += sprite(
        'bv-shimmer',
        ...edge,
        ...span,
        `${fx(edge[0])} ${fx(edge[1])} ${fx(span[0])} ${fx(span[1])}`,
        `<path d="${glints}" style="stroke:#e6f2ff;stroke-width:1.5;stroke-linecap:round"/>`,
        { '--delay': `${-k * 1.7}s` }
      );
    }
  }
  h += '<div class="bg-full bc-ruin"></div>'; // (the win's light goes here: behind what hangs in the air)
  // blocks that hang in the air, rising and sinking: [x, y, size, kind]. (In a window about as wide as
  // it's tall, there's no room for the small one below the stair, and they keep clear of the gate)
  const islands = wide
    ? [
        [0.25, 0.24, 0.9, 'stair'],
        [0.78, 0.27, 0.85, 'tree'],
        [0.62, 0.16, 0.55, 'tree'],
      ]
    : [
        [H < W * 1.3 ? 0.11 : 0.16, 0.12, 0.85, 'stair'],
        [0.85, 0.2, 0.75, 'tree'],
        [...(H < W * 1.3 ? [0.55, 0.12] : [0.3, 0.37]), 0.55, 'tree'],
      ];
  for (const [x, y, k, kind] of islands) {
    const S = u * 4 * k;
    h += sprite(
      'bg-float',
      W * x - S,
      H * y - S,
      S * 2,
      S * 2,
      `${fx(-u * 4)} ${fx(-u * 4)} ${fx(u * 8)} ${fx(u * 8)}`,
      stoneIsland(r, size, kind),
      {
        '--dx': '0px',
        '--dy': `${fx(-M * 0.04)}px`,
        ...timing(r, 3.6, 5.5),
      }
    );
  }
  // dust in the light
  for (let i = 0; i < 9; i++)
    h += el('bg-shape bg-twinkle bc-mote', {
      left: `${fx(r() * 100)}%`,
      top: `${fx(between(r, 45, 92))}%`,
      ...timing(r, 3, 6),
    });
  return h;
}

/** Win: light runs through the ruin from the bottom up, block by block, and pours out of the gate. */
function stoneWin(r, W, H) {
  const M = Math.min(W, H);
  const { u, v, tops, gate } = layout.stone;
  const S = gate[2] * 9;
  let light = el('bc-flare', {
    left: `${fx(gate[0] - S / 2)}px`,
    top: `${fx(gate[1] - S / 2)}px`,
    width: `${fx(S)}px`,
    height: `${fx(S)}px`,
  });
  const low = Math.min(...tops.map((t) => t[1]));
  light += litShapes(
    tops.map(([x, y, shows]) => [
      [[x, y - v], ...(shows & 2 ? [[x + u, y]] : []), [x, y + v], ...(shows & 1 ? [[x - u, y]] : [])],
      1 - (y - low) / (H - low),
      '#ffdb8f',
    ]),
    W,
    H,
    { secs: 2, o: 0.72, dur: 1.2 }
  );
  let sparks = '';
  for (let i = 0; i < 5; i++) {
    const bits = [];
    for (let k = 0; k < 16; k++)
      bits.push([
        between(r, -0.16, 0.16) * M,
        between(r, -0.2, 0.2) * M,
        M * between(r, 0.008, 0.02),
        dot('#fff6d8', '255, 210, 122'),
      ]);
    sparks += cluster('bv-gush', W * ((i + 0.5) / 5), H * between(r, 0.72, 0.9), bits, {
      '--up': `${fx(-H * between(r, 0.3, 0.55))}px`,
      '--d': `${fx(between(r, 2, 2.6))}s`,
      '--t': `${fx(0.3 + i * 0.22)}s`,
    });
  }
  return [light, sparks];
}

// ======================================================================
// Graphite
// ======================================================================
const LEAD = '#e9e9e4'; // a pencil line on black paper
/** A line drawn by hand: gone over twice, not quite in the same place. w: how thick; o: how hard it was pressed. */
const sketch = (d, w = 1, o = 0.55) =>
  `<path d="${d}" style="fill:none;stroke:${LEAD};stroke-opacity:${o};stroke-width:${fx(w)};stroke-linecap:round;stroke-linejoin:round"/><path d="${d}" transform="translate(${fx(w * 0.7)} ${fx(-w * 0.5)}) rotate(.25)" style="fill:none;stroke:${LEAD};stroke-opacity:${fx(o * 0.45)};stroke-width:${fx(w * 0.7)};stroke-linecap:round;stroke-linejoin:round"/>`;
/** A clip path in the shape `d`. */
const clip = (id, d) => `<clipPath id="${id}"><path d="${d}"/></clipPath>`;
/** A closed shape through points, as path commands. */
const closed = (pts) => `M${pts.map(([x, y]) => `${fx(x)} ${fx(y)}`).join('L')}Z`;
/** Where the light on the drawings comes from: the upper left, and a little in front. */
const LAMP = [-0.52, -0.6, 0.61];
/** How brightly the lamp lights something facing `n` ([right, down, towards us]), 0 to 1. */
const facing = (n) => Math.max(0, n.reduce((sum, v, i) => sum + v * LAMP[i], 0) / Math.hypot(...n));
/**
 * Pencil shading. The paper is black, so the pencil draws the light: lines at
 * `a` degrees and `gap` apart, over a box R each way from (0, 0), pressed
 * harder where `tone(x, y)` is brighter (0 to 1), and lifted off where it's
 * dark. `id`: a clip path to stay inside, if any.
 */
function shade(r, R, a, gap, tone, id) {
  const lots = ['', '', '', '', '', ''];
  const [c, s] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
  const far = R * 1.45;
  const step = gap * 1.7; // each line is made of bits this long
  for (let x = -far; x < far; x += gap * between(r, 0.8, 1.2)) {
    const slant = between(r, -0.025, 0.025);
    let last = -1;
    for (let y = -far + r() * step; y < far; y += step) {
      const [x0, x1, y1] = [x + slant * y, x + slant * (y + step), y + step];
      const [X, Y] = [x0 * c - y * s, x0 * s + y * c];
      const t = Math.abs(X) > R || Math.abs(Y) > R ? 0 : tone(X, Y) * between(r, 0.9, 1.1);
      const lot = t < 0.05 ? -1 : Math.min(5, Math.floor(t * 6));
      if (lot >= 0) {
        if (lot !== last) lots[lot] += `M${fx(X)} ${fx(Y)}`;
        lots[lot] += `L${fx(x1 * c - y1 * s)} ${fx(x1 * s + y1 * c)}`;
      }
      last = lot;
    }
  }
  const lines = lots
    .map((d, i) => d && `<path d="${d}" style="stroke-opacity:${fx(0.1 + i * 0.15)};stroke-linecap:butt"/>`)
    .join('');
  return `<g${id ? ` clip-path="url(#${id})"` : ''} style="fill:none;stroke:${LEAD};stroke-width:${fx(gap * 0.52)};stroke-linejoin:round">${lines}</g>`;
}
/** The table a solid stands on: a little light on it, round the solid's shadow (an ellipse at (x, y), rx by ry). */
const table = (r, q, x, y, rx, ry) =>
  shade(r, q * 1.9, 84, q * 0.075, (X, Y) => {
    if (((X - x) / rx) ** 2 + ((Y - y) / ry) ** 2 < 1) return 0;
    return 0.42 * Math.exp(-((X / (q * 1.05)) ** 2) - ((Y - y) / (q * 0.3)) ** 2);
  });
// Studies of solids in pencil, about (0, 0) and roughly q from the middle to
// an edge. `id` names their clip paths, so no two on screen share one.
const SOLIDS = {
  /** A ball: shaded with lines two ways. */
  ball(r, q, id) {
    /** The light on the ball at (x, y): most where it faces the lamp, and a little thrown back up by the table. */
    const tone = (x, y) => {
      const z = Math.sqrt(Math.max(0, 1 - (x * x + y * y) / (q * q)));
      return 0.04 + 0.95 * facing([x / q, y / q, z]) ** 1.5 + (y > 0 && x > 0 ? 0.3 * (1 - z) ** 3 : 0);
    };
    return (
      table(r, q, q * 0.5, q * 0.98, q * 1.05, q * 0.17) +
      clip(id, ring(0, 0, q)) +
      `<path d="${ring(0, 0, q)}" style="fill:#141416"/>` +
      shade(r, q, 38, q * 0.062, tone, id) +
      shade(r, q, -22, q * 0.085, (x, y) => tone(x, y) ** 2 * 0.7, id) +
      sketch(ring(0, 0, q), 1.1, 0.5)
    );
  },
  /** A box seen from above one corner: its top in the light, its right side in the shade. */
  box(r, q, id) {
    const [A, B, C, D] = [
      [-0.95, -0.42],
      [0.1, -0.12],
      [1.02, -0.55],
      [-0.05, -0.85],
    ].map(([x, y]) => [q * x, q * y]);
    /** The corner under one of the top's corners, or a place `t` of the way down to it. */
    const down = ([x, y], t = 1) => [x, y + q * 1.12 * t];
    const sides = [
      [closed([A, B, C, D]), 74, () => 0.82],
      [closed([A, B, down(B), down(A, 0.94)]), 16, (x, y) => 0.46 - 0.16 * (y / q)],
      [closed([B, C, down(C, 0.94), down(B)]), -24, (x, y) => 0.16 + 0.12 * (y / q)],
    ];
    return (
      table(r, q, q * 0.62, q * 0.86, q * 1.05, q * 0.24) +
      sides
        .map(
          ([d, a, tone], i) =>
            clip(`${id}${i}`, d) +
            `<path d="${d}" style="fill:#141416"/>${shade(r, q * 1.1, a, q * 0.066, tone, `${id}${i}`)}`
        )
        .join('') +
      sketch(sides.map(([d]) => d).join(''), 1.2, 0.65)
    );
  },
  /** A cone, darker round its right side. */
  cone(r, q, id) {
    const [w, top, foot] = [q * 0.8, -q * 1.35, q * 0.62];
    const d = `M0 ${fx(top)}L${fx(w)} ${fx(foot)}A${fx(w)} ${fx(w * 0.3)} 0 0 1 ${fx(-w)} ${fx(foot)}Z`;
    /** The light on its side at (x, y). */
    const tone = (x, y) => {
      const u = Math.max(-1, Math.min(1, x / Math.max(1, (w * (y - top)) / (foot - top))));
      return 0.04 + 0.95 * facing([u, -0.35, Math.sqrt(1 - u * u)]) ** 1.6 + (u > 0.75 ? 0.12 : 0);
    };
    return (
      table(r, q, q * 0.55, q * 0.74, q * 0.95, q * 0.16) +
      clip(id, d) +
      `<path d="${d}" style="fill:#141416"/>` +
      shade(r, q * 1.5, 6, q * 0.06, tone, id) +
      shade(r, q * 1.5, -68, q * 0.1, (x, y) => tone(x, y) ** 2 * 0.55, id) +
      sketch(d, 1.1, 0.55)
    );
  },
  /** A solid with twenty sides (an icosahedron), each a triangle shaded its own way. */
  gem(r, q, id) {
    const g = (1 + Math.sqrt(5)) / 2;
    const corners = [];
    for (const a of [-1, 1]) for (const b of [-g, g]) corners.push([0, a, b], [a, b, 0], [b, 0, a]);
    // turned a little each way, so that no edge points straight at us
    const pts = corners.map(([x, y, z]) => {
      const [x1, z1] = [x * Math.cos(0.42) + z * Math.sin(0.42), z * Math.cos(0.42) - x * Math.sin(0.42)];
      const [y1, z2] = [y * Math.cos(0.3) - z1 * Math.sin(0.3), z1 * Math.cos(0.3) + y * Math.sin(0.3)];
      return [x1, y1, z2].map((v) => (v * q) / Math.hypot(1, g));
    });
    /** Whether corners i and j share an edge. */
    const near = (i, j) => Math.hypot(...corners[i].map((v, k) => v - corners[j][k])) < 2.1;
    let faces = '';
    let edges = '';
    for (let i = 0; i < 12; i++)
      for (let j = i + 1; j < 12; j++)
        for (let k = j + 1; k < 12; k++) {
          if (!near(i, j) || !near(j, k) || !near(i, k)) continue;
          const three = [pts[i], pts[j], pts[k]];
          const n = [0, 1, 2].map((v) => three.reduce((sum, p) => sum + p[v], 0));
          if (n[2] <= 0) continue; // (it's round the back)
          const d = closed(three);
          const cid = `${id}-${i}-${j}-${k}`;
          const lit = 0.05 + 0.95 * facing(n) ** 1.7;
          edges += d;
          faces +=
            clip(cid, d) +
            `<path d="${d}" style="fill:#141416"/>${shade(r, q * 1.05, (i * 47 + j * 31 + k * 13) % 180, q * 0.07, () => lit, cid)}`;
        }
    return table(r, q, q * 0.45, q * 0.92, q * 0.95, q * 0.17) + faces + sketch(edges, 1, 0.6);
  },
};
/**
 * A pencil with its point at (0, 0), lying straight up the page, L long:
 * sharpened wood, six sides, a brass band and a rubber. Colours: its light
 * side, its middle, its dark side; `tip`: its lead.
 */
function pencil(L, [light, body, dark], tip = '#d9d9d4') {
  const w = L * 0.036;
  // one long side, from x0 to x1 (in half-widths), its sharpened end scalloped
  const face = (x0, x1, c) =>
    `<path d="M${fx(w * x0)} ${fx(-w * 4)}Q${fx((w * (x0 + x1)) / 2)} ${fx(-w * 3.25)} ${fx(w * x1)} ${fx(-w * 4)}V${fx(-L * 0.88)}H${fx(w * x0)}Z" style="fill:${c}"/>`;
  return (
    `<path d="M0 0L${fx(-w)} ${fx(-w * 4.2)}H${fx(w)}Z" style="fill:#e9c79a"/><path d="M0 0L${fx(w * 0.2)} ${fx(-w * 4.2)}H${fx(w)}Z" style="fill:#b98f61"/><path d="M0 0L${fx(-w * 0.32)} ${fx(-w * 1.3)}H${fx(w * 0.32)}Z" style="fill:${tip}"/>` +
    face(-1, -0.34, light) +
    face(-0.34, 0.34, body) +
    face(0.34, 1, dark) +
    `<path d="M${fx(-w * 1.06)} ${fx(-L * 0.88)}V${fx(-L * 0.94)}H${fx(w * 1.06)}V${fx(-L * 0.88)}Z" style="fill:url(#bc-brass)"/><path d="M${fx(-w * 1.06)} ${fx(-L * 0.9)}h${fx(w * 2.12)}M${fx(-w * 1.06)} ${fx(-L * 0.92)}h${fx(w * 2.12)}" style="stroke:#6d5a2c;stroke-opacity:.6;stroke-width:${fx(w * 0.14)}"/>` +
    `<path d="M${fx(-w * 0.95)} ${fx(-L * 0.94)}V${fx(-L * 0.985)}Q${fx(-w * 0.9)} ${fx(-L)} 0 ${fx(-L)}T${fx(w * 0.95)} ${fx(-L * 0.985)}V${fx(-L * 0.94)}Z" style="fill:#e58f8a"/>`
  );
}
const YELLOW = ['#ffd27a', '#f5b13d', '#b97a16'];
const GREEN = ['#83dcc2', '#4fc3a1', '#267a63'];
/**
 * A shaving off a pencil sharpener, about (0, 0) and q to its edge: a fan of
 * thin wood curled round, its wavy edge still the colour of the pencil. Gives
 * its outline (for its shadow) and its picture.
 */
function shaving(r, q, paint) {
  const N = 12;
  const swirl = Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N;
    return { a: 300 * t, out: q * (1 - 0.34 * t), into: q * (0.34 - 0.16 * t) };
  });
  let edge = `M${go(0, 0, 0, swirl[0].out).map(fx).join(' ')}`;
  let grain = '';
  for (let i = 1; i <= N; i++) {
    const [m, p] = [(swirl[i].a + swirl[i - 1].a) / 2, swirl[i]];
    edge += `Q${go(0, 0, m, p.out * between(r, 1.14, 1.22))
      .map(fx)
      .join(' ')} ${go(0, 0, p.a, p.out).map(fx).join(' ')}`;
    grain += `M${go(0, 0, p.a, p.into * 1.1)
      .map(fx)
      .join(' ')}L${go(0, 0, p.a, p.out * 0.94)
      .map(fx)
      .join(' ')}`;
  }
  const back = [...swirl]
    .reverse()
    .map((p) => `L${go(0, 0, p.a, p.into).map(fx).join(' ')}`)
    .join('');
  // (the last part of the curl goes under the first, in its shade)
  const under = `M0 0${[230, 250, 270, 290, 300]
    .map(
      (a) =>
        `L${go(0, 0, a, q * 0.86)
          .map(fx)
          .join(' ')}`
    )
    .join('')}Z`;
  return [
    `${edge}${back}Z`,
    `<path d="${edge}${back}Z" style="fill:#ddb482"/><path d="${grain}" style="stroke:#a97d4e;stroke-width:${fx(q * 0.045)};stroke-opacity:.8"/>` +
      `<path d="${edge}" style="fill:none;stroke:${paint};stroke-width:${fx(q * 0.13)};stroke-linejoin:round"/>` +
      `<path d="${under}" style="fill:#3a2712;fill-opacity:.28"/>`,
  ];
}
/** A steel pencil sharpener from above, 60 wide and 40 tall, about (0, 0): its outline (for its shadow) and its picture. */
const SHARPENER = [
  'M-27-13L27-19Q31-19 31-15V17Q31 21 27 21L-27 15Q-31 15-31 11V-9Q-31-13-27-13Z',
  '<path d="M-27-13L27-19Q30-19 30-16V16Q30 19 27 19L-27 13Q-30 13-30 10V-10Q-30-13-27-13Z" style="fill:url(#bc-steel)"/>' +
    '<path d="M-24-13.300V-7M-19-13.900V-7.500M-14-14.400V-8M-9-15V-8.600M-4-15.600V-9.200M1-16.100V-9.700M6-16.700V-10.200M11-17.200V-10.700M16-17.800V-11.300M21-18.300V-11.800' +
    'M-24 13.300V7M-19 13.900V7.500M-14 14.400V8M-9 15V8.600M-4 15.600V9.200M1 16.100V9.700M6 16.700V10.200M11 17.200V10.700M16 17.800V11.300M21 18.300V11.800" style="stroke:#5d636d;stroke-width:1.600"/>' +
    '<path d="M30-9L-6-2.500V2.500L30 9Z" style="fill:#1a1b1e"/>' + // where the pencil goes in
    '<path d="M-26-9L25 1.500L23 10.500L-28 0Z" style="fill:#eef1f5"/><path d="M-28 0L23 10.500L22.400 13L-28.400 2.500Z" style="fill:#a9b1bd"/>' + // the blade
    '<circle cx="-2" cy=".8" r="4.600" style="fill:#c6a052"/><path d="M-5.200 .1L1.200 1.500" style="stroke:#6d5422;stroke-width:1.400"/>',
];
/** A rubber in its paper sleeve, 76 wide and 34 tall, about (0, 0), one corner worn round: its outline and its picture. */
const RUBBER = [
  'M-36-16H36Q39-16 39-13V15Q39 18 36 18H-36Q-39 18-39 15V-13Q-39-16-36-16Z',
  '<path d="M-20-16H-31Q-38-14-38-6V13Q-38 16-35 16H-20Z" style="fill:#f1efe9"/><path d="M-38 7V13Q-38 16-35 16H-20V7Z" style="fill:#cbc7bd"/><path d="M-37-8Q-35-14-29-15.500" style="fill:none;stroke:#8d8a83;stroke-width:2;stroke-opacity:.5"/>' +
    '<path d="M-20-17H35Q38-17 38-14V14Q38 17 35 17H-20Z" style="fill:#2f7fc4"/><path d="M-20-17H-4V17H-20Z" style="fill:#f4f4f0"/><path d="M-4-17H6V17H-4Z" style="fill:#e2574c"/>' +
    '<path d="M-20 8H38V14Q38 17 35 17H-20Z" style="fill:#000;fill-opacity:.2"/><path d="M13-5H31M13 1H26" style="stroke:#fff;stroke-width:2.600;stroke-linecap:round;stroke-opacity:.85"/>',
];

/**
 * Graphite: a drawing on black paper: a great circle walked round with
 * compasses, solids shaded in pencil, and a yellow pencil going round the
 * circle. A second pencil, a sharpener and a rubber lie about.
 */
function graphite(r) {
  const { W, H, M, wide } = view();
  /** Metal from its light side to its dark one, across. */
  const metal = (id, light, mid, dark, way) =>
    lin(
      id,
      [
        [0, light],
        [0.4, mid],
        [1, dark],
      ],
      way
    );
  let h =
    defs(
      metal('bc-brass', '#f3dd9a', '#c9a24a', '#7d6126', [0, 0, 1, 0]) +
        metal('bc-steel', '#dfe4ea', '#a4abb6', '#6d747f') +
        rad('bc-smudge', [
          [0, '#e9e9f2', 0.055],
          [0.6, '#d8d8e2', 0.022],
          [1, '#c8c8d2', 0],
        ])
    ) + el('bg-glow', { background: 'radial-gradient(ellipse 90% 60% at 40% 40%, #242428, #161618 75%)' });
  // the paper's tooth, and smudges where a hand rested
  let grain = '';
  for (let i = 0; i < 700; i++) grain += `M${fx(r() * W)} ${fx(r() * H)}h.01`;
  let art = `<path d="${grain}" style="stroke:#fff;stroke-opacity:.09;stroke-width:1.300;stroke-linecap:round"/>`;
  for (const [x, y, q, a] of [
    [0.72, 0.36, 0.4, -24],
    [0.16, 0.3, 0.3, 30],
    [0.4, 0.62, 0.36, 8],
    [0.9, 0.86, 0.3, -40],
  ])
    art += `<ellipse cx="${fx(W * x)}" cy="${fx(H * y)}" rx="${fx(M * q)}" ry="${fx(M * q * 0.42)}" transform="rotate(${a} ${fx(W * x)} ${fx(H * y)})" style="fill:url(#bc-smudge)"/>`;
  // the great circle, round the letters: smaller ones walked round it, and spokes
  const [cx, cy] = wide ? [W * 0.77, H * 0.59] : [W * 0.5, H * 0.785];
  const R = wide ? Math.min(H * 0.36, W * 0.21) : W * 0.47;
  layout.graphite = { cx, cy, R };
  let small = '';
  let spokes = '';
  for (let i = 0; i < 12; i++) {
    small += ring(...go(cx, cy, i * 30, R), R * (i % 2 ? 0.26 : 0.52));
    const [x, y] = go(cx, cy, i * 30, R * 1.2);
    spokes += `M${fx(cx)} ${fx(cy)}L${fx(x)} ${fx(y)}`;
  }
  /** The corners of a figure with n sides drawn inside the circle, the first at angle a0. */
  const figure = (n, a0) => closed(Array.from({ length: n }, (_, k) => go(cx, cy, a0 + (k * 360) / n, R)));
  art +=
    sketch(ring(cx, cy, R), 1.6, 0.6) +
    sketch(ring(cx, cy, R * 1.12), 0.9, 0.35) +
    sketch(small, 0.8, 0.3) +
    sketch(spokes, 0.7, 0.18) +
    `<path d="${figure(3, 0)}" style="fill:none;stroke:#f5b13d;stroke-opacity:.55;stroke-width:1.4"/><path d="${figure(4, 45)}" style="fill:none;stroke:#4fc3a1;stroke-opacity:.5;stroke-width:1.4"/>`;
  h += screen(art);
  // the ruler's marks round the outside, turning
  const Q = R * 1.2;
  let ticks = '';
  for (let i = 0; i < 120; i++) {
    const [x0, y0] = go(0, 0, i * 3, R * 1.12);
    const [x1, y1] = go(0, 0, i * 3, R * (i % 10 ? 1.145 : 1.185));
    ticks += `M${fx(x0)} ${fx(y0)}L${fx(x1)} ${fx(y1)}`;
  }
  const about = `${fx(-Q)} ${fx(-Q)} ${fx(Q * 2)} ${fx(Q * 2)}`;
  h += sprite('bg-spin-rev', cx - Q, cy - Q, Q * 2, Q * 2, about, sketch(ticks, 0.8, 0.4), { '--d': '200s' });
  // the solids, redrawn all the time, never quite the same: they jump a hair to and fro
  // (the less high a window that isn't wide, the smaller they are, and the cone stays left of the pencil:
  // tall is 0 for a square one and 1 for a phone's)
  const tall = Math.min(1, Math.max(0, H / M - 1) / 1.1);
  const part = 0.68 + 0.32 * tall;
  const solids = wide
    ? [
        ['ball', 0.08, 0.24, 0.11],
        ['box', 0.545, 0.2, 0.09],
        ['cone', 0.085, 0.8, 0.11],
        ['gem', 0.545, 0.76, 0.075],
      ]
    : [
        ['ball', 0.15, 0.1, 0.125 * part],
        ['box', 0.85, 0.19, 0.12 * part],
        ['cone', 0.08 + 0.035 * tall, 0.36 + 0.17 * tall, 0.105 * part],
        ['gem', 0.86, 0.53, 0.105 * part],
      ];
  solids.forEach(([kind, x, y, s], i) => {
    const q = M * s;
    h += sprite(
      'bc-boil',
      W * x - q * 1.9,
      H * y - q * 1.6,
      q * 3.8,
      q * 3.2,
      `${fx(-q * 1.9)} ${fx(-q * 1.6)} ${fx(q * 3.8)} ${fx(q * 3.2)}`,
      SOLIDS[kind](r, q, `bc-solid${i}`),
      { '--delay': `${-i * 0.35}s` }
    );
  });
  // what lies on the paper: a second pencil, the sharpener with its shavings, and the rubber with its crumbs
  /** A thing ([its outline, its picture] about (0, 0)) at (x, y), turned by `a`, `k` times its size, and its shadow. */
  const lay = (x, y, a, k, [outline, picture]) =>
    [
      [M * 0.009, M * 0.012, `<path d="${outline}" style="fill:#000;fill-opacity:.5"/>`],
      [0, 0, picture],
    ]
      .map(
        ([dx, dy, inner]) =>
          `<g transform="translate(${fx(x + dx)} ${fx(y + dy)}) rotate(${a}) scale(${fx(k)})">${inner}</g>`
      )
      .join('');
  const u = M / (wide ? 520 : 412);
  const long = M * (wide ? 0.44 : 0.6);
  const [px, py, pa] = wide ? [W * 0.27, H * 0.965, 72] : [W * 0.33, H * 0.968, -83];
  const half = long * 0.036;
  const outline = `M0 0L${fx(-half)} ${fx(-half * 4.2)}V${fx(-long)}H${fx(half)}V${fx(-half * 4.2)}Z`;
  let things = lay(px, py, pa, 1, [outline, pencil(long, GREEN, '#4fc3a1')]);
  const [sx, sy, sa] = wide ? [W * 0.215, H * 0.955, -8] : [W * 0.475, H * 0.966, 172];
  things += lay(sx, sy, sa, u * 0.72, SHARPENER);
  for (const [x, y, q, a, paint] of wide
    ? [
        [-0.06, -0.035, 21, 20, GREEN[1]],
        [-0.042, 0.03, 15, 140, YELLOW[1]],
        [0.02, -0.08, 16, 250, YELLOW[1]],
        [0.345, 0.015, 17, 80, GREEN[1]],
      ]
    : [
        [0.135, -0.014, 19, 20, GREEN[1]],
        [0.1, 0.018, 13, 140, YELLOW[1]],
        [0.22, 0.012, 15, 250, YELLOW[1]],
        [-0.41, -0.075, 17, 300, GREEN[1]],
      ])
    things += lay(sx + W * x, sy + H * y, a, u, shaving(r, q, paint));
  const [ex, ey, ea] = wide ? [W * 0.475, H * 0.95, -14] : [W * 0.885, H * 0.945, -20];
  let crumbs = '';
  for (let i = 0; i < 26; i++) {
    const [x, y] = go(ex, ey, between(r, 60, 300), u * between(r, 38, 66));
    crumbs += `M${fx(x)} ${fx(y)}l${fx(u * between(r, -4, 4))} ${fx(u * between(r, -2, 2))}`;
  }
  things += `<path d="${crumbs}" style="stroke:#d8d5cd;stroke-opacity:.7;stroke-width:${fx(u * 1.7)};stroke-linecap:round"/>${lay(ex, ey, ea, u * 0.86, RUBBER)}`;
  h += strip(things, H * (wide ? 0.74 : 0.84));
  // the yellow pencil going round the circle, the line fresh behind its point
  const [x0, y0] = go(0, 0, -70, R);
  let arc = '';
  // (the fresh line fades along its length: seven pieces, each fainter)
  for (let k = 0; k < 7; k++) {
    const [ax, ay] = go(0, 0, -k * 10, R);
    const [bx, by] = go(0, 0, -(k + 1) * 10 - 0.6, R);
    arc += `<path d="M${fx(ax)} ${fx(ay)}A${fx(R)} ${fx(R)} 0 0 0 ${fx(bx)} ${fx(by)}" style="fill:none;stroke:#ffc95e;stroke-opacity:${fx(0.95 - k * 0.13)};stroke-width:2.6"/>`;
  }
  const round = { '--d': '36s', '--delay': '-29s' };
  // (only the part the line is in, not the whole circle, is one moving piece)
  const box = [x0 - 6, -R - 6, -x0 + 12, y0 + R + 12];
  h += sprite('bg-spin', cx + box[0], cy + box[1], box[2], box[3], box.map(fx).join(' '), arc, {
    'transform-origin': `${fx(-box[0])}px ${fx(-box[1])}px`,
    transform: 'rotate(290deg)', // (where it and the pencil stay with motion reduced)
    ...round,
  });
  // the pencil: its point goes round, and it leans towards the middle of the
  // page all the way, as if held by someone sitting there
  const L = M * (wide ? 0.6 : 0.64);
  const [side, up, below] = [L * 0.56, L * 1.01, L * 0.05]; // how far its drawing goes from its point
  const place = {
    left: `${fx(cx - side)}px`,
    top: `${fx(cy - up)}px`,
    width: `${fx(side * 2)}px`,
    height: `${fx(up + below)}px`,
  };
  const point = `${fx(side)}px ${fx(up)}px`;
  h += el(
    'bc-draw',
    { ...place, 'transform-origin': point, '--R': `${fx(R)}px`, ...round },
    el(
      'bg-full bc-lean',
      { 'transform-origin': point, ...round },
      `<svg viewBox="${fx(-side)} ${fx(-up)} ${fx(side * 2)} ${fx(up + below)}" style="width:100%;height:100%">${pencil(L, YELLOW)}</svg>`
    )
  );
  return h;
}

/** Win: the drawing is coloured in, petal by petal, while the pencil races round it. */
function graphiteWin(r, W, H) {
  const M = Math.min(W, H);
  const { cx, cy, R } = layout.graphite;
  const cols = ['#f5b13d', '#4fc3a1', '#ff8a5c', '#6cb6ff', '#ffd27a', '#8fe3c8'];
  let h = '';
  // two rings of petals: [how many, from, to (parts of R), half as wide as this, when the ring starts]
  for (const [n, a, b, w, t0] of [
    [12, 0.12, 0.98, 0.15, 0.1],
    [12, 0.9, 1.62, 0.17, 0.75],
  ]) {
    for (let i = 0; i < n; i++) {
      const turn = i * (360 / n) + (t0 > 0.5 ? 15 : 0);
      const [A, B, w1] = [R * a, R * b, R * w];
      // coloured in from its foot to its tip in slanting strokes, not always up to the line
      let strokes = '';
      for (let k = 0; k <= 46; k++) {
        const right = k % 2;
        const t = Math.min(0.97, Math.max(0.03, k / 46 + (right ? 0.075 : -0.075)));
        const x = 3.9 * w1 * t * (1 - t) * (right ? 1 : -1) * between(r, 0.82, 1.02);
        const y = -A - (B - A) * (1.05 * t * (1 - t) ** 2 + 2.1 * t * t * (1 - t) + t ** 3);
        strokes += `${k ? 'L' : 'M'}${fx(x)} ${fx(y)}`;
      }
      const petal = `M0 ${fx(-A)}C${fx(-w1 * 1.3)} ${fx(-A - (B - A) * 0.35)} ${fx(-w1 * 1.3)} ${fx(-A - (B - A) * 0.7)} 0 ${fx(-B)}C${fx(w1 * 1.3)} ${fx(-A - (B - A) * 0.7)} ${fx(w1 * 1.3)} ${fx(-A - (B - A) * 0.35)} 0 ${fx(-A)}Z`;
      const c = cols[(i + (t0 > 0.5 ? 1 : 0)) % cols.length];
      h += sprite(
        'bc-colour',
        cx - w1,
        cy - B,
        w1 * 2,
        B - A,
        `${fx(-w1)} ${fx(-B)} ${fx(w1 * 2)} ${fx(B - A)}`,
        `<path d="${petal}" style="fill:${c};fill-opacity:.34;stroke:${c};stroke-width:1.6"/><path d="${strokes}" style="fill:none;stroke:${c};stroke-opacity:.6;stroke-width:${fx((B - A) * 0.026)};stroke-linejoin:round"/>`,
        {
          'transform-origin': `${fx(w1)}px ${fx(B)}px`,
          '--a': deg(turn),
          '--t': `${fx(t0 + i * 0.09)}s`,
        }
      );
    }
  }
  // crumbs of colour flying off
  for (let i = 0; i < 4; i++) {
    const bits = [];
    for (let k = 0; k < 14; k++) {
      const [x, y] = go(0, 0, r() * 360, M * between(r, 0.1, 0.34));
      const c = pick(r, cols);
      bits.push([x, y, M * between(r, 0.008, 0.018), `linear-gradient(${c}, ${c})`]);
    }
    h += cluster('bv-puff', ...go(cx, cy, i * 90 + 45, R), bits, {
      '--turn': deg(between(r, -50, 50)),
      '--d': '1.75s',
      '--t': `${fx(0.5 + i * 0.4)}s`,
    });
  }
  return h;
}

// ======================================================================
// Plum
// ======================================================================
// Three plums' flat colours: [the lobe in the light, the one in the shade, the shine]
const PLUMS = [
  ['#8a4fc7', '#6b35a3', '#cda6f2'],
  ['#b0467f', '#8c3068', '#f0a3c8'],
  ['#5f52bd', '#473a99', '#aaa1f0'],
];
const PLUM_EDGE = '#22132f'; // the dark line round each fruit, so a heap of them reads as fruit
const PLUM_SHAPE = 'M0 -41C10 -50 45 -46 46 -3C47 32 23 48 0 48C-23 48 -47 32 -46 -3C-45 -46 -10 -50 0 -41Z';
/**
 * A plum in a 100-wide drawing about (0, 0), in flat colours (i: which of PLUMS): two lobes, a
 * shine, and a `stalk`, unless it hangs from one.
 */
const plumFruit = (i = 0, stalk = true) => {
  const [lit, shade, shine] = PLUMS[i % PLUMS.length];
  return (
    (stalk
      ? `<path d="M1 -40Q1 -50 7 -57" style="fill:none;stroke:#8a7a4a;stroke-width:5;stroke-linecap:round"/>`
      : '') +
    `<path d="${PLUM_SHAPE}" style="fill:${lit}"/>` +
    `<path d="M0 -41C10 -50 45 -46 46 -3C47 32 23 48 0 48C27 30 27 -20 0 -41Z" style="fill:${shade}"/>` +
    `<path d="${PLUM_SHAPE}" style="fill:none;stroke:${PLUM_EDGE};stroke-width:3.4"/>` +
    `<path d="M-30 -4Q-31 -21 -19 -29" style="fill:none;stroke:${shine};stroke-width:7;stroke-linecap:round"/><circle cx="-29" cy="10" r="3.5" style="fill:${shine}"/>`
  );
};
// Half a plum with its cut side showing: skin, flesh, and the stone.
const PLUM_HALF =
  `<path d="${PLUM_SHAPE}" style="fill:${PLUMS[1][0]};stroke:${PLUM_EDGE};stroke-width:3.4"/>` +
  `<path d="M0 -34C9 -42 38 -38 39 -3C40 27 20 41 0 41C-20 41 -40 27 -39 -3C-38 -38 -9 -42 0 -34Z" style="fill:#f2a03d"/><path d="M0 -26C7 -32 30 -30 31 -2C32 22 16 33 0 33C-16 33 -32 22 -31 -2C-30 -30 -7 -32 0 -26Z" style="fill:#ffc566"/>` +
  `<path d="M0 -20C13 -20 18 -4 16 8C14 20 7 26 0 26C-7 26 -14 20 -16 8C-18 -4 -13 -20 0 -20Z" style="fill:#8a4d2b"/><path d="M0 -20C13 -20 18 -4 16 8C14 20 7 26 0 26C8 12 8 -8 0 -20Z" style="fill:#6b3819"/>`;
const PLUM_LEAVES = [
  ['#5a9a80', '#41775f'],
  ['#4c8a72', '#356653'],
  ['#7570a8', '#5a5588'],
];
/** A plum leaf growing up from (0, 0), L long: two flat halves and a rib. */
const plumLeaf = (L, [light, dark]) =>
  `<path d="M0 0C${fx(-L * 0.36)} ${fx(-L * 0.2)} ${fx(-L * 0.3)} ${fx(-L * 0.7)} 0 ${fx(-L)}Z" style="fill:${light}"/><path d="M0 0C${fx(L * 0.36)} ${fx(-L * 0.2)} ${fx(L * 0.3)} ${fx(-L * 0.7)} 0 ${fx(-L)}Z" style="fill:${dark}"/>`;
/** A laden branch from (0, 0), L long, reaching to the right and drooping. */
function plumBough(r, L) {
  const at = (t) => [L * t, L * (0.02 + 0.3 * t * t)]; // along the branch, `t` of the way
  const [ex, ey] = at(1);
  let leaves = '';
  for (let i = 0; i < 15; i++) {
    const [x, y] = at(0.1 + (i / 14) * 0.92);
    const a = (i % 2 ? 1 : -1) * between(r, 25, 80) + (i % 2 ? 80 : 20);
    leaves += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(a)})">${plumLeaf(L * between(r, 0.17, 0.25), pick(r, PLUM_LEAVES))}</g>`;
  }
  // the wood, moonlit along its top, with a twig here and there
  const under = `Q${fx(L * 0.5)} ${fx(L * 0.075)} ${fx(-L * 0.1)} ${fx(L * 0.045)}Z`;
  let twigs = '';
  for (const [t, a, k] of [
    [0.22, 38, 0.17],
    [0.47, 58, 0.14],
    [0.68, 60, 0.12],
  ]) {
    const [x, y] = at(t);
    const [x1, y1] = go(x, y, a, L * k);
    twigs += `M${fx(x)} ${fx(y)}Q${fx(x + L * k * 0.5)} ${fx(y - L * k * 0.1)} ${fx(x1)} ${fx(y1)}`;
  }
  const wood =
    `<path d="${twigs}" style="fill:none;stroke:#5a3653;stroke-width:${fx(L * 0.016)};stroke-linecap:round"/>` +
    `<path d="M${fx(-L * 0.1)} ${fx(-L * 0.045)}Q${fx(L * 0.5)} ${fx(L * 0.02)} ${fx(ex)} ${fx(ey)}${under}" style="fill:#7d5070"/>` +
    `<path d="M${fx(-L * 0.1)} ${fx(-L * 0.008)}Q${fx(L * 0.5)} ${fx(L * 0.048)} ${fx(ex)} ${fx(ey)}${under}" style="fill:#5a3653"/>`;
  let fruit = '';
  [0.16, 0.38, 0.6, 0.86, 0.27, 0.72].forEach((t, i) => {
    const [x, y] = at(t);
    const S = L * between(r, 0.22, 0.26);
    const drop = L * (i > 3 ? 0.27 : between(r, 0.09, 0.13));
    fruit += `<path d="M${fx(x)} ${fx(y)}V${fx(y + drop)}" style="fill:none;stroke:#8a7a4a;stroke-width:${fx(L * 0.012)}"/>${put(plumFruit(i, false), x, y + drop + S * 0.4, S / 100)}`;
  });
  let over = '';
  for (const t of [0.2, 0.5, 0.95]) {
    const [x, y] = at(t);
    over += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(between(r, 130, 200))})">${plumLeaf(L * 0.19, PLUM_LEAVES[0])}</g>`;
  }
  return leaves + wood + fruit + over;
}

/** The orchard's moon, q from its middle (x, y) to its edge: its far side a little darker, as the plums' are. */
function plumMoon(x, y, q) {
  let h = `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(q)}" style="fill:#fbe0ec"/>`;
  for (const [a, b, k] of [
    [-0.3, -0.2, 0.2],
    [0.25, 0.1, 0.26],
    [-0.1, 0.42, 0.15],
    [0.35, -0.4, 0.12],
    [-0.5, 0.2, 0.1],
  ])
    h += `<circle cx="${fx(x + a * q)}" cy="${fx(y + b * q)}" r="${fx(k * q)}" style="fill:#e6b8d8"/>`;
  return `${h}<path d="M${fx(x + q * 0.45)} ${fx(y - q * 0.893)}A${fx(q)} ${fx(q)} 0 0 1 ${fx(x - q * 0.2)} ${fx(y + q * 0.98)}A${fx(q * 1.06)} ${fx(q * 1.06)} 0 0 0 ${fx(x + q * 0.45)} ${fx(y - q * 0.893)}Z" style="fill:#c98fc4;fill-opacity:.42"/>`;
}
/** A flat cloud in a 100 x 40 box. o: how strong. */
const plumCloud = (o) =>
  `<path d="M8 34a7 7 0 0 1 0-14H18A13 13 0 0 1 42 13A10 10 0 0 1 60 16A8 8 0 0 1 72 20H92a7 7 0 0 1 0 14Z" style="fill:#7a4f95;fill-opacity:${o}"/><path d="M8 34a7 7 0 0 1-6-4H98a7 7 0 0 1-6 4Z" style="fill:#4d2f6b;fill-opacity:${o}"/>`;
/** A round-headed tree, s tall, its foot at (x, y). side: 1 if the moon is to its right, -1 to its left; fruit: whether it has any. */
function plumTree(r, x, y, s, side, [dark, lit], fruit) {
  let h = `<path d="M${fx(x - s * 0.05)} ${fx(y)}L${fx(x - s * 0.03)} ${fx(y - s * 0.5)}H${fx(x + s * 0.03)}L${fx(x + s * 0.05)} ${fx(y)}Z" style="fill:${dark}"/>`;
  const head = [
    [-0.25, -0.58, 0.24],
    [0.26, -0.6, 0.25],
    [0, -0.75, 0.32],
    [0.05, -0.5, 0.26],
  ];
  // (a faint edge all round, so that it stands out from a tree behind it)
  h += `<path d="${head.map(([a, b, k]) => ring(x + a * s, y + b * s, k * s + s * 0.008)).join('')}" style="fill:${mix(dark, lit, 0.42)}"/>`;
  for (const [a, b, k] of head)
    h += `<path d="${ring(x + a * s, y + b * s, k * s)}" style="fill:${lit}"/><path d="${ring(x + a * s - side * s * 0.02, y + b * s + s * 0.018, k * s)}" style="fill:${dark}"/>`;
  if (fruit)
    for (let i = 0; i < 9; i++) {
      const [px, py] = go(x, y - s * 0.62, i * 137, s * 0.34 * Math.sqrt((i + 0.6) / 9));
      const q = s * 0.036;
      h += `<circle cx="${fx(px)}" cy="${fx(py)}" r="${fx(q)}" style="fill:${pick(r, ['#6b3a86', '#7c3a66', '#4c4290'])}"/><circle cx="${fx(px + side * q * 0.36)}" cy="${fx(py - q * 0.36)}" r="${fx(q * 0.3)}" style="fill:#c79adf"/>`;
    }
  return h;
}
/** A picker's ladder from its foot [x0, y0] up to [x1, y1], w wide at the foot. */
function plumLadder([x0, y0], [x1, y1], w) {
  let rungs = '';
  for (let i = 1; i < 8; i++) {
    const t = i / 8;
    const [x, y, half] = [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, (w / 2) * (1 - t * 0.35)];
    rungs += `M${fx(x - half)} ${fx(y - half * 0.3)}L${fx(x + half)} ${fx(y + half * 0.3)}`;
  }
  /** One of its two long sides. */
  const rail = (k) =>
    `M${fx(x0 + (w / 2) * k)} ${fx(y0 + w * 0.15 * k)}L${fx(x1 + w * 0.33 * k)} ${fx(y1 + w * 0.1 * k)}`;
  return `<path d="${rungs}" style="stroke:#9a6f8e;stroke-width:${fx(w * 0.13)}"/><path d="${rail(-1)}${rail(1)}" style="stroke:#b98aa6;stroke-width:${fx(w * 0.18)};stroke-linecap:round"/>`;
}
/** A crate of plums, w wide, its bottom left corner at (x, y). */
function plumCrate(x, y, w) {
  let h = '';
  for (let i = 0; i < 5; i++)
    h += put(plumFruit(i), x + w * (0.14 + 0.178 * i), y - w * (0.385 + 0.045 * (i % 2)), (w * 0.27) / 100);
  /** Three boards across it, one above another. */
  const boards = [0.31, 0.186, 0.063].map((k) => `M${fx(x)} ${fx(y - w * k)}h${fx(w)}`).join('');
  return `${h}<path d="M${fx(x)} ${fx(y - w * 0.37)}h${fx(w)}v${fx(w * 0.37)}h${fx(-w)}Z" style="fill:#5d3b56"/><path d="${boards}" style="stroke:#8a5f7e;stroke-width:${fx(w * 0.086)};stroke-linecap:butt"/><path d="M${fx(x + w * 0.05)} ${fx(y)}v${fx(-w * 0.37)}M${fx(x + w * 0.95)} ${fx(y)}v${fx(-w * 0.37)}" style="stroke:#a37896;stroke-width:${fx(w * 0.07)};stroke-linecap:butt"/>`;
}
/** A lantern on a string, in a 20 x 54 box from (-10, -40). */
const PLUM_LANTERN =
  '<path d="M0-40V-16" style="stroke:#8a7a4a;stroke-width:1.2"/><path d="M-5-10Q-5-17 0-17T5-10" style="stroke:#e0b46a;stroke-width:1.4"/><path d="M-6-10H6L7-7H-7ZM-7 9H7L8 13H-8Z" style="fill:#b98044"/><path d="M-6-7H6V9H-6Z" style="fill:#ffd98a"/><path d="M0-4Q4 1 0 6Q-4 1 0-4Z" style="fill:#fff6dc"/><path d="M-6-7V9M6-7V9" style="stroke:#8f5f30;stroke-width:1.4"/>';

/**
 * Plum: an orchard under a full moon: boughs of ripe plums rocking overhead,
 * more heaped along the bottom, clouds sailing past the moon, a lantern left
 * hanging where someone was picking, and a few leaves coming down.
 */
function plum(r) {
  const { W, H, M, wide } = view();
  const mr = M * (wide ? 0.15 : 0.2);
  // (it's clear of the ground behind the trees)
  const [mx, my] = wide ? [W * 0.575, H * 0.36] : [W * 0.68, Math.min(H * 0.53, H * 0.68 - mr * 1.05)];
  layout.plum = { mx, my, mr };
  let h = el('bg-glow', {
    background: `radial-gradient(circle at ${fx(mx)}px ${fx(my)}px, rgba(255, 190, 225, 0.42), rgba(170, 100, 220, 0.22) ${fx(mr * 2.1)}px, transparent ${fx(mr * 4.4)}px), linear-gradient(#1a1130, #2a1b45 50%, #3a2350 78%, #22132f)`,
  });
  let sky = '';
  for (let i = 0; i < 80; i++)
    sky += `<circle cx="${fx(r() * W)}" cy="${fx(r() * H * 0.75)}" r="${fx(between(r, 0.5, 1.5))}" style="fill:#f8e6ff;fill-opacity:${fx(between(r, 0.2, 0.7))}"/>`;
  sky += plumMoon(mx, my, mr);
  h += screen(sky);
  // flat clouds, sailing slowly: [x, y (of the moon's size, from its middle), how wide, how strong]
  for (const [x, y, w, o] of [
    [-1.5, 0.42, 1.9, 0.9],
    [0.7, -0.62, 1.5, 0.6],
    [-3.4, -1.1, 1.7, 0.5],
  ]) {
    const S = mr * w;
    h += sprite(
      'bc-sail',
      mx + x * mr - S / 2,
      my + y * mr - S * 0.2,
      S,
      S * 0.4,
      '0 0 100 40',
      plumCloud(o),
      { '--far': `${fx(mr * 0.9)}px`, '--d': `${fx(46 / w)}s`, '--delay': `${fx(-r() * 40)}s` }
    );
  }
  // the orchard, two rows of it
  /**
   * n trees along y, between s0 and s1 tall (of the screen's shorter side), in `colours` ([dark,
   * lit]); fruit: with plums on them; clear: [from, to] in px, where none of them stands.
   */
  const row = (n, y, s0, s1, colours, fruit, clear = [0, 0]) =>
    // (each somewhere in its own n-th part of the width)
    Array.from({ length: n }, (_, i) => {
      const s = M * between(r, s0, s1);
      const x = (W * (i + between(r, 0.2, 0.8))) / n;
      const tree = plumTree(r, x, y + M * between(r, 0, 0.03), s, x < mx ? 1 : -1, colours, fruit);
      return x > clear[0] && x < clear[1] ? '' : tree;
    }).join('');
  /** Grass along a rise of the ground: tufts of blades standing up from y. */
  const grass = (y, tall, c) => {
    let d = '';
    for (let x = r() * 9; x < W; x += M * between(r, 0.02, 0.09))
      for (let i = -1; i < 2; i++)
        d += `M${fx(x + i * tall * 0.22 - tall * 0.09)} ${fx(y)}l${fx(tall * (0.09 + i * 0.3))} ${fx(-tall * between(r, 0.6, 1))}l${fx(tall * (0.09 - i * 0.3))} ${fx(tall)}Z`;
    return `<path d="${d}" style="fill:${c}"/>`;
  };
  const near = ['#25143a', '#543472'];
  let trees = row(Math.round((W / M) * 8), H * 0.715, 0.14, 0.2, ['#33204f', '#5a3a7c']);
  trees += land(
    [
      [0, H * 0.71],
      [W * 0.3, H * 0.7],
      [W * 0.7, H * 0.715],
      [W, H * 0.7],
    ],
    W,
    H,
    '#2b1a42'
  );
  // where someone was picking: a ladder up into a tree of its own, a crate of plums, and a lantern
  const [px, py, ps] = wide ? [W * 0.665, H * 0.812, M * 0.36] : [W * 0.2, H * 0.808, M * 0.42];
  trees += row(Math.round((W / M) * 4), H * 0.81, 0.3, 0.4, near, true, [px - ps * 0.6, px + ps * 0.6]);
  trees +=
    plumTree(r, px, py, ps, px < mx ? 1 : -1, near, true) +
    plumLadder([px + ps * 0.34, py + ps * 0.03], [px + ps * 0.12, py - ps * 0.62], ps * 0.11) +
    plumCrate(px - ps * 0.4, py + ps * 0.02, ps * 0.35);
  trees += land(
    [
      [0, H * 0.8],
      [W * 0.35, H * 0.815],
      [W * 0.7, H * 0.8],
      [W, H * 0.81],
    ],
    W,
    H,
    '#1f1130'
  );
  trees += grass(H * 0.815, M * 0.035, '#1f1130');
  h += strip(trees, H * 0.7 - M * 0.22);
  // the lantern, hung in the tree: its light breathes
  const [lx, ly] = [px - ps * 0.22, py - ps * 0.32];
  const glow = ps * 0.95;
  h += el('bc-lantern', {
    left: `${fx(lx - glow / 2)}px`,
    top: `${fx(ly - glow / 2)}px`,
    width: `${fx(glow)}px`,
    height: `${fx(glow)}px`,
  });
  h += sprite('', lx - ps * 0.05, ly - ps * 0.2, ps * 0.1, ps * 0.27, '-10 -40 20 54', PLUM_LANTERN);
  // the boughs: [x, y, length, turn, which way it reaches]
  const boughs = wide
    ? [
        [-0.02, 0.06, 0.62, 6, 1],
        [1.02, 0.03, 0.55, 4, -1],
      ]
    : [
        [-0.05, 0.045, 0.62, 2, 1],
        [1.05, 0.085, 0.42, 0, -1],
      ];
  for (const [x, y, k, a, way] of boughs) {
    const L = M * k;
    const [near, reach] = [L * 0.3, L * 1.3];
    h += rocker(
      W * x,
      H * y,
      way > 0 ? [near, L * 0.45, reach, L * 0.95] : [reach, L * 0.45, near, L * 0.95],
      `<g transform="scale(${way} 1) rotate(${a})">${plumBough(r, L)}</g>`,
      { turn: 1.5, secs: between(r, 4.5, 6), delay: r() * 8 }
    );
  }
  // plums heaped at the bottom, one cut in half: [x (of W), y (of M, from the bottom), size]
  const heap = wide
    ? [
        [0.1, -0.12, 0.16],
        [0.06, 0.02, 0.17],
        [0.15, 0, 0.17],
        [0.22, 0.035, 0.14],
        [0.89, -0.12, 0.16],
        [0.93, 0.02, 0.18],
        [0.85, 0.02, 0.16],
        [0.77, 0.04, 0.13],
      ]
    : [
        [0.03, -0.13, 0.25],
        [0.2, -0.05, 0.25],
        [0.37, 0.02, 0.23],
        [0.52, 0.045, 0.21],
        [0.98, -0.16, 0.26],
        [0.83, -0.04, 0.27],
        [0.68, 0.035, 0.23],
        [0.05, 0.05, 0.27],
        [0.99, 0.045, 0.27],
      ];
  // (smaller in a window that's nearly square, or they'd hide the crate and the trees)
  const snug = wide ? 1 : Math.min(1, Math.max(0.62, H / (M * 1.6)));
  let pile = '';
  for (let i = 0; i < 9; i++)
    pile += `<g transform="translate(${fx(W * pick(r, [0.02, 0.1, 0.25, 0.75, 0.9, 0.98]))} ${fx(H - M * snug * between(r, 0.02, 0.14))}) rotate(${fx(between(r, -75, 75))})">${plumLeaf(M * snug * between(r, 0.16, 0.22), pick(r, PLUM_LEAVES))}</g>`;
  for (const [i, [x, y, s]] of heap.entries()) {
    const cut = i === (wide ? 7 : 6);
    pile += `<g transform="translate(${fx(W * x)} ${fx(H + M * snug * (y - 0.07))}) rotate(${fx(cut ? 14 : between(r, -34, 34))}) scale(${fx((M * s * snug) / 100)})">${cut ? PLUM_HALF : plumFruit(i)}</g>`;
  }
  h += strip(pile, H - M * 0.42);
  // leaves on their way down, and sparks of light drifting among the trees
  for (let i = 0; i < 4; i++)
    h += drifter(
      r,
      {
        x: between(r, 4, 92),
        size: between(r, 4, 5.6),
        fall: [20, 32],
        sway: [3, 5],
        swayX: between(r, 3, 7),
        turn: [between(r, -70, -20), between(r, 30, 90)],
        inner: 'bx-tumble',
        op: 0.9,
      },
      `<svg viewBox="-10 -21 20 22">${plumLeaf(20, pick(r, PLUM_LEAVES))}</svg>`
    );
  for (let i = 0; i < 9; i++)
    h += el('bg-shape bg-firefly bc-spark', {
      left: `${fx(r() * 100)}%`,
      top: `${fx(between(r, 48, 90))}%`,
      '--dx': `${fx(between(r, -7, 7))}vmin`,
      '--dy': `${fx(between(r, -8, 4))}vmin`,
      ...timing(r, 5, 9),
    });
  return h;
}

/** Win: a shower of plums comes tumbling down, leaves with them, and the moon flares. */
function plumWin(r, W, H) {
  const M = Math.min(W, H);
  const { mx, my, mr } = layout.plum;
  const S = mr * 6;
  let h = el('bc-flare bc-pinkflare', {
    left: `${fx(mx - S / 2)}px`,
    top: `${fx(my - S / 2)}px`,
    width: `${fx(S)}px`,
    height: `${fx(S)}px`,
  });
  const n = 18;
  for (let i = 0; i < n; i++) {
    const s = M * between(r, 0.11, 0.2);
    const leaf = i % 4 === 3;
    const x = W * ((i * 0.618 + r() * 0.06) % 1);
    h += sprite(
      'bc-tumble',
      x - s * 0.6,
      -s * 1.4,
      s * 1.2,
      s * 1.2,
      '-60 -62 120 120',
      leaf ? put(plumLeaf(100, PLUM_LEAVES[i % 3]), 0, 50, 1) : i % 7 === 2 ? PLUM_HALF : plumFruit(i),
      {
        '--fall': `${fx(H + s * 2.8)}px`,
        '--dx': `${fx(M * between(r, -0.12, 0.12))}px`,
        '--spin': deg(between(r, 160, 420) * (r() < 0.5 ? -1 : 1)),
        '--d': `${fx(between(r, 1.4, 1.9))}s`,
        '--t': `${fx(i * 0.11)}s`,
      }
    );
  }
  return h;
}

// ======================================================================
// Noir
// ======================================================================
// A coffee cup with steam, as the line of a neon sign, about (0, 0) and 50 across.
const CUP =
  'M-18 -6H14V8Q14 20 2 20H-6Q-18 20 -18 8ZM14 -2Q26 -3 24 6T13 12M-24 27H20M-10 -14Q-14 -20 -9 -25T-8 -35M3 -14Q-1 -20 4 -25T5 -35';
// A long coat, a hat and an umbrella for somebody 222 tall on (0, 0), the light coming from their right:
// the legs and the coat; its collar; the hat; the umbrella's stick, and the rest of it; and the arm that
// holds it, with the light down the front of them all.
const LONG_COAT =
  '<path d="M-17 0C-17-4-13-7-7-7H-3V0ZM2 0V-7H9C14-7 20-4 21 0Z" style="fill:#0b0d0e"/><path d="M-14-5L-15-42H16L13-5H4L1-36L-4-5Z" style="fill:#090b0c"/><path d="M-17-88C-20-70-27-52-29-37Q-14-31 0-34Q14-31 28-38C26-53 20-70 17-88Z" style="fill:#0f1314"/>' +
  '<path d="M-21-127C-17-135-9-138 0-138C9-138 17-135 21-127C24-114 20-99 17-88H-17C-21-99-25-114-21-127Z" style="fill:#101415"/><path d="M2-88C3-70 4-52 3-34" style="fill:none;stroke:#2c383b;stroke-width:1.400"/><path d="M-17.500-92H17.500L17-85H-17Z" style="fill:#1d2527"/>' +
  '<path d="M-3-93.500h7v10h-7z" style="fill:none;stroke:#6f8a90;stroke-width:1.300"/><path d="M-18-124C-25-112-28-104-27-95L-19-80" style="fill:none;stroke:#14191a;stroke-width:10.500"/><path d="M-22-122C-29-111-32-103-31-95" style="fill:none;stroke:#46575b;stroke-width:1"/><path d="M-8-138L-7-152H8L9-138Z" style="fill:#0b0d0e"/>';
const COLLAR = '<path d="M-15-132L-11-151L-1-140L10-150L15-131L4-134Z" style="fill:#161c1d"/>';
const FEDORA =
  '<path d="M-20-160C-10-166 12-167 23-159C24-156 20-155 16-155.500C4-158-8-158-17-155C-22-155-22-158-20-160Z" style="fill:#121718"/><path d="M-11-160C-13-173-7-179-1-175C5-180 13-175 12-160C4-163-4-163-11-160Z" style="fill:#121718"/>' +
  '<path d="M-11.500-162C-4-165 5-165 12-162V-158.500C4-161.500-4-161.500-11-158.500Z" style="fill:#33424580"/>';
const STICK =
  '<path d="M14-222V-104C14-97 23-97 23-104" style="fill:none;stroke:#5f7378;stroke-width:2.400"/>';
const UMBRELLA =
  '<path d="M-48-172Q-43-218 14-221Q71-218 76-172Q66-181 55-172Q45-182 34.500-172Q24-182 14-172Q4-182-6.500-172Q-17-182-27-172Q-38-181-48-172Z" style="fill:#0b0e0f"/><path d="M14-221Q-20-206-27-172M14-221Q0-200-6.500-172M14-221Q28-200 34.500-172M14-221Q48-206 55-172" style="fill:none;stroke:#2b373a;stroke-width:1.300"/>' +
  '<path d="M-48-172Q-43-218 14-221" style="fill:none;stroke:#3d4c50;stroke-width:1.400"/><path d="M14-221Q71-218 76-172" style="fill:none;stroke:url(#bc-edge);stroke-width:3.200"/><path d="M76-172Q66-181 55-172Q45-182 34.500-172" style="fill:none;stroke:#8fe3ef;stroke-opacity:.6;stroke-width:1.500"/>';
const HOLDING =
  '<path d="M18-124C27-116 31-108 28-101L15-106" style="fill:none;stroke:#171d1f;stroke-width:10.500"/><circle cx="14.500" cy="-107" r="5" style="fill:#2a3538"/>' +
  '<path d="M22.500-126C31-117 36-108 32-98L24-97.500M17-86C20-70 26-53 28-38Q21-34.500 14-34M15.500-32L13-7M17-5.500Q20-3.500 21 0" style="fill:none;stroke:#bff3fb;stroke-width:2.100"/>';
/** Somebody in all of that. behind: what's behind the coat (a tail, say); front: the head, the collar, the hat and the stick, in the order they cover each other; light: where the lamp shines on them. */
const underUmbrella = ({ behind = '', front, light }) =>
  `<g style="stroke-linejoin:round;stroke-linecap:round">${behind}${LONG_COAT}${front}${UMBRELLA}${HOLDING}${light}</g>`;
// A detective, a hound with a long muzzle and hanging ears, waiting in the rain.
const WAITING = underUmbrella({
  behind:
    '<path d="M-22-46C-38-44-49-54-46-72" style="fill:none;stroke:#3d4c50;stroke-width:6.600"/><path d="M-22-46C-38-44-49-54-46-72" style="fill:none;stroke:#101415;stroke-width:4.600"/>',
  front:
    STICK +
    COLLAR +
    '<path d="M-9-160C-11-149-8-140 0-137C7-135 13-137 19-140.5C27-140 35-143 37-149.5C38-155 34.500-158.500 29-158L13-162Z" style="fill:#35464d"/><path d="M37-149.500C35-143 27-140 19-140.500C13-137 7-135 0-137C8-139 14-144 21-146.500C27-147 33-146.500 37-149.500Z" style="fill:#1f2a2d"/>' +
    '<path d="M30.500-158.300C35-159.500 39.300-156.500 39-152.500C36.500-150.500 32-152 30.500-155Z" style="fill:#07090a"/><path d="M-5-161C-14-159-18-146-15-133C-13-127-6-128-4.500-135C-3-143 0-152 2-160Z" style="fill:#1a2224;stroke:#46575b;stroke-width:1"/><circle cx="13" cy="-155" r="1.300" style="fill:#dff9ff"/>' +
    FEDORA,
  light:
    '<path d="M12-160C13-173 8-178 3-177M25-158.600L31-159C36-160 40-156.500 39.300-152C38-146 35-142 28-140.700" style="fill:none;stroke:#bff3fb;stroke-width:1.700"/>',
});
// A car of the forties from the side, going right, 220 x 72 from (0, 0), its lamps lit.
const OLD_CAR =
  '<g style="stroke-linejoin:round;stroke-linecap:round"><path d="M4 57C3 47 7 41 18 38C32 34 46 31 60 29C70 13 86 6 110 6C131 6 144 13 155 28C177 29 198 32 207 39C213 44 214 51 213 57Z" style="fill:#0c1011"/><path d="M67 29C75 17 87 12 104 11.500V29ZM109 11.500C126 12 138 18 147 29H109Z" style="fill:#25363a"/>' +
  '<path d="M118 29C118 22 121 19 125 19C129 19 131 22 131 25L134 29ZM118 18.500Q125 15 133 18.500L131 20.500H119Z" style="fill:#070909"/><path d="M60 29H155M106.500 11V52M66 52C62 44 62 36 66 30M150 52C153 44 153 36 151 29" style="fill:none;stroke:#33434780;stroke-width:1"/>' +
  '<path d="M98 37h7M114 37h7" style="stroke:#9fc5cc;stroke-width:1.500"/><path d="M146 59C147 42 157 34 173 34C190 34 200 44 201 59Z" style="fill:#121819"/><path d="M18 59C19 43 28 36 42 36C57 36 67 44 69 59Z" style="fill:#121819"/><path d="M66 54.500H149V59H66Z" style="fill:#1c2527"/>' +
  '<path d="M66 54.500H149" style="stroke:#6f8a90;stroke-width:1"/><path d="M156 31C176 31.500 196 34 205 40" style="fill:none;stroke:#7d989e;stroke-width:1.200"/><path d="M60 29C70 13 86 6 110 6C131 6 144 13 155 28" style="fill:none;stroke:#a9ecf6;stroke-width:1.500"/>' +
  '<path d="M4 53C3 46 8 41 18 38C32 34 46 31 60 29" style="fill:none;stroke:#7d989e;stroke-width:1.200"/><path d="M146 59C147 42 157 34 173 34C190 34 200 44 201 59M18 59C19 43 28 36 42 36C57 36 67 44 69 59" style="fill:none;stroke:#8fb5bc;stroke-width:1.300"/>' +
  '<path d="M205 50C211 50 218 50 218 53S212 57 206 57M2 51H-3V56H4" style="fill:none;stroke:#b9ced2;stroke-width:2"/><path d="M206 41V49M209 42.500V49" style="stroke:#8fb5bc;stroke-width:1"/><circle cx="43.500" cy="59" r="13" style="fill:#050606;stroke:#46575b;stroke-width:1"/>' +
  '<circle cx="43.500" cy="59" r="8" style="fill:none;stroke:#a9bcc0;stroke-width:2.200"/><circle cx="43.500" cy="59" r="3" style="fill:#6f8a90"/><circle cx="174" cy="59" r="13" style="fill:#050606;stroke:#46575b;stroke-width:1"/><circle cx="174" cy="59" r="8" style="fill:none;stroke:#a9bcc0;stroke-width:2.200"/>' +
  '<circle cx="174" cy="59" r="3" style="fill:#6f8a90"/><circle cx="196" cy="41" r="5" style="fill:#fffbe6;stroke:#b9ced2;stroke-width:1.200"/><path d="M5 45h5v5h-6z" style="fill:#e2574c"/></g>';
// A water tank on a roof, 24 x 43, standing on (0, 0).
const WATER_TANK =
  '<path d="M-9 0L-7-16M9 0L7-16M0 0V-16M-8-7H8" style="stroke:#5f7378;stroke-opacity:.7;stroke-width:1"/><path d="M-10-16H10V-34H-10ZM-12-34L0-43L12-34Z" style="fill:#07090a;stroke:#5f7378;stroke-opacity:.7;stroke-width:1"/><path d="M-10-28H10M-10-22H10" style="stroke:#5f7378;stroke-opacity:.4;stroke-width:1"/>';
// The word HOTEL, 74 x 14, as the line of a neon sign.
const HOTEL =
  'M0 0V14M9 0V14M0 7H9M20.500 0A4.500 4.500 0 0 1 25 4.500V9.500A4.500 4.500 0 0 1 16 9.500V4.500A4.500 4.500 0 0 1 20.500 0ZM32 0H42M37 0V14M58 0H49V14H58M49 7H56M65 0V14H74';
/** A neon sign that follows the line `d`: the glass tube, white-hot, and its glow in `colour`. w: the tube's width. */
const neon = (d, colour, w) =>
  [
    [colour, 0.16, w * 4.7],
    [colour, 0.4, w * 2.6],
    [mix(colour, '#ffffff', 0.8), 1, w],
  ]
    .map(
      ([c, o, k]) =>
        `<path d="${d}" style="fill:none;stroke:${c};stroke-opacity:${o};stroke-width:${fx(k)};stroke-linecap:round;stroke-linejoin:round"/>`
    )
    .join('');
/** A half-raised blind across a window w wide, hanging h down, its slats `gap` apart: [the blind, only the light on its slats]. */
function slattedBlind(w, h, gap) {
  let slats = '';
  let light = '';
  for (let y = gap * 0.2; y < h - gap * 0.6; y += gap) {
    slats += `M-5 ${fx(y)}H${fx(w + 5)}V${fx(y + gap * 0.52)}H-5Z`;
    light += `M-5 ${fx(y + gap * 0.42)}H${fx(w + 5)}v${fx(gap * 0.1)}H-5Z`;
  }
  const rail = h - gap * 0.35;
  const cords = [0.17, 0.5, 0.83].map((k) => `M${fx(w * k)} 0V${fx(h)}`).join('');
  return [
    `<path d="${slats}" style="fill:#0a0d0e"/><path d="${light}" style="fill:#4a5b5f;fill-opacity:.55"/><path d="${cords}" style="stroke:#1d2628;stroke-width:${fx(gap * 0.07)}"/>` +
      `<path d="M-5 ${fx(rail)}H${fx(w + 5)}V${fx(h)}H-5Z" style="fill:#161c1e"/><path d="M-5 ${fx(h - gap * 0.05)}H${fx(w + 5)}" style="stroke:#6f8a90;stroke-opacity:.7;stroke-width:${fx(gap * 0.06)}"/>`,
    light + `M-5 ${fx(rail)}H${fx(w + 5)}V${fx(h)}H-5Z`,
  ];
}

/**
 * Noir: a black-and-white film, from the window of an office late at night: a
 * street lamp in the rain, a hound in a long coat waiting under an umbrella, a
 * few windows lit, steam from a grating, and neon signs. Nearly all of it is pure black,
 * which saves battery on OLED screens.
 */
function noir(r) {
  const { W, H, M, wide } = view();
  const gy = H * (wide ? 0.86 : 0.905); // where the pavement begins
  const [lx, ly] = wide ? [W * 0.605, H * 0.315] : [W * 0.77, H * 0.505]; // the lamp
  let h = defs(
    lin('bc-cone', [
      [0, '#d9f6ff', 0.42],
      [0.5, '#9fe6f2', 0.13],
      [1, '#7fdbe8', 0.05],
    ]) +
      lin(
        'bc-blind',
        [
          [0, '#c9f3fb', 0],
          [0.45, '#c9f3fb', 0.75],
          [0.6, '#c9f3fb', 0.75],
          [1, '#c9f3fb', 0],
        ],
        [0, 0, 1, 0]
      ) +
      rad('bc-pool', [
        [0, '#c9f3fb', 0.4],
        [1, '#7fdbe8', 0],
      ]) +
      lin(
        'bc-edge',
        [
          [0, '#8fe3ef', 0],
          [1, '#8fe3ef', 0.95],
        ],
        [0, 0, 1, 0]
      )
  );
  // the city: the edges of buildings, and the few windows still lit
  let edges = '';
  let unlit = '';
  let masts = '';
  let tanks = '';
  let sign = null; // the roof the hotel's sign stands on, over the letters: [x, y]
  let first = null; // the roof of the house on the left, where the café is
  const lit = ['', '', ''];
  const all = []; // every window, for the win: [x, y]
  const g = M * 0.028; // a window's size, about
  for (let x = -M * 0.02; x < W + 10;) {
    const w = M * between(r, 0.12, 0.22);
    const top = gy - M * between(r, 0.42, wide ? 0.62 : 0.78);
    first ??= top;
    const step = r() < 0.4 ? w * 0.22 : 0; // some are stepped at the top
    edges += `M${fx(x)} ${fx(gy)}V${fx(top + step)}${step ? `H${fx(x + step)}V${fx(top)}H${fx(x + w - step)}V${fx(top + step)}` : ''}H${fx(x + w)}V${fx(gy)}`;
    const roof = r();
    if (wide && !sign && x + w / 2 > W * 0.79) sign = [x + w / 2, top];
    else if (roof < 0.5) masts += `M${fx(x + w * 0.5)} ${fx(top)}v${fx(-M * 0.06)}`;
    else if (roof < 0.85) tanks += put(WATER_TANK, x + w * 0.5, top, M * 0.0021);
    for (let wx = x + g * 0.9; wx < x + w - g; wx += g * 1.3) {
      for (let wy = top + step + g; wy < gy - g * 2; wy += g * 1.7) {
        const k = r();
        const pane = `M${fx(wx)} ${fx(wy)}h${fx(g * 0.62)}v${fx(g * 0.9)}h${fx(-g * 0.62)}Z`;
        if (k < 0.075)
          lit[Math.floor(k * 40)] +=
            `<path d="${pane}" style="fill:${k < 0.055 ? '#ffd54f' : '#9fe9f3'};fill-opacity:${fx(between(r, 0.6, 0.95))}"/>`;
        else if (k < 0.3) unlit += pane;
        if (k < 0.4) all.push([wx, wy]);
      }
    }
    x += w + M * between(r, -0.005, 0.02);
  }
  const roofs = gy - M * 0.95;
  h += strip(
    `${tanks}<path d="${masts}" style="stroke:#5f7378;stroke-opacity:.55"/><path d="${edges}" style="fill:#050607;stroke:#5f7378;stroke-opacity:.55;stroke-width:1"/><path d="${unlit}" style="fill:#12181a"/>${lit[0]}`,
    roofs,
    gy + 2
  );
  layout.noir = { all, g, gy, lamp: [lx, ly] };
  // two thirds of the lit windows go off and come on again
  for (const [i, l] of lit.slice(1).entries())
    h += band(
      'bg-pulse bc-lamps',
      { '--o': 1, '--rs': 1, '--d': `${i ? 23 : 16}s`, '--delay': `${-i * 7 - 4}s` },
      l,
      roofs,
      gy + 2
    );
  // the hotel's sign, on its roof (there's only room for it on a wide screen)
  if (wide && sign) {
    const [sw, sh] = [M * 0.24, M * 0.1];
    const x = Math.min(sign[0] - sw / 2, W - sw - M * 0.05);
    const y = Math.max(sign[1] - sh * 1.1, H * 0.19);
    h += strip(
      `<path d="${[0.1, 0.37, 0.63, 0.9].map((k) => `M${fx(x + sw * k)} ${fx(y + sh * 0.3)}V${fx(sign[1])}`).join('')}M${fx(x + sw * 0.1)} ${fx(sign[1])}L${fx(x + sw * 0.37)} ${fx(y + sh * 0.6)}M${fx(x + sw * 0.9)} ${fx(sign[1])}L${fx(x + sw * 0.63)} ${fx(y + sh * 0.6)}" style="stroke:#3b4a4e;stroke-width:1.500"/>`,
      y,
      sign[1] + 2
    );
    h += sprite('bc-neon', x, y, sw, sh * 0.72, '-8 -7 90 28', neon(HOTEL, '#ffb02e', 1.7), {
      '--delay': '-6s',
    });
  }
  // (a win's lit windows and cars go in here, behind the street and the hound waiting)
  h += '<div class="bg-full bc-city"></div>';
  // the lamp's light, and the rain, which only shows where the light is
  const lb = gy + (H - gy) * 0.45;
  const spread = M * (wide ? 0.27 : 0.3);
  const cone = [lb - ly, M * 0.022]; // how high the cone of light is, and half its width at the top
  h += stays(
    screen(
      `<path d="M${fx(lx - cone[1])} ${fx(ly)}H${fx(lx + cone[1])}L${fx(lx + spread)} ${fx(lb)}H${fx(lx - spread)}Z" style="fill:url(#bc-cone)"/><ellipse cx="${fx(lx)}" cy="${fx(lb)}" rx="${fx(spread * 1.05)}" ry="${fx(M * 0.05)}" style="fill:url(#bc-pool)"/>`
    )
  );
  const edge = fx((1 - cone[1] / spread) * 50);
  h += el(
    'bc-cone',
    {
      left: `${fx(lx - spread)}px`,
      top: `${fx(ly)}px`,
      width: `${fx(spread * 2)}px`,
      height: `${fx(cone[0])}px`,
      'clip-path': `polygon(${edge}% 0, ${fx(100 - edge)}% 0, 100% 100%, 0 100%)`,
    },
    rainSheet(
      r,
      spread * 2,
      cone[0],
      M * 0.045,
      420,
      'stroke:#e6fbff;stroke-opacity:.6;stroke-width:1.1',
      0.55
    )
  );
  h += `<div class="bg-full bc-clip">${rainSheet(r, W, H, M * 0.055, 2600, 'stroke:#9fb6bb;stroke-opacity:.2;stroke-width:1', 0.8)}</div>`;
  // the wet street: the lamp's long streak in it, and two sets of glints taking turns
  let street = `<path d="M0 ${fx(gy)}H${fx(W)}" style="stroke:#6f8a90;stroke-opacity:.6;stroke-width:1.2"/><path d="M0 ${fx(gy + M * 0.022)}H${fx(W)}" style="stroke:#6f8a90;stroke-opacity:.25;stroke-width:1"/>`;
  street += `<ellipse cx="${fx(lx)}" cy="${fx(lb + M * 0.03)}" rx="${fx(M * 0.045)}" ry="${fx(M * 0.1)}" style="fill:url(#bc-pool)"/>`;
  const glints = ['', ''];
  for (let i = 0; i < 40; i++) {
    const y = gy + (H - gy) * between(r, 0.3, 1);
    const close = i < 22; // (under the lamp)
    const x = close ? lx + between(r, -1, 1) * spread * 0.7 : r() * W;
    const wd = M * between(r, 0.03, close ? 0.16 : 0.07);
    glints[i % 2] +=
      `<path d="M${fx(x - wd / 2)} ${fx(y)}h${fx(wd)}" style="stroke:${close ? '#c9f3fb' : pick(r, ['#ffd54f', '#4dd0e1', '#ffd54f'])};stroke-opacity:${fx(close ? between(r, 0.3, 0.7) : between(r, 0.2, 0.45))};stroke-width:${fx(between(r, 1, 2.2))};stroke-linecap:round"/>`;
  }
  // the lamp's post, beside its light, with the arm reaching over
  const pw = M * 0.012;
  const post = lx + M * 0.13;
  const arm = -1;
  street += `<path d="M${fx(post)} ${fx(gy + M * 0.02)}L${fx(post)} ${fx(ly - M * 0.02)}Q${fx(post)} ${fx(ly - M * 0.09)} ${fx(post + arm * M * 0.06)} ${fx(ly - M * 0.085)}Q${fx(lx)} ${fx(ly - M * 0.08)} ${fx(lx)} ${fx(ly - M * 0.03)}" style="fill:none;stroke:#3b4a4e;stroke-width:${fx(pw * 1.3)};stroke-linecap:round"/><path d="M${fx(post + arm * pw * 0.65)} ${fx(gy + M * 0.02)}V${fx(ly)}" style="stroke:#a9ecf6;stroke-opacity:.55;stroke-width:1.1"/><path d="M${fx(post - pw * 2.5)} ${fx(gy + M * 0.03)}h${fx(pw * 5)}l${fx(-pw)} ${fx(-M * 0.05)}h${fx(-pw * 3)}Z" style="fill:#20292b;stroke:#5f7378;stroke-opacity:.5"/>`;
  street += `<path d="M${fx(lx - M * 0.035)} ${fx(ly)}Q${fx(lx - M * 0.03)} ${fx(ly - M * 0.036)} ${fx(lx)} ${fx(ly - M * 0.036)}T${fx(lx + M * 0.035)} ${fx(ly)}Z" style="fill:#46575b"/><ellipse cx="${fx(lx)}" cy="${fx(ly + 1)}" rx="${fx(M * 0.028)}" ry="${fx(M * 0.011)}" style="fill:#f4feff"/>`;
  // a grating in the pavement, with steam coming out of it
  const [sx, sy] = [W * (wide ? 0.2 : 0.15), gy + (H - gy) * 0.36];
  let bars = '';
  for (let i = 0; i < 9; i++)
    bars += `M${fx(sx + M * (i * 0.012 - 0.048))} ${fx(sy - M * 0.008)}l${fx(M * (i - 4) * 0.001)} ${fx(M * 0.018)}`;
  street += `<path d="M${fx(sx - M * 0.056)} ${fx(sy - M * 0.01)}H${fx(sx + M * 0.056)}L${fx(sx + M * 0.064)} ${fx(sy + M * 0.012)}H${fx(sx - M * 0.064)}Z" style="fill:#0c1011;stroke:#5f7378;stroke-opacity:.6;stroke-width:1"/><path d="${bars}" style="stroke:#5f7378;stroke-opacity:.6;stroke-width:1.300"/>`;
  // the hound waiting, his picture upside down in the wet, and his shadow, long and away from the lamp
  const fs = (M * (wide ? 0.3 : 0.34)) / 200;
  const mx = W * (wide ? 0.487 : 0.4);
  const my = gy + (H - gy) * 0.3;
  street +=
    `<path d="M${fx(mx - 14 * fs)} ${fx(my)}L${fx(mx - M * 0.36)} ${fx(H)}H${fx(mx - M * 0.2)}L${fx(mx + 16 * fs)} ${fx(my)}Z" style="fill:#000;fill-opacity:.8"/>` +
    `<g style="opacity:.3">${put(WAITING, mx, my + 2, fs, -fs * 0.5)}</g>${put(WAITING, mx, my, fs)}`;
  h += strip(street, Math.min(ly - M * 0.12, my - 235 * fs));
  for (let k = 0; k < 2; k++) h += band('bv-shimmer', { '--delay': `${-k * 1.7}s` }, glints[k], gy);
  for (let i = 0; i < 3; i++) {
    const s = M * 0.15;
    h += el('bc-steam', {
      left: `${fx(sx - s / 2)}px`,
      top: `${fx(sy - s * 0.75)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--dx': `${fx(M * between(r, 0.04, 0.13))}px`,
      '--up': `${fx(-M * between(r, 0.26, 0.36))}px`,
      '--delay': `${fx(-i * 2.6)}s`,
      '--rs': fx(0.3 + i * 0.3),
    });
  }
  // rings where drops land in the wet
  for (let i = 0; i < 8; i++) {
    const s = M * between(r, 0.045, 0.08);
    const near = i < 4;
    h += el('bc-plip', {
      left: `${fx((near ? lx + between(r, -0.9, 0.9) * spread : W * r()) - s / 2)}px`,
      top: `${fx(gy + (H - gy) * between(r, 0.35, 0.95) - s * 0.15)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s * 0.3)}px`,
      '--o': near ? 0.9 : 0.45,
      '--delay': `${fx(-i * 0.31)}s`,
    });
  }
  // the café's neon sign, which flickers now and then
  const [nx, ns] = [W * (wide ? 0.06 : 0.13), M * 0.19];
  const ny = Math.max(H * (wide ? 0.5 : 0.56), first + M * 0.14); // (on the house, not over its roof)
  h += sprite('bc-neon', nx - ns / 2, ny - ns * 0.58, ns, ns, '-32 -41 64 74', neon(CUP, '#4dd0e1', 1.9), {
    '--delay': '0s',
  });
  // the blind at the top of the window: light slides along its slats as cars go by
  const [drop, gap] = [H * (wide ? 0.17 : 0.2), M * 0.046];
  const [blind, light] = slattedBlind(W, drop, gap);
  h += strip(blind, 0, drop + 2);
  const pass = M * 0.9;
  h += sprite(
    'bc-blinds',
    -pass,
    0,
    pass,
    drop,
    `0 0 ${fx(pass)} ${fx(drop)}`,
    `<path d="${light}" style="fill:url(#bc-blind)"/>`,
    { '--dx': `${fx(W + pass)}px` }
  );
  // and its cord
  const cord = M * 0.17;
  h += rocker(
    wide ? W - M * 0.035 : W * 0.945,
    drop - gap * 0.2,
    [M * 0.02, 0, M * 0.02, cord],
    `<path d="M0 0V${fx(cord * 0.8)}" style="stroke:#55686d;stroke-width:1.200"/><path d="M0 ${fx(cord * 0.78)}L${fx(M * 0.011)} ${fx(cord * 0.98)}H${fx(-M * 0.011)}Z" style="fill:#8fa6ab"/>`,
    { turn: 3, secs: 3.4 }
  );
  return h;
}

/** Win: cars go by, their lamps sweeping over the wet street, and every window in the city lights up behind them. */
function noirWin(r, W, H) {
  const M = Math.min(W, H);
  const { all, g, gy, lamp } = layout.noir;
  let h = litShapes(
    all.map(([x, y]) => [
      [
        [x, y],
        [x + g * 0.62, y],
        [x + g * 0.62, y + g * 0.9],
        [x, y + g * 0.9],
      ],
      x / W,
      r() < 0.75 ? '#ffd54f' : '#9fe9f3',
    ]),
    W,
    H,
    { secs: 2, o: 0.95, dur: 1.5 }
  );
  const S = M * 0.9;
  h += el('bc-flare bc-coolflare', {
    left: `${fx(lamp[0] - S / 2)}px`,
    top: `${fx(lamp[1] - S / 2)}px`,
    width: `${fx(S)}px`,
    height: `${fx(S)}px`,
  });
  // the cars: one each way, their light ahead of them, and their picture in the wet
  const k = (M * 0.78) / 220;
  const beam = 200;
  const box = [-8, 0, 228 + beam, 112];
  const light = `<defs>${lin(
    'bc-beam',
    [
      [0, '#f4fbff', 0.7],
      [0.2, '#dcf2fa', 0.26],
      [1, '#cfeaf4', 0],
    ],
    [0, 0, 1, 0]
  )}${rad('bc-lamp', [
    [0, '#ffffff', 1],
    [0.3, '#f6fbff', 0.6],
    [1, '#dcf2fa', 0],
  ])}</defs><path d="M198 38L${206 + beam} 12V76L198 45Z" style="fill:url(#bc-beam)"/><path d="M190 74H${200 + beam}L${180 + beam} 92L200 82Z" style="fill:url(#bc-beam);fill-opacity:.45"/>`;
  // (in the wet: only its outline and wheels)
  const wet =
    '<path d="M4 85C3 95 7 101 18 104C32 108 46 111 60 113H155C177 113 198 110 207 103C213 98 214 91 213 85Z" style="fill:#0c1011"/><path d="M146 83C147 100 157 108 173 108C190 108 200 98 201 83M18 83C19 99 28 106 42 106C57 106 67 98 69 83" style="stroke:#2c383b;stroke-width:1.300"/><path d="M30.500 83a13 13 0 1 0 26 0a13 13 0 1 0-26 0M161 83a13 13 0 1 0 26 0a13 13 0 1 0-26 0" style="fill:#050606;stroke:#3a484b;stroke-width:2"/><circle cx="196" cy="100" r="5" style="fill:#6f8388"/>';
  const car = `${wet}${light}${OLD_CAR}<circle cx="196" cy="41" r="20" style="fill:url(#bc-lamp)"/>`;
  for (const [way, d, t] of [
    [1, 2.3, 0.1],
    [-1, 2.3, 1.3],
  ]) {
    const w = box[2] * k;
    h += sprite(
      'bc-drive',
      way > 0 ? -w : W,
      gy - 72 * k + M * 0.012,
      w,
      box[3] * k,
      box.join(' '),
      way > 0 ? car : `<g transform="translate(${212 + beam} 0) scale(-1 1)">${car}</g>`,
      { '--dx': `${fx(way * (W + w))}px`, '--d': `${d}s`, '--t': `${t}s` }
    );
  }
  return h;
}

export const CLASSIC_DESIGNS = { midnight, daylight, dusk, sage, clay, stone, graphite, plum, noir };

export const CLASSIC_WINS = {
  // (speed: the theme's own motion runs this much faster while the win plays)
  midnight: { speed: 4, draw: midnightWin, into: ['.bc-heavens', '.bc-turn'] },
  daylight: { speed: 3, draw: daylightWin },
  dusk: { speed: 9, draw: duskWin, into: '.bc-heavens' },
  sage: { speed: 2.5, draw: sageWin, into: ['.bc-behindcomb', '.bc-oncomb'] },
  clay: { speed: 3, draw: clayWin },
  stone: { speed: 3, draw: stoneWin, into: '.bc-ruin' },
  graphite: { speed: 7, draw: graphiteWin },
  plum: { speed: 2.5, draw: plumWin },
  noir: { speed: 1.6, draw: noirWin, into: '.bc-city' },
};

export const CLASSIC_SEEDS = {
  midnight: 20,
  daylight: 11,
  dusk: 14,
  sage: 15,
  clay: 16,
  stone: 19,
  graphite: 21,
  plum: 22,
  noir: 25,
};
