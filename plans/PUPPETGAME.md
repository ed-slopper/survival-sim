# The puppet game (owner, 23 December, newest: wins over PUPPET3D.md and older puppet notes)
Owner after playing the 3D demo: "looks much better, 3D puppet. If you're gonna make the full thing, all the trees and buildings would need to be 3-D like the movies. You have to figure out how to fix the hands, there's probably some library online to do that. The movement isn't completely accurate but it's pretty close. And yeah, do that now."
So: PUPPETS is the look that gets the full game first. Pixel goes on; picture book waits.

## Principle: one game, another stage
The rules are those of the big game (one-plant-next/JOINED/w14 and later: START.md is the law). The puppet game does not get rules of its own: the big game's scripts run underneath without drawing, and the puppet stage reads the land, plants, animals, people, time, weather and the player from them, and sends taps back as the same actions. A change in the rules then reaches both looks.
Everything seen is solid 3D: every tree, building, wall, rock, plant, tool, animal, person. No flat cards except sky, far hills, snowflakes, sparks.

## First piece (goes online at /puppets/ when it is good; the present demo stays until then)
Waking in the ravine with one plant; watering by hand; planting; growth and changes seen as real 3D plants; walls of layered clay; climbing out over what grew; the first cave, digging down, the big room below. The land is the game's own (clay, dust, green spreading; snow only when the season brings it). The puppet look comes from the material (felt, clay, wool, painted plaster, wire and paper leaves), not from snow.

## Hands
The pixel-sized mitts are thin, claw-like and stick out. New: soft, chunky puppet hands, four fingers and a thumb, or three and a thumb if that reads better, cast-foam skin, short rounded nails, real palm, wrist hidden in the cuff. Base for shape and bones: an openly licensed hand with 25 joints (MIT, WebXR generic hand; scratchpad/HANDLIB, keep its licence text in the repository, name it in THIRD-PARTY.txt). Fatten and shorten the fingers, sculpt over it, bake. In the game at least: thumb, two finger groups with two joints each. Poses: relaxed curl, open, point, pinch (seed), fist round a handle, cupped with the other hand (water), flat (pat, push), hold a stem. Tools lie IN the grip and never pass through fingers. Hands about a sixth larger than life, as in puppets.

## Movement
Puppet films move by posing: anticipation, weight over the standing foot, overshoot, settle; a foot on the ground never slides; the head leads the turn, the body follows, the hat last; long holds with one small thing alive (eyes, a finger), eyelids change in steps. Limb poses change 12 times a second while acting (on twos), walking follows the way covered, not the clock. Camera, land, place and turning stay perfectly smooth. No trembling, no noise (the owner disliked jitter). No float, no motion-capture look.
Openly licensed movement sets may serve as reference for timing (check the licence at the source, CC0 or MIT only); nothing copied out of films.

## Limits
Phone first: iPhone 15 smooth, picture adapts. Whole first piece 5 MB download at most, about 3 is better; 90 MB picture and model memory; no more than about 200,000 triangles a frame. WebGL 2, old Safari safe, lost context survives. Saves under their own key.
No body-like shapes, no signs or text on things, player exactly in the middle, no real place names.

## Camera (owner, 23 December, newest)
"I just put all the sliders to the left for the claymation." The view of the puppet game is [0,0,0]: hardly any rolling, eye low, long lens, like a camera on a film set. Models and set pieces are therefore seen from the front and side, at eye height, not from above: faces, walls and undersides matter more than tops.
