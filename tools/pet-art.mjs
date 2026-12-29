// The pets' drawings (js/pet-art.js), cut into parts that can move.
//
//   cd tools && npm install --no-save svgpath@2.6.0 @iconify-json/noto@1.2.10
//   node tools/pet-art.mjs            writes js/pet-art.js
//
// The animals are Google's Noto Emoji. The drawings are under the Apache License
// 2.0 (js/pet-art-LICENSE.txt): their svg folder has its own licence file. The
// one at the top of Google's repository is for the fonts, which aren't used.
// An emoji is a flat stack of shapes, so each one is taken apart here and put
// back together as groups with a name (head, tail, wing...) and a point to
// turn about. js/pet-moves.js animates the groups by name. Where a part is
// drawn in one piece with the body (a cat's tail, a turtle's head), the body
// is used twice, each time cut to a different region with a clip path; the
// two regions overlap a little so no gap opens when the part turns.
//
// Everything is on the emoji's own 128-unit square. `foot` is how far down
// the square the animal's feet are: that line stands on the letter block.
//
// Adding a pet: a new entry in PETS. Look at the emoji's shapes first (they're
// numbered in drawing order), then give it its moves in js/pet-moves.js. TOOLS.md
// has the whole list of what a pet needs.
//
//   node tools/pet-art.mjs shapes otter          the emoji on a numbered grid and each of its
//                                                shapes by itself, in a page to open
//                                                (python3 tools/claude/pets.py shapes otter
//                                                makes a picture of it), and where each of the
//                                                separate outlines in a shape is
//   node tools/pet-art.mjs shapes otter --points and their corners, for cutting along them
//   node tools/pet-art.mjs shapes find goat      the names there are with "goat" in them
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const svgpath = require('svgpath');
const noto = JSON.parse(readFileSync(require.resolve('@iconify-json/noto/icons.json')));
const here = path.dirname(fileURLToPath(import.meta.url));

/** A number short enough for a small file (two decimals are far finer than a pixel). */
const n2 = (v) => String(Math.round(v * 100) / 100);

/** One emoji's shapes, in drawing order, and its gradients. */
class Source {
  /** `name`: the emoji's name in the Noto set. */
  constructor(name) {
    const body = noto.icons[name].body;
    this.defs = (body.match(/<(linearGradient|radialGradient)\b[\s\S]*?<\/\1>/g) || []).join('');
    const bare = body.replace(/<(defs|linearGradient|radialGradient|clipPath|mask)\b[\s\S]*?<\/\1>/g, '');
    this.shapes = (bare.match(/<(path|circle|ellipse)\b[^>]*>/g) || []).map((s) => {
      const tag = s.match(/^<(\w+)/)[1];
      const at = Object.fromEntries([...s.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
      return { tag, at };
    });
    // short names for the gradients; "~" becomes a different number for every
    // copy on the page (js/pet-show.js), as ids must be unique
    [...this.defs.matchAll(/id="([^"]+)"/g)].forEach(([, id], i) => {
      /** The new name wherever the old one is used. */
      const fix = (t) => t.split(id).join(`~g${i}`);
      this.defs = fix(this.defs);
      for (const s of this.shapes) for (const k of Object.keys(s.at)) s.at[k] = fix(s.at[k]);
    });
  }

  /** Shape `i` as SVG; `subs`: only these of the separate outlines it's made of. */
  shape(i, subs = null) {
    const { tag, at } = this.shapes[i];
    const a = { ...at };
    if (tag === 'path') {
      let out = svgpath(a.d).abs();
      if (subs) {
        const pieces = [];
        out.iterate((seg) => {
          if (seg[0] === 'M') pieces.push([]);
          pieces[pieces.length - 1].push(seg);
        });
        const text = subs
          .map((k) => pieces[k].map((seg) => seg[0] + seg.slice(1).join(' ')).join(''))
          .join('');
        out = svgpath(text);
      }
      a.d = out.round(2).rel().round(2).toString();
    }
    return `<${tag} ${Object.entries(a)
      .map(([k, v]) => `${k}="${v}"`)
      .join(' ')}/>`;
  }
}

/** A named, movable group that turns about (x, y). */
const part = (name, x, y, ...inside) =>
  `<g class="p-${name}" style="transform-origin:${n2(x)}px ${n2(y)}px">${inside.join('')}</g>`;
/** The same, hidden until a move shows it (the props: a flame, a carrot, Zs). */
const prop = (name, x, y, ...inside) =>
  `<g class="p-${name}" style="transform-origin:${n2(x)}px ${n2(y)}px;opacity:0">${inside.join('')}</g>`;

/**
 * An empty place for something the pet can wear (js/pet-wear.js): 'hat',
 * 'eyes' (glasses) or 'scarf'. Where it is in the drawing says what it moves
 * with and what's in front of it; js/pet-show.js fills it.
 */
const place = (...kinds) => kinds.map((kind) => `<g class="w-${kind}"></g>`).join('');

/** Cuts for one animal: cut(region, ...shapes) shows the shapes only inside the region (a list of x, y). */
function cutter() {
  const defs = [];
  let n = 0;
  return {
    defs,
    /** Shapes kept once and drawn from several cuts (<use>), so the file doesn't hold them twice. */
    keep(...inside) {
      const id = `~k${n++}`;
      defs.push(`<g id="${id}">${inside.join('')}</g>`);
      return `<use href="#${id}"/>`;
    },
    /** The shapes inside the region only. */
    cut(region, ...inside) {
      const id = `~c${n++}`;
      const pts = [];
      for (let i = 0; i < region.length; i += 2) pts.push(`${region[i]} ${region[i + 1]}`);
      defs.push(`<clipPath id="${id}"><path d="M${pts.join('L')}z"/></clipPath>`);
      return `<g clip-path="url(#${id})">${inside.join('')}</g>`;
    },
  };
}

/**
 * The two regions of a neck that turns about (x, y): everything above it and
 * a half circle below, and the reverse. Both edges being round, neither piece
 * shows a corner when the head tilts. `rx`, `ry`: half the neck's width, and
 * how deep the round part goes.
 */
