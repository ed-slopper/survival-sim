# One Plant: the generations update. Shared plan and contract

Read this fully before you write anything. Game code: `/home/user/game-plan/one-plant` (plain classic scripts, one shared global scope, no modules, no build). WebGL2 lighting engine + DOM UI. 16 px tiles.

## What the owner asked for (keep to it)
- Cozy, beautiful, NOT washed out: rich deep colour, real contrast. They love the art and light so far.
- **People need soul.** Now they are bulbous, chicken-necked and ugly. Should look like a 20-year-old man drew them, not a 13-year-old girl: grounded proportions, shoulders, stance, attitude, weathered clothes, strong readable silhouettes. Still cozy. Not chibi, not grimdark, no copying of another game's characters.
- Dig up a **futuristic capsule** with a sleeping person further into the game. Love, home, children. Children have changed stats and **genetic adaptations**, better or worse. Children cost resources. A grown child can be **played** ("become the kid"): this replaces levelling up. No partners closer than fourth cousins, so more capsules must be found. Over time the world fills with generations living on their own.
- **Efficient AI**: people live by cheap rules; only when you visit does the AI put into words what they have been doing. Never any waiting.
- Relationships, dramas and problems between people, everywhere, without lag.
- About 100 different characters (wizard, shopkeeper, big ones, old ones...) that descendants are matched to; the AI later adds backstory.
- Houses with **interiors**, generated per family, with personality.
- **Dig up steps, walk down, and the place underground just fades in around you.** No map loading feel. Temples, and our modern world gone to ruin. Dangerous.
- Plants of every type: trees, big plants, thorny plants, cactuses, fruit trees... and it all starts from **one crappy little plant**.
- Really good music and sound, using local sound AI.
- Think about what humans naturally love: hunting, gathering, fire, cooking, food, shelter, making tools, exploring, love, children, tribe, stories, status, experimenting.
- Standing rules: no 3D scenes; minimal screen, no nagging, introduce one thing at a time; no crafting recipes menu; player never waits for AI; shaking a plant gives plain seeds, mutation comes from place + AI; walk, no vehicle; setting after 19 January 2038, the mud came more than once; the old empire is invented and never called Tartaria. Do not copy names, characters or art from existing games.
- Romance is only ever between adults (20+), gentle, fades to morning. Nothing sexual, ever.

## Player-facing words
Plain, short, dry humour, warm. No poetry, no em dashes, no "whispers of", no lore dumps. A 14-year-old must understand every sentence.

## Time and age
One game day = 9 minutes awake, less when you sleep. Children grow one year a day until 20 ("Children grow fast here. Nobody knows why, the clocks are no help."). After 20, one year every 3 days. Elders from 60. People pass away peacefully between 75 and 95 and a tree is planted for them. The player is never killed by age: from 70 they get slower and the game suggests carrying on as a grown child.

## Data shapes (exact)
Look `k` (used by personArt, everything optional has a default):
`{skin:0-5, hair:int, hairC:hex, eyeC:hex, top:int, topC:hex, pantC:hex, hat:int, hatC:hex, body:0 lean|1 soft|2 broad|3 heavy|4 wiry|5 tall, me:'she'|'he'|'they', face:0-7, brow:0-3, nose:0-4, beard:0-6, extra:[strings], cape:hex|null, seed:int}`
Existing indexes hair 0-8+, top 0-4, hat 0-5 keep their meaning; new styles are added after them. `extra` words: 'glasses','goggles','eyepatch','scar','freckles','wrinkles','pipe','scarf','apron','toolbelt','backpack','staff','bandolier','necklace','gloves','bandage','tattoo','earring','shawl','lantern','bow','book','satchel','robe','armplate'.

Person (plain JSON, lives in `G.people`, array; `P(id)` finds one):
`{id, name, fam:string, me, look, arch:string id in FOLK, born:day, age0:number, mum:id|0, dad:id|0, mate:id|0, kids:[ids], home:id|0, land:n, dead:day|0, stats:{str,spd,hands,wits,luck,heart,charm} (1-10), gen:{same keys:[a,b]}, adapt:[ids in ADAPT], traits:[2 ids in TRAITS], job, ties:[{id,k:kind,w:-10..10}] (max 7), log:[{d:day,e:event id,o:other id,x:extra}] (max 12, newest last), prob:null|{k,o,d,stage}, love:0-10 (with player), met:0|1, seenDay:day}`
Player: `G.self` = person id. `G.look` is always that person's look.
Home: `G.homes` `{id, land, x, y (door tile), kind, seed, fam, by:day, items:[{t,x,y,v}]}`

