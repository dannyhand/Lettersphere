# Puzzle of the Day (not live yet)

Optional hand-made daily puzzles go here as `YYYY-MM-DD.json`, in the same shape
as a single level in `data/levels/pack-001.json`:

```json
{"letters":"TEFA","rows":3,"cols":4,"words":[{"word":"fate","row":0,"col":0,"dir":"across"}]}
```

If there's no file for a date, `js/daily.js` picks one of the built levels using
the date as a seed so every player gets the same puzzle. Turn it on with
`FEATURES.dailyPuzzle: true` in `js/config.js`.
