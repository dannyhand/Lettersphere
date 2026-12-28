// In-app purchases, in the store apps only: the Google Play build
// (CONFIG.PLAY_STORE_BUILD) and an iOS app. The website and the APK on GitHub
// sell nothing; they have the Support card's donation links instead.
//
// Three products (CONFIG.STORE_PRODUCTS has their ids and what they give):
//   unlock_everything  bought once: every token theme and perk, now and later
//                      (Unlocks.packOwned). Kept for good, in backups and
//                      cloud saves, and through Reset; Restore purchases
//                      brings it back on a new phone.
//   hints_small        200 free hints and 20 rockets, buy as often as wanted
//   hints_large        500 free hints and 50 rockets
//
// The stores are reached through cordova-plugin-purchase (installed by
// .github/workflows/release.yml), which puts a global CdvPurchase in the app.
// There's no server check of purchases: what the store says is bought is
// given, then the purchase is marked finished (Google refunds one that isn't
// finished within three days). Each purchase is given once: its transaction
// id is noted first ('purchasesGiven'), so one the store sends again (the app
// closed before finishing it) is only finished.
// Setup in Google Play Console / App Store Connect: docs/in-app-purchases.md.

import { CONFIG } from './config.js';
import { Store } from './storage.js';
import { Native } from './native.js';
import { Wallet } from './progress.js';
import { tr } from './i18n.js';

const GIVEN = 'purchasesGiven'; // transaction ids already given (the newest 200)

let ready = false;
let busy = null; // the product id being bought
let restoring = false; // Restore purchases is under way
let lastRefresh = 0; // when the products were last asked for again (refresh())
// How long a button waits for the store after its payment sheet closes with
// no error and no purchase (a payment still pending, say) before it's usable
// again.
const BUSY_MS = 15000;
const listeners = new Set();
let lastError = '';

/** The plugin's namespace, or null (website, APK on GitHub, or an app built without it). */
function plugin() {
  return window.CdvPurchase?.store ? window.CdvPurchase : null;
}

/** The store this app sells through, as the plugin names it. */
function platform(P) {
  return Native.platform === 'ios' ? P.Platform.APPLE_APPSTORE : P.Platform.GOOGLE_PLAY;
}

/**
 * Tell everyone who asked (Purchases.onChange) that prices, what's owned or a
 * purchase changed, so the Shop card draws itself again.
 */
const changed = () => listeners.forEach((fn) => fn());

/**
 * Give what a product gives, once per transaction (`txId`, the store's own number for it). Returns
 * true if something new was given, so the player can be told.
 */
function give(id, txId) {
  const given = Store.get(GIVEN, []);
  if (txId && given.includes(txId)) return false;
  const p = CONFIG.STORE_PRODUCTS[id];
  if (!p) return false;
  // noted first: if the app stops between the two, nothing is given twice
  if (txId) Store.set(GIVEN, [...given, txId].slice(-200));
  if (p.pack) {
    // (already unlocked by the store's receipt a moment ago: nothing new to say)
    if (Store.get('storePack', false) === true) return false;
    Store.set('storePack', true);
  } else Wallet.gift(p.freeHints || 0, p.rockets || 0);
  return true;
}

