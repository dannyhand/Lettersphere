#!/usr/bin/env node
// Checks the pets (js/pets.js and js/pet-*.js). Run:  node tools/check-pets.mjs
//
// 1. Every pet in PETS (js/pets.js) has all that a pet needs: a drawing with a
//    place for each kind of clothes, at least three moves of its own, three
//    tricks to learn, its hat, glasses, scarf and ride, and a name for each of
//    those in every language. Nothing is there for a pet that doesn't exist.
// 2. Everything fits everybody: each thing to wear and ride, on each pet.
// 3. Every move (tricks and rides too): its steps are in order from 0 to 1, it
//    starts and ends at rest, and each part that it moves is in the pet's drawing
//    or in the trick's own props.
// 4. Every theme is home to one pet, or none, and no pet has a theme that
//    doesn't exist.
//
// Exit code 1 if anything is wrong. It says nothing about how a pet looks: for
// that, see tools/claude/pets.py.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// (js/pets.js and js/themes.js look for the page as they load: this is all they need of it)
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} }; // (nothing is saved)
globalThis.document = { documentElement: { dataset: {} }, addEventListener() {} }; // (an empty page)
globalThis.addEventListener = () => {}; // (a window where nothing happens)
globalThis.matchMedia = () => ({ matches: false, addEventListener() {} }); // (of no particular size)
/** One of the game's own files, as a module. */
const load = (file) => import(pathToFileURL(path.join(ROOT, 'js', file)).href);

const { PETS } = await load('pets.js');
const { THEMES } = await load('themes.js');
const { ART } = await load('pet-art.js');
const { MOVES, SHARED } = await load('pet-moves.js');
const { TRICKS } = await load('pet-tricks.js');
const { clothes, item } = await load('pet-wear.js');
const { rideMove, rideItem } = await load('pet-rides.js');
const LANGUAGES = {};
for (const file of fs.readdirSync(path.join(ROOT, 'js/i18n')))
  if (/^[a-z]{2}(-[A-Z]{2})?\.js$/.test(file)) LANGUAGES[file] = (await load(`i18n/${file}`)).default;

const ids = Object.keys(PETS);
const KINDS = ['hat', 'eyes', 'scarf'];
let errors = 0;
/** Counts and prints something that's wrong. */
const bad = (what) => (errors++, console.log(`  ✗ ${what}`));
/** Does something that throws an error when part of a pet is missing; what's wrong is then printed under `what`. */
function attempt(what, fn) {
  try {
    return fn();
  } catch (e) {
    bad(`${what}: ${e.message}`);
    return null;
  }
}
/** The names of the parts in some SVG text (its groups with a class p-something). */
const partsIn = (svg) => [...svg.matchAll(/class="p-(\w+)"/g)].map((m) => m[1]);
/** What a CSS transform does to a point, as a function. (As CSS has it, the last one named is done first.) */
const does = (how) => {
  // (each step: its name and its numbers)
  const steps = [...how.matchAll(/(\w+)\(([^)]*)\)/g)].map(([, name, list]) => [
    name,
    ...list.split(',').map(parseFloat),
  ]);
  // (the point after each step, from the last to the first)
  return (point) =>
    steps.reduceRight(([x, y], [name, a, b]) => {
      // (one step: where it puts the point)
      const turn = (a * Math.PI) / 180;
      if (name === 'translate') return [x + a, y + (b || 0)];
      if (name === 'translateX') return [x + a, y];
      if (name === 'translateY') return [x, y + a];
      if (name === 'rotate')
        return [x * Math.cos(turn) - y * Math.sin(turn), x * Math.sin(turn) + y * Math.cos(turn)];
      if (name === 'scale') return [x * a, y * (b ?? a)];
      if (name === 'scaleX') return [x * a, y];
      if (name === 'scaleY') return [x, y * a];
      if (name === 'skewX') return [x + y * Math.tan(turn), y];
      if (name === 'skewY') return [x, y + x * Math.tan(turn)];
      throw new Error(`an unknown transform, ${name}`);
    }, point);
};
/** Does a transform leave a thing where it is, or as good as (within 2.5 of the drawing's 128 units)? */
const atRest = (how) =>
  [
    [0, 0],
    [40, 0],
    [0, -40],
  ].every((point) => {
    // (its middle, and two places a way off, which would show a turn or a stretch)
    const [x, y] = does(how)(point);
    return Math.hypot(x - point[0], y - point[1]) <= 2.5;
  });

