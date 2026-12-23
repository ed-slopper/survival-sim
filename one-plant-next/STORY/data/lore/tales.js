/* Eight small stories, one to a place. Found by looking and doing; the game never remarks on them.
   Load after why-talk.js. src/tales.js keeps what has happened. objects.md says what to draw.
   act: 1 to 5 the lands. area: lake, hill, wells, the small areas between them.
   beats  id  the object is asked for as 'tale.id'.  at: where it lies.  st: its states, first one first. No st: it only lies there.
          do: what the hand does (look lift carry put mend plant dig turn give).  need: other beats that must stand like this first.
          sets: another beat that changes with it.  by: what brings a state about.
          then: [beat, state, days, from] follows by itself, that many mornings after it came to stand at from.
   stays  what has to be true for the place to be changed for good.
   see, after, secret, main, change: for writers and artists only. Never on screen, no label, no log, no toast. */
var LORE_TALE=[
{id:'cups',act:1,secret:'One man came here once a year for thirty-one years and always kept a second place, in case somebody turned up. Nobody did.',main:'Hal. The player only learns whose places they were in the fourth land.',
 beats:[
 {id:'lip',at:'cinema.roof',see:'The edge of the odd hole is worn in five or six grooves side by side, one much deeper than the rest.'},
 {id:'broom',at:'cinema.stairs',see:'A strip swept clean down the broken stairs, one man wide. A broom at the bottom, worn to the wood.'},
 {id:'cloth',at:'cinema.hall',do:'lift',st:['on','off'],see:'Next to the worn-out seat is one with a folded cloth on it.',after:{off:'The plush under the cloth is as good as new. Nobody has ever sat here.'}},
 {id:'pegs',at:'cinema.booth',see:'Two pegs by the door. One is polished by a coat. The other still has its paint.'},
 {id:'cup',at:'cinema.booth',do:'carry',st:['wrapped','held','hung'],see:'A cup in a cloth. The folds have gone white. It has never been drunk from.'},
 {id:'stools',at:'cinema.understage',see:'Two stools made by the same hand. One worn through and mended with brass. In the joints of the other there is still sawdust.'},
 {id:'board',at:'baths.furnace',do:'turn',st:['his','moved'],see:'A draughts board scratched on a slab. The stone under it is worn in a ring, from being turned round after every move.'},
 {id:'hooks',at:'baths.camp',do:'put',st:['one','two'],need:{cup:'held'},sets:{cup:'hung'},see:'One cup upside down. Two hooks above it, one worn, one bright.'}],
 stays:{hooks:'two'},change:'Two cups hang there. Anybody who comes down with the player drinks from the second one and puts it back.'},

{id:'stones',act:2,note:'st-note',secret:'Ewan Reddle, salt raker, laid one white stone a year where the wet from the sea wall had got to. His daughter Greer went on with it. She told him every year that it had not moved.',main:'The sea is being held, and it is leaking. Roots can hold ground that a wall cannot, which is what the first of the three choices needs.',
 beats:[
 {id:'line',at:'quay.flat',see:'A line of white stones over the bare flat, from the salt pans toward the wall of the sea. Twelve big ones. Then they are small, and lie closer together. Then they are big again.'},
 {id:'rake',at:'quay.pan',see:'A salt rake in a dry pan. The handle is worn in two places, one high, one at the height of a child.'},
 {id:'seats',at:'quay.bank',see:'Two hollows sat into a bank, a wide one and a narrow one, both facing the wall.'},
 {id:'ear',at:'quay.wall',see:'A smooth place on the mud wall at the height of an ear. Lean there and it is louder.'},
 {id:'reeds',at:'quay.flat',see:'Three short rows of dead stalks on the dry side of the last stone. Somebody tried, and planted where it was comfortable to stand.'},
 {id:'heap',at:'quay.ledge',do:'carry',st:['lying','held','laid'],opens:'st-note',see:'A heap of stones in a niche, sorted by size. One has been set apart, wiped, ready.'},
 {id:'wet',at:'quay.wet',do:'put',st:['bare','stone','rooted','held'],need:{heap:['held','laid']},sets:{heap:'laid'},see:'The edge of the wet, four steps this side of the last stone.',by:{rooted:'four living plants of the player stand in the wet within three steps of the stone'},then:['wet','held',6,'rooted']}],
 stays:{wet:'held'},change:'The wet stops at the last stone and draws back a little every season. Behind it the salt goes, and the flat can be planted.'},

{id:'basket',act:3,note:'bk-note',secret:'One picking machine has a hole in its basket. For seventy years it has carried seedlings to the platform and dropped some on the way. S. Orrin mended the basket out of kindness, saw that nothing came up any more, and cut it open again.',main:'The machines still follow their last order to the letter. This one does the opposite by accident. It is the smallest proof that such a thing can be taught.',
 beats:[
 {id:'row',at:'orchard.road',see:'A long crooked line of grey pear trees across empty ground. The far ones are old and thick. Toward the platform they are no taller than a hand.'},
 {id:'picker',at:'orchard.road',see:'One machine walks beside the line, slowly, by day. It keeps to its own track, knee deep by now. It does not mind company.'},
 {id:'hole',at:'orchard.picker',do:'mend',st:['holed','mended','holed again'],see:'Its basket has a hole in the bottom, the size of a fist.'},
 {id:'gap',at:'orchard.road',see:'Half way along, for about forty steps, there are no trees at all.'},
 {id:'patch',at:'orchard.gapend',do:'look',opens:'bk-note',see:'Where the trees begin again lies a round of woven willow, a neat patch, cut out with a knife.'},
 {id:'seat',at:'orchard.rise',see:'A flat stone on a rise, with a hollow worn in it. From here one sees the whole line and the gap.'},
 {id:'crate',at:'orchard.platform',see:'At the platform every crate is full to the brim except one row, where there are three or four seedlings in each.'},
 {id:'load',at:'orchard.picker',do:'give',st:['theirs','yours','growing'],need:{hole:['holed','holed again']},see:'The basket is open at the top, at the height of a hand.',then:['load','growing',4,'yours']}],
 stays:{load:'growing'},change:'Along its road, step by step over the days, comes up whatever the player put into the basket. The machine does not notice. A mended basket drops nothing, and can be opened again.'},

{id:'hollows',act:4,note:'hl-note',secret:'A chain of sleeping hollows over the cold ground. Everybody who uses one leaves it full for the next. One family took everything out of the fifth and never came back to fill it, so nobody got farther than the fifth.',main:'Hal\'s lamp at the bottom gate stands over the first one. He put it there twenty-three years late for a man he had shut out. The whole chain lives by the same rule: somebody may come.',
 beats:[
 {id:'lamp',at:'terraces.gate',see:'A lamp on a patched post, still burning. Under it a hollow in the bank, out of the wind.'},
 {id:'chain',at:'terraces.way',see:'Six more, each just in sight of the one before. In each lie dry sticks, a blanket and something to eat out of, and a cord with knots in it.'},
 {id:'cord',at:'terraces.way',see:'The cords of the first four have many knots. The last two have none.'},
 {id:'fifth',at:'terraces.fifth',do:'put',st:['empty','sticks','full','used'],see:'The fifth is swept clean. There is nothing in it but a small horse cut out of wood, standing in the middle.',by:{sticks:'dry sticks or stalks',full:'something warm: a woolly plant, a blanket'},then:['fifth','used',5,'full']},
 {id:'horse',at:'terraces.fifth',do:'carry',st:['there','held','back'],opens:'hl-note',see:'A small wooden horse. One ear has been chewed.'},
 {id:'far',at:'terraces.far',see:'In the sixth and seventh the blankets are thick with dust and have never been unfolded.'},
 {id:'turned',at:'terraces.fifth',see:'Old snowshoe prints, frozen hard, come as far as the fifth and go back.'}],
 stays:{fifth:'used'},change:'One morning the ash is warm in the fifth, there is a knot in the cord, and something has been left. From then on people come over the pass from time to time, and some of them stay.'},

{id:'loaf',act:5,note:'lf-note',secret:'ALMANAC baked one loaf a day for Hester Bly, who was blind, and changed the way there as she grew old. She died. A fox took the loaf. It lowered the rail.',main:'It is kind, exactly, and it does not know what it is being kind to. Whoever wants it to count something else can begin here.',
 beats:[
 {id:'rails',at:'server.hatch',see:'Three handrails along the wall, one below the other, each worn. Under them is a fourth, a hand above the floor. That one is worn as well.'},
 {id:'bench',at:'server.hatch',see:'A seat half way along the passage, then one after ten steps, then one after five.'},
 {id:'hatch',at:'server.hatch',do:'look',st:['shut','loaf'],opens:'lf-note',see:'A small iron door. Every morning there is a warm loaf behind it.'},
 {id:'hole',at:'server.passage',see:'A hole low in the wall, its edge rubbed smooth and full of red hair and crumbs.'},
 {id:'fox',at:'server.passage',see:'If one waits, a fox comes along under the lowest rail, takes the loaf and goes home with it.'},
 {id:'stick',at:'server.hatch',see:'A white stick on two hooks. Somebody has gone on dusting it.'},
 {id:'give',at:'server.hatch',do:'give',st:['empty','given','answered'],need:{hatch:'loaf'},see:'The shelf behind the door is deep enough for two things.',then:['give','answered',1,'given']}],
 stays:{give:'answered'},change:'Next morning there are two loaves. One has in it whatever was put on the shelf. If a child has been along, there is a fifth rail within the week, at the right height.'},

{id:'loop',area:'lake',secret:'Two old people on opposite shores sent each other eggs and knitting on a loop of rope for years. They had never met. Neither could swim. The rope broke with one sleeve to go.',main:'What goes over the outflow goes to the sea. Weeks later Orla has a leaf in a bucket, with red wool round it.',
 beats:[
 {id:'stumps',at:'lake.near',see:'Two dead trunks on each shore, grooved all round by a rope.'},
 {id:'chairs',at:'lake.near',see:'On this side a flat stone to sit on, facing the water. On the other side the same.'},
 {id:'nest',at:'lake.far',see:'A dry shelf with straw in it, in rows of six. A few feathers.'},
 {id:'wool',at:'lake.near',do:'carry',st:['lying','held','joined'],see:'A red ball of wool in a hollow stone, two needles through it, and one sleeve.'},
 {id:'rope',at:'lake.near',do:'put',st:['broken','vine'],see:'The rope ends in the water after a few steps.',by:{vine:'a vine long enough to go over and back'}},
 {id:'basket',at:'lake.mid',do:'lift',st:['sunk','up'],need:{rope:'vine'},see:'Something round hangs under the water in the very middle.',after:{up:'A red jersey, folded, with one sleeve.'}},
 {id:'marks',at:'lake.far',see:'On the far rock, a row of scratches the height of a hand, one for every basket. On the near rock, the same number.'},
 {id:'send',at:'lake.near',do:'put',st:['still','sent','answered'],need:{rope:'vine',basket:'up'},see:'The empty basket, going slowly round.',then:['send','answered',3,'sent']}],
 stays:{send:'answered'},change:'The loop runs. Whatever is sent over comes back as something else after some days: somebody has moved in on the other side. Now and then a leaf goes over the edge with the water.'},

{id:'ring',area:'hill',secret:'Nineteen children and their teacher spent the first winter here. In spring they planted a tree each, and laid seven stones for the seven who had been kept at home.',main:'Miss Tarn, whose attendance book lies in the Clock City. The seven are the seven bowls the village puts out when it snows.',
 beats:[
 {id:'trees',at:'hill.top',see:'A ring of low trees, grey, all leaning the same way. Nineteen. Each still has one green twig on the side away from the wind.'},
 {id:'gaps',at:'hill.top',see:'Seven gaps in the ring. The spacing is the same as if there were trees. In each lies one round stone.'},
 {id:'beds',at:'hill.inside',see:'Nineteen small hollows in the ground, close together.'},
 {id:'big',at:'hill.inside',see:'One long hollow, on the side the wind comes from, lying across all the others.'},
 {id:'hearth',at:'hill.inside',see:'A black ring in the middle. The stones nearest the small hollows are the flat ones.'},
 {id:'slide',at:'hill.lee',see:'Behind the hill, a groove polished into the slope, just wide enough for a child.'},
 {id:'seven',at:'hill.top',do:'plant',st:['0','1','2','3','4','5','6','7'],see:'The wind comes in through the gaps.',by:{any:'any plant that stands as high as the player, in a gap'}}],
 stays:{seven:'7'},change:'With all seven in, the wind stops inside the ring. One hears it go by outside. The old trees leaf. The village comes up here once a year with food and does not say what for.'},

{id:'nine',area:'wells',note:'nn-note',secret:'T. Coll and his girl dug nine wells for whoever might want one. Whenever they struck somebody\'s roof they moved a little to the side, so the nine go in a curve round something large.',main:'The lids he found in the Cutting are in his other bill. What the curve goes round is never said.',
 beats:[
 {id:'pits',at:'wells.basin',see:'Nine round pits in a long curve. The first is very deep and very straight. Each is a little shallower than the last.'},
 {id:'heels',at:'wells.basin',see:'At each edge, two pairs of heel marks set in the dry mud, a man\'s and a smaller one. At the sixth the smaller ones have caught up.'},
 {id:'lunch',at:'wells.basin',see:'Beside every pit a flat stone, carried from the one before. The drag marks go from pit to pit.'},
 {id:'floor',at:'wells.fourth',see:'At the bottom of the fourth pit are boards. They have been swept, and the pit goes no farther.'},
 {id:'spade',at:'wells.ninth',do:'look',opens:'nn-note',see:'A spade stands in the ninth, upright, with a coat over it.'},
 {id:'damp',at:'wells.ninth',see:'The bottom of the ninth is darker than the rest. In the morning there is one drop on it.'},
 {id:'dig',at:'wells.ninth',do:'dig',st:['dry','dark','wet','open'],see:'It is about as deep as a man who is tired.',by:{open:'an arm\'s length more'}}],
 stays:{dig:'open'},change:'The ninth fills, runs over, and the water finds the other eight one after another, which is how one sees that they were laid out downhill. A stream with nine pools.'}
];
/* The few words that go with them. Each is opened by its object ('hand'). At most forty words */
LORE_ADD([
{id:'st-note',act:2,th:'hand',k:'note',t:'Under the heap of stones',by:'Greer Reddle',x:'Year 31. Laid it for Father, as his knees are bad. He asked if it had come any nearer. I said it was the same as last year. It is four steps. He said good, and had his soup.'},
{id:'bk-note',act:3,th:'hand',k:'note',t:'Orchard diary, Year 38',by:'S. Orrin',x:'Mended the machine\'s basket for it, as it looked so let down. Nothing has come up along the road since. Have cut it open again. It thanked me both times.'},
{id:'hl-note',act:4,th:'hand',k:'note',t:'Round the neck of a wooden horse',by:'A. Lorne',x:'We have had to take all of it. There are four of us and it is a bad night. The horse is only to hold the place. We will bring it all back in the spring.'},
{id:'lf-note',act:5,th:'hand',k:'log',t:'Hatch four',by:'ALMANAC',x:'Monday 6 February 1950. Item: loaf, one. Taken. Mrs Bly stoops. Rail lowered by two fingers.\nThursday 9 March. Item: loaf, one. Not taken.\nFriday 10 March. Item: loaf, one. Taken. Four feet. Rail lowered.'},
{id:'nn-note',act:3,th:'hand',k:'note',t:'Bill on a slate, in a coat pocket',by:'T. Coll, wells',x:'To digging, nine. No water, so no charge. My girl says one more. I have told her that is what she said last time. T. Coll. Year 61.'},
{id:'lk-orla',act:3,th:'hand',k:'call',who:'ORLA',quiet:1,t:'Boat Nine',need:['orla-1'],node:{
 start:{say:`It's six o'clock, and I've something here in a bucket. It came alongside this morning. It's a leaf, and somebody's tied red wool round it. In a bow.`,ask:[[`That came from here.`,'here'],[`What did you do with it?`,'did']]},
 here:{say:`I thought it might have. I didn't like to say so out loud. There's a man at the back who bets on things.`,ask:[[`What will you do with it?`,'did']]},
 did:{say:`It's gone round deck four, hand to hand. It took two hours. Nobody dropped it. It's back in the bucket now. It wants to be wet, I think. Does it?`,ask:[[`Yes. Keep it wet.`,'wet'],[`I don't know, for sea water.`,'wet']]},
 wet:{say:`Right. There's a rota. I'm to tell you the bow was very neat. Anything green?`,ask:[[`Yes. I'll send another.`,'end'],[`Quite a lot.`,'end']]}}}
]);
