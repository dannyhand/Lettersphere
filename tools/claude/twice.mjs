#!/usr/bin/env node
// Names that stand twice in the same list ({ puff: ..., puff: ... }) in the game's code. Two sessions that each add to
// a list can pick the same name: git merges that without a word, a browser doesn't mind, and only the last one counts.
// (After such a merge, one theme's swipes left the other one's pieces.)
//
//   node tools/claude/twice.mjs                  all of the repo's .js and .mjs files
//   node tools/claude/twice.mjs js/trails.js     only these
//
// Prints where each is, and ends with an error if there are any. Names in text that the code puts together ([name]: ...)
// can't be known here, and are left out.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
// (Prettier's own parser, so there's nothing more to install)
const babel = createRequire(path.join(ROOT, 'tools', 'package.json'))('prettier/plugins/babel');

/** Every list of names with what they stand for ({ ... }) in a piece of code, one by one. */
function* listsIn(node) {
  if (!node || typeof node !== 'object') return;
  if (node.type === 'ObjectExpression') yield node;
  for (const key in node)
    if (key !== 'loc' && key !== 'comments' && key !== 'tokens') yield* listsIn(node[key]);
}

const given = process.argv.slice(2);
const files = given.length
  ? given
  : execFileSync('git', ['ls-files', '--deduplicate', '*.js', '*.mjs'], { cwd: ROOT, encoding: 'utf8' })
      .split('\n')
      .filter((file) => file && !file.startsWith('desktop/dist/'));
let found = 0;
for (const file of files) {
  const text = fs.readFileSync(path.resolve(ROOT, file), 'utf8');
  const tree = babel.parsers.babel.parse(text, { originalText: text, filepath: 'a.js' });
  for (const list of listsIn(tree.program)) {
    const lines = new Map(); // each name's line
    for (const { key, computed, kind, loc } of list.properties) {
      if (!key || computed || kind === 'get' || kind === 'set') continue;
      const name = key.name ?? String(key.value);
      if (lines.has(name)) {
        found += 1;
        console.log(`${file}:${loc.start.line}  ${name} is there already, in line ${lines.get(name)}`);
      }
      lines.set(name, loc.start.line);
    }
  }
}
console.log(found ? `${found} twice` : `nothing twice, in ${files.length} files`);
process.exitCode = found ? 1 : 0;
