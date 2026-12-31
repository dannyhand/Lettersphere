# Lettersphere tools

A manual for everything in `tools/`: the scripts that build the word list,
definitions, levels and name filter, check them, and look after the server.
None of it is served to players or included in the app.

Run commands from the repo's top folder unless a section says otherwise. Every
script also explains itself in a comment at its top, and `answer-words.mjs`,
`similar-levels.mjs` and those in `tools/claude/` print their options with
`--help`.

`tools/claude/` holds the scripts Claude made for itself, to look at the game,
measure it and check its own work: see [Tools for Claude](#tools-for-claude).

## Setup

- **Node** (any recent version): `cd tools && npm install` once. This installs
  the common-word lists the level generator uses, the name-filter word lists,
  and Prettier.
- **Python 3**: `pip install orjson` for the word list and definitions;
  `pip install playwright pillow && playwright install chromium` for the images
  and screenshots; `pip install numpy` as well for `tools/claude/`.
- **PHP** with SQLite, only to try the server here (`tools/claude/server.py`).

## Common jobs

| I want to…                                                                   | Run                                                                                                |
| ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| See which answers are used most                                              | `node tools/answer-words.mjs`                                                                      |
| Find levels that look alike                                                  | `node tools/similar-levels.mjs`                                                                    |
| Stop any answer being in more than 30 levels                                 | `node tools/generate-levels.mjs --reroll --max-uses 30`                                            |
| Rebuild particular levels                                                    | `node tools/generate-levels.mjs --reroll --levels 22,33`                                           |
| Add levels                                                                   | `node tools/generate-levels.mjs --from 2001 --to 2050 --pack pack-041.json`                        |
| Keep a word out of every crossword                                           | add it to `tools/answer-blocklist.txt`, then `--remix` and `--daily-fix`                           |
| Put a word in the game, with its meaning                                     | see [Putting words in](#putting-words-in)                                                          |
| Take a word out of the game                                                  | see [Taking a word out of the game](#taking-a-word-out-of-the-game)                                |
| Block a word in player names                                                 | add it to `tools/name-blocklist-extra.txt`, then `node tools/build-name-filter.mjs`                |
| Check the levels                                                             | `node tools/check-levels.mjs`                                                                      |
| Check the game's text and translations                                       | `node tools/check-translations.mjs`                                                                |
| Format the code                                                              | see [Formatting](#formatting)                                                                      |
| Change the app's icon                                                        | `python3 tools/make-images.py icons` (see [Images](#images))                                       |
| Make the website's pictures of the game again (link preview, install window) | `python3 tools/make-images.py website` (see [Images](#images))                                     |
| Make the pictures for the game's page on Google Play                         | `python3 tools/claude/store.py` (see [Tools for Claude](#tools-for-claude))                        |
| Change a Star Rank's badge or constellation                                  | `python3 tools/rank-art.py` (see [Images](#images))                                                |
| Change how a pet is drawn                                                    | `node tools/pet-art.mjs` (see [Images](#images))                                                   |
| Add a pet                                                                    | see [Adding a pet](#adding-a-pet)                                                                  |
| Check that every pet is complete                                             | `node tools/check-pets.mjs`                                                                        |
| Change the stone of Castle's and Treasure's wheel and buttons                | `node tools/retro-art.mjs` (see [Images](#images))                                                 |
| Add a theme to the Gallery, or change one there                              | see [The Gallery](#the-gallery)                                                                    |
| Take a theme out of the game, but keep it in the Gallery                     | see [Extras](#taking-a-theme-out-of-the-game-but-not-out-of-the-gallery)                           |
| See the game in any theme, size, screen or language                          | `python3 tools/claude/pictures.py` (see [Tools for Claude](#tools-for-claude))                     |
| Find text that's hard to read, in any theme                                  | `python3 tools/claude/readable.py` (see [Tools for Claude](#tools-for-claude))                     |
| Correct the numbers of themes, tokens and pets in the docs                   | `node tools/claude/counts.mjs --fix` (see [Tools for Claude](#tools-for-claude))                   |
| Measure how smoothly it runs on a slow phone                                 | `python3 tools/claude/speed.py` (see [Tools for Claude](#tools-for-claude))                        |
| Make pictures and a video of a theme or a pet, to show someone               | `python3 tools/claude/present.py` (see [Tools for Claude](#tools-for-claude))                      |
| Look for bugs in the whole game                                              | see [Tools for Claude](#tools-for-claude): `situations.py`, `monkey.py`, `fits.py` and `server.py` |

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

| Option               | What it does                                                                                                                                                                                                                                                                                                      |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--max-uses N`       | Rebuild just enough levels that no answer is in more than N levels. It starts with the most-used word and rebuilds the level where that word comes closest to another level with it (the later level on a tie, since fewer players have reached it). Rebuilt boards never use a word that's already at the limit. |
| `--levels 22,33`     | Rebuild exactly these levels.                                                                                                                                                                                                                                                                                     |
| `--word gin,into`    | With `--max-uses`: only bring these words down. With `--levels`: words the rebuilt levels must leave out.                                                                                                                                                                                                         |
| `--from 15 --to 400` | Only rebuild levels in this range. The counts still cover every level.                                                                                                                                                                                                                                            |
| `--keep-letters`     | Try each level's own letters first, so it keeps the same wheel with different answers.                                                                                                                                                                                                                            |
| `--dry-run`          | Print what would change and write nothing.                                                                                                                                                                                                                                                                        |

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
- an answer that can't be made from the letters, isn't in the dictionary, has no
  definition (its clue), is bonus-only, or is on `answer-blocklist.txt`;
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

| File                   | What it's for                                                                                                                                              |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `answer-blocklist.txt` | Never a crossword answer (still a bonus word if it's in the dictionary). Then run `--remix` and `--daily-fix`.                                             |
| `bonus-only.txt`       | Slang and trade jargon: bonus words, never answers. Made by `build-definitions.py`; don't edit by hand.                                                    |
| `proper-words.txt`     | Countries, their adjectives and peoples: bonus words, never answers. Edit by hand.                                                                         |
| `dictionary-add.txt`   | Words added by hand, like fantasy and sci-fi names, and any that should have only our own meaning, with no link to Wiktionary: bonus words, never answers. |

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
   meaning, and writes `data/words/`. A form or another spelling of a crude word
   has no label of its own, so it goes out with the word it points to.
3. `build-definitions.py` picks up to two short meanings per word, writes
   `data/definitions/` and the generated lists, and updates the manifest. For
   words that others only point to ("deserting" is a form of "desert"), it also
   keeps the meaning of the right kind, under "desert verb", or for something
   that isn't a word of the game, under "fig leaf noun": the game shows it
   under theirs. An everyday form comes before a word's other meanings:
   "tables" is first "plural of table", then backgammon.
4. `filter.py` runs again, now leaving out the words those lists name.

After rebuilding, run `check-levels.mjs`: a level whose answer has left the
dictionary needs `--remix` (or `--daily-fix`). And look through what
[`crude-words.py`](#crude-wordspy-slurs-and-crude-words-that-are-still-in) and
[`missing-words.py`](#missing-wordspy-everyday-words-that-arent-in) find.

### Lists that decide the dictionary

| File                    | Edit by hand?  | What it's for                                                                                                                                                 |
| ----------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `dictionary-remove.txt` | yes            | Words kept out of the game for good. Then run `update-dictionary.py`.                                                                                         |
| `dictionary-add.txt`    | yes            | Words put in the game, with our own meanings. Then run `update-dictionary.py`.                                                                                |
| `plain-meanings.txt`    | yes            | Better meanings for words that are in the game already: see [Changing a definition by hand](#changing-a-definition-by-hand). Then run `update-dictionary.py`. |
| `sexual-keep.txt`       | yes            | Words the sexual-content filter must not remove. Their sexual meanings are still left out of the definitions.                                                 |
| `sexual-words.txt`      | no (generated) | Words removed for sexual content.                                                                                                                             |
| `technical-words.txt`   | no (generated) | Research-paper and obscure regional words removed.                                                                                                            |
| `usage-words.txt`       | no (generated) | Rare, dialect and nonstandard words and archaic verb forms removed.                                                                                           |
| `bonus-only.txt`        | no (generated) | Slang and jargon: bonus words only.                                                                                                                           |

The rules behind the generated lists are in `definition_rules.py`,
`sexual_filter.py`, `technical_filter.py` and `usage_filter.py`, which
`build-definitions.py` and `build-server-definitions.py` share.

### update-dictionary.py: a few words in or out

```
python3 tools/update-dictionary.py
```

Puts `dictionary-add.txt`, `dictionary-remove.txt` and `plain-meanings.txt` into
`data/words/` and `data/definitions/`, updates the manifest and says what
changed. It takes a few seconds and leaves every other word as it is, so there's no
need for the big rebuild (which follows these lists too).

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
2. Add it, its plural and its other forms to `dictionary-remove.txt` and run
   `python3 tools/update-dictionary.py`.
3. If it's offensive, also add it to `name-blocklist-extra.txt` and run
   `build-name-filter.mjs`, so it can't be used in player names either.
4. Run `check-levels.mjs`, and `python3 tools/claude/crude-words.py` for words
   made from it, or whose meaning has it in it.

### Changing a definition by hand

Add the word and its new meaning to `plain-meanings.txt`, then run
`python3 tools/update-dictionary.py`; a rebuild keeps it. The top of that list says
how to write one. It's for answers first of all: Wiktionary's first meanings can be
rare or hard to read, and they're also the clue while a word hasn't been found
(`js/clues.js`; `node tools/claude/clues.mjs WORD` shows it). The game still links
to the word's Wiktionary page. If it shouldn't, put the word in `dictionary-add.txt`
instead, which makes it a bonus word only (see [Putting words in](#putting-words-in)).

The files in `data/definitions/` can be edited too (`ca.json` holds words starting
"ca"), but the next full rebuild loses that. Then run:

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

| File                       | What it's for                                                                                                                                                                  |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `name-blocklist-extra.txt` | Extra words to block. `=word` blocks it only as a whole word, for words hidden inside real names or ordinary words.                                                            |
| `name-allowlist.txt`       | Words from the lists that shouldn't be blocked.                                                                                                                                |
| `name-allowed-names.txt`   | Real names allowed exactly as written. They'd otherwise be refused, either because a blocked word hides inside them or because squeezing doubled letters makes them match one. |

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
- plural forms are complete for each language. (`'=1'` may be added, for a text that
  says something else for exactly one: Vietnamese has one form for all numbers, and
  Filipino's `one` is for 2, 3 and 5 too, so that one must say the number);
- placeholders like `{n}` and HTML tags like `<b>` match English.

A key missing from a translation is only a warning, since the game shows the
English text instead. Anything else is an error. The release runs it.

---

## Formatting

All of the code is formatted with Prettier (after `cd tools && npm install`):

```
tools/node_modules/.bin/prettier --write "**/*.{js,mjs,css,html,json,yml}"
```

Don't run it on `README.md`: it's edited by hand. (`.prettierignore` leaves out
`data/`, where a tool writes a level to each line.)

---

## Images

| Script                | What it makes                                                                                                                                                                                                                                                                                 |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `make-images.py`      | Every size of the app's icon, for the website, phones and the desktop apps, from `icon.svg` and `favicon.svg`; and the website's pictures of the game, in `img/website/`: the one shown with a link to it, and the screenshots in the window that offers to install it. No web server needed. |
| `make-screenshots.py` | The README screenshots, in `docs/screenshots/`.                                                                                                                                                                                                                                               |

Both need Playwright and Chromium (see [Setup](#setup)):

```
python3 tools/make-images.py                all of it
python3 tools/make-images.py icons          only the icons
python3 tools/make-images.py website        only the website's pictures of the game
python3 tools/make-screenshots.py           all five
python3 tools/make-screenshots.py phone-play    only this one, when its theme has changed
```

**To change the icon:** edit `icon.svg`, and `favicon.svg` (a plainer one for
browser tabs, used up to 48 px), and run `make-images.py icons`. Then raise the
number after the `?` on the icons in `manifest.webmanifest` and `sw.js`, or
people who installed the website keep the old one. The Android app's icon and
splash screen are made from the pictures by the release. Look at it all with
`python3 tools/claude/icon.py`. The link preview has the icon's window on it, so
run `make-images.py website` too. The icon on Google Play is changed by hand, in
Play Console: `img/icon-maskable-512.png`.

**The website's pictures** show levels that `tools/claude/store.py` lists: Google
Play's pictures are made with the same ones. `manifest.webmanifest` names the
install window's, with their sizes. The apps are made without `img/website/`.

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

Makes `js/pet-art.js`: the pets (`js/pets.js`), each a Noto Emoji animal taken
apart into named parts that `js/pet-moves.js` can move. It needs two npm
packages that aren't in `tools/package.json` (one is large and only this uses
it), so install them first; `--no-save` keeps `package.json` as it is:

```
cd tools
npm install --no-save svgpath@2.6.0 @iconify-json/noto@1.2.10
node pet-art.mjs
```

It prints each pet's size and its parts. Then run Prettier on `js/pet-art.js`.
The emoji are under the Apache License 2.0: keep `js/pet-art-LICENSE.txt` with
them.

To see what an emoji is made of, before taking it apart:

```
node tools/pet-art.mjs shapes find goat          the emoji there are with "goat" in their name
node tools/pet-art.mjs shapes goat               its shapes, numbered as the script has them, and
                                                 where each of the separate outlines in them is
node tools/pet-art.mjs shapes goat --points      and the outlines' corners, for cutting along them
python3 tools/claude/pets.py shapes goat         the same, with a picture: the emoji on a numbered
                                                 grid, and its shapes one by one
```

### Adding a pet

1. Look at its emoji's shapes (above), and give it an entry in `PETS` in
   `tools/pet-art.mjs`: its parts, and `place('hat')`, `'eyes'` and `'scarf'`,
   the empty places its clothes go in. It faces left. Run it, then
   `pets.py parts <id>`: no gap may open where a part turns.
2. Its fidgets and the four tricks it's found with, in `js/pet-moves.js`.
3. Its own hat, glasses and scarf, and how everyone's fit it (`FIT`), in
   `js/pet-wear.js`; its ride, and where its feet are (`FEET`), in
   `js/pet-rides.js`. Look at them with `pets.py clothes <id>` (everything, on
   it), `pets.py clothes all --items <id>` (its things, on everyone) and
   `pets.py moves all --only ride --ride <id>`.
4. The three tricks it learns, in `js/pet-tricks.js`. `pets.py reach <id>` says
   whether any of its moves are cut off on its page, and how far what they put on
   the ground goes. One that puts something wide there needs `floor`, or it hangs
   in the air over a short word: `pets.py moves <id> --only <trick> --blocks 1,2,3`
   shows it. Name it in `NEEDS` in `situations.py`, for its test there.
5. Its home in `js/pets.js`: a theme can be home to only one pet, so its themes
   come off the others' lists.
6. Its words in `js/i18n/`: `pet.<id>`, `pet.<id>.home`, `item.<kind>.<id>` for
   its four things, and `trick.<id>.<name>` for its seven tricks.
7. `node tools/check-pets.mjs` until it's OK. It names what's missing.
8. Look at it in High contrast, Monochrome, Color-safe, Night Red and Newspaper
   (`pets.py … --theme contrast`), which have colours of their own for it
   (`js/pet-colours.js`; `BY_HAND` there is for two parts that turn out the same),
   facing right (`--right`), and in the other browsers (`--engine webkit`). In High
   contrast its hat, glasses and scarf need two colours each, to show on yellow,
   white and black pets: `pets.py clothes all --items <id> --theme contrast`.
9. Its id in `PETS` in `tools/claude/lib.py`, for the tests; and the numbers in
   the docs (`node tools/claude/counts.mjs --fix`).

### check-pets.mjs: is every pet complete?

`node tools/check-pets.mjs` checks that each pet has a drawing with all its places
for clothes, its moves, its tricks, its things, and words for them in every
language; that everything there is to wear and ride can be put on everyone; that
the steps of every move are in order, begin and end at rest, and move only parts
that exist; and that no theme is home to two pets. The release runs it.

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

`/gallery/` shows each theme's art by itself. A theme there is
three files in `gallery/themes/`: `<id>.js` and `<id>.css`, which draw it and
need nothing else, and `<id>.webp`, its picture on the first page.

The game has its own copy of the art, in `js/backgrounds-*.js`, so **a change to
one belongs in the other too**. A script makes the Gallery's copy from the
game's, with a recipe for the rest
([make-gallery-theme.mjs](#make-gallery-thememjs-a-themes-gallery-files-from-the-games-code)):
run it again after changing the game's, and change the recipe, not the two
files, which it writes over.

To add a theme:

1. Write its recipe and run `make-gallery-theme.mjs`
   (`gallery-recipes/mint.txt` is a good one to start from). Its `.js` gets the
   whole background, its win, a function for each thing in it, and `items`, the
   list the page shows. If a script has to move something in it, `begin(place)`
   starts that and gives back a function that stops it (`constellations.js`); an
   item's `win` plays when it's tapped in the big view.
2. Add its id to `READY` in `gallery/gallery.js`, and to `WITHOUT_CARDS` until it has [cards](#the-themes-cards).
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
- every class and animation starts with the theme's id, every class used is in
  its `.css`, and no two animations share a name (the later one would win);
- everything draws with no broken numbers at several sizes, and two drawings on
  one page don't share an `id`;
- each thing has an address of its own, and a name in every language: in the theme's
  own file, or by its English name in `gallery/names/<language>.js`;
- its cards are there, and work by themselves too.

[gallery.py](#gallerypy-the-gallerys-themes) looks closer, in a browser.

### The themes' cards

Below a theme's things are its cards from
[Atmospheric Solitaire](https://github.com/dannyhand/AtmosphericSolitaire), Danny's other game
with these themes: `gallery/cards/<id>-cards.js`. That game's repository has the tool that makes
them. With the two side by side, run this there, and never change the files by hand:

```
node tools/export-cards.mjs ../Lettersphere           make them again, after a deck changed
node tools/export-cards.mjs ../Lettersphere --check   is any of them out of date?
```

A new theme has no cards until that game has a deck for it. Then make its file, and take its id
out of `WITHOUT_CARDS`. Until then the main menu has no card in that theme either: the small one
by the "?" comes from these files (`js/menu-card.js`).

High contrast, Monochrome and Color-safe have no scene in the game, so their page has only the
cards (`ONLY_CARDS` in `gallery/gallery.js`). `gallery-previews.py` makes their picture from those.

### Taking a theme out of the game, but not out of the Gallery

The Gallery's last section, Extras, is for these. Codebreaker went there like this:

1. In `js/themes.js`, move its entry from `THEMES` to `EXTRAS`, with `'extra'` for
   its group and no `premium`. That takes it off the theme selector and out of
   Theme Shuffle. Its number in `THEME_CODES` stays, as numbers are never used
   again, and so do its names in `js/i18n/`.
2. In `gallery/gallery.js`, move its id to the end of `READY`.
3. Take the rest of it out of the game: its background, win and styles
   (`js/backgrounds-*.js` and `.css`; files of its own are listed in `index.html` and
   `sw.js` too), its line in `js/trails.js` (and that look, if no other theme has
   it), and its pet's home in `js/pets.js`. Then delete its recipe. From then on
   its two files in `gallery/themes/` are the only copy, and are changed by hand.
4. Change the numbers of themes and tokens in `README.md`, `FEATURES.md`,
   `js/config.js`, `js/unlocks.js` and `desktop/src-tauri/tauri.conf.json`.

Players who had it on get Midnight, and a token spent on it comes back by itself
(`load()` in `js/unlocks.js`). A free theme that an event gave them doesn't.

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

## Tools for Claude

`tools/claude/` is for looking at the game in a browser without a person there,
measuring it, and checking a change before a pull request. They were made by
Claude for Claude, but they're ordinary commands, and anyone can run them.

- They open the repo's own files, so no web server is needed, with a made-up
  player's save. The game's server (`api/`) isn't there: that's the game offline
  (`server.py` tries the server).
- Pictures go in a folder called `lettersphere` in the computer's temporary
  folder, or wherever `--out` says.
- `--themes` takes ids (`reef,swamp`), groups (`light`, `semi-dark`, `dark`,
  `special`) or `all`; `--sizes` takes windows (`412x883,1280x800`), kinds of them
  (`phones`, `sideways`, `folding`, `tablets`, `square`, `wide`) or `all` (26).
- They need Playwright, Pillow and numpy (see [Setup](#setup)), and
  `playwright install firefox webkit` to try the other browsers.

**What to run before a pull request**

| After changing                                                                                                              | Run                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| --------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Anything players see                                                                                                        | `pictures.py`, at 256x560, 412x883, 740x360 and 1280x800, in each language (`--lang es`, `fil`, `vi`), and look at the pictures; and `fits.py`                                                                                                                                                                                                                                                                                                            |
| Text that's new or in another place, or a colour that text is in                                                            | `readable.py --themes all --only` that page (all the pages take two hours)                                                                                                                                                                                                                                                                                                                                                                                |
| A new theme, or its colours                                                                                                 | `readable.py` for it, `busy.py --unseen`, and `counts.mjs --fix`                                                                                                                                                                                                                                                                                                                                                                                          |
| How the page is built (`index.html`, `css/style.css`, a new screen)                                                         | `pictures.py --screens all --still --against main`: the pages that you didn't mean to change should say 0%                                                                                                                                                                                                                                                                                                                                                |
| A theme's background or win                                                                                                 | `make-gallery-theme.mjs`, `gallery.py compare`, `gallery.py wins`, `gallery.py repaints`, `wins.py --end`, `wins.py --start`, `gallery-previews.py`, `pictures.py --scene --still --sizes all --tall 500`, `pictures.py --win`, `nearest.py` for things that move close to each other, `speed.py game` and `speed.py showing` with `--against main` (and `cost.py` where a win is slow) and `tiles.py` for it, `busy.py`, `clashes.py` and `keyframes.py` |
| The code that all the wins share (`js/backgrounds.js`)                                                                      | `wins.py`: every theme's win should be the same as on main                                                                                                                                                                                                                                                                                                                                                                                                |
| The swipe's line, trails or light (`js/trails.js`, Neon Everywhere), or a new theme's                                       | `swipes.py`                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| A pet: its drawing, moves, clothes or tricks                                                                                | `check-pets.mjs`, `pets.py` (and look at the pictures), `fits.py --only pet`, `situations.py pets`; `counts.mjs --fix` for a new one                                                                                                                                                                                                                                                                                                                      |
| The Gallery page itself                                                                                                     | `gallery.py behaves`, `gallery.py pages`, `apps.py`                                                                                                                                                                                                                                                                                                                                                                                                       |
| How the game works: levels, saving, pop-ups, the pages around them                                                          | `situations.py`, in all three browsers, and `monkey.py`                                                                                                                                                                                                                                                                                                                                                                                                   |
| What a new player is shown on Level 1 (`js/first-steps.js`), the row between the crossword and the wheel, or Level 1 itself | `first_steps.py`, in all three browsers, and with `--pictures --sizes all`, in each language                                                                                                                                                                                                                                                                                                                                                              |
| Something new to tap, or a page or pop-up laid out in another way                                                           | `reach.py`, so that a controller gets to all of it                                                                                                                                                                                                                                                                                                                                                                                                        |
| `js/controller.js`                                                                                                          | `situations.py controller`, in all three browsers, `reach.py`, and `monkey.py --controller`                                                                                                                                                                                                                                                                                                                                                               |
| The server (`api/`) or the moderation page                                                                                  | `server.py`                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| The feedback card (`js/feedback.js`)                                                                                        | `situations.py feedback`, `pictures.py --screens feedback,report,report-clue`, and `server.py moderation` for its tab                                                                                                                                                                                                                                                                                                                                     |
| What the apps do differently, or which files they get                                                                       | `apps.py`, and `situations.py android` for reminders, the Shop and Play Games                                                                                                                                                                                                                                                                                                                                                                             |
| The release's steps for the Android app                                                                                     | `android.py --against main`                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Anything that animates, or runs often                                                                                       | `speed.py`, with `--against main`                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Anything that adds elements, timers or listeners                                                                            | `leaks.py`                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| The dictionary                                                                                                              | `dictionary-changes.py`, `crude-words.py` and `missing-words.py` after a rebuild, and `clues.mjs` for the meanings of answers                                                                                                                                                                                                                                                                                                                             |
| The icon, or the release's step for the Android one                                                                         | `make-images.py icons`, then `icon.py`                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Any code                                                                                                                    | `uncommented.py` and `comments.mjs missing`, `comments.mjs names` when functions were changed, and `unused.py` when something was taken out or drawn again                                                                                                                                                                                                                                                                                                |
| Only comments                                                                                                               | `comments.mjs only`                                                                                                                                                                                                                                                                                                                                                                                                                                       |

### pictures.py: the game, in any theme, size, screen and language

```
python3 tools/claude/pictures.py --themes reef,swamp                        being played
python3 tools/claude/pictures.py --themes mint --screens all --lang es --sizes 256x560
python3 tools/claude/pictures.py --themes mint --screens won                the Level Complete card
python3 tools/claude/pictures.py --themes mint --screens winning            the same, while the win plays behind it
python3 tools/claude/pictures.py --themes mint --screens swiping --perks neonEverywhere
                                                                            the wheel's line, the finger still on its way
python3 tools/claude/pictures.py --themes mint --screens clue               a clue (a tap on an empty square)
python3 tools/claude/pictures.py --themes mint --screens definition,report,report-clue,feedback     a word's meaning, and the feedback card
python3 tools/claude/pictures.py --themes neon --screens clue-marked --perks neonEverywhere
                                                                            the same, with a bulb and a rocket on the corners of its
                                                                            first squares (clue-marked-one: a clue to one word)
python3 tools/claude/pictures.py --themes mint --screens pet,menu,play --pets otter,owl
                                                                            the otter's page, then both with the player
python3 tools/claude/pictures.py --themes volcano --scene                   its background alone
python3 tools/claude/pictures.py --themes volcano --win 1500,2300           moments of its win
python3 tools/claude/pictures.py --themes mint --click '#btn-bonus'         something tapped first
python3 tools/claude/pictures.py --themes light --screens menu --crop .logo     one part of the page, in many themes
python3 tools/claude/pictures.py --themes all --scene --still --against main
python3 tools/claude/pictures.py --themes mint --screens menu --player new  as a new player has it (or early, some way in)
```

Puts every picture on one `sheet.png`, and prints what looks wrong: errors,
files that are missing, a page that isn't in the window, sideways scrolling, text
cut off or running off the screen. `--engine firefox` or `webkit` tries another browser. `--against` takes
the same pictures as things were on a branch, and says how much of each changed:
0% shows that tidying up some code changed nothing to look at.

For a scene that's being made, or changed:

```
python3 tools/claude/pictures.py --themes reef --scene --still --sizes all --tall 500 --names
                                        in windows of every shape, all as tall on the sheet
python3 tools/claude/pictures.py --themes reef --at 0,1.5,3 --part 40%,50%,85%,70% --scale 4
                                        a part of it, close up, at these moments (seconds)
python3 tools/claude/pictures.py --themes daylight --scene --try 'left[0] - size * ({} + apart)=0.8,1.1,1.5'
                                        with other values for a number in its code
python3 tools/claude/pictures.py --themes reef --css 'pale=.board { opacity: .5 }'
                                        as it is, and with some CSS added
python3 tools/claude/pictures.py --themes noir --behind /tmp/sketch.png --sizes 412x883
                                        with a picture in place of its background
python3 tools/claude/pictures.py --themes reef --scene --copy /tmp/idea
                                        from another copy of the repo
```

`--try` takes a piece of the code that's in `js/` or `css/` just once, with `{}` where
the number is (or a colour, or the seed of its random numbers), and the values to
try. No file is changed: only what the browser gets. `--at` stops the browser's own
animations, but not what a script paints, as in Castle. `--behind` shows how the game
looks over a sketch for a theme that isn't there yet; try its colours with `--css
'new=:root { --accent: #4ccfce !important }'`.

### fits.py: does everything fit?

```
python3 tools/claude/fits.py                                       Midnight, at eight sizes
python3 tools/claude/fits.py --themes castle,newspaper --sizes 256x560
python3 tools/claude/fits.py --only options --lang es
```

Opens every page and pop-up, for a player with a long name and long numbers, and
measures: text that's cut off (also just the top of a letter, such as Vietnamese's
accents on accents), sticks out of its button, leaves the window or lies over other
text, buttons over each other, and a row of today, this week and all time that's too
wide. In every language, unless `--lang` says which. Keeps a picture of each page where
it finds something. Try Castle or Treasure and Newspaper too: they have fonts of
their own. A theme's name should take one line: a new one with a long name is worth
a look at more widths (`--only themes --sizes 280x653,320x568,344x882,600x960`).

### readable.py: can everything be read?

```
python3 tools/claude/readable.py --themes haunted                   what's hard to read, on a phone
python3 tools/claude/readable.py --themes dark --only achievements,dictionary --out /tmp/hard
python3 tools/claude/readable.py --themes all --sizes 1280x800 --bare --save /tmp/wide.jsonl
python3 tools/claude/readable.py --sum /tmp/wide.jsonl              that run's results again
```

Opens the same pages and pop-ups in each theme, and a few more (letters from hints,
the bubble that a word is spelled in, an event, Global Stats with a stand-in for the
server, the cards that are see-through while a win plays, the Android app's Shop,
the Gallery, the Privacy page), and measures how far each letter stands out from
what's right behind it, a scene included. It uses the web guidelines' scale: they ask
for 4.5 to 1, or 3 to 1 for big text. For each place it says in how many themes the
text there is weak (under that) or HARD to read (under two thirds of it), and which
theme is the worst. `--bare` measures only what's right on a scene, `--out` keeps a
picture of each that's HARD, and `--no-neon` leaves out the Neon Everywhere perk.

Look at what it lists before changing it: bold white words on a bright button, say,
are easier to read than their number says.

What to do about it: give a word the colour made for it (`textColours` in
`js/themes.js`), and what stands right on a scene a veil (`css/backgrounds.css`).

### reach.py: can a controller get everywhere?

```
python3 tools/claude/reach.py                              Midnight, at eight sizes, in English and Spanish
python3 tools/claude/reach.py --sizes 412x883 --only options
python3 tools/claude/reach.py --app android
```

Opens the same pages and pop-ups, looks at where the D-pad leads from each thing
that can be highlighted, and names whatever nothing leads to.

### situations.py: unusual situations

```
python3 tools/claude/situations.py                     every one of them
python3 tools/claude/situations.py keys tabs           some
python3 tools/claude/situations.py --engine webkit
python3 tools/claude/situations.py damaged --tries 200 --first 40
```

Makes each one in a real browser, and prints a ✓ or ✗ for each thing that should
come of it: the keyboard, a controller, other mouse buttons, clues, feedback, the light round a
swipe's line, a reset in the middle of a level, two tabs, a browser that saves nothing, a slow connection or none, midnight and
New Year, several pop-ups at once, every level unlocked, pets' tricks that need
room beside them, the last level, leaving
a level the moment it's won, what only the Android app has, a new release, and
damaged saves. `--help` lists them. When a bug turns up that isn't covered, add
it here: the check should fail before the fix and pass after.

### first_steps.py: Level 1, for someone who has never played

```
python3 tools/claude/first_steps.py                          every situation
python3 tools/claude/first_steps.py --engine webkit
python3 tools/claude/first_steps.py --pictures --sizes all --lang es
python3 tools/claude/first_steps.py --pictures --themes castle,contrast --settings '{"leftHanded": true}'
```

Plays as a brand-new player, and says whether the words and the finger come and go as
they should: right through to Level 2, with a bonus word first, with the bulb tapped
early, away to the menu and back, with keys, with a controller, with less motion, and
not at all for someone who has played. With `--pictures`: the three steps on one sheet,
a row for each theme and size, naming any where the words are cut off or lie over
something.

### monkey.py: a player who taps at random

```
python3 tools/claude/monkey.py                         four players of 250 steps
python3 tools/claude/monkey.py --seeds 10-20 --engine webkit
python3 tools/claude/monkey.py --app android
python3 tools/claude/monkey.py --controller            most of the steps with a controller
python3 tools/claude/monkey.py --themes lilac          players with this theme on, after a change to it
```

Taps on anything, swipes, types, goes back, changes the window's size and loads
the page again, and looks after each step whether something is wrong. Finds what
nobody thought of trying. The same seed does the same again, so
`--seeds 7-7` shows whether a fix worked.

### server.py: the server, tried on this computer

```
python3 tools/claude/server.py                         all of it
python3 tools/claude/server.py requests                odd requests: no crash, and no complaint from PHP
python3 tools/claude/server.py devices                 the game with it: the boards, and one cloud save on three devices
python3 tools/claude/server.py moderation              the moderation page
python3 tools/claude/server.py tokens                  new token levels, on the beta first: does Global Stats count by them?
```

Starts PHP's own web server with an empty database in a folder that's thrown
away. The real server is never asked anything.

### speed.py: how smoothly it runs on a slow phone

```
python3 tools/claude/speed.py game --themes reef,swamp       swiping, and the win (behind Themes & Perks too)
python3 tools/claude/speed.py game --themes dark --against main
python3 tools/claude/speed.py gallery --themes reef          its page in the Gallery
python3 tools/claude/speed.py game --themes reef --moments   and when its win's late frames came
python3 tools/claude/speed.py trace --themes autumn          what takes the time in its win
python3 tools/claude/speed.py idle --themes autumn           and while nothing happens
python3 tools/claude/speed.py start --themes autumn          what its win's first moment costs
python3 tools/claude/speed.py layers --themes autumn         the pictures the browser keeps for it
python3 tools/claude/speed.py making --themes dark           how long the code takes to make each
python3 tools/claude/speed.py showing --themes lilac --against main     and all it takes to show it the first time
python3 tools/claude/speed.py opening --themes lilac         how soon a level can be played, and the longest pause
```

Slows the browser's processor down 4 times, about a mid-range Android phone of 2020. Swiping should stay near 60 frames per second, and a win over 55. Two runs
can differ by several, so compare versions with `--against`, which takes turns
between them, and run nothing else at the time. `game` ends with the averages:
with `--times 8` they say much more than with 2. (Three hiccups in a row have
been chance.)

`showing` adds up the work of all the browser's threads, on a phone's screen. It
settles which way to draw a scene is the cheapest: a big blur or gradient that
moves can cost more than all the rest.

### cost.py: what a win or a swipe costs, and which part of it

```
python3 tools/claude/cost.py reef                      its win, beside Picnic's
python3 tools/claude/cost.py reef --beside volcano,mint
python3 tools/claude/cost.py reef --without .bn-crab   and with that left out
python3 tools/claude/cost.py reef --css 'name=some CSS'
python3 tools/claude/cost.py sage --swiping --against main     a swipe, here and there
```

The processor time of a win, or of a finger going round the wheel: a steadier number
than frames per second, so it shows what a change saves. It also counts how often the browser worked out
all of its layers again (15 to 35 times in most wins), and names the animations
that it can't run by itself; the top of the file says what was wrong each time.

### busy.py: does a theme keep the browser busy?

```
python3 tools/claude/busy.py --themes all               by itself, in play, and in the win
python3 tools/claude/busy.py --themes sage --who        and which of its animations it is
python3 tools/claude/busy.py --themes sage --unseen     what glows where nobody can see it
```

Three counts of four seconds each, which don't depend on how fast the computer is:

- **By itself**: the frames that the page makes while nobody plays. Nearly every
  theme has 0, so the page can sleep. Castle, Treasure and the three in pixel art have
  48, as they're painted 12 times a second. Near 240 it never sleeps, which wears down a battery.
- **In play** and **in its win**: how often the browser works out all of its layers
  again while something else moves, such as the line that follows a finger. In play
  it should be nearly 0. 240 is once in every frame, and makes each swipe more work.

`--who` also names the animations that the browser left to the page while nobody
played, and why. The top of the file says what was wrong each time. Usually it's a
glow that lies just outside the window, and whether there is one depends on the
window's size (`--sizes`). `--unseen` looks for those at seven sizes, in about 15
seconds a theme: run it for a new theme.

### painted.mjs: what the scenes in pixel art cost, and how they look

```
node tools/claude/painted.mjs                                   how long each part takes, at four sizes of window
node tools/claude/painted.mjs after-the-rain 412x883            one theme, one size
node tools/claude/painted.mjs night-walk 412x883 --save /tmp    ...and the pictures it's made of (.ppm)
node tools/claude/painted.mjs seaside-station 412x883 --save /tmp --at 1,20:0.9,20:2.1
                                                                ...and what players see at these moments:
                                                                seconds, and after a colon how far into a win
node tools/claude/painted.mjs --against main                    is every dot the same as it is there?
```

Night Walk, Seaside Station and After the Rain are painted dot by dot by the game's own
code (`js/night-walk.js`, `js/station.js`, `js/after-rain.js`, and a `js/backgrounds-*.js`
each), so their speed is that of the code. This runs it without a browser. A phone of
2020 takes about 4 times as long as it says, and has 83 ms for each picture, or 42 in a
win. `--against` takes any branch or commit: use it after tidying that code, or making
it faster, to be sure that nothing looks different.

### keyframes.py: animations written in the slow way

`python3 tools/claude/keyframes.py`, or with the `.css` files to look in. Every step
of an animation should have the same `transform` functions in the same order, also
those that do nothing there: `translateY(0) rotate(0deg) scale(1.1, 0.9)`. Where
they differ, the browser works out all of its layers again while it plays. This
lists those that do, and the themes that have them. (`cost.py` says whether it
matters.)

### leaks.py: does anything keep growing?

```
python3 tools/claude/leaks.py                         all of: levels screens themes swiping controller gallery apps
python3 tools/claude/leaks.py themes --themes dark
```

Repeats something round after round, and counts the memory, elements, listeners,
timers and animations left after each. Names what goes on growing. `levels` also
plays 42 levels through to the end, and `screens` opens every screen, so they
find errors too. `gallery` is the Gallery as a page of its own; `apps` opens and
closes it over the game, as it is in the apps.

### nearest.py: do two moving things touch?

```
python3 tools/claude/nearest.py daylight '.bc-hang' '.bc-kite' --sizes all
python3 tools/claude/nearest.py daylight '.bc-hang' ':nth-child(2 of .bc-kite)'      only the second kite
```

Two things that swing can be well apart in a picture and still touch now and then.
This follows both through 40 seconds of their animations, in each window, and
prints how near they come to each other, and when: `pictures.py --at` shows that
moment. For what's drawn as SVG and moved by CSS (but not with `<use>`).

### tiles.py: can the empty tiles be seen?

`python3 tools/claude/tiles.py --themes semi-dark` measures how far each empty
tile's colour is from the background just around it. If many are hard to see,
give the theme a `cellEmpty` of its own in `js/themes.js`.

### swipes.py: does the light round a swipe show, and do its pieces fly?

```
python3 tools/claude/swipes.py                              every theme (about three minutes)
python3 tools/claude/swipes.py --themes burrow,needlework
```

Swipes in each theme with Swipe Trails and Neon Everywhere on, counts the pieces
in the air, and measures how different the wheel looks beside the line with its
light and without. A ✗ where either is hard to see.

### wins.py: is every win still the same, and does it end well?

```
python3 tools/claude/wins.py                                every theme, against main (about eight minutes)
python3 tools/claude/wins.py --themes volcano,reef --against HEAD~1
python3 tools/claude/wins.py --end                          does anything flash or jump as a win ends? (about ten)
python3 tools/claude/wins.py --start                        may parts of a scene flash off as its win begins? (about ten)
```

For a change to the code that the wins share. It plays each win here and as it was
there, with the same "random" numbers, and compares every animation: what moves,
how, and how fast. It also sees whether anything stays behind afterwards.

`--end` is for a new win, or a changed one. A win's animations stop a tenth of a second
before its pieces are taken away, and what only an animation kept hidden is seen in
between. It holds the win still before, between and after, says how much is different,
and puts the three pictures side by side where that's a lot. (Castle and Treasure are
always on its list: they're painted anew all the time. So are the three in pixel art:
what moves in them is all that's different.)

`--start` finds what only a phone shows. The browser paints a scene in layers, and still
parts next to each other share one. When a win puts its pieces between them, they get new
layers, and a phone may show one frame before it has painted those: the parts blink off,
as Neon's palms and mountains did. It names the parts that get a new layer as the win
begins, or as it ends, and how much of the window each may cover. Give them a layer of
their own from the start: with `stays` from `js/bg-kit.js` for a still part, and with
`will-change` in the CSS for something that only moves in the win. Try `--size 1280x800`
too: other parts lie next to each other there.

### pets.py: the pets, move by move

```
python3 tools/claude/pets.py moves goat                     everything it does, a row each, moment by moment
python3 tools/claude/pets.py moves goat --only faint,ride --frames 18 --across 9
python3 tools/claude/pets.py moves otter --only paws --at .2,.5,.85 --size 330    three moments of it, big
python3 tools/claude/pets.py moves goat --only summit --blocks 1,2,3   on words one, two and three letters wide
python3 tools/claude/pets.py moves all --only ride --ride otter      everyone on the otter's ride
python3 tools/claude/pets.py clothes all --items otter,skunk         their things, on every pet
python3 tools/claude/pets.py clothes goat                   everything there is to wear, on the goat
python3 tools/claude/pets.py parts goat                     each part turned both ways: is there a gap?
python3 tools/claude/pets.py items all                      every thing by itself
python3 tools/claude/pets.py reach all                      how far each move goes: cut off, or in the air?
python3 tools/claude/pets.py shapes goat                    an emoji's shapes, for a new pet
```

Puts them on one picture. `--theme contrast` shows them in that theme's colours,
`--right` facing right, `--wear owl` dressed, `--word` with another word for the
parrot and the goat, and `--engine firefox` or `webkit` in another browser. `reach`
gives numbers instead: how far beyond the pet's own square each move goes, in
units of the drawing (128 across), with a ✗ where that's more than its page has
room for (a firework or an umbrella that comes from above may be). It also says how
far what a trick puts on the ground goes from the pet's middle: a letter goes 58 to
each side, or 46 where the pets are big (`--big 1.4` with `--blocks`). For how smooth
a move is, watch it in the game: 937 in the Player ID box has every pet and trick.

### drawings.py: one thing of a scene, up close

```
python3 tools/claude/drawings.py js/backgrounds-mardi-gras.js "gator()" "heron()" --on "#3b2a5c"
python3 tools/claude/drawings.py js/backgrounds-cozy.js "0 0 60 80 | jar(30, 70, 20, 30, '#c33', '#fff')"
```

For drawings that are in the game's code already (`sketch.py` is for those that aren't yet):
each is a bit of JavaScript that can use any name in the file, exported or not. It prints
where each one begins and ends, which helps to put it in its place.

### gallery.py: the Gallery's themes

```
python3 tools/claude/gallery.py things reef             everything in it, on one sheet
python3 tools/claude/gallery.py big reef crab clam      some of its things, big
python3 tools/claude/gallery.py pages reef              the page, its win, and each thing opened
python3 tools/claude/gallery.py pages reef --cards      only its cards on the page, and each one opened
python3 tools/claude/gallery.py grid reef --sizes all   its things as they lie on its page, and whether the rows are full
python3 tools/claude/gallery.py wins all                does every win play?
python3 tools/claude/gallery.py repaints reef           is anything in it painted again every frame?
python3 tools/claude/gallery.py compare reef            is its scene the same as the game's?
python3 tools/claude/gallery.py example reef            does the example in its file work?
python3 tools/claude/gallery.py behaves reef            does the page do what it should?
```

`repaints` should find nothing: what moves should move by `transform` and
`opacity` alone, or a phone has to paint it 60 times a second. `compare` should
find a few hundredths of a percent at most (half a percent for Plumage, whose
feathers are painted a second time). `behaves` tries the taps, keys, swipes, the browser's
Back button, a file that won't load, and less motion, and prints a ✓ or ✗ each.

### apps.py: the game as its apps have it

```
python3 tools/claude/apps.py                            the Android app, then the desktop app
python3 tools/claude/apps.py android --theme reef --size 883x412 --lang es
python3 tools/claude/apps.py desktop --engine webkit    the kind of browser that's in the Mac and Linux apps
```

Opens the game with just the files that the release puts in each app, and
something that stands in for the app around it. Tries what's different there: the
Gallery in its frame, no files to download, Android's Back button, keeping clear
of the notch, F11. Prints a ✓ or ✗ each. It isn't the real app, so try that too
when you can.

### android.py: the real Android app, built here

```
python3 tools/claude/android.py                    the app as the repo is now
python3 tools/claude/android.py --against main     as it is on that branch too, and what got larger or smaller
```

Runs the release's own steps for the Android app (`release.yml`), so a change to
them can be tried before a release: does it still build, and how large does it
get, part by part? It isn't signed, so it can't be put on a phone. Each build takes
2 or 3 minutes, and the first one longer, as Gradle has a lot to download. It needs
Java 21, Node, rsync, PyYAML and two parts of Google's Android SDK: the top of the
file says which, and where they come from.

### make-gallery-theme.mjs: a theme's Gallery files, from the game's code

```
node tools/claude/make-gallery-theme.mjs reef           make its .js and .css again
node tools/claude/make-gallery-theme.mjs all            every theme that has a recipe
node tools/claude/make-gallery-theme.mjs all --check    which ones would change? (changes nothing)
```

Takes the theme's background and win from `js/backgrounds-*.js`, with every
function, style and animation they use, and changes what must change for the two
files to work by themselves in anyone's project. The rest comes from its recipe,
`tools/claude/gallery-recipes/<id>.txt`: what the theme is, the functions that
draw one thing each, and the list for the page. The comment at the top of the
script says what goes in a recipe. The notes it prints are worth a glance, but
most are fine ("two names met" only means that one was changed; a class of the
recipe's own that has the name of one of the game's isn't: call it something else).

Things taken out of a scene that are still worth having go in its `@@extras`
(and `@@extrascss`): they stay on its Gallery page, in a part of their own at the
end of both files. Seaside's umbrella and sandcastle are there.

Castle's, Treasure's and the pixel-art scenes (Night Walk's, Seaside Station's and After the
Rain's) aren't SVG: a script paints them on small canvases. Their recipes have a part `@@painted`, which lists what there is to
show, and `tools/claude/gallery-painted.js` goes into their files to paint and play
it (what's only for 3D scenes is left out of a theme that has none). Change it there.

Afterwards: `gallery-previews.py`, `check-gallery.mjs` and `gallery.py compare`.

### film.py: a short film of a theme

```
python3 tools/claude/film.py volcano                    its scene, then its win (a .gif)
python3 tools/claude/film.py volcano --out volcano.mp4
python3 tools/claude/film.py reef --thing crab          one of its things in the Gallery
python3 tools/claude/film.py reef --before 6 --seconds 6 --part 40%,50%,85%,70% --scale 4
                                                        a part of its scene, close up, without the win
python3 tools/claude/film.py tavern --thing dice --tap  what it does when it's tapped
python3 tools/claude/film.py meadow --pet goat          a pet there: the tricks it learns, and its ride
python3 tools/claude/film.py meadow --pet goat --moves bleat,words --wear otter
python3 tools/claude/film.py meadow --pet goat --level 57   on that level's crossword, as small as it is there
python3 tools/claude/film.py tavern --out hop.png --before 0 --fps 16 --from 1000 --seconds 2.2 --part 0,660,200,870
                                                        a movement, step by step
```

To show someone how something moves. It's smooth however slow the computer is.
Needs `ffmpeg`. A `.png` is for looking at a movement yourself: all the pictures
on one sheet, each with its moment in ms. `--part` keeps to one part of the window
(two corners of it, in CSS pixels or in %), and `--from` leaves out what comes before.

### show.py: pictures to show someone

```
python3 tools/claude/show.py Lilac.jpg phone.png wide.png                         side by side
python3 tools/claude/show.py Bicycle.jpg Before=old.png After=new.png --rows      before and after
python3 tools/claude/show.py Ideas.jpg --numbers "Sheep=a.png" "Birds=b.png" / c.png d.png
                                                                                  numbered, to choose from
```

Puts pictures (from `pictures.py`, say, with `--scale 2` or more) on one tidy sheet: each row
at one height, round corners, a dark ground, and a line above each if it's given one. `/`
starts a new row. The `sheet.png` that the other scripts make is only for looking through.

### sketch.py: a drawing before it goes into the game

```
python3 tools/claude/sketch.py animals.mjs                                        every drawing in the file
python3 tools/claude/sketch.py animals.mjs raccoon,skunk --small 55,104 --grid 10
```

Shows pieces of SVG big, with numbered lines over them if you like, and as small as they'll
be in the game: a drawing has to read well at both. The top of the script says how to write
the file. To see it in its scene next, without touching the repo, unpack a copy
(`mkdir /tmp/idea && git archive HEAD | tar x -C /tmp/idea`), put the drawing in that one, and use
`pictures.py --copy /tmp/idea`. Several copies make several ideas, for `show.py --numbers`.

### present.py: what to send someone who wants to see it

```
python3 tools/claude/present.py pharaoh                 a theme: on a phone, on a computer, and its win
python3 tools/claude/present.py goat --on meadow        a pet: with the player, and a video of its tricks
python3 tools/claude/present.py otter,skunk,goat --on blossom,lavender,meadow
```

Makes the pictures (with `pictures.py` and `show.py`) and the video (with `film.py`) in
one go. `--win 2300` picks another moment of the win.

### icon.py: the app's icon, as players see it

`python3 tools/claude/icon.py`, after `make-images.py icons`. Puts the icon on
one picture: as three browser engines draw it, in the shapes phones cut it to, at
its smallest, in the Android app (still, and while a launcher moves it) with its
splash screen, and in the tab of real Chromium and Firefox windows. Prints a ✓ or
✗ for the rest: whether the pictures were made from the drawings as they are now,
whether every icon that a page asks for is there (and the link preview, and the
install window's screenshots), and whether the release's step for the Android icon
works, without losing anything of the pictures. The windows need Xvfb and ffmpeg.

### store.py: the pictures for Google Play

```
python3 tools/claude/store.py                 all of them
python3 tools/claude/store.py graphic         only the feature graphic (1024 x 500)
python3 tools/claude/store.py screenshots     only the phone screenshots (1080 x 1920)
```

Makes them from the game as it is now, so run it again when the themes in them,
the icon or the main menu have changed. The top of the file says what they show:
the themes, the levels, the words found and the word being swiped. Upload them in
Play Console by hand.

### dictionary-changes.py: what a change to the dictionary really changed

`python3 tools/claude/dictionary-changes.py` compares the word lists and
definitions with `origin/main` (or `--since` a tag or commit), without using the
scripts that made the change: the words in and out, the meanings that changed,
how many levels the new words can be found on, and anything that's wrong, such
as an answer that's no longer a word.

### crude-words.py: slurs and crude words that are still in

```
python3 tools/claude/crude-words.py                     from the game's own files
python3 tools/claude/crude-words.py --wiktionary FILE   and by Wiktionary's labels (FILE: a downloaded copy)
```

Lists what may have to go, or needs a better meaning, to look through by hand: words
whose meaning has a word in it that's out of the dictionary already, words made from
one, and with a copy of Wiktionary the ones that only have crude or offensive
meanings there. Most of the first two kinds are fine. Run it again after taking words
out, until nothing new turns up.

### missing-words.py: everyday words that aren't in

```
python3 tools/claude/missing-words.py            the words that most people know
python3 tools/claude/missing-words.py --rare     and less common ones
```

Lists them by what keeps them out, and the ones that a form is in of ("corgis", but not
"corgi"). Wiktionary labels every meaning of some ordinary words as unkind, old, or short
for something, and a rebuild leaves those out. The ones to put in go in
`dictionary-add.txt`.

### clues.mjs: the clues, as text

```
node tools/claude/clues.mjs teacher paper     the clues to these words
node tools/claude/clues.mjs --level 188       to a level's words (--day 12: a Daily Puzzle's)
node tools/claude/clues.mjs --weak 1          the ones that say least
node tools/claude/clues.mjs --all clues.txt   every one, in a file
```

What a tap on an empty square says, with `___` for each word that `js/clues.js`
leaves out. Use it after changing that file or the definitions: is the word given
away, or a clue misleading? Better meanings go in `tools/plain-meanings.txt`.

### texts.mjs: a text in every language

```
node tools/claude/texts.mjs show nudges               every text with this in its key or its English
node tools/claude/texts.mjs show '^win' --lang vi     (a regular expression), beside one language
node tools/claude/texts.mjs same fil                  counted texts that are the same for every number
node tools/claude/texts.mjs set fil changes.txt       new texts for a language
```

For corrections, after somebody has read a translation. `changes.txt` has a line for
each, `key | text`, and the forms of a counted text after each other:
`count.star | {one} {n} bituin {other} {n} na bituin`. Run Prettier,
`check-translations.mjs` and `fits.py --lang` afterwards. Does another text name the
one that changed, as Help does with buttons and options? `show` finds those too.

### uncommented.py: functions without a comment

`python3 tools/claude/uncommented.py` lists the functions in the repo that have
no comment saying what they're for. It should end with "0 without a comment".
It looks at every language, but only for functions with a name:
`comments.mjs missing` is stricter.

### comments.mjs: comments that are missing, or no longer fit

```
node tools/claude/comments.mjs missing                 functions that this branch added or changed, without one
node tools/claude/comments.mjs missing js/clues.js     all of them in some files
node tools/claude/comments.mjs names                   names in the comments that the code doesn't have
node tools/claude/comments.mjs names js/game.js        only in some files
node tools/claude/comments.mjs only                    has this branch changed nothing but comments?
```

`missing` lists the functions in the scripts that nothing is said about, also
those that are returned, are in a list, or are handed to another function
(`list.map(...)`) and longer than three lines. **Run it before opening a pull
request**: it should end with "0 without a comment". The comment can be above the
function or its statement, at the end of its first line, or the first thing in it.

`names` finds what was true once: a comment that explains a parameter by the name
it had before, or a function that's gone. Not everything it lists is wrong, so
look at each (35 or so in the whole repo are fine). `only` proves that a branch
that's meant to change comments leaves the code as it was: it compares what the
browser, PHP and Python make of each file, and names the ones where that differs.
It needs PHP and Python if files of theirs were changed.

### clashes.py: names used twice in the styles

`python3 tools/claude/clashes.py` lists the animations (`@keyframes`) and the
animated classes that have the same name in two places in `css/`. All of the
game's styles are on the page together, so the last one would be used for both.
It should end with "no names used twice".

### counts.mjs: the numbers of themes, tokens and pets in the docs

```
node tools/claude/counts.mjs           what the code says, and each line that says otherwise
node tools/claude/counts.mjs --fix     and puts the right numbers there
```

`README.md`, `FEATURES.md`, two comments and the desktop apps' description say how
many themes there are, what they cost, how many tokens that leaves, and how many
pets and tricks. Every new theme or pet changes them. Run it after adding a theme,
a perk or a pet, or merging one.

### unused.py: what a change left behind

`python3 tools/claude/unused.py` lists the functions and constants in `js/` that
nothing uses, names imported for nothing, and styles and animations in `css/`
whose name is in no script or page any more. It should end with "nothing left
over". `unused.py backgrounds` looks only at files with that in their name.

### lib.py: for writing another one

What they share: `browser()` opens a page (`app='android'` or `'desktop'` for the
game as it is in that app; `now` and `zone` for another day, or another place in
the world), `save()` makes a player's save,
`open_game()` goes to a screen with it, `swipe()` or `typed()` plays a word (typing
is surer: a straight swipe can pass over other letters), `way_in()` gives a test a way
in to what one of the game's files keeps to itself, `Pad` is a stand-in for a
controller (nothing here can press a real one's buttons), `slow_down()` and
`frames()` measure, `old_copy()` gets an older version, `hold_at()` stops a scene at
a moment, `changed_code()` tries another value in the code without changing a file,
and `sheet()` puts pictures together. `SIZES` has the windows by name. The comment
at its top has an example.

**Save a script that may be useful again**, even one made for a single job: as an
option of the tool here that's nearest to it, or else as a new one, with its lines
in this file.

---

## What the release checks

`.github/workflows/release.yml` stops if any of these fail:

```
node tools/check-levels.mjs
node tools/check-translations.mjs
node tools/check-gallery.mjs
node tools/check-pets.mjs
node tools/definitions-manifest.mjs --check
```

Run them before opening a pull request that touches levels, text, the Gallery,
the pets or definitions.
