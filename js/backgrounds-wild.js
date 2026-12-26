// Backgrounds and win effects for Greenhouse, Reef and Campfire. Same rules
// as the other background files (js/backgrounds.js explains them): only
// transform and opacity animate, layouts come from a seeded random generator
// so a theme always looks the same, and each scene is a still picture (SVG
// drawn in screen pixels) with small things moving over it.
// Styles: css/backgrounds-wild.css (classes start with bw-).
//
// Two more rules these keep, learned from the Glowshrooms win: a win has few
// moving pieces (a swirl of sparks or a shoal of fish is ONE piece with its
// bits painted on it: see `cluster` in js/bg-kit.js), and no see-through
// piece is much bigger than what it shows.
//
// Each theme here is a design function (`name(r)`, r: the theme's seeded
// random numbers) returning the background's HTML, and a win effect
// (`nameWin(r, W, H)`: W and H the window in px) returning the extra layer's
// HTML. They're exported at the bottom and joined to the rest in
// js/backgrounds.js.

import {
  fx,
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
  oval,
  view,
} from './bg-kit.js';

// Where things the win effects start from were drawn (set by the designs:
// a win only plays over its own theme's background, so the design ran first).
const layout = {};

// ======================================================================
// Campfire
// ======================================================================

/**
 * A pine as one dark shape: tiers of boughs widening downwards, its foot at
 * (x, base), h tall and w wide at the lowest boughs. Returns the path.
 */
function pine(r, x, base, h, w, tiers) {
  const top = base - h;
  const skirt = base - h * 0.07; // the boughs stop above the ground: the trunk shows
  const step = (skirt - top) / tiers;
  const left = [];
  const right = [];
  for (let i = 1; i <= tiers; i++) {
    const y = top + step * i;
    const half = (w / 2) * Math.pow(i / tiers, 0.85);
    const lo = half * between(r, 0.9, 1.08);
    const ro = half * between(r, 0.9, 1.08);
    left.push(`L${fx(x - lo)} ${fx(y)}`);
    right.push(`L${fx(x + ro)} ${fx(y)}`);
    if (i < tiers) {
      // the notch between this tier and the next
      const lift = step * between(r, 0.1, 0.28);
      left.push(`L${fx(x - lo * between(r, 0.48, 0.62))} ${fx(y - lift)}`);
      right.push(`L${fx(x + ro * between(r, 0.48, 0.62))} ${fx(y - lift)}`);
    }
  }
  const tw = Math.max(1, w * 0.035);
  return (
    `M${fx(x)} ${fx(top)}${left.join('')}L${fx(x - tw)} ${fx(skirt)}V${fx(base)}H${fx(x + tw)}V${fx(skirt)}` +
    `${right.reverse().join('')}Z`
  );
}

/**
 * A line of mountains across w, its valleys along y and its peaks up to amp
 * above: [points, snow] as SVG paths (the snow lies on the tall peaks).
 */
function mountains(r, w, y, amp, peaks) {
  const pts = [];
  const span = w / peaks;
  for (let i = -1; i <= peaks * 2 + 1; i++) {
    const peak = i % 2 !== 0;
    pts.push([
      (i * span) / 2 + between(r, -0.18, 0.18) * span,
      y - amp * (peak ? between(r, 0.5, 1) : between(r, 0.08, 0.3)),
      peak,
    ]);
  }
  const line = `M${fx(pts[0][0])} ${fx(y + amp)}${pts.map(([px, py]) => `L${fx(px)} ${fx(py)}`).join('')}L${fx(pts[pts.length - 1][0])} ${fx(y + amp)}Z`;
  let snow = '';
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py, peak] = pts[i];
    if (!peak || y - py < amp * 0.68) continue;
    // a cap: down each slope a little way, with a ragged lower edge
    const [lx, ly] = pts[i - 1];
    const [rx, ry] = pts[i + 1];
    const t = between(r, 0.26, 0.36);
    const a = [px + (lx - px) * t, py + (ly - py) * t];
    const b = [px + (rx - px) * t, py + (ry - py) * t];
    const m1 = [a[0] + (b[0] - a[0]) * 0.3, a[1] - (py - a[1]) * -0.18];
    const m2 = [a[0] + (b[0] - a[0]) * 0.52, Math.max(a[1], b[1]) + amp * 0.03];
    const m3 = [a[0] + (b[0] - a[0]) * 0.76, b[1] - amp * 0.03];
    snow += `M${fx(px)} ${fx(py)}L${fx(a[0])} ${fx(a[1])}L${fx(m1[0])} ${fx(m1[1] - amp * 0.04)}L${fx(m2[0])} ${fx(m2[1])}L${fx(m3[0])} ${fx(m3[1])}L${fx(b[0])} ${fx(b[1])}Z`;
  }
  return [line, snow];
}

// A flame in a 40 x 60 box, standing on the middle of its bottom edge.
const FLAME = 'M20 0C25 13 38 23 36 39C35 51 28 60 20 60C12 60 5 51 4 39C2 25 15 16 20 0Z';

// The tent, lit from inside, in a 100 x 60 box (its foot along the bottom).
const TENT =
  '<ellipse cx="50" cy="60" rx="56" ry="4.5" style="fill:#050b0e;fill-opacity:.5"/>' +
  // guy lines and their pegs
  '<path d="M9 34L-12 59M91 34L112 59" style="stroke:#c9b48a;stroke-opacity:.5;stroke-width:.7"/>' +
  '<path d="M-12 56v4M112 56v4" style="stroke:#8a765a;stroke-width:1.4;stroke-linecap:round"/>' +
  '<path d="M2 60C4 22 30 2 50 2C70 2 96 22 98 60Z" style="fill:url(#bw-tent)"/>' +
  // the poles' seams
  '<path d="M50 2C39 20 31 40 28 60M50 2C63 20 72 41 76 60" style="stroke:#a2501c;stroke-opacity:.75;stroke-width:1"/>' +
  // the door: one flap rolled back, the lamp inside
  '<path d="M30 60C33 40 40 20 50 5C57 22 60 42 61 60Z" style="fill:#fff4cf"/>' +
  '<path d="M50 5C57 22 60 42 61 60H47C48 40 49 20 50 5Z" style="fill:#f0a652"/>' +
  '<path d="M50 5C49 20 48 40 47 60" style="stroke:#a2501c;stroke-opacity:.8;stroke-width:.8"/>' +
  '<path d="M30 60C29 52 31 46 36 44C35 50 35 55 36 60Z" style="fill:#d98a3e"/>' +
  // a rim of shadow along the ground
  '<path d="M2 60C2.4 55 3 50 4 46H96C97 50 97.6 55 98 60Z" style="fill:#6b2f12;fill-opacity:.28"/>';

// A log lying on its side, in a 64 x 18 box: its cut end faces the fire.
const LOG =
  '<path d="M7 2H56a7 8 0 0 1 0 16H7a7 8 0 0 1 0-16Z" style="fill:#3d2a1e"/>' +
  '<path d="M7 2H56a7 8 0 0 1 2.5 .5H8.5a7 8 0 0 0-1.5 15.5a7 8 0 0 1 0-16Z" style="fill:#6a4a31"/>' +
  '<path d="M14 7h9M30 12h12M22 15h6M40 6h8" style="stroke:#2a1c14;stroke-width:1;stroke-linecap:round"/>' +
  '<ellipse cx="56" cy="10" rx="6.2" ry="8" style="fill:#c98d55"/>' +
  '<ellipse cx="56" cy="10" rx="4" ry="5.3" style="fill:none;stroke:#8a5b34;stroke-width:.9"/>' +
  '<ellipse cx="56" cy="10" rx="1.8" ry="2.4" style="fill:none;stroke:#8a5b34;stroke-width:.9"/>';