## Files and owners. Only write your own files. Never edit someone else's
| File | Owner |
|---|---|
| `src/people.js` (new `personArt(k,dir,f,pose)`, `portrait(k,mood)`, `randomLook(r)`, `childLook(a,b,r)`) loaded right after art.js, redefining the function of the same name | PEOPLE |
| `data/folk.js` + `data/life.js` (FOLK, TRAITS, dialogue banks, events, problems wording, names) | FOLK |
| `src/family.js` (Family: sim, genetics, kinship, love, children, becoming, drama, lines for the AI) | FAMILY |
| `src/homes.js` (house exteriors, interiors, furniture art, placing) | HOMES |
| `src/vaults.js` (dig-up steps, underground places, traps, art) | VAULTS |
| `src/flora.js` (plant forms, trees, cactus, fruit) | FLORA |
| `src/wild.js` (hunting, fishing, food, fire cooking, tools) | WILD |
| `src/sound.js` + `audio/` (music, effects, ambience; replaces `Juice.sound`, `Juice.music`, `Juice.wake`) | SOUND |
| `src/space.js`, `main.js`, `ui.js`, `systems.js`, everything old, `index.html` | LEAD |
Load order: book, folk, life, core, gl, art, people, flora, genes, world, ai, juice, sound, systems, story, space, homes, vaults, wild, family, ui, main. Avoid top-level name clashes: prefix or put helpers inside your object. A second top-level `const` with an existing name breaks the whole game; `function` can be redefined. Use grep first.

## Hooks: your object may define any of these; LEAD calls them
`X.init()` after a game starts or loads (create missing G fields; old saves must still load) · `X.morning(land)` each new day · `X.tick(l,dt)` each frame (l = current place; be cheap) · `X.draw(l,view)` view=`{x0,x1,y0,y1,t,night,wind,lit,cam}` using GL.sprite/GL.light, depth sorted by y · `X.thing(o,l)` returns `{t:'yourword',x,y,own:X,name,sub}` for what is under the mouse · `X.do(T)` when it is clicked in reach · `X.block(l,x,y)` true if a tile is closed to walking (also set l.solid when you place things) · `X.save()` not needed if everything lives in G as plain JSON.
At the end give LEAD: a list of hooks used, any call needed from old code, and any new G fields.

## Space (src/space.js, written by LEAD, read it)
`Space` is a small map with the same fields the engine needs. `Space.enter(space, x, y)` dims the world around you while you keep walking, swaps, and lights up the new place. `Space.leave()` goes back. While inside, `G.deep` is the space, `space.kind` is `'home'|'vault'|'mine'`.

## AI
`Muse.job({key, sys, user, schema, max, ok(j)->bool, done(j)})` queues background work, low priority, one at a time, deduplicated by key. `Muse.want(job)` puts it at the front. Always have hand-written words ready to show instantly; if the AI result arrived earlier, use it. Must work with a 2B model: tiny prompts (under 250 tokens), short JSON, facts given, model only words them. Test server may not be running; do not start one unless you are told to.

## Testing and machine
4 slow cores shared by nine workers. Playwright chromium works (`require('playwright')`, no install). One browser at a time each, scripts under 60 s, close it. Test on your own copy of the page (`/tmp/claude-0/s/948338513693/scratchpad/<OWNER>/`), reading game files by absolute path, so an unfinished file of a neighbour cannot break you. LOOK at your pictures at 3-4x zoom, judge them harshly against the owner's words, and redo what is not good. No model names, personal details or account names in any file. No git commands.

