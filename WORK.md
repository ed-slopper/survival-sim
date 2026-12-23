# WORK SPLIT (22 Dec, "blow my socks off" pass). Read this, then STORY.md if you touch words or places.

Game: /home/user/game-plan/one-plant (live copy, plain scripts sharing one global scope, no git). Backup: ../one-plant-backup-3 (never edit). Architecture notes and hook list: "/home/user/game-plan/PLAN - generations.md".

## The owner's words for this pass
"it needs to blow your socks off how crazy good it looks" / "some sort of parallax with like the shadows, I want them to move a little bit when you walk around" / "the fibers of the carpet should be like moving when you walk, like the leaves need to be all independently blowing in the wind" / "when you chop a tree down it needs to slice into that wood in different ways, chip off, the chips interact with the grass and lay in them" / toolbar: "I don't like the dashes, it looks like a cheap HTML thing, make it a really nice looking knit instead of just a dash" / logo: "looks phallic, the little leaf, can you fix it; also I don't want it to look like a heart, too girly and soft" / story: "so good, so interesting ... not nonsense dribble", "things in the environment", "make the descendants talk about that and ask questions".

## Standing rules
- Stardew-like angled 2.5D pixel art stays. Everything stays on the pixel grid; "advanced" means motion, depth, light and detail, not blur or smooth vector shapes. No 3D models.
- Tone: dry, deadpan, true. Nothing zany, cute or winking. Minimal words on screen. Never wait for AI; hand-written first, AI only rewords.
- **Music is frozen**: do not touch music. Effects already in audio/fx may be used through Juice.sound(name,k).
- Suits many machines: owner has a 12 GB card, others less. New effects need a cheap path. `GL.q` = 2 high, 1 medium, 0 low (RENDER makes it; read as `GL.q===undefined?2:GL.q`).
- Old saves must load. New state goes in G or on the land/place as plain JSON, made if missing.
- One top-level name per part (see owners). grep for a clash first: a second top-level const breaks the whole game.
- Edit ONLY files you own. Need a line elsewhere? Say so in your report, exact line and place. LEAD joins it.
- Never leave a live file broken: write to a temp file, `node --check`, then move it in place.
- Machine: 4 slow cores, software WebGL, about ten workers. One browser at a time each, every script under 60 seconds, close it, `require('playwright')` with chromium.launch() (never install). Stop only processes you started, by id. Test pages/scripts/pictures go in /tmp/claude-0/s/948338513693/scratchpad/<OWNER>/ .
- Starting helpers: scratchpad/grow/film/lib.cjs (opens the game at a saved day: `film(fn,{save:'s72/d028.json'})`, needs cwd scratchpad/grow/film; page helpers run, calm, hand, goTo) and ../CIN/lib.js (`go('cinema',5,{n:1,ver:2,grand:1,lay:3})` jumps into a place). Copy, do not edit them. `Game.manual=true; Game.frame(dt)` steps; `Game.shot=[x,y]` fixes the camera.
- LOOK at your pictures at 3 to 4x, and at several frames in a row for anything that moves. Judge harshly against the owner's words. Redo what is merely fine.
- No git, no publishing, no web posts, no model names, no personal details, no account names in any file.
- Report back in under 250 words: files, hooks, lines LEAD must add, what you tested, what is weak.

