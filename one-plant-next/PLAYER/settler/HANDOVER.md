# SETTLER: handover (23 December)
**What it is:** the "deep and long" player. **It got only to the morning of day 2 (about 2 minutes of game time).** No ravine exit, partner, child, further land or year was seen, so nothing here judges them. The asked saves for day 30, 60, 120 and 200 do not exist.
Why: the shared browser queue. In about 75 minutes three short browser runs of the game itself got through; waits were 3 to over 40 minutes.

## Diary
Three runs in the browser with real mouse and keys (waking; a walk east and north still holding the plant; day 1 with the first night). The planting, part of the walking and the first seeds were done without a browser by `h.cjs`, which gives the game clicks but shows no picture.
- Waking, plant in the arms, three things on the ground beside me. I clicked those and smooth sand: "Too hard here.", no pick-up. The hint "Click soft ground to plant it." came after about 15 seconds.
- Walked east and north for about 16 seconds: sand, a few stones, one ledge. The only soft place I found is the dark patch at the left edge of the first picture, with a small spring.
- Planted there. A drop over the plant asks for water; water can be taken up from the spring by clicking (blue in the hands). I did not see the plant take it.
- Clicked the crack in the ground: nothing. Slept in the hollow by late morning of day 1.
- Day 2: "The coloured seeds are ripe. Knock them loose." Two seeds, two tufts of common grass, and an axe in a tree next to the plant (known from its hover name, not from a picture).

## Curve
| Day | Game minutes | Stage | People | New things | Pull (judged) | Empty |
|---|---|---|---|---|---|---|
| 1 | 0 to 1.7 | waking, planting, first sleep | 0 | plant, spring, crack, hollow | 6 | about 16 s walking with nothing new |
| 2 | 1.7 to 2.1 | first two seeds | 0 | seeds, grass, axe | 7 | not measured |

Minutes and counts are measured; pull is a guess by an AI, which does not feel fun.

## Best (three, not five; judged)
1. Waking on red cracked ground with the plant in the arms.
2. The only dark, wet, green spot in a dry land is found by eye.
3. Next morning: ripe seeds and an axe beside the plant, one thing to do and one to wonder at.

## Worst, with the smallest cure (four, not ten)
1. Smooth sand looks soft but is "too hard". Cure: make the wet patch reach further into the first picture, or darken only ground that takes the plant.
2. The three things beside me did nothing when clicked with the plant in the arms. Cure: a small nudge or sound, so one knows they can be had later.
3. The crack invites a click and gives nothing. Cure: a sound, a pebble falling.
4. Sleeping is possible at 11 in the morning of day 1, so the first day can be over in under two minutes. For the owner to decide.

Features wanted: none, too little played. No bug proven. To check first: on day 2, with free hands, clicks at the places of the three things (tiles 210,206; 211,207; 206,207) picked up nothing. I read those places off a picture, so I may have missed them. Save: `saves/day2-morning.json`.

## Files, how to run
Player tools only, nothing to install into the game. They play `one-plant` as it lies in the project folder and do not change it.
- `node h.cjs day2-two-seeds out example.js`: no browser needed. Tested here after the move.
- `node p.cjs day2-two-seeds out a_ "w 1;shot 0;at 195 207;w 2;shot 1"`: real browser and pictures; needs Playwright, and `shots/` made first. It worked in the cloud; this copy, with its paths changed for the PC, was not run. `python sheet.py a_ 3` joins the pictures.
- Saves in `saves/`: day1-waking, day1-planted, day1-planted-far-west, day2-morning, day2-two-seeds.
- Picture: `pictures/one-plant/settler-day1.jpg`.

## Next three steps
1. From `day2-two-seeds`: pull out the axe, sow the two seeds, try the three things and the crack again, with pictures.
2. Play on to the way out of the ravine (aim: day 25 to 35) and keep a save every ten days.
3. Then partner and first child: count the steps, and note what was not understood without help.

## Traps
- `h.cjs` starts you at the hollow (206,195) whatever place was saved; the browser puts you back rightly. Not a fault of the game.
- `h.cjs` cannot press menus or show pictures; look at anything new in the browser.
- A day lasts nine minutes if not slept away: a year needs the browserless way for the quiet days.