## Calls between parts (exact names)
- PEOPLE: `personArt(k,dir,f,pose)` returns a baked Sculpt sprite, feet at bottom centre, any size up to 32x48 (same size for every pose of a person); poses '', 'lift','swing0-2','sit','sleep','bow'. `k.age` 'baby'|'child'|'teen'|'adult'|'elder'. `portrait(k,mood)` 64x64 baked sprite for the talk box, mood 'calm'|'happy'|'sad'|'angry'|'love'|'worried'. `HAIRN`, `TOPN`, `HATN` name lists for the character maker.
- FOLK: `FOLK=[{id,n,look:{partial look or arrays to pick from},st:{stat leanings},likes:[..],hates:[..],job,sells:null|[..],says:{hi:[],talk:[],love:[],sad:[],angry:[]},back:[short seeds for a backstory],land:null|n}]`; `TRAITS={id:{n,like:[ids],clash:[ids]}}`; `EVENTS`, `PROBLEMS` (wording with {a} {b} {x}); `NAMES={he:[],she:[],they:[],fam:[]}`; `ADAPT={id:{n,d,from:'cold'|'salt'|'dark'|'dry'|'deep'|'wind'|'mild',good:{...},bad:{...}}}`.
- FAMILY: `Family.wakeSleeper(seed,land)` -> person; `Family.age(p)`; `Family.kin(a,b)` true if closer than fourth cousins; `Family.around(l)` people in this place with x,y; `Family.talk(p)`; `Family.become(id)`; `Family.look(p)` look with age set; `Family.gift(p,item)`; `Family.apply()` puts the played person's stats and adaptations onto G.
- HOMES: `Homes.grow(land,fam,seed,arch)` -> home (finds a good spot, places it); `Homes.enter(h)`; `Homes.room(h)` -> Space; `Homes.at(o,l)`.
- VAULTS: `Vaults.seed(land)` hides steps in a land; capsule room calls `Family.wakeSleeper`.
- FLORA: `Flora.forms` list; `Flora.art(look,stage,v)` returns a baked sprite or null if not its form; `Flora.food(look)` -> fruit id or null; `Flora.fruitIcon(id)`.
- WILD: `G.food={berry:0,fruit:0,meat:0,fish:0,root:0,meal:0}`; `Wild.eat(kind)`; `Wild.icon(kind)`; tools `bow`,`rod`,`spear` as toolbar items through `Wild.tools()` -> [{k,ic,t,n}], `Wild.use(k,o,first)`.
- SOUND: `Juice.sound(name,k)` keeps every old name; new names for all owners: 'door','creak','capsule','cry','laugh','baby','kiss','bow','splash','reel','bite','cook','eat','fire','steps','stone','trap','chop','fall','wind','talk' (k = voice pitch), 'sad','quarrel','birth','goodbye','fruit','roar'. `Sound.mood()` picks music itself from G.

