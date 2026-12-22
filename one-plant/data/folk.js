// ---------- a hundred kinds of people. Descendants are matched to one of these when they grow up.
// n: what the neighbours call them. look: numbers, or lists to pick from. st: how their numbers lean. says: hi, talk, love (grown and courting only), sad, angry. back: seeds for a backstory.
// age: only makes sense on somebody at least this old (from, to), so give it to people who arrive, not to a child who has just grown up. null fits anybody
const FOLK=[
{id:"chemist",n:"The Old Chemist",job:"chemist",land:null,age:[45,70],sells:null,st:{"wits":3,"str":-2,"luck":1},
 look:{"me":"he","hair":[3],"hairC":"#e9e4ee","top":8,"topC":["#2f4272","#3a3f78"],"pantC":["#3f4a6a","#3f4f3f"],"hat":6,"hatC":"#6a3f8f","body":4,"beard":5,"face":3,"brow":1,"nose":3,"extra":["staff","pipe"]},
 likes:["glow","ember","book"],hates:["mudlings","rain"],
 says:{
  hi:[
   "Careful with that jar. It took me two years.",
   "Come in. Do not lean on the bench.",
   "Before you ask, it is chemistry."],
  talk:[
   "The hat keeps my notes dry. That is the only reason for the hat.",
   "I can get iron out of the red clay now. Slowly. A spoonful a day.",
   "I write down everything I do. The last people did not, and look what we have to guess at.",
   "The staff is for stirring. Big pot, long staff. Simple.",
   "The old city had a lamp oil that burned for a year. I have been trying to make it since I was thirty.",
   "People ask me to bless things. I tell them the temperature it boils at and they go away happy."],
  love:[
   "I dropped two flasks today. You had only come in to say good morning.",
   "I have been alone with this work a long time. I would stop for the evening, if you asked.",
   "I kept the last of the blue glass for somebody. I think it was you."],
  sad:[
   "I had a boy to help me. He breathed in the wrong thing. I still set out two pairs of gloves.",
   "There was a medicine that would have saved her. I know how to make it now."],
  angry:[
   "You touched the third shelf. That shelf could have killed you.",
   "I have worked since four and I have no patience left. Go home."]},
 back:[
   "Burned down a workshop at thirty and has checked every flame twice since.",
   "Was once asked to stop the mud, said yes, and has never forgiven it.",
   "Learned to read from the backs of old soap boxes.",
   "Keeps one jar locked away and has told nobody what is in it."]},
{id:"bigshop",n:"The Quiet Shopkeeper",job:"shopkeeper",land:null,age:null,sells:["seeds","food","honey"],st:{"str":3,"heart":2,"spd":-3},
 look:{"hair":[9,11],"hairC":"#5a3424","top":11,"topC":["#3f7a45","#4f8a3a"],"pantC":["#5a4632","#4a3a52"],"hat":0,"body":3,"beard":3,"face":1,"brow":2,"nose":1,"extra":["apron"]},
 likes:["bread","meal","company"],hates:["quarrel","cold"],
 says:{
  hi:[
   "Oh, hello. Mind the step. I made it too high.",
   "Come in out of the wind. There is room.",
   "Take your time. I am here all day."],
  talk:[
   "I counted the flour last night. We will get to spring if nobody is greedy.",
   "If you cannot pay, say so quietly and we will work something out.",
   "Somebody stole a loaf yesterday. I put out a second one. They looked thin.",
   "I can carry a cow. I do not tell people, because then they bring cows.",
   "People tell me things because I do not answer. I have learned a lot about this place.",
   "A bird nested in the scales. Everything weighs one bird more until spring."],
  love:[
   "I kept back the good honey. It has been under the counter since you were last in.",
   "I break things. I have big hands. I am most careful with you.",
   "I never close early. I closed early today. I thought you might come."],
  sad:[
   "Shop is open. I am just going to sit for a while.",
   "I broke my mother's cup. It was the only thing I had of hers."],
  angry:[
   "Please put that down. I will not ask a third time.",
   "You shouted at a child in my shop. The door is behind you."]},
 back:[
   "Held a cellar roof up for a night while five people crawled out.",
   "Never argues about a price, and never forgets who did.",
   "Hurt a man in a fight at twenty and has been gentle ever since.",
   "Pays a dead brother's debts, a little each month."]},
{id:"duellist",n:"Lost Every Duel",job:"swordhand",land:4,age:null,sells:null,st:{"spd":2,"charm":2,"luck":-3},
 look:{"hair":[21,4],"hairC":"#2b1f33","top":6,"topC":["#8a2f48","#7a2a3a"],"pantC":["#3f4f3f","#6a4a3a"],"hat":0,"body":4,"beard":1,"face":4,"brow":3,"nose":4,"extra":["scar","gloves","earring"]},
 likes:["story","company","find"],hates:["mudlings","work"],
 says:{
  hi:[
   "You walk like somebody with a grudge. I hope it is not with me.",
   "Stand in the light, please. Old habit.",
   "Good day. The sword is only for the look of it now."],
  talk:[
   "This scar is from a duel. This one is from the doctor after the duel.",
   "I have excellent form. Everyone who has beaten me says so.",
   "The trick is to lose slowly. People remember a long fight.",
   "I fought my cousin over a field once. The field is under the mud. He does not write.",
   "I sharpen it on Sundays. I could not tell you why.",
   "I practise every morning against a post. We are about even."],
  love:[
   "I never minded who was watching. Then I saw you by the fence.",
   "I would like to be brave at something that does not need a sword.",
   "You straightened my collar this morning. I have thought about it all day."],
  sad:[
   "There was one duel I did not turn up for. My friend went in my place.",
   "My teacher said I fought like a man with nothing at home. He was right."],
  angry:[
   "Name the place and the hour. I am old, but I will be there.",
   "I have let a great deal go in my life. Not that."]},
 back:[
   "Lost one duel on purpose, at nineteen, and has never said so.",
   "Teaches children to fence and tells them never to do it for real.",
   "Was given a medal meant for a dead friend and never gave it back.",
   "Owes three people an apology and has written only one of them."]},
{id:"smellmap",n:"Maps Every Smell",job:"mapmaker",land:null,age:null,sells:null,st:{"wits":2,"spd":1,"charm":-1},
 look:{"hair":[2,1],"hairC":"#a8482a","top":5,"topC":["#c08a2e","#b0762a"],"pantC":["#4a3a52","#4a3a34"],"hat":7,"hatC":"#c9602c","body":0,"face":2,"brow":0,"nose":2,"extra":["satchel","book","scarf"]},
 likes:["sweet","rain","meal"],hates:["smoke","salt"],
 says:{
  hi:[
   "Hello. Give me a moment, I am losing the light.",
   "Wait there, you are upwind and I am halfway through a hill.",
   "You had fish. Do not feel bad, it was a good fish."],
  talk:[
   "This whole corner of the map is wet dog. There has not been a dog here in years.",
   "Rain smells different on each side of the church. I have it in two colours.",
   "The hill has moved eleven steps since my father drew it. I measured it twice.",
   "The stairs smell of oranges, very faintly, about five steps down.",
   "People look for things with their eyes. That is why it takes them so long.",
   "I was ill all last winter. I drew the whole valley from my bed, and I got it nearly right."],
  love:[
   "You have your own colour on my map now. It keeps turning up everywhere.",
   "I took the long way round today, past your gate. There is nothing to survey there.",
   "I could find my way to you in the dark, from quite far off."],
  sad:[
   "My mother's scarf stopped smelling of her in the spring. I still check.",
   "I lost a whole street yesterday. The wind took it. It was the bakery street."],
  angry:[
   "You washed the wall. That wall was four winters of evidence.",
   "Everybody laughs at the maps until they are lost."]},
 back:[
   "Found a missing child by following one boiled sweet.",
   "Refuses to go near a certain well and will not say why.",
   "Has drawn the same hill nineteen times, because it keeps moving.",
   "Left one place off every map, on purpose."]},
{id:"gravegarden",n:"Keeper of the Graves",job:"gravekeeper",land:0,age:null,sells:null,st:{"heart":2,"hands":2,"charm":-1},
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
   "I dug up an older row under this one. Same size graves. No names, just numbers.",
   "I read them the weather. They missed so much of it at the end.",
   "One stone just says SORRY. I have been trying to find out who paid for it.",
   "People come once with flowers and never again. I do not blame them. I water the flowers."],
  love:[
   "I spend my days with people who are gone. I am glad when you walk in.",
   "I picked these from no grave at all. I want you to know I walked a long way to be sure of that.",
   "I know your step on the path now. I have started listening for it."],
  sad:[
   "Three in one week. I ran out of roses and used carrots. They looked nice.",
   "Some mornings I do not know who to tell things to. So I tell the row by the wall."],
  angry:[
   "You sat on Mrs Penn. Get up and say sorry to Mrs Penn.",
   "Families fight up here all the time. I will not have it. Not in front of them."]},
 back:[
   "Digs one grave ahead, always, and hates that it is always needed.",
   "Knows the names of four hundred people nobody else remembers.",
   "Was left at the church door as a child and never really left it.",
   "Is not afraid of the dead at all, and is a little afraid of parties."]},
{id:"hunter",n:"The Patient Hunter",job:"hunter",land:2,age:null,sells:null,st:{"spd":3,"hands":2,"charm":-2},
 look:{"hair":[4,11],"hairC":"#3b2430","top":14,"topC":["#7a4a30","#8a5a34"],"pantC":["#4a3a34","#5a4632"],"hat":9,"hatC":"#4f8a3a","body":4,"beard":2,"face":4,"brow":2,"nose":3,"extra":["bow","scar","tattoo"]},
 likes:["meat","dawn","quiet"],hates:["company","clocks"],
 says:{
  hi:[
   "I heard you at the big stone.",
   "You step on every twig. We will have to work on that.",
   "Wait. No. It has gone. Hello."],
  talk:[
   "Deer know when you want something. You have to sit until you stop wanting it. It takes years.",
   "I take one and leave the rest. My father took them all, one year. We paid for that.",
   "I sat in a tree for two days once. The tree and I are still on good terms.",
   "Use all of it, or do not shoot.",
   "Something big is sleeping under the north slope. I go round. So should you.",
   "My knife was my grandmother's. The handle was a different grandmother's."],
  love:[
   "I am good at sitting still. Next to you I am bad at it.",
   "I left the best piece by your door. If the fox had it, tell me and I will bring another.",
   "I saw your tracks by the ford today. I followed them further than I needed to."],
  sad:[
   "I missed, and it ran off hurt. I looked until I could not see my hands.",
   "The herd did not come this year. I waited at the ford until the snow."],
  angry:[
   "You left a trap set and walked away from it. Do not ever do that again.",
   "I have been patient with you. I know exactly how patient, I count it."]},
 back:[
   "Walked eight days after one elk and then let it go.",
   "Lives alone and still cooks for two.",
   "Lost two fingers to cold on a night spent looking for somebody.",
   "Will not say what happened at the far trap line."]},
{id:"boatbuilder",n:"The Boatbuilder",job:"boatbuilder",land:1,age:null,sells:null,st:{"hands":3,"str":1,"wits":-1},
 look:{"hair":[1,20],"hairC":"#b98a4a","top":1,"topC":["#23706f","#2f7f7a"],"pantC":["#3f4a6a","#3f4f3f"],"hat":8,"hatC":"#b5353f","body":2,"beard":3,"face":1,"brow":3,"nose":1,"extra":["toolbelt","pipe"]},
 likes:["fish","salt","wood"],hates:["dry","quarrel"],
 says:{
  hi:[
   "Mind the rope. That is holding up nothing yet, but it will.",
   "Come aboard. Leave the boots.",
   "You are standing in the harbour, you know. Low tide."],
  talk:[
   "This is my ninth boat. None of them has been wet.",
   "The sea went out in an afternoon. My mother was hanging washing. She said, listen, it has stopped.",
   "A good boat is a promise. A bad boat is a shed.",
   "I sleep in number four. The house is too quiet for me.",
   "I named her Any Day Now. My father's was called Soon.",
   "If it never comes back, turn one over and you have a good roof."],
  love:[
   "There are two bunks in this one. I drew it that way before I thought about it.",
   "When the water comes back I want you to be the first person I tell.",
   "I put your name on her. I hope that is all right. I can sand it off."],
  sad:[
   "I went to the edge of the sand and shouted. I do not know what I thought would answer.",
   "My father waited his whole life with his boots by the door."],
  angry:[
   "You burned a plank. That was six weeks of drying.",
   "Laugh now. I have heard it from better people than you."]},
 back:[
   "Keeps a jar of real sea water and lets nobody touch it.",
   "Launched a boat down a hill and got further than you would think.",
   "Can tie forty knots and undo thirty-eight.",
   "Has a father who walked out over the sand one morning to look for the tide."]},
{id:"liar",n:"Never the Whole Truth",job:"odd jobs",land:null,age:null,sells:null,st:{"charm":3,"wits":2,"heart":-1},
 look:{"hair":[6,10],"hairC":"#a8482a","top":5,"topC":["#d5702a","#c9602c"],"pantC":["#5a4632","#4a3a52"],"hat":8,"hatC":"#b84a6e","body":0,"face":6,"brow":0,"nose":4,"extra":["earring","scarf","freckles"]},
 likes:["story","company","find"],hates:["quiet","book"],
 says:{
  hi:[
   "Whatever they told you about me, half of it is true.",
   "You are late. No, you are not. I wanted to see your face.",
   "There you are. I was running out of people who believe me."],
  talk:[
   "I lied to get across the ridge, and then I found I was good at it.",
   "I have told four people four different things about where I come from. I should write it down.",
   "A good lie has something true in the middle. That is what makes you ashamed later.",
   "I was a clerk. That is the truth. You see why I do not say it.",
   "I told a man there was old gold under his shed. He dug for a month. He found some. I have not slept well since.",
   "My brother cannot stand me. He is the only one who always knew."],
  love:[
   "I am going to tell you one true thing. I look for you first when I come into a room.",
   "I love you. I have said a lot of things in my life with this face. That one is true, and I do not know how to prove it.",
   "I have not lied to you since the spring. I thought somebody should notice."],
  sad:[
   "I said I was fine, and you believed me. I am too good at this.",
   "Nobody came when I really was hurt. That was fair."],
  angry:[
   "I never said that. And if I did, I had a reason.",
   "You told them my real name. That was not yours to tell."]},
 back:[
   "Sold the same goat to three brothers and had to leave a town for it.",
   "Told the truth once at the wrong moment and ended a wedding.",
   "Saw something real by the ice and has given up being believed.",
   "Made up a sad childhood to hide a sadder one."]},
{id:"twinbet",n:"The Other Twin",job:"runner",land:null,age:null,sells:null,st:{"luck":-3,"spd":1,"heart":1},
 look:{"hair":[11,8],"hairC":"#2b1f33","top":2,"topC":["#c23f38","#b5353f"],"pantC":["#3f4f3f","#6a4a3a"],"hat":0,"body":0,"face":6,"brow":1,"nose":2,"extra":["bandage"]},
 likes:["twin","company","fruit"],hates:["clocks","bet"],
 says:{
  hi:[
   "Wrong one. Everybody does it. Carry on.",
   "If you came for my sister, she is out.",
   "Hello. Yes, half my head is shaved. I lost a bet. I will not talk about it."],
  talk:[
   "We bet on a snail. My snail died. It was leading.",
   "The other one is better looking. We have the same face. Explain that to me.",
   "She got the house. We tossed a coin for it. I still think about that coin.",
   "I lost my middle name in a card game. There is just a gap there now.",
   "I am older by eleven minutes, and I have never been allowed to use it.",
   "I have been half of something all my life. I would like to know what I am on my own."],
  love:[
   "I told myself you would not come today. I am glad I was wrong.",
   "You have never once called me by the wrong name.",
   "I do not bet any more. But I would bet on us."],
  sad:[
   "It is quiet with only one of us in the house. I keep waiting for her to finish my sentences.",
   "I let her win the last one. She was already ill, and I knew it."],
  angry:[
   "It was a fair bet and I will pay it. Now leave me alone.",
   "Do not say we are the same. I am the one who paid."]},
 back:[
   "Lost a house and a field on one long night.",
   "Has a scar on the left where the twin has one on the right.",
   "Has not bet on anything since the twin fell ill.",
   "Took the blame for something the twin did, and never said so."]},
{id:"clockhater",n:"No Clocks Here",job:"mender",land:4,age:[40,65],sells:null,st:{"str":2,"wits":1,"charm":-2},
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
   "I found a drawer full of watches under the hill. All stopped at the same second. I closed the drawer.",
   "You can mend most things. A chair, a pump. I will not mend a clock."],
  love:[
   "I do not know how long I have known you. It feels like a good while.",
   "Stay until the fire is low. That is the only time I keep.",
   "I nearly wanted a clock yesterday. I wanted to know how long until you came."],
  sad:[
   "One of them started up in the night. Just four ticks. I sat on the floor until morning.",
   "He died looking at his watch. I put it in with him."],
  angry:[
   "Late? Nobody told me there was a time. Get out of my yard.",
   "You brought one of those into my house. Take it out. Now."]},
 back:[
   "Was a clockmaker's child and smashed the whole window at nineteen.",
   "Buried a father's clocks in one deep hole, all forty.",
   "Can tell the minute exactly without looking and never admits it.",
   "Broke the bell tower in anger and has been paying for it since."]},
{id:"notaste",n:"Cooks Without Tasting",job:"cook",land:null,age:null,sells:["food"],st:{"hands":3,"heart":1,"luck":-1},
 look:{"hair":[5,11],"hairC":"#5a3424","top":11,"topC":["#e6d3a8","#dcc79a"],"pantC":["#6a4a3a","#3f4a6a"],"hat":10,"hatC":"#54667f","body":1,"face":1,"brow":3,"nose":3,"extra":["apron","scar"]},
 likes:["meal","company","fish"],hates:["salt","cold"],
 says:{
  hi:[
   "Sit. Eat. Then tell me honestly what it needs.",
   "You are thin. Is that rude? Eat this and then decide.",
   "Hello. Smell that for me. Is it burning?"],
  talk:[
   "I lost my taste in the fever. One day it was soup, the next day it was only warm.",
   "I cook by sound. Onions hiss, then they mutter, then they are done.",
   "I watch faces. Yours went up on the left. More salt next time.",
   "The kitchen at the inn wanted me once. I had to tell them why not. That was a bad day.",
   "I hate honey. It just sits there being thick, and everybody closes their eyes.",
   "Once I served boiled rope. Nobody said a word. That was a hard winter."],
  love:[
   "Tell me what the pear is like. Slowly. I like it when you look for the word.",
   "I know when something is right by my hands. I knew it when you took one.",
   "I make too much on purpose, so that you have to stay."],
  sad:[
   "I made my gran's soup today. I got it right. I only know because my brother cried.",
   "I put salt on my tongue every morning, just to see."],
  angry:[
   "You left half. Say what was wrong with it. I would rather know.",
   "Who moved my jars? I cannot taste the difference. Do you understand what that means?"]},
 back:[
   "Kept a whole camp fed through a winter on roots and one ham.",
   "Remembers one taste perfectly, which is a stolen plum.",
   "Lost all taste nursing a brother through the fever.",
   "Keeps a list of words people have used for lemon."]},
{id:"malldiver",n:"Dives in Dead Shops",job:"diver",land:null,age:null,sells:["tool","charm"],st:{"spd":2,"luck":2,"heart":-1},
 look:{"hair":[10,4],"hairC":"#3f8f8a","top":5,"topC":["#d5702a","#c9602c"],"pantC":["#4a3a34","#5a4632"],"hat":5,"hatC":"#b0762a","body":4,"face":6,"brow":0,"nose":1,"extra":["goggles","backpack","gloves","bandage"]},
 likes:["find","dark","tool"],hates:["quiet","honey"],
 says:{
  hi:[
   "Shut your eyes, my lamp is still on.",
   "Third floor down there is a whole shop for candles. Only candles. What was wrong with people?",
   "Back in one piece. That is all I ask."],
  talk:[
   "There is a staircase down there that used to move by itself. It carried people who could walk.",
   "I found a plastic man with no head, wearing a very good coat. This coat.",
   "Never go down the hole you like the look of.",
   "They had a room to buy shoes and a room to sit and be sad about the shoes.",
   "Two hundred and six steps. If I count two hundred and seven, I turn round.",
   "There is music on level four. The same nine notes. No power down there. I do not go to level four now."],
  love:[
   "I found a ring down there. I am not saying anything. I am saying I found a ring.",
   "When the lamp went out I thought about you, and then I found the stairs.",
   "I washed this one, because it is for you."],
  sad:[
   "There was a small pair of shoes, still in the box. I closed the lid and came home.",
   "My partner went left. I went right. I still call into the left tunnel."],
  angry:[
   "You took my rope to hang washing? I was on the other end of it.",
   "Do not tell me it is safe. You have never been under it."]},
 back:[
   "Has been deeper than anyone alive and will not say what is there.",
   "Was trapped for three days once and still cannot sleep with the door shut.",
   "Has a map of the whole mall tattooed on one forearm.",
   "Went down first to find a brother and kept going down afterwards."]},
{id:"radiomonk",n:"The Radio Monk",job:"listener",land:null,age:null,sells:null,st:{"wits":2,"heart":2,"str":-1},
 look:{"hair":[9],"hairC":"#5a3424","top":8,"topC":["#a84a2a","#94432c"],"pantC":["#3f4a6a","#3f4f3f"],"hat":0,"body":0,"beard":2,"face":0,"brow":1,"nose":4,"extra":["robe","necklace","satchel"]},
 likes:["night","quiet","sky"],hates:["company","mudlings"],
 says:{
  hi:[
   "Wait. There. Did you hear it? No. Nor did I. Sit down.",
   "Come in. Shut the door, the wind gets in the wires.",
   "I heard you on the path. I hear everything on the path."],
  talk:[
   "I listen from dusk until the battery runs down. Somebody should.",
   "Once I heard a man read out a list of names. It took him four nights. I wrote them all down.",
   "I grew up in a loud house. This is not a sacrifice.",
   "There were six of us. The others wanted an answer. I just like listening.",
   "Somebody up on the ships hums while they work. They leave the button down. I have not told anyone.",
   "At ten past three it goes quiet on every channel. All of them. It lasts for four minutes."],
  love:[
   "I have listened to the whole sky. I would rather hear you put the kettle on.",
   "I did not speak for two years. I am out of practice. Be patient with me.",
   "I leave the set off when you are here. I have not done that for anyone."],
  sad:[
   "The humming stopped last week. I still tune to it.",
   "I answered once. I said, I am here. I still leave a gap after it."],
  angry:[
   "You moved the wire. It took me all summer to find that spot.",
   "I am angry, and I need you to go outside."]},
 back:[
   "Built a small chapel out of old aerials after the others left.",
   "Has a book full of voices, written down word for word.",
   "Heard their own name on the air once, in the middle of the night.",
   "Has a sister on the ships and has never found her voice."]},
{id:"beekeeper",n:"Smells of Smoke and Bees",job:"beekeeper",land:null,age:null,sells:["honey","food"],st:{"heart":2,"hands":1,"spd":-1},
 look:{"hair":[7,3],"hairC":"#b98a4a","top":0,"topC":["#dda032","#cf9128"],"pantC":["#5a4632","#4a3a52"],"hat":1,"hatC":"#5c5a70","body":1,"face":1,"brow":2,"nose":2,"extra":["gloves","scarf"]},
 likes:["sweet","honey","dawn"],hates:["smoke","wind"],
 says:{
  hi:[
   "Walk slowly. They like slow.",
   "There is one on your collar. She is only looking.",
   "Come round the side. The front belongs to them."],
  talk:[
   "You have to tell the bees when somebody dies. If you forget they get offended and leave.",
   "I lost two hives in the frost. I should have wrapped them earlier.",
   "I get stung about twice a week. It is always the same one.",
   "A queen lives five years. A worker gets six weeks in summer. She works herself to death.",
   "The dark honey is from the thorny plants. It is bitter. People come round to it.",
   "They dance to tell each other where things are. I have tried it. People do not follow."],
  love:[
   "I told the bees about you. That is not a small thing where I come from.",
   "They get angry at most people. They are quiet when you are here. So am I.",
   "I saved the first comb of the year for you. Do not tell my brother."],
  sad:[
   "The third hive went quiet in the frost. I still lift the lid.",
   "I had to go out and tell them about my mother. I could not finish it."],
  angry:[
   "Do not swat. Not in my garden. I have told you once.",
   "You can say that again further away from the hives. I am not joking."]},
 back:[
   "Was raised next to a hive wall and sleeps badly in a quiet house.",
   "Lost a farm to a brother and started again with one swarm.",
   "Has a queen named after an old enemy, and is very kind to her.",
   "Walked a swarm nine miles home through the rain."]},
{id:"toughnurse",n:"The Bone Setter",job:"healer",land:null,age:[42,65],sells:null,st:{"hands":2,"heart":2,"charm":-1,"str":1},
 look:{"me":"she","hair":[11,5],"hairC":"#9a94a8","top":11,"topC":["#e6d3a8","#dcc79a"],"pantC":["#3f4f3f","#6a4a3a"],"hat":10,"hatC":"#2f3448","body":3,"face":4,"brow":3,"nose":0,"extra":["apron","satchel","scar"]},
 likes:["root","clay","work"],hates:["thorn","lies"],
 says:{
  hi:[
   "Which bit?",
   "If you can walk in, you can wait. Sit there. Do not bleed on the cat.",
   "Let me see it. No, the one you are hiding."],
  talk:[
   "I set a man's leg once and he asked if he would dance again. I said, could you before? He is still angry.",
   "Everybody is brave until I reach for the needle.",
   "Half of medicine is telling people to drink water in a frightening voice.",
   "I keep every splinter. That jar is the splinters.",
   "I had two years of training before the mud. I tell people it was six.",
   "I have seen inside most of this village. You are all much the same and rather tidy."],
  love:[
   "I have checked your heart three times this month. There was nothing wrong with it.",
   "I look after everybody. I did not notice nobody was doing it back until you brought that soup.",
   "I am tired when I come in, and then you are here, and I am less tired. I thought you should know."],
  sad:[
   "I did everything right. Sometimes you do everything right.",
   "My hands are steady all day. It is about now that they shake."],
  angry:[
   "I told you to rest it for ten days. That was a wall you were lifting. I saw you from the window.",
   "Do not tell me about pain. I was up all night with a girl of nineteen and a baby that would not turn."]},
 back:[
   "Learned doctoring from a book with the last chapter missing.",
   "Has delivered half the people here and brings it up in arguments.",
   "Set her own arm once, by a road, with nobody to help.",
   "Lost one patient she never talks about and visits every winter."]},
{id:"coward",n:"Afraid of Nearly Everything",job:"lamp keeper",land:2,age:null,sells:null,st:{"spd":3,"heart":1,"str":-2},
 look:{"hair":[1,2],"hairC":"#2b1f33","top":2,"topC":["#3f7a45","#4f8a3a"],"pantC":["#4a3a52","#4a3a34"],"hat":2,"hatC":"#cf9128","body":0,"face":5,"brow":0,"nose":3,"extra":["scarf","glasses","lantern"]},
 likes:["glow","company","honey"],hates:["dark","mudlings","under"],
 says:{
  hi:[
   "Oh. It is you. Good. Knock next time.",
   "Come in, quick. Shut it behind you.",
   "I was not hiding. All right, I was. I heard feet."],
  talk:[
   "I keep forty lamps. People think it is a kindness. I cannot stand the dark, that is all.",
   "Moths. People laugh, but what do they want?",
   "I was under the floor for nine days when the mud came. I was seven. I still count the boards.",
   "I ran from a mudling last month and left my brother with it. He has been very decent about it.",
   "You get used to being afraid. It is like a bad knee.",
   "I went into the cellar on my own yesterday. Only the top step. It still counts."],
  love:[
   "I am frightened of most things. Not of you.",
   "I walked here in the dark, on my own. I wanted you to know it was dark.",
   "If you hold my hand, I can go down four steps. Maybe five."],
  sad:[
   "I ran, and they did not. I have been over it a lot of times.",
   "The lamp blew out and I just stood there. I am so tired of just standing there."],
  angry:[
   "No. I am saying no. Give me a minute, I am not used to it.",
   "You jumped out at me. Do not do that. Not to me."]},
 back:[
   "Once ran back into a flooding hall for a stranger and will not discuss it.",
   "Has slept with a lamp on every night since the frost.",
   "Knows every way out of every building for miles.",
   "Stayed home the day everyone else went to the ships."]},
{id:"brave",n:"First Through the Door",job:"guard",land:null,age:null,sells:null,st:{"str":3,"heart":1,"wits":-3},
 look:{"hair":[7,12],"hairC":"#a8482a","top":9,"topC":["#5f7088","#54667f"],"pantC":["#6a4a3a","#3f4a6a"],"hat":0,"body":2,"face":4,"brow":1,"nose":1,"extra":["scar","armplate","bandolier"]},
 likes:["mudlings","under","meat"],hates:["quiet","waiting"],
 says:{
  hi:[
   "Is there trouble? You look like there is trouble.",
   "There you are. All quiet your side?",
   "I fell off the roof. I am fine. The roof will need another day."],
  talk:[
   "People call it brave. I just cannot stand waiting.",
   "I went down to see if it was dangerous. It was. So now we know.",
   "This arm has been broken twice. It tells me about rain now.",
   "I do not know what fear is. My sister says that is not a good thing.",
   "I do not sleep well. If I am up, I walk the wall. So you may as well sleep.",
   "I went into the pond after one of them. It held on. I have never told anyone how long it held on."],
  love:[
   "I would go down any hole there is for you. You only have to say which.",
   "I have a plan. It is that I tell you I like you. I did not get further than that.",
   "My knees went when you came round the corner. They have never gone before."],
  sad:[
   "They were behind me. I did not look back to check. I should have looked back.",
   "I sat outside the old hall all day. I could not go in. Me."],
  angry:[
   "Move. I will not say it again.",
   "I am counting to three. I have never got to three."]},
 back:[
   "Held a cellar door against the mud until eleven people were out.",
   "Cannot swim and has jumped in four times.",
   "Broke a jail wall for a stranger and later learned what they had done.",
   "Sleeps in boots, facing the door."]},
{id:"bitter",n:"Was Going to Be Famous",job:"singer",land:4,age:null,sells:null,st:{"charm":1,"wits":2,"heart":-2},
 look:{"hair":[21,3],"hairC":"#3b2430","top":6,"topC":["#6a3f8f","#573a86"],"pantC":["#4a3a34","#5a4632"],"hat":13,"hatC":"#8a5a34","body":0,"beard":1,"face":5,"brow":2,"nose":4,"extra":["cape","earring"],"cape":"#8a2f48"},
 likes:["story","honey","company"],hates:["children","work"],
 says:{
  hi:[
   "Oh. I thought you were somebody else.",
   "You may sit. I was only running through it.",
   "If you want a song, no. If you want tea, yes."],
  talk:[
   "I was good. I would like you to know that. There is nobody left who can tell you.",
   "I was to sing on the last night. The clocks stopped during the clapping.",
   "There is a poster of me on level two. The mud has come up to the chin.",
   "There was a woman who always sang before me. I hated her. I would give anything to hear her now.",
   "A voice goes if you do not use it. I sing to the wall. It does not cough.",
   "They ask me for the old songs at weddings. They talk all the way through."],
  love:[
   "I sang while I was washing the pot, and you stopped to listen. That was better than the clapping.",
   "I spent my life wanting a thousand people to look. It turns out one is enough.",
   "I was unkind to you yesterday. I get like that when I am afraid of something."],
  sad:[
   "I opened my mouth this morning and nothing came.",
   "My mother came to every show. She sat at the back so I would think it was full."],
  angry:[
   "You talked through it. All of it.",
   "You have never wanted anything in your life. You would not understand."]},
 back:[
   "Sang to a full hall once and to a wall every night since.",
   "Has a trunk of costumes and only one still fits.",
   "Turned down the ships because they would not take the piano player.",
   "Teaches a neighbour's child to sing and takes no money for it."]},
{id:"vain",n:"The Tailor",job:"tailor",land:null,age:null,sells:null,st:{"charm":3,"str":-1,"hands":-1},
 look:{"hair":[3,21],"hairC":"#e0a040","top":7,"topC":["#c9557a","#b84a6e"],"pantC":["#3f4a6a","#3f4f3f"],"hat":0,"body":5,"face":2,"brow":3,"nose":2,"extra":["earring","necklace","scarf"]},
 likes:["find","sweet","company"],hates:["mudlings","work","rain"],
 says:{
  hi:[
   "Do not hug me, I have pins in my mouth.",
   "Come round this side. The light is better.",
   "Who made you that? No, do not tell me. I may know them."],
  talk:[
   "I have the last good mirror for a hundred miles. People come a long way to look, and then they do not like it.",
   "The mud came up to the window, and I was worrying about my shoes. I think of that often.",
   "I was handsome. It is a hard thing to have been.",
   "This coat was a curtain in the old theatre. Good cloth. They knew what they were doing.",
   "I dress properly every day. If I stopped, I think I would stop everything.",
   "There is a child up the hill in a flour sack. I am making her something. She does not know."],
  love:[
   "I forgot to look in the mirror all morning. That is your fault.",
   "I would let you see me ill. I have never let anybody.",
   "When I cut cloth now I cut it for your shoulders. I do not need to measure."],
  sad:[
   "I turned the mirror to the wall today.",
   "My brother and I had the same face. I see him getting older in there."],
  angry:[
   "That was velvet. There is no more velvet. Do you understand?",
   "You can insult the coat or you can insult me. Not both in one day."]},
 back:[
   "Was plain and mocked until fifteen and still sleeps badly before parties.",
   "Lied about being married, for years, out of pride.",
   "Sews a name inside every coat, so that nobody is ever unknown again.",
   "Stayed behind when the ships left and says it was the uniform."]},
{id:"lazy",n:"Tomorrow Will Do",job:"sleeper",land:null,age:null,sells:null,st:{"luck":3,"spd":-3,"str":-1},
 look:{"hair":[1,22],"hairC":"#5a3424","top":0,"topC":["#c08a2e","#b0762a"],"pantC":["#5a4632","#4a3a52"],"hat":1,"hatC":"#3a3f78","body":1,"beard":2,"face":0,"brow":0,"nose":0,"extra":["pipe"]},
 likes:["sweet","rain","quiet"],hates:["work","dawn"],
 says:{
  hi:[
   "You are standing in my sun. It is all right. Sit.",
   "I would get up, but then I would be up.",
   "Morning. Is it? Do not tell me."],
  talk:[
   "I was going to fix that fence. I have been going to fix it since my brother asked me.",
   "I spilled a bag of seed by the wall and left it. Best crop on the hill. I have not told people how.",
   "Everybody here works until dark. Then they die, and somebody else does it.",
   "I dug a well once. I hit water on the first day. I never told anyone, they would expect things.",
   "I worked in the city, before. Sixteen hours. I am having it back.",
   "I sleep in the day because I do not sleep at night. Nobody asks about that."],
  love:[
   "I got up early for you. Look at it. I had forgotten how cold it is.",
   "There is room on this bench. I moved my things.",
   "I would do today for you. Not tomorrow. Today."],
  sad:[
   "There was a thing I kept meaning to say to my brother. I had all the time in the world.",
   "I do not sleep that well, you know. I just lie down a lot."],
  angry:[
   "Do not make me stand up.",
   "You came all this way to shout at me? Sit down and do it properly."]},
 back:[
   "Built the whole village a water pipe, so as not to carry a bucket.",
   "Missed the last ship by an hour and has never said if it was on purpose.",
   "Has a brother who did all the work and is not around to be thanked.",
   "Was the hardest worker on the farm until one particular summer."]},
{id:"dangerface",n:"Kinder Than They Look",job:"animal keeper",land:null,age:null,sells:null,st:{"str":2,"heart":3,"charm":-3},
 look:{"hair":[9,12],"hairC":"#2b1f33","top":9,"topC":["#352f42","#2f3448"],"pantC":["#3f4f3f","#6a4a3a"],"hat":0,"body":2,"beard":4,"face":7,"brow":1,"nose":3,"extra":["scar","tattoo","eyepatch","bandolier"]},
 likes:["pet","sweet","quiet"],hates:["quarrel","meat"],
 says:{
  hi:[
   "Do not worry. I know how I look.",
   "You did not cross the road. Thank you.",
   "Come in. I was feeding the lame one."],
  talk:[
   "The scar was a goose. Everybody guesses war, and I let them.",
   "I say good morning, and people give me their purse. I have walked miles giving purses back.",
   "This one is Button. She has a bad leg. Do you want to hold her? You do.",
   "I went to help at the school. The teacher asked me, very politely, to stand further back.",
   "The tattoo is my mother's name. It is the only writing I have of it.",
   "I knit. It is good for the hands. They were shaking, before."],
  love:[
   "You looked at me and did not look away. I went home and sat down for a bit.",
   "I made you a scarf. It has rabbits on it. You can say if it is too much.",
   "I am not good with words. I fixed your gate in the night. It is the same thing."],
  sad:[
   "Button died. She was just a rabbit. She was not just a rabbit.",
   "A mother pulled her little one across the road today. I was carrying eggs."],
  angry:[
   "You kicked that dog. Do it again and see.",
   "I do not fight any more. I am asking you to help me not fight."]},
 back:[
   "Was paid to be frightening for ten years and never laid a hand on anyone.",
   "Has a grown daughter in the Terraces and has never dared to knock.",
   "Caught a robber once and gave him work.",
   "Learned to knit from the widow of an old enemy."]},
{id:"bookkeep",n:"Counts Everything",job:"clerk",land:null,age:null,sells:null,st:{"wits":3,"charm":-2,"hands":1},
 look:{"hair":[20,2],"hairC":"#9a94a8","top":5,"topC":["#2f4272","#3a3f78"],"pantC":["#4a3a52","#4a3a34"],"hat":0,"body":0,"face":3,"brow":2,"nose":1,"extra":["glasses","book","satchel"]},
 likes:["seeds","quiet","work"],hates:["liars","wind"],
 says:{
  hi:[
   "You are my fourth visitor since the frost. The second was you as well.",
   "Four hundred and twelve. Give me a moment to write that down. Hello.",
   "Sign the book, please. Everybody signs the book."],
  talk:[
   "There were eleven thousand people in this valley. I have the old list. I have crossed out the ones I am sure of.",
   "I counted the ships again. There is one more than there should be.",
   "Someone has a teaspoon of mine. I know who. I am giving them time.",
   "Everybody says roughly. Roughly is how you run out of flour in February.",
   "Nobody here knows their own birthday any more. I give people one, if they ask.",
   "Numbers stay where you put them. I find that a comfort."],
  love:[
   "I lost count today. I heard you laughing in the next room.",
   "I wrote down two for supper this morning, without thinking. Two.",
   "I have added this up every way I know. I would like to ask you to stay."],
  sad:[
   "One less at the table. The sum is easy. I keep doing it again.",
   "I have the date of everything and I would give the lot back for one afternoon."],
  angry:[
   "That is three times now. I have the dates.",
   "You owe twelve seeds, one apology and a teaspoon."]},
 back:[
   "Kept a ledger through the whole mud, including the wet pages.",
   "Knows exactly how many people are left and tells nobody.",
   "Found a missing person by checking who had stopped taking bread.",
   "Sleeps badly on odd nights."]},
{id:"gambler",n:"One More Hand",job:"card player",land:null,age:null,sells:null,st:{"luck":3,"wits":1,"heart":-1},
 look:{"hair":[21,10],"hairC":"#2b1f33","top":5,"topC":["#8a2f48","#7a2a3a"],"pantC":["#6a4a3a","#3f4a6a"],"hat":7,"hatC":"#573a86","body":0,"beard":1,"face":6,"brow":3,"nose":4,"extra":["earring","necklace"]},
 likes:["find","company","night"],hates:["work","book"],
 says:{
  hi:[
   "Sit down. We are only playing for buttons.",
   "Close the door, would you? The lamp is low.",
   "You have a good face for cards. It gives nothing away."],
  talk:[
   "I won this coat from a man who needed it. I think about that in the winter.",
   "There is a moment before the card turns when nothing has gone wrong yet. That is all it ever was.",
   "I had a house. I had it until about four in the morning.",
   "My wife did not shout. She put her ring on the table and said, go on then.",
   "Money was only paper, you know. I ruined two families over paper.",
   "Always leave the table with your boots. That is all the wisdom I have."],
  love:[
   "I stopped playing at nine last night. I wanted to be awake for today.",
   "I have had luck before. I never had anything I was afraid to lose.",
   "I have been trying to ask you something for a week. I can bluff anybody but you."],
  sad:[
   "I put up my father's ring. I was so sure. You should have seen how sure I was.",
   "It is very quiet after you lose. People are kind. I hate that part."],
  angry:[
   "Turn out your sleeve. I taught half this town that trick.",
   "You do not call a person a cheat at their own table. Not when it is true."]},
 back:[
   "Won a church in a card game and gave it back the next day.",
   "Owes a debt to somebody on the ships who cannot come and collect.",
   "Has the same losing ticket in every coat.",
   "Has a son who plays, and is good at it, and that is the worst of it."]},
{id:"birdvoice",n:"Keeper of the Crows",job:"bird keeper",land:null,age:null,sells:null,st:{"heart":1,"wits":1,"luck":1},
 look:{"hair":[22,1],"hairC":"#2b1f33","top":10,"topC":["#352f42","#2f3448"],"pantC":["#4a3a34","#5a4632"],"hat":0,"body":4,"face":3,"brow":0,"nose":2,"extra":["shawl","necklace","staff"]},
 likes:["float","meat","wind"],hates:["company","cages"],
 says:{
  hi:[
   "They told me you were coming. They said shorter.",
   "Leave the shiny thing on the post. They will bring you something for it.",
   "Stand still a moment. Let them look at you."],
  talk:[
   "A crow never forgets a face. There is a man at the mill they have hated for nine years. I have started to wonder what he did.",
   "They bring me things from places I cannot get to. Buttons. Glass. Last week, a key.",
   "That one is called Judge. Do not eat in front of Judge.",
   "Before the mud came, every bird on the hill went up at once. Watch the birds, not the bells.",
   "They hold a funeral when one falls. They stand round and nobody speaks. We could learn it.",
   "My grandfather kept them to find water. They always know."],
  love:[
   "They left a ring on your sill, and I swear I did not ask them to.",
   "Judge let you stand next to me. He does not let anybody.",
   "I have talked more to birds than to people. You are harder. You answer."],
  sad:[
   "Judge has not come for three mornings. I put the egg out anyway.",
   "They flew over the ice and I could not. I waved until my arm hurt."],
  angry:[
   "They know where you live now. That is not a threat. It is just true.",
   "Say that to me again, without the shouting."]},
 back:[
   "Was kept alive by what the crows dropped, one winter as a child.",
   "Knows who burned the mill, because of something a crow brought.",
   "Lives in a tower and pulls the ladder up at night.",
   "Has not cut the string on the last cage, and will not say why."]},
{id:"innkeeper",n:"Knows Everybody's Business",job:"innkeeper",land:null,age:null,sells:["food","story"],st:{"charm":3,"heart":1,"spd":-2},
 look:{"hair":[5,20],"hairC":"#a8482a","top":11,"topC":["#c23f38","#b5353f"],"pantC":["#3f4a6a","#3f4f3f"],"hat":0,"body":3,"face":1,"brow":1,"nose":0,"extra":["apron","necklace"]},
 likes:["company","meal","story"],hates:["quiet","book"],
 says:{
  hi:[
   "Sit down, sit down. You look like you have walked.",
   "There you are! I heard you were dead. You look well.",
   "Same as last time? You did not finish it last time."],
  talk:[
   "I never repeat gossip. So listen carefully the first time.",
   "Two people came in separately and left separately, at the same time, in the same scarf.",
   "I know who is in love and who is in debt. It is often the same person.",
   "The door is not locked at night. Somebody walked in half frozen once, and I have not locked it since.",
   "I had a man stay seven years. He said, just the one night. I found his wife's letter after he died.",
   "People will tell you anything if you are wiping a table."],
  love:[
   "I keep your chair free. People have started to notice. Let them.",
   "I know a hundred stories about other people. I would like one with me in it.",
   "Stay after the others go. I will not make you wash up."],
  sad:[
   "Table six is empty. Nobody sits there now. I have not told them not to.",
   "Everyone tells me everything. Nobody has ever asked me anything back."],
  angry:[
   "I will not have shouting. If you must fight, do it quietly and let me hear.",
   "Barred. Until Thursday. And I am telling your mother."]},
 back:[
   "Started a feud with one careless sentence and has been trying to end it since.",
   "Kept forty strangers alive through a mud winter on turnips.",
   "Has a locked room upstairs and changes the subject.",
   "Was once the shyest child on the quay."]},
{id:"stonesitter",n:"Sits With the Stone",job:"sitter",land:null,age:null,sells:null,st:{"heart":2,"wits":1,"spd":-2},
 look:{"hair":[13,3],"hairC":"#5a3424","top":8,"topC":["#5a6f35","#4c6440"],"pantC":["#5a4632","#4a3a52"],"hat":0,"body":3,"beard":4,"face":0,"brow":2,"nose":3,"extra":["robe","necklace"]},
 likes:["song","quiet","rain"],hates:["work","clocks"],
 says:{
  hi:[
   "Quiet, please. Sit, if you like.",
   "The left side is warmer. I do not know why.",
   "I thought I heard you. It gets very still up here."],
  talk:[
   "It spoke once. I was twenty. I had asked it something I should not have asked.",
   "My father sat here before me, and his aunt before him. Somebody always has.",
   "Its eyes were shut when I first came. I know that is a hard thing to believe.",
   "The birds do not land on it.",
   "I used to be in a hurry. I cannot remember what it was about.",
   "They were here before the city. The city was built around them, very carefully."],
  love:[
   "I come down the hill for you. I do not come down for much.",
   "I have sat by a stone for six years, and I never wanted anyone to sit closer.",
   "I missed an evening up there because of you. I waited to feel bad about it."],
  sad:[
   "I gave it my best years. My sister had four children in that time. I have met one.",
   "I asked it about my mother. It did not answer. That was an answer."],
  angry:[
   "You carved your name in it. Go home. I would wash your hands first.",
   "I am slow to anger. I have been working on this one since spring."]},
 back:[
   "Was a messenger who ran forty miles a day before sitting down.",
   "Can go two days without a word.",
   "Heard something from the stone once and has never repeated it.",
   "Walked away from a family once to come here."]},
{id:"inventor",n:"The Tinkerer",job:"tinkerer",land:null,age:null,sells:null,st:{"wits":3,"hands":1,"luck":-2},
 look:{"hair":[22,8],"hairC":"#b98a4a","top":1,"topC":["#c08a2e","#b0762a"],"pantC":["#3f4f3f","#6a4a3a"],"hat":5,"hatC":"#b5353f","body":0,"face":6,"brow":3,"nose":1,"extra":["goggles","toolbelt","gloves","bandage"]},
 likes:["tool","find","pop"],hates:["quiet","rain"],
 says:{
  hi:[
   "Stand over there while I turn it on. Further.",
   "Hold this. Do not let the two ends touch.",
   "Good timing. I need somebody with a third hand."],
  talk:[
   "This one was meant to pump water. It gets hot instead. So now it is a stove.",
   "It has not failed. I just do not know yet what is wrong with it.",
   "My uncle taught me. He had more ideas than sense. It killed him in the end.",
   "They had machines that thought. I have one of the boards here. I cannot even find where the thinking went in.",
   "I sold a bad pump to a family once. I walked eleven miles to take it back.",
   "I work at night. In the day everybody wants their kettle mended."],
  love:[
   "I built you a lamp. It is a plain one. It will not break.",
   "I have taken apart everything I ever loved, to see how it went. Not you.",
   "I forgot to eat today, and then I remembered you were coming."],
  sad:[
   "It worked. It worked the first time, and there was nobody in the room.",
   "I sold the good one for bread. I never got another to run like it."],
  angry:[
   "You turned it off. It took me nine days to get it to that heat.",
   "Who touched this? Somebody has put grease in it. Who?"]},
 back:[
   "Lost the hearing in one ear to an early engine.",
   "Built the pump that saved a village, and somebody else got the credit.",
   "Has been working on one machine for six years and keeps it under a sheet.",
   "Got a dead ship's horn working and was asked never to do it again."]},
{id:"storyteller",n:"Never the Same Way Twice",job:"storyteller",land:null,age:[55,72],sells:null,st:{"charm":2,"wits":2,"spd":-2},
 look:{"hair":[13,7],"hairC":"#e9e4ee","top":7,"topC":["#743a6a","#84406a"],"pantC":["#4a3a52","#4a3a34"],"hat":3,"hatC":"#b84a6e","body":1,"beard":5,"face":1,"brow":0,"nose":4,"extra":["shawl","staff","necklace","wrinkles"]},
 likes:["fire","company","story"],hates:["clocks","liars"],
 says:{
  hi:[
   "You are just in time. I have only started.",
   "Bring a log. Stories eat wood.",
   "I hoped you would come. It is a thin crowd tonight."],
  talk:[
   "The wolf wins tonight. He lost yesterday. It is only fair.",
   "They ask for the mud story. I tell them the one before it, about the city. They get bored. They should not.",
   "If they ask whether it is true, you told it right.",
   "The empire had a story about people who would come after. I have only found the first page.",
   "Do not tell a sad one to hungry people. They have enough.",
   "I forgot an ending once, in front of forty people. A little girl gave me one. I still use it."],
  love:[
   "I have started putting you in them. Nobody has noticed yet.",
   "I can do kings and storms. I do not know how to say a plain thing to you.",
   "I tell better when you are there. I looked for you tonight before I began."],
  sad:[
   "Nobody came to the fire. I told it anyway.",
   "There is one I cannot tell. It is about a boy, and it is short."],
  angry:[
   "You told them the ending. They walked four miles to hear that ending.",
   "I will remember you said that. Remembering is my trade."]},
 back:[
   "Kept nine children calm in a dark cellar with one story, for six days.",
   "Remembers every story and has lost most of a childhood.",
   "Has a brother who tells the same stories better.",
   "Did not speak until the age of six."]},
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
   "I polish the buttons on Sundays. Orrin used to do his with spit.",
   "In thirty years I turned one man away. I still do not know if I was right.",
   "An order is a kind of company."],
  love:[
   "You may pass. You may always pass.",
   "I looked behind me today, at the house. Thirty years I have only looked out.",
   "If I ever take this coat off, I would like you to be there."],
  sad:[
   "It is the day we lost the bridge. I will stand a bit longer tonight.",
   "I can say all their names. I get to the ninth and have to start again."],
  angry:[
   "You came in over the wall. There is a gate. I am standing in it.",
   "I have never raised this staff to a friend. Do not make me start."]},
 back:[
   "Held a bridge for a day so that a village could walk away.",
   "Has a letter with new orders and is afraid to open it.",
   "Was the only one of eleven to come home.",
   "Writes a report every night and puts it in a drawer."]},
{id:"runaway",n:"Always Half Packed",job:"messenger",land:null,age:null,sells:null,st:{"spd":3,"wits":1,"heart":-1},
 look:{"hair":[10,1],"hairC":"#5a3424","top":14,"topC":["#5a6f35","#4c6440"],"pantC":["#4a3a34","#5a4632"],"hat":9,"hatC":"#94432c","body":4,"face":5,"brow":2,"nose":0,"extra":["backpack","satchel","scarf"]},
 likes:["wind","find","quiet"],hates:["walls","company"],
 says:{
  hi:[
   "I was just going. No, you can stay. I am always just going.",
   "Do you know another way out of here? I ask everywhere.",
   "You found me. I did not think anybody was looking."],
  talk:[
   "One bag. If it does not fit in one bag, I do not want it.",
   "I have left nineteen places. I was right about seventeen.",
   "I sleep with my boots facing the door.",
   "People ask what I am running from. I was sixteen. It was my father. It is not a mystery.",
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
   "Do not stand between me and the door. I am asking you.",
   "Every place says stay. Then the store runs low, and they look at me."]},
 back:[
   "Left home at sixteen through a window and has not been back.",
   "Carries a front door key to a house that is under the mud.",
   "Delivered a love letter eight years late. The two of them are married now.",
   "Has a mother who still sets a plate."]},
{id:"bossgran",n:"The Headwoman",job:"headwoman",land:null,age:[60,72],sells:null,st:{"wits":2,"charm":2,"str":-2},
 look:{"me":"she","hair":[5],"hairC":"#e9e4ee","top":4,"topC":["#743a6a","#84406a"],"pantC":["#3f4a6a","#3f4f3f"],"hat":3,"hatC":"#54667f","body":1,"face":4,"brow":3,"nose":3,"extra":["wrinkles","shawl","staff","glasses"]},
 likes:["work","meal","children"],hates:["mess","lies"],
 says:{
  hi:[
   "Wipe your feet. Now, hello.",
   "You took your time. I have been cross since breakfast.",
   "Good. You have hands. Carry that."],
  talk:[
   "Nobody voted. Somebody had to know where the ladles were.",
   "I have buried two husbands. The first one was the love of my life. The second one could cook.",
   "We were nine to a room when I was small. I never slept so well.",
   "I do not give advice. I tell people what to do.",
   "They say I am hard. I shared out the food in the bad winter. Somebody has to be hard to do that.",
   "That boy needs a haircut and a purpose. I have scissors."],
  love:[
   "I have been told I am difficult. You just moved your chair closer.",
   "I do not need looking after. You may do it anyway, on Thursdays.",
   "Sit down. I am going to say something kind, and I do not want it repeated."],
  sad:[
   "I still cook for nine.",
   "It was easier when I was angry."],
  angry:[
   "I have a long memory, and I know your grandmother.",
   "Do not sigh at me. I invented that sigh."]},
 back:[
   "Stopped a riot by walking into the middle and asking who was hungry.",
   "Made one choice about the food in the bad winter that she will not speak of.",
   "Was the wild one of seven sisters. She is the only one left.",
   "Keeps every tooth her children ever lost in a tea tin."]},
{id:"glassmaker",n:"Turns Sand Into Windows",job:"glassmaker",land:1,age:null,sells:["furniture","charm"],st:{"hands":3,"str":1,"charm":-1},
 look:{"hair":[11,4],"hairC":"#a8482a","top":11,"topC":["#a84a2a","#94432c"],"pantC":["#5a4632","#4a3a52"],"hat":5,"hatC":"#b0762a","body":2,"beard":2,"face":0,"brow":0,"nose":1,"extra":["apron","goggles","gloves","scar"]},
 likes:["ember","fire","dawn"],hates:["wind","children"],
 says:{
  hi:[
   "Do not touch the orange one. Or the one that used to be orange.",
   "Come and look through this one. Tell me if you see a line in it.",
   "Shut the door. The draught cracks them."],
  talk:[
   "It is only sand. People forget that. Sand and a great deal of wood.",
   "You get one breath to do it right. I like that. There is no going back to fuss.",
   "I burned this arm on my first bottle. I still have the bottle. It is a bad bottle.",
   "Three houses here have windows now. The old woman at the end cried. She had not seen her own garden from bed in ten years.",
   "They had towers made only of glass. I have dug up the floor of one. It goes on for half a mile.",
   "The salt here turns it green. I used to fight it. Now people ask for the green."],
  love:[
   "I made a cup for you nine times. The first eight were good. This one is right.",
   "Hold your hand up to the pane. I want to see it with the light behind it.",
   "I look through things all day. Then you come in, and I look at you."],
  sad:[
   "The big one cracked in the night. Four weeks of work. I heard it go.",
   "I had a girl to help me. She was better than I am. She went on the ships."],
  angry:[
   "You slammed the door. Look at the shelf. Look at it.",
   "I have been standing next to that fire since four. Pick another day."]},
 back:[
   "Made the last window put into the church, and hid a name in it.",
   "Has not blown one good piece since the apprentice left, and says it is the sand.",
   "Lost a brother in the furnace house and built the new one alone.",
   "Lost an apprentice to the ships and saves the good blowpipe."]},
{id:"sleepless",n:"Has Not Slept Since Spring",job:"night watch",land:2,age:null,sells:null,st:{"wits":2,"str":-1,"luck":-1},
 look:{"hair":[1,3],"hairC":"#2b1f33","top":14,"topC":["#743a6a","#84406a"],"pantC":["#3f4f3f","#6a4a3a"],"hat":0,"body":4,"face":5,"brow":1,"nose":4,"extra":["lantern","book"]},
 likes:["moon","night","glow"],hates:["clocks","company"],
 says:{
  hi:[
   "Is that you? Come into the light.",
   "Morning. No, it is not, is it?",
   "Oh good, a person. I have been talking to the coat stand."],
  talk:[
   "At four in the morning the ground clicks, like a stove cooling. Nobody else is up to hear it.",
   "I sleep an hour, sometimes two. It has been like this since the spring.",
   "I tried warm milk. I tried work. I tried the doctor's powder and slept for a day and dreamed the whole time.",
   "I know who walks at night. There are four of them. Two of them think nobody knows.",
   "I do the watch because I am up anyway. They think it is good of me.",
   "When I shut my eyes I hear the last clock. Not the ticking. The stop."],
  love:[
   "I slept. For an hour, on your shoulder. I did not want to say in case it stopped working.",
   "The nights used to be the long part. Now I use them to think of things to tell you.",
   "Stay and talk until I drop off. It does not matter what about."],
  sad:[
   "I dreamed for a second, and she was in it, and I woke up.",
   "I am so tired that I put the kettle on this morning with nothing in it."],
  angry:[
   "I have had no sleep. Say it tomorrow.",
   "Do not tell me to try lying down."]},
 back:[
   "Was on watch the one night it mattered, and nodded off.",
   "Has read every book in the village twice, including the one on drains.",
   "Slept through the birth of a child, once, and was not forgiven.",
   "Leaves a lamp in the window for anybody else who is up."]},
{id:"tallshy",n:"Too Tall for the Door",job:"fruit picker",land:null,age:null,sells:null,st:{"str":1,"charm":-1,"heart":2},
 look:{"hair":[0,2],"hairC":"#b98a4a","top":2,"topC":["#4f86b8","#3f78aa"],"pantC":["#4a3a52","#4a3a34"],"hat":0,"body":5,"face":5,"brow":2,"nose":2,"extra":["freckles","scarf"]},
 likes:["quiet","fruit","pet"],hates:["company","under"],
 says:{
  hi:[
   "Hello. Sorry, I was miles away.",
   "I saw you coming from the bridge. I should have waved.",
   "Mind the beam. No, you are all right. It is only me."],
  talk:[
   "I have a dent here from the door, and a dent here from the other door.",
   "People ask how the weather is up there. They have been asking since I was twelve.",
   "I do the high branches. Nobody else can reach, so nobody else sees how bad the rot is this year.",
   "I folded myself into the back row for the painting. You can see one knee.",
   "I sleep corner to corner.",
   "They hid me in a chimney when the mud came. I was in there two days. I grew up in small places."],
  love:[
   "You talk to me as if I am an ordinary size.",
   "I raised the door. I said it was for me. I was thinking of you coming through it.",
   "I am always bending down for people. I would like to just stand next to you."],
  sad:[
   "They were laughing, and then I came in, and then they were polite.",
   "My back hurts all the time now. I am twenty-six."],
  angry:[
   "I do not raise my voice, because people get frightened. Do not make me.",
   "Do not call me that. My brother called me that."]},
 back:[
   "Grew a foot in one winter and has not trusted winter since.",
   "Was hidden in a chimney for two days as a child while the mud went by.",
   "Pulled a bell ringer off a falling tower.",
   "Is building a house, slowly, with high doors."]},
{id:"smallfierce",n:"The Digger",job:"digger",land:null,age:null,sells:null,st:{"str":2,"spd":2,"charm":-2},
 look:{"hair":[12,8],"hairC":"#c8553a","top":5,"topC":["#a84a2a","#94432c"],"pantC":["#6a4a3a","#3f4a6a"],"hat":0,"body":0,"face":4,"brow":3,"nose":0,"extra":["earring","scar","toolbelt","tattoo"]},
 likes:["thorn","meat","find"],hates:["rules","waiting"],
 says:{
  hi:[
   "What? Say it to my face.",
   "Before you say anything, I have had a long morning.",
   "You. Good. Grab the other end."],
  talk:[
   "I go down the holes nobody else fits. So I am the one who finds them. The people, I mean.",
   "He said, look, they have sent a child. He does not say it now.",
   "I had a big brother. He used to stand in front of me. I told him to stop, and he did, and that was the year he died.",
   "I do not have a temper. I just cannot stand to see somebody pushed about.",
   "I carry a brick. It is not for anything. I just feel better.",
   "I moved that boulder. It took a week. He said I could not."],
  love:[
   "I am not good at this. I like you. There.",
   "I would fight anybody for you. I do not know another way to say it.",
   "You can put your arm round me. Nobody else has ever been told that."],
  sad:[
   "I am not crying. I am angry, and it has gone the wrong way.",
   "They picked teams at the river again. I am thirty years old and it still works."],
  angry:[
   "Do not laugh. Do not.",
   "I counted to ten. You are still here."]},
 back:[
   "Dug out a trapped mule alone, by hand, over two days.",
   "Lost the end of a finger to a mudling and went back for the shovel.",
   "Started fighting at five, for a good reason.",
   "Sends half of everything earned to a brother's widow."]},
{id:"apology",n:"Sorry About Everything",job:"letter writer",land:null,age:null,sells:null,st:{"heart":3,"str":-1,"luck":-1},
 look:{"hair":[2,0],"hairC":"#3b2430","top":0,"topC":["#e6d3a8","#dcc79a"],"pantC":["#4a3a34","#5a4632"],"hat":0,"body":1,"face":5,"brow":0,"nose":3,"extra":["glasses","satchel"]},
 likes:["company","sweet","meal"],hates:["quarrel","thorn"],
 says:{
  hi:[
   "Sorry. Hello. You first.",
   "Is this a bad time? I can come back.",
   "Was I in the way? I am sorry about that."],
  talk:[
   "My father had a temper. You learn to say sorry before you know what for.",
   "Somebody stood on my foot at the market, and I apologised to them. I was angry all the way home.",
   "I write letters for people who cannot. The angry ones are hard. I keep making them polite.",
   "A woman had me write to her son for six years. He is dead. She knows. She likes to do it.",
   "The mud was not my fault. I have been told so. I would just like it in writing.",
   "I agreed to three things this morning that I do not want to do."],
  love:[
   "I am not sorry I met you. I do not say that about many things.",
   "I love you. I had a longer letter, but that was the only line in it that was mine.",
   "You made me angry, and I told you, and you stayed. I did not know people did that."],
  sad:[
   "I said sorry to her for years. I never said what for. I think she wanted to know what for.",
   "I say I do not mind. I do mind. I have minded for years."],
  angry:[
   "No. I am not sorry. Give it back.",
   "I would like you to leave. No, I will not say please."]},
 back:[
   "Took the blame for a fire at twelve and never put it right.",
   "Writes love letters for half the village and has never sent one.",
   "Has one angry letter in a drawer, finished, stamped, and never sent.",
   "Carries spare gloves in case a stranger is cold."]},
{id:"seedthief",n:"Pockets Full of Seeds",job:"seed trader",land:null,age:null,sells:["seeds","story"],st:{"hands":2,"luck":2,"heart":-1},
 look:{"hair":[6,1],"hairC":"#5a3424","top":3,"topC":["#5a6f35","#4c6440"],"pantC":["#3f4a6a","#3f4f3f"],"hat":8,"hatC":"#9f5a42","body":0,"face":6,"brow":1,"nose":1,"extra":["satchel","gloves","freckles"]},
 likes:["seeds","sweet","night"],hates:["rules","walls"],
 says:{
  hi:[
   "These were in my pocket when I got here. All of them.",
   "Hello. You should do up that bag.",
   "Whatever they told you, it was hanging over the fence."],
  talk:[
   "They had a whole room of seeds under the old school, and they were letting it rot. So yes. I took them.",
   "I have never stolen a loaf. I do have standards. They are about bread.",
   "Best way to hide a seed is to plant it.",
   "That tree came out of a glass case in a museum. It had been waiting two hundred years for somebody with no manners.",
   "I was hungry as a child. I look at a fence and my hands start on their own.",
   "Somebody robbed me last month. Took everything. Beautiful work. I left a note."],
  love:[
   "I put something in your pocket. I have never done it that way round before.",
   "I could have taken anything from your house. I went home with nothing and could not sleep.",
   "This is the first one that ever came up for me. I want it to be yours."],
  sad:[
   "They locked the gate. They never used to. That was me. I did that to them.",
   "I took one from a grave once. It never came up."],
  angry:[
   "I did not take it. This time I did not, and nobody will ever believe it.",
   "You searched my bag while I was asking how your mother was."]},
 back:[
   "Got into the last seed bank and came out with one walnut.",
   "Has a wanted poster and thinks the nose is unfair.",
   "Keeps a garden nobody has been shown.",
   "Was caught once, by a seven-year-old, and pays rent on it in plums."]},
{id:"judge",n:"The Judge",job:"judge",land:4,age:[52,70],sells:null,st:{"wits":3,"heart":-1,"spd":-2},
 look:{"hair":[20,5],"hairC":"#9a94a8","top":8,"topC":["#352f42","#2f3448"],"pantC":["#5a4632","#4a3a52"],"hat":0,"body":3,"face":3,"brow":2,"nose":4,"extra":["glasses","robe","book","wrinkles"]},
 likes:["meal","quiet","story"],hates:["liars","quarrel"],
 says:{
  hi:[
   "Name and complaint. Then sit.",
   "Sit down. Take your time. Most people lie in the first minute.",
   "You again. Whose goat is it this time?"],
  talk:[
   "In thirty years I have found that both of them started it.",
   "Two brothers, one cart. I gave it to neither of them. They have not spoken to me since, but they speak to each other.",
   "The old law was forty thousand pages. I kept six.",
   "Never judge before lunch. I gave a man six years once, and I had a headache.",
   "People do not want what is fair. They want someone to say it hurt.",
   "I ruled against myself in March. I am appealing."],
  love:[
   "I am meant to hear both sides. With you I have stopped listening for the other one.",
   "I do not trust quick feelings. I have waited a year to be sure. I am sure.",
   "I am not a warm person. I know that. But here is my hand."],
  sad:[
   "I was wrong once in a way that could not be mended. I keep the paper in my coat.",
   "I hear everybody's troubles all day, and then I go home and nobody asks."],
  angry:[
   "Order. I will have you put out, and it is raining.",
   "I have been lied to by better people."]},
 back:[
   "Sent an innocent person over the ridge and has looked for them ever since.",
   "Ended a war over a ditch by filling in the ditch.",
   "Grew up in a house where nobody ever said who was right.",
   "Has a brother who once asked for a favour in court and was refused."]},
{id:"peacock",n:"Wears It All at Once",job:"ragman",land:null,age:null,sells:["charm","furniture"],st:{"charm":2,"luck":1,"wits":-1},
 look:{"hair":[6,12],"hairC":"#d9709a","top":3,"topC":["#dda032","#cf9128"],"pantC":["#3f4f3f","#6a4a3a"],"hat":4,"hatC":"#4c6440","body":1,"face":2,"brow":3,"nose":2,"extra":["cape","necklace","earring","gloves"],"cape":"#c23f38"},
 likes:["find","company","song"],hates:["quiet","rules"],
 says:{
  hi:[
   "You are wearing one coat? On a day like this?",
   "Come in and feel this. That is real wool.",
   "That is a good hat. Whoever made it is dead now, I should think."],
  talk:[
   "One pocket is sweets, one is pins, one I have never got to the bottom of.",
   "This came off a queen. We were careful with her. We put her back.",
   "Everybody went about in grey after the mud. I could not bear it. I began dyeing in the second winter.",
   "They laugh at me on the road, and then they ask what it costs.",
   "Do not keep it for best. I have cleared a lot of houses. The best is always still in the drawer.",
   "I had six people sleep in this shop in the frost, under the curtains."],
  love:[
   "I took off the top four so that you could see me. That is a lot. That is nearly all of me.",
   "I gave you the blue scarf. I do not give the blue away.",
   "You saw me in my work shirt, and you did not seem to mind."],
  sad:[
   "I wore black today. It was hers. It does not go with anything.",
   "I am quite small under all this. People are surprised."],
  angry:[
   "That is not a rag. That is a sleeve. Give it here.",
   "You have no eye, and you are proud of it."]},
 back:[
   "Has the wedding dress of somebody who never came for it.",
   "Dressed a whole wedding from one buried shop.",
   "Was sent to school in a sack as a child and swore an oath about it.",
   "Learned the trade from a sister and quarrelled with her over it."]},
{id:"treewoman",n:"The Forester",job:"forester",land:2,age:null,sells:null,st:{"hands":2,"str":1,"charm":-1},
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
   "There is no birch north of the river. There used to be. I am trying to bring it back.",
   "People want shade by Friday."],
  love:[
   "I put in two saplings by the wall. Close, but not too close. They will meet in about twenty years.",
   "I am slow. I would like you to know that I am on my way.",
   "I let you carve one letter in the old oak. I have broken a man's axe over less."],
  sad:[
   "The big one came down in the wind. I had my hand on her when she went.",
   "I will not see this one flower. I water it as if I will."],
  angry:[
   "You nailed a sign to him. A tree that age.",
   "I could put a root through your floor by autumn. I know a few."]},
 back:[
   "Lived eight months up a tree to stop somebody chopping it.",
   "Married once, under a pear tree, and kept the pear tree.",
   "Can name any wood from the sound it makes when knocked.",
   "Carries an acorn from a forest that is now all mud."]},
{id:"greedy",n:"The Trader",job:"trader",land:4,age:null,sells:["seeds","clay","tool"],st:{"wits":2,"luck":1,"heart":-3},
 look:{"hair":[20,21],"hairC":"#2b1f33","top":5,"topC":["#3f7a45","#4f8a3a"],"pantC":["#6a4a3a","#3f4a6a"],"hat":13,"hatC":"#2f7f7a","body":3,"beard":1,"face":3,"brow":1,"nose":3,"extra":["glasses","necklace","gloves"]},
 likes:["gold","find","honey"],hates:["children","story"],
 says:{
  hi:[
   "Looking is free. Looking for a long time is not.",
   "Buying or selling?",
   "Good to see you. Hands where I can see them."],
  talk:[
   "I have sixteen spoons. I eat with my hands so they do not wear out.",
   "Somebody dies, and people bring flowers. I bring a cart. Somebody has to clear the house.",
   "I had a friend. He wanted to borrow things.",
   "I bought a hill. It just sits there. It is the best thing I own.",
   "They say you cannot take it with you. I know. I still have nobody to leave it to.",
   "I gave a coin to a beggar once. I think about it most nights."],
  love:[
   "Here. Take it. No, for nothing. Quick, before I hear myself.",
   "I was counting what I have, and I stopped halfway to come and see you. I have never stopped halfway.",
   "I would give you half. I have never said the word half before. I practised it on the way."],
  sad:[
   "I had it all out on the table today, all of it, shining. There was nobody to show.",
   "My sister asked me for a sack of flour in the hard year. I named a price."],
  angry:[
   "Thief. No. Wait. It was in the other drawer.",
   "You will get nothing from me. You can have that in writing. The paper is extra."]},
 back:[
   "Starved as a child next door to a full barn.",
   "Once bought a man's name and still uses it on Sundays.",
   "Has a sister who will not say hello.",
   "Sleeps on a mattress full of coins and has a terrible back."]},
{id:"mudfriend",n:"Will Not Kill a Mudling",job:"mud nurse",land:null,age:null,sells:null,st:{"heart":3,"luck":1,"wits":-1},
 look:{"hair":[22,7],"hairC":"#5a3424","top":7,"topC":["#b0603f","#9f5a42"],"pantC":["#4a3a34","#5a4632"],"hat":0,"body":1,"face":1,"brow":2,"nose":1,"extra":["shawl","necklace","bandage","freckles"]},
 likes:["mudlings","clay","rain"],hates:["thorn","jaw"],
 says:{
  hi:[
   "Do not step there. One of them has gone to ground.",
   "Shut the door gently. Loud noise frightens them.",
   "You smell of thorns. They will not come near while you are here."],
  talk:[
   "They only bite when you hit them. So do I.",
   "They walk to the same corner every night and stop. There was a street there once. I looked it up.",
   "One of them had a wedding ring on, deep in the clay. I have not told many people that.",
   "I draw them maps. They take the paper. I do not know what they do with it, but they walk off slower.",
   "I had one in the cellar all winter. It stood facing the wall. In spring it went.",
   "When it rains, more of them come up. Same as my family."],
  love:[
   "They came round you in a ring last night and did not touch you. I was watching. I suppose they know.",
   "I have mud in my hair and I forgot to mind, because you did.",
   "I keep the door open for anything lost. You did not look lost. I left it open anyway."],
  sad:[
   "The sun got the old one. There is just a dry patch. I sat there a while.",
   "One of them bit me. After all this time. I do not know what I expected."],
  angry:[
   "You put thorns round the well. That is the only water they come to.",
   "You killed it. It was walking away from you."]},
 back:[
   "Was pulled out of the mud as a baby, and nobody can say by whom.",
   "Keeps a map of where they stand at night. It looks like a town.",
   "Has been bitten nine times and blames the weather.",
   "Once led two hundred of them away from a town with a lamp."]},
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
   "They say the mud came by itself. Mud does not come by itself. It comes from somewhere.",
   "I will believe in the ships when somebody comes down out of one and shakes my hand.",
   "People love a mystery. I love a man with a ladder.",
   "The mudling that lives in my shed is a draught."],
  love:[
   "I have looked for the catch. I looked very hard. You are just kind.",
   "I do not hold with fate. But you came round the corner at a very odd moment.",
   "I said I would need proof. You have come every day in the rain. All right."],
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
   "I dreamed about this road last night. You were not on it. But here you are.",
   "Step over that crack, please. Good. Everybody has so far."],
  talk:[
   "The birds went over from the wrong side this morning. I have not gone far from the house.",
   "My mother knew the day the mud would come. They laughed at her. Then they came to our door.",
   "The clocks stopped at fourteen past three. So I look out of the window at fourteen past three. Every night. In case.",
   "I read tea leaves. Mostly they say, this is tea.",
   "Everybody here has had the corridor dream. Ask them. It is the same corridor.",
   "It will rain by evening. That is not a sign. That is my knee."],
  love:[
   "There was a ring round the moon, a feather on the step, and then you. I did not need the first two.",
   "I asked for a sign. Then I asked for a smaller one. You were there both times.",
   "The leaves say no such thing. I am just telling you myself."],
  sad:[
   "There was no sign before it happened. None. I have gone back over that whole week.",
   "I looked up for an hour. It was only sky."],
  angry:[
   "You walked under it and you laughed. I am moving my chair.",
   "I will not curse you. The day will do it by itself."]},
 back:[
   "Told the village to leave the low field two days before the mud took it.",
   "Has a lucky number, and it is a different one each year.",
   "Said yes to a marriage because of a dream, and does not regret it.",
   "Followed a cloud for six days and found a town that needed help."]},
{id:"butcher",n:"Cries on Slaughter Day",job:"butcher",land:null,age:null,sells:["food","tool"],st:{"str":3,"heart":2,"charm":-1},
 look:{"hair":[9,11],"hairC":"#2b1f33","top":11,"topC":["#8a2f48","#7a2a3a"],"pantC":["#3f4f3f","#6a4a3a"],"hat":0,"body":3,"beard":3,"face":7,"brow":1,"nose":0,"extra":["apron","scar","gloves"]},
 likes:["meat","pet","meal"],hates:["quiet","wind"],
 says:{
  hi:[
   "Come in. I have washed.",
   "How many are you feeding? Then I will cut for one more.",
   "Do not mind my eyes. It is Tuesday, I do goats on Tuesdays."],
  talk:[
   "I tell each of them something nice first. It is quick, and they have heard something nice.",
   "Use every part. If you throw a bit away, you have been rude to the whole goat.",
   "I faint at my own blood. Strange, is it not? Goat, fine. Thumb, down I go.",
   "Bones to the dogs, fat to the lamps, horns to the children. And I keep the name.",
   "I grow cabbages as well. Nobody cries over a cabbage. It is restful.",
   "My father never let it touch him. He never let anything touch him. I did not want to be that good at it."],
  love:[
   "I kept the best cut back. You know that. I have kept it back every week since the thaw.",
   "You held my hand, and you know what it does all day, and you held it.",
   "I cry easily. You should know that before this goes any further."],
  sad:[
   "That one used to follow me to the gate.",
   "A child asked if I was the bad man. I gave him a horn. I did not have an answer."],
  angry:[
   "You wasted it. You let it hang and rot, and it had a name.",
   "I am very good at being calm next to a very big knife."]},
 back:[
   "Hid a prize pig for a year and told the owner it was delicious.",
   "Remembers the name of every animal, and there is a wall for them.",
   "Was meant to be a schoolteacher.",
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
   "The abbot said I would come to nothing. He was drunk by then as well."],
  love:[
   "I made a lot of vows, and I was bad at each one. I would still like to make you a small one.",
   "I used to kneel for hours and wait to feel something. Then you came in out of the rain, laughing.",
   "You think well of me. It is very inconvenient. I have started trying."],
  sad:[
   "I can still say the evening words. I get as far as forgive us, and I pour a drink.",
   "A man asked me to pray with him, and I said I had stopped. He looked so cold."],
  angry:[
   "I am a man of peace. I was. Come here.",
   "I have heard worse sins than yours, but they were never told so smugly."]},
 back:[
   "Was thrown out of a monastery over a cheese.",
   "Sat with forty dying people in one winter and remembers what each one said.",
   "Still gets up at four, swears, and goes back to bed.",
   "Sold the relics to buy flour and would do it again."]},
{id:"forgetter",n:"Loses the Thread",job:"mitten maker",land:null,age:[62,72],sells:null,st:{"heart":2,"wits":-2,"luck":2},
 look:{"hair":[22,5],"hairC":"#e9e4ee","top":2,"topC":["#4f86b8","#3f78aa"],"pantC":["#6a4a3a","#3f4a6a"],"hat":2,"hatC":"#b5353f","body":1,"beard":4,"face":0,"brow":3,"nose":1,"extra":["wrinkles","glasses","scarf"]},
 likes:["song","sweet","company"],hates:["find","wind"],
 says:{
  hi:[
   "Oh, how lovely, it is... no, do not tell me. It is you.",
   "I came in here for something. Was it you? It may have been you.",
   "Hello, hello. Are you staying? Did you just arrive? Have we eaten?"],
  talk:[
   "I have made three left hands. Well, somebody will have a use for them.",
   "I tie a string on my finger. Then I wonder who tied it.",
   "I forget the bad ones first. It is a good system. I did not choose it.",
   "I know every word of every song and not the day of the week. Ask me which I would rather keep.",
   "Did my sister come by? No. No, she would not have.",
   "My glasses are lost. If you see them, I will need my glasses to look."],
  love:[
   "I may lose the name. I do not think I will lose the feeling when you come through the door.",
   "I wrote your name down by the bed. I did not need it this morning. I looked anyway.",
   "Tell me again how we met. I like it better every time."],
  sad:[
   "I went to the old house and knocked. A stranger was kind to me about it.",
   "I know there was somebody. I still sleep on one side."],
  angry:[
   "I am cross with you. I do not recall why. I am going to stay cross until it comes back.",
   "You are using the slow voice. I am old. I am not a pond."]},
 back:[
   "Was once the sharpest mind in the Clock City.",
   "Has knitted the same mitten forty times.",
   "Hides money in the house and has never found it again.",
   "Remembers one summer minute by minute."]},
{id:"quarry",n:"The Stonecutter",job:"stonecutter",land:null,age:null,sells:null,st:{"str":3,"hands":1,"spd":-1},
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
   "I built that wall in the wet year. It is the only one still standing. I will not go on about it."],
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
{id:"dreamer",n:"The Painter",job:"painter",land:null,age:null,sells:null,st:{"luck":2,"charm":1,"hands":-1,"spd":-1},
 look:{"hair":[3,6],"hairC":"#3f8f8a","top":4,"topC":["#4f86b8","#3f78aa"],"pantC":["#3f4a6a","#3f4f3f"],"hat":0,"body":0,"face":0,"brow":1,"nose":2,"extra":["necklace","book","freckles"]},
 likes:["dream","moon","float"],hates:["work","quarrel"],
 says:{
  hi:[
   "Hold still a moment. The light is good there.",
   "Oh. I did not hear you. How long have you been there?",
   "I was just thinking about you. I had your ears wrong."],
  talk:[
   "I painted the pond. It came out as my grandmother. She was pleased.",
   "I get the blue from a clay near the old stairs. It is the only place it comes up.",
   "I left the stew on for two days. My sister has stopped lending me pots.",
   "I paint what was here. Somebody told me there was a school on that slope. So I put it back.",
   "I got lost going to the gate. I had a very nice time.",
   "I drew signs, before. EXIT. NO ENTRY. I was thought to be very good."],
  love:[
   "I can only paint you from memory. When you are here I forget to hold the brush.",
   "I kept waking up before the end. Last night I did not, and it was just us, washing a pan.",
   "I have looked at you more than I have looked at anything. I still do not have it right."],
  sad:[
   "All of it came out brown today. I used every colour.",
   "I was working. I did not look up. He had gone by the time I looked up."],
  angry:[
   "You painted over it. That was four months.",
   "I am listening. I heard you the first time, and it was worse the second."]},
 back:[
   "Painted a door on a cliff, and somebody has worn a path to it.",
   "Lost two toes to frost by staying out for the light.",
   "Left a note that said back by dark, and was gone a year.",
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
   "The hill is not where it was. I have checked it three times. It has gone east.",
   "They laid the whole city out on one line. You can still find it. It points at the ice.",
   "I once walked in a straight line for a month. I went through two kitchens. Nobody minded.",
   "People fight over a hand's width of nettles. I have seen blood on nettles.",
   "A map is a promise that things will stay put. So, a lie. But a tidy one.",
   "My plumb line hangs crooked by the old stairs. I do not go by the old stairs."],
  love:[
   "I measured from my door to yours. It is too far. I thought you should have the figure.",
   "I have a rule about working alone. I have broken it all week.",
   "I put your house in the middle of the map. There is no reason for that. The edges are all wrong now."],
  sad:[
   "There is a street on my old chart with thirteen names on it. I went. It is a slope.",
   "I drew the safe line. I drew it myself. The water came to there, plus a yard."],
  angry:[
   "You moved a marker. Two families will be at each other by Sunday because of that.",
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
   "I hear them moving, past the last lamp. They stop where the light stops. I do not stand there long.",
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
   "Elbow on the table. It is how I say hello.",
   "You have been carrying things. Let me feel. No, you have not.",
   "There you are. Take that end, will you?"],
  talk:[
   "I lost to a granny on the quay. Never look at the arm. Look at the eyes.",
   "The horse was stuck in the bog, and so was the cart. I got the horse out. I went back for the cart.",
   "Small people should hit first and big people should sit down first. That is all I know about peace.",
   "I ate nine eggs. It was not a bet. I just looked down, and there they were.",
   "I carried the pig back from market because it looked tired.",
   "My laugh broke a cup once. It was a thin cup."],
  love:[
   "I let you win. No, I did not. I was looking at you and my arm just went.",
   "I have picked up everything on this farm. Nobody ever offered to carry something for me.",
   "You are not loud. I hear you better than anybody."],
  sad:[
   "Dad was stronger than me. Then one spring I lifted him into bed, and he weighed nothing.",
   "I can hold a door against a storm, and I could not do one thing about that cough."],
  angry:[
   "Outside. Leave the plates out of it.",
   "I am going to walk to the end of the field and back. Do not be here when I come back."]},
 back:[
   "Has only ever lost to one person and sends them a ham every year.",
   "Won a farm on a bet and gave it back on seeing the children.",
   "Was told girls do not, and did, twice, before breakfast.",
   "Sings lullabies to pigs and hits every note."]},
{id:"fiddler",n:"Tunes to the Wind",job:"fiddler",land:null,age:null,sells:null,st:{"charm":2,"hands":2,"str":-1},
 look:{"hair":[6,4],"hairC":"#a8482a","top":5,"topC":["#23706f","#2f7f7a"],"pantC":["#4a3a34","#5a4632"],"hat":8,"hatC":"#5c5a70","body":4,"beard":1,"face":6,"brow":2,"nose":2,"extra":["scarf","earring","satchel"]},
 likes:["song","company","wind"],hates:["quarrel","rain"],
 says:{
  hi:[
   "You walk in three-four time. It is because of the hole in that boot.",
   "Wait. Let me finish this bar. There.",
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
   "That was the bow. You stirred paint with it.",
   "Keep clapping like that, on the one, and I will stop, and you can explain it to the bride."]},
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
   "Yes, of course. Sorry, what was it?",
   "You are quite right. Hello.",
   "I was just saying that. What did you say?"],
  talk:[
   "He says it is hot, she says it is cold. I say, well, there is certainly weather.",
   "I am engaged to help both sides of the same wall. I put stones on all day and take them off at night.",
   "My parents shouted. I used to stand between them and say, yes, and yes.",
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
   "No. I said no. Give me a moment.",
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
   "People are afraid of the skull. He was about thirty. He had toothache.",
   "I label everything. This drawer says MISC. I cannot open it, it upsets me.",
   "You can tell from a bone if somebody carried water. They all carried water.",
   "This leg is too long. I have measured it eleven times. I keep it in the back room."],
  love:[
   "I was quite settled on my own. Then you asked me what the drawer was for.",
   "I know what is under the face. I still like the face.",
   "I cleared out a drawer for you. It is my best drawer. It had a whale in it."],
  sad:[
   "This one is small. It had a bracelet. I have not labelled it.",
   "My own hand hurt today, and I could see just which bone, and it did not help at all."],
  angry:[
   "You let the dog in. The dog. In here.",
   "I shall remember this. I will remember it for longer than you will have knees."]},
 back:[
   "Was ill in bed for two years as a child with only a box of shells.",
   "Put a giant lizard together backwards, and people preferred it.",
   "Was a surgeon, before, and stopped.",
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
   "I finished it. The box. It has a lid. I made it for you."],
  sad:[
   "I counted up the halves. They do not make any wholes.",
   "My gran left me her loom with a rug on it, half done. I cannot start it, and I cannot not."],
  angry:[
   "Do not say, as usual. I heard you starting to say it.",
   "I am going. And this time I mean it."]},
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
{id:"heir",n:"Would Have Been King",job:"farmhand",land:4,age:null,sells:null,st:{"charm":1,"str":-2,"wits":1,"luck":1},
 look:{"me":"he","hair":[21,6],"hairC":"#e0a040","top":3,"topC":["#8a2f48","#7a2a3a"],"pantC":["#6a4a3a","#3f4a6a"],"hat":0,"body":1,"beard":1,"face":2,"brow":3,"nose":2,"extra":["cape","necklace"],"cape":"#6a3f8f"},
 likes:["honey","story","company"],hates:["work","clay"],
 says:{
  hi:[
   "You may approach. Watch the hen.",
   "No need to kneel. Nobody ever does, but there is no need.",
   "Ah, one of my people. How are the crops? Have we got crops?"],
  talk:[
   "My family owned everything from here to the sea. Now I have the shed. It is a good shed.",
   "The crown is under forty feet of mud, and I will be honest, it never suited us.",
   "An old man bowed to me on the road last week. I did not know where to look.",
   "I was nineteen before I opened a door myself. I had always thought they were heavier.",
   "Some of the old ones still ask me to settle things. I tell them to see the judge.",
   "I dug a potato myself yesterday. I was pleased with it all day."],
  love:[
   "I would give you half the kingdom. That is the side with the window.",
   "I was brought up to marry a border. I would much rather it was you.",
   "You laughed at the crown and not at me. I noticed the difference."],
  sad:[
   "I found their portrait in a skip. My whole family, face down, with a shelf on top.",
   "I practise the speech sometimes. My people. And then I look at the hen."],
  angry:[
   "Get out. I do not have anybody to throw you out any more, so I am asking.",
   "My grandfather would have had you sent to an island. I do not have an island. Use the ditch."]},
 back:[
   "Was woken at six years old by servants leaving with the spoons.",
   "Has a birthmark that somebody used to check every year.",
   "Signed away a mountain for a meal and a blanket.",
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
   "I told you. I stood right here in my good hat and I told you.",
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
   "Turn to the side. Good. Do you like tall?",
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
   "You told him her nickname. That was a year of work.",
   "I know who would suit you. I am going to keep it to myself."]},
 back:[
   "Matched a pair of enemies so well that nobody has seen them since.",
   "Has a proposal in a drawer that was never answered.",
   "Was left standing in a good dress, once.",
   "Keeps a book of everyone's worst habit, for matching."]},
{id:"hermit",n:"Wants No Visitors",job:"hermit",land:3,age:[50,72],sells:null,st:{"wits":2,"str":1,"charm":-3},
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
   "I heard you coming up the path, and I got the good cup out, and I was annoyed with myself."],
  sad:[
   "It has snowed on the path for a month, and there are no marks in it. Good. I said it out loud. Good.",
   "I had things to say to somebody down there. I was going to go when I had got them right."],
  angry:[
   "Out. And shut the... yes. Thank you.",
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
   "Good, you are tall enough. Can you reach that for me?",
   "Is there a different sort of chair?",
   "Hello. Forgive my hands. They are new to this."],
  talk:[
   "What is it called when the floor is just ground?",
   "I swept. I got it all into the middle. Then what?",
   "We had a man who only did candles. I never asked him his name. I think about that now, mostly at night.",
   "I boiled an egg today. It took me four eggs.",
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
   "Do you know who I am? Then tell me, because I am having some trouble with it.",
   "I will not. I have never done it and I will not start for you."]},
 back:[
   "Ran out of a burning house in one slipper, holding a cake fork.",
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
   "An old thing is only a new thing that has had tea on it.",
   "I tried to write as myself the other day. It came out all in capitals."],
  love:[
   "That was my own hand, that note. I have not shown it to anyone in years. The Ys are a bit wild.",
   "I could make another one of anything. I sat and looked at you all evening, and I would not know where to start.",
   "I want to give you my right name. You had better sit down, it is not a good one."],
  sad:[
   "She thanked him for the letter. She thanked him at the grave. I was holding her hat.",
   "I am looking at my own picture and I cannot swear to it."],
  angry:[
   "A fake? It is a great deal better than that.",
   "I could have you owing money to nine different people by Friday."]},
 back:[
   "Forged a passage on the ships for somebody else's child and stayed behind.",
   "Painted a saint with the face of a landlady.",
   "Has a copy of everything and the original of nothing.",
   "Wrote the most famous speech of the old city, for somebody who got a statue."]},
{id:"hothead",n:"Quick Temper",job:"blacksmith",land:null,age:null,sells:["tool","furniture"],st:{"str":2,"spd":1,"wits":-1},
 look:{"hair":[8,12],"hairC":"#c8553a","top":0,"topC":["#c23f38","#b5353f"],"pantC":["#6a4a3a","#3f4a6a"],"hat":0,"body":2,"beard":2,"face":4,"brow":1,"nose":0,"extra":["freckles","bandage","toolbelt"]},
 likes:["ember","fire","meat"],hates:["waiting","cold"],
 says:{
  hi:[
   "What? Oh. Hello. I thought you were my brother.",
   "I am calm. Come in. I was calm before you came.",
   "You. You are all right. It is everybody else."],
  talk:[
   "I kicked a bucket this morning. It was full. I have been in wet boots since.",
   "I hit iron all day so I do not have to hit Harold.",
   "My mother says I was born arguing with the midwife. I had a point.",
   "It comes up fast and it goes fast. Then I have to go round and say sorry, and people are tired of it.",
   "I bake when I am sorry. I bake a lot.",
   "Water, hammer, fire. If only people were that easy to shape."],
  love:[
   "You came in and I lost my temper with the bellows. I do not know why I am telling you.",
   "I said your name out loud in there, over the hammer. Just to hear it.",
   "With you, I get as far as breathing in. Then it goes away."],
  sad:[
   "I made her jump. She was reaching past me for a cup and she jumped.",
   "It is very quiet when the fire is out. You can hear what you said."],
  angry:[
   "And another thing. There is no other thing. That was all of it.",
   "Take it back. I have a hot iron in my hand, so take it back from over there."]},
 back:[
   "Threw an anvil once. It killed the last friendship in the village.",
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
   "You put it back, and you put it back wrong.",
   "Do not touch the jars."]},
 back:[
   "Found a buried ballroom and swept it, alone, for a month.",
   "Grew up in one room with eight people and no lid on anything.",
   "Has one drawer that nobody is allowed to open, and it is a mess.",
   "Scrubbed the floor of a house the day before the mud took it."]},
{id:"swimmer",n:"Would Rather Be in the Pond",job:"pond diver",land:1,age:null,sells:null,st:{"spd":2,"str":1,"wits":-1},
 look:{"hair":[21,11],"hairC":"#3f8f8a","top":5,"topC":["#2f4272","#3a3f78"],"pantC":["#3f4a6a","#3f4f3f"],"hat":0,"body":5,"face":0,"brow":3,"nose":1,"extra":["necklace","tattoo"]},
 likes:["water","fish","rain"],hates:["dry","smoke"],
 says:{
  hi:[
   "In a minute. I am drying.",
   "Put your feet in. We can talk when your feet are in.",
   "You look hot. You could come in."],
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
   "You let the pond go low. She was lying on her side in the mud when I found her.",
   "I am going down. I can be angry down there for four minutes."]},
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
   "Look up. No, too late. It was good, though.",
   "I have only broken the small arm. Hello."],
  talk:[
   "I got nine feet up. For a moment there was nothing on me at all. Then there was a shed.",
   "The last kite pulled me across two fields. I should have let go. I would not have, but I should have.",
   "A chicken has wings and does not try. I have never understood it.",
   "The trick to falling is to look as if you had an appointment.",
   "I sewed forty feathers on a coat. It did nothing. They looked surprised that I was surprised.",
   "If they have ships that can sit up there, then there is a way to sit up there."],
  love:[
   "I took you up on the ridge because it is the best thing I have, and I forgot to look at the view.",
   "I always want to be up there. This week I noticed I was looking down, to see where you were.",
   "It is the same as the moment before I jump. Just that. Every time you knock."],
  sad:[
   "The string broke. I watched it until it was a dot, and then I watched where the dot had been.",
   "They would not take me. Too many broken bones, they said. For a ship."],
  angry:[
   "You cut it down. It was not in anybody's way. It was in the sky.",
   "You are a very ground sort of person."]},
 back:[
   "Jumped off the church in a coat made from a tent, and was fine for most of it.",
   "Has a letter from the ships that says no, and keeps it folded in a glove.",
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
{id:"conspirator",n:"Asks About the Doors",job:"digger of facts",land:4,age:null,sells:null,st:{"wits":2,"spd":1,"charm":-2},
 look:{"hair":[1,20],"hairC":"#3b2430","top":14,"topC":["#5a6f35","#4c6440"],"pantC":["#4a3a52","#4a3a34"],"hat":2,"hatC":"#94432c","body":4,"beard":2,"face":5,"brow":2,"nose":0,"extra":["glasses","satchel","book","bandage"]},
 likes:["find","under","clock"],hates:["liars","walls","sky"],
 says:{
  hi:[
   "Were you followed? Good. By how many?",
   "Lower your voice. A bit up. There.",
   "You have come about the doors."],
  talk:[
   "The doors on the old buildings are twelve feet high. Twelve. Who were they for?",
   "They found the same spoon in five lands. Same maker, same mark. Five lands that are meant to have never met.",
   "Every photograph of the old city has no people in it. Go and look. I will wait.",
   "They say 1901, and then they change the subject.",
   "I had it all on one wall, with string. Then I needed the other walls. I sleep in the kitchen now.",
   "I am not saying it was giants. I am saying, measure the stairs."],
  love:[
   "I looked into you. I looked for weeks. You are just nice. It is the strangest thing I have ever dug up.",
   "I have told you where the second notebook is. Nobody else knows there is one.",
   "Whatever they are up to, I would like us to be in the same cellar for it."],
  sad:[
   "I found it. The big one. I went to tell somebody, and I could not think who.",
   "Say I am wrong. Then what did I do with all those years?"],
  angry:[
   "That is what one of them would say.",
   "I see. How much did they pay you?"]},
 back:[
   "Was right about one thing, and it was the worst one.",
   "Lost a good job in a records office after asking about a cellar.",
   "Has been watching one house for years, and the house has been watching back.",
   "Can prove the church is standing on another church."]},
{id:"mute",n:"Says It With a Nod",job:"carver",land:null,age:null,sells:null,st:{"hands":3,"heart":2,"charm":1,"str":-1},
 look:{"hair":[2,4],"hairC":"#2b1f33","top":7,"topC":["#23706f","#2f7f7a"],"pantC":["#6a4a3a","#3f4a6a"],"hat":0,"body":0,"face":1,"brow":3,"nose":3,"extra":["necklace","satchel","scarf"]},
 likes:["quiet","wood","twin"],hates:["smoke","quarrel"],
 says:{
  hi:[
   "(A nod. Then a second one.)",
   "(Two taps on the bench. It means sit.)",
   "(Holds up a small wooden you. The nose is very accurate.)"],
  talk:[
   "(Points at the sky, then at your washing.)",
   "(Draws the hill in the dust. Draws steps under the hill. Stops, and rubs it out.)",
   "(Shows you a carved fox, a carved church, and a carved man with no face yet.)",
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
   "Won an argument with the judge without saying a word."]},
{id:"bigeater",n:"Always Hungry",job:"taster",land:null,age:null,sells:null,st:{"str":2,"heart":1,"spd":-2},
 look:{"hair":[6,11],"hairC":"#5a3424","top":2,"topC":["#dda032","#cf9128"],"pantC":["#4a3a34","#5a4632"],"hat":0,"body":3,"beard":3,"face":6,"brow":0,"nose":1,"extra":["freckles","scarf"]},
 likes:["meal","berry","fish"],hates:["cold","waiting"],
 says:{
  hi:[
   "Somebody is cooking goose. Nine houses down, I would say.",
   "You came. Have you eaten?",
   "I have eaten. That was a while ago, though."],
  talk:[
   "I grade bread. That is not a job, they tell me. I still have a list.",
   "I know every fruit bush within five miles, and I know which day.",
   "I ate a candle once. It was a bad winter. I would not say it was a bad candle.",
   "In the hungry year I dreamed about one boiled potato. Every night. I knew that potato.",
   "There is a stew in the Terraces that has been going since before I was born. You just put in a bit and take out a bit.",
   "Thin people always say they forgot to eat. How? How do you forget?"],
  love:[
   "I saved you the last one. Nobody in my family has ever said those words.",
   "I left some on my plate yesterday. I did not notice until I was washing it. I have never done that.",
   "You are better than bread. I do not say that lightly. I have thought about bread a great deal."],
  sad:[
   "I am not hungry. Yes, I know. I heard it too.",
   "My brother gave me his half, in the bad winter. He said he was full."],
  angry:[
   "You threw it out. It was only green on one side.",
   "I will forgive you, but not before I have eaten."]},
 back:[
   "Married into the baker's family and has never been asked why.",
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
   "A man told me it was luck. I put the next one through his hat. He was not wearing it.",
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
{id:"cartoonist",n:"Draws You as You Are",job:"sketcher",land:null,age:null,sells:null,st:{"hands":2,"wits":2,"heart":-1},
 look:{"hair":[1,6],"hairC":"#3b2430","top":0,"topC":["#23706f","#2f7f7a"],"pantC":["#5a4632","#4a3a52"],"hat":8,"hatC":"#5c5a70","body":0,"beard":1,"face":6,"brow":2,"nose":2,"extra":["satchel","book","glasses","freckles"]},
 likes:["company","story","find"],hates:["rain","rules"],
 says:{
  hi:[
   "You moved. It does not matter. I have given you somebody else's arm.",
   "New hat. That is going in.",
   "Come in. Do not look at the wall. All right, look at the wall."],
  talk:[
   "Everyone says, that is just like her, and that is nothing like me.",
   "I draw the ears first. People forget to lie with their ears.",
   "I drew the judge as a heron. Now I have to be out of town on Mondays.",
   "Hands are the worst. I have been at it for thirty years, and they still come out like parsnips.",
   "Charcoal is free. You only need a fire that has gone out.",
   "I drew a mudling from life. It stood quite still. It had better manners than the mayor."],
  love:[
   "I have got nine books full of noses, and one that is all you. I did not plan it. I found out on page forty.",
   "I can do anyone in six lines. I have been at yours since the spring.",
   "This is the only one I have not made funny."],
  sad:[
   "I tried to draw her from memory, and I had the ears wrong.",
   "They laughed at it, and then I saw he was in the room, and he was laughing as well, a bit too late."],
  angry:[
   "Right. I have you now. You will not like the chins.",
   "You tore it. That is fine. I remember faces."]},
 back:[
   "Drew a map of a prison so well that the prisoners used it.",
   "Got a mayor thrown out with one drawing.",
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
   "Everybody threw it all out, and then the mud came, and who had a spare bucket? I did."],
  love:[
   "I cleared a chair. That is the first time since the roof. Please sit on it, so I know why I did.",
   "I gave you the blue jar. I looked for it all day after. I was glad every time.",
   "I know just where you are, in all of this. I could find you with the lamp out."],
  sad:[
   "The coat fell down off the pile, and for a second it was standing up by itself.",
   "I tried to throw one thing out. A bent spoon. I went back for it in the dark."],
  angry:[
   "You tidied.",
   "Put it down. It is not just string."]},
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
   "The geese fly low in winter. No? You are meant to say something back.",
   "I am a farmer. I have been a farmer for eleven years. You can ask anybody.",
   "You noticed me. Everybody else today walked straight past."],
  talk:[
   "I was told to wait for a signal. That was before the clocks stopped.",
   "I was told to blend in. I have won the marrow prize three years running.",
   "I have written five hundred reports on this village. Nobody has collected them.",
   "I know your boot size, your middle name and what you hum. It is only habit.",
   "I do not know which side I was on. They never said, and it seemed rude to ask.",
   "There is another one here. I am nearly sure it is the vicar."],
  love:[
   "I left you out of the report. That is the most serious thing I have ever done.",
   "Everything about me is made up, and I looked for the real part, and it was the part that waits for you.",
   "I will tell you my real name. Lean in. It has been so long that I am not sure how to say it."],
  sad:[
   "The signal was a red lamp in the mill. I saw one last night. It was only a red lamp.",
   "They gave me a wife and two sons on paper. I still know their birthdays."],
  angry:[
   "I know sixteen ways to do this quietly. Go home.",
   "You read my notes. Then you know what I think of you."]},
 back:[
   "Has a second identity who is better liked.",
   "Was meant to steal a plan and stayed for the woman who drew it.",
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
   "I threw nineteen today. Then I smashed nineteen."],
  love:[
   "I made you a cup, and I did not smash it, and I have had a terrible night.",
   "It leans to the left. So do you when you listen. I did not know I had seen that.",
   "My hands are always cold and wet, and you took one anyway, in front of people."],
  sad:[
   "The kiln went out with all of it inside. I shut the door and sat against it. It was still warm.",
   "I found one of hers, behind the flour. She had glued it. She never said."],
  angry:[
   "It is not a vase. It has never been a vase. Take your flowers out of it.",
   "There. That was the one I made for you. Are we done?"]},
 back:[
   "Sells only the failures and has become famous for them.",
   "Learned from a teacher who broke every pot for six years.",
   "Has a thumbprint on something in every house in the land.",
   "Buried one perfect bowl and will not say where."]},
{id:"nightswimmer",n:"Sings Underground",job:"cave singer",land:2,age:null,sells:null,st:{"charm":2,"luck":1,"spd":-1},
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
   "The bats leave on my high notes. I try not to take it personally.",
   "I know the way by the echoes. A door sounds like a missing tooth.",
   "Somebody else used to sing down here. Her marks are on the wall, at my height."],
  love:[
   "I sang your name in the big room, and it came back nine times. I stood there for all of them.",
   "I would go up for you. In the daytime.",
   "I leave a gap in it now, where you would come in."],
  sad:[
   "The big room fell. I sang at the stones, and it was just a noise in front of some stones.",
   "There was an answer that was not an echo. It was only once. I have been waiting in that corridor."],
  angry:[
   "You brought a drum down here. Look at that roof, and then look at the drum.",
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
   "Hold these. Not that one by the blade.",
   "No, wait. Go out and come in again. I was not ready.",
   "There you are. Front row. There is only one row."],
  talk:[
   "Five is easy. Six is hard. Seven is mostly picking things up.",
   "I did it perfectly once, in a field. There was a sheep. It was looking the other way.",
   "They laugh when I drop it. So now I cannot stop dropping it.",
   "I used to do it with axes. My sister asked me to stop.",
   "My family were all acrobats. There were nine of us in one wagon. Nobody ever knocked anything over.",
   "The whole of it is letting go at the right time. I was never good at the other half."],
  love:[
   "I did seven. I looked round for you, and that is when they all came down.",
   "You laugh a bit before everybody else. I listen for it.",
   "I am not scared up there if you are standing by the rope."],
  sad:[
   "I took the paint off tonight, and the face under it was tired.",
   "My sister was the one who caught me. We do not do the high one now."],
  angry:[
   "Throw that. Go on. I will catch it, and I do not miss when I am angry.",
   "You thought that was part of it. I fell. I actually fell, and you clapped."]},
 back:[
   "Made a firing squad laugh, and it was put off until spring.",
   "Has a sister with a bad hip and has never forgiven a rope.",
   "Was sold to a circus for two sacks of onions and thinks it was a fair price.",
   "Can cry from one eye."]},
{id:"archaeologist",n:"Two Inches at a Time",job:"digger",land:0,age:null,sells:null,st:{"wits":3,"hands":1,"spd":-2},
 look:{"hair":[4,20],"hairC":"#b98a4a","top":5,"topC":["#c08a2e","#b0762a"],"pantC":["#5a4632","#4a3a52"],"hat":7,"hatC":"#3a3f78","body":4,"beard":2,"face":3,"brow":0,"nose":0,"extra":["glasses","satchel","gloves","book","backpack"]},
 likes:["find","under","clay"],hates:["pop","walker"],
 says:{
  hi:[
   "Stop. Lift your foot. Slowly. All right. Hello.",
   "Pass me the small brush. Smaller. That is a broom.",
   "Good morning. Walk on the boards, please."],
  talk:[
   "See that dark line? That is a year when it all burned. It is as thick as a slice of bread.",
   "Everyone wants gold. I want to know what they had for lunch.",
   "We have dug down seven floors, and there is a doormat. Worn in the middle, like anybody's.",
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
   "You put your tea on the third century.",
   "You have trodden on two years of work. It is that dust there."]},
 back:[
   "Found their own surname on a wall seven floors down.",
   "Spent six years on one kitchen and could walk round it blind.",
   "Has never told anyone what was behind the round door.",
   "Was a grave robber, until one of the graves had the family name on it."]},
{id:"sailorless",n:"Remembers the Tide",job:"old captain",land:1,age:[58,72],sells:null,st:{"str":1,"wits":1,"luck":1,"charm":-1},
 look:{"me":"she","hair":[3,13],"hairC":"#9a94a8","top":2,"topC":["#2f4272","#3a3f78"],"pantC":["#3f4f3f","#6a4a3a"],"hat":8,"hatC":"#2f7f7a","body":2,"face":4,"brow":1,"nose":3,"extra":["wrinkles","pipe","earring","tattoo"]},
 likes:["salt","fish","wind"],hates:["dry","clocks"],
 says:{
  hi:[
   "You walk like someone who has always had a floor.",
   "Ahoy. I know. I like saying it.",
   "Come up on deck. Yes, it is a porch. Come up on it."],
  talk:[
   "I went to sea at twelve, and it left when I was thirty. We were never properly divorced.",
   "There were waves as high as the church. You did not shout. You sort of agreed with them.",
   "I still wake at the turn of the tide. There is no tide. Try telling my legs.",
   "We had a cook who could only make one thing, and he called it something else each day.",
   "There was a light out there on the last night. It was going the other way.",
   "I can sleep standing up. I can sleep in a gale. I cannot sleep in a quiet room."],
  love:[
   "I had one in every port, they say. It was one port, and she married a baker. Then there is you.",
   "Come out and stand by me at the rail. There is nothing to look at. That is not why I am asking.",
   "You are the first thing since the sea that I get up early for."],
  sad:[
   "I put a shell to my ear today, and there was nothing in it.",
   "Fourteen went ashore for water, and when they turned round there was no boat. There was no anything."],
  angry:[
   "I have put better people than you off in a small boat.",
   "One more word, and you can walk home from here."]},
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
   "About five foot four, I would say. Sorry. Hello.",
   "Lie down on that a second, would you? No? People never want to.",
   "Morning. Nobody needs me today. It is a good day."],
  talk:[
   "I had one in the shop that was so nice I sleep in it myself.",
   "No complaints yet. That is a joke my dad made every day for forty years.",
   "They all want oak. Go for pine. You are not going to be there for the good bit of oak.",
   "I do cradles too. Same wood, same nails. You just sing something different.",
   "I put a little drawer in each of them. Nobody asks why. You might want to put something in it.",
   "The mayor wanted his longer than anyone's. Then it would not go through the church door. We had to take him in by the window."],
  love:[
   "I measured you by eye the first day. It is only work. Then I kept going back over the shoulders.",
   "I have thought about the end of things more than most. That is why I am not wasting any time here.",
   "I made one thing this month that was not a box. It is a bench. It is wide enough for two and not one bit wider."],
  sad:[
   "I made a very small one yesterday. I did not whistle.",
   "I got to my dad's, and my hands would not hold the plane. My neighbour did it. He made it too short."],
  angry:[
   "I have your size, you know. I have it written on the wall.",
   "You are rude about my hinges in front of a customer. He has a wife out there."]},
 back:[
   "Was locked in the stock by accident and had a good sleep.",
   "Makes cradles free, and has never sent a bill for a small one.",
   "Built one with a window for someone who hated the dark.",
   "Is planning a very cheerful funeral and has not said whose."]},
{id:"interrupter",n:"Finishes Your Sentences",job:"news runner",land:null,age:null,sells:null,st:{"spd":3,"charm":1,"wits":1,"hands":-1},
 look:{"hair":[8,4],"hairC":"#a8482a","top":2,"topC":["#4f86b8","#3f78aa"],"pantC":["#6a4a3a","#3f4a6a"],"hat":0,"body":0,"face":6,"brow":3,"nose":4,"extra":["freckles","satchel"]},
 likes:["company","sweet","pop"],hates:["waiting","quiet"],
 says:{
  hi:[
   "Hello, yes, I heard, the well. Go on.",
   "You were about to say good morning. Good morning.",
   "There you are. I have six things to tell you. One of them is a secret, so I will do that one first."],
  talk:[
   "I do not interrupt. I just get there before",
   "He was telling me how his uncle died and I said, ladder. And it was a ladder. He was quite upset.",
   "I eat standing up. I sleep standing up. I sat down in March, it was all right.",
   "I ran all the way here to tell you something, and now I cannot think what it was.",
   "Slow people must get so much done. What do they do in all the gaps?",
   "I read the end of a book first. Then I know if I have time for it."],
  love:[
   "I had a whole speech and I went through it on the way here, and I think I used it all up.",
   "I like it when you talk slowly. I never thought I would say that. Say something long.",
   "You said, I was wondering, and I waited. I still do not know what you were wondering. I can wait."],
  sad:[
   "I got there first. I wish I had been late, for that one.",
   "She had something to say to me, and I said it for her, and it was not what she was going to say."],
  angry:[
   "No. Do not say it. I know what you are going to say, and no.",
   "Will you just let me... oh. Is that what it is like?"]},
 back:[
   "Ran forty miles with good news and arrived too out of breath to say it.",
   "Was the youngest of ten and had to be quick at the table.",
   "Has won arguments people had not started yet.",
   "Kept one secret too long, and somebody was hurt by it."]},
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
   "Do not joke about it with a cup in your hand.",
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
   "Mind. You are standing where he likes to stand.",
   "Come in. There are five of us, but only one chair is taken."],
  talk:[
   "My uncle has been dead for twenty years, and he still will not admit he moved the ladder.",
   "Ghosts do not moan. They complain. It is a different noise.",
   "They mostly want to know if somebody fed the cat.",
   "He walked through the wall once, when we had a thief in the house. The thief has gone into the church since.",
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
   "I will not tell them where you live. They know where everybody lives."]},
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
   "Oh, good. I thought you were someone who had heard of me.",
   "Come and see the big one. It is a cabbage. It is a very big one.",
   "Do not make me get up quickly. The knee does not like it."],
  talk:[
   "They used to shout my name. Now I shout it, so that the dog knows who is in.",
   "I have been hit by a horse and by a duke. The cabbage flies are worse.",
   "A young lad came to fight me. I said, hold this rake. He is still here. Good lad.",
   "I won two hundred and ten. I do not remember them. I remember the four who said well done.",
   "My knee makes a noise like a gate, so nobody has robbed us.",
   "Nobody has ever shouted at me for losing a cabbage. You would not think I would care, but I do."],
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
   "I have the whole Clock City on that table. The clocks do not go. I tried it once and took the works out.",
   "I made a horse that walks. It walked off the table in the night. I have not found it.",
   "If you make a thing small enough, you can stand to look at it.",
   "I put real bread in the baker's. A mouse moved in. I have let her stay.",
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
   "You sneezed on the harbour.",
   "It is not a doll's house. There were two thousand people in that street."]},
 back:[
   "Built the lost town from memory and gets letters correcting the chimneys.",
   "Made a mechanical bird for a child who left on the ships.",
   "Was a maker of real guns and changed the size.",
   "Has a small figure of an enemy and keeps it out in the rain."]},
{id:"noblethief",n:"Steals It Back",job:"roof runner",land:4,age:null,sells:null,st:{"spd":3,"hands":2,"str":-1},
 look:{"hair":[10,7],"hairC":"#2b1f33","top":14,"topC":["#352f42","#2f3448"],"pantC":["#4a3a52","#4a3a34"],"hat":9,"hatC":"#b84a6e","body":0,"face":6,"brow":0,"nose":4,"extra":["gloves","scarf","satchel","earring"]},
 likes:["night","find","company"],hates:["walls","gold"],
 says:{
  hi:[
   "I used the door this time. Did you notice? It is very slow.",
   "You should do something about that window. I have shut it for you.",
   "Quiet. I am not here. Is that cheese?"],
  talk:[
   "He took a widow's pan for a debt. I took his bed. He was in it.",
   "You can tell a lot about people from the top. Nobody tidies their roof.",
   "A lock is just a question. Some of them are quite good questions.",
   "I put it all back, sometimes. It is harder, you know. Nobody writes songs about that.",
   "The dog and I have an understanding. It costs me a sausage a week.",
   "I do not take from people who have one of a thing."],
  love:[
   "I was in your house last night. I fixed the leg on your table. I need you to know that I have never fixed a table.",
   "I can get into anywhere. I stood outside your door like an idiot, and I knocked.",
   "There is a place on the roof where you can see all of it. I have not shown it to anybody. I took a second cushion up."],
  sad:[
   "I went over the wall, and she could not. I had hold of her hand. I had it.",
   "I gave it all away, and then I sat up there in the rain and wondered who gives me some."],
  angry:[
   "I will take one shoe. Just one. Every week.",
   "Go home and think about what is missing."]},
 back:[
   "Stole a whole statue and put it back facing the other way.",
   "Is fed by half the poor quarter and cannot stand their cats.",
   "Was raised by a locksmith and has never paid for a lesson.",
   "Has been caught once, by a door that was not locked."]},
{id:"teacher",n:"Corrects Your Letters",job:"teacher",land:null,age:[36,65],sells:null,st:{"wits":3,"charm":1,"str":-2},
 look:{"hair":[5,20],"hairC":"#5a3424","top":5,"topC":["#5a6f35","#4c6440"],"pantC":["#6a4a3a","#3f4a6a"],"hat":0,"body":0,"beard":1,"face":3,"brow":1,"nose":2,"extra":["glasses","book","satchel"]},
 likes:["fruit","book","story"],hates:["liars","mess"],
 says:{
  hi:[
   "You are late, but I have started without you before.",
   "Sit up. Not that chair. Somebody mend that chair.",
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
   "I asked you to stay behind. I had no reason ready. I still have not."],
  sad:[
   "The front desk has been empty since the frost. I still leave the good chalk on it.",
   "He was the brightest one I had, and he went on the ships. I taught him to read the poster."],
  angry:[
   "I am not angry. I am disappointed. No, I have checked. I am angry.",
   "See me afterwards. No. See me now."]},
 back:[
   "Kept a school open in a tunnel, with one candle and no roof.",
   "Failed a boy once who turned out to be right.",
   "Writes to every old pupil and has nobody to carry the letters.",
   "Cannot do sums and has hidden it for thirty years."]},
{id:"hangman",n:"Eats Alone",job:"rope maker",land:4,age:[42,60],sells:null,st:{"str":2,"hands":1,"heart":1,"charm":-3},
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
   "They built a stage with a moon on it. I was in the moon. It got stuck. I did the whole second act from up there.",
   "I am teaching the butcher. He counts out loud. He is the best I have.",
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
   "You clapped on the wrong beat. During the quiet part.",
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
   "She does not like your coat. I would take it off. She will eat it otherwise.",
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
   "You came last week. No, that is next week."],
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
   "You surprised me today. I laughed. I did not know I was going to."],
  sad:[
   "I told him not to take the bridge. He said, but then you would be wrong. He was always so kind to me.",
   "I knew the day. I had it for years, like a stone in a shoe. It did not make it any lighter."],
  angry:[
   "I would have told you what you are about to step in.",
   "Go on, slam it. It comes off the hinge. You will be here all afternoon."]},
 back:[
   "Bet on a horse once and was asked to leave the city.",
   "Has a sealed envelope with your name on it, and will not talk about it.",
   "Pretended to be wrong about a storm, to give somebody a nice morning.",
   "Is looking for one person whose future is blank."]},
{id:"messenger",n:"Never Read the Letter",job:"post carrier",land:null,age:null,sells:null,st:{"spd":3,"heart":1,"wits":-1},
 look:{"hair":[0,4],"hairC":"#5a3424","top":5,"topC":["#a84a2a","#94432c"],"pantC":["#4a3a52","#4a3a34"],"hat":8,"hatC":"#5c5a70","body":4,"face":3,"brow":2,"nose":2,"extra":["satchel","backpack","scarf","bandage"]},
 likes:["wind","company","find"],hates:["walls","quarrel"],
 says:{
  hi:[
   "Post. It is not for you. I am sorry. I should not say it like that.",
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
   "You opened it. It had another person's name on it, and you opened it.",
   "I know where every single person lives. Remember that."]},
 back:[
   "Was given a parcel that ticked and delivered it anyway.",
   "Outran the third mud with a sack of birthday cards.",
   "Has written to a lonely man for years as his niece and cannot stop now.",
   "Has one letter addressed to themselves, unopened."]},
{id:"lastking",n:"Boss of the Quay",job:"boss of the quay",land:1,age:[45,65],sells:["tool","charm","honey"],st:{"charm":2,"wits":2,"heart":-1,"spd":-2},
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
   "Sits on the quay wall alone every morning before anyone is up.",
   "Is owed a favour by almost everyone and is tired of it."]},
{id:"foundling",n:"The Long Sleeper",job:"not sure yet",land:null,age:null,sells:null,st:{"wits":2,"hands":1,"charm":-1,"luck":1},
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
   "There is a number on my arm. I am four. I have been looking for the other ones. I found a five.",
   "Nobody told me about onions. What else is there?",
   "I slept for a very long time, and I am still tired. Nobody warned me about that.",
   "I had a dream in there. One dream. It lasted the whole time, and it was about a corridor."],
  love:[
   "Somebody packed me away for later. I think this might be later.",
   "I keep a list of things that are better than I was told. You are at the top, and then it is onions.",
   "I was cold for so long that I thought it was just what I was like. Then you gave me your coat."],
  sad:[
   "I went back and sat in it with the lid up. It was the right size.",
   "There was a face on the other side of the glass. I must have known them. I would like to have known them."],
  angry:[
   "Do not close that door. Do not close it.",
   "I did not ask to be dug up. I did not ask to be put in."]},
 back:[
   "Has a ticket for a thing that never set off.",
   "Knows how to fly something and has never seen it.",
   "Woke next to nine others who did not.",
   "Can read a language that makes old machines light up."]},
{id:"badadvice",n:"Free With Advice",job:"odd jobs",land:null,age:null,sells:null,st:{"charm":2,"luck":1,"wits":-3},
 look:{"hair":[10,22],"hairC":"#e0a040","top":14,"topC":["#d5702a","#c9602c"],"pantC":["#3f4a6a","#3f4f3f"],"hat":8,"hatC":"#9f5a42","body":1,"beard":1,"face":6,"brow":1,"nose":1,"extra":["pipe","scarf","earring"]},
 likes:["company","pop","bet"],hates:["work","book"],
 says:{
  hi:[
   "You look like someone with a problem. Sit down.",
   "Trust me. No, before that. Hello.",
   "You are doing that wrong. I do not mind. I can show you."],
  talk:[
   "If you are lost, walk faster.",
   "Always buy a horse from somebody who is crying.",
   "Never build near water. Never build far from water. I have said both, and people thanked me both times.",
   "To get rid of a cold, stand near a colder person.",
   "Never sleep on a problem. Sleep next to it.",
   "I told a man to say it with flowers. She was allergic. They are married now, but it was close."],
  love:[
   "My advice is, keep away from people like me. Please do not take it.",
   "I tell everybody what to say to the one they love. I say, just be honest. It is a terrible thing to tell anybody. Look at my hands.",
   "I do not know what to do. There, I said it. Stay a minute."],
  sad:[
   "He took my advice. He was the only one who ever really took it.",
   "I ask myself what I should do, and that is the one fool who has never known."],
  angry:[
   "That was good advice. You did it with the wrong face.",
   "I have some advice for you, and it is, start walking."]},
 back:[
   "Has an opinion on wells and has been down one for two days because of it.",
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
   "You cut it. You could have asked me. There is a knot. There is a way.",
   "I will be making you a hat. I would have somebody read it to you before you put it on."]},
 back:[
   "Has the true history of the Terraces woven in a blanket, and somebody has it on a donkey.",
   "Went nearly blind in one winter and learned to do it by feel.",
   "Wove a warning into a flag, and only one soldier saw it.",
   "Is one square short of finishing something begun by a great-grandmother."]},
{id:"scaredhunter",n:"The One With the Bear",job:"famous hunter",land:3,age:null,sells:null,st:{"str":1,"charm":2,"hands":-2,"wits":1},
 look:{"me":"he","hair":[6,0],"hairC":"#3b2430","top":14,"topC":["#c08a2e","#b0762a"],"pantC":["#3f4f3f","#6a4a3a"],"hat":12,"hatC":"#4c6440","body":2,"beard":3,"face":5,"brow":3,"nose":2,"extra":["bow","bandolier","backpack"]},
 likes:["berry","company","story"],hates:["meat","mudlings"],
 says:{
  hi:[
   "You heard about the bear, then. Everybody has heard about the bear.",
   "Do not touch the bow, please. It has not been strung for a while.",
   "Welcome, friend. Shut the door. Was there anything behind you?"],
  talk:[
   "It was eight feet tall. I looked at it, and it looked at me, and one of us ran.",
   "The coat is bear. All right. It came off a sofa.",
   "I track by staying in the village and asking people who have been out.",
   "I go out on Mondays with an empty bag and come back with a full one. The butcher and I have an arrangement.",
   "I am too good at it. That is why I do not go. It would not be fair on them.",
   "Have you ever looked at a rabbit? Right at one? They look back."],
  love:[
   "I am going to tell you the real bear story. It was a cub. It was more scared than I was. Please still be sitting there.",
   "You came out with me, and we just lay in the leaves and did not shoot anything. It was my best hunt.",
   "I never minded being a coward. I just wanted to be one with somebody."],
  sad:[
   "They gave me the seat by the fire, and an old man shook my hand. He lost two sons to a real one.",
   "My father hunted. He used to look at me the way you look at a wet match."],
  angry:[
   "I have wrestled... I have... You had better go.",
   "Do not call me a fraud. Not so loud."]},
 back:[
   "Has eaten nothing but berries for years and buys sausages for show.",
   "Is the hero of a song and knows every wrong word in it.",
   "Shot an arrow once, by accident, and won a contest with it.",
   "Goes out at night and opens other people's traps."]},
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
   "I never had a doll. I had a calf. It was more work, but it was pleased to see me.",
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
