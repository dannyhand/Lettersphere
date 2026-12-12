# Definitions

Built by `tools/build-definitions.py` from English Wiktionary (CC BY-SA 4.0, see
`LICENSE.md`). One JSON file per first two letters (`ca.json` holds "cat",
"cave"…), so the game only downloads a small file when a word is tapped:

```json
{ "cat": ["noun|A mammal of the family Felidae.", "noun|A carnivorous, four-legged…"] }
```

Each entry is up to two `part of speech|meaning` strings (one for rarer words,
and for forms like "cats" → "plural of cat").