function neck(x, y, rx, ry = rx) {
  /** Points of a half circle across the neck, from right to left: bulging down, or up. */
  const arc = (down) => {
    const out = [];
    for (let i = 0; i <= 10; i++) {
      const a = (Math.PI * i) / 10;
      out.push(x + rx * Math.cos(a), y + (down ? 1 : -1) * ry * Math.sin(a));
    }
    return out.map((v) => Math.round(v * 10) / 10);
  };
  return {
    above: [-40, -40, 168, -40, 168, y, ...arc(true), -40, y],
    below: [168, y, ...arc(false), -40, y, -40, 168, 168, 168],
  };
}

// ---------- props, drawn here (not from Noto) ----------
/** A "Z" for a nap: white with a dark edge, so it shows on any theme. */
const zed = (name, x, y, s) =>
  prop(
    name,
    x,
    y,
    `<path d="M${x - s} ${y - s}H${x + s}L${x - s} ${y + s}H${x + s}" fill="none" stroke="#24304a" stroke-width="${n2(s * 1.15)}" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M${x - s} ${y - s}H${x + s}L${x - s} ${y + s}H${x + s}" fill="none" stroke="#fff" stroke-width="${n2(s * 0.55)}" stroke-linecap="round" stroke-linejoin="round"/>`
  );
/** Three Zs rising from (x, y). */
const zeds = (x, y) => zed('z1', x, y, 5) + zed('z2', x + 9, y - 13, 6.5) + zed('z3', x + 3, y - 29, 8);
/** A music note at (x, y). */
const note = (name, x, y, fill) =>
  prop(
    name,
    x,
    y,
    `<g fill="${fill}" stroke="#24304a" stroke-width="1.6" stroke-linejoin="round"><path d="M${x + 2} ${y + 7}V${y - 11}l12-3V${y + 4}" fill="none" stroke-width="5.4" stroke-linecap="round"/><path d="M${x + 2} ${y + 7}V${y - 11}l12-3V${y + 4}" fill="none" stroke="${fill}" stroke-width="2.8" stroke-linecap="round"/><ellipse cx="${x - 1.5}" cy="${y + 8}" rx="5" ry="3.8"/><ellipse cx="${x + 10.5}" cy="${y + 5}" rx="5" ry="3.8"/></g>`
  );
/** The heart that floats up when a pet is patted. */
const HEART = prop(
  'heart',
  64,
  16,
  '<path d="M64 30C46 17 47 3 56.5 3c4 0 6.5 2.5 7.5 5 1-2.5 3.5-5 7.5-5C81 3 82 17 64 30z" fill="#ff5a7a" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>'
);
/**
 * Points of a star shape about (cx, cy) with `n` spikes, for the hedgehog rolled up: R out to their
 * tips, r to the dips between them; turn: degrees.
 */
const spikes = (cx, cy, n, R, r, turn = 0) => {
  const out = [];
  for (let i = 0; i < n * 2; i++) {
    const a = ((i / (n * 2)) * 2 + turn / 180) * Math.PI;
    const d = i % 2 ? r : R;
    out.push(`${n2(cx + d * Math.cos(a))} ${n2(cy + d * Math.sin(a))}`);
  }
  return `M${out.join('L')}z`;
};