/** Checks a move, called `name`, whose parts can be any of `parts` (names); `props`: SVG text put in for it. */
function checkMove(name, move, parts, props = '') {
  if (!(move.ms > 100)) bad(`${name}: takes ${move.ms} ms`);
  const all = new Set([...parts, ...partsIn(props), 'all', 'trip']);
  const own = new Set(partsIn(props));
  for (const [part, steps] of Object.entries(move.parts)) {
    // (rides move parts that only some have, and `trip` is the whole picture)
    if (!all.has(part)) bad(`${name}: moves "${part}", which isn't in the drawing`);
    const whens = steps.map(([when]) => when);
    const wrong = whens.findIndex((when, i) => !(when >= (whens[i - 1] ?? 0) && when <= 1));
    if (wrong >= 0) bad(`${name}: "${part}" goes from ${whens[wrong - 1]} to ${whens[wrong]}`);
    if (steps.some(([, how]) => typeof how !== 'string' || /NaN|undefined/.test(how)))
      bad(`${name}: "${part}" has a step without a transform`);
    // (what's put in for the trick may start and end anywhere, as nobody sees it then)
    if (own.has(part)) continue;
    for (const [i, end] of [
      [0, 'start'],
      [-1, 'end'],
    ]) {
      const [when, how] = steps.at(i);
      if (when !== (i ? 1 : 0)) bad(`${name}: "${part}" has no step at its ${end}`);
      // (a prop in the drawing itself is out of sight at both ends: its steps say so)
      else if (steps.at(i)[2] !== 0 && !atRest(how))
        bad(`${name}: "${part}" isn't at rest at its ${end} (${how})`);
    }
  }
}

