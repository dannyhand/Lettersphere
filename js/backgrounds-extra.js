// Animated backgrounds and win effects for the extra themes (the ones
// unlocked with theme tokens, see js/unlocks.js). Same rules as
// js/backgrounds.js: only transform and opacity animate (phones run that on the
// graphics chip), colours come from the theme's CSS variables, and layouts come
// from a seeded random generator so a theme always looks the same.
// Styles: css/backgrounds-extra.css (classes start with bx-).

import { fx, tint, el, timing, litWave, rings } from './bg-kit.js';

const pick = (r, list) => list[Math.floor(r() * list.length)];

// Layouts the win effects must line up with (set when the design is drawn).
const layout = {};
const between = (r, a, b) => a + r() * (b - a);
const deg = (d) => `${fx(d)}deg`;

/**
 * Something drifting across the screen: the outer element travels from --y0 to
 * --y1 (falling or rising) while the inner one sways and turns. --rs is where
 * it rests when motion is reduced.
 */
function drifter(
  r,
  { x, size, y0 = '-12vh', y1 = '112vh', fall, sway, swayX, turn = [0, 0], inner = 'bx-sway', op = 1 },
  svg
) {
  const r0 = turn[0];
  const r1 = turn[1];
  return el(
    'bx-fall',
    {
      left: `${fx(x)}%`,
      width: `${fx(size)}vmin`,
      height: `${fx(size)}vmin`,
      ...(op < 1 && { opacity: fx(op) }), // depth: the outer element only moves, so this sticks
      '--y0': y0,
      '--y1': y1,
      '--rs': fx(r()),
      ...timing(r, fall[0], fall[1]),
    },
    el(
      inner,
      {
        '--sx': `${fx(swayX)}vmin`,
        '--r0': deg(r0),
        '--r1': deg(r1),
        '--sd': `${fx(between(r, sway[0], sway[1]))}s`,
        '--sdelay': `${fx(-r() * sway[1])}s`,
      },
      svg
    )
  );
}

/** A full-screen SVG drawn in screen pixels (for designs that must line up with win effects). */
const screen = (inner, cls = 'bg-full') => `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;

// ---------------- shapes ----------------

/** A cherry petal (with its little notch), centred on 0,0, about 18 units tall. */
const PETAL = 'M0 9C-7 4-7-5-2.2-8.4L0-5.6 2.2-8.4C7-5 7 4 0 9Z';

/** A five-petal cherry blossom at x,y. */
function blossomFlower(x, y, s, rot, op) {
  let g = '';
  for (let k = 0; k < 5; k++) {
    g += `<path d="${PETAL}" transform="rotate(${k * 72}) translate(0 -8)" style="fill:var(--accent);fill-opacity:${op}"/>`;
  }
  g += `<circle r="3" style="fill:var(--accent-2);fill-opacity:${fx(op + 0.15)}"/>`;
  return `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(rot)}) scale(${fx(s)})">${g}</g>`;
}

/** A six-armed snowflake (viewBox -10..10). `detail` adds more branches. */
function snowflake(detail = false) {
  let arm = 'M0 0V-9M0-5-2.6-7.2M0-5 2.6-7.2M0-2.5-1.8-3.8M0-2.5 1.8-3.8';
  if (detail) arm += 'M0-7-1.6-8.6M0-7 1.6-8.6M-1.3-4.3-2.3-4.1M1.3-4.3 2.3-4.1';
  let d = '';
  for (let k = 0; k < 6; k++) d += `<path d="${arm}" transform="rotate(${k * 60})"/>`;
  if (detail) d += '<polygon points="0,-2 1.73,-1 1.73,1 0,2 -1.73,1 -1.73,-1"/>';
  return d;
}

/** A four-point sparkle (viewBox -10..10). */
const SPARKLE = 'M0-10C1 -2 2-1 10 0 2 1 1 2 0 10-1 2-2 1-10 0-2-1-1-2 0-10Z';

/** A soft cloud: puffs as overlapping blurry ellipses (CSS gradients), darker underneath. */
function softCloud(r) {
  const puffs = [];
  const n = 5;
  for (let i = 0; i < n; i++) {
    const x = 14 + (i / (n - 1)) * 72 + between(r, -5, 5);
    const w = 18 + Math.sin((i / (n - 1)) * Math.PI) * 16 + r() * 6;
    const y = 62 - Math.sin((i / (n - 1)) * Math.PI) * 18;
    puffs.push(
      `radial-gradient(ellipse ${fx(w)}% ${fx(w * 1.5)}% at ${fx(x)}% ${fx(y)}%, ${tint('surface-2', 70)} 30%, transparent 70%)`
    );
    puffs.push(
      `radial-gradient(ellipse ${fx(w)}% ${fx(w * 1.2)}% at ${fx(x)}% ${fx(y + 14)}%, rgba(0,0,0,.14) 20%, transparent 70%)`
    );
  }
  return puffs.join(',');
}

/** A jagged lightning bolt from (x, 0) down to y = len, with a branch or two (px). */
function bolt(r, x, len) {
  const step = (x0, y0, steps, spread) => {
    let d = `M${fx(x0)} ${fx(y0)}`;
    let cx = x0;
    let cy = y0;
    for (let i = 0; i < steps; i++) {
      cx += between(r, -spread, spread);
      cy += len / steps;
      d += `L${fx(cx)} ${fx(cy)}`;
    }
    return { d, cx, cy };
  };
  const main = step(x, 0, 10, 26);
  let d = main.d;
  for (let b = 0; b < 2; b++) {
    const at = 0.3 + r() * 0.4;
    const br = step(x + between(r, -30, 30), len * at, 4, 22);
    d += br.d.replace(/^M[^L]*/, `M${fx(x + between(r, -18, 18))} ${fx(len * at)}`);
  }
  return d;
}

/** A stained-glass rose window (viewBox -100..100): petals of coloured glass in dark leading. */
function roseWindow() {
  const lead = 'stroke:var(--bg);stroke-width:2.4;stroke-linejoin:round';
  const glass = ['accent', 'accent-2', 'text'];
  let g =
    '<circle r="96" style="fill:var(--surface-2);fill-opacity:.35;stroke:var(--accent);stroke-width:2;stroke-opacity:.5"/>';
  for (let k = 0; k < 12; k++) {
    const a = k * 30;
    const c = glass[k % 2];
    // a pointed petal from the middle ring out to the rim
    g += `<path d="M0-34C14-48 16-70 0-92-16-70-14-48 0-34Z" transform="rotate(${a})" style="fill:var(--${c});fill-opacity:.42;${lead}"/>`;
    g += `<circle cy="-82" r="6" transform="rotate(${a + 15})" style="fill:var(--${glass[(k + 1) % 3]});fill-opacity:.4;${lead}"/>`;
  }
  for (let k = 0; k < 8; k++) {
    g += `<path d="M0-8L9-30-9-30Z" transform="rotate(${k * 45})" style="fill:var(--${k % 2 ? 'accent-2' : 'accent'});fill-opacity:.5;${lead}"/>`;
  }
  g += `<circle r="9" style="fill:var(--accent-2);fill-opacity:.55;${lead}"/>`;
  g += `<circle r="34" style="fill:none;${lead}"/><circle r="96" style="fill:none;${lead}"/>`;
  return g;
}

/** A floating crystal, leaning `tilt` degrees: two lit faces and a bright edge. */
function crystal(c, tilt = 0) {
  return (
    `<svg viewBox="-14 -18 28 36"><g transform="rotate(${fx(tilt)})">` +
    `<polygon points="0,-16 -7,-7 -6,9 0,16" style="fill:var(--${c});fill-opacity:.75"/>` +
    `<polygon points="0,-16 7,-7 6,9 0,16" style="fill:var(--${c});fill-opacity:.38"/>` +
    '<polygon points="0,-16 -7,-7 0,-4 7,-7" style="fill:var(--text);fill-opacity:.35"/>' +
    '<path d="M0-16V16" style="stroke:var(--text);stroke-width:.6;stroke-opacity:.7"/>' +
    '</g></svg>'
  );
}

/** An airship in silhouette, lights in its gondola. */
const AIRSHIP =
  '<svg viewBox="-40 -20 80 40">' +
  '<ellipse cx="0" cy="-6" rx="30" ry="10" style="fill:var(--surface-2)"/>' +
  '<path d="M-24-6H24" style="stroke:var(--muted);stroke-width:.8;stroke-opacity:.5"/>' +
  '<polygon points="-27,-6 -37,-15 -34,-6 -37,3" style="fill:var(--surface-2)"/>' +
  '<path d="M-10 3L-7 11M10 3L7 11" style="stroke:var(--muted);stroke-width:.8"/>' +
  '<rect x="-9" y="10" width="18" height="5" rx="1.5" style="fill:var(--surface-2)"/>' +
  '<circle cx="-4" cy="12.5" r="1" style="fill:var(--accent-2)"/><circle cx="0" cy="12.5" r="1" style="fill:var(--accent-2)"/><circle cx="4" cy="12.5" r="1" style="fill:var(--accent-2)"/>' +
  '</svg>';

// ---------------- designs ----------------

