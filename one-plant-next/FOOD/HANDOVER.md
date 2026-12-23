# FOOD: some plants can be eaten, eating heals
**What it is:** edible plants that arise by themselves, food and drink made from them, eggs and milk, and one supper a day for the household. Rules in `food.js`, pictures in `food-draw.js`, `patch.py` puts both in. Law: `SIMPLE.md`, then `FOLK.md`, `MACHINES.md` (newest blocks win).

## Works, and how it was tested
- A plant may begin to bear fruit, roots, beans, nuts, leaves or gourds (`look.eat`); children drift. The chance climbs daily until something bears, the first patch comes near the pod. Birds and hares carry seeds, so a bearing kind holds its ground.
- Bots without a browser, START's pace of 11:10 (32 places), 34 days: earlier food.js, 24 games: first edible day 8 to 24, middle 12 to 13, 18 of 24 by day 15, all 24 in the end. Last rules, 14 finished of 15: day 8 to 18, middle 11. Live game without FOOD: 6 of 24 ever had one. Numbers in `test/numbers.txt`.
- Food for the household (only 3 saves, simulated day 30 to 100, winter included; a dead plant was resown): 16 plants near the house fed 4 people every evening, 6 people on all but 4 evenings in one save; 8 plants (2 saves, slightly older rules) fed 4 people on a third to two thirds of the evenings.
- Picking, drops, names, bag, eating, laying food down, supper, saving and loading an old save: tried in a real browser once, with an earlier state of the same day. Together with WORKS (table): node only.
- `Food.turn(id,'jug'|'jar'|'pot',days)`: wine, cider, ale, jam, pickles, preserves, compote, soup, stew, pie, punch. Drinks get better from day 8, nothing spoils.

## Broken, unfinished, never tested
- **Way out of the ravine:** the live game ended day 23 to 35. With the new pace and FOOD: day 27 to 33, but 5 of 15 runs were not out by day 34 (up to two of them were stopped before the end). With and without FOOD on the same pace was only begun (4 runs each): not proven that FOOD changes nothing.
- Beans were made yellower and bigger and nuts browner after the last picture; the falling shower, birds pecking, baskets by doors and the shelf indoors were never seen well in a picture. `pictures/one-plant/food.jpg` shows the state before that.
- Milk by stroking, eggs, and the lines people say: never tried. Phone version, controller: not done.
- VILLAGE was only agreed by message (`Village.on`, `Village.ate`), not run together.
- Trees that bear are only drawn with fruit where the game shows them fully grown.

## Install
On a copy of the live game: START pace first (`python3 one-plant-next/START/patch_pace.py <copy>`), then `python3 one-plant-next/FOOD/patch.py <copy>` (8 replacements), then WORKS. FOOD also fits the live game alone. It writes nothing if a text does not fit.
Tests: `test/all.sh <game folder> <name> 34 1 2 3`, `node test/an.js <name>`; `GAME=<folder> BED=16 node test/hsim.js test/sv/pace2_d30.json 100 1 4` (household of 4). Pictures: `GAME=<folder> node test/sheet.cjs` (needs playwright and a folder `test/pic`; also `near.cjs 2`, `stage.cjs`, `play.cjs`).

## Next three steps
1. Look at it in a browser near a bearing patch: are ripe beans and nuts seen at once? Then play one game to the first soup.
2. 24 games each with and without FOOD on the final pace, to day 38: compare the day of getting out.
3. Household with VILLAGE and WORKS together: table, supper at 18:30, helpers.

## Traps
- `mutate.js quiet()` gives a rare kind's number to a new one and turns its plants into the parent: first foods vanished overnight. The patch protects bearing kinds.
- Species numbers are used again: a food keeps its own record (`G.foods`), never a species number.
- A living tile is not always drawn; only `Flora.shown(l,i,s)===3` can be seen and picked. Planted ones (`l.root` above 150) always are.
- The scripts in `test` were moved from another folder; the browser ones were not run again since.
