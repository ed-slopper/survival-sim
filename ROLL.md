# ROLL: the land on a roller, and how the real game would take it

## Newest from the owner, 23 Dec (wins over everything below)
- The rolling look is now called PICTURE BOOK. Both versions go on: pixel and picture book.
- Things must look rooted in the ground: trees, ravine walls, rocks. No floating or cut-off lower edges.
- Tap the ground itself to plant, water, dig or whatever. No lining up and no separate button. A small bar of items at the edge; tap one to hold it.
- Dig anywhere, and it really digs into the ground.
- Things between the viewer and the player fade out sooner, so that the player and the way round are seen. Nobody walks through trees or other solid things.
- The house is a cosy home dug into a grassy hill with a round door (our own design, not copied from any film or book). No spaceship, no pod house.
- Things at the far back lie tipped sharply backwards and rise as you come nearer, like a pop-up book. Standing still for a second or two makes them rise by themselves.
- Smaller download, less memory.
- Grass (both versions): not everything is a plant to tend. Much of the land is grass that looks after itself. Animals eat it. Grass kinds differ, better grass makes better animals, and grass can change and be bred like the plant. Dense plants stay special.

## The second demo: `picture-book/index.html`
Three pictures, one page and three scripts, no outside requests.
- **Tap and drag.** A finger that lifts within 11 px of where it came down acts on that spot; a finger that moves walks. Bar: hand, spade, cutting, water, grass seed. Keys 1 to 5 or shoulder buttons change the item, E or A uses it on the spot in front.
- **Pick up** works by tapping the thing: a ripe plant gives its light, a rarer grass gives its seed (the dot on the seed bag shows the kind), an animal likes it.
- **Digging** is a map of depth, 8 dots a tile, three steps deep. Any place, holes join, the earth lies beside. Tap the heap to fill in again. Holes within a tile of water fill and run on along a ditch. One step deep can be entered and planted (plants grow faster there), deeper ones are walked round. Whoever walls himself in climbs out by pushing on for half a second.
- **Popping up.** A thing keeps a rise value from 0 (tipped back 75 degrees) to 1. Walking nearer raises it; after 1.2 seconds of standing the rest rises too, near ones first, large ones slower. What is up stays up until it goes back over the edge. The hinge is the foot and solid things stay solid while lying.
- **Feet.** Every tree, wall, rock and the home has a drawing flat on the ground under it and blades or rubble before it. Wide things sink with the round of the ground at each end.
- **Fading.** Trees, walls and rocks before you fade when they come within about 1.3 tiles of covering you. Their foot stays drawn.
- **Grass.** Five kinds: meadow, gold, clover, blue, silver. It spreads slowly, faster when watered. Meadow and gold meeting can give clover, meadow or gold with clover gives blue, gold or clover with blue gives silver. Animals look for the best near them; coat and pace follow what they eat.
- **The look** (mist, paper, vignette, ground colours) stands in one block, LOOK, at the top of `game.js`; sky, hills and ground drawings are in `c.webp`.
- **For the real game.** The depth map, the rise value, the way finder and the feet can move over as they are. Still only a test: the home cannot be entered, nothing is saved, there is one plant to grow, the second animal is a small goat until a new animal is drawn.

The first test is in `roll/index.html`. Every thing keeps its square place (x, y). Only the drawing bends: distance ahead becomes an angle round a roller, one short formula forward and one back. So this is another way of looking at the same land, not another land.

**What stays.** Land, growing, water, seeds, people, story, sound, saves, the player in the middle, keys and controller. An old save opens in either view.

**What changes**
- **Projection (`src/gl.js`).** The flat step "place minus camera" sits in the sprite, light and touch map shaders and becomes the roller formula. Ground, clouds, leaf shade, mist and water ask in reverse which place a dot shows. Some 240 sprite calls and 100 light calls already speak in land places, so most stay as they are. Files that work out screen places themselves (weather, forest, vaults, carpet, main) need going through one by one.
- **Pictures.** The present game scales small pixels in whole steps. Here things grow smoothly as they come near, which spoils pixel art. This view needs the drawn style, or both at once.
- **Pointing and touch (`Game.aimMouse`, `Input`).** The same formula backwards. Tall cards need a second test against their outline. Near the horizon a finger covers many tiles: choose the nearest useful thing, and reach only a few tiles.
- **Walls and ravines.** Heights now live in the ground picture. They become upright strips: fine when they face you or stand at the side as folds, new work for slopes and edges you look down from.
- **Caves and rooms.** Turn the rolling nearly off. A room is a stage: back wall, two sides, no front wall.
- **Buildings.** Each needs a back, or a rule that doors always face you. From behind, the front card washes out.
- **Digging.** A hole is a dark shape on the ground with a near and a far lip. Deep pits hide their floor and need the map view.
- **Placing.** Mark tiles on the ground, as in the test. Use the map view for anything larger than two tiles.
- **Fights.** What comes from behind is large, low and faded. It needs a sign at the lower edge, a sound, and a slower first blow. Reach stays in tiles.
- **Four directions.** Front, back and one side turned round. The game already thinks this way.

**What gets easier.** Front views only: no tops of roofs, crowns or tables. Big things look big. Distance, weather and mist tell the story, and the horizon hides the far land, so less is drawn at once.

**What becomes hard**
- Seeing behind a tall tree: it washes out only round the player. Useful things behind it need an outline or a glint.
- Tall walls to the south stand between you and the eye: draw only their lowest part, with a torn edge.
- Planning a garden: rows squeeze together with distance. **Proposal: hold a button and the eye tilts up to a plain map view, let go and it falls back.** Planting, digging and building work there too.
- You see about 8 tiles of ground ahead and 3 behind (treetops from farther), so paths and landmarks matter more.

**What must be redrawn, honestly.** Nearly everything you see. The game has about 110 picture makers, many with variants. Plants, trees, stones and animals are already close to front views: the rules that make them can stay, the pen is new. People need new bodies, clothes and hair in three directions with at least four steps each, the largest single piece. Buildings, insides, ruins and walls must be thought out again. Bred plants must be drawn while playing, but this pen is slow (a large tree took one to two seconds in our measure), so they must be made in the background and kept.

**Rough share of the work:** projection and pointing one part, walls, rooms and pits two parts, pictures five parts or more. **Advice:** first one real land with plants, animals and the map view, as a switch in the settings. Decide on caves and houses only after playing that on a phone.