export const EXTRA_DESIGNS = {
  // Two flowering cherry boughs swaying in the top corners, petals tumbling down.
  blossom(r) {
    const bough = (flip) => {
      let flowers = '';
      const pts = [
        [70, 52],
        [120, 70],
        [150, 44],
        [205, 98],
        [240, 76],
        [270, 130],
        [300, 112],
        [180, 140],
        [95, 30],
        [330, 150],
      ];
      for (const [x, y] of pts) {
        flowers += blossomFlower(
          x + between(r, -6, 6),
          y + between(r, -6, 6),
          between(r, 0.8, 1.35),
          r() * 72,
          fx(between(r, 0.4, 0.62))
        );
      }
      for (let i = 0; i < 9; i++) {
        flowers += blossomFlower(
          between(r, 40, 340),
          between(r, 30, 160),
          between(r, 0.4, 0.6),
          r() * 72,
          0.3
        );
      }
      const branch =
        `<path d="M-20 10C60 30 120 50 180 80S290 120 360 160" style="fill:none;stroke:var(--text);stroke-opacity:.2;stroke-width:7;stroke-linecap:round"/>` +
        `<path d="M110 52C130 30 150 26 175 20M200 88C215 110 235 120 262 126M70 36C80 60 95 70 110 80M265 118C280 100 300 98 320 92" style="fill:none;stroke:var(--text);stroke-opacity:.17;stroke-width:3.5;stroke-linecap:round"/>`;
      return el(
        `bx-bough ${flip ? 'bx-bough-r' : ''}`,
        { '--d': `${fx(between(r, 9, 13))}s`, '--delay': `${fx(-r() * 10)}s` },
        `<svg viewBox="0 0 400 220"${flip ? ' style="transform:scaleX(-1)"' : ''}>${branch}${flowers}</svg>`
      );
    };
    let h = '';
    // soft dreamy light
    for (let i = 0; i < 5; i++) {
      const s = between(r, 26, 48);
      h += el('bg-shape bg-float', {
        left: `${fx(r() * 90)}%`,
        top: `${fx(20 + r() * 75)}%`,
        width: `${fx(s)}vmin`,
        height: `${fx(s)}vmin`,
        'border-radius': '50%',
        background: `radial-gradient(closest-side, ${tint(i % 2 ? 'accent' : 'accent-2', 9)}, transparent)`,
        '--dx': `${fx(between(r, -6, 6))}vmin`,
        '--dy': `${fx(between(r, -6, 6))}vmin`,
        ...timing(r, 24, 40),
      });
    }
    h += bough(false) + bough(true);
    for (let i = 0; i < 28; i++) {
      const s = between(r, 2.6, 5.4);
      const t0 = r() * 360;
      h += drifter(
        r,
        {
          x: r() * 100,
          size: s,
          fall: [14 + (5.4 - s) * 4, 24 + (5.4 - s) * 5],
          sway: [2.6, 5.5],
          swayX: between(r, 3, 8),
          turn: [t0, t0 + between(r, 140, 300)],
          inner: 'bx-tumble',
        },
        `<svg viewBox="-10 -10 20 20"><path d="${PETAL}" style="fill:var(--accent);fill-opacity:${fx(between(r, 0.38, 0.7))}"/></svg>`
      );
    }
    return h;
  },

  // Snow falling over a faceted ice field, with a slow glint crossing the ice.
  glacier(r) {
    // low-poly ice: a ridge across the bottom, filled with triangles
    let ice = '';
    const top = [];
    for (let x = 0; x <= 1000; x += 100) top.push([x, between(r, 130, 290)]);
    for (let i = 0; i < top.length - 1; i++) {
      const [x0, y0] = top[i];
      const [x1, y1] = top[i + 1];
      const mid = [(x0 + x1) / 2 + between(r, -10, 10), between(r, 300, 360)];
      const shade = (o, c = 'accent') => `style="fill:var(--${c});fill-opacity:${fx(o)}"`;
      ice += `<polygon points="${x0},${fx(y0)} ${x1},${fx(y1)} ${fx(mid[0])},${fx(mid[1])}" ${shade(between(r, 0.08, 0.16))}/>`;
      ice += `<polygon points="${x0},${fx(y0)} ${fx(mid[0])},${fx(mid[1])} ${x0},400" ${shade(between(r, 0.05, 0.1))}/>`;
      ice += `<polygon points="${x1},${fx(y1)} ${fx(mid[0])},${fx(mid[1])} ${x1},400" ${shade(between(r, 0.04, 0.09), 'accent-2')}/>`;
      ice += `<polygon points="${fx(mid[0])},${fx(mid[1])} ${x0},400 ${x1},400" ${shade(between(r, 0.1, 0.18))}/>`;
    }
    let h = el('bg-glow', {
      background: `radial-gradient(ellipse at 80% 0%, ${tint('accent-2', 12)}, transparent 60%)`,
    });
    h += el(
      'bx-ice',
      {},
      `<svg viewBox="0 0 1000 400" preserveAspectRatio="none"><g style="stroke:#fff;stroke-opacity:.35;stroke-width:1;stroke-linejoin:round">${ice}</g></svg>`
    );
    // the glint over the ice fades in from above (no hard top edge)
    h += el('bg-sweep', {
      '--d': '14s',
      top: '45%',
      '-webkit-mask-image': 'linear-gradient(transparent, #000 40%)',
      'mask-image': 'linear-gradient(transparent, #000 40%)',
      background: `linear-gradient(100deg, transparent 20%, ${tint('accent', 12)}, rgba(255,255,255,.35), transparent 80%)`,
    });
    for (let i = 0; i < 12; i++) {
      const s = between(r, 1.2, 2.4);
      h += el(
        'bg-shape bg-twinkle',
        {
          left: `${fx(r() * 100)}%`,
          top: `${fx(between(r, 62, 96))}%`,
          width: `${fx(s)}vmin`,
          height: `${fx(s)}vmin`,
          ...timing(r, 2.5, 5),
        },
        `<svg viewBox="-10 -10 20 20"><path d="${SPARKLE}" style="fill:#fff"/></svg>`
      );
    }
    for (let i = 0; i < 30; i++) {
      const s = between(r, 1.8, 6);
      h += drifter(
        r,
        {
          x: r() * 100,
          size: s,
          fall: [18 + (6 - s) * 5, 28 + (6 - s) * 6],
          sway: [4, 8],
          swayX: between(r, 2, 6),
          turn: [0, between(r, 60, 180)],
        },
        `<svg viewBox="-10 -10 20 20"><g style="fill:none;stroke:var(--accent);stroke-opacity:${fx(0.3 + s / 14)};stroke-width:1;stroke-linecap:round">${snowflake(s > 3.6)}</g></svg>`
      );
    }
    return h;
  },

  // A giant sunflower head turning slowly in the bottom-left corner (seeds set
  // at the golden angle, like the real thing), a smaller one top-right, pollen.
  sunflower(r) {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const head = (cx, cy, R, seeds, spin, rev) => {
      const Rs = R * 0.6; // seed disc
      let svg = '';
      // two rings of petals
      for (let ring = 0; ring < 2; ring++) {
        const n = 34;
        for (let k = 0; k < n; k++) {
          const a = (k + ring * 0.5) * (360 / n);
          const len = R * (ring ? 0.34 : 0.4);
          svg += `<ellipse cx="0" cy="${fx(-(Rs + len * 0.5))}" rx="${fx(R * 0.055)}" ry="${fx(len * 0.5)}" transform="rotate(${fx(a)})" style="fill:var(--accent);fill-opacity:${ring ? 0.13 : 0.2}"/>`;
        }
      }
      svg += `<circle r="${fx(Rs * 1.02)}" style="fill:var(--text);fill-opacity:.05"/>`;
      for (let k = 1; k <= seeds; k++) {
        const q = Math.sqrt(k / seeds);
        const a = k * 2.39996; // golden angle in radians
        const rad = Rs * q;
        const s = 1.4 + q * (R / 70);
        const col = k % 21 < 3 ? 'accent-2' : q < 0.35 ? 'text' : 'accent';
        const op = col === 'accent-2' ? 0.26 : col === 'text' ? 0.14 : 0.3;
        svg += `<circle cx="${fx(Math.cos(a) * rad)}" cy="${fx(Math.sin(a) * rad)}" r="${fx(s)}" style="fill:var(--${col});fill-opacity:${op}"/>`;
      }
      return el(
        `bx-head ${rev ? 'bg-spin-rev' : 'bg-spin'}`,
        {
          left: `${fx(cx - R)}px`,
          top: `${fx(cy - R)}px`,
          width: `${fx(R * 2)}px`,
          height: `${fx(R * 2)}px`,
          '--d': `${spin}s`,
        },
        `<svg viewBox="${fx(-R)} ${fx(-R)} ${fx(R * 2)} ${fx(R * 2)}">${svg}</svg>`
      );
    };
    const M = Math.max(W, H);
    layout.sun = { R: M * 0.62, seeds: 520, cx: W * 0.12, cy: H * 0.9, spin: 320 };
    let h = el('bg-glow', {
      background: `radial-gradient(ellipse at 15% 95%, ${tint('accent', 12)}, transparent 65%)`,
    });
    h += head(W * 0.12, H * 0.9, M * 0.62, 520, layout.sun.spin, false);
    h += head(W * 0.96, H * 0.05, M * 0.26, 200, 240, true);
    for (let i = 0; i < 16; i++) {
      const s = between(r, 0.6, 1.4);
      h += el('bg-shape bg-float', {
        left: `${fx(r() * 100)}%`,
        top: `${fx(r() * 100)}%`,
        width: `${fx(s)}vmin`,
        height: `${fx(s)}vmin`,
        'border-radius': '50%',
        background: `var(--${i % 3 ? 'accent' : 'accent-2'})`,
        opacity: fx(between(r, 0.3, 0.6)),
        '--dx': `${fx(between(r, -8, 8))}vmin`,
        '--dy': `${fx(between(r, -10, 4))}vmin`,
        ...timing(r, 12, 22),
      });
    }
    return h;
  },

  // Curtains of the northern lights rippling over a mountain ridge.
  aurora(r) {
    let stars = '';
    for (let i = 0; i < 90; i++) {
      stars += `<circle cx="${fx(r() * 1000)}" cy="${fx(r() * 650)}" r="${fx(between(r, 0.6, 1.6))}" style="fill:var(--text);fill-opacity:${fx(between(r, 0.25, 0.7))}"/>`;
    }
    let h = `<svg class="bg-full" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice">${stars}</svg>`;
    for (let i = 0; i < 8; i++) {
      h += el('bg-shape bg-twinkle', {
        left: `${fx(r() * 100)}%`,
        top: `${fx(r() * 55)}%`,
        width: '0.7vmin',
        height: '0.7vmin',
        'border-radius': '50%',
        background: 'var(--text)',
        ...timing(r, 3, 6),
      });
    }
    h += auroraCurtains(r, 4, 1);
    // mountains: a far ridge and a near one
    const ridge = (base, a, b, step) => {
      let pts = `0,400 0,${base} `;
      let x = 0;
      while (x < 1000) {
        const w = step * between(r, 0.6, 1.4);
        pts += `${fx(x + w / 2)},${fx(base - between(r, a, b))} ${fx(Math.min(x + w, 1000))},${fx(base - between(r, 0, a / 2))} `;
        x += w;
      }
      return `${pts}1000,400`;
    };
    h += el(
      'bx-ice',
      { height: '34%' },
      `<svg viewBox="0 0 1000 400" preserveAspectRatio="none"><polygon points="${ridge(250, 60, 170, 160)}" style="fill:#000;fill-opacity:.18"/><polygon points="${ridge(320, 40, 120, 120)}" style="fill:#000;fill-opacity:.3"/></svg>`
    );
    return h;
  },

  // Rain in two layers, slow clouds, and now and then lightning far away.
  storm(r) {
    const rain = (id, w, hgt, n, op, len) => {
      let lines = '';
      for (let i = 0; i < n; i++) {
        const x = between(r, 0, w);
        const y = between(r, 0, hgt);
        lines += `<line x1="${fx(x)}" y1="${fx(y)}" x2="${fx(x - len * 0.18)}" y2="${fx(y + len)}"/>`;
        // the copy that wraps round the tile's bottom edge
        lines += `<line x1="${fx(x)}" y1="${fx(y - hgt)}" x2="${fx(x - len * 0.18)}" y2="${fx(y - hgt + len)}"/>`;
      }
      return `<svg class="bg-tile" width="200%" height="200%" style="top:-${hgt}px;left:-${w}px"><defs><pattern id="${id}" width="${w}" height="${hgt}" patternUnits="userSpaceOnUse"><g style="stroke:var(--text);stroke-opacity:${op};stroke-width:1.3;stroke-linecap:round">${lines}</g></pattern></defs><rect width="100%" height="100%" fill="url(#${id})"/></svg>`;
    };
    let h = el('bg-glow', { background: `linear-gradient(${tint('surface-2', 30)}, transparent 45%)` });
    // far lightning: a soft glow in the clouds and a faint bolt
    h += el('bx-flash', {
      '--d': '13s',
      background: `radial-gradient(ellipse at 30% 8%, rgba(255,255,255,.28), transparent 55%)`,
    });
    h += el(
      'bx-flash',
      { '--d': '13s', inset: 0 },
      `<svg class="bg-full" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice"><path d="${bolt(r, 300, 330)}" style="fill:none;stroke:var(--accent-2);stroke-opacity:.5;stroke-width:2;stroke-linejoin:round"/></svg>`
    );
    h += el(
      'bg-pan',
      { '--px': '0px', '--py': '180px', '--d': '1.5s' },
      rain('bxRainA', 90, 180, 7, 0.13, 26)
    );
    h += el(
      'bg-pan',
      { '--px': '0px', '--py': '220px', '--d': '0.62s' },
      rain('bxRainB', 120, 220, 6, 0.22, 42)
    );
    for (let i = 0; i < 8; i++) {
      const s = between(r, 60, 110);
      h += el('bg-shape bg-float', {
        left: `${fx(between(r, -40, 85))}%`,
        top: `${fx(between(r, -16, 12))}%`,
        width: `${fx(s)}vmin`,
        height: `${fx(s * 0.5)}vmin`,
        background: softCloud(r),
        '--dx': `${fx(between(r, -16, 16))}vmin`,
        '--dy': '0vmin',
        ...timing(r, 36, 60),
      });
    }
    return h;
  },

  // Paper lanterns drifting up from a still lake into a violet evening sky.
  lantern(r) {
    let h = el('bg-glow', {
      background: `radial-gradient(ellipse at 50% 100%, ${tint('accent', 20)}, transparent 60%), linear-gradient(${tint('surface-2', 25)}, transparent 40%)`,
    });
    // the far shore and the lake, with reflections shimmering
    h += el(
      'bx-ice',
      { height: '16%' },
      `<svg viewBox="0 0 1000 160" preserveAspectRatio="none"><path d="M0 40C120 20 220 48 340 32S560 14 700 34 900 22 1000 30V160H0Z" style="fill:#000;fill-opacity:.25"/></svg>`
    );
    for (let i = 0; i < 14; i++) {
      h += el('bg-shape bg-pulse', {
        left: `${fx(r() * 92)}%`,
        top: `${fx(between(r, 88, 98))}%`,
        width: `${fx(between(r, 5, 14))}vmin`,
        height: '0.4vmin',
        'border-radius': '1vmin',
        background: 'var(--accent-2)',
        '--o': fx(between(r, 0.25, 0.5)),
        '--rs': fx(r()),
        ...timing(r, 3, 6),
      });
    }
    for (let i = 0; i < 18; i++) {
      const near = r();
      const s = 2.2 + near * 5.4;
      h += drifter(
        r,
        {
          x: between(r, 2, 94),
          size: s,
          y0: '108vh',
          y1: '-16vh',
          fall: [70 - near * 34, 90 - near * 40],
          sway: [5, 9],
          swayX: between(r, 1.5, 4),
          turn: [-4, 4],
          op: 0.5 + near * 0.5, // far lanterns are dimmer
        },
        el(
          'bx-lamp',
          {
            '--d': `${fx(between(r, 1.6, 3))}s`,
            '--delay': `${fx(-r() * 3)}s`,
          },
          LANTERN_SVG
        )
      );
    }
    return h;
  },

  // A spiral galaxy turning slowly among soft nebulas and stars.
  cosmos(r) {
    let stars = '';
    for (let i = 0; i < 170; i++) {
      stars += `<circle cx="${fx(r() * 1000)}" cy="${fx(r() * 1000)}" r="${fx(between(r, 0.5, 1.6))}" style="fill:var(--text);fill-opacity:${fx(between(r, 0.25, 0.75))}"/>`;
    }
    let h = el(
      'bg-drift',
      { '--d': '90s' },
      `<svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice">${stars}</svg>`
    );
    const nebula = (x, y, s, c, o) =>
      el('bg-shape bg-float', {
        left: `${x}%`,
        top: `${y}%`,
        width: `${s}vmin`,
        height: `${s * 0.7}vmin`,
        'border-radius': '50%',
        background: `radial-gradient(closest-side, ${tint(c, o)}, transparent)`,
        '--dx': `${fx(between(r, -6, 6))}vmin`,
        '--dy': `${fx(between(r, -4, 4))}vmin`,
        ...timing(r, 30, 50),
      });
    h +=
      nebula(-20, 50, 110, 'accent', 30) +
      nebula(40, -10, 90, 'accent-2', 17) +
      nebula(20, 20, 70, 'accent', 18);
    for (let i = 0; i < 14; i++) {
      h += el('bg-shape bg-twinkle', {
        left: `${fx(r() * 100)}%`,
        top: `${fx(r() * 100)}%`,
        width: '0.8vmin',
        height: '0.8vmin',
        'border-radius': '50%',
        background: `var(--${i % 3 ? 'text' : 'accent-2'})`,
        ...timing(r, 3, 7),
      });
    }
    h += el(
      'bx-galaxy',
      {},
      el('bg-spin bx-fillbox', { '--d': '220s' }, `<svg viewBox="-100 -100 200 200">${galaxy(r, 300)}</svg>`)
    );
    h += el(
      'bx-galaxy bx-galaxy-far',
      {},
      el('bg-spin bx-fillbox', { '--d': '160s' }, `<svg viewBox="-100 -100 200 200">${galaxy(r, 120)}</svg>`)
    );
    return h;
  },

  // Light shafts from the surface, drifting specks, swaying kelp, jellyfish.
  'deep-sea'(r) {
    let h = el('bg-glow', { background: `linear-gradient(${tint('accent', 10)}, transparent 55%)` });
    for (let i = 0; i < 6; i++) {
      h += el('bx-ray', {
        left: `${fx(between(r, -5, 90))}%`,
        width: `${fx(between(r, 8, 20))}vmin`,
        '--r0': deg(between(r, -14, -4)),
        '--r1': deg(between(r, 4, 14)),
        ...timing(r, 9, 16),
      });
    }
    // kelp swaying along the bottom
    for (let i = 0; i < 9; i++) {
      const hgt = between(r, 22, 46);
      let d = 'M10 100';
      for (let y = 100; y > 0; y -= 12) d += `Q${y % 24 ? 4 : 16} ${y - 6} 10 ${y - 12}`;
      h += el(
        'bx-kelp',
        {
          left: `${fx(r() * 96)}%`,
          height: `${fx(hgt)}vh`,
          width: `${fx(hgt * 0.18)}vh`,
          '--r0': deg(between(r, -7, -2)),
          '--r1': deg(between(r, 2, 7)),
          ...timing(r, 5, 9),
        },
        `<svg viewBox="0 0 20 100" preserveAspectRatio="none"><path d="${d}" style="fill:none;stroke:var(--accent);stroke-opacity:.16;stroke-width:3.5;stroke-linecap:round"/></svg>`
      );
    }
    h += el(
      'bx-ice',
      { height: '12%' },
      `<svg viewBox="0 0 1000 120" preserveAspectRatio="none"><path d="M0 50C150 30 260 70 420 48S700 30 820 52 960 40 1000 46V120H0Z" style="fill:#000;fill-opacity:.35"/></svg>`
    );
    // marine snow: specks in a tile that drifts slowly down (one moving layer)
    let specks = '';
    for (let i = 0; i < 14; i++) {
      const x = between(r, 0, 240);
      const y = between(r, 0, 300);
      const c = `r="${fx(between(r, 0.8, 1.8))}" style="fill:var(--text);fill-opacity:${fx(between(r, 0.15, 0.45))}"`;
      specks += `<circle cx="${fx(x)}" cy="${fx(y)}" ${c}/><circle cx="${fx(x)}" cy="${fx(y - 300)}" ${c}/>`;
    }
    h += el(
      'bg-pan',
      { '--px': '-240px', '--py': '300px', '--d': '80s' },
      `<svg class="bg-tile" width="200%" height="200%" style="top:-300px;left:0"><defs><pattern id="bxSnow" width="240" height="300" patternUnits="userSpaceOnUse">${specks}</pattern></defs><rect width="100%" height="100%" fill="url(#bxSnow)"/></svg>`
    );
    for (let i = 0; i < 5; i++) {
      const s = between(r, 10, 19);
      const c = i % 2 ? 'accent' : 'accent-2';
      h += drifter(
        r,
        {
          x: between(r, 4, 86),
          size: s,
          y0: '110vh',
          y1: '-30vh',
          fall: [55, 95],
          sway: [6, 10],
          swayX: between(r, 2, 5),
          turn: [-6, 6],
        },
        el(
          'bx-jelly',
          { '--d': `${fx(between(r, 2.2, 3.4))}s`, '--delay': `${fx(-r() * 3)}s`, color: `var(--${c})` },
          JELLY_SVG
        )
      );
    }
    return h;
  },

  // A circuit board: copper traces from a chip, with signals running along them.
  circuit(r) {
    const { svg, traces, chip } = board(r);
    layout.board = { traces, chip };
    let h = el('bg-glow', {
      background: `radial-gradient(circle at ${chip.x}px ${chip.y}px, ${tint('accent', 10)}, transparent 45%)`,
    });
    h += screen(svg);
    // signals: dots that travel along some traces (animated once they exist)
    const moving = traces.filter((t) => t.len > 160).slice(0, 14);
    let dots = '';
    moving.forEach((t, i) => {
      dots += `<div class="bx-signal" data-i="${i}" style="left:0;top:0;opacity:0"></div>`;
    });
    h += dots;
    return {
      html: h,
      after(box) {
        box.querySelectorAll('.bx-signal').forEach((dot) => {
          const t = moving[Number(dot.dataset.i)];
          const frames = [];
          let run = 0;
          const travel = 0.78; // of each cycle; the rest is a pause before the next signal
          t.pts.forEach(([x, y], k) => {
            if (k) run += Math.hypot(x - t.pts[k - 1][0], y - t.pts[k - 1][1]);
            frames.push({
              transform: `translate(${x - 4}px, ${y - 4}px)`,
              opacity: k === 0 ? 0 : 1,
              offset: (run / t.len) * travel,
            });
          });
          frames[frames.length - 1].opacity = 0;
          frames.push({ ...frames[frames.length - 1], offset: 1 });
          const duration = ((t.len / between(r, 90, 160)) * 1000) / travel;
          dot.animate(frames, { duration, iterations: Infinity, delay: -r() * duration, easing: 'linear' });
        });
      },
    };
  },

  // A neon city skyline with lit windows, a neon moon and light trails below.
  'neon-blue'(r) {
    const { svg, windows, height } = skyline(r);
    layout.city = { windows };
    let h = el('bg-glow', { background: `linear-gradient(transparent 40%, ${tint('accent', 12)})` });
    h += el(
      'bg-shape',
      { right: '8%', top: '8%', width: '30vmin', height: '30vmin' },
      `<svg viewBox="-50 -50 100 100" class="bx-glow-2"><circle r="44" style="fill:var(--accent-2);fill-opacity:.05;stroke:var(--accent-2);stroke-opacity:.6;stroke-width:1.4"/><circle r="36" style="fill:none;stroke:var(--accent);stroke-opacity:.25;stroke-width:.8"/></svg>`
    );
    h += el('bx-scan', { '--d': '11s' });
    // the skyline sits on the bottom edge whatever the window's height does
    h += el(
      'bx-city',
      { height: `${height}px` },
      `<svg class="bg-full bx-glow-1" width="100%" height="100%">${svg}</svg>`
    );
    for (let i = 0; i < 9; i++) {
      const back = i % 3 === 0;
      h += el('bx-trail', {
        bottom: `${fx(between(r, 0.6, 3.4))}%`,
        width: `${fx(between(r, 14, 26))}vw`,
        background: `linear-gradient(${back ? 270 : 90}deg, transparent, var(--${back ? 'accent-2' : 'accent'}), #fff)`,
        '--x0': back ? '120vw' : '-40vw',
        '--x1': back ? '-40vw' : '120vw',
        ...timing(r, 2.4, 5),
      });
    }
    return h;
  },

  // An equalizer pumping along the bottom under a turning neon ring.
  'neon-orange'(r) {
    let ticks = '';
    for (let k = 0; k < 60; k++) {
      ticks += `<line y1="-47" y2="${k % 5 ? -44 : -41}" transform="rotate(${k * 6})"/>`;
    }
    let h = el('bg-glow', {
      background: `radial-gradient(circle at 50% 30%, ${tint('accent', 16)}, transparent 45%), linear-gradient(transparent 60%, ${tint('accent', 10)})`,
    });
    h += el(
      'bx-ring',
      { '--d': '2.4s' },
      el(
        'bg-spin bx-fillbox',
        { '--d': '80s' },
        `<svg viewBox="-50 -50 100 100" class="bx-glow-1"><circle r="38" style="fill:none;stroke:var(--accent);stroke-opacity:.75;stroke-width:1.6"/><circle r="30" style="fill:none;stroke:var(--accent-2);stroke-opacity:.4;stroke-width:.8;stroke-dasharray:3 2"/><circle r="20" style="fill:var(--accent);fill-opacity:.06;stroke:var(--accent);stroke-opacity:.35;stroke-width:.6"/><g style="stroke:var(--accent-2);stroke-opacity:.45;stroke-width:.8">${ticks}</g></svg>`
      )
    );
    const BARS = 24;
    for (let i = 0; i < BARS; i++) {
      h += el('bx-bar', {
        left: `${fx((i / BARS) * 100 + 0.6)}%`,
        width: `${fx(100 / BARS - 1.2)}%`,
        '--rs': fx(r()),
        animation: `bx-eq${1 + (i % 4)} ${fx(between(r, 1.1, 2.1))}s ease-in-out ${fx(-r() * 2)}s infinite alternate`,
      });
    }
    for (let i = 0; i < 5; i++) {
      const s = between(r, 8, 16);
      h += el(
        'bg-shape bg-float',
        {
          left: `${fx(r() * 90)}%`,
          top: `${fx(between(r, 5, 60))}%`,
          width: `${fx(s)}vmin`,
          height: `${fx(s)}vmin`,
          '--dx': `${fx(between(r, -8, 8))}vmin`,
          '--dy': `${fx(between(r, -10, -2))}vmin`,
          ...timing(r, 16, 28),
        },
        el(
          'bg-spin bx-fillbox',
          { '--d': `${fx(between(r, 20, 40))}s` },
          `<svg viewBox="0 0 100 100" class="bx-glow-2"><polygon points="50,8 92,82 8,82" style="fill:none;stroke:var(--accent-2);stroke-opacity:.45;stroke-width:3"/></svg>`
        )
      );
    }
    return h;
  },

  // A laser show: beams sweeping from three emitters through haze.
  'neon-yellow'(r) {
    let h = el('bg-glow', {
      background: `radial-gradient(ellipse at 50% 100%, ${tint('accent', 12)}, transparent 60%), radial-gradient(ellipse at 50% 0%, ${tint('accent-2', 8)}, transparent 50%)`,
    });
    h += `<svg class="bg-full"><defs><pattern id="bxDots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r="1.1" style="fill:var(--text);fill-opacity:.08"/></pattern></defs><rect width="100%" height="100%" fill="url(#bxDots)"/></svg>`;
    const emitters = [
      [4, 100, -82, -18],
      [96, 100, -162, -98],
      [50, 0, 38, 142],
    ];
    emitters.forEach(([x, y, lo, hi], e) => {
      for (let b = 0; b < 4; b++) {
        const c = (b + e) % 2 ? 'accent-2' : 'accent';
        const a0 = between(r, lo, hi);
        const a1 = between(r, lo, hi);
        h += el('bx-beam', {
          left: `${x}%`,
          top: `${y}%`,
          background: `linear-gradient(90deg, var(--${c}), ${tint(c, 40)} 40%, transparent)`,
          'box-shadow': `0 0 8px ${tint(c, 60)}`,
          opacity: fx(between(r, 0.3, 0.5)),
          '--a0': deg(a0),
          '--a1': deg(a1),
          ...timing(r, 6, 12),
        });
      }
      h += el('bx-emitter', { left: `${x}%`, top: `${y}%` });
    });
    for (let i = 0; i < 16; i++) {
      const s = between(r, 1, 2.2);
      h += el(
        'bg-shape bg-twinkle',
        {
          left: `${fx(r() * 100)}%`,
          top: `${fx(r() * 100)}%`,
          width: `${fx(s)}vmin`,
          height: `${fx(s)}vmin`,
          ...timing(r, 2, 5),
        },
        `<svg viewBox="-10 -10 20 20"><path d="${SPARKLE}" style="fill:var(--${i % 2 ? 'accent' : 'accent-2'})"/></svg>`
      );
    }
    return h;
  },

  // A ringworld arcing up from the horizon of a dark planet, its sunlit side
  // glowing, with a holographic display over it: turning reticles, corner
  // brackets and a slow scan line.
  ringworld(r) {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const M = Math.min(W, H);
    // the ring: an ellipse leaning a little, its lower half behind the planet
    const ring = { cx: W * 0.52, cy: H * 0.84, rx: W * 0.62, ry: H * 0.62, rot: -6 };
    layout.ring = ring;
    const planetR = Math.max(W, H) * 1.6;
    const horizon = H * 0.82; // top of the planet
    layout.horizon = horizon;
    let stars = '';
    for (let i = 0; i < 140; i++) {
      stars += `<circle cx="${fx(r() * W)}" cy="${fx(r() * horizon)}" r="${fx(between(r, 0.5, 1.4))}" style="fill:var(--text);fill-opacity:${fx(between(r, 0.2, 0.7))}"/>`;
    }
    const band = (w, o, c = 'url(#bx-ringlit)') =>
      `<ellipse cx="0" cy="0" rx="${fx(ring.rx)}" ry="${fx(ring.ry)}" style="fill:none;stroke:${c};stroke-width:${fx(w)};stroke-opacity:${o}"/>`;
    const ringSvg =
      `<defs><linearGradient id="bx-ringlit" gradientUnits="userSpaceOnUse" x1="${fx(-ring.rx)}" y1="0" x2="${fx(ring.rx)}" y2="0">` +
      '<stop offset="0" stop-color="var(--accent)" stop-opacity=".25"/><stop offset=".55" stop-color="var(--accent)"/>' +
      '<stop offset="1" stop-color="var(--accent-2)"/></linearGradient></defs>' +
      `<g transform="translate(${fx(ring.cx)} ${fx(ring.cy)}) rotate(${ring.rot})">` +
      band(M * 0.11, 0.1) + // the ring's inner surface: a wide ribbon of land
      band(M * 0.05, 0.22) +
      band(M * 0.016, 0.7) + // the bright rim
      band(M * 0.003, 0.9, 'var(--text)') +
      '</g>';
    let h = screen(stars + ringSvg);
    // the sun, just above the horizon on the right, and its glow on the ring
    h += el('bg-pulse bx-sun', {
      left: `${fx(W * 0.82)}px`,
      top: `${fx(horizon - M * 0.05)}px`,
      '--o': 0.95,
      '--d': '9s',
    });
    // the planet: a huge dark curve along the bottom with a glowing rim of air
    h += screen(
      `<defs><radialGradient id="bx-air" gradientUnits="userSpaceOnUse" cx="${fx(W / 2)}" cy="${fx(horizon + planetR)}" r="${fx(planetR + M * 0.08)}">` +
        `<stop offset="${fx(planetR / (planetR + M * 0.08) - 0.002)}" stop-color="var(--accent-2)" stop-opacity=".55"/>` +
        '<stop offset="1" stop-color="var(--accent-2)" stop-opacity="0"/></radialGradient></defs>' +
        `<circle cx="${fx(W / 2)}" cy="${fx(horizon + planetR)}" r="${fx(planetR + M * 0.08)}" style="fill:url(#bx-air)"/>` +
        `<circle cx="${fx(W / 2)}" cy="${fx(horizon + planetR)}" r="${fx(planetR)}" style="fill:var(--bg)"/>` +
        `<circle cx="${fx(W / 2)}" cy="${fx(horizon + planetR)}" r="${fx(planetR)}" style="fill:none;stroke:var(--accent-2);stroke-width:1.5;stroke-opacity:.7"/>`
    );
    // a few stars twinkling
    for (let i = 0; i < 10; i++) {
      h += el('bg-shape bg-twinkle', {
        left: `${fx(r() * 100)}%`,
        top: `${fx(r() * 70)}%`,
        width: '0.7vmin',
        height: '0.7vmin',
        'border-radius': '50%',
        background: `var(--${i % 3 ? 'text' : 'accent'})`,
        ...timing(r, 3, 7),
      });
    }
    // the holographic display: reticles turning, brackets in the corners, a scan line
    const reticle = (x, y, size, d, rev, o) =>
      el(
        `bx-reticle ${rev ? 'bg-spin-rev' : 'bg-spin'}`,
        {
          left: x,
          top: y,
          width: `${size}vmin`,
          height: `${size}vmin`,
          margin: `${-size / 2}vmin 0 0 ${-size / 2}vmin`,
          '--d': d,
          opacity: o,
        },
        '<svg viewBox="-50 -50 100 100"><circle r="46" style="fill:none;stroke:var(--accent);stroke-width:1.2;stroke-dasharray:22 6 4 6"/>' +
          '<circle r="36" style="fill:none;stroke:var(--accent);stroke-width:.8;stroke-dasharray:2 5"/>' +
          '<path d="M0-50V-40M0 40V50M-50 0H-40M40 0H50" style="stroke:var(--accent);stroke-width:1.6"/></svg>'
      );
    h += reticle('16%', '18%', 26, '40s', false, 0.35);
    h += reticle('86%', '30%', 16, '28s', true, 0.3);
    h += reticle('70%', '64%', 11, '18s', false, 0.28);
    h += el(
      'bx-brackets',
      {},
      '<svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 100"><path d="M3 9V3H9M91 3H97V9M97 91V97H91M9 97H3V91" vector-effect="non-scaling-stroke" style="fill:none;stroke:var(--accent);stroke-width:2;stroke-opacity:.35"/></svg>'
    );
    h += el('bx-scan', { '--d': '11s' });
    return h;
  },

  // A twilight sky full of stars, with a stained-glass rose window turning
  // slowly overhead, crystals floating and bobbing, and airships drifting by.
  'crystal-sky'(r) {
    let stars = '';
    for (let i = 0; i < 150; i++) {
      stars += `<circle cx="${fx(r() * 1000)}" cy="${fx(r() * 1000)}" r="${fx(between(r, 0.5, 1.5))}" style="fill:var(--text);fill-opacity:${fx(between(r, 0.2, 0.7))}"/>`;
    }
    let h = el(
      'bg-drift',
      { '--d': '120s' },
      `<svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice">${stars}</svg>`
    );
    for (let i = 0; i < 12; i++) {
      h += el('bg-shape bg-twinkle', {
        left: `${fx(r() * 100)}%`,
        top: `${fx(r() * 100)}%`,
        width: '0.8vmin',
        height: '0.8vmin',
        'border-radius': '50%',
        background: `var(--${i % 3 ? 'text' : 'accent-2'})`,
        ...timing(r, 3, 7),
      });
    }
    h += el(
      'bx-rose',
      {},
      el('bg-spin bx-fillbox', { '--d': '240s' }, `<svg viewBox="-100 -100 200 200">${roseWindow()}</svg>`)
    );
    // airships, far away, drifting across (each starts somewhere along its way)
    for (let i = 0; i < 3; i++) {
      const size = between(r, 12, 22);
      h += el(
        'bx-airship',
        {
          top: `${fx(between(r, 12, 58))}%`,
          width: `${fx(size)}vmin`,
          height: `${fx(size * 0.5)}vmin`,
          opacity: fx(0.45 + size / 40),
          '--rs': fx(r()), // where it waits when motion is reduced
          ...timing(r, 90, 150),
        },
        el('bx-ship-bob', { '--sd': `${fx(between(r, 3, 5))}s` }, AIRSHIP)
      );
    }
    // floating crystals: big and clear in front, small and faint behind
    for (let i = 0; i < 9; i++) {
      const size = between(r, 6, 17);
      h += el(
        'bg-shape bg-float bx-gem',
        {
          left: `${fx(between(r, 2, 92))}%`,
          top: `${fx(between(r, 4, 86))}%`,
          width: `${fx(size)}vmin`,
          height: `${fx(size * 1.6)}vmin`,
          opacity: fx(0.35 + size / 30),
          '--dx': `${fx(between(r, -1.5, 1.5))}vmin`,
          '--dy': `${fx(between(r, -4, -2))}vmin`,
          ...timing(r, 5, 9),
        },
        crystal(i % 3 === 2 ? 'accent-2' : 'accent', between(r, -18, 18))
      );
    }
    return h;
  },
};

