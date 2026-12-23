# VILLAGE: the household and the neighbours

In one sentence: get close to someone, put food on the table, children come and help; tap a neighbour, pick a swap.

**Files:** `village.js` (rules), `village-draw.js` (look), `patch.py`, `tests/`. Picture: `pictures/one-plant/village family day.jpg`.

## Install
Never on `one-plant` itself: patch.py refuses a folder of that name. On a copy, after FOOD and WORKS:
`python3 one-plant-next/VILLAGE/patch.py <copy>`
Then STORY. Easiest: `bash one-plant-next/VILLAGE/tests/mk.sh g2` makes the whole copy in `tests/g2` (30 MB, ignored by git). STORY's patch looks for the same end of the list in `src/main.js` that WORKS changes; mk.sh works around it, a real join needs that line changed for good. Not tried on the copies in JOINED.

## Works, and how it was tested
- Node, seeded saves: partner and own children pick, carry, cook, make drinks and jam, give the player something, sit down to supper. Family of 4, days 30 to 101: fed 98 % of days, needs about 3 pieces a day; 3 helpers bring in about 38 % of the crop. These numbers are from before the last change ("a full table is enough for today", dawn leaves room).
- Partner and child: be near or give gifts, press "Share a home", keep food on the table; the child comes by itself. Before it took about seven things. Adults of 20 and over only.
- Swaps: up to three pictures; the last of something asks once more. Tested in node. In the browser the row fits one line and one press went through without error, but what arrived was not recorded there (goods fly to the player for a moment).
- Money: one good becomes the usual payment in 7 of 12 simulated villages (`tests/money.js`), never announced.
- Bend in the path (STORY): somebody plants a cutting, `Tales.did('tree')`, the bench waits until it stands. Node, and one browser picture.
- Browser: last run of `tests/t/film.cjs` 0 page errors; pick, carry, make, gift, copy, supper all happened.
- Five old saves loaded and ran 5 days without warnings (before the last changes).

## Broken, unfinished, untested
- Seven bowls by the fire: NOT visible in the browser picture though the test set snow and the story stage. Cause unknown.
- A neighbour at the bench looks as if standing on it. In the picture of a neighbour's bench nobody can be seen.
- Supper is dark and grass hides much of the table; the family is small and hard to make out in the dim morning.
- No fresh player has played it from day 1. Pace is one seed: first person day 31, wedding 33, first child 38, fifth person 47, tenth 73, twentieth not by day 100.
- An unplayed land got nobody by day 45 (under 7 % green).
- 40 people cost 0.8 ms a frame on average, 1.8 ms at the slow end (goal 1.5), measured on a very busy machine.
- STORY's left pocket is only talk; life lines bag, asked, draughts, barn, oneday, coat have no gesture; corners not checked.

## Next three steps
1. Play from a new game to the first child and first swap without help; see if both are understood within a minute.
2. Make the household readable: bench pose, light and free ground at the table; then find the bowls.
3. Rerun `s3.js`, `s6.js`, `old.js`, `perf.js` with the final rules, and `pace.js` with more seeds.

## Tests
In `tests/`, after `mk.sh g2`: `GAME=$PWD/g2 node oneday.js` (a day as a list), `fourdays.js`, `bend.js`, `sw7.js`, `money.js 14`. After the move here only `mk.sh`, `oneday.js`, `sw7.js` and `money.js` were rerun; others may want a save path as argument. Browser: `t/film.cjs`, `t/day.cjs` need playwright (NODE_PATH).

## Traps
- The finds table is `FIND`, not `FINDS`; the pot is `pot`, not `oven`.
- Never set `G.pantry` directly: `Wild.add` / `Wild.spend`. `Wild.gain` only arrives after `Wild.tick`.
- Unseen people run the same steps with no actor (`a` is null). A changed step must work for both.
- `Village.shows/habit` use STORY's life line ids: do not rename them.
- If no work shows by day, look at the table: when it is full they stop.
