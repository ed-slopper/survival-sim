# ROLL: the land on a roller, and how the real game would take it

The test is in `roll/index.html`. Every thing keeps its square place (x, y). Only the drawing bends: distance ahead becomes an angle round a roller, one short formula forward and one back. So this is another way of looking at the same land, not another land.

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
