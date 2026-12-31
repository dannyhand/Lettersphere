// App glue: the Android app (Capacitor) and the desktop app (Tauri, in
// desktop/). Everything here is a no-op in a normal browser, so the same files
// serve the website and the apps.
//
// The desktop app loads desktop/shim.js before the game, which sets
// window.LettersphereDesktop: { platform, openUrl(url), saveFile(name, text) }.
//
// Capacitor injects window.Capacitor before the page's scripts run. Plugins are
// reached through Capacitor.Plugins (or registerPlugin) because the game has no
// JS bundler. The native plugins are installed by .github/workflows/release.yml.

import { tr } from './i18n.js';

// The page that the app gives its things to: the game's. (The Gallery is a page
// in a frame inside it, in the apps: js/app.js openGallery. It asks there.)
const host = window.frameElement ? window.parent : window;
const Cap = host.Capacitor;
const Desk = host.LettersphereDesktop || null; // the desktop app (desktop/shim.js)

/** A Capacitor plugin by name (e.g. 'Haptics'), or null in a browser. */
function plugin(name) {
  if (!Cap) return null;
  return Cap.Plugins?.[name] || Cap.registerPlugin?.(name) || null;
}

// The colour of the app's window, behind the system bars (setBarStyle below).
// Sent again when the page has loaded and when the app comes back: the first
// time can be before Android has given the page the object to call.
let windowColour = '';
/**
 * Tell Android the window colour to paint behind the system bars. The app's
 * MainActivity puts the object LettersphereWindow in the page (the release
 * workflow writes that part: .github/workflows/release.yml). Nothing happens
 * before a colour has been chosen, or in an app built before this existed.
 */
function paintWindow() {
  try {
    if (windowColour) host.LettersphereWindow?.setBackground?.(windowColour);
  } catch {
    /* (an app built before this: nothing to paint) */
  }
}
if (Cap?.isNativePlatform?.()) {
  window.addEventListener('load', paintWindow);
  document.addEventListener('visibilitychange', () => document.hidden || paintWindow());
}

export const Native = {
  /** True inside an app (Android, iOS, desktop), false on the website / installed PWA. */
  isApp: !!Cap?.isNativePlatform?.() || !!Desk,

  /** True in the desktop app (Windows, macOS, Linux). */
  isDesktop: !!Desk,

  /**
   * 'android' or 'ios' in a phone app, 'windows', 'macos' or 'linux' in the
   * desktop app, 'web' in a browser (where an update comes from: js/updates.js).
   */
  platform: Desk?.platform || Cap?.getPlatform?.() || 'web',

  /** Open a link outside the game, in the desktop app (its window can't open one by itself). */
  openUrl(url) {
    return Desk ? Desk.openUrl(url) : Promise.reject(new Error('Not the desktop app'));
  },

  /**
   * Desktop app: ask where to save a file, and save it. Resolves true if it
   * was saved, false if the player closed the dialog.
   */
  async saveFile(file) {
    if (!Desk) throw new Error('Not the desktop app');
    return Desk.saveFile(file.name, await file.text());
  },

  /**
   * Match the status/navigation bar icons to the theme: light icons on dark
   * themes, dark icons on light ones. The app draws edge to edge, so the bar
   * backgrounds show the game's own background, except on a device with an
   * old WebView (before Chromium 140): there the game is kept clear of the
   * bars, and the strips behind them are the app's window. `background` (the
   * theme's, "#rrggbb") paints that window, so the strips match the theme
   * instead of staying light (MainActivity, made in release.yml).
   */
  setBarStyle(scheme, background) {
    if (!this.isApp) return;
    const style = scheme === 'light' ? 'LIGHT' : 'DARK'; // DARK = for dark backgrounds
    if (background) windowColour = background;
    // Setting the style makes Capacitor paint the window its default colour
    // again (grey strips after a change of theme), so the window is painted
    // once that's done, as well as now.
    paintWindow();
    plugin('SystemBars')
      ?.setStyle?.({ style })
      ?.then?.(paintWindow)
      ?.catch?.(() => {});
  },

  /**
   * Hand the backup to Android's share sheet (Drive, Files, email, chat...).
   * The browser download link doesn't work inside an app, so Export and Share
   * both come here in the app.
   */
  async shareFile(file) {
    const fs = plugin('Filesystem');
    const share = plugin('Share');
    if (!fs || !share) throw new Error('Sharing is not available');
    const { uri } = await fs.writeFile({
      path: file.name,
      data: await file.text(),
      directory: 'CACHE',
      encoding: 'utf8',
    });
    await share.share({ title: tr('backup.shareTitle'), files: [uri] });
  },

  /** Run handler when the Android Back button/gesture is used. */
  onBack(handler) {
    if (!this.isApp) return;
    plugin('App')?.addListener?.('backButton', handler);
  },

  /** Close the app (Android's Back on the menu, after asking). */
  exit() {
    plugin('App')?.exitApp?.();
  },

  /** Share a piece of text (results). Resolves to 'shared', 'copied' or 'cancelled'. */
  async shareText(text) {
    try {
      // (the desktop app has no share sheet: the text is copied, below)
      if (this.isApp && !Desk) {
        await plugin('Share').share({ text });
        return 'shared';
      }
      if (navigator.share && !Desk) {
        await navigator.share({ text });
        return 'shared';
      }
    } catch (err) {
      if (err?.name === 'AbortError' || /cancel/i.test(err?.message || '')) return 'cancelled';
      // otherwise fall through to copying
    }
    await navigator.clipboard.writeText(text);
    return 'copied';
  },

  /** A Capacitor plugin by name (null on the website or if it isn't installed). */
  plugin(name) {
    return this.isApp ? plugin(name) : null;
  },

  /** Can this device vibrate at all? (Options hides the switch if not.) */
  get canVibrate() {
    // Desktop browsers have navigator.vibrate but no motor; only offer it on touch devices.
    if (Desk) return false;
    return this.isApp || ('vibrate' in navigator && navigator.maxTouchPoints > 0);
  },

  /**
   * Short vibration for a game event. In the app this uses Android's haptic
   * engine (crisper than a buzz); in a browser, navigator.vibrate (Android
   * Chrome; iPhones don't support web vibration).
   *   kind: 'letter' | 'word' | 'bonus' | 'bad' | 'hint' | 'win'
   */
  haptic(kind) {
    if (this.isApp) {
      const h = plugin('Haptics');
      if (!h) return;
      if (kind === 'win') h.notification?.({ type: 'SUCCESS' })?.catch?.(() => {});
      else if (kind === 'bad') h.notification?.({ type: 'ERROR' })?.catch?.(() => {});
      else h.impact?.({ style: kind === 'letter' ? 'LIGHT' : 'MEDIUM' })?.catch?.(() => {});
      return;
    }
    const pattern = {
      letter: 8,
      word: 25,
      bonus: [15, 40, 15],
      bad: 40,
      hint: 15,
      win: [30, 60, 30, 60, 90],
    }[kind];
    if (pattern && navigator.vibrate) navigator.vibrate(pattern);
  },
};

/** What the apps are called where it says which one was used, by Native.platform. In English: they're kept on the server. */
export const APP_NAMES = {
  android: 'Android app',
  ios: 'iOS app',
  windows: 'Windows app',
  macos: 'macOS app',
  linux: 'Linux app',
};

/**
 * Where the game is being played: the app's name, or the website's address. It goes with a cloud save, which
 * shows it in the player's language (js/app.js describeSave), and with a score, for the moderation page.
 */
export const placeName = () => (Native.isApp ? APP_NAMES[Native.platform] || 'Android app' : location.host);