// ---------------- pieces used by several designs and their win effects ----------------

/** A paper lantern: glowing body, darker caps, a tiny flame below. */
const LANTERN_SVG =
  '<svg viewBox="-10 -14 20 28">' +
  '<rect x="-8" y="-10" width="16" height="20" rx="6" style="fill:var(--accent);fill-opacity:.9"/>' +
  '<ellipse cx="0" cy="1" rx="4.6" ry="7" style="fill:var(--accent-2);fill-opacity:.75"/>' +
  '<path d="M-8-4h16M-8 4h16" style="stroke:var(--accent-text);stroke-opacity:.18;stroke-width:.6"/>' +
  '<rect x="-5" y="-12" width="10" height="2.6" rx="1" style="fill:var(--accent-text);fill-opacity:.55"/>' +
  '<rect x="-4" y="9.6" width="8" height="2.2" rx="1" style="fill:var(--accent-text);fill-opacity:.55"/>' +
  '<circle cy="13" r="1" style="fill:var(--accent-2)"/></svg>';

/** A jellyfish (its colour comes from CSS `color`). */
const JELLY_SVG =
  '<svg viewBox="-12 -12 24 32" style="overflow:visible">' +
  '<path d="M-10 0C-10-13 10-13 10 0 7 2 4-.5 0 1.5-4-.5-7 2-10 0Z" style="fill:currentColor;fill-opacity:.32;stroke:currentColor;stroke-opacity:.6;stroke-width:.6"/>' +
  '<path d="M-5-3C-4-7 4-7 5-3" style="fill:none;stroke:currentColor;stroke-opacity:.45;stroke-width:.6"/>' +
  '<path d="M-6 1C-8 6-4 9-6 15M-2 2C-3 8 0 11-2 18M2 2C3 7 0 11 2 17M6 1C8 6 4 10 6 14" style="fill:none;stroke:currentColor;stroke-opacity:.4;stroke-width:.7;stroke-linecap:round"/>' +
  '</svg>';