export const Purchases = {
  /** Does this build sell anything (a store app)? */
  get sells() {
    return Native.isApp && (CONFIG.PLAY_STORE_BUILD || Native.platform === 'ios');
  },

  /** Ready to sell: the store answered and the products are known. */
  get available() {
    return this.sells && ready;
  },

  /** Is a purchase being made right now (its product id), so its button can wait? */
  get busy() {
    return busy;
  },

  /** The last error to show (cleared when read). */
  takeError() {
    const e = lastError;
    lastError = '';
    return e;
  },

  /** Called whenever prices, ownership or a purchase change (the Shop card redraws). */
  onChange(fn) {
    listeners.add(fn);
  },

  /** onGiven(id): something bought was just given (a toast says what). */
  onGiven: null,

  /** Connect to the store (once, at start). Quiet if there's nothing to connect to. */
  async start() {
    const P = plugin();
    if (!this.sells || !P) return;
    const store = P.store;
    const where = platform(P);
    store.register(
      Object.entries(CONFIG.STORE_PRODUCTS).map(([id, p]) => ({
        id,
        type: p.pack ? P.ProductType.NON_CONSUMABLE : P.ProductType.CONSUMABLE,
        platform: where,
      }))
    );
    store.error((e) => {
      // Only an error while buying is shown. The store also
      // reports its own troubles here (no connection when the app starts,
      // products that didn't load), and those aren't a purchase that failed.
      // (The player closing the store's own payment sheet isn't an error.)
      // (Restore's own error is told by restore().)
      if (busy && e?.code !== P.ErrorCode?.PAYMENT_CANCELLED) lastError = e?.message || String(e);
      busy = null;
      changed();
    });
    store
      .when()
      .productUpdated(changed)
      // a purchase the store approved (just now, or one not finished before)
      .approved((tx) => {
        for (const { id } of tx.products || []) {
          if (give(id, tx.transactionId)) this.onGiven?.(id);
        }
        busy = null;
        tx.finish();
        changed();
      })
      // what the store says this account owns (at start, and after Restore)
      .receiptUpdated(() => {
        for (const [id, p] of Object.entries(CONFIG.STORE_PRODUCTS)) {
          if (p.pack && store.owned(id) && !Store.get('storePack', false)) {
            Store.set('storePack', true);
            this.onGiven?.(id);
          }
        }
        changed();
      });
    // (a store that can't be reached, e.g. the app started offline, isn't
    // told to the player: the Shop shows "Loading price…" and refresh() asks
    // again later)
    try {
      await store.initialize([where]);
    } catch {
      /* the same: the Shop waits */
    }
    ready = true;
    changed();
  },

  /**
   * Ask the store for the products again, when their prices never came (the
   * app started with no connection). At most every 30 seconds.
   */
  refresh() {
    const P = plugin();
    if (!P || !ready || Date.now() - lastRefresh < 30000) return;
    lastRefresh = Date.now();
    P.store.update?.();
  },

  /** A product's price as the store shows it ("$1.49", "1,49 €"), or '' if it isn't known yet. */
  price(id) {
    const P = plugin();
    if (!P || !ready) return '';
    const p = P.store.get(id, platform(P));
    return p?.pricing?.price || p?.getOffer?.()?.pricingPhases?.[0]?.price || '';
  },

  /** A product's price in millionths of its currency (to compare packs), or 0 if it isn't known. */
  micros(id) {
    const P = plugin();
    if (!P || !ready) return 0;
    const p = P.store.get(id, platform(P));
    return p?.pricing?.priceMicros || p?.getOffer?.()?.pricingPhases?.[0]?.priceMicros || 0;
  },

  /** Is the one-time purchase (or another product) owned? */
  owns(id) {
    return CONFIG.STORE_PRODUCTS[id]?.pack ? Store.get('storePack', false) === true : false;
  },

  /** Buy a product: the store's own payment sheet opens. Resolves when it's answered. */
  async buy(id) {
    const P = plugin();
    if (!P || !ready || busy) return;
    const offer = P.store.get(id, platform(P))?.getOffer?.();
    if (!offer) {
      lastError = tr('shop.notAvailable');
      changed();
      return;
    }
    busy = id;
    changed();
    const err = await P.store.order(offer);
    // (approved() above gives it; an error or a cancel lands here)
    if (err) {
      if (err.code !== P.ErrorCode?.PAYMENT_CANCELLED) lastError = err.message || String(err);
      busy = null;
      changed();
      return;
    }
    // No error, and usually approved() has given it by now. If not (the
    // payment is still pending, or the sheet just closed), the buttons don't
    // stay on "Waiting for the store…" until the app is restarted.
    setTimeout(() => {
      if (busy !== id) return;
      busy = null;
      changed();
    }, BUSY_MS);
  },

  /**
   * Ask the store again what this account owns (the one-time purchase on a
   * new phone). Resolves with '' when the store answered, or with what went
   * wrong when it couldn't be asked (null: it's already being asked).
   */
  async restore() {
    const P = plugin();
    if (!P || !ready) return tr('shop.notAvailable');
    if (restoring) return null; // (asked twice: the first answer says it)
    restoring = true;
    let err;
    try {
      err = await P.store.restorePurchases();
    } finally {
      restoring = false;
    }
    // (read here too: the store's own "receipt updated" news can come after
    // this, and the caller says straight away whether anything came back)
    for (const [id, p] of Object.entries(CONFIG.STORE_PRODUCTS)) {
      if (p.pack && P.store.owned(id)) Store.set('storePack', true);
    }
    changed();
    return err ? err.message || String(err) : '';
  },
};
