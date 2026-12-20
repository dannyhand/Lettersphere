# Saves through Google Play Games and Game Center

**Status: switched off.** The game's side is ready (`js/game-saves.js`), and so
is the iOS plugin (`native/ios/`, for a future iOS app). The Android plugin
isn't written yet: it can only be tested once the game is in Google Play
Console.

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

**The plugin is written:** `native/ios/`. It's for a future iOS app (Capacitor,
bundled like the Android one). It hasn't been built yet, because that needs a
Mac with Xcode; expect small fixes the first time it's compiled.

| File | What it is |
|---|---|
| `GameSavesPlugin.swift` | The plugin: `status`, `read` and `write` through GameKit. |
| `LettersphereViewController.swift` | The app's main screen, which registers the plugin with Capacitor. |
| `App.entitlements` | For reference: what the Game Center and iCloud capabilities add. |

What the plugin does:
- **Sign-in:** Game Center signs the player in when the app starts
  (`GKLocalPlayer.local.authenticateHandler`). If they aren't signed in on the
  device, Game Center shows its own sign-in screen once. `status()` waits for
  that, up to 10 seconds.
- **`status()`:** signed in when Game Center is and the device has iCloud
  (`FileManager.default.ubiquityIdentityToken`). Saved games are kept in
  iCloud Drive, so without it there's nowhere to put them.
- **`read()`:** `fetchSavedGames()`, keeps the ones named `progress`, and loads
  each. Two or more copies with that name is a conflict, so it returns them
  all and the game picks the one with the most progress.
- **`write()`:** `saveGameData(data, withName:)`. If there's a conflict, it uses
  `resolveConflictingSavedGames(_:with:)`, which replaces every copy with this
  save.
- **Fresh installs:** `fetchSavedGames` can come back empty the first time
  after a fresh install even when there are saves, so an empty answer is
  checked once more after 2 seconds.
- **Not used:** `description` and `progressValue` (GameKit has no place for
  them).

Setting up the iOS app, once there is one:

1. `npx cap add ios`, then open `ios/App/App.xcworkspace` in Xcode.
2. Drag `GameSavesPlugin.swift` and `LettersphereViewController.swift` into
   the **App** group (target: App).
3. Open `Main.storyboard` and select **Bridge View Controller**. In the
   Identity inspector, set **Class** to `LettersphereViewController` and
   **Module** to `App`. Capacitor only registers the plugin through this
   class.
4. **Signing & Capabilities:**
   - Add **Game Center**.
   - Add **iCloud**, tick **iCloud Documents**, and add the container
     `iCloud.us.dannyhand.lettersphere` (or whatever it's called in the
     Apple Developer account).
   - Compare the resulting `App.entitlements` with the one in `native/ios/`.
5. Turn on Game Center for the app in App Store Connect.
6. Test on a real device signed in to Game Center and iCloud, with iCloud
   Drive on. In the browser console (Safari → Develop → the device),
   `Capacitor.registerPlugin('GameSaves').status()` should give
   `{ available: true, signedIn: true, service: 'game-center' }`.

Saves sync through iCloud, so one made on another device can take a little
while to show up.

## Turning it on

1. Build and register the plugin (above): on Android, test it on a Play
   testing track; on iOS, on a device signed in to Game Center and iCloud.
2. Set `gameSaves: true` in `CONFIG.FEATURES` (`js/config.js`).
3. Add a line to Help, FEATURES.md and the privacy page (progress is then also
   kept in the player's Google Play Games / iCloud account).

Things to decide then, not built yet:
- An Options switch to turn it off. For now it follows the service's own
  setting: a player who isn't signed in to Play Games gets nothing.
- Whether a save loaded from the service should also sign in to Play Games
  achievements and leaderboards (a separate feature of the same service).
