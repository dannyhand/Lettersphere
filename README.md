<p align="center">
  <img src="img/icon-512.png" width="128" height="128" alt="Lettersphere App Icon">
</p>

<h1 align="center">Lettersphere</h1>

Crossword game where the words are swiped from a circle of letters.

Plain HTML, CSS, and JavaScript

Try it out at [lettersphere.net](https://lettersphere.net)

Optional for Android: [Add Lettersphere to Obtainium](https://apps.obtainium.imranr.dev/redirect?r=obtainium://app/%7B%22id%22%3A%22us.dannyhand.lettersphere%22%2C%22url%22%3A%22https%3A%2F%2Fgithub.com%2Fdannyhand%2FLettersphere%22%2C%22author%22%3A%22dannyhand%22%2C%22name%22%3A%22Lettersphere%22%7D)

Download for Android: Get the latest apk from [Releases](https://github.com/dannyhand/Lettersphere/releases)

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

New to the code? Start with the comment at the top of `js/app.js`: how the
pieces fit together. Each file opens with what it does.

```
index.html            all screens (menu, play, scores, dictionary, options, name)
css/style.css         flat styling; colors come from CSS variables
css/backgrounds.css   animations for the theme backgrounds
css/backgrounds-extra.css   the same for the 14 unlockable themes
css/themes-special.css      how the newer Special themes draw the squares and wheel
js/
  app.js              screens/routing, menu, scores, dictionary, options
  game.js             a level in play: timer, hints, bonus words, saving progress
  board.js            crossword grid
  wheel.js            the letter circle and swipe handling
  config.js           level/letter schedule, min word length, feature switches
  themes.js           the 66 themes (46 unlocked with theme tokens)
  unlocks.js          theme tokens: earned by completing levels, spent on themes
  backgrounds.js      an animated geometric background for each theme (CSS + SVG)
  backgrounds-extra.js  backgrounds and win effects of the unlockable themes
  backgrounds-more.js   ...and of Watercolor, Porcelain, Seaside, Notebook, Rainy Window, Lavender
  backgrounds-special.js  ...and of the Special themes: Newspaper, Blueprint, Prism, Winter Lights, Night Red
  backgrounds-scenes.js   ...and of Dunes, Autumn, Lighthouse, Citrus, Library, Glowshrooms,
                          Origami, Canyon, Constellations
  backgrounds-wild.js     ...and of Greenhouse, Reef, Campfire
  backgrounds-fair.js     ...and of Fairground, Clockwork, Fireworks
  backgrounds-earth.js    ...and of Picnic, Volcano, Crystal Cave
  bg-kit.js           shared helpers for both background files
  levels.js           loads data/levels/
  motion.js           reduced motion (Options switch or the device setting)
  dictionary.js       loads data/words/
  scores.js           local scores per level
  storage.js          localStorage wrapper
  audio.js            sound effects (off — structure only)
  definitions.js      word definitions (tap a solved square)
  daily.js            puzzle of the day + daily streaks
  leaderboard.js      online leaderboard (api/leaderboard.php)
  cloud.js            cloud save (api/cloud.php)
  native.js           Android and desktop app glue, haptics, sharing; no-op in a browser
  name-filter.js      blocks hateful/obscene player names (list in name-filter-data.js)
  updates.js          "Check for updates" in Options (newest GitHub release, or
                      Google Play in its build; the apps also check when they start)
  i18n.js             the game's text by key: tr('menu.play'), and data-i18n in index.html
  i18n/en-US.js       every word the game shows players (American English)
data/
  levels/index.json   list of level packs
  levels/pack-001.json levels 1–50, one level per line
  words/words-NN.txt  every accepted word, one file per length (3–12)
  definitions/        Wiktionary definitions, one file per first two letters (CC BY-SA)
  daily/daily.json    366 Daily Puzzle puzzles (10 letters)
audio/                future: .wav sound effects
tools/                word list, level and other build tools (not served; see TOOLS.md)
```

## Levels

Letters in the circle by level (set in `js/config.js` → `LETTER_SCHEDULE`):

| Levels   | Letters (share of levels)                          |
| -------- | -------------------------------------------------- |
| 1–4      | 4                                                  |
| 5–14     | 5                                                  |
| 15–50    | 5 (30%), 6 (70%)                                   |
| 51–100   | 5 (30%), 6 (40%), 7 (30%)                          |
| 101–160  | 5 (20%), 6 (25%), 7 (35%), 8 (20%)                 |
| 161–230  | 5 (10%), 6 (15%), 7 (25%), 8 (30%), 9 (20%)        |
| 231–310  | 5 (5%), 6 (10%), 7 (15%), 8 (25%), 9 (25%), 10 (20%) |
| 311–400  | 6 (5%), 7 (10%), 8 (15%), 9 (25%), 10 (25%), 11 (20%) |
| 401–2000 | 7 (5%), 8 (10%), 9 (15%), 10 (25%), 11 (25%), 12 (20%) |

Each block of 20 levels has exactly that mix, in a shuffled order fixed by the
level number. All 2,000 are built (`pack-001.json` … `pack-040.json`, 50 each).
No two levels share the same letters or the same word list.

**Challenge levels:** about 1 in 20 levels from 15 on (never in the first 6 of
a range, never two in a row) has 1–2 more letters than it would, e.g. a
7-letter puzzle where a 5 was due. They're marked with a small diamond once
unlocked. Which levels they are is decided by `challengeBump()` in
`js/config.js` from the level number alone.

**Changing the mix:** edit `LETTER_SCHEDULE` (or `CHALLENGE`), then
`node tools/generate-levels.mjs --remix`: it rebuilds only the levels whose
letter count changed. Scores and stars already earned on a level are kept.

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

### Overused words and look-alike levels

(`TOOLS.md` is the full manual for every tool.)

- `node tools/answer-words.mjs`: the answers used in the most levels.
- `node tools/similar-levels.mjs`: levels that share most of their answers, or
  whose letters differ by one.
- `node tools/generate-levels.mjs --reroll --max-uses 30` rebuilds just enough
  levels that no answer is in more than 30; `--reroll --levels 22,33` rebuilds
  those. Add `--dry-run` to see the changes first, `--from`/`--to` to only touch
  some levels. `--max-uses` also works when adding a pack.

## Stars, hints and bonus points

- Each level is worth up to **12 stars**. Finishing time sets the starting stars
  (`STARS.TIME_TIERS` in `js/config.js`: for a 4-letter, 4-word level, under
  0:20 = 12 stars, under 0:27 = 11 … under 2:40 = 2, slower = 1). Times scale up
  with the level's own word count and letter count, so a challenge level gets
  the times of the tier it really belongs to. Bigger puzzles get extra time on
  top (`STARS.LETTER_TIME`): 5–6 letters ×1.3, and 7–12 letters
  set so a typical puzzle's 12 stars is under 2:20 (7 letters), 3:55 (8), 4:35
  (9), 6:10 (10), 7:15 (11) and 8:00 (12). Daily Puzzles use their own
  `STARS.DAILY_TIME`, set to match 10 letters: 6:10 for 12 stars on a typical
  day. The other star times scale with it.
  Each hint then takes 1 star off. Scores show the
  tiers for every level.
- The **timer** waits until the first word is played (swiped or typed, 2+
  letters, even if it isn't a word) or a hint is used, so looking at a new
  puzzle is free. It pauses when you leave the level or switch apps.
- **Light-bulb words**: from level 15, and in every Daily Puzzle, one word has
  a bulb on its first square, and puzzles with 9+ words have
  a second one on a different word. Finding one gives a free hint, once per
  bulb per level. If hints fill it in instead, there's no reward. Replays of a
  level that's already been won show no bulbs (its words were all found before).
- **Rockets**: the button under the hint button launches one, showing the
  first letter of half the level's words (words still missing it, chosen at
  random), or of every word with the Mega Rockets perk. A rocket counts as a hint:
  1 star off, and a hint on the leaderboard.
  Some levels have a rocket on a square of one long word, on the same square
  for every player (from the level key, so Daily Puzzles too), never on a
  light-bulb square. Finding that word (not by hints) wins the rocket:

  | Word length | Wheel letters | Levels with one |
  | ----------- | ------------- | --------------- |
  | 6           | 6             | 25%             |
  | 7           | 7             | 33%             |
  | 8           | 8             | 33%             |
  | 9           | 9             | 33%             |
  | 10          | 10 or more    | 33%             |
  | 11          | 11–12         | 40%             |
  | 12          | 12            | 50%             |

  Each row is its own roll, so a big level can have more than one. On a first
  play a rocket is won once, as soon as its word is found. On a replay the
  rockets still show, and are won when the level is beaten again, but each has
  a 75% chance of being a dud (`CONFIG.ROCKET_DUD_CHANCE`): no rocket, and the
  win card offers to repair it for 5 free hints (`CONFIG.ROCKET_REPAIR_PRICE`;
  shown but not pressable without enough, and only while the card is open).
  Repairs, like buying, don't count as free hints used; duds still count as
  rockets found. With no
  rockets, the button offers to trade 10 free hints for one
  (`CONFIG.ROCKETS`, `CONFIG.ROCKET_PRICE`).

  The first rocket on a level shows half the words' first letters; once one
  has been used there, the next shows all the first letters still hidden. Only
  words whose first letter isn't showing yet (by a hint, a rocket or a crossing
  word) are picked. A Mega Rocket is the last rocket a level takes (even with
  the perk switched off afterwards), and no rocket can be used once every first
  letter shows (the button dims, and buying is refused). What rockets showed
  is kept per level for good (`rocketLetters`, in backups and cloud saves), so
  Restart, a replay (from Level Select too) or a Daily Puzzle played again
  brings the letters back. Each later attempt counts each rocket as a hint
  again (a star), unless the player trades 5 free hints per rocket when it
  starts (`CONFIG.ROCKET_CARRY_PRICE`; then it's a free hint, no star); with
  too few free hints it just says the star is taken. The timer still waits for
  the first word.

- **Daily Puzzle calendar**: tap the "Daily puzzle" title or the calendar
  button under Restart to play any day from January 1st this year up to today
  (the arrows step a day at a time). Tap the title again to go back to today.
  Only today's puzzle, played on the day, counts toward the streak.
- Every **new** bonus word on a level is 1 point, or **¼ point** if it has only
  3 letters (four make a point; it still counts as one bonus word in the stats).
  On a replay of a puzzle already won, longer words are **½ point** (so farming
  old levels doesn't pay), and replays don't pay twice for the same word. A
  free hint costs no stars and takes **10 points** until the player reaches
  level 15, then **25**, on any level, so moving between levels never turns
  saved points into free hints at once. Daily Puzzles always take **25**. `bonusPoints()` and
  `pointsPerFreeHint()` in `js/config.js`. Saved free hints are used before
  paid ones.

## Daily Puzzle

366 puzzles in `data/daily/daily.json`, all 10 letters with 5+ letter answers
(3- and 4-letter words are locked). Day N of the year plays puzzle N, so
everyone gets the same one; #366 only comes up on 31 December of a leap year.
The 10-letter word is a familiar one and the other answers are common words.
Finishing it on consecutive days builds a streak (menu, win card, Stats).
Rebuild with `node tools/generate-levels.mjs --daily`.

## Locked word lengths

A puzzle's shortest crossword answer is its minimum: if a puzzle has no
3-letter answers, 3-letter words don't count (not even as bonus words) and a
lock bubble with a **3** shows in the stats row; no 4-letter answers adds a
**4**, and so on.

## Definitions

Tap any solved square to see its word's meaning (both words if two cross
there); the word glows until a couple of seconds after the popup closes. Bonus
words in the bonus list and Dictionary entries have definitions too. Built from
Wiktionary by `python3 tools/build-definitions.py` (up to two short senses per
word). The definitions are **CC BY-SA 4.0** — see `data/definitions/LICENSE.md`.

## Keyboard

With a keyboard (laptop, Chromebook, tablet or phone with a keyboard, web and
Android app): type letters to pick them off the wheel, **Enter** submits,
**Backspace** deletes, **Esc** clears, **Space** shuffles. On the win card
**Enter** goes to the next level; **Esc** closes pop-ups. **?** opens Help (on the
menu or a level).

## Player names

Hateful, racist, discriminatory and obscene names are refused (`js/name-filter.js`).
Names are normalised first (leetspeak like `4`→`a`, accents, repeated letters).
The word list is the List of Dirty, Naughty, Obscene and Otherwise Bad Words
(English + Spanish, CC BY 4.0) — rebuild with `node tools/build-name-filter.mjs`;
add or exempt words in `tools/name-blocklist-extra.txt` / `tools/name-allowlist.txt`.
The extra list also has the words removed from the dictionary; one written
`=word` is only blocked as a whole word (for words hidden in real names, like
"Pakistan").
Real names that a listed word hides inside or that only match once repeated letters
are squeezed ("Bob" /
"boob") are allowed as written: `tools/name-allowed-names.txt`, built into
`js/name-filter-data.js` (`ALLOWED_NAMES`). Names that are themselves an obvious
expletive or slur stay blocked. Checked against the 31,000 most common first
names and 11,000 most common surnames of 105 countries (the `names-dataset`
Python package). The leaderboard server runs the same check. A new name shows on
the leaderboards as soon as it's saved (when online).

## Other pages

- **Help** (`js/help.js`): one page explaining the game. Opened with the **?**
  in the main
  menu's top-right corner (top-left in short landscape) or on the play screen.
  Prices, odds and thresholds are read from `CONFIG`.
  Until a player opens it for the first time, every **?** glows with a slow
  pulse; `settings.helpSeen` then stops it
  for good (kept in backups and cloud saves, and through Reset).
- **Themes & Perks**: the theme
  picker and the Special Tokens card.
- **Menu pills** under the title: total stars (opens Scores at the top with the
  Stars leaderboard open) and special
  tokens as left/earned (opens Themes & Perks).
- **Themes**: 66 themes — 18 light, 18 semi-dark, 18 dark and 12 special —
  in `js/themes.js`. 46 of them (marked `premium`) are unlocked with **theme
  tokens**. All are original designs. Each has its own background and win
  effect (`js/backgrounds-extra.js`, `js/backgrounds-more.js`,
  `js/backgrounds-special.js`, `js/backgrounds-scenes.js`,
  `js/backgrounds-wild.js`, `js/backgrounds-fair.js`,
  `js/backgrounds-earth.js`).
  The Special themes also change how the squares and wheel are drawn
  (`css/themes-special.css`). Free: High contrast, Monochrome, **Color-safe**
  (blue and orange, with patterns, for colour-blind players), **Night Red**
  (dim red on black) and Neon. Token: three more Neons, **Newspaper** (a
  printed crossword), **Blueprint**, **Prism** (each word its own colour) and
  **Winter Lights**.
  New players start on Midnight
  
- **Tokens** (`js/unlocks.js`): one for completing
  3, 5, 10, 15, 20, 30, 40, 50, 60, 70, 80, 90, 100, 120, 140, 170, 200,
  230, 260, 290, 300, 330, 360, 390, 400, 430, 460, 490,
  500, 530, 560, 590, 600, 630, 660, 690, 700, 730, 760, 790, 800, 830,
  860, 890, 900, 930, 960, 990, 1000,
  1030, 1060, 1090, 1100, 1130, 1160, 1190, 1200, 1230, 1260, 1290, 1300,
  1330, 1360, 1390, 1400, 1430, 1460, 1490, 1500, and on the same way
  (every 30, and each hundred) to 2000
  levels (`CONFIG.TOKEN_LEVELS`); 89 in all

  Themes & Perks has a **Special Tokens**
  card (held, levels for the next one, used). Each unlockable theme costs 1 token;
  locked themes show a golden token and can be tried out before unlocking. **Refund all
  tokens** (on the card, once something's bought) locks everything again and
  gives the tokens back. Tokens and what they bought are kept through a reset
  and are part of backups.
  
- **Perks** (`PERKS` in `js/unlocks.js`, on the Special Tokens card with a lock
  and their cost until bought, then an on/off switch):
  - **Theme Shuffle** (free for everyone, on until turned off): a different
    token theme every two levels (Midnight for levels 1-2, then 3-4, 5-6...),
    locked or not, and a different one each day for Daily Puzzles; every player
    gets the same theme on the same level. Under it, Light, Semi-dark, Dark,
    Neon and Special choose the pool (all at first). `js/shuffle.js`. Players who bought it got their 2 tokens back.
  - **Double Free Hints** (3): every free hint earned (from bonus points or a
    light-bulb word) counts twice.
  - **Streak Shield** (2): one missed day doesn't end the Daily Puzzle streak;
    at most one covered day in any 7 (`Daily.streak` in `js/daily.js`).
  - **Lucky Bulbs** (3): half of all levels (the same half every time, any
    size) get an extra light-bulb word.
  - **Mega Rockets** (2): a rocket shows the first letter of every word still
    missing it, not half of them (still one hint, one star).
  - **Bonus Word Finder** (1): the bonus words list says how many bonus words
    the level still hides.
  - **Golden Letters** (1): gold letters on the wheel.
  - **Neon Everywhere** (2): the Neon themes' glow (filled cells, picked
    letters, the wheel and its lines, titles, the Play and hint buttons) on
    any theme, in that theme's own colours (`body.neon-everywhere`).

  46 themes + 14 for the perks = 60 tokens, so earning all of them leaves spares for now.

- **Store apps**: a Shop card sells Unlock everything ($1.99, every theme and
  perk, `Unlocks.packOwned()`) and two hint packs ($0.99 and $1.99). Store
  builds only (`js/purchases.js`); setup in `docs/in-app-purchases.md`.
- **Debug mode**: type `CONFIG.DEBUG_CODE` (`8675309`) into the Player ID box in
  Options for 1000 test tokens; type it again to turn it off (whatever was
  unlocked in debug mode locks again).
- **Backgrounds**: every theme except High contrast and Monochrome has its own
  slowly moving geometric background, drawn from CSS shapes
  and inline SVG in `js/backgrounds.js` — no image files. Colors come from the
  theme, only movement and fading are animated (cheap for phones), and a soft
  veil keeps it quiet behind the crossword and the top bar. It's always on;
  Options → Reduce motion (or the device's reduced-motion setting) holds it still.
  Solving a puzzle sets off a 4-second celebration in the background that eases
  in and out. Reduce motion turns these off.
- **Share**: on the win card and Scores page — "Lettersphere #212 · ★11 · 1:43"
  (daily: "Lettersphere Daily 12/12 · ★10 · 3:02 · 🔥4"), via the share sheet
  or copied to the clipboard.
- **Big letters** (Options, off by default): larger letters on the wheel
  (a little less on 9–12-letter wheels, so they never touch), in the
  crossword squares and in the word being spelled; checked down to 320×568.
- **Daily Puzzle reminder** (Options, Android app only, off by default): a
  notification at a chosen time (6:00 pm unless changed), asking Android for
  permission when switched on. Planned two weeks ahead and again whenever the
  app opens or a Daily Puzzle is finished, skipping days already done (so a
  player who stops playing stops being reminded). Tapping it opens today's
  puzzle. `js/reminder.js`, using `@capacitor/local-notifications` (installed,
  with its status-bar icon and the Android 13 notification permission, by
  `.github/workflows/release.yml`).
- **Nudges** (Options, on by default): after a while without a word landing
  on the board (`CONFIG.NUDGE`: 20 s on 4 letters up to 90 s on 12; hints and
  rockets restart it), the wheel draws the first letters of an unfound word
  (up to 4, never the whole word) as a see-through line, again every 5 s
  until a word lands on the board. Hidden while the wheel is in use. Free.
- **Left-handed layout** (Options): hint button on the left of the wheel,
  shuffle and bonus words on the right; in landscape the wheel goes left of the
  crossword.
- **Vibration**: short haptics when picking letters, finding words and winning
  (Options → Vibration; Android app and Android browsers).
- **Play**: Prev/Next arrows beside the level number (Next unlocks once the level
  is beaten), and Restart (top right) for a fresh timer. Changing level after
  finding a word asks first; progress on the old level is kept.
- **Win card**: Next level, Retry (play it again with a fresh timer), View
  (close the card to look at the solved crossword and tap words for their
  meanings; a "Next level" bubble points at the › arrow), Share and Main menu.
- **Level Select**: every level grouped by letter count, with best stars. Levels past
  the current one are locked.
- **Stats**: totals across all play.
- **Achievements** (a card on Stats): 26 milestones, just for show. Earned ones show
  in the theme's colour with the date,
  the rest a progress bar. New ones are announced on the win card; ones already
  deserved (the first run with achievements) are given quietly. Most are worked
  out from scores, daily puzzles and stats; three (every bonus word, 12 stars on
  8+ letters, a 12-letter level) are noted as they happen. `js/achievements.js`;
  saved as `achievements` (in backups and cloud saves).
- **Global Stats** (the card at the top of Stats): everyone's play, with a
  Today / This week / This month / All time switcher (UTC; weeks from Monday).
  Below it, **Theme Stats** with its own switcher: every theme's share of
  the period's scores, with bars in its colour, counting only themes players
  picked; games with Theme Shuffle on have their own row (`theme_days`, from
  v15); switching slides the themes to
  their new places and grows or shrinks the bars. From the server's `plays`
  table (every score sent; `action: 'global'` in `api/leaderboard.php`, worked
  out at most once a minute, by one request at a time while the others get the
  last numbers). Counts that add up (scores, levels beaten, hints, tokens,
  themes) come from running totals per day (`play_days`), and the counts of
  different players from small indexes, so it stays quick however many scores
  there are (about 2 seconds with 3 million).
- **Options → Backup**: export everything (level, scores, stars, stats, found
  words, settings) to a `.json` file, share it, and import it on another device.
- **Player ID**: a 10-digit number made at random once per device, shown at the
  very bottom of Options. Players can type in another 10-digit ID (e.g. the one
  from their phone) to use the same ID on the website, the Android app and other
  devices. It stays the same through name changes and Reset. Backups and cloud
  saves carry it, and importing one brings its ID with it.
- **Options → Unlock all levels**: opens every level in Level Select (and the ›
  arrow) without touching stars or progress; Play still continues from the
  first unbeaten level. The same button locks them again.
- **/solutions/**: every level unlocked and shown solved. Not linked from the game.
  Its **Answer words** page ranks words by how many puzzles they're an answer
  in, with the share of puzzles, to find overused ones. The same list in the
  terminal: `node tools/answer-words.mjs --help`.

## Dictionary

`data/words/` holds about 460,000 words from English Wiktionary (via the
[wiktextract](https://github.com/tatuylonen/wiktextract) extract on
[kaikki.org](https://kaikki.org/)):

- single lowercase words only (no spaces, hyphens, apostrophes or capitals), 3–12 letters
- **kept:** words Wiktionary tags _archaic_ or _dated_ (thou, hath, forsooth, methinks)
- **dropped:** words whose only senses are _obsolete_ (most Middle English/Chaucer-era forms),
  abbreviations/initialisms, misspellings, offensive-only words, proper nouns, prefixes and suffixes
- **dropped:** sex and sexuality — any word whose meanings are mostly sexual
  plus its forms, about 5,000
  words, listed in `tools/sexual-words.txt`. Words that also have ordinary
  meanings stay but their sexual meanings are left out of
  the definitions. Rules: `tools/sexual_filter.py`; exceptions:
  `tools/sexual-keep.txt`.
- **dropped:** research-paper and specialist vocabulary — words whose every
  meaning is chemistry, pharmacology/drug names, medicine, anatomy, taxonomy,
  mineralogy and similar — and obscure
  regional/cultural terms, about 125,000 words, listed in
  `tools/technical-words.txt`. Familiar words are never dropped (anything in
  SCOWL sizes 10–60, e.g. aspirin, virus, karma, kimono), nor words built from
  familiar parts (rock+slide, re+operation). A word whose only meaning is a bare
  synonym follows that synonym.
  Rules: `tools/technical_filter.py`.
- **dropped:** names of letters, vowel marks and numerals from other writing
  systems, and numbers from other counting systems. Same file and rules as
  above; familiar ones (alpha, beta, delta, sigma) stay.
- **dropped:** rare/one-off words, dialect spellings and regional slang,
  nonstandard forms, and archaic
  "-est/-eth" verb forms — except core archaic words like
  thou, hath, doth, art — about 23,000 words (`tools/usage-words.txt`).
  Rules: `tools/usage_filter.py`.
- **bonus-only:** slang/joke words and trade jargon still
  count as bonus words but are never crossword answers (`tools/bonus-only.txt`;
  `check-levels.mjs` enforces it).
- **proper words:** countries, their adjectives, Native American nations and
  other peoples (`tools/proper-words.txt`, kept by hand): bonus words only,
  with meanings from the capitalized Wiktionary page ("Afghanistan").

Rebuild with `tools/build-wordlist.sh`. Force words in or out with
`tools/dictionary-add.txt` / `tools/dictionary-remove.txt`.

On the website, **Options → Offline dictionary** saves every definition on the
device (about 29 MB, in a cache kept across releases) so they work offline;
`data/definitions/manifest.json` (`tools/definitions-manifest.mjs`) tells it
when there's a newer one. The apps have them built in.

Gameplay only downloads the word lengths the level needs (about 75 KB gzipped
for a 6-letter level). The Dictionary page loads the full list on first open.

## Features waiting to be switched on

All in `js/config.js` → `FEATURES`:

- `audio` — drop `.wav` files in `audio/` (see `audio/README.md`)

(`definitions`, `dailyPuzzle` and `onlineLeaderboard` are on.)

## Online leaderboard

On the **Scores** page, opening a level shows its online **Top 25** (each
player has one score per level; a complete tie goes to the score sent first) and
**Your score** (with your rank, even outside the top 25). Offline, or if the server can't be reached, it shows this device's
best instead.

- **Today / This week / All time** at the top of the Scores page picks the
  leaderboards for both the Stars card and the levels: Today starts at 00:00
  UTC, This week on Monday at 00:00 UTC. A period's Stars count the best score
  of each numbered level from that period; its level boards show each player's
  best score from it. The server keeps these in `period_scores` /
  `period_stars` and deletes them once the period is over. Offline, the cards
  show this device's scores from the period.
- The Scores page lists **every level** (1 to 2000), beaten or not, so any
  level's leaderboard can be checked; **↑** at the top right scrolls back to
  the top. The **calendar** button next to it opens **Daily Scores**: one
  year per page, picked with the ‹ › arrows at the top (from 2026 up to next
  year; next year's page is empty until January 1st). This year's page lists
  January 1st up to today and opens at today; earlier years list every day.
  Each day has its leaderboard and a Play/Replay button while it can still be
  played. The list button there goes back to the level scores, as does
  Android's back button; ‹ Menu goes to the main menu.
- The **Stars** card at the top of the Scores page ranks players by total
  stars on the numbered levels (Daily Puzzles don't count), with each player's
  highest level beside it: 25 at a time, **Show more** for the next 25, down to
  500th place, and your own place always shown. Each win also sends the game's
  star total, so levels beaten before the leaderboard existed count too. The
  server keeps a player's highest total, so a second device with less progress
  doesn't lower it.
- A finished level is sent straight away. **Offline**, it waits on the device
  and is sent once the game is back online, counting for the day and week it
  was played.
- Scores belong to the **player ID** (Options), so players with the same name
  stay apart; the **name** is what's shown, and renaming updates all of a
  player's rows. Names get the same 12-character limit and word filter as in
  the game (checked again on the server).
- **IDs stay private:** the server stores only a keyed hash (HMAC-SHA256) of
  each ID and never sends IDs back; a player's own rows come marked `"me": true`.
  So looking at the page source or network traffic shows names only.
- Server checks: valid ID and level, 0–12 stars, no Daily Puzzles from the
  future, at most 120 submits per IP address per 10 minutes, and a **cheat
  check** (the game is open source, so a score could be sent by hand). The
  server reads the level's answers from `data/` and turns away a score that's:
  - **too fast**: quicker than typing every answer at 120 words a minute
    (100 ms a letter + 150 ms a word) with no thinking time at all;
  - **too many stars** for its time, by the game's own star times (read from
    `js/config.js`, with 20% slack for an app a version behind; skipped if
    they can't be read);
  - for a **level that doesn't exist**, or with star totals that don't add up.

  Turned-away scores stay on the player's device and are noted in the
  `rejected` table for 30 days. To look at them on the server:

  ```bash
  sudo sqlite3 /var/lib/lettersphere/leaderboard.sqlite \
    "SELECT datetime(t,'unixepoch'), level, name, stars, time_ms, reason FROM rejected ORDER BY t DESC LIMIT 20"
  ```

  (`sudo apt install sqlite3` if it isn't there.)

- Each score also keeps the player's **color theme** as a two-digit code
  (`THEME_CODES` in `js/themes.js`), stored but never shown.
- **Hints** on the leaderboard include free ones: they count when ranking
  (right after stars, before time) but, as in the game, only paid hints cost stars.
- **One score per player per level.** It's added when the level is first beaten
  and replaced only by a better result. Ranking: most stars, then fewest hints
  (free hints count too), then fastest time.

It's one PHP file, `api/leaderboard.php`, and an SQLite database. Indexes in
ranking order keep it fast at any size: tested with 20,000 players and 7.7
million scores, a Top 25, a Stars page and a save each take a few milliseconds,
and saves arriving at the same moment wait their turn rather than fail. Table
changes in updates are applied automatically on the next request (scores are
kept); on a very large database that one request takes a few seconds. Both websites
call their own copy (`api/leaderboard.php` next to `index.html`, so no address
is needed in the code) and both copies use the same database, so there's one
shared leaderboard. The Android app calls `CONFIG.LEADERBOARD_APP_URL`
(`https://lettersphere.net/api/leaderboard.php`).

## Cloud save

Options → **Cloud save** keeps a copy of the player's progress online (the same
data as a backup file: level, scores, stars, stats, tokens and themes,
settings), on by default.

- **Automatic:** saved about 15 seconds after anything changes (at most every
  2 minutes while playing) and when the game goes to the background, once the
  player has finished a level or a Daily Puzzle. Offline, it waits until the
  game is back online.
- **Moving devices:** Options shows a private **cloud code** like
  `7K2Q-X9MB-RT4H`, hidden until tapped like the player ID (so it never shows
  on a stream by accident; Copy works without showing it). Typing it under "Load a save from another
  device" on another phone, browser or the app shows whose save it is (name,
  level, stars, when and where it was saved) and, after a yes, replaces that
  device's progress with it, **player ID included**, so the leaderboard carries
  on as the same player. Both devices then keep saving to the same code.
- **An older device can't overwrite newer progress:** if the online copy has
  more levels + Daily Puzzles done than the device saving (say an old phone
  opened after moving to a new one), it isn't replaced; Options says "Another
  device has more progress online" and offers **Load online save** or **Keep
  this device's**.
- **Off** asks first, deletes the online copy and stops saving. Turning it back
  on makes a new code.
- **In the Android app:** progress is also saved through Google Play Games, so
  a new phone on the same Google account offers to load it without a code.
  Setup, and Game Center for a future iOS app: `docs/game-saves.md`.
- **Private:** the code is 12 random characters (60 bits). The server stores
  only a keyed hash of it, so a copy of the database can't be used to find or
  load anyone's save; loading is limited to 20 tries per address per 10
  minutes, so codes can't be guessed. Saves are gzip-compressed (a player with
  all 2,000 levels done sends about 110 KB; the limit is 2 MB).

It's `api/cloud.php` with its own database, `cloud.sqlite`, in the same folder
as the leaderboard's (sharing its `secret`). The Android app calls
`CONFIG.CLOUD_APP_URL` (`https://lettersphere.net/api/cloud.php`).
`CONFIG.FEATURES.cloudSave` switches it off entirely.

## Privacy

The privacy policy is `privacy/index.html` (lettersphere.net/privacy/, shown in
the player's theme), linked from the bottom of Options; the Android app opens
the website's copy (`CONFIG.PRIVACY_URL`). Contact: Lettersphere@moist.biz.
**Keep it in step with the code**: update it (and its date) when what's sent
online changes. It says that cloud saves not updated for 2 years are deleted
(`KEEP_DAYS` in `api/cloud.php`), rejected scores are kept 30 days (5,000 at most), hashed IP
addresses 10 minutes (a day for counting new cloud saves), and Apache's logs "a short time" (Debian's default
`/etc/logrotate.d/apache2` keeps 14 days).

Answers for Google Play's **Data safety** form:

- Collects data: **yes**. Shares data with third parties: **no**. Encrypted in
  transit: **yes** (HTTPS). Users can ask for deletion: **yes** (email, and
  turning off cloud save deletes it).
- **Personal info → Name**: collected, not shared, optional (the player name;
  "Player" otherwise). Purpose: app functionality (the leaderboard).
- **Personal info → User IDs**: collected, not shared, required (the random
  player ID, stored hashed on the leaderboard; inside cloud saves). Purpose:
  app functionality.
- **App activity → Other actions** (gameplay: scores, times, progress):
  collected, not shared. Purpose: app functionality (leaderboard, cloud save).
- **Financial info → Purchase history**: not collected by the game (Google
  Play handles purchases; the game keeps what was bought on the device and in
  cloud saves, as app functionality).
- **Google Play Games saves**: the game sends nothing to its own server for
  these; the copy is kept by Google. Check the form against what Google lists
  for the Play Games SDK (`docs/game-saves.md`).
- Nothing else: no location, contacts, device or advertising IDs, analytics or
  crash reports. (IP addresses are only used, hashed, to limit request floods.)

## Server setup: leaderboard and cloud save (Debian + Apache, once)

```bash
# 1. PHP with SQLite for Apache (skip what's already there: php -v, apache2ctl -M | grep php)
sudo apt install php libapache2-mod-php php-sqlite3
sudo systemctl restart apache2

# 2. A folder outside the websites for the database and the hashing key,
#    writable by Apache. Both sites share it.
sudo mkdir -p /var/lib/lettersphere
sudo chown www-data:www-data /var/lib/lettersphere
sudo chmod 750 /var/lib/lettersphere
```

3. Deploy the game as usual to both sites (the web zip includes `api/`), e.g.
   `/var/www/html/lettersphere/` and the lettersphere.net folder (run
   `tools/set-site-url.sh` there as before).
4. Check each site (the leaderboard should answer `{"top":[],...}` and the
   cloud save `{"error":"No save with that code."}`):

   ```bash
   curl -X POST https://lettersphere.net/api/leaderboard.php \
        -d '{"action":"top","id":"1234567890","level":"1"}'
   curl -X POST https://lettersphere.net/api/leaderboard.php \
        -d '{"action":"top","id":"1234567890","level":"1"}'
   curl -X POST https://lettersphere.net/api/cloud.php \
        -d '{"action":"get","code":"000000000000"}'
   ```

The first request creates `/var/lib/lettersphere/leaderboard.sqlite` and
`/var/lib/lettersphere/secret` (the hashing key); the first cloud save creates
`cloud.sqlite`. **Back up all three together**:
without `secret`, existing scores can't be matched to their players any more.
To keep the data elsewhere, add `SetEnv LETTERSPHERE_DATA /path` to both
vhosts. `api/.htaccess` only lets `leaderboard.php`, `cloud.php` and `admin.php` be served from that folder
(it needs `AllowOverride All` or at least `AuthConfig Options` for the folder;
the script works without it too). If PHP errors show up, they're in Apache's
error log (`/var/log/apache2/error.log`), prefixed `Lettersphere leaderboard:` or `Lettersphere cloud:`.

## Moderation page (server)

`admin/` (e.g. lettersphere.net/admin/) is a password-protected page for
looking after the leaderboard. It isn't linked from the game, isn't in the
Android app or the service worker's files, and asks search engines not to list
it. Its server side is `api/admin.php`, using the leaderboard's database.

- **Players:** most recently active first, or search by name (part of one) or
  by the **10-digit player ID** a player reads out from Options (the server
  hashes it the same way to find them). Each shows stars, levels, scores,
  rejected scores and when they were last active; tap one for their scores,
  recent plays, rejected scores and what's been done to them.
- **Rename to Player:** if they send that name again (any case, spaces,
  accents or look-alike characters like `B0b`) it stays "Player"; a different,
  allowed name is fine. Every name taken away is remembered, not just the last.
- **Hide from boards:** off every board and count (Top 25, Stars, Today, This
  week); they still see their own scores, ranked among everyone else. Undo
  with **Show on boards**. Global Stats still counts them.
- **Delete scores:** their board scores and star totals (they come back if
  they keep playing; hide them too to keep them off). **Delete player:**
  everything the leaderboard keeps about them, for a deletion request; the log
  keeps that it happened but not who.
- **Rejected:** the cheat check's turned-away scores (30 days), tap one to see
  that player. **Log:** every sign-in and action, with the name at the time.
- **Words:** take words out of the game's word list or add new ones (typed
  in, or imported from a comma-separated text file, which adds to the list;
  Export saves one). Kept in the database (`word_changes`), so a new release
  doesn't undo them; the game fetches them and keeps a copy for offline play.
  A word on both lists stays out. Puzzle answers can't be removed. Added
  words get their definition from Wiktionary (the capitalized page if the
  lowercase one has none, e.g. Norse), or one typed in: the server looks in
  its own copy first (below), then on Wiktionary's website.

**Setup, once, after deploying:** set the password (12 characters or more;
running it again changes it and signs everyone out):

```bash
sudo -u www-data php /var/www/html/lettersphere/api/admin.php set-password
```

It's kept hashed in `/var/lib/lettersphere/admin-password` (so it's in the
backups). Both sites have the page; a sign-in on one doesn't carry to the other.
A sign-in lasts until the browser closes (12 hours at most). Five wrong
passwords from one address, or 20 from anywhere, in 15 minutes lock sign-in
for the rest of those 15 minutes. Only the page on the same site can call
`api/admin.php`.

**Definitions for added words (optional, recommended):** the server's own copy
of the same kaikki.org Wiktionary data the game's definitions come from, built
on the server (it streams the ~2.5 GB download; little memory, a few hundred MB
of disk while it works). Run it again now and then for new words. Without it,
words are looked up on Wiktionary's website only.

```bash
mkdir -p ~/lettersphere-defs && cd ~/lettersphere-defs
for f in build-server-definitions.py definition_rules.py sexual_filter.py; do
  curl -fsSLO "https://raw.githubusercontent.com/dannyhand/Lettersphere/main/tools/$f"
done
python3 build-server-definitions.py
sudo install -o www-data -g www-data -m 640 lettersphere-definitions.sqlite \
  /var/lib/lettersphere/definitions.sqlite
```

## Events (holidays and the like)

A message and a gift for every player who opens the game between two dates,
once each: set up on the moderation page's **Events** tab (a name for the list,
start and end dates, the message, a corner icon — holly, snowflake, star,
heart, pumpkin, party or none — and a gift of free hints and rockets, with a
preview). The first one, **Christmas 2026** (December 24–26: "Happy Christmas
from Danny" with holly, 100 free hints and 10 rockets), is added by the
database update itself.

- **Dates** are the server's own (PHP's `date.timezone`; the Events tab shows
  the server's date, time and time zone), both included.
- **The game** asks the server when it starts (and again on coming back after
  half an hour away): `action: 'events'` in `api/leaderboard.php` sends the
  events on today that this player ID hasn't had. The popup has the icon in
  the top-right corner, the message, and a glowing gift; tapping the gift
  opens it ("You got 100 free hints and 10 rockets!"), and closing it without
  opening says what was added. Over a level the timer waits.
- **Given before it shows:** the gift goes into the wallet and the event is
  noted (`eventsSeen`, in backups and cloud saves) before the popup appears,
  so closing the game or refreshing can't lose it, and it never shows twice.
  The server is told (`action: 'claim'`, kept in `event_claims`), so the same
  player ID on another device doesn't get it again; if that couldn't be sent,
  it's sent the next time.
- Editing an event doesn't give it again to players who already had it.
  Deleting one stops it for everyone who hasn't (it's kept, marked deleted,
  with its claims). Deleting a player on the Players tab removes their claims.
  Adding, editing and deleting are on the Log tab. `js/events.js`.
- **While it's on**, an event can also double the free hints earned (×4 with
  Double Free Hints) and the rockets won on the board, and halve the price of
  rockets and dud repairs, for every player (`js/boosts.js`). It can give a
  theme for good, or a free theme of the player's choice (picked any time in
  Themes & Perks); both are kept through token refunds and in backups.

## Keeping the databases safe (server)

- **Every change is all-or-nothing** (one transaction per save, rename or
  deletion), and saves arriving at the same moment wait their turn (tested
  with 8 at once, moderation deletions included).
- **Before an update changes the tables**, the leaderboard copies itself to
  `/var/lib/lettersphere/leaderboard-before-v11.sqlite` (the number is the new
  version) and then updates in one step. If an update ever went wrong, stop
  Apache and copy that file back over `leaderboard.sqlite` (deleting the
  `-wal` and `-shm` files), as in the restore steps below. Once the new version
  has run fine for a while, the copy can be deleted.
- **Floods can't grow the databases:** the leaderboard takes 120 scores per
  address per 10 minutes, fake ones included, and keeps at most 5,000 rejected
  scores. Cloud saves: 60 per address per 10 minutes, at most 10 new ones per
  address per day, up to 2 MB each, and none at all while the disk has under
  300 MB free (the leaderboard shares the disk), which is logged as
  `Lettersphere cloud: disk nearly full`. An IPv6 address is counted as its
  /64 network, so changing address inside one doesn't get round the limits.
- **Security headers** (`.htaccess`, needs `mod_headers`): the game's pages run
  only the game's own script files and talk only to this site
  (Content-Security-Policy), and the moderation page can't be put in a frame.
- **Nightly backups** below, checked with SQLite's integrity check.

## Nightly backups (server)

`tools/lettersphere-backup.sh` backs up everything the server keeps in
`/var/lib/lettersphere`: `leaderboard.sqlite` (scores, Global Stats),
`cloud.sqlite` (cloud saves) and `secret` (the key player IDs and cloud codes
are hashed with: a database restored without it matches no one). The databases
are copied with SQLite's own backup through PHP (nothing to install), so the
copy is whole even while scores come in, and each copy is checked before it's
kept. One file a night, `/var/backups/lettersphere/lettersphere-YYYY-MM-DD.tar.gz`;
the last 14 days are kept, then Sundays for 12 weeks. Backups hold the secret
key, so they're root-only.

Install once on the server (the release zip leaves out `tools/`, so fetch the
two files from GitHub):

```sh
R=https://raw.githubusercontent.com/dannyhand/Lettersphere/main/tools
sudo curl -fsSL "$R/lettersphere-backup.sh" -o /usr/local/sbin/lettersphere-backup
sudo curl -fsSL "$R/lettersphere-backup.cron" -o /etc/cron.d/lettersphere-backup
sudo chmod 755 /usr/local/sbin/lettersphere-backup
sudo chmod 644 /etc/cron.d/lettersphere-backup
sudo lettersphere-backup          # try it now: it says what it saved
sudo ls -l /var/backups/lettersphere
```

It then runs every night at 09:00 UTC (3 am Central in winter) and logs to
`/var/log/lettersphere-backup.log`.

**Off the server too:** these copies live on the same disk, so also turn on
**automatic snapshots** for the instance in the Lightsail console (Snapshots
tab): a daily snapshot of the whole disk, nightly backups included, kept for 7
days.

**Restoring** (say from the 14th):

```sh
mkdir /tmp/restore && sudo tar -xzf /var/backups/lettersphere/lettersphere-2026-12-14.tar.gz -C /tmp/restore
sudo systemctl stop apache2
sudo rm -f /var/lib/lettersphere/*.sqlite-wal /var/lib/lettersphere/*.sqlite-shm
sudo cp /tmp/restore/* /var/lib/lettersphere/
sudo chown -R www-data:www-data /var/lib/lettersphere
sudo systemctl start apache2
sudo rm -rf /tmp/restore
```

Scores and cloud saves sent after that night's backup are lost, so restore only
when something has gone wrong.

## Install, offline and link previews (PWA)

- `manifest.webmanifest` + `img/` make it installable ("Add to Home screen" /
  the install button in Chrome on Android, ChromeOS, Windows and Mac).
- `sw.js` (service worker) caches the game so it runs offline: the app files,
  every level pack and the 3–7 letter word lists right away, then the 8–12
  letter lists in the background. When `CONFIG.VERSION` changes, the new
  version installs in the background and loads the next time the main menu is
  shown. **Bump the version on every release.**
  Images are in `img/`, not `icons/`: Apache (Debian's default `alias.conf`)
  serves its own icons at `/icons/` on every site, which hid the game's icons on
  a domain root and stopped the offline copy from installing. Pages are cached
  by folder address, so servers that redirect `index.html` to `/` work offline too.
- Link previews (Facebook, Messenger, WhatsApp, iMessage, Google Messages,
  Discord, X, Slack…) use the Open Graph / Twitter tags in `index.html` and
  `img/og-image.png` (1200×630).
- **Search:** `https://lettersphere.net/` is the main address. Every copy's
  canonical link and preview tags name it, so search engines list the game
  once. `index.html` also has structured data (a free web game), and
  `robots.txt` and `sitemap.xml` are for the main site. The beta is kept out of
  search (`.htaccess`), and so are `/solutions/` and `/admin/`. The old address,
  `dannyhand.us/lettersphere/`, redirects to lettersphere.net (`.htaccess`,
  needs `mod_rewrite`), except its `api/`. `how-to-play/` is a plain page about
  the game that search engines can read without running JavaScript (linked
  from the Options footer; not in the app). For shared
  results to link to another copy, run `bash tools/set-site-url.sh <address>`
  in its folder.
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
   - `Lettersphere-v0.2.5-android.aab` — signed bundle for Google Play (the
     Play build: in-app purchases, no donation links)
   - the desktop apps for Windows, macOS and Linux (see below)
4. The APK, web zip and desktop apps are attached to the GitHub Release for
   the tag. The `.aab` stays in the artifact on the Actions run page.
5. Unzip the web zip into the server folder:
   `unzip -o Lettersphere-v0.2.5-web.zip -d /var/www/html/lettersphere`

The web zip holds only what the site needs (no `tools/`), including an
`.htaccess` for Apache (manifest type, gzip compression, no-cache for the files
that must update promptly). Running the workflow by hand (Actions → Release →
Run workflow) builds everything as artifacts without making a release.

## Desktop apps

Windows, macOS and Linux apps, built with [Tauri 2](https://tauri.app/) (Rust)
from `desktop/` in the Release workflow. The game files are bundled inside, so
they play offline; the leaderboard and cloud save use lettersphere.net, like
the Android app.

- Each release gets installers (`.exe`/`.msi`, `.dmg`, `.deb`/`.rpm`/`.AppImage`)
  and a portable zip per system. They aren't code-signed: `desktop/PORTABLE.txt`
  says how to open them the first time.
- `desktop/prepare.mjs` copies the game in (everything except its left-out
  list); `desktop/shim.js` and `desktop/src-tauri/src/main.rs` do what a
  desktop window can't: open links in the browser, save an exported backup,
  full screen (F11).
- To run it yourself: install Rust and Tauri's
  [system packages](https://tauri.app/start/prerequisites/), then
  `cd desktop && npx @tauri-apps/cli@^2 dev`.

## Android app

Built with [Capacitor 8](https://capacitorjs.com/) in the Release workflow — no
Android project is kept in the repo. The game files are bundled inside the APK,
so it works offline from the first launch.

- App ID `us.dannyhand.lettersphere`; versionCode comes from the version
  (`0.2.5` → `205`), so it always goes up.
- Needs the repo secrets `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD` and
  `KEY_PASSWORD` (upload keystore, key alias `android`).
- Icons and splash come from `img/icon-maskable-512.png`.
- Not bundled: `sw.js` (not needed when the files are local) and `solutions/`.
- `js/native.js` holds the app-only behaviour; in a browser it does nothing:
  Export opens Android's share sheet (the browser download link doesn't work
  in an app), Back closes pop-ups → returns to the menu → exits, and the status
  bar icons switch light/dark with the theme.

## Translations

All the game's text (not the puzzle words) is in `js/i18n/en-US.js`. A
translation is a copy of that file with the same keys; anything it leaves
out shows in English. Players pick English or Español in **Options →
Language**; until they do, the phone's language is used. In any other
language, **Switch to English** on the menu (always in English) goes back in
one tap. Adding a language:
see the notes above `setLanguage()` in `js/i18n.js`.
`node tools/check-translations.mjs` checks the text against the code and each
translation against English (the release runs it too).

## Code style

Formatted with Prettier (`.prettierrc.json`): `cd tools && npm install && npx prettier --write "../**/*.{js,mjs,css,html}"`.

## Credits

Player-name word list: [LDNOOBW](https://github.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words) via `naughty-words` (CC BY 4.0).
Definitions: Wiktionary (CC BY-SA 4.0).

Word list derived from [Wiktionary](https://en.wiktionary.org/) (CC BY-SA 4.0)
via kaikki.org. Common-word list for puzzle answers from SCOWL via the
`wordlist-english` npm package (tools only). Code under the MIT License.

## Support

Lettersphere is free, with no ads. If you enjoy it, you can donate with
[PayPal](https://paypal.me/dannyhand), [Cash App](https://cash.app/$dannyhandjr),
[Ko-fi](https://ko-fi.com/dannyhand) or [GitHub Sponsors](https://github.com/sponsors/dannyhand).
The Options page has the same links (`CONFIG.DONATE_LINKS`), on the website and in the Android app. The **Google Play**
build leaves them out (Play doesn't allow payment links outside its own billing) and has the Shop instead:
the release workflow builds the `.aab` with `CONFIG.PLAY_STORE_BUILD` set to `true`.

## License and name

The code is under the [MIT License](LICENSE): use it, change it, share it,
sell it. The **name "Lettersphere"** and the **app icon and logo** are not part
of that license. If you publish your own version (on Google Play, another app
store or a website), please give it a different name and icon so players can
tell it apart from the original. The word list and definitions keep their own
licenses (see Credits).