for (const id of ids) {
  const before = errors;
  const art = ART[id];
  if (!art) {
    bad(`${id}: no drawing in js/pet-art.js (tools/pet-art.mjs)`);
    continue;
  }
  for (const kind of KINDS)
    if (!art.svg.includes(`class="w-${kind}"`)) bad(`${id}: no place for its ${kind} in its drawing`);

  // its moves
  const parts = partsIn(art.svg);
  const { fidgets = [], acts = {}, fly } = MOVES[id] || {};
  if (fidgets.length < 2) bad(`${id}: ${fidgets.length} fidgets in js/pet-moves.js`);
  if (Object.keys(acts).length < 3)
    bad(`${id}: only ${Object.keys(acts).length} moves of its own in js/pet-moves.js`);
  fidgets.forEach((move, i) => checkMove(`${id} fidget ${i + 1}`, move, parts));
  for (const [name, move] of Object.entries(acts)) checkMove(`${id} ${name}`, move, parts);
  if (fly) checkMove(`${id} fly`, { ms: 1000, parts: fly }, parts);

  // the tricks it learns
  const tricks = TRICKS[id] || [];
  if (tricks.length !== 3) bad(`${id}: ${tricks.length} tricks to learn in js/pet-tricks.js, not three`);
  for (const trick of tricks) {
    // (a word to say: a short one and a long one)
    for (const word of trick.says ? ['OX', 'WATERMELON'] : [''])
      // (its props: put where there is a place for them, and drawn with every number there)
      attempt(`${id} ${trick.name}`, () => {
        const props = trick
          .props(word)
          .filter(([, svg]) => svg)
          .map(([where, svg]) => {
            // (a thing goes over or under the pet, before or behind it, or on one of its parts)
            if (!['over', 'under', 'front', 'back'].includes(where) && !parts.includes(where))
              bad(`${id} ${trick.name}: puts something on "${where}", which isn't in the drawing`);
            if (/NaN|undefined/.test(svg)) bad(`${id} ${trick.name}: a number is missing in its props`);
            return svg;
          })
          .join('');
        checkMove(`${id} ${trick.name}`, trick, parts, props);
      });
  }

  // everybody's things on it
  for (const from of ids) {
    for (const kind of KINDS)
      // (drawn on this pet, with every number there)
      attempt(`${id} in the ${from}'s ${kind}`, () => {
        if (/NaN|undefined/.test(clothes(id, { [kind]: from })[kind]) || !clothes(id, { [kind]: from })[kind])
          bad(`${id} in the ${from}'s ${kind}: a number is missing`);
      });
    // (the whole ride, as a move of this pet's)
    attempt(`${id} on the ${from}'s ride`, () => {
      const ride = rideMove(id, art.foot, from);
      checkMove(`${id} on the ${from}'s ride`, ride, parts, ride.props.map(([, svg]) => svg).join(''));
    });
  }
  for (const kind of KINDS) attempt(`the ${id}'s ${kind} by itself`, () => item(kind, id).svg.length);
  attempt(`the ${id}'s ride by itself`, () => rideItem(id).svg.length);

  // its words
  const keys = [
    `pet.${id}`,
    `pet.${id}.home`,
    ...[...KINDS, 'ride'].map((kind) => `item.${kind}.${id}`),
    ...[...Object.keys(acts), ...tricks.map((t) => t.name)].map((name) => `trick.${id}.${name}`),
  ];
  for (const [file, words] of Object.entries(LANGUAGES))
    for (const key of keys) if (!words[key]) bad(`${id}: "${key}" isn't in js/i18n/${file}`);

  if (!PETS[id].length) bad(`${id}: no theme is its home, so no win can find it`);
  if (errors === before)
    console.log(`  ✓ ${id}: ${Object.keys(acts).length + tricks.length} tricks, ${PETS[id].length} themes`);
}
// (a leap isn't checked: it starts stretched, as the pet jumps off)
for (const name of ['cheer', 'heart']) checkMove(name, SHARED[name], partsIn(ART[ids[0]].svg));

// nothing for a pet that isn't there
for (const [file, all] of [
  ['pet-art.js', ART],
  ['pet-moves.js', MOVES],
  ['pet-tricks.js', TRICKS],
])
  for (const id of Object.keys(all))
    if (!ids.includes(id)) bad(`${id} is in js/${file}, but not in PETS (js/pets.js)`);
for (const [file, words] of Object.entries(LANGUAGES))
  for (const key of Object.keys(words)) {
    const id = key.match(/^(?:pet|trick|item\.\w+)\.([a-z-]+)/)?.[1];
    if (id && !ids.includes(id)) bad(`"${key}" in js/i18n/${file} is for no pet`);
  }

// the themes they live in
const themes = THEMES.map((t) => t.id);
const homes = Object.entries(PETS).flatMap(([id, list]) => list.map((theme) => [theme, id]));
for (const [theme, id] of homes) {
  if (!themes.includes(theme)) bad(`${id}: there's no theme "${theme}"`);
  const other = homes.find(([t, i]) => t === theme && i !== id);
  if (other && ids.indexOf(other[1]) > ids.indexOf(id)) bad(`${theme} is home to both ${id} and ${other[1]}`);
}
const nobody = themes.filter((theme) => !homes.some(([t]) => t === theme));
console.log(`  (any pet can turn up in ${nobody.join(', ')})`);

console.log(errors ? `${errors} problem(s)` : `OK: ${ids.length} pets`);
process.exitCode = errors ? 1 : 0;
