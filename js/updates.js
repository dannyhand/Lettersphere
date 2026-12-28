// "Check for updates" (Options page), and the check when the Android app
// starts (Options → Updates; on unless switched off: js/app.js startupUpdateCheck).
//
// Where the answer comes from depends on the build (updateStore):
//
// - The Google Play build asks Google Play itself (the PlayUpdate plugin,
//   native/android/PlayUpdatePlugin.java). A release reaches GitHub days
//   before Play has reviewed it, so asking GitHub would announce a version
//   the player can't get yet. Play doesn't say the version's name, only that
//   one is there; it can install it in place (`install`).
// - Everything else asks GitHub for the repo's releases, finds the highest
//   version tag (ignoring drafts and pre-releases) and compares it with
//   CONFIG.VERSION. If there's a newer one, it links to the release page (or
//   the App Store, for an iOS app with a page there).
//   GitHub's API allows this from any page (CORS), and 60 checks an hour per
//   IP without a token, so it only runs when tapped or when the app starts.
import { CONFIG } from './config.js';
import { Native } from './native.js';
import { tr } from './i18n.js';

export const REPO = 'dannyhand/Lettersphere';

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

/** Where a new version comes from: 'play' (the Google Play build), 'appstore' (an iOS app with an App Store page), or 'github'. */
export function updateStore() {
  if (CONFIG.PLAY_STORE_BUILD) return 'play';
  if (Native.platform === 'ios' && CONFIG.APP_STORE_URL) return 'appstore';
  return 'github';
}

/** The link to get a new version: { url, label }. `release` is GitHub's release (its page, for GitHub). */
export function updateLink(release) {
  const where = updateStore();
  if (where === 'play') return { url: CONFIG.PLAY_STORE_URL, label: tr('update.openPlay') };
  if (where === 'appstore') return { url: CONFIG.APP_STORE_URL, label: tr('update.openAppStore') };
  // the release page: it has the notes, the APK and the web zip
  return { url: release.html_url, label: tr('update.openRelease') };
}

/** The Google Play build's plugin (native/android/PlayUpdatePlugin.java), or null. */
function playPlugin() {
  const cap = window.Capacitor;
  return cap?.Plugins?.PlayUpdate || cap?.registerPlugin?.('PlayUpdate') || null;
}

/**
 * The Google Play build: what Play says. `tag` is '' (Play doesn't name the
 * version). `install()` opens Play's own update screen and resolves true if
 * it did; if not, the caller opens the store page (url).
 */
async function checkPlay() {
  const p = playPlugin();
  let r;
  try {
    if (!p?.check) throw new Error('no plugin');
    r = await p.check();
  } catch {
    throw new Error(tr('update.playSilent'));
  }
  if (!r?.available) return { status: 'current' };
  const out = { status: 'update', tag: '', url: CONFIG.PLAY_STORE_URL, label: tr('update.openPlay') };
  if (r.canInstall) {
    out.label = tr('update.install');
    // (Play's own update screen; false if it couldn't be opened)
    out.install = async () => {
      try {
        return !!(await p.start())?.started;
      } catch {
        return false;
      }
    };
  }
  return out;
}

/**
 * Returns { status: 'current' } or
 * { status: 'update', tag, url, label, install? } where url/label is the
 * link to show (and `install`, in the Google Play build, updates in place).
 * Throws with a readable message if GitHub (or Google Play) can't be reached.
 */
export async function checkForUpdate() {
  if (updateStore() === 'play') return checkPlay();
  const mine = parse(CONFIG.VERSION);
  let res;
  try {
    res = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=30`, {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store',
    });
  } catch {
    throw new Error(tr('update.noConnection'));
  }
  if (res.status === 403 || res.status === 429) throw new Error(tr('update.busy'));
  if (!res.ok) throw new Error(tr('update.githubSaid', { status: res.status }));

  let best = null;
  for (const r of await res.json()) {
    const v = !r.draft && !r.prerelease && parse(r.tag_name);
    if (v && (!best || isNewer(v, best.v))) best = { v, release: r };
  }
  if (!best || !isNewer(best.v, mine)) return { status: 'current' };

  return { status: 'update', tag: best.release.tag_name, ...updateLink(best.release) };
}
