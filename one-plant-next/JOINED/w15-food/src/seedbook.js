'use strict';
// The seed book: every new plant when no AI answers. What goes with what, a name made of it, one true plain sentence. Hooks Muse by name, loads just before main.js
const Seedbook=(()=>{
if(typeof Muse==='undefined'||typeof GENES==='undefined')return{};
const sp=(s,c=',')=>s.split(c),T=s=>Object.fromEntries(sp(s.trim(),'\n').map(l=>{const[k,...v]=sp(l,'|');return[k,v.map(x=>sp(x,';'))]})),cap=s=>(s[0]||'').toUpperCase()+s.slice(1),low=s=>s[0].toLowerCase()+s.slice(1),pick=a=>R.pick(a),luck=p=>rnd()<p,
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
JOIN={'':(a,b)=>cap(a)+' '+cap(b),j:(a,b)=>a.length+b.length<12&&ONE.test(b)&&a.slice(-1)!==b[0]&&!/^[aeiou]/.test(b)&&/^.[a-z]+$/.test(a)?cap(a)+b:JOIN[''](a,b),s:(a,b)=>a+"'s "+cap(b),w:(a,b)=>!/^.{2,}[bcdgkmnprt](le|er)$/.test(a)||/^[aeiou]/.test(b)?JOIN.j(a,b):cap(a).replace(/([bcdgklmnprst])\1?(le|er|on|en|ow)$/,'$1')+b},
// how often, first word, last word, how. X Z the best fitting words, a b the mother's, m n the other parent's, P a person, B a beast
WAYS=sp('9 X Z j;4 X Z;3 a Z j;3 X b j;2 m b j;2 a n j;1 a b w;1 Old a;1 False b;2 P Z s;1 B L s;1 B Z j;1 D P;1 D Z;1 X P;1 H b;1 A a;1 Lady Z s;1 Jack X;.5 Great Z;.5 Bitter Z;1 X W j;.6 Mother X;.5 Church Z;.5 b a;.5 Queen Z s',';').map(x=>sp(x,' ')),
// a word for a shape must fit the shape
SHAPE=T(`
fern|fern|feathers|lace|split|frond
frond|fern|feathers|lace|split|palm
feather|feather|plume|fluff
lily|lily|cup|star|trumpet|bowl
bell|bell|trumpet|cup|chandelier|chime
clapper|bell|chandelier|chime
star|star
cup|cup|bowl|pitcher|dish|ladle
goblet|cup|bowl
saucer|cup|bowl|dish
plume|plume|feather|fluff
reed|reed|blade|bamboo|grain|braid|string|ribbon
straw|reed|blade|grain
ivy|vine|tendril|curl|curtain|thread|braid|string|climb
vine|vine|tendril|curl|curtain|thread|braid|string|climb
rope|vine|tendril|braid|string|thread|climb|whip|curl
moss|moss|mat
blanket|moss|mat|woolly|curtain
thistle|thistle|needle|thorn
daisy|dais
heart|hearts
ribbon|ribbon|stripe
wheel|wheel|dais|spiral
umbrella|umbrella|parasol
chandelier|chandelier
candle|chandelier|lamp|light|glow|waxy
needle|needle|thorn|pine
oak|bark|oak
elm|bark
tree|bark|tree
poppy|cup|star|dais
coral|coral
glass|glass|crystal
berry|berr
trumpet|trumpet
tassel|tassel
ladder|ladder|stair
curtain|curtain
lace|lace
rose|rose
moon|moon|night
harp|string|thread|arch|bow
comb|needle|thorn|prong|blade|feather
snare|jaw|thread|tendril|vine|cage|string
switch|whip|blade|reed|string
eye|dais|moon|spot|star|glow|light
leaf|leaves|coins|hearts|squares|fans|giant
fan|fans|feather|sail
clover|coins|hearts
cress|small|coins
sedge|blade|needle
silver|silver|frost`),
lc=n=>n.toLowerCase(),norm=n=>lc(n).replace(/'s\b| /g,''),fits=(n,L)=>{for(const w of sp(lc(n).replace(/'s\b/g,''),' '))for(const k in SHAPE)if((w===k||w.length>k.length+2&&k.length>3&&(w.startsWith(k)||w.endsWith(k)))&&!SHAPE[k].flat().some(q=>L.includes(q)))return false;return true},
// a word runs through a family for two or three children, then it wanders
worn3=(w,s)=>w.length>2&&bag.filter(n=>n.includes(lc(w))).length>2,
free=(n,s,L)=>{if(!fits(n,L)||sp(n.replace(/'s\b/,''),' ').some(w=>[w,...(w.match(ONE)&&w.match(ONE).index>2?[w.slice(0,w.match(ONE).index),w.match(ONE)[0]]:[])].some(w=>worn3(w,s)))||bagn.has(norm(n)))return false;return free0(n)},
free0=n=>n.length<19&&!n.split(' ')[2]&&!Muse.taken(n)&&!Muse.RUDE.test(n)&&!Muse.RUDE_NAME.test(n)&&!/(\w{4,}).*\1|(\w)\2\2|^(\w+) ?\3/i.test(n);
for(const k in Muse.N2){const w=Muse.N2[k];if(!SHAPE[w]&&!/^(cap|pea)$/.test(w))SHAPE[w]=[[k]]}
for(const k in Flora.F)for(const w of Flora.F[k].w||[])if(w.length>3&&!Object.values(NW).flat().some(x=>low(x)===w)&&(!SHAPE[w]||SHAPE[w].fl)){SHAPE[w]=SHAPE[w]||[[]];SHAPE[w].fl=1;SHAPE[w][0].push(k)}
let bag=[],bagn=new Set();
function nameOf(s,f,p){{const o=G.species.filter(z=>z!==s).map(z=>z.name);bag=[...new Set([...o,...(G.sb&&G.sb.n||[])])].map(lc);bagn=new Set(o.map(norm))}const h=s.fate!=='small'&&!s.g&&s.hab?s.hab[0]:0,g=h?kin(h.do):s.g,b=frame(s),looks=b?[b.top,b.leaf,b.plan,b.skin,b.size]:[s.look.form,s.look.flowers?hue(s.look.bloom):''],L=[...looks,...(b?[b.stem,b.extra]:[(Flora.F[s.look.form]||{}).n]),g,...own(s)].join(' ').toLowerCase(),[a1,a2]=parts(p),[m1,m2]=parts(f.mate),mom=own(p),set=(n,...q)=>{s.sb=q.join('|');return n},fw=b?[Muse.N2[b.plan]]:(Flora.F[s.look.form]||{}).w||[];let k,n;
 // a strain: one new word before what its mother is called
 if(s.fate==='small'){const ad=[...looks,...[...f.k].filter(k=>!GENES[k])].flatMap(A1).concat(sp('Late,Grey,False,Little,Poor,Bent')),w=sp(p.name,' ').pop(),B2=[...fw,...looks.flatMap(A2),...own(s).flatMap(A2),'wort','bane','dock','vetch','mallow'];for(k=0;k<120;k++){const y=k>40?pick(B2):k%4>2&&a1||w,x=k>40&&k<70&&a1||(k<3&&f.adj)||pick(ad);if(y&&low(x)!==low(y)&&free(n=JOIN[k>40?'j':''](x,y),s,L))return k>40?set(n,x,low(y)):set(n,a1||w,a1?a2:'')}}
 if(luck(.36)){const o=[],all=[...f.k,...looks,...mom,...own(f.mate),g,h.on,h.to],K=q=>all.some(z=>z&&z.startsWith(q));for(k in HAND){const[x,y]=sp(k,'+');if((x===g||x===h.do)&&K(y)||g&&g.startsWith(y)&&K(x))o.push(...HAND[k])}n=o[0]&&pick(o);for(k=0;n&&k<6;k++,n=pick(o))if(free(n,s,L))return set(n,...parts({name:n}))}
 const o1={},o2={},put=(o,a,w)=>a.forEach(x=>{if(x)o[x]=(o[x]||0)+w/a.length});
 put(o1,A1(g),4);mom.slice(-2).forEach(k=>put(o1,A1(k),1.2));for(k of f.k)put(o1,A1(k),k===f.at?2.4:.9);looks.forEach(k=>{put(o1,A1(k),1.1);put(o2,A2(k),2)});put(o1,[a1],2.2);put(o1,[m1],2);put(o1,Muse.N0,.6);put(o2,A2(g),3);put(o2,fw,2.4);put(o2,[a2],2.4);put(o2,[m2],1.5);if(!b)put(o1,fw,1.6);
 const of=x=>()=>pick(sp(x)),V={X:()=>wp(o1),Z:()=>wp(o2),a:()=>a1,b:()=>a2,m:()=>m1,n:()=>m2,P:()=>pick(Muse.N1),B:of('Hare,Goose,Fox,Lamb,Cuckoo,Toad,Ox,Adder,Heron,Crow'),L:of('ear,foot,tongue,beard,eye,claw'),W:of('wort,vetch,cress,dock,mallow,sorrel'),H:()=>pick([...A1(f.at),'Hill']),A:()=>pick(A1(g)),D:()=>({grip:'Clinging',walker:'Wandering',song:'Humming',dream:'Dozing',giant:'Leaning',float:'Drifting',jaw:'Snapping',thorn:'Scratching',water:'Dripping',deep:'Sitting'}[g]||'Early')};
 for(k=0;k<160;k++){const q=WAYS[wp(WAYS.map(q=>+q[0]))],[x,y]=[1,2].map(i=>V[q[i]]?V[q[i]]():q[i]);if(x&&y&&free(n=JOIN[q[3]||''](x,y),s,L))return set(n,x,low(y))}
 for(k=0;k<200;k++)if(free0(n=JOIN[''](pick([...A1(g),...Muse.N0,...Muse.N1]),pick(sp('wort,bane,vetch,mallow,sorrel,cress,dock')))))return set(n,'','');return set(plainName({g,part:'stem'},R),'','')}
// sentences. A player must know after one reading when it does something and what it does. So: the moment, then the event, as src/habits.js really does it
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
light|lights {t} up|I:lights up|b:puts a light on {t} that follows {p} about|L:makes the light brighter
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
store and let go|stores what set it off, and the third time lets it all out, which sets off the plants round it|S:swallows loose seeds, and the third time throws them all out|W:drinks from the pond, and the third time sprays it all out|G:soaks up water, and the third time sprays it all out|L:stores the light, and the third time shines very brightly
split in two|splits {t} into two small ones|I:splits into two small plants|L:splits the light into two
wake the ground|breaks up the ground under {t} and feeds it|G:breaks up the ground round it and makes the soil richer
become it|turns into a copy of {t} for the rest of the day|W:turns into a pool of water for the rest of the day
shoot pods|shoots {n1} pods at {t}
shoot thorns|shoots a fan of thorns at {t}
lob a burst pod|lobs an exploding pod at {t}
sticky pod|sticks a pod to {t}, and a second later it blows up|V:spits a pod at {t}, and a second later it blows up
rooting seed|shoots a seed at {t} and roots {p} to the spot|G:shoots a seed into the ground close by, where it can grow|V:shoots a seed at {t}, where it can grow
whip|whips {t}|b:whips {t} and knocks {p} back
bite and spit|bites {t} and spits {p} out again|T:bites a loose stone and spits it out|Y:bites you and knocks you back
grab and drag|throws a vine round {t} and drags {p} in|V:throws a vine to {t} and pulls you across
lightning|strikes {t} with lightning, which jumps on to wet plants
steam|blows hot steam at {t}|b:scalds {t} with hot steam
freezing breath|breathes frost at {t}|b:breathes frost at {t} and freezes {p} to the spot
dizzy pollen|blows pollen at {t}|b:blows pollen at {t} and makes {p} dizzy
acid|spits rock-eating acid at {t}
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
float|its seeds drift off a long way, even across a gap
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
TRAIT=T(`
hollow|the stem knocks like an empty jug|the stem is solid right through
heavy|it leans under its own weight|a cut stem weighs next to nothing
springy|the stem comes back when you push it over
sticky|the leaves hold on to your sleeve
waxy|rain runs off the leaves in beads
hairy|there is fine hair on the leaves
oily|the leaves leave a greasy mark on your fingers
brittle|the stem snaps if you bend it
magnetic|a dropped nail turns to point at its roots
warm|the leaves are warmer than your hand|the leaves are cold even in the sun
thirsty|the soil at its foot is the first to dry out|the soil at its foot is the last to dry out
salty|the leaves taste of salt
sour|the sap makes your mouth pucker
sweet|you smell the flowers from two steps off
foul|the leaves stink
shiny|the leaves are shiny enough to throw spots of light|the leaves hardly catch the light
clear|you see the shadow of your finger through a leaf
bitter|the leaves taste bitter
loud|the leaves rustle in hardly any wind
twist|the stem has half a turn in it, like rope
stiff|the stem stands straight in the wind|the stem flops over your hand
slick|your thumb slides off the leaves
night|the leaves are so pale that you can see them in the dark
early|the buds open before the others have started|the buds are still shut when the others are done
deep|it takes a spade to get it out|it comes out of the ground with two fingers`),
SPOT={dry:'in dry ground',salt:'on salt',cold:'in cold ground',dark:'in deep shade',rubble:'in rubble',edge:'at the edge of the drop',mild:'in soft ground'},
// F the moment and what happens, R what happens and the moment, X how it differs, * its look, @ the moment alone, ~m mother, ~n other parent, ~h ground, ~z size, ~q shape, ~o ~e colours now and before
// in front, only if: ! it can hurt you, _ by night, = it comes by itself, ^ the mother cannot, & she can, % it is good against mud, > it can be fired, + - more or less of it than she has
FORMS={does:'F|R|F *.|R *.|*. F|*. R|It came up ~h. F|It came up ~h. R|It is shaped like ~q. F|It is shaped like ~q. R|It stands ~z. F|It stands ~z. R|It is a child of ~m. F|Half of it is ~n. F|Half of it is ~n. R|There is not much to look at. F|It looks ordinary enough. F|^F That is new. ~m never did it.|^~m never did this. F|^R ~m never did that.|^This one has a trick that ~m does not know. F|&F It has that from ~m.|&It takes after ~m. F|&R So does ~m.|!F Stand back.|!Keep your distance. F|!R Keep children off it.|_By day it is an ordinary plant. F|_It does nothing all day. F|=Leave it alone and watch. F|=F You need do nothing for it.|%Plant it where mud comes. F|%F That makes it a good guard.|>Take a cutting along. F|>F Mind where you point it.',
has:'F|F *.|*. F|It came up ~h. F|It is shaped like ~q. F|It stands ~z. F|It is a child of ~m. F|Half of it is ~n. F|There is not much to look at. F|^F That is new. ~m never had it.|^~m has nothing of the kind. F|+F It does so more than ~m.|&It takes after ~m. F',
small:'^It is ~m again, except that X.|^You would take it for ~m, but X.|^X. ~m has nothing of the kind.|+X, a little more than with ~m.|+X, as with ~m, only more so.|-X, though less than with ~m.|-X, but not as much as with ~m.|^X. Otherwise it is ~m.|^You can tell it from ~m because X.|^Only one thing has changed since ~m: X.|^You can see ~m in it, but X.|^There is little to tell it from ~m, only that X.|^It is a child of ~m, and X.',
colour:'The flowers are ~o where ~m has ~e ones.|~m flowers ~e, and this one flowers ~o.|It is ~m with ~o flowers instead of ~e ones.|The flowers have gone from ~e to ~o in one generation.|It is like ~m in all but the flowers, which are ~o.',
quiet:'It does something @. Nobody has seen what yet.|*. It does something @, and nobody has seen what.|Nobody has seen yet what it does @. *.|Something happens @, but nobody knows what. *.|Watch closely @. Nobody has seen yet what it does.|It came up ~h. It does something @, nobody knows what.'},recent=[];
for(const k in FORMS)FORMS[k]=sp(FORMS[k],'|');
const an=x=>(/towers|jaws|bellows|prongs|springs/.test(x)?'a pair of ':/^[aou]/.test(x)?'an ':'a ')+x,frame=s=>s.body&&s.body.plan?s.body:null;
function look(s){const b=frame(s),o=[],put=(a,t,x)=>{if(a.test(t))o.push(x)};if(!b){const n=low((Flora.F[s.look.form]||{}).n||'weed'),c=s.look.flowers&&hue(s.look.bloom);if(!/weed|plant/.test(n))o.push('it looks like '+(/moss|grain|bamboo/.test(n)?n:an(n)));if(c)o.push('the flowers are '+c,'it has '+c+' flowers');return o}
 const l=b.leaf;o.push('it has '+(/lea|needl|blad|curl/.test(l)?l:'leaves like '+(l==='fern'?'a fern':l)));put(/bell|star|cup|plume|tassel|berr|thist|trump|dais/,b.top,'it carries '+b.top+' at the top');put(/stripes|spots/,b.skin,'it has '+b.skin);put(/lights|threads|crystals|tendrils/,b.extra,'there are '+b.extra+' on it');put(/bark|reed|glass|coral/,b.stem,'the stem looks like '+b.stem);return o}

// on what: [letter, how it is called, called short]
function whom(s,h){const o=h.on,mine=/^(tou|pas|pus|wat|fir|pic)/.test(o),k=h.to==='what it hates'?Habit.hates(s):h.to,you=['P',o==='fired'?'people nearby':mine?'you':'anyone nearby',mine&&o!=='fired'?'you':'them'];
 if(k==='the cause')return mine?['P','you','you']:/^ani/.test(o)?['B','the animal','it']:/^mud/.test(o)?['M','the creature','it']:o==='hurt'?['Q','whatever hurt it','it']:o==='shot passes'?['Q','whoever fired it','them']:['N','the plant next to it','it'];
 return{itself:['I','itself','itself'],'own kind':['K','the nearest one of its kind','it'],'nearest plant':['N','the plant next to it','it'],'plants around':['A','the plants round it','them'],ground:['G','the ground round it','it'],animals:['B',/^ani/.test(o)?'the animal':'the nearest animal','it'],people:you,'loose seeds':['S','loose seeds','them'],water:['W','the nearest water','it'],stones:['T','a loose stone','it'],light:['L','the light','it'],'mud creatures':['M',/^mud/.test(o)?'the creature':'the nearest mud creature','it'],'whoever is closest':mine&&o!=='fired'?['P','you','you']:['Q','whoever is closest','them'],'where you point':['V','the place you point at','it']}[k]}
// one act in plain words. again: the thing was named a moment ago
function act(s,h,b,again){const w=whom(s,{...h,to:b.to}),L=DOES[b.do]||[],c=(w[1]==='you'?'Y':'')+w[0]+('PBMQ'.includes(w[0])?'b':'KNA'.includes(w[0])?'p':'');let t=(L[0]||['does something'])[0];for(const z of c){const q=L.find(l=>l[0].startsWith(z+':'));if(q){t=q.join(';').slice(2);break}}
 const k=h.amt||1,T=again===w[1]&&w[0]!=='I'&&!/^(raise|bubb)/.test(b.do)?w[2]:w[1];if(w[1]!=='you'&&/ your? | your?$/.test(t))t=t.replace('your clothes',T==='them'?'their clothes':"somebody's clothes").replace(' for you to pick up',' on the ground');return[t.replace('{t}',T).replace(/\{p\}/g,w[2]).replace('{n}',k>1?'two seeds':'a seed').replace('{n1}',['two','three','four'][k-1]).replace('{o}',Habit.words.thing[h.out]||'a smooth stone'),w[1]]}
// a habit, whole: what it does, what follows, the price. F and R
function habit(s,h,short){const[a,w]=act(s,h,h),b=h.then&&!short&&act(s,h,h.then,w)[0],c=PRICE[h.cost]&&!short?', '+PRICE[h.cost][0][0]:'',l=/, /.test(a),far=l||/ that | where |the creature|the animal/.test(a);return{F:at(h.on,0)+' it '+a+(b?(l?'. Then it ':', then ')+b:'')+c+'.',R:b||far?'':cap('it '+a+' '+at(h.on,1)+c+'.'),on:h.on,g:kin(h.do),h}}
// a gene
function has(s,q,n=2){const p='the '+q.part,on={'at dawn':'dawn','at night':'night','in rain':'rain','in frost':'frost','in strong wind':'gust','in midday sun':'noon','when touched':'touched'}[q.when],x=pick([GENE[q.g][0][0].replace('%',p).replace(/\$/g,/m$|k$/.test(p)?'s':''),...(n<2||/clock|jaw|twin|rot|thorn|walker/.test(q.g)?[]:[p+' '+verb(q.part,GENES[q.g].does)])]);return{F:on?/^(deep|wax|woo|gri|sti|flo|moon|wat|sal|tho|rot|pop)/.test(q.g)?cap(x)+', but only '+at(on,1)+'.':at(on,0)+' '+x+'.':cap(x)+'.',on,g:q.g,n:q.n}}
function sentence(s,f,p,hush){const b=frame(s),ls=look(s),m=p.id!==1?p.name:'the home sprout',tw=s.tw||'',sm=s.fate==='small'&&!s.grew,h=s.hab&&s.hab[0],G1=s.genes.find(q=>q.g===s.g)||s.genes[s.genes.length-1],v={m,n:f.crossed&&f.mate.name,h:f.k.has('pond')&&luck(.4)?'beside water':f.k.has('wall')&&luck(.4)?'against a wall':SPOT[f.at],z:b&&{knee:'no higher than your knee',waist:'up to your waist',head:'about your height','great tree':'taller than most trees'}[b.size],q:b&&!/snap|heads/.test(b.plan)&&an(b.plan)};let L,q,X='',fl='',tail='',out='',best=-1;
 const able=()=>{const nh=h&&(!s.g||!s.genes.length);q=nh?habit(s,h):G1&&has(s,G1);if(!q)return;L=nh?FORMS.does:FORMS.has;const o=q.on||'',mine=nh?(p.hab||[]).some(z=>z.do===h.do&&z.on===h.on&&z.to===h.to):p.genes.some(z=>z.g===q.g),t=nh&&whom(s,h),you=t&&/P|Q/.test(t[0]);fl=(mine?'&':'^')+(q.n>1&&mine?'+':'')+(/dusk|night/.test(o)?'_':'')+(/^(tou|wat|pu|pi|fi|pas)/.test(o)?'':'=')+(nh&&you&&Habit.danger({...h,then:null})&&o!=='fired'?'!':'')+(t&&t[0]==='M'&&Habit.danger(h)?'%':'')+(o==='fired'?'>':'')};
 if(hush){L=FORMS.quiet;q={F:'',on:h&&h.on}}
 else if(sm){const A=s.dr||{},B=p.dr||{},df=k=>Math.abs((A[k]||0)-(B[k]||0)),k=Object.keys({...A,...B}).sort((a,b)=>df(b)-df(a))[0],d=df(k)&&A[k]||0,was=B[k]||0;v.o=hue(s.look.bloom);v.e=hue(p.look.bloom);if(d&&TRAIT[k]&&TRAIT[k][+(d<0)]){X=pick(TRAIT[k][+(d<0)]);fl=was*d>0?Math.abs(d)>Math.abs(was)?'+':'-':'^'}else if(/^(The|Bears|Stands|Spreads|Has) /.test(tw)&&!/ than before| habit /.test(tw)){fl='^';X=(/^The/.test(tw)?'':'it ')+low(tw.slice(0,-1))}
  if(X)L=FORMS.small;else if(s.look.flowers&&v.o!==v.e)L=FORMS.colour;if(L&&(h||G1))tail=' '+(h?habit(s,h,1):has(s,G1,1)).F;if(!L)able()}
 else{able();if(s.g&&s.genes.length&&h&&FORMS.has===L)tail=' '+habit(s,h,1).F}
 if(!L)return cap(ls[0]||'it keeps quite still')+'.';
 for(let k=0;k<50&&(best<2.5||k<9);k++){const F=pick(L),c=/^[!_^+=&%>-]/.test(F)?F[0]:'',l=c?F.slice(1):F,S=pick(ls)||'';if(c&&!fl.includes(c)||/\*/.test(l)&&!S||(l.match(/~\w/g)||[]).some(z=>!v[z[1]])||/\bR\b/.test(l)&&!q.R||c&&/[+-]/.test(c)&&/more|than/.test(X))continue;
  const t=l.replace(/\b[FR]\b/,a=>q[a]).replace(/\bX\b/,X).replace('@',q&&q.on?at(q.on,1):'').replace('*',cap(S)).replace(/~(\w)/g,(a,z)=>v[z]).replace(/(^|[.:] )(\w)/g,(a,x,y)=>x===': '?a:x+y.toUpperCase())+tail,r=(recent.includes(F)?0:2)+rnd()-(t.length>130?1.5:0);if(r>best&&t.length<186&&!G.species.some(z=>z!==s&&(z.note===t||z.nq===t))){best=r;out=t;f.F=F}}
 if(out){recent.push(f.F);if(recent[14])recent.shift()}return out||(q&&q.F||cap(X)+'.'+tail)}
// a plant gets its name and its sentence when it takes its place among the kinds, with everything about it settled
function finish(s,i){if(!s||s.sb!==undefined||s.ai||s.gift||!s.fate&&!s.g||s.id===1)return s;const p=SP(s.parent)||SP(1),D=ctxs.get(s.dr)||ctxs.get(s)||0,l=G.land,f=D.f||(l&&i>=0?facts(p,l.ctx(i)):{...facts(p,{need:[0,0,0,0,0]}),at:''}),g=s.g||s.hab&&s.hab[0]&&kin(s.hab[0].do),big=s.fate!=='small';f.adj=D.adj;s.at=f.at||undefined;f.crossed=big&&f.mate&&(own(f.mate).includes(g)||f.third===g);if(f.crossed)s.mt=f.mate.id;
 // what does not go together: the older one wears down
 if(s.g&&big)s.genes=s.genes.filter(q=>q.g===g||!FOES.has(g+' '+q.g)||--q.n>0||++q.n&&luck(.5));
 s.name=nameOf(s,f,p);{const m=G.sb||(G.sb={}),n=m.n=m.n||[];n.push(s.name);if(n[60])n.shift()}if(typeof s.body==='string')delete s.body;if(s.unk)s.nq=sentence(s,f,p);s.note=sentence(s,f,p,s.unk);return s}
const M={...Muse};
Object.assign(Muse,{take(p,c){if(this.on)return M.take.call(this,p,c);this.stat.rule++;this.last={parent:p,c};this.nudge(p,c);return gene(p,c)},
 book(d){return this.on?M.book.apply(this,arguments):Object.assign(d,{sb:1,name:plainName(d,R),body:''})},
 roll(p,c,k){return !this.on&&roll(p,c,k)||M.roll.call(this,p,c,k)},
 // a body that shows what it does, and whose child it is
 made(p,c,k,h){if(this.on)return M.made.apply(this,arguments);const b=Odd.random(R,[h]),o=frame(p);if(o)for(const q of['stem','leaf','skin','top','seed'])if(luck(q==='top'?.25:.5))b[q]=o[q];return{kind:k,place:this.place(c),from:p.id,hab:[h],body:b,name:plainName({g:kin(h.do),part:'stem'},R),note:'',want:c.want}},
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
