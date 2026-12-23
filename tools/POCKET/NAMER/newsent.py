s=open('f/sent.js').read()
i=s.index('TRAIT=T(`'); j=s.index('SPOT={'); trait=s[i:j]
i=s.index("small:'"); small=s[i:s.index("quiet:'")]
i=s.index('const an=x=>'); lookf=s[i:s.index('// a habit as it looks')]
for a,b in [('a twig snaps when you only meant to move it','the stem snaps if you bend it'),('one bite of a leaf is enough','the leaves taste bitter'),('the leaves throw small spots of light','the leaves are shiny enough to throw spots of light'),('the leaves are the last thing you can see at dusk','the leaves are so pale that you can see them in the dark'),('you taste salt on a finger that has touched it','the leaves taste of salt'),('you smell the leaves before you see them','the leaves stink')]:
    assert a in trait,a; trait=trait.replace(a,b)
new='''// sentences. A player must know after one reading when it does something and what it does. So: the moment, then the event, as src/habits.js really does it
// moments that are yours to make | how they start a sentence | how they end one. The others are taken from Habit.words
const SELF=T(`
touched|Touch it and|when you touch it
passer-by|Walk past and|when you walk past
pushed|Push it and|when you push it
watered|Water it and|when you water it
fired|Fire it and|when you fire it
picked up|Take a cutting and|when you take a cutting
crowded|When plants crowd it,|when plants crowd it
alone|When nothing grows near it,|when nothing grows near it
hurt|When something hurts it,|when something hurts it
warmed|When something warms it,|when something warms it
note heard|When it hears a note,|when it hears a note
mud near|When a mud creature comes near,|when a mud creature comes near
shot passes|When a shot flies past,|when a shot flies past
by water|Next to water,|next to water
by fire|Next to a fire,|next to a fire
noon|In the midday sun,|in the midday sun
rain|When it rains,|in the rain
gust|In a gust of wind,|when the wind blows hard
frost|When it freezes,|when it freezes
dry spell|When its ground dries out,|when its ground dries out`),
at=(k,n)=>SELF[k]?SELF[k][n][0]:n?low(Habit.words.on[k]):Habit.words.on[k]+',',
// what a doing does. {t} on what, {p} the same thing said short. Letters before a colon: only for that target (b any body, p any plant, the letters of Habit)
DOES=T(`
pull|pulls {t} a step closer|S:draws loose seeds to its foot|W:pulls water out of the pond and splashes it over the ground between|L:pulls the light over to itself
push|pushes {t} a step away|S:blows loose seeds away|W:pushes the water back|L:pushes the light a few steps away
throw|throws {t} a step or two to the side|S:throws loose seeds high in the air|W:throws water from the pond over the ground|T:throws a loose stone high in the air|L:throws a ball of light a few steps off
swap places|swaps places with {t}
grow|makes {t} grow a size bigger|I:grows a size bigger and ripens a seed
shrink|makes {t} shrink a size|I:shrinks a size
copy colour|turns the colour of {t}|P:turns the colour of your clothes|W:turns blue like the water|L:turns yellow like the light
copy shape|looks just like {t} for the rest of the day
light|lights up {t}|I:lights up|b:puts a light on {t} that follows {p} about|L:makes the light brighter
darken|puts {t} in the dark for a few seconds|I:wraps itself in the dark for a few seconds|L:puts out the nearest light
warm|warms {t}|I:warms itself|G:warms the ground round it and thaws it|W:warms the water until it steams
cool|chills {t}|I:goes cold and chills its own ground|b:chills {t} and slows {p} down
wet|splashes water over {t}|I:waters itself|G:waters the ground round it
dry|dries out the ground under {t}|I:dries out its own ground|G:dries out the ground round it
feed ground|feeds the soil under {t}|I:feeds its own soil|G:feeds the soil round it
drain ground|drinks the ground under {t} dry|G:drinks the ground round it dry and ripens a seed|W:drinks from the nearest water and ripens a seed
drop seeds|drops {n} beside it|G:drops {n}|b:throws {t} {n}
drop nectar|drops nectar, which brings animals to eat it|P:drops nectar for you to pick up
make a thing|makes {o} and drops it on the ground
mist|covers {t} in mist, which wets the ground|I:wraps itself in mist, which wets its ground|W:raises mist off the nearest water|b:wraps {t} in mist
bubbles|blows bubbles out of {t}|G:blows bubbles from the ground|S:floats loose seeds off in bubbles|T:lifts a loose stone in a bubble
lift and float|lifts {t} off the ground for a few seconds|I:floats off the ground for a few seconds|S:keeps loose seeds floating in the air|W:lifts a ball of water out of the pond and drops it nearby
sink and hide|pulls {t} underground for a few seconds|I:sinks underground for a few seconds|b:hides {t} in a cloud of dust|S:buries loose seeds, and some of them come up|T:buries a loose stone, which feeds the soil
hop a tile|makes {t} hop one step|I:hops one step
turn to face|turns to face {t}|L:turns to the light and ripens a seed
play a note|plays a note to {t}|I:plays a note, which sets off plants that wait for one
repeat a note|plays the last note it heard to {t}|I:plays the last note it heard again
open|makes {t} open and ripen a seed|I:opens and ripens a seed
close|makes {t} close up for a few seconds|I:closes up for a few seconds
put to sleep|puts {t} to sleep for a while|Y:makes you sleepy and slow for a moment
lure|draws {t} close to it
frighten|frightens {t} away
slow|slows {t} down for a few seconds|p:keeps {t} from doing anything for a few seconds|S:stops loose seeds where they are|T:stops a rolling stone
bounce|bounces {t} into the air|G:shakes the ground, and everything loose on it jumps
tie a thread|ties a thread to {t}, so that when one acts the other does too|T:pulls in a loose stone on a thread
store and let go|soaks up what set it off, and the third time lets it all go|S:swallows loose seeds, and the third time throws them all out|W:drinks from the pond, and the third time sprays it all out|G:soaks up water, and the third time sprays it all out|L:stores the light, and the third time shines very brightly
split in two|splits {t} into two small ones|I:splits into two small plants|L:splits the light into two
wake the ground|breaks up the ground under {t} and feeds it|G:breaks up the ground round it and makes the soil richer
become it|turns into a copy of {t} for the rest of the day|W:turns into a pool of water for the rest of the day
shoot pods|shoots {n1} pods at {t}
shoot thorns|shoots a fan of thorns at {t}
lob a burst pod|lobs a pod at {t} that blows up where it lands
sticky pod|sticks a pod to {t} that blows up a second later|V:spits a pod at {t} that blows up a second later
rooting seed|shoots a seed at {t} that holds {p} to the spot|G:shoots a seed into the ground close by, where it can grow|V:shoots a seed at {t}, where it can grow
whip|whips {t}|b:whips {t} and knocks {p} back
bite and spit|bites {t} and spits {p} out again|T:bites a loose stone and spits it out|Y:bites you and knocks you back
grab and drag|throws a vine round {t} and drags {p} in|V:throws a vine to {t} and pulls you across
lightning|strikes {t} with lightning, which jumps on to wet plants
steam|blows hot steam at {t}|b:scalds {t} with hot steam
freezing breath|breathes frost at {t}|b:breathes frost at {t} and freezes {p} to the spot
dizzy pollen|blows pollen at {t}|b:blows pollen at {t} and makes {p} dizzy
acid|spits acid at {t} that eats through rock
runner|sends a root along the ground to {t}|b:sends a root along the ground that knocks {t} back
burst roots|drives roots up through the ground under {t}
raise a wall|puts up a thorn hedge between itself and {t}|I:puts up a thorn hedge in front of itself
launch|flings {t} through the air|I:flings itself through the air
catch and throw back|makes {t} catch the next shot and throw it back|I:catches the next shot and throws it back
recoil|blasts {t} with air and slides back a step
swell and slump|makes {t} swell up and shove everything away|I:swells up huge and shoves everything away
explode|blows up and leaves a hole full of good soil
jumping fire|sets fire to {t}, and the fire jumps along dry plants
magnet|pulls scrap metal out of the ground and shoots it at {t}`),
PRICE=T(`
thirsty|but that dries out its own ground
short life|but now and then it dies of it
no seeds|but it never makes seeds
sleeps by day|but never in daylight
drains its ground|but that wears out its own soil
goes dark|but then it stays dark and still for a while
needs a neighbour|but only with another plant close by
brittle|but a hard push can snap it
slow|but it is slow to start
attracts mud|but at night it can bring mud creatures`),
// % the part it sits in. What genes.js says it does comes as a second way to put it
GENE=T(`
water|% store$ water, so it grows in dry ground
deep|its roots go down to old water, so it grows in dry ground
waxy|wax on % keeps dry air and salt out
woolly|wool on % keeps it warm, so it grows in the cold
grip|% climb$ over rubble and across gaps
sticky|the sap in % holds loose ground together, so it grows in rubble
pop|its pods burst and throw seeds far, even across a gap
glow|% give$ off light, so it grows in the dark
salty|% drink$ salt and turn$ it to crystal, so it grows on salt
thorn|there are sharp thorns on %
float|its seeds drift on the wind, even across a gap
rot|it turns old leaves into rich soil
ember|% burn$ with a low heat that melts the snow round it
sweet|% make$ nectar, and animals like it for that
moon|it feeds on moonlight, so it grows in the dark
twin|its pods hold two seeds where others have one
giant|% grow$ far too big, and it bears more seeds
jaw|% snap$ shut on anything muddy
walker|its roots pull out of the ground and walk
song|% hum$ in tune, and animals like it for that
dream|its seeds come up in new shapes more often
clock|% open$ at exactly 3:14 and seven seconds
gold|% turn$ sunlight into gold dust, and it bears far more seeds
sky|% lean$ towards the ships overhead`),
// how much it has of a thing: more, less
'''+trait+'''SPOT={dry:'in dry ground',salt:'on salt',cold:'in cold ground',dark:'in deep shade',rubble:'in rubble',edge:'at the edge of the drop',mild:'in soft ground'},
// F the moment and what happens, R what happens and the moment, X how it differs, * its look, @ the moment alone, ~m mother, ~n other parent, ~h ground, ~z size, ~q shape, ~o ~e colours now and before
// in front, only if: ! it can hurt you, _ by night, = it comes by itself, ^ the mother cannot, & she can, % it is good against mud, > it can be fired, + - more or less of it than she has
FORMS={does:'F|R|F *.|R *.|*. F|*. R|It came up ~h. F|It came up ~h. R|It is shaped like ~q. F|It is shaped like ~q. R|It stands ~z. F|It stands ~z. R|It is a child of ~m. F|Half of it is ~n. F|Half of it is ~n. R|There is not much to look at. F|It looks ordinary enough. F|^F That is new, ~m never did it.|^~m never did this. F|^R ~m never did that.|^This one has a trick that ~m does not know. F|&F It has that from ~m.|&It takes after ~m. F|&R So does ~m.|!F Stand back.|!Keep your distance. F|!R Keep children off it.|_By day it is an ordinary plant. F|_It does nothing all day. F|=Leave it alone and watch. F|=F You need do nothing for it.|%Plant it where mud comes. F|%F That makes it a good guard.|>Take a cutting along. F|>F Mind where you point it.',
has:'F|F *.|*. F|It came up ~h. F|It is shaped like ~q. F|It stands ~z. F|It is a child of ~m. F|Half of it is ~n. F|There is not much to look at. F|^F That is new, ~m never had it.|^~m has nothing of the kind. F|+F It does so more than ~m.|&It takes after ~m. F',
small:'^It is ~m again, except that X.|^You would take it for ~m, but X.|^X. ~m has nothing of the kind.|+X, a little more than with ~m.|+X, as with ~m, only more so.|-X, though less than with ~m.|-X, but not as much as with ~m.|^X. Otherwise it is ~m.|^You can tell it from ~m because X.|^Only one thing has changed since ~m: X.|^You can see ~m in it, but X.|^There is little to tell it from ~m, only that X.|^It is a child of ~m, and X.',
colour:'The flowers are ~o where ~m has ~e ones.|~m flowers ~e, and this one flowers ~o.|It is ~m with ~o flowers instead of ~e ones.|The flowers have gone from ~e to ~o in one generation.|It is like ~m in all but the flowers, which are ~o.',
quiet:'It does something @. Nobody has seen what yet.|*. It does something @, and nobody has seen what.|Nobody has seen yet what it does @. *.|Something happens @, but nobody knows what. *.|Watch it @. Nobody has seen yet what it does.|It came up ~h. It does something @, nobody knows what.'},recent=[];
for(const k in FORMS)FORMS[k]=sp(FORMS[k],'|');
'''+lookf+'''
// on what: [letter, how it is called, called short]
function whom(s,h){const o=h.on,mine=/^(tou|pas|pus|wat|fir|pic)/.test(o),k=h.to==='what it hates'?Habit.hates(s):h.to,you=['P',o==='fired'?'people nearby':mine?'you':'anyone nearby',mine&&o!=='fired'?'you':'them'];
 if(k==='the cause')return mine?['P','you','you']:/^ani/.test(o)?['B','the animal','it']:/^mud/.test(o)?['M','the creature','it']:o==='hurt'?['Q','whatever hurt it','it']:o==='shot passes'?['Q','whoever fired it','them']:['N','the plant next to it','it'];
 return{itself:['I','itself','itself'],'own kind':['K','the nearest one of its kind','it'],'nearest plant':['N','the plant next to it','it'],'plants around':['A','the plants round it','them'],ground:['G','the ground round it','it'],animals:['B',/^ani/.test(o)?'the animal':'the nearest animal','it'],people:you,'loose seeds':['S','loose seeds','them'],water:['W','the nearest water','it'],stones:['T','a loose stone','it'],light:['L','the light','it'],'mud creatures':['M',/^mud/.test(o)?'the creature':'the nearest mud creature','it'],'whoever is closest':mine&&o!=='fired'?['P','you','you']:['Q','whoever is closest','them'],'where you point':['V','the place you point at','it']}[k]}
// one act in plain words. again: the thing was named a moment ago
function act(s,h,b,again){const w=whom(s,{...h,to:b.to}),L=DOES[b.do]||[],c=(w[1]==='you'?'Y':'')+w[0]+('PBMQ'.includes(w[0])?'b':'KNA'.includes(w[0])?'p':'');let t=(L[0]||['does something'])[0];for(const z of c){const q=L.find(l=>l[0].startsWith(z+':'));if(q){t=q.join(';').slice(2);break}}
 const k=h.amt||1,T=again===w[1]&&w[0]!=='I'?w[2]:w[1];if(w[1]!=='you'&&/ your? | your?$/.test(t))t=t.replace('your clothes',T==='them'?'their clothes':"somebody's clothes").replace(' for you to pick up',' on the ground');return[t.replace('{t}',T).replace(/\\{p\\}/g,w[2]).replace('{n}',k>1?'two seeds':'a seed').replace('{n1}',['two','three','four'][k-1]).replace('{o}',Habit.words.thing[h.out]||'a smooth stone'),w[1]]}
// a habit, whole: what it does, what follows, the price. F and R
function habit(s,h,short){const[a,w]=act(s,h,h),b=h.then&&!short&&act(s,h,h.then,w)[0],c=PRICE[h.cost]&&!short?', '+PRICE[h.cost][0][0]:'',l=/, /.test(a);return{F:at(h.on,0)+' it '+a+(b?(l?'. Then it ':', then ')+b:'')+c+'.',R:b||l?'':cap('it '+a+' '+at(h.on,1)+c+'.'),on:h.on,g:kin(h.do),h}}
// a gene
function has(s,q,n=2){const p='the '+q.part,on={'at dawn':'dawn','at night':'night','in rain':'rain','in frost':'frost','in strong wind':'gust','in midday sun':'noon','when touched':'touched'}[q.when],x=pick([GENE[q.g][0][0].replace('%',p).replace(/\\$/g,/m$|k$/.test(p)?'s':''),...(n<2||/clock|jaw|twin|rot|thorn|walker/.test(q.g)?[]:[p+' '+verb(q.part,GENES[q.g].does)])]);return{F:on?at(on,0)+' '+x+'.':cap(x)+'.',on,g:q.g,n:q.n}}
function sentence(s,f,p,hush){const b=frame(s),ls=look(s),m=p.id!==1?p.name:'the home sprout',tw=s.tw||'',sm=s.fate==='small'&&!s.grew,h=s.hab&&s.hab[0],G1=s.genes.find(q=>q.g===s.g)||s.genes[s.genes.length-1],v={m,n:f.crossed&&f.mate.name,h:f.k.has('pond')&&luck(.4)?'beside water':f.k.has('wall')&&luck(.4)?'against a wall':SPOT[f.at],z:b&&{knee:'no higher than your knee',waist:'up to your waist',head:'about your height','great tree':'taller than most trees'}[b.size],q:b&&!/snap|heads/.test(b.plan)&&an(b.plan)};let L,q,X='',fl='',tail='',out='',best=-1;
 const able=()=>{const nh=h&&(!s.g||!s.genes.length);q=nh?habit(s,h):G1&&has(s,G1);if(!q)return;L=nh?FORMS.does:FORMS.has;const o=q.on||'',mine=nh?(p.hab||[]).some(z=>z.do===h.do&&z.on===h.on&&z.to===h.to):p.genes.some(z=>z.g===q.g),t=nh&&whom(s,h),you=t&&/P|Q/.test(t[0]);fl=(mine?'&':'^')+(q.n>1&&mine?'+':'')+(/dusk|night/.test(o)?'_':'')+(/^(tou|wat|pu|pi|fi|pas)/.test(o)?'':'=')+(nh&&you&&Habit.danger({...h,then:null})&&o!=='fired'?'!':'')+(t&&t[0]==='M'&&Habit.danger(h)?'%':'')+(o==='fired'?'>':'')};
 if(hush){L=FORMS.quiet;q={F:'',on:h&&h.on}}
 else if(sm){const A=s.dr||{},B=p.dr||{},df=k=>Math.abs((A[k]||0)-(B[k]||0)),k=Object.keys({...A,...B}).sort((a,b)=>df(b)-df(a))[0],d=df(k)&&A[k]||0,was=B[k]||0;v.o=hue(s.look.bloom);v.e=hue(p.look.bloom);if(d&&TRAIT[k]&&TRAIT[k][+(d<0)]){X=pick(TRAIT[k][+(d<0)]);fl=was*d>0?Math.abs(d)>Math.abs(was)?'+':'-':'^'}else if(/^(The|Bears|Stands|Spreads|Has) /.test(tw)&&!/ than before| habit /.test(tw)){fl='^';X=(/^The/.test(tw)?'':'it ')+low(tw.slice(0,-1))}
  if(X)L=FORMS.small;else if(s.look.flowers&&v.o!==v.e)L=FORMS.colour;if(L&&(h||G1))tail=' '+(h?habit(s,h,1):has(s,G1,1)).F;if(!L)able()}
 else{able();if(s.g&&s.genes.length&&h&&FORMS.has===L)tail=' '+habit(s,h,1).F}
 if(!L)return cap(ls[0]||'it keeps quite still')+'.';
 for(let k=0;k<50&&(best<2.5||k<9);k++){const F=pick(L),c=/^[!_^+=&%>-]/.test(F)?F[0]:'',l=c?F.slice(1):F,S=pick(ls)||'';if(c&&!fl.includes(c)||/\\*/.test(l)&&!S||(l.match(/~\\w/g)||[]).some(z=>!v[z[1]])||/\\bR\\b/.test(l)&&!q.R||c&&/[+-]/.test(c)&&/more|than/.test(X))continue;
  const t=l.replace(/\\b[FR]\\b/,a=>q[a]).replace(/\\bX\\b/,X).replace('@',q&&q.on?at(q.on,1):'').replace('*',cap(S)).replace(/~(\\w)/g,(a,z)=>v[z]).replace(/(^|[.:] )(\\w)/g,(a,x,y)=>x===': '?a:x+y.toUpperCase())+tail,r=(recent.includes(F)?0:2)+rnd()-(t.length>130?1.5:0);if(r>best&&t.length<176&&!G.species.some(z=>z!==s&&(z.note===t||z.nq===t))){best=r;out=t;f.F=F}}
 if(out){recent.push(f.F);if(recent[14])recent.shift()}return out||(q&&q.F||cap(X)+'.'+tail)}
'''
new=new.replace("small:'^It",'small:\'^It',1)
open('f/sent.js','w').write(new)
