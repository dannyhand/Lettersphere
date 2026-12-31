# In-app purchases

**Status:** built and switched on in the Google Play build (the `.aab` the
release workflow makes). Not tested with a real store yet: that needs the game
in Google Play Console with the products below. The website and the APK on
GitHub sell nothing and keep their donation links.

## What's sold

| Product id | Type | Price | Gives |
|---|---|---|---|
| `unlock_everything` | one-time (non-consumable) | $1.99 | every token theme and perk, including ones added later |
| `hints_small` | consumable | $0.99 | 200 free hints and 20 rockets |
| `hints_large` | consumable | $1.99 | 500 free hints and 50 rockets |

In the game they're called **Unlock Everything**, **Hint Pack** and **Mega
Hint Pack** (`shop.name.<id>` in `js/i18n/`); the same names suit the
products in the stores. The Shop marks the bigger hint pack "+25% BONUS!": 500
hints for the price of two small packs, which would give 400. It works that out
from the amounts and the store's prices (`packBonus()` in `js/app.js`), so the
label stays true if either changes; when there's no such bonus, "Best value"
marks the pack that's cheapest per hint.

The ids and amounts are in `CONFIG.STORE_PRODUCTS` (`js/config.js`). Prices
are set in the stores, not in the game: the game shows whatever price the
store gives, in the player's currency. The amounts are part of the app, so an
older version still gives its own: when they change, put the new version out
first, then change the descriptions in the stores.

## How it works

- `js/purchases.js` talks to the stores through **cordova-plugin-purchase**
  (installed by `.github/workflows/release.yml`). It gives the game a global
  `CdvPurchase`, so no bundler is needed.
- The **Shop** card on Themes & Perks lists the three products with their
  prices, and has **Restore purchases** (Apple requires it for the one-time
  purchase).
- A purchase is given as soon as the store approves it, then marked finished.
  (Google refunds a purchase that isn't finished within three days.) Each
  purchase's transaction id is noted first, so one the store sends again
  (the app closed before finishing it) isn't given twice.
- **Unlock everything** sets `storePack`, which `Unlocks.packOwned()` reads.
  It goes in backups and cloud saves, so it carries to the website too; Reset
  and loading an older save never take it away. On a new phone, the store
  says the account owns it when the app starts, or after Restore purchases.
- **Hint packs** go straight into the wallet. Reset keeps free hints and
  rockets (bought or not).
- **When the store can't be reached** (the app started offline), nothing is
  said: the Shop shows "Loading price…" and asks the store again when it's
  opened (at most every 30 seconds). Only an error while buying or restoring
  is shown to the player.
- There's **no server check** of purchases. Someone could fake one in a
  modified app, as they could already edit tokens in a backup file. A
  receipt check on the server can be added later if it's ever needed.
- **Leaderboards:** free hints cost no stars, so the level leaderboards rank
  fewer hints (free ones too) before faster time. Bought hints still count.

## Google Play Console setup

1. Upload a release with the purchase code first (an internal testing track
   is enough): Play only lets you make products once the app asks for the
   billing permission, which the plugin adds.
2. **Monetize with Play → Products → One-time products** → **Create one-time product**, three
   times, with the ids above exactly. For each: a name and description players
   will see, the price, then **Activate**. The two hint packs are consumable
   simply because the game finishes them after giving them; Play has no
   separate setting for that.
3. **Setup → License testing**: add your Google account, so test purchases
   cost nothing.
4. Install the app from the testing track (not the APK from GitHub: billing
   only works in a build installed from Play, signed by Play) and try each
   product, a cancel, and **Restore purchases** after reinstalling.
5. **Policy:** the Play build has no donation links (the workflow builds it
   with `PLAY_STORE_BUILD` on). Play doesn't allow a page that leads to them
   either, so it has no links to GitHub or dannyhand.us, and opens the privacy
   policy without them (`privacy/?store`). The menu's playing card, which opens
   atmos.cards, isn't there either (`CONFIG.GAMES_URL_STORE`). The store
   listing's "Contains in-app purchases" tag comes from the products. Update the
   Data safety form: purchase history is handled by Google, not collected by the
   game.

## App Store (a future iOS app)

The same code works on iOS (`Native.platform === 'ios'` makes it a store
build). In App Store Connect: **In-App Purchases**, the same three ids, the
one-time one as **Non-Consumable**, the others **Consumable**, with prices,
names and a review screenshot each. Sign the Paid Applications agreement and
add banking and tax details first. Test with a Sandbox tester account.

## Things to check the first time it runs in a real store

- The prices show on the Shop card (if they stay at "Loading price…", the
  product ids don't match or the products aren't active).
- A purchase gives the right amounts once, and the store marks it finished.
- **Restore purchases** on a fresh install brings back Unlock everything.
- Expect small fixes: the plugin's calls were written against its documented
  API and tested with a stand-in, not a real store.
