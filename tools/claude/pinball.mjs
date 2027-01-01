// How Neon Yellow's pinball goes: many balls played on the table of each window size, without a browser.
//
//     node tools/claude/pinball.mjs                  every size it lists
//     node tools/claude/pinball.mjs 360x640 412x883  only these
//     node tools/claude/pinball.mjs --balls 1000     more balls (usually 300)
//     node tools/claude/pinball.mjs --from /tmp/main another copy of the game, to compare with
//
// For each size: how long a ball lasts (the shortest, the middle and the longest, in seconds), how many
// were still going after 38 seconds (at 40 the game gives up on one: it got stuck between two things, and
// vanishes on the screen), and how often a ball hits each bumper. Run it after moving anything on the
// table: a bumper a little further to the side can have it bounce to and fro for ever.
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const SIZES =
  '256x560 280x653 320x568 360x600 360x640 375x667 393x700 400x760 412x883 430x932 740x360 568x320 673x841 768x1024 800x800 1000x900 1024x768 1280x800 1366x768 1920x1080 2560x1080';

const args = process.argv.slice(2);
/** What was given after an option, which goes out of the list; or else `usual`. */
const option = (name, usual) => {
  const i = args.indexOf(name);
  return i < 0 ? usual : args.splice(i, 2)[1];
};
const from = option('--from', join(import.meta.dirname, '../..'));
const balls = +option('--balls', 300);
const sizes = args.length ? args : SIZES.split(' ');

// (the table and its balls are the scene's own business, so here's a copy that shares them)
const copy = mkdtempSync(join(tmpdir(), 'pinball-'));
cpSync(join(from, 'js'), join(copy, 'js'), { recursive: true });
writeFileSync(join(copy, 'package.json'), '{"type":"module"}');
const file = join(copy, 'js/backgrounds-pinball.js');
writeFileSync(file, `${readFileSync(file, 'utf8')}\nexport { layOut, playBall };`);
const { layOut, playBall } = await import(pathToFileURL(file));
const { seeded } = await import(pathToFileURL(join(copy, 'js/bg-kit.js')));

console.log('size        seconds (least, middle, most)  still going  hits of each bumper by a ball');
for (const size of sizes) {
  const table = layOut(...size.split('x').map(Number));
  const played = Array.from({ length: balls }, (_, i) => playBall(seeded(i + 1), table));
  const secs = played.map((b) => b.secs).sort((a, b) => a - b);
  const some = [secs[0], secs[balls >> 1], secs[balls - 1]].map((s) => s.toFixed(1).padStart(8)).join('');
  const hits = table.bumpers.map((_, k) => played.reduce((sum, b) => sum + b.hits[k].length, 0) / balls);
  const stuck = secs.filter((s) => s > 38).length;
  console.log(
    `${size.padEnd(12)}${some}${String(stuck).padStart(18)}     ${hits.map((n) => n.toFixed(1)).join('  ')}`
  );
}
rmSync(copy, { recursive: true });
