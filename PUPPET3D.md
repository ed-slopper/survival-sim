# Puppet demo in real 3D (owner, 23 December, wins over the older puppet notes)
Owner after playing the flat one: "looks more like South Park, less like the claymation; a little too jittery and flat looking; it should be 3-D just like the claymation". It "runs amazing on the phone": there is room for real 3D.

Goal: it looks like the approved picture ("pictures/one-plant/style, stop motion puppets, final.jpg", set: one-plant-styles/puppets/m.py) that one can walk around in. Real solid models with volume, turning smoothly to every side, real light and cast shadows. The land still rolls and folds up; tap, dig, items, solid things, empty hand on second tap: all as now.

## Who
- PUPPETS (ac4cfb779d71433e1): models, textures, bones and movements out of the Blender set -> `puppet-3d/models.bin`, `puppet-3d/*.webp`.
- ROLL (a016ece679b73caa4): drawing them in the page (`/home/user/game-plan/puppet-3d`, copied from puppet-demo), light, shadows, land.
Talk to one another directly. Start with ONE model (the player, rough is fine) end to end within the first round, then widen.

## Models (budget for the whole page: 2 MB download at most, better 1.5; 60 MB picture memory)
- Triangles about: player 9,000, goat 6,000, hen 2,500, home 7,000, tree 2,500 (two kinds), wall 2,000, plant stages 500 to 1,500, rocks and small things 100 to 400.
- Decimated from the real set, colours and closed-in shade (ambient occlusion) baked in Cycles into one or two atlases. Things that never turn (home, trees, walls, rocks, plants) get the full studio light baked in, so that they look exactly like the picture; the player, animals and held things get colour plus occlusion and are lit live by the same lamps.
- Beard, hair, moustache, goat wool, straw, bristles: strand cards with an alpha edge or a few shells, thick enough to have volume, baked from the real strands. Glitter coat: small sparkle by code.
- Hand modelled feel: thumb-smoothed clay, not smooth plastic: fine bumps in a small normal texture or in the baked colour.

## File
`models.bin`: uint32 length + JSON + data. JSON per model: name, vertex and index offsets, position scale and offset, bones [name, parent, pivot], lit (0 baked, 1 live), foot at the origin, z up, 1 unit = 1 tile. Vertex, 20 bytes: position int16 x3, bone a uint8, bone b uint8, normal int8 x3, weight of b uint8, uv uint16 x2, 4 spare bytes (occlusion, gloss, sparkle, softness). Index uint16. Movements: name, length in seconds, keys per bone as quaternion int16 x4, root offset.
Movements: player stand (breathes, looks about, blinks if cheap), walk, plant, dig, water, pick up, pat; goat stand, walk, eat; hen stand, walk, peck.

## Movement
Less jitter. No trembling of plants and cloth. The eye, land, turning and place move smoothly at the full rate. Limbs are held on steps at 15 to 18 a second with soft easing, so that it feels hand moved without shaking; put the number in one place (`STEP`), 0 = perfectly smooth.

## Light
White key lamp from the left front, soft fill, rim from the back right, as in m.py. One shadow map for everything near, soft edge, plus contact darkness at the feet. Skin and wax let a little light through (wrapped light, warmer edge). Gloss on nose, eyes, boots, buttons. No orange cast, no glow. Things far away lie flat and rise as before, now as solid models that swing up on a hinge.

## Rules
No body-like shapes, no signs, no text on things, player exactly in the middle, nothing copied from films, old iOS Safari engine (WebGL 2, no newer features), lost context survives, loading percentage and errors in words.
Check: side by side with the approved picture at the same camera angle.
