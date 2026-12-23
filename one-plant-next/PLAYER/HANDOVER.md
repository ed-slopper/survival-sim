# PLAYER: playing through the owner's eyes. Stopped early (23 December)
**How far it really got: 65 seconds of play, day 1, one new game.** The target was day 14, then the way out. Nothing after the first minute was played: no second plant, night, cave, seed, people or family. So there is no curve, no "five best" or "ten worst", and nothing here says whether plants multiply too fast. Cause: the shared browser places had waits of 5 to 20 minutes per visit, and part of the time went on building the player tool.
Pictures come from a browser stepped by hand, not running live, so smoothness, sound and speed were not judged. An AI does not feel fun; "judged" below is a guess at the owner's view.

## Diary (measured: seconds of play)
| Second | What happened |
|---|---|
| 0 | Title and maker page; "Pick for me" exists, I pressed only Begin. |
| 1 to 5 | Lying, then standing, plant in arm; three things on the ground, a spring in sight at the right. |
| 6 | First click on the ground: "Too hard here." |
| 16 | "Click soft ground to plant it." |
| 20 to 26 | Clicked the three things. First click walked me there, clicks on two of them then did nothing one could see. |
| 27 to 51 | Clicked smooth orange ground at several spots: refused, three times with "Too hard here." |
| 51 to 55 | Clicked the dark bed at the spring: walked there and planted by itself. |
| 57 to 62 | Clicked a thing far off: walked there and picked it up. A cave mouth is in sight from the plant. |
Two tips read in 65 s. Lost: about 35 s (16 to 51). Nothing else was measured.

## What hurt, with the smallest cure
1. **Smooth ground looks soft but is refused.** The tip says "soft ground"; the smooth orange patches look softer than the cracked slabs, only the dark bed by the spring took the plant. Picture: `pictures/one-plant/player run, soft looking ground refuses the plant.jpg`. Cure: name what the eye sees ("dark ground"), or let the bed glow or the leaf lean toward it while the plant is in hand; better without more text.
2. **A refused click does not walk.** With the plant in hand, a click on hard ground gives dust and a text, no step (seen; and so in `src/start.js`, the click wrapper about line 591). Cure: walk there as well.
3. **Things on the ground seem dead while the plant is in hand.** Two clicks right beside them gave no sign. `src/start.js` about line 602 refuses most things while holding, silently; I read this only after stopping. Cure: pick up into the bag, or a small shake of the head.

## What worked (judged)
- Spring, dark bed and cave mouth lie close together: something in reach, something in the distance.
- Once the right spot is clicked, walking and planting go in one click.
- The single green leaf on the dark bed stands out well: `pictures/one-plant/player run, first plant in the dark bed.jpg`.

## What is here
- `saves/day1_65s.json`: day 1, plant in the ground, one thing in hand. This is the tool's own form (browser storage under `ls`), not a plain game save.
- `tools/p.cjs`, `do.sh`, `m.py`: player tool; plays by real mouse and keys, steps time, logs new texts, takes pictures. Needs Node with Playwright, Python with Pillow, a Unix shell. The version run here had other paths; **this moved copy and its last changes (exact click aiming, wait before saving) passed only a syntax check, never a run.**
- `breeder`, `wanderer`, `settler`: belong to other players, not to this run.
Nothing to install; the game was not changed.

## Use of the tool
In `tools`: copy `../saves/day1_65s.json` to `cur.json` (without it a new game starts on the maker page), then `bash do.sh "w 2;shot x1"`, look at `s/x1.png`, decide, go on. Commands: `w` seconds, `click x y`, `hold d 2`, `press key`, `shot name`. A session ends and saves after 100 s, or 35 s without a command.

## Next three steps
1. Run the tool once on the PC and check that save and go on works after its changes.
2. Play run 1 from the beginning to day 14, then write the diary, `curve.md` and best and worst lists that OWNER-EYES.md asks for.
3. Only then run 2 (way out, day 25 to 35); for later looks there are saves in `one-plant-next/START` (d5, d15, d30), made by others.

## Traps
- `Game.manual` leaves out the finds at the beginning unless `window.START_HANDS=true` is set before loading (the tool does).
- The camera is moved inside `Game.draw` and follows the mouse a little. If you skip drawing to save time, the camera lags and clicks miss. One missed click at second 63 was this, not the game.
- After loading, the picture is dark for about 2 seconds.
