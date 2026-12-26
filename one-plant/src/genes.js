'use strict';
// ---------- genes, species and luck. The rules here decide what a plant can do; the AI (see ai.js) decides which change happens and what it is called.
// need: 0 dry, 1 salt, 2 cold, 3 dark, 4 rubble and wind. rar: 0 common, 1 uncommon, 2 rare, 3 wonder
const NEEDS=['dry ground','salt','cold','darkness','rubble and wind'],PARTS=['leaves','flowers','roots','stem','seed pods','bark'],WHENS=['always','at dawn','at night','in rain','in frost','in strong wind','in midday sun','when touched'];
const RAR=['Common','Uncommon','Rare','Wonder'],RCOL=['#9ccf72','#6fc4e8','#d59bff','#ffc94a'];
const GENES={
 water:{name:'Water-holding',does:'store water',need:{0:.75},rar:0,look:'water',parts:['leaves','stem','roots'],mach:'dewcap'},
 deep:{name:'Deep roots',does:'dig down to old water',need:{0:.45,4:.4},rar:0,look:null,parts:['roots']},
 waxy:{name:'Waxy skin',does:'keep dry air and salt out',need:{0:.4,1:.4},rar:0,look:null,parts:['leaves','bark']},
 woolly:{name:'Woolly',does:'trap warm air like fur',need:{2:.8},rar:0,look:'woolly',parts:['leaves','stem','flowers'],mach:'hollow'},
 grip:{name:'Climbing',does:'curl around whatever they touch',need:{4:.6},rar:0,look:'curl',parts:['stem','leaves','roots'],bridge:1,mach:'vine'},
 sticky:{name:'Sticky sap',does:'glue loose ground together',need:{4:.7},rar:0,look:'sticky',parts:['roots','bark','leaves'],mach:'planter'},
 pop:{name:'Popping',does:'throw seeds far away',need:{},rar:0,look:'pod',parts:['seed pods'],spread:.5,bridge:1,mach:'shaker'},
 glow:{name:'Glowing',does:'give off their own light',need:{3:.85},rar:1,look:'glow',parts:['flowers','roots','leaves','seed pods'],mach:'lantern'},
 salty:{name:'Salt-drinking',does:'drink salt and turn it to crystal',need:{1:.85},rar:0,look:'crystal',parts:['leaves','stem','roots']},
 thorn:{name:'Thorny',does:'grow sharp points',need:{4:.15},rar:1,look:'thorn',parts:['stem','leaves','bark'],mach:'thornguard'},
 float:{name:'Floating seeds',does:'drift on the wind',need:{},rar:1,look:'fluff',parts:['seed pods','flowers'],spread:.35,bridge:1},
 rot:{name:'Soil-making',does:'turn old leaves into rich soil',need:{4:.35,0:.2},rar:1,look:null,parts:['roots','leaves'],mach:'rotter'},
 ember:{name:'Ember-hearted',does:'burn quietly with their own warmth',need:{2:.7,3:.35},rar:2,look:'ember',parts:['stem','flowers','seed pods']},
 sweet:{name:'Sweet',does:'make nectar animals love',need:{},rar:1,look:'flowers',parts:['flowers','leaves'],love:1},
 moon:{name:'Moon-fed',does:'grow by moonlight',need:{3:.7},rar:2,look:'glow',parts:['leaves','flowers'],spread:.2},
 twin:{name:'Twin-seeded',does:'come in twos',need:{},rar:1,look:'pod',parts:['seed pods'],seeds:1},
 giant:{name:'Giant',does:'grow far too big',need:{0:.2},rar:2,look:'giant',parts:['stem','leaves','flowers'],seeds:2},
 jaw:{name:'Snapping',does:'snap shut on anything muddy',need:{},rar:2,look:'jaw',parts:['leaves','flowers']},
 walker:{name:'Restless roots',does:'pull themselves out of the ground and walk',need:{4:.3},rar:2,look:null,parts:['roots'],mach:'rootling'},
 song:{name:'Singing',does:'hum quietly in tune',need:{},rar:2,look:'flowers',parts:['flowers','stem','seed pods'],love:1},
 dream:{name:'Dreaming',does:'dream up new shapes for their seeds',need:{},rar:3,look:'rainbow',parts:['flowers','seed pods'],mach:'dreamer',luck:.5},
 clock:{name:'Clockwork',does:'open at exactly 3:14 and 7 seconds',need:{0:.3,1:.3,2:.3,3:.3},rar:3,look:'clock',parts:['flowers'],spread:.3},
 gold:{name:'Golden',does:'turn sunlight into gold dust',need:{0:.3,4:.3},rar:3,look:'sticky',parts:['leaves','flowers'],seeds:3},
 sky:{name:'Sky-touched',does:'lean toward something a long way off',need:{3:.4,2:.4,1:.4},rar:3,look:'rainbow',parts:['flowers','stem'],spread:.3}
};
const GKEYS=Object.keys(GENES);
// what a plant can come to do by itself: plain things a plant does. The rest is only still there for gardens that already have it
const CALM=['water','deep','waxy','woolly','grip','sticky','pop','salty','thorn','float','rot','sweet','twin','glow'];
const verb=(part,does)=>/s$/.test(part)?does:does.replace(/^(\w+)|(?<=^\w+ [\w ]*and )(turn|walk)/g,(w)=>w==='come'||w==='make'||w==='drive'?w+'s':/(sh|ch|s|x)$/.test(w)?w+'es':w+'s').replace('themselves','itself').replace('their own','its own').replace('their seeds','its seeds').replace('they touch','it touches');
const ruleText=q=>{const G_=GENES[q.g];return(q.when==='always'?'Its ':q.when[0].toUpperCase()+q.when.slice(1)+', its ')+q.part+' '+verb(q.part,G_.does)+(q.n>1?(q.n>2?', very strongly':', strongly'):'')+'.'};
// how strongly a species copes with need k at a spot. Odd timing still helps, just less.
const WHENF=(w,c)=>w==='always'?1:w==='in frost'?(c.cold>.35?1:.45):w==='at night'?(c.dark>.4?1:.7):w==='in midday sun'?(c.dark>.4?.35:.85):w==='in rain'?.7:.8;
const speciesPower=(s,k,c)=>{let v=0;for(const q of s.genes){const p=GENES[q.g].need[k];if(p)v+=p*(1+.5*(q.n-1))*WHENF(q.when,c)}if(s.tr&&s.tr.need)v+=s.tr.need[k]||0;return v};
const hasGene=(s,g)=>s.genes.some(q=>q.g===g),geneSum=(s,f)=>s.genes.reduce((a,q)=>a+(GENES[q.g][f]||0)*(1+.4*(q.n-1)),0)+(s.tr&&s.tr[f]||0);
const baseSpecies=()=>({id:0,name:'Home sprout',note:'The one you carried back.',rule:'Its seed pods open and drop seeds.',genes:[],parent:-1,rar:0,count:0,best:0,day:1,look:{form:'weed',hue:108,bloom:38,seed:3,petal:0,flowers:1}});
// ---------- the roll. Hard ground wakes the genes that answer it. Every plain result nudges luck up a little, so a dry spell always ends.
function wakes(c){const o=[];if(c.need[0]>.62)o.push('water','deep','waxy');if(c.need[1]>.35)o.push('salty','waxy');if(c.need[2]>.35)o.push('woolly','woolly','ember');if(c.need[3]>.35)o.push('glow','glow','moon');if(c.need[4]>.55)o.push('sticky','deep','rot');if(c.edge)o.push('grip','grip','pop','float');return o}
function luckNow(){let l=1+(G.luck||0)+Math.min(1.5,(G.dry||0)*.05);if(G.find&&G.find.sets)l+=G.find.sets.luck?.35:0;return l}
function rollRarity(rng=R){const l=luckNow(),x=rng.next();const w=.012*l,r=.07*l,u=.24*(1+(l-1)*.5);return x<w?3:x<w+r?2:x<w+r+u?1:0}
function rollGene(parent,c,rng=R,rar=rollRarity(rng)){const wk=wakes(c).filter(g=>CALM.includes(g));let pool;if(wk.length&&rng.chance(rar>1?.35:.72))pool=wk.filter(g=>GENES[g].rar<=Math.max(rar,1));if(!pool||!pool.length)pool=CALM.filter(g=>GENES[g].rar===Math.min(rar,1));const g=rng.pick(pool);return{g,part:rng.pick(GENES[g].parts),when:'always'}}
const chanceOf=c=>clamp((c.old?.7:c.hard>.4?.48:c.poor?.38:.2)*(1+(luckNow()-1)*.25),0,.92);
// build a child species from a parent and one changed gene. d may carry a name, words and colours from the AI
function makeSpecies(parent,d){const genes=parent.genes.map(q=>({...q}));let q=genes.find(x=>x.g===d.g);if(q){q.n=Math.min(5,q.n+1);q.part=d.part;q.when=d.when}else genes.push(q={g:d.g,part:d.part,when:d.when,n:1});
 const r=new Rng((d.seed||R.int(1e6))+7),L={...parent.look},gl=GENES[d.g].look;L.seed=r.int(9999);if(gl)L[gl]=1;L.hue+=r.range(-6,7);L.bloom=(L.bloom+r.pick([-1,1])*r.range(8,20)+360)%360;L.gen=(parent.look.gen||0)+1;delete L.odd;
 if(d.g==='salty')L.hue=lerp(L.hue,178,.12);if(d.g==='woolly')L.hue=lerp(L.hue,150,.12);L.sat=clamp((L.sat||.42)+r.range(-.02,.02),.3,.6);L.lit=clamp((L.lit||.41)+r.range(-.015,.015),.34,.5);L.hue=clamp(L.hue,58,200);
 if(parent.body&&typeof parent.body==='object')L.odd=parent.body;
 return{id:-1,name:d.name||plainName(d,r),note:d.body||'',...(L.odd?{body:L.odd}:0),...(parent.use?{use:parent.use}:0),...(parent.hab&&parent.hab.length?{hab:parent.hab.slice(0,3)}:0),...(parent.tr?{tr:{...parent.tr}}:0),rule:ruleText(q),genes,parent:parent.id,rar:Math.max(GENES[d.g].rar,q.n>2?2:0),count:0,best:0,day:G.day||1,look:L,ai:!!d.ai}}
