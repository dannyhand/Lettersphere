<p align="center">
  <img src="icons/icon-512.png" width="128" height="128" alt="Lettersphere App Icon">
</p>

<h1 align="center">Lettersphere</h1>

Crossword game where the words are swiped from a circle of letters.

Plain HTML, CSS, and JavaScript

Try it out at [dannyhand.us/lettersphere](https://dannyhand.us/lettersphere/)

Optional for Android: [Add Lettersphere to Obtainium](https://apps.obtainium.imranr.dev/redirect?r=obtainium://app/%7B%22id%22%3A%22us.dannyhand.lettersphere%22%2C%22url%22%3A%22https%3A%2F%2Fgithub.com%2Fdannyhand%2FLettersphere%22%2C%22author%22%3A%22dannyhand%22%2C%22name%22%3A%22Lettersphere%22%7D)

## Screenshots

<p align="center">
  <img src="docs/screenshots/phone-play.png" width="30%" alt="Swiping a word on a phone (Daylight theme)">
  <img src="docs/screenshots/phone-win.png" width="30%" alt="Level complete with 12 stars (Midnight theme)">
  <img src="docs/screenshots/phone-levels.png" width="30%" alt="Level Select with stars per level (Dusk theme)">
</p>
<p align="center">
  <img src="docs/screenshots/tablet-play.png" width="45%" alt="A 9-letter challenge level on a tablet (Lagoon theme)">
  <img src="docs/screenshots/tablet-play-dark.png" width="45%" alt="An 8-letter level on a tablet (Plum theme)">
</p>

## Running it

The game loads its levels and word lists with `fetch()`, so it needs to be
served over HTTP (opening `index.html` straight from disk won't work). Upload
the folder to any web host (e.g. `dannyhand.us/lettersphere/`), or locally:

```
python3 -m http.server
```

## Layout

```
index.html            all screens (menu, play, scores, dictionary, options, name)
css/style.css         flat styling; colors come from CSS variables
js/
  app.js              screens/routing, menu, scores, dictionary, options
  game.js             a level in play: timer, hints, bonus words, saving progress
  board.js            crossword grid
  wheel.js            the letter circle and swipe handling
  config.js           level/letter schedule, min word length, feature switches
  themes.js           the 6 color schemes
  levels.js           loads data/levels/
  dictionary.js       loads data/words/
  scores.js           local scores per level
  storage.js          localStorage wrapper
  audio.js            sound effects (off — structure only)
  definitions.js      word definitions (off — structure only)
  daily.js            puzzle of the day (off — structure only)
  leaderboard.js      online leaderboard (off — structure only)
  native.js           Android app (Capacitor) glue; does nothing in a browser
  updates.js          "Check for updates" in Options (newest GitHub release)
data/
  levels/index.json   list of level packs
  levels/pack-001.json levels 1–50, one level per line
  words/words-NN.txt  every accepted word, one file per length (3–12)
  definitions/        future: a.json … z.json
  daily/              future: YYYY-MM-DD.json
audio/                future: .wav sound effects
tools/                word list and level generators (Node/Python, not served)
```

## Levels

Letters in the circle by level (set in `js/config.js` → `LETTER_SCHEDULE`):

| Levels   | Letters |
| -------- | ------- |
| 1–4      | 4       |
| 5–14     | 5       |
| 15–50    | 6       |
| 51–100   | 7       |
| 101–160  | 8       |
| 161–230  | 9       |
| 231–310  | 10      |
| 311–400  | 11      |
| 401–1500 | 12      |

All 1,500 are built (`pack-001.json` … `pack-030.json`, 50 each). No two levels
share the same letters or the same word list.

**Challenge levels:** about 1 in 10 levels (never in the first 6 of a tier, never
two in a row) has 1–2 more letters than its tier, e.g. a 7-letter puzzle among
the 5-letter levels. They're marked with a small diamond once unlocked. Which
levels they are is decided by `challengeBump()` in `js/config.js` from the level
number alone, so the generator adds them to future packs automatically.

**Same for everyone:** each level's letters are stored already scrambled in the
pack file and the wheel shows them in that order, so every player gets the same
wheel and answers. (Shuffle and hints are local to each player.) Data files are
fetched with `?v=<version>` so an update never leaves someone on an old cached pack.

`node tools/check-levels.mjs` verifies all of this (no repeats, every answer
makes from the letters and is in the dictionary, challenge flags match, grids
don't clash).

### Adding levels

```
cd tools
npm install
node generate-levels.mjs --from 1501 --to 1550 --pack pack-031.json
```

That writes `data/levels/pack-031.json` and adds it to `index.json`; the game
picks it up automatically (the Next button on the last level unlocks by itself, since
it checks the highest level in the index). The generator skips any letter set
already used by another pack. Each level is one line of JSON, so a pack can also be
hand-edited:

```json
{"level":2,"letters":"ENAR","rows":3,"cols":4,"words":[{"word":"earn","row":2,"col":0,"dir":"across"}, ...]}
```

Crossword answers come from a list of common words (SCOWL, sizes 10–20) so
puzzles stay familiar; `tools/answer-blocklist.txt` keeps unwanted words out of
the grid. Every other dictionary word made from the letters counts as a bonus
word.

## Stars, hints and bonus points

- Each level is worth up to **12 stars**. Finishing time sets the starting stars
  (`STARS.TIME_TIERS` in `js/config.js`: for a 4-letter, 4-word level, under
  0:20 = 12 stars, under 0:27 = 11 … under 3:00 = 2, slower = 1). Times scale up
  with the level's own word count and letter count, so a challenge level gets
  the times of the tier it really belongs to. Each hint then takes 1 star off. Scores show the
  tiers for every level.
- Every **new** bonus word on a level is 1 point (replays don't pay twice for the
  same word). **10 points = 1 free hint**, which costs no stars. Saved free hints
  are used before paid ones.

## Other pages

- **Themes**: 15 color schemes — 3 light, 6 semi-dark (mid-tone tinted), 6 dark — in `js/themes.js`.
- **Play**: Prev/Next arrows beside the level number (Next unlocks once the level
  is beaten), and Restart (top right) for a fresh timer. Changing level after
  finding a word asks first; progress on the old level is kept.

- **Level Select**: every level grouped by letter count, with best stars. Levels past
  the current one are locked.
- **Stats**: totals across all play.
- **Options → Backup**: export everything (level, scores, stars, stats, found
  words, settings) to a `.json` file, share it, and import it on another device.
- **/solutions/**: every level unlocked and shown solved. Not linked from the game.

## Dictionary

`data/words/` holds about 584,000 words from English Wiktionary (via the
[wiktextract](https://github.com/tatuylonen/wiktextract) extract on
[kaikki.org](https://kaikki.org/)):

- single lowercase words only (no spaces, hyphens, apostrophes or capitals), 3–12 letters
- **kept:** words Wiktionary tags _archaic_ or _dated_ (thou, hath, forsooth, methinks)
- **dropped:** words whose only senses are _obsolete_ (most Middle English/Chaucer-era forms),
  abbreviations/initialisms, misspellings, offensive-only words, proper nouns, prefixes and suffixes

Rebuild with `tools/build-wordlist.sh`. Force words in or out with
`tools/dictionary-add.txt` / `tools/dictionary-remove.txt`.

Gameplay only downloads the word lengths the level needs (about 75 KB gzipped
for a 6-letter level). The Dictionary page loads the full list on first open.

## Features waiting to be switched on

All in `js/config.js` → `FEATURES`:

- `audio` — drop `.wav` files in `audio/` (see `audio/README.md`)
- `definitions` — add `data/definitions/a.json` … (see its README)
- `dailyPuzzle` — see `data/daily/README.md` and `js/daily.js`
- `onlineLeaderboard` — set `ENDPOINT` in `js/leaderboard.js`
- `levelMinWordLength` — raises the 3-letter minimum by level using `MIN_WORD_LENGTH_SCHEDULE`

## Install, offline and link previews (PWA)

- `manifest.webmanifest` + `icons/` make it installable ("Add to Home screen" /
  the install button in Chrome on Android, ChromeOS, Windows and Mac).
- `sw.js` (service worker) caches the game so it runs offline: the app files,
  every level pack and the 3–7 letter word lists right away, then the 8–12
  letter lists in the background. When `CONFIG.VERSION` changes, the new
  version installs in the background and loads the next time the main menu is
  shown. **Bump the version on every release.**
- Link previews (Facebook, Messenger, WhatsApp, iMessage, Google Messages,
  Discord, X, Slack…) use the Open Graph / Twitter tags in `index.html` and
  `icons/og-image.png` (1200×630). These need an absolute URL — they're set to
  `https://dannyhand.us/lettersphere/`; if the game lives elsewhere, find and
  replace that URL in `index.html`.
- Icons, the preview image and install screenshots are rendered from
  `tools/brand/` by `python3 tools/make-images.py`.
- Service workers only run over HTTPS (or localhost).
- The installed app opens **full screen** (`"display": "fullscreen"` in the
  manifest). Chrome on Android colours its navigation bar from the manifest's
  single `theme_color`, which can't follow the in-game theme, so full screen
  hides that bar instead (swipe up from the bottom edge to show it). Desktop
  browsers treat this as a normal app window. Already-installed copies pick up
  the change when Chrome refreshes the app, or straight away after reinstalling.

## Screen sizes

The layout scales with the window, no setting needed: portrait phones (crossword
over the wheel, from iPhone 5 / SE up), landscape phones, tablets, laptops and
Chromebooks (crossword beside the wheel), unfolded foldables, and small pop-out /
split-screen windows (preview floats over the grid, buttons stack beside the
wheel). See the "Responsive layout" section at the end of `css/style.css`.

## Releasing

1. Bump `VERSION` in `js/config.js` (e.g. `0.2.5`), commit and push.
2. Tag and push: `git tag v0.2.5 && git push origin v0.2.5`
3. The **Release** workflow (`.github/workflows/release.yml`) checks the tag
   matches `VERSION`, runs the level checker, then builds in parallel:
   - `Lettersphere-v0.2.5-web.zip` — everything the website needs
   - `Lettersphere-v0.2.5-android.apk` — signed Android app
   - `Lettersphere-v0.2.5-android.aab` — signed bundle for Google Play
4. The APK and web zip are attached to the GitHub Release for the tag. The
   `.aab` stays in the artifact on the Actions run page.
5. Unzip the web zip into the server folder:
   `unzip -o Lettersphere-v0.2.5-web.zip -d /var/www/html/lettersphere`

The web zip holds only what the site needs (no `tools/`), including an
`.htaccess` for Apache (manifest type, gzip compression, no-cache for the files
that must update promptly). Running the workflow by hand (Actions → Release →
Run workflow) builds everything as artifacts without making a release.

## Android app

Built with [Capacitor 8](https://capacitorjs.com/) in the Release workflow — no
Android project is kept in the repo. The game files are bundled inside the APK,
so it works offline from the first launch.

- App ID `us.dannyhand.lettersphere`; versionCode comes from the version
  (`0.2.5` → `205`), so it always goes up.
- Needs the repo secrets `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD` and
  `KEY_PASSWORD` (upload keystore, key alias `android`).
- Icons and splash come from `icons/icon-maskable-512.png`.
- Not bundled: `sw.js` (not needed when the files are local) and `solutions/`.
- `js/native.js` holds the app-only behaviour; in a browser it does nothing:
  Export opens Android's share sheet (the browser download link doesn't work
  in an app), Back closes pop-ups → returns to the menu → exits, and the status
  bar icons switch light/dark with the theme.

## Code style

Formatted with Prettier (`.prettierrc.json`): `cd tools && npm install && npx prettier --write "../**/*.{js,mjs,css,html}"`.

## Credits

Word list derived from [Wiktionary](https://en.wiktionary.org/) (CC BY-SA 4.0)
via kaikki.org. Common-word list for puzzle answers from SCOWL via the
`wordlist-english` npm package (tools only). Code under the MIT License.