/**
 * Aurora curtains (glow: 1 normal, 2 brighter for the win effect), spread
 * between `tops` (% of their container's height).
 */
function auroraCurtains(r, n, glow, tops = [2, 22]) {
  let h = '';
  for (let i = 0; i < n; i++) {
    const c = i % 3 === 1 ? 'accent-2' : 'accent';
    // a wavy ribbon, two identical periods wide so it can slide by half and loop
    const y = between(r, 110, 160);
    const amp = between(r, 60, 105);
    let top = `M0 ${fx(y)}`;
    let bottom = '';
    for (let x = 0; x < 2000; x += 500) {
      top += ` C${x + 125} ${fx(y - amp)} ${x + 375} ${fx(y + amp)} ${x + 500} ${fx(y)}`;
    }
    for (let x = 2000; x > 0; x -= 500) {
      bottom += ` C${x - 125} ${fx(y + 170 + amp)} ${x - 375} ${fx(y + 170 - amp)} ${x - 500} ${fx(y + 170)}`;
    }
    const ribbon = `${top} L2000 ${fx(y + 170)}${bottom} Z`;
    // faint vertical rays over the glow
    let rays = '';
    for (let x = 0; x < 2000; x += 16) {
      rays += `<rect x="${x}" y="0" width="${fx(between(r, 2, 6))}" height="400" style="fill:var(--text);fill-opacity:${fx(between(r, 0.03, 0.12))}"/>`;
    }
    const other = c === 'accent' ? 'accent-2' : 'accent';
    const id = `bxAur${glow}${i}`;
    h += el(
      'bx-curtain',
      {
        top: `${fx(tops[0] + ((tops[1] - tops[0]) * (i + r() * 0.6)) / n)}%`,
        opacity: fx(Math.min(1, (between(r, 0.6, 0.85) + (i === 0 ? 0.15 : 0)) * (glow > 1 ? 1.6 : 1))),
        ...timing(r, 7, 12),
      },
      el(
        'bx-slide',
        { '--d': `${fx(between(r, 70, 120))}s`, '--delay': `${fx(-r() * 100)}s` },
        `<svg viewBox="0 0 2000 400" preserveAspectRatio="none"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--${other})" stop-opacity="0"/><stop offset=".3" stop-color="var(--${other})" stop-opacity=".24"/><stop offset=".72" stop-color="var(--${c})" stop-opacity=".55"/><stop offset=".9" stop-color="var(--${c})" stop-opacity=".82"/><stop offset="1" stop-color="var(--${c})" stop-opacity="0"/></linearGradient><clipPath id="${id}c"><path d="${ribbon}"/></clipPath></defs><g clip-path="url(#${id}c)"><path d="${ribbon}" fill="url(#${id})"/>${rays}</g></svg>`
      )
    );
  }
  return h;
}

