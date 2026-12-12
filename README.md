# Lettersphere

Crossword game where the words are swiped from a circle of letters. Plain HTML,
CSS and JavaScript (ES modules) — no build step.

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

| Levels | Letters | Status |
|---|---|---|
| 1–4 | 4 | built |
| 5–14 | 5 | built |
| 15–50 | 6 | built |
| 51–80 | 7 | planned |
| 81–110 | 8 | planned |
| 111–140 | 9 | planned |
| 141–170 | 10 | planned |
| 171–200 | 11 | planned |
| 201+ | 12 | planned |

### Adding levels

```
cd tools
npm install
node generate-levels.mjs --from 51 --to 100 --pack pack-002.json
```

That writes `data/levels/pack-002.json` and adds it to `index.json`; the game
picks it up automatically. Each level is one line of JSON, so a pack can also be
hand-edited:

```json
{"level":2,"letters":"ENAR","rows":3,"cols":4,"words":[{"word":"earn","row":2,"col":0,"dir":"across"}, ...]}
```

Crossword answers come from a list of common words (SCOWL, sizes 10–20) so
puzzles stay familiar; `tools/answer-blocklist.txt` keeps unwanted words out of
the grid. Every other dictionary word made from the letters counts as a bonus
word.

## Dictionary

`data/words/` holds about 584,000 words from English Wiktionary (via the
[wiktextract](https://github.com/tatuylonen/wiktextract) extract on
[kaikki.org](https://kaikki.org/)):

- single lowercase words only (no spaces, hyphens, apostrophes or capitals), 3–12 letters
- **kept:** words Wiktionary tags *archaic* or *dated* (thou, hath, forsooth, methinks)
- **dropped:** words whose only senses are *obsolete* (most Middle English/Chaucer-era forms),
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

## Credits

Word list derived from [Wiktionary](https://en.wiktionary.org/) (CC BY-SA 4.0)
via kaikki.org. Common-word list for puzzle answers from SCOWL via the
`wordlist-english` npm package (tools only). Code under the MIT License.