## Owners
| Part | Files | Global |
|---|---|---|
| RENDER | src/gl.js, src/main.js (only the draw function), src/art.js | GL |
| CARPET | new src/carpet.js | Carpet |
| CHOP | new src/chop.js | Chop |
| UI | ui/*, ui/make/* | - |
| LORE | new src/lore.js, new data/lore/_index.js, new ui/lore.css | Lore |
| PLACES | src/vaults.js, new src/dress.js | Vaults, Dress |
| REELS | new src/reels.js | Reels |
| WRITE-1..4 | new data/lore/*.js (words only) | none, they call LORE_ADD |
| LEAD | everything else, index.html, joining | |

## Contract: touch map and render hooks (RENDER builds FIRST, within the first minutes, then improves)
- `GL.touch(X,Y,r,k,dx,dy)`: something pressed the ground this frame. World pixels, r radius in px, k 0..1 strength, dx,dy movement direction -1..1. RENDER calls it for the player; others for people, beasts, chips, falling trees.
- It fades over about 1.5 to 3 s into a screen-following texture. `touchTex`: rg = direction (0.5 = none), b = how pressed, a = freshness.
- `GL.hook={ground:[],over:[]}`: functions `(gl,e)` run after the ground is drawn and before sprites (ground), or after sprites (over), into the colour+bump buffers (two targets: o0 rgba colour, o1 rg normal .5=flat, b own glow, a kind: 0 ground, .25 water, .6 sprite). `e={cam:[x,y],w,h,time,wind,touch:touchTex,q:GL.q,prog,FSV,HEAD,NOISE,bind,empty,sun:[x,y]}`. Hooks set their own program, blending and viewport and put blending back OFF.
- `GL.para=[x,y]`: smoothed player movement for depth and shadow drift, in px.
- Sprite options to add: `leafy:1` (its foliage pixels move one cluster at a time), `lift:n` (height in px above the ground, so its shadow separates), `par:n` (parallax factor for things nearer or farther than the ground).

## Contract: story data (LORE builds the engine, WRITE-* fill it)
`LORE_ADD([ {...}, ... ])` in data/lore/<act1..act5|people|calls|reels>.js, defined in data/lore/_index.js which loads first. Fields:
- `id` short unique; `act` 1..5 or 6 (after); `th` place key: baths cinema arcade | market mall pool hospital | subway seeds museum | hospital mirror | server clocks sun, or 'land' for above ground; for the big ward in the Frost Terraces use th:'hospital', act:4.
- `k`: 'wall' | 'thing' | 'note' | 'log' | 'scene' | 'tannoy' | 'call' | 'reel' | 'score' | 'hal'
- `t` title (may be ''), `x` text, or array of pages; `by` who wrote it, from STORY.md, or a new minor name.
- `art` for thing/scene/hal: 5 to 25 words saying exactly what is standing there. PLACES draws it.
- `room`: 'first' 'middle' 'side' 'last'; `need`: [ids] that must be seen first (optional; keep rare).
- `q`: which open question it feeds, `know`: one plain sentence the player now knows (only on pieces that really tell you something).
- call: `{k:'call',id,act,th,who:'EARLY'|'ALMANAC'|'ORLA',node:{start:{say:'',ask:[['your short line','next'],...]},...}}` 1 to 3 replies each, reply lines under 9 words.
Open questions (the board, one opens at a time): gone (Where did everybody go?) clocks (Why did every clock stop at the same second?) mender (Who has been mending things?) wednesday (What is Wednesday?) good (Was it a good machine?) pickers (What are the mudlings doing?) beds (Who designed the beds?) lunchbox (What is in the headboard?) told (Who told it about Ward 4?) hal (Who was he?) sea (Who is holding back the sea?) engine (What was it counting by?) pell (Did she get there?) next (What do we do about it?)
- people: `LORE_FOLK({kids:[{q:'question a child asks',need:'entry id or question id',a:[{say:'your short answer',then:'what the child says back'}]}],grown:[{need,say,side:'stop'|'turn'|'teach'|null}],drift:{id:[true version, one generation later, two, three]},sleepers:[{id,n,age,job,why:'why they were chosen',wake:[lines],days:{1:'',3:'',7:'',14:''},ask:'their one question',knows:'entry id',from:'town or ward'}],cast:{marit:{wake:[],days:{},topics:[[need,'line']]}, ilse:{}, osric:{}, bettany:{}}})`

## Contract: places and reels
- PLACES: `Dress.put(space, entry)` places the art and the reading spot for an entry in the right kind of room; `Lore.at(space)` gives the entries for that place; clicking calls `Lore.open(id)`. LORE and PLACES agree on nothing else.
- REELS: `Reels.draw(id,t,ctx,W,H)` draws a film (384x132 pixels, about ten pictures a second) and returns false when over; `Reels.list=[{id,n,d}]`. PLACES makes the big screen play `Reels.current` when a reel is threaded.

## Added after the owner watched the video (22 Dec). These win over anything above
1. FOREST: "when the plants grow it needs to grow into a whole dense forest that you can walk around and get lost in, deep and dense, not just like Stardew Valley forest but a crazy cool looking forest that naturally grows into complexity, and the trees need to be giant, take up a huge amount of the screen, and you need to be able to walk around it and look through it."
2. RUINS: "the abandoned areas should be more ruined" (above ground and below).
3. SLEEPERS: "the people you unfreeze need to make sense in the time period, which is kind of our time but a few years in the future" (2036 to 2038, ordinary clothes, jobs, speech; no wizards, no staffs, no medieval or fantasy dress). Villagers whose families lived through the mud keep their look.
4. SHAKING: the plant shake is "too jiggly, looks a bit sexual". No bouncing, squashing, wobbling or rhythmic motion on plants anywhere. A stiff, dry rustle: branches jolt once and settle.
5. SEEDS: they grow visibly on the plant, take time and ripen at random; you walk over and shake, ripe ones drop; then you wait. No steady tap for seeds.
New owners: FOREST = src/flora.js, new src/forest.js (global Forest). SEEDS = src/juice.js, src/systems.js, and src/main.js except the draw function. LOOKS = src/figures.js, src/people.js and /home/user/game-plan/one-plant-styles/AD-source.
6. SOIL: "you shouldn't be able to plant plants just anywhere; I saw in the video they planted it in like stone. Only plant in dirt. Also the dirt needs to be transformed first before you can plant in it. The plants have to improve the soil first, or an animal fertilizing it, which you wouldn't have at the beginning." Owner: SOIL = new src/soil.js (global Soil).