/** A spiral galaxy in -100..100: a bright core and two arms of scattered stars. */
function galaxy(r, perArm) {
  let g = '';
  for (const [rad, op] of [
    [26, 0.04],
    [16, 0.07],
    [9, 0.12],
    [5, 0.22],
    [2.4, 0.5],
  ]) {
    g += `<circle r="${rad}" style="fill:var(--accent-2);fill-opacity:${op}"/>`;
  }
  for (let arm = 0; arm < 2; arm++) {
    for (let i = 0; i < perArm; i++) {
      const t = i / perArm;
      const th = arm * Math.PI + t * 3.4 * Math.PI;
      const rad = 6 + t * 88;
      const spread = 2 + t * 9;
      const x = Math.cos(th) * rad + between(r, -spread, spread);
      const y = Math.sin(th) * rad + between(r, -spread, spread);
      const c = t < 0.25 ? 'text' : r() < 0.2 ? 'accent-2' : r() < 0.6 ? 'accent' : 'text';
      g += `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(between(r, 0.3, 0.9) * (1.2 - t * 0.5))}" style="fill:var(--${c});fill-opacity:${fx(between(r, 0.3, 0.85) * (1 - t * 0.4))}"/>`;
    }
  }
  return g;
}

/**
 * A circuit board in screen pixels: a chip with traces leaving its pins and
 * wandering off on a 36px grid (right angles and 45s), pads at the ends.
 */
