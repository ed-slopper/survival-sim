# Plants you can use with your body

Code: `src/use.js` (the machine) and `src/uses.js` (about 430 lines of data). New games only. Nothing here is announced: no label says what a plant does until the player has seen it do it once.

## What a player can already do with plants, before this

| What | Noticed? |
|---|---|
| Walk into it and shake it: leaves, seeds, fruit fall | Yes, it is the first thing one learns |
| Pick fruit, collect nectar, cut trimmings, plant them | Yes |
| Climb a grown tree beside a ravine wall | Yes, once a wall is in the way |
| Grown gourd as a bucket, rope, glow and resin for the caves | Yes, but only for those who planted that way |
| Hold a plant in the hand and set off its habit | Yes, in a fight |
| Habits set off by touch, water, notes, light, passing by | Partly. Most run by themselves and look like weather |
| Links between plants (one warms, the next opens) | Hardly ever. No sign shows the cause |
| Launch, bounce, pull (habits) | Rarely. They act on mud creatures far more than on the player |

Weak point: plants act, the player watches. What was missing is a plant one stands in, on, under, or takes hold of.

## The rule

A use is one line: **verb + trigger + strength (young, old) + part + price + what follows**. Every verb is programmed once. Any verb goes with any trigger that suits it, and any of them may be followed by a second one. So a changed child can be something nobody wrote down: a leaf that carries over water, and rings when stepped on.

- One key, the usual one. Its small sign shows only while something can be done there.
- Walking into a climbing vine at a wall climbs it. Old stems hold; the thin new end tears after it has carried once. Going down is always possible.
- The shape shows the use: a bowed pole throws, a hanging runner climbs, a pad floats, a room of leaves is slept in, a horn sounds, a jug holds water.
- A price: tired for a while, thirsty, brittle, used up for two days, stings. A stinging one shows its thorns.
- Nothing carries the player to a place without a way back. This is checked before the throw, not after.
- What a plant did is kept in its page only after the player saw it.

## Verbs

Body: climb, fling, bounce, swing, glide, ride (slope, water, wind), tunnel, swap, pull, push, grip, pace.
Ground: float, bridge, wall, break, lead, store, freeze.
Shelter: shelter, bed, wear, hide, feed.
Matter: light, dark, warm, cool, wet, dry, mist, soil.
Sound and signs: sound, echo, hush, find, tell, mark, count, show.
Others: grow, ripen, spread, join, call, repel, sleep, slow, give, catch, follow.
Odd: copy, move, remember, tame, know, revive, mast.
Carried or thrown: hand (goes on working while carried), lob (a pod that works where it lands), boon (changes the eater for a while), wear.
Exchange and memory: trade, present, liking, record, replay, trail.
Together: pass (from one to the next), twin, instep, employ (the animals do it).
Truth: knock (sounds different the nearer the truth is), seer, reveal, guide, beam.
Ground and time: turnto, pump, pulltime, shade, haul, blow, fetch, decoy.
Shape and fellowship: change (flat, hard, tall or shut for a while), pair, sort, tune.
After death: husk (a dead vine stays as a ladder, others as a hut or a raft).

Triggers: always, use, hold, step, stay, near, sound, rhythm (three even taps), wind, rain, dry, frost, warm, light, dawn, dusk, night, animal, foe, watered, cut, stone, noon, a set hour, spring, winter, many of its kind together, beside its own kind, behind your back, for someone who was good to it, running past, passing with full hands, a hurt nearby, knocked, stroked, leaned on, its own death.
Plants hear each other: a note, light, warmth, water, cold or a push from one sets off the next, four links deep at most.

## Where they come from

Never a day in a calendar. A changed child of a plant may be one of them. How likely depends on how strongly its place speaks (wall, brink, wind, dry, wet, cold, dark, stone, water, old soil), what it grew beside, and what was done to it (trodden, cut, watered, shaken, played to). The longer nothing new has come, the likelier. Rare and strange lines wait until the player has found several others.
Of all the lines, the program picks eight that fit this plant and place, two of them quite free. The model chooses among those eight, and says when it happens, what follows and how strong. Without the model the program does the same by chance. The whole list is never sent.

## Adding a verb

One entry in `V` in use.js: `verb('name',{p:'plain phrase', plan:[shapes], on:[triggers], fire(c){...}})`. It may have `state:1` (lasts), `take:1` (is carried), `tick(c)` (near the player only), `tiles(c)` (water that bears), `need(c)`. Then lines in uses.js can use it, and `t/all.cjs` must get one check for it.

## Names without the model

A new kind first gets an ordinary plant name. When the player has seen what it does, it gets its real one, made from the same parts as the use: when it happens and which part does it (Frostbell, Knockpod, Lampreed). So every combination has a fitting name, and no name gives anything away beforehand. The phone version needs nothing else: choosing, varying and naming all run without a model.

## Not built yet

gate, room, merge, build, learn, fire, heirloom, ground, raised, ages. Their lines wait in LIST/uses-next.js. A vine carries sixteen tiles at most, so the twenty high walls cannot be climbed.
 It grows about one tile a day, so eight tiles take a week and sixteen two weeks. No vine hangs in the mouth of a cave. A plant with a use stands full after 24 days of growth, not after months like a tall tree.
