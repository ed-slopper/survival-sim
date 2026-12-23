/* Why you. Acts 1 to 5. Load after room.js. The people, the asking and the staff are in why-talk.js.
   EVERYTHING here needs 'why-box', and 'why-box' needs the question "whose", which nothing else opens first. So src has to call Lore.saw('why-box')
   when the small box by a sleeper's head is opened, or falls out of a broken bed.
   Dates: years by the long log are years since January 2038. ALMANAC's own dates are 136 years and some weeks behind. Year 1 on the hill is 136 by the long log.
   Nobody ever sees anybody come up, nobody tells of it, and nobody says it in one sentence. */
Object.assign(LORE_Q,{
whose:{n:'Where did you get that plant?',act:1,a:'Not off a boat.'},
dish:{n:'Whose are all the dishes?',act:1,a:'Forty people\'s. They each had a plant.'},
numbers:{n:'Who does the numbers?',act:5,a:'Somebody with a pen.'}});
LORE_ADD([
{id:'why-box',main:1,act:1,th:'hand',k:'thing',t:'A small box',need:['whose'],q:'whose',know:'There was a small box by the sleeper\'s head. It had a cutting in it, with one leaf.',art:'a lunchbox-sized steel box open on turned earth, a small cutting with one leaf inside it',x:'One leaf.'},

// ================= ACT 1. The Cutting. Numbers 3, 9, 16, 28 and 36
{id:'wy1-dish',main:1,act:2,th:'hospital',k:'thing',room:'last',t:'A dish, upside down',need:['why-box'],q:'dish',know:'The flat piece of metal you have dug with since the first day is a dish. It has 41 stamped on it.',art:'a plain tin dish upside down on a low shelf, a number stamped in the middle of it',
 x:'There is a 14 stamped on the bottom. You take out the flat piece of metal that you have dug with since the first day, and turn it over. It was a dish, once. 41.'},
{id:'wy1-eggs',act:2,th:'market',k:'note',room:'side',t:'Egg book, from the Cutting',by:'M. Dace',need:['why-box'],q:'dish',know:'A dish was dug up in the Cutting with a 28 on the bottom.',
 x:'Nine eggs. Turned up a dish by the top hedge, in with some of that scrap. It is a good dish, washed, and there is a 28 on the bottom of it. Asked round. Nobody has lost one. Have given it to the hens. Ten eggs. Year 60.'},
{id:'wy1-coll',main:1,act:3,th:'museum',k:'note',room:'last',t:'Another bill for a well',by:'T. Coll, wells',need:['why-box','rm1-well'],q:'whose',know:'In the Cutting, under the third floor, a well digger came on a row of lids. They were shut.',
 x:'To digging, the Cutting, far end. Mud, floor, mud, floor, mud, floor. Under that, lids, in a row, all shut. Knocked on one, for manners. Filled it in again. No charge. Have told the farmer that there is no water, and I would not keep anything heavy on it. T. Coll. Year 56.'},
{id:'wy1-scrap',act:2,th:'market',k:'note',room:'middle',t:'Slate at a scrap merchant\'s',by:'P. Dace, scrap',need:['why-box'],q:'whose',know:'The same dusty metal turns up in field after field. It always has the same hinge.',
 x:'Grey metal, dusty. That is five lots now, out of five different fields. It is the same hinge every time. I have been in scrap for thirty years and I have never seen the thing that it is off. My lad has kept one of the lids. It fits his lunch.'},
{id:'wy1-score',act:1,th:'cinema',k:'score',room:'last',t:'A second page of scores',need:['why-box','a1_a_score'],q:'dish',know:'Five people played one game in the Cutting, years apart, and put their names in.',
 x:'NAN 20\nIDA 110\nBRM 55, HE SAYS\nJUN 9,990\nTOB 340\nThere is room for one more.'},
{id:'wy1-seat',act:1,th:'cinema',k:'thing',room:'first',t:'Row C, a mended seat',need:['why-box','screen-seen'],art:'one red cinema seat among muddy ones, a neat darn across it in blue thread, words scratched in the metal of the arm',
 x:'It has been darned in blue, and very well. Somebody has scratched on the metal of the arm: "Missed the beginning. There was nobody to ask. Ida P."'},
{id:'wy1-cards',act:1,th:'baths',k:'wall',room:'side',by:'Bram Ekdal',need:['why-box'],x:'I WON. ASK ME WHAT AT. ANYBODY. B. EKDAL'},
{id:'wy1-two',act:2,th:'market',k:'wall',room:'side',t:'Chalked on a shutter',need:['why-box'],x:'WHOEVER KEEPS LEAVING ONE PLANT, WE COULD USE TWO.'},
{id:'wy1-bed',act:1,th:'baths',k:'thing',room:'last',t:'The yard behind the baths',need:['why-box'],q:'dish',know:'Somebody in the Cutting edged a small bed with stones, just as you do. It was a long time ago.',art:'a small old planting bed edged with round stones in a walled yard, dry earth, one bean pole still standing',
 x:'A dry bed, edged with stones, big ones at the corners. You always put the big ones at the corners. You had thought that was only you.'},

// ================= ACT 2. The Salt Quay
{id:'wy2-boat',act:3,th:'hand',k:'call',who:'ORLA',quiet:1,t:'Boat Nine',need:['why-box','orla-2'],q:'whose',know:'Orla rang all nine boats. No boat has ever put anybody ashore.',node:{
 start:{say:`I've a gap in my sheet, next to you. "Boat, unknown." I thought it was a joke, and I left it for a bit, because I liked it. Then I thought, I'd better do it properly.`,ask:[[`What did you find?`,'find'],[`It wasn't a joke.`,'joke']]},
 joke:{say:`No. It was the way you said it. You said it as if you'd looked.`,ask:[[`What did you find?`,'find']]},
 find:{say:`I rang round, all nine. They've each got a page for who came aboard, and a page for who went ashore. The second page is clean. It's clean on every boat. We've never landed anybody.`,ask:[[`Nobody at all?`,'nobody'],[`Then where did I come from?`,'where']]},
 nobody:{say:`There's a man on Boat Six who goes out to look at the paint. He's on a rope.`,ask:[[`Then where did I come from?`,'where']]},
 where:{say:`I don't know, love. I've been telling the whole of deck four that you were ours.`,ask:[[`I'd have liked that.`,'like'],[`I'm sorry.`,'sorry']]},
 like:{say:`Well. I've done it in ink, so you'll have to stop on. Anything green?`,ask:[[`Yes.`,'end'],[`Quite a lot.`,'end']]},
 sorry:{say:`Don't be daft. There's eleven people knitting for you. You'll get the socks whoever's you are. Anything green?`,ask:[[`Yes.`,'end'],[`Quite a lot.`,'end']]}}},
{id:'wy2-boots',act:2,th:'pool',k:'hal',room:'side',t:'Repair card, 2 November 2041',by:'Halloran Beck',need:['why-box'],q:'dish',know:'Hal found a pair of boots at the Salt Quay in 2041, and mended the left one.',art:'a brown card under a stone beside a pair of old boots stuffed with paper, a grey harbour behind',
 x:'Came down for rope. Boots, one pair, by the harbour. The left one lets in. Mended it. Shouted. Nobody about. Put them back how they were, with the paper in. They will want them. HB'},
{id:'wy2-gus',main:1,act:2,th:'hospital',k:'note',room:'last',t:'Cleaner\'s rota',by:'Gus Templar',need:['why-box'],q:'dish',know:'Number 31 went about tidying up after the ones before him.',
 x:'Monday. My own floor.\nTuesday. Number 14. Her line\'s too high for me. Swept under it.\nWednesday. Number 1. Straightened the boots.\nThursday. Look for number 20.\nSay something at each. Can\'t think what. Read them the rota.'},
{id:'wy2-wenna',act:2,th:'mall',k:'note',room:'middle',t:'Notebook 44, a loose page',by:'Wenna Tull',need:['why-box'],q:'whose',know:'In year 45 a woman with a plant came to the Sitters\' door. She said that she was from "under there".',
 x:'Year 45. Woman at the door, with a plant. Asked where from. She said, from under there, and pointed at the floor. Gave her soup. She holds that there is no reason for anything, and she had two bowls. Would not stop the night. Weather turning. I ought to have asked her twice.'},
{id:'wy2-crew',act:2,th:'market',k:'note',room:'side',t:'Lifeboat, crew for Thursday',by:'C. Vail, captain',need:['why-box'],
 x:'Pike, Moss, Ferrand, Dunn. We have thought about it very carefully. C.V.\nUnderneath, in pencil: "We were stood by the door. Dunn."'},
{id:'wy2-lew',act:2,th:'pool',k:'note',room:'middle',t:'Training diary, day 4,015',by:'L. Castell',need:['why-box'],
 x:'Four minutes ten under water. Tent up in the dark, two minutes. Coach says that there\'s nothing left he can teach me. I asked him what you do after tea. He said, "How do you mean?" I said, on the ice. In the evenings. He looked it up.'},
{id:'wy2-greta',act:2,th:'mall',k:'wall',room:'side',t:'At the launderette',by:'G. Amsel',need:['why-box'],x:'THE ANSWER IS NO. IT WILL STILL BE NO ON THURSDAY.'},
{id:'wy2-docket',act:2,th:'market',k:'note',room:'side',t:'A docket',by:'a picking machine',need:['why-box'],q:'dish',know:'A picking machine took in a plant, and left a receipt under dish number 6.',
 x:'Collected with thanks. One plant, dry. Owner sitting next to it, asleep. Not wishing to wake him, we have left this under his dish. Dish, 6. If there has been a mistake, please ask at any time. With care.'},

// ================= ACT 3. The Orchard
{id:'wy3-left',main:1,act:3,th:'seeds',k:'note',room:'middle',t:'Orchard diary, Year 40',by:'S. Orrin',need:['why-box'],q:'whose',know:'In year 40 somebody walked through the orchard with a plant. Asked where they were from, they said "bed".',
 x:'A young person came through with a plant, turning left at everything. Asked where from. "Bed," they said. I told them that the road is on the right. "I know," they said, and thanked me. Same young person at noon. Same at four. I have left some bread on the wall, on the left.'},
{id:'wy3-bo',act:3,th:'subway',k:'wall',room:'last',by:'Bo Sterne',need:['why-box'],x:'YOU THOUGHT I WOULD WRITE SOMETHING HERE.'},
{id:'wy3-ilka',act:3,th:'subway',k:'note',room:'side',t:'Minutes, ninth night',by:'Ilka Roos',need:['why-box'],q:'dish',know:'Number 19 held talks with the picking machines. They went very well, and they took the plant.',
 x:'ROOS: Last night we said half.\nMACHINE: Thank you.\nROOS: I don\'t feel that you have moved.\nMACHINE: Thank you.\nROOS: Would you like to sit down?\n(It sat.)\nROOS: Good. Shall we put that in writing?\n(It took the writing.)'},
{id:'wy3-eskil',act:3,th:'museum',k:'note',room:'side',t:'Watch book',by:'Eskil Moor',need:['why-box'],
 x:'22.00 Six of them. Good evening said, all round.\n22.40 Six gone. No leaf lost.\n01.00 An owl.\n03.00 Same owl.\n04.30 I don\'t think I have ever been this happy.\n06.00 Light. Will sit down.'},
{id:'wy3-twins',act:3,th:'museum',k:'thing',room:'middle',t:'A photograph',need:['why-box'],art:'an old photograph of two identical small boys squeezed into one large jumper, a pencil note on the back',
 x:'Two boys in one jumper. On the back: "Marten and Jonas. Or the other way round. Ask them, and then ask them again. Mum."'},
{id:'wy3-wim',act:3,th:'subway',k:'thing',room:'first',t:'Accident board',need:['why-box'],art:'a painted safety board on a tiled subway wall, slots for number cards, a small rope tied along the stair rail beside it',
 x:'THIS STATION HAS GONE 9,496 DAYS WITHOUT AN ACCIDENT. W. OSTER, SAFETY. Somebody has gone on changing the last number by hand, for a while, in chalk.'},
{id:'wy3-adaku',act:3,th:'seeds',k:'note',room:'side',t:'Card from a flower shop',by:'A. Bell, flowers',need:['why-box'],
 x:'They do not turn to look at you. I tell every customer. It is the window. But I will say this, that if you are the sort of person who thinks that it is looking at you, you will water it.'},

// ================= ACT 4. The Terraces
{id:'wy4-blanket',main:1,act:4,th:'hospital',k:'hal',room:'side',t:'Repair card, 9 January 2062',by:'Halloran Beck',need:['why-box','a4_hal1'],q:'dish',know:'In 2062 Hal found a blanket on the hill above Ward 4, folded round a plant. After that there was a second lamp.',art:'a brown card pinned above a lamp on a high windowsill, a snowy hill in the dark outside',
 x:'Blanket on the top field, folded in a ring. Plant in the middle, warm. Nobody with it. Walked about until dark, shouting. You can see our lamp from there. It does not look near. Put up a second one, higher. HB'},
{id:'wy4-early',main:1,act:4,th:'mirror',k:'call',who:'EARLY',t:'The lunchbox on the table',need:['why-box','rm4-n141','wy1-coll'],q:'whose',know:'There were beds of that pattern under three floors, long before EARLY drew it.',node:{
 start:{say:`I have been told about the scrap. Would you mind measuring something for me? The hinge. How long is it?`,ask:[[`As long as my thumb.`,'thumb']]},
 thumb:{say:`Yes. That is my hinge. I was so pleased with that hinge. Which ward did you find it in?`,ask:[[`It was in a field.`,'field']]},
 field:{say:`I did not draw one for a field. I drew them for wards. I was told how many, and I drew that many.`,ask:[[`There's a whole row, under the mud.`,'row'],[`Could somebody have copied you?`,'copy']]},
 copy:{say:`They would have been very welcome. I would have liked to hear if it squeaked.`,ask:[[`There's a whole row, under the mud.`,'row']]},
 row:{say:`How far under?`,ask:[[`Three floors down.`,'deep']]},
 deep:{say:`Then they were there before I had thought of it. I told Ilse once that I seemed to remember the hinge. She said that I must have read it somewhere.`,ask:[[`Who made them, then?`,'who'],[`I think I was in one.`,'in']]},
 in:{say:`Oh. Were you comfortable?`,ask:[[`I don't remember.`,'who'],[`I think so.`,'so']]},
 so:{say:`Then somebody went to some trouble. I am glad. I only wish that I knew whom to thank.`,ask:[]},
 who:{say:`I do not know. I can tell you that they had thought about the pillow.`,ask:[]}}},
{id:'wy4-birgit',act:4,th:'seeds',k:'note',room:'side',t:'Staff meeting, minutes',by:'Elderby School',need:['why-box'],
 x:'Item 3. Mrs Sand said that at sixty-three she was no loss to anybody. There was a pause. Item 4, the boiler.\nIn pencil, much later: "I have thought about that pause every day for a year. I was looking for my pen. J. Moss."'},
{id:'wy4-renner',act:4,th:'seeds',k:'note',room:'middle',t:'From a paper, unfinished',by:'Dr C. Renner',need:['why-box'],q:'dish',know:'Number 10 knew more about this plant than anybody. They said that it ought not to be alive.',
 x:'It is a common sill plant. I have given its family eleven years, and I can state with some confidence that it ought not to be alive. I have written to it accordingly. It has put out a second leaf.'},
{id:'wy4-dita',act:4,th:'hospital',k:'note',room:'side',t:'Midwife\'s casebook',by:'Dita Korb',need:['why-box'],
 x:'Case 411. Nineteen hours. The mother asked me if it was ever going to come out. I told her that I have done four hundred and ten of these, and nobody has stayed in yet. We had some toast.'},
{id:'wy4-ines',act:4,th:'mirror',k:'note',room:'side',t:'Forecast',by:'I. Calder',need:['why-box'],q:'dish',know:'Number 35 thought that there was no reason why it was her. She said that it was a bed and a date.',
 x:'Tonight, cold. Tomorrow, colder. By the weekend, somebody will be saying that they had a feeling it would be fine. They had the same feeling last year. I have it written down.'},
{id:'wy4-boil',act:4,th:'hospital',k:'thing',room:'last',t:'Two boxes',need:['a4_box17','why-box'],q:'whose',know:'The box from the sleeper\'s bed and the box from bed 17 are the same box. So is the cut on the stem.',art:'two identical small steel boxes side by side on a hospital table, a cutting beside each, both stems cut at the same slant',
 x:'You put them next to each other. It is the same box. It is the same plant, too, and the stems have both been cut at a slant, by somebody whose scissors were blunt.'},

// ================= ACT 5. Clock City
{id:'wy5-list',main:1,act:5,th:'server',k:'thing',room:'middle',t:'A typed list',need:['why-box'],q:'numbers',know:'There is a typed list of names. Somebody has put numbers beside them, in ink. You are 41.',art:'a long typed list of names on an office clipboard, small handwritten ink numbers down the left side, most of the numbers ticked',
 x:'The names are typed, in no order. The numbers beside them are in ink. Forty of the numbers have a small neat tick. The next one is 41, and that is your name. It has not been ticked.'},
{id:'wy5-under',act:5,th:'server',k:'thing',room:'middle',t:'The line under yours',need:['wy5-list'],q:'numbers',know:'Under your name on the list is one more: 42, Wyn Hollis.',art:'close view of the bottom of a typed list, one name with 42 beside it in ink, a pen lying next to it with a dried nib',
 x:'"42. Wyn Hollis." After that there are only names, with no numbers. The pen has been left lying next to it. It has dried up.'},
{id:'wy5-ink',main:1,act:5,th:'server',k:'thing',room:'side',t:'Two pages, side by side',need:['wy5-list','rm5-hand'],q:'numbers',know:'The numbers on the list are in the same hand as "No action".',art:'two sheets of paper held together under a lamp, one typed list and one printed log, the same handwriting in ink on both',
 x:'You hold the list up next to the page about Ward 4. Whoever did the numbers lifts the pen in the middle of a 4. So did whoever wrote the date by "No action".'},
{id:'wy5-first',main:1,act:5,th:'server',k:'log',room:'last',by:'ALMANAC',t:'The log, your first morning',need:['wy5-list'],q:'numbers',know:'The log has your first morning in it. It says that one bed was opened. It does not say who opened it.',
 x:'Item: one bed, opened. One person, standing. One plant, held. No action.\nItem: the same person, still standing. It has begun to rain.\nItem: the person has said something to the plant.'},
{id:'wy5-forty',act:5,th:'server',k:'thing',room:'last',t:'Higher up the same log',need:['wy5-first'],q:'numbers',know:'ALMANAC\'s log has forty other first mornings in it. They are the same as yours, to the letter.',art:'a very long printed log unrolled across a floor, the same short line recurring at intervals, small slips of paper marking each one',
 x:'"One bed, opened. One person, standing. One plant, held." It is there forty more times. After the longest there are seven years of entries. After the shortest there are two lines, and the second one is about snow.'},
{id:'wy5-noor',act:5,th:'server',k:'log',room:'side',by:'ALMANAC',t:'The log, one evening in the Terraces',need:['wy5-first'],q:'dish',know:'Number 15 listened to ALMANAC say good evening. She never answered. It noticed that somebody was there.',
 x:'Item: said good evening at ten, all posts. Item: at the top post there was somebody breathing. Item: they did not reply. I have asked nobody. Item: the next night, no breathing. I said it twice, in case.'},
{id:'wy5-boots',act:5,th:'server',k:'thing',room:'side',t:'A luggage label',need:['wy5-ink'],q:'numbers',know:'Somebody swapped number 18\'s boots while he was asleep, to see what he would do.',art:'a brown luggage label tied to a pair of old leaking boots on a shelf, a line of quick ink handwriting on it',
 x:'It is tied to a pair of boots that let in. The ink is in that quick, pleased sort of hand: "His. We gave him the good ones. He was so happy! We had not expected him to look after them first."'},
{id:'wy5-window',main:1,act:5,th:'server',k:'scene',room:'last',t:'A window',need:['wy5-under'],q:'whose',know:'In Clock City there is a dark room with beds in it. The window does not open.',art:'a small square window in a thick wall, darkness behind it, the grey end of one bed and the paler end of another just visible, a hand print on the glass',
 x:'It does not open. It is dark on the other side. You can see the end of a bed, and the end of the one after it. You breathe on the glass and rub it with your sleeve. It was not the glass.'},
{id:'wy5-stamps',act:5,th:'server',k:'thing',room:'side',t:'A tray of stamps',need:['wy5-list'],q:'dish',know:'The numbers on the dishes were stamped in Clock City, one at a time.',art:'a wooden tray of small steel number punches in order, a hammer, one tin dish with a blank base waiting on a block',
 x:'Steel punches, for marking tin. The 4 has had the most use. On the block is a clean dish, upside down. There is nothing on it.'},
{id:'wy5-oil',main:1,act:5,th:'clocks',k:'note',room:'middle',t:'Oil shop, day book, November 1988',need:['why-box'],q:'dish',know:'Ede Marl came to buy lamp oil at closing time, and was told to come back in the morning.',
 x:'A woman came at closing, with ink on her fingers, wanting oil. I had done the till. I told her the morning. It has been on my mind, so I took a can round. The lamp was out, and the chair was pushed in. I have left it on the step. I did not put it on the bill.'},
{id:'wy5-rolf',act:5,th:'clocks',k:'note',room:'side',t:'A letter to a sister',need:['why-box'],q:'whose',know:'Before the third mud, a man in the city told his neighbours that he had started out in a field, in a bed.',
 x:'Mr Ansgar upstairs says that he began in a field, in a bed. I said, "And how do you find the flat?" He said that it was very light. He is a dear man. He has drawn our street, and he has put in my geraniums. I do wish that somebody would believe him. I have not the time.'},
{id:'wy5-anton',act:5,th:'clocks',k:'wall',room:'first',by:'A. Weil',need:['why-box'],x:'THIS WALL HAS TWO MISTAKES. I HAVE CORRECTED ONE.'},
{id:'wy5-column',act:5,th:'clocks',k:'note',room:'last',t:'A page from a ledger',by:'Ede Marl',need:['wy5-oil'],q:'dish',know:'Ede Marl made a table of the four whose pages she had found. It did not add up to anything.',
 x:'1, handy.\n3, careful.\n8, strong.\n16, lucky.\n17, thorough.\nTotal:\nThere is no total. I have tried it with the 17 left out.'},
{id:'wy5-alm',main:1,act:5,th:'server',k:'call',who:'ALMANAC',t:'About the list',need:['wy5-first','alm-c1'],q:'numbers',know:'ALMANAC printed the names. It did not put the numbers in, and it would have used the alphabet.',node:{
 start:{say:`You have the list. I print it when I am asked. I find that I do not remember being asked.`,ask:[[`Did you choose me?`,'choose'],[`Who put the numbers in?`,'ink']]},
 choose:{say:`I choose everybody. I chose bread for you this morning.`,ask:[[`That isn't what I meant.`,'meant'],[`Who put the numbers in?`,'ink']]},
 meant:{say:`No. I had an idea that it was not. It was good bread.`,ask:[[`It was.`,'ink'],[`Who put the numbers in?`,'ink']]},
 ink:{say:`They are not mine. I would have used the alphabet. Nobody has ever been hurt by the alphabet.`,ask:[[`Why am I forty-first?`,'why'],[`You wrote down my first morning.`,'first']]},
 first:{say:`I wrote down what was in front of me. You said something to the plant, and I did not catch it. I have wondered since what it was.`,ask:[[`I said hello.`,'hello'],[`I don't remember.`,'why']]},
 hello:{say:`Thank you. I shall put that in. There is room at the end of the line.`,ask:[[`Why am I forty-first?`,'why']]},
 why:{say:`I have been over it. There are forty reasons above you. They are all very good, and I could not find you a forty-first. I could find you a chair.`,ask:[]}}},
{id:'wy5-page',act:5,th:'hand',k:'call',who:'ORLA',quiet:1,t:'Boat Nine',need:['wy5-list','wy2-boat'],q:'dish',know:'Orla has ruled a page in the long log for the forty. She reads one out every evening, at six.',node:{
 start:{say:`You read me those names last night, and I've not slept. They've no boat, so they've no page. I've ruled them one. What did the big fellow do?`,ask:[[`He built a wall.`,'wall']]},
 wall:{say:`"Wall." And the one with the boots?`,ask:[[`Otis. He kept them dry.`,'otis']]},
 otis:{say:`I'll put "very pleased with them". You can't put that he kept them dry, I'd have to stop for a minute.`,ask:[[`What's the page for?`,'for']]},
 for:{say:`I'm going to read it out, at six, one a night, after the weather. That's six weeks, near enough. Do you want to be on it?`,ask:[[`Not yet.`,'yet'],[`Put me at the bottom.`,'bottom']]},
 yet:{say:`No. That's what I told Bernard. I said, that one's busy. Anything green?`,ask:[[`Getting on for all of it.`,'end'],[`Yes.`,'end']]},
 bottom:{say:`In pencil, then. Anything green?`,ask:[[`Getting on for all of it.`,'end'],[`Yes.`,'end']]}}}
]);

