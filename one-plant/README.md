# One Plant

A cozy pixel-art game about bringing a dead planet back to life, starting from one plant.

The clocks ran out on 19 January 2038. The mud came after. Your people left with one plant, and now they have sent you back with it.

## Play

**Windows:** double-click `start.bat`. It picks an AI model that suits your graphics card, asks before it downloads anything, and opens the game in your browser.

**No AI, or no internet:** open `index.html`. Everything still works; new plants are then made by chance alone.

It needs a browser with WebGL 2 (any recent Chrome, Edge or Firefox). Your garden is saved in the browser, separately for each way of opening it, so stick to one: either `start.bat` or `index.html`.

## How it works

- **Shake** a grown plant and ordinary seeds fall out, as many as you like.
- **Plant** a seed. The ground it grows in decides what might change. Hard places change plants more.
- **Water** it every day. **Sleep** in the ship.
- **Open** the bud when it is ready. Many fail, and every failure leaves something useful. Many differ from their parent only a little, in a way nobody has decided a use for. A few do something no plant has done before.
- **Watch out.** Some plants shoot, bite, whip or explode. Hold a trimming of one to use it yourself, or plant it as a guard.
- **Seasons** last 12 days. Rain waters for you, snow protects the roots, and the pond freezes. Bare land gets dust; green land gets real weather.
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

The game rolls the luck. For a new or wild plant, a small model running on your own PC then invents what the plant does: what sets it off, what it does, to whom, and what it costs, out of small building blocks. It also picks the body and writes the name and the note. The game tries each idea in a tiny hidden garden first and drops the ones that would never stop or would wipe out the garden. The model always works ahead, so you never wait for it. Small changes need no AI: they are plain physical differences that add up over generations, and what they turn out to be good for comes from wind, rain, light and the plants next to them.

It also gives the people near you their words and their past. The game decides what really happened to them, with simple rules, so hundreds of people cost almost nothing. The AI only finds the words, for whoever is near. Without it they use lines written by hand.

## Files

`src/gl.js` lighting, `src/art.js` every picture (all drawn by code), `src/genes.js` genes and luck, `src/world.js` lands and spreading, `src/systems.js` machines, animals, finds, combat, wishes, `src/story.js` stories and ship requests, `src/flora.js` every kind of plant, `src/odd.js` strange bodies and failed plants, `src/habits.js` what invented plants do, `src/drift.js` small changes, `src/mutate.js` the odds, `src/season.js` and `src/weather.js` seasons and weather, `src/people.js` looks and the maker of faces and bodies, `src/figures.js` how people are drawn (built by `one-plant-styles/AD-source/build.sh`, do not edit by hand; `StyleAD.lean` is the style dial), `src/family.js` families and generations, `data/folk.js` the hundred characters, `data/life.js` events and troubles, `src/homes.js` houses, `src/vaults.js` buried places, `src/space.js` walking into places, `src/wild.js` hunting, food and the fire, `src/sound.js` music and sound, `src/ai.js` the AI, `src/juice.js` feel and sound, `src/ui.js` screens, `src/main.js` the loop.

Font: Jersey 10, SIL Open Font License, in `fonts/`.

Music and sound: see `audio/LICENSE.txt`. Powered by Stability AI.
