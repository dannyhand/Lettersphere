// Android app glue (Capacitor). Everything here is a no-op in a normal browser,
// so the same files serve the website and the app.
//
// Capacitor injects window.Capacitor before the page's scripts run. Plugins are
// reached through Capacitor.Plugins (or registerPlugin) because the game has no
// JS bundler. The native plugins are installed by .github/workflows/release.yml.

const Cap = window.Capacitor;

function plugin(name) {
  if (!Cap) return null;
  return Cap.Plugins?.[name] || Cap.registerPlugin?.(name) || null;
}

export const Native = {
  /** True inside the Android app, false on the website / installed PWA. */
  isApp: !!Cap?.isNativePlatform?.(),

  /**
   * Match the status/navigation bar icons to the theme: light icons on dark
   * themes, dark icons on light ones. (The app draws edge to edge, so the bar
   * backgrounds already show the game's own background.)
   */
  setBarStyle(mode) {
    if (!this.isApp) return;
    const style = mode === 'light' ? 'LIGHT' : 'DARK'; // DARK = for dark backgrounds
    plugin('SystemBars')
      ?.setStyle?.({ style })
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
    await share.share({ title: 'Lettersphere backup', files: [uri] });
  },

  /** Run handler when the Android Back button/gesture is used. */
  onBack(handler) {
    if (!this.isApp) return;
    plugin('App')?.addListener?.('backButton', handler);
  },

  exit() {
    plugin('App')?.exitApp?.();
  },
};