// A dog asleep, nose on its paws, in a 62 x 28 box (facing right).
const DOG =
  '<path d="M7 26C1 26-2 20 3.5 16.5" style="fill:none;stroke:#8c5730;stroke-width:3.6;stroke-linecap:round"/>' +
  '<path d="M5 27C1 17 9 8 23 8C35 8 43 13 45 21L47 27Z" style="fill:#a3663a"/>' +
  '<ellipse cx="14" cy="20.5" rx="9.5" ry="6.8" style="fill:#b97a45"/>' +
  '<path d="M38 27h18.5a2.2 2.2 0 0 0 0-4H41Z" style="fill:#d09458"/>' +
  '<ellipse cx="47" cy="19.5" rx="8.2" ry="6.2" style="fill:#b97a45"/>' +
  '<ellipse cx="54.3" cy="22.2" rx="5.2" ry="3.5" style="fill:#d09458"/>' +
  '<circle cx="58.7" cy="21.4" r="1.4" style="fill:#2b1a12"/>' +
  '<path d="M43 14.5C40.5 19.5 41.5 25 45 26.5C47.5 22.5 47.5 18 45.5 14.5Z" style="fill:#6e4526"/>' +
  '<path d="M48.6 19.2q1.6 1.3 3.2 0" style="fill:none;stroke:#2b1a12;stroke-width:.8;stroke-linecap:round"/>';

// An owl on its perch, in a 30 x 40 box; its eyes are a piece of their own, so they can blink.
const OWL =
  '<path d="M6 9.5L4.5 1.5L11.5 5.5ZM24 9.5L25.5 1.5L18.5 5.5Z" style="fill:#2f2a26"/>' +
  '<path d="M15 5C6 5 4 14 4 24C4 33 9 38 15 38C21 38 26 33 26 24C26 14 24 5 15 5Z" style="fill:#3d3631"/>' +
  '<path d="M4.5 20C3 27 5 34 10 37C7 32 6.5 26 7 20ZM25.5 20C27 27 25 34 20 37C23 32 23.5 26 23 20Z" style="fill:#2a2521"/>' +
  '<circle cx="10.3" cy="14" r="5.4" style="fill:#75685a"/><circle cx="19.7" cy="14" r="5.4" style="fill:#75685a"/>' +
  '<path d="M10.5 24.5l1.5 1.5l1.5-1.5M16.5 24.5l1.5 1.5l1.5-1.5M13.5 28.5l1.5 1.5l1.5-1.5M10.5 32l1.5 1.5l1.5-1.5M16.5 32l1.5 1.5l1.5-1.5" style="fill:none;stroke:#8f8170;stroke-width:.8;stroke-linecap:round"/>' +
  '<path d="M15 15.5L13.3 19.3H16.7Z" style="fill:#e2a74a"/>' +
  '<path d="M11 38v2M13 38v2M17 38v2M19 38v2" style="stroke:#c79a4a;stroke-width:1;stroke-linecap:round"/>';
const OWL_EYES =
  '<circle cx="10.3" cy="14" r="3.3" style="fill:#ffd75e"/><circle cx="19.7" cy="14" r="3.3" style="fill:#ffd75e"/>' +
  '<circle cx="10.6" cy="14" r="1.5" style="fill:#1a1410"/><circle cx="19.4" cy="14" r="1.5" style="fill:#1a1410"/>';

// A storm lantern, in a 14 x 24 box, hanging from the top of its handle.
const LANTERN =
  '<path d="M3.5 7C3.5 1 10.5 1 10.5 7" style="fill:none;stroke:#55606a;stroke-width:1"/>' +
  '<rect x="3" y="6" width="8" height="2.2" rx=".8" style="fill:#3b454e"/>' +
  '<rect x="3.6" y="8.2" width="6.8" height="10.5" rx="2.2" style="fill:#ffe9a8"/>' +
  '<path d="M7 11.5C8.3 13.5 9 14.5 7 16.5C5 14.5 5.7 13.5 7 11.5Z" style="fill:#ffb347"/>' +
  '<path d="M3.6 10v7M10.4 10v7" style="stroke:#3b454e;stroke-width:.7"/>' +
  '<rect x="2.6" y="18.7" width="8.8" height="3" rx="1" style="fill:#3b454e"/>';

