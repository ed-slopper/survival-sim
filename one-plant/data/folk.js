// ---------- a hundred kinds of people. Descendants are matched to one of these when they grow up.
// n: what the neighbours call them. look: numbers, or lists to pick from. st: how their numbers lean. says: hi, talk, love (grown and courting only), sad, angry. back: seeds for a backstory.
// age: only makes sense on somebody at least this old (from, to), so give it to people who arrive, not to a child who has just grown up. null fits anybody
const FOLK=[
{id:"chemist",n:"Not a Wizard",job:"chemist",land:null,age:[45,70],sells:null,st:{"wits":3,"str":-2,"luck":1},
 look:{"me":"he","hair":[3],"hairC":"#e9e4ee","top":8,"topC":["#2f4272","#3a3f78"],"pantC":["#3f4a6a","#3f4f3f"],"hat":6,"hatC":"#6a3f8f","body":4,"beard":5,"face":3,"brow":1,"nose":3,"extra":["staff","pipe"]},
 likes:["glow","ember","book"],hates:["mudlings","rain"],
 says:{
  hi:[
   "Careful. That jar is asleep.",
   "Ah. A visitor, or a side effect.",
   "Before you ask, it is chemistry."],
  talk:[
   "The hat keeps my notes dry. That is the only reason for the hat.",
   "I turned a mudling blue on Tuesday. It seemed pleased.",
   "Magic is when you do not write down what you did. I write down everything.",
   "The staff is for stirring. Big pot, long staff. Simple.",
   "I have made gold twice. Both times it was gone by breakfast.",
   "People ask me to bless things. I tell them the temperature it boils at and they go away happy."],
  love:[
   "I measured my pulse before you came in and after. I will spare you the graph.",
   "I have no formula for this. I looked. I looked all night.",
   "Hold this jar. It only glows for people who are kind. All right, it is chemistry, but hold it."],
  sad:[
   "The blue one died. I had started saying good morning to it.",
   "I can tell you what tears are made of. It has never helped."],
  angry:[
   "You touched the third shelf. Nobody touches the third shelf.",
   "Call me a wizard again and I will explain salt to you for four hours."]},
 back:[
   "Blew the roof off one house and was thanked for it, because the roof leaked.",
   "Was once asked to stop the mud and still feels bad about saying yes.",
   "Learned to read from the backs of old soap boxes.",
   "Keeps a jar marked DO NOT, with nothing in it, as a test."]},
{id:"bigshop",n:"The Big Quiet Counter",job:"shopkeeper",land:null,age:null,sells:["seeds","food","honey"],st:{"str":3,"heart":2,"spd":-3},
 look:{"hair":[9,11],"hairC":"#5a3424","top":11,"topC":["#3f7a45","#4f8a3a"],"pantC":["#5a4632","#4a3a52"],"hat":0,"body":3,"beard":3,"face":1,"brow":2,"nose":1,"extra":["apron"]},
 likes:["bread","meal","company"],hates:["quarrel","cold"],
 says:{
  hi:[
   "Oh, hello. Mind the step. I made it too high.",
   "Come in. There is room. I take up most of it, but there is room.",
   "Take your time. I am not going anywhere, I would have to turn round."],
  talk:[
   "I used to be scared of the shelf. Now the shelf is scared of me.",
   "If you cannot pay, say so quietly and I will drop something near you.",
   "Somebody stole a loaf yesterday. I put out a second one, they looked thin.",
   "I can carry a cow. I do not tell people, because then they bring cows.",
   "My hands are too big for buttons. I have seen this shirt open exactly once.",
   "A bird nested in the scales. Everything weighs one bird more until spring."],
  love:[
   "I kept back the good honey. It has been under the counter since you smiled at it.",
   "I am careful with everything, because I break things. I am most careful with you.",
   "If you ever want to be carried over a puddle, I would not make a fuss about it."],
  sad:[
   "Shop is open. I am just going to sit down in it for a while.",
   "I broke my mother's cup. Only picked it up to look at it."],
  angry:[
   "Please put that down. I am asking the small way first.",
   "You shouted at a child in my shop. The door is behind you."]},
 back:[
   "Held a cellar roof up for a night while five people crawled out.",
   "Has never once won an argument about price, or tried to.",
   "Was a wrestler for one afternoon and cried when the other man fell.",
   "Feeds a one-eyed fox and calls it a customer."]},
{id:"duellist",n:"Lost Every Duel",job:"swordhand",land:4,age:null,sells:null,st:{"spd":2,"charm":2,"luck":-3},
 look:{"hair":[21,4],"hairC":"#2b1f33","top":6,"topC":["#8a2f48","#7a2a3a"],"pantC":["#3f4f3f","#6a4a3a"],"hat":0,"body":4,"beard":1,"face":4,"brow":3,"nose":4,"extra":["scar","gloves","earring"]},
 likes:["story","company","find"],hates:["mudlings","work"],
 says:{
  hi:[
   "You have the walk of somebody who might challenge me. Please do not.",
   "Stand there, in the light. Yes. Now I look like I have friends.",
   "Good day. Seven duels, seven scars, no wins. Ask me anything."],
  talk:[
   "This scar is from a duel. This one is from the doctor after the duel.",
   "I have excellent form. Everyone who has beaten me says so.",
   "The trick is to lose slowly. People remember a long fight.",
   "I once fought a man over a hat. He got the hat and I got to keep the ear.",
   "My sword is called Second Place.",
   "I practise every morning against a post. We are about even."],
  love:[
   "I have lost to everybody. I did not mind it until I thought you might be watching.",
   "I would like to be brave at something that does not need a sword.",
   "You straightened my collar and I forgot every clever thing I own."],
  sad:[
   "There was an eighth duel. I did not turn up. That is the one that hurts.",
   "My teacher told me I had no gift. He was right, and it was a wet day, and I remember both."],
  angry:[
   "Name the place and the hour. I will lose with such dignity that you will be ashamed.",
   "You laughed at my sword. She is sensitive and so am I."]},
 back:[
   "Won one fight ever, by accident, against a door.",
   "Teaches children to fence and lets every one of them win.",
   "Was given a medal meant for somebody else and never gave it back.",
   "Owes three people an apology and one of them a boot."]},
{id:"smellmap",n:"Maps Every Smell",job:"mapmaker",land:null,age:null,sells:null,st:{"wits":2,"spd":1,"charm":-1},
 look:{"hair":[2,1],"hairC":"#a8482a","top":5,"topC":["#c08a2e","#b0762a"],"pantC":["#4a3a52","#4a3a34"],"hat":7,"hatC":"#c9602c","body":0,"face":2,"brow":0,"nose":2,"extra":["satchel","book","scarf"]},
 likes:["sweet","rain","meal"],hates:["smoke","salt"],
 says:{
  hi:[
   "Pond. Fox. Old pocket. Hello.",
   "Wait there, you are upwind and I am halfway through a hill.",
   "You had fish. Do not feel bad, it was a good fish."],
  talk:[
   "This whole corner of the map is wet dog. There has not been a dog here in years.",
   "Rain smells different on each side of the church. I have it in two colours.",
   "Fear smells like a cold spoon. I do not have a good place to put it on the page.",
   "The stairs smell of oranges, very faintly, about five steps down.",
   "People look for things with their eyes. That is why it takes them so long.",
   "I had a bad cold last winter. Twelve days. It was like being indoors in a sack."],
  love:[
   "You have your own colour on my map now. It keeps turning up everywhere.",
   "Your sleeve smells of smoke and mint. I walked into a wall thinking about it.",
   "I could find my way to you in the dark, from quite far off."],
  sad:[
   "My mother's scarf stopped smelling of her in the spring. I still check.",
   "I lost a whole street yesterday. The wind took it. It was the bakery street."],
  angry:[
   "You washed the wall. That wall was four winters of evidence.",
   "Everybody laughs until they are lost. Then it is oh, please, which way is the pond."]},
 back:[
   "Found a missing child by following one boiled sweet.",
   "Refuses to go near a certain well and will only say it smells of Sunday.",
   "Has drawn the same hill nineteen times because it keeps changing.",
   "Once sniffed out a gas leak and still does not like to be thanked."]},
{id:"gravegarden",n:"Tends the Graves",job:"gravekeeper",land:0,age:null,sells:null,st:{"heart":2,"hands":2,"charm":-1},
 look:{"hair":[5,3],"hairC":"#9a94a8","top":3,"topC":["#352f42","#2f3448"],"pantC":["#6a4a3a","#3f4a6a"],"hat":0,"body":0,"face":5,"brow":1,"nose":0,"extra":["gloves","shawl"]},
 likes:["rot","quiet","rain"],hates:["company","clocks"],
 says:{
  hi:[
   "Walk on the left. Mr Aldous is on the right.",
   "Good morning. I was talking to somebody else, but good morning.",
   "Quiet today. It usually is."],
  talk:[
   "Everyone here has a plant. I choose it. The mean ones get thistles, and they do very well.",
   "They are easy neighbours. Nobody down there has ever borrowed my rake.",
   "Bones make good beans. Do not pull that face, you have eaten the beans.",
   "I read them the weather. They missed so much of it at the end.",
   "One stone just says SORRY. I have been working on that one for years.",
   "People come once with flowers and never again. I do not blame them. I water the flowers."],
  love:[
   "I spend my days with people who cannot stay. I would like you to.",
   "I picked these from no grave at all. I want you to know I walked a long way to be sure of that.",
   "You make a lot of noise on the path. I have started listening for it."],
  sad:[
   "Three in one week. I ran out of roses and used carrots. They looked nice.",
   "Some mornings I do not know who to tell things to. So I tell the row by the wall."],
  angry:[
   "You sat on Mrs Penn. Get up and say sorry to Mrs Penn.",
   "There is one plot left by the hedge. I am only mentioning it."]},
 back:[
   "Digs one grave ahead, always, and hates that it is always needed.",
   "Knows the names of four hundred people nobody else remembers.",
   "Was found asleep in the church as a child and never really left it.",
   "Is afraid of nothing at night and of parties in the day."]},
{id:"hunter",n:"Waits for Hours",job:"hunter",land:2,age:null,sells:null,st:{"spd":3,"hands":2,"charm":-2},
 look:{"hair":[4,11],"hairC":"#3b2430","top":14,"topC":["#7a4a30","#8a5a34"],"pantC":["#4a3a34","#5a4632"],"hat":9,"hatC":"#4f8a3a","body":4,"beard":2,"face":4,"brow":2,"nose":3,"extra":["bow","scar","tattoo"]},
 likes:["meat","dawn","quiet"],hates:["company","clocks"],
 says:{
  hi:[
   "I heard you at the big stone.",
   "You step on every twig. Every single one.",
   "Shh. No. It has gone. Hello."],
  talk:[
   "Deer know when you want something. So I stand there and want nothing. It takes years.",
   "I take one and leave the rest. The land counts. It knows my face.",
   "I sat in a tree for two days once. The tree and I are still on good terms.",
   "Say thank you before you eat it. After is just manners.",
   "Something big is sleeping under the north slope. I go round.",
   "My knife was my grandmother's. The handle was a different grandmother's."],
  love:[
   "I am good at sitting still. Next to you I am bad at it.",
   "I left the best piece by your door. If the fox had it, tell me and I will bring another.",
   "I followed your tracks today. Not for any reason. I like how you walk."],
  sad:[
   "I missed, and it ran off hurt. I looked until I could not see my hands.",
   "The herd did not come this year. I keep a place at the ford for them."],
  angry:[
   "You left a trap set and walked away from it. Do not ever do that again.",
   "I have been patient with you. I know exactly how patient, I count it."]},
 back:[
   "Walked eight days after one elk and then let it go.",
   "Eats alone by habit and sets two plates by mistake.",
   "Lost two fingers to cold and points with the ones that are left.",
   "Will not say what happened at the far trap line."]},
{id:"boatbuilder",n:"Boats, No Sea",job:"boatbuilder",land:1,age:null,sells:null,st:{"hands":3,"str":1,"wits":-1},
 look:{"hair":[1,20],"hairC":"#b98a4a","top":1,"topC":["#23706f","#2f7f7a"],"pantC":["#3f4a6a","#3f4f3f"],"hat":8,"hatC":"#b5353f","body":2,"beard":3,"face":1,"brow":3,"nose":1,"extra":["toolbelt","pipe"]},
 likes:["fish","salt","wood"],hates:["dry","quarrel"],
 says:{
  hi:[
   "Mind the rope. That is holding up nothing yet, but it will.",
   "Permission to come aboard. Say it. Go on. Granted.",
   "You are standing in the harbour, you know. Low tide."],
  talk:[
   "This is my ninth boat. None of them has been wet.",
   "The sea went out in an afternoon. Anything that leaves that fast has forgotten something.",
   "A good boat is a promise. A bad boat is a shed.",
   "I sleep in number four. She creaks in a wind and I dream about fish.",
   "I named her Any Day Now. My father's was called Soon.",
   "They say, why not build houses. I say, turn it over, there is your house."],
  love:[
   "There are two bunks in this one. I drew it that way before I thought about it.",
   "When the water comes back I want you to be the first thing I shout for.",
   "I carved a small thing on the prow. It is you. It is not good, but it is you."],
  sad:[
   "I went to the edge of the sand and shouted. I do not know what I thought would answer.",
   "My father waited his whole life with his boots on."],
  angry:[
   "You burned a plank. That was not a plank, that was the left side of Thursday.",
   "Laugh now. When it floods I will wave at you. From above."]},
 back:[
   "Keeps a jar of real sea water and tops it up with tears and pretends not to.",
   "Launched a boat down a hill and got further than you would think.",
   "Can tie forty knots and undo thirty-eight.",
   "Has a father who walked out over the sand one morning to look for the tide."]},
{id:"liar",n:"Lies for Fun",job:"odd jobs",land:null,age:null,sells:null,st:{"charm":3,"wits":2,"heart":-1},
 look:{"hair":[6,10],"hairC":"#a8482a","top":5,"topC":["#d5702a","#c9602c"],"pantC":["#5a4632","#4a3a52"],"hat":8,"hatC":"#b84a6e","body":0,"face":6,"brow":0,"nose":4,"extra":["earring","scarf","freckles"]},
 likes:["story","company","find"],hates:["quiet","book"],
 says:{
  hi:[
   "I was just talking about you with the king.",
   "You are late. The parade was an hour ago. There were elephants.",
   "Good news. I have been cured."],
  talk:[
   "I have never told a lie. That is my second one today.",
   "My uncle invented the spoon. Before him it was all just very small bowls.",
   "I was born on a ship and raised by a different ship.",
   "If you want the truth, ask me on a Wednesday and halve it.",
   "I told a man there was treasure under his shed. He found some. I have not slept since.",
   "The mudlings speak to me. They mostly want to know about you."],
  love:[
   "I am going to tell you one true thing. I look for you first when I come into a room.",
   "I love you. See, I can say that with my face quite straight. That is how you know it is not a lie. They always wobble.",
   "I practised being honest for you all morning. My stomach hurts."],
  sad:[
   "I said I was fine. You believed it. I am too good at this.",
   "Nobody came when I really did fall down the well. That was fair."],
  angry:[
   "I never said that. And if I did, I was somebody else at the time.",
   "You told them my true age. I had seven good ages going."]},
 back:[
   "Has sold the same goat to three brothers.",
   "Once told the truth by mistake and ended a wedding.",
   "Really did see an elephant and has given up being believed.",
   "Made up a sad childhood to hide a sadder one."]},
{id:"twinbet",n:"The Twin Who Lost",job:"runner",land:null,age:null,sells:null,st:{"luck":-3,"spd":1,"heart":1},
 look:{"hair":[11,8],"hairC":"#2b1f33","top":2,"topC":["#c23f38","#b5353f"],"pantC":["#3f4f3f","#6a4a3a"],"hat":0,"body":0,"face":6,"brow":1,"nose":2,"extra":["bandage"]},
 likes:["twin","company","fruit"],hates:["clocks","bet"],
 says:{
  hi:[
   "Wrong one. Everybody does it. Carry on.",
   "Do not flip a coin near me.",
   "Hello. Yes, half my head is shaved. Yes, it was a bet."],
  talk:[
   "We bet on a snail. My snail died. It was leading.",
   "The other one is better looking. We have the same face. Explain that to me.",
   "I have to say yes to any question on Fridays. Please do not come on Fridays.",
   "I lost my middle name in a card game. There is just a gap there now.",
   "I am older by eleven minutes, and I have never been allowed to use it.",
   "One day I will win one, and it will be something stupid, like a wheelbarrow."],
  love:[
   "I bet myself you would not come today. That is the first time I was happy to lose.",
   "You have never once called me by the wrong name.",
   "I would go double or nothing on us. And you know how I do at those."],
  sad:[
   "It is quiet with only one of us in the house. I keep leaving gaps for the other half of the sentence.",
   "I let the last one win on purpose. It was not worth seeing that face lose."],
  angry:[
   "It was a fair bet and I will pay it. I will just be unbearable about it.",
   "Do not say we are the same. I am the one who paid."]},
 back:[
   "Lost a house, a goat and a surname on one long night.",
   "Has a scar on the left where the twin has one on the right.",
   "Must walk backwards through every gate until next spring.",
   "Won once, was given a boat, and there is no sea."]},
{id:"clockhater",n:"Hates Clocks",job:"mender",land:4,age:[40,65],sells:null,st:{"str":2,"wits":1,"charm":-2},
 look:{"hair":[20,0],"hairC":"#9a94a8","top":0,"topC":["#a84a2a","#94432c"],"pantC":["#4a3a52","#4a3a34"],"hat":0,"body":2,"beard":4,"face":4,"brow":2,"nose":0,"extra":["gloves"]},
 likes:["dawn","fire","root"],hates:["clocks","clock"],
 says:{
  hi:[
   "Do not tell me what time it is.",
   "If that is ticking, it stays outside.",
   "You are here when you are here. Good."],
  talk:[
   "I get up when the light is on my foot. When the foot is hot it is lunch.",
   "I have a hammer called Noon.",
   "They counted everything, down to the last second, and then it was the last second.",
   "My father was never late and never happy.",
   "I found forty watches in one drawer. All of them were wrong together.",
   "A plant does not ask what time it is. It asks if it is warm."],
  love:[
   "I do not know how long I have known you. I like not knowing.",
   "Stay until the fire is low. That is the only time I keep.",
   "I nearly wanted a clock yesterday. I wanted to know how long until you came."],
  sad:[
   "One of them started up in the night. Just four ticks. I sat on the floor until morning.",
   "He died looking at his watch. I put it in with him. I should have thrown it."],
  angry:[
   "Late? I will show you late. Get out of my yard, slowly.",
   "You brought a pendulum. Into my house. Swinging."]},
 back:[
   "Was a clockmaker's child and smashed the whole window at nineteen.",
   "Buried a grandfather clock with full honours.",
   "Can tell the minute exactly without looking and never admits it.",
   "Broke a bell tower and went back at night to say sorry to the bell."]},
{id:"notaste",n:"The Cook Who Cannot Taste",job:"cook",land:null,age:null,sells:["food"],st:{"hands":3,"heart":1,"luck":-1},
 look:{"hair":[5,11],"hairC":"#5a3424","top":11,"topC":["#e6d3a8","#dcc79a"],"pantC":["#6a4a3a","#3f4a6a"],"hat":10,"hatC":"#54667f","body":1,"face":1,"brow":3,"nose":3,"extra":["apron","scar"]},
 likes:["meal","company","fish"],hates:["salt","cold"],
 says:{
  hi:[
   "Sit. Eat. Then tell me exactly what happened in your mouth.",
   "You are thin. Is that rude? Eat this and then decide.",
   "Hello. Is this burnt? It smells brown to me."],
  talk:[
   "I lost it in a fever. One day soup, next day warm.",
   "I cook by sound. Onions hiss, then they mutter, then they are done.",
   "I watch faces. Yours went up on the left. More salt next time.",
   "Someone told me my stew tastes like being forgiven. I asked, is that with pepper?",
   "I hate honey. It just sits there being thick, and everybody closes their eyes.",
   "Once I served boiled rope. Nobody said a word. That was a hard winter."],
  love:[
   "Tell me what the pear is like. Slowly. I like it when you try to find the word.",
   "I can feel when something is right now. It happens in my hands, and it happened when you took one.",
   "I make too much on purpose, so that you have to stay."],
  sad:[
   "I made my gran's soup today. I got it right. I only know because my brother cried.",
   "I put a spoon in my mouth this morning, just to see. I still do that."],
  angry:[
   "You left half. Say what was wrong. No, do not say fine, fine is a word for chairs.",
   "Who put sugar in the salt jar? I had to find out from a wedding."]},
 back:[
   "Won a cooking contest without tasting a thing and told no one.",
   "Remembers one taste perfectly, which is a stolen plum.",
   "Was a food tester for somebody important, which may be how it happened.",
   "Keeps a list of words people have used for lemon."]},
{id:"malldiver",n:"Dives in Dead Shops",job:"diver",land:null,age:null,sells:["tool","charm"],st:{"spd":2,"luck":2,"heart":-1},
 look:{"hair":[10,4],"hairC":"#3f8f8a","top":5,"topC":["#d5702a","#c9602c"],"pantC":["#4a3a34","#5a4632"],"hat":5,"hatC":"#b0762a","body":4,"face":6,"brow":0,"nose":1,"extra":["goggles","backpack","gloves","bandage"]},
 likes:["find","dark","tool"],hates:["quiet","honey"],
 says:{
  hi:[
   "Shut your eyes, I have a lamp on my head.",
   "Third floor down there is a whole shop for candles. Only candles. What was wrong with people?",
   "Back in one piece. Count them, though."],
  talk:[
   "There is a staircase down there that was made to move. It carried people who had legs.",
   "I found a plastic man with no head, wearing a very good coat. This coat.",
   "Rule one, never go down the hole you like the look of.",
   "They had a room to buy shoes and a room to sit and be sad about the shoes.",
   "Two hundred and six steps. If I count two hundred and seven, I leave.",
   "The music still plays on level four. Same nine notes. Nobody has found the box."],
  love:[
   "I found a ring down there. I am not saying anything. I am saying I found a ring.",
   "When the lamp went out I thought about you, and then I walked straight to the stairs.",
   "Everything I bring up has dust on it. I washed this one, because it is for you."],
  sad:[
   "There was a small pair of shoes, still in the box. I closed the lid and came home.",
   "My partner went left. I say hello to the left tunnel every time."],
  angry:[
   "You took my rope to hang washing? I was on the other end of that rope!",
   "Do not tell me it is safe. You have never been under it."]},
 back:[
   "Holds the record for the deepest shop and will not say what it sold.",
   "Got locked in for three days and lived on mints.",
   "Has a map of the whole mall drawn on one forearm.",
   "Went down first to find a brother and kept going down afterwards."]},
{id:"radiomonk",n:"The Radio Monk",job:"listener",land:null,age:null,sells:null,st:{"wits":2,"heart":2,"str":-1},
 look:{"hair":[9],"hairC":"#5a3424","top":8,"topC":["#a84a2a","#94432c"],"pantC":["#3f4a6a","#3f4f3f"],"hat":0,"body":0,"beard":2,"face":0,"brow":1,"nose":4,"extra":["robe","necklace","satchel"]},
 likes:["night","quiet","sky"],hates:["company","mudlings"],
 says:{
  hi:[
   "Shhh. There. Did you hear it? No. Nor did I. Sit down.",
   "Welcome. We are between stations.",
   "You came in on the crackle. That is a good sign."],
  talk:[
   "I sit from dusk until the battery is warm. Then I sit without the battery.",
   "Once I heard a man read out a list of fish. It was the best night of my life.",
   "God or the weather report. Either would be fine.",
   "There were six of us. The others wanted an answer. I just like listening.",
   "Somebody up on the ships hums while they work. They leave the button down. I have not told them.",
   "Most of what is out there is hiss. You have to be fond of the hiss."],
  love:[
   "I have listened to the whole sky. I would rather hear you put the kettle on.",
   "I took a vow of silence once. I am glad it ran out before you.",
   "There is a frequency where I can hear nothing at all. You have the same effect."],
  sad:[
   "The humming stopped last week. Maybe they fixed the button.",
   "I answered once. I said, I am here. I still leave a gap after it."],
  angry:[
   "You moved the wire. That was forty miles of patience.",
   "I am not angry. I am on another channel."]},
 back:[
   "Built a chapel out of old aerials and one good chair.",
   "Has a book full of voices, written down, with times left out.",
   "Heard their own name on the air once, in the middle of the night.",
   "Was a loud child, according to everyone."]},
{id:"beekeeper",n:"Smells of Smoke and Bees",job:"beekeeper",land:null,age:null,sells:["honey","food"],st:{"heart":2,"hands":1,"spd":-1},
 look:{"hair":[7,3],"hairC":"#b98a4a","top":0,"topC":["#dda032","#cf9128"],"pantC":["#5a4632","#4a3a52"],"hat":1,"hatC":"#5c5a70","body":1,"face":1,"brow":2,"nose":2,"extra":["gloves","scarf"]},
 likes:["sweet","honey","dawn"],hates:["smoke","wind"],
 says:{
  hi:[
   "Walk slowly. They like slow.",
   "There is one on your collar. She is only looking.",
   "Come round the side, the front belongs to them."],
  talk:[
   "You have to tell the bees when somebody dies. If you forget they get offended and leave.",
   "They voted me out of the shed in spring. I put it to a second vote.",
   "I get stung about twice a week. It is always the same one.",
   "A queen lives five years and never sees a flower. Think about that next time you want to be important.",
   "The dark honey is from the thorny plants. It bites back a little.",
   "They dance to tell each other where things are. I have tried it. People do not follow."],
  love:[
   "I told the bees about you. That is not a small thing where I come from.",
   "They have never settled on anyone but me. Look at your shoulder.",
   "I saved the first comb of the year. Close your eyes. No, open your mouth and close your eyes."],
  sad:[
   "The third hive went quiet in the frost. I still lift the lid.",
   "I had to tell them about my mother. I got half of it out and they started humming."],
  angry:[
   "You swatted. In my garden. You swatted.",
   "I have forty thousand friends within earshot. Say it again."]},
 back:[
   "Was raised next to a hive wall and hums while asleep.",
   "Smoked out a thief by letting him open the wrong box.",
   "Has a queen named after an old enemy, and is very kind to her.",
   "Walked a swarm nine miles home in a borrowed hat."]},
{id:"toughnurse",n:"Sets Bones, Tells Jokes",job:"healer",land:null,age:[42,65],sells:null,st:{"hands":2,"heart":2,"charm":-1,"str":1},
 look:{"me":"she","hair":[11,5],"hairC":"#9a94a8","top":11,"topC":["#e6d3a8","#dcc79a"],"pantC":["#3f4f3f","#6a4a3a"],"hat":10,"hatC":"#2f3448","body":3,"face":4,"brow":3,"nose":0,"extra":["apron","satchel","scar"]},
 likes:["root","clay","work"],hates:["thorn","lies"],
 says:{
  hi:[
   "Which bit?",
   "If you can walk in, you can wait. Sit there. Do not bleed on the cat.",
   "Tongue out. No, you are fine, I just like to check."],
  talk:[
   "I set a man's leg once and he asked if he would dance. I said, could you before? He is still angry.",
   "Everybody is brave until I pick up the spoon.",
   "Half of medicine is telling people to drink water in a frightening voice.",
   "I keep every splinter. That jar is the splinters.",
   "The secret is warm hands. The other secret is that I am guessing.",
   "I have seen inside most of this village. You are all much the same and rather tidy."],
  love:[
   "I have checked your heart three times this month. There was nothing wrong with it. I just like the sound.",
   "I look after everybody. I did not notice nobody was doing it back until you brought that soup.",
   "I know two hundred bones by name, and I forget all of them when you laugh."],
  sad:[
   "I did everything right. Sometimes you do everything right.",
   "My hands are steady all day. It is about now that they shake."],
  angry:[
   "I told you to rest it for ten days. That was a wall you were lifting. I saw you from the window.",
   "Do not tell me about pain. I have delivered triplets on a moving cart."]},
 back:[
   "Learned doctoring from a book with the last chapter missing.",
   "Has delivered half the people here and mentions it in arguments.",
   "Set her own arm once while telling a joke about a bishop.",
   "Lost one patient she never talks about and visits every winter."]},
{id:"coward",n:"Afraid of Nearly Everything",job:"lamp keeper",land:2,age:null,sells:null,st:{"spd":3,"heart":1,"str":-2},
 look:{"hair":[1,2],"hairC":"#2b1f33","top":2,"topC":["#3f7a45","#4f8a3a"],"pantC":["#4a3a52","#4a3a34"],"hat":2,"hatC":"#cf9128","body":0,"face":5,"brow":0,"nose":3,"extra":["scarf","glasses","lantern"]},
 likes:["glow","company","honey"],hates:["dark","mudlings","under"],
 says:{
  hi:[
   "Oh! You. It is you. Good. Knock next time.",
   "Come in, quick, did anything follow you?",
   "I was not hiding. I was behind the door for another reason."],
  talk:[
   "I have a list of what frightens me. It had to be bound.",
   "Moths. People laugh, but what do they want?",
   "I check under the bed, and then I check who is checking behind me.",
   "I ran from a mudling so fast I passed two other people running from it.",
   "Being scared is only being careful with the sound turned up.",
   "I went into the cellar on my own yesterday. Only the top step. It still counts."],
  love:[
   "I am frightened of everything except you, and that frightens me a bit.",
   "I walked here in the dark. On my own. I wanted you to know it was dark.",
   "If you hold my hand, I can go down four steps. Maybe five."],
  sad:[
   "I ran, and they did not. I have been over it a lot of times.",
   "The lamp blew out and I just stood there. I am so tired of just standing there."],
  angry:[
   "No. No! See, I can say it. I need to sit down now.",
   "You jumped out at me. My heart is not a toy, it barely works as a heart."]},
 back:[
   "Once ran back into a flooding hall for a stranger and will not discuss it.",
   "Has slept with a lamp on every night since the frost.",
   "Knows every way out of every building for miles.",
   "Fainted at a wedding, a funeral, and a large marrow."]},
{id:"brave",n:"First Through the Door",job:"guard",land:null,age:null,sells:null,st:{"str":3,"heart":1,"wits":-3},
 look:{"hair":[7,12],"hairC":"#a8482a","top":9,"topC":["#5f7088","#54667f"],"pantC":["#6a4a3a","#3f4a6a"],"hat":0,"body":2,"face":4,"brow":1,"nose":1,"extra":["scar","armplate","bandolier"]},
 likes:["mudlings","under","meat"],hates:["quiet","waiting"],
 says:{
  hi:[
   "What are we hitting?",
   "There you are. Is there trouble? I can wait. Is there going to be?",
   "I fell off the roof. I am fine. How is your roof?"],
  talk:[
   "People say look before you leap. I have looked while leaping. Works the same.",
   "I went into the hole to see if it was dangerous. It was. So now we know.",
   "This arm has been broken more than the other one. I like this arm.",
   "I do not know what fear is. My sister says that is not a good thing.",
   "A plan is what you do if the door does not open when you kick it.",
   "I wrestled a mudling in a pond and we both forgot why."],
  love:[
   "I would go down any hole there is for you. You do not even have to have dropped something.",
   "I have a plan. It is that I tell you I like you. I did not get further than that.",
   "My knees went when you came round the corner. They have never gone before."],
  sad:[
   "They were behind me. I did not look back to check. I should have looked back.",
   "I sat outside the old hall all day. I could not go in. Me."],
  angry:[
   "Move, or be part of the door.",
   "I am counting to three. I have never got to three."]},
 back:[
   "Saved a village from a mud wave with a cart and a bad idea.",
   "Cannot swim and has jumped in four times.",
   "Broke a jail wall for a stranger and then asked what they had done.",
   "Sleeps in boots."]},
{id:"bitter",n:"Was Going to Be Famous",job:"singer",land:4,age:null,sells:null,st:{"charm":1,"wits":2,"heart":-2},
 look:{"hair":[21,3],"hairC":"#3b2430","top":6,"topC":["#6a3f8f","#573a86"],"pantC":["#4a3a34","#5a4632"],"hat":13,"hatC":"#8a5a34","body":0,"beard":1,"face":5,"brow":2,"nose":4,"extra":["cape","earring"],"cape":"#8a2f48"},
 likes:["story","honey","company"],hates:["children","work"],
 says:{
  hi:[
   "Oh. I thought you were somebody.",
   "You may sit. Not in that chair, that chair is for reviewers.",
   "Did they send you to apologise?"],
  talk:[
   "One paper said my voice could empty a square. I had it framed. Then somebody explained it.",
   "I was to sing on the last night. The clocks stopped during the clapping. The clapping!",
   "There is a poster of me on level two. The mud has it up to the nose. It is still my better side.",
   "They remember who sang before me. Nobody sang after me. The mud came. I like to think the two things are not connected.",
   "Talent is a curse. I would not wish it on you, and I see I do not need to.",
   "Listen to that. That is a frog. It has bookings all summer."],
  love:[
   "I sang while I was washing the pot, and you stopped to listen. You did not clap. It was much better.",
   "I have spent my life wanting a thousand people. It turns out I miscounted by a lot.",
   "Do not tell anyone I was nice today. I have a name to keep up. You could keep it with me."],
  sad:[
   "I opened my mouth this morning and there was just air.",
   "My mother came to every show. She sat at the back so I would think it was full."],
  angry:[
   "You hummed along. Nobody hums along.",
   "Fame would have been wasted on you. It is wasted on not me."]},
 back:[
   "Sang to a full hall once and to a wall every night since.",
   "Has a trunk of costumes and one fits.",
   "Turned down the ships because the cabin was too small.",
   "Teaches a stone head to sing and says it has promise."]},
{id:"vain",n:"Combs for Company",job:"tailor",land:null,age:null,sells:null,st:{"charm":3,"str":-1,"hands":-1},
 look:{"hair":[3,21],"hairC":"#e0a040","top":7,"topC":["#c9557a","#b84a6e"],"pantC":["#3f4a6a","#3f4f3f"],"hat":0,"body":5,"face":2,"brow":3,"nose":2,"extra":["earring","necklace","scarf"]},
 likes:["find","sweet","company"],hates:["mudlings","work","rain"],
 says:{
  hi:[
   "Do not hug me, I am finished.",
   "You caught me in my worst light. Come round this side.",
   "Is that what you are wearing? No, no. It is brave."],
  talk:[
   "I own the last good mirror for a hundred miles. We are very happy.",
   "Mud came up to the window and I thought, well, not in these shoes.",
   "People say beauty fades. It has had plenty of time and I see no sign.",
   "I sewed this from a curtain. The curtain is grateful.",
   "It takes me two hours to look like I just woke up.",
   "I gave a scarecrow my old jacket. Two people have asked it out."],
  love:[
   "I forgot to look at myself all morning. That is your fault. I am trying to say thank you.",
   "I would let you see me with a cold.",
   "When I cut cloth now I cut it for your shoulders. It takes no measuring. I know them."],
  sad:[
   "I turned the mirror to the wall today. It will get over it.",
   "I found a grey one. I named it. Then I cried a little, carefully."],
  angry:[
   "You got soup on the velvet. There are laws about that. I am writing them now.",
   "Ugly behaviour, ugly boots. I could forgive one."]},
 back:[
   "Was plain and mocked until fifteen and still sleeps badly before parties.",
   "Once wore a crown from a dig for a week and was asked to stop.",
   "Keeps a drawer of other people's buttons, each with a story.",
   "Took one look at the ships' uniform and stayed behind."]},
{id:"lazy",n:"Could Do It Tomorrow",job:"sleeper",land:null,age:null,sells:null,st:{"luck":3,"spd":-3,"str":-1},
 look:{"hair":[1,22],"hairC":"#5a3424","top":0,"topC":["#c08a2e","#b0762a"],"pantC":["#5a4632","#4a3a52"],"hat":1,"hatC":"#3a3f78","body":1,"beard":2,"face":0,"brow":0,"nose":0,"extra":["pipe"]},
 likes:["sweet","rain","quiet"],hates:["work","dawn"],
 says:{
  hi:[
   "You are standing in my sun. No, stay. I will move it later.",
   "I would get up, but then I would be up.",
   "Morning. Is it? Do not tell me."],
  talk:[
   "I was going to fix that fence. Then I thought about it, and the fence and I agreed.",
   "I planted seeds by sleeping with a hole in my pocket. Best crop on the hill.",
   "Everyone here is busy. Ask them if they are happy. They do not have time to answer.",
   "I dug a well once. Water came up straight away. I never told anyone, they would expect things.",
   "I am not lazy. I am saving it up.",
   "A mudling came at me in the night. I did not get up. It got embarrassed and left."],
  love:[
   "I got up early for you. Look at it. That is what early looks like. Horrible. Hello.",
   "There is room in this hammock if nobody breathes hard.",
   "I would do today for you. Not tomorrow. Today."],
  sad:[
   "There was a thing I kept meaning to say to my brother. I had all the time in the world.",
   "I do not sleep that well, you know. I just lie down a lot."],
  angry:[
   "Do not make me stand up. I would remember it.",
   "You woke me to shout? You could have shouted later."]},
 back:[
   "Invented a self-watering can so as not to stand up, and it works.",
   "Missed the last ship by one nap and has no regrets.",
   "Has a brother who did all the work and is not around to be thanked.",
   "Won a race once, because it was downhill."]},
{id:"dangerface",n:"Looks Like a Murderer",job:"animal keeper",land:null,age:null,sells:null,st:{"str":2,"heart":3,"charm":-3},
 look:{"hair":[9,12],"hairC":"#2b1f33","top":9,"topC":["#352f42","#2f3448"],"pantC":["#3f4f3f","#6a4a3a"],"hat":0,"body":2,"beard":4,"face":7,"brow":1,"nose":3,"extra":["scar","tattoo","eyepatch","bandolier"]},
 likes:["pet","sweet","quiet"],hates:["quarrel","meat"],
 says:{
  hi:[
   "Please do not scream. The rabbit is asleep.",
   "You did not run. That is nice. Tea?",
   "I am smiling. This is it. This is the smile."],
  talk:[
   "The scar is from a goose. Everybody guesses war.",
   "I say good morning, and people give me their purse. I have walked miles giving purses back.",
   "This one is Button. She has a bad leg. Do you want to hold her? You do.",
   "I went to sing at the school. We do not talk about that.",
   "The tattoo says MOTHER in a language nobody has any more.",
   "I knit. It is good for the hands. They were shaking, before."],
  love:[
   "You looked at me and did not look away. I went home and sat down for a bit.",
   "I made you a scarf. It has rabbits on it. You can say if it is too much.",
   "I am not good with words. I fixed your gate in the night. It is the same thing."],
  sad:[
   "Button died. She was just a rabbit. She was not just a rabbit.",
   "A mother pulled her little one across the road today. I was carrying eggs."],
  angry:[
   "You kicked that dog. Look at my face now. Yes, now it means it.",
   "I do not fight any more. I am asking you to help me not fight."]},
 back:[
   "Was paid to be frightening for ten years and never laid a hand on anyone.",
   "Has a goose scar, a goose grudge, and a goose.",
   "Gave a robber directions and a sandwich.",
   "Learned to knit from the widow of somebody."]},
{id:"bookkeep",n:"Counts Everything",job:"clerk",land:null,age:null,sells:null,st:{"wits":3,"charm":-2,"hands":1},
 look:{"hair":[20,2],"hairC":"#9a94a8","top":5,"topC":["#2f4272","#3a3f78"],"pantC":["#4a3a52","#4a3a34"],"hat":0,"body":0,"face":3,"brow":2,"nose":1,"extra":["glasses","book","satchel"]},
 likes:["seeds","quiet","work"],hates:["liars","wind"],
 says:{
  hi:[
   "You are my fourth visitor since the frost. The second was you as well.",
   "Four hundred and twelve. Hello. Four hundred and twelve.",
   "Wipe your feet. Both. I will know."],
  talk:[
   "There are eight hundred and six steps from here to the pond, unless you are sad, then it is about a thousand.",
   "I counted the ships. There is one more than there should be.",
   "Someone has a teaspoon of mine. I know who. I am giving them time.",
   "Everybody says roughly. Roughly is how we lost the year 1901.",
   "I do not guess ages. I ask for a tooth.",
   "Two and two make four, whatever happens above ground. I find that kind of them."],
  love:[
   "I lost count today. You laughed in the next room and I lost count.",
   "Two cups. I wrote it down like that this morning without thinking. Two cups.",
   "I have added this up every way I know. It keeps coming out as you."],
  sad:[
   "One less at the table. The sum is easy. I keep doing it again.",
   "I have the date of everything and I would give the lot back for one afternoon."],
  angry:[
   "That is three times. I have them here in a column.",
   "You owe twelve seeds, one apology and a teaspoon."]},
 back:[
   "Kept a ledger through the whole mud, including the wet pages.",
   "Knows exactly how many people are left and tells nobody.",
   "Found a missing person by checking who ate less bread.",
   "Sleeps badly on odd nights."]},
{id:"gambler",n:"One More Go",job:"card player",land:null,age:null,sells:null,st:{"luck":3,"wits":1,"heart":-1},
 look:{"hair":[21,10],"hairC":"#2b1f33","top":5,"topC":["#8a2f48","#7a2a3a"],"pantC":["#6a4a3a","#3f4a6a"],"hat":7,"hatC":"#573a86","body":0,"beard":1,"face":6,"brow":3,"nose":4,"extra":["earring","necklace"]},
 likes:["find","company","night"],hates:["work","book"],
 says:{
  hi:[
   "Pick a hand. No, the other one. You see? You would have lost.",
   "I will bet you a turnip that you are hungry.",
   "You have a lucky face. Do not waste it on being good."],
  talk:[
   "I won this coat. I lost the arms, then won one of them back.",
   "The dice are not loaded. They are encouraged.",
   "I once bet on how long a silence would last. I was winning until I said so.",
   "Everything is a bet. You got up this morning, did you not?",
   "Money was only paper, you know. Paper! And they were scared of me.",
   "Always leave the table with your boots. That is all the wisdom I have."],
  love:[
   "I stopped playing at nine last night. I wanted to be awake for today.",
   "I have had long luck and short luck. I would like some that stays in the house.",
   "Heads, I kiss you. Tails, I ask again tomorrow. I am too scared to look at the coin."],
  sad:[
   "I put up my father's ring. I was so sure. You should have seen how sure I was.",
   "It is very quiet after you lose. People are kind. I hate that part."],
  angry:[
   "Turn out your sleeve. Go on. I taught half this town that trick.",
   "You do not call a person a cheat at their own table. Not when it is true."]},
 back:[
   "Won a church in a card game and gave it back, less one candlestick.",
   "Owes a debt to somebody on the ships who cannot come and collect.",
   "Has the same losing ticket in every coat.",
   "Taught a fox to play cards, and it cheats."]},
{id:"birdvoice",n:"Speaks to Crows",job:"bird keeper",land:null,age:null,sells:null,st:{"heart":1,"wits":1,"luck":1},
 look:{"hair":[22,1],"hairC":"#2b1f33","top":10,"topC":["#352f42","#2f3448"],"pantC":["#4a3a34","#5a4632"],"hat":0,"body":4,"face":3,"brow":0,"nose":2,"extra":["shawl","necklace","staff"]},
 likes:["float","meat","wind"],hates:["company","cages"],
 says:{
  hi:[
   "They told me you were coming. They said shorter.",
   "Leave the shiny thing on the post. It is not for me.",
   "Crah. Sorry. Hello."],
  talk:[
   "A crow never forgets a face. They have not forgiven the man at the mill, and he is dead.",
   "They bring me buttons. I bring them eggs. It is the oldest shop in the world.",
   "That one is called Judge. Do not eat in front of Judge.",
   "Before the mud came, every bird on the hill went up at once. Watch the birds, not the bells.",
   "They hold a funeral when one falls. They stand round and nobody speaks. We could learn it.",
   "I do not speak crow well. I have a terrible accent."],
  love:[
   "They left a ring on your sill, and I swear I did not ask them to.",
   "Judge let you stand next to me. Judge does not let the wind stand next to me.",
   "I have only ever told things to birds. You are harder. You answer."],
  sad:[
   "Judge has not come for three mornings. I put the egg out anyway.",
   "They flew over the ice and I could not. I waved until my arm hurt."],
  angry:[
   "I would sleep with the shutters closed, if I were you. I would do it all year.",
   "Forty of them heard what you called me."]},
 back:[
   "Was fed by crows for one winter as a child, or says so.",
   "Knows who stole the church spoon because a bird told on them.",
   "Lives in a tower with no stairs left.",
   "Has a feather for every person who was ever kind."]},
{id:"innkeeper",n:"Knows Everybody's Business",job:"innkeeper",land:null,age:null,sells:["food","story"],st:{"charm":3,"heart":1,"spd":-2},
 look:{"hair":[5,20],"hairC":"#a8482a","top":11,"topC":["#c23f38","#b5353f"],"pantC":["#3f4a6a","#3f4f3f"],"hat":0,"body":3,"face":1,"brow":1,"nose":0,"extra":["apron","necklace"]},
 likes:["company","meal","story"],hates:["quiet","book"],
 says:{
  hi:[
   "Sit down, sit down, you will never guess. Actually you will, it is about you.",
   "There you are! I heard you were dead. You look well.",
   "Same as last time? You did not finish it last time. I remember."],
  talk:[
   "I never repeat gossip. So listen carefully the first time.",
   "Two people came in separately and left separately, at the same time, in the same scarf.",
   "I know who is in love, who is in debt, and who is both.",
   "A door that is open all night does not need a lock. It needs soup.",
   "I had a man stay seven years. He said, just the one night. Lovely fellow. Terrible with dates.",
   "Tell me a secret and I will tell you a better one."],
  love:[
   "There is one bit of gossip I have been sitting on. It is about me. It is about how I save your chair.",
   "I know a hundred stories about other people. I would like one with me in it.",
   "Stay after the others go. You need not help with the plates. Well, a few plates."],
  sad:[
   "Table six is empty. It is only a table. I keep wiping it.",
   "Everyone tells me everything. Nobody has ever asked me anything back."],
  angry:[
   "I will not have shouting. If you must fight, do it quietly and let me hear.",
   "Barred. Until Thursday. And I am telling your mother."]},
 back:[
   "Started three weddings and one feud with the same sentence.",
   "Kept forty strangers alive through a mud winter on turnips and rumours.",
   "Has a locked room upstairs and enjoys being asked about it.",
   "Was once the shyest child on the quay."]},
{id:"stonesitter",n:"Friends With a Stone Head",job:"sitter",land:null,age:null,sells:null,st:{"heart":2,"wits":1,"spd":-2},
 look:{"hair":[13,3],"hairC":"#5a3424","top":8,"topC":["#5a6f35","#4c6440"],"pantC":["#5a4632","#4a3a52"],"hat":0,"body":3,"beard":4,"face":0,"brow":2,"nose":3,"extra":["robe","necklace"]},
 likes:["song","quiet","rain"],hates:["work","clocks"],
 says:{
  hi:[
   "Shh. It is about to say something. It has been about to since Monday.",
   "Sit. The left side is warmer.",
   "We were hoping it was you. I was. The head was hoping for rain."],
  talk:[
   "It told me a joke. It took eleven days. It was worth it.",
   "It is not a statue. Statues do not hold a grudge.",
   "I asked how old it was, and it laughed, and a bit of its chin came off.",
   "They do not sleep. They just get tired of us.",
   "I used to be in a hurry. I cannot remember what it was about.",
   "It says the mud is not angry. It says the mud is lost."],
  love:[
   "I asked it what I should say to you. It said, less. So. Hello.",
   "I have sat by a stone for six years, and I never wanted it to sit closer.",
   "It told me it liked you. It does not like anyone. I was jealous of both of you."],
  sad:[
   "It has not spoken since the frost. I still tell it good night.",
   "I gave it my best years, and I am not sure it knows my name."],
  angry:[
   "You carved your name in it. I hope it remembers you. I hope it does.",
   "I am slow to anger. I have been working on this one since spring."]},
 back:[
   "Was a messenger who ran forty miles a day before sitting down.",
   "Can go two days without a word and find it chatty.",
   "Tried to teach a stone head to whistle.",
   "Left a family once by standing still for too long."]},
{id:"inventor",n:"It Nearly Works",job:"tinkerer",land:null,age:null,sells:null,st:{"wits":3,"hands":1,"luck":-2},
 look:{"hair":[22,8],"hairC":"#b98a4a","top":1,"topC":["#c08a2e","#b0762a"],"pantC":["#3f4f3f","#6a4a3a"],"hat":5,"hatC":"#b5353f","body":0,"face":6,"brow":3,"nose":1,"extra":["goggles","toolbelt","gloves","bandage"]},
 likes:["tool","find","pop"],hates:["quiet","rain"],
 says:{
  hi:[
   "Stand behind the door. No, that door.",
   "Is your hair meant to do that? No reason. How close were you standing?",
   "Perfect timing. Hold this, and if it gets hot, let go of it."],
  talk:[
   "This one peels potatoes. It also peels the table.",
   "It has not failed. It has done something else.",
   "I built a chair that helps you stand up. We found the chair. We are still looking for my uncle.",
   "You need three things to invent. Wire, a bad idea, and nobody home.",
   "The mudlings stole the prototype. I hope they read the warning.",
   "I made a machine to wake me up. It shouts my faults. It is very accurate."],
  love:[
   "I built you a lamp. It turns on when you are near. I have not worked out how to make it stop. I do not want to.",
   "You are the only thing I have never wanted to take apart.",
   "I wrote down every question I have about you. I am going to need a longer table."],
  sad:[
   "It worked. It worked the first time, and there was nobody in the room.",
   "I sold the good one for bread. It was the only one that sang."],
  angry:[
   "You turned it off! It was thinking!",
   "Who oiled it? With what? Is that gravy?"]},
 back:[
   "Blew off both eyebrows on the same day, an hour apart.",
   "Invented a door that only lets in friends, and spent a night outside.",
   "Has been working on one machine for six years and has forgotten its purpose.",
   "Fixed a dead ship's horn and deafened a cow."]},
{id:"storyteller",n:"Never the Same Way Twice",job:"storyteller",land:null,age:[55,72],sells:null,st:{"charm":2,"wits":2,"spd":-2},
 look:{"hair":[13,7],"hairC":"#e9e4ee","top":7,"topC":["#743a6a","#84406a"],"pantC":["#4a3a52","#4a3a34"],"hat":3,"hatC":"#b84a6e","body":1,"beard":5,"face":1,"brow":0,"nose":4,"extra":["shawl","staff","necklace","wrinkles"]},
 likes:["fire","company","story"],hates:["clocks","liars"],
 says:{
  hi:[
   "Ah, you are just at the good bit.",
   "Bring a log. Stories eat wood.",
   "I knew you would come. Well, somebody comes, in this part."],
  talk:[
   "The wolf wins tonight. He lost yesterday. It is only fair.",
   "My gran told this one with a dragon. I have a mudling. You use what you have in the house.",
   "If they ask, is it true, you did it right. If they ask, is it over, you did it wrong.",
   "The empire had a story about us too, you know. We were the monsters in it.",
   "Never tell a sad one on an empty stomach. It goes straight to the knees.",
   "I forgot an ending once, in front of forty people. I said, go home and dream it. Best one I ever told."],
  love:[
   "I have started putting you in all of them. You are the one who comes back.",
   "I can do kings and storms. I do not know how to do this bit. I just know I am in it.",
   "Once upon a time there was me, and it was all right. Then you came up the path."],
  sad:[
   "Nobody came to the fire. I told it anyway. The fire seemed to know it.",
   "There is one I cannot tell. It is not a long one. It has a small coat in it."],
  angry:[
   "You told them the ending. You looked them in the eye and told them the ending.",
   "You will be in tonight's. You will not enjoy it."]},
 back:[
   "Kept nine children calm in a dark cellar with one story, for six days.",
   "Forgets birthdays and never forgets a sentence.",
   "Has a rival who tells the same stories louder.",
   "Learned to talk late, and all at once."]},
{id:"oldsoldier",n:"Guards an Empty Gate",job:"gatekeeper",land:4,age:[60,72],sells:null,st:{"str":1,"heart":2,"wits":-1},
 look:{"me":"he","hair":[20],"hairC":"#e9e4ee","top":3,"topC":["#2f4272","#3a3f78"],"pantC":["#6a4a3a","#3f4a6a"],"hat":8,"hatC":"#7a2a3a","body":5,"beard":3,"face":4,"brow":1,"nose":2,"extra":["wrinkles","staff","armplate"]},
 likes:["quiet","work","meal"],hates:["liars","sleep"],
 says:{
  hi:[
   "Halt. Oh, it is you. Halt anyway, I like doing it.",
   "State your business. Is it lunch?",
   "All quiet. It has been all quiet for thirty years. Do not get careless."],
  talk:[
   "Nobody ever told me to stop. So.",
   "There is no wall left. There is a gate. If I leave, it is just a hole.",
   "I was posted with a boy named Orrin. He had terrible feet. Best man I ever stood next to.",
   "I polish the buttons on Sundays. You never know who will invade on a Monday.",
   "I have let in two geese and one bishop. The geese had better papers.",
   "An order is a kind of company."],
  love:[
   "You may pass. You may always pass. I wanted that to be official.",
   "I looked behind me today, at the house. Thirty years I have only looked out.",
   "If I ever take this coat off, I would like you to be the one holding it."],
  sad:[
   "It is the day we lost the bridge. I will stand a bit longer tonight, if it is all the same.",
   "I can say all their names. I get to the ninth and have to start again."],
  angry:[
   "You came in over the wall. There IS a gate. I am standing in it.",
   "I have never raised this staff to a friend. I would like to keep that going."]},
 back:[
   "Held a bridge for a day so that a village could walk away.",
   "Has a letter with new orders and is afraid to open it.",
   "Salutes scarecrows, to be on the safe side.",
   "Taught the geese to march."]},
{id:"runaway",n:"Always Half Packed",job:"messenger",land:null,age:null,sells:null,st:{"spd":3,"wits":1,"heart":-1},
 look:{"hair":[10,1],"hairC":"#5a3424","top":14,"topC":["#5a6f35","#4c6440"],"pantC":["#4a3a34","#5a4632"],"hat":9,"hatC":"#94432c","body":4,"face":5,"brow":2,"nose":0,"extra":["backpack","satchel","scarf"]},
 likes:["wind","find","quiet"],hates:["walls","company"],
 says:{
  hi:[
   "I was just going. No, you can stay. I am always just going.",
   "Do you know another way out of here? Just asking. I ask everywhere.",
   "You found me. I am losing my touch."],
  talk:[
   "One bag. If it does not fit in one bag, it owns you.",
   "I have left nineteen places. I was right about seventeen.",
   "I sleep with my boots facing the door.",
   "People ask what I am running from. Nobody asks if I just like running.",
   "I had a house once. It had a chair in it. I got scared of the chair.",
   "You can tell a good town by whether they feed you before or after the questions."],
  love:[
   "I unpacked. Do not make a thing of it. I unpacked the socks.",
   "I got as far as the ridge. Then I thought about your stupid kettle.",
   "I have never told anyone which way I would go. I would go north. You could come."],
  sad:[
   "I went back to look at one of them. Somebody else's washing was on the line.",
   "I wrote to say I was safe. I have been carrying the letter for two years."],
  angry:[
   "Do not stand between me and the door. I mean it kindly the first time.",
   "Every place says stay. Then every place says who do you think you are."]},
 back:[
   "Left home at sixteen through a window that turned out to be open all along.",
   "Carries a front door key and has no door.",
   "Delivered a love letter eight years late, and it still worked.",
   "Has a mother who still sets a plate."]},
{id:"bossgran",n:"Runs the Place, Apparently",job:"headwoman",land:null,age:[60,72],sells:null,st:{"wits":2,"charm":2,"str":-2},
 look:{"me":"she","hair":[5],"hairC":"#e9e4ee","top":4,"topC":["#743a6a","#84406a"],"pantC":["#3f4a6a","#3f4f3f"],"hat":3,"hatC":"#54667f","body":1,"face":4,"brow":3,"nose":3,"extra":["wrinkles","shawl","staff","glasses"]},
 likes:["work","meal","children"],hates:["mess","lies"],
 says:{
  hi:[
   "Wipe your feet and stand up straight. Now, hello.",
   "You took your time. I have been cross since breakfast.",
   "Good. Hands. Carry that."],
  talk:[
   "Nobody voted. Somebody had to know where the ladles were.",
   "I have buried two husbands and one roof. The roof I miss.",
   "When I was young we had one shoe, and it was considered plenty.",
   "I do not give advice. I tell people what to do.",
   "They say I am bossy. Then who found the well, eh? Who told them where to dig? And who told them to shut up while they dug?",
   "That boy needs a haircut and a purpose. I have scissors."],
  love:[
   "I have been told I am difficult. You just moved your chair closer.",
   "I do not need looking after. You may do it anyway, on Thursdays.",
   "Sit down. I am going to be nice, and I do not want it spread about."],
  sad:[
   "I still cook for nine.",
   "It was easier when I was angry. Pass me something to scrub."],
  angry:[
   "I have a stick, and I have a long memory. You will meet both.",
   "Do not sigh at me. I invented that sigh."]},
 back:[
   "Stopped a riot by walking into the middle and asking who was hungry.",
   "Has run three villages, two of them without being asked.",
   "Was the wild one of seven sisters.",
   "Keeps every tooth her children ever lost in a tea tin."]},
{id:"glassmaker",n:"Turns Sand Into Windows",job:"glassmaker",land:1,age:null,sells:["furniture","charm"],st:{"hands":3,"str":1,"charm":-1},
 look:{"hair":[11,4],"hairC":"#a8482a","top":11,"topC":["#a84a2a","#94432c"],"pantC":["#5a4632","#4a3a52"],"hat":5,"hatC":"#b0762a","body":2,"beard":2,"face":0,"brow":0,"nose":1,"extra":["apron","goggles","gloves","scar"]},
 likes:["ember","fire","dawn"],hates:["wind","children"],
 says:{
  hi:[
   "Do not touch the orange one. Or the one that used to be orange.",
   "Look through this. Now look at me. Better, am I not?",
   "Come in out of the glare. I made most of it."],
  talk:[
   "Sand is just windows that nobody has shouted at yet.",
   "You have one breath to get it right. People could learn from that.",
   "I burned this arm on my first bottle. I still have the bottle. The arm got better, the bottle did not.",
   "I put a bubble in each one on purpose. Something has to be able to breathe.",
   "They had towers made only of glass, you know. And they were surprised when somebody threw something.",
   "The salt here makes it green. I used to hate it. Now everything looks like it is under water, and I have come round."],
  love:[
   "I made a cup for you nine times. The first eight were good. This one is right.",
   "Hold your hand up to the pane. I want to see it with the light behind it.",
   "Most things I look straight through. Not you."],
  sad:[
   "The big one cracked in the night. I heard it. It sounded like a word.",
   "I had a girl to help me. Good lungs. She went on the ships."],
  angry:[
   "You slammed the door. Do you know what I do for a living?",
   "I live with fire and I have a very cool head. You are melting it."]},
 back:[
   "Made the last window put into the church, and it has a mistake only one person knows.",
   "Can sing a note that cracks a jar and is not asked to parties.",
   "Saw a bolt of lightning hit the beach and has carried the piece since.",
   "Lost an apprentice to the ships and saves the good blowpipe."]},
{id:"sleepless",n:"Has Not Slept Since Spring",job:"night watch",land:2,age:null,sells:null,st:{"wits":2,"str":-1,"luck":-1},
 look:{"hair":[1,3],"hairC":"#2b1f33","top":14,"topC":["#743a6a","#84406a"],"pantC":["#3f4f3f","#6a4a3a"],"hat":0,"body":4,"face":5,"brow":1,"nose":4,"extra":["lantern","book"]},
 likes:["moon","night","glow"],hates:["clocks","company"],
 says:{
  hi:[
   "Are you real? Say something I would not think of.",
   "Morning. Night. One of those.",
   "Oh good, a person. I have been talking to the coat stand."],
  talk:[
   "At four in the morning the ground clicks, like a stove cooling. Nobody else knows that.",
   "I have counted sheep. They all got over. They are fine. I am still here.",
   "I tried warm milk, cold milk, being hit with a plank.",
   "I know who walks at night. There are four of them. Two of them think they are alone.",
   "I painted the kitchen at midnight. In the day it turned out to be the neighbour's kitchen.",
   "When I shut my eyes I hear the last clock. Not the ticking. The stop."],
  love:[
   "I slept. For an hour, on your shoulder. I did not want to say in case it stopped working.",
   "The nights used to be the long part. Now I use them to think of things to tell you.",
   "Stay and talk until I drop off. You need not say anything good. Read me the soup tin."],
  sad:[
   "I dreamed for a second, and she was in it, and then I woke myself up by being so happy.",
   "I am so tired that I put my keys to bed and hung myself by the door."],
  angry:[
   "I have had no sleep and you have had an opinion. Let us not mix them.",
   "Do NOT tell me to try lying down."]},
 back:[
   "Was on watch the one night it mattered, and nodded off.",
   "Has read every book in the village, including the one on drains.",
   "Once slept for four days and missed a birthday, a storm and a fire.",
   "Leaves a lamp in the window for anybody else who is up."]},
{id:"tallshy",n:"Too Tall for the Door",job:"fruit picker",land:null,age:null,sells:null,st:{"str":1,"charm":-1,"heart":2},
 look:{"hair":[0,2],"hairC":"#b98a4a","top":2,"topC":["#4f86b8","#3f78aa"],"pantC":["#4a3a52","#4a3a34"],"hat":0,"body":5,"face":5,"brow":2,"nose":2,"extra":["freckles","scarf"]},
 likes:["quiet","fruit","pet"],hates:["company","under"],
 says:{
  hi:[
   "Hello, up here. Sorry. Hello.",
   "I saw you coming from the bridge. I pretended not to, and then it got long.",
   "Mind your... no, that is just me who has to mind it."],
  talk:[
   "I have a dent here from the door, and a dent here from the other door.",
   "People ask how the weather is up there. It is raining. It is raining on all of us.",
   "I can reach the good apples. That is why I get invited.",
   "I folded myself into the back row for the painting. You can see one knee.",
   "I sleep corner to corner.",
   "A small boy asked if he could climb me. I had nothing on that day."],
  love:[
   "You do not look up at me like I am a tree. You just look up.",
   "I raised the door for you. For me. It was for me, but I thought of it because you were inside.",
   "I would like to be able to put my chin on somebody's head. Not somebody. You."],
  sad:[
   "They were laughing, and then I came in, and then they were polite.",
   "I bend down so much for other people that I forget to come up."],
  angry:[
   "I am not leaning over you on purpose. I am leaning over you on purpose.",
   "I could put your hat on the church. I am only saying that I could."]},
 back:[
   "Grew a foot in one winter and has not trusted winter since.",
   "Was hidden in a chimney during the mud and was the only one who fitted lengthways.",
   "Rescued a cat, two kites and a bell ringer in one afternoon.",
   "Dreams of a house with no roof at all."]},
{id:"smallfierce",n:"Bites",job:"digger",land:null,age:null,sells:null,st:{"str":2,"spd":2,"charm":-2},
 look:{"hair":[12,8],"hairC":"#c8553a","top":5,"topC":["#a84a2a","#94432c"],"pantC":["#6a4a3a","#3f4a6a"],"hat":0,"body":0,"face":4,"brow":3,"nose":0,"extra":["earring","scar","toolbelt","tattoo"]},
 likes:["thorn","meat","find"],hates:["rules","waiting"],
 says:{
  hi:[
   "What? I am not on a box. This is the floor.",
   "Say short. Go on. I have had a slow morning.",
   "You. Good. Grab the other end."],
  talk:[
   "I fit down holes other people only talk about.",
   "He said, look, it is a child. He says it differently now. He whistles a bit.",
   "I had a big brother. He grew up behind me so that nobody would see him.",
   "I do not have a temper. I have a very fast sense of what is fair.",
   "I carry a brick. It is not for anything. I just feel better.",
   "I moved that boulder. It took a week. It is the principle."],
  love:[
   "I do not go soft. This is a thing that is happening to my face.",
   "I would fight anybody for you. Please pick somebody. It is the only way I know to say it.",
   "You can rest your arm on my head. You. Nobody else has ever been told that."],
  sad:[
   "I am not crying. I am just very angry, and it has gone round the wrong way.",
   "They picked teams at the river again. I am thirty-something years old and it still works."],
  angry:[
   "I am coming up there!",
   "I counted to ten. Then I counted your teeth."]},
 back:[
   "Dug out a trapped mule alone and still gets a card from the owner.",
   "Bit a mudling, and says it tasted of pennies.",
   "Won every fight up to the age of five and most of them after.",
   "Is secretly saving for a very tall chair."]},
{id:"apology",n:"Sorry About Everything",job:"letter writer",land:null,age:null,sells:null,st:{"heart":3,"str":-1,"luck":-1},
 look:{"hair":[2,0],"hairC":"#3b2430","top":0,"topC":["#e6d3a8","#dcc79a"],"pantC":["#4a3a34","#5a4632"],"hat":0,"body":1,"face":5,"brow":0,"nose":3,"extra":["glasses","satchel"]},
 likes:["company","sweet","meal"],hates:["quarrel","thorn"],
 says:{
  hi:[
   "Sorry. Hello. Sorry, you first.",
   "Is this a bad time? I could come back. It is my house, but I could come back.",
   "Oh, was I in the way? I was sitting down. I am sorry about that."],
  talk:[
   "I said sorry to a gate yesterday. It swung back, so I think we are all right.",
   "Somebody stood on my foot and I told them it was a badly placed foot.",
   "I write letters for people who cannot. They are all very polite, whether they want it or not.",
   "I found a gold coin. I put up nine notices.",
   "The mud was not my fault. I have been told so. I would just like it in writing.",
   "I tried to be rude once, for practice. I sent flowers after."],
  love:[
   "I am not sorry I met you. Do you know how strange that is to say? I went and said it to a wall first.",
   "I love you, sorry. No. I love you. There. I took it out.",
   "You made me angry, and I told you, and you stayed. I have been smiling since Tuesday."],
  sad:[
   "I said sorry to her for years. I never said what for. I think she wanted to know what for.",
   "I have a bag full of things I did not mind. It is quite heavy."],
  angry:[
   "No. Actually, no. I am not sorry. Give it back.",
   "I would like you to leave. Please. No, take out the please."]},
 back:[
   "Took the blame for a fire at twelve and never put it right.",
   "Writes love letters for half the village and has never sent one.",
   "Once shouted at a king statue and slept like a baby.",
   "Carries spare gloves in case a stranger is cold."]},
{id:"seedthief",n:"Pockets Full of Seeds",job:"seed trader",land:null,age:null,sells:["seeds","story"],st:{"hands":2,"luck":2,"heart":-1},
 look:{"hair":[6,1],"hairC":"#5a3424","top":3,"topC":["#5a6f35","#4c6440"],"pantC":["#3f4a6a","#3f4f3f"],"hat":8,"hatC":"#9f5a42","body":0,"face":6,"brow":1,"nose":1,"extra":["satchel","gloves","freckles"]},
 likes:["seeds","sweet","night"],hates:["rules","walls"],
 says:{
  hi:[
   "These were in my pocket when I got here. All of them. Ask nobody.",
   "Hello. Turn round slowly. No, nothing. You have a thing on your sleeve. Had.",
   "Whatever they said, it was growing over the fence."],
  talk:[
   "A plant does not belong to anyone. It belongs to whoever is holding it and running.",
   "I have never stolen a loaf. I do have standards. They are about bread.",
   "Best way to hide a seed is to plant it.",
   "That grew from a seed I took out of a museum. It said DO NOT TOUCH. I touched it, and it touched me back.",
   "I steal from the rich gardens and I give to my garden.",
   "Somebody robbed me last month. Took everything. Beautiful work. I left a note."],
  love:[
   "I put something in your pocket. I have never done it that way round before.",
   "I could have taken anything from your house. I took a good look at you and went home.",
   "I never keep the first of anything. This is the first. I want it to be yours."],
  sad:[
   "They locked the gate. I made them the sort of people who lock the gate.",
   "I took one from a grave once. It never came up. I go back and say sorry, but it is a bit late for the both of us."],
  angry:[
   "I did not take it. I know what it looks like when I take it. There is less noise.",
   "You searched my bag. While I was asking you how your mother was."]},
 back:[
   "Got into the last seed bank and came out with one walnut.",
   "Has a wanted poster and thinks the nose is unfair.",
   "Keeps a garden nobody has been shown, where nothing is stolen.",
   "Was caught once, by a seven-year-old, and pays rent on it in plums."]},
{id:"judge",n:"Settles Arguments",job:"judge",land:4,age:[52,70],sells:null,st:{"wits":3,"heart":-1,"spd":-2},
 look:{"hair":[20,5],"hairC":"#9a94a8","top":8,"topC":["#352f42","#2f3448"],"pantC":["#5a4632","#4a3a52"],"hat":0,"body":3,"face":3,"brow":2,"nose":4,"extra":["glasses","robe","book","wrinkles"]},
 likes:["meal","quiet","story"],hates:["liars","quarrel"],
 says:{
  hi:[
   "Name, complaint, and are you holding anything sharp?",
   "Be seated. Whoever is lying may take the low chair.",
   "You again. Whose goat is it this time?"],
  talk:[
   "In thirty years I have found that both of them started it.",
   "I gave each of them half the cart. They share it now. It took them a year to see why.",
   "The law was forty thousand pages. I kept the one about leaving things as you found them.",
   "Never judge before lunch. I once gave a man six years for whistling.",
   "People do not want what is fair. They want someone to say it hurt.",
   "I ruled against myself in March. I am appealing."],
  love:[
   "I am meant to hear both sides. I heard yours, and I stopped looking for the other one.",
   "I find in your favour. I do not even know what you asked.",
   "I am not a warm person, I have it in evidence. And yet here is my hand."],
  sad:[
   "I was wrong once in a way that could not be mended. I keep the paper in my coat.",
   "I hear about everybody's troubles all day, and then I go home and it is so quiet that I argue with the soup."],
  angry:[
   "Order. ORDER. I will have you put out, and it is raining.",
   "I have heard cleaner lies from the goat."]},
 back:[
   "Sent an innocent person over the ridge and has looked for them ever since.",
   "Settled a war over a ditch by filling in the ditch.",
   "Grew up in a house where nobody ever said who was right.",
   "Has never been thanked by both sides at once."]},
{id:"peacock",n:"Wears It All at Once",job:"ragman",land:null,age:null,sells:["charm","furniture"],st:{"charm":2,"luck":1,"wits":-1},
 look:{"hair":[6,12],"hairC":"#d9709a","top":3,"topC":["#dda032","#cf9128"],"pantC":["#3f4f3f","#6a4a3a"],"hat":4,"hatC":"#4c6440","body":1,"face":2,"brow":3,"nose":2,"extra":["cape","necklace","earring","gloves"],"cape":"#c23f38"},
 likes:["find","company","song"],hates:["quiet","rules"],
 says:{
  hi:[
   "You are wearing one coat? On a day like this?",
   "Hear that jingling? That is me being subtle.",
   "Oh, I could do such things to that hat."],
  talk:[
   "One pocket is sweets, one is pins, one I have never got to the bottom of.",
   "They dug up a queen in this one. She did not mind. I asked.",
   "Grey is not a colour. It is what happens when colours give up.",
   "I got stuck in a doorway for an hour. I met everybody. It was the best hour of the week.",
   "If you own a nice thing and it is in a box, then the box owns a nice thing.",
   "When the frost came I just stood still and was warm."],
  love:[
   "I took off the top four so that you could see me. That is a lot. That is nearly all of me.",
   "I gave you the blue scarf. The blue scarf was the one holding it all together.",
   "You liked me in my work shirt. In my WORK shirt."],
  sad:[
   "I wore black today. It was hers. It does not go with anything.",
   "Take it all off, and there is a rather small person in here."],
  angry:[
   "That is not a rag! That is a sleeve with a great future!",
   "Beige. You are being beige at me."]},
 back:[
   "Owns one shoe from each of six famous people.",
   "Dressed a whole wedding from one buried shop.",
   "Was sent out in a sack as a child and swore an oath about it.",
   "Set fire to a sleeve at every party for a year."]},
{id:"treewoman",n:"Prefers Trees",job:"forester",land:2,age:null,sells:null,st:{"hands":2,"str":1,"charm":-1},
 look:{"me":"she","hair":[7,22],"hairC":"#3b2430","top":7,"topC":["#5a6f35","#4c6440"],"pantC":["#4a3a52","#4a3a34"],"hat":0,"body":2,"face":0,"brow":0,"nose":0,"extra":["shawl","gloves","tattoo","staff"]},
 likes:["giant","rain","quiet"],hates:["smoke","company"],
 says:{
  hi:[
   "That one says you walk heavily. I would not have mentioned it.",
   "Do not lean on her. Lean on him, he likes it.",
   "Hello. I will be with you in a moment. A moment for me is about an hour."],
  talk:[
   "I planted that when I was cross. Look at it. It is all elbows.",
   "You plant a tree for somebody you will never meet. It is the only polite way to talk to them.",
   "They cut one down and counted the rings, and that is how they found out it was older than the king.",
   "The roots hold hands down there. It is not a saying. I have dug. They do.",
   "I tell them who died. They do not say much. They drop a leaf.",
   "People want shade by Friday."],
  love:[
   "I put in two saplings by the wall. Close, but not too close. They will meet in about twenty years.",
   "I am slow. I would like you to know that I am on my way.",
   "I let you carve one letter in the old oak. I have broken a man's axe over less."],
  sad:[
   "The big one came down in the wind. I had my hand on her when she went.",
   "I will not see this one flower. I water it as if I will."],
  angry:[
   "You nailed a sign to him. To HIM.",
   "I could put a root through your floor by autumn. I know a few."]},
 back:[
   "Lived eight months up a tree to stop somebody chopping it.",
   "Married once, under a pear tree, and kept the pear tree.",
   "Can name any wood from the sound it makes when knocked.",
   "Carries an acorn from a forest that is now all mud."]},
{id:"greedy",n:"Mine, I Saw It First",job:"trader",land:4,age:null,sells:["seeds","clay","tool"],st:{"wits":2,"luck":1,"heart":-3},
 look:{"hair":[20,21],"hairC":"#2b1f33","top":5,"topC":["#3f7a45","#4f8a3a"],"pantC":["#6a4a3a","#3f4a6a"],"hat":13,"hatC":"#2f7f7a","body":3,"beard":1,"face":3,"brow":1,"nose":3,"extra":["glasses","necklace","gloves"]},
 likes:["gold","find","honey"],hates:["children","story"],
 says:{
  hi:[
   "Looking is free. Looking for a long time is not.",
   "Are you buying, selling, or breathing my air?",
   "Back up. Your shadow is on the good stuff."],
  talk:[
   "I have sixteen spoons. I eat with my hands so they do not wear out.",
   "Somebody dies, and people bring flowers. I bring a cart.",
   "I had a friend. He wanted to borrow things.",
   "I bought a hill. It just sits there. It is the best thing I own.",
   "They say you cannot take it with you. I have a plan for that. It is a large coat.",
   "I gave a coin to a beggar once. I think about it most nights."],
  love:[
   "Here. Take it. No, for nothing. Quick, before I hear myself.",
   "I was counting what I have, and I stopped halfway to come and see you. I have never stopped halfway.",
   "I would give you half. I have never said the word half before. It hurts right here."],
  sad:[
   "I had it all out on the table today, all of it, shining. There was nobody to show.",
   "My sister asked me for a sack of flour in the hard year. I named a price."],
  angry:[
   "Thief! Oh, it was in my other hand. Well. Thief in general.",
   "You will get nothing from me. You can have that in writing. The paper is extra."]},
 back:[
   "Starved as a child next door to a full barn.",
   "Once bought a man's name and still uses it on Sundays.",
   "Has a sister who will not say hello.",
   "Sleeps on a mattress full of coins and has a terrible back."]},
{id:"mudfriend",n:"Leaves Milk Out for Mudlings",job:"mud nurse",land:null,age:null,sells:null,st:{"heart":3,"luck":1,"wits":-1},
 look:{"hair":[22,7],"hairC":"#5a3424","top":7,"topC":["#b0603f","#9f5a42"],"pantC":["#4a3a34","#5a4632"],"hat":0,"body":1,"face":1,"brow":2,"nose":1,"extra":["shawl","necklace","bandage","freckles"]},
 likes:["mudlings","clay","rain"],hates:["thorn","jaw"],
 says:{
  hi:[
   "Do not step there. That is Gerald.",
   "Shut the door gently, one of them is melting.",
   "You smell of thorns. I will let you in, but they will want to know."],
  talk:[
   "They only bite when you hit them. So do I.",
   "They are looking for their houses. Someone paved the whole thing over, how would you be?",
   "I draw them maps. They eat the maps. But they walk off happier.",
   "This one learned to wave. It uses the wrong end, but it means it.",
   "I had one in the kitchen all winter. It did the plates. The plates were worse, but it did them.",
   "When it rains they get bigger and sillier. Same as my family."],
  love:[
   "They came round you in a ring last night and did not do a thing. They know. I suppose I know as well.",
   "I have mud in my hair and I forgot to mind, because you did.",
   "I keep the door open for anything lost. You did not look lost. I left it open anyway."],
  sad:[
   "The sun got Gerald. There is just a dry patch, and a spoon he liked.",
   "One of them bit me. After all this. It did not even look sorry."],
  angry:[
   "You put thorns round the well. They only wanted a drink!",
   "They have better manners than you, and they are DIRT."]},
 back:[
   "Was pulled out of the mud as a baby, and nobody can say by whom.",
   "Wrote a dictionary of mudling that has four words in it.",
   "Has been bitten nine times and blames weather, mood and gravy.",
   "Once led two hundred of them away from a town by singing."]},
{id:"skeptic",n:"Does Not Believe You",job:"checker",land:null,age:null,sells:null,st:{"wits":3,"charm":-1,"luck":-1},
 look:{"hair":[0,2],"hairC":"#9a94a8","top":5,"topC":["#5f7088","#54667f"],"pantC":["#3f4a6a","#3f4f3f"],"hat":7,"hatC":"#573a86","body":4,"face":4,"brow":3,"nose":4,"extra":["glasses","pipe","book"]},
 likes:["book","quiet","find"],hates:["story","sky"],
 says:{
  hi:[
   "Prove it.",
   "You say good morning. On what grounds?",
   "You may be who you look like. Come in while I think about it."],
  talk:[
   "The stone heads do not speak. I have told them so to their faces.",
   "Everybody saw a ghost. Nobody saw its shoes.",
   "There were no elephants. I checked. There was one elephant.",
   "I will believe in the ships when somebody comes down and hands me a sandwich.",
   "People love a mystery. I love a man with a ladder.",
   "The mudling that lives in my shed is a draught."],
  love:[
   "I have looked for the catch. I looked very hard. You are just kind.",
   "I do not hold with fate. But you came round the corner at a very odd moment.",
   "I said I would need proof. You have come every day in the rain. All right. All RIGHT."],
  sad:[
   "I told her it was nothing, she was imagining it. I asked for evidence. I got some.",
   "It would be nice to think they can hear me. It would be nice."],
  angry:[
   "That is the third version. In the first one you had a different hat.",
   "Nonsense, nonsense, and that last bit was not even nonsense, it was rude."]},
 back:[
   "Spent a year proving a well was not cursed, and then fell in it.",
   "Was fooled once, badly, by someone much loved.",
   "Has a shelf of false holy bones, all from chickens.",
   "Heard a stone head whisper and has told nobody."]},
{id:"believer",n:"Sees Signs",job:"sign reader",land:null,age:null,sells:null,st:{"luck":3,"heart":1,"wits":-2},
 look:{"hair":[3,13],"hairC":"#b98a4a","top":8,"topC":["#dda032","#cf9128"],"pantC":["#5a4632","#4a3a52"],"hat":4,"hatC":"#c9602c","body":0,"face":1,"brow":0,"nose":2,"extra":["necklace","robe","tattoo","freckles"]},
 likes:["dream","sky","moon"],hates:["clocks","book"],
 says:{
  hi:[
   "The kettle boiled twice for you.",
   "I dreamed a duck, and here you are.",
   "You are the third person today to step over that crack. Good. Keep it that way."],
  talk:[
   "A spoon fell and pointed at the hill. So I went up the hill. There was a goat. It all fits.",
   "Nothing is an accident. Except Pim. Pim says he was.",
   "The clocks stopped so that we would look up. We looked at our watches.",
   "I read tea leaves. Mostly they say, this is tea.",
   "I moved my bed four times to get the right dreams. Now it is in the kitchen, and I dream of toast.",
   "I knew it would rain. My knee told my elbow."],
  love:[
   "There was a ring round the moon, a feather on the step, and then you. I did not need the first two.",
   "I asked for a sign. Then I asked for a smaller one. You were there both times.",
   "The leaves say no such thing. I am just telling you myself."],
  sad:[
   "There was no sign before it happened. None. I have gone back over that whole week.",
   "I looked up for an hour. It was only sky."],
  angry:[
   "You walked under it, over it, AND you laughed. I am moving my chair.",
   "I will not curse you. The day will do it by itself."]},
 back:[
   "Predicted the second mud and was given a biscuit for it.",
   "Has a lucky number, and it is a different one each year.",
   "Married by the toss of a shoe.",
   "Followed a cloud for six days and found a town that needed help."]},
{id:"butcher",n:"Weeps for Every Goat",job:"butcher",land:null,age:null,sells:["food","tool"],st:{"str":3,"heart":2,"charm":-1},
 look:{"hair":[9,11],"hairC":"#2b1f33","top":11,"topC":["#8a2f48","#7a2a3a"],"pantC":["#3f4f3f","#6a4a3a"],"hat":0,"body":3,"beard":3,"face":7,"brow":1,"nose":0,"extra":["apron","scar","gloves"]},
 likes:["meat","pet","meal"],hates:["quiet","wind"],
 says:{
  hi:[
   "Come in. I have washed. Mostly.",
   "How many are you feeding? Then I will cut for one more.",
   "Do not mind my eyes. It is Tuesday, I do goats on Tuesdays."],
  talk:[
   "I tell each of them something nice first. It is quick, and they have heard something nice.",
   "Use every part. If you throw a bit away, you have been rude to the whole goat.",
   "I faint at my own blood. Strange, is it not? Goat, fine. Thumb, down I go.",
   "Bones to the dogs, fat to the lamps, horns to the children. And I keep the name.",
   "I grow cabbages as well. Nobody cries over a cabbage. It is restful.",
   "My father had a cold hand and a cold heart, and his sausages were no better than mine."],
  love:[
   "I kept the best cut back. You know that. I have kept it back every week since the thaw.",
   "You held my hand, and you know what it does all day, and you held it.",
   "I am very large for somebody who cries. I thought I should tell you before the wedding of anybody."],
  sad:[
   "That one used to follow me to the gate.",
   "A child asked if I was the bad man. I gave him a horn. I did not have an answer."],
  angry:[
   "You wasted it. You let it hang and rot, and it had a NAME.",
   "I am very good at being calm next to a very big knife."]},
 back:[
   "Hid a prize pig for a year and told the owner it was delicious.",
   "Remembers the name of every animal, and there is a wall for them.",
   "Fainted into a wedding cake.",
   "Took over the shop at fourteen on the morning after a funeral."]},
{id:"failedsaint",n:"Gave Up Being Good",job:"former monk",land:0,age:null,sells:null,st:{"charm":2,"wits":1,"heart":-1},
 look:{"hair":[20,1],"hairC":"#5a3424","top":8,"topC":["#6b6678","#5c5a70"],"pantC":["#4a3a52","#4a3a34"],"hat":0,"body":1,"beard":2,"face":6,"brow":2,"nose":3,"extra":["robe","pipe","scar"]},
 likes:["honey","company","night"],hates:["rules","dawn"],
 says:{
  hi:[
   "Bless you. Force of habit. Have you got anything to drink?",
   "Come in, come in. The door was only locked from virtue.",
   "You look like you want advice. I give two kinds."],
  talk:[
   "I lasted eleven years. It was the singing before breakfast that broke me.",
   "I gave away all my things. Then I noticed I missed my things.",
   "There is good, and there is being seen to be good. The second one has better hats.",
   "I fasted for forty days. On day three I ate a candle.",
   "I still do the odd kind thing. I do it at night, so it does not get about.",
   "The abbot said I would come to nothing. Look at me. I have a goose."],
  love:[
   "I made a lot of vows, and I was bad at each one. I would still like to make you a small one.",
   "I used to kneel for hours and feel my knees. Then you laughed at the goose and there it was, whatever I had been kneeling for.",
   "You think well of me. It is very inconvenient. I have started trying."],
  sad:[
   "I can still say the evening words. I get as far as forgive us, and I pour a drink.",
   "A man asked me to pray with him, and I said I had stopped. He looked so cold."],
  angry:[
   "I am a man of peace. I was. Come here.",
   "I have heard worse sins than yours, but they were never told so smugly."]},
 back:[
   "Was thrown out of a monastery over a cheese.",
   "Did one real miracle and was too drunk to remember how.",
   "Still gets up at four, swears, and goes back to bed.",
   "Sold the relics, and it turned out they worked."]},
{id:"forgetter",n:"Where Was I",job:"mitten maker",land:null,age:[62,72],sells:null,st:{"heart":2,"wits":-2,"luck":2},
 look:{"hair":[22,5],"hairC":"#e9e4ee","top":2,"topC":["#4f86b8","#3f78aa"],"pantC":["#6a4a3a","#3f4a6a"],"hat":2,"hatC":"#b5353f","body":1,"beard":4,"face":0,"brow":3,"nose":1,"extra":["wrinkles","glasses","scarf"]},
 likes:["song","sweet","company"],hates:["find","wind"],
 says:{
  hi:[
   "Oh, how lovely, it is... no, do not tell me. It is you!",
   "I came in here for something. Was it you? It may have been you.",
   "Hello, hello. Are you staying? Did you just arrive? Have we eaten?"],
  talk:[
   "I have three mittens on. One of them is lunch.",
   "I tie a string on my finger. Then I wonder who tied it.",
   "I forget the bad ones first. It is a good system. I did not choose it.",
   "I know every word of every song and not the day of the week. Ask me which I would rather keep.",
   "I met such a nice person this morning. Same hat as you. Same nose.",
   "My glasses are lost. If you see them, I will need my glasses to look."],
  love:[
   "I may lose the name. I will not lose the feeling when you come through the door. It is in a different drawer.",
   "I have written YOU LOVE THIS ONE on my hand. I did not need to look at it.",
   "Tell me again how we met. I like it better every time."],
  sad:[
   "I went to the old house and knocked. A stranger was kind to me about it.",
   "I know there was somebody. I still sleep on one side."],
  angry:[
   "I am cross with you. I do not recall why. I am going to stay cross until it comes back.",
   "You are using the voice. The slow voice. I am old, I am not a pond."]},
 back:[
   "Was once the sharpest mind in the Clock City.",
   "Has knitted the same mitten forty times.",
   "Hides presents for people and is delighted to find them.",
   "Remembers one summer minute by minute."]},
{id:"quarry",n:"Talks to Rocks With a Hammer",job:"stonecutter",land:null,age:null,sells:null,st:{"str":3,"hands":1,"spd":-1},
 look:{"hair":[0,11],"hairC":"#9a94a8","top":5,"topC":["#b0603f","#9f5a42"],"pantC":["#4a3a34","#5a4632"],"hat":10,"hatC":"#b84a6e","body":2,"beard":2,"face":3,"brow":0,"nose":4,"extra":["gloves","toolbelt","scar","armplate"]},
 likes:["clay","work","under"],hates:["rain","float"],
 says:{
  hi:[
   "Mind. That one is thinking of falling.",
   "Hm.",
   "You. Hold this. Do not hold it there."],
  talk:[
   "Every stone has a place where it wants to break. You tap around until it tells you.",
   "Granite is honest. Chalk will say anything.",
   "My dad cut the steps for the church. Then the mud came, and it is a cellar.",
   "I do not like wood. It was alive. It moves about after.",
   "Found a shell in the middle of a cliff. I sat down for lunch and thought about that for a week.",
   "A wall is just a pile with manners."],
  love:[
   "You are the sort of stone I would not cut.",
   "I am not a talker. I built you a step. It is the right height. I watched how you walk.",
   "I put our two marks on the back of that block, where nobody will see. It will be there when the hill is not."],
  sad:[
   "My hands do not close all the way now. The hammer knows. It has started slipping.",
   "We dug for him for five days. I know every one of those stones."],
  angry:[
   "Do not lean on my wall and tell me it is crooked.",
   "I have hit harder things than you and been bored."]},
 back:[
   "Carved a face for a dead friend and left the smile off, by request.",
   "Has a splinter of stone behind one ear that aches before rain.",
   "Split a boulder with one tap at a wager and has told no one it was already cracked.",
   "Built a dry wall fourteen miles long to keep busy after a loss."]},
{id:"dreamer",n:"Lives Slightly to the Left",job:"painter",land:null,age:null,sells:null,st:{"luck":2,"charm":1,"hands":-1,"spd":-1},
 look:{"hair":[3,6],"hairC":"#3f8f8a","top":4,"topC":["#4f86b8","#3f78aa"],"pantC":["#3f4a6a","#3f4f3f"],"hat":0,"body":0,"face":0,"brow":1,"nose":2,"extra":["necklace","book","freckles"]},
 likes:["dream","moon","float"],hates:["work","quarrel"],
 says:{
  hi:[
   "Hold still. There is a bit of evening on your face.",
   "Oh, are we outside? So we are.",
   "I was just talking to you. You were a heron."],
  talk:[
   "I painted the pond. It came out as my grandmother. She was pleased.",
   "If you look at a wall for long enough, it looks back, and then you both feel silly.",
   "I left the stew on for two days. It has become a painting of a stew.",
   "Blue is far away. Red is nearly here. Green is when you have sat down.",
   "I got lost going to the gate. I had a very nice time.",
   "I have a lot of thoughts, but they do not queue."],
  love:[
   "I can only paint you from memory. When you are here I forget to hold the brush.",
   "I kept waking up before the end. Last night I did not, and it was just us, washing a pan.",
   "You are the only thing I have looked at that did not turn into something else."],
  sad:[
   "All of it came out brown today. I used every colour.",
   "I went so far off, in my head, that I missed him leaving."],
  angry:[
   "You painted over it. It was not a wall, it was a Thursday in May!",
   "I am right here! I am very much here, and I am shouting!"]},
 back:[
   "Painted a door on a cliff, and somebody has worn a path to it.",
   "Walked into the frost barefoot after a good idea.",
   "Was found asleep on a moving cart and asked it to go on.",
   "Paints the same window in every town."]},
{id:"surveyor",n:"The Line Goes Here",job:"surveyor",land:null,age:null,sells:null,st:{"wits":2,"hands":1,"heart":-1},
 look:{"hair":[21,0],"hairC":"#5a3424","top":3,"topC":["#c08a2e","#b0762a"],"pantC":["#5a4632","#4a3a52"],"hat":8,"hatC":"#94432c","body":4,"beard":1,"face":3,"brow":2,"nose":0,"extra":["satchel","staff","glasses"]},
 likes:["quiet","work","find"],hates:["mess","walker"],
 says:{
  hi:[
   "Do not move. You are my north.",
   "Your fence is twelve inches into next door. I will let you sit with that.",
   "Good day. You have grown, or I had the pole upside down."],
  talk:[
   "The hill is not where it was. I have written to it.",
   "They built the city square and the mud made it round. I know which one had the better argument.",
   "I once walked in a straight line for a month. I went through two kitchens. Nobody minded.",
   "People fight over a hand's width of nettles. I have seen blood on nettles.",
   "A map is a promise that things will stay put. So, a lie. But a tidy one.",
   "My plumb line hangs crooked by the old stairs. I do not go by the old stairs."],
  love:[
   "I measured from my door to yours. It is too far. I thought you should have the figure.",
   "I have a line for everything, and you walked straight over it with a cake.",
   "I put your house in the middle of the map. There is no reason for that. The edges are all wrong now."],
  sad:[
   "There is a street on my old chart with thirteen names on it. I went. It is a slope.",
   "I drew the safe line. I drew it myself. The water came to there, plus a yard."],
  angry:[
   "You moved a marker. Do you know what holds the world up? MARKERS.",
   "There is a line, and you have crossed it, and I can show you by how much."]},
 back:[
   "Mapped a valley so well that two villages went to war over it.",
   "Has a mistake on an old map that somebody died of.",
   "Owns five pencils, ranked.",
   "Fell in love with a lighthouse keeper from four miles away, through a lens."]},
{id:"saltminer",n:"Salt in the Blood",job:"salt cutter",land:1,age:null,sells:null,st:{"str":2,"hands":1,"charm":-1},
 look:{"hair":[11,4],"hairC":"#b98a4a","top":5,"topC":["#e6d3a8","#dcc79a"],"pantC":["#3f4f3f","#6a4a3a"],"hat":3,"hatC":"#54667f","body":4,"beard":2,"face":4,"brow":3,"nose":3,"extra":["gloves","scarf","bandage","wrinkles"]},
 likes:["salt","salty","water"],hates:["sweet","rain"],
 says:{
  hi:[
   "Got water? Drink it first, then say hello.",
   "You squint like a visitor.",
   "Shake your boots out before you come in. No, further off."],
  talk:[
   "My lips have not been in one piece since I was twenty. You learn to laugh with half.",
   "It keeps meat, and it keeps bodies. We found a fisherman from the old days. He still looked annoyed.",
   "At noon you cannot tell which way is up. Two of us shook hands with the ground.",
   "Sugar is for people who gave up.",
   "When I sweat I am worth about a coin an hour.",
   "My gran could hear it growing at night. A sort of squeak."],
  love:[
   "You brought water all that way, and you did not drink any. I saw the mark on the bottle.",
   "I scratched your name on the flats, big. In this place it will still be there in a hundred years.",
   "My face hurts when I smile. I have been putting something on it for a week. Since you, actually."],
  sad:[
   "You cry out here and it dries before it gets to your chin. Nobody ever knows.",
   "My brother walked out to look at the shine. It was a very clear day."],
  angry:[
   "There. Rubbed in. Feel that? That is what you said to me.",
   "I have dried out bigger fish than you."]},
 back:[
   "Drank sea water for a dare and has liked it since.",
   "Found a whole ship standing upright in the salt and lived in it for a year.",
   "Has never seen a proper puddle without taking off both boots.",
   "Walks out each year to the place where a brother was last seen."]},
{id:"lamplady",n:"Carries a Light for Others",job:"lamplighter",land:2,age:[32,60],sells:null,st:{"heart":2,"spd":1,"luck":-1},
 look:{"me":"she","hair":[4,3],"hairC":"#3b2430","top":3,"topC":["#2f4272","#3a3f78"],"pantC":["#4a3a52","#4a3a34"],"hat":9,"hatC":"#b0762a","body":5,"face":1,"brow":0,"nose":1,"extra":["lantern","cape","gloves"],"cape":"#2f4272"},
 likes:["glow","night","company"],hates:["mudlings","smoke"],
 says:{
  hi:[
   "I saw you a long way off. You hold your lamp too low.",
   "Out late? Walk with me as far as the corner.",
   "There you are. I left one burning in case."],
  talk:[
   "Forty lamps. It takes me until midnight to light them, and by then it is time to go round and put them out.",
   "People are kinder under a light. I have tested it, on both sides of the road.",
   "The dark is not empty. It is only full of things that would rather you did not stare.",
   "I used to be scared of it as a girl. So I got a job in it.",
   "One lamp on the hill is for nobody. That is the one I do first.",
   "If you get lost, stand still and whistle. I am never very far."],
  love:[
   "I have walked a lot of people home. I keep taking the long way with you.",
   "I put a lamp outside your window. You may put it out. You have not put it out.",
   "It was so dark last night that I could not see my hand. I could still find yours."],
  sad:[
   "One went out, and by the time I got there somebody had missed the bridge.",
   "I light everyone in. I go home to a dark house because I have used up the oil."],
  angry:[
   "You blew it out for a joke. There are people walking by that.",
   "I could just not stop at your door tomorrow. Think about the ditch."]},
 back:[
   "Led a line of sixty people through the Orchard on one candle.",
   "Has never told anyone who the lamp on the hill is for.",
   "Broke a leg on the round and finished it on the other one.",
   "Can tell who is coming by the swing of their light."]},
{id:"wrestlecook",n:"Arm Wrestles for Supper",job:"farmhand",land:null,age:null,sells:null,st:{"str":3,"charm":1,"wits":-1},
 look:{"me":"she","hair":[10,7],"hairC":"#c8553a","top":1,"topC":["#a84a2a","#94432c"],"pantC":["#6a4a3a","#3f4a6a"],"hat":0,"body":3,"face":6,"brow":1,"nose":4,"extra":["tattoo","gloves","earring"]},
 likes:["company","meat","bet"],hates:["quiet","book"],
 says:{
  hi:[
   "Elbow on the table. Come on. Say hello with your arm.",
   "You have been carrying things! Let me feel. Oh. No you have not.",
   "Ha! I was hoping it was you and not the pig again."],
  talk:[
   "I lost to a granny on the quay. Never look at the arm. Look at the eyes.",
   "I pulled a cart out of the bog with my teeth. Nobody asked me to. The horse was embarrassed.",
   "Small people should hit first and big people should sit down first. That is all I know about peace.",
   "I ate nine eggs. It was not a bet. I just looked down, and there they were.",
   "I carried the pig back from market because it looked tired.",
   "My laugh broke a cup once. It was a thin cup."],
  love:[
   "I let you win. No I did not. My arm just went. It went all soft.",
   "I have picked up everything on this farm. I would like to pick you up, if you are not doing anything.",
   "You are not loud. I hear you better than anybody."],
  sad:[
   "Dad was stronger than me. Then one spring I lifted him into bed, and he weighed nothing.",
   "I can hold a door against a storm, and I could not do one thing about that cough."],
  angry:[
   "Outside. Leave the plates out of it, the plates have done nothing.",
   "I am going to put you up on that roof, and then I am going for lunch."]},
 back:[
   "Has only ever lost to one person and sends them a ham every year.",
   "Won a farm and gave it back when she saw the children.",
   "Was told girls do not, and did, twice, before breakfast.",
   "Sings lullabies to pigs and hits every note."]},
{id:"fiddler",n:"Tunes to the Wind",job:"fiddler",land:null,age:null,sells:null,st:{"charm":2,"hands":2,"str":-1},
 look:{"hair":[6,4],"hairC":"#a8482a","top":5,"topC":["#23706f","#2f7f7a"],"pantC":["#4a3a34","#5a4632"],"hat":8,"hatC":"#5c5a70","body":4,"beard":1,"face":6,"brow":2,"nose":2,"extra":["scarf","earring","satchel"]},
 likes:["song","company","wind"],hates:["quarrel","rain"],
 says:{
  hi:[
   "You walk in three-four time. It is because of the hole in that boot.",
   "Wait, wait, wait. There. Now talk.",
   "Oh, an audience. Stay exactly as bored as that."],
  talk:[
   "I have three strings. The fourth is in the ground with my teacher.",
   "The gate squeaks an A. I tune to the gate. If they oil it we are all lost.",
   "You can make people cry with two notes, if you leave a big enough hole between them.",
   "I played at a funeral, and somebody danced. It was the widow. It was fine.",
   "A song is a thing you can carry through a border.",
   "I know four hundred tunes, and they are all really about supper."],
  love:[
   "I wrote you a tune. It is short. It has a bit in the middle where I did not know what to say.",
   "My hands play it when I am not looking. The dog knows whose it is.",
   "I played the whole dance for you. Everyone else was welcome to use it."],
  sad:[
   "I put my chin down on it today, and nothing in there wanted to come out.",
   "There is one tune I do not do. If somebody asks for it I say I never learned."],
  angry:[
   "That was the bow. That was the actual bow, and you stirred paint with it.",
   "Keep clapping like that, on the one, and I will break something. It will be you."]},
 back:[
   "Played for four days straight to keep people awake in the cold.",
   "Traded a horse for the fiddle and a coat for the case.",
   "Is hunted by a town over an unkind song about its mayor.",
   "Learned from an old player who only ever said again."]},
{id:"nodder",n:"Agrees With Everybody",job:"go-between",land:null,age:null,sells:null,st:{"charm":2,"heart":1,"wits":-1},
 look:{"hair":[0,2],"hairC":"#5a3424","top":0,"topC":["#4f86b8","#3f78aa"],"pantC":["#3f4a6a","#3f4f3f"],"hat":0,"body":1,"face":1,"brow":3,"nose":0,"extra":["freckles"]},
 likes:["company","sweet","meal"],hates:["quarrel","book"],
 says:{
  hi:[
   "Yes! Whatever it is.",
   "You are quite right. Hello.",
   "I was just saying that. What did you say?"],
  talk:[
   "He says it is hot, she says it is cold. I say, well, there is certainly weather.",
   "I am engaged to help both sides of the same wall. I put stones on all day and take them off at night.",
   "I once agreed to be a goalpost.",
   "My favourite food? What is yours?",
   "I voted for everybody.",
   "I said no in a dream, and I woke up with my heart going."],
  love:[
   "You asked what I wanted, and you waited. Nobody has ever left the gap that long.",
   "I do not agree with you. There. I think you are much better than you say you are.",
   "I like the window open. I like the crusts. I like you. I have been finding all this out."],
  sad:[
   "I have been nodding all day, and I do not think I was in the room.",
   "They both asked whose side I was on. Then neither of them asked me to supper."],
  angry:[
   "No. Oh. Oh, that felt like a sneeze.",
   "I have agreed with you for seven years, and you have been wrong for about six of them."]},
 back:[
   "Has been best man for two people who hate each other, on the same day.",
   "Holds the keys to six houses and has lost none.",
   "Once started a small war by telling each side it was right.",
   "Grew up between two shouting rooms."]},
{id:"bonecollector",n:"Has a Drawer for That",job:"collector",land:null,age:null,sells:null,st:{"wits":3,"charm":-2,"hands":1},
 look:{"hair":[21,5],"hairC":"#2b1f33","top":3,"topC":["#6b6678","#5c5a70"],"pantC":["#5a4632","#4a3a52"],"hat":0,"body":4,"face":0,"brow":0,"nose":3,"extra":["glasses","gloves","satchel","book"]},
 likes:["find","under","quiet"],hates:["children","wind"],
 says:{
  hi:[
   "You have excellent cheekbones. When you are finished with them.",
   "Do not sit there. That is a horse, from the inside.",
   "Ah. Good. I need a second opinion on a jaw."],
  talk:[
   "This bird had teeth. I think about it when people tell me how things have always been.",
   "A person has two hundred and six. I have two hundred and seven of somebody.",
   "Everyone is afraid of the skull. The skull is the only bit that is smiling.",
   "I label everything. This drawer says MISC. I cannot open it, it upsets me.",
   "You can tell from a bone if somebody carried water. They all carried water.",
   "I shook hands with a king last week. Just the hand."],
  love:[
   "I have looked at a great many hearts in jars. None of them did this.",
   "I know what is under the face. I still like the face.",
   "I cleared out a drawer for you. It is my best drawer. It had a whale in it."],
  sad:[
   "This one is small. It had a bracelet. I have not labelled it.",
   "My own hand hurt today, and I could see just which bone, and it did not help at all."],
  angry:[
   "You let the DOG in?",
   "I shall remember this. I will remember it for longer than you will have knees."]},
 back:[
   "Was ill in bed for two years as a child with only a box of shells.",
   "Put a giant lizard together backwards, and people preferred it.",
   "Has already chosen the shelf for their own skull.",
   "Once gave back a whole family, bone by bone, to their great-grandchildren."]},
{id:"quitter",n:"Started Nine Trades",job:"a bit of everything",land:null,age:null,sells:null,st:{"luck":1,"charm":1,"hands":-1},
 look:{"hair":[1,10],"hairC":"#b98a4a","top":1,"topC":["#4f86b8","#3f78aa"],"pantC":["#3f4f3f","#6a4a3a"],"hat":0,"body":0,"face":6,"brow":1,"nose":1,"extra":["toolbelt","bandage","satchel"]},
 likes:["find","wind","company"],hates:["work","clocks"],
 says:{
  hi:[
   "Do you need a chair? It has two legs so far.",
   "I am a potter now. As of this morning. Hello.",
   "You are just in time, I was about to stop."],
  talk:[
   "I was a baker for a week. Do you know when bakers get up? Nobody tells you.",
   "I can play the first half of anything.",
   "I dug half a well. It is a good hole. Someone keeps a goat in it.",
   "I nearly learned to swim. It is the worst thing to nearly learn.",
   "People finish things because they are scared of the next thing. At least, I hope that is it.",
   "I have four left shoes. I made them. I never got on to right ones."],
  love:[
   "I have been here a whole year. I looked at the date and had to sit down.",
   "I did not stop at the good part. I am still here. I want to see what comes after the good part.",
   "I finished it. The box. It has a lid. I made it for you, and it has a LID."],
  sad:[
   "I counted up the halves. They do not make any wholes.",
   "My gran left me her loom with a rug on it, half done. I cannot start it, and I cannot not."],
  angry:[
   "Do not say, as usual. I heard you starting to say it.",
   "I am going! I mean it! I will go right to the end this time!"]},
 back:[
   "Was very nearly a doctor and can treat the top half of a person.",
   "Has begun eleven letters to the same father.",
   "Owns the only half of a boat on the hill.",
   "Is good at one thing, and has not noticed which."]},
{id:"avenger",n:"Looking for One Man",job:"tracker",land:null,age:[38,55],sells:null,st:{"spd":2,"str":1,"wits":1,"heart":-2},
 look:{"hair":[4,10],"hairC":"#2b1f33","top":6,"topC":["#352f42","#2f3448"],"pantC":["#4a3a52","#4a3a34"],"hat":7,"hatC":"#8a5a34","body":4,"face":4,"brow":2,"nose":4,"extra":["scar","bandolier","gloves","scarf"]},
 likes:["quiet","night","meat"],hates:["company","song"],
 says:{
  hi:[
   "I am looking for a man with a silver tooth. You can put the soup down.",
   "You are not him. Sit.",
   "Show me your teeth. Thank you."],
  talk:[
   "Nineteen years. I know his boots, his cough, and what he pays for eggs.",
   "I found his brother first. We played cards. Nice man. He hates him too.",
   "I had a farm. I say it like that so I do not have to say the rest.",
   "You can live on being angry. It keeps like salt beef. It tastes like it as well.",
   "I got to a town a day behind him. I have been a day behind him for a long time.",
   "What will I do after? Nobody asks me that twice."],
  love:[
   "Today I went a whole hour without him in my head. You were talking about beans.",
   "I took the picture of him out of my hat. There is room in there now for another one.",
   "I sat with my back to the door tonight. I have not done that for nineteen years."],
  sad:[
   "I found a grave with his name on it. Somebody had put flowers there. I did not know what to do with my hands.",
   "I cannot remember their voices. I remember his."],
  angry:[
   "Move. I have been polite to worse people than you, just before.",
   "I have one name in my book. There is a lot of blank page."]},
 back:[
   "Caught up with the man once, and he was old, and feeding a bird.",
   "Had a farm with a blue door.",
   "Pays for every meal and never sits in the light.",
   "Was a dance teacher before."]},
{id:"heir",n:"Would Have Been King",job:"ruler of a shed",land:4,age:null,sells:null,st:{"charm":1,"str":-2,"wits":1,"luck":1},
 look:{"me":"he","hair":[21,6],"hairC":"#e0a040","top":3,"topC":["#8a2f48","#7a2a3a"],"pantC":["#6a4a3a","#3f4a6a"],"hat":0,"body":1,"beard":1,"face":2,"brow":3,"nose":2,"extra":["cape","necklace"],"cape":"#6a3f8f"},
 likes:["honey","story","company"],hates:["work","clay"],
 says:{
  hi:[
   "You may approach. Watch the hen.",
   "No need to kneel. Nobody ever does, but there is no need.",
   "Ah, one of my people. How are the crops? Have we got crops?"],
  talk:[
   "Great-great-grandfather owned everything from here to the sea. Now I have the shed. It is a good shed.",
   "The crown is under forty feet of mud, and I will be honest, it never suited us.",
   "I passed a law against wind. We are having some trouble with it.",
   "I had to be taught how to open a door. I was nineteen. It is just a handle!",
   "I made the hen a duchess. She has let it go to her head.",
   "I dug a potato myself yesterday. I am having it framed."],
  love:[
   "I would give you half the kingdom. That is the side with the window.",
   "I was brought up to marry a border. I would much rather it was you.",
   "You laughed at the crown and not at me. I noticed the difference."],
  sad:[
   "I found their portrait in a skip. My whole family, face down, with a shelf on top.",
   "I practise the speech sometimes. My people. And then I look at the hen."],
  angry:[
   "Guards! Oh, never mind, I will do it myself. GO AWAY.",
   "My grandfather would have had you sent to an island. I do not have an island. Use the ditch."]},
 back:[
   "Was woken at six years old by servants leaving with the spoons.",
   "Has a birthmark that somebody used to check every year.",
   "Signed away a mountain for a sandwich.",
   "Is actually good at milking and keeps it secret."]},
{id:"weathernag",n:"It Will Rain",job:"farmer",land:null,age:null,sells:null,st:{"wits":1,"hands":1,"luck":-1,"charm":-1},
 look:{"hair":[0,20],"hairC":"#9a94a8","top":3,"topC":["#c08a2e","#b0762a"],"pantC":["#4a3a34","#5a4632"],"hat":7,"hatC":"#3a3f78","body":2,"beard":3,"face":5,"brow":0,"nose":0,"extra":["scarf","wrinkles","staff"]},
 likes:["water","rain","root"],hates:["dry","liars"],
 says:{
  hi:[
   "You left your washing out. That is your business.",
   "See that cloud? No? You will.",
   "It is nice out. I do not like it."],
  talk:[
   "We had a good summer once. You should have seen what it cost us.",
   "My left knee is rain, my right knee is snow, my neck is visitors.",
   "They ask me how the beans are. The beans are fine. That is what they want me to think.",
   "If it goes well, say nothing. If it goes badly, say, there we are.",
   "I plant three rows. One for us, one for the birds, one for whatever is coming.",
   "Red sky at night, something is on fire."],
  love:[
   "It is going to be a hard winter. I have stacked enough wood for two. I did it before I asked.",
   "I look at the sky first thing every day. Then I started looking at your chimney first.",
   "I have nothing bad to say about you. I lay awake over it."],
  sad:[
   "I said it would come. I was right. I would have given the farm to be wrong.",
   "The well has a sound when it is low. I heard it this morning, and I put the lid back on quietly."],
  angry:[
   "I told you. I TOLD you. I stood right here in my good hat and I told you.",
   "There is a storm coming and it has got your name and my voice."]},
 back:[
   "Called the third mud to the hour, and nobody moved.",
   "Has been hit by lightning and thought it was about time.",
   "Keeps a diary of thirteen thousand skies.",
   "Laughed once, in a barn, in a thunderstorm."]},
{id:"matchmaker",n:"Has Somebody in Mind",job:"matchmaker",land:null,age:null,sells:null,st:{"charm":3,"wits":1,"spd":-1},
 look:{"hair":[6,5],"hairC":"#d9709a","top":4,"topC":["#c9557a","#b84a6e"],"pantC":["#3f4a6a","#3f4f3f"],"hat":4,"hatC":"#2f7f7a","body":1,"face":6,"brow":1,"nose":3,"extra":["necklace","scarf","glasses"]},
 likes:["company","twin","sweet"],hates:["quiet","night"],
 says:{
  hi:[
   "Turn to the side. Lovely. Do you like tall?",
   "Sit there. No, there. Next to the empty chair. It will not be empty.",
   "Tell me everything, and leave out the boring people."],
  talk:[
   "I have done thirty-one weddings. Two of them were a mistake, and one of those was the happiest.",
   "Never match two people who are both good at being right.",
   "Look at how a person treats a slow donkey. Marry that.",
   "I put two of them in a cellar in a storm. I may have been the storm.",
   "They say they want funny. They want somebody who puts the lid back on.",
   "The hard part is getting them to look up from their boots."],
  love:[
   "I have looked over everyone for miles, for everyone else. I kept skipping you. I kept saying, no, not for her, not for him. It took me ages to see why.",
   "I know all the tricks. I am sitting here with you, and I cannot think of one.",
   "I put my own chair next to the empty one."],
  sad:[
   "I matched my best friend to the man who took her four hundred miles away. They are very happy.",
   "I danced at every one of them. I always danced with somebody's uncle."],
  angry:[
   "You told him her nickname. A year of work! A YEAR!",
   "I know who would suit you. I am going to keep it to myself."]},
 back:[
   "Matched a pair of enemies so well that nobody has seen them since.",
   "Has a proposal in a drawer that was never answered.",
   "Was left standing in a good dress, once.",
   "Keeps a book of everyone's worst habit, for matching."]},
{id:"hermit",n:"Go Away, Mind the Step",job:"hermit",land:3,age:[50,72],sells:null,st:{"wits":2,"str":1,"charm":-3},
 look:{"hair":[22,3],"hairC":"#9a94a8","top":14,"topC":["#5a6f35","#4c6440"],"pantC":["#5a4632","#4a3a52"],"hat":0,"body":4,"beard":6,"face":4,"brow":2,"nose":1,"extra":["wrinkles","staff","robe"]},
 likes:["quiet","fish","book"],hates:["company","song"],
 says:{
  hi:[
   "No.",
   "Go away. Not that way, there is a hole. That way.",
   "What do you want? Is it soup? It is always soup."],
  talk:[
   "I came up here to be alone. That was forty visitors ago.",
   "People ask me the meaning of life. It is to be left alone long enough to finish a sentence.",
   "I like snow. It shuts everybody's mouth.",
   "I have one chair. That was meant to be a hint.",
   "I talk to myself because I am the only one who lets me finish.",
   "There is a fish under that ice that I have been after for six years. I would miss him."],
  love:[
   "There are two chairs. Do not look at me. It followed me home.",
   "You can stay. You do not even have to be quiet. A bit quiet.",
   "I heard you coming up the path, and I got the good cup out, and I was furious."],
  sad:[
   "It has snowed on the path for a month, and there are no marks in it. Good. I said it out loud. Good.",
   "I had things to say to somebody down there. I was going to go when I had got them right."],
  angry:[
   "OUT. And shut the... yes. Thank you. OUT.",
   "I left a whole city to get away from that tone."]},
 back:[
   "Was the most popular person in a big town and walked out during a party.",
   "Has a trail of small marked stones so that lost people find the hut.",
   "Has read one book two hundred times and disagrees with it.",
   "Answers a letter once a year, always the same letter."]},
{id:"spoiled",n:"Has Never Carried a Bucket",job:"guest",land:4,age:null,sells:null,st:{"charm":2,"str":-2,"hands":-2,"luck":2},
 look:{"hair":[6,3],"hairC":"#e0a040","top":4,"topC":["#dda032","#cf9128"],"pantC":["#3f4f3f","#6a4a3a"],"hat":0,"body":0,"face":2,"brow":3,"nose":4,"extra":["necklace","earring","gloves"]},
 likes:["honey","find","sweet"],hates:["clay","work","root"],
 says:{
  hi:[
   "Oh, good, you can reach that for me.",
   "Is there a different sort of chair?",
   "Hello. Do not shake my hand, it has done nothing to deserve it."],
  talk:[
   "What is it called when the floor is just ground?",
   "I swept. I got it all into the middle. Then what?",
   "We had a man who only did candles. I never asked him his name. I think about that now, mostly at night.",
   "I boiled an egg! It took me four eggs.",
   "I have a blister. I have been showing everyone. It is my first.",
   "I thought milk just came in the morning."],
  love:[
   "I carried it all the way here. It is only half full, because I am bad at it. But I carried it.",
   "Nobody ever told me no before you. I went home and thought about it. I liked it.",
   "You do not do things for me. You show me how. That is why it is you."],
  sad:[
   "I cannot do one single useful thing. I lay there and tried to think of one.",
   "I wrote to the house. I expect the mud read it."],
  angry:[
   "Do you know who I am? No? Then tell me, because I am having some trouble with it!",
   "I will not. I will not, I will not, and I am holding my breath."]},
 back:[
   "Ran out of a burning mansion with one slipper and a cake fork.",
   "Was once lost for a whole day inside the family house.",
   "Taught a whole village to waltz in return for potatoes.",
   "Has secretly been practising with a bucket at night."]},
{id:"forger",n:"Good at Other People's Handwriting",job:"copyist",land:null,age:null,sells:null,st:{"hands":3,"wits":2,"heart":-1},
 look:{"hair":[20,10],"hairC":"#3b2430","top":5,"topC":["#6b6678","#5c5a70"],"pantC":["#4a3a52","#4a3a34"],"hat":8,"hatC":"#c9602c","body":0,"beard":1,"face":3,"brow":0,"nose":2,"extra":["glasses","gloves","satchel","pipe"]},
 likes:["book","quiet","find"],hates:["rules","judge"],
 says:{
  hi:[
   "Real or good? I can do either.",
   "You did not see that. It is drying.",
   "Ah. Sign here, would you? No reason. Lovely loops."],
  talk:[
   "The painting in the church is mine. The one before it was mine too.",
   "A real one always has a mistake. That is how you can tell mine, they have a better mistake.",
   "I wrote a dead man's letter to his wife. He was not going to. It was a very good letter.",
   "I have six birth papers. I like the one where I am from an island.",
   "An old thing is a new thing that has had tea on it.",
   "I tried to write as myself the other day. It came out all in capitals."],
  love:[
   "That was my own hand, that note. I have not shown it to anyone in years. The Ys are a bit wild.",
   "I could make another one of anything. I sat and looked at you all evening, and I would not know where to start.",
   "I want to give you my right name. You had better sit down, it is not a good one."],
  sad:[
   "She thanked him for the letter. She thanked him at the grave. I was holding her hat.",
   "I am looking at my own picture and I cannot swear to it."],
  angry:[
   "Fake? FAKE? It is a great deal better than that!",
   "I could have you owing a goat to nine different people by Friday."]},
 back:[
   "Forged a passage on the ships for somebody else's child and stayed behind.",
   "Painted a saint with the face of a landlady.",
   "Has a copy of everything and the original of nothing.",
   "Wrote the most famous speech of the old city, for somebody who got a statue."]},
{id:"hothead",n:"Zero to Shouting",job:"blacksmith",land:null,age:null,sells:["tool","furniture"],st:{"str":2,"spd":1,"wits":-1},
 look:{"hair":[8,12],"hairC":"#c8553a","top":0,"topC":["#c23f38","#b5353f"],"pantC":["#6a4a3a","#3f4a6a"],"hat":0,"body":2,"beard":2,"face":4,"brow":1,"nose":0,"extra":["freckles","bandage","toolbelt"]},
 likes:["ember","fire","meat"],hates:["waiting","cold"],
 says:{
  hi:[
   "WHAT? Oh. Hello. I thought you were the bucket.",
   "I am calm. I am CALM. Come in.",
   "You. You are all right. It is everybody else."],
  talk:[
   "The bucket fell over. I kicked it. So then the door got involved.",
   "I hit iron all day so I do not have to hit Harold.",
   "My mother says I was born arguing with the midwife. I had a point.",
   "I go from fine to roof in about a breath. I come down just as fast. Then I have to go round saying sorry with a cake.",
   "I bake a lot of cakes.",
   "Water, hammer, fire. If only people were that easy to shape."],
  love:[
   "I saw you and I went all red. That is not the usual red.",
   "I shouted your name at the wall, in there. Not angry. Just to hear how it is when it is loud.",
   "With you, I get as far as breathing in. Then it goes away."],
  sad:[
   "I made her jump. She was reaching past me for a cup and she jumped.",
   "It is very quiet when the fire is out. You can hear what you said."],
  angry:[
   "AND ANOTHER THING! There is no other thing! That was the whole thing!",
   "Take it back or I will bend something, and I will not look at what it is first!"]},
 back:[
   "Threw an anvil once. It went further than anyone will believe.",
   "Bakes an apology cake about twice a week and has got very good at it.",
   "Pulled three people from a fire while calling all of them idiots.",
   "Had a father who never shouted, and that was worse."]},
{id:"tidy",n:"Straightens Your Collar",job:"housekeeper",land:null,age:null,sells:null,st:{"hands":2,"wits":1,"heart":1,"luck":-2},
 look:{"hair":[21,5],"hairC":"#5a3424","top":0,"topC":["#e6d3a8","#dcc79a"],"pantC":["#4a3a34","#5a4632"],"hat":0,"body":0,"face":3,"brow":2,"nose":3,"extra":["apron","gloves","glasses"]},
 likes:["work","book","waxy"],hates:["mess","clay"],
 says:{
  hi:[
   "Shoes. Thank you. And the other shoes.",
   "Do come in. Not on that bit.",
   "You have something... there. No. There. May I?"],
  talk:[
   "Thirteen years of mud, and I never once had it on the ceiling.",
   "Everything has a place. If it has no place, I lie awake with it.",
   "I dust the rocks at the front. Somebody will thank me. Or they will not, and it will still be clean.",
   "The forks go by size. I am not a monster, the spoons go by how much I like them.",
   "I moved a cup back to where it was, in someone else's house, through a window.",
   "Chaos is only a lot of small jobs that nobody has been introduced to."],
  love:[
   "You left your boots in the middle of the floor. They have been there since Monday. I walk round them.",
   "I have moved everything along the shelf by one. There is a gap. It is about your size.",
   "Your hair is all over the place, and I have not touched it. I want you to know how strong I am."],
  sad:[
   "I have cleaned the room three times. It still looks like somebody left.",
   "I found his glove behind the stove. I did not know where to put it. I put it back."],
  angry:[
   "You put it BACK, and you put it back WRONG.",
   "Do not. Touch. The jars."]},
 back:[
   "Found a buried ballroom and swept it, alone, for a month.",
   "Grew up in one room with eight people and no lid on anything.",
   "Has a secret drawer that is an absolute disgrace.",
   "Once ironed a flag in the middle of a battle."]},
{id:"swimmer",n:"Would Rather Be in the Pond",job:"pond diver",land:1,age:null,sells:null,st:{"spd":2,"str":1,"wits":-1},
 look:{"hair":[21,11],"hairC":"#3f8f8a","top":5,"topC":["#2f4272","#3a3f78"],"pantC":["#3f4a6a","#3f4f3f"],"hat":0,"body":5,"face":0,"brow":3,"nose":1,"extra":["necklace","tattoo"]},
 likes:["water","fish","rain"],hates:["dry","smoke"],
 says:{
  hi:[
   "In a minute. I am drying.",
   "Put your feet in. We can talk when your feet are in.",
   "You look hot. You look like a person with all their clothes on."],
  talk:[
   "I can hold it for four minutes. At three, everything gets friendly.",
   "There is a bicycle at the bottom. Somebody has parked it.",
   "They said the sea was too big to be used up.",
   "The big carp is called Mother. Everyone is a bit scared of her, me too.",
   "I do not like floors.",
   "It rained last spring, and I just lay down in the road."],
  love:[
   "Under the water I can hear my own heart. It has got very busy lately.",
   "I found a pearl. It is wonky. I kept it in my cheek all the way back so I would not lose it. Here.",
   "I taught you to float. You let go of the edge and held on to me. I have not really been on land since."],
  sad:[
   "I went down for him and I got his sleeve.",
   "I dreamed the tide was coming in, and I woke up and the bed was only a bed."],
  angry:[
   "You let the pond go low. She was on her SIDE, in the mud, looking at me!",
   "I will not come up. I can be down here being angry for four whole minutes."]},
 back:[
   "Learned to swim in a flooded cinema.",
   "Was born in the last week the sea was there.",
   "Pulls one thing up from the pond every day and has a very odd garden.",
   "Swam under the ice from one hole to the next for a bet and saw something."]},
{id:"kitemad",n:"Up There Would Be Nice",job:"kite maker",land:null,age:null,sells:null,st:{"spd":2,"luck":1,"wits":1,"str":-2},
 look:{"hair":[8,22],"hairC":"#b98a4a","top":2,"topC":["#d5702a","#c9602c"],"pantC":["#5a4632","#4a3a52"],"hat":5,"hatC":"#b84a6e","body":0,"face":6,"brow":0,"nose":4,"extra":["goggles","scarf","bandage","freckles"]},
 likes:["float","wind","sky"],hates:["under","rules"],
 says:{
  hi:[
   "Is it windy where you were? What sort of windy?",
   "Look up! No, too late. It was good, though.",
   "I have only broken the small arm. Hello!"],
  talk:[
   "I got nine feet up. For a moment there was nothing on me at all. Then there was a shed.",
   "The last kite pulled me across two fields. I should have let go. I would not have, but I should have.",
   "A chicken has wings and does not try. It makes me so angry.",
   "The trick to falling is to look as if you had an appointment.",
   "I sewed forty feathers on a coat. I looked like an accident.",
   "If they have ships that can sit up there, then there is a way to sit up there."],
  love:[
   "I took you up on the ridge because it is the best thing I have, and I forgot to look at the view.",
   "I always want to be up there. This week I noticed I was looking down, to see where you were.",
   "It is the same as the moment before I jump. Just that. Every time you knock."],
  sad:[
   "The string broke. I watched it until it was a dot, and then I watched where the dot had been.",
   "They would not take me. Too many broken bones, they said. For a ship."],
  angry:[
   "You cut it down! It was not in anybody's way, it was in the SKY!",
   "You are a very ground sort of person."]},
 back:[
   "Jumped off the church in a coat made from a tent, and was fine for most of it.",
   "Has a letter from the ships that says no.",
   "Taught a crow to tow string.",
   "Broke the same ankle in four different lands."]},
{id:"widower",n:"Still Lays Two Plates",job:"carpenter",land:null,age:[52,70],sells:null,st:{"hands":2,"heart":2,"spd":-1},
 look:{"hair":[20,0],"hairC":"#9a94a8","top":2,"topC":["#7a4a30","#8a5a34"],"pantC":["#3f4f3f","#6a4a3a"],"hat":0,"body":1,"beard":3,"face":5,"brow":1,"nose":2,"extra":["wrinkles","pipe","glasses"]},
 likes:["meal","quiet","wood"],hates:["song","company"],
 says:{
  hi:[
   "Oh. I had the kettle on for two anyway.",
   "Come in. Do not take that chair. Any of the others.",
   "I was just talking. Not to you. But hello."],
  talk:[
   "We argued about that shelf for thirty years. I was right. I would put it anywhere now.",
   "I make a table, and I think, she would say the legs are fat. So I take a bit off.",
   "She sang when she cooked. Very badly. The birds used to leave.",
   "I still sleep on the cold side.",
   "You do not get over it. You get so you can carry it and a bag of flour at the same time.",
   "I burned the porridge the way she used to. It took me four tries."],
  love:[
   "I did not think there was a second one of these. I thought you got one, and that was fair.",
   "I took the plate off the table. I washed it, and I put it on the shelf. Then I got it down again, for you.",
   "I am slow at this. I was slow the first time. She said it was worth the wait. She was being kind."],
  sad:[
   "It is the day. I am all right. I am going to sand something until it is thin.",
   "I could not hear her voice this morning. I went round every room."],
  angry:[
   "I would like you to put that cup down. It is not for using.",
   "I had thirty years of being told I am stubborn by an expert. You are nothing."]},
 back:[
   "Built a bed for two, then a coffin for one, from the same oak.",
   "Has a scarf that nobody is allowed to wash.",
   "Walked to the edge of the ice to scatter ashes and carried half of them back.",
   "Whittles the same small bird over and over."]},
{id:"conspirator",n:"Knows What They Are Hiding",job:"digger of facts",land:4,age:null,sells:null,st:{"wits":2,"spd":1,"charm":-2},
 look:{"hair":[1,20],"hairC":"#3b2430","top":14,"topC":["#5a6f35","#4c6440"],"pantC":["#4a3a52","#4a3a34"],"hat":2,"hatC":"#94432c","body":4,"beard":2,"face":5,"brow":2,"nose":0,"extra":["glasses","satchel","book","bandage"]},
 likes:["find","under","clock"],hates:["liars","walls","sky"],
 says:{
  hi:[
   "Were you followed? Good. By how many?",
   "Lower your voice. Lower. Now I cannot hear you. A bit up.",
   "You have come about the doors."],
  talk:[
   "The doors on the old buildings are twelve feet high. Twelve. Who were they for?",
   "They found the same spoon in five lands. The same SPOON.",
   "Every photograph of the old city has no people in it. Go and look. Then come back and have some tea.",
   "They say 1901, and then they change the subject.",
   "I had a wall with string on it. Then I ran out of wall, and then of string, and now I live in it.",
   "I am not saying it was giants. I am saying, measure the stairs."],
  love:[
   "I looked into you. I looked for weeks. You are just nice. It is the strangest thing I have ever dug up.",
   "I have told you where the second notebook is. I have not told ME where the second notebook is.",
   "Whatever they are up to, I would like us to be in the same cellar for it."],
  sad:[
   "I found it. The big one. I went to tell somebody, and I could not think who.",
   "Say I am wrong. Then what did I do with all those years?"],
  angry:[
   "That is just what one of them would say!",
   "I see. How much did they pay you? Was it soup?"]},
 back:[
   "Was right about one thing, and it was the worst one.",
   "Lost a good job in a records office after asking about a cellar.",
   "Has been watched through a hole in the fence for years by a goat.",
   "Can prove the church is upside down."]},
{id:"mute",n:"Says It With a Nod",job:"carver",land:null,age:null,sells:null,st:{"hands":3,"heart":2,"charm":1,"str":-1},
 look:{"hair":[2,4],"hairC":"#2b1f33","top":7,"topC":["#23706f","#2f7f7a"],"pantC":["#6a4a3a","#3f4a6a"],"hat":0,"body":0,"face":1,"brow":3,"nose":3,"extra":["necklace","satchel","scarf"]},
 likes:["quiet","wood","twin"],hates:["smoke","quarrel"],
 says:{
  hi:[
   "(A nod. Then a second one, for luck.)",
   "(Two taps on the bench. It means sit.)",
   "(Holds up a small wooden you. The nose is very accurate.)"],
  talk:[
   "(Points at the sky, then at the washing, then runs.)",
   "(Draws a mudling in the dust and gives it a hat.)",
   "(Shows you a carved fox, a carved church and a carved sandwich.)",
   "(Makes the shape of a very big fish. Looks at it. Makes it smaller.)",
   "(Writes on a slate: I CAN TALK. I JUST LIKE THIS BETTER.)",
   "(Listens to the whole of your story with both eyebrows.)"],
  love:[
   "(Takes your hand and puts a small carved bird in it. It has your initials on the bottom.)",
   "(Writes on the slate, rubs it out, writes it again. It says STAY.)",
   "(Says your name. Out loud. It is a bit rusty, and very good.)"],
  sad:[
   "(Turns the slate face down on the table.)",
   "(Has been carving the same small boat all day. It is nearly gone.)"],
  angry:[
   "(Snaps the chalk. Then holds up both halves so that you can see.)",
   "(Writes NO. Underlines it. Goes through the slate.)"]},
 back:[
   "Stopped talking at eight, by choice, after saying something that came true.",
   "Has carved every person in the village and hidden one that is not flattering.",
   "Speaks in full sentences while asleep.",
   "Won an argument with a judge using only a turnip."]},
{id:"bigeater",n:"Second Breakfast Third",job:"taster",land:null,age:null,sells:null,st:{"str":2,"heart":1,"spd":-2},
 look:{"hair":[6,11],"hairC":"#5a3424","top":2,"topC":["#dda032","#cf9128"],"pantC":["#4a3a34","#5a4632"],"hat":0,"body":3,"beard":3,"face":6,"brow":0,"nose":1,"extra":["freckles","scarf"]},
 likes:["meal","berry","fish"],hates:["cold","waiting"],
 says:{
  hi:[
   "Do you smell that? That is nine houses away. That is goose.",
   "You came! Did a pie come with you?",
   "I have eaten. That was ages ago, though. That was before you knocked."],
  talk:[
   "I grade bread. That is not a job, they tell me. I still have a list.",
   "I know every fruit bush within five miles, and they know me, and they are nervous.",
   "I ate a candle by mistake. Pear. It was not bad.",
   "In the hungry year I dreamed about one boiled potato. Every night. I knew that potato.",
   "There is a stew in the Terraces that has been going since before I was born. You just put in a bit and take out a bit.",
   "Thin people always say they forgot to eat. How? How do you forget?"],
  love:[
   "I saved you the last one. Nobody in my family has ever said those words.",
   "I was so happy yesterday that I left the crusts. I found them on the plate. I just stared at them.",
   "You are better than bread. I am going to need you to understand how much I mean that."],
  sad:[
   "I am not hungry. Yes, I know. I heard it too.",
   "My brother gave me his half, in the bad winter. He said he was full."],
  angry:[
   "You threw it OUT? It was only green on one SIDE!",
   "I will forgive you after lunch. It will be a cold lunch, and I will look at you through it."]},
 back:[
   "Ate a whole wedding cake and then married the baker's cousin to make up for it.",
   "Lived through the hungry year and has a loaf hidden in every room.",
   "Can name the cook from one spoonful.",
   "Was the thinnest child in the Salt Quay."]},
{id:"sharpeye",n:"Shoots Straight, Talks Crooked",job:"archer",land:3,age:null,sells:null,st:{"hands":3,"spd":1,"heart":-1},
 look:{"me":"she","hair":[7,0],"hairC":"#a8482a","top":5,"topC":["#5a6f35","#4c6440"],"pantC":["#3f4a6a","#3f4f3f"],"hat":7,"hatC":"#dcc79a","body":4,"face":4,"brow":1,"nose":4,"extra":["eyepatch","bow","bandolier"]},
 likes:["meat","wind","night"],hates:["liars","rain"],
 says:{
  hi:[
   "I had you at the bridge. And at the wall. And at the gate, twice.",
   "Stand by the barrel. A bit left. No reason.",
   "Hello. You have a leaf on your hat. Had."],
  talk:[
   "One eye is plenty. The other one was only ever agreeing.",
   "I lost it to a cork. New Year. I tell people it was a bear.",
   "Breathe out, and there is a small still place at the bottom. I would live there if I could.",
   "A man told me it was luck. I put the next one through his sandwich.",
   "I never point it at anything I would not say sorry to.",
   "The wind today is a liar with nice manners."],
  love:[
   "I missed. I have not missed since I was nine. You had just said something.",
   "I sleep on my good ear, so I do not hear things. With you here I sleep on the other one.",
   "Come and stand behind me and look along it. No, there is nothing out there. I just wanted you to stand there."],
  sad:[
   "It was getting dark, and it moved like a deer.",
   "My brother taught me. I hit what he aimed at. He never minded, he used to whistle."],
  angry:[
   "Ten steps. Start walking. I will tell you when you have been forgiven.",
   "See that nail? Now see the nail next to your ear."]},
 back:[
   "Shot the bell of the Clock City from the far hill, and it rang once.",
   "Pretends the good eye is the bad one when playing cards.",
   "Has never told a certain family what happened in the dusk.",
   "Cut a rope at two hundred steps and saved a man who still owes for the rope."]},
{id:"cartoonist",n:"Draws You Before You Sit",job:"sketcher",land:null,age:null,sells:null,st:{"hands":2,"wits":2,"heart":-1},
 look:{"hair":[1,6],"hairC":"#3b2430","top":0,"topC":["#23706f","#2f7f7a"],"pantC":["#5a4632","#4a3a52"],"hat":8,"hatC":"#5c5a70","body":0,"beard":1,"face":6,"brow":2,"nose":2,"extra":["satchel","book","glasses","freckles"]},
 likes:["company","story","find"],hates:["rain","rules"],
 says:{
  hi:[
   "Do not move. You moved. I have given you a third arm.",
   "Ooh, new hat. That is going in.",
   "Come in. Do not look at the wall. You looked at the wall."],
  talk:[
   "Everyone says, that is just like her, and that is nothing like me.",
   "I draw the ears first. People forget to lie with their ears.",
   "I drew the judge as a heron. Now I have to be out of town on Mondays.",
   "Do you know how hard it is to draw a hand? Look at it. It is a bunch of parsnips.",
   "Charcoal is free. You only need a fire and something to regret.",
   "I did a mudling from life. It kept trying to eat the picture. I have had worse critics."],
  love:[
   "I have got nine books full of noses, and one that is all you. I did not plan it. I found out on page forty.",
   "I can do anyone in six lines. I have been at yours since the spring.",
   "This is the only one I have not made funny."],
  sad:[
   "I tried to draw her from memory, and I had the ears wrong.",
   "They laughed at it, and then I saw he was in the room, and he was laughing as well, a bit too late."],
  angry:[
   "Right. Chins. You are getting ALL the chins.",
   "You tore it. That is fine. I have it in here as well, and it is getting worse."]},
 back:[
   "Drew a map of a prison so well that the prisoners used it.",
   "Got a mayor thrown out with one picture of a pudding.",
   "Has a drawing of everybody on the last ship, from the dock.",
   "Is not in any of the pictures and has not mentioned it."]},
{id:"packrat",n:"There Is a Path Through It",job:"keeper of things",land:null,age:null,sells:["tool","furniture","clay"],st:{"luck":2,"heart":1,"spd":-2},
 look:{"hair":[22,2],"hairC":"#9a94a8","top":2,"topC":["#c08a2e","#b0762a"],"pantC":["#3f4f3f","#6a4a3a"],"hat":2,"hatC":"#2f3448","body":1,"face":5,"brow":3,"nose":0,"extra":["glasses","scarf","shawl","backpack"]},
 likes:["find","tool","furniture"],hates:["wind","mess"],
 says:{
  hi:[
   "Breathe in, turn sideways, and mind the bath.",
   "You are standing where the piano was. Where is the piano?",
   "Oh, did you bring something? You can leave it anywhere. Well, not anywhere."],
  talk:[
   "That is a good jar. That is also a good jar.",
   "I do not keep rubbish. I keep things that people have been rude about.",
   "Somewhere in here is a cat. We leave a dish out.",
   "One day somebody will need forty left gloves.",
   "I found my own bed on Sunday. I had missed it.",
   "Everybody threw it all out, and then the mud came, and who had a spare bucket? Who did?"],
  love:[
   "I cleared a chair. That is the first time since the roof. Please sit on it, so I know why I did.",
   "I gave you the blue jar. I looked for it all day after. I was glad every time.",
   "I know just where you are, in all of this. I could find you with the lamp out."],
  sad:[
   "The coat fell down off the pile, and for a second it was standing up by itself.",
   "I tried to throw one thing out. A bent spoon. I went back for it in the dark."],
  angry:[
   "You TIDIED?",
   "Put it down. It is NOT just string."]},
 back:[
   "Lost everything in one night at the age of seven.",
   "Has the only piano in the land and cannot reach it.",
   "Can find any object within a day, given a rope and a lamp.",
   "Has a box marked NOT YET, taped shut."]},
{id:"spy",n:"Still Undercover",job:"nobody special",land:4,age:null,sells:null,st:{"wits":2,"spd":1,"charm":1,"heart":-2},
 look:{"hair":[21,0],"hairC":"#3b2430","top":3,"topC":["#6b6678","#5c5a70"],"pantC":["#4a3a52","#4a3a34"],"hat":7,"hatC":"#cf9128","body":0,"face":3,"brow":0,"nose":3,"extra":["glasses","scarf","gloves"]},
 likes:["fish","night","quiet"],hates:["company","song"],
 says:{
  hi:[
   "The geese fly low in winter. Well? You are meant to say something about a hat.",
   "I am a simple farmer. This is my cow. It is a table, I know, keep walking.",
   "You noticed me. Everybody else today walked straight past."],
  talk:[
   "I was told to wait for a signal. That was before the clocks stopped.",
   "My mission is to blend in. I have won the marrow prize three years running.",
   "I have written five hundred reports on this village. It is mostly soup.",
   "I know your boot size, your middle name and what you hum. It is only habit.",
   "I do not know which side I was on. I would have to look it up, and I ate it.",
   "There is another one here. I am nearly sure it is the vicar's dog."],
  love:[
   "I left you out of the report. That is the most serious thing I have ever done.",
   "Everything about me is made up, and I looked for the real part, and it was the part that waits for you.",
   "I will tell you my real name. Lean in. No, closer. Now I have forgotten what I was going to say."],
  sad:[
   "The signal was a red lamp in the mill. I saw one last night. It was only a red lamp.",
   "They gave me a wife and two sons on paper. I miss them, and there never was a them."],
  angry:[
   "I know sixteen ways to do this quietly, and I am going to do it loudly.",
   "You read my notes. Then you know what I think of your hat."]},
 back:[
   "Has a second identity who is better liked.",
   "Was meant to steal a plan and fell in love with the draughtsman's garden.",
   "Still changes the lock every ninth day.",
   "Has been forgotten by an office that no longer exists."]},
{id:"potter",n:"Smashes the Good Ones",job:"potter",land:null,age:null,sells:null,st:{"hands":3,"wits":1,"luck":-1},
 look:{"hair":[5,13],"hairC":"#5a3424","top":11,"topC":["#b0603f","#9f5a42"],"pantC":["#6a4a3a","#3f4a6a"],"hat":3,"hatC":"#9f5a42","body":1,"face":4,"brow":1,"nose":1,"extra":["apron","bandage"]},
 likes:["clay","fire","rain"],hates:["gold","company"],
 says:{
  hi:[
   "Do not say you like it. I will have to look at it again.",
   "Mind the bits. That was last week.",
   "You may hold the ugly one. The ugly one is staying."],
  talk:[
   "There are about four good pots in anybody. I have made three, and I dropped one.",
   "Clay remembers. If you were cross on Monday, it cracks on Friday.",
   "They dug up a bowl from two thousand years ago with a thumbprint in it. I put my thumb in it. It fitted.",
   "Straight is easy. Try making it lean on purpose.",
   "People want it to match. Match what? You do not match.",
   "I threw nineteen today. Then I threw nineteen."],
  love:[
   "I made you a cup, and I did not smash it, and I have had a terrible night.",
   "It leans to the left. So do you when you listen. I did not know I had seen that.",
   "My hands are always cold and wet, and you took one anyway, in front of people."],
  sad:[
   "The kiln went out with all of it inside. I shut the door and sat against it. It was still warm.",
   "I found one of hers, behind the flour. She had glued it. She never said."],
  angry:[
   "It is not a vase! It has never been a vase! Get your DAFFODIL out of it!",
   "Here. Catch. No? Well, that is another one, then."]},
 back:[
   "Sells only the failures and has become famous for them.",
   "Learned from a teacher who broke every pot for six years.",
   "Has a thumbprint on something in every house in the land.",
   "Buried one perfect bowl and will not say where."]},
{id:"nightswimmer",n:"Sings Under the Floor",job:"cave singer",land:2,age:null,sells:null,st:{"charm":2,"luck":1,"spd":-1},
 look:{"hair":[3,13],"hairC":"#3f8f8a","top":7,"topC":["#2f4272","#3a3f78"],"pantC":["#4a3a34","#5a4632"],"hat":0,"body":1,"face":0,"brow":2,"nose":4,"extra":["necklace","lantern","tattoo"]},
 likes:["dark","song","under"],hates:["wind","dawn"],
 says:{
  hi:[
   "You came down. Most people shout down.",
   "Say something. No, louder, and then wait for it to come back.",
   "Put your hand on the wall. Hello."],
  talk:[
   "Up there a song just goes off and gets lost. Down here it is looked after.",
   "There is a room below this one that answers a little too late.",
   "I went up in summer. It is very bright, is it not? And everybody just lets it happen.",
   "The bats have opinions about my high notes. They leave.",
   "I know the way by the echoes. A door sounds like a missing tooth.",
   "Somebody else used to sing down here. Her marks are on the wall, at my height."],
  love:[
   "I sang your name in the big room, and it came back nine times. I stood there for all of them.",
   "I would go up for you. In the daytime. With a hat on.",
   "I leave a gap in it now, where you would come in."],
  sad:[
   "The big room fell. I sang at the stones, and it was just a noise in front of some stones.",
   "There was an answer that was not an echo. It was only once. I have been waiting in that corridor."],
  angry:[
   "You brought a DRUM down here?",
   "Shout again and the roof will settle this for us."]},
 back:[
   "Sang to miners through a wall for two days until they were dug out.",
   "Saw daylight for the first time at five and hid from it.",
   "Has a duet with somebody who has been dead for a century.",
   "Knows a stair that goes down further than it should."]},
{id:"juggler",n:"Drops the Last One",job:"street juggler",land:null,age:null,sells:null,st:{"spd":2,"charm":2,"luck":-2},
 look:{"hair":[8,6],"hairC":"#d9702f","top":7,"topC":["#743a6a","#84406a"],"pantC":["#3f4a6a","#3f4f3f"],"hat":8,"hatC":"#4c6440","body":4,"face":6,"brow":3,"nose":2,"extra":["earring","scarf","freckles","bandolier"]},
 likes:["company","fruit","pop"],hates:["quiet","book"],
 says:{
  hi:[
   "Hold these. Do not ask what is in the third one.",
   "Ta-da! Wait. Go out and come in again.",
   "There you are, front row, as always. There is only one row."],
  talk:[
   "Five is easy. Six is a lie. Seven is mostly picking things up.",
   "I did it perfectly once, in a field. There was a sheep. It was looking the other way.",
   "They laugh when I drop it. So now I cannot stop dropping it.",
   "I do the bit with the axe on Saturdays, or whenever I have ten fingers.",
   "My family were all acrobats. You should see us try to get through a door.",
   "The whole of it is letting go at the right time. I am good at letting go. It is the other half."],
  love:[
   "I did seven. I did SEVEN, and I looked round for you, and that is when they all came down.",
   "You laugh a bit before everybody else. I listen for it.",
   "When I am up there falling over, I am not scared if you are standing by the rope."],
  sad:[
   "I took the nose off, and the face under it was tired.",
   "My sister was the one who caught me. We do not do the high one now."],
  angry:[
   "Throw that tomato. Go on. I will catch it, and I will throw it back, and I do not miss when I am angry.",
   "Funny? You think I fell in the WELL to be FUNNY?"]},
 back:[
   "Made a firing squad laugh so much that it was put off until spring.",
   "Has a sister with a bad hip and has never forgiven a rope.",
   "Was bought by a circus for two sacks of onions and thinks it was a fair price.",
   "Can cry from one eye."]},
{id:"archaeologist",n:"Two Inches at a Time",job:"digger",land:0,age:null,sells:null,st:{"wits":3,"hands":1,"spd":-2},
 look:{"hair":[4,20],"hairC":"#b98a4a","top":5,"topC":["#c08a2e","#b0762a"],"pantC":["#5a4632","#4a3a52"],"hat":7,"hatC":"#3a3f78","body":4,"beard":2,"face":3,"brow":0,"nose":0,"extra":["glasses","satchel","gloves","book","backpack"]},
 likes:["find","under","clay"],hates:["pop","walker"],
 says:{
  hi:[
   "STOP. Lift your foot. Slowly. All right. Hello.",
   "Pass me the small brush. Smaller. That is a broom.",
   "Good morning, or as this layer calls it, a Tuesday."],
  talk:[
   "See that dark line? That is a year when it all burned. It is as thick as a slice of bread.",
   "Everyone wants gold. I want to know what they had for lunch.",
   "We have dug down seven floors, and there is a doormat. It says WELCOME.",
   "I found a shopping list. Eggs, string, sorry. I have wondered about sorry for years.",
   "The mud did not break the plates. It put them away.",
   "You used a shovel. I am not cross. I am just going to walk over there for a while."],
  love:[
   "In two thousand years somebody will find two cups here, side by side. I would like them to be right about it.",
   "I have spent my life looking down. Look at that. You have a face.",
   "I am very careful with things I want to keep. That is why this is taking me so long."],
  sad:[
   "They were holding on to each other. I covered them over again. I did not write it up.",
   "I will not get to the bottom of it. I worked it out. I would need four hundred more years."],
  angry:[
   "You put your TEA on the third century!",
   "You have trodden on my whole career. It is that dust there."]},
 back:[
   "Found their own surname on a wall seven floors down.",
   "Spent six years on one kitchen and could walk round it blind.",
   "Has never told anyone what was behind the round door.",
   "Was a grave robber until one of the skulls had the family teeth."]},
{id:"sailorless",n:"Remembers the Tide",job:"old captain",land:1,age:[58,72],sells:null,st:{"str":1,"wits":1,"luck":1,"charm":-1},
 look:{"me":"she","hair":[3,13],"hairC":"#9a94a8","top":2,"topC":["#2f4272","#3a3f78"],"pantC":["#3f4f3f","#6a4a3a"],"hat":8,"hatC":"#2f7f7a","body":2,"face":4,"brow":1,"nose":3,"extra":["wrinkles","pipe","earring","tattoo"]},
 likes:["salt","fish","wind"],hates:["dry","clocks"],
 says:{
  hi:[
   "You walk like someone who has always had a floor.",
   "Ahoy. Laugh if you like. I like it.",
   "Come up on deck. Yes, it is a porch. Come up on it."],
  talk:[
   "I went to sea at twelve, and it left when I was thirty. We were never properly divorced.",
   "There were waves as high as the church. You did not shout. You sort of agreed with them.",
   "I still wake at the turn of the tide. There is no tide. Try telling my legs.",
   "We had a cook who could only make one thing, and he called it something else each day.",
   "There was a light out there on the last night. It was going the other way.",
   "I can sleep standing, sitting, or being told a story by my nephew."],
  love:[
   "I had one in every port, they say. It was one port. It was a cat. Then there is you.",
   "Come out and stand by me at the rail. There is nothing to look at. That is not why I am asking.",
   "You are the first thing since the sea that I get up early for."],
  sad:[
   "I put a shell to my ear, and there was only my ear.",
   "Fourteen went ashore for water, and when they turned round there was no boat. There was no anything."],
  angry:[
   "I have put better people than you off in a small boat with a biscuit!",
   "One more word, and I will tell you about knots until you weep."]},
 back:[
   "Sailed the last ship in and was the last one to step off it.",
   "Has a compass that points at something, and it is not north.",
   "Tied herself to a mast to see what would happen.",
   "Buries a bottle in the sand every year with the same note."]},
{id:"pessimaker",n:"Builds Coffins, Whistles",job:"coffin maker",land:null,age:[36,60],sells:null,st:{"hands":2,"charm":1,"heart":1,"spd":-1},
 look:{"hair":[11,0],"hairC":"#b98a4a","top":1,"topC":["#352f42","#2f3448"],"pantC":["#4a3a52","#4a3a34"],"hat":0,"body":5,"beard":1,"face":1,"brow":2,"nose":1,"extra":["toolbelt","freckles","pipe"]},
 likes:["wood","song","company"],hates:["waiting","clocks"],
 says:{
  hi:[
   "About five foot four, I would say. Hello!",
   "Lie down on that a second, would you? No? People are funny about it.",
   "Morning! Lovely day to not need me."],
  talk:[
   "I had one in the shop that was so nice I sleep in it myself.",
   "No complaints yet. That is a joke my dad made every day for forty years.",
   "They all want oak. Go for pine. You are not going to be there for the good bit of oak.",
   "I do cradles too. Same wood, same nails. You just sing something different.",
   "I put a little drawer in each of them. Nobody asks why. You might want to put something in it.",
   "The mayor wanted his longer than anyone's. Then it would not go through the church door, so he went in by the window."],
  love:[
   "I measured you by eye the first day. It is only work. Then I kept going back over the shoulders.",
   "I have thought about the end of things more than most. That is why I am not wasting any time here.",
   "I made one thing this month that was not a box. It is a bench. It is wide enough for two and not one bit wider."],
  sad:[
   "I made a very small one yesterday. I did not whistle.",
   "I got to my dad's, and my hands would not hold the plane. My neighbour did it. He made it too short."],
  angry:[
   "I have your size, you know. I have it written on the wall.",
   "Rude about my hinges! In front of a customer! He could be listening!"]},
 back:[
   "Was locked in the stock by accident and had a good sleep.",
   "Makes cradles free, and has never sent a bill for a small one.",
   "Built one with a window for someone who hated the dark.",
   "Is planning a very cheerful funeral and has not said whose."]},
{id:"interrupter",n:"Finishes Your",job:"news runner",land:null,age:null,sells:null,st:{"spd":3,"charm":1,"wits":1,"hands":-1},
 look:{"hair":[8,4],"hairC":"#a8482a","top":2,"topC":["#4f86b8","#3f78aa"],"pantC":["#6a4a3a","#3f4a6a"],"hat":0,"body":0,"face":6,"brow":3,"nose":4,"extra":["freckles","satchel"]},
 likes:["company","sweet","pop"],hates:["waiting","quiet"],
 says:{
  hi:[
   "Hello, yes, I know, the well, go on!",
   "You were about to say, good morning, and then something about a goat. Was it a goat?",
   "There you are I have sixteen things to tell you and one is a secret so I will do that one first!"],
  talk:[
   "I do not interrupt, I just get there before",
   "He was telling me how his uncle died and I said, ladder! And it was a ladder. He was quite upset.",
   "I eat standing up. I sleep standing up. I sat down in March, it was all right.",
   "I ran here to tell you something, and I ran so fast that it has not caught up.",
   "Slow people must get so much done. What do they do in all the gaps?",
   "I finished a book in one go once. By reading the end."],
  love:[
   "I had a whole speech and I ran through it on the way here and I think I used it all up. It was good, though. You were in it.",
   "I like it when you talk slowly. I never thought I would say that. Say something long.",
   "You said, I was wondering, and I waited. I waited! I still do not know what you were wondering. I can wait."],
  sad:[
   "I got there first. I wish I had been late, for that one.",
   "She had something to say to me, and I said it for her, and it was not what she was going to say."],
  angry:[
   "No, no, no, no, no, do not say it, I know what you are going to say, and NO!",
   "Will you just LET me... oh. Is that what it is like?"]},
 back:[
   "Ran forty miles with good news and arrived too out of breath to say it.",
   "Was the youngest of ten and had to be quick at the table.",
   "Has won arguments people had not started yet.",
   "Once kept a secret for a whole night, and it caused a fever."]},
{id:"heavydrinker",n:"Dry Since the Flood",job:"well digger",land:null,age:[42,60],sells:null,st:{"heart":2,"str":1,"luck":-2},
 look:{"hair":[20,22],"hairC":"#3b2430","top":14,"topC":["#a84a2a","#94432c"],"pantC":["#4a3a34","#5a4632"],"hat":0,"body":3,"beard":4,"face":5,"brow":0,"nose":2,"extra":["wrinkles","scar"]},
 likes:["water","meal","work"],hates:["honey","night"],
 says:{
  hi:[
   "Sit down. It is only tea. It is always only tea.",
   "Good to see you. Good to see anything, before noon. I never used to.",
   "You are up early. I am up early. Look at us."],
  talk:[
   "I count days. I am not going to say how many, or it will hear me.",
   "I used to be great company. So they tell me. I was not there.",
   "The hands stop shaking after a month. Then you find out what they were shaking about.",
   "I dig wells now. Funny job for me, looking for something to drink.",
   "I said sorry to eleven people. Nine opened the door.",
   "Mornings are amazing. Nobody told me. There are birds in them."],
  love:[
   "I will not say I need you. I have needed things. This is different. I just like it when you are here.",
   "I told you the worst of it, and you passed me the bread.",
   "I remember every single thing you have said to me. You do not know what that is worth."],
  sad:[
   "I stood outside the door of that place for an hour. Then I walked home. It is a long way when nobody knows you did it.",
   "My lad was seven. He remembers that birthday very well. I only have it from him."],
  angry:[
   "Do not joke about it with a cup in your hand!",
   "I have been ashamed by professionals. You will have to do better than that."]},
 back:[
   "Slept through the second mud under a table and woke up on a different floor.",
   "Has a grown son who nods from the far side of the market.",
   "Carries a full bottle, sealed, to prove a point.",
   "Hit good water on the first dig after quitting."]},
{id:"mathghost",n:"Talks to the Dead Uncle",job:"go-between for ghosts",land:null,age:null,sells:null,st:{"wits":1,"luck":2,"charm":-1},
 look:{"hair":[2,5],"hairC":"#2b1f33","top":4,"topC":["#6b6678","#5c5a70"],"pantC":["#3f4a6a","#3f4f3f"],"hat":0,"body":0,"face":0,"brow":1,"nose":0,"extra":["shawl","necklace","lantern"]},
 likes:["night","moon","dark"],hates:["clocks","dawn"],
 says:{
  hi:[
   "We were just talking about you. He says hello. He says other things, too.",
   "Mind, you are standing in him.",
   "Come in. There are five of us, but only one chair is taken."],
  talk:[
   "My uncle has been dead for twenty years, and he still will not admit he moved the ladder.",
   "Ghosts do not moan. They complain. It is a different noise.",
   "They mostly want to know if somebody fed the cat.",
   "He walked through the wall to scare a burglar. The burglar walked into the wall. It was a lovely evening.",
   "You have one yourself. She is about this high. She keeps straightening your coat.",
   "People ask if it is cold there. He says it is like waiting for a cart."],
  love:[
   "My uncle likes you. He goes out of the room when you come. He has never once gone out of the room.",
   "I am used to company nobody else can see. I would like some that they can.",
   "If I go first I will come and move your spoons. So you will know."],
  sad:[
   "I asked for one of them, and it is the one that does not come.",
   "He says he is getting thin. I said, so do not talk, save it. We just sat."],
  angry:[
   "He heard that. So did your grandfather.",
   "I will tell them which house is yours. They get very bored in winter."]},
 back:[
   "Solved a murder by asking.",
   "Is not sure whether one of the neighbours is alive and does not like to say.",
   "Has never lived alone and has never been seen with anyone.",
   "Was dead for four minutes in a pond."]},
{id:"gladiator",n:"Too Old to Hit Things",job:"cabbage grower",land:4,age:[50,68],sells:null,st:{"str":3,"heart":1,"spd":-3},
 look:{"hair":[9,20],"hairC":"#9a94a8","top":9,"topC":["#7a4a30","#8a5a34"],"pantC":["#5a4632","#4a3a52"],"hat":0,"body":3,"beard":5,"face":7,"brow":2,"nose":3,"extra":["scar","wrinkles","armplate","tattoo"]},
 likes:["root","meal","children"],hates:["clocks","bet"],
 says:{
  hi:[
   "Oh, thank goodness. I thought you were someone who had heard of me.",
   "Come and see the big one. It is a cabbage. It is a really big one.",
   "Do not make me get up quickly. Something will come off."],
  talk:[
   "They used to shout my name. Now I shout it, so that the dog knows who is in.",
   "I have been hit by a horse, a bench and a duke. The cabbage flies are worse.",
   "A young lad came to fight me. I said, hold this rake. He is still here. Good lad.",
   "I won two hundred and ten. I do not remember them. I remember the four who said well done.",
   "My knee makes a noise like a gate, so nobody has robbed us.",
   "You know what nobody ever does to a cabbage? Boo."],
  love:[
   "These hands were for one thing. You put a chick in them. You were not even worried.",
   "I have been cheered by six thousand people, and I would swap it for you saying, are you coming in?",
   "I would get up off the floor for you. You do not know how good I am at that."],
  sad:[
   "I saw his face in the water trough. He was only a boy. I did not know, they had helmets.",
   "They have put a car park over the arena, and then a hill over the car park. It should feel better than it does."],
  angry:[
   "I am going to count my cabbages, and then I am going to stand up.",
   "I retired. I can un-retire for as long as this takes."]},
 back:[
   "Lay down in the last fight on purpose and lost a fortune for a bad man.",
   "Sends seeds to the families of people who stood on the other side.",
   "Has a belt so heavy that it holds the barn door shut.",
   "Was afraid each and every time."]},
{id:"toymaker",n:"Makes It Smaller",job:"toymaker",land:null,age:[55,72],sells:null,st:{"hands":3,"heart":2,"str":-2},
 look:{"hair":[0,1],"hairC":"#e9e4ee","top":5,"topC":["#c23f38","#b5353f"],"pantC":["#3f4f3f","#6a4a3a"],"hat":0,"body":0,"beard":3,"face":1,"brow":3,"nose":1,"extra":["glasses","apron","wrinkles"]},
 likes:["children","tool","find"],hates:["quarrel","giant"],
 says:{
  hi:[
   "Come down here where I can see you.",
   "Careful, you are about to step on the market.",
   "Ah, just the person. You have the right eyebrows. Hold still."],
  talk:[
   "I have the whole Clock City on that table. The clocks work. I had to be very brave.",
   "I made a horse that walks. It walked off. If you see a small horse, it is mine.",
   "If you make a thing small enough, you can stand to look at it.",
   "I put real bread in the baker's. A mouse moved in. She has kept the shop on.",
   "Every toy is a bit sad until somebody drops it.",
   "Grown people pick them up when they think I am at the back."],
  love:[
   "I made the two of us. We are by the pond. I have not glued us down. I thought I should ask.",
   "You bent right down to look in the windows. You waved at them. That was it for me, really.",
   "My house on the table has had one light on for years. I put in the second last night."],
  sad:[
   "There is a street on the table where I have not done the people.",
   "A boy brought back a soldier with no head. He was fifty. He said, can you?"],
  angry:[
   "You SNEEZED on the harbour!",
   "It is not a doll's house! It is evidence!"]},
 back:[
   "Built the lost town from memory and gets letters correcting the chimneys.",
   "Made a mechanical bird for a child who left on the ships.",
   "Was a maker of real guns and changed the size.",
   "Has a tiny figure of an enemy who is always being rained on."]},
{id:"noblethief",n:"Steals It Back",job:"roof runner",land:4,age:null,sells:null,st:{"spd":3,"hands":2,"str":-1},
 look:{"hair":[10,7],"hairC":"#2b1f33","top":14,"topC":["#352f42","#2f3448"],"pantC":["#4a3a52","#4a3a34"],"hat":9,"hatC":"#b84a6e","body":0,"face":6,"brow":0,"nose":4,"extra":["gloves","scarf","satchel","earring"]},
 likes:["night","find","company"],hates:["walls","gold"],
 says:{
  hi:[
   "I used the door this time. Did you notice? It is very slow.",
   "You should do something about that window. I have shut it for you.",
   "Shh. I am not here. Is that cheese?"],
  talk:[
   "He took a widow's pan. I took his bed. He was in it.",
   "You can tell a lot about people from the top. Nobody tidies their roof.",
   "A lock is just a question. Some of them are quite good questions.",
   "I put it all back, sometimes. It is harder, you know. Nobody writes songs about that.",
   "The dog and I have an understanding. It costs me a sausage a week.",
   "I do not take from people who have one of a thing."],
  love:[
   "I was in your house last night. I fixed the leg on your table. I need you to know that I have never fixed a table.",
   "I can get into anywhere. I stood outside your door like an idiot, and I knocked.",
   "I have a place on the roof where you can see all of it. I have not shown it to anybody. It has a second cushion now."],
  sad:[
   "I went over the wall, and she could not. I had hold of her hand. I had it.",
   "I gave it all away, and then I sat up there in the rain and wondered who gives me some."],
  angry:[
   "I will take one shoe. Just one. Every week. For ever.",
   "Sit there and think about what is missing. You will find out about Thursday."]},
 back:[
   "Stole a whole statue and put it back facing the other way.",
   "Is loved by the poor quarter and is allergic to its cats.",
   "Was raised by a locksmith who had no sense of humour.",
   "Has been caught once, by a door that was not locked."]},
{id:"teacher",n:"Marks Your Grammar",job:"teacher",land:null,age:[36,65],sells:null,st:{"wits":3,"charm":1,"str":-2},
 look:{"hair":[5,20],"hairC":"#5a3424","top":5,"topC":["#5a6f35","#4c6440"],"pantC":["#6a4a3a","#3f4a6a"],"hat":0,"body":0,"beard":1,"face":3,"brow":1,"nose":2,"extra":["glasses","book","satchel"]},
 likes:["fruit","book","story"],hates:["liars","mess"],
 says:{
  hi:[
   "You are late, but I have started without you before.",
   "Sit up. Not you, the chair. Somebody mend that chair.",
   "Good morning. We say it back. Good morning. There."],
  talk:[
   "I had thirty of them and one slate. We wrote very small.",
   "A boy asked me what a year was. I started to explain it, and I had to go and stand outside.",
   "They used to learn the names of kings. I teach them which berries.",
   "There are no stupid questions. I had a man ask if fish know. Do they? I have not slept.",
   "I teach reading with labels from the dig. They can all spell FRAGILE.",
   "I give no marks for being clever. I give one for asking the quiet one."],
  love:[
   "You have made a spelling mistake in this letter. I have read it nineteen times, so I should know. Do not fix it.",
   "I have been explaining things all my life. I would be glad to not have to, with you.",
   "I kept you behind after class. There was no class. I believe I panicked."],
  sad:[
   "The front desk has been empty since the frost. I still leave the good chalk on it.",
   "He was the brightest one I had, and he went on the ships. I taught him to read the poster."],
  angry:[
   "I am not angry. I am disappointed. No, I have checked, I am angry.",
   "See me afterwards. See me during. See me NOW."]},
 back:[
   "Kept a school open in a tunnel, with one candle and no roof.",
   "Failed a boy once who turned out to be right.",
   "Writes to every old pupil and has nobody to carry the letters.",
   "Cannot do sums and has hidden it for thirty years."]},
{id:"hangman",n:"Ate Lunch Alone for Years",job:"rope maker",land:4,age:[42,60],sells:null,st:{"str":2,"hands":1,"heart":1,"charm":-3},
 look:{"hair":[0,20],"hairC":"#3b2430","top":6,"topC":["#352f42","#2f3448"],"pantC":["#4a3a34","#5a4632"],"hat":0,"body":5,"beard":3,"face":7,"brow":2,"nose":0,"extra":["gloves","scar","scarf"]},
 likes:["quiet","meal","work"],hates:["company","judge"],
 says:{
  hi:[
   "You can sit nearer. If you like. People do not, as a rule.",
   "I have a clean cup. I always have a clean cup.",
   "Good day. I make swings now. Only swings."],
  talk:[
   "It is all rope. It is what you tie it to.",
   "I had the end seat in every inn in the city. I could get a table on a feast day.",
   "They used to tell me the last thing. I have forty-one last things. One was, mind the step.",
   "I have a good trade now. Swings, ropes for wells, one hammock.",
   "Somebody has to, they said. And then they looked round, and it was me.",
   "A dog does not care what you did. I have thought about why that is, and I just have a dog."],
  love:[
   "You ate your soup next to me as if it was nothing. I went home and did not know what to do with my face.",
   "I would like to be asked what I did today. I would say, I made a swing, and then I saw you.",
   "You held out your hands for me to wind the wool on. You did not even look at the knots."],
  sad:[
   "One of them was wrong. I knew by the way he thanked me.",
   "It was a feast day. I heard it all from the end seat."],
  angry:[
   "You want me to say it? Say it, then. Say what I was. You are the one who came in.",
   "I am a very gentle person. I have had to be, more than you."]},
 back:[
   "Hung up the hood on the day the rope broke, and called it a sign.",
   "Hangs a new swing in every village and leaves before morning.",
   "Keeps the forty-one last things in a small neat book.",
   "Took the job at nineteen for one winter's bread."]},
{id:"dancer",n:"Danced Until the Knee",job:"dance teacher",land:4,age:null,sells:null,st:{"charm":2,"spd":1,"str":-1},
 look:{"hair":[5,7],"hairC":"#3b2430","top":7,"topC":["#c9557a","#b84a6e"],"pantC":["#3f4a6a","#3f4f3f"],"hat":0,"body":5,"face":2,"brow":3,"nose":3,"extra":["shawl","bandage","earring"]},
 likes:["song","company","fruit"],hates:["rain","work"],
 says:{
  hi:[
   "Come in on the other foot. There. Better.",
   "You slump. I say it with love. You slump like a wet coat.",
   "Do sit. I will stand. If I sit down it takes an audience to get me up."],
  talk:[
   "Seven years to learn to fall slowly, and one second to do it fast.",
   "Everybody can dance. Most of them are only doing it on the inside, where it is of no use to me.",
   "They built a stage with a moon on it. I was in the moon. It got stuck.",
   "I taught a mudling the first four steps. It is better than the butcher.",
   "Pain is only information. Mine is very well informed.",
   "I listen to feet. I can tell you which of them is in love. She has started landing softer."],
  love:[
   "You did not say, you must have been wonderful. You said, show me. So I showed you, with one leg.",
   "I know how to leave a room so that people look. I do not want to leave this one.",
   "Put your feet on mine. No, I do not mind. I will drive."],
  sad:[
   "I heard the music through the wall, and my foot moved, and I told it no.",
   "I still have the shoes. They have kept the shape. I am the one who has not."],
  angry:[
   "You clapped on the wrong beat. During the QUIET part.",
   "I will walk out of here, and it will take a while, and you will have to watch all of it."]},
 back:[
   "Danced the last night of the great theatre with a broken toe, for five bows.",
   "Turned down a duke by fainting, twice.",
   "Has a rival who sends an ointment every winter.",
   "Taught a whole prison to waltz."]},
{id:"pigfarmer",n:"Prefers the Pig",job:"pig keeper",land:null,age:null,sells:null,st:{"heart":1,"str":1,"charm":-2,"luck":1},
 look:{"hair":[11,1],"hairC":"#b98a4a","top":1,"topC":["#7a4a30","#8a5a34"],"pantC":["#5a4632","#4a3a52"],"hat":1,"hatC":"#b0762a","body":2,"beard":2,"face":0,"brow":0,"nose":1,"extra":["gloves","pipe","freckles"]},
 likes:["pet","root","mud"],hates:["company","book"],
 says:{
  hi:[
   "Pig says you can come in.",
   "She does not like your coat. I would take it off. I mean, she would eat it.",
   "Aye."],
  talk:[
   "I had a wife, a farm and a pig. I will let you guess which one gives me no trouble.",
   "She can count. She counted the ducks. Then she counted them again and there were less.",
   "A pig looks you in the eye. Cat looks at your wallet.",
   "She found a church under the turnips. Just the top. She was after a turnip.",
   "They said, does she not smell? I said, she does, she smells better than any of you, she can find an onion through a wall.",
   "I do not say a lot. There is not a lot."],
  love:[
   "Pig has moved over. There is a space on the bench. I am just telling you what the pig did.",
   "I washed. You will have noticed. The pig did not know me.",
   "I have got you a pig. It is the best I can say it."],
  sad:[
   "She did not get up for her breakfast. I had it with her on the floor.",
   "They all went off on the ships. No animals, they said. So that was that settled."],
  angry:[
   "I would say that again to her face, if I were you. If you can get over the gate.",
   "I have seen better manners at a trough, and I will see them again at six."]},
 back:[
   "Turned down a place on the ships over one line in the rules.",
   "Owns the only pig that has found a tomb.",
   "Was a banker, with shoes, and does not look back.",
   "Has a silver cup from a fair, and the pig drinks from it."]},
{id:"prophet",n:"Bored of Being Right",job:"fortune teller",land:null,age:null,sells:null,st:{"wits":2,"luck":2,"charm":-2,"heart":-1},
 look:{"hair":[13,3],"hairC":"#e9e4ee","top":10,"topC":["#6b6678","#5c5a70"],"pantC":["#3f4f3f","#6a4a3a"],"hat":9,"hatC":"#dcc79a","body":4,"face":0,"brow":1,"nose":4,"extra":["staff","necklace","wrinkles","robe"]},
 likes:["quiet","sweet","night"],hates:["dream","clocks","company"],
 says:{
  hi:[
   "You are going to say hello. Yes. Well done.",
   "Do not take your coat off. You will see why.",
   "You came last week. No, that is next week. How was it?"],
  talk:[
   "I saw the mud when I was eight. I drew it in class. I got a star for it.",
   "I know how it ends for that chair.",
   "People ask, will I be rich, will I be loved? Nobody asks where they left their other glove, and that one I can help with.",
   "I have not enjoyed a story since I was four.",
   "The worst part is the small things. I knew that soup would be bad all week.",
   "I read my own hand once. I wear gloves in the evenings now."],
  love:[
   "I did not see you coming. I want you to understand that this does not happen to me.",
   "I look ahead, and there is you, and then it is just bright. I have stopped squinting at it.",
   "You surprised me. You came in with that stupid hat, and I LAUGHED. I did not know I was going to."],
  sad:[
   "I told him not to take the bridge. He said, but then you would be wrong. He was always so kind to me.",
   "I knew the day. I had it for years, like a stone in a shoe. It did not make it any lighter."],
  angry:[
   "I would tell you what you are about to step in. I would have.",
   "Go on, slam it. It comes off the hinge. You will be here all afternoon."]},
 back:[
   "Bet on a horse once and was politely asked to leave the city.",
   "Has a sealed envelope with your name on it, and will not talk about it.",
   "Pretended to be wrong about a storm, to give somebody a nice morning.",
   "Is looking for one person whose future is blank."]},
{id:"messenger",n:"Never Read the Letter",job:"post carrier",land:null,age:null,sells:null,st:{"spd":3,"heart":1,"wits":-1},
 look:{"hair":[0,4],"hairC":"#5a3424","top":5,"topC":["#a84a2a","#94432c"],"pantC":["#4a3a52","#4a3a34"],"hat":8,"hatC":"#5c5a70","body":4,"face":3,"brow":2,"nose":2,"extra":["satchel","backpack","scarf","bandage"]},
 likes:["wind","company","find"],hates:["walls","quarrel"],
 says:{
  hi:[
   "Post! It is not for you. I just like to say it.",
   "Sign here. Or make a mark. One man does a duck.",
   "You have moved your door. I have a system, you know."],
  talk:[
   "I have carried a letter for fourteen years. The address is a hill now. I go up it and I shout the name.",
   "I do not read them. I do hold them, though. Bad news is warmer.",
   "A dog bit me in every land. In the Terraces it was a goose, but it counted itself as a dog.",
   "They stopped having stamps. I pay in walking.",
   "One old boy had no letters for a year. So I wrote him one. Now he writes back, and I am in it up to my neck.",
   "My right boot is older than my left. I do a lot of left turns."],
  love:[
   "There is nothing for you today. I walked four miles to tell you that. I hope you see what I am saying.",
   "I took the long road home for years. Then you put a light on, and there turned out to be a short one.",
   "This one has your name on it. I did not carry it. I wrote it."],
  sad:[
   "There was nobody there to give it to. I put it under the mat, and there was no floor under the mat.",
   "My own mother cannot read. I send her flat stones. I hope she knows."],
  angry:[
   "You opened it. It had another person's name on it, and you OPENED it.",
   "I know where every single person lives. That was a bit of a threat."]},
 back:[
   "Was given a parcel that ticked and delivered it anyway.",
   "Outran the third mud with a sack of birthday cards.",
   "Is having a long friendship by letter while pretending to be someone's niece.",
   "Has one letter addressed to themselves, unopened."]},
{id:"lastking",n:"Fat Cat of the Quay",job:"boss of the quay",land:1,age:[45,65],sells:["tool","charm","honey"],st:{"charm":2,"wits":2,"heart":-1,"spd":-2},
 look:{"hair":[21,9],"hairC":"#2b1f33","top":3,"topC":["#743a6a","#84406a"],"pantC":["#6a4a3a","#3f4a6a"],"hat":13,"hatC":"#2f3448","body":3,"beard":4,"face":6,"brow":3,"nose":0,"extra":["cape","necklace","pipe","gloves"],"cape":"#352f42"},
 likes:["gold","company","fish"],hates:["waiting","rules"],
 says:{
  hi:[
   "Sit. You are among friends. That is Big Ada, that is Bigger Ada.",
   "I heard you were here before you were.",
   "You need a thing. Everybody needs a thing. Eat something first."],
  talk:[
   "I do not threaten. I mention.",
   "This whole quay was fishermen. Then no fish. They were hungry, and I had a list and a cart. And people say, how did you get so large?",
   "I never forget a favour. I have a man who writes them down, and he owes me one.",
   "They robbed my mother's shop once. Those boys now paint it. Every year. Any colour she likes.",
   "My doctor says no pipe, no butter, no stairs. I bought the stairs.",
   "An honest man is a man with one suit. I respect it. I do not envy it."],
  love:[
   "I had a table laid for two. I told Ada to go home. Ada has not been home since the frost.",
   "I can get anything for anybody. I tried to think what to get you, and I got frightened.",
   "You owe me nothing. I have never said that before. Ada, write it down. No, do not write it down."],
  sad:[
   "There were six of us as kids on that wall. I have paid for five of the stones.",
   "Everybody laughs at my jokes. I told a bad one tonight on purpose."],
  angry:[
   "I liked you. You hear how I said that? Liked.",
   "Take a walk, my friend. Out past the salt. Look at the view. Keep looking at it."]},
 back:[
   "Fed the whole quay through the dry year and never let them forget.",
   "Began with one stolen herring.",
   "Has a soft spot for ducks, and nobody is allowed to say so.",
   "Is owed a favour by a stone head."]},
{id:"foundling",n:"Woke Up in a Tin",job:"not sure yet",land:null,age:null,sells:null,st:{"wits":2,"hands":1,"charm":-1,"luck":1},
 look:{"hair":[2,0],"hairC":"#e9e4ee","top":2,"topC":["#5f7088","#54667f"],"pantC":["#4a3a34","#5a4632"],"hat":0,"body":0,"face":0,"brow":0,"nose":3,"extra":["armplate","necklace"]},
 likes:["sky","quiet","find"],hates:["under","salt"],
 says:{
  hi:[
   "Hello. Is this still the same day?",
   "What do you call it when the air moves? Wind. Wind. Good.",
   "You are warm. I had written down that people were warm."],
  talk:[
   "I had a card that told me what I was good at. It got wet. It just says GOOD.",
   "I remember a white room and somebody saying, sorry, sorry, sorry.",
   "There is a number on my arm. I looked for the other ones. I found a five.",
   "Nobody told me about onions! What else is there?",
   "I slept for a very long time, and I am still tired. That seems like cheating.",
   "I had a dream in there. It was one dream. It lasted about a hundred years, and it was about a corridor."],
  love:[
   "Somebody packed me away for later. I think this might be later.",
   "I keep a list of things that are better than I was told. You are at the top, and then it is onions.",
   "I was cold for so long that I thought it was just what I was like. Then you gave me your coat."],
  sad:[
   "I went back and sat in it with the lid up. It was the right size. That is all I can say for it.",
   "There was a face on the other side of the glass. I must have known them. I would like to have known them."],
  angry:[
   "Do not close that door! Do NOT close it!",
   "I did not ask to be dug up! I did not ask to be put IN!"]},
 back:[
   "Has a ticket for a thing that never set off.",
   "Knows how to fly something and has never seen it.",
   "Woke next to nine others who did not.",
   "Can read a language that makes old machines light up."]},
{id:"badadvice",n:"Ask Me Anything",job:"expert",land:null,age:null,sells:null,st:{"charm":2,"luck":1,"wits":-3},
 look:{"hair":[10,22],"hairC":"#e0a040","top":14,"topC":["#d5702a","#c9602c"],"pantC":["#3f4a6a","#3f4f3f"],"hat":8,"hatC":"#9f5a42","body":1,"beard":1,"face":6,"brow":1,"nose":1,"extra":["pipe","scarf","earring"]},
 likes:["company","pop","bet"],hates:["work","book"],
 says:{
  hi:[
   "You look like someone with a problem. I have an answer. We need to make them meet.",
   "Trust me. No, before that. Hello.",
   "Do you know what you should do? No? Then I got here just in time."],
  talk:[
   "If you are lost, walk faster.",
   "Always buy a horse from somebody who is crying.",
   "Snakes cannot turn left. I have told many people that. I have not heard back from them.",
   "To get rid of a cold, stand near a colder person.",
   "Never sleep on a problem. Sleep next to it.",
   "I told a man to say it with flowers. He could not write in flowers, he had no idea."],
  love:[
   "My advice is, run away from people like me. Please do not take it.",
   "I told everybody what to say to the one they love. I said, just be honest. That is TERRIBLE advice. Look at my hands.",
   "I do not know what to do. There, I said it. It is quite restful. Stay there."],
  sad:[
   "He took my advice. He was the only one who ever really took it.",
   "I ask myself what I should do, and that is the one fool who has never known."],
  angry:[
   "That was GOOD advice, you did it with the wrong FACE!",
   "Here is some for free. Duck."]},
 back:[
   "Gave a speech on wells, down a well, for two days.",
   "Talked a town out of building on the high ground.",
   "Has been thanked once and carries it round like a coin.",
   "Sold a man a lucky brick, and the brick saved his life."]},
{id:"weaver",n:"Puts Secrets in the Cloth",job:"weaver",land:3,age:[48,70],sells:["charm","furniture"],st:{"hands":3,"wits":1,"spd":-1},
 look:{"hair":[7,3],"hairC":"#9a94a8","top":4,"topC":["#2f4272","#3a3f78"],"pantC":["#5a4632","#4a3a52"],"hat":3,"hatC":"#8a5a34","body":1,"face":3,"brow":2,"nose":4,"extra":["shawl","necklace","wrinkles","glasses"]},
 likes:["quiet","woolly","story"],hates:["quarrel","smoke"],
 says:{
  hi:[
   "Come round where I can see your cuffs.",
   "Hold this end. You are part of it now.",
   "I had a feeling. I put a red thread in this morning."],
  talk:[
   "That rug is the whole of the bad winter. People wipe their feet on it. I think that is right.",
   "He wears it to church. It says HE CHEATS AT CARDS, all along the hem, in knots.",
   "Wool from a frightened sheep is no good. You have to sit with them and chat.",
   "One wrong thread, and I leave it. That is the door, for the bad luck to go out by.",
   "I had four sisters and one loom. We did not talk. We did not need to, you could feel them down the threads.",
   "They had machines that made a mile of it in a day, and none of it said anything."],
  love:[
   "Turn your collar over. Read it when you get home. Not now. When you get home.",
   "I have been unpicking the end of this every night, so you would have to come back for it.",
   "There is a blue in here I have only used once. I was saving it, and I could not have told you for what."],
  sad:[
   "I came to the end of his wool. There was enough for one sleeve.",
   "I wove her in as she was, at the gate. I cannot get the hand right. It looks like goodbye."],
  angry:[
   "You CUT it? You could have asked me, there is a KNOT, there is a WAY.",
   "I will be making you a hat. I would have somebody read it to you before you put it on."]},
 back:[
   "Has the true history of the Terraces in a blanket on somebody's donkey.",
   "Went nearly blind in one winter and learned to do it by feel.",
   "Wove a warning into a flag, and only one soldier saw it.",
   "Is one square short of finishing something begun by a great-grandmother."]},
{id:"scaredhunter",n:"Faints at Rabbits",job:"famous hunter",land:3,age:null,sells:null,st:{"str":1,"charm":2,"hands":-2,"wits":1},
 look:{"me":"he","hair":[6,0],"hairC":"#3b2430","top":14,"topC":["#c08a2e","#b0762a"],"pantC":["#3f4f3f","#6a4a3a"],"hat":12,"hatC":"#4c6440","body":2,"beard":3,"face":5,"brow":3,"nose":2,"extra":["bow","bandolier","backpack"]},
 likes:["berry","company","story"],hates:["meat","mudlings"],
 says:{
  hi:[
   "You heard about the bear, then. Everybody has heard about the bear.",
   "Do not touch the bow! It is... resting.",
   "Welcome, friend! Is there something behind you? Is it furry?"],
  talk:[
   "It was eight feet tall. Its teeth were like shovels. I looked at it, and it looked at me, and one of us ran.",
   "The coat? Bear. All right. It was a sofa.",
   "I track with my nose, my ears, and by staying in the village.",
   "I go out on Mondays with an empty bag and come back with a full one. The butcher and I have an arrangement.",
   "I am too good at it. That is why I do not do it. It would not be fair on them.",
   "Have you ever looked at a rabbit? Right at one? They KNOW."],
  love:[
   "I am going to tell you the real bear story. It was a cub. It licked me. I cried. Please still be sitting there.",
   "You came out with me, and we just lay in the leaves and did not shoot anything. It was my best hunt.",
   "I never minded being a coward. I just wanted to be one with somebody."],
  sad:[
   "They gave me the seat by the fire, and an old man shook my hand. He lost two sons to a real one.",
   "My father hunted. He used to look at me the way you look at a wet match."],
  angry:[
   "I have wrestled... I have... I will tell EVERYONE you were rude to me!",
   "Do not call me a fraud. Call me it quietly."]},
 back:[
   "Has eaten nothing but berries for years and buys sausages for show.",
   "Is the hero of a song and knows every wrong word in it.",
   "Shot an arrow once, by accident, and won a contest with it.",
   "Leaves the gates of traps open at night."]},
{id:"farmgiant",n:"Lifts the Cart Off",job:"ploughwoman",land:null,age:null,sells:null,st:{"str":3,"heart":1,"luck":1,"charm":-1},
 look:{"me":"she","hair":[7,5],"hairC":"#e0a040","top":1,"topC":["#5a6f35","#4c6440"],"pantC":["#4a3a52","#4a3a34"],"hat":1,"hatC":"#3a3f78","body":2,"face":1,"brow":0,"nose":0,"extra":["freckles","gloves","scarf"]},
 likes:["work","dawn","fruit"],hates:["liars","quarrel"],
 says:{
  hi:[
   "Shift over, that is heavy. Morning.",
   "You came the wet way. Give me those boots, I will do them with mine.",
   "Have you had something hot? That was not a yes."],
  talk:[
   "The ox died, so I did the field. He was the better company, but I went straighter.",
   "Folk say I am strong. I am not. I just do not put it down.",
   "I like a field when it is brown. It could be anything.",
   "I never had a doll. I had a calf. I had to get up earlier, but it kissed better.",
   "Everyone dug for treasure in my top field. I let them. I have never had it turned over so well.",
   "Rain on the roof, and everything in the barn that should be in the barn. That is as good as it gets."],
  love:[
   "I do not have pretty words. I got up in the frost and I covered your beans.",
   "I looked across the field, and you were at the far end, doing it wrong. I thought, that will do. That will do me nicely.",
   "You asked if I ever get tired. I said no. Then I sat down next to you, and I did. It was lovely."],
  sad:[
   "I dug it all myself, and I put him under the pear. I would not let them help. I should have let them help.",
   "We ploughed up a small bell off a cradle. I stopped the row there and went round."],
  angry:[
   "You left the gate. Forty sheep, one gate. Off you go. I will hold your supper.",
   "I do not shout. Look at my jaw. That is me shouting."]},
 back:[
   "Carried a doctor over a mountain because the doctor was slow.",
   "Has ploughed round the same small patch for twenty years and planted poppies on it.",
   "Was offered a crown at a harvest fair and asked if it could be boots.",
   "Held a barn door shut against the mud with her back until morning."]}
];
