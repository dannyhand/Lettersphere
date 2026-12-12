# Audio

Sound is switched off for now. To turn it on:

1. Put `.wav` files in this folder with these names:
   `letter.wav`, `word.wav`, `bonus.wav`, `repeat.wav`, `invalid.wav`,
   `hint.wav`, `shuffle.wav`, `win.wav`, `tap.wav`
2. Set `FEATURES.audio: true` in `js/config.js`.

A Sound on/off switch then appears in Options. The file names and the events
that play them are listed in `js/audio.js` (`SOUND_FILES`). Missing files are
skipped quietly.
