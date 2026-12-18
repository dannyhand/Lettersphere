// "Check for updates" (Options page).
//
// Asks GitHub for the repo's releases, finds the highest version tag
// (ignoring drafts and pre-releases) and compares it with CONFIG.VERSION.
// If there's a newer one, it links to that release's page on GitHub.
// GitHub's API allows this from any page (CORS), and 60 checks an hour per IP
// without a token, so it only runs when tapped.
import { CONFIG } from './config.js';

export const REPO = 'dannyhand/Lettersphere';
export const REPO_URL = `https://github.com/${REPO}`;

/** "v1.2.3" / "1.2" -> [1, 2, 3]; anything else -> null */
function parse(tag) {
  const m = /^v?(\d+)\.(\d+)(?:\.(\d+))?/.exec(String(tag || '').trim());
  return m ? [+m[1], +m[2], +(m[3] || 0)] : null;
}

/** Is version `a` ([major, minor, patch]) newer than `b`? */
function isNewer(a, b) {
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i];
  return false;
}

/**
 * Returns { status: 'current' } or
 * { status: 'update', tag, url, label } where url/label is the link to show.
 * Throws with a readable message if GitHub can't be reached.
 */
export async function checkForUpdate() {
  const mine = parse(CONFIG.VERSION);
  let res;
  try {
    res = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=30`, {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store',
    });
  } catch {
    throw new Error('no connection');
  }
  if (res.status === 403 || res.status === 429) throw new Error('GitHub is busy, try again later');
  if (!res.ok) throw new Error(`GitHub said ${res.status}`);

  let best = null;
  for (const r of await res.json()) {
    const v = !r.draft && !r.prerelease && parse(r.tag_name);
    if (v && (!best || isNewer(v, best.v))) best = { v, release: r };
  }
  if (!best || !isNewer(best.v, mine)) return { status: 'current' };

  // Always the release page: it has the notes, the APK and the web zip.
  return {
    status: 'update',
    tag: best.release.tag_name,
    url: best.release.html_url,
    label: 'Open the release page',
  };
}
