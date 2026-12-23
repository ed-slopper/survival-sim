# Game plan (no name yet)
**Come back to a dead planet with one plant, and bring everything back.**

## Decided
- You are alone. Multiplayer only if it becomes a proper multiplayer game.
- You return with one plant. The world is ruins: nothing works, no power, no machines.
- You walk. Plants stay where they are rooted. You carry only a few cuttings or seeds in your pocket.
- Each place shapes how plants evolve: cold, salt, dark, dry, rubble.
- Plants multiply and spread. Hurdles hold them back, and beating the hurdles gives you a takeoff.
- Taking off beats that land. Then you start the next, harder one.
- You can try to make anything, by combining things or typing it. It must make physical sense. Once learned, it is instant.
- Lots is prepared in advance, and the game prepares more while you play. Only truly new ideas wait for the AI.
- Every item can be dropped or placed in 3D: the AI picks a ready-made shape and a texture wraps around it.
- Runs on a 12 GB card and picks smaller AI models for smaller cards.
- Much better graphics. Reference pictures will come from you.

## Story
- The mud has come more than once. Older, grander ruins lie under the newer ones.
- Writing on the walls hints at it, and nothing ever says which story is true.
- A light blinks on the horizon in a world with no power.
- Someone was sent back before you. Only what they grew is still there, at the light.
- Past the ice wall is another dead land with different rules. The world isn't the shape you were told.
- We invent our own lost empire and do not use the name Tartaria.

## The loop
Plant, solve what is holding it back, walk somewhere new, leave a cutting, come back to see what it became, make something new from it, go farther.

## Ideas still open
- Late in the game, something you grew pulls up its roots and learns to walk. Wildlife, not a companion.
- What each new land's strange rule is.
- The name.

## What the growth test showed
A simple dot map with a scripted player and numbers I tuned by hand, 4 random worlds, 140 days:
- With every hurdle solved, plants went from about 30 on day 10 to about 14,900 on day 140 (85% of the land). With none solved, about 1,400 (8%).
- Real evolution: plants in the cold place averaged 0.80-0.85 on cold toughness, against 0.18-0.34 elsewhere. With survival made random, that gap disappeared.
- Carrying cuttings did nothing until a canyon blocked the wind. Walking must reach places seeds cannot.
- Digging water channels barely mattered in the end (81% green without it). Water needs to be a tougher hurdle.
- It does not show whether playing it is fun.

## First playable version
One small land with one ruin of each kind, one plant, three hurdles, and making things from what grows. If an hour of that isn't fun, fix it before adding more.

## Playable test version (playable/)
Top-down, in a browser. Works: digging, watering, soil, cuttings, crossing two plants, gathering, typed making through a local AI, wall writing, the bee jar, the canyon, the light.
A script finished it start to end in 121 game days with a real local model (Qwen3.5 4B, on a processor only). Coat and bridge judged right, "a working radio" refused, 17 to 27 seconds each without a graphics card. One earlier run labelled the bridge a coat; describing the thing first fixed it in the next run. Three requests is far too few to call it reliable.
Not built yet: working ahead while you walk, painted textures, 3D, real sun and seasons. No person has played it.

## Change: no crafting. Genetic mutation and the seed bed (playable2/)
This replaces "try to make anything" and the crafting parts above.
- Seed bed (the generator): wet ground beside a living plant. Each press sprouts one seed. 45% fail and turn to soil, 35% match the parent, 20% mutate.
- A mutation is a gene that is copied, broken, badly timed, or switched on in a new part of the plant. Code owns what genes do; the AI names and describes the result. Words claiming a glow or thorns the genes lack are thrown out.
- Hard places wake related genes: cold wakes woolly hair, the canyon wakes curling and seed popping. Without this, 220 presses never gave the gene needed.
- Plants open the way: woolly plants let you walk into the cold, gripping plants grow across the canyon.
- Tested by script, not a person: 9 of 9 quick runs without the AI reached the light in 178 to 249 days and 44 to 441 presses. One slower run with the real AI did not finish in the tries it was given.
- Mutations took the small model 9 to 19 seconds each without a graphics card, so only 2 of 30 were ready before they were needed. The rest used plain text from the rules, and kept ones got their AI name afterwards.

## Look and helpers (playable3/)
- Decided: cozy pixel art seen from an angle, original art drawn by code, with strong lighting: sun shadows, evening beams, firelight, glowing plants, fireflies, day and night.
- You start at a small crashed ship with a campfire and two crates.
- Rootlings (proposed): little walking plants with jobs. Working now, tested by script: carry water, run the seed bed, spread soil. Waking one costs 12 soil.
- Loves of the creator to serve: Factorio (start with nothing, automate, scale up) and Prison Architect (look after little workers, plan spaces, fix bottlenecks).
- The full game has not been replayed start to end since the new art and rootlings went in.

## How plants work now (playable4/, decided by the creator, replaces tapping for mutants)
1. Stand by a grown plant and tap: plain seeds shake loose, endlessly, like a cobblestone generator.
2. Plant a seed (4 days) or a trimming (2 days). Water it every day. Two dry days in a row and it withers.
3. A **trimming** is always an exact copy. A **seed** may come up changed: about 3 in 10 in easy ground, about 3 in 4 in hard ground (cold, dark, canyon edge).
4. The **AI decides the mutation** while the seed grows: it is told the parent and the place, then picks the gene, the part of the plant and when it works, and writes the name and description. Game code decides whether that plant can live there. If no AI is running, a built-in random mutation is used.
5. Spare seeds rot into soil. Rootlings (water, gather seeds, spread soil) are held back until after the frozen tower.
- Hand-raised plants that suit their spot stay alive.
- Scripted player: 7 of the last 10 quick games without AI reached the light, in 33 to 81 days. The other three hit a limit on rounds or time.