// ---------- the animals ----------
// Each: foot (see the top), and draw(s, c), which gives its picture as SVG
// text. s: the emoji's shapes (Source); c: what cuts them (cutter).
const PETS = {
  octopus: {
    foot: 123,
    /** Its arms (A to E), its eyes, and the cloud of ink it hides in. */
    draw(s, c) {
      const arms = c.keep(
        s.shape(1),
        s.shape(2),
        ...[6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22].map((i) => s.shape(i))
      );
      return (
        s.shape(0) +
        part(
          'armA',
          46,
          68,
          c.cut([0, 0, 46, 0, 44, 50, 50, 60, 48, 72, 42, 69, 29, 67.5, 20, 58, 17, 46, 0, 44], arms)
        ) +
        part(
          'armB',
          46,
          78,
          c.cut([0, 44, 17, 46, 20, 58, 29, 67.5, 42, 69, 50, 72, 48, 80, 38, 81, 30, 87, 0, 87], arms)
        ) +
        part(
          'armC',
          50,
          90,
          c.cut([0, 87, 30, 87, 38, 81, 48, 78, 58, 84, 52, 95, 46, 112, 46, 128, 0, 128], arms)
        ) +
        part(
          'armE',
          84,
          92,
          c.cut(
            [
              72, 84, 84, 87, 90, 92, 97, 96, 106, 96, 113, 92, 119, 88, 128, 88, 128, 128, 84, 128, 80, 112,
              76, 98,
            ],
            arms
          )
        ) +
        part(
          'armD',
          64,
          90,
          c.cut([56, 84, 74, 82, 76, 98, 80, 112, 84, 128, 46, 128, 46, 112, 52, 95], arms)
        ) +
        c.cut(
          [
            44, 0, 128, 0, 128, 88, 119, 88, 113, 92, 106, 96, 97, 96, 90, 92, 84, 88, 76, 94, 58, 94, 50, 88,
            45, 82, 44, 76, 46, 66, 46, 58, 41, 50,
          ],
          arms
        ) +
        s.shape(3) +
        s.shape(4) +
        part('eyes', 77.5, 58, s.shape(5)) +
        place('scarf', 'eyes', 'hat') +
        prop(
          'ink',
          96,
          92,
          '<g fill="#3b3560" opacity=".85"><circle cx="100" cy="92" r="13"/><circle cx="115" cy="86" r="10"/><circle cx="114" cy="101" r="11"/><circle cx="128" cy="95" r="8"/></g>'
        ) +
        zeds(96, 14)
      );
    },
  },
  penguin: {
    foot: 122,
    /** Its feet, flippers, head and beak, and a note to sing. */
    draw(s, c) {
      const body = c.keep(s.shape(1));
      const bib = c.keep(s.shape(2)); // the white front and the orange cheek, one shape
      // Its flippers are one shape with its back. The left one is cut off it. The
      // right one is redrawn on top, with the white front carried on under its tip.
      const cut = neck(60, 41, 23, 9);
      return (
        part('footB', 73, 113, s.shape(0, [0])) +
        part('footA', 50, 113, s.shape(0, [1])) +
        part('wingB', 36, 48, c.cut([0, 39, 36, 39, 40, 60, 38, 80, 40, 100, 0, 104], body)) +
        c.cut(
          [34, 39, 60, 32, 128, 30, 128, 128, 0, 128, 0, 104, 36, 98, 32, 86, 30.5, 72, 30.5, 60, 31.5, 50],
          body
        ) +
        // the head is in two pieces that turn together: the front goes between
        // them, so its collar stays put
        part(
          'head',
          42,
          40,
          c.cut(cut.above, body),
          part('beak', 44, 21, s.shape(3), s.shape(4)),
          part('eyes', 60.5, 22, s.shape(5))
        ) +
        c.cut([0, 30, 65, 30, 65, 42, 68, 49, 70, 53, 128, 53, 128, 128, 0, 128], bib) +
        `<path d="M62.5 58C63 75 66 88 69 94C72 99 78 101.5 82 101.5L84 103C78 93 73 80 70 66C69 60 68 56 66 52z" fill="${s.shapes[2].at.fill}"/>` +
        part(
          'wingA',
          74,
          48,
          '<path d="M67.4 44.1C66.6 44.8 66.1 45.6 65.7 46.7 64.8 49.4 63.8 55.3 64.5 64.6 65.3 75 68.2 87.6 70.3 92.3 72.4 96.9 75.2 98.9 77.2 98.6 79.8 98.3 79.6 94.3 79.6 94.3L87 86C93 72 90 52 80 43z" fill="#4e4e4e"/>'
        ) +
        part('head', 42, 40, c.cut([65, 22, 86, 22, 86, 50, 68, 50, 65, 42], bib)) +
        place('scarf') +
        part('head', 42, 40, place('eyes', 'hat')) +
        note('note', 18, 6, '#ffd166') +
        zeds(92, 18)
      );
    },
  },
  hedgehog: {
    foot: 116,
    /** Its quills, head and nose, and the ball it rolls up into (whole or ball: one shows at a time). */
    draw(s) {
      const strokes = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20].map((i) => s.shape(i)).join('');
      return (
        part(
          'whole',
          64,
          100,
          part('back', 84, 104, s.shape(0)) +
            s.shape(1) +
            part('quills', 84, 104, s.shape(2), strokes) +
            s.shape(4) +
            s.shape(5) +
            s.shape(9) +
            place('scarf') + // (under its chin)
            part(
              'head',
              48,
              84,
              s.shape(3),
              part('eyes', 33.5, 76, s.shape(6)),
              s.shape(7),
              part('nose', 14, 80, s.shape(8)),
              place('eyes', 'hat')
            )
        ) +
        // rolled up: a ball of quills
        prop(
          'ball',
          64,
          74,
          `<path d="${spikes(64, 74, 15, 43, 34)}" fill="#6b4a3a"/><path d="${spikes(64, 74, 15, 37, 29, 12)}" fill="#8a5e52"/>` +
            `<path d="${spikes(64, 74, 9, 24, 17)}" fill="#a8705f"/><path d="M50 82c4 9 20 11 28 2" fill="none" stroke="#ffd0b0" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="80" r="5" fill="#3c3c3c"/>`
        ) +
        prop(
          'sneeze',
          8,
          84,
          '<g fill="#bfe6ff" stroke="#5aa7d8" stroke-width="1"><circle cx="0" cy="80" r="4"/><circle cx="-9" cy="88" r="3"/><circle cx="-6" cy="72" r="2.6"/><circle cx="-18" cy="82" r="2.4"/></g>'
        )
      );
    },
  },
  rabbit: {
    foot: 123,
    /** Its tail, ears, head and nose, and a carrot. */
    draw(s, c) {
      const body = c.keep(s.shape(4));
      return (
        part('tail', 98, 92, s.shape(0)) +
        s.shape(3) +
        s.shape(1, [1]) +
        c.cut([70, 60, 128, 44, 128, 128, 0, 128, 0, 82, 36, 82, 66, 74], body) +
        part(
          'head',
          62,
          74,
          part('earB', 56, 44, s.shape(1, [0])),
          part('earA', 77, 47, c.cut([68, 0, 128, 0, 128, 56, 84, 55, 66, 46], body), s.shape(5)),
          s.shape(2),
          c.cut([0, 0, 60, 0, 66, 40, 88, 50, 78, 66, 70, 79, 38, 86, 0, 84], body),
          s.shape(6),
          part('eyes', 56.5, 59, s.shape(7)),
          part('nose', 35, 66, s.shape(8)),
          s.shape(9),
          place('eyes', 'hat')
        ) +
        place('scarf') +
        prop(
          'carrot',
          30,
          82,
          '<g transform="rotate(-24 30 82)"><path d="M32 76C20 74 2 79-6 83c8 5 27 8 38 5z" fill="#ff8a2a"/><path d="M4 79l3 4M13 77l3 5M22 77l2 5" stroke="#d9660d" stroke-width="1.8" stroke-linecap="round"/><path d="M32 78c6-7 14-8 18-6-4 2-6 4-7 6 5-1 9 1 11 4-5 2-15 3-22 1z" fill="#4caf50"/></g>'
        )
      );
    },
  },
  turtle: {
    foot: 119,
    /** Its legs, tail, head and shell, and the eyes that peek out when the head is in. */
    draw(s, c) {
      const body = c.keep(s.shape(0));
      const eyes = s.shape(3, [0, 1]);
      return (
        // the dark inside of the shell, behind the neck: only seen when the head goes in
        `<path d="M32 49C30 64 36 84 56 90L80 88L62 44z" fill="#39451f"/>` +
        part('tail', 110, 74, c.cut([106, 50, 128, 50, 128, 80, 106, 80], body)) +
        part('legB', 104, 88, c.cut([94, 90, 112, 86, 122, 90, 122, 104, 94, 104], body)) +
        part('legM', 72, 92, c.cut([58, 86, 92, 86, 92, 124, 58, 124], body)) +
        // (the front leg starts below the chin, and the belly has the whole edge between the
        // legs, so neither leaves a corner of the neck behind when the head turns)
        part(
          'legF',
          28,
          92,
          c.cut([20.3, 86, 44, 86, 44, 120, 8, 120, 8, 97, 20.3, 97], body),
          `<ellipse cx="29.6" cy="94" rx="10.2" ry="9" fill="${s.shapes[0].at.fill}"/>` // (its shoulder, under the chin)
        ) +
        part(
          'belly',
          80,
          90,
          c.cut([58, 50, 128, 50, 128, 89, 94, 96, 62, 105, 36.5, 105, 34, 84, 50, 80, 58, 80], body)
        ) +
        part(
          'peek',
          47,
          70,
          '<circle cx="43" cy="70" r="3.4" fill="#fff"/><circle cx="51" cy="71" r="3.4" fill="#fff"/><circle cx="42.5" cy="70" r="1.9" fill="#222"/><circle cx="50.5" cy="71" r="1.9" fill="#222"/>'
        ).replace('px">', 'px;opacity:0">') +
        part(
          'head',
          54,
          84,
          c.cut([0, 38, 64, 38, 64, 90, 58, 95, 48, 98, 40, 98, 0, 97], body),
          part('eyes', 27, 66, eyes),
          s.shape(3, [2]),
          part('wrap', 43, 87, place('scarf')),
          place('eyes')
        ) +
        part('shell', 84, 92, s.shape(1), s.shape(2)) +
        // its hat, in front of the shell. (top: moves with the head, unless a move says otherwise)
        part('top', 54, 84, place('hat')) +
        zeds(20, 34)
      );
    },
  },
  snail: {
    foot: 120,
    /** Its shell, body and eye stalks, and the trail it leaves. */
    draw(s, c) {
      const stalks = c.keep(s.shape(3));
      return (
        part('shell', 74, 108, s.shape(0), s.shape(1), s.shape(6), s.shape(4, [1, 2])) +
        part(
          'body',
          56,
          116,
          // (stalks: both together, for when a hat or glasses join them)
          part(
            'stalks',
            33.5,
            54,
            part(
              'stalkA',
              25,
              54,
              c.cut([10, 0, 32.5, 0, 32.5, 60, 10, 60], stalks),
              part('eyeA', 25, 17, s.shape(5, [1]))
            ),
            part(
              'stalkB',
              42,
              54,
              c.cut([32, 0, 60, 0, 60, 60, 32, 60], stalks),
              part('eyeB', 43, 17, s.shape(5, [0]))
            ),
            place('eyes', 'hat')
          ),
          s.shape(2),
          s.shape(4, [0]),
          place('scarf')
        ) +
        prop(
          'trail',
          100,
          120,
          '<path d="M70 120H150" stroke="#cfe9ff" stroke-width="5" stroke-linecap="round" opacity=".75"/>'
        )
      );
    },
  },
  snake: {
    foot: 121,
    /** Its tail, head and tongue, and a note. */
    draw(s, c) {
      const front = c.keep(s.shape(2), s.shape(3, [1]), s.shape(6));
      const back = c.keep(s.shape(0), s.shape(3, [0]), s.shape(1, [1]));
      return (
        part('tail', 98, 104, c.cut([99, 92, 110, 80, 128, 70, 128, 128, 94, 128, 94, 100], back)) +
        c.cut([0, 60, 99, 60, 99, 128, 0, 128], back) +
        s.shape(1, [0]) +
        c.cut([0, 56, 128, 56, 128, 128, 0, 128], front) +
        part(
          'head',
          50,
          64,
          c.cut([0, 0, 128, 0, 128, 62, 0, 62], front),
          part('tongue', 29, 32, s.shape(4)),
          part('eyes', 46, 18, s.shape(5)),
          place('scarf', 'eyes', 'hat')
        ) +
        note('note', 100, 22, '#7fd6ff') +
        zeds(88, 24)
      );
    },
  },
  dragon: {
    foot: 122,
    /** Its tail, claw, head, whisker and tongue, and its fire. */
    draw(s, c) {
      const body = c.keep(s.shape(0), s.shape(1), s.shape(2));
      return (
        part('tail', 104, 84, c.cut([84, 0, 128, 0, 128, 86, 92, 86, 92, 60], body)) +
        part('claw', 38, 78, c.cut([0, 50, 32, 50, 40, 60, 38, 86, 0, 86], body)) +
        c.cut(
          [32, 56, 60, 30, 92, 30, 92, 70, 96, 80, 128, 80, 128, 128, 0, 128, 0, 84, 30, 84, 33, 70],
          body
        ) +
        s.shape(3) +
        part(
          'head',
          66,
          56,
          s.shape(4),
          s.shape(5),
          s.shape(6),
          part('whisker', 30, 22, s.shape(7, [0])),
          s.shape(7, [1]),
          part('tongue', 38, 35, s.shape(8)),
          s.shape(9),
          s.shape(10),
          s.shape(11),
          part('eyes', 41, 26, s.shape(12)),
          s.shape(13),
          place('eyes', 'hat'),
          prop(
            'fire',
            22,
            40,
            '<path d="M24 38C8 26-10 26-34 38c8 0 11 2 12 4-8 0-13 3-16 7 20 8 46 6 62-7z" fill="#ff7a2a"/><path d="M24 39C10 32-4 32-20 39c6 1 8 2 8 4-3 0-6 1-8 3 14 4 32 3 44-5z" fill="#ffd34d"/><path d="M23 40C14 37 4 37-4 41c8 3 18 3 27 0z" fill="#fff6d0"/>'
          )
        ) +
        place('scarf') +
        zeds(4, 6)
      );
    },
  },
  bat: {
    foot: 128, // (it hovers over its block)
    /** Its wings, body and eyes, and the rings of its squeak. */
    draw(s, c) {
      const wings = c.keep(s.shape(0));
      return (
        part('wingA', 62, 64, c.cut([-10, 0, 66, 0, 66, 128, -10, 128], wings)) +
        part('wingB', 66, 64, c.cut([62, 0, 138, 0, 138, 128, 62, 128], wings)) +
        s.shape(1) +
        s.shape(2) +
        s.shape(3) +
        s.shape(4) +
        s.shape(5) +
        s.shape(6) +
        part('eyes', 64, 54, s.shape(7), s.shape(8)) +
        place('scarf', 'eyes', 'hat') +
        prop(
          'echo',
          64,
          62,
          '<g fill="none" stroke="#24304a" stroke-width="5.6" stroke-linecap="round" opacity=".5"><path d="M46 78a22 22 0 0 0 36 0M36 88a35 35 0 0 0 56 0M27 98a47 47 0 0 0 74 0"/></g><g fill="none" stroke="#a9e4ff" stroke-width="3.2" stroke-linecap="round"><path d="M46 78a22 22 0 0 0 36 0M36 88a35 35 0 0 0 56 0M27 98a47 47 0 0 0 74 0"/></g>'
        )
      );
    },
  },
  owl: {
    foot: 122,
    /** Its wings, head, ears, pupils, eyelids and beak, and a note. */
    draw(s, c) {
      const body = c.keep(s.shape(0));
      /** An eyelid, shut, for the eye with its middle at x. */
      const lid = (x) =>
        `<circle cx="${x}" cy="41.5" r="9.8" fill="#c9775b"/><path d="M${x - 8} 43q8 6 16 0" fill="none" stroke="#6b4433" stroke-width="2.4" stroke-linecap="round"/>`;
      const shoulders = [
        28, 67, 30, 63, 35, 60, 93, 60, 98, 63, 100, 67, 128, 67, 128, 128, 0, 128, 0, 104, 28, 92,
      ];
      return (
        part('wingA', 32, 62, c.cut([0, 58, 27, 58, 34, 63, 34, 84, 28, 92, 0, 92], body)) +
        part('wingB', 96, 62, c.cut([94, 63, 101, 58, 128, 58, 128, 92, 100, 92, 94, 84], body)) +
        c.cut(shoulders, body) +
        s.shape(2) +
        c.cut(shoulders, s.shape(3), s.shape(4)) +
        s.shape(6, [2, 3, 4, 5, 6]) +
        part(
          'head',
          64,
          62,
          c.cut([0, 0, 128, 0, 128, 60, 101, 60, 97, 64, 31, 64, 27, 60, 0, 60], body),
          part('earA', 36, 24, s.shape(1, [1])),
          part('earB', 92, 24, s.shape(1, [0])),
          s.shape(5),
          s.shape(6, [0, 1]),
          s.shape(7),
          part('pupils', 64, 41, s.shape(8)),
          part('lids', 64, 41, lid(48.5) + lid(79.5)).replace('px">', 'px;opacity:0">'),
          part('beak', 64, 44, s.shape(9)),
          s.shape(10),
          place('eyes', 'hat')
        ) +
        place('scarf') +
        note('note', 112, 6, '#ffd166') +
        zeds(104, 14)
      );
    },
  },
  mouse: {
    foot: 105,
    /** Its tail, legs, head, ears and whiskers, some cheese, and paws to eat it with. */
    draw(s, c) {
      const body = c.keep(s.shape(5));
      const line = c.keep(s.shape(7)); // the hind leg's outline, which runs on to the front foot
      return (
        // (redrawn: the emoji's tail lies below its feet, where it would cover a letter)
        part(
          'tail',
          100,
          97,
          '<path d="M97 98C111 105 121 98 118 85C115 73 125 70 122 58" fill="none" stroke="#ffa8a6" stroke-width="6.5" stroke-linecap="round"/>'
        ) +
        // the front legs: they go up behind the chest when the paws come out
        part(
          'legs',
          55,
          82,
          s.shape(3, [1]),
          s.shape(4),
          c.cut([40, 76, 60, 76, 66, 94, 66, 128, 30, 128, 30, 84], body),
          c.cut([40, 90, 64, 90, 64, 110, 40, 110], line)
        ) +
        s.shape(3, [0]) +
        c.cut(
          [
            43, 62, 60, 58, 68.4, 55.6, 73, 55, 80, 52, 128, 46, 128, 128, 64, 128, 62, 97, 54, 93, 48, 87,
            44.6, 84.8, 41, 76, 41.6, 73,
          ], // (none of the chin or the ear: they go with the head)
          body
        ) +
        c.cut([62, 60, 128, 60, 128, 128, 62, 128], line) +
        part(
          'head',
          62,
          64,
          part('earB', 50, 50, s.shape(1, [3])),
          part('whiskers', 26, 66, s.shape(1, [0, 1, 2])),
          s.shape(0),
          part(
            'earA',
            66,
            54,
            c.cut([50, 20, 84, 20, 84, 46, 75.4, 52.4, 71.8, 54.8, 68.4, 56, 60, 60, 55, 58, 50, 45], body),
            s.shape(6)
          ),
          c.cut([0, 38, 47, 38, 53, 52, 60, 57, 76, 57, 70, 68, 58, 70, 46, 75.5, 36, 74, 0, 74], body),
          part('eyes', 43, 58, s.shape(8)),
          part('nose', 26, 62, s.shape(9)),
          s.shape(10),
          part('mouth', 30, 68, s.shape(11)),
          place('eyes', 'hat')
        ) +
        place('scarf') +
        part(
          'cheese',
          20,
          90,
          '<path d="M-4 92 26 78 38 90v14H-4z" fill="#ffc83d"/><path d="M-4 92 26 78 38 90z" fill="#ffe08a"/><circle cx="8" cy="99" r="3" fill="#e09a12"/><circle cx="25" cy="97" r="3.6" fill="#e09a12"/>'
        ).replace('px">', 'px;opacity:0">') +
        prop(
          'paws',
          30,
          76,
          '<path d="M50 87C42 86 34 80 32 74" fill="none" stroke="#dcdcda" stroke-width="7" stroke-linecap="round"/><circle cx="31" cy="73" r="4.5" fill="#ffa8a6"/><path d="M58 89C49 88 41 82 39 76" fill="none" stroke="#cfcfcd" stroke-width="7" stroke-linecap="round"/><circle cx="38" cy="75" r="4.5" fill="#ffa8a6"/>'
        ) +
        zeds(24, 24)
      );
    },
  },
  parrot: {
    foot: 122,
    /** Its feet, tail, head, beak and wing, and two notes. */
    draw(s, c) {
      const body = c.keep(s.shape(2));
      const cut = neck(45, 44, 21);
      return (
        part('footA', 45, 100, s.shape(0)) +
        part('footB', 66, 104, s.shape(1)) +
        part('tail', 90, 92, s.shape(10)) +
        c.cut(cut.below, body) +
        part(
          'head',
          45,
          44,
          c.cut(cut.above, body),
          part('beak', 27, 28, s.shape(3), part('jaw', 30, 30, s.shape(5))),
          s.shape(4),
          s.shape(6),
          s.shape(7),
          s.shape(8),
          part('eyes', 40, 25, s.shape(9)),
          place('eyes', 'hat')
        ) +
        place('scarf') +
        part('wing', 66, 44, s.shape(11)) +
        note('note', 8, 8, '#ff8fb8') +
        note('note2', -4, 34, '#7fd6ff')
      );
    },
  },
  otter: {
    foot: 118, // (it lies on its back, and rocks on that)
    /** Its tail, feet, head, paws and the shell it holds, a pebble to open that with, and Zs. */
    draw(s, c) {
      const body = c.keep(s.shape(2));
      const paws = c.keep(s.shape(7), s.shape(8));
      return (
        part(
          'tail',
          114,
          64,
          c.cut(
            [
              88, 0, 150, 0, 150, 63, 126, 63, 124, 68, 119, 71.5, 114, 72, 109, 71.5, 104, 68, 102, 63, 88,
              63,
            ],
            body
          )
        ) +
        part('footB', 87, 77, s.shape(0), s.shape(1)) +
        c.cut([-40, 0, 88, 0, 88, 80, -40, 80], body) +
        c.cut(
          [
            -40, 63, 102, 63, 104, 58, 109, 54.6, 114, 54, 119, 54.6, 124, 58, 126, 63, 150, 63, 150, 140,
            -40, 140,
          ],
          body
        ) +
        s.shape(3) +
        // (behind its head: the end of its body, rounded, so it shows no corner when the head turns)
        `<circle cx="32" cy="62" r="15" fill="#875b4e"/>` +
        part(
          'head',
          40,
          62,
          s.shape(4),
          // (its head is tilted: its eyes shut along the tilt)
          `<g transform="rotate(-24 28.9 45.4)">${part('eyes', 28.9, 45.4, `<g transform="rotate(24 28.9 45.4)">${s.shape(9, [0, 1])}</g>`)}</g>`,
          part('nose', 31, 49, s.shape(9, [2])),
          part('whiskers', 31, 50, s.shape(10)),
          place('eyes', 'hat')
        ) +
        place('scarf') +
        part('shell', 40, 63, s.shape(5), s.shape(6)) +
        // (cut apart on the slant where their outlines meet: the near arm can reach all the way out)
        part(
          'pawB',
          65,
          64,
          c.cut([43.2, 40, 90, 40, 90, 90, 46.2, 90, 46.2, 71, 45.7, 70.1, 44.1, 67.1, 43.2, 65.7], paws)
        ) +
        part(
          'pawA',
          34,
          92,
          c.cut([0, 50, 38, 50, 43.2, 65.7, 44.3, 67.1, 45.7, 70, 45.7, 110, 0, 110], paws)
        ) +
        part('footA', 90, 98, s.shape(11), s.shape(12)) +
        prop(
          'pebble',
          54,
          56,
          '<ellipse cx="54" cy="56" rx="9" ry="7" fill="#8b93a1"/><path d="M47 54c2-4 7-5 11-3" fill="none" stroke="#c3c9d3" stroke-width="2" stroke-linecap="round"/>'
        ) +
        zeds(58, 18)
      );
    },
  },
  skunk: {
    foot: 122,
    /** Its tail, legs, head, ear and nose, a flower to sniff, and what skunks are known for. */
    draw(s, c) {
      const body = c.keep(s.shape(0));
      const stripe = c.keep(s.shape(1));
      const dark = s.shapes[0].at.fill;
      const light = s.shapes[1].at.fill;
      return (
        // (the hind leg a little longer than the emoji's, so it stands on the same letter as the others)
        part(
          'legC',
          76,
          90,
          `<g transform="translate(0 8)">${c.cut([64, 78, 92, 78, 92, 110, 64, 110], body)}</g>`
        ) +
        part('legA', 32, 102, c.cut([27, 98, 39.6, 98, 39.6, 128, 20, 128, 20, 108, 26, 108], body)) +
        part('legB', 49, 104, c.cut([39.4, 98, 44, 94, 54, 94, 60, 99, 60, 128, 39.4, 128], body)) +
        c.cut(
          [
            37, 62, 50, 47, 57, 51.6, 62, 47, 70, 47, 77, 52, 80, 61, 92, 62, 92, 98, 66, 98, 58, 107, 26,
            107, 26, 100, 36, 84,
          ],
          body
        ) +
        part(
          'tail',
          69,
          57,
          c.cut(
            [0, 0, 128, 0, 128, 62, 80, 61.5, 79, 63, 73, 66, 66, 65, 60, 60, 57, 51.6, 50, 49, 0, 49],
            body
          ),
          s.shape(2)
        ) +
        // its stripes: the back's, carried on under the ear, and the head's, which goes with the head
        c.cut([32, 40, 100, 40, 100, 100, 32, 100], stripe) +
        `<path d="M33 73L35 84L43 89L46.7 87.9L53 79L46 67Z" fill="${light}"/>` +
        place('scarf') +
        part(
          'head',
          41,
          93,
          c.cut([0, 60, 26, 60, 35, 72, 36.5, 80, 40, 84, 47, 88, 47, 94, 43, 100, 36, 105, 0, 106], body),
          c.cut([0, 60, 35.8, 60, 38, 100, 0, 100], stripe),
          part(
            'ear',
            40,
            90,
            `<path d="M36.2 83C37.2 79.4 41.9 78.6 44.8 80.5C47.6 82.4 47.6 86 46.7 88.5L42 93L35 89Z" fill="${dark}"/>`,
            s.shape(4, [3])
          ),
          s.shape(4, [2]),
          // (a glint in its eyes, or black on dark grey would hardly show)
          part(
            'eyes',
            23.8,
            87.2,
            s.shape(4, [0, 1]),
            '<circle cx="29.6" cy="88.8" r="1.1" fill="#ffffff"/><circle cx="16.2" cy="82.9" r="1" fill="#ffffff"/>'
          ),
          part('nose', 17, 97, s.shape(3)),
          place('eyes', 'hat')
        ) +
        prop(
          'flower',
          2,
          122,
          '<path d="M2 122C1 114 3 108 0 101M2 116C-4 116-8 112-9 108C-4 107 0 110 2 116Z" fill="none" stroke="#4f9d42" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><g fill="#ffffff" stroke="#c9d3e6" stroke-width=".8"><circle cx="0" cy="91" r="4.4"/><circle cx="6" cy="95" r="4.4"/><circle cx="4" cy="102" r="4.4"/><circle cx="-4" cy="102" r="4.4"/><circle cx="-6" cy="95" r="4.4"/></g><circle cx="0" cy="97" r="4.2" fill="#ffcf3f"/>'
        ) +
        prop(
          'whiff',
          112,
          62,
          '<g fill="#93c644"><circle cx="108.5" cy="66" r="9"/><circle cx="136.4" cy="67" r="8"/><circle cx="118.4" cy="70.5" r="10"/><circle cx="128.3" cy="70.5" r="9"/></g><g fill="#cbe78a"><circle cx="109.4" cy="62" r="9"/><circle cx="119.3" cy="56.6" r="10.8"/><circle cx="130" cy="59.3" r="9.4"/><circle cx="136.4" cy="63.8" r="7.2"/><circle cx="122" cy="65.6" r="10"/></g><path fill="none" stroke="#93c644" stroke-width="2.6" stroke-linecap="round" d="M112 43c-5-5 5-9 0-15M125 39c-5-5 5-9 0-15M138 44c-5-5 5-9 0-15"/>'
        )
      );
    },
  },
  goat: {
    foot: 123,
    /** Its tail, legs, head with its horns, ears, beard and mouth, a tin can to eat, and the sound of its voice. */
    draw(s, c) {
      const body = c.keep(s.shape(0));
      const face = c.keep(s.shape(4));
      const cheek = c.keep(s.shape(1, [0]));
      const ear = [60.5, 26, 90, 26, 90, 50, 60.5, 50]; // (the near one's part of the face and the cheek)
      return (
        part(
          'tail',
          91,
          50,
          c.cut([78, 20, 112, 20, 112, 45, 97, 50, 95, 55, 89, 57, 84, 53, 83, 46, 78, 44], body)
        ) +
        // (the hind leg a little longer than the emoji's, as the skunk's)
        part(
          'legC',
          96,
          80,
          `<g transform="translate(0 8)">${c.cut([85, 68, 112, 68, 112, 110, 85, 110], body)}${s.shape(2, [2])}${s.shape(3, [1])}</g>`
        ) +
        part(
          'legA',
          56,
          88,
          c.cut([44, 78, 65, 78, 65, 110, 44, 110], body),
          s.shape(2, [1]),
          s.shape(3, [2])
        ) +
        part(
          'legB',
          73,
          88,
          c.cut([64, 76, 85, 76, 85, 110, 64, 110], body),
          s.shape(2, [0]),
          s.shape(3, [0])
        ) +
        c.cut(
          [
            42, 64, 50, 54, 58, 45, 66, 42, 83.5, 45, 95.5, 50.3, 112, 60, 112, 87, 84, 87, 82, 92, 44, 92,
            40, 80,
          ],
          body
        ) +
        place('scarf') +
        part(
          'head',
          57,
          64,
          c.cut(
            [20, 0, 84, 0, 84, 22, 71, 30, 68, 44, 66, 54, 62, 63, 55, 71, 48, 75, 43, 73, 30, 60, 20, 30],
            body
          ),
          part('earB', 31, 35, s.shape(1, [1]), c.cut([10, 20, 32, 20, 32, 42, 10, 42], face)),
          c.cut([0, 0, 63, 0, 63, 47, 90, 47, 90, 90, 0, 90], cheek),
          c.cut([30.5, 0, 64, 0, 64, 90, 0, 90, 0, 40, 30.5, 40], face),
          part('earA', 61, 38, c.cut(ear, cheek), c.cut(ear, face)),
          part('beard', 33, 65, s.shape(5)),
          s.shape(6),
          part('eyes', 51.7, 47.6, s.shape(7, [0])),
          part('mouth', 27, 56, s.shape(7, [1])),
          place('eyes', 'hat')
        ) +
        prop(
          'can',
          12,
          66,
          '<path d="M1 56H25V78C20 81.5 6 81.5 1 78Z" fill="#c3ccd8"/><path d="M1 61C7 64 19 64 25 61V73C19 76 7 76 1 73Z" fill="#e4574b"/><path d="M8 65.5h10v5H8z" fill="#fff3dd"/><ellipse cx="13" cy="56" rx="12" ry="3.4" fill="#e9eef5"/><ellipse cx="13" cy="56" rx="9" ry="2.2" fill="#8b97a8"/>'
        ) +
        prop(
          'baa',
          18,
          56,
          '<g fill="none" stroke="#24304a" stroke-width="5.4" stroke-linecap="round" opacity=".45"><path d="M10 44L-4 34M7 56H-11M10 68L-4 78"/></g><g fill="none" stroke="#ffd34d" stroke-width="3" stroke-linecap="round"><path d="M10 44L-4 34M7 56H-11M10 68L-4 78"/></g>'
        )
      );
    },
  },
};

