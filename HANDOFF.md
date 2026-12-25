# Where everything stands (23 December, handed over from the cloud)
All cloud builders have stopped. Each part has its own one-page `HANDOVER.md`; this page wins where they differ.

## Versions
| Folder | What | State |
|---|---|---|
| `one-plant/` | the main game, same as online (`play/`) | works; old fast plant growth; none of the new parts |
| `one-plant-next/JOINED/w16-all/` | main game + ALL new parts below | starts, walks, loads a day 30 save, saves on the rope, 0 errors. **Nobody has played it.** |
| `one-plant-next/JOINED/w15-pace/`, `w15-food/` | slower growth + food + cooking; without the slow growth | tested by scripts |
| `puppet-game-out/` | claymation game, same as online (this copy is the fixed one, whatever `puppet-game/HANDOVER.md` says) | works |
| `puppet-game-out2/` | newer: people to talk to, a home to enter | short test only; packed before the rope fix, pack again |
| `pocket/out-new/`, `out-half-new/` | phone editions with the new opening | tested, not online yet |

`python one-plant-next/JOINED/join.py <new name>` rebuilds the joined game from all parts (needs Python and Node). Order: FOOD, WORKS, START pace, VILLAGE, PLACES, CAVE, LANDS, STORY. Change a part in its own folder, then join again; never edit a joined copy by hand.
Tests (need `npm i playwright` and `npx playwright install chromium`), in `one-plant-next/JOINED/test`: `smoke.cjs`, `first.cjs`, `rope.cjs`.

## New parts, all inside w16-all
- **START** slower growth: about 2, 5, 15, 29, 69 plants on days 3, 7, 14, 21, 30 (was 2, 64, 558, 706, 799).
- **FOOD** edible plants, first about day 11; eating heals. **WORKS** pot, jar, jug.
- **VILLAGE** partner and child in three steps, household helps and eats together, swaps. Money that arises by itself: NOT built (idea at the end of `FOLK.md`).
- **CAVE** spring under the farm. **PLACES** theater, baths, market hall, swimming pool.
- **LANDS** mud wall to land 2, new land 2, land that drains. **STORY** eight area stories as data; only "White stones" in land 2 can be played.

## Do first, in this order
1. **"Soft ground" misleads.** All four test players got lost on it in the first minute: smooth sand looks soft but only the dark wet earth by the spring takes the plant. Darken what takes it, walk there on a refused click. Also: the three things beside the player and the crack do not answer a click; E at the start can sleep the whole first day away.
2. **Play w16-all for real,** from waking to the first child, by `OWNER-EYES.md`. The cloud players reached only day 1 or 2 because the machine was too busy, so pacing and fun are UNKNOWN. Compare with `GOAL.md`.
3. **Way out of the ravine:** with slow growth 13 of 18 seeds were out by day 35, three on day 36 to 42, two not by day 46 (a late fix got one of them out on day 43). Wanted: day 25 to 35. Check with and without FOOD.
4. **Ripe pods are hard to see:** try `START/patch_pods.py` (never seen on screen).
5. **Does a person notice the stream that leads to the spring?** Let somebody play who has read nothing. The stream may be too faint.
6. When w16-all is good: it becomes `one-plant`, then take its rules into the puppet game (`puppet-game/take.sh`) and the phone editions.

## Known faults
- Dinner scene too dark; neighbours look as if they stand on their benches; the seven bowls do not show; swap not confirmed in the browser.
- A land left alone grows from 40 to about 1,400 plants in 40 days (measured without the slow growth).
- Foam edge of the flood looks like dotted lines. Some things never heard: all sounds.
- Puppet game: no dinner yet, chairs do not react, furniture not always where the rules place it.
- Never tested anywhere: a real iPhone in the newest state, a controller, Windows builds.

## Not begun
New lands 3 to 5; the small areas lake, hill, wells; drawing seven of the eight area stories; hospital and later ruins; warm cleft and big things to bring home from caves; money.
