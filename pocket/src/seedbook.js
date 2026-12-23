'use strict';
// The seed book: every new plant when no AI answers. What goes with what, a name made of it, one true plain sentence. Hooks Muse by name, loads just before main.js
const Seedbook=(()=>{
if(typeof Muse==='undefined'||typeof GENES==='undefined')return{};
const sp=(s,c=',')=>s.split(c),T=s=>Object.fromEntries(sp(s.trim(),'\n').map(l=>{const[k,...v]=sp(l,'|');return[k,v.map(x=>sp(x,';'))]})),cap=s=>s[0].toUpperCase()+s.slice(1),low=s=>s[0].toLowerCase()+s.slice(1),pick=a=>R.pick(a),luck=p=>rnd()<p,
wp=o=>{let s=0,k,z;for(k in o)s+=o[k];s*=rnd();for(k in o)if(o[k]>0){z=k;if((s-=o[k])<=0)break}return z},
// what calls for which gene, besides hard ground (GENES.need)
HARD=sp('dry,salt,cold,dark,rubble'),SEAS=sp('spring,summer,autumn,winter'),CALLS=T(`
edge|grip9;float7;pop6;sticky2
mild|sweet5;pop5;twin5;song3;thorn3;float3;rot2
pond|water2;float1;moon1
wall|grip2;sticky1
trees|rot1;glow1;moon1
kin|thorn1;walker1;giant1
alone|pop1;float1;song1
spring|sweet1;pop1;twin1
summer|water1;gold1;waxy1
autumn|rot1;float1;twin1
winter|woolly2;ember1
cut|thorn3;twin1;jaw1
watered|water1;giant1;sweet1
trodden|thorn2;deep1;walker1
dung|giant2;rot2;sweet1
shaken|pop2;jaw1;song1
aged|deep1;dream1`),
// good partners, bad partners, and two that make a third thing neither of them was
two=s=>new Set(sp(s).flatMap(x=>[x,sp(x,' ').reverse().join(' ')])),
WITH=two('water thorn,water sweet,deep giant,waxy salty,woolly ember,grip sticky,pop twin,pop float,glow moon,float sky,rot giant,sweet song,sweet jaw,moon dream,song clock'),
FOES=two('deep float,deep walker,giant float,water ember,waxy sticky,woolly waxy,sweet salty'),
THIRD=T('ember water|song\npop sticky|grip\nfloat glow|sky\njaw rot|sweet\nsong twin|clock\nthorn walker|jaw\nglow salty|gold\nrot woolly|ember\nmoon salty|float\nclock moon|dream\npop song|walker\nsweet thorn|jaw\ndeep twin|walker\ngiant rot|song\ndeep pop|thorn\nrot water|giant\nglow thorn|moon'),
// the gene each doing of habits.js is kin to
KIN=T('grip|pull;tie a thread;whip;grab and drag\ngiant|push;grow;swell and slump\npop|throw;drop seeds;bounce;shoot pods;lob a burst pod;explode\nwalker|swap places;hop a tile;runner\ndeep|shrink;drain ground;sink and hide;rooting seed;burst roots\ntwin|copy colour;copy shape;split in two\nglow|light\nmoon|darken\nember|warm;steam;jumping fire\nwoolly|cool;freezing breath\nwater|wet;mist;bubbles;store and let go\nwaxy|dry\nrot|feed ground;wake the ground;acid\nsweet|drop nectar;lure\ngold|make a thing;magnet\nfloat|lift and float;launch;recoil\nsky|turn to face;lightning\nclock|open\njaw|close;bite and spit;catch and throw back\ndream|put to sleep;become it;dizzy pollen\nthorn|frighten;shoot thorns;raise a wall\nsticky|slow;sticky pod'),kin=d=>Object.keys(KIN).find(g=>KIN[g][0].includes(d))||'song',
ONS={edge:/gust|push/,pond:/water|rain/,trees:/dusk|neigh/,kin:/crowd/,alone:/alone/,spring:/dawn|flowers/,summer:/lit|dry|3:14/,autumn:/gust|dusk|dies/,winter:/frost|fire|warm/,cut:/hurt/,watered:/water/,trodden:/passer|push/,dung:/animal/,shaken:/touch/,rain:/rain/},
HUE={glow:52,moon:222,sweet:330,song:262,salty:200,thorn:344,sky:210,jaw:352},hue=h=>[[14,'red'],[44,'orange'],[68,'yellow'],[165,'green'],[250,'blue'],[292,'violet'],[340,'pink'],[361,'red']].find(q=>(h%360+360)%360<q[0])[1],
// what was done to each plant
mem=()=>G.sb=G.sb||{},deed=(id,k,n=1)=>{if(id){const d=mem(),a=d[id]=d[id]||{};a[k]=Math.min(9,(a[k]||0)+n)}},own=s=>s?[...s.genes.map(q=>q.g),...(s.hab||[]).map(h=>kin(h.do))]:[],ctxs=new WeakMap();let last=0;
// where, when, beside whom
function facts(p,c){const id=[p.id,c.x,c.y,G.day]+'',at=Muse.place(c);if(last.id===id)return last;const k=new Set([at,...c.near||[]]),f=last={id,p,at,k,mate:c.mate,run:0},l=G.land,d=mem()[p.id];for(const q in d)if(d[q]>1)k.add(q);if(p.id>1&&G.day-(p.day||0)>24)k.add('aged');
 try{const w=Season.at(l);k.add(SEAS[w.season]);if(w.rain>.2)k.add('rain')}catch(e){}
 if(l&&!l.deep&&c.x>=0){let n=0,m=0,b=0;const i=l.I(c.x,c.y),z=l.plots.get(i);for(let y=-3;y<4;y++)for(let x=-3;x<4;x++)if((x||y)&&l.in(c.x+x,c.y+y)){const j=l.I(c.x+x,c.y+y),s=l.live[j]&&SP(l.live[j]),q=Math.hypot(x,y),v=(1+rnd())/(1+q);if(l.water[j])k.add('pond');else if(q<2&&l.solid[j])k.add('wall');if(!s)continue;n++;if(s===p){m++;continue}if(Flora.tier(s.look)>2)k.add('trees');if(v>b){b=v;f.mate=s}}if(m>18)k.add('kin');if(!n)k.add('alone');if(luck(.5))f.mate=null;if(l.soil[i]>.8)k.add('dung');if(z&&z.wet&&!z.dryN)k.add('watered')}
 // how long this line has come up in the same kind of place
 for(let s=p;s&&s.at===at&&f.run<6;s=s.parent>0&&SP(s.parent))f.run++;return f}
function pull(f,p){const o={},me=own(p),his=own(f.mate),far=1+.4*f.run;for(const g of GKEYS)o[g]=.3+(GENES[g].need[HARD.indexOf(f.at)]||0)*8*far;for(const k of f.k)for(const x of(CALLS[k]||[[]])[0])o[x.slice(0,-1)]+=x.slice(-1)*(k===f.at?.7*far:.6);
 for(const g in o){let m=me.includes(g)?1.25:1;for(const a of me)m*=WITH.has(a+' '+g)?1.7:FOES.has(a+' '+g)?.25:1;o[g]*=Math.min(6,his.includes(g)?m*3:m)}
 for(const a of me)for(const b of his[0]?his:me){const t=THIRD[[a,b].sort().join(' ')]+'';if(o[t]&&!me.includes(t)&&!his.includes(t)){o[t]+=6;f.third=t}}return o}
// one gene changes
function gene(p,c){const f=facts(p,c),o=pull(f,p),L=luckNow(),is=g=>p.genes.find(q=>q.g===g);for(const g in o)o[g]*=[1,.55,.13*L,.035*L][GENES[g].rar]*(f.third===g?3:1)*((is(g)||{}).n>2?.3:1);
 const g=wp(o),was=is(g),d={g,part:was&&luck(.6)?was.part:pick(GENES[g].parts),when:/clock|twin|giant/.test(g)||luck(.42)?'always':/glow|moon|ember/.test(g)?'at night':luck(.4)?{cold:'in frost',edge:'in strong wind',dry:'in midday sun',mild:'in rain',rubble:'when touched'}[f.at]||'at dawn':pick(WHENS),sb:f,rar:Math.max(GENES[g].rar,was&&was.n>1?2:0),seed:R.int(1e6),place:c,body:''};d.name=plainName(d,R);if(HUE[g]&&luck(.6))d.bloom=HUE[g]+R.range(-9,9);return d}
// a habit: moment, doing, target, what may follow (Muse.LEADS), price
function roll(p,c,kind){if(c.want)return;const f=facts(p,c),wild=kind==='wild',lim=Muse.mayHurt(c),bold=lim>0&&luck(wild?.6:.3),o=pull(f,p),ph=p.hab&&p.hab[0]||0,on={},dw={},live=G.species.flatMap(s=>(s.hab||[]).map(h=>h.do)),keep=luck(.3);
 for(const k of Habit.ON)if(bold||!/^(hurt|mud|shot|full|pick|fired)/.test(k)||k==='hurt'&&f.k.has('cut')){let w=k==='3:14'?.12:.35;for(const q of f.k)if((ONS[q]||Muse.SUIT[q]||/^$/).test(k))w+=q===f.at?1.5+.5*f.run:1;if(ph.on===k)w+=1.6;if(bold&&/hurt|mud|fired/.test(k))w+=1.2;on[k]=w}
 const q=wp(on);for(const d of Habit.DO){const h=Muse.danger({on:q,do:d,to:'people',amt:1});if(h<=lim&&(!h||bold))dw[d]=(.12+((Muse.LEADS[q]||[]).includes(d)?3:0)+(bold&&(Muse.BOLD[q]||[]).includes(d)?5:0)+(keep&&ph.do===d?4:0))*(.5+Math.min(8,o[kin(d)])*.5)*(live.includes(d)?.35:1)*(/become|swap|split|copy s|explode|lightn|jumping/.test(d)?.35:1)}
 const d=wp(dw),a=Muse.one(d,q),n=(Muse.THEN[d]||[]).filter(x=>dw[x]),e=(wild||luck(.12))&&(n[0]&&luck(.75)?pick(n):wp(dw));if(!a)return;const h=Muse.join({on:q,...a},e&&e!==d&&Muse.one(e,q),wild);return Muse.danger(h)<=lim&&Habit.ok(h)&&h}
// names. First words | last words by ability, place, season, look, deed. genes.js, flora.js and ai.js lend more
const WORD=T(`
water|Cask|cup;pail;dock
deep|Anchor|root;wort
waxy|Tallow|leaf;seal;balm
woolly|Fleece|foot;ear;cap
grip|Latch|lock;crook;vine
sticky|Treacle|wort;bane
pop|Pea|rattle;vetch
glow|Taper|wort;wick;eye
salty|Samphire|cap;cress
thorn|Briar|thorn;comb
float|Moth|down;tail;veil
rot|Barrow|wort;moss
ember|Kettle|bell;pipe;pot
sweet|Mead|balm;cup;sorrel
moon|Owl|wort;eye
twin|Brother|vetch;pod
giant|Steeple|dock;stool
jaw|Trap|snare;purse
walker|Drover|foot;heel
song|Fiddle|bell;reed
dream|Pillow|cap;poppy
clock|Noon|bell;dial
gold|Guinea|cup;button
sky|Lark|spur;crest
dry|Dust;Chalk;Clay
salt|Shore;Tide;Salt
cold|Frost;Winter;Rime
dark|Cellar;Vault;Shade
rubble|Brick;Cobble;Mortar
edge|Ledge;Cliff;Brink
mild|Chapel;Yard;Meadow
pond|Pond
wall|Gable
trees|Wood
spring|Lent;Cuckoo
summer|Hay;Lammas
autumn|Harvest;Stubble
winter|Advent;Yule
cut|Pollard
trodden|Path;Cart
dung|Byre;Goat
knee|Dwarf
stripes|Ribbon
spots|Freckle
rose|Rose
red|Cherry
orange|Copper
yellow|Primrose
blue|Smock`),
// made by hand, each for two things that met (the second by its first letters)
HAND={};`
water|tho Pincushion Well,Hedge Cistern|sal Brinecup|emb Kettle Bell,Singing Kettle,Copper Kettle|dry Camel Thorn|dar Cistern Lily|dee Wellrope|swe Meadcup|gri Bucket Chain|son Gurgle Pipe|edg Spillway|twi Milk Yoke|moo Tidewort
deep|gia Cellar Oak|dry Wellfinder|rub Cornerstone,Anchorwort|dar Crypt Lily|glo Pit Lamp|tho Bodkin Root|tre Oak's Anchor,Hollow Dock|pon Well Lily
waxy|sal Oilskin,Saltcap|dry Candleleaf|salt Sea Candle|wat Raincoat,Duck's Back|glo Candlemas Leaf|swe Honeycomb|emb Sealing Wax,Night Tallow|dar Tallow Fern,Vault Candle
woolly|col Lamb's Mitten,Fleecebell,Muffler|sal Sea Fleece|dar Sleepy Tom|tho Hedgehog Bonnet,Carder's Comb|flo Snowgoose Down,Eiderwort|gri Scarf Vine|dre Nightcap|gia Great Fleece|son Muffled Bell|win Advent Mitten|edg Goat's Shawl
grip|edg Ledgehugger,Handhold,Bridge Ivy|sti Holdfast|wall Jack's Banister,Wallflower Nan|tho Fishhook,Bramble Rope|jaw Mousetrap Vine|tre Woodbine Tom|twi Handfast|glo Bell Rope|dar Banister Fern
sticky|rub Mason's Paste|swe Treacle Tin|tho Tar Brush,Burr Collar|pop Cobbler's Wax|edg Rock Limpet|wat Gum Lily
pop|twi Castanet|mil Startle Fern|dry Dry Rattle|col January Pea|emb Chestnut Pan|son Tambourine|aut Bonfire Pea|rub Brick Pea
glow|dar Lampwort,Cellar Lamp,Matchgirl|moo Two Lanterns|col Frost Lantern|tho Needle Lamp|swe Honey Lamp,Moth Inn|sal Lighthouse Reed,Harbour Light|salt Harbour Lamp|edg Cliff Beacon|tre Will's Lantern,Foxfire Bell|pon Marsh Lantern|son Vigil Bell,Evensong|win Candlemas Bell,Advent Candle|rub Sweep's Lamp|wat Lamp Lily|wall Gable Lamp|mil Vestry Lamp
salty|salt Saltpan Lily,Brinewort,Crusted Nan|tho Glass Thistle,Salt Needle|dry Lick Stone|col Frostglass|son Glass Harp,Shanty Reed|glo Chandelier Cress|pon Sea Pie
thorn|cut Quarrelsome Nan|swe Sweetbriar Tom,Nettle Honey|dry Pincushion|col Icicle Briar,Blackthorn Winter|gia Great Hatpin|son Fiddler's Briar|twi Tuning Fork|kin Picket|edg Cliff Bodkin
float|edg Brinkdown|pop Shuttlecock|sky Skylark Down|aut Gossamer Tom|moo Moth Sail,Owl Feather|col Drift Goose|pon Paper Boat|son Wind Fiddle|mil Church Fluff
rot|rub Soft Mortar|tre Leaf Sexton|dun Byre Lily,Muckrake Nan|gia Great Barrow|dee Gravedigger,Sexton's Spade|aut All Souls|wat Peat Cup|mil Verger's Loam
ember|col Coalheart|dar Night Oven,Watchfire|swe Toffee Pan|tho Poker Thistle|pop Saint's Chestnut|rub Chimney Nan|dry Kiln Thistle|wall Oven Brick
sweet|mil Bee's Parlour|son Choirboy's Honey|moo Moth's Breakfast|spr Cuckoo Sugar|dun Cowslip Cream|twi Sugar Tongs|col Winter Honey|woo Bee's Blanket|dry Raisin Cup
moon|dar Vesper Fern,Owl Window|dre Sleepwalker,Pillow Moon|col Hunter's Moon,Goose Moon|salt Spring Tide,Tide Table|aut Harvest Moon,Michaelmas Owl|edg Owl's Ledge|tre Hollow Moon
twin|mil Yoke Pea|gia Pillar Pair|spr Double May|col Winter Twins
giant|dun Show Dock|tre Church Elm|dry Barn Door,Long Shadow|wat Rain Glutton|mil Parish Umbrella|wall Gable End|pon Heron's Umbrella
jaw|mil Snapdragon Nan,Mousetrap|tho Iron Glove|cut Nipfinger|sha Shut Purse|rub Cellar Door
walker|rub Pedlar's Boot|tro Footpath Nan|dee Dragged Anchor|col Winter Pilgrim|moo Night Porter|son Drover's Tune|edg Last Step|pon Ferry Reed
song|mil Hum Fern|dar Crypt Choir,Plainsong|col Carol Bell|edg Echo Reed|clo Sexton's Rope|tre Cuckoo Pipe|alo Hermit's Hymn|pon Reed Organ
dream|dar Curtain Fern|col Dormouse Bed|woo Cradle Fleece
clock|mil Sexton's Watch|dar Stopped Clock|col Winter Clock|son Hour Bell
gold|dry Guinea Dust|rub Buried Spoon|swe Honey Guinea
sky|edg Weathercock,Lark's Ladder|salt Mast Reed|flo Swallow Down
light|cag Birdcage Lamp|cha Church Chandelier|tow Lighthouse Pair|nig Reading Lamp
warm|fro Kettle Ring|cag Birdcage Stove|col Windowsill Cat
wet|pas Gutter Nan
mist|clo Kettle Fog|daw Milk Fog
play_a_note|gus Gate Hinge|bel Sunday Bells|nig Night Bell|fro Skating Bell
repeat_a_note|not Parrot Dock,Answering Nan
pull|gus Sail Mender
push|pas Turnstile
throw|ani Gatepost Nan
grow|rai Overnight Tom|cro Overlooker
shrink|tou Snail Horn,Tuckaway
close|tou Shy Nan|dus Early Closing
open|daw Early Riser|3:1 Night Baker|rai Rain Curtain
drop_seeds|pas Spilled Purse|gus Pepper Mill
drop_nectar|dus Moth Saucer
feed_ground|neighbour_d Leaf Widow|rai Worm's Kitchen
lift_and_float|gus Loose Tether,Runaway Kite
sink_and_hide|hur Trapdoor|fro Winter Sleeper
hop_a_tile|nig Moonlight Move
turn_to_face|lit Compass Daisy
put_to_sleep|ani Lullaby Dock,Shepherd's Bed|dus Tom Tuck,Bedtime Bell
lure|ani Salt Lick,Open Gate
frighten|ani Scarecrow,Clapper
slow|pas Idle Lane
store_and_let_go|rai Rain Bank
split_in_two|tou Wishbone
wake_the_ground|daw Early Bell
become_it|sto False Pebble
copy_colour|neighbour_f Sunday Best
copy_shape|nea Changeling
darken|dus Snuffer
cool|lit Larder Slab
dry|rai Airing Rack
bubbles|by_ Washday Reed,Otter's Breath
lob_a_burst_pod|mud Mortar Nan
whip|pas Coachman|cro Market Whip
grab_and_drag|nig Bargehook,Night Ferry
lightning|rai Steeple Jack
steam|wat Whistling Kettle
freezing_breath|fro North Window
raise_a_wall|hur Sudden Hedge
launch|tou Seesaw
jumping_fire|dry Stubble Fire
magnet|rub Iron Filing
catch_and_throw_back|sho Wicket
hollow|edg Bottle Reed,Organ Pipe|rub Chimney Reed
springy|tro Come Again
sour|rub Vinegar Wort
brittle|col Thin China
magnetic|rub Horseshoe`.trim().split('\n').forEach(l=>{const[a,...v]=sp(l,'|');for(const x of v){const[k,w]=x.split(/ (.*)/);HAND[(a+'+'+k).replace(/_/g,' ')]=sp(w)}});
const ONE=/(wort|weed|cap|cup|foot|bell|leaf|wick|lock|eye|ear|vine|root|moss|cress|bane|balm|thorn|dock|tail|down|sprout)$/,A1=k=>[...(WORD[k]||[[]])[0],...(NW[k]||[]).slice(0,3)],A2=k=>(WORD[k]||[])[1]||(/^(bell|star|cup|plume|trumpet|fern|sedge|heart|feather|ribbon)/.test(k)?[k.replace(/s$/,'')]:[]),
parts=s=>{if(!s||s.id===1)return['',''];const n=sp(s.name.replace(/'s\b/,''),' '),m=n[0].match(ONE),[a,b]=s.sb?sp(s.sb,'|'):n[1]?[n[0],low(n[1])]:m&&m.index>2?[n[0].slice(0,m.index),m[0]]:[n[0],''];return[/(ed|ing|y)$|^(Old|False|Early|Late|Great|Little|Grey|Poor|Bitter|Pale|Rank|Plain|Lady|Queen|Mother|Two)/.test(a)&&b?'':a,b]},
// how two words go together. j in one, s belonging, w worn down by the years: Kettle Bell, Kettbell
JOIN={'':(a,b)=>cap(a)+' '+cap(b),j:(a,b)=>a.length+b.length<12&&ONE.test(b)&&a.slice(-1)!==b[0]&&/^.[a-z]+$/.test(a)?cap(a)+b:JOIN[''](a,b),s:(a,b)=>a+"'s "+cap(b),w:(a,b)=>cap(a).replace(/([bcdgklmnprst])\1?(le|er|on|en|ow)$/,'$1')+b},
// how often, first word, last word, how. X Z the best fitting words, a b the mother's, m n the other parent's, P a person, B a beast
WAYS=sp('9 X Z j;4 X Z;3 a Z j;3 X b j;2 m b j;2 a n j;1 a b w;1 Old a;1 False b;2 P Z s;1 B L s;1 B Z j;1 D P;1 D Z;1 X P;1 H b;1 A a;1 Lady Z s;1 Jack X;.5 Great Z;.5 Bitter Z;1 X W j;.6 Mother X;.5 Church Z;.5 b a;.5 Queen Z s',';').map(x=>sp(x,' ')),
free=n=>n.length<19&&!n.split(' ')[2]&&!Muse.taken(n)&&!Muse.RUDE.test(n)&&!Muse.RUDE_NAME.test(n)&&!/(\w{4,}).*\1|(\w)\2\2|^(\w+) ?\3/i.test(n);
function nameOf(s,f,p){const h=s.fate!=='small'&&!s.g&&s.hab?s.hab[0]:0,g=h?kin(h.do):s.g,b=frame(s),looks=b?[b.top,b.leaf,b.plan,b.skin,b.size]:[s.look.form,s.look.flowers?hue(s.look.bloom):''],[a1,a2]=parts(p),[m1,m2]=parts(f.mate),mom=own(p),set=(n,...q)=>{s.sb=q.join('|');return n},fw=b?[Muse.N2[b.plan]]:(Flora.F[s.look.form]||{}).w||[];let k,n;
 // a strain: one new word before what its mother is called
 if(s.fate==='small'){const ad=[...looks,...[...f.k].filter(k=>!GENES[k])].flatMap(A1).concat(sp('Late,Grey,False,Little,Poor,Bent')),w=sp(p.name,' ').pop();for(k=0;k<60;k++)if(free(n=JOIN[''](k<3&&f.adj||pick(ad),k%4>2&&a1||w)))return set(n,a1||w,a1?a2:'')}
 if(luck(.36)){const o=[],all=[...f.k,...looks,...mom,...own(f.mate),g,h.on,h.to],K=q=>all.some(z=>z&&z.startsWith(q));for(k in HAND){const[x,y]=sp(k,'+');if((x===g||x===h.do)&&K(y)||g&&g.startsWith(y)&&K(x))o.push(...HAND[k])}n=o[0]&&pick(o);if(n&&free(n))return set(n,...parts({name:n}))}
 const o1={},o2={},put=(o,a,w)=>a.forEach(x=>{if(x)o[x]=(o[x]||0)+w/a.length});
 put(o1,A1(g),4);mom.slice(-2).forEach(k=>put(o1,A1(k),1.2));for(k of f.k)put(o1,A1(k),k===f.at?2.4:.9);looks.forEach(k=>{put(o1,A1(k),1.1);put(o2,A2(k),2)});put(o1,[a1],2.2);put(o1,[m1],2);put(o1,Muse.N0,.6);put(o2,A2(g),3);put(o2,fw,2.4);put(o2,[a2],2.4);put(o2,[m2],1.5);if(!b)put(o1,fw,1.6);
 const of=x=>()=>pick(sp(x)),V={X:()=>wp(o1),Z:()=>wp(o2),a:()=>a1,b:()=>a2,m:()=>m1,n:()=>m2,P:()=>pick(Muse.N1),B:of('Hare,Goose,Fox,Lamb,Cuckoo,Toad,Ox,Adder,Heron,Crow'),L:of('ear,foot,tongue,beard,eye,claw'),W:of('wort,vetch,cress,dock,mallow,sorrel'),H:()=>pick([...A1(f.at),'Hill']),A:()=>pick(A1(g)),D:()=>({grip:'Clinging',walker:'Wandering',song:'Humming',dream:'Dozing',giant:'Leaning',float:'Drifting',jaw:'Snapping',thorn:'Scratching',water:'Dripping',deep:'Sitting'}[g]||'Early')};
 for(k=0;k<90;k++){const q=WAYS[wp(WAYS.map(q=>+q[0]))],[x,y]=[1,2].map(i=>V[q[i]]?V[q[i]]():q[i]);if(x&&y&&free(n=JOIN[q[3]||''](x,y)))return set(n,x,low(y))}
 return set(plainName({g,part:'stem'},R),a1,a2)}
// sentences: when, and what one sees, hears or touches. What a habit leaves behind stands in Muse.SAID
const SEEN=T(`
dawn|at first light;as the sun comes up
dusk|at dusk;as the light goes
night|after dark;in the night
rain|in the rain;when it rains
frost|in hard frost;when it freezes
gust|in a gust;when the wind gets up
passer-by|when you walk past;as you go by
touched|when you touch it;if you brush against it
watered|when you water it;after a can of water
pushed|if you give it a shove
note heard|if somebody whistles
picked up|when you take a cutting
fired|when you fire it
noon|at midday;in full sun
water|water comes out of % at a touch
deep|you pull with both hands and it does not move
waxy|water runs off % in beads
woolly|there is thick down all over %
grip|% curl$ round your finger
sticky|% stick$ to your glove
pop|you hear a crack and seeds come down
glow|% give$ enough light to read by
salty|there is a white crust on %
thorn|% pull$ a thread out of your sleeve
float|its seeds come loose and drift past your ear
rot|the soil at its foot is black and full of worms
ember|you can warm your hands at %
sweet|bees stand in line for %
moon|% turn$ to the moon
twin|everything on it comes in twos
giant|one part of it is far too big for the rest
jaw|% snap$ shut on a fly
walker|there is a trail of holes behind it
song|you hear % before you see it
dream|no two of its seeds are alike
clock|you can set a watch by %
gold|% leave$ gold on your fingers
sky|% point$ straight up`),
at=k=>SEEN[k]?SEEN[k][0]:[low(Habit.words.on[k])],
// as Drift finds it: more of it, less of it
TRAIT=T(`
hollow|the stem knocks like an empty jug|the stem is solid right through
heavy|it leans under its own weight|a cut stem weighs next to nothing
springy|the stem comes back when you push it over
sticky|the leaves hold on to your sleeve
waxy|rain runs off the leaves in beads
hairy|there is fine hair on the leaves
oily|the leaves leave a greasy mark on your fingers
brittle|a twig snaps when you only meant to move it
magnetic|a dropped nail turns to point at its roots
warm|the leaves are warmer than your hand|the leaves are cold even in the sun
thirsty|the soil at its foot is the first to dry out|the soil at its foot is the last to dry out
salty|you taste salt on a finger that has touched it
sour|the sap makes your mouth pucker
sweet|you smell the flowers from two steps off
foul|you smell the leaves before you see them
shiny|the leaves throw small spots of light|the leaves hardly catch the light
clear|you see the shadow of your finger through a leaf
bitter|one bite of a leaf is enough
loud|the leaves rustle in hardly any wind
twist|the stem has half a turn in it, like rope
stiff|the stem stands straight in the wind|the stem flops over your hand
slick|your thumb slides off the leaves
night|the leaves are the last thing you can see at dusk
early|the buds open before the others have started|the buds are still shut when the others are done
deep|it takes a spade to get it out|it comes out of the ground with two fingers`),
SPOT={dry:'in cracked dry earth',salt:'on the salt',cold:'in cold ground',dark:'in deep shade',rubble:'in rubble',edge:'at the edge of the drop',mild:'in soft ground'},
// @ when, # what, * its look, ~m mother, ~n other parent, ~h ground, ~z size, ~q shape, ~c price. In front: ! can hurt, _ by night, = comes by itself, ^ its mother cannot, + - stronger or weaker than she is
FORMS={both:'@#|*, and @#|*, but @#|It came up ~h, and @#|It grows ~h, and @#|It is a child of ~m, and @#|Half of it is ~n, and @#|It stands ~z, and @#|It is shaped like ~q, and @#|It looks ordinary enough, but @#|There is not much to look at, but @#|You can tell it from the others because @#|^You would not expect it of a child of ~m, but @#|!Give it room, because @#|!Stand well back, because @#|^@#, which ~m never did|What you notice is that @#|You might walk past it, but @#',
when:'# @|#, but only @|# @, and *|@#, and *|@#, ~c|# @, ~c|_It does nothing all day, but @#|=Most of the time nothing happens, but @#|=Wait beside it, and @#|=It takes some patience, but @#|=Sit by it long enough, and @#|=It keeps still for hours, but @#',
any:'#|#, and *|#, but otherwise it is plain enough|+#, more than with its mother|Bend down to it and #|Stop beside it and #|It looks ordinary until you notice that #',
small:'^It is ~m again, except that #|^You would take it for ~m, but #|^#, and ~m has nothing of the kind|+#, a little more than with ~m|+#, as with ~m, only more so|-#, though less than with ~m|-#, but not as much as with ~m|#, and *|*, and #|^#, but otherwise it is ~m|^Beside ~m you can tell them apart, because #|The first of them came up ~h, and #|^It grows like ~m, but #|^It has not gone far from ~m, but #|It came of ~m, and #|^You can see ~m in it, but #|^There is little to tell it from ~m, only that #',
colour:'The flowers are ~o where ~m has ~e ones|~m flowers ~e, and this one flowers ~o|It is ~m with ~o flowers instead of ~e ones|The flowers have gone from ~e to ~o in one generation|It is like ~m in all but the flowers, which are ~o',
quiet:'Nobody has seen it do anything yet, but *|All that can be said so far is that *|*, and that is all anybody can say about it so far|It keeps quite still while you look, and *|It came up ~h, and *|It is a child of ~m, and *'},recent=[];
for(const k in FORMS)FORMS[k]=sp(FORMS[k],'|');FORMS.when.push(...FORMS.both);FORMS.any.push(...FORMS.both.slice(1));
const an=x=>(/towers|jaws|bellows|prongs|springs/.test(x)?'a pair of ':/^[aou]/.test(x)?'an ':'a ')+x,frame=s=>s.body&&s.body.plan?s.body:null;
function look(s){const b=frame(s),o=[],put=(a,t,x)=>{if(a.test(t))o.push(x)};if(!b){const n=low((Flora.F[s.look.form]||{}).n||'weed'),c=s.look.flowers&&hue(s.look.bloom);if(!/weed|plant/.test(n))o.push('it looks like '+(/moss|grain|bamboo/.test(n)?n:an(n)));if(c)o.push('the flowers are '+c,'it has '+c+' flowers');return o}
 const l=b.leaf;o.push('it has '+(/lea|needl|blad|curl/.test(l)?l:'leaves like '+(l==='fern'?'a fern':l)));put(/bell|star|cup|plume|tassel|berr|thist|trump|dais/,b.top,'it carries '+b.top+' at the top');put(/stripes|spots/,b.skin,'it has '+b.skin);put(/lights|threads|crystals|tendrils/,b.extra,'there are '+b.extra+' on it');put(/bark|reed|glass|coral/,b.stem,'the stem looks like '+b.stem);return o}
// a habit as it looks from outside, or a gene
function see(s,f,h){if(!h){const q=s.genes.find(q=>q.g===s.g)||s.genes[s.genes.length-1],p='the '+(q&&q.part);return q&&{x:[...SEEN[q.g][0].map(t=>t.replace('%',p).replace('$',/m$|k$/.test(p)?'s':'')),...(/clock|dream|jaw|twin|rot/.test(q.g)?[]:[p+' '+verb(q.part,GENES[q.g].does)])],g:q.g,n:q.n,on:{'at dawn':'dawn','at night':'night','in rain':'rain','in frost':'frost','in strong wind':'gust','in midday sun':'noon','when touched':'touched'}[q.when]}}
 const O=h.to!=='itself'&&{grow:'stands a hand taller',shrink:'would fit under a bucket',open:'opens with a creak',close:'shuts with a click','lift and float':'hangs in the air','sink and hide':'goes under the soil','hop a tile':'is one step from where it was','swell and slump':'swells, creaks and sags'}[h.do],
 x=O?[(/kind|plant/.test(h.to)?'its neighbour ':'something close by ')+O]:(Muse.SAY(h.do)||[]).filter(l=>!/[.?] \w|board|paint|the wood|a nail|no reason|frost has|rings when|cup of w|not rained|^(Small|Clack|Bits|A |Six|Pluck)/.test(l)&&!(/^(rain|by w|watered)/.test(h.on)&&/dust|cracks|bee/i.test(l)||/dusk|night|3:14/.test(h.on)&&/hens|noon|shadow|bee|lawn/.test(l))).map(l=>low(l.slice(0,-1).replace('{y}',pick(['beside it','a step away','behind it','close by']))));
 return{x:x[0]?x:['it '+Muse.act(h.do,h.to,h.out)],on:h.on,g:kin(h.do),h}}
function sentence(s,f,p,hush){const b=frame(s),ls=look(s),m=p.id!==1?p.name:'the home sprout',sm=s.fate==='small'&&!s.grew,tw=sm&&s.tw||'',q=!hush&&(sm?(s.hab||[]).filter(h=>Habit.say(h)===tw).map(h=>see(s,f,h))[0]:see(s,f,!s.g&&s.hab&&s.hab[0])),v={m,n:f.crossed&&f.mate.name,h:f.k.has('pond')&&luck(.4)?'beside water':f.k.has('wall')&&luck(.4)?'against a wall':SPOT[f.at],z:b&&{knee:'no higher than your knee',waist:'up to your waist',head:'about your height','great tree':'taller than most trees'}[b.size],q:b&&!/snap|heads/.test(b.plan)&&an(b.plan)};let L=FORMS.quiet,x=[''],w=x,fl='',out='',best=-1;
 if(q){const o=q.on||'';x=q.x;w=o?at(o):w;L=o?FORMS.when:FORMS.any;fl=(own(p).includes(q.g)?'':'^')+(q.n>1?'+':'')+(/dusk|night|3:14/.test(o)?'_':'')+(/^(tou|wate|pu|pi|fi|pass|note)/.test(o)?'':'=');if(q.h){v.c=(Habit.words.cost[q.h.cost]||'').replace(' each time','');if(Habit.danger({...q.h,then:null}))fl+='!'}}
 else if(sm&&!hush){const A=s.dr||{},B=p.dr||{},df=k=>Math.abs((A[k]||0)-(B[k]||0)),k=Object.keys({...A,...B}).sort((a,b)=>df(b)-df(a))[0],d=df(k)&&A[k]||0,was=B[k]||0;v.o=hue(s.look.bloom);v.e=hue(p.look.bloom);if(d&&TRAIT[k]){x=TRAIT[k][+(d<0)];fl=was*d>0?Math.abs(d)>Math.abs(was)?'+':'-':'^'}else if(/^(The|Bears|Stands|Spreads|Has) /.test(tw))fl='^',x=[(/^The/.test(tw)?'':'it ')+low(tw.slice(0,-1))];L=x[0]?FORMS.small:m&&s.look.flowers&&v.o!==v.e?FORMS.colour:L}
 for(let k=0;k<50&&(best<2.5||k<9);k++){const F=pick(L),c=/^[!_^+=-]/.test(F)?F[0]:'',l=c?F.slice(1):F,X=pick(x),W=pick(w),S=pick(ls)||'',sub=/^(when|if|as) /.test(W);if(c&&!fl.includes(c)||/\*/.test(l)&&(!S||S.split(' ').some(z=>z[3]&&X.includes(z)))||(l.match(/~\w/g)||[]).some(z=>!v[z[1]])||/#.|(and|but) @/.test(l)&&/ and |,| but | when /.test(X)&&(/#,|\*/.test(l)||/, /.test(X))||W&&(/ (when|if) /.test(X)&&(sub||/# @/.test(l))||W.split(' ').some(z=>z[3]&&z!=='beside'&&(X+l.toLowerCase()).includes(z))||/go by/.test(W)&&/you go/.test(X))||/[+-]/.test(c)&&/more|than/.test(X))continue;
  const t=cap(l.replace('@#',W?W+(sub||l[0]==='@'?', #':' #'):'#').replace('@',W).replace('#',X).replace('*',S).replace(/~(\w)/g,(a,z)=>v[z]))+'.',r=(recent.includes(F)?0:2)+rnd();if(r>best&&t.length<126&&!t.split(' and ')[3]&&!G.species.some(z=>z!==s&&(z.note===t||z.nq===t))){best=r;out=t;f.F=F}}
 if(out){recent.push(f.F);if(recent[16])recent.shift()}return out||cap(x[0]&&!w[0]?x[0]:ls[0]||'it keeps quite still')+'.'}
// a plant gets its name and its sentence when it takes its place among the kinds, with everything about it settled
function finish(s,i){if(!s||s.sb!==undefined||s.ai||s.gift||!s.fate&&!s.g||s.id===1)return s;const p=SP(s.parent)||SP(1),D=ctxs.get(s.dr)||ctxs.get(s)||0,l=G.land,f=D.f||(l&&i>=0?facts(p,l.ctx(i)):{...facts(p,{need:[0,0,0,0,0]}),at:''}),g=s.g||s.hab&&s.hab[0]&&kin(s.hab[0].do),big=s.fate!=='small';f.adj=D.adj;s.at=f.at||undefined;f.crossed=big&&f.mate&&(own(f.mate).includes(g)||f.third===g);if(f.crossed)s.mt=f.mate.id;
 // what does not go together: the older one wears down
 if(s.g&&big)s.genes=s.genes.filter(q=>q.g===g||!FOES.has(g+' '+q.g)||--q.n>0||++q.n&&luck(.5));
 s.name=nameOf(s,f,p);if(typeof s.body==='string')delete s.body;if(s.unk)s.nq=sentence(s,f,p);s.note=sentence(s,f,p,s.unk);return s}
const M={...Muse};
Object.assign(Muse,{take(p,c){if(this.on&&(this.pool[this.key(p,c)]||[])[0])return M.take.call(this,p,c);this.stat.rule++;this.last={parent:p,c};this.nudge(p,c);return gene(p,c)},
 book(d){return this.on?M.book.apply(this,arguments):Object.assign(d,{sb:1,name:plainName(d,R),body:''})},
 roll(p,c,k){return roll(p,c,k)||M.roll.call(this,p,c,k)},
 // a body that shows what it does, and whose child it is
 made(p,c,k,h){const b=Odd.random(R,[h]),o=frame(p);if(o)for(const q of['stem','leaf','skin','top','seed'])if(luck(q==='top'?.25:.5))b[q]=o[q];return{kind:k,place:this.place(c),from:p.id,hab:[h],body:b,name:plainName({g:kin(h.do),part:'stem'},R),note:'',want:c.want}},
 ahead(p,c,k){if(this.on||!this.can()||!p)return M.ahead.apply(this,arguments);this.brew(p,{...c,day:c.day||G.day},k)},
 invent(p,c,k='new'){if(this.on||!this.can())return M.invent.apply(this,arguments);c={...c,day:c.day||G.day};const at=this.place(c),i=this.fresh.findIndex(q=>q.kind===k&&q.want===c.want&&q.from===p.id&&q.place===at&&this.danger(q.hab[0])<=this.mayHurt(c));let q=i>=0&&this.fresh.splice(i,1)[0],n=6;for(this.ahead(p,c,k);n--;q=0)if((q=q||this.compose(p,c,k))&&this.once(q)){this.stat.rule++;return this.dress(q,0)}return null}});
const wrap=(o,k,f)=>{const a=o[k];o[k]=function(...z){try{f(...z)}catch(e){}return a.apply(this,z)}},mk=makeSpecies,add=addSpecies,mine=(s,i)=>{if(!Muse.on)try{finish(s,i)}catch(e){console.warn('seedbook',e)}return s};
makeSpecies=(p,d)=>{const s=mk(p,d);if(d.sb&&!s.g){s.g=d.g;if(d.sb.k)ctxs.set(s,{f:d.sb})}return s};addSpecies=s=>mine(add(s));
// every child passes here with its place, whatever kind of change it is
if(typeof Drift!=='undefined'){const a=Drift.child;Drift.child=function(p,c){const d=a.apply(this,arguments);if(d&&d.dr&&c)ctxs.set(d.dr,{f:{...facts(p,c)},adj:d.adj});return d}}
let seen=new WeakSet(),list;
if(typeof Plant!=='undefined'){const did=k=>i=>deed(G.land.live[i],k);wrap(Plant,'settle',(p,s)=>{if(list===G.species&&!seen.has(s))mine(s,p.i)});wrap(Plant,'trim',did('cut'));wrap(Plant,'shake',did('shaken'))}
// kinds that came in by a side door, and what the player walks over. Plants from before this book keep their words
wrap(Muse,'work',()=>{const l=G.land,m=G.me;if(list!==G.species)for(const s of list=G.species)seen.add(s);for(const s of list)if(!seen.has(s)){mine(s);seen.add(s)}if(l&&!l.deep&&(m.vx||m.vy))deed(l.live[l.I(m.x,m.y)],'trodden',.25)});
return{facts,pull,gene,roll,finish,HAND,FORMS}})();
