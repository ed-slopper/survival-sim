# Puppet game: handover

**What it is.** The whole plant game (rules of `one-plant-next/JOINED/w15-pace`, copied unchanged into `game/`) running without its pixel drawing, shown as a solid 3D puppet stage. Plain scripts, no libraries.

**How it hangs together.** `quiet.js`, `soundmap.js`, `quiet2.js` keep the rules from drawing and hand over the list of things near the player. `stage.js` turns that list into land, light and models (table `MAP`: name in the rules to model). `solid.js` draws models, `folk.js` and `crew.js` people. `hand.js` and `touch.js` send taps back as the game's own actions. Styles: `phone.css`, `felt.css`. Plants: `flora3.js`.

**Pack** (from this folder, needs Node; once: `npm install --no-save esbuild`):
- `node pack.mjs` writes `../puppet-game-out2`, swapped in only when complete. That folder is all a site needs. Try it with any small web server, not by opening the file.
- New rules: `bash take.sh ../one-plant-next/JOINED/<version>` (Git Bash on Windows), then pack. `Stage.unknown` in the browser console lists things that have no model yet.
- New models: `python3 tools/models.py ../puppet-game-models/models.bin .`, copy `m0/m1/m2.webp` and `folk.js` from there, and write `crew.js` as `const CREW=` + `crew.json` + `;`.
- Tests: `npm install --no-save playwright`, `npx playwright install chromium`, Python with Pillow. `DIR=../puppet-game-out2 MAX=110 node tests/run.cjs 393x660@1.01 tests/s34.js`. Scale must not be exactly 1 for touch. Pictures land in `sh/`.
- `publish.sh` is the coordinator's and works only on the old machine. `tools/icons.py`, `tools/hearts.py` and `tools/old/` still hold old absolute paths; they are kept for reading.

**Which state is whole.** `puppet-game-out2` equals these sources. Start 2.91 MB if the site compresses `game.js` (4.3 MB plain, 1.7 compressed); the `.bin` files are already compressed. Animals, home and people follow after some seconds, ruins near the way down; all together 5.96 MB. `puppet-game-out` is an old test with known faults: do not use it.

**Works, tested in a desktop browser with software drawing, no page errors:** waking, walking by tap, spring and cup, planting, sleeping, climbing, digging, cave, big room, animals. People stand, walk and talk by tap with a living portrait. Hut with a door that opens. Entering home, walking about in it and leaving by tap; bright warm light; people inside. Climbing, cave, digging and big room were last tested before the newest rules and models went in.

**Not done or not known:**
- Never tried on a real phone in this state. Six people near: 91,000 triangles, 167 draws; real speed unknown.
- Nobody has listened to the sounds. Controller, and coming back after the browser drops the graphics, are untested.
- Eating at the table is not built: the rules for it were not there. Spoon, dishes, child's high stool and the moves for eating and stirring are in the model pack. Seat heights are set by formula in `stage.js` (`l.hm`), checked only on one sitting person seen from the front.
- In the home, tapping a chair did nothing in the one test (`s33`). The drawn bed, hearth and shelves belong to the room model and do not always stand where the rules have them; furniture the player moves has only stand-ins. Every kind of home looks like the same hut.
- Baskets, food and some yard things use stand-ins. Pictures of plants and finds in the pages are still pixel art. The Stories page is cut slightly at the right.
- Whether the slow pace of the new rules feels right is unknown. My 21 day test skipped the daytime, so its "one plant" result says nothing.
- Short walks with the first plant in hand sometimes stop a little before the finger.

**Next three steps.** 1. Play `puppet-game-out2` on the phone and measure. 2. Tapping seats and bed at home, then the evening table. 3. Models for food and moved furniture, puppet pictures for the pages.

**Traps.** The rules' `walk` ends 1.2 tiles before its goal (see `H.rt` in `hand.js`). The name `P` means programs in `stage.js`, not people. Animals without a walk move need their own case in `one()`. The room model is stretched to the back to fit the rules' room. Keep the camera at slider value 0,0,0: that is the look the owner chose. Turf, curtains and room must be drawn from both sides (`two` in `solid.js`).