function board(r) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const G = 36;
  const snap = (v) => Math.round(v / G) * G;
  const chip = { x: snap(W * 0.74), y: snap(H * 0.2), w: G * 4, h: G * 3 };
  const traces = [];
  const dirs = [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ];
  const walk = (x, y, dir, steps) => {
    const pts = [[x, y]];
    let [dx, dy] = dir;
    for (let s = 0; s < steps; s++) {
      if (r() < 0.35) {
        // turn by 45 or 90 degrees
        const k = dirs.findIndex(([a, b]) => a === dx && b === dy);
        const turn = pick(r, [-2, -1, 1, 2]);
        const order = [0, 4, 1, 5, 2, 6, 3, 7]; // dirs in angle order
        const at = order.indexOf(k);
        [dx, dy] = dirs[order[(at + turn + 8) % 8]];
      }
      const len = G * (1 + Math.floor(r() * 3));
      x += dx * len;
      y += dy * len;
      pts.push([x, y]);
      if (x < -G || y < -G || x > W + G || y > H + G) break;
    }
    let len = 0;
    for (let k = 1; k < pts.length; k++)
      len += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
    traces.push({ pts, len });
  };
  // from the chip's pins
  for (let k = 0; k < 4; k++) {
    walk(chip.x - chip.w / 2 + G * 0.5 + k * G, chip.y + chip.h / 2, [0, 1], 9 + Math.floor(r() * 6));
    walk(chip.x - chip.w / 2, chip.y - chip.h / 2 + G * 0.5 + (k % 3) * G, [-1, 0], 8 + Math.floor(r() * 6));
  }
  for (let k = 0; k < 3; k++) walk(chip.x + chip.w / 2, chip.y - chip.h / 2 + G * 0.5 + k * G, [1, 0], 4);
  // others crossing the board
  for (let k = 0; k < 14; k++)
    walk(snap(r() * W), snap(r() * H), pick(r, dirs.slice(0, 4)), 5 + Math.floor(r() * 8));
  let lines = '';
  let pads = '';
  for (const t of traces) {
    lines += `<polyline points="${t.pts.map((p) => p.join(',')).join(' ')}"/>`;
    const [ex, ey] = t.pts[t.pts.length - 1];
    pads += `<circle cx="${ex}" cy="${ey}" r="5"/>`;
    if (t.pts.length > 3) pads += `<circle cx="${t.pts[2][0]}" cy="${t.pts[2][1]}" r="3"/>`;
  }
  let pins = '';
  for (let k = 0; k < 4; k++) {
    const px = chip.x - chip.w / 2 + G * 0.5 + k * G;
    pins += `<rect x="${px - 4}" y="${chip.y + chip.h / 2 - 2}" width="8" height="9" rx="1"/>`;
    pins += `<rect x="${px - 4}" y="${chip.y - chip.h / 2 - 7}" width="8" height="9" rx="1"/>`;
  }
  const svg =
    `<g style="fill:none;stroke:var(--text);stroke-opacity:.1;stroke-width:2.4;stroke-linejoin:round;stroke-linecap:round">${lines}</g>` +
    `<g style="fill:var(--bg);stroke:var(--accent-2);stroke-opacity:.3;stroke-width:1.5">${pads}</g>` +
    `<g style="fill:var(--accent-2);fill-opacity:.3">${pins}</g>` +
    `<rect x="${chip.x - chip.w / 2}" y="${chip.y - chip.h / 2}" width="${chip.w}" height="${chip.h}" rx="6" style="fill:var(--surface);fill-opacity:.85;stroke:var(--accent);stroke-opacity:.35;stroke-width:1.5"/>` +
    `<circle cx="${chip.x - chip.w / 2 + 12}" cy="${chip.y - chip.h / 2 + 12}" r="3" style="fill:var(--accent);fill-opacity:.4"/>`;
  return { svg, traces, chip };
}

/**
 * A city skyline in screen pixels along the bottom: a dim far row and a near
 * row with neon outlines and windows (some lit). Returns the windows too, for
 * the win effect.
 */
