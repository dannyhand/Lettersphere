# Saves through Google Play Games and Game Center

**Status: the game's side is ready and switched off.** It needs a small native
plugin in the app, which can only be built and tested once the game is in
Google Play Console (or App Store Connect for iOS).

## What it's for

Cloud save (`js/cloud.js`) already keeps progress online under a private code.
Moving to a new phone means typing that code. With this, a phone signed in to
the same Google account (Android) or Apple ID (iOS) finds the progress by
itself and offers to load it. Nothing to type.

Cloud save keeps working as it is: it's still what moves progress between the
website and the app, or between an Android phone and an iPhone.

## How the game's side works (`js/game-saves.js`)

- It does nothing unless `CONFIG.FEATURES.gameSaves` is `true` **and** the app
  has a Capacitor plugin named `GameSaves`. The website never uses it.
- It keeps **one save**, named `progress`. The save holds:
  - the same backup cloud save sends (gzip, base64);
  - how much progress it holds (levels + Daily Puzzles finished);
  - a summary ("Danny · level 131 · 1,204 stars · saved 2 hours ago");
  - this phone's cloud save code, so a phone that loads it carries on with
    the same online save.
- **Writing:** a little while after progress changes, and when the app goes to
  the background. Cloud save works the same way.
- **On start:** if the account's save has more progress than the phone, the
  game asks whether to load it, in the same words as loading a cloud save.
  - **Load** replaces the phone's progress.
  - **Cancel** keeps the phone's progress, which is written over the account's
    save from then on. The game doesn't ask about that same save again.
- Until the player has chosen, the phone doesn't write over a save that has
  more progress.
- The save is small. Scores for all 2,000 levels pack to about 19 KB.
  Google's limit is 3 MB a save.

## The plugin the app needs: `GameSaves`

The same three methods on Android and iOS. All of them return promises (a
Capacitor plugin's usual `call.resolve(...)` / `call.reject(...)`).

```js
// Is the service there, and is the player signed in?
status() → { available: boolean, signedIn: boolean, service: 'play-games' | 'game-center' }

// Every saved copy with this name. Usually one; two or more when the service
// has a conflict (two phones saved while apart). The game keeps the one with
// the most progress and writes it back, which settles the conflict.
read({ name: string }) → { saves: [{ data: string, modified?: number }] }
// (no save yet: { saves: [] })

// Save this text (JSON, well under 1 MB) under this name.
// description: a short line the service may show in its own list of saves.
// progressValue: bigger = more progress (Play Games keeps it with the save).
write({ name: string, data: string, description: string, progressValue: number }) → {}
// reject when offline or signed out: the game tries again later
```

When signing in fails, or the player has turned the service off, `status()`
should say `signedIn: false`; the game then leaves it alone.

### Android: Google Play Games Services v2, Saved Games

Setup in Google Play Console (the game has to be there first):

1. **Grow users → Play Games Services → Setup and management → Configuration**:
   create a Play Games Services project for Lettersphere.
2. Add an **Android credential** for the app's package name
   (`us.dannyhand.lettersphere`) with the SHA-1 of the signing key. With Play
   App Signing, that's the key in **Setup → App signing**, not the upload key.
3. Turn on **Saved Games** in the project's settings.
4. Note the **project ID** (a number). The app needs it in
   `AndroidManifest.xml`:
   `<meta-data android:name="com.google.android.gms.games.APP_ID" android:value="@string/game_services_project_id"/>`
5. Publish the Play Games Services project (it has its own Publish button).

In the app (built by `.github/workflows/release.yml`, which already writes
`MainActivity` and the manifest changes):

- Add the dependency `com.google.android.gms:play-services-games-v2`.
- Call `PlayGamesSdk.initialize(context)` when the app starts. With v2,
  players are signed in automatically; there's no Google Sign-In step.
- `status()`: `PlayGames.getGamesSignInClient(activity).isAuthenticated()`.
- `read()` and `write()`: `PlayGames.getSnapshotsClient(activity)`.
  - `open(name, createIfNotFound = true, RESOLUTION_POLICY_MANUAL)`.
  - If it reports a conflict, return both the server's and the phone's
    version. After `write()`, settle it with `resolveConflict(...)`.
  - `write()` sets the snapshot's contents, then
    `commitAndClose(snapshot, SnapshotMetadataChange.Builder().setDescription(...).setProgressValue(...).build())`.
- Register the plugin the same way the workflow registers its others.

Testing: Play Games Services only works in builds installed from Google
Play, through a testing track (internal testing is fine), signed with the
key registered above. A build installed from the APK on GitHub can't sign in,
so `status()` will say `signedIn: false` and the game carries on without it.

### iOS: Game Center saved games (stored in iCloud)

For a future iOS app (Capacitor, bundled like the Android one):

1. In Xcode, add the **Game Center** capability, and the **iCloud** capability
   with **iCloud Documents** ticked and a container
   (e.g. `iCloud.us.dannyhand.lettersphere`).
2. Turn on Game Center for the app in App Store Connect.
3. In the plugin:
   - Sign in with `GKLocalPlayer.local.authenticateHandler`.
   - `status()`: available when the player is authenticated.
   - `read()`: `fetchSavedGames()`, keep those named `progress`, and
     `loadData()` each one. Two or more with the same name is a conflict:
     return them all.
   - `write()`: `saveGameData(data, withName: "progress")`. If there was a
     conflict, `resolveConflictingSavedGames(_:with:)` with the new data
     settles it.
4. The player needs to be signed in to iCloud with **iCloud Drive** on.
   Without it, `status()` should say `signedIn: false`.

Things developers often hit with GameKit saved games:
- `fetchSavedGames` can come back empty on the first try after a fresh
  install. Try again once after a short wait before saying there's no save.
- Saves sync through iCloud, so one made on another phone can take a little
  while to show up.

## Turning it on

1. Build and register the plugin (above), and test it on a Play testing track.
2. Set `gameSaves: true` in `CONFIG.FEATURES` (`js/config.js`).
3. Add a line to Help, FEATURES.md and the privacy page (progress is then also
   kept in the player's Google Play Games / iCloud account).

Things to decide then, not built yet:
- An Options switch to turn it off. For now it follows the service's own
  setting: a player who isn't signed in to Play Games gets nothing.
- Whether a save loaded from the service should also sign in to Play Games
  achievements and leaderboards (a separate feature of the same service).
