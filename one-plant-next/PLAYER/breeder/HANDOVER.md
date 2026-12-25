# BREEDER: how far can the plants be driven? Barely begun
**In one sentence:** one of four play tests; the task was 40 days of plant experiments, and I got to **day 2, 8 in the morning** (2.6 minutes of played time). The shared browser queue often held one command for 5 to 20 minutes, and I lost several starts to the first planting and to my own tools.

**So these questions have no answer yet:** does a change feel caused by me, are new kinds different enough, when are there too many, when do surprises run dry. I saw no new kind, no crossing, no garden. Nothing here may be used for them.

## Best moments (three, not five; judged)
1. The bush on the second morning: a tiny sprout has become something big overnight.
2. First knock gives a seed, second a leaf: click and get something, two ways to go on.
3. Water carried in the hands is seen on the figure, without a word.

## Worst moments, with the smallest cure (six, not ten)
1. "Soft ground" does not look soft: wide smooth sand refuses, only the dark wet rim of the spring took it. Cure: say "wet ground" or darken what will take it when the pointer is over it.
2. Several clicks on refused ground gave no answer at all, others said "Too hard here." Cure: a small sign on every refused click (dust puff, shake).
3. The three objects at the start did not answer to clicks from beside them. Cure: any small answer, or do not lay them there.
4. The cave shows E and looks like a way in, but E ended the day at 12:30 without asking. Cure: by day only rest a little, or a bed as sign.
5. Pouring on the first plant changed nothing I could see. Cure: darker earth for a moment.
6. The card says "Grows in soft, mild earth" on every look; not useful so early. Cure: name and state only.

## Features wanted
None. Too little played to ask for any.

## Bug (one, seen on this build)
Before the first planting, a reload puts you back at the starting spot; after it, your place is kept. To see it: load `saves/b1.json`, walk away, reload. The walk is lost, clock and day are kept.
For checking: by the morning of day 2 one plant had become two untouched (`saves/b5.json`). GOAL.md wants 1 to 2 by day 3, so this is within aim, but at its upper end.

## What is here
- `diary.md`, `curve.md`; picture `pictures/one-plant/breeder-day2.jpg` (left to right, top to bottom, day 2).
- `saves/`: b1 fresh start; b3 planted; b4 water in hands; b5 morning of day 2; **b6 go on here** (day 2, 8:00, seed and leaf planted, both dry).
- `tools/`: plays with real mouse and keys from a save. Ran once from here, on b6. Needs Node, Playwright, Python with Pillow, and bash. From `tools/`: `echo "await go(209.3,186.7);await S();await M('there');" | bash g.sh b6 - 2` gives `shots/A.jpg`. `PW` = path to Playwright if not installed there, `GAME` = path to another copy of the game (default `one-plant`).
- Nothing to install; the game was not changed.

## Next three steps
1. From b6: water both, then plant on every kind of ground (rim, sand made wet, shade, by the burning tree, cave mouth).
2. Play to day 14 and fill `curve.md`; only then judge changes and pace.
3. Go on to day 40, then a second game that aims for a beautiful garden.

## Traps
- Save and reload between commands is safe only after the first planting.
- Drawing every step costs 0.3 s; the tool draws only the last step of each stretch, so what flashes by in between is not seen.
- Walking uses the figure's position from the game, not only the picture; so "how easily does one find the way" is not tested. I searched the source only for that position (a few matching lines), nothing else.
- Spring at tile 211,185; first plant 210,186; cave mouth 196,178.
