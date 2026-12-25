'use strict';
// Plants written beforehand, for when no AI runs or nothing is ready. Muse.stock (src/ai.js) reads this.
// moment | doing and target > what it leads to | cost | strength | plan,stem,top,leaf,skin,extra,size | name | note | thing it makes
// targets: I itself, K own kind, N nearest plant, A plants around, G ground, B animals, P people, S loose seeds, W water, T stones, L light, C the cause, M mud creatures, X whoever is closest, H what it hates, Y where you point
const INVENTIONS=`
dawn|turn to face L|-|1|sail,reed,no flowers,fans,dawn,nothing,head|Early Flag|By breakfast it has swung right round. The soil at its foot is scuffed in a half circle.
dawn|open I>drop nectar B|slow|1|umbrella,vine,cups,small leaves,rose,dew,waist|Breakfast Cup|One drop falls from the middle and lands in the same dent every day.
dawn|mist A|thirsty|2|bowl,mossy,no flowers,lace,silver,mist,knee|Kettle Moss|Your boots are wet to the ankle and it has not rained.
dawn|pull N>swap places N|brittle|2|bridge,vine,spirals,ribbons,green,tendrils,waist|Musical Vine|There are two holes in the bed, and each has the wrong plant in it.
dawn|warm G>wake the ground G|goes dark|2|mat,mossy,stars,small leaves,autumn,nothing,knee|Hearthrug|The frost has gone from a patch about the size of a door.
dawn|store and let go L|-|2|chandelier,glass,paper lamps,coins,gold edge,small lights,tree|Three Morning Lamp|Two mornings nothing. On the third you can read a seed packet under it.
dawn|play a note I|-|1|wheel,strings,bells,blades,dusk,threads,waist|Goodmorrow|One low note, a bit flat. The birds start straight after it.
dawn|lure B|short life|1|curtain,braid,berries,fern,rose,nothing,head|Queue Vine|The grass in front of it is worn down to a path.
dawn|make a thing G|slow|1|towers,mossy,cups,curls,spots,held stones,knee|Dropspoon|There is a spoon under it again. This one is cold.|spoon
dawn|hop a tile I|no seeds|1|cage,white bark,no flowers,split leaves,stripes,stilt roots,waist|Milk Round|A row of small holes in the soil, evenly spaced, goes back to the wall.
dawn|dry G|-|1|sail,reed,no flowers,ribbons,silver,threads,head|Washday|The mud under it has gone pale and split like old paint.
dusk|close I>warm I|-|1|cloud,mossy,moons,hearts,dusk,nothing,waist|Shutterwort|It folds up with a creak. Put a hand between the leaves and it is warm in there.
dusk|light G|no seeds|2|umbrella,glass,paper lamps,lace,glowing veins,small lights,head|Porch Tree|It throws a round patch on the path, and moths walk about in it.
dusk|put to sleep B|-|1|bowl,braid,plumes,feathers,dusk,seed fluff,waist|Hushabout|A hedgehog has been under it since yesterday. Its side goes up and down.
dusk|sink and hide I|slow|1|spiral stair,vine,spirals,curls,ink,nothing,waist|Early To Bed|The last leaf goes under like a letter into a box.
dusk|lure B>put to sleep B|attracts mud|2|arch,mossy,moons,hearts,ink,seed fluff,head|Innkeeper|The moss under the arch is pressed flat in five places.
dusk|pull S>sink and hide S|-|2|mat,strings,no flowers,ribbons,autumn,threads,knee|Sweeping Jane|The path is clean and there is a neat bump in the soil beside it.
dusk|darken G>lure B|sleeps by day|2|umbrella,bark,no flowers,fans,ink,nothing,tree|Tall Shade|It is black as a cupboard underneath. Something in there is chewing.
dusk|tie a thread K|-|1|ladder,strings,tassels,needles,silver,threads,head|Washline|A grey thread runs between them at chest height. A sock would hang on it.
dusk|warm P|goes dark|1|wheel,bark,daisies,coins,autumn,sap,waist|Bench Warmer|Stand next to it in the evening and one side of your coat gets hot.
dusk|repeat a note I|-|1|knot,strings,trumpets,curls,dusk,nothing,waist|Last Word|You whistled at noon. It has only now given it back.
dusk|cool G|-|1|bowl,glass,stars,coins,frost,crystals,knee|Larder Star|Leave a bottle in it overnight and the bottle sweats in the morning.
night|light I|sleeps by day|2|towers,glass,moons,needles,glowing veins,small lights,head|Night Office|From the far wall it looks like somebody left a window on.
night|hop a tile I|slow|1|cage,bone,no flowers,blades,ink,stilt roots,waist|Sleepwalker|You put a stick next to it last night. The stick is still there.
night|wake the ground G>light G|drains its ground|2|mat,mossy,stars,fern,glowing veins,small lights,knee|Miller's Lights|Small green points come up between the clods, one after another.
night|warm A|goes dark|2|umbrella,bark,no flowers,hearts,autumn,shelf fungus,tree|Brooding Tree|The plants under it have no frost on them. The ones a step away do.
night|drain ground W>mist A|sleeps by day|2|bridge,coral,cups,ribbons,silver,mist,waist|Pondsipper|There is a wet ring on the stones where the pond used to come up to.
night|store and let go L>play a note I|-|2|chandelier,strings,bells,coins,silver,small lights,head|Slow Chime|On the third night it goes off all at once and you sit up in bed.
night|lure P|attracts mud|1|curtain,vine,paper lamps,lace,dusk,threads,head|Come Along|You got up for water and you are standing next to it.
night|make a thing G|no seeds|1|bowl,coral,moons,squares,ink,held stones,knee|Bead Hen|It sits low over something round. Lift a leaf and it is still damp.|bead
night|copy shape N|-|2|cloud,vine,no flowers,split leaves,half and half,nothing,waist|Mimsy Hedge|You counted two rosebushes at bedtime. There is only one.
night|swap places K|slow|1|knot,braid,spirals,hearts,stripes,tendrils,waist|Changing Guard|You tied a red string on the left one. It is on the right one now.
night|cool P|-|1|arch,glass,trumpets,needles,frost,crystals,head|Cellar Door|Walk through it and your breath shows for three steps.
3:14|swap places N>play a note I|-|2|wheel,reed,trumpets,squares,gold edge,nothing,waist|Quarter Past|A short toot, some loose soil, and the lettuce is on the other side.
3:14|split in two I|short life|1|square fern,striped,stars,squares,half and half,nothing,knee|Halfway Fern|It goes down the middle with a noise like celery.
3:14|turn to face P|-|1|sail,bone,daisies,fans,half and half,nothing,head|Punctual Daisy|Every flower on it is looking at you, and then it is a quarter past and they are not.
3:14|make a thing G|slow|1|spiral stair,bone,bells,coins,silver,nothing,waist|Clerk's Bell|Something small rolls down the steps of it and stops at the bottom.|bell
3:14|hop a tile I>sink and hide I|no seeds|2|cage,thorny,no flowers,curls,ink,stilt roots,knee|Cuckoo Root|It steps left, sits down and goes under. The whole thing takes as long as a sneeze.
3:14|bounce T|brittle|2|mat,mossy,cups,coins,spots,held stones,knee|Teatime Drum|Every pebble on the path jumps once, together.
3:14|lift and float I|-|1|cloud,vine,parasols,feathers,dawn,seed fluff,waist|Afternoon Off|It comes up a hand above the ground with its roots hanging, and dribbles soil.
3:14|copy colour P|-|1|umbrella,striped,daisies,hearts,half and half,nothing,waist|Borrowed Coat|It is the exact brown of your jacket, down to the patch on the elbow.
3:14|darken L>open I|sleeps by day|2|towers,coral,moons,fans,ink,small lights,head|Blinkflower|The lamps go down for a moment. When they come up it is in bloom.
3:14|feed ground G|-|1|bowl,mossy,no flowers,fern,autumn,drifting leaves,knee|Dinner Hour|It drops all its leaves at once, waits, and puts out new ones by dark.
rain|store and let go W|-|2|bowl,mossy,cups,hearts,green,dew,waist|Third Bucket|It rained on Monday and again on Thursday. Today it tipped the lot over the wall.
rain|bubbles G|-|1|mat,coral,no flowers,coins,rose,dew,knee|Wash Up|The puddle beside it is full of suds. They smell of cut stalks.
rain|lift and float I|brittle|1|umbrella,vine,parasols,small leaves,silver,dew,waist|Bumbershoot|Rain fills the cap, the roots let go, and it drifts as far as the fence.
rain|throw W>close I|slow|2|spiral stair,striped,trumpets,ribbons,stripes,dew,head|Gutterpipe|The water goes round and round and out over the path. Then the lid drops.
rain|grow I|short life|3|ladder,vine,no flowers,split leaves,green,nothing,head|Up And Up|You can hear it. It sounds like someone twisting a wet towel.
rain|play a note A|-|1|towers,glass,cups,coins,silver,dew,waist|Pan Drips|Each cup is a different height, so no two drops sound alike.
rain|open I>pull S|-|1|bowl,strings,stars,ribbons,rose,threads,knee|Rainy Day Purse|Seeds go by on the water and it has them all in by the time the rain stops.
rain|warm G>wake the ground G|goes dark|2|cloud,bark,plumes,fern,autumn,mist,waist|Steaming Betty|Steam comes off the soil under it like off a horse.
rain|sink and hide I|no seeds|1|umbrella,mossy,no flowers,hearts,spots,nothing,knee|Fair Weather Friend|First drop and it is gone. The hole closes behind it.
rain|push T|-|2|arch,coral,no flowers,blades,stripes,stilt roots,waist|Sluicegate|There is a line of gravel beside the path, as straight as a kerb.
rain|make a thing G|slow|1|knot,vine,cups,hearts,green,dew,waist|Bottle Vine|The gourd is so full that it does not slosh.|gourd
rain|bounce S|-|1|mat,reed,parasols,coins,rose,dew,knee|Trampoline Pad|Seeds land on it with the rain and go off again sideways.
dry spell|drain ground N>grow I|attracts mud|2|curtain,vine,trumpets,hearts,rose,tendrils,head|Bad Neighbour|The bed next to it has cracked. It has a new shoot as long as your arm.
dry spell|mist G|slow|1|cloud,mossy,plumes,lace,silver,mist,waist|Dish Fog|Wave a hand through it and your sleeve comes back damp.
dry spell|sink and hide I|-|1|knot,bone,no flowers,needles,autumn,held stones,knee|Lie Low|All that shows is a grey knuckle that you took for a stone.
dry spell|pull W|slow|2|bridge,reed,no flowers,ribbons,green,stilt roots,head|Dowser's Leg|The edge of the pond has come a step nearer to it and left a line of mud behind.
dry spell|close I>throw S|short life|2|cage,thorny,thistles,squares,autumn,nothing,waist|Rattlebox|It shuts up tight, dries, and goes off in the afternoon with a crack.
dry spell|split in two T|-|1|wheel,bone,stars,needles,gold edge,held stones,waist|Nutcracker Thorn|There is half a pebble on each side of it. The insides are shiny.
dry spell|drop seeds G|short life|2|chandelier,reed,berries,blades,autumn,seed fluff,waist|Last Orders|It has dropped the lot in one night. The ground is black with seed.
dry spell|become it T|-|1|bowl,bone,no flowers,squares,half and half,held stones,knee|Doorstop|You sat on it to eat your lunch. It was a bit too warm for a stone.
dry spell|play a note B>lure B|-|1|sail,strings,trumpets,blades,dawn,threads,head|Dry Reed Call|A thin squeak, like a cork in a bottle. Two ducks have come to look.
dry spell|wet N|drains its ground|1|arch,mossy,cups,fern,green,dew,waist|Good Aunt|It has gone yellow down one side. The plant next to it is dripping.
frost|warm A|thirsty|2|umbrella,bark,paper lamps,feathers,autumn,sap,head|Tea Cosy|The snow stops a step away from it, all the way round.
frost|store and let go L|sleeps by day|2|towers,glass,no flowers,needles,frost,crystals,head|Icehouse Lamp|Three cold nights and then every icicle on it is lit from inside.
frost|play a note I>repeat a note K|brittle|2|chandelier,glass,bells,coins,frost,crystals,head|Tinkling Ann|Ice in the cups. It gives a small clink, and the one by the wall clinks back.
frost|shrink I|-|1|cloud,mossy,no flowers,small leaves,frost,nothing,waist|Tuck In|At noon it was up to your belt. Now you could put a bucket over it.
frost|throw T|slow|2|knot,bone,no flowers,split leaves,frost,held stones,waist|Frostheave|A pebble hits the shed about once an hour, all night.
frost|close I>warm I|-|1|bowl,mossy,cups,feathers,rose,seed fluff,knee|Mitten Bowl|A wren has gone in and it has shut over her. She does not seem to mind.
frost|light K|-|1|ladder,white bark,stars,needles,silver,small lights,head|Signal Birch|One lights, then the next one along, all the way down to the gate.
frost|make a thing G|drains its ground|1|cage,bark,no flowers,fern,autumn,nothing,waist|Colliers Fern|There is a black lump under it. It has melted its way into the ground.|coal
frost|copy colour N|-|1|mat,coral,daisies,small leaves,frost,nothing,knee|Pale Copy|It goes the same blue as the cabbage and stays that way till it thaws.
frost|lift and float T|-|1|arch,glass,no flowers,coins,frost,crystals,waist|Glazier's Arch|Four stones hang under it with frost on their bottoms.
gust|throw S|-|2|sail,strings,tassels,blades,dawn,seed fluff,head|Sling Reed|It bends right back, and there is a patter on the shed roof.
gust|lift and float I>drop seeds G|brittle|2|umbrella,vine,parasols,feathers,dawn,seed fluff,waist|Runaway Hat|It went over the wall. There is a line of seedlings where it bumped along.
gust|play a note I|-|1|towers,reed,trumpets,ribbons,silver,nothing,head|Chimney Reed|You looked round to see who was blowing across a bottle.
gust|tie a thread N|-|1|sail,strings,no flowers,ribbons,stripes,threads,head|Fast Moor|The thread hums when you pluck it. Both plants shake.
gust|push T>play a note A|slow|2|wheel,bone,bells,squares,autumn,stilt roots,waist|Skittle Tree|A stone rolls, knocks the next one, and it rings as if it had scored.
gust|close I|-|1|ladder,braid,no flowers,fans,stripes,nothing,head|Blind Alley|All the leaves come down flat, top to bottom, clack clack clack.
gust|lift and float S|-|2|spiral stair,reed,plumes,feathers,silver,seed fluff,head|Helter Skelter|Seeds go up the middle of it, round the outside and out at the top.
gust|bounce S>open I|no seeds|2|mat,strings,cups,coins,rose,threads,knee|Catchpenny|Something hits it, something bounces off, and the cups pop up to look.
gust|dry A|thirsty|1|curtain,strings,no flowers,ribbons,autumn,nothing,tree|Laundry Willow|Leaves next to it rustle like paper bags.
gust|hop a tile I|brittle|1|wheel,thorny,no flowers,curls,autumn,stilt roots,waist|Tumblewife|It goes over once, slowly, and puts its feet down again.
gust|split in two I|short life|2|cloud,strings,plumes,small leaves,silver,seed fluff,waist|Parting Shot|One half stays in the hole. The other half is in the next hole.
passer-by|turn to face P|-|1|umbrella,reed,daisies,hearts,rose,nothing,waist|Nosy Parker|Walk round it twice and the stem has a twist in it.
passer-by|make a thing G|slow|1|bowl,mossy,no flowers,fans,spots,held stones,knee|Fairground Dish|Something round rolls out of the leaves and stops against your shoe.|bead
passer-by|copy colour P|-|2|curtain,vine,no flowers,squares,half and half,nothing,head|Tailor's Ivy|One leaf has got your buttons right.
passer-by|swap places T|-|1|knot,bone,no flowers,small leaves,spots,held stones,knee|Which Was It|You step over a stone and hear leaves. Behind you there is no stone.
passer-by|slow P>put to sleep P|attracts mud|2|mat,mossy,moons,feathers,dusk,seed fluff,knee|Heavy Clover|It smells like clean sheets. You find you have sat down.
passer-by|grab and drag P|brittle|1|bridge,strings,tassels,needles,silver,threads,waist|Apron String|You got as far as the gate before you felt it. A thread, round the second button. Then you went back.
passer-by|light P|no seeds|1|arch,glass,paper lamps,lace,gold edge,small lights,head|Usher Arch|A yellow patch goes along the path with you and stops at the end of the bed.
passer-by|wet P|-|1|umbrella,mossy,cups,hearts,green,dew,head|Wet Handshake|It tips, and there is cold water down the back of your collar.
passer-by|repeat a note I|-|1|towers,reed,bells,coins,gold edge,nothing,waist|Parrot Bell|You hummed something on the way in. On the way out you get it back.
touched|close I>play a note I|-|1|cage,striped,bells,squares,stripes,nothing,waist|Cash Drawer|It slides shut and goes ting.
touched|throw T|slow|2|wheel,thorny,no flowers,curls,autumn,held stones,waist|Shotput Bramble|A stone the size of an egg goes over your shoulder.
touched|shrink I|-|2|umbrella,vine,no flowers,fans,green,nothing,waist|Shy Umbrella|It folds down to the size of a radish while your hand is still out.
touched|bounce P|no seeds|2|mat,coral,no flowers,coins,rose,sap,knee|Springboard Moss|You put a foot on it, and the next thing you touch is the path on the far side.
touched|sink and hide I>wake the ground G|-|1|knot,braid,no flowers,hearts,ink,nothing,knee|Mole Knot|The soil closes over it and goes on moving for a bit.
touched|mist P|goes dark|1|cloud,mossy,plumes,lace,silver,mist,waist|Puff And Blow|A breath of cold fog, straight in the face, smelling of cellars.
touched|split in two I|brittle|1|ladder,glass,berries,squares,half and half,nothing,waist|Snap Ladder|A clean click, like a biscuit. Now there are two short ones.
touched|cool P|-|1|spiral stair,glass,stars,needles,frost,crystals,waist|Coldrail|Your fingers stick to it for a second, as they do to a gate in January.
touched|make a thing G|short life|1|towers,coral,cups,curls,spots,nothing,knee|Vending Weed|It takes a moment, then drops something small on your foot.|shell
watered|bubbles G>lift and float S|-|2|bowl,coral,cups,coins,rose,dew,waist|Soapwell|Each bubble has a seed in it. One got as far as the roof.
watered|grow N|drains its ground|2|bridge,mossy,cups,fern,green,stilt roots,waist|Second Helping|You watered this one. It is the one next to it that has put on a foot.
watered|make a thing G|slow|1|curtain,vine,berries,hearts,green,dew,head|Flask Creeper|A round thing swells under the leaves until the stalk gives and it lands with a thud.|gourd
watered|play a note I|-|1|spiral stair,reed,trumpets,coins,silver,dew,head|Downpipe Horn|The water goes in at the top and the note comes out at the bottom.
watered|wake the ground A|thirsty|1|mat,mossy,no flowers,fern,glowing veins,tendrils,knee|Seep Fern|Little green tips are standing up in soil that has been bare all year.
watered|open I>drop nectar B|-|1|wheel,vine,cups,hearts,rose,sap,waist|Round Of Drinks|All the cups come up together, and the first bee is there before the can is empty.
watered|split in two K|short life|1|square fern,striped,no flowers,squares,green,nothing,knee|Paper Dolls|There were three along the wall when you tipped the can. Now there are four.
watered|throw W|-|2|umbrella,striped,cups,fans,stripes,dew,head|Wet Dog Tree|It shakes. Stand well back with the can.
watered|hop a tile I|-|1|arch,coral,no flowers,small leaves,green,stilt roots,waist|Dry Feet|It lifts one side out of the puddle, then the other, and stands somewhere better.
neighbour dies|feed ground A|-|2|arch,mossy,no flowers,fern,autumn,shelf fungus,waist|Sexton Fern|By the end of the week the brown leaves are gone and the soil there is black.
neighbour dies|become it N|no seeds|1|umbrella,vine,no flowers,split leaves,half and half,nothing,waist|Stand In|The old rose is dead under the leaves. Something has put a rose on top of it.
neighbour dies|drop seeds G>light G|short life|2|chandelier,glass,paper lamps,lace,silver,small lights,head|Wakelight|Fresh seed all round the dead stalk, and a small light over it until morning.
neighbour dies|grow I|-|2|ladder,vine,trumpets,hearts,rose,tendrils,head|Next In Line|It already has a leaf in the gap.
neighbour dies|make a thing G|slow|1|knot,bone,no flowers,needles,ink,held stones,knee|Marker Thorn|There is a smooth stone where the bean used to be, set down flat.|stone
neighbour dies|play a note A>close I|-|1|towers,reed,bells,ribbons,ink,nothing,head|Passing Bell|One low note, and all its leaves go down for the day.
neighbour dies|pull S|-|1|bowl,strings,cups,curls,autumn,threads,waist|Heir Apparent|It has the dead one's seeds in its lap, every one.
neighbour dies|wake the ground N|drains its ground|2|mat,mossy,stars,fern,glowing veins,tendrils,knee|Second Chance|The dead stalk is still there. There is a green one coming up through it.
neighbour flowers|copy colour N|-|1|curtain,braid,daisies,hearts,half and half,blossom,head|Me Too|The bean came out red this morning. By noon so did this.
neighbour flowers|open I>lure B|slow|1|wheel,vine,stars,hearts,rose,blossom,waist|Party Wheel|It opens one spoke at a time, and the bees go round after it.
neighbour flowers|darken N|sleeps by day|1|umbrella,bark,no flowers,fans,ink,nothing,head|Jealous Nan|It has leaned over until the other one's flowers are in the shade.
neighbour flowers|repeat a note A|-|1|sail,strings,trumpets,ribbons,gold edge,threads,head|Good News Vine|It passes a note along the bed, and you can hear it get to the far end.
neighbour flowers|lift and float N|brittle|1|arch,strings,tassels,needles,dawn,threads,waist|Showing Off|The marigold is a hand off the ground with all its roots out, turning slowly.
neighbour flowers|copy shape N>light I|-|2|cloud,glass,paper lamps,split leaves,half and half,small lights,waist|Lamp Double|There are two foxgloves now. You can see the wall through one of them.
neighbour flowers|swap places N|-|1|bridge,vine,spirals,curls,stripes,stilt roots,waist|Best Seat|The new flower is round the back, and this is standing in the sun.
neighbour flowers|store and let go S>throw S|slow|2|cage,striped,berries,curls,spots,nothing,waist|Seed Bank|It has been taking the poppy's seeds for days. Today the poppy got them back.
animal near|grab and drag B|-|1|curtain,strings,tassels,needles,silver,threads,head|Hitching Vine|The goat keeps getting as far as the cabbages and then sliding home.
animal near|put to sleep B>drop seeds B|slow|2|mat,mossy,moons,feathers,dusk,seed fluff,knee|Pillow Clover|The fox gets up after an hour with seeds stuck all down one side.
animal near|frighten B|-|2|cage,thorny,thistles,blades,stripes,nothing,waist|Shoo|All its leaves turn over at once, white side out, and the rabbit is gone.
animal near|drop nectar B>slow B|-|1|umbrella,coral,bells,hearts,rose,sap,head|Treacle Bell|The beetles walk in quickly and walk out slowly.
animal near|turn to face B|-|1|sail,bone,daisies,fans,spots,nothing,waist|Cat Watcher|You can tell where the cat is without looking for the cat.
animal near|copy colour B|-|1|knot,vine,no flowers,feathers,half and half,nothing,knee|Hare Leaf|Brown on top, white underneath. The hare sat right on it.
animal near|bounce B|brittle|2|mat,coral,parasols,coins,rose,sap,knee|Frog Bouncer|The frog comes down, goes up, comes down, and leaves by the other side.
animal near|lift and float B|goes dark|2|umbrella,strings,parasols,lace,dawn,threads,tree|Sheep Lifter|The sheep is about a foot up. It is still chewing.
animal near|make a thing G|-|1|bowl,mossy,no flowers,fern,autumn,shelf fungus,knee|Puff Hen|A pale ball comes up by the badger's nose. He sneezes on it.|puffball
animal near|warm B|thirsty|1|cloud,bark,plumes,feathers,autumn,seed fluff,waist|Barn Bush|Two hens are standing with their backs to it.
alone|play a note I>turn to face L|-|1|spiral stair,reed,trumpets,ribbons,dawn,nothing,head|Far Field Horn|You can hear it from the well, on its own out there, once an hour.
alone|split in two I|slow|1|ladder,striped,no flowers,squares,half and half,nothing,waist|Company|On Tuesday there was one of them out there.
alone|hop a tile I|-|1|cage,thorny,no flowers,curls,autumn,stilt roots,waist|Lonesome Joe|It has crossed the whole bare patch this week and is nearly at the beans.
alone|drop nectar P|-|1|umbrella,bark,berries,hearts,gold edge,nothing,tree|Stop A While|There was a sticky drop on your boot, and you had no reason to be out there.
alone|drop seeds G>wet G|short life|2|chandelier,mossy,berries,fern,green,dew,waist|Settler Berry|There is a wet circle in the dry ground with green coming up all over it.
alone|grow I|drains its ground|3|sail,bark,no flowers,fans,autumn,drifting leaves,great tree|Big Quiet|Nothing else grows out there, so it has had all of it.
alone|become it T|-|1|bowl,bone,no flowers,small leaves,spots,held stones,knee|One More Rock|There were six rocks on that hill. There are seven, and one has a leaf.
alone|mist I|-|1|cloud,mossy,plumes,lace,silver,mist,waist|Own Weather|It stands in a small cloud. The rest of the field is in the sun.
crowded|push A|-|2|wheel,thorny,thistles,blades,stripes,tendrils,waist|Elbow Thistle|There is a clear ring round it as wide as a broom.
crowded|shrink A>open I|no seeds|2|umbrella,coral,stars,fans,rose,nothing,head|Queen Bess|Everything next to it has gone small and it has come out in flower.
crowded|hop a tile N|slow|1|bridge,vine,no flowers,hearts,green,stilt roots,waist|Move Along|The cabbage was in the row. Now it is on the path.
crowded|lift and float I|brittle|1|cloud,strings,parasols,feathers,dawn,seed fluff,waist|Room Upstairs|It has given up on the ground and is resting on top of the beans.
crowded|tie a thread N>pull N|-|1|knot,strings,tassels,ribbons,silver,threads,waist|Bundler|Three stalks are tied together as neat as a broom.
crowded|swap places K|slow|1|ladder,vine,spirals,hearts,half and half,tendrils,head|Shuffle Vine|They keep changing over. You have given up on labels.
crowded|warm A>put to sleep A|goes dark|2|curtain,mossy,moons,feathers,dusk,seed fluff,head|Dormitory Vine|The whole bed has its leaves down. It is warm in there, like a stable.
crowded|copy shape N|-|1|square fern,vine,no flowers,split leaves,green,nothing,waist|Blend In|You have weeded this row twice and still not found it.
by water|pull W>store and let go W|slow|2|spiral stair,mossy,cups,ribbons,green,dew,head|Winding Pump|The water goes up the outside of it a step at a time. Every third day it all comes down.
by water|bubbles W|-|1|bridge,coral,no flowers,coins,rose,stilt roots,waist|Pond Kettle|The pond is boiling, but when you put your hand in it is cold.
by water|throw W|brittle|2|wheel,striped,cups,fans,silver,dew,head|Splash Mill|It dips and flicks, dips and flicks. The path is never dry.
by water|become it W|-|1|bowl,glass,no flowers,ribbons,silver,dew,knee|Puddle Plant|You put your foot in it. Then it had leaves again.
by water|warm W>mist G|goes dark|2|cloud,bark,plumes,fern,autumn,mist,waist|Bath Night|The pond smokes at the edges, and two ducks have moved to this end.
by water|light W|-|1|curtain,glass,paper lamps,lace,silver,small lights,tree|Fishing Lamp|You can see down to the stones, and a fish going round them.
by water|copy colour W|-|1|mat,glass,stars,coins,silver,dew,knee|Skylid|It was grey yesterday and so was the pond.
by water|lift and float W|slow|2|chandelier,strings,cups,coins,dawn,dew,head|Drip Upward|Drops come off the pond one at a time and go up into it.
by water|sink and hide T|slow|1|bowl,mossy,no flowers,hearts,green,held stones,waist|Pocket Lily|You skimmed five stones from here, and it has kept them all.
by fire|cool G|-|2|umbrella,glass,no flowers,fans,frost,crystals,head|Fireguard|The grass is scorched up to a line and then it is wet and green.
by fire|store and let go L|goes dark|2|chandelier,bone,paper lamps,coins,gold edge,small lights,head|Ember Chandelier|The fire went out on Sunday. This did not.
by fire|drop seeds G|-|1|cage,bark,berries,needles,autumn,sap,waist|Roast Cone|It ticks as it heats up, and then the seeds come down like hail.
by fire|wet G>mist A|thirsty|2|bowl,mossy,cups,hearts,green,dew,waist|Damper|A hiss, a lot of steam, and somebody's supper is ruined.
by fire|turn to face L|-|1|wheel,vine,daisies,hearts,gold edge,nothing,waist|Toast Daisy|It does one side, then it does the other.
by fire|lift and float I|short life|1|umbrella,strings,parasols,lace,dawn,seed fluff,waist|Smoke Rider|It goes up with the hot air and comes down when the fire is low, a bit black underneath.
by fire|play a note I|brittle|1|towers,reed,trumpets,blades,autumn,nothing,waist|Kettle Reed|It starts as a hiss and ends as a whistle. Nobody has put any tea on.
by fire|darken L|-|1|curtain,bark,no flowers,hearts,ink,nothing,head|Snuffer|The fire is still burning. You can feel it, but you cannot see it.
lit|store and let go L>open I|sleeps by day|2|umbrella,glass,paper lamps,lace,glowing veins,small lights,head|Penny Bank Lamp|Shine a light on it and it goes out. Do that three times and stand back.
lit|turn to face L|-|1|sail,reed,daisies,fans,gold edge,nothing,head|Moth Daisy|You walked past with a lamp and it followed you to the gate.
lit|split in two L|-|2|chandelier,glass,no flowers,squares,rainbow,crystals,head|Two Lamp Tree|There is one lamp on the wall and two shadows of you.
lit|sink and hide I|no seeds|1|mat,vine,no flowers,small leaves,ink,nothing,knee|Night Clerk|Lift your lamp and you see the last of it going down the hole.
lit|copy colour N|-|1|square fern,glass,no flowers,squares,rainbow,crystals,waist|Church Window Fern|Hold a leaf up. You can see the poppy through it, and it has gone the same red.
lit|play a note I|brittle|1|wheel,glass,bells,coins,silver,crystals,waist|Glass Harp|Each time the sun comes round the wall there is a thin ringing.
lit|grow I|slow|2|spiral stair,vine,stars,hearts,green,nothing,head|Lamplighter's Bean|It has grown round to the side where you leave the lantern.
lit|make a thing G|goes dark|1|towers,glass,cups,coins,gold edge,small lights,waist|Lightcatcher|There is a bead under it with a bit of yellow in the middle that does not go away.|bead
lit|drop nectar G>lure B|-|1|bowl,coral,cups,hearts,rose,sap,waist|Sun Syrup|It runs down the side and sets like candle wax. The wasps have found it.
warmed|open I>drop seeds G|-|1|cloud,bark,berries,feathers,autumn,seed fluff,waist|Oven Cone|It comes apart in layers as it warms up, with a seed under every one.
warmed|lift and float I|brittle|2|umbrella,strings,parasols,lace,dawn,threads,head|Hot Air Hattie|It fills out, creaks, and is only held down by one root.
warmed|mist A|thirsty|1|bowl,mossy,plumes,fern,silver,mist,waist|Damp Dora|The wall behind it has gone green.
warmed|pull N|-|1|knot,braid,no flowers,curls,rose,tendrils,waist|Cuddle Root|They were a step apart this morning. You could not get a knife between them now.
warmed|play a note I>light I|-|2|chandelier,strings,bells,coins,gold edge,small lights,head|Parlour Tree|It creaks up to a note like an old floor, and then the lamps come on.
warmed|wake the ground G|short life|2|mat,mossy,stars,fern,glowing veins,tendrils,knee|Hotbed Moss|The soil is heaving a little, like porridge. There are shoots in it.
warmed|drain ground W|attracts mud|2|bridge,vine,trumpets,ribbons,green,stilt roots,head|Thirsty Horse|There is a gulping sound, and the pond goes down a finger.
warmed|make a thing G|slow|1|umbrella,mossy,no flowers,hearts,spots,shelf fungus,waist|Proving Cap|It rises under the leaves like a loaf and then rolls out.|puffball
pushed|push N|-|1|ladder,bone,no flowers,blades,stripes,stilt roots,waist|Domino Reed|It leans on the next one, and that one leans on the one after.
pushed|play a note I|-|1|towers,reed,bells,squares,silver,nothing,waist|Knock Knock|It sounds like the lid of a tin.
pushed|hop a tile I|-|1|wheel,thorny,no flowers,curls,autumn,stilt roots,waist|Budge Up|You leaned on it to tie your boot, and you are both somewhere else now.
pushed|drop seeds G|short life|1|chandelier,vine,berries,hearts,autumn,seed fluff,waist|Pepperpot|One knock and your boots are full of it.
pushed|close I>push N|slow|2|cage,thorny,no flowers,split leaves,ink,nothing,waist|Barndoor Bramble|It slams, and everything beside it leans the other way.
pushed|sink and hide I|no seeds|1|spiral stair,coral,no flowers,coins,rose,nothing,waist|Drill Weed|It turns as it goes down and leaves a very neat hole.
pushed|split in two T|-|2|knot,bone,stars,needles,gold edge,held stones,waist|Quarryman|There is a crack, and the big stone by the path has a flat side.
pushed|warm P|-|1|sail,mossy,no flowers,feathers,autumn,seed fluff,head|Lean On Me|Put your back against it. It gives a bit and then it is as warm as a loaf.
pushed|throw W|brittle|1|bowl,striped,cups,fans,stripes,dew,waist|Full Basin|You only brushed it, and the whole lot went in your boot.
note heard|repeat a note A>open I|-|1|towers,reed,trumpets,ribbons,gold edge,nothing,head|Back Row Trumpet|It is always half a beat behind.
note heard|turn to face C|-|1|sail,vine,no flowers,fans,spots,nothing,head|Big Ears|Two wide leaves come round together, like a horse's.
note heard|wake the ground G|drains its ground|2|mat,mossy,bells,fern,glowing veins,tendrils,knee|Reveille Moss|Play it something, and the bare soil comes up in green pimples.
note heard|light I|-|1|chandelier,strings,paper lamps,coins,dusk,small lights,head|Whistle Lamp|Whistle and it comes on. A thrush has worked this out as well.
note heard|throw S>close I|slow|2|spiral stair,striped,trumpets,curls,stripes,nothing,head|Cork Popper|It waits for the end of the tune.
note heard|put to sleep B|-|2|cloud,mossy,moons,feathers,dusk,seed fluff,waist|Lullaby Moss|The dog lay down in the second verse.
note heard|bounce G|brittle|2|mat,strings,no flowers,coins,gold edge,threads,knee|Dance Floor Weed|The gravel round it hops, a little after each note.
note heard|shrink I|-|1|knot,braid,no flowers,small leaves,ink,nothing,knee|Cover Your Ears|All of it draws in tight. It comes out again when you stop.
note heard|frighten B|-|1|wheel,thorny,thistles,blades,stripes,nothing,waist|Bad Singer|It joins in, and the sparrows leave.
note heard|lift and float I>lure P|goes dark|2|umbrella,glass,parasols,lace,dawn,small lights,head|Ballroom Parasol|It comes up off its roots and turns. Two people were watching when you looked round.
note heard|tie a thread K|-|1|bridge,strings,tassels,needles,silver,threads,head|Fiddle Vine|A new string goes across, and the next note makes it buzz.
dawn|swap places K>open I|no seeds|2|spiral stair,braid,stars,hearts,dawn,blossom,head|Shift Change|The night one goes there, the day one comes here, and it opens.
dawn|copy colour W|-|1|bowl,glass,moons,ribbons,silver,dew,waist|Pond Glass|Pale pink at six o'clock, like the pond. Then grey, like the pond.
night|tie a thread T|-|1|cage,strings,no flowers,needles,ink,threads,knee|Stone Sewer|Every pebble along the wall is on the same grey string.
night|lift and float K|slow|2|cloud,strings,paper lamps,lace,dusk,threads,head|Night Kites|There are three of them over the shed, and a fourth is still tugging.
3:14|bubbles W|-|1|bridge,coral,cups,coins,rose,stilt roots,waist|Teatime Pond|The pond gives one large blop.
rain|swap places T|slow|1|mat,coral,no flowers,coins,spots,held stones,knee|Stepping Leaf|The third stepping stone gave a bit when you trod on it, and it was green.
dry spell|lure B>drain ground G|brittle|2|curtain,thorny,berries,needles,gold edge,sap,head|Watering Hole|There are tracks from every side, but the ground in the middle is dust.
frost|become it N|short life|1|cloud,glass,no flowers,split leaves,frost,crystals,waist|Ice Copy|It is the holly in every detail, and it drips when the sun gets to it.
touched|become it N|no seeds|1|knot,vine,no flowers,split leaves,half and half,nothing,waist|Who Me|You had hold of a nettle. Now you have hold of a lettuce.
touched|grow I>darken G|-|3|umbrella,bark,no flowers,fans,ink,nothing,great tree|Sudden Shade|You patted it, and now you cannot see the house.
alone|copy shape T|-|1|knot,bone,no flowers,small leaves,spots,held stones,waist|Field Post|You leaned your spade on it. The spade fell over when it changed back.
passer-by|bounce T>play a note I|-|1|mat,bone,bells,coins,gold edge,held stones,knee|Loose Change|The gravel jumps when you go by, and something in it rings.
neighbour dies|turn to face N|-|1|towers,bone,no flowers,blades,ink,nothing,head|Mourner Reed|Nobody planted them in a ring. They have all turned inward.
lit|lift and float S>turn to face L|-|1|cloud,strings,plumes,feathers,gold edge,seed fluff,waist|Dust In A Sunbeam|The seeds go up the light like the dust in a barn.
gust|repeat a note I|-|1|bridge,strings,trumpets,ribbons,dusk,threads,head|Bridge Organ|Last night's tune, out of order, whenever the wind gets under it.
touched|shoot pods C|slow|1|bowl,striped,cups,split leaves,stripes,nothing,waist|Rude Pea|A pod splits, and something hard gets you on the kneecap.
mud near|shoot pods M|thirsty|2|sail,reed,no flowers,blades,gold edge,nothing,head|Sentry Pea|Clack, clack, and a splat in the dark by the wall.
fired|shoot pods Y|slow|2|bowl,striped,no flowers,fans,green,nothing,waist|Pea Sling|It kicks. The pea goes straight through the shed door and you hear it land in the shed.
passer-by|throw T|attracts mud|1|towers,thorny,thistles,blades,spots,nothing,head|Heckler|You walked by with a bucket. There is a dent in the bucket.
gust|shoot pods X|no seeds|1|sail,strings,tassels,ribbons,dawn,threads,head|Squall Pea|Every time the wind gets up something breaks a window.
hurt|shoot pods C>close I|slow|2|cage,bark,no flowers,coins,ink,nothing,waist|Quits|You hit it with the hoe. It hit you with a pea. Now it has shut.
note heard|shoot pods C|-|1|ladder,reed,trumpets,squares,stripes,nothing,head|Music Critic|Four bars in, a pea takes your hat off.
animal near|shoot thorns B|-|2|wheel,thorny,thistles,needles,autumn,nothing,waist|Keep Off Thistle|There is a half circle of thorns in the lawn, all leaning the same way.
mud near|shoot thorns M>light I|goes dark|2|umbrella,thorny,thistles,needles,glowing veins,small lights,head|Watch Thistle|It lit up at three in the morning. By breakfast there was a mud heap with forty thorns in it.
fired|shoot thorns Y|thirsty|2|square fern,thorny,no flowers,needles,green,nothing,waist|Fan Of Pins|The fence looks like a hairbrush.
touched|shoot thorns X|brittle|1|knot,thorny,no flowers,curls,rose,nothing,knee|Pincushion Peg|You will be picking them out of your sleeve until supper.
pushed|shoot thorns X>hop a tile I|slow|2|cage,thorny,thistles,blades,stripes,stilt roots,waist|Hedgehog Jack|It bristles, lets go, and is a step further off than it was.
warmed|shoot thorns X|no seeds|1|chandelier,thorny,stars,needles,gold edge,nothing,waist|Fireside Bramble|It ticks for a while first. Move your chair.
fired|lob a burst pod Y|slow|2|bowl,mossy,berries,hearts,rose,nothing,waist|Orchard Sling|The fruit goes up, takes its time, and comes down with a crump.
mud near|lob a burst pod M|drains its ground|2|arch,bark,berries,fans,autumn,sap,tree|Night Orchard|The thump rattles the cups. Next morning there is a bowl in the ground with green edges.
crowded|lob a burst pod A>feed ground G|short life|2|umbrella,vine,berries,split leaves,spots,nothing,head|Elbow Room|There were nine plants round it. There is good loose soil round it now.
by fire|lob a burst pod X|brittle|2|cage,bark,berries,needles,ink,sap,waist|Chestnut Nan|You hear one roll. Then you hear it.
rain|store and let go W>lob a burst pod X|slow|3|bowl,coral,cups,hearts,rose,dew,waist|Last Straw Lily|It fills up a little more each day, and leans back a little more each day.
fired|sticky pod Y|-|2|curtain,vine,berries,hearts,rose,sap,waist|Tar Plum|It sticks to the wall and sits there. You have time to walk away, and you should.
animal near|sticky pod B|slow|1|mat,strings,berries,coins,gold edge,sap,knee|Burr Bomb|The fox trotted off with it on his tail. There was a pop behind the hill, and a cross fox.
touched|sticky pod C|attracts mud|1|curtain,vine,berries,hearts,spots,sap,head|Parting Gift|Check your back. There is a berry on it, and it is ticking.
mud near|sticky pod M>play a note I|-|2|towers,striped,berries,squares,stripes,sap,waist|Ticket Bush|One berry each. Then a note. Then they go off in the order they came.
fired|rooting seed Y|-|1|sail,reed,plumes,feathers,green,seed fluff,waist|Far Planter|You shot the scarecrow with it on Friday. The scarecrow is in leaf.
hurt|rooting seed C|-|2|knot,vine,no flowers,curls,green,tendrils,waist|Grudge Seed|There is a small green shoot coming out of the hoe handle.
mud near|rooting seed M|slow|2|chandelier,braid,plumes,fern,green,seed fluff,head|Settle Down Vine|The mud thing got as far as the gate. It is a flowerbed now.
gust|rooting seed G|-|1|cloud,strings,plumes,small leaves,silver,seed fluff,waist|Wall Splitter|There is a seedling in the roof, one in the gutter and one in your hat.
passer-by|whip P|slow|1|curtain,braid,no flowers,ribbons,ink,tendrils,head|Schoolmaster|One smack across the back of the hand, and it hangs still again.
mud near|whip M|thirsty|2|knot,braid,no flowers,ribbons,stripes,tendrils,waist|Yard Broom Vine|It cracks like a wet sheet and there is mud up the wall.
fired|whip Y|brittle|2|spiral stair,braid,no flowers,ribbons,green,tendrils,waist|Drover's Bean|It takes the top off a nettle at four steps. Mind your own ear.
hurt|whip X>shrink I|-|2|cage,vine,no flowers,curls,spots,tendrils,waist|Sore Loser|It lashes out once all the way round and then makes itself very small.
note heard|whip X|slow|1|wheel,braid,bells,ribbons,gold edge,tendrils,waist|Conductor|It beats time. Stand further back.
touched|bite and spit C|-|1|bowl,thorny,cups,hearts,rose,sap,waist|Glove Eater|It shut on your hand, had a think, and gave it back wet.
animal near|bite and spit B|slow|2|bowl,bark,cups,split leaves,spots,sap,head|Gander Trap|A leaf closes, there is some honking, and a goose lands by the pump.
mud near|bite and spit M>wet G|attracts mud|2|cage,bark,no flowers,hearts,ink,sap,head|Swill Trap|It swallowed the mud thing and spat out two stones and a boot.
passer-by|bite and spit P|short life|2|bowl,mossy,cups,fans,green,sap,tree|Big Molly|It was dark for a moment and it smelled of cucumber. Then you were on the path.
fired|grab and drag Y|-|2|spiral stair,vine,no flowers,curls,green,tendrils,waist|Hook Vine|It took hold of the tree across the ditch, and then you were across the ditch.
mud near|grab and drag M>bite and spit M|drains its ground|3|knot,braid,no flowers,curls,ink,tendrils,waist|Under You Go|There is a drag mark up to it, and a wet boot some way off.
night|grab and drag T|-|2|bridge,vine,no flowers,ribbons,dusk,held stones,head|Stone Rustler|The top course of the wall was there when you went to bed.
rain|lightning N|brittle|2|towers,glass,stars,needles,glowing veins,crystals,head|Fence Of Sparks|There is a blue snap between the two of them and the hair on your arms gets up.
mud near|lightning M|goes dark|3|chandelier,glass,thistles,needles,glowing veins,crystals,tree|Storm Thistle|The mud has gone hard and shiny, like a jug.
fired|lightning Y|thirsty|2|wheel,glass,stars,needles,glowing veins,crystals,waist|Spark Wheel|Your teeth ache for a second. The bucket is hot and has a hole in it.
touched|lightning X|slow|1|square fern,glass,no flowers,squares,glowing veins,nothing,waist|Doorknob Fern|You know when you touch a doorknob in wool socks. It is that, with a bang.
frost|store and let go L>lightning A|sleeps by day|3|ladder,glass,stars,needles,frost,crystals,tree|Winter Battery|It crackled for two nights. On the third the whole row lit up from one end to the other.
by water|steam X|thirsty|2|bowl,bark,cups,fans,autumn,mist,waist|Scalder|The lid lifts and rattles before it goes. You get about one breath of warning.
watered|steam X|-|1|cloud,bark,moons,lace,rose,mist,waist|Cross Kettle|It does not like cold water. Your eyebrows are damp.
fired|steam Y|thirsty|2|wheel,bark,trumpets,fans,silver,mist,waist|Laundry Horn|The snow is gone in a wedge out to the fence, and so is the paint.
mud near|steam M>dry G|goes dark|2|arch,bark,no flowers,fans,autumn,mist,head|Kiln Arch|They come through it wet and they do not come out the other side walking.
frost|freezing breath X|-|2|sail,white bark,moons,fans,frost,crystals,head|Winter Mouth|Your scarf has gone stiff as a plank.
fired|freezing breath Y|slow|2|umbrella,glass,trumpets,feathers,frost,crystals,waist|Pond Stopper|You pointed it at the pond and walked across.
mud near|freezing breath M|goes dark|2|cloud,white bark,plumes,lace,frost,mist,head|Still Night|There are three mud things by the gate with frost on them. One has a foot up.
passer-by|dizzy pollen P|short life|1|chandelier,vine,daisies,fern,gold edge,seed fluff,head|Giddy Nell|You walked into the same post twice.
animal near|dizzy pollen B>put to sleep B|-|2|cloud,mossy,plumes,feathers,rose,seed fluff,waist|Drunk Goat Weed|The goat is going round and round to the left, more and more slowly.
fired|dizzy pollen Y|slow|2|umbrella,reed,plumes,feathers,dusk,seed fluff,waist|Sneeze Parasol|A yellow cloud goes down the path at walking pace. Do not follow it.
mud near|dizzy pollen M|-|1|curtain,mossy,tassels,lace,gold edge,seed fluff,head|Wrong Way Willow|The mud things have been walking into the wall all night.
rain|acid T|drains its ground|2|arch,coral,cups,split leaves,ink,sap,waist|Wall Eater|The bricks have gone soft at the corners, like soap.
fired|acid Y|brittle|2|bowl,coral,cups,hearts,glowing veins,sap,waist|Etching Lily|It fizzes on the rock for a minute and then there is a hole you could put a cat through.
hurt|acid C|-|1|curtain,coral,berries,fans,rose,sap,waist|Spoil Sport|Your hoe is a stick now.
dry spell|acid G>wake the ground G|short life|2|spiral stair,coral,no flowers,needles,ink,sap,waist|Limewort|The rubble hisses, sinks, and by evening there is a patch of dark soil.
gust|runner N|short life|2|wheel,vine,no flowers,split leaves,green,tendrils,knee|Bolting Bean|It was by the well at noon. By one it was by the gate, and all the ground between is green.
fired|runner Y|-|2|mat,vine,no flowers,hearts,green,tendrils,knee|Fuse Vine|It goes off through the grass faster than you can run, and there is a shake at the far end.
mud near|runner M>burst roots M|slow|3|mat,braid,thistles,blades,ink,tendrils,waist|Lawn Hound|A crease runs across the grass towards the mud thing, stops under it, and up it goes.
passer-by|burst roots X|slow|2|knot,bark,no flowers,needles,ink,stilt roots,waist|Trip Root|The ground humps up a moment before. If you are quick you can step off it.
mud near|burst roots M|drains its ground|2|cage,bark,no flowers,split leaves,autumn,stilt roots,head|Basket Oak|There is a cage of roots by the gate this morning with some dry mud in it.
fired|burst roots Y|thirsty|3|towers,bark,no flowers,needles,autumn,stilt roots,waist|Knuckle Root|You feel it go under your boots. Then the cart is on its side.
pushed|burst roots N|-|1|bridge,bark,no flowers,small leaves,spots,stilt roots,waist|Temper Root|You leaned on it. Now the plant next door is on its side and there is a step in the path.
hurt|raise a wall C|slow|2|ladder,thorny,no flowers,blades,stripes,tendrils,waist|Front Door Hedge|You hit it once, and then you were looking at a hedge.
fired|raise a wall Y|short life|2|ladder,vine,no flowers,squares,green,tendrils,waist|Quick Hedge|It comes up out of the ground with a rip, as high as your chin, with a snail still on it.
mud near|raise a wall M|drains its ground|2|arch,thorny,no flowers,split leaves,ink,held stones,head|Bolt The Gate|There is a wall where the gap was. Something is knocking on the far side.
touched|launch P|-|2|mat,coral,parasols,coins,rose,nothing,waist|Upsy Daisy|You could see the whole garden, and then the compost heap, quite close.
passer-by|launch T|slow|2|spiral stair,braid,no flowers,fans,stripes,held stones,waist|Bad Shelf|A stone goes up. You stand there and wait to find out where it comes down.
fired|launch Y|brittle|2|bridge,braid,no flowers,split leaves,gold edge,held stones,waist|Table Fork|Put a brick on it. There is no brick, and then there is a noise from the pond.
animal near|launch B>dizzy pollen B|-|2|mat,mossy,parasols,hearts,dawn,seed fluff,knee|Rabbit Lift|The rabbit came down in the hay and sat there for some time.
shot passes|catch and throw back I|slow|2|bowl,braid,cups,fans,stripes,nothing,head|Return Post|It caught the pea, drew back, and sent it home.
shot passes|catch and throw back A|slow|1|sail,reed,no flowers,hearts,gold edge,threads,head|Backstop|You throw a stone at the crow and get hit by a stone.
hurt|swell and slump I|thirsty|3|cloud,bark,no flowers,hearts,rose,nothing,waist|Puffed Up|It was as big as the shed for the time it takes to say so.
passer-by|swell and slump I>frighten P|goes dark|2|umbrella,mossy,moons,split leaves,spots,nothing,waist|Boo Cabbage|It fills the whole path and creaks. Then it sags, and there is a cabbage.
mud near|swell and slump I>whip M|slow|3|towers,braid,thistles,blades,ink,tendrils,head|Uncle Barrel|It goes up past the roof, knocks something flat, and lies down for the rest of the night.
rain|store and let go W>explode I|short life|3|bowl,coral,berries,hearts,rose,dew,waist|Third Day Gourd|There is a round hole full of soft black earth and every window has a seed on it.
warmed|explode I>drop seeds G|short life|3|cloud,bark,berries,feathers,autumn,sap,waist|Do Not Toast|Bits of it came down for quite a while.
hurt|explode I|short life|2|knot,thorny,berries,curls,ink,sap,knee|Spite Turnip|You kicked it. You are sitting down now, on the other side of the bed.
neighbour dies|explode I|short life|2|chandelier,thorny,berries,needles,rose,crystals,waist|Not Without Me|Where there were two plants there is one wide dent with worms in it.
fired|jumping fire Y|thirsty|2|wheel,bark,plumes,feathers,autumn,sap,waist|Match Reed|It catches the first dry thistle, and that one catches the next.
dry spell|jumping fire A|short life|2|curtain,reed,plumes,blades,autumn,seed fluff,head|Hayloft Weed|There is a black line across the stubble, and it has jumped the ditch.
warmed|jumping fire N>drop seeds G|short life|2|sail,bark,plumes,needles,autumn,sap,head|Phoenix Broom|It burns down to the root, and the soil under the ash is already moving.
mud near|magnet M>throw T|slow|3|wheel,bone,no flowers,squares,silver,held stones,head|Scrap Wheel|Nails, a hinge, half a kettle. It turns faster and faster and then you want to be behind something.
animal near|magnet B|-|1|arch,bone,no flowers,coins,silver,held stones,head|Button Thief|Your belt pulls to one side as you go past, and the crows keep well off.
fired|magnet Y>shoot pods Y|brittle|3|spiral stair,glass,no flowers,coins,silver,held stones,waist|Tin Magpie|It took the spoon off the table and put it through the fence.
picked up|play a note I|-|1|knot,vine,bells,small leaves,dawn,nothing,knee|Put Me Down|It rings all the way back to the house.
picked up|light I|goes dark|2|umbrella,glass,paper lamps,lace,gold edge,small lights,knee|Hand Lamp Lily|Lift it and you can see the steps. Set it down and mind the steps.
picked up|bite and spit C|-|1|bowl,thorny,cups,hearts,spots,sap,knee|Bag Biter|You have carried it as far as the gate. Your glove is still by the shed.
picked up|warm P|thirsty|1|bowl,bark,moons,feathers,autumn,seed fluff,knee|Lining Coal|You can feel it through the lining of your coat.
fired|lightning Y>light G|sleeps by day|2|umbrella,glass,moons,fans,silver,small lights,waist|Long Lamp|One white flash on the far wall. You can see it with your eyes shut.
fired|freezing breath Y>wet G|thirsty|2|curtain,mossy,cups,ribbons,green,dew,waist|Fire Bucket Fern|It puts out the bonfire, the lamp and your pipe, and the ground is slush.
fired|rooting seed Y>wake the ground G|goes dark|2|wheel,mossy,stars,fern,glowing veins,small lights,waist|Spring Torch|There is a green stripe across the bare field where you swung it.
rain|store and let go W>launch X|slow|3|chandelier,coral,cups,hearts,green,dew,head|Roof Tank|It had been holding on to all that since Monday, and you were standing under it.
lit|store and let go L>play a note I|goes dark|2|cloud,glass,paper lamps,lace,rainbow,small lights,head|Carnival Jar|It goes off like a tray of glasses, and for a minute you can see the hills.
hurt|play a note I>lure B|-|1|towers,reed,trumpets,ribbons,rose,nothing,waist|Tell Tale|You cut one leaf. It is still telling everybody.
hurt|split in two I|-|2|ladder,striped,no flowers,squares,half and half,nothing,waist|Pruner's Regret|You cut it down on Monday, twice, and again on Wednesday. Now there are eight.
hurt|sink and hide I>burst roots C|slow|2|spiral stair,bark,no flowers,curls,ink,stilt roots,waist|Second Thoughts|It went into the ground. You waited. You were standing in the wrong place.
shot passes|close I|-|1|cage,bone,no flowers,squares,silver,nothing,waist|Shutter Reed|A pea goes by and it is all lids.
shot passes|swell and slump I|slow|2|ladder,bark,no flowers,fans,stripes,nothing,waist|Bodyguard|There is suddenly a great deal of leaf in front of you, with a thorn in it.
shot passes|open I>shoot thorns H|thirsty|2|umbrella,thorny,thistles,blades,gold edge,nothing,waist|Two Can Play|It lets the first one go by. Then it opens.
mud near|light G>shoot pods M|-|2|towers,glass,paper lamps,blades,glowing veins,small lights,head|Night Watchman|A lamp comes on, then a clack, then wet feet running.
mud near|sticky pod M|-|2|mat,coral,no flowers,ribbons,ink,sap,knee|Boot Glue|Three prints, each one closer to the last, and then a boot.
mud near|launch M|goes dark|2|umbrella,strings,parasols,lace,silver,threads,tree|Mud Kite|There is something on the barn roof, dripping. It is quite calm.
night|lightning N>light G|sleeps by day|3|arch,glass,stars,needles,glowing veins,crystals,tree|Wire Willow|A blue thread jumps from tree to tree down the row. You can smell matches.
rain|swell and slump I>throw W|slow|3|umbrella,bark,cups,hearts,green,dew,tree|Elephant Rhubarb|It drinks until you cannot get past it, then sits down, and the yard is a pond.
by water|freezing breath B|goes dark|2|bridge,white bark,trumpets,feathers,frost,crystals,head|Ice Ferry|The pond is hard as far as the reeds, and there is a duck on it who had other plans.
animal near|swell and slump I|-|2|cloud,thorny,no flowers,feathers,spots,nothing,waist|Toad Bush|The cat came round the corner, and went back round the corner.
crowded|jumping fire A|short life|2|cage,bark,thistles,blades,autumn,sap,head|Clear The Room|It smells of toast, and there is a lot more sky than there was.
fired|recoil Y|brittle|3|wheel,reed,no flowers,split leaves,stripes,stilt roots,waist|Old Backfire|It knocks over what you point at and then it knocks over you.
`;
