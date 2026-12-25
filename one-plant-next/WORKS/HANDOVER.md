# WORKS: handover (23 December)
**In one sentence:** pot, jug, jar and the family's table: put food in, wait, take out soup, drinks or preserves. `works.js` holds the rules, `works-draw.js` look, sound and hands, `notes.md` the details, `aside/` things that were cut (not loaded).

**Works, and how it was tested** (browser, real mouse events, simulated time, on `one-plant-next/JOINED/w15-food`)
- `tests/stranger.cjs`, 4 new games (seeds 9, 123, 5, 77): first food on day 9, 9, 16, 9; the pot shows on day 10, 10, 15, 10, 3 to 8 tiles from the start pod. Food picked after 2 to 4 taps, pot dug out by hand in 3, cooked in about a minute, taken out. No script errors. The days before were skipped by script: home plant and plots kept wet, nobody playing.
- `tests/taps.cjs`, all three vessels: a second tap within 0.35 s counts as the same tap; within 1.5 s it takes the food back; later, or after another tap elsewhere, the food stays. Something full cannot be lifted.
- Machines that run by themselves are no longer learned; a game that knows them keeps them. Lantern, dewcap and thornguard come without card or name.
- Earlier version: save and reload, a night, a person laying food on the table, 300 full jugs (rules 0.8 ms a step).

**Unfinished or never tested**
- Jar and jug: `Works.give('jar'|'jug')` works, but the tap in the PLACES rooms has not been tried together with these files. Without PLACES nobody finds them. VILLAGE has not been told that a swap may give the jug.
- Eating the soup, a real phone, controller, sounds, the table with a real family, reload of a buried pot (only its saved text was checked).
- Hive: I found nothing in the live game that ever unlocks it, so nobody can get one.
- Food keeps the name of the parent plant: fruit of "Greybane" became "Home sprout stew" (FOOD's naming).

**Install** on a copy of `one-plant` (never on `one-plant` itself, the script refuses). FOOD first, then this:
`python3 one-plant-next/FOOD/patch.py <copy>` then `python3 one-plant-next/WORKS/patch.py <copy>`
Without FOOD it runs with simple stand-in food. Not tried on w12 to w14.

**What is in `one-plant-next/JOINED/w15-food`:** a full copy of `one-plant` of 23 December + FOOD + WORKS, both identical to the files in their folders. Changed: `index.html`, `src/bag.js`, `family.js`, `main.js`, `mutate.js`, `systems.js`; new: `food.js`, `food-draw.js`, `works.js`, `works-draw.js`. Nothing of START, PLACES, VILLAGE or others beyond what `one-plant` already had. `index.html?new=1&works=1` gives a small yard to try the vessels.

**Next three steps:** 1. join PLACES and bring the jar home for real. 2. Play the first 16 days by hand and see whether food and pot come at the right time. 3. Let VILLAGE give the jug if the one in PLACES feels too late.

**Traps**
- Do not pipe patch.py into `head`: it breaks off half way and leaves a half patched copy.
- `_wk` on a land belongs to weather.js; here it is `_wks`.
- The first edible plants must grow near home, else nobody finds them (was 38 to 47 tiles away, fixed in FOOD).
- `tests/t.cjs` runs the others: `O=<copy> SEED=9 node t.cjs stranger.cjs 900x480 200`; needs Playwright, its path is at the top of the file. `join.sh` has old absolute paths.
Pictures: `pictures/one-plant/works1.jpg`, `works2.jpg`.
