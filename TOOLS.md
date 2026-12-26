# Lettersphere tools

A manual for everything in `tools/`: the scripts that build the word list,
definitions, levels and name filter, check them, and look after the server.
None of it is served to players or included in the app.

Run commands from the repo's top folder unless a section says otherwise. Every
script also explains itself in a comment at its top, and `answer-words.mjs` and
`similar-levels.mjs` print their options with `--help`.

## Setup

- **Node** (any recent version): `cd tools && npm install` once. This installs
  the common-word lists the level generator uses, the name-filter word lists,
  and Prettier.
- **Python 3**: `pip install orjson` for the word list and definitions;
  `pip install playwright pillow && playwright install chromium` for the images
  and screenshots.

## Common jobs

| I want to… | Run |
|---|---|
| See which answers are used most | `node tools/answer-words.mjs` |
| Find levels that look alike | `node tools/similar-levels.mjs` |
| Stop any answer being in more than 30 levels | `node tools/generate-levels.mjs --reroll --max-uses 30` |
| Rebuild particular levels | `node tools/generate-levels.mjs --reroll --levels 22,33` |
| Add levels | `node tools/generate-levels.mjs --from 2001 --to 2050 --pack pack-041.json` |
| Keep a word out of every crossword | add it to `tools/answer-blocklist.txt`, then `--remix` and `--daily-fix` |
| Put a word in the game, with its meaning | see [Putting words in](#putting-words-in) |
| Take a word out of the game | see [Taking a word out of the game](#taking-a-word-out-of-the-game) |
| Block a word in player names | add it to `tools/name-blocklist-extra.txt`, then `node tools/build-name-filter.mjs` |
| Check the levels | `node tools/check-levels.mjs` |
| Check the game's text and translations | `node tools/check-translations.mjs` |
| Format the code | see [Formatting](#formatting) |
| Change a Star Rank's badge or constellation | `python3 tools/rank-art.py` (see [Images](#images)) |
| Change how a pet is drawn, or add one | `node tools/pet-art.mjs` (see [Images](#images)) |
| Change the stone of Castle's and Treasure's wheel and buttons | `node tools/retro-art.mjs` (see [Images](#images)) |
| Add a theme to the Gallery, or change one there | see [The Gallery](#the-gallery) |

After changing levels, always run `node tools/check-levels.mjs`. The release
runs it too and stops if it finds a problem.

---

## Levels and puzzles

### generate-levels.mjs: make and change levels

Builds crosswords from the word lists. Every level is made from a fixed random
seed, so running the same command twice gives the same result. Letter counts come
from `LETTER_SCHEDULE` and `CHALLENGE` in `js/config.js`, so the generator and
the game always agree. Crossword answers are common words (SCOWL lists); every
other dictionary word on the letters is a bonus word.

**Add a pack of levels**

```
node tools/generate-levels.mjs --from 2001 --to 2050 --pack pack-041.json
```

Writes `data/levels/pack-041.json` and adds it to `data/levels/index.json`. The
game picks it up by itself. It never reuses another level's or a Daily
Puzzle's letters. Add `--max-uses 30` to keep out answers that are already in
30 levels.

**After changing the letter mix (`--remix`)**

```
node tools/generate-levels.mjs --remix
```

After you edit `LETTER_SCHEDULE` or `CHALLENGE`, this rebuilds only the levels
whose letter count is now wrong. It also rebuilds any level with an answer that's
in `answer-blocklist.txt`, no longer in the dictionary, or using a Daily
Puzzle's letters. Every other level stays exactly as it was. `--challenges` is
its old name. `--max-uses N` works here too.

**Rebuild chosen levels (`--reroll`)**

```
node tools/generate-levels.mjs --reroll --max-uses 30 --dry-run
node tools/generate-levels.mjs --reroll --max-uses 20 --word gin,into
node tools/generate-levels.mjs --reroll --levels 22,33 --word gin
```

| Option | What it does |
|---|---|
| `--max-uses N` | Rebuild just enough levels that no answer is in more than N levels. It starts with the most-used word and rebuilds the level where that word comes closest to another level with it (the later level on a tie, since fewer players have reached it). Rebuilt boards never use a word that's already at the limit. |
| `--levels 22,33` | Rebuild exactly these levels. |
| `--word gin,into` | With `--max-uses`: only bring these words down. With `--levels`: words the rebuilt levels must leave out. |
| `--from 15 --to 400` | Only rebuild levels in this range. The counts still cover every level. |
| `--keep-letters` | Try each level's own letters first, so it keeps the same wheel with different answers. |
| `--dry-run` | Print what would change and write nothing. |

A rebuilt level keeps its number, letter count and challenge diamond, and
players keep the scores and stars they earned on it. Its letters always change
(with `--keep-letters`, at least their order), so anyone partway through it
starts that level fresh.

For a sense of scale, with 2,000 levels: a limit of 40 rebuilds about 100
levels, 30 about 200 and 20 about 400. The 20 limit takes under two minutes.

**Daily Puzzles**

```
node tools/generate-levels.mjs --daily       rebuild all 366 (changes every day's puzzle)
node tools/generate-levels.mjs --daily-fix   rebuild only days with a blocked or removed word
```

`--daily-fix` is the one to use normally: every other day stays the same.

### check-levels.mjs: check every level

```
node tools/check-levels.mjs
```

Fails if it finds:
- repeated letter sets or word lists, including a level and a Daily Puzzle
  with the same letters;
- an answer that can't be made from the letters, isn't in the dictionary, is
  bonus-only, or is on `answer-blocklist.txt`;
- clashing or out-of-bounds words, or a level without a full-length word;
- gaps in the level numbers, challenge flags that don't match `js/config.js`, or a
  challenge level with no more letters than the rest of its range;
- Daily Puzzles with the wrong number of letters or answers that are too short.

The release runs it.

### answer-words.mjs: the most-used answers

The same ranking as the **Answer words** page (`/solutions/words.html`), in
the terminal.

```
node tools/answer-words.mjs                         top 30 over all levels
node tools/answer-words.mjs --top 100               more (--top 0 for every word)
node tools/answer-words.mjs --ranges 15-50,401-     some levels only ("401-" = 401 to the end)
node tools/answer-words.mjs --scope daily           Daily Puzzles ("all" for both)
node tools/answer-words.mjs --length 5              one word length
node tools/answer-words.mjs --where gin             every puzzle one word is in
node tools/answer-words.mjs --csv > words.csv       every word, for a spreadsheet
```

### similar-levels.mjs: levels that look alike

`check-levels` only catches exact repeats. This lists two kinds of near-repeat:

- **Most answers shared:** pairs where at least 60% of the smaller level's
  answers (and 3 or more words) are also in the other level. Usually a small
  level whose letters all fit inside a bigger one's.
- **Letters one apart:** levels with the same number of letters and just one
  different (TINE / TONE), within 100 levels of each other.

```
node tools/similar-levels.mjs
node tools/similar-levels.mjs --share 0.8     only pairs sharing 80% or more
node tools/similar-levels.mjs --gap 300       letters one apart within 300 levels
node tools/similar-levels.mjs --daily         compare Daily Puzzles too
node tools/similar-levels.mjs --top 0         every pair (default: 40 of each kind)
```

To fix a pair, rebuild the later level:
`node tools/generate-levels.mjs --reroll --levels N`.

### Lists the level generator reads

| File | What it's for |
|---|---|
| `answer-blocklist.txt` | Never a crossword answer (still a bonus word if it's in the dictionary). Then run `--remix` and `--daily-fix`. |
| `bonus-only.txt` | Slang and trade jargon: bonus words, never answers. Made by `build-definitions.py`; don't edit by hand. |
| `proper-words.txt` | Countries, their adjectives and peoples: bonus words, never answers. Edit by hand. |
| `dictionary-add.txt` | Words added by hand, like fantasy and sci-fi names: bonus words, never answers. |

### Pages on the website

These aren't in `tools/`, but they belong with the tools:
- `/solutions/` shows every level solved. It isn't linked from the game.
- `/solutions/words.html` is the Answer words page, with filters for level
  ranges, length and Daily Puzzles.

Both pages read the live level files, so they never need rebuilding.
[The Gallery](#the-gallery) has a section of its own.

---

## Dictionary and definitions

### build-wordlist.sh: rebuild the word list and definitions

```
bash tools/build-wordlist.sh
```

Downloads the English Wiktionary extract from kaikki.org (about 2.5 GB,
streamed) and rebuilds:
- `data/words/`, the dictionary;
- `data/definitions/`, the meanings shown when a word is tapped;
- the generated lists `bonus-only.txt`, `sexual-words.txt`,
  `technical-words.txt` and `usage-words.txt`.

It needs `curl`, `gunzip`, Python 3 and `orjson`, and takes a few minutes. It
runs these steps in order:

1. `extract.py` turns each Wiktionary entry into one line, counting what kinds
   of meanings it has (obsolete, offensive, abbreviation…).
2. `filter.py` keeps words of 3–12 letters, a–z, with at least one ordinary
   meaning, and writes `data/words/`.
3. `build-definitions.py` picks up to two short meanings per word, writes
   `data/definitions/` and the generated lists, and updates the manifest. For
   words that others only point to ("deserting" is a form of "desert"), it also
   keeps the meaning of the right kind, under "desert verb", or for something
   that isn't a word of the game, under "fig leaf noun": the game shows it
   under theirs. An everyday form comes before a word's other meanings:
   "tables" is first "plural of table", then backgammon.
4. `filter.py` runs again, now leaving out the words those lists name.

After rebuilding, run `check-levels.mjs`: a level whose answer has left the
dictionary needs `--remix` (or `--daily-fix`).

### Lists that decide the dictionary

| File | Edit by hand? | What it's for |
|---|---|---|
| `dictionary-remove.txt` | yes | Words kept out of the game for good. Then run `update-dictionary.py`. |
| `dictionary-add.txt` | yes | Words put in the game, with our own meanings. Then run `update-dictionary.py`. |
| `sexual-keep.txt` | yes | Words the sexual-content filter must not remove. Their sexual meanings are still left out of the definitions. |
| `sexual-words.txt` | no (generated) | Words removed for sexual content. |
| `technical-words.txt` | no (generated) | Research-paper and obscure regional words removed. |
| `usage-words.txt` | no (generated) | Rare, dialect and nonstandard words and archaic verb forms removed. |
| `bonus-only.txt` | no (generated) | Slang and jargon: bonus words only. |

The rules behind the generated lists are in `definition_rules.py`,
`sexual_filter.py`, `technical_filter.py` and `usage_filter.py`, which
`build-definitions.py` and `build-server-definitions.py` share.

### update-dictionary.py: a few words in or out

```
python3 tools/update-dictionary.py
```

Puts `dictionary-add.txt` and `dictionary-remove.txt` into `data/words/` and
`data/definitions/`, updates the manifest and says what changed. It takes a
second and leaves every other word as it is, so there's no need for the big
rebuild (which follows both lists too).

### Putting words in

1. Add a line to `dictionary-add.txt`, under the right heading:

   ```
   chocobo, chocobos | noun | A big, friendly bird that people ride, in Final Fantasy.
   ```

   The first word gets the meaning; any others on the line are its plurals. A
   word on a line of its own, with no meaning, gets Wiktionary's at the next
   full rebuild.
2. Run `python3 tools/update-dictionary.py`.

Our meaning is used even if Wiktionary has one, and the game shows no
Wiktionary link for it. To take a word out again, delete its line and run the
script again.

### Taking a word out of the game

1. If the word is an answer anywhere (`node tools/answer-words.mjs --where WORD
   --scope all`), add it to `answer-blocklist.txt`, then run `--remix` and
   `--daily-fix`. An answer can't be removed from the dictionary.
2. Add it (and its plural) to `dictionary-remove.txt` and run
   `python3 tools/update-dictionary.py`.
3. If it's offensive, also add it to `name-blocklist-extra.txt` and run
   `build-name-filter.mjs`, so it can't be used in player names either.
4. Run `check-levels.mjs`.

### Changing a definition by hand

Add the word and its new meaning to `dictionary-add.txt` (see [Putting words
in](#putting-words-in)); a rebuild keeps it. It then counts as a bonus word
only, so for a word that's an answer, edit the file in `data/definitions/`
instead (`ca.json` holds words starting "ca"), then run:

```
node tools/definitions-manifest.mjs
```

This updates `data/definitions/manifest.json`, which the website's Offline
dictionary (Options) uses to know when a saved copy is out of date.
`build-definitions.py` runs it for you. `--check` only checks; the release runs
that and fails while the manifest is out of date.

### build-server-definitions.py: definitions for words added on the moderation page

Words added on the moderation page's Words tab aren't in the game's own
definitions. The server looks them up in a separate database that this script
builds. It runs on the server itself, because the release doesn't include
`tools/`. The full steps are at the top of the script. In short:

```
mkdir -p ~/lettersphere-defs && cd ~/lettersphere-defs
for f in build-server-definitions.py definition_rules.py sexual_filter.py; do
  curl -fsSLO "https://raw.githubusercontent.com/dannyhand/Lettersphere/main/tools/$f"
done
python3 build-server-definitions.py
sudo install -o www-data -g www-data -m 640 lettersphere-definitions.sqlite \
    /var/lib/lettersphere/definitions.sqlite
```

Run it again now and then to pick up new Wiktionary words. `--from FILE` uses a
download you already have.

---

## Player names

### build-name-filter.mjs: the Player Name filter

```
node tools/build-name-filter.mjs
```

Writes `js/name-filter-data.js`, which both the game and the server use. The
words are stored base64-encoded so the repo doesn't show them in plain text;
this isn't meant to keep them secret.

The blocked words come from the naughty-words lists (English and Spanish,
CC BY 4.0), plus `name-blocklist-extra.txt`, minus `name-allowlist.txt`.

| File | What it's for |
|---|---|
| `name-blocklist-extra.txt` | Extra words to block. `=word` blocks it only as a whole word, for words hidden inside real names or ordinary words. |
| `name-allowlist.txt` | Words from the lists that shouldn't be blocked. |
| `name-allowed-names.txt` | Real names allowed exactly as written. They'd otherwise be refused, either because a blocked word hides inside them or because squeezing doubled letters makes them match one. |

How names are matched: accents are dropped and doubled letters squeezed, so
variants still match. Blocked words of 5 or more letters are also found inside
longer names; shorter ones only as whole words. The details are in
`js/name-filter.js`.

---

## Text and translations

### check-translations.mjs

```
node tools/check-translations.mjs               English and every translation
node tools/check-translations.mjs js/i18n/es.js just one translation
```

It checks that:
- every key the code asks for is in `js/i18n/en-US.js` (keys nothing uses are
  listed as a warning);
- each translation has every English key, with no extra or misspelled ones;
- plural forms are complete for each language;
- placeholders like `{n}` and HTML tags like `<b>` match English.

A key missing from a translation is only a warning, since the game shows the
English text instead. Anything else is an error. The release runs it.

---

## Formatting

JS, CSS and HTML are formatted with Prettier (after `cd tools && npm install`):

```
tools/node_modules/.bin/prettier --write js css gallery index.html admin/index.html sw.js solutions
```

Don't run it on `README.md`: it's edited by hand.

---

## Images

| Script | What it makes |
|---|---|
| `make-images.py` | The app icons, favicons, link-preview image and install screenshots, from `tools/brand/` (icon SVGs and `og.html`, the link-preview page). No web server needed. |
| `make-screenshots.py` | The README screenshots, in `docs/screenshots/`. |

Both need Playwright and Chromium (see [Setup](#setup)):

```
python3 tools/make-images.py
python3 tools/make-screenshots.py
```

### rank-art.py: the Star Ranks' pictures

Each Star Rank (`js/ranks.js`) has a constellation for the sky page and a
picture for its badge. Both are written out in this script, which prints them
as the three constants `GLYPHS`, `SCALLOP` and `FIGURES` of `js/ranks.js`:

```
python3 tools/rank-art.py            # the three constants, to paste into js/ranks.js
python3 tools/rank-art.py --json     # the same as JSON
```

To add or change a rank's pictures, edit the script (its top comment says
how), run it, and paste the output over the constants. It needs only Python.
A new rank also needs a line in `RANKS` in `js/ranks.js` and its name in
`js/i18n/` (`rank.<id>`).

### pet-art.mjs: the pets' drawings

Makes `js/pet-art.js`: the 12 pets (`js/pets.js`), each a Noto Emoji animal
taken apart into named parts that `js/pet-moves.js` can move. It needs two npm
packages that aren't in `tools/package.json` (one is large and only this uses
it), so install them first; `--no-save` keeps `package.json` as it is:

```
cd tools
npm install --no-save svgpath@2.6.0 @iconify-json/noto@1.2.10
node pet-art.mjs
```

It prints each pet's size and its parts. To add a pet: an entry in `PETS` in the
script (its top comment says how), then its moves in `js/pet-moves.js`, its
themes in `js/pets.js` and its words in `js/i18n/` (`pet.<id>`,
`pet.<id>.home`). `place('hat')`, `'eyes'` and `'scarf'` leave the empty places
its clothes go in: every pet needs all three, and a line in `FIT` in
`js/pet-wear.js` and `FEET` in `js/pet-rides.js`. It also earns things of its own:
one of each in those two files, and three tricks in `js/pet-tricks.js`. Then run
Prettier on `js/pet-art.js`, and look at the pet in
High contrast, Monochrome, Color-safe, Night Red and Newspaper, which have
colours of their own for it (`js/pet-colours.js`). The emoji are under the Apache
License 2.0: keep `js/pet-art-LICENSE.txt` with them.

### retro-art.mjs: Castle's and Treasure's stone

Makes the small pictures in `css/themes-retro.css` (the wheel, the round
buttons, a picked letter, and the specks on the stone) and writes them into that
file, between its two `retro-art` marks. Each theme's colours are near the end of
the script.

```
node tools/retro-art.mjs           # write them
node tools/retro-art.mjs --check   # only say whether they're up to date
```

The two themes' scenes aren't made by a tool: the game draws them itself
(`js/retro-scenes.js`).

---

## The Gallery

`/gallery/` shows each theme's art by itself (website only). A theme there is
three files in `gallery/themes/`: `<id>.js` and `<id>.css`, which draw it and
need nothing else, and `<id>.webp`, its picture on the first page.

The game has its own copy of the art, in `js/backgrounds-*.js`, so **a change to
one belongs in the other too**.

To add a theme:
1. Write its two files. `gallery/themes/mint.js` is a good one to start from:
   the whole background, its win, a function for each thing in it, and `items`,
   the list the page shows. Use the same seed and draw things in the same order
   as the game does, and the background comes out the same.
2. Add its id to `READY` in `gallery/gallery.js`.
3. Make its picture, and check it:

```
python3 tools/gallery-previews.py coral     its picture (all of them with no name)
node tools/check-gallery.mjs coral          the check (all of them with no name)
```

`gallery-previews.py` needs Playwright, Chromium and Pillow (see
[Setup](#setup)). Run it again after changing how a background looks.

`check-gallery.mjs` checks that:
- the three files are there, and the theme is in `READY`;
- the `.js` imports nothing and the `.css` loads nothing, so the two work in
  anyone's project;
- every class and animation starts with the theme's id, and every class used is
  in its `.css`;
- everything draws with no broken numbers at several sizes, and two drawings on
  one page don't share an `id`;
- each thing has an address of its own, and a name in every language.

---

## Server

### set-site-url.sh: point a copy at another address

Changes the game's full web address where a copy needs it: the link added to
shared results (`SITE` in `js/app.js`). Everything else works from any folder
or domain. The script's own comment lists exactly which lines it changes.

```
bash tools/set-site-url.sh                                    https://lettersphere.net/
bash tools/set-site-url.sh https://dannyhand.us/lettersphere/
bash tools/set-site-url.sh https://lettersphere.net/ /var/www/lettersphere/dotnet
```

Run it from the folder that holds `index.html`, or name that folder as the
second argument. It's safe to run again: it swaps whatever address the copy
has now.

### lettersphere-backup.sh and lettersphere-backup.cron: nightly backups

These back up the leaderboard and cloud-save databases and the secret key their
player IDs are hashed with. Without the key, a restored database matches no
one. (The switched-off cloud saves kept for 30 days in `removed-saves/` aren't
backed up.)
- Each run writes `/var/backups/lettersphere/lettersphere-YYYY-MM-DD.tar.gz`.
- It keeps every day for 14 days, then Sundays for 12 weeks.
- The cron file runs it at 09:00 UTC.
- The databases are copied with SQLite's own backup, so the copy is safe while
  players are sending scores, and each copy is checked.
- The backups are root-only, since they hold the key.

The install steps are in the README, under backups.

---

## What the release checks

`.github/workflows/release.yml` stops if any of these fail:

```
node tools/check-levels.mjs
node tools/check-translations.mjs
node tools/check-gallery.mjs
node tools/definitions-manifest.mjs --check
```

Run them before opening a pull request that touches levels, text, the Gallery
or definitions.