/** Campfire: a camp among the pines at night: the fire and its sparks, a tent lit from inside, a lake and mountains under the stars. */
function campfire(r) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  // the clearing's edge, the lake behind it, and the far shore
  const gy = H - Math.max(M * 0.26, H * 0.2);
  const hz = gy - M * 0.17;
  const bank = gy - M * 0.035;
  const moon = [W * (wide ? 0.7 : 0.74), Math.max(M * 0.13, H * 0.12)];
  // The camp: fire, tent, and a log to sit on. On a wide screen they stand in
  // a row, log, fire, tent. A tall one has no room for that: the fire is at
  // the left, the tent behind it at the right, the log in front of the tent.
  const pw = Math.max(M * 0.3, Math.min(M * 0.46, W * 0.3)); // how wide the two framing pines are
  const tw = M * 0.31; // the tent's width
  // (the tent keeps clear of the right-hand pine, and the fire of the tent)
  const tentX = wide ? Math.min(W * 0.45 + M * 0.52, W - pw * 0.5 - tw * 0.56) : W * 0.7;
  const fire = [wide ? Math.min(W * 0.45, tentX - M * 0.4) : W * 0.35, gy + (H - gy) * (wide ? 0.5 : 0.48)];
  const tent = [tentX, gy + (H - gy) * (wide ? 0.36 : 0.3)];
  const logW = M * 0.2;
  const log = wide ? [fire[0] - M * 0.34, gy + (H - gy) * 0.5] : [W * 0.69, gy + (H - gy) * 0.8];
  const turned = wide ? 1 : -1; // (which way the log's cut end, and the dog, face: towards the fire)
  layout.fire = fire;
  layout.campSky = hz;

  let art =
    '<defs>' +
    `<radialGradient id="bw-moon" cx="${fx(moon[0])}" cy="${fx(moon[1])}" r="${fx(M * 0.3)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#a9dbe0" stop-opacity=".22"/><stop offset="1" stop-color="#bfe3e6" stop-opacity="0"/></radialGradient>` +
    '<linearGradient id="bw-lake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c4250"/><stop offset="1" stop-color="#0c1f2a"/></linearGradient>' +
    '<radialGradient id="bw-tent" cx="46" cy="50" r="62" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffe9ae"/><stop offset=".42" stop-color="#f7ad52"/><stop offset="1" stop-color="#b85d26"/></radialGradient>' +
    `<clipPath id="bw-lakeclip"><rect y="${fx(hz)}" width="${fx(W)}" height="${fx(bank - hz + 2)}"/></clipPath>` +
    '</defs>';
  // stars: more of them, and smaller, than could twinkle
  for (let i = 0; i < Math.round(70 + (W / M) * 40); i++) {
    const big = r() < 0.12;
    art += `<circle cx="${fx(r() * W)}" cy="${fx(r() * hz * 0.97)}" r="${fx(big ? between(r, 1, 1.5) : between(r, 0.4, 0.95))}" style="fill:${pick(r, ['#fff', '#fff', '#d9efff', '#ffe9c9'])};fill-opacity:${fx(between(r, 0.3, big ? 1 : 0.8))}"/>`;
  }
  // a thin moon, tipped back, and the haze round it
  {
    const R = M * 0.045;
    art +=
      `<rect width="${fx(W)}" height="${fx(hz)}" style="fill:url(#bw-moon)"/>` +
      `<path transform="rotate(-28 ${fx(moon[0])} ${fx(moon[1])})" d="M${fx(moon[0])} ${fx(moon[1] - R)}A${fx(R)} ${fx(R)} 0 0 1 ${fx(moon[0])} ${fx(moon[1] + R)}A${fx(R * 0.56)} ${fx(R)} 0 0 0 ${fx(moon[0])} ${fx(moon[1] - R)}Z" style="fill:#f4f0dc"/>`;
  }
  // two lines of mountains, snow on the tall ones
  const [far, farSnow] = mountains(r, W, hz - M * 0.02, M * 0.3, Math.max(3, Math.round(W / (M * 0.42))));
  const [near, nearSnow] = mountains(r, W, hz + M * 0.01, M * 0.19, Math.max(3, Math.round(W / (M * 0.3))));
  art +=
    `<path d="${far}" style="fill:#10293a"/><path d="${farSnow}" style="fill:#6b97a8;fill-opacity:.5"/>` +
    `<path d="${near}" style="fill:#0b1f2c"/><path d="${nearSnow}" style="fill:#3f6475;fill-opacity:.5"/>`;
  // pines along the far shore, small with distance
  {
    let d = '';
    for (let x = -M * 0.02; x < W + M * 0.03; x += M * between(r, 0.018, 0.04)) {
      const h = M * between(r, 0.03, 0.075);
      d += pine(r, x, hz + 1, h, h * 0.45, 4);
    }
    art += `<path d="${d}" style="fill:#0a1a22"/>`;
  }
  // the lake: the mountains upside down in it, and the moon broken into glints
  // (cut to the lake by a group outside the one that's turned over: on the same
  // one the cut would turn over too, and darken the sky above the water)
  art +=
    `<rect y="${fx(hz)}" width="${fx(W)}" height="${fx(bank - hz + 2)}" style="fill:url(#bw-lake)"/>` +
    `<g clip-path="url(#bw-lakeclip)"><g transform="translate(0 ${fx(hz * 2)}) scale(1 -1)" style="opacity:.3"><path d="${far}" style="fill:#0a1e2a"/><path d="${near}" style="fill:#081822"/></g></g>`;
  for (let i = 0; i < 22; i++) {
    const t = r();
    const y = hz + (bank - hz) * (0.08 + t * 0.86);
    const w = M * (0.012 + t * 0.07) * between(r, 0.5, 1);
    const x = moon[0] + between(r, -1, 1) * M * (0.015 + t * 0.07);
    art += `<path d="M${fx(x - w / 2)} ${fx(y)}h${fx(w)}" style="stroke:#e6f3ee;stroke-opacity:${fx(between(r, 0.25, 0.7))};stroke-width:${fx(0.8 + t * 1.2)};stroke-linecap:round"/>`;
  }
  for (let i = 0; i < 16; i++) {
    const y = hz + (bank - hz) * between(r, 0.1, 0.95);
    const w = M * between(r, 0.03, 0.12);
    art += `<path d="M${fx(r() * W)} ${fx(y)}h${fx(w)}" style="stroke:#5f8fa0;stroke-opacity:${fx(between(r, 0.12, 0.3))};stroke-width:1;stroke-linecap:round"/>`;
  }
  // the near bank: pines either side, the middle left open to the lake
  {
    let d = '';
    const gap = [W * (wide ? 0.4 : 0.3), W * (wide ? 0.78 : 0.8)];
    for (let x = -M * 0.03; x < W + M * 0.06; x += M * between(r, 0.05, 0.1)) {
      const inGap = x > gap[0] && x < gap[1];
      if (inGap && r() < 0.86) continue;
      const edge = Math.min(Math.abs(x - gap[0]), Math.abs(x - gap[1])) / (M * 0.3);
      const h = M * (inGap ? between(r, 0.07, 0.11) : between(r, 0.16, 0.3) * Math.min(1, 0.55 + edge));
      d += pine(r, x, bank + M * 0.02, h, h * between(r, 0.4, 0.5), 5 + Math.round(h / (M * 0.07)));
    }
    art += `<path d="${d}" style="fill:#07151b"/>`;
  }
  // the clearing
  art +=
    `<path d="M0 ${fx(gy - M * 0.012)}C${fx(W * 0.2)} ${fx(gy - M * 0.03)} ${fx(W * 0.38)} ${fx(gy + M * 0.012)} ${fx(W * 0.56)} ${fx(gy)}C${fx(W * 0.74)} ${fx(gy - M * 0.014)} ${fx(W * 0.88)} ${fx(gy - M * 0.03)} ${fx(W)} ${fx(gy - M * 0.01)}V${fx(H)}H0Z" style="fill:#0b171a"/>` +
    `<path d="M0 ${fx(gy + M * 0.05)}C${fx(W * 0.3)} ${fx(gy + M * 0.02)} ${fx(W * 0.7)} ${fx(gy + M * 0.035)} ${fx(W)} ${fx(gy + M * 0.045)}V${fx(H)}H0Z" style="fill:#0f1e20"/>`;
  // tufts of grass along its edge and across it
  {
    let d = '';
    for (let i = 0; i < Math.round(W / 9); i++) {
      const x = r() * W;
      const y = gy + (H - gy) * Math.pow(r(), 1.7) * 0.9 - M * 0.004;
      const s = M * between(r, 0.008, 0.02);
      d += `M${fx(x)} ${fx(y)}l${fx(-s * 0.4)} ${fx(-s)}M${fx(x)} ${fx(y)}l${fx(s * 0.1)} ${fx(-s * 1.3)}M${fx(x)} ${fx(y)}l${fx(s * 0.55)} ${fx(-s * 0.9)}`;
    }
    art += `<path d="${d}" style="stroke:#17302f;stroke-width:1.1;stroke-linecap:round"/>`;
  }
  // a canoe pulled up on the bank
  if (wide || W > M * 0.9) {
    const cw = M * 0.2;
    const cx = wide ? W * 0.62 : W * 0.46;
    art += put(
      '<path d="M0 2C14 4 46 4 60 2C56 9 48 11 30 11C12 11 4 9 0 2Z" style="fill:#7d2f26"/><path d="M0 2C14 4 46 4 60 2C46 5.5 14 5.5 0 2Z" style="fill:#c8a26a"/><path d="M18 3.8v6.5M42 3.8v6.5" style="stroke:#5a1f19;stroke-width:1"/><path d="M26-3L50 10" style="stroke:#c8a26a;stroke-width:1.3;stroke-linecap:round"/>',
      cx,
      bank + M * 0.008,
      cw / 60
    );
  }
  // the tent
  art += put(TENT, tent[0] - tw / 2, tent[1] - tw * 0.6, tw / 100);
  // the log to sit on, two mugs on it, and the dog in front (drawn as its own
  // piece below, so it can breathe)
  art += put(
    LOG +
      '<path d="M22 2v-5.5h5V2ZM27-1.5h2.2v2.6H27" style="fill:#e8e2d2;stroke:#e8e2d2;stroke-width:.6"/>' +
      '<path d="M34 2v-5h4.6V2ZM38.6-1.5h2v2.4h-2" style="fill:#c44a3a;stroke:#c44a3a;stroke-width:.6"/>',
    log[0] - (turned * logW) / 2,
    log[1] - logW * 0.34,
    (turned * logW) / 64,
    logW / 64
  );
  // the fire's bed: stones behind, and the logs, burning at the middle
  const fs = M * 0.2; // the fire's width, stones and all
  {
    const [x, y] = fire;
    let stones = '';
    for (let i = 0; i < 7; i++) {
      const a = Math.PI + (i / 6) * Math.PI; // the far half of the ring
      const sx = x + Math.cos(a) * fs * 0.47;
      const sy = y - fs * 0.03 + Math.sin(a) * fs * 0.12;
      stones += `<ellipse cx="${fx(sx)}" cy="${fx(sy)}" rx="${fx(fs * between(r, 0.06, 0.085))}" ry="${fx(fs * between(r, 0.045, 0.06))}" style="fill:${pick(r, ['#59493d', '#4b4038', '#655445'])}"/>`;
    }
    // one log of the fire: a thick rounded stick `len` long in the colour `c`,
    // lying across the fire's middle and turned `a` degrees
    const stick = (a, len, c) =>
      `<path transform="rotate(${a} ${fx(x)} ${fx(y - fs * 0.03)})" d="M${fx(x - len / 2)} ${fx(y - fs * 0.03)}h${fx(len)}" style="stroke:${c};stroke-width:${fx(fs * 0.085)};stroke-linecap:round"/>`;
    art +=
      `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(fs * 0.5)}" ry="${fx(fs * 0.13)}" style="fill:#1a1210"/>` +
      stones +
      stick(-24, fs * 0.74, '#3a2418') +
      stick(22, fs * 0.76, '#4a2e1c') +
      stick(-4, fs * 0.6, '#2c1b12') +
      // their glowing hearts
      `<ellipse cx="${fx(x)}" cy="${fx(y - fs * 0.04)}" rx="${fx(fs * 0.2)}" ry="${fx(fs * 0.05)}" style="fill:#ff8a2e"/>` +
      `<ellipse cx="${fx(x)}" cy="${fx(y - fs * 0.045)}" rx="${fx(fs * 0.1)}" ry="${fx(fs * 0.028)}" style="fill:#ffd676"/>`;
  }
  // two sticks propped by the fire, a marshmallow on each
  {
    const [x, y] = fire;
    [
      [0.62, 0.34, 0.25],
      [0.74, 0.28, 0.3],
    ].forEach(([out, tx, ty]) => {
      const x0 = x + fs * out;
      const x1 = x + fs * tx;
      const y1 = y - fs * ty;
      art +=
        `<path d="M${fx(x0)} ${fx(y + fs * 0.06)}L${fx(x1)} ${fx(y1)}" style="stroke:#6a4a31;stroke-width:${fx(Math.max(1, fs * 0.014))};stroke-linecap:round"/>` +
        `<rect x="${fx(x1 - fs * 0.035)}" y="${fx(y1 - fs * 0.028)}" width="${fx(fs * 0.07)}" height="${fx(fs * 0.056)}" rx="${fx(fs * 0.018)}" transform="rotate(-35 ${fx(x1)} ${fx(y1)})" style="fill:#fbf0d8"/>`;
    });
  }

  // the two big pines that frame the camp, and the branch the owl sits on
  // (their feet are well below the screen, so it's their boughs we see, and
  // on a tall screen they are slimmer, to leave the camp its room)
  const ph = Math.min(H * 0.9, M * 1.75) * 1.18;
  const lp = [M * 0.02, H + ph * 0.16];
  const rp = [W - M * 0.01, H + ph * 0.15];
  const perch = [rp[0] - M * 0.17, H - Math.min(H * 0.9, M * 1.75) * (wide ? 0.6 : 0.52)];
  let front =
    `<path d="${pine(r, lp[0], lp[1], ph * 0.92, pw * 0.92, 10)}" style="fill:#040b0e"/>` +
    `<path d="${pine(r, rp[0], rp[1], ph, pw, 11)}" style="fill:#040b0e"/>` +
    // the owl's branch, bare, reaching out of the right-hand pine
    `<path d="M${fx(rp[0])} ${fx(perch[1] + M * 0.03)}C${fx(rp[0] - M * 0.08)} ${fx(perch[1] + M * 0.012)} ${fx(perch[0] + M * 0.03)} ${fx(perch[1] + M * 0.004)} ${fx(perch[0] - M * 0.05)} ${fx(perch[1] - M * 0.006)}" style="fill:none;stroke:#040b0e;stroke-width:${fx(M * 0.012)};stroke-linecap:round"/>` +
    `<path d="M${fx(perch[0] - M * 0.01)} ${fx(perch[1])}l${fx(-M * 0.03)} ${fx(-M * 0.03)}" style="stroke:#040b0e;stroke-width:${fx(M * 0.006)};stroke-linecap:round"/>`;
  // ...and the low branch on the left one, where the lantern hangs
  // (the lantern lights it, so it isn't black like the rest)
  const hook = [lp[0] + M * 0.15, H - Math.min(H * 0.9, M * 1.75) * (wide ? 0.4 : 0.27)];
  front += `<path d="M${fx(lp[0])} ${fx(hook[1] + M * 0.03)}C${fx(lp[0] + M * 0.08)} ${fx(hook[1])} ${fx(hook[0] - M * 0.05)} ${fx(hook[1] - M * 0.012)} ${fx(hook[0] + M * 0.025)} ${fx(hook[1] - M * 0.008)}" style="fill:none;stroke:#2c2118;stroke-width:${fx(M * 0.011)};stroke-linecap:round"/>`;

  // ---- now the layers, back to front ----
  const sky = (hz / H) * 100;
  let h = el('bg-glow', {
    // (the last light of the day, low behind the mountains)
    background: `linear-gradient(#050c17, #0a1c2b ${fx(sky - (M / H) * 48)}%, #1c4758 ${fx(sky)}%, #0b171a ${fx(sky + 1)}%)`,
  });
  h += screen(art);
  // stars that twinkle
  for (let i = 0; i < 10; i++) {
    const s = between(r, 0.5, 0.95);
    h += el('bg-shape bg-twinkle', {
      left: `${fx(between(r, 3, 97))}%`,
      top: `${fx(between(r, 2, (hz / H) * 80))}%`,
      width: `${fx(s)}vmin`,
      height: `${fx(s)}vmin`,
      'border-radius': '50%',
      background: '#f4fbff',
      '--d': `${fx(between(r, 2.4, 5))}s`,
      '--delay': `${fx(-r() * 5)}s`,
    });
  }
  // a shooting star now and then
  h += el('bw-shoot', {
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
    h += el('bg-shape bg-float bw-mist', {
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
  // the fire's light on the ground and on everything near it
  h += el('bw-firelight', {
    left: `${fx(fire[0] - M * 0.62)}px`,
    top: `${fx(fire[1] - M * 0.3)}px`,
    width: `${fx(M * 1.24)}px`,
    height: `${fx(M * 0.5)}px`,
  });
  // smoke going up and off on the wind
  // (a tall screen has more sky to cross)
  const lift = Math.min(H * 0.55, M * 1.1);
  for (let i = 0; i < 9; i++) {
    const s = M * between(r, 0.09, 0.13);
    h += el('bw-smoke', {
      left: `${fx(fire[0] - s / 2 + between(r, -1, 1) * M * 0.012)}px`,
      top: `${fx(fire[1] - fs * 0.86 - s / 2)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--dx': `${fx(lift * between(r, 0.3, 0.42))}px`,
      '--dy': `${fx(-lift * between(r, 0.86, 1))}px`,
      '--d': '15s',
      '--delay': `${fx(-i * 1.67)}s`,
      '--rest': fx((i + 0.5) / 9), // (how far up it stands when nothing moves)
    });
  }
  // the flames: tongues at the sides, then the body from the outside in, each
  // flickering in its own time
  {
    const [x, y] = fire;
    const base = y - fs * 0.05;
    // one tongue of flame: `w` wide and `ht` high, standing `dx` to one side
    // of the fire's middle and leaning `tilt` degrees, filled with the
    // gradient `fill`; it flickers once every `d` seconds, starting `delay`
    // into its flicker
    const flame = (w, ht, dx, tilt, fill, d, delay) =>
      el(
        'bw-tongue',
        {
          left: `${fx(x + dx - w / 2)}px`,
          top: `${fx(base - ht)}px`,
          width: `${fx(w)}px`,
          height: `${fx(ht)}px`,
          transform: `rotate(${tilt}deg)`,
        },
        el(
          'bw-flame',
          { '--d': `${d}s`, '--delay': `${delay}s` },
          `<svg viewBox="0 0 40 60" preserveAspectRatio="none"><path d="${FLAME}" style="fill:${fill}"/></svg>`
        )
      );
    h +=
      flame(fs * 0.26, fs * 0.5, -fs * 0.15, -13, '#ff5a1f', 1.3, -0.4) +
      flame(fs * 0.24, fs * 0.44, fs * 0.16, 12, '#ff5a1f', 1.1, -0.8) +
      flame(fs * 0.48, fs * 0.86, 0, 0, '#ff6f24', 1.5, 0) +
      flame(fs * 0.36, fs * 0.66, fs * 0.01, 0, '#ff9a34', 1.15, -0.3) +
      flame(fs * 0.24, fs * 0.46, -fs * 0.01, 0, '#ffd257', 0.85, -0.5) +
      flame(fs * 0.12, fs * 0.25, 0, 0, '#fff3c8', 0.7, -0.2);
    // sparks carried up
    for (let i = 0; i < 10; i++) {
      const s = M * between(r, 0.005, 0.01);
      h += el('bw-spark', {
        left: `${fx(x + between(r, -1, 1) * fs * 0.14)}px`,
        top: `${fx(base - fs * between(r, 0.3, 0.6))}px`,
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
    // the near half of the ring of stones, in front of the flames
    let stones = '';
    for (let i = 0; i < 6; i++) {
      const a = (i / 5) * Math.PI;
      const sx = x + Math.cos(a) * fs * 0.5;
      const sy = y + fs * 0.01 + Math.sin(a) * fs * 0.13;
      stones +=
        `<ellipse cx="${fx(sx)}" cy="${fx(sy)}" rx="${fx(fs * between(r, 0.07, 0.095))}" ry="${fx(fs * between(r, 0.05, 0.065))}" style="fill:${pick(r, ['#3a332f', '#463c35', '#2f2a27'])}"/>` +
        `<path d="M${fx(sx - fs * 0.05)} ${fx(sy - fs * 0.035)}q${fx(fs * 0.05)} ${fx(-fs * 0.03)} ${fx(fs * 0.1)} 0" style="fill:none;stroke:#b8763f;stroke-opacity:.7;stroke-width:${fx(Math.max(1, fs * 0.012))};stroke-linecap:round"/>`;
    }
    h += screen(stones);
  }
  // the dog, asleep by the log
  {
    const dw = M * 0.15;
    const dh = (dw * 28) / 62;
    // (in front of the log's cut end, facing the fire)
    const dx = log[0] + turned * logW * 0.28 - dw / 2;
    h += sprite(
      'bw-breathe',
      dx,
      log[1] + M * 0.042 - dh,
      dw,
      dh,
      '0 0 62 28',
      turned < 0 ? `<g transform="translate(62 0) scale(-1 1)">${DOG}</g>` : DOG
    );
  }
  // the framing pines
  h += screen(front);
  // the lantern on its branch, its light, and two moths that can't leave it alone
  {
    const lw = M * 0.04;
    const lh = (lw * 24) / 14;
    const cx = hook[0];
    const cy = hook[1] + lh * 0.6;
    h += el('bw-halo', {
      left: `${fx(cx - M * 0.12)}px`,
      top: `${fx(cy - M * 0.12)}px`,
      width: `${fx(M * 0.24)}px`,
      height: `${fx(M * 0.24)}px`,
    });
    h += sprite('bw-still', cx - lw / 2, hook[1] - lh * 0.04, lw, lh, '0 0 14 24', LANTERN);
    for (let i = 0; i < 2; i++) {
      const R = M * (i ? 0.05 : 0.034);
      h += el(
        i ? 'bg-spin' : 'bg-spin-rev',
        {
          left: `${fx(cx - R)}px`,
          top: `${fx(cy - R)}px`,
          width: `${fx(R * 2)}px`,
          height: `${fx(R * 2)}px`,
          '--d': `${i ? 3.7 : 2.9}s`,
          '--delay': `${-i * 1.3}s`,
        },
        `<i class="bw-moth" style="--d:${i ? 0.9 : 1.3}s"></i>`
      );
    }
  }
  // the owl, blinking
  {
    const ow = M * 0.075;
    const oh = (ow * 40) / 30;
    const x = perch[0] - ow / 2;
    const y = perch[1] - oh * 0.97;
    h += sprite('bw-still', x, y, ow, oh, '0 0 30 40', OWL);
    h += sprite('bw-blink', x, y, ow, oh, '0 0 30 40', OWL_EYES, { '--d': '7.5s' });
  }
  return h;
}

/** Win: the fire leaps and its sparks go up in a whirl, new stars come out all over the sky, and three of them fall. */
function campfireWin(r, W, H) {
  const M = Math.min(W, H);
  const [x, y] = layout.fire || [W * 0.4, H * 0.86];
  const hz = layout.campSky || H * 0.55;
  const fs = M * 0.2;
  let h = '';
  // the blaze: a burst of light, and one great flame over the fire
  h += el('bw-blaze', {
    left: `${fx(x - M * 0.2)}px`,
    top: `${fx(y - M * 0.26)}px`,
    width: `${fx(M * 0.4)}px`,
    height: `${fx(M * 0.4)}px`,
  });
  h += el(
    'bw-leap',
    {
      left: `${fx(x - fs * 0.3)}px`,
      top: `${fx(y - fs * 0.05 - fs * 1.05)}px`,
      width: `${fx(fs * 0.6)}px`,
      height: `${fx(fs * 1.05)}px`,
    },
    `<svg viewBox="0 0 40 60" preserveAspectRatio="none" style="width:100%;height:100%"><path d="${FLAME}" style="fill:#ffb347"/><path transform="translate(8 16) scale(.6 .73)" d="${FLAME}" style="fill:#ffe38a"/></svg>`
  );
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
    h += cluster('bw-whirl', x, y - fs * 0.4, bits, {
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
      const ph = (hz * 0.92) / rows;
      for (let k = 0; k < 9; k++) {
        bits.push([
          between(r, 0.06, 0.94) * pw,
          between(r, 0.08, 0.92) * ph,
          M * between(r, 0.006, 0.013),
          `radial-gradient(closest-side, #fff 34%, rgba(${pick(r, ['210, 235, 255', '255, 236, 200'])}, .5) 60%, transparent)`,
        ]);
      }
      h += cluster('bw-newstars', c * pw, q * ph, bits, {
        '--t': `${fx(0.5 + ((c * 2 + q * 3) % 7) * 0.22 + r() * 0.2)}s`,
      });
    }
  }
  // three falling stars
  for (let i = 0; i < 3; i++) {
    h += el('bw-meteor', {
      left: `${fx(W * between(r, 0.05, 0.6))}px`,
      top: `${fx(hz * between(r, 0.08, 0.5))}px`,
      width: `${fx(M * between(r, 0.18, 0.26))}px`,
      '--a': deg(between(r, 18, 32)),
      '--run': `${fx(M * between(r, 0.45, 0.7))}px`,
      '--t': `${fx(0.7 + i * 0.85 + r() * 0.3)}s`,
    });
  }
  return h;
}

// ======================================================================
// Reef
// ======================================================================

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

/** A branching coral, h tall, growing from (0, 0): antlers that fork and fork again, paler at the tips. */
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

/** Soft things that wave from a foot on (0, 0): n tapering arms, about h long, fanned over `fan` radians each way. */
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

/** A small fish in a 20 x 10 box, facing right. */
const minnow = (body, belly, fin) =>
  `<path d="M6 5L.5 1.3V8.7Z" style="fill:${fin}"/>` +
  `<ellipse cx="11.5" cy="5" rx="7.5" ry="3.7" style="fill:${body}"/>` +
  `<path d="M5 5.8C8 8.9 15 8.9 18.6 5.6C15 7.2 8 7.3 5 5.8Z" style="fill:${belly}"/>` +
  `<path d="M9 1.7L12.5 .3L14 1.9Z" style="fill:${fin}"/>` +
  '<circle cx="15.8" cy="4.2" r=".9" style="fill:#1b1f3a"/>';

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

/** Reef: a coral garden in warm, shallow water: fans and anemones swaying, fish about their business, a turtle passing, the sun coming down in shafts. */
function reef(r) {
  const { W, H, M, wide } = view();
  const floor = H - Math.max(M * 0.2, H * 0.15); // where the sand begins
  layout.reefFloor = floor;

  // ---- far off: the reef going away into the blue ----
  let far =
    '<defs>' +
    '<linearGradient id="bw-shaft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dbe8ff" stop-opacity=".3"/><stop offset="1" stop-color="#dbe8ff" stop-opacity="0"/></linearGradient>' +
    '<linearGradient id="bw-sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8f93cb"/><stop offset="1" stop-color="#6a6ea9"/></linearGradient>' +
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
  let sand = `<path d="M0 ${fx(floor + M * 0.015)}C${fx(W * 0.25)} ${fx(floor - M * 0.02)} ${fx(W * 0.4)} ${fx(floor + M * 0.025)} ${fx(W * 0.6)} ${fx(floor + M * 0.005)}C${fx(W * 0.8)} ${fx(floor - M * 0.018)} ${fx(W * 0.9)} ${fx(floor + M * 0.01)} ${fx(W)} ${fx(floor)}V${fx(H)}H0Z" style="fill:url(#bw-sand)"/>`;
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
  crops.forEach((crop, ci) => {
    const rw = M * 0.64 * crop.s;
    const rh = M * 0.25 * crop.s;
    const { svg, top } = rock(r, rw, rh, ...ROCK);
    art += put(svg, crop.x, base, 1);
    // (they're spread over the part of the outcrop that is on the screen, so
    // nothing is planted out of sight on a narrow one; the right-hand one is
    // mirrored)
    const [from, to] = [Math.max(crop.x - rw / 2, 0), Math.min(crop.x + rw / 2, W)];
    /** Where a thing `w` px wide at its foot stands: low enough for all of its foot to be on the rock. */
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
      else if (what === 'sponge') art += put(sponge(r, more, s, colour), x, y, 1);
      else if (what === 'brain') art += put(brainCoral(r, s, s * 0.52, colour), x, y, 1);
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
  {
    const n = Math.max(3, Math.round(W / (M * 0.3)));
    for (let i = 0; i < n; i++) {
      const x = (W * (i + between(r, 0.2, 0.8))) / n;
      const y = H + M * 0.01;
      const kind = (i + (wide ? 1 : 0)) % 3;
      taken.push([x, y - M * 0.03, M * 0.1]);
      if (kind === 0)
        front += put(
          branchCoral(r, M * between(r, 0.1, 0.14), pick(r, ['#ff8f7f', '#e667a5', '#ffa64d']), 1.2),
          x,
          y,
          1
        );
      else if (kind === 1)
        front += put(brainCoral(r, M * 0.13, M * 0.07, pick(r, ['#f0a95a', '#f29ab0'])), x, y, 1);
      else
        sway.push([
          x,
          y,
          M * 0.2,
          M * 0.17,
          arms(r, 7, M * 0.16, 0.5, M * 0.07, '#7fcf9a', ''),
          between(r, 4, 6),
          4,
          'grass',
        ]);
    }
  }
  // on the open sand: a clam, starfish, urchins, pebbles, and room for the crab to walk
  /** A height on the sand: 0 where the sea floor begins, 1 the bottom of the screen. */
  const sandY = (t) => floor + (H - floor) * t;
  const crab = wide ? [W * 0.28, W * 0.42] : [W * 0.36, W * 0.6];
  taken.push([(crab[0] + crab[1]) / 2, sandY(0.33), (crab[1] - crab[0]) / 2 + M * 0.03]);
  // (the clam where nothing at the very front hides it)
  const clear = [0.52, 0.48, 0.44, 0.56, 0.4].find(
    (k) => !taken.some(([x, , R]) => R < M * 0.11 && Math.abs(x - k * W) < M * 0.17)
  );
  layout.clam = [W * (clear ?? 0.52), sandY(wide ? 0.68 : 0.58)];
  taken.push([...layout.clam, M * 0.1]);
  art += put(CLAM, ...layout.clam, M * 0.0015);
  /** A free spot on the sand for something with `R` px round it: [x, y], or nothing if there's none left. */
  const spot = (R, low = 0.45, high = 0.92) => {
    for (let k = 0; k < 40; k++) {
      const [x, y] = [W * between(r, 0.05, 0.95), sandY(between(r, low, high))];
      // (seen at a slant, so things can be closer one behind another than side by side)
      if (taken.some(([tx, ty, tr]) => Math.hypot(x - tx, (y - ty) * 1.7) < tr + R)) continue;
      taken.push([x, y, R]);
      return [x, y];
    }
  };
  /** Put a thing on the sand, if there's a free spot. */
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
  let h = el('bg-glow', {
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
      `bw-surface${i ? ' bw-rev' : ''}`,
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
      'bw-shaft',
      {
        left: `${fx(W * (0.04 + i * 0.2 + between(r, -0.04, 0.04)) - sw / 2)}px`,
        width: `${fx(sw)}px`,
        height: `${fx(sh)}px`,
        '--a': deg(between(r, 6, 13)),
        '--o': fx(between(r, 0.5, 1)),
        '--d': `${fx(between(r, 7, 12))}s`,
        '--delay': `${fx(-r() * 12)}s`,
      },
      '<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="width:100%;height:100%"><path d="M38 0H62L100 100H0Z" style="fill:url(#bw-shaft)"/></svg>'
    );
  }
  // a manta ray passing far overhead
  {
    const mw = M * 0.3;
    h += el(
      'bw-swim',
      {
        top: `${fx(H * 0.07)}px`,
        width: `${fx(mw)}px`,
        height: `${fx(mw * 0.75)}px`,
        '--w': `${fx(mw)}px`,
        '--d': '95s',
        '--delay': '-30s',
        '--rs': 0.14,
      },
      `<div class="bw-flap" style="--d:3.4s"><svg viewBox="0 0 80 60" style="fill:#2f4190;stroke:#2f4190">${MANTA}</svg></div>`
    );
  }
  // a shoal a long way off, dark against the light
  {
    const sw = M * 0.42;
    const sh = M * 0.16;
    h += el(
      'bw-swim bw-left',
      {
        top: `${fx(H * 0.3)}px`,
        width: `${fx(sw)}px`,
        height: `${fx(sh)}px`,
        '--w': `${fx(sw)}px`,
        '--d': '70s',
        '--delay': '-20s',
        '--rs': 0.5,
      },
      `<div class="bw-bob" style="--d:5s;--dy:${fx(M * 0.012)}px"><svg viewBox="0 0 ${fx(sw)} ${fx(sh)}"><g transform="translate(${fx(sw)} 0) scale(-1 1)">${shoal(r, 22, sw, sh, M * 0.026, [minnow('#33478f', '#33478f', '#33478f')])}</g></svg></div>`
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
      'bw-caustic',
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
    'bw-gape',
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
      kind === 'anemone' ? 'bw-waft' : 'bw-sway',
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
  // a crab on the sand, out sideways and back
  {
    const cw = M * 0.055;
    const [x0, x1] = crab;
    h += sprite('bw-dart', x0, sandY(0.33) - cw * 0.6, cw, cw * 0.7, '0 0 30 21', CRAB, {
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
      'bw-hover',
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
        'bw-dart',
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
      `<div class="bw-bob" style="--d:${bob}s;--dy:${fx(M * 0.02)}px"><svg viewBox="${box}">${inner}</svg></div>`
    );
  {
    const bw = M * 0.085;
    const pair = `<g transform="translate(0 6)">${BUTTERFLYFISH}</g><g transform="translate(34 0) scale(.9)">${BUTTERFLYFISH}</g>`;
    h += swimmer('bw-swim', floor - M * 0.36, bw * 2.2, bw * 0.92, '0 0 62 30', pair, 48, -8, 0.7, 3.6);
    const pw = M * 0.17;
    h += swimmer(
      'bw-swim bw-left',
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
      'bw-swim',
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
      h += el('bw-bubble', {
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
      'bw-swim',
      {
        top: `${fx(H * (wide ? 0.16 : 0.2))}px`,
        width: `${fx(tw)}px`,
        height: `${fx(th)}px`,
        '--w': `${fx(tw)}px`,
        '--d': '80s',
        '--delay': '-52s',
        '--rs': 0.56,
      },
      `<div class="bw-bob" style="--d:6s;--dy:${fx(M * 0.03)}px">` +
        layer('bw-flipper bw-far', FLIPPER_FAR, { '--d': '2.8s' }) +
        layer('bw-layer', TURTLE) +
        layer('bw-flipper', FLIPPER_NEAR, { '--d': '2.8s' }) +
        '</div>'
    );
  }
  return h;
}

/**
 * Win: shoals of bright fish pour across, the reef fizzes with bubbles, the
 * corals sparkle and the clam's pearl shines out (everything swims and sways
 * faster).
 */
function reefWin(r, W, H) {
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
      'bw-shine',
      x - R,
      y - R,
      R * 2,
      R * 2,
      '-100 -100 200 200',
      `<defs><radialGradient id="bw-pearl"><stop offset="0" stop-color="#fff"/><stop offset=".12" stop-color="#fdf0ff" stop-opacity=".95"/><stop offset=".4" stop-color="#d9c8ff" stop-opacity=".4"/><stop offset="1" stop-color="#bfe6ff" stop-opacity="0"/></radialGradient></defs><circle r="80" style="fill:url(#bw-pearl)"/><path d="${rays}" style="fill:#fff;fill-opacity:.55"/>`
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
      'bw-shoal',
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
      'bw-fizz',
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
    h += cluster('bw-newstars', i * pw, floor - M * 0.3, bits, {
      '--t': `${fx(0.3 + i * 0.3 + r() * 0.3)}s`,
    });
  }
  return h;
}

// ======================================================================
// Greenhouse
// ======================================================================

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

/** One orchid flower, s across, centred on (0, 0). */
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

/** An orchid in its pot, h high in all, standing on (0, 0): strap leaves, and a stem that arches over with flowers along it. */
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
const butterfly = (wing, edge) =>
  `<g style="fill:${wing};stroke:${edge};stroke-width:1.4;stroke-linejoin:round">` +
  '<path d="M20 15C16 5 7 0 3 4C0 10 6 16 20 17Z"/><path d="M20 15C24 5 33 0 37 4C40 10 34 16 20 17Z"/>' +
  '<path d="M20 17C13 16 7 20 8 26C11 31 17 27 20 20Z"/><path d="M20 17C27 16 33 20 32 26C29 31 23 27 20 20Z"/></g>' +
  `<g style="fill:${mix(wing, '#ffffff', 0.6)}"><circle cx="8" cy="8" r="1.6"/><circle cx="32" cy="8" r="1.6"/><circle cx="12" cy="24" r="1.2"/><circle cx="28" cy="24" r="1.2"/></g>` +
  '<path d="M20 10L17 4.5M20 10L23 4.5" style="fill:none;stroke:#3a2a22;stroke-width:.8;stroke-linecap:round"/>' +
  '<ellipse cx="20" cy="16.5" rx="1.5" ry="7" style="fill:#3a2a22"/>';
export const BUTTERFLIES = [
  butterfly('#f59a2e', '#7a3f12'),
  butterfly('#5aa9f5', '#1f4f8f'),
  butterfly('#f7e36a', '#9a7a14'),
  butterfly('#e36bb4', '#8a2463'),
  butterfly('#fdfaf3', '#8a8f86'),
];

/** A butterfly on the wing: its place, size, and the loop it flies (in px, from where it starts). */
export function flit(r, x, y, size, M, kind, secs, delay) {
  // a random distance for one leg of the loop: up to 0.16 of the screen's
  // shorter side, either way
  const hop = () => `${fx(between(r, -1, 1) * M * 0.16)}px`;
  return el(
    'bw-flit',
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
    `<div class="bw-wings" style="--d:${fx(between(r, 0.26, 0.4))}s"><svg viewBox="0 0 40 32">${kind}</svg></div>`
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

const IRON = '#b9ccb5'; // the ironwork, in the shade of its own white paint
/** The style of a bar of the ironwork, `w` px thick (never under 1). */
const bar = (w) => `fill:none;stroke:${IRON};stroke-width:${fx(Math.max(1, w))};stroke-linecap:round`;

const FAN_SPOKES = 12; // the fan window's, wall to wall (the roof's bars run on from them)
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
  return (
    `<path d="${thin}" style="${bar(M * 0.006)}"/>` +
    // the arch itself, and the hub
    `<path d="${arc(1)}" style="${bar(M * 0.016)}"/>` +
    `<path d="${arc(0.2)}Z" style="fill:#eaf3e4;stroke:${IRON};stroke-width:${fx(Math.max(1, M * 0.009))}"/>`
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

/** Greenhouse: inside an old glasshouse: a great fan window in white ironwork, hanging baskets, orchids on the potting bench, big leaves and butterflies. */
function greenhouse(r) {
  const W = window.innerWidth;
  const H = window.innerHeight;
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

  // ---- outside, through the glass: trees, soft with distance ----
  let art = '';
  for (let i = 0; i < Math.round(W / (M * 0.16)) + 3; i++) {
    const x = W * between(r, -0.05, 1.05);
    const R = M * between(r, 0.1, 0.22);
    art += `<circle cx="${fx(x)}" cy="${fx(sill - R * between(r, 0.2, 0.9))}" r="${fx(R)}" style="fill:${pick(r, ['#dcecd3', '#d3e7d6', '#e2efd6'])};fill-opacity:.8"/>`;
  }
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
    const u = M * 0.11; // the size things on the bench are measured in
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
  let h = el('bg-glow', { background: 'linear-gradient(#e6f2f1, #eef6ea 45%, #f4f9ee)' });
  // clouds going by outside
  for (let i = 0; i < 3; i++) {
    const cw = between(r, 34, 54);
    let puffs = '';
    for (let k = 0; k < 5; k++)
      puffs += `<ellipse cx="${fx(15 + k * 17.5)}" cy="${fx(14 - (k % 2) * 5)}" rx="${fx(between(r, 12, 18))}" ry="${fx(between(r, 5, 8))}"/>`;
    h += el(
      'bg-shape bg-float',
      {
        left: `${fx(between(r, -8, 70))}%`,
        top: `${fx(between(r, 6, 44))}%`,
        width: `${fx(cw)}vmin`,
        height: `${fx(cw * 0.22)}vmin`,
        '--dx': `${fx(between(r, 14, 26) * (i % 2 ? -1 : 1))}vmin`,
        '--dy': '0vmin',
        '--d': `${fx(between(r, 50, 80))}s`,
        '--delay': `${fx(-r() * 60)}s`,
      },
      `<svg viewBox="0 0 100 22" preserveAspectRatio="none"><g style="fill:#fff;opacity:.85">${puffs}</g></svg>`
    );
  }
  h += screen(art);
  // sunlight moving across the glass as the clouds pass
  h += el('bw-sunband', {
    left: `${fx(W * 0.5 - M * 0.2)}px`,
    width: `${fx(M * 0.4)}px`,
    '--run': `${fx(W * 0.45 + M * 0.2)}px`,
  });
  // palms at the sides: fronds arching in over the bench
  const palms = wide
    ? [
        [-M * 0.02, sill + M * 0.02, 1, M * 0.62],
        [W + M * 0.02, sill + M * 0.02, -1, M * 0.58],
      ]
    : [
        [-M * 0.03, sill - M * 0.02, 1, M * 0.5],
        [W + M * 0.03, sill - M * 0.06, -1, M * 0.46],
      ];
  palms.forEach(([x, y, dir, len]) => {
    for (let i = 0; i < 3; i++) {
      const l = len * (1 - i * 0.16);
      const [lv, rib] = frond(r, l, 0.7 + i * 0.28, l * 0.26, 13);
      const w = l * 1.3;
      const ht = l * 1.2;
      const inner = `<g transform="scale(${dir} 1) rotate(${fx(4 + i * 17)})"><path d="${lv}" style="fill:${LEAF[i]}"/><path d="${rib}" style="fill:none;stroke:${LEAF[0]};stroke-width:${fx(Math.max(1, l * 0.012))};stroke-linecap:round"/></g>`;
      h += sprite(
        'bw-sway',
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
  const hung = wide ? [0.2, 0.4, 0.62, 0.82] : [0.2, 0.8];
  layout.baskets = [];
  hung.forEach((f, i) => {
    const rb = M * between(r, 0.07, 0.085);
    const c = M * (0.06 + (i % 2) * (wide ? 0.045 : 0.07) + between(r, 0, 0.03));
    const w = rb * 4.4;
    const ht = c + rb * 3.6;
    const x = W * f;
    const y = eaves + M * 0.03;
    layout.baskets.push([x, y + c]);
    h += sprite('bw-sway', x - w / 2, y, w, ht, `${fx(-w / 2)} 0 ${fx(w)} ${fx(ht)}`, basket(r, c, rb), {
      'transform-origin': '50% 0',
      '--d': `${fx(between(r, 4.5, 6.5))}s`,
      '--delay': `${fx(-r() * 6)}s`,
      '--turn': deg(1.5),
    });
    // a drop of water falling from it now and then
    if (i % 2 === 0) {
      h += el('bw-drip', {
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
    h += sprite('bw-dart', W * 0.34, bench - lw * 0.62, lw, lw * 0.7, '0 0 20 14', LADYBIRD, {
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
          'bw-sway',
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

// A rainbow: six bands arching across a 100 x 50 box.
const RAINBOW = ['#ff8a8a', '#ffc27a', '#fff09a', '#a9e6a3', '#9ccdf7', '#c7a9f2']
  .map((c, i) => {
    const R = 48.5 - i * 2.4;
    return `<path d="M${fx(50 - R)} 50A${fx(R)} ${fx(R)} 0 0 1 ${fx(50 + R)} 50" style="fill:none;stroke:${c};stroke-width:2.5;stroke-linecap:butt"/>`;
  })
  .join('');

/** Win: butterflies pour up off the flowers, blossom bursts out along the bench and under the baskets, and the mist in the roof makes a rainbow (everything stirs faster). */
function greenhouseWin(r, W, H) {
  const M = Math.min(W, H);
  const bench = layout.bench || H * 0.88;
  let h = '';
  // a rainbow in the mist, filling the fan window: one piece, fading in and out
  {
    const [cx, eaves, rx, ry] = layout.fan || [W / 2, H * 0.3, W * 0.45, W * 0.45];
    h += el(
      'bw-rainbow',
      {
        left: `${fx(cx - rx)}px`,
        top: `${fx(eaves - ry)}px`,
        width: `${fx(rx * 2)}px`,
        height: `${fx(ry)}px`,
      },
      `<svg viewBox="0 0 100 50" preserveAspectRatio="none" style="width:100%;height:100%">${RAINBOW}</svg>`
    );
  }
  // blossom: each burst is one piece of petals, opening out from its middle
  const petals = ['214, 64, 143', '194, 55, 143', '255, 143, 184', '255, 255, 255', '255, 216, 77'];
  const spots = [...(layout.blooms || []), ...(layout.baskets || []).map(([x, y]) => [x, y + M * 0.1])].slice(
    0,
    7
  );
  spots.forEach(([x, y], i) => {
    const bits = [];
    const reach = M * between(r, 0.12, 0.19);
    for (let k = 0; k < 12; k++) {
      const a = r() * Math.PI * 2;
      const d = reach * Math.sqrt(between(r, 0.08, 1));
      const c = pick(r, petals);
      bits.push([
        Math.cos(a) * d,
        Math.sin(a) * d * 0.8,
        M * between(r, 0.02, 0.044),
        `radial-gradient(closest-side, rgb(${c}) 55%, rgba(${c}, .5) 75%, transparent)`,
      ]);
    }
    h += cluster('bw-bloom', x, y, bits, {
      '--turn': deg(between(r, -40, 40)),
      '--d': `${fx(between(r, 2.2, 3))}s`,
      '--t': `${fx(0.15 + i * 0.22 + r() * 0.2)}s`,
    });
  });
  // butterflies: up off the bench and away, each on its own curve
  for (let i = 0; i < 10; i++) {
    const size = M * between(r, 0.075, 0.115);
    const x = W * (0.1 + (i / 9) * 0.8) + between(r, -0.04, 0.04) * W;
    h += el(
      'bw-rise',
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
      `<div class="bw-wings" style="--d:${fx(between(r, 0.14, 0.2))}s"><svg viewBox="0 0 40 32">${BUTTERFLIES[i % BUTTERFLIES.length]}</svg></div>`
    );
  }
  return h;
}

export const WILD_DESIGNS = { greenhouse, reef, campfire };

export const WILD_WINS = {
  // butterflies pour up off the flowers, blossom bursts out, a rainbow in the mist
  greenhouse: { speed: 3, draw: greenhouseWin },
  // shoals of bright fish pour across, the reef fizzes with bubbles and the corals sparkle
  reef: { speed: 3, draw: reefWin },
  // the fire leaps, its sparks whirl up, new stars come out and three fall (the flames dance faster)
  campfire: { speed: 3, draw: campfireWin },
};

// (any numbers, fixed for good: they decide where everything is drawn)
export const WILD_SEEDS = { greenhouse: 80, reef: 81, campfire: 82 };