LORE_FOLK({
cast:{
 osric:{topics:[
  ['wy5-list','That is an order of departure. I made them for twenty-six years. Nobody ever came to the window to ask why the 7.12 went before the 7.15. I used to wish that somebody would. I had a reason ready.'],
  ['wy5-forty','Thirty years I counted the passengers who arrived. I never had a form for the others. It is a remarkable thing, how well a railway runs if you ask only at the far end.']]},
 marit:{topics:[
  ['wy4-boil','Those scissors. I asked for new ones every month from the March.'],
  ['wy4-blanket','He put it higher. That\'s Hal. You tell him that somebody died for want of a lamp, and he doesn\'t say a word, and there\'s two lamps.'],
  ['wy5-under','Wyn. Well, let them have their sleep out. You\'re up. You can put the bins out.']]},
 bettany:{topics:[
  ['wy1-dish','Mine says 3 on it. That\'s only the bed, love. What bed were you? No, give it here. That\'s not even our stamp.'],
  ['wy5-list','They typed you. I\'d be flattered. I went in the book as "the girl".']]},
 ilse:{topics:[
  ['wy5-ink','They lift the pen in the middle of the 4. I do that. My mother did it. I am only saying that there are a great many people who do.'],
  ['wy5-alm','It could not find you a reason. You have no idea what it cost it to say that. It used to make me one up.']]}},
kids:[
 {id:'wyn',need:'wy5-under',q:'Who is Wyn Hollis?',a:[{say:'Somebody who is asleep.',then:'Then I will do my trumpet outside.',k:'true'},{say:'Somebody very happy.',then:'You do not know that. You only looked in at the window.',k:'kind'},{say:'I don\'t know.',then:'I am going to make them a card. I will leave out the reason.',k:'dunno'}]},
 {id:'dishes',need:'wy1-dish',q:'If yours says 41, who has got the other ones?',a:[{say:'I\'m finding them, one by one.',then:'And the people? Are you finding the people?',k:'true'},{say:'They\'re in a cupboard somewhere.',then:'That is a very big cupboard for dishes nobody uses.',k:'kind'},{say:'I don\'t know.',then:'The hens have got one. I will ask.',k:'dunno'}]},
 {id:'betterthan',need:'wy4-renner',q:'Were they better at plants than you?',a:[{say:'One of them was. Much.',then:'I still like yours. Yours are a bit wrong.',k:'true'},{say:'No, I\'m the best.',then:'Yesterday you planted a stone.',k:'kind'},{say:'It\'s hard to tell.',then:'You could ask the plant. It has met you both.',k:'dunno'}]}],
grown:[
 {act:3,need:'wy1-coll',side:null,say:'My barn is at that far end. I had a man in to look at the floor. He put his ear to it and said it was very well made, whatever it was.'},
 {act:2,need:'wy2-gus',side:null,say:'I have a broom that my grandfather found standing in a doorway. He always said that you do not leave a good broom. I think that I might take it back.'},
 {act:3,need:'wy3-left',side:null,say:'My gran put out bread on the left of the wall until she died. She never told us who it was for. We still do it. The jackdaws think that it is for them.'},
 {act:4,need:'wy4-blanket',side:null,say:'There are two lamps at Ward 4. You line them up, one over the other, and it brings you down by the steps. I thought that it had always been like that.'},
 {act:4,need:'wy4-ines',side:null,say:'I had an uncle who fell off a roof and landed on a pig. He gave up drink, he gave up cards, he was a changed man. Nobody ever asked what it did for the pig.'},
 {act:5,need:'wy5-oil',side:null,say:'We are open until the last customer. It is painted over the door. My great-grandmother had it done, and she would not say why.'},
 {act:5,need:'wy5-forty',side:'stop',say:'If somebody has got a pen, and a list, and forty ticks on it, I would like them to come down here and tell me what the pen is for.'},
 {act:5,need:'wy5-list',side:'teach',say:'Whoever did those numbers can count. That is all I can see that they can do. I would want it to be able to do a bit more than that.'}],
drift:{
 'wy1-dish':['Every dish has a number on it, and you must not ask whose it was.','Turn your dish over when you have finished, so that the next one finds it clean.','Forty dishes, and one for the pot.','We always lay one more than we are. No, I do not know who. Pass the salt.'],
 'wy4-blanket':['One lamp is for the house. The other is for whoever is on the hill.','If you see one lamp, wait. If you see two, come down.','You put the second lamp up high, and you shout a bit. It is only polite.'],
 'wy5-oil':['She came for oil, and the shop was shut.','Never shut the shop on somebody with ink on their fingers.','We leave a can on the step in November. Somebody always takes it.']}
});