/**
 * Shows the shapes of emoji `names`, numbered as Source has them: a page with each one big on a
 * grid and shape by shape (written to `file`), and a list of where every outline is. points: with
 * its corners too.
 */
function showShapes(names, points, file) {
  let grid = '';
  for (let i = 0; i <= 128; i += 8)
    grid += `<path d="M${i} 0V128M0 ${i}H128" stroke="${i % 32 ? '#0002' : '#0006'}" stroke-width=".25"/>`;
  for (let i = 0; i < 128; i += 16)
    grid += `<text x="${i}" y="4" font-size="4" fill="#d00">${i}</text><text y="${i + 4}" font-size="4" fill="#00d">${i}</text>`;
  /** An <svg> of `inside`, `size` pixels wide. */
  const svg = (size, inside) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 128 128">${inside}</svg>`.replaceAll('~', '');
  let page =
    '<style>body{margin:0;background:#cfe3ea;font:12px sans-serif}body>div{display:flex;gap:8px;padding:8px}' +
    'svg{background:#e9f2f5}section{display:flex;flex-wrap:wrap;gap:8px;width:650px;align-content:start}</style>';
  for (const name of names) {
    const s = new Source(name);
    const all = s.shapes.map((_, i) => s.shape(i));
    console.log(`${name}: ${all.length} shapes`);
    page += `<div>${svg(640, `<defs>${s.defs}</defs>${all.join('')}${grid}`)}<section>`;
    // (a shape: its number and colour, and each of the outlines it's made of)
    s.shapes.forEach(({ tag, at }, i) => {
      const paint = [at.fill, at.stroke && `line ${at.stroke}`].filter(Boolean).join(' ').replace('~', '');
      const outlines = [];
      if (tag === 'path')
        svgpath(at.d)
          .abs()
          .unshort()
          .unarc()
          // (where each piece of the line ends)
          .iterate((seg, _, x, y) => {
            if (seg[0] === 'M') outlines.push([]);
            if (seg[0] === 'Z') return;
            const end = { H: [seg[1], y], V: [x, seg[1]] }[seg[0]] || seg.slice(-2);
            outlines.at(-1).push(end);
          });
      page += `<div>${svg(152, all[i])}<br>${i}: ${paint}${outlines.length > 1 ? `, ${outlines.length} outlines` : ''}</div>`;
      console.log(`  ${i} ${tag} ${paint}`, tag === 'path' ? '' : JSON.stringify(at));
      outlines.forEach((ends, k) => {
        /** The least and the most of all its corners' x (`j` 0) or y (1). */
        const range = (j) => [Math.min, Math.max].map((f) => n2(f(...ends.map((e) => e[j])))).join('..');
        console.log(
          `     [${k}] x ${range(0)}  y ${range(1)}` +
            (points ? '  ' + ends.map((e) => e.map(n2).join(',')).join(' ') : '')
        );
      });
    });
    page += '</section></div>';
  }
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, page);
  console.log(file);
}
if (process.argv[2] === 'shapes') {
  const names = process.argv.slice(3).filter((a) => !a.startsWith('--'));
  if (names[0] === 'find')
    console.log(
      Object.keys(noto.icons)
        .filter((name) => name.includes(names[1]))
        .join(' ')
    );
  else showShapes(names, process.argv.includes('--points'), '/tmp/lettersphere/shapes.html');
  process.exit();
}

