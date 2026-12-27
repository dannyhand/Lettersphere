/*
 * Lettersphere - desktop app glue (Tauri). Loaded only in the desktop app,
 * before the game's own scripts and the Gallery's (desktop/prepare.mjs adds it
 * to both pages); the website and the phone apps never load it.
 *
 * Gives js/native.js what the game needs from the desktop app:
 *   platform               'windows', 'macos' or 'linux'
 *   openUrl(url)           opens a link in the normal web browser
 *   saveFile(name, text)   "Export backup": asks where, and saves; false if cancelled
 * and it opens web links in the browser instead of in the game's window, lets
 * no link open a second window, and makes F11 switch full screen.
 */
(() => {
  'use strict';
  // (the Gallery's page is in a frame inside the game's, which is the one that
  // Tauri talks to)
  const T = (window.frameElement ? window.parent : window).__TAURI__;
  if (!T || !T.core) return;
  /**
   * Run one of the app's commands (desktop/src-tauri/src/main.rs) with its
   * arguments. Resolves with what the command returns. When it fails, Tauri
   * rejects with a plain string: that's turned into an ordinary Error with the
   * same message, so the game can show it like any other.
   */
  const call = (cmd, args) =>
    T.core.invoke(cmd, args).catch((e) => {
      throw new Error(typeof e === 'string' ? e : (e && e.message) || String(e));
    });

  const ua = navigator.userAgent || '';
  const platform = /Windows/i.test(ua) ? 'windows' : /Mac OS X|Macintosh/i.test(ua) ? 'macos' : 'linux';

  window.LettersphereDesktop = {
    platform,
    // open a web or email link in the system's browser (the app refuses any
    // other kind)
    openUrl: (url) => call('open_url', { url }),
    // ask where to save, then write `text` there under the suggested `name`;
    // resolves false if the dialog was closed
    saveFile: (name, text) => call('save_text_file', { name, contents: text }),
  };

  // Links to websites open in the browser (target=_blank does nothing in a
  // desktop window, and a plain link would replace the game with the site).
  // The game's own links (#/options, privacy/ inside the app...) are left
  // alone. On Windows the game's page is itself http://tauri.localhost/, so
  // its own links also start with http and are told apart by their origin.
  document.addEventListener(
    'click',
    (e) => {
      const a = e.target.closest && e.target.closest('a[href]');
      if (!a || !/^(https?|mailto):/i.test(a.href)) return;
      if ((a.getAttribute('href') || '').startsWith('#')) return;
      try {
        if (!/^mailto:/i.test(a.href) && new URL(a.href).origin === location.origin) return;
      } catch (_) {
        return;
      }
      e.preventDefault();
      call('open_url', { url: a.href }).catch(() => {});
    },
    true
  );

  // A middle click opens a link in a new window, which would be a second game
  // (or the Gallery alone) without the app around it.
  document.addEventListener('auxclick', (e) => {
    if (e.button === 1 && e.target.closest && e.target.closest('a[href]')) e.preventDefault();
  });

  // F11: full screen on and off (Esc is the game's own "clear the letters")
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'F11') return;
    e.preventDefault();
    call('set_fullscreen', {}).catch(() => {});
  });

  // No right-click menu ("Reload", "Inspect"): it isn't part of the game.
  // Text boxes keep theirs, for Paste (a cloud code, a backup).
  document.addEventListener('contextmenu', (e) => {
    if (!(e.target.closest && e.target.closest('input, textarea'))) e.preventDefault();
  });
})();
