# Saves through Google Play Games and Game Center

**Status:** built into the Android app and switched on
(`CONFIG.FEATURES.gameSaves`, and the Play Games project ID in
`CONFIG.PLAY_GAMES_PROJECT_ID`). Not tried on a phone yet. The iOS plugin is written (`native/ios/`) for a future iOS app.

## What it's for

Cloud save (`js/cloud.js`) already keeps progress online under a private code.
Moving to a new phone means typing that code. With this, a phone signed in to
the same Google account (Android) or Apple ID (iOS) finds the progress by
itself and offers to load it. Nothing to type.

Cloud save keeps working as it is: it's still what moves progress between the
website and the app, or between an Android phone and an iPhone.

## How the game's side works (`js/game-saves.js`)

- It does nothing unless `CONFIG.FEATURES.gameSaves` is `true` **and** the app
  has a Capacitor plugin named `GameSaves` that says the service is available.
  The website and the desktop apps never use it.
- **Options → Cloud save** has a line saying progress is also saved to the
  account, or a **Sign in** button when the player isn't signed in.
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

The same methods on Android and iOS (`signIn` is Android's only so far: the
iOS plugin needs it added before an iOS release, or Options' Sign in button
will say it failed). All of them return promises (a
Capacitor plugin's usual `call.resolve(...)` / `call.reject(...)`).

```js
// Is the service there, and is the player signed in?
status() → { available: boolean, signedIn: boolean, service: 'play-games' | 'game-center' }

// Show the service's own sign-in, for a player who wasn't signed in at start.
signIn() → { signedIn: boolean }

// Every saved copy with this name. Usually one. A plugin may return two or
// more when the service has a conflict (two phones saved while apart): the
// game keeps the one with the most progress. (Android settles a conflict
// itself, by the same rule, and always returns one.)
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

**The plugin is written:** `native/android/`. The release workflow copies it
into the app, registers it in `MainActivity`, adds the library
(`play-services-games-v2`) and puts the project ID in the app.

| File | What it is |
|---|---|
| `GameSavesPlugin.java` | The plugin: `status`, `signIn`, `read` and `write` through the Snapshots client. |
| `LettersphereApp.java` | The app class: starts the Play Games SDK when the app starts, which signs the player in. |

- **The Google Play build only.** The workflow puts the project ID into the
  `.aab` alone. The APK on GitHub has the plugin but no ID, so it never
  starts Play Games or asks anyone to sign in: `status()` says
  `available: false` and nothing else happens.
- **Conflicts** (two phones saved while apart) are settled when the save is
  opened: the copy with the bigger `progressValue` stays.

**Setup in Google Play Console:**

1. **Grow users → Play Games Services → Setup and management → Configuration**:
   create a Play Games Services project for Lettersphere ("No, my game
   doesn't use Google APIs" makes a new cloud project for it).
2. Add a **credential** of type Android for the package
   `us.dannyhand.lettersphere`. It asks for an OAuth client: make one in
   Google Cloud Console with the **SHA-1 of the app signing key** from
   **Setup → App signing** (Play App Signing's key, not the upload key).
3. In the project's **Configuration → Properties**, turn on **Saved Games**.
4. Copy the **project ID** (a number of about 12 digits, at the top of the
   Configuration page) into `PLAY_GAMES_PROJECT_ID` in `js/config.js`.
5. **Testers:** until the Play Games project is published, only accounts
   listed under **Play Games Services → Testers** can sign in. Add yours.
6. Release a build to the internal testing track and try it (below). When it
   works, **Publish** the Play Games Services project (its own button, under
   **Review and publish**) so every player can sign in.
7. Check the Data safety form against Google's own list of what the Play
   Games SDK collects ("Play Games Services" in the Google Play SDK Index),
   and update it if it asks for more than the form says now.

**Testing on a phone** (a build installed from Play's testing track):

- When the app starts, Play Games' "signed in" banner should show. Options →
  Cloud save should say "Google Play Games: your progress is also saved to
  your account."
- Finish a level, then send the app to the background. The save should show
  in the Play Games app (Profile → your games, or Settings → Your data).
- Clear the app's data or reinstall: at start it should ask "Load your Google
  Play Games save?".
- If Options shows **Sign in** and it fails, the usual causes are a SHA-1 that
  doesn't match, or an account that isn't a tester of an unpublished project.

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

## If sign-in fails on Android

Turn on the game's debug mode, then tap **Sign in** in Options. After the
"Couldn't sign in" message, a box shows Play Games' own error, the app's
package name, and the SHA-1 of every key the installed app is signed with.

- **code 10 (DEVELOPER_ERROR)** nearly always means no Android credential in
  Play Console matches the package name plus one of those SHA-1s. Add a
  credential (and OAuth client) for each SHA-1 the box lists that isn't
  there yet. If Play Console's App signing page shows a previous app
  signing key, the app can be signed with that one too.
- A tester who isn't on the Play Games Services testers list also fails
  while the project is unpublished.

## Still to decide

- An Options switch to turn it off. For now it follows the service's own
  setting: a player who isn't signed in to Play Games gets nothing.
- Play Games achievements and leaderboards (a separate feature of the same
  service).