const lines = [];
for (const [id, pet] of Object.entries(PETS)) {
  const s = new Source(pet.from || id);
  const c = cutter();
  const inside = pet.draw(s, c);
  // (all: the whole animal, which jumps, rolls and squashes about its feet)
  const svg = `<defs>${s.defs}${c.defs.join('')}</defs>` + part('all', 64, pet.foot, inside) + HEART;
  if (/undefined|NaN/.test(svg)) throw new Error(`${id}: a shape or number is missing`);
  lines.push(
    `  ${id}: {\n    foot: ${pet.foot},\n    svg: ${JSON.stringify(svg).replaceAll("'", "\\'").replaceAll('\\"', '"').replace(/^"|"$/g, "'")},\n  },`
  );
  console.log(
    id.padEnd(9),
    (svg.length / 1024).toFixed(1) + ' KB',
    [...svg.matchAll(/class="p-(\w+)"/g)].map((m) => m[1]).join(' ')
  );
}
const out = `// The pets' drawings, each cut into parts that can move (js/pet-moves.js).
//
// MADE BY tools/pet-art.mjs: change that and run it again, not this file.
//
// The animals are from Noto Emoji, copyright Google LLC, under the Apache
// License 2.0 (js/pet-art-LICENSE.txt). Changed for this game: taken apart
// into named groups, some shapes cut in two or redrawn, and props added (the
// Zs, notes, hearts, the hedgehog's ball, the dragon's flame and so on are ours).
//
// foot: how far down the 128-unit square its feet are. svg: what goes inside
// the <svg>. "~" in an id becomes a different number for each copy on the page
// (js/pet-show.js petSvg), as two copies can't share ids.
export const ART = {
${lines.join('\n')}
};
`;
writeFileSync(path.join(here, '../js/pet-art.js'), out);
console.log('js/pet-art.js', (out.length / 1024).toFixed(0) + ' KB');
