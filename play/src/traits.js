'use strict';
// ---------- all there is to tell about a kind, for its page: how it looks, what it is made of, and what sets it apart from the one it came from.
// Read off what the plant is drawn from, so two that look different never read the same
const Traits=(()=>{
const pickBy=(v,t)=>t.find(q=>v<q[0])[1],h360=h=>((h%360)+360)%360;
const LEAF=[[60,'golden'],[78,'yellow-green'],[92,'lime green'],[100,'warm green'],[106,'fresh green'],[111,'leaf green'],[118,'grass green'],[135,'cool green'],[160,'sea green'],[205,'blue-green'],[361,'strange-coloured']];
const FLOWER=[[10,'red'],[24,'orange-red'],[36,'light orange'],[43,'orange'],[52,'amber'],[66,'yellow'],[90,'lemon green'],[150,'green'],[175,'mint'],[200,'teal'],[225,'sky blue'],[250,'blue'],[275,'violet'],[295,'purple'],[325,'pink'],[347,'rose'],[361,'red']];
const PETAL=['spread petals','round petals','notched petals'];
const FORM={weed:'a slim sprout with a few big leaves',cap:'a low cap',orb:'round heads on stalks',star:'stars on stalks',bell:'hanging bells',reed:'reeds',rosette:'a flat rosette',tulip:'upright cups'};
const HAS={woolly:'a woolly coat',thorn:'thorns',crystal:'crystals',glow:'a glow of its own',ember:'embers inside',water:'swollen with water',sticky:'drops of glue on the bark',curl:'curled tips',pod:'fat pods',fluff:'seed fluff',jaw:'jaws',rainbow:'all colours at once',clock:'a clock face',giant:'grown far too big'};
const an=n=>/^(a|an|the) /i.test(n)?n:(/^[aeiou]/i.test(n)?'an ':'a ')+n.toLowerCase(),one=v=>(Math.round(v*10)/10).toString();
const flat=l=>({hue:l.hue===undefined?108:l.hue,sat:l.sat||.42,lit:l.lit||.41,bloom:h360(l.bloom===undefined?38:l.bloom),pale:l.pale||0});
const tone=c=>(c.lit<.375?'very dark ':c.lit<.395?'dark ':c.lit>.45?'very light ':c.lit>.425?'light ':'')+(c.sat<.3?'grey-':c.sat<.37?'dull ':c.sat>.46?'bright ':'')+pickBy(c.hue,LEAF);
// one square of the ground is one meter
const steps=s=>{try{const p=plantSprite(s,2,1);return p&&p.w>3?[p.h/TS,p.w/TS]:null}catch(e){return null}};
// the looks, as [what, how] pairs
function looks(s){const l=s.look||{},c=flat(l),b=l.odd,o=[];if(b){o.push(['Shape',b.plan]);o.push(['Stem',b.stem]);o.push(['Leaves',b.leaf]);o.push(['Skin',(b.skin==='green'?'':b.skin+', over ')+tone(c)]);o.push(['On top',b.top==='no flowers'?b.top:b.top+', '+pickBy(c.bloom,FLOWER)]);if(b.extra&&b.extra!=='nothing')o.push(['Also has',b.extra])}
 else{const n=l.leaf||0,b=l.buds||0;o.push(['Shape',FORM[l.form]||an(Flora.label(l))]);o.push(['Leaves',tone(c)+(l.form==='weed'?', '+(4+n)+' of them':n?', '+n+' more than usual':'')]);o.push(['Flowers',pickBy(c.bloom,FLOWER)+', '+PETAL[(l.petal||0)%3]+(b?', '+(b+1)+' on one plant':'')])}
 const z=steps(s);if(z)o.push(['Size',one(z[0])+' m high, '+one(z[1])+' m wide']);const h=Object.keys(HAS).filter(k=>l[k]);if(h.length)o.push(['Marks',h.map(k=>HAS[k]).join(', ')]);if(c.pale>=.05)o.push(['Faded',Math.round(c.pale*100)+'% toward white'+(c.pale>.3?', shimmers at night':'')]);return o}
// what it is made of: every small property, not only the strongest, and what grows on it
const PARTN={fruit:'Berries',root:'Thick roots',pod:'Beans',nut:'Nuts',leaf:'Tender leaves',gourd:'Gourds'};
const food=s=>{try{return Food.of(s)}catch(e){return null}};
function inside(s){const o=typeof Drift!=='undefined'&&Drift.all?Drift.all(s):[];const f=food(s);if(f)o.push(PARTN[f.p]+' you can eat, '+(f.main==='hearty'?'filling':f.main)+(f.v>.6?', plenty of it':f.v<.3?', only a little':'')+'.');if(s.rind)o.push('Its fruit grows a hard rind'+(s.rind.n?' and holds '+s.rind.n+' cups of water when it is hollowed out':'')+'.');if(s.sap)o.push('Its sap is thick and catches fire easily.');if(s.wick)o.push('It burns slowly, like a wick.');if(s.clone)o.push('It makes seeds without pollen. Every seed grows into an exact copy of it.');return o}
// what is different from the one it came from
function apart(s,p){if(!p||p===s)return[];const o=[],same=!s.look.odd===!p.look.odd,A=new Map(looks(s)),B=new Map(looks(p)),a=flat(s.look),b=flat(p.look);
 for(const[k,v]of A)if(B.get(k)!==v)o.push(k+': '+v+(B.has(k)&&(same||k==='Size')?', not '+B.get(k):'')+'.');for(const[k,v]of B)if(!A.has(k)&&(same||k==='Faded'||k==='Marks'))o.push('No longer: '+k.toLowerCase()+', '+v+'.');
 if(A.get('Leaves')===B.get('Leaves')&&A.get('Skin')===B.get('Skin')){const w=[],d=(x,m,l,q)=>{if(Math.abs(x)>=m)w.push(x>0?l:q)};d(a.hue-b.hue,.8,'bluer','yellower');d(a.lit-b.lit,.006,'lighter','darker');d(a.sat-b.sat,.01,'brighter','duller');if(w.length)o.push('Leaves a touch '+w.join(' and ')+'.')}
 if(!s.look.odd&&A.get('Flowers')===B.get('Flowers')){const d=h360(a.bloom-b.bloom+180)-180;if(Math.abs(d)>=1)o.push('Flowers a touch '+(d>0?(a.bloom<60?'yellower':a.bloom<170?'greener':a.bloom<250?'bluer':'redder'):(a.bloom<60?'redder':a.bloom<170?'yellower':a.bloom<250?'greener':'bluer'))+'.')}
 if(s.look.seed!==p.look.seed&&!s.look.odd)0;
 if(typeof Drift!=='undefined'&&Drift.versus)o.push(...Drift.versus(s,p));const f=food(s),g=food(p);if(f&&!g)o.push('You can eat it.');else if(g&&!f)o.push('Nothing on it to eat.');if(s.clone&&!p.clone)o.push('Its seeds are all copies of itself.');
 try{const R=rulesOf(p);for(const t of rulesOf(s))if(!R.includes(t))o.push('New: '+t)}catch(e){}return o}
return{looks,inside,apart}})();
