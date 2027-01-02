# Working on Lettersphere

Notes for Claude (and anyone new). For how the code fits together, start with
the comment at the top of `js/app.js`; every file opens with what it does.
**`FEATURES.md` lists everything the game, server and moderation page already
do**: read it before suggesting features. **`TOOLS.md` is the manual for
`tools/`**: keep it up to date in the same PR when a tool or its options
change, or a new one is added.

## The project

- A swipe-the-letters crossword game: plain HTML, CSS and ES modules, no
  framework and no build step. PHP + SQLite on the server (`api/`).
- Live at lettersphere.net and a beta copy at lettersphere.net/beta. Both
  share one database folder on the server, `/var/lib/lettersphere`.
  dannyhand.us/lettersphere/ was the first address: it now redirects to
  lettersphere.net (`.htaccess`), apart from its `api/`. **lettersphere.net is
  the main address**: canonical links, link previews, `robots.txt` and
  `sitemap.xml` all name it, and www.lettersphere.net redirects to it.
- The Android app is the same files wrapped with Capacitor, built by
  `.github/workflows/release.yml`. It copies the whole game folder into the
  APK (all of `js/`, every language in `js/i18n/`, `gallery/`, and `data/` with
  the dictionary's definitions), leaving out only server and developer files and
  what's for the website only (`how-to-play/`, and most of the pictures in
  `img/`), so the app works offline from its first launch, definitions and
  languages included. A future iOS build should bundle the same way.
- The desktop apps (Windows, macOS, Linux) are the same files in a Tauri
  window (`desktop/`, Rust), built by the same workflow.
  `desktop/prepare.mjs` copies in everything except its left-out list: **a new
  top-level folder that isn't part of the game** (server or developer files)
  must be added to that list, and to the Android step's `--exclude`s.
  `Native.isApp` is true there too; `Native.isDesktop` tells them apart.
- `native/android/` holds Java the workflow copies into the Android app (the
  Google Play Games saves plugin); `native/ios/` is for a future iOS app.
- Some players read English as a second language: keep game text short and
  plain.

## How changes go in

- Work on a branch from `main` and open a pull request. Danny merges it, bumps
  the version (`VERSION` in `js/config.js`) and deploys, the beta first. Don't
  bump the version yourself.
- Commits: author "Claude" <noreply@anthropic.com>, ending with
  `Co-Authored-By: Claude <noreply@anthropic.com>`.
- **Never put slurs or offensive words in PR titles, PR descriptions or commit
  messages**: Danny's name is on the repo. Describe such changes neutrally
  ("Remove some offensive words", "Block abbreviated and modified slurs").
- PR descriptions: what changed, why, and how it was tested.
- If a PR is built on another one that isn't merged yet, say so at the top.
- **Keep `FEATURES.md` up to date** in the same PR: a short line for a new
  feature, a changed line when one changes, a removed line when one goes away.

## Suggesting features

- Read `FEATURES.md` first. Don't suggest what's already there; suggest
  improvements to it, or something new. Its last section lists what's planned
  but not built yet.
- Keep in mind who plays: ages 13 and up, and some players read English as a
  second language.

## Style

- Format all of the code with Prettier: `cd tools && npm install` once, then
  `tools/node_modules/.bin/prettier --write "**/*.{js,mjs,css,html,json,yml}"`.
  Do that before the last tests, so that what's tested is what goes in.
  **Don't run Prettier on README.md**: Danny edits it by hand.
- **README updates stay short**: a brief entry saying what a feature does, not
  every detail. Danny trimmed it once because it said far too much.
- New features also get a line in the in-game Help (`js/help.js`) when players
  need to know about them.
