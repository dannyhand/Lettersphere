#!/usr/bin/env node
// The star times (STARS in js/config.js) as they come out on the real levels and Daily Puzzles, for each number of
// letters: the typical one, and the shortest and longest there is. For tuning them, and for telling Danny what they are.
//
//   node tools/claude/star-times.mjs                   as they are here
//   node tools/claude/star-times.mjs --against main    beside those of another branch or version, and what's left of them
//
// It says when something's wrong (exit code 1): when two counts of stars have the same time on some level, so that one of them
// can't be had, or, with --against, when the server's cheat check would turn away a score that was earned under
// the other times. Players with an older app still send those: STAR_SLACK in api/leaderboard.php has to allow them.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
/** One of the game's data files. */
const read = (file) => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', file), 'utf8'));
/** js/config.js as a module: the one here, or that of a branch or version. */
async function config(ref) {
  if (!ref) return import(pathToFileURL(path.join(ROOT, 'js', 'config.js')).href);
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'star-times-'));
  const file = path.join(folder, 'config.mjs');
  fs.writeFileSync(file, execFileSync('git', ['show', `${ref}:js/config.js`], { cwd: ROOT }));
  const module = await import(pathToFileURL(file).href);
  fs.rmSync(folder, { recursive: true });
  return module;
}
/** A time in ms as the game writes it: 95000 is 1:35. */
const clock = (ms) => `${Math.floor(ms / 60000)}:${String(Math.round(ms / 1000) % 60).padStart(2, '0')}`;
/** The number in the middle of a list. */
const median = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];

const at = process.argv.indexOf('--against');
const ref = at > 0 ? process.argv[at + 1] : null;
if (at > 0 && !ref) {
  console.error('--against needs a branch or version, as in --against main');
  process.exit(1);
}
const now = await config();
const other = ref && (await config(ref));
const { MAX, TIME_TIERS } = now.CONFIG.STARS;

const puzzles = [
  ...read('levels/index.json').packs.flatMap((p) => read(`levels/${p.file}`).levels),
  ...read('daily/daily.json').puzzles.map((p) => ({ ...p, daily: true })),
];
const groups = new Map();
for (const p of puzzles) {
  const name = p.daily ? 'Daily Puzzles' : `${p.letters.length} letters`;
  groups.set(name, [...(groups.get(name) ?? []), p]);
}

/** A row of the list: what it is, and a cell for each count of stars. */
const row = (name, cells) => console.log(name.padEnd(12) + cells.map((c) => String(c).padStart(7)).join(''));
row('stars', [...TIME_TIERS.map((_, i) => MAX - i), `${MAX - TIME_TIERS.length}`]);
row('of the most', [...TIME_TIERS.map((t) => `${Math.round((t / TIME_TIERS[0]) * 100)}%`), 'slower']);
for (const [name, list] of [...groups].sort(([a], [b]) => (parseInt(a) || 99) - (parseInt(b) || 99))) {
  const times = list.map(now.starTiers);
  console.log(`\n${name} (${list.length}, with ${median(list.map((p) => p.words.length))} words)`);
  /** A time for each count of stars, picked from those of all these puzzles. */
  const each = (pick, of = times) => TIME_TIERS.map((_, i) => pick(of.map((t) => t[i])));
  row('  typical', each(median).map(clock));
  row('  shortest', each((all) => Math.min(...all)).map(clock));
  row('  longest', each((all) => Math.max(...all)).map(clock));
  if (!other) continue;
  const before = list.map(other.starTiers);
  row('  before', each(median, before).map(clock));
  row(
    '  left',
    each(median).map((t, i) => `${Math.round((t / each(median, before)[i]) * 100)}%`)
  );
}

let wrong = false;
/** Say that something's wrong. */
const bad = (what) => {
  console.log(`\n✗ ${what}`);
  wrong = true;
};
const twice = puzzles.filter((p) => new Set(now.starTiers(p)).size < TIME_TIERS.length);
if (twice.length) bad(`${twice.length} puzzles have the same time for two counts of stars`);
if (other) {
  const php = fs.readFileSync(path.join(ROOT, 'api', 'leaderboard.php'), 'utf8');
  const slack = Number(php.match(/const STAR_SLACK = ([\d.]+)/)[1]);
  // (a score just under each of the old times, as the server looks at it)
  const refused = puzzles.filter((p) =>
    other.starTiers(p).some((t, i) => now.timeStars(p, (t - 1) * slack) < other.CONFIG.STARS.MAX - i)
  );
  if (refused.length)
    bad(
      `on ${refused.length} puzzles the server would refuse scores from ${ref}: STAR_SLACK (${slack}) is too much`
    );
  else console.log(`\n✓ the server takes every score that was earned under the times of ${ref}`);
}
process.exit(wrong ? 1 : 0);