## After message 49 (22 Dec)
- People restyle: owner must PICK a style (A-H on the pin board, artifact 96640aad-9fec-4de4-9ba8-b59a70c0c1de, marks in db collection "marks"). REMIND them when they are back. Do not restyle the whole game before the pick.
- Three menu/lettering looks on the board too. Buried places: full-size cinema, carpet, big arcade.
- Keep adding pins (pictures AND sounds): edit pins/pins.json + pins/mk.py, publish_files patch.
- 22 Dec: designs A-H done, pinned and sent (pictures "human designs 1/2.jpg"). My pick E (runner-up D; F avoids faces). Code in scratchpad/STYLES/A-H.js, copied to one-plant-styles/. Every style is hand-posed: after the pick it needs 8-10 base bodies, 3 directions, 4 walk frames, portraits, and taller doors for A,B,D,E,G,H (C and nearly F fit).
- OWNER'S PHONE: iPhone below iOS 26.2, Brave browser, WILL NOT update. Pin board must stay ONE plain page: no capabilities, contract "0.0.0", data: images, old-safe JS. Always also push to GitHub branch claude/pins (pins/push_pins.sh) and send pictures in chat.
- Menu looks 1 Dug up (my pick) 2 Field notebook 3 Picture House: files in one-plant/ui, index.html lines in the UI report; waiting for owner's pick.
- Owner CHOSE a menu mix (circled): clock+toolbar from Dug up, talk box from Notebook, hearts+plant card from Picture House, carpet border only for special places. "Dug up is a bit too regal" (so no blackletter). Built as ui/mix.css, default in ui/skin.js, joined in index.html. People style still not picked.
- Owner likes the EMBROIDERED title look; 12 name patches sent (names/sheet.py). Asked to unify UI: ui/make/mix.py = one recipe. Awaiting: people letter, name.
- Owner's people pick: likes A and D; A too realistic, D too weird/creepy -> in-between style AD being drawn (agent aca15...). Show A, D and AD together (picture in chat + GitHub board). 
- TONE (owner, 22 Dec): "keep the quirk chungus to a minimum, there can be humor and stuff, I just don't want quirky stuff". Dry humour from people ok; no random/whimsical/cute gags in text, props, names, films, sounds. Applies to everything from now on.
- Names: owner likes the 'Stardew Valley' recipe (soft made-up compound + plain place). 10 sent (names/sheet2.py); my picks Moonsilt Hollow, Sunfallow, Everfallow.
- TONE refined (owner): quirk IS fine; not millennial humour / Jim Carrey over-exaggeration. Odd but deadpan and true = good; zany, loud, random, winking = cut. Name: owner will decide after playing, do not raise it again.
- AD mix done (one-plant-styles/AD.js + AD-source), sent with A and D. Await owner's yes / 'more A' / 'more D' before restyling the game.
- Sound done: 15 tunes, 150 fx, 6 ambience in one-plant/audio; source in one-plant-sound-source; phone samples pins/snd.py. If the game is ever SOLD the owner must register free at stability.ai/community-license. Unheard by any person.
- AD people are IN THE GAME (figures.js, StyleAD.lean dial). Fixed: a partner's unsolved problem hid the love/child buttons; capsule partner waits 40 days. Real-click test of naming + Carry on passes (grow/carry.cjs).
- OWNER CONFIRMED: likes the A+D mix. People style is FINAL (lean 0). Next: visible adaptations, long generation runs.
- Ground now reacts to buildings (world.js hugs/lush, gl.js hug): grit, trodden earth, weeds; straw until 8+ plants alive. Not yet pushed: figures being edited. TODO: ivy on ruins and ship is green on day one, conflicts with 'one plant'.
- Ground v2 modelled on Stardew: silhouette shade band (sprite opt band:n), own-colour ground, lawn() to walls, corner bushes, stepping stones, thin brown rim, dryArt vines on day one. Owner feedback on sound: voices warbly, title too slow/medieval; FUTURE setting. Env is now 'survival-sim'.
- MUSIC direction (owner): old tunes sound like phone alarms + medieval + plain. Want mix of Stardew Valley and C418/Minecraft: soft piano, space, real melodies, warm synths, future. All 15 to be replaced; first title, green, dust for approval.
- Inherited adaptations now visible (source AD-source/09d.adapt.js); game pushed with ground v2.
- Sound: new title/green/dust + voices A(default)/B/C sent to owner, switch in Settings.  jRhodes3d credit in Settings.
- OWNER DECISION: voice A is FINAL (default). MUSIC IS FROZEN: do not add or redo any music unless the owner asks. The other 12 old tunes stay as they are.
- Buttons/tabs/arrows redrawn as sewn felt patches (ui/make/cloth.py -> ui/mix), font Sansita Swashed 700 for everything you press; names and headings keep the handwriting. Awaiting owner reaction.
- Owner: button stitching was too harsh -> thread now SOFT=.3 toward felt colour. Keep trims quiet, words first.
- VIDEO: scripts to film and cut the labelled one-minute video kept in game-plan/video-maker (play, film scenes, cut.py). Bot played seeds 71/72: 51% green by day 27/29; village, family, hunting and capsule scenes were set up by script.
- 22 Dec, big pass ordered by the owner ("blow my socks off", "massive amount of agents"): new story canon in STORY.md, split in WORK.md. Owner's seed idea: frozen people are backups from the war with the AI; they hacked the same AI to design the beds; they were not sure it would work. Logo: no heart, nothing phallic, not soft. Toolbar: real knit, no dashes. VIDEO: do NOT remake it yet.

## 22 December, second pass
- Logo 3 (plant splitting the cloth) and plain corded knit toolbar are in. Dashes gone everywhere.
- Seeds swell and ripen on the plant at random; one upright, one-armed knock drops them; they wait on the ground. No kneeling, no two hands, no sway.
- Planting only in living dirt, never stone. Plants wake the soil around them; animals later.
- Story canon in STORY.md; about 280 pieces, 100 child questions, 138 villager lines, 8 films, 3 endings. Edited by an outside reader.
- Chopping: wedges, chips that stay in the grass, trees fall and break. Wood feeds the fire. No crafting.
- Joined in the live game: story, films file, chop, carpet, sleepers' clothes. Still to join: soil, lands, forest, dress.
- All joined: soil rule, five distinct lands, deep forest, ruins with story, films on the big screen.
- Pockets of old earth in harsh places are where plants mutate (the soil rule alone had stopped mutation: 1 to 5 kinds by day 13; now 11 to 15). Three 30 day runs: 25 to 42 kinds, half green on days 25 to 29, no errors.
- 7 of 7 buried places solved on the joined game; no story piece lost in 36 clock tomb layouts.
- Not tested: real graphics card, a human playing, sound by ear.

## 22 December, evening: mutations, dangerous plants, weather
Joined from MUTATION.md and WEATHER.md. New files: src/odd, habits, drift, mutate, season, weather .js and data/inventions.js. The live game now carries all joining lines, so the old join scripts must not run on it again. Backup before this pass: one-plant-backup-5; before the join: one-plant-before-join.
