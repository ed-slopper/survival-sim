'use strict';
// ---------- the seed book: every new plant when no AI answers. What goes with what, a name made of it, one plain sentence that is true of it.
// Hooks Muse (ai.js) by name. Loads just before main.js
const Seedbook=(()=>{
if(typeof Muse==='undefined'||typeof GENES==='undefined')return{};
const T=s=>Object.fromEntries(s.trim().split('\n').map(l=>{const i=l.indexOf('|');return[l.slice(0,i),l.slice(i+1).split('|').map(x=>x?x.split(';'):[])]})),
W=s=>Object.fromEntries(s.trim().split('\n').map(l=>{const[k,...a]=l.split(/[ ,]+/);return[k,Object.fromEntries(a.map(x=>{const m=x.match(/^([a-z]+)([\d.]*)$/);return[m[1],+m[2]||2]}))]})),
wp=(r,o)=>{let s=0,k,z='';for(k in o)s+=o[k];s*=r.next();for(k in o)if(o[k]>0){z=k;if((s-=o[k])<=0)break}return z},has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),cap=s=>s?s[0].toUpperCase()+s.slice(1):'',low=s=>s[0].toLowerCase()+s.slice(1);
// ---------- what goes with what. How much each thing calls for a gene
const PULL=W(`
dry water6 deep4 waxy4 giant1 gold.6
salt salty8 waxy5 water1
cold woolly7 ember6
dark glow8 moon6 dream1
rubble sticky5 deep4 rot3 grip4 thorn2 walker2
edge grip6 float5 pop4 sticky2
mild sweet3 pop3 twin3 song2 thorn float rot
pond water float1 moon1
wall grip3 sticky1
trees rot glow1.5 moon1.5
kin thorn walker giant1
alone pop float song1.5
spring sweet pop twin
summer water gold1 waxy
autumn rot float twin
winter woolly3 ember
cut thorn4 twin jaw
watered water giant sweet1
trodden thorn3 deep walker jaw1
dung giant3 rot3 sweet
shaken pop3 jaw song
aged deep giant1 dream1`),
// partners help each other; these spoil each other; these two make a third thing neither of them was
WITH=W(`
water thorn sweet
deep giant water
waxy salty
woolly ember dream
grip sticky jaw
pop twin
glow moon
salty waxy
thorn water sweet
float sky pop
rot giant deep
ember woolly glow
sweet song jaw
moon dream
twin pop
giant deep
jaw sweet sticky
walker float
song clock sweet
dream moon
clock song
sky glow`),
AGAINST=W(`
deep float walker
float deep giant
walker deep giant
giant float walker
water ember
ember water
waxy sticky woolly
sticky waxy
woolly waxy
sweet salty
salty sweet`),
THIRD={'ember water':'song','pop sticky':'grip','float glow':'sky','jaw rot':'sweet','song twin':'clock','thorn walker':'jaw','glow salty':'gold','deep ember':'glow','rot woolly':'ember','grip water':'jaw','moon salty':'float','clock moon':'dream','pop song':'walker','sweet thorn':'jaw','deep twin':'walker','float woolly':'dream','giant rot':'song','deep pop':'thorn','grip twin':'song','sticky sweet':'jaw','rot water':'giant','glow thorn':'moon','sky walker':'dream','ember salty':'glow'},
// which gene a doing belongs with. Joins the two kinds of ability, for luck and for names
KIN=Object.fromEntries(`pull:grip,push:giant,throw:pop,swap places:walker,grow:giant,shrink:deep,copy colour:twin,copy shape:twin,light:glow,darken:moon,warm:ember,cool:woolly,wet:water,dry:waxy,feed ground:rot,drain ground:deep,drop seeds:pop,drop nectar:sweet,make a thing:gold,mist:water,bubbles:water,lift and float:float,sink and hide:deep,hop a tile:walker,turn to face:sky,play a note:song,repeat a note:song,open:clock,close:jaw,put to sleep:dream,lure:sweet,frighten:thorn,slow:sticky,bounce:pop,tie a thread:grip,store and let go:water,split in two:twin,wake the ground:rot,become it:dream,shoot pods:pop,shoot thorns:thorn,lob a burst pod:pop,sticky pod:sticky,rooting seed:deep,whip:grip,bite and spit:jaw,grab and drag:grip,lightning:sky,steam:ember,freezing breath:woolly,dizzy pollen:dream,acid:rot,runner:walker,burst roots:deep,raise a wall:thorn,launch:float,catch and throw back:jaw,recoil:float,swell and slump:giant,explode:pop,jumping fire:ember,magnet:gold`.split(',').map(x=>x.split(':'))),
// moments that suit a place, a season, or what was done to the parent
ONS={dry:/dry sp|lit|warmed|watered|full/,salt:/dry sp|by water|gust|dawn/,cold:/frost|warmed|by fire|night/,dark:/night|dusk|lit|note/,rubble:/pushed|touched|passer|gust/,edge:/gust|pushed|alone/,mild:/animal|rain|neighbour|dawn|passer/,pond:/by water|rain/,trees:/dusk|neighbour|crowded/,kin:/crowded|neighbour/,alone:/alone|note/,spring:/dawn|neighbour f|rain/,summer:/lit|dry sp|3:14/,autumn:/gust|dusk|neighbour d/,winter:/frost|by fire|warmed/,cut:/hurt|picked|touched/,watered:/watered|rain|full/,trodden:/passer|pushed|touched/,dung:/animal|full/,shaken:/touched|pushed/,rain:/rain|by water/},
HUE={glow:52,moon:222,sweet:330,song:262,salty:200,woolly:40,thorn:344,gold:44,water:204,sky:210,dream:290,jaw:352,rot:28};
// ---------- where and when: read off the land round the spot
const COLS=[[14,'red'],[44,'orange'],[68,'yellow'],[165,'green'],[200,'blue-green'],[250,'blue'],[292,'violet'],[340,'pink'],[361,'red']],col=h=>COLS.find(q=>((h%360)+360)%360<q[0])[1];
const mem=()=>{const m=G.sb||(G.sb={});return m.done||(m.done={}),m},ctxs=new WeakMap(),drs=new WeakMap();let last=null;
const deed=(id,k,n=1)=>{if(!id)return;const d=mem().done,a=d[id]||(d[id]={});a[k]=Math.min(9,(a[k]||0)+n)};
function facts(par,c){const o={at:Muse.place(c),k:new Set(),mate:null,c};const k=o.k,l=G.land,d=par&&mem().done[par.id];k.add(o.at);if(d)for(const q in d)if(d[q]>=(q==='trodden'?3:2))k.add(q);
 if(par&&par.id>1&&(G.day-(par.day||0)>24||(par.look.gen||0)>7))k.add('aged');
 try{if(typeof Season!=='undefined'&&l){const w=Season.at(l);k.add(Season.name[w.season]||['spring','summer','autumn','winter'][w.season]);if(w.rain>.2)k.add('rain')}}catch(e){}
 if(c.season)k.add(c.season);if(c.near)c.near.forEach(q=>k.add(q));if(c.mate)o.mate=c.mate;
 if(l&&!l.deep&&l.live&&c.x>=0&&!c.near){let n=0,kin=0,best=0,b;for(let y=-3;y<4;y++)for(let x=-3;x<4;x++){const X=c.x+x,Y=c.y+y;if(!l.in(X,Y))continue;const i=l.I(X,Y),q=Math.hypot(x,y),s=l.live[i]&&SP(l.live[i]);if(l.water[i])k.add('pond');else if(q<2.3&&l.solid[i])k.add('wall');if(!s||!q)continue;if(q<2.3)n++;if(par&&s.id===par.id){if(q<2.3)kin++}else if(q<3.2){const v=(2+R.next()*3)/(1+q);if(v>best){best=v;b=s}try{if(Flora.meta(s.look).tier>2)k.add('trees')}catch(e){}}}if(kin>9)k.add('kin');if(!n)k.add('alone');if(b&&R.chance(.45))o.mate=b;const i=l.I(c.x,c.y),p=l.plots&&l.plots.get(i);if(l.soil&&l.soil[i]>.8||l.ex&&l.ex.soil&&(l.ex.soil.dung||[]).some(z=>Math.hypot(z.x-c.x,z.y-c.y)<2.5))k.add('dung');if(p&&p.wet&&!p.dryN&&!l.rain)k.add('watered')}
 // how long this line has come up in the same kind of place
 o.run=0;for(let s=par,n=0;s&&s.at===o.at&&n<6;n++){o.run++;s=s.parent>0?SP(s.parent):null}return o}
const own=s=>s?[...s.genes.map(q=>q.g),...(s.hab||[]).map(h=>KIN[h.do])]:[];
// how much everything here calls for each gene
function pull(f,par){const o={},mine=own(par),his=own(f.mate);for(const g of GKEYS)o[g]=.3;for(const k of f.k){const p=PULL[k];if(p)for(const g in p)o[g]+=p[g]*(k===f.at?.9+.35*f.run:.45)}
 for(const g in o){let m=1;for(const a of mine)m*=WITH[a]&&WITH[a][g]?1.7:AGAINST[a]&&AGAINST[a][g]?.25:1;if(mine.includes(g))m*=1.25;if(his.includes(g))m*=3;o[g]*=Math.min(6,m)}
 f.third=0;for(const a of new Set(mine))for(const b of new Set(his.length?his:mine)){const t=THIRD[[a,b].sort().join(' ')];if(t&&!mine.includes(t)&&!his.includes(t)){o[t]+=7;f.third=t}}return o}
// ---------- one gene changes
function gene(par,c,r=R){const f=facts(par,c),o=pull(f,par),L=luckNow();for(const g in o){const q=GENES[g].rar,m=(par.genes.find(x=>x.g===g)||{}).n||0;o[g]*=[1,.55,.13*L,.035*L][q]*(f.third===g&&q>1?3:1)*(m>2?.3:1)}
 const g=wp(r,o),ps=GENES[g].parts,old=par.genes.find(q=>q.g===g),WH={dark:'at night',cold:'in frost',edge:'in strong wind',dry:'in midday sun',salt:'at dawn',mild:'in rain',rubble:'when touched'};
 const d={g,part:old&&r.chance(.6)?old.part:r.pick(ps),when:r.chance(.42)?'always':r.chance(.45)?WH[f.at]:r.pick(WHENS)};if(has(HUE,g)&&r.chance(.6))d.bloom=(HUE[g]+r.range(-14,14)+360)%360;d.sb=f;last={par,c,f};return d}
// ---------- a habit: moment, doing, target, what it leads to, price
function roll(par,c,kind){if(c.want)return null;const f=facts(par,c),r=R,wild=kind==='wild',lim=Muse.mayHurt(c),bold=lim>0&&r.chance(wild?.6:.3),o=pull(f,par),ph=par&&par.hab&&par.hab.length?r.pick(par.hab):null,on={},dw={};
 for(const k of Habit.ON){if(!bold&&/^(hurt|mud near|shot passes|full|picked up|fired)$/.test(k)&&!(k==='hurt'&&f.k.has('cut')))continue;let w=k==='3:14'?.12:.35;for(const q of f.k)if(ONS[q]&&ONS[q].test(k))w+=q===f.at?1.5+.5*f.run:1;if(ph&&ph.on===k)w+=1.6;if(bold&&/hurt|mud near|fired/.test(k))w+=1.2;on[k]=w}
 const keep=ph&&r.chance(.3),q=wp(r,on),L=Muse.LEADS[q]||[],B=bold&&Muse.BOLD[q]||[],alive=new Set((G.species||[]).flatMap(s=>(s.hab||[]).map(h=>h.do)));
 for(const d of Habit.DO){const h=Muse.danger({on:q,do:d,to:'people',amt:1});if(h>lim||h&&!bold)continue;let w=.12+(L.includes(d)?3:0)+(B.includes(d)?5:0)+(keep&&ph.do===d?4:0);w*=.5+Math.min(8,o[KIN[d]]||.3)*.5;if(alive.has(d))w*=.35;if(/become it|swap places|split in two|copy shape|explode|lightning|jumping fire/.test(d))w*=.35;dw[d]=w}
 const d=wp(r,dw),a=Muse.one(d,q);if(!a)return null;let b=null;if(wild||r.chance(.12)){const n=(Muse.THEN[d]||[]).filter(x=>Habit.DO.includes(x)&&(bold||!Muse.danger({on:q,do:x,to:'itself',amt:1})));const e=n.length&&r.chance(.75)?r.pick(n):wp(r,dw);b=e&&e!==d?Muse.one(e,q):null}
 const h=Muse.join({on:q,...a},b,wild);last={par,c,f};return Muse.danger(h)<=lim&&Habit.ok(h)?h:null}
// a body that shows what it does (Odd knows how) and whose child it is
function body(par,h){const b=Odd.random(R,[h]),p=par&&par.body&&typeof par.body==='object'?par.body:null;if(p){for(const k of['stem','leaf','skin','top'])if(R.chance(k==='top'?.25:.5))b[k]=p[k];if(R.chance(.5))b.seed=p.seed}return b}
// ---------- names. First words and last words by ability, place, season, look and deed. More of both come from genes.js and ai.js
const FIRST=T(`
water|Jug;Rain;Cask
deep|Anchor;Cellar;Plumb
waxy|Butter;Tallow;Duck
woolly|Felt;Fleece;Down
grip|Latch;Buckle;Tether
sticky|Tar;Treacle;Burr
pop|Pea;Rattle;Pepper
glow|Lamp;Taper;Watch
salty|Samphire;Glass;Pan
thorn|Thorn;Pin;Briar
float|Kite;Gossamer;Moth
rot|Barrow;Worm;Crumb
ember|Kettle;Oven;Coal
sweet|Bee;Syrup;Mead
moon|Owl;Pale;Curfew
twin|Brother;Double;Glove
giant|Barn;Steeple;Ox
jaw|Trap;Fox;Purse
walker|Drover;Stile;Pilgrim
song|Fiddle;Whistle;Psalm
dream|Doze;Pillow;Cradle
clock|Clock;Noon
gold|Guinea;Crown;Penny
sky|Lark;Swallow;Vane
dry|Dust;Chalk;Clay
salt|Shore;Tide;Brine;Salt
cold|Frost;Winter;Rime;Snow
dark|Cellar;Vault;Shade
rubble|Brick;Cobble;Mortar
edge|Ledge;Cliff;Brink
mild|Chapel;Yard;Meadow
pond|Pond;Ditch;Fen
wall|Wall;Gable
trees|Wood;Hollow
spring|Lent;Easter;Cuckoo
summer|Hay;Lammas
autumn|Harvest;Stubble
winter|Advent;Yule
cut|Pollard;Shears
watered|Bucket
trodden|Path;Cart
dung|Byre;Goat
shaken|Tambour
aged|Old;Elder
knee|Low;Dwarf
great tree|Great
frost_|Hoar
stripes|Ribbon;Tabby
spots|Freckle
silver|Pewter;Silver
dusk|Dusk
ink|Ink;Soot;Sloe
half and half|Motley;Pied
rose|Rose
gold edge|Brass
rainbow|Patchwork
red|Red;Cherry
orange|Copper;Rust
yellow|Yellow;Primrose
blue|Blue;Smock
violet|Damson
pink|Pink`),
LAST=T(`
water|cup;pail;dock
deep|root;wort
waxy|leaf;seal;balm
woolly|foot;ear;cap
grip|lock;crook;vine
sticky|wort;seal;bane
pop|rattle;vetch
glow|wort;wick;eye
salty|cap;cress
thorn|thorn;comb;briar
float|down;tail;veil
rot|wort;moss
ember|bell;pipe;pot
sweet|balm;cup;sorrel
moon|wort;eye;cap
twin|vetch;pod
giant|dock;leaf;stool
jaw|snare;purse
walker|foot;heel
song|bell;reed;pipe
dream|cap;poppy;balm
clock|bell;dial
gold|cup;crown;button
sky|spur;crest
bells|bell
stars|star
cups|cup
plumes|plume
paper lamps|lamp
spirals|curl;crozier
parasols|bonnet
tassels|tassel
berries|berry
trumpets|horn
daisies|daisy
fern|fern
blades|sedge;rush
hearts|heart
fans|fan
feathers|feather
ribbons|ribbon
coins|penny
lace|lace`),
THING=T(`
water|Jug;Bucket
deep|Anchor;Spade
waxy|Candle;Slipper
woolly|Mitten;Bonnet
grip|Garter;Buckle
sticky|Gluepot;Thumb
pop|Rattle;Snuffbox
glow|Lamp;Lantern
salty|Saltbox;Spoon
thorn|Needle;Hatpin
float|Kite;Veil
rot|Barrow
ember|Kettle;Oven
sweet|Honeypot;Larder
moon|Nightcap
twin|Spectacles;Gloves
giant|Umbrella;Hat
jaw|Purse;Trap
walker|Slippers;Boot
song|Fiddle;Whistle
dream|Pillow;Cradle
clock|Watch
gold|Guinea;Ring
sky|Weathercock;Ladder`),
BEAST='Hare,Goose,Fox,Lamb,Cuckoo,Badger,Toad,Hen,Ox,Adder,Heron,Crow,Mole'.split(','),BIT='Foot,Ear,Tongue,Beard,Eye,Claw,Collar'.split(','),
DOING='grip:Clinging,walker:Wandering,song:Humming,dream:Dozing,deep:Sitting,giant:Leaning,float:Drifting,jaw:Snapping,pop:Startled,ember:Smoking,glow:Waking,thorn:Scratching,water:Dripping,sky:Gazing,moon:Waking,woolly:Muffled,sticky:Clinging,rot:Digging,waxy:Shining'.split(',').reduce((o,x)=>{const[k,v]=x.split(':');o[k]=v;return o},{}),
// names made by hand, each for two things that met. They win when both are there
HAND={};`
water|thorn Pincushion Well,Hedge Cistern|salty Brinecup|ember Kettle Bell,Singing Kettle,Copper Kettle|dry Camel Thorn,Waterskin|dark Cistern Lily|deep Wellrope|sweet Meadcup,Cordial|grip Bucket Chain|giant Rain Barrel|song Gurgle Pipe|edge Spillway|twin Milk Yoke,Two Pails|moon Tidewort,Neap Lily
deep|giant Cellar Oak|dry Old Patience,Wellfinder|rubble Cornerstone,Anchorwort|dark Crypt Lily|glow Pit Lamp|thorn Bodkin Root|trees Oak's Anchor,Hollow Dock|pond Well Lily
waxy|salty Oilskin,Saltcap|dry Candleleaf|salt Sea Candle|water Raincoat,Duck's Back|glow Candlemas Leaf|sweet Honeycomb|ember Sealing Wax,Night Tallow|dark Tallow Fern,Vault Candle
woolly|cold Lamb's Mitten,Fleecebell,Muffler|salty Sea Fleece|dark Sleepy Tom|thorn Hedgehog Bonnet,Carder's Comb|float Snowgoose Down,Eiderwort|grip Scarf Vine|dream Nightcap|giant Great Fleece|song Muffled Bell|winter Advent Mitten|edge Goat's Shawl
grip|edge Ledgehugger,Handhold,Bridge Ivy|sticky Holdfast|wall Jack's Banister,Wallflower Nan|thorn Fishhook,Bramble Rope|jaw Mousetrap Vine|trees Woodbine Tom|twin Handfast|glow Bell Rope|dark Banister Fern
sticky|rubble Mason's Paste|sweet Treacle Tin|thorn Tar Brush,Burr Collar|pop Cobbler's Wax|edge Rock Limpet|water Gum Lily
pop|twin Castanet|mild Startle Fern|dry Dry Rattle|cold January Pea|ember Chestnut Pan|song Tambourine|autumn Bonfire Pea|rubble Brick Pea
glow|dark Lampwort,Cellar Lamp,Matchgirl|moon Two Lanterns|cold Frost Lantern|grip Lamplighter|thorn Needle Lamp|sweet Honey Lamp,Moth Inn|salty Lighthouse Reed,Harbour Light|salt Harbour Lamp|edge Cliff Beacon|trees Will's Lantern,Foxfire Bell|pond Marsh Lantern|song Vigil Bell,Evensong|winter Candlemas Bell,Advent Candle|rubble Sweep's Lamp|water Lamp Lily|wall Gable Lamp|mild Vestry Lamp
salty|salt Saltpan Lily,Brinewort,Crusted Nan|thorn Glass Thistle,Salt Needle|dry Lick Stone|cold Frostglass|song Glass Harp,Shanty Reed|glow Chandelier Cress|pond Sea Pie
thorn|cut Quarrelsome Nan|sweet Sweetbriar Tom,Nettle Honey|dry Pincushion|cold Icicle Briar,Blackthorn Winter|giant Great Hatpin|song Fiddler's Briar|twin Tuning Fork|kin Picket|edge Cliff Bodkin
float|edge Brinkdown|pop Shuttlecock|sky Skylark Down|autumn Gossamer Tom|moon Moth Sail,Owl Feather|cold Drift Goose|pond Paper Boat|song Wind Fiddle|mild Church Fluff
rot|rubble Soft Mortar|trees Leaf Sexton|dung Byre Lily,Muckrake Nan|giant Great Barrow|deep Gravedigger,Sexton's Spade|autumn All Souls|water Peat Cup|mild Verger's Loam
ember|cold Coalheart|dark Night Oven,Watchfire|sweet Toffee Pan|thorn Poker Thistle|pop Saint's Chestnut|rubble Chimney Nan|dry Kiln Thistle|wall Oven Brick
sweet|mild Bee's Parlour|song Choirboy's Honey|moon Moth's Breakfast|spring Cuckoo Sugar|dung Cowslip Cream|twin Sugar Tongs|cold Winter Honey|woolly Bee's Blanket|dry Raisin Cup
moon|dark Vesper Fern,Owl Window|dream Sleepwalker,Pillow Moon|cold Hunter's Moon,Goose Moon|salt Spring Tide,Tide Table|autumn Harvest Moon,Michaelmas Owl|edge Owl's Ledge|trees Hollow Moon
twin|mild Yoke Pea|giant Pillar Pair|song Second Fiddle|spring Double May|cold Winter Twins
giant|dung Show Dock|trees Church Elm|dry Barn Door,Long Shadow|watered Rain Glutton|mild Parish Umbrella|wall Gable End|pond Heron's Umbrella
jaw|mild Snapdragon Nan,Mousetrap|thorn Iron Glove|cut Nipfinger|shaken Shut Purse|rubble Cellar Door
walker|rubble Pedlar's Boot|trodden Footpath Nan|deep Dragged Anchor|cold Winter Pilgrim|moon Night Porter|song Drover's Tune|edge Last Step|pond Ferry Reed
song|mild Hum Fern|dark Crypt Choir,Plainsong|cold Carol Bell|edge Echo Reed|clock Sexton's Rope|trees Cuckoo Pipe|alone Hermit's Hymn|pond Reed Organ
dream|dark Curtain Fern|cold Dormouse Bed|woolly Cradle Fleece
clock|mild Sexton's Watch,Quarter Past|dark Stopped Clock|cold Winter Clock|song Hour Bell
gold|dry Guinea Dust|rubble Buried Spoon|sweet Honey Guinea
sky|edge Weathercock,Lark's Ladder|salt Mast Reed|float Swallow Down
light|cage Birdcage Lamp|chandelier Church Chandelier|towers Lighthouse Pair|night Reading Lamp
warm|frost Kettle Ring|cage Birdcage Stove|cold Windowsill Cat
wet|passer-by Gutter Nan
mist|cloud Kettle Fog|dawn Milk Fog
play_a_note|gust Gate Hinge|bells Sunday Bells,School Bell|night Night Bell|frost Skating Bell
repeat_a_note|note_heard Parrot Dock,Answering Nan
pull|gust Sail Mender
push|passer-by Turnstile
throw|animal_near Gatepost Nan
grow|rain Overnight Tom|crowded Overlooker
shrink|touched Snail Horn,Tuckaway
close|touched Shy Nan|dusk Early Closing
open|dawn Early Riser|3:14 Night Baker|rain Rain Curtain
drop_seeds|passer-by Spilled Purse|gust Pepper Mill
drop_nectar|dusk Moth Saucer
feed_ground|neighbour_dies Leaf Widow|rain Worm's Kitchen
lift_and_float|gust Loose Tether,Runaway Kite
sink_and_hide|hurt Trapdoor|frost Winter Sleeper
hop_a_tile|night Moonlight Move
turn_to_face|lit Compass Daisy
put_to_sleep|animal_near Lullaby Dock,Shepherd's Bed|dusk Tom Tuck,Bedtime Bell
lure|animal_near Salt Lick,Open Gate
frighten|animal_near Scarecrow,Clapper
slow|passer-by Idle Lane
store_and_let_go|rain Rain Bank
split_in_two|touched Wishbone
wake_the_ground|dawn Early Bell
become_it|stones False Pebble
copy_colour|neighbour_flowers Sunday Best
copy_shape|nearest_plant Changeling
darken|dusk Snuffer
cool|lit Larder Slab
dry|rain Airing Rack
bubbles|by_water Washday Reed,Otter's Breath
lob_a_burst_pod|mud_near Mortar Nan
whip|passer-by Coachman|crowded Market Whip
grab_and_drag|night Bargehook,Night Ferry
lightning|rain Steeple Jack
steam|water Whistling Kettle
freezing_breath|frost North Window
raise_a_wall|hurt Sudden Hedge
launch|touched Seesaw
jumping_fire|dry_spell Stubble Fire
magnet|rubble Iron Filing
catch_and_throw_back|shot_passes Wicket
hollow|edge Bottle Reed,Organ Pipe|rubble Chimney Reed
springy|trodden Come Again
sour|rubble Vinegar Wort
brittle|cold Thin China
magnetic|rubble Horseshoe`.trim().split('\n').forEach(l=>{const[a,...v]=l.split('|');for(const x of v){const i=x.indexOf(' ');HAND[(a+'+'+x.slice(0,i)).replace(/_/g,' ')]=x.slice(i+1).split(',')}});
const ONE=/w(ort|eed)$|cap$|cup$|foot$|bell$|leaf$|wick$|lock$|eye$|ear$|vine$|berry$|root$|moss$|cress$|bane$|balm$|thorn$|dock$|tail$|down$/,A1=k=>[...(FIRST[k]&&FIRST[k][0]||[]),...(NW[k]||[]).slice(0,2)],A2=k=>LAST[k]&&LAST[k][0]||[];
const parts=s=>{if(!s||s.id===1)return['',''];if(s.sb)return s.sb.split('|');const n=s.name.replace(/'s\b/,'').split(/[ -]/);if(n.length>1)return[n[0],low(n[n.length-1])];const m=n[0].match(ONE);return m&&m.index>2?[n[0].slice(0,m.index),m[0]]:[n[0],'']},
// what time does to a name: Kettle Bell, Kettlebell, Kettbell
worn=(a,b)=>a+b!==(a+b).slice(0,12)?cap(a).replace(/(tt|dd|bb|nd|mb|nt|ck|st|mm)(le|er|on|en|ow)$/,'$1').replace(/tt$/,'t')+b:cap(a)+b,
free=n=>n.length>2&&n.length<19&&!Muse.taken(n)&&!Muse.known(n)&&!Muse.RUDE.test(n)&&!Muse.RUDE_NAME.test(n)&&!/(\w{4,}).*\1/i.test(n)&&!/^(\w+) ?\1/i.test(n)&&!/(.)\1\1/i.test(n);
const lookKeys=s=>{const b=s.body&&typeof s.body==='object'?s.body:null;return b?[b.top,b.leaf,b.plan,b.stem,b.skin==='frost'?'frost_':b.skin==='autumn'?'orange':b.skin,b.size]:[s.look.form,s.look.flowers?col(s.look.bloom):'']};
function nameOf(s,f,par){const r=R,h=s.hab&&s.fate!=='small'&&!s.g?s.hab[0]:null,g=h?KIN[h.do]:s.g,looks=lookKeys(s),pa=parts(par),ma=parts(f.mate),mom=own(par),K=new Set([...f.k,...looks,...mom,...own(f.mate),g,...(h?[h.on,h.do,h.to]:[])]),fw=s.body?null:(Flora.F[s.look.form]||{}).w,n2=s.body&&Muse.N2[s.body.plan];
 const set=(n,a,b)=>{s.sb=a+'|'+b;return n};
 if(s.fate==='small'){const ad=[f.adj||'',...A1(f.at).slice(0,2),...looks.flatMap(k=>FIRST[k]&&k!==s.look.form?A1(k):[]),...[...f.k].flatMap(k=>GENES[k]?[]:A1(k)),'Low','Late','Grey','False','Little','Poor'],[a,b]=pa[0]?pa:['Home','sprout'],stem=b?(ONE.test(b)&&a.length<8&&/^[A-Z][a-z]+$/.test(par.name)?[par.name]:[cap(b),cap(b),a]):[a];for(let k=0;k<40;k++){const x=k<3&&ad[0]?ad[0]:r.pick(ad.slice(1)),y=r.pick(stem),n=x&&(k>9&&x.length+y.length<11&&ONE.test(low(y))?x+low(y):x+' '+y);if(n&&free(n))return set(n,x,low(y))}}
 if(r.chance(.7)){const o=[];for(const k in HAND){const[a,b]=k.split('+');if((a===g||h&&a===h.do||a===f.trait)&&K.has(b)||b===g&&K.has(a))o.push(...HAND[k])}const q=o.filter(n=>free(n)&&!(mem().hand||[]).includes(n));if(q.length){const n=r.pick(q),m=mem();(m.hand=m.hand||[]).push(n);s.sb='';return set(n,...parts({name:n}))}}
 const W1={},W2={},put=(o,a,w)=>a.forEach(x=>{if(x)o[x]=(o[x]||0)+w/a.length});
 put(W1,A1(g),4);mom.slice(-2).forEach(k=>put(W1,A1(k),1.2));put(W1,A1(f.at),2.4);for(const k of f.k)if(!GENES[k]&&k!==f.at)put(W1,A1(k),.9);looks.forEach(k=>put(W1,A1(k),1.1));if(pa[0])put(W1,[pa[0]],2.2);if(ma[0])put(W1,[ma[0]],2);if(fw)put(W1,fw.map(cap),1.6);if(r.chance(.2))put(W1,Muse.N0,2);
 put(W2,A2(g),3);looks.forEach(k=>put(W2,A2(k),2));if(n2)put(W2,[n2],2.5);if(fw)put(W2,fw,2);if(pa[1])put(W2,[pa[1]],2.4);if(ma[1])put(W2,[ma[1]],1.5);
 const X=()=>wp(r,W1),Z=()=>wp(r,W2),P=()=>r.pick(Muse.N1.filter(x=>x!=='Tailor')),Q=()=>r.pick(THING[g]?THING[g][0]:['Button']),B=()=>r.pick(BEAST),glue=(a,b)=>a.length+b.length<12&&ONE.test(b)&&!a.endsWith(b[0])?a+b:a+' '+cap(b),pos=a=>a+"'s ",D=DOING[g]||'Early';
 // the patterns: [how often, first part, last part, the name if it is not simply both]
 const A=[[9,X(),Z()],[4,X(),Z(),(a,b)=>a+' '+cap(b)],[3,pa[0],Z()],[3,X(),pa[1]],[1.5,ma[0],pa[1]],[1.5,pa[0],ma[1]],[1.2,pa[0],pa[1],worn],[1,'Old',pa[0]],[.8,'False',pa[1]||pa[0]],[2,P(),Q(),(a,b)=>pos(a)+b],[1.2,P(),Z(),(a,b)=>pos(a)+cap(b)],[1.3,D,P()],[1,D,Z()],[.9,B(),r.pick(BIT),(a,b)=>pos(a)+b],[.8,B(),Z()],[.7,B(),Q()],[.9,X(),P()],[.9,X(),Q()],[1,r.pick(A1(f.at).concat('Hill')),pa[1]||pa[0]],[.8,r.pick(A1(g).concat('')),pa[0]],[.6,'Lady',Q(),(a,b)=>pos(a)+b],[.6,'Parson',Q(),(a,b)=>pos(a)+b],[.5,'Jack',X()],[.5,'Great',Z()],[.5,'Bitter',Z()],[.6,X(),r.pick(['wort','vetch','cress','dock','mallow','sorrel','sedge'])],[.5,r.pick(Muse.N0),Q()]];
 for(let k=0;k<60;k++){const o={};A.forEach((p,i)=>{if(p[1]&&p[2])o[i]=p[0]});const p=A[wp(r,o)],a=p[1],b=low(p[2]),n=(p[3]||glue)(a,b).replace(/(^|[ '-])([a-z])(?!\b)/g,(m,x,y)=>x==="'"?m:x+y.toUpperCase());if(a.toLowerCase()!==b&&free(n)&&(!par||n!==par.name))return set(n,a,b);for(const q of A)if(q===p){if(r.chance(.5))q[1]=X();q[2]=Z()}}
 return set(Muse.words(h||{do:'grow'},s.body||{}).name,g||'','')}
// ---------- sentences. When, what one sees or hears or touches, what it looks like. All of it read from the plant
const WHEN=T(`
dawn|at first light;as the sun comes up;before breakfast
dusk|at dusk;as the light goes;around supper time
night|after dark;in the night
3:14|at 3:14 exactly;at fourteen minutes past three
rain|in the rain;when it rains;with the first drops
dry spell|when its ground is dry;after days without rain
frost|in hard frost;when it freezes;on a frosty morning
gust|in a gust;when the wind gets up
passer-by|when you walk past;as you go by
touched|when you touch it;if you brush against it
watered|when you water it;after a can of water
neighbour dies|when a plant beside it dies
neighbour flowers|when the plant beside it flowers
animal near|when an animal comes close;when something on four legs comes near
alone|when nothing grows near it
crowded|when other plants crowd it;when it is hemmed in
by water|at the water's edge;with water beside it
by fire|beside a fire
lit|when light falls on it;when you hold a lamp to it
warmed|when something warms it
pushed|when something pushes it;if you give it a shove
note heard|when it hears a note;if somebody whistles
hurt|when something damages it
mud near|when something muddy comes near
shot passes|when a shot goes past
full|when it is full
picked up|when you take a cutting
fired|when you fire it
noon|at midday;in full sun`),
// {p} the part, s only for one of it
SEE=T(`
water|{p} slosh{es} when you tap {it};you press {p} and water comes out;{p} {is} as cold and tight as a full jug
deep|you pull with both hands and it does not move;its roots go down further than the spade;the ground creaks under it
waxy|water runs off {p} in beads;{p} {is} as smooth as a candle;dust slides off {p}
woolly|{p} {is} warmer than your hand;{p} {is} covered in thick down;frost will not settle on {p}
grip|{p} curl{s} round your finger;{p} take{s} hold of whatever is nearest;you have to unwind {p} from your sleeve
sticky|{p} stick{s} to your glove;loose earth sets hard round it;sap hangs from {p} in threads
pop|the pods snap open and seeds land two steps off;you hear a crack and seeds come down;seeds hit your sleeve like thrown rice
glow|{p} give{s} enough light to read by;you can find your boots by {p};{p} throw{s} a ring of light on the ground
salty|there is a white crust on {p};{p} leave{s} crystals on your hand;you lick your finger and taste the sea
thorn|{p} pull{s} a thread out of your sleeve;{p} {is} set with points as long as a nail;you take hold of it once and not again
float|its seeds come loose and drift past your ear;a puff of down goes up and stays up;seeds hang in the air above it
rot|old leaves turn to black soil under it;the soil at its foot is black and full of worms;fallen leaves are gone from under it by the next day
ember|{p} {is} as warm as a loaf;you can warm your hands at {p};a wet glove dries on {p}
sweet|bees stand in line for {p};{p} drip{s} something sweet;you smell honey two steps off
moon|{p} turn{s} to the moon;{p} open{s} when everything else has shut;{p} {is} longer by a finger the next day
twin|everything on it comes in twos;you open a pod and find two seeds, back to back
giant|{p} {is} far too big for the rest of it;it throws more shade than you expect
jaw|{p} snap{s} shut on a fly;{p} close{s} on your finger, but not hard;something small and muddy is caught in it
walker|its roots come up and feel about;it is a step from where you left it;there is a trail of holes behind it
song|{p} hum{s} one low note;you hear {p} before you see {it};it hums, and stops when you hum back
dream|{p} {is} a slightly different shape each time you look;no two of its seeds are alike
clock|{p} open{s} at fourteen minutes past three;you can set a watch by {p}
gold|there is gold dust on the ground under it;{p} leave{s} gold on your fingers
sky|{p} lean{s} towards the ships overhead;{p} point{s} straight up whatever the wind does`),
// a change in some other plant, not in itself
OTHER={grow:'{t} stands a hand taller',shrink:'{t} would fit under a bucket',open:'{t} opens with a creak',close:'{t} shuts with a click','lift and float':'something beside it leaves the ground and hangs there','sink and hide':'something beside it goes under the soil','split in two':'there are two of something beside it where there was one','hop a tile':'{t} is one step from where it was','swell and slump':'{t} swells, creaks and sags','catch and throw back':'{t} throws your own stone back'},
TRAIT=T(`
hollow|the stem knocks like an empty jug;you hear the wind in the stem|the stem is solid right through
heavy|it leans under its own weight|a cut stem weighs next to nothing
springy|you push the stem over and it comes back
sticky|the leaves hold on to your sleeve;small flies are stuck to the leaves
waxy|rain runs off the leaves in beads
hairy|there is fine hair on the leaves and dew in the hair
oily|the leaves leave a greasy mark on your fingers
brittle|a twig snaps when you only meant to move it
magnetic|a dropped nail turns to point at its roots
warm|the leaves are warmer than your hand|the leaves are cold even in the sun
thirsty|the soil at its foot is the first to dry out|the soil at its foot stays damp after everything else is dry
salty|you taste salt on a finger that has touched it
sour|the sap makes your mouth pucker
sweet|you smell the flowers from two steps off
foul|you smell the leaves before you see them
shiny|the leaves throw small spots of light on the ground|the leaves hardly catch the light
clear|you see the shadow of your finger through a leaf
bitter|one bite of a leaf is enough
loud|the leaves rustle in hardly any wind
twist|the stem has half a turn in it, like rope
stiff|the stem stands straight in the wind|the stem flops over your hand
slick|your thumb slides off the leaves
night|the leaves are the last thing you can see at dusk
early|the buds open before the others have started|the buds are still shut when the others are done
deep|it takes a spade to get it out|it comes out of the ground with two fingers`),
COSTS={thirsty:'the ground under it is dry afterwards','short life':'it does not live long','no seeds':'it never sets seed','sleeps by day':'it does nothing in daylight','drains its ground':'the soil it stands in gets poorer','goes dark':'it goes dark for a while afterwards',brittle:'one hard push would break it',slow:'it takes its time',"attracts mud":'mud things come to it at night'},
SPOT={dry:'in cracked dry earth',salt:'on the salt',cold:'in cold ground',dark:'in deep shade',rubble:'in rubble',edge:'at the edge of the drop',mild:'in soft ground'},LIKE={water:'heavy with water',deep:'deep rooted',waxy:'waxy',woolly:'woolly',grip:'a climber',sticky:'sticky',glow:'faintly bright',salty:'salty',thorn:'thorny',ember:'warm to the touch',sweet:'sweet',giant:'too big',song:'seldom quiet',gold:'dusty with gold',twin:'twin seeded'},
EXTRA={'small lights':'small lights hang in it',threads:'threads hang off it',crystals:'there are crystals on it','shelf fungus':'fungus grows on it in shelves',tendrils:'tendrils trail off it','stilt roots':'it stands on stilts','held stones':'there are stones caught in it',sap:'sap runs down the stem',mist:'a little mist hangs round it','seed fluff':'fluff comes off it'},
SKIN={stripes:'striped',spots:'spotted',silver:'silver',ink:'nearly black','glowing veins':'veined with light','gold edge':'edged with gold',rose:'rose red',autumn:'autumn coloured'},LEAF={fern:'fern leaves',coins:'leaves like coins',hearts:'leaves shaped like hearts',fans:'leaves like fans',feathers:'leaves like feathers',ribbons:'leaves like ribbons',curls:'curled leaves',squares:'square leaves',lace:'leaves like lace',blades:'long thin leaves'};
// marks in front: ! can hurt, @ short time words only, ~ done in the dark, ^ its parent cannot, + stronger than its parent
const FORMS_={when:`{W}, {x}.|{X} {w}.|{L}, and {w} {x}.|{L}, but {w} {x}.|It looks ordinary enough, but {w} {x}.|Most of the time nothing happens, but {w} {x}.|It is {a}, like its mother, and {w} {x}.|It came up {h}, and {w} {x}.|{W}, {x}, and {c}.|{W}, {x}, but {c}.|{X} {w}, but {c}.|Half of it is {n}, and {w} {x}.|It is a child of {m}, but {w} {x}.|^{W}, {x}, which {m} never managed.|^You would not expect it of a child of {m}, but {w} {x}.|Wait beside it, and {w} {x}.|@If you are there {w}, {x}.|~It does nothing all day, but {w} {x}.|It stands {z}, and {w} {x}.|There is not much to look at, but {w} {x}.|It is shaped like {q}, and {w} {x}.|It grows {h}, where {w} {x}.|!Give it room, because {w} {x}.|!Stand well back, because {w} {x}.|You can tell it from the others because {w} {x}.|{X} {w}, and {l}.|It takes some patience, but {w} {x}.|{W}, and not before, {x}.`,
 any:`{X}.|{X}, and {l}.|{L}, and {x}.|{L}, but what you notice is that {x}.|It is {a}, like its mother, and {x}.|It came up {h}, and {x}.|It is a child of {m}, but {x}.|Half of it is {n}, and {x}.|At any hour of the day, {x}.|^{X}, which {m} never managed.|It stands {z}, and {x}.|It looks ordinary enough until you notice that {x}.|The first thing you notice is that {x}.|You would not think so to look at it, but {x}.|+{X}, more than with its mother.|It grows {h}, and {x}.|You will know it because {x}.|It is shaped like {q}, and {x}.|Bend down to it and {x}.`,
 small:`{X}.|It is {m} again, except that {x}.|You would take it for {m}, but {x}.|^{X}, which is new in this family.|+{X}, a little more than with {m}.|{X}, and {l}.|{L}, and {x}.|{X}, but otherwise it is {m}.|Beside {m} you can tell them apart, because {x}.|The first of them came up {h}, and {x}.|It grows like {m}, but {x}.|It has not gone far from {m}, but {x}.|It came of {m}, and {x}.|There is little to tell it from {m}, only that {x}.`,
 colour:`The flowers are {o} where {m} has {e} ones.|{m} flowers {e}, and this one flowers {o}.|It is {m} with {o} flowers instead of {e} ones.|The flowers have gone from {e} to {o} in one generation.|It is like {m} in all but the flowers, which are {o}.`,
 quiet:`Nobody has seen it do anything yet, but {l}.|{L}, and that is all anybody can say about it so far.|It keeps quite still while you look, and {l}.|{L}, and it stands {z}.|It came up {h}, and {l}.|It is a child of {m}, and {l}.`};
const FL=Object.fromEntries(Object.entries(FORMS_).map(([k,v])=>[k,v.split('|')])),recent=[];
function look(s){const b=s.body&&typeof s.body==='object'?s.body:null,o=[],a=x=>(/^[aeio]/.test(x)?'an ':'a ')+x;if(b){if(LEAF[b.leaf])o.push('it has '+LEAF[b.leaf]);if(!/^no|moons|spirals|parasols/.test(b.top))o.push('it carries '+b.top);if(SKIN[b.skin])o.push('it is '+SKIN[b.skin]);if(EXTRA[b.extra])o.push(EXTRA[b.extra]);if(/bark|reed|glass|braid|coral/.test(b.stem))o.push('the stem looks like '+b.stem)}else{const n=(Flora.F[s.look.form]||{}).n;if(n&&!/Weed|plant/.test(n))o.push('it looks like '+a(n.toLowerCase()));if(s.look.flowers)o.push('the flowers are '+col(s.look.bloom),'it has '+col(s.look.bloom)+' flowers')}return o}
const Yo=['beside it','a step away','at its foot','just behind it','close by'],AIM={'own kind':'the next one of its kind','nearest plant':'the plant beside it','plants around':'the nearest plant'};
function see(s,f){const h=s.hab&&s.fate!=='small'&&!s.g&&s.hab[0]||s.grew&&s.hab[0];if(!h){const q=s.genes.find(q=>q.g===s.g)||s.genes[s.genes.length-1];if(!q)return null;const one=/m$|k$/.test(q.part),p=/^(leaves|flowers|roots|stem|bark|seed pods)$/.test(q.part)?'the '+q.part:'it';return{x:SEE[q.g][0].map(t=>t.replace(/\{p\}/g,p).replace(/\{s\}/g,one?'s':'').replace('{es}',one?'es':'').replace('{is}',one?'is':'are').replace('{it}',one?'it':'them')),on:{'at dawn':'dawn','at night':'night','in rain':'rain','in frost':'frost','in strong wind':'gust','in midday sun':'noon','when touched':'touched'}[q.when],n:q.n}}
 const me=h.to==='itself',src=Habit.say(h).toLowerCase()+' '+Object.values(s.body||{}).join(' ')+' '+Muse.WORDS[f.at]+(f.at==='cold'?' frost':''),t=AIM[h.to]||'the nearest plant';
 let x=OTHER[h.do]&&!me?[OTHER[h.do].replace('{t}',t)]:(Muse.SAY(h.do)||[]).filter(l=>!/[.?] \w|board|paint|^(Small|Clack|A (crack|slap|patter|click|thump|pop|small|long|gap))/.test(l)&&!Muse.TRUE.some(([a,b])=>a.test(l.toLowerCase())&&!b.test(src))&&!(/^(rain|by w|watered)/.test(h.on)&&/not rained|dust|cracks/.test(l))&&!(/dusk|night|3:14/.test(h.on)&&/hens|noon|shadow|bee|lawn/.test(l))).map(l=>low(l.replace(/\.$/,'').replace('{y}',R.pick(Yo))));
 return{x:x.length?x:[Muse.act(h.do,h.to,h.out).replace(/^/,'it ')],on:h.on,h,n:1}}
function sentence(s,f,par){const r=R,ls=look(s),v={},b=s.body&&typeof s.body==='object'?s.body:null,sz=b&&{knee:'no higher than your knee',waist:'up to your waist',head:'about your height','great tree':'taller than most trees'}[b.size],m=par&&par.id!==1&&par.name,set=(k,x)=>{if(x){v[k]=x;v[k.toUpperCase()]=cap(x)}};
 set('m',m);set('n',f.mate&&f.mate.name!==(par||{}).name&&f.crossed&&f.mate.name);set('h',f.k.has('pond')&&r.chance(.4)?'beside water':f.k.has('wall')&&r.chance(.4)?'against a wall':SPOT[f.at]);set('z',sz);
 const pg=par&&own(par).find(g=>LIKE[g]&&g!==s.g&&s.genes.some(q=>q.g===g&&q.when==='always'));set('a',pg&&LIKE[pg]);if(b&&!/snap|heads|sling/.test(b.plan))set('q',/s$/.test(b.plan)?'a pair of '+b.plan:(/^[au]/.test(b.plan)?'an ':'a ')+b.plan);
 let L,x,w,fl='',q=null;
 if(s.fate==='small'&&!s.grew){L=FL.small;const D=s.dr||{},k=f.trait&&TRAIT[f.trait]&&(D[f.trait]||0)?f.trait:Object.keys(D).filter(k=>TRAIT[k]).sort((a,b)=>Math.abs(D[b])-Math.abs(D[a]))[0],c1=col(s.look.bloom),c0=par&&col(par.look.bloom);if(k&&(D[k]>0||TRAIT[k][1])){x=TRAIT[k][D[k]<0?1:0];const was=par&&par.dr&&par.dr[k]||0;fl=was?was*D[k]>0&&Math.abs(D[k])>Math.abs(was)?'+':'':'^'}if(m&&s.look.flowers&&c0!==c1&&!b&&(!x||r.chance(.3))){L=FL.colour;set('o',c1);set('e',c0);x=['']}if(!x){L=FL.quiet;x=['']}}
 else{q=see(s,f);if(!q||s.unk&&!s.nq_){L=FL.quiet;x=['']}else{x=q.x;w=q.on&&WHEN[q.on][0];L=w?FL.when:FL.any;const nw=!par||!own(par).includes(q.h?KIN[q.h.do]:s.g);fl=(nw?'^':'')+(q.n>1?'+':'')+(q.h&&Habit.danger(q.h)?'!':'')+(/dusk|night|3:14/.test(q.on)?'~':'')+(q.h?'':'');if(q.h)set('c',COSTS[q.h.cost])}}
 let out='',best=-1;for(let k=0;k<60;k++){const l0=r.pick(L),mk=/^[!@~^+]/.test(l0)?l0[0]:'',l=mk?l0.slice(1):l0;set('x',r.pick(x));set('w',w&&r.pick(w));set('l',r.pick(ls.length?ls:['']));v.x=v.x||'';v.l=v.l||'';
  if(mk==='@'?!/^(at|in|after|on) /.test(v.w):mk&&!fl.includes(mk))continue;if((l.match(/\{(\w)\}/g)||[]).some(z=>!v[z[1]]||z==='{l}'&&!ls.length||z==='{L}'&&!ls.length))continue;
  if(/\{x\},? and |\{X\},? and |\{x\}, which|\{X\}, which|, but \{x|\{X\}, but|\{X\},? \{w\}, /.test(l)&&/ and |,| but /.test(v.x))continue;if(/^\{X\} \{w\}/.test(l)&&/ when | if |where|while|as /.test(v.x))continue;if(w&&/,/.test(v.x)&&/, (and|but) \{w/.test(l))continue;if(/^(when|if|as) /.test(v.w||'')&&/^(when|if) /.test(v.x))continue;
  if(/\{l\}/.test(l)&&v.l.split(' ').some(z=>z.length>4&&v.x.includes(z))||/\{L\}/.test(l)&&v.l.split(' ').some(z=>z.length>4&&v.x.includes(z)))continue;
  const t=l.replace(/\{(\w)\}/g,(a,z)=>v[z]);if(t.length>125||(G.species||[]).some(q=>q!==s&&(q.note===t||q.nq===t))||(t.match(/ and /g)||[]).length>2)continue;const sc=(recent.includes(l0)?0:2)+(recent.some(z=>z.slice(0,9)===l0.slice(0,9))?0:1)+r.next();if(sc>best){best=sc;out=t;f.form=l0}if(k>12&&best>2)break}
 if(f.form){recent.push(f.form);if(recent.length>14)recent.shift()}return out||cap((x&&x[0]||ls[0]||'it came up overnight'))+'.'}
// ---------- finished: a plant gets its name and its sentence when it takes its place among the kinds, with everything about it settled
const mineNow=()=>!Muse.on,skip=s=>!s||s.sb!==undefined||s.ai||s.gift||!s.fate&&!s.sbn||s.id===1;
function finish(s,i){if(skip(s))return s;const par=s.parent>0?SP(s.parent):SP(1),D=s.dr&&drs.get(s.dr),l=G.land;let f=D&&D.f;if(!f)f=ctxs.get(s)||last&&last.par===par&&last.f||facts(par,l&&i>=0&&l.ctx?l.ctx(i):{need:[0,0,0,0,0]});if(D){f.trait=D.trait;f.adj=D.adj}
 s.at=f.at;const mg=f.mate&&own(f.mate),g=s.g||s.hab&&s.hab[0]&&KIN[s.hab[0].do];f.crossed=!!(mg&&s.fate!=='small'&&(mg.includes(g)||f.third===g));if(f.crossed&&f.mate.id>0)s.mt=f.mate.id;
 // what does not go together wears the older one down
 if(s.g&&s.fate!=='small')for(const q of s.genes.slice())if(q.g!==s.g&&AGAINST[s.g]&&AGAINST[s.g][q.g]){if(q.n>1)q.n--;else if(R.chance(.5))s.genes.splice(s.genes.indexOf(q),1)}
 s.name='';s.name=nameOf(s,f,par);if(typeof s.body==='string')delete s.body;if(s.unk){s.nq_=1;s.nq=sentence(s,f,par);delete s.nq_}s.note=sentence(s,f,par);return s}
const f0=Muse.take,a0=Muse.ahead,i0=Muse.invent,r0=Muse.roll,b0=Muse.book,m0=Muse.made;
Muse.take=function(p,c){const q=this.on&&this.pool[this.key(p,c)];if(q&&q.length)return f0.call(this,p,c);const d=gene(p,c);this.last={parent:p,c};this.stat.rule++;d.rar=GENES[d.g].rar;const w=p.genes.find(q=>q.g===d.g);if(w&&w.n>1)d.rar=Math.max(2,d.rar);d.seed=R.int(1e6);d.place=c;d.name=d.name||plainName(d,R);d.body='';this.nudge(p,c);return d};
Muse.book=function(d){if(this.on)return b0.apply(this,arguments);d.sb=1;d.name=plainName(d,R);d.body='';return d};
Muse.roll=function(p,c,k){return roll(p,c,k)||r0.call(this,p,c,k)};
Muse.made=function(p,c,k,h){const o={kind:k,place:this.place(c),from:p&&p.id,hab:[h],body:body(p,h),name:plainName({g:KIN[h.do],part:'stem'},R),note:''};if(c.want)o.want=c.want;return o};
Muse.ahead=function(p,c,k){if(this.on||!this.can()||!p)return a0.call(this,p,c,k);this.brew(p,{...c,day:c.day||G.day},k)};
Muse.invent=function(p,c,k='new',now=0){if(this.on||!this.can())return i0.call(this,p,c,k,now);c={...c,day:c.day||G.day};const at=this.place(c),lim=this.mayHurt(c),i=this.fresh.findIndex(q=>q.kind===k&&q.want===c.want&&q.from===p.id&&q.place===at&&this.danger(q.hab[0])<=lim);let q=i<0?null:this.fresh.splice(i,1)[0];last={par:p,c,f:facts(p,c)};this.ahead(p,c,k);for(let n=0;n<6;n++){q=q||this.compose(p,c,k);if(q&&this.once(q)){this.stat.rule++;return this.dress(q,0)}q=null}return null};
// every child passes here with its place, whatever kind of change it is
if(typeof Drift!=='undefined'){const c0=Drift.child;Drift.child=function(p,c,r){const d=c0.apply(this,arguments);if(d&&d.dr&&c)drs.set(d.dr,{f:last&&last.par===p&&last.c===c?last.f:facts(p,c),trait:(d.changed||[])[0],adj:d.adj});return d}}
const mk=makeSpecies;makeSpecies=function(p,d){const s=mk(p,d);if(d.sb&&!d.ai){s.sbn=1;s.g=s.g||d.g;if(d.sb.k)ctxs.set(s,d.sb)}return s};
const add=addSpecies;addSpecies=function(s){const q=add(s);if(mineNow())try{finish(q)}catch(e){console.warn('seedbook',e)}return q};
if(typeof Plant!=='undefined'){const st=Plant.settle,tr=Plant.trim,lo=Plant.loose;Plant.settle=function(p,s){if(mineNow()&&seen.has(s)===false)try{finish(s,p.i)}catch(e){}return st.apply(this,arguments)};Plant.trim=function(i){const l=G.land;deed(l&&l.live&&l.live[i],'cut');return tr.apply(this,arguments)};if(lo)Plant.loose=function(){if(this.sh&&!this.sh.sb){this.sh.sb=1;deed(this.sh.id,'shaken')}return lo.apply(this,arguments)}}
// kinds that came in by a side door, and what the player walks over. Plants from before this book keep their words
let seen=new WeakSet(),list=null;const wk=Muse.work;Muse.work=function(){try{if(G.species&&G.species.length){if(list!==G.species){list=G.species;for(const s of list)seen.add(s)}for(const s of list)if(!seen.has(s)){if(mineNow())finish(s);seen.add(s)}}const l=G.land,m=G.me;if(l&&m&&!l.deep&&l.live&&(m.vx||m.vy))deed(l.live[l.I(m.x,m.y)],'trodden',.25)}catch(e){}return wk.apply(this,arguments)};
return{facts,pull,gene,roll,finish,nameOf,noteOf:sentence,HAND,FORMS:FL}})();
