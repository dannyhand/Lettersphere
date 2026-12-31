// The small card beside the main menu's "?" (or under it: css/style.css .menu-card): the back of a playing card, swaying,
// that opens atmos.cards, where Danny's other games are. It's from the deck that
// Atmospheric Solitaire has for the theme that's on, and so another one for
// every theme.
//
// The cards are the Gallery's (gallery/cards/, which a tool in that game's
// repository makes: TOOLS.md). A theme's file is only fetched once the menu is
// shown in that theme, after everything else. Without it (offline, or a theme
// that has no deck yet: WITHOUT_CARDS in js/themes.js) there's no card, and nothing else changes. Nor is there one
// in the app from Google Play, for now (CONFIG.GAMES_URL_STORE).
import { CONFIG } from './config.js';
import { Purchases } from './purchases.js';
import { WITHOUT_CARDS } from './themes.js';

const link = document.getElementById('menu-card');
const address = Purchases.sells ? CONFIG.GAMES_URL_STORE : CONFIG.GAMES_URL; // (empty: no card)
if (address) link.href = address;

let wanted = ''; // the theme whose card should be there
let shown = ''; // ...and the one whose card it is
let tries = 0; // how often a file didn't come

/** Resolves when the browser has a quiet moment (a second and a half at most, or so). */
const quiet = () =>
  new Promise((done) =>
    window.requestIdleCallback ? requestIdleCallback(done, { timeout: 1500 }) : setTimeout(done, 300)
  );

/** Show this theme's card on the menu (called each time that the menu is shown). */
export async function showMenuCard(theme) {
  if (!address) return;
  wanted = theme;
  if (theme === shown) return;
  link.hidden = true; // (not another theme's card meanwhile)
  shown = '';
  if (WITHOUT_CARDS.includes(theme)) return;
  await quiet();
  if (theme !== wanted || theme === shown) return; // (another theme by now, or it was asked for twice)
  try {
    // (a file that failed is asked for by another address the next time: some browsers remember
    // that a script failed, and don't try again)
    const { back } = await import(`../gallery/cards/${theme}-cards.js${tries ? `?try=${tries}` : ''}`);
    if (theme !== wanted) return;
    link.innerHTML = back(128); // (the styles say how big it is on the menu)
    link.hidden = false;
    shown = theme;
  } catch {
    tries++;
  }
}
