# Drawing test: ink and paint
A try-out of another look, beside the game. It runs the live game's own files, only painted differently.
- Open it with `PLAY drawing test.bat` (page `art-test/`). F2 switches between ink and pixels. `?again=1` starts over from a copy of the real garden.
- `sheet.py make` puts the game's own pictures on one blue sheet (`feed-this.png`, words in `prompt.txt`), `sheet.py cut came-back.png cartoon` cuts the redrawn sheet apart, `ground.py` makes one endless ground from its two squares.
- `cartoon.js` listens to GL.sprite, GL.light and GL.end and paints the scene on a canvas of its own. What has no new drawing yet is the pixel picture made round with an ink line. Below ground and indoors the pixels stay.
- `keep-apart.js` gives the test saves of its own (`cartoon.*`); it never writes into the real garden or `my-saves/`.
- `build.py` makes `index.html` from the live page. Run it again when `one-plant/index.html` changes.
