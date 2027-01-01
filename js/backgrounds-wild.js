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
  lin,
  rad,
  starDust,
  timing,
  strip,
  go,
} from './bg-kit.js';
import { pine, fireOf } from './backgrounds-nature.js';

// Where things the win effects start from were drawn (set by the designs:
// a win only plays over its own theme's background, so the design ran first).
const layout = {};

// ======================================================================
// Campfire
// ======================================================================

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
  '<path d="M4 73C6 34 32 6 62 4C92 6 114 34 118 73Z" style="fill:url(#bw-tent)"/><path d="M62 4C92 6 114 34 118 73H98C96 42 84 16 62 4Z" style="fill:#7a3414;fill-opacity:.4"/><path d="M62 4C32 6 6 34 4 73H22C25 42 38 16 62 4Z" style="fill:#7a3414;fill-opacity:.3"/>' +
  '<path d="M62 4C38 16 25 42 22 73M62 4C84 16 96 42 98 73" style="fill:none;stroke:#8f4418;stroke-opacity:.8;stroke-width:1.100"/>' +
  // the doorway: the lamp, a sleeping bag and a pillow inside
  '<path d="M37 73C37 49 45 27 60 15C75 28 82 50 82 73Z" style="fill:url(#bw-inside)"/>' +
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
  '<radialGradient id="bw-tent" cx="60" cy="42" r="66" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffd58a"/><stop offset=".45" stop-color="#f39c43"/><stop offset="1" stop-color="#b9551f"/></radialGradient>' +
  '<radialGradient id="bw-inside" cx="60" cy="32" r="46" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fffbe2"/><stop offset=".5" stop-color="#ffe3a0"/><stop offset="1" stop-color="#eea04a"/></radialGradient>' +
  lin('bw-lake', [
    [0, '#235061'],
    [0.5, '#143341'],
    [1, '#0b1f2a'],
  ]) +
  lin('bw-clearing', [
    [0, '#0c191c'],
    [0.35, '#122426'],
    [1, '#0a1416'],
  ]) +
  rad('bw-moonhaze', [
    [0, '#cfeef0', 0.34],
    [0.16, '#b5dfe6', 0.2],
    [0.45, '#8fc7d4', 0.07],
    [1, '#7fb9c9', 0],
  ]) +
  rad('bw-band', [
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
      'bw-tongue',
      {
        left: `${fx(x + dx - w / 2)}px`,
        top: `${fx(base - tall)}px`,
        width: `${fx(w)}px`,
        height: `${fx(tall)}px`,
        transform: `rotate(${tilt}deg)`,
      },
      el(
        'bw-flame',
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
    h += el('bw-spark', {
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

/**
 * Campfire: a camp among the pines at night: the fire and its sparks, a tent
 * lit from inside, a guitar, a dog asleep by a log, an owl, a lantern, and a
 * lake and mountains under the Milky Way.
 */
function campfire(r) {
  const { W, H, M } = view();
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
    `<defs>${campPaint()}<clipPath id="bw-lakeclip"><rect y="${fx(hz)}" width="${fx(W)}" height="${fx(bank - hz + 2)}"/></clipPath></defs>` +
    campSky(r, W, hz, M, wide ? -30 : -62) +
    `<circle cx="${fx(moon[0])}" cy="${fx(moon[1])}" r="${fx(M * 0.34)}" style="fill:url(#bw-moonhaze)"/>` +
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
    `<rect y="${fx(hz)}" width="${fx(W)}" height="${fx(bank - hz + 2)}" style="fill:url(#bw-lake)"/>` +
    `<g clip-path="url(#bw-lakeclip)"><g transform="translate(0 ${fx(hz * 2)}) scale(1 -1)" style="opacity:.34"><path d="${far.line}" style="fill:#081c28"/><path d="${far.snow}" style="fill:#a5c8d4;fill-opacity:.4"/><path d="${near.line}" style="fill:#071620"/></g></g>`;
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
  camp += `<path d="M0 ${fx(gy - M * 0.012)}C${fx(W * 0.2)} ${fx(gy - M * 0.03)} ${fx(W * 0.38)} ${fx(gy + M * 0.012)} ${fx(W * 0.56)} ${fx(gy)}C${fx(W * 0.74)} ${fx(gy - M * 0.014)} ${fx(W * 0.88)} ${fx(gy - M * 0.03)} ${fx(W)} ${fx(gy - M * 0.01)}V${fx(H)}H0Z" style="fill:url(#bw-clearing)"/>`;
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
      'bw-lantern-branch',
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
    `<path d="${branch([-M * 0.04, hook[1] + M * 0.05], [M * 0.07, hook[1] - M * 0.008], [hook[0] + M * 0.055, hook[1] - M * 0.006], q)}${branch([hook[0] - M * 0.05, hook[1] + M * 0.002], [hook[0] - M * 0.03, hook[1] - M * 0.02], [hook[0] - M * 0.005, hook[1] - M * 0.045], q * 0.4)}" style="fill:url(#bw-lantern-branch)"/>`;

  // ---- now the layers, back to front ----
  const sky = (hz / H) * 100;
  let h = el('bg-glow', {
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
      h += sprite('bg-twinkle', x, y, s, s, '-10 -10 20 20', STAR_LIGHT, when);
  }
  // the moon's light on the lake, in two lots that take turns
  for (let k = 0; k < 2; k++) h += moonGlints(r, moon[0], hz, bank, M, k);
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
  // (the camp, from the tops of the pines on the bank down)
  h += strip(camp, bank - M * 0.34);
  // the fire's light on the ground and on everything near it
  h += el('bw-firelight', {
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
    h += el('bw-smoke', {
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
      'bw-breathe',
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
    haze += `<ellipse cx="${fx(((i + r()) / 4.5 - 1) * long)}" cy="${fx(off() * 0.6)}" rx="${fx(rx)}" ry="${fx(rx * between(r, 0.34, 0.55))}" style="fill:url(#bw-band)"/>`;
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
    'bw-glints',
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
  let h = el('bw-halo', {
    left: `${fx(x - M * 0.14)}px`,
    top: `${fx(cy - M * 0.14)}px`,
    width: `${fx(M * 0.28)}px`,
    height: `${fx(M * 0.28)}px`,
  });
  h += sprite('bw-still', x - lw / 2, y - lh * 0.04, lw, lh, '0 0 14 24', LANTERN);
  for (let i = 0; i < 2; i++) {
    const R = M * (i ? 0.058 : 0.04);
    h += el(
      i ? 'bg-spin' : 'bg-spin-rev',
      {
        left: `${fx(x - R)}px`,
        top: `${fx(cy - R)}px`,
        width: `${fx(R * 2)}px`,
        height: `${fx(R * 2)}px`,
        '--d': `${i ? 3.7 : 2.9}s`,
        '--delay': `${-i * 1.3}s`,
      },
      `<i class="bw-moth" style="--d:${i ? 0.9 : 1.3}s;width:${fx(M * 0.011)}px;height:${fx(M * 0.007)}px"></i>`
    );
  }
  return h;
}

/** An owl `w` px wide sitting at (x, y), blinking now and then. */
function owl(x, y, w) {
  const h = (w * 40) / 30;
  const place = [x - w / 2, y - h * 0.97, w, h, '0 0 30 40'];
  return sprite('bw-still', ...place, OWL) + sprite('bw-blink', ...place, OWL_EYES, { '--d': '7.5s' });
}

/** Win: the fire roars up and its sparks go up in a whirl, new stars come out all over the sky, and three of them fall. */
function campfireWin(r, W, H) {
  const M = Math.min(W, H);
  const [x, y] = layout.fire || [W * 0.4, H * 0.86];
  const sky = layout.campSky || H * 0.4;
  const fs = M * 0.21;
  let h = '';
  // the blaze: a burst of light, and three great flames over the fire
  h += el('bw-blaze', {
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
      'bw-leap',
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
      const ph = sky / rows;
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
      top: `${fx(sky * between(r, 0.08, 0.7))}px`,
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
            'bg-shape',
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
  h += nearer;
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

/**
 * Greenhouse: inside an old glasshouse, with a garden outside: a great fan
 * window of tinted glass in white ironwork, hanging baskets, orchids on the
 * potting bench, big leaves and butterflies.
 */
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

/**
 * Win: everything comes into flower: flowers spring up along the bench and
 * blossom bursts out under the baskets, butterflies pour up, and the mist in
 * the roof makes a rainbow (everything stirs faster).
 */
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
  // flowers, up from the bench in a wave from the middle
  const n = Math.max(7, Math.round(W / (M * 0.14)));
  for (let i = 0; i < n; i++) {
    const at = (i + 0.5) / n;
    const s = M * between(r, 0.2, 0.32);
    h += sprite(
      'bw-sprout',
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
      'bw-bloom',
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
  // flowers spring up along the bench, blossom bursts out, butterflies pour up, a rainbow in the mist
  greenhouse: { speed: 3, draw: greenhouseWin },
  // shoals of bright fish pour across, the reef fizzes with bubbles and the corals sparkle
  reef: { speed: 3, draw: reefWin },
  // the fire leaps, its sparks whirl up, new stars come out and three fall (the flames dance faster)
  campfire: { speed: 3, draw: campfireWin },
};

// (any numbers, fixed for good: they decide where everything is drawn)
export const WILD_SEEDS = { greenhouse: 80, reef: 81, campfire: 82 };
