#!/usr/bin/env node
// Do the scenes in a js/backgrounds-*.js file still come out exactly the same after its code was rearranged?
//
//   node tools/claude/same-scene.mjs roadside                    js/backgrounds-roadside.js, against the last commit
//   node tools/claude/same-scene.mjs bakery popup --against main
//
// It makes the HTML of each theme's scene and win at eight sizes, without a browser, here and as the
// file was there, and compares the two letter for letter: a few seconds for what pictures.py --against
// needs a minute for. Where they differ it shows the first place. "Same" is sure; "differs" may still
// look the same (a <g> more), so then look at pictures. It also names values that are broken
// (NaN, undefined). Only the file itself is taken from there, not what it imports.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SIZES = [
  [256, 560],
  [280, 653],
  [412, 883],
  [740, 360],
  [768, 1024],
  [1024, 768],
  [1280, 800],
  [1920, 1080],
];
const args = process.argv.slice(2);
const against = args.includes('--against') ? args.splice(args.indexOf('--against'), 2)[1] : 'HEAD';
if (!args.length) {
  console.log('Which file? node tools/claude/same-scene.mjs roadside [--against main]');
  process.exit(2);
}

// The little of a browser that the scenes ask for while they're drawn: above all the window's size.
/** Does nothing. */
const nothing = () => {};
/** The only element there is here. */
const any = () => element;
const element = {
  clientWidth: 0,
  clientHeight: 0,
  style: {},
  classList: { toggle: nothing, add: nothing, remove: nothing, contains: nothing },
  /** It's as big as the window. */
  getBoundingClientRect: () => ({ left: 0, top: 0, width: innerWidth, height: innerHeight }),
  /** There's nothing in it. */
  querySelectorAll: () => [],
};
globalThis.window = globalThis;
globalThis.document = {
  documentElement: element,
  body: element,
  getElementById: any,
  querySelector: any,
  createElement: any,
};
globalThis.addEventListener = nothing;
/** Nobody asked for less motion, or for anything else. */
globalThis.matchMedia = () => ({ matches: false, addEventListener: nothing });

/** One of the game's modules. */
const load = (file) => import(pathToFileURL(path.join(ROOT, 'js', file)));
const { seeded } = await load('bg-kit.js');

/** What a module has for each theme: { id: { draw, win } }. */
function themesOf(module) {
  const [designs, wins] = ['_DESIGNS', '_WINS'].map(
    // (the list whose name ends like that)
    (end) => Object.entries(module).find(([name]) => name.endsWith(end))?.[1] ?? {}
  );
  return Object.fromEntries(
    Object.keys(designs).map((id) => [id, { draw: designs[id], win: wins[id]?.draw ?? wins[id] }])
  );
}

/** The HTML of a theme's scene and of its win, at the size that the window has now. */
function drawn({ draw, win }) {
  const [W, H] = [innerWidth, innerHeight];
  const scene = draw(seeded(5), W, H);
  // (the scene goes first: a win asks where things are in it)
  return {
    scene: scene.html ?? scene,
    win: typeof win === 'function' ? [win(seeded(6), W, H)].flat().join('\n') : '',
  };
}

let differ = 0;
for (const arg of args) {
  const file = `backgrounds-${arg.replace(/^.*backgrounds-|\.js$/g, '')}.js`;
  // (beside the file itself, so that what it imports is found)
  const copy = `zz-before-${process.pid}-${file}`;
  fs.writeFileSync(
    path.join(ROOT, 'js', copy),
    execFileSync('git', ['show', `${against}:js/${file}`], { cwd: ROOT, maxBuffer: 1e8 })
  );
  try {
    const [now, before] = [themesOf(await load(file)), themesOf(await load(copy))];
    for (const id of Object.keys(now))
      for (const [w, h] of SIZES) {
        Object.assign(globalThis, { innerWidth: w, innerHeight: h });
        Object.assign(element, { clientWidth: w, clientHeight: h });
        const here = drawn(now[id]);
        const there = before[id] ? drawn(before[id]) : { scene: '', win: '' };
        for (const part of ['scene', 'win']) {
          const broken = here[part].match(/.{0,40}\b(NaN|undefined|Infinity)\b.{0,20}/);
          if (broken) console.log(`✗ ${id} ${w}x${h}: its ${part} has a broken value: ${broken[0]}`);
          if (here[part] === there[part]) continue;
          differ++;
          let i = 0;
          while (here[part][i] === there[part][i]) i++;
          console.log(`✗ ${id} ${w}x${h}: its ${part} differs, from letter ${i} on`);
          console.log(`    now    ${here[part].slice(Math.max(0, i - 40), i + 80)}`);
          console.log(`    before ${there[part].slice(Math.max(0, i - 40), i + 80)}`);
        }
      }
    console.log(`${file}: ${Object.keys(now).join(', ')}`);
  } finally {
    fs.unlinkSync(path.join(ROOT, 'js', copy));
  }
}
console.log(differ ? `${differ} differ from ${against}` : `All the same as in ${against}`);
process.exit(differ ? 1 : 0);
