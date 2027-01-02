<p align="center">
  <img src="img/icon-512.png" width="128" height="128" alt="Lettersphere App Icon">
</p>

<h1 align="center">Lettersphere</h1>

<strong>Crossword game where the words are swiped from a circle of letters.</strong>
- 80+ Unique Themes, Pets to unlock and upgrade, 2000 Puzzles plus Daily Puzzles, Online Leaderboards, Cloud Saves, Controller Support, a full Dictionary, and more!
- Art is 100% Code!
- Runs in any popular web browser!
- Code is heavily commented for your enjoyment!
- Pull js, css, and svg code for your own project straight from the game's Theme Gallery!

Try it out at [lettersphere.net](https://lettersphere.net)

Download for Android: Get the latest apk from [Releases](https://github.com/dannyhand/Lettersphere/releases)

Optional for Android: [Add Lettersphere to Obtainium](https://apps.obtainium.imranr.dev/redirect?r=obtainium://app/%7B%22id%22%3A%22us.dannyhand.lettersphere%22%2C%22url%22%3A%22https%3A%2F%2Fgithub.com%2Fdannyhand%2FLettersphere%22%2C%22author%22%3A%22dannyhand%22%2C%22name%22%3A%22Lettersphere%22%7D)

Desktop (Windows, macOS, Linux): installers and portable zips are at [Releases](https://github.com/dannyhand/Lettersphere/releases).

## Contents

- [Screenshots](#screenshots)
- [How the game works](#how-the-game-works): levels, stars, hints, light bulbs, rockets, the Daily Puzzle
- [Themes, tokens and perks](#themes-tokens-and-perks)
- [More in the game](#more-in-the-game)
- [Playing online](#playing-online): leaderboard, cloud save, events, privacy
- [The code](#the-code): running it, where things are, levels, translations
- [Words and names](#words-and-names): the dictionary and the name filter
- [Releasing](#releasing): website, Android app, desktop apps
- [Running the server](#running-the-server): setup, moderation page, backups
- [Credits](#credits), [Support](#support), [License and name](#license-and-name)

Three other files go with this one: [`FEATURES.md`](FEATURES.md) lists everything
the game does in short, [`TOOLS.md`](TOOLS.md) is the manual for the scripts in
`tools/`, and [`CLAUDE.md`](CLAUDE.md) has the working rules for changes.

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

## How the game works

Swipe across the letters on the wheel to spell a word. Words that belong to the
crossword fill it in; find them all to finish the level. Any other real word of
3 letters or more is a **bonus word**. The numbers below are all set in
`js/config.js`.

### Levels

There are **2,000 levels**, in 40 pack files of 50 (`data/levels/`). The wheel
gets more letters as the levels go up (`LETTER_SCHEDULE`):

| Levels   | Letters on the wheel (share of levels)                 |
| -------- | ------------------------------------------------------ |
| 1–4      | 4                                                      |
| 5–14     | 5                                                      |
| 15–50    | 5 (30%), 6 (70%)                                       |
| 51–100   | 5 (30%), 6 (40%), 7 (30%)                              |
| 101–160  | 5 (20%), 6 (25%), 7 (35%), 8 (20%)                     |
| 161–230  | 5 (10%), 6 (15%), 7 (25%), 8 (30%), 9 (20%)            |
| 231–310  | 5 (5%), 6 (10%), 7 (15%), 8 (25%), 9 (25%), 10 (20%)   |
| 311–400  | 6 (5%), 7 (10%), 8 (15%), 9 (25%), 10 (25%), 11 (20%)  |
| 401–2000 | 7 (5%), 8 (10%), 9 (15%), 10 (25%), 11 (25%), 12 (20%) |

- From level 15, each block of 20 levels has exactly the mix shown, in a
  shuffled order fixed by the level number.
- **Challenge levels:** about 1 level in 20 from level 15 on (96 of the 2,000)
  has 1 or 2 letters more than the most in its range, so 10 or 11 in levels
  161–230. 12 is the limit, so from level 401 on they all have 12. They're
  never in the first 6 levels of a range and never two in a row. A small
  diamond marks them once they're unlocked. `challengeBump()` picks them from
  the level number alone.
- **The same for everyone:** a level's letters are stored already scrambled and
  the wheel shows them in that order, so every player gets the same wheel and
  the same answers. (Shuffle and hints are each player's own.)
- No two levels have the same letters or the same list of answers, and no
  level shares its letters with a Daily Puzzle.

### Stars

A level is worth up to **12 stars**. The finishing time sets them, then each
hint or rocket takes 1 off (free hints don't). They never go below 0.

For the smallest level (4 letters, 4 words or fewer):

| Stars        | 12   | 11   | 10   | 9    | 8    | 7    | 6    | 5    | 4    | 3    | 2    | 1        |
| ------------ | ---- | ---- | ---- | ---- | ---- | ---- | ---- | ---- | ---- | ---- | ---- | -------- |
| Finish under | 0:20 | 0:25 | 0:30 | 0:35 | 0:40 | 0:50 | 0:55 | 1:10 | 1:20 | 1:40 | 2:00 | any time |

Bigger levels get more time. Those times (`STARS.TIME_TIERS`) are multiplied by:

- the number of words ÷ 4,
- 1 + 0.08 for each letter over 4,
- a factor for the number of letters (`STARS.LETTER_TIME`: 1.3 for 5–6 letters,
  rising to about 3.7 for 11),

and rounded to 5 seconds. So a challenge level gets the times of the size it
really is. The 12-star time of a typical (median) level:

| Letters        | 4    | 5    | 6    | 7    | 8    | 9    | 10   | 11   | 12   | Daily Puzzle |
| -------------- | ---- | ---- | ---- | ---- | ---- | ---- | ---- | ---- | ---- | ------------ |
| 12 stars under | 0:20 | 0:40 | 1:00 | 2:00 | 3:20 | 3:55 | 5:15 | 6:10 | 6:50 | 5:15         |

Daily Puzzles use a factor of their own (`STARS.DAILY_TIME`). The Scores page
shows the star times of every level.

**The timer** starts with the first try of 2 or more letters (a word or not), or
the first hint, rocket or clue, so looking at a new puzzle is free. It stops whenever
the level isn't being played: leaving it, switching apps, opening Help.

### Hints, free hints and bonus points

The **hint** button shows one hidden square, picked at random, of a word that
isn't found yet. If the player has a **free hint** it's used first and costs
nothing; otherwise the hint costs 1 star.

| How free hints are earned | Worth |
| ------------------------- | ----- |
| A new player starts with  | 5 free hints and 2 rockets |
| A new bonus word          | 1 point |
| ...with only 3 letters    | ¼ point |
| ...on a replay of a puzzle already won | ½ point (¼ with 3 letters; a word found there before pays nothing) |
| Points for 1 free hint    | 10 until the player reaches level 15, then 25 |
| ...on a Daily Puzzle      | always 25 |
| A light-bulb word         | 1 free hint (see below) |

The points per free hint depend on how far the player has got, not on the level
being played, so moving between levels never turns saved-up points into free
hints. `bonusPoints()` and `pointsPerFreeHint()` in `js/config.js`.

### Light-bulb words

From level 15, and in every Daily Puzzle, one word has a **light bulb** on its
first square. Puzzles with 9 or more words have a second one, on a different
word. Finding a bulb's word gives a free hint, once per bulb. If hints fill
the word in, there's no reward. A replay of a level already won shows no bulbs.

### Rockets

The **rocket** button shows the first letter of half the level's words (words
whose first letter isn't showing yet, picked at random). A second rocket on the
same level shows all the first letters still hidden. A rocket counts as a hint:
1 star off, and a hint on the leaderboard.

Where rockets come from:

- A new player starts with 2.
- Some levels have a **rocket square** on one long word, on the same square for
  every player. Finding that word (not by hints) wins the rocket:

  | Word length | On wheels with | Share of those levels |
  | ----------- | -------------- | --------------------- |
  | 6           | 6 letters      | 25%                   |
  | 7           | 7 letters      | 33%                   |
  | 8           | 8 letters      | 33%                   |
  | 9           | 9 letters      | 33%                   |
  | 10          | 10 or more     | 33%                   |
  | 11          | 11–12          | 40%                   |
  | 12          | 12             | 50%                   |

  Each row is rolled on its own, so a big level can have more than one.
- With none left, the button trades **10 free hints** for one.
- **On a replay** the rocket squares show again and are won when the level is
  beaten again, but each has a **75%** chance of being a dud. The win card
  offers to repair a dud for **5 free hints**.

What a rocket showed stays on that level for good (through Restart and
replays). Each later attempt counts each rocket as a hint again (a star), unless
the player trades **5 free hints** per rocket when it starts.

### Daily Puzzle

**366 puzzles** in `data/daily/daily.json`, each with 10 letters and 8 to 11
answers of 5 letters or more (3- and 4-letter words are locked). Day N of the
year plays puzzle N, so everyone gets the same one; number 366 only comes up on
31 December of a leap year.

- Finishing it on days in a row builds a **streak** (menu, win card, Stats).
- The **calendar** (tap the title, or the calendar button under Restart) plays
  any day from 1 January this year up to today. Only today's puzzle, played
  today, counts toward the streak.
- In the Android app, Options has a **Daily Puzzle reminder**: a notification
  at a chosen time (6:00 pm unless changed), off by default.

### Locked word lengths

A puzzle's shortest answer is its minimum. If a puzzle has no 3-letter answers,
3-letter words don't count there, not even as bonus words, and a lock bubble
with a **3** shows in the stats row; with no 4-letter answers either, a **4**
shows too, and so on.

### Definitions

Tap a solved square to see what its word means (both words, where two cross). On
a square that isn't solved, it's a free clue: the word itself is left out.
Bonus words and Dictionary entries have definitions too. They come from
Wiktionary, up to two short meanings a word, built by
`python3 tools/build-definitions.py`, and are **CC BY-SA 4.0**
(`data/definitions/LICENSE.md`). A meaning like "plural of dog" shows what
"dog" means too.

### Keyboard

With a keyboard: type letters to pick them off the wheel, **Enter** submits,
**Backspace** deletes, **Esc** clears, **Space** shuffles. **?** opens Help.
**Enter** on the win card goes to the next level, and **Esc** closes pop-ups.
**Tab** goes to a button, and **Enter** or **Space** then presses it.

### Controller

An Xbox controller or a handheld's own buttons work on the website and in the
apps. Push a **stick** toward a letter to pick it. The **bottom** button enters
the word, the **right** one takes a letter back or goes back, the **top** one
shuffles, and the **left** one highlights the hint button. The **D-pad**
highlights everything else, menus and pop-ups too. If the buttons are the wrong
way round, there's a switch in Options.

## Themes, tokens and perks

**107 themes** (`js/themes.js`), all original designs. All but three have their
own animated background and a win effect that plays for 4 seconds when a level
is finished. They're drawn with CSS and inline SVG (Castle's and Treasure's are
small 3D scenes in big pixels, ten others are pixel art, and Bamboo and
Nautilus are painted by code), with no image files. The three without are High contrast,
Monochrome and Color-safe, which are for seeing the game clearly;
Night Red's background keeps still. Reduce motion (in Options,
or the device's own setting) holds every background still.

| Group     | Themes | Free | Unlocked with a token |
| --------- | ------ | ---- | --------------------- |
| Light     | 32     | 6    | 26                    |
| Semi-dark | 30     | 6    | 24                    |
| Dark      | 27     | 6    | 21                    |
| Special   | 18     | 7    | 11                    |
| **All**   | **107** | **25** | **82**              |

The Special themes also change how the squares and the wheel are drawn
(`css/themes-special.css`, `css/themes-retro.css`). Free: High contrast,
Monochrome, Color-safe (blue and orange with patterns, for colour-blind
players), Night Red, Castle, Treasure (both like an old computer game) and Neon. Token:
three more Neons, Newspaper, Blueprint, Prism, Winter Lights, Mardi Gras, Emerald Jig,
Bluegrass and Valentine. New players start on Midnight. A locked theme can be tried
before it's unlocked.

**Special tokens** (`js/unlocks.js`): **149** in all, one for completing each of
these numbers of levels (`TOKEN_LEVELS`): 3, then every 5 up to 80, every 10 up
to 200 and every 15 up to 2000. A token theme costs 1. **Refund all tokens**
gives everything back to spend again. Tokens and what they bought are kept
through Reset and are in backups.

**Perks** (`PERKS` in `js/unlocks.js`), each with an on/off switch once owned:

| Perk              | Tokens | What it does |
| ----------------- | ------ | ------------ |
| Theme Shuffle     | free   | A different token theme every 2 levels, and each day for Daily Puzzles, whether it's unlocked or not. Every player sees the same theme on the same level. On until turned off; choosing a theme turns it off. |
| Double Free Hints | 3      | Every free hint earned from bonus points or a light bulb counts twice. |
| Streak Shield     | 2      | One missed day doesn't end the Daily Puzzle streak (at most one in any 7 days). |
| Lucky Bulbs       | 3      | Half of all levels, always the same half, get one more light-bulb word. |
| Mega Rockets      | 2      | A rocket shows the first letter of every word, not half of them. After one, that level takes no more rockets. |
| Bonus Word Finder | 1      | The bonus words list says how many bonus words the level still hides. |
| Best-Time Pacer   | 1      | On a level already beaten, the timer shows how far ahead of or behind the best time this attempt is. |
| Swipe Trails      | 1      | A swipe leaves a trail on the wheel that suits the theme: bubbles, embers, stars, leaves, snow and more. |
| Second Pet        | 1      | One more pet can be out at the same time (see Pets below). |
| Third Pet         | 1      | And one more, for three. Needs Second Pet first. |
| Golden Letters    | 1      | Gold letters on the wheel, in Art Deco lettering. |
| Neon Everywhere   | 2      | The Neon themes' glow on any theme, in that theme's own colours. |

82 themes + 18 for the perks = **100 tokens**, so earning all 149 leaves 49 spare
for now.

Under Theme Shuffle, Light, Semi-dark, Dark, Neon and Special choose which
themes it draws from (all five at first). The free Neon takes its turn with the
three token Neons. The first time through, the Special themes wait until level
23. `js/shuffle.js`.

**Store apps only** (the Google Play build, and an iOS app later): a Shop card
sells Unlock Everything (every token theme and perk, bought once), a Hint Pack
(200 free hints and 20 rockets) and a Mega Hint Pack (500 and 50). Prices
are set in the store, not in the code. On a level, a bag button opens the Shop;
with no free hints left it glows, with a "More free hints" bubble under it, and
the first hint that would cost a star asks first. `js/purchases.js`; setup in
`docs/in-app-purchases.md`. The website and the APK on GitHub sell nothing and
have the donation links instead.

**Debug modes:** type a code into the Player ID box in Options, and type it
again to undo it. They work separately or together. `8675309`
(`CONFIG.DEBUG_CODE`): 1000 test tokens; what was unlocked with them locks again
afterwards. `937` (`CONFIG.PET_DEBUG_CODE`): every pet, with all their
accessories and tricks; your own pets come back afterwards.

## More in the game

`FEATURES.md` has the full list. The main ones not covered above:

- **Help** (`js/help.js`): one page explaining the game, opened with any **?**.
  Its prices, odds and limits are read from `CONFIG`, so it stays right when
  they change. Every **?** glows until Help has been opened once.
- **First steps** (`js/first-steps.js`): on Level 1, a new player is shown how to
  swipe, what wins the level and what the light bulb does.
- **Nudges** (Options, on by default): after a while with no word landing on
  the board, the wheel draws how an unfound word starts, as a see-through
  line: up to 4 letters, never the whole word. The wait is 20 seconds on a
  4-letter wheel, 35 on 5, 50 on 6, 60 on 7, 70 on 8–9, 80 on 10–11 and 90 on
  12 (`CONFIG.NUDGE`).
- **Options:** Big letters, Left-handed layout, Reduce motion, Vibration,
  Language (English, Español, Filipino or Tiếng Việt), Unlock all levels
  (opens every level without touching stars or progress), and Reset.
- **Feedback:** "Send feedback" in Options, and "Report this word" under a word's
  meaning. Read it on the [moderation page](#moderation-page).
- **Backup** (Options): export everything to a `.json` file and import it on
  another device.
- **Player ID:** a random 10-digit number made once per device, at the bottom
  of Options. Typing another device's ID there uses the same player on both.
- **Win card:** Next level, Retry, View (look at the solved crossword), Share
  and Main menu. **Share** makes a line like "Lettersphere #212 · ★11 · 1:43"
  (with the player's Star Rank at the end, once they have one).
- **Stats:** totals across all play, **42 achievements** (`js/achievements.js`,
  just for show), and **Global Stats** for everyone playing.
- **Star Ranks** (`js/ranks.js`): 13 ranks for total stars, from Spark at 50 to
  Universe at 20,000. A rank is a badge beside the player's name on the
  leaderboards, a seal on the win card, and a look for the menu's star pill.
  The menu's rank pill opens **Your Sky** (`js/sky.js`), where the stars draw a
  constellation line by line on the way to the next rank. Earned by playing
  only, kept through Reset, and it changes no score.
- **Pets** (`js/pets.js`): winning a level can turn up one of 15 animals, each
  living in its own group of themes. More stars give a better chance, and the
  25th win in a row without one always finds one. A pet keeps you company on
  the crossword and the menu, and gets a heart for every win. Hearts earn it a
  hat, glasses, a scarf, new tricks and something to ride. Just for fun: no
  hints, points or stars.
- **Dictionary** page: look up any word, or list the words found so far.
- **`/solutions/`:** every level shown solved, and a ranking of answer words by
  how many puzzles use them. Not linked from the game.
- **Gallery** (in Themes & Perks, or `/gallery/`): the themes' art up close. Each
  theme there is one JS and one CSS file in `gallery/themes/` that work by
  themselves, free to use in your own project (how is at the top of each). The
  website has links to download them; the apps don't. Each theme's playing cards
  from [Atmospheric Solitaire](https://atmosolitaire.com) are there too.
  Codebreaker, under Extras, is only there, not in the game.
- **Sound** isn't in yet: `FEATURES.audio` in `js/config.js` is off (see
  `audio/README.md`).

## Playing online

All of this is optional: the game plays the same with no connection.

### Leaderboard

`api/leaderboard.php` and an SQLite database (`js/leaderboard.js` in the game).

- The **Scores** page lists every level. Opening one shows its online **Top
  25** and **your score** with your rank, even outside the top 25. Offline it
  shows this device's best instead.
- **Ranking:** most stars, then fewest hints (free hints count here too), then
  fastest time. A dead heat goes to the score sent first.
- **One score per player per level:** added when the level is first beaten,
  replaced only by a better one.
- **Today / This week / All time** picks the period. Today starts at 00:00 UTC,
  the week on Monday at 00:00 UTC.
- The **Stars** card ranks players by total stars on the numbered levels (Daily
  Puzzles don't count): 25 at a time, down to 500th place, with your own place
  always shown.
- **Daily Scores** (the calendar button): one page per year, each day with its
  leaderboard and a Play or Replay button while it can still be played.
- A level finished **offline** waits on the device and is sent once the game is
  back online, counting for the day it was played.
- Scores belong to the **player ID**; the **name** is only what's shown (12
  characters at most, with the same word filter as in the game).
- **IDs stay private:** the server stores only a keyed hash (HMAC-SHA256) of
  each ID and never sends one back.
- Each score also carries the theme in use, as a number. It's never
  shown with the score; Global Stats counts it for Theme Stats.

**Server checks.** The game is open source, so a score could be sent by hand.
The server reads the level's answers from `data/` and turns away a score that is:

- **too fast:** quicker than typing every answer with no thinking time at all
  (100 ms a letter plus 150 ms a word);
- **worth too many stars** for its time, by the game's own star times (with
  20% slack for an app a version behind);
- for a level that doesn't exist, or with star totals that don't add up.

It also takes at most 120 scores per IP address per 10 minutes. Turned-away
scores stay on the player's device, and are listed on the moderation page's
Rejected tab for 30 days (5,000 at most).

Both websites call their own copy of the file and both copies use the same
database, so there's one leaderboard. The apps call
`CONFIG.LEADERBOARD_APP_URL` (`https://lettersphere.net/api/leaderboard.php`).

### Cloud save

Options → **Cloud save** keeps a copy of the player's progress online: the same
data as a backup file. It's on by default. `api/cloud.php` with its own
database, `cloud.sqlite` (`js/cloud.js` in the game).

- **Automatic:** saved about 15 seconds after the last change (and no later
  than 2 minutes after the first one, while play goes on), and when the game
  goes to the background. Saving starts once the player has finished a level or
  a Daily Puzzle.
- **Moving devices:** Options shows a private **cloud code** like
  `7K2Q-X9MB-RT4H` (hidden until tapped). Typing it on another device shows
  whose save it is and, after a yes, replaces that device's progress with it,
  player ID included. Both devices then save to the same code.
- **An older device can't overwrite newer progress:** if the online copy has
  more levels and Daily Puzzles done, it isn't replaced. Options offers **Load
  online save** or **Keep this device's**.
- **Off** asks first, takes the online copy down and stops saving. The server
  keeps a copy for 30 days as a backup file (`removed-saves/` in the data
  folder, named with the player's name and the date and time), then deletes
  it. Turning it back on makes a new code.
- **In the Google Play build** progress is also saved through Google Play
  Games, so a new phone on the same Google account offers to load it without a
  code (`docs/game-saves.md`).
- **Private:** the code is 12 random characters (60 bits) and the server stores
  only a keyed hash of it. Loading is limited to 20 tries per address per 10
  minutes, so codes can't be guessed. Saves are compressed: one with all 2,000
  levels done is between 100 and 200 KB, and the limit is 2 MB.

`CONFIG.FEATURES.cloudSave` switches it off entirely.

### Events

A message and a gift for every player who opens the game between two dates,
once each. They're set up on the moderation page's **Events** tab: dates, the
message, a corner icon and a gift of free hints and rockets. The first one,
**Christmas 2026** (December 24–26, 100 free hints and 10 rockets), is added by
the database update itself.

- **Dates** are the server's own, both days included.
- The game asks when it starts, and again on coming back after half an hour
  away. The gift goes into the wallet **before** the popup shows, so closing
  the game can't lose it and it never shows twice.
- **While it's on**, an event can also double the free hints and rockets
  earned, halve the price of rockets and dud repairs, give a theme for good, or
  give a free theme of the player's choice.
- Editing an event doesn't give it again to players who already had it.
  Deleting one stops it for everyone who hasn't.

`js/events.js`, `js/boosts.js`.

### Privacy

The privacy policy is `privacy/index.html` (lettersphere.net/privacy/), linked
from the bottom of Options. Contact: Lettersphere@moist.biz. **Keep it in step
with the code:** update it, and its date, when what's sent online changes. It
says that:

- cloud saves not updated for 2 years are deleted (`KEEP_DAYS` in `api/cloud.php`);
- a cloud save that's switched off is kept 30 days, then deleted (`KEPT_DAYS` in
  `api/cloud-saves.php`), and a save can be looked up by player name to send
  it back to its player;
- rejected scores are kept 30 days (5,000 at most);
- feedback is kept until a year after it's marked done (`FEEDBACK_KEPT` in
  `api/leaderboard.php`);
- hashed IP addresses are kept 10 minutes (a day, for counting new cloud saves);
- Apache's logs are kept "a short time" (Debian's default is 14 days).

Answers for Google Play's **Data safety** form:

- Collects data: **yes**. Shares data with third parties: **no**. Encrypted in
  transit: **yes** (HTTPS). Users can ask for deletion: **yes** (email; turning
  off cloud save takes the save down, and it's deleted 30 days later, or at
  once on request from the moderation page's Saves tab).
- **Personal info → Name:** collected, not shared, optional (the player name;
  "Player" otherwise). Purpose: app functionality (the leaderboard).
- **Personal info → User IDs:** collected, not shared, required (the random
  player ID, stored hashed on the leaderboard; inside cloud saves). Purpose:
  app functionality.
- **App activity → Other actions** (scores, times, progress): collected, not
  shared. Purpose: app functionality (leaderboard, cloud save).
- **App activity → Other user-generated content** (feedback): collected, not
  shared, optional. Purpose: app functionality.
- **Financial info → Purchase history:** not collected by the game. Google
  Play handles purchases; the game keeps what was bought on the device and in
  cloud saves.
- **Google Play Games saves:** the game sends nothing to its own server for
  these; the copy is kept by Google. Check the form against what Google lists
  for the Play Games SDK (`docs/game-saves.md`).
- Nothing else: no location, contacts, device or advertising IDs, analytics or
  crash reports. IP addresses are only used, hashed, to limit request floods.

## The code

Plain HTML, CSS and JavaScript modules: no framework and no build step. The
server side is PHP with SQLite (`api/`).

### Running it

The game loads its levels and word lists with `fetch()`, so it has to be served
over HTTP (opening `index.html` straight from disk won't work). Upload the
folder to any web host, or locally:

```
python3 -m http.server
```

Then open `http://localhost:8000/index.html`. The game works without the
server side; the leaderboard, events and cloud save just stay off.

### Where things are

New to the code? Start with the comment at the top of `js/app.js`: it says how
the pieces fit together. Every file opens with what it does, and every function
has a comment.

```
index.html              every screen: menu, play, levels, scores, stats, dictionary, themes, options
sw.js                   service worker: the offline copy of the website
css/
  style.css             the game's own styling; colours come from CSS variables
  themes-special.css    how the Special themes draw the squares and the wheel
  themes-retro.css      ...and Castle and Treasure, which restyle every page
  ranks.css             Star Ranks: badges, seals, the menu's pills, the sky page
  pets.css              Pets: on the crossword, the menu and their pages
  backgrounds*.css      the theme backgrounds' animations (one file per js/backgrounds*.js)
  fonts/                Golden Letters' lettering, Castle's and Treasure's, and their licences
js/
  app.js                screens and routing, menu, Level Select, scores, stats, dictionary, options
  game.js               one level in play: timer, hints, rockets, bonus words, stars, saving progress
  board.js              the crossword grid
  wheel.js              the circle of letters and swiping
  controller.js         playing with a controller, and the highlight it moves
  trails.js             Swipe Trails: what a swipe leaves on the wheel, a look for each family of themes
  ranks.js              Star Ranks: the 13 ranks, their badges and constellations, what's saved
  sky.js                the Your Sky page
  pets.js               Pets: which animal lives in which themes, the chances, what's saved
  pet-*.js              their drawings (pet-art, made by tools/pet-art.mjs), clothes, tricks, rides, places and pages
  config.js             every number of the game: levels, stars, prices, feature switches
  levels.js             loads data/levels/
  daily.js              the Daily Puzzle and its streaks
  dictionary.js         the word lists (data/words/)
  definitions.js        word meanings (data/definitions/)
  offline-dictionary.js saves every definition on the device (website only)
  progress.js           what spans levels: free hints and rockets, words found, stats, backups
  scores.js             this device's scores, per level
  storage.js            localStorage wrapper
  themes.js             the 107 themes
  unlocks.js            tokens and perks
  shuffle.js            the Theme Shuffle perk
  achievements.js       the 42 achievements
  help.js               the Help page
  menu-card.js          the small card on the main menu, a link to atmos.cards
  backgrounds.js        the theme backgrounds and win effects of the first themes...
  backgrounds-*.js      ...and of the rest, a few themes per file (each says which)
  bg-kit.js             helpers the background files share
  slim.js               makes a background's lights and largest pieces small enough for a phone
  pixel-stage.js        plays Castle's, Treasure's and the pixel-art backgrounds on a small canvas
  retro-scenes.js, lowpoly.js  Castle's and Treasure's 3D scenes, and what draws them
  night-walk.js, station.js, after-rain.js, alley.js, alley-cats.js, sky-harbor.js, airships.js, sky-folk.js,
  after-hours.js, pool-guests.js, silk.js, silk-cloth.js, silk-folk.js, sky-whales.js, whale.js,
  tea-hills.js, red-panda.js, frosted.js, cardinals.js  the scenes in pixel art
  pixel-*.js, round-parts.js  ...and what they're painted with
  bamboo.js, ink.js     Bamboo, painted with a brush and ink
  nautilus.js           Nautilus' shell and pearls
  painting.js           the pictures of Plumage, Castle, Treasure and all of the scenes above, painted by...
  painter.js, paint-worker.js  ...a background thread, so the game doesn't wait
  motion.js             reduced motion
  leaderboard.js        online leaderboard (api/leaderboard.php)
  cloud.js              cloud save (api/cloud.php)
  game-saves.js         saves through Google Play Games (and Game Center, for an iOS app)
  feedback.js           "Send feedback" and "Report this word", for the moderation page
  events.js, boosts.js  events from the moderation page, and what they change while they're on
  purchases.js          in-app purchases (store apps only)
  updates.js            "Check for updates"
  reminder.js           the Daily Puzzle reminder (Android app)
  native.js             what only the apps can do: haptics, sharing, status bar; nothing in a browser
  name-filter.js        refuses hateful and obscene player names (list in name-filter-data.js)
  audio.js              sound effects (off: structure only)
  i18n.js               the game's text by key: tr('menu.play'), and data-i18n in index.html
  i18n/                 every word the game shows players, a file for each language
data/
  levels/               index.json and pack-001.json ... pack-040.json (50 levels each, one a line)
  daily/daily.json      the 366 Daily Puzzles
  words/words-NN.txt    every accepted word, one file per length (3 to 12 letters)
  definitions/          Wiktionary definitions, one file per first two letters (CC BY-SA)
api/                    the server: leaderboard.php, cloud.php (and cloud-saves.php, shared with admin.php), admin.php
admin/                  the moderation page
solutions/              every level shown solved, and the answer-word ranking
gallery/                the themes' art to look at, and to copy: themes/ has two files for each, cards/ its playing cards
how-to-play/, privacy/  plain pages: about the game, and the privacy policy
native/                 Java and Swift that go into the Android and iOS apps
desktop/                the desktop apps (Tauri)
tools/                  scripts for words, levels, checks and images, and claude/, Claude's own (not served; see TOOLS.md)
docs/                   setup notes for in-app purchases and game saves; the screenshots above
```

### Making and checking levels

`TOOLS.md` is the full manual. In short:

```
cd tools
npm install
node generate-levels.mjs --from 2001 --to 2050 --pack pack-041.json
node check-levels.mjs
```

That writes `data/levels/pack-041.json` and adds it to `index.json`; the game
picks it up by itself. The generator never reuses a set of letters. Each level
is one line of JSON, so a pack can also be edited by hand:

```json
{"level":2,"letters":"ENAR","rows":3,"cols":4,"words":[{"word":"earn","row":2,"col":0,"dir":"across"}, ...]}
```

- Answers come from a list of common words (SCOWL sizes 10 to 35, through the
  `wordlist-english` package), so puzzles stay familiar.
  `tools/answer-blocklist.txt` keeps unwanted words out of every crossword.
  Every other dictionary word that the letters can spell is a bonus word.
- **Changing the mix:** edit `LETTER_SCHEDULE` or `CHALLENGE` in
  `js/config.js`, then `node tools/generate-levels.mjs --remix`. It rebuilds
  only the levels whose letter count changed (and any with an answer that's
  now blocked or gone from the dictionary). Scores and stars already earned are
  kept.
- **Overused words and look-alike levels:** `node tools/answer-words.mjs` ranks
  answers by how many levels use them; `node tools/similar-levels.mjs` lists
  levels that share most of their answers. `generate-levels.mjs --reroll
  --max-uses 30` rebuilds just enough levels that no answer is in more than 30.
- **Daily Puzzles:** `node tools/generate-levels.mjs --daily-fix` rebuilds only
  the days with a blocked or removed word; `--daily` rebuilds all 366.
- `check-levels.mjs` checks all of it: no repeats, every answer can be spelled
  from the letters and is in the dictionary, none is on a keep-out list, grids
  don't clash, challenge levels are where `challengeBump()` says. The release
  runs it too.
- Data files are fetched with `?v=<version>`, so an update never leaves someone
  on an old cached pack.

### Translations

All the game's text (not the puzzle words) is in `js/i18n/en-US.js`. A
translation is a copy of that file with the same keys; anything it leaves out
shows in English. Players pick a language in **Options → Language**;
until they do, the device's language is used. In any other language, **Switch
to English** on the menu (always in English) goes back in one tap. To add a
language, see the notes above `setLanguage()` in `js/i18n.js`.

`node tools/check-translations.mjs` checks the text against the code and each
translation against English. The release runs it too.

### Code style

Formatted with Prettier (`.prettierrc.json`):

```
cd tools && npm install
node_modules/.bin/prettier --write ../js ../css ../index.html ../admin/index.html ../sw.js
```

(Not this file: it's edited by hand.)

## Words and names

### Dictionary

`data/words/` holds about 457,000 words of 3 to 12 letters from English
Wiktionary (through the [wiktextract](https://github.com/tatuylonen/wiktextract)
extract on [kaikki.org](https://kaikki.org/)). Single lower-case words only: no
spaces, hyphens, apostrophes or capitals.

| | What | How many | Listed in |
| --- | --- | --- | --- |
| **Kept** | words tagged _archaic_ or _dated_ (thou, hath, forsooth) | | |
| **Dropped** | words whose only meanings are _obsolete_; abbreviations, misspellings, offensive-only words, proper nouns, prefixes and suffixes | | |
| **Dropped** | slurs and crude words, kept by hand | about 3,700 | `tools/dictionary-remove.txt` |
| **Dropped** | sex and sexuality: words whose meanings are mostly sexual, and their forms | about 5,000 | `tools/sexual-words.txt` |
| **Dropped** | specialist vocabulary (chemistry, medicine, taxonomy and the like), obscure regional and cultural terms, and names of letters and numbers from other writing systems | about 127,000 | `tools/technical-words.txt` |
| **Dropped** | rare and one-off words, dialect spellings, nonstandard forms, and old "-est" and "-eth" verb forms | about 23,000 | `tools/usage-words.txt` |
| **Bonus only** | slang, joke words and trade jargon: never crossword answers | about 11,000 | `tools/bonus-only.txt` |
| **Bonus only** | countries, their adjectives and peoples, kept by hand | about 400 | `tools/proper-words.txt` |
| **Bonus only** | names from fantasy and sci-fi, and everyday words that would be dropped (lanky, corgi), with our own meanings | about 1,600 | `tools/dictionary-add.txt` |

- Familiar words are never dropped (anything in SCOWL sizes 10 to 60: aspirin,
  virus, karma), nor core old words like thou, hath and doth.
- A word that also has ordinary meanings stays, with its sexual meanings left
  out of the definitions.
- Rules: `tools/sexual_filter.py`, `tools/technical_filter.py`,
  `tools/usage_filter.py`. Rebuild with `tools/build-wordlist.sh`. Force words
  in or out with `tools/dictionary-add.txt` and `tools/dictionary-remove.txt`,
  then `python3 tools/update-dictionary.py`.
- The moderation page can also take words out or add them without a release
  (see [Moderation page](#moderation-page)).

A level only downloads the word lengths it needs (about 150 KB compressed for a
6-letter level). The Dictionary page loads every list the first time it's
opened.

On the website, **Options → Offline dictionary** saves every definition on the
device (about 31 MB) so they work offline. The apps have them built in.

### Player names

Hateful, racist, discriminatory and obscene names are refused
(`js/name-filter.js`), and the leaderboard server runs the same check.

- Names are made plain first: look-alike characters (`4` for `a`), accents and
  repeated letters.
- The list is the List of Dirty, Naughty, Obscene and Otherwise Bad Words
  (English and Spanish, CC BY 4.0) plus `tools/name-blocklist-extra.txt`;
  `tools/name-allowlist.txt` exempts words. Rebuild with
  `node tools/build-name-filter.mjs`.
- Real names that a listed word hides inside ("Corina") are allowed as written:
  `tools/name-allowed-names.txt`.

## Releasing

1. Bump `VERSION` in `js/config.js` (say `0.9.9`), commit and push.
2. Tag and push: `git tag v0.9.9 && git push origin v0.9.9`
3. The **Release** workflow (`.github/workflows/release.yml`) checks that the
   tag matches `VERSION`, runs the level and translation checks, then builds:
   - `Lettersphere-v0.9.9-web.zip`: everything the website needs
   - `Lettersphere-v0.9.9-android.apk`: the signed Android app
   - `Lettersphere-v0.9.9-android.aab`: the signed bundle for Google Play (the
     Play build: in-app purchases, no donation links)
   - the desktop apps for Windows, macOS and Linux
4. The APK, web zip and desktop apps are attached to the GitHub Release for
   the tag. The `.aab` stays in the artifact on the Actions run page.
5. Unzip the web zip into the server folder, the beta first:
   `unzip -o Lettersphere-v0.9.9-web.zip -d <the site's folder>`

**Bump the version on every release:** it's what makes browsers fetch the new
data files and install the new offline copy. The web zip holds only what the
site needs (no `tools/`), including an `.htaccess` for Apache. Running the
workflow by hand (Actions → Release → Run workflow) builds everything as
artifacts without making a release.

### Android app

Built with [Capacitor 8](https://capacitorjs.com/) in the Release workflow; no
Android project is kept in the repo. The game's files, levels, word lists and
definitions are inside the app, so it works offline from the first launch.

- App ID `us.dannyhand.lettersphere`. The versionCode comes from the version
  (`0.2.5` → `205`, `1.10.3` → `11003`), so it always goes up.
- Needs the repo secrets `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD` and
  `KEY_PASSWORD` (upload keystore, key alias `android`).
- The icon comes from `img/icon-maskable-512.png`, and the splash from
  `img/icon-512.png`.
- `native/android/` holds the Java the workflow copies in: saves through
  Google Play Games and Google Play's own update check, both for the Google
  Play build.
- Left out of the app: the server and developer files (`api/`, `admin/`,
  `tools/`, `docs/`, `solutions/`), what only the website uses (`how-to-play/`,
  `img/website/`, the icon's large pictures) and `sw.js`, which isn't needed
  when the files are in the app.
- `js/native.js` holds what only the app does. Export opens Android's share
  sheet, Back closes pop-ups, then goes back a screen, then exits, and the
  status bar icons follow the theme.

### Desktop apps

Windows, macOS and Linux apps, built with [Tauri 2](https://tauri.app/) (Rust)
from `desktop/`. The game's files are inside, so they play offline; the
leaderboard and cloud save use lettersphere.net, like the Android app.

- Each release gets installers (`.exe` and `.msi`, `.dmg`, `.deb`, `.rpm` and
  `.AppImage`) and a portable zip per system. They aren't code-signed:
  `desktop/PORTABLE.txt` says how to open them the first time.
- `desktop/prepare.mjs` copies the game in; `desktop/shim.js` and
  `desktop/src-tauri/src/main.rs` do what a desktop window can't: open links in
  the browser, save an exported backup, and switch full screen (F11).
- To run it yourself: install Rust and Tauri's
  [system packages](https://tauri.app/start/prerequisites/), then
  `cd desktop && npx @tauri-apps/cli@^2 dev`.

### Website: install, offline and link previews

- **Install:** `manifest.webmanifest` and `img/` make the site installable
  ("Add to Home screen", or the install button in Chrome). The installed app
  opens full screen.
- **Offline:** `sw.js` saves the game's files, every level pack and the 3 to 7
  letter word lists straight away, then the 8 to 12 letter lists in the
  background. When `VERSION` changes, whoever opens the game gets the new version. A
  tab that was open looks for it when the player comes back, and loads it on the main
  menu. Service workers only run over HTTPS (or localhost).
- **Images are in `img/`, not `icons/`:** Apache on Debian serves its own icons
  at `/icons/` on every site, which hid the game's.
- **Link previews** use the Open Graph tags in `index.html` and
  `img/website/link-preview.jpg` (1200 × 630).
- **Icons** are drawn in `icon.svg`, and more plainly in `favicon.svg` for
  browser tabs. `python3 tools/make-images.py` makes every size of them, the
  link preview and the install window's screenshots.
- **Search:** `https://lettersphere.net/` is the main address: canonical links,
  previews, `robots.txt` and `sitemap.xml` all name it. The beta, `/solutions/`,
  `/gallery/` and `/admin/` are kept out of search. The old address,
  `dannyhand.us/lettersphere/`, and `www.lettersphere.net` redirect to
  lettersphere.net (`.htaccess`, needs `mod_rewrite`), except their `api/`. `how-to-play/` is a plain page about
  the game that search engines can read without running JavaScript. To point a
  copy at another address: `bash tools/set-site-url.sh <address>` in its folder.

### Screen sizes

The layout follows the window, with no setting: phones upright (the crossword
over the wheel) and sideways, tablets, laptops and Chromebooks (the crossword
beside the wheel), unfolded and folded foldables, and small pop-out windows.
Every change is checked from 256 px wide up to desktop. See "Responsive layout"
at the end of `css/style.css`.

## Running the server

The leaderboard, cloud save, events and moderation page need PHP with SQLite.
Everything the server keeps is in one folder, `/var/lib/lettersphere`, shared
by the live site and the beta.

### Setup (Debian and Apache, once)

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

3. Deploy the game as usual to both sites (the web zip includes `api/`).
4. Check the site (and the beta, with `/beta/api/` in the addresses). The
   leaderboard should answer `{"top":[],...}` and the cloud save
   `{"error":"No save with that code."}`:

   ```bash
   curl -X POST https://lettersphere.net/api/leaderboard.php \
        -d '{"action":"top","id":"1234567890","level":"1"}'
   curl -X POST https://lettersphere.net/api/cloud.php \
        -d '{"action":"get","code":"000000000000"}'
   ```

The first request creates `/var/lib/lettersphere/leaderboard.sqlite` and
`/var/lib/lettersphere/secret` (the hashing key); the first cloud save creates
`cloud.sqlite`. **Back up all three together:** without `secret`, existing
scores can't be matched to their players any more.

- To keep the data somewhere else, add `SetEnv LETTERSPHERE_DATA /path` to both
  vhosts.
- `api/.htaccess` only lets `leaderboard.php`, `cloud.php` and `admin.php` be
  served from that folder. It needs `AllowOverride All`, or at least
  `AuthConfig Options`, for the folder; the scripts work without it too.
- PHP errors go to Apache's error log (`/var/log/apache2/error.log`), prefixed
  `Lettersphere leaderboard:` or `Lettersphere cloud:`.
- Table changes in an update are applied by themselves on the next request.

### Moderation page

`admin/` (lettersphere.net/admin/) is a password-protected page for looking
after the leaderboard. It isn't linked from the game, isn't in the apps or the
offline copy, and asks search engines not to list it. Its server side is
`api/admin.php`.

**Set the password once, after deploying** (12 characters or more; running it
again changes it and signs everyone out):

```bash
sudo -u www-data php /var/www/html/lettersphere/api/admin.php set-password
```

It's kept hashed in `/var/lib/lettersphere/admin-password`. A sign-in lasts
until the browser closes, 12 hours at most. Five wrong passwords from one
address, or 20 from anywhere, in 15 minutes lock sign-in for the rest of those
15 minutes.

| Tab | What it's for |
| --- | --- |
| **Players** | Most recently active first, or search by name or by the 10-digit player ID a player reads out from Options. Each says which app or website they last played on. Tap one for their scores, plays, rejected scores and what's been done to them. |
| **Feedback** | What players sent with **Send feedback** in Options, and the words and clues they reported. The number on the tab is how many are waiting. A reported word can be taken out of the game right there, unless it's a puzzle answer. |
| **Rejected** | Scores the cheat check turned away (30 days). |
| **Log** | Every sign-in and action. |
| **Events** | Messages and gifts between two dates (see [Events](#events)). |
| **Words** | Take words out of the game's word list or add new ones, typed in or imported from a file. They're kept in the database, so a release doesn't undo them. Puzzle answers can't be removed. |
| **Saves** | Players' cloud saves, searched by player name. **Download** gives a backup file to send to a player who has lost their progress (they load it in Options, under Backup, with **Import from file**). Saves whose player switched cloud save off are listed for the 30 days they're kept. **Delete** is for a deletion request. A save carries its player's ID: send it only to the player it belongs to. |

What can be done to a player:

- **Rename to Player:** if they send that name again (in any case, spacing or
  look-alike characters) it stays "Player". A different, allowed name is fine.
- **Hide from boards:** off every board and count; they still see their own
  scores. **Show on boards** undoes it.
- **Delete scores:** their board scores and star totals. They come back if they
  keep playing, so hide them too to keep them off.
- **Delete player:** everything the leaderboard keeps about them, for a
  deletion request. The log keeps that it happened, not who.

### Definitions for added words

Optional, but recommended. Added words get their definition from the server's
own copy of the Wiktionary data the game's definitions come from, built on the
server (it streams a download of about 2.5 GB, using little memory and a few
hundred MB of disk while it works). Without it, words are looked up on
Wiktionary's website only. Run it again now and then for new words.

```bash
mkdir -p ~/lettersphere-defs && cd ~/lettersphere-defs
for f in build-server-definitions.py definition_rules.py sexual_filter.py; do
  curl -fsSLO "https://raw.githubusercontent.com/dannyhand/Lettersphere/main/tools/$f"
done
python3 build-server-definitions.py
sudo install -o www-data -g www-data -m 640 lettersphere-definitions.sqlite \
  /var/lib/lettersphere/definitions.sqlite
```

### Keeping the databases safe

- **Every change is all-or-nothing** (one transaction per save, rename or
  deletion), and saves that arrive at the same moment wait their turn.
- **Before an update changes the tables**, the leaderboard copies itself to
  `/var/lib/lettersphere/leaderboard-before-v16.sqlite` (the number is the new
  version) and then updates in one step. If an update ever went wrong, stop
  Apache and copy that file back over `leaderboard.sqlite`, as in
  [Restoring](#restoring). Once the new version has run fine for a while, the
  copy can be deleted.
- **Floods can't grow the databases.** The leaderboard takes 120 scores per
  address per 10 minutes and keeps at most 5,000 rejected ones. Cloud saves: 60
  per address per 10 minutes, at most 10 new ones per address per day, up to
  2 MB each, and none at all while the disk has under 300 MB free (logged as
  `Lettersphere cloud: disk nearly full`). An IPv6 address counts as its /64
  network.
- **Security headers** (`.htaccess`, needs `mod_headers`): the game's pages run
  only the game's own script files and talk only to this site, and the
  moderation page can't be put in a frame.
- **It stays quick as it grows:** indexes in ranking order. When it was tested
  with 20,000 players and 7.7 million scores, a Top 25, a Stars page and a save
  each took a few milliseconds.

### Nightly backups

`tools/lettersphere-backup.sh` backs up `/var/lib/lettersphere`:
`leaderboard.sqlite`, `cloud.sqlite` and `secret` (not `removed-saves/`, the
switched-off cloud saves, which are only there for 30 days). The databases are
copied with SQLite's own backup, through PHP, so a copy is whole even while
scores come in, and each copy is checked before it's kept. One file a night,
`/var/backups/lettersphere/lettersphere-YYYY-MM-DD.tar.gz`: the last 14 days are
kept, then Sundays for 12 weeks. Backups hold the secret key, so they're
root-only.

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

It then runs every night at 09:00 UTC (3 am Central in winter, 4 am in summer)
and logs to `/var/log/lettersphere-backup.log`.

**Off the server too:** these copies are on the same disk, so also turn on
**automatic snapshots** for the instance in the Lightsail console (Snapshots
tab): a daily snapshot of the whole disk, kept for 7 days.

### Restoring

Say from the 14th:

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

## Credits

- Word list and definitions: [Wiktionary](https://en.wiktionary.org/)
  (CC BY-SA 4.0), through kaikki.org.
- Common words for puzzle answers: SCOWL, through the `wordlist-english` npm
  package (tools only).
- Player-name word list:
  [LDNOOBW](https://github.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words)
  through `naughty-words` (CC BY 4.0).
- Golden Letters' lettering: [Zen Tokyo Zoo](https://github.com/googlefonts/zen-tokyo-zoo),
  © 2021 The Zen Tokyo Zoo Project Authors (SIL Open Font License 1.1,
  `css/fonts/OFL.txt`); only its 26 capitals are in the game.
- Shortwave's world map: made from [Natural Earth](https://www.naturalearthdata.com/)
  (public domain).
- Castle's and Treasure's lettering: font is from
  [InteractiveRune](https://sites.google.com/site/interactiverune/kits/fonts?pli=1&authuser=0),
  by WolfieMario (CC BY-SA, `css/fonts/retro-chat-LICENSE.txt`), unchanged. In
  Vietnamese: [VT323](https://fonts.google.com/specimen/VT323), © 2011 The VT323 Project
  Authors (SIL Open Font License 1.1, `css/fonts/vt323-OFL.txt`).
- The pets' drawings: [Noto Emoji](https://github.com/googlefonts/noto-emoji),
  © Google (Apache License 2.0, `js/pet-art-LICENSE.txt`), changed to move.
- Code: MIT License.

## Support

Lettersphere is free, with no ads. If you enjoy it, you can donate with
[PayPal](https://paypal.me/dannyhand), [Cash App](https://cash.app/$dannyhandjr),
[Ko-fi](https://ko-fi.com/dannyhand) or [GitHub Sponsors](https://github.com/sponsors/dannyhand).
Options has the same links (`CONFIG.DONATE_LINKS`), on the website and in the
Android app from GitHub. The **Google Play** build leaves them out (Play doesn't
allow payment links outside its own billing) and has the Shop instead: the
release workflow builds the `.aab` with `CONFIG.PLAY_STORE_BUILD` set to `true`.

## License and name

The code is under the [MIT License](LICENSE): use it, change it, share it,
sell it. You don't have to credit me, but it would be kind of you to do so. 
The **name "Lettersphere"** and the **app icon and logo** are not part
of that license. If you publish your own version (on Google Play, another app
store or a website), please give it a different name and icon so players can
tell it apart from the original. The word list and definitions keep their own
licenses (see Credits).
