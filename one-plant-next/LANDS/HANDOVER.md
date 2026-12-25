# LANDS: handover
**What it is:** the next land is reached on foot through a wall of mud that roots split, the second land is a new place of its own, and holding too many lands makes everything droop.

## Files
`ways.js` (crossings), `drain.js` (weight of too many lands), `quay.js` (second land: the floor of a sea, salt), `white.js` (the story "White stones" in it), `patch.py`, `test/`.

## Install
`python3 one-plant-next/LANDS/patch.py <copy of one-plant>`: 18 replacements, 4 new files, every text must be there exactly once or nothing is written. Base: `one-plant` as of 23 December. Then `one-plant-next/STORY/patch.py` (fits after it). Not tried together with any other patch; `main.js`, `start.js`, `world.js`, `season.js`, `ui.js` and `index.html` are touched. `white.js` works without STORY too (own small memory), but that was not played.

## Works, and how it was tested (in a headless browser, by script, never by a person)
- **Way 1 to 2:** the west end of the ravine is closed by a plug of mud. 4 plants at its foot, which spread to 7, opened it on day 12 to 14 in 5 runs (roots seen in cracks that widen). Path search on 8 seeds: open after it falls; before that the search never got through (on 3 seeds it stops at a side cove further west, seen on the map to be one for 2 of them). Walked over and back on one seed.
- **Second land:** 6 seeds, all places reached from the door. Stones: take, lay, four plants, "held" on day 8, the wet then draws back 0.7 tiles a day. Plants are red in salt and green on ground turned sweet. Save and load gave the same heights, salt and state. A frame took 2 to 5 ms of script time, a night 0.2 to 0.9 s on a busy machine.
- **Drain:** 1 or 2 lands nothing; 3: growth and fruit at 70 %, one heart less; 4: 52 %; 5: 40 % (the floor). Gone 3 nights after going back from 3 to 2 (calculated). Played by script with 5 lands and nobody living there, staying at home: three lands let go by themselves and all was well again by day 14; no kind of plant was lost. Somebody living there for 10 days makes a land weigh nothing.
- **Old saves:** a save from the game before the patch (`test/old3.json`) gives identical lands in old and new code; ways and drain stay off there.

## Not finished or never tested
- **Written last and never seen running in a browser:** no plate rims over the sky, less salt speckle in the wet, crossing at x<13 (before 12.6). `test/t8.cjs` was made to check these and has never run.
- Salt-drinking plants sweetening the ground: written, no numbers yet (t8 has them).
- After rain the salt pan should be a mirror; so far only dark puddles, and those were set by the test, not by real rain.
- Water softening the plug, climbing over it, the way round by the rim, and coming out from below (`Ways.back(v)`, agreed with PLACES: baths, pool, museum, mirror) are written but were not played.
- Drooping leaves and duller colours were never looked at in a picture. The drain numbers come from before two later changes: edge dies back faster (0.3), a land let go bears a third of the fruit.
- `Village.livesIn(n)` (VILLAGE has it) is used if there; never run together. The family no longer comes along when one crosses.
- Lands 3 to 5 are still the first ravine in other colours, reached by the stones on the rim. The three small areas are not begun; STORY proposes lake, hill and wells for them. A sound at the "ear" of the mud wall is missing.
- Plants multiply fast in lands left alone: 40 became about 1,400 in 40 days (GOAL.md wants it slower).

## Next three steps
1. Run `test/t8.cjs`, look at its pictures, then join with STORY and VILLAGE and play the crossing by hand.
2. Third land with its own generator (add it to `VER` and `own` in ways.js, as quay.js does) and its own crossing.
3. The three small areas with STORY's lake, hill and wells.

## Tests
`STORY=1 bash test/mk.sh` builds `test/game`. `node test/gen.cjs 0 7 77` or `1 7 77`: maps and path search without a browser. `node test/h.cjs test/t8.cjs` (needs the `playwright` package, or `PW=<path>`; `SEED=`, `LIM=` seconds; `OLD=old3` for t5). Pictures go to `test/pic`.

## Traps
- High ground north of something covers it with its own wall as many tiles down as it is high: a gap must be wider than the wall north of it.
- Clear the cached wall pictures when heights change (`Ways.again`).
- Land version sits in the seed (4,000,000 and up is new). Never change a generator that saves already use.
- Soil of .45 and more is drawn as brown mould; salt above about .42 is painted white.
- `XY` and other short names are already global in the game; tests that set them on `window` read the wrong one.