function skyline(r) {
  const W = window.innerWidth;
  const SH = window.innerHeight; // building heights are a share of the screen
  const H = Math.round(SH * 0.44); // the box it's drawn in, on the bottom edge
  const windows = [];
  const row = (minH, maxH, far) => {
    let g = '';
    let x = -10;
    while (x < W + 10) {
      const w = between(r, 34, 90);
      const h = between(r, minH, maxH) * SH;
      const top = H - h;
      g += `<rect x="${fx(x)}" y="${fx(top)}" width="${fx(w)}" height="${fx(h + 4)}"/>`;
      if (!far && r() < 0.3) {
        g += `<path d="M${fx(x + w / 2)} ${fx(top)}V${fx(top - between(r, 16, 40))}"/>`;
      }
      if (!far) {
        for (let wy = top + 12; wy < H - 14; wy += 18) {
          for (let wx = x + 8; wx < x + w - 12; wx += 13) {
            windows.push([wx, wy, r() < 0.32]);
          }
        }
      }
      x += w + between(r, 2, 10);
    }
    return g;
  };
  const far = row(0.16, 0.34, true);
  const near = row(0.08, 0.3, false);
  let lit = '';
  for (const [x, y, on] of windows) {
    if (on)
      lit += `<rect x="${fx(x)}" y="${fx(y)}" width="6" height="8" style="fill:var(--${r() < 0.7 ? 'accent-2' : 'accent'});fill-opacity:${fx(between(r, 0.3, 0.7))}"/>`;
  }
  const svg =
    `<g style="fill:var(--surface);fill-opacity:.5;stroke:var(--accent);stroke-opacity:.18;stroke-width:1">${far}</g>` +
    `<g style="fill:var(--bg);stroke:var(--accent);stroke-opacity:.7;stroke-width:1.5">${near}</g>${lit}`;
  return { svg, windows, height: H };
}

// ---------------- seeds (one fixed layout per theme) ----------------

export const EXTRA_SEEDS = {
  blossom: 27,
  glacier: 28,
  sunflower: 29,
  aurora: 30,
  storm: 31,
  lantern: 32,
  cosmos: 33,
  'deep-sea': 34,
  circuit: 35,
  'neon-blue': 36,
  'neon-orange': 37,
  'neon-yellow': 38,
  ringworld: 39,
  'crystal-sky': 40,
};

// ---------------- win effects (see WINS in js/backgrounds.js) ----------------

