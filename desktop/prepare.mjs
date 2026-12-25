// Copies the game into desktop/dist for the desktop build, and loads the
// desktop glue (shim.js) before the game's own script.
// Tauri runs this before `tauri dev` and `tauri build`.
//
// The same files as the Android app gets (.github/workflows/release.yml,
// "Prepare web files"): all of js/, css/, img/ and data/ (levels, word lists,
// definitions), so the app plays offline from its first launch. Left out:
// server and developer files, the service worker (the files are already
// local), solutions/ (so answers can't be pulled out of the app), and the
// pages that are for the website only (how-to-play/, gallery/).
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const dist = join(here, 'dist');

const LEFT_OUT = new Set([
  'cap-build',
  'node_modules',
  'tools',
  'docs',
  'solutions',
  'sw.js',
  'LICENSE',
  'api',
  'admin',
  'robots.txt',
  'sitemap.xml',
  'how-to-play',
  'gallery',
  'native',
  'desktop',
]);

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);
for (const name of readdirSync(root)) {
  // (dotfiles and the .md files are for the repo, not the game)
  if (name.startsWith('.') || name.endsWith('.md') || LEFT_OUT.has(name)) continue;
  cpSync(join(root, name), join(dist, name), { recursive: true });
}
cpSync(join(here, 'shim.js'), join(dist, 'desktop.js'));

const page = join(dist, 'index.html');
let html = readFileSync(page, 'utf8');
const tag = /<script type="module" src="js\/app\.js"><\/script>/;
if (!tag.test(html)) throw new Error('the js/app.js script tag was not found in index.html');
html = html.replace(tag, (m) => `<script src="desktop.js"></script>\n    ${m}`);
writeFileSync(page, html);

/**
 * The size in bytes of a folder and everything inside it (for the line printed
 * below).
 */
const size = (dir) =>
  readdirSync(dir, { withFileTypes: true }).reduce(
    (n, e) => n + (e.isDirectory() ? size(join(dir, e.name)) : statSync(join(dir, e.name)).size),
    0
  );
console.log(`desktop/dist ready: ${readdirSync(dist).join(', ')} (${(size(dist) / 1048576).toFixed(1)} MB)`);
