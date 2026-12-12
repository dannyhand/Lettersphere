# Definitions (not built yet)

One JSON file per first letter: `a.json`, `b.json`, … `z.json`.

```json
{
  "cat": ["A small domesticated carnivorous mammal."],
  "cats": ["Plural of cat."]
}
```

Set `FEATURES.definitions: true` in `js/config.js` and the Dictionary page shows
the first definition under each word (see `js/definitions.js`). The Wiktionary
extract used for the word list (`tools/extract.py`) already reads every sense,
so a definitions build can be added there later.
