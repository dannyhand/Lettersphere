#!/usr/bin/env node
// Writes data/definitions/manifest.json: the list of definition files, their
// total size, and a version that changes only when the definitions do. The
// website's "Offline dictionary" (Options) downloads the files it lists, and
// knows from the version when a saved copy is out of date.
//
//   node tools/definitions-manifest.mjs           write it (build-definitions.py runs this)
//   node tools/definitions-manifest.mjs --check   fail if it's out of date (the release runs this)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data', 'definitions');
const OUT = path.join(DIR, 'manifest.json');

const names = fs
  .readdirSync(DIR)
  .filter((f) => f.endsWith('.json') && f !== 'manifest.json')
  .sort();
const hash = crypto.createHash('sha256');
let bytes = 0;
for (const f of names) {
  const data = fs.readFileSync(path.join(DIR, f));
  hash.update(f).update('\0').update(data);
  bytes += data.length;
}
const manifest = {
  version: hash.digest('hex').slice(0, 12), // (the same files give the same version)
  bytes,
  files: names.map((f) => f.slice(0, -'.json'.length)),
};
const text = JSON.stringify(manifest) + '\n';

if (process.argv.includes('--check')) {
  const now = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  if (now !== text) {
    console.error('data/definitions/manifest.json is out of date: run node tools/definitions-manifest.mjs');
    process.exit(1);
  }
  console.log(`definitions manifest OK (${names.length} files, version ${manifest.version})`);
} else {
  fs.writeFileSync(OUT, text);
  console.log(`${names.length} files, ${(bytes / 1e6).toFixed(1)} MB, version ${manifest.version}`);
}
