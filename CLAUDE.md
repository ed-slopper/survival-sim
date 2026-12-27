# One Plant: read this first
The owner builds only with AI, reads replies on a phone or PC: short, plain, friendly words, no jargon. Dictated messages may be garbled. They want the best game, cozy, not the most sellable. They/them.

**Then read `HANDOFF.md`: where everything stands and what to do first.**

## Files
- `one-plant/` live pixel game (plain scripts, one global scope, WebGL2, TS=16). `puppet-game/` source of the claymation game, `puppet-game-out/` the packed state that is online, `puppet-game-out2/` its next state. `puppet-3d/` demo. `pocket/` phone editions (`node build.mjs ../one-plant <out>`, `EDITION=half`).
- `one-plant-next/` work in progress, one folder per part, each with a `patch*.py` for a copy of the live game; joined states in `one-plant-next/JOINED/`.
- Plans at the top level. `SIMPLE.md` and `GOAL.md` win over all others, then the newest block in each file. `OWNER-EYES.md`: how to play-test.
- `tools/`: test scripts from the cloud. Their paths (`/home/user/game-plan`, `/tmp/claude-0/...`, `/opt/node-tools`) belong to that Linux machine and must be adapted; Playwright has to be installed here.
- Online pages: branch `gh-pages` of github.com/ed-slopper/survival-sim. Its folder `apoc/` belongs to another project: never touch it. The game is in its folder `play/`, made by `tools/WINDOWS/online.py`; replace only that folder, and only when the owner says so.
- Left out here: old backups, voice models, raw videos.

- `my-saves/` (never in git): one folder per playthrough, written by `play.ps1`, shown by `src/saves.js` (key L). Only while the game is being built, not in the finished one. The version number shown there is the count of commits that touch `one-plant/`, with a + when there are uncommitted changes.
- Where `play.ps1` is not running (online, or index.html opened by itself) a game moves by file: "Load a save file" and "Save to a file" (`src/saves.js`); any `my-saves/*/now.json` fits.
- `src/dev.js`: the workbench, key ~ (fast forward, skip days, garden, people, places, weather, zooming out as far as wanted). Only on this computer, not in the finished game.

## Version number: with EVERY commit that changes `one-plant/`
Run `py tools/WINDOWS/version.py` once right before it: dev 1.44 becomes dev 1.45 (`one-plant/data/version.js`). It stands thin and white, 70% opacity, bottom left on all menus. The owner says when it becomes dev 2, alpha, beta or full release: `version.py "dev 2.0"`.

## Test hooks
`?new=1` fresh game, `?ai=off`; `Game.manual=true; Game.frame(dt)`. `window.NO_SKY=1` before loading: no stars and no main menu (`src/sky.js`), straight into the garden. Saves: localStorage `oneplant*`, `oneplant.half`, `puppetgame`.