const NW={water:['Dew','Swell','Pool','Drink'],deep:['Well','Taproot','Under'],waxy:['Gloss','Candle','Shine'],woolly:['Wool','Mitten','Lamb','Muffle'],grip:['Hold','Clasp','Clamber'],sticky:['Gum','Amber','Paste'],pop:['Pop','Burst','Leap'],glow:['Lantern','Glimmer','Wick'],salty:['Salt','Brine','Frostglass'],thorn:['Spike','Bramble','Needle'],float:['Drift','Thistle','Feather'],rot:['Loam','Compost','Mould'],ember:['Ember','Hearth','Kindle'],sweet:['Honey','Nectar','Sugar'],moon:['Moon','Vesper','Tide'],twin:['Twin','Echo','Pair'],giant:['Great','Tower','Whale'],jaw:['Snap','Nip','Gulp'],walker:['Wander','Stroll','Roam'],song:['Hum','Lull','Choir'],dream:['Dream','Slumber','Reverie'],clock:['Hour','Minute','Tick'],gold:['Gilt','Treasure','Sun'],sky:['Comet','Star','Compass']},PW={leaves:['leaf','fern','fan'],flowers:['bloom','bell','petal'],roots:['root','foot','wort'],stem:['stem','reed','stalk'],'seed pods':['pod','purse','rattle'],bark:['bark','hide','coat']};
const plainName=(d,r)=>{for(let k=0;k<30;k++){const n=r.pick(NW[d.g])+r.pick(PW[d.part]);if(!(G.species||[]).some(s=>s.name===n))return n[0].toUpperCase()+n.slice(1).toLowerCase()}return NW[d.g][0]+' '+(2+r.int(90))};
// everything a species does, one plain sentence each: what was invented first, then what it copes with
const TRT=['dry ground','salt','cold','shade','rubble and wind'];
const trText=t=>{const o=[];if(t&&t.need){const k=t.need.map((v,i)=>[v,i]).filter(q=>q[0]>.08).sort((a,b)=>b[0]-a[0]).slice(0,2);if(k.length)o.push('Has got used to '+k.map(q=>TRT[q[1]]).join(' and ')+'.')}if(t&&t.spread>.1)o.push('Spreads faster than most.');if(t&&t.spread<-.3)o.push('Spreads slowly.');if(t&&t.seeds>.3)o.push('Bears more seed than most.');return o};
const habText=s=>typeof Habit!=='undefined'&&Habit.say?(s.hab||[]).map((h,k)=>{if(s.unk&&!k){if(Habit.veil)return Habit.veil(h);const w=Habit.ON&&Habit.ON[h.on]||'';return'It does something'+(w?' '+w[0].toLowerCase()+w.slice(1):'')+'. Nobody has seen what.'}return Habit.say(h)}).filter(Boolean):[];
const rulesOf=s=>[...(typeof Use!=='undefined'?Use.tell(s):[]),...habText(s),...s.genes.map(ruleText),...trText(s.tr)];
const seedRamp=s=>ramp(s.look.bloom,.55,.55),leafRamp=s=>s.look.pale&&typeof Pale!=='undefined'?Pale.wash(ramp(s.look.hue,.44,.44),s.look.pale):ramp(s.look.hue,.44,.44);
