# One Plant

A cozy pixel-art game about bringing a dead planet back to life, starting from one plant.

The clocks ran out on 19 January 2038. The mud came after. Your people left with one plant, and now they have sent you back with it.

## Play

**Windows:** double-click `start.bat`. It picks an AI model that suits your graphics card, asks before it downloads anything, and opens the game in your browser.

**No AI, or no internet:** open `index.html`. Everything still works; new plants then come from a book of plants that ships with the game.

It needs a browser with WebGL 2 (any recent Chrome, Edge or Firefox). Your garden is saved in the browser, separately for each way of opening it, so stick to one: either `start.bat` or `index.html`.

## How it works

- **Shake** a grown plant and ordinary seeds fall out, as many as you like.
- **Plant** a seed. The ground it grows in decides what might change. Hard places change plants more.
- **Water** it every day. **Sleep** in the ship.
- **Open** the bud when it is ready. This is the lucky part.
- **Snip** a trimming of a plant you like to copy it exactly.
- Plants spread by themselves. Some abilities become living machines that shake, carry, plant and water for you.
- **Dig** where the ground glints. Some things you find start a story, and a small light shows you the way.
- Green land brings animals back. Half a land green wakes the far stones, and you can carry one plant through to the next land.
- Down the buried stairs there is clay, old things, and the mud.
- **Build** a house from the crates by the ship, for 30 clay. Inside, left click uses a thing and right click picks it up.
- **Dig** at a mound three times and steps go down: temples, baths, and the malls, arcades and stations of our own time.
- **Wake** whoever is asleep in the capsule in the second land. They might become a friend, or more.
- **Raise** children. They cost food, clay and seeds. They take after both parents, better in some ways and worse in others, and the land they grow up in can change them.
- **Carry on** as a grown child from the Family page. That is how you get stronger: there are no levels.
- **Hunt, fish, gather and cook.** Take too much and the land goes quiet. The animals that came back to you are friends, not food.
- People you meet live their own lives, fall in and out with each other, and build their own homes. You can help, or stay out of it.

Keys: WASD to walk, mouse to use what you hold, 1 to 9 or the wheel to switch, E to use what is in front of you, R turns a vine, X pulls up a helper, Tab opens the journal.

## The AI

A small model running on your own PC picks which gene changes, where it shows and when, and writes the plant's name and note. The game rolls the luck and decides what is possible, so the AI cannot break the rules. It always works a few plants ahead, so you never wait for it. If it says something that does not match the plant, the words are dropped and the book is used.

Add your own plants to the book: edit `data/book.txt`, then run `python data/make_book.py`.

It also gives the people near you their words and their past. The game decides what really happened to them, with simple rules, so hundreds of people cost almost nothing. The AI only finds the words, for whoever is near. Without it they use lines written by hand.

## Files

`src/gl.js` lighting, `src/art.js` every picture (all drawn by code), `src/genes.js` genes and luck, `src/world.js` lands and spreading, `src/systems.js` machines, animals, finds, combat, wishes, `src/story.js` stories and ship requests, `src/flora.js` every kind of plant, `src/people.js` looks and the maker of faces and bodies, `src/figures.js` how people are drawn (built by `one-plant-styles/AD-source/build.sh`, do not edit by hand; `StyleAD.lean` is the style dial), `src/family.js` families and generations, `data/folk.js` the hundred characters, `data/life.js` events and troubles, `src/homes.js` houses, `src/vaults.js` buried places, `src/space.js` walking into places, `src/wild.js` hunting, food and the fire, `src/sound.js` music and sound, `src/ai.js` the AI, `src/juice.js` feel and sound, `src/ui.js` screens, `src/main.js` the loop.

Font: Jersey 10, SIL Open Font License, in `fonts/`.

Music and sound: see `audio/LICENSE.txt`. Powered by Stability AI.