- **Text players see** goes in `js/i18n/en-US.js`, never straight in the code or
  `index.html`: `tr('key')` in JS (`countOf()` for "3 stars"), and
  `data-i18n="key"` (or `data-i18n-attr`) in the HTML. Whole sentences, not
  pieces joined together, so they can be translated. Numbers go through `num()`
  (`toLocaleString()` alone writes them the device's way, not the game's
  language's). The puzzle words aren't game text. Theme names are in both
  places: the server reads the English ones from `js/themes.js`.
- **A new or changed text goes in every language**, in the same PR: `es.js`, `fil.js`
  and `vi.js` say at the top which words the game uses for things. In Filipino, `one`
  is for 2, 3 and 5 as well, and Vietnamese has only `other`: a text that says
  something else for exactly one gives them `'=1'`. A new thing in the Gallery is
  named in `gallery/names/` too.
- Comments in plain English, saying why, not just what. Keep them true: fix a
  comment when the code it describes changes.
- **Every function gets a comment**, and so do the longer ones without a name (in
  a `.map()`, say). `node tools/claude/comments.mjs missing` lists the ones a
  branch has left out.

## Things that are easy to miss

- **A new JS file** must be added to the list in `sw.js`, or it won't work
  offline.
- **Don't list scripts in `index.html` with `modulepreload`**: after an update, Safari's engine would go on
  using the old ones in a tab that was open, also when the player reloads it. After a change to how new versions
  reach players (`sw.js`, the end of `js/app.js`), run `tools/claude/updates.py`.
- **The site and its beta are one website to a browser**, so what either saves with `caches` has the beta's folder
  in its name there (`FOLDER` in `sw.js` and `js/offline-dictionary.js`). With the same names, opening the beta deleted
  the game's offline copy.
- **A new pop-up** (an `.overlay` in `index.html`) must be added in two places
  in `js/app.js`: `POPUPS` (for the keyboard, controllers, and Android's Back button) and
  `noPopups()` (cards wait for it).
- **Something new to tap** has to work with a controller too. A `button`, a link and
  anything with `role="button"` do by themselves; anything else goes in `THINGS` in
  `js/controller.js`. `tools/claude/reach.py` checks that the D-pad gets everywhere.
- **After putting other progress in storage** (a reset, an import, a save that
  was loaded), call `startAgain()`, not `location.reload()`: the level on screen
  would be saved into it on the way out.
- **A new theme** gets its Swipe Trails look from a line in `THEMES` in
  `js/trails.js` (the looks are in `FAMILIES` above it). Without one it gets
  the plain sparkles.
- **A background that starts endless animations from script** (its design's
  `after`) must return a function that stops them. They carry on after their
  elements have gone, and slow down every theme shown after it.
- **A script that moves one piece again and again** (a needle, stitch by stitch) cancels
  the last animation before it starts the next. While there are two on a piece, the
  browser leaves the new one to the page, which then does 60 frames a second and keeps
  a phone awake. `tools/claude/busy.py --who` names those.
- **Every step of an animation** (`@keyframes`) has the same `transform` functions
  in the same order, also those that do nothing there (`translateY(0) scale(1.1)`):
  mixing them makes the browser work out all of its layers again and again, which
  costs frames in a win. `tools/claude/keyframes.py` finds those that don't.
- **What glows or twinkles in a scene must be in the window** (a cell, a star, a
  bottle: anything that changes without moving). With one that lies wholly outside
  it, the browser works out all of its layers again in every frame of a swipe or a
  win. `tools/claude/busy.py --unseen` looks for them at seven sizes.
- **What a win's animation hides must be hidden by its own style as well** (`opacity: 0`),
  and nothing of a win may still be on its way after 4 seconds: the animations stop a
  tenth of a second before the win's pieces go, and what they hid flashes up in between.
  `tools/claude/wins.py --end` looks for that.
- **A still part that a win puts its pieces behind** (`into` in a theme's win) needs
  `stays` (`js/bg-kit.js`), a layer of its own. Without it the browser puts it in a new
  layer as the win begins, and on a phone it's gone for a frame. Something that only
  moves in the win needs `will-change` in its own style too, for the same reason.
  `tools/claude/wins.py --start` finds both; it should say "nothing" for every
  theme (but Constellations' lines come and go by themselves).
- **The glow behind the menu's logo and name** is one rule for all themes (`.logo::before` in
  `css/backgrounds.css`). A new theme with a lot going on right there goes in the list below it
  that makes the glow stronger; don't give a theme a patch of its own.
- **Leaning pieces** (`skew`, or turned a little) cost much more to draw than those that only move or
  grow. Measure with `tools/claude/cost.py --swiping`. **An animation never leans further than about 45
  degrees, and never passes through a size far above 1**: the browser makes one picture that's sharp at the
  largest the piece may get, and for 89 degrees it counts on 57 times its size. Bakery's cakes used to turn, in
  slices that did that. They took hundreds of MB, and a phone that runs out (the app may have 195) leaves out other
  parts of the page: the shelves, the awning, the Gallery's buttons. A browser on a computer shows nothing of it.
  `tools/claude/memory.py` does: most themes stay under 130 MB, and none should need more than 190.
- **Soft lights and things that get very large** become small pictures on a phone, by `slim()` (`js/slim.js`),
  which goes over every scene and win. It finds the lights by itself: an element with only a gradient
  (`radial-gradient`, `linear-gradient`) for its background, or with circles in it that fade out to their
  edges. A drawing that grows a lot or fills the window in a win says so: `'--dots': 2` in its `sprite`'s
  variables puts it on a canvas with 2 dots to a px, if it's all plain shapes and gradients. So a flash right
  across the screen costs nothing, and Neon's gates can fly past at 5 times their size. (Before, they had
  `perspective(9999px)` in front of their `scale()`. With that the browser keeps a picture as large as it's
  drawn, but only until something else on the page changes, and in a win something always does. `translateZ()`
  doesn't work: while a win fades in and out, Chromium doesn't move its first piece.)
- **What's drawn outside the window counts too.** An SVG in which something spreads out past the window cuts
  it off there (`overflow: hidden`, as `.bg-rings` has), or its picture is as large as that gets: Neon
  Yellow's rings took 140 MB. And a thing in the Gallery that takes a lot can stand still in the list and move
  once it's opened: `still` in its line in the recipe.
- **What takes turns in a scene** (Pop-Up Book's three lands) is only on the page (`display`)
  while it can be seen: hidden with `opacity`, all of it still costs a phone its layers. Do that with
  a timer. While anything listens for `animationiteration`, the browser wakes the page for every
  animation that begins again. `tools/claude/busy.py --seconds 30` shows it.
- **An element that's only there to move what's in it** is as big as that, not `inset: 0`: each
  one that covers the window is a layer as big as the window (Diner's guests were).
- **A window that's nearly square** (a tablet, 800x800) is where things in a scene run into each other, when
  their places are parts of the window and their sizes parts of its shorter side. Make them smaller there, as
  `snug` does in Airmail's `mailPlan`, and place what belongs on something by where that is.
- **All of a scene is drawn from one row of random numbers** (`r`): a drawing that takes more or fewer of them than
  it did changes everything that's drawn after it.
- **Nobody's face may be behind something else, on a phone either**: a drawing made for a wide window
  gets places (and sizes) of its own for a narrow one, as `slim` does in `js/backgrounds-popup.js`.
- **Something round behind the letter wheel** (Diner's record, Bakery's cake) asks
  `letterSpot(W, H)` in `js/bg-kit.js` where the wheel is.
- **The classes of a background** start with two letters for its file. `ba-` to `bz-` are all taken: new ones are like
  `gv-` (Bamboo), and have to be added to `make-gallery-theme.mjs`, `clashes.py` and `unused.py` (`tools/claude/`).
- **Painting on canvases** for a background goes in `js/painting.js`, which runs
  in a worker (`js/painter.js`) so the game never waits for it: nothing there
  may use the page (`document`, `window`, CSS variables).
- **A new theme** also needs a home for the pets: add it to the list it suits in
  `PETS` in `js/pets.js`. Without one, any pet can turn up there.
- **A new pet**: "Adding a pet" in `TOOLS.md` lists all it needs, and
  `node tools/check-pets.mjs` names what's missing.
- **The pets' drawings** (`js/pet-art.js`) are made by `tools/pet-art.mjs`:
  change that, not the file. How they move is `js/pet-moves.js`; the tricks they
  learn are `js/pet-tricks.js`, what they wear `js/pet-wear.js` and what they ride
  `js/pet-rides.js` (all drawn by hand, in code). Clothes go in the empty places
  the drawings have for them, so they move along by themselves. A pet's part
  must never be seen twice (a paw raised while the same leg still stands).
- **Castle and Treasure** work differently from the other themes: a 3D scene
  (`js/retro-scenes.js`) painted in the worker and played on one small canvas
  (`js/pixel-stage.js`, `js/backgrounds-retro.js`), and a stylesheet that restyles every page
  (`css/themes-retro.css`; its pictures are made by `tools/retro-art.mjs`). Their
  font must stay as its author made it (`css/fonts/retro-chat-LICENSE.txt`).
  A new kind of card or button needs a look there too. In the Gallery, their
  scenes and 3D models are played by `tools/claude/gallery-painted.js`, which
  goes into both of their files.
- **The scenes in pixel art** (Night Walk, Seaside Station, After the Rain, Alleycat, Sky Harbor, After Hours, Silk Yard,
  Sky Whales, Tea Hills and Frosted Window) are played on such a canvas too (`js/backgrounds-night-walk.js`, `-station.js`,
  `-after-rain.js`, `-alley.js`, `-sky-harbor.js`, `-after-hours.js`, `-silk-yard.js`, `-sky-whales.js`, `-tea-hills.js`,
  `-frosted.js`), but they're painted dot by dot (`js/night-walk.js`, `js/station.js`, `js/after-rain.js`, `js/alley.js`,
  `js/sky-harbor.js`, `js/after-hours.js`, `js/silk.js`, `js/sky-whales.js`, `js/tea-hills.js`, `js/frosted.js`, with what
  they share in `js/pixel-paint.js`, water that mirrors in `js/pixel-water.js`, rocks and round bodies
  in `js/pixel-solid.js`, and things that float by themselves in `js/pixel-sprites.js`), with a
  map of how far off each dot is. What moves is put on with its distance, so it goes behind the
  trees and poles by itself. Their code runs 12 times a second (24 in a win):
  `node tools/claude/painted.mjs` says what that costs, and with `--against main` whether a scene
  still looks the same, dot for dot. After the Rain's water and Alleycat's wet stones take their
  colours from the picture above them: draw what's in the sky before that. Alleycat is painted four
  times, once for each set of lights that's on, and `lightOn` adds those up for a moment; its cats
  are made of round parts, in any pose and coat (`js/alley-cats.js`), and sit on things, never on the
  wet stones, as what those mirror is put on last.
  The animals made of round parts since take them from `js/round-parts.js` (a whale, red pandas, cardinals: `js/whale.js`,
  `js/red-panda.js`, `js/cardinals.js`) or `js/pixel-beasts.js` (`js/sky-folk.js`, `js/pool-guests.js`, `js/silk-folk.js`),
  two that were made at the same time: a new animal can use either.
  Their files have no `const [A, B] =` at the top level, as the Gallery's maker can't read those.
  **A painter that gives its pictures one after another (`yield`) can't look at one again**: it has gone to
  the game's thread, and is empty here. After Hours' pool had nothing to mirror, in the game only.
  `painted.mjs` hands them over in the same way, and `gallery.py compare` showed it.
- **Silk Yard's silk** isn't painted once, but worked out again for each picture (`js/silk-cloth.js`): a net of
  points that hangs or flies, with folds over it, and the light behind each of its dots. A shadow falls on it
  because `castOn` takes the sun from there, so somebody who's to be seen on the silk needs an outline that says who
  it is: the elephant's is one from the side (`elephantShade`). Where things are in a wide window goes by parts of its width
  (`across` in `js/silk.js`): a look from nearby, as in the Gallery, has to say what the whole window is (`whole`).
- **Bamboo and Nautilus** are painted in the worker too (`js/bamboo.js` with the brush of `js/ink.js`, `js/nautilus.js`),
  but as smooth pictures, one for each piece that moves by itself. Their designs give `{ html, paint(box) }`: elements with
  empty canvases, and what puts the pictures in (`pictureKeeper` in `js/painter.js`). CSS moves them
  (`css/backgrounds-gems.css`). Nautilus' colours are a map that a canvas is coloured in from, a dozen times a second.
- **Nobody's face may be behind the crossword, the wheel or a button**, at any size of window and in any level. The next
  level's crossword may reach much lower than the one you look at: `tools/claude/room.py` goes over all of them. In a tall
  window there's always room right above the wheel and beside its round top (`roomBeside` in `js/pixel-paint.js` gives
  the numbers), and on a phone on its side at the wheel's shoulders. The top 100 px fade out behind the top bar.
- **A new theme with only a few colours** (like High contrast or Night Red)
  needs its own line in `js/pet-colours.js`, so the pets keep to them.
- **Words in a theme's colours**: write a word in the accent with `--accent-ink`, one
  in the second accent with `--accent-2-ink`, quiet ones on `--surface-2` with
  `--muted-2` and on `--cell-empty` with `--muted-3`, and what's switched off with
  `--off` (`textColours` in `js/themes.js` makes them readable in every theme).
  `--accent` itself is for fills and icons: it's too faint for a word in over twenty
  themes, and too light behind small words in `--accent-text` in some: those stand on
  `--accent-deep`. Never fade words with `opacity`. Words that stand right on a
  background need the veil in `css/backgrounds.css`. `tools/claude/readable.py`
  measures all of this.
- **After adding a theme or a pet**, or merging one, run
  `node tools/claude/counts.mjs --fix`: it corrects the numbers of themes, tokens and
  pets in the docs.
- **New saved progress** (a localStorage key, through `Store` in
  `js/storage.js`) usually belongs in `BACKUP_KEYS` in `js/progress.js`, so
  backups and cloud saves carry it. "Reset everything" keeps only settings,
  the player ID, `themeTokens`, Star Ranks (`starRank`), `pets`, free hints and
  rockets, the note that a new player's starting hints were given
  (`starter`), the events already shown (`eventsSeen`: their gifts are in the
  wallet that's kept), and what was bought in the store apps (see
  `js/app.js`).
- **Database changes**: bump `SCHEMA_VERSION` in `api/leaderboard.php`, add
  tables in `setUp()` and new columns in its `$add` list. The upgrade runs on
  the first request and makes a copy of the database first. The cloud saves
  database (`cloud.sqlite`) has its own tables and version number, in
  `cloudDb()` in `api/cloud-saves.php`.
- **A new link in the game** must not lead to a page with donation links in the Google Play
  version (`Purchases.sells`): Play removes apps for that. GitHub and dannyhand.us have them, so
  the bottom of Options, Help and the privacy policy (`privacy/?store`) leave those out there, and
  the menu's card, which opens atmos.cards, isn't there. `situations.py android` looks for more.
- **The feedback card's choices** ("Not a real word"...) are in three places: `REASONS`
  in `js/feedback.js`, `FEEDBACK_KINDS` in `api/leaderboard.php` (which turns away what it
  doesn't know) and `REASON` in `admin/index.html`. When more is sent with a message,
  the privacy policy has to say so.
- **Anything that must survive an update** (settings made on the moderation
  page, for example) goes in the database: installing a release replaces
  every file from the `-web.zip`.
- **Word lists** (`data/words/`) are generated by `tools/build-wordlist.sh`;
  words to keep out for good go in `tools/dictionary-remove.txt`, and words of
  our own (with their meanings) in `tools/dictionary-add.txt`. After changing
  either, run `python3 tools/update-dictionary.py`. A word that's an answer on a
  level or Daily Puzzle can't be removed.
- **Definitions changed by hand** go in `tools/plain-meanings.txt` (then
  `update-dictionary.py`, as above), not in `data/definitions/`, where a rebuild
  would lose them. After editing that folder all the same, run
  `node tools/definitions-manifest.mjs`: the release fails while the manifest is out
  of date, which the website's Offline dictionary uses to offer an update.
- **A word's definition is also its clue** while it isn't found (`js/clues.js`), so
  one that's shown for an answer must be right for the everyday word, suit players
  of 13, and say something once the word is left out. `node tools/claude/clues.mjs`
  shows clues.
- **The Gallery** (`gallery/`) is a page of its own, opened from the Themes card
  in Themes & Perks. In the apps it's shown in a frame inside the game's page
  (`openGallery` in `js/app.js`), and has no links to download a theme's files:
  Danny wants those on the website only. `tools/claude/apps.py` tries it as the
  apps have it.
- **After adding a screen, or changing how screens are laid out**, look at every
  page (`pictures.py --screens all --against main`), not only the new one: a rule
  for one `.screen` once pushed all the others out of the window.
- **The Gallery has a copy of its own of each theme's art**, in
  `gallery/themes/<id>.js` and `.css`. A change to a background or a win in
  `js/backgrounds-*.js` belongs there too, if the theme is in the Gallery: run
  `node tools/claude/make-gallery-theme.mjs <id>`, which makes both files from the
  game's code and a recipe (`tools/claude/gallery-recipes/<id>.txt`). Change the
  recipe, not the files. Those two files must work by themselves in anyone's
  project: they import nothing, and their class names start with the theme's id.
  `TOOLS.md` says how to add a theme. (An Extra, like Codebreaker, is only in the
  Gallery: its two files there are the only copy, with no recipe.) The cards
  below a theme's art (`gallery/cards/`) are made by a tool in the
  AtmosphericSolitaire repo: never change those by hand either.
- **The icon** is drawn in `icon.svg`, and more plainly in `favicon.svg` for
  browser tabs. After changing one: `python3 tools/make-images.py icons`, and a
  higher number after the `?` on the icons in `manifest.webmanifest` and `sw.js`,
  as browsers give an installed copy a new icon only when its address is new.
- **Pictures of the game in other places** go out of date when a theme in them is
  reworked: Google Play's (`tools/claude/store.py`; Danny uploads them), the link
  preview and the install window's (`tools/make-images.py website`), and the
  README's (`tools/make-screenshots.py`).
- **`how-to-play/`** repeats a few facts from the game (level count, letters
  per level, stars, the Daily Puzzle's rules): update it when they change.
- **The moderation page** (`admin/index.html`) puts some content in as HTML:
  escape anything a player wrote with `esc()`.

## Testing

- Serve the folder (`python3 -m http.server`, then open `/index.html`):
  modules don't load from `file://`. The game works without the server; the
  leaderboard, events and cloud save just stay off.
- With the PHP side: `LETTERSPHERE_DATA=/tmp/somewhere php -S 127.0.0.1:8000 -t <folder holding a lettersphere/ link to the repo>`.
- Check the levels with `node tools/check-levels.mjs` (the release runs it too).
- Check the game's text with `node tools/check-translations.mjs` (the release
  runs it too): every key the code asks for must be in `en-US.js`.
- Check the Gallery's themes with `node tools/check-gallery.mjs` (the release
  runs it too).
- Check the pets with `node tools/check-pets.mjs` (the release runs it too).
- Test in a browser (Playwright works well), on a phone-sized window as well
  as a big one, and check for errors in the console. **`tools/claude/` has scripts
  for this**, made in earlier sessions: pictures of any theme, screen, size and
  language, whether everything fits, unusual situations, a player who taps at
  random, the server with PHP, speed on a slowed-down browser, memory leaks,
  functions without a comment, sketches of a drawing, sheets of pictures to show
  Danny, and more. "Tools for Claude" in `TOOLS.md` lists them, and which to run for
  what. **Save any script that may be useful again**, as an option of the tool that's
  nearest to it or as a new one: in `tools/` if a person is likely to use it, or else
  in `tools/claude/`. Write it up in `TOOLS.md`.
- **Every change to what players see must fit at every size, from 256 px wide**
  (a folded Galaxy Fold is 280px) up to desktop, including phone landscape (e.g.
  740×360): nothing overlapping, nothing cut off or running off the screen, and
  no sideways scrolling. Check it in every language (Spanish and Filipino words run
  longer, Vietnamese has accents on top of accents), and look at screenshots, not
  just measurements.
