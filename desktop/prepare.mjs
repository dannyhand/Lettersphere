// Copies the game into desktop/dist for the desktop build, and loads the
// desktop glue (shim.js) before the game's own script, and the Gallery's.
// Tauri runs this before `tauri dev` and `tauri build`.
//
// The same files as the Android app gets (.github/workflows/release.yml,
// "Prepare web files"): all of js/, css/, img/, gallery/ and data/ (levels, word
// lists, definitions), so the app plays offline from its first launch. Left out:
// server and developer files, the service worker (the files are already
// local), solutions/ (so answers can't be pulled out of the app), and what's for
// the website only: how-to-play/, its pictures of the game (img/website/), and the
// icon's large pictures, which only browsers ask for.
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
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
  'native',
  'desktop',
]);

/** Is this (its path: `from`) one of the things in img/ that only the website uses? */
const forWebsite = (from) =>
  dirname(from) === join(root, 'img') &&
  /^(website|icon-.+\.png|apple-touch-icon\.png)$/.test(basename(from));

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);
for (const name of readdirSync(root)) {
  // (dotfiles and the .md files are for the repo, not the game)
  if (name.startsWith('.') || name.endsWith('.md') || LEFT_OUT.has(name)) continue;
  // (filter: everything in it but the website's own pictures)
  cpSync(join(root, name), join(dist, name), { recursive: true, filter: (from) => !forWebsite(from) });
}
cpSync(join(here, 'shim.js'), join(dist, 'desktop.js'));

/** Load the desktop glue in a page (its path from there: `glue`), just before the page's own `script`. */
function addGlue(name, script, glue) {
  const page = join(dist, name);
  const html = readFileSync(page, 'utf8');
  const at = html.indexOf(`<script type="module" src="${script}"`);
  if (at < 0) throw new Error(`the ${script} script tag was not found in ${name}`);
  writeFileSync(page, `${html.slice(0, at)}<script src="${glue}"></script>\n    ${html.slice(at)}`);
}
addGlue('index.html', 'js/app.js', 'desktop.js');
addGlue('gallery/index.html', 'gallery.js', '../desktop.js');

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