## Decided, do not reopen
- One plant only, never foreign plants or seeds. Where it grows decides how it changes; nothing predetermined; trimming is cloning; daily watering. No crafting menus. AI decides mutations but nobody ever waits for AI; the game must work without it.
- Nothing alive grows anywhere but that one plant and what comes of it: every other tree, weed or moss is dead and dry. No dry tufts on the ground either, and no long shoot from the first plant to the cliff (cut on 2026-12-25). The land adds nothing green by itself: no forest undergrowth, no bushes or flowers around houses. No wild berries, roots or mushrooms.
- The name grows with the save and never falls back: Last Plant, Last Garden, Last Forest, Last Couple, Last Child, Last Town, Last Nation, and One Plant when the game is completed (`src/title.js`). Last Garden: 200 plants. Last Forest: green ground as big as 80% of the flat start floor inside the cliffs.
- A seed only tells its parent. What a plant is and does stays secret (`s.nk`) in the bag, the seed menu and while it is young, until the player comes within 5 squares of a grown one, or clicks it. How it looks is never hidden: a seed grows straight into its real plant, no buds to open, and a click never changes a plant's looks. It keeps its own looks in thick garden too and only grows bigger. Two kinds that look different never have the same page (`src/traits.js`). Plant details are quick to read: one short row for each thing, every fact once, what is new since the parent in green, no emojis; the small cards say the same in as few words. Right click opens a plant's place in the family tree; with the axe or snips it takes a cutting. A cutting is as known as its parent.
- Easy to get, deep to play: one sentence per system. No pipes, no Factorio scale, no given money (it may arise from swapping), the player never has to eat (eating heals). Making: put in, wait, take out (pot, jar, jug). Automation is only the household (partner, children), who must be fed.
- Every land drains the plant until somebody lives there. Lands open by what one has grown, never by keys or levels.
- Mutations are small and logical: a child is its parent with one thing (now and then two) a little different: first the colour, then one more leaf, a little taller, one more flower. Only a line that has grown tall over many generations becomes the next bigger kind of plant. No plants that bite, shoot or burn, no monster bodies, nothing that jumps from sprout to creature; plain abilities only from the third change on, and a line grown against the cliff learns to climb. Plants already in old saves stay as they are.
- A failed plant is the same small plant, dead: brown and drooping, gone after a few days. It can be stamped out like any plant; the ground there stays just as good. No odd shapes and no page of failures. Some kinds (about 1 in 10 new ones) make seeds that are all exact copies; their page says so.
- Right click on a seed or cutting, on the belt, in the pouch or the bag, opens the plants page at the plant it came from.
- Esc and the x go back one menu, exactly to where one was (seed menu with the same seed picked, bag, settings), and only then to the garden (`UI.back` in `src/ui.js`).
- No Finds page in the menu for now: it gave away what is still to be found. What was found lies in the bag; the Awards page is the place for such things.
- One square of the ground is one meter; sizes in the game are given in m. With a seed or cutting in the hand a free square is always ground, even where a plant's top reaches over it. An award never covers a message.
- What is chosen on the belt is seen in the hand (`src/held.js`). The little ghost plant at the mouse is clear where a seed can be planted and faded where it cannot. Clicking a plant or a seedling never puts water in the hands. To sleep one stops in front of the opening, sits down and slides the legs in under the rock.
- Ground that takes a seed always looks like soil, also where it is walked on a lot, unless a plant or grass covers it; ground that does not take one never looks like soil.
- Ctrl and left click puts a click in a queue (`src/queue.js`): done one after the other, each with what was in the hand when it was made; pale corner marks on the waiting squares, with a small number top left that never changes once given (a square clicked twice shows both). An ordinary click or a walking key forgets the queue. While Ctrl is held the camera and the zoom stand still, so that no click misses its square; the character goes on working.
- Stomping: the foot comes down on the very square that was pressed, never a neighbour, even if a plant from the square below hangs over it (`src/stomp.js`); people and animals are never stomped. From the press until the button is let go the camera stands still. Holding on a square too far off walks there and stomps that same square.
- Water: in a new game the first spring lies 10 squares from the soft earth and nothing can be planted beside it at first, so water is carried in the hands (a handful lasts about 15 steps). Whatever stands within 4 squares of open water (spring, pond, filled hole) is watered by itself. Old saves keep their spring where it was.
- Seeds: a watered plant ripens about three a day, one at a time, only while the player is awake. A night slept through gives none.
- Slow start: about 4 plants on day 7, 10 on day 14, 25 on day 21, 50 on day 30; out of the ravine on day 25 to 35. (Set before seeds came three times a day; the plant numbers may now be reached sooner.)
- Do not tell the player what to do. No signs, labels or words in ruins; no perfect stairs; the theater is never named; no arcade. First cave pitch black and without enemies. Player always in the middle of the picture. As little on screen as possible.
- Set after 19 January 2038, theater closed in 2029. The invented empire never gets the name of its real-world legend. No real place names, nothing that points to a real city. People left by boat, no spaceships. Nobody speaks in the first land; first voice by a mended radio in the third. The player's origin is never told.
- Look: pixel art softened like an old screen; claymation in real 3D, default view "Movie set" (all sliders left). People style A+D, game voice A final. Music frozen unless asked.
- Nothing that looks like private body parts (openings low, wide, lopsided, angular). No gore, children never hurt, romance only between adults of 20 and over, nothing sexual.
- Art original, nothing copied from films or games, no real person's voice.
- Nothing personal about the owner in files, searches or uploads. No names of AI models in the repository. No pull requests unless asked.
