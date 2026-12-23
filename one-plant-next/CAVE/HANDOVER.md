# CAVE: caves, light, and the water under the farm
One sentence: open a spring below, water comes up above.

## What is whole
`patch_under.py` in this folder is the newest and complete one (27 replacements, 1 new file). In it are: the runnel on the floor (now a real little stream, darker and quieter than in an earlier try that looked like neon), the wet dripping crack with pale roots of the player's own plant, the big burst (rumble, flying mud, white-blue sheet of water that lights the cave, foam, floating things), being lifted into your own field, the ground heaving above before it breaks, plants greening in a ring for some minutes, the flood calculated in slices, the places built bit by bit on the way there, and the passages of `PLACES` for caves nobody has entered. `spring_sheet.jpg` shows exactly this version (one land, highest quality).

## Install
On a copy of `JOINED/w14` (light and seen patches are already in it):
`python3 one-plant-next/PLACES/patch.py <copy>` then `python3 one-plant-next/CAVE/patch_under.py <copy>`
The order of the two does not matter, and mine also works alone (then all caves keep the older passages). It writes nothing if one text does not fit. Not tried on w15-food or w15-pace.

## Tested
- Without a browser: whole way from crack to spring, saving and loading, in 3 new lands and 1 old save (d30) with this exact version; another old save (j3s) and more lands one version earlier. No errors. The way out stays open, the spring stands exactly above.
- 40 lands: crack reachable, in about half after digging soft mud. 90 caves with new passages: all came out. Old caves: 8 seeds, unchanged cell for cell.
- A blind program raised the water in 18 of 18 lands, in 7 to 23 minutes from entering the second cave. It taps whatever is near and does not notice the stream, so it says nothing about people.
- Browser: one land with this version, without the PLACES patch, no errors.

## Not done, not tested
- No person has tried it. The blind test by WANDERER was not started and `JOINED/w15-spring` does not exist.
- Lowest quality and phone: only seen before the new trail and burst. Sound: never listened to. Less motion setting: respected in code, not looked at.
- In the browser: caves with the PLACES passages (only seen as text maps), second and third spring, walking out during the flood, demons in these places.
- Time per frame: flood about 0.1 to 0.5 ms for the rules on average, drawing about 0.9 ms during the burst (before the last look changes). Single longer frames came up on a very busy machine; measure again.
- Useful big things to bring home, the warm cleft, nests: not begun. For the warm cleft WORKS offers `Works.heat.push((land,x,y)=>0..1)`.

## Next three steps
1. Install on a copy, play it once with sound, and let someone who has read nothing try it.
2. If the stream is overlooked: in `under.js`, function `runs`, raise `g=.2*` to about `.28*`. The foam edge still looks like dotted straight lines (`rows` and the foam part of `draw`): make it uneven.
3. Only when that is fun: the warm cleft, in the same way as the spring.

## Working on it
- `under.js` is the whole spring, rules first, pictures after. `cave.js` is made from `part1,2,3,5,4.js` and `shader.js`: edit those. Changes to water, gl, main and index.html lie in `merge/changed/`. Then `bash build.sh` makes `cave.js` and `patch_under.py` again. The base is always `JOINED/w14`; if w14 changes, the files in `merge/` must be made again.
- Tests in `tests/`: `GAME=<absolute game folder> node tests/und.js 1 3` (add a save file as last word), also `naive.js`, `g42.js`, `pl.js`, `slices.js`, `shape.js`. `un3.cjs 9` takes pictures and needs playwright. Copies of und, pl, g42, naive and un in this folder itself are older: use the ones in `tests/`. `cave.js` here is the working form; the patch carries the one merged with w14.

## Traps
- Land making uses random numbers: fix them before comparing anything.
- A save remembers per cave whether it has the new passages (`land.ex.cave[id].nw`). `Places.cave` must keep giving the same result, or caves people have dug in will move.
- In the cave picture, dampness above .95 means "nothing under you": keep below.
- A light in `Juice.flash` is measured in tiles, not pixels. Too much glow turns water into a white ball.
- The spring above appears only when somebody comes near on the same day, or quietly the next morning.