export const EXTRA_WINS = {
  // a gust sweeps a cloud of petals across while blossoms burst open
  blossom: {
    speed: 3,
    draw(r) {
      let h = '';
      for (let i = 0; i < 48; i++) {
        const s = between(r, 2.4, 5.2);
        const t0 = r() * 360;
        h += el(
          'bx-gust',
          {
            top: `${fx(between(r, -5, 95))}%`,
            width: `${fx(s)}vmin`,
            height: `${fx(s)}vmin`,
            '--dy': `${fx(between(r, -30, 12))}vh`,
            '--t': `${fx(r() * 1.9)}s`,
            '--d': `${fx(between(r, 1.4, 2.4))}s`,
          },
          el(
            'bx-tumble',
            {
              '--sx': '1.5vmin',
              '--r0': deg(t0),
              '--r1': deg(t0 + 320),
              '--sd': `${fx(between(r, 0.35, 0.7))}s`,
              '--sdelay': '0s',
            },
            `<svg viewBox="-10 -10 20 20"><path d="${PETAL}" style="fill:var(--accent);fill-opacity:${fx(between(r, 0.5, 0.9))}"/></svg>`
          )
        );
      }
      for (let i = 0; i < 8; i++) {
        const s = between(r, 12, 24);
        h += el(
          'bx-bloom',
          {
            left: `calc(${fx(between(r, 5, 90))}% - ${fx(s / 2)}vmin)`,
            top: `calc(${fx(between(r, 8, 88))}% - ${fx(s / 2)}vmin)`,
            width: `${fx(s)}vmin`,
            height: `${fx(s)}vmin`,
            '--t': `${fx(0.2 + r() * 1.8)}s`,
          },
          `<svg viewBox="-26 -26 52 52">${blossomFlower(0, 0, 1.5, r() * 72, 0.8)}</svg>`
        );
      }
      return h;
    },
  },

  // frost crystals grow across the screen and the ice glitters
  glacier: {
    speed: 4,
    draw(r) {
      let h = '';
      const spots = [
        [12, 18],
        [86, 30],
        [24, 62],
        [78, 78],
        [50, 44],
      ];
      spots.forEach(([x, y], i) => {
        const s = between(r, 34, 58);
        h += el(
          'bx-crystal',
          {
            left: `calc(${x}% - ${fx(s / 2)}vmin)`,
            top: `calc(${y}% - ${fx(s / 2)}vmin)`,
            width: `${fx(s)}vmin`,
            height: `${fx(s)}vmin`,
            '--t': `${fx(0.15 + i * 0.32)}s`,
          },
          `<svg viewBox="-10 -10 20 20"><g style="fill:none;stroke:var(--accent);stroke-opacity:.55;stroke-width:.32;stroke-linecap:round">${snowflake(true)}</g><g transform="rotate(30) scale(.55)" style="fill:none;stroke:var(--accent-2);stroke-opacity:.45;stroke-width:.5">${snowflake(true)}</g></svg>`
        );
      });
      h += sparkles(r, 30, ['#fff', 'var(--accent)', 'var(--accent-2)']);
      return h;
    },
  },

  // the seeds light up in turn from the centre out while the flower turns
  sunflower: {
    // The flower keeps turning at its normal speed (changing its speed every
    // frame made phones jerk as the effect started and ended). The lit seeds
    // go in a small layer of their own, pinned to the flower's centre and
    // turning with the same animation in step with it, so they stay on their
    // seeds. Only seeds on screen are drawn, so the layers stay screen-sized.
    // (Lighting them inside the huge head itself made ~30 oversized layers.)
    draw(r, W, H) {
      const { R, seeds, cx, cy, spin } = layout.sun;
      const Rs = R * 0.6;
      // where the flower's turn is right now (ms into its animation)
      const head = document.querySelector('#bg .bx-head');
      const anim = head?.getAnimations?.()[0];
      const ms = Number(anim?.currentTime) || 0;
      const turn = ((ms / 1000 / spin) % 1) * Math.PI * 2;
      const tiles = [];
      for (let k = 1; k <= seeds; k += 2) {
        const q = Math.sqrt(k / seeds);
        const a = k * 2.39996;
        const x = Math.cos(a) * Rs * q;
        const y = Math.sin(a) * Rs * q;
        // on screen (with room for the few degrees it turns during the effect)?
        const sx = cx + Math.cos(a + turn) * Rs * q;
        const sy = cy + Math.sin(a + turn) * Rs * q;
        if (sx > -60 && sy > -60 && sx < W + 60 && sy < H + 60)
          tiles.push([k % 4 === 1 ? 'bx-seed' : 'bx-seed bx-seed-b', x, y, q]);
      }
      return (
        el('bx-sunburst', {
          left: `${fx(cx - Rs * 1.3)}px`,
          top: `${fx(cy - Rs * 1.3)}px`,
          width: `${fx(Rs * 2.6)}px`,
          height: `${fx(Rs * 2.6)}px`,
        }) +
        el(
          'bx-seedspin bg-spin',
          {
            left: `${fx(cx)}px`,
            top: `${fx(cy)}px`,
            '--d': `${spin}s`,
            '--delay': `${fx(-ms / 1000)}s`,
          },
          litWave(tiles, { secs: 2.2, o: 0.95, dur: 1.4 })
        )
      );
    },
  },

  // the lights surge: bright new curtains rise and a corona flares overhead
  aurora: {
    speed: 5,
    draw: (r) => '<div class="bx-corona"></div>' + el('bx-surge', {}, auroraCurtains(r, 3, 2, [0, 50])),
  },

  // lightning strikes, three times
  storm: {
    speed: 3,
    draw(r, W, H) {
      let h = '';
      // three strikes, spread across the screen, each a double flicker (never
      // more than two flashes a second, which keeps it safe for photosensitivity)
      [
        [0.3, 0.2, 0.38],
        [1.5, 0.6, 0.8],
        [2.6, 0.4, 0.55],
      ].forEach(([t, a, b]) => {
        const x = W * between(r, a, b);
        const d = bolt(r, x, H * between(r, 0.5, 0.72));
        h += el('bx-strike', {
          '--t': `${t}s`,
          background: `radial-gradient(ellipse at ${fx(x)}px 10%, rgba(255,255,255,.4), rgba(255,255,255,.1) 45%, transparent 75%)`,
        });
        h += el(
          'bx-strike',
          { '--t': `${t}s` },
          `<svg class="bg-full bx-bolt"><path d="${d}" style="fill:none;stroke:var(--accent-2);stroke-width:7;stroke-opacity:.55;stroke-linejoin:round;stroke-linecap:round"/><path d="${d}" style="fill:none;stroke:#fff;stroke-width:2.6;stroke-linejoin:round;stroke-linecap:round"/></svg>`
        );
      });
      return h;
    },
  },

  // a release: dozens of lanterns rise together and the sky warms
  lantern: {
    speed: 2.5,
    draw(r) {
      let h = el('bx-warm', {});
      for (let i = 0; i < 34; i++) {
        const near = r();
        const s = 2.6 + near * 5;
        h += el(
          'bx-launch',
          {
            left: `${fx(between(r, 2, 94))}%`,
            width: `${fx(s)}vmin`,
            height: `${fx(s)}vmin`,
            '--t': `${fx(r() * 1.5)}s`,
            '--d': `${fx(3.6 - near * 1.2)}s`,
          },
          el(
            'bx-sway',
            {
              opacity: fx(0.6 + near * 0.4), // the sway only moves, so this sticks
              '--sx': `${fx(between(r, 1, 3))}vmin`,
              '--r0': '-5deg',
              '--r1': '5deg',
              '--sd': `${fx(between(r, 0.8, 1.4))}s`,
              '--sdelay': '0s',
            },
            el('bx-lamp', { '--d': '1.2s', '--delay': '0s' }, LANTERN_SVG)
          )
        );
      }
      return h;
    },
  },

  // hyperspace: stars streak out from the middle as the galaxy whirls
  cosmos: {
    speed: 10,
    draw(r) {
      let h = '<div class="bx-core"></div>';
      for (let i = 0; i < 140; i++) {
        h += el('bx-warp', {
          '--a': deg(r() * 360),
          '--t': `${fx(0.15 + r() * 2.8)}s`,
          '--d': `${fx(between(r, 0.55, 1.05))}s`,
          background: `linear-gradient(90deg, transparent, var(--${i % 5 ? 'text' : i % 2 ? 'accent' : 'accent-2'}))`,
        });
      }
      return h;
    },
  },

  // a glowing school of fish sweeps by, with a smaller one the other way
  'deep-sea': {
    speed: 3,
    draw(r) {
      const fish = (c) =>
        `<svg viewBox="-13 -6 26 12" class="${c === 'accent' ? 'bx-glow-1' : 'bx-glow-2'}"><ellipse rx="7" ry="3.3" style="fill:var(--${c});fill-opacity:.85"/><polygon points="-6,0 -12,-4.5 -12,4.5" style="fill:var(--${c});fill-opacity:.7"/><circle cx="4" cy="-0.8" r=".8" style="fill:var(--bg)"/></svg>`;
      let h = rings([
        ['50%', '45%', 0.1, tint('accent', 70), '2px'],
        ['50%', '45%', 0.8, tint('accent-2', 60), '2px'],
      ]);
      const school = (n, cls, y0, c, size) => {
        for (let i = 0; i < n; i++) {
          const dx = between(r, 0, 34);
          const s = between(r, size[0], size[1]);
          h += el(
            cls,
            {
              top: `${fx(y0 + between(r, -9, 9))}%`,
              width: `${fx(s)}vmin`,
              height: `${fx(s / 2)}vmin`,
              '--t': `${fx(0.1 + dx / 30)}s`,
              '--d': `${fx(between(r, 2.6, 3.1))}s`,
            },
            el('bx-wiggle', { '--sd': `${fx(between(r, 0.25, 0.4))}s` }, fish(c))
          );
        }
      };
      school(40, 'bx-swim', between(r, 30, 45), 'accent', [5, 9]);
      school(18, 'bx-swim bx-swim-back', between(r, 62, 74), 'accent-2', [3.8, 6.4]);
      return h;
    },
  },

  // power surge: the traces light up outward from the chip
  circuit: {
    speed: 4,
    draw() {
      const { traces, chip } = layout.board;
      const STEPS = 24;
      const groups = Array.from({ length: STEPS + 1 }, () => '');
      let far = 1;
      const segs = [];
      for (const t of traces) {
        for (let k = 1; k < t.pts.length; k++) {
          const [x0, y0] = t.pts[k - 1];
          const [x1, y1] = t.pts[k];
          const d = Math.hypot((x0 + x1) / 2 - chip.x, (y0 + y1) / 2 - chip.y);
          far = Math.max(far, d);
          segs.push([x0, y0, x1, y1, d]);
        }
      }
      for (const [x0, y0, x1, y1, d] of segs) {
        groups[Math.round((d / far) * STEPS)] += `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}"/>`;
      }
      let h = el('bx-chipglow', { left: `${chip.x}px`, top: `${chip.y}px` });
      groups.forEach((lines, step) => {
        if (!lines) return;
        h += el(
          'bg-lit',
          { '--t': `${fx(0.2 + (step / STEPS) * 2.2)}s`, '--o': 1, '--dur': '1.3s' },
          `<svg class="bg-full bx-glow-1"><g style="fill:none;stroke:var(--accent);stroke-width:2.6;stroke-linecap:round">${lines}</g></svg>`
        );
      });
      return h;
    },
  },

  // the city lights up window by window, left to right, with searchlights
  'neon-blue': {
    speed: 5,
    into: '.bx-city',
    draw(r, W) {
      // (on a huge screen, only some of the windows, to keep it light)
      const all = layout.city.windows;
      const step = Math.ceil(all.length / 1400);
      const tiles = all.filter((_, i) => i % step === 0).map(([x, y]) => ['bx-window', x, y, x / W]);
      let h = litWave(tiles, { secs: 2.4, o: 0.95, dur: 1.8 });
      for (const [x, c] of [
        [22, 'accent'],
        [74, 'accent-2'],
      ]) {
        h += el('bx-search', {
          left: `${x}%`,
          background: `linear-gradient(to top, ${tint(c, 45)}, transparent)`,
          '--d': `${fx(between(r, 1.6, 2.2))}s`,
        });
      }
      return h;
    },
  },

  // the bass drops: rings boom out of the speaker ring
  'neon-orange': {
    speed: 5,
    draw() {
      const list = [];
      for (let i = 0; i < 7; i++)
        list.push(['50%', '30%', 0.15 + i * 0.4, tint(i % 2 ? 'accent-2' : 'accent', 85), '4px']);
      return '<div class="bx-boom"></div>' + rings(list);
    },
  },

  // the finale: a fan of lasers sweeps from the stage, glitter everywhere
  'neon-yellow': {
    speed: 4,
    draw(r) {
      let h = '';
      const N = 18;
      for (let i = 0; i < N; i++) {
        const c = i % 2 ? 'accent-2' : 'accent';
        h += el('bx-fan', {
          '--a': deg(-170 + (i / (N - 1)) * 160),
          background: `linear-gradient(90deg, #fff, var(--${c}) 8%, ${tint(c, 30)} 50%, transparent)`,
          'box-shadow': `0 0 10px ${tint(c, 70)}`,
        });
      }
      return h + sparkles(r, 34, ['var(--accent)', 'var(--accent-2)', '#fff']);
    },
  },

  // the ring lights up end to end from the sun, the display rings out, the horizon flares
  ringworld: {
    speed: 3,
    draw(rand, W, H) {
      const { cx, cy, rx, ry, rot } = layout.ring;
      const c = Math.cos((rot * Math.PI) / 180);
      const sn = Math.sin((rot * Math.PI) / 180);
      const tiles = [];
      const N = 110;
      for (let i = 0; i <= N; i++) {
        // along the upper half, from the sun's side (right) over to the left
        const a = (i / N) * Math.PI;
        const x0 = rx * Math.cos(a);
        const y0 = -ry * Math.sin(a);
        const x = cx + x0 * c - y0 * sn;
        const y = cy + x0 * sn + y0 * c;
        if (x < -20 || x > W + 20 || y < -20 || y > layout.horizon) continue;
        tiles.push([i % 4 ? 'bx-ringdot' : 'bx-ringdot bx-ringdot-hot', x, y, i / N]);
      }
      return (
        el('bx-flare', { top: `${fx(layout.horizon)}px` }) +
        rings([
          [`${fx(W * 0.82)}px`, `${fx(layout.horizon)}px`, 0.1, tint('accent-2', 80), '3px'],
          ['50%', '45%', 0.5, tint('accent', 70), '2px'],
          ['50%', '45%', 0.9, tint('accent', 50), '1.5px'],
        ]) +
        litWave(tiles, { secs: 1.8, o: 1, dur: 1.5 })
      );
    },
  },

  // the crystals ring: the rose window blazes and shards of crystal burst out
  'crystal-sky': {
    speed: 2,
    draw(rand) {
      let h = el('bx-rose bx-rose-flash', {}, `<svg viewBox="-100 -100 200 200">${roseWindow()}</svg>`);
      h += rings([
        ['50%', '22%', 0.1, tint('accent-2', 70), '2px'],
        ['50%', '22%', 0.45, tint('accent', 70), '2px'],
      ]);
      for (let i = 0; i < 70; i++) {
        const s = between(rand, 3, 6.5);
        h += el(
          'bx-shard',
          {
            width: `${fx(s)}vmin`,
            height: `${fx(s * 1.7)}vmin`,
            '--a': deg(rand() * 360),
            '--spin': deg(between(rand, -540, 540)),
            '--far': `${fx(between(rand, 45, 90))}vmax`,
            '--t': `${fx(0.15 + rand() * 1.4)}s`,
            '--d': `${fx(between(rand, 1.6, 2.4))}s`,
          },
          crystal(i % 3 ? 'accent' : 'accent-2')
        );
      }
      return h;
    },
  },
};

/** Sparkles popping all over (for win effects). */
function sparkles(r, n, colors) {
  let h = '';
  for (let i = 0; i < n; i++) {
    const s = between(r, 2, 5);
    h += el(
      'bx-sparkle',
      {
        left: `${fx(r() * 96)}%`,
        top: `${fx(r() * 96)}%`,
        width: `${fx(s)}vmin`,
        height: `${fx(s)}vmin`,
        '--t': `${fx(0.2 + r() * 2.8)}s`,
      },
      `<svg viewBox="-10 -10 20 20"><path d="${SPARKLE}" style="fill:${colors[i % colors.length]}"/></svg>`
    );
  }
  return h;
}
