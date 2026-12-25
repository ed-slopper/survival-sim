# START: the opening, the ways out of the ravine, and the pace of the first weeks

**What it is.** The beginning (one plant, bare hands, ledge, spring, runner vine, cave mouth) is already in the live game. New here: `patch_pace.py`, which makes plants multiply slowly by natural causes and takes the goal lines off the screen. `JOINED/w15-pace` is `JOINED/w15-food` with this patch.

**Install.** On a copy: `python3 one-plant-next/START/patch_pace.py <game folder>` (46 exact places; writes nothing unless all fit). Base: `w15-food`, or the plain live game `one-plant` (fits both). After FOOD, once only. `w15-food/src/works-draw.js` changed after `w15-pace` was made: to have the newest, rebuild from `w15-food`.

**Plants on the first screen** (middle of 12 games; tidy = a few seeds a day, eager = everything, idle = plants the first and sleeps)

| day | 3 | 5 | 7 | 10 | 14 | 21 | 30 |
|---|---|---|---|---|---|---|---|
| wanted | 1-2 | | 4 | | 10 | 25 | 50 |
| before, idle | 2 | 6 | 50 | 383 | 527 | 685 | 762 |
| before, tidy | 2 | 9 | 64 | 403 | 558 | 706 | 799 |
| before, eager | 3 | 12 | 59 | 419 | 578 | 740 | 818 |
| after, idle | 1 | 2 | 2 | 4 | 5 | 9 | 16 |
| after, tidy | 2 | 4 | 5 | 8 | 15 | 29 | 69 |
| after, eager | 2 | 5 | 7 | 14 | 25 | 62 | 131 |
| grass tiles, tidy: before / after | 2 / 1 | 4 / 1 | 86 / 2 | 562 / 8 | 579 / 35 | 586 / 225 | 567 / 601 |
| kinds, tidy: before / after | 1 / 1 | 5 / 3 | 8 / 3 | 10 / 5 | 13 / 8 | 17 / 12 | 21 / 17 |
| seeds in pocket, tidy: before / after | 1 / 0 | 7 / 0 | 12 / 0 | 17 / 2 | 23 / 6 | 34 / 10 | 45 / 12 |

**How.** Self-sowing seldom, seldomer in poor ground and in shade; young plants bear one seed; a buried seed takes 2 days (first two), then 4 to 5; a cutting only from a plant four days old, then three days' rest; an untouched fallen seed comes up by itself while fewer than four stand. What waited for hundreds of plants waits for a handful, and `Start.oneNew` keeps a day between things that come by themselves. In new games `l.part` ("% green") is 1.75 times the root of the real share.

**What a tidy player meets, by day:** 2 ripe pods, 3 leaves on the wind, 4-5 first plant of one's own, about 5 hare, 6 old blade, 7 runner sets off, 8-10 pale kind, 8-13 the ground sinks, 12-29 grey trunk, 14-16 bees, 20-24 rain, 21-29 birds, 23-25 goat, 25-33 dog, 28-31 rabbits, 30-34 stream, then one every few days; far stones about day 52-68.

**Tested, in node:** the table; way out for a purposeful player, 18 finished of 24 planned: 13 on day 27 to 35, 36, 38, 42, two not by day 46 (one of them, replayed from day 40 with the last fix, got out on day 43); saving, riding, climbing, nights in slices, an old day-20 game (keeps its old measure). **In a browser:** the beginning with mouse and with keys on a build a few changes earlier, and still pictures of days 2, 5 and 10.

**Not done or not tested.** The final `w15-pace` was not played through in a browser. The table and the way out were counted just before the last change (well tended plants hold 12% higher). **Ripe pods are too hard to see** (`saves/pods_day2.jpg`): `patch_pods.py`, run after the pace patch, draws them larger with a star glint, but nobody has seen it on screen. The rattle was never heard. Day 30 is above the wish (69 for 50); eager is just over double tidy on day 21.

**Next three steps.** 1. Run `patch_pods.py` on a copy, look at day 2, adjust. 2. Play days 1 to 10 by hand. 3. If day 30 is too green, lower `WILD` in `Soil` (soil.js); if seeds feel scarce, lower `SLOW` (systems.js).

**Scripts** (from this folder, bash): `t/remake.sh a` builds `pace/a`; `t/prun.sh a 30 1 2 3` plays the three players; `node t/ptab.js a` the table; `node t/evt.js a.tidy.1` what came when. Way out: `cp -r pace/a bot/a; mkdir -p bot/sv; D=45 bash bot/sw11.sh a; node t/tab9.js a`. `GAME=<full path> node t/brush.js` pods. Checks that need a save: `GAME=... node t/slice.js saves/pn2_d20.json` (also save2, ride, trunk, oldlife). `*.cjs` in `t/` need playwright; hands, wake and wall still hold old scratch paths.

**Traps.** `Start.fresh` already exists: a new helper of that name broke things silently. Fewer cuttings slow the way out, so tending and heaps give more now; change them together. `go.sh, join.sh, w14.sh, build.sh` and `base-game/` made the opening that is live already, and are not needed again.
