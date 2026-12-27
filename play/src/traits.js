'use strict';
// ---------- all there is to tell about a kind, for its page: how it looks, what it is made of, and what sets it apart from the one it came from.
// Read off what the plant is drawn from, so two that look different never read the same.
// Short on purpose: one row for each thing, a few words, every fact once. What is new since the parent is marked, with what it was before
const Traits=(()=>{
const pickBy=(v,t)=>t.find(q=>v<q[0])[1],h360=h=>((h%360)+360)%360;
const LEAF=[[60,'golden'],[78,'yellow-green'],[92,'lime green'],[100,'warm green'],[106,'fresh green'],[111,'leaf green'],[118,'grass green'],[135,'cool green'],[160,'sea green'],[205,'blue-green'],[361,'strange-coloured']];
const FLOWER=[[10,'red'],[24,'orange-red'],[36,'light orange'],[43,'orange'],[52,'amber'],[66,'yellow'],[90,'lemon green'],[150,'green'],[175,'mint'],[200,'teal'],[225,'sky blue'],[250,'blue'],[275,'violet'],[295,'purple'],[325,'pink'],[347,'rose'],[361,'red']];
const PETAL=['spread petals','round petals','notched petals'];
const FORM={weed:'slim sprout',cap:'low cap',orb:'round heads',star:'stars on stalks',bell:'hanging bells',reed:'reeds',rosette:'flat rosette',tulip:'upright cups'};
const HAS={woolly:'woolly',thorn:'thorns',crystal:'crystals',glow:'glows',ember:'embers inside',water:'full of water',sticky:'drops of glue',curl:'curled tips',pod:'fat pods',fluff:'seed fluff',jaw:'jaws',rainbow:'all colours',clock:'clock face',giant:'giant'};
const one=v=>(Math.round(v*10)/10).toString();
const flat=l=>({hue:l.hue===undefined?108:l.hue,sat:l.sat||.42,lit:l.lit||.41,bloom:h360(l.bloom===undefined?38:l.bloom),pale:l.pale||0});
const tone=c=>(c.lit<.375?'very dark ':c.lit<.395?'dark ':c.lit>.45?'very light ':c.lit>.425?'light ':'')+(c.sat<.3?'grey-':c.sat<.37?'dull ':c.sat>.46?'bright ':'')+pickBy(c.hue,LEAF);
// one square of the ground is one meter
const steps=s=>{try{const p=plantSprite(s,2,1);return p&&p.w>3?[p.h/TS,p.w/TS]:null}catch(e){return null}};
const PART={'The stem is':'Stem','The leaves are':'Leaves','The roots are':'Roots','The sap is':'Sap','The flowers are':'Flowers','The buds are':'Buds'};
const FOOD={fruit:'berries',root:'thick roots',pod:'beans',nut:'nuts',leaf:'tender leaves',gourd:'gourds'},ORDER=['Shape','Size','Leaves','Skin','Flowers','Buds','Top','Extra','Marks','Colour','Stem','Roots','Sap','Food','Fruit','Seeds','Burns'];
const food=s=>{try{return Food.of(s)}catch(e){return null}},much=v=>(v=Math.abs(v))<.12?'barely ':v<.25?'slightly ':v<.45?'a bit ':v<.8?'':'very ';
// everything there is: row -> small facts, each under a name of its own so that parent and child can be laid side by side
function facts(s){const l=s.look||{},c=flat(l),b=l.odd,o=new Map(),put=(row,id,t)=>{if(!t&&t!==0)return;if(!o.has(row))o.set(row,new Map());o.get(row).set(id,String(t))};
 if(b){put('Shape','a',b.plan);put('Stem','a',b.stem);put('Leaves','a',b.leaf);if(b.skin!=='green')put('Skin','a',b.skin);put('Skin','c',tone(c));put('Top','a',b.top);if(b.top!=='no flowers')put('Top','c',pickBy(c.bloom,FLOWER));if(b.extra&&b.extra!=='nothing')put('Extra','a',b.extra)}
 else{const n=l.leaf||0,k=l.buds||0;put('Shape','a',FORM[l.form]||Flora.label(l).toLowerCase());if(l.form==='weed')put('Leaves','n',4+n);else if(n)put('Leaves','n',n+' extra');put('Leaves','c',tone(c));if(k)put('Flowers','n',k+1);put('Flowers','c',pickBy(c.bloom,FLOWER));put('Flowers','p',PETAL[(l.petal||0)%3])}
 const z=steps(s);if(z){put('Size','h',one(z[0])+' m tall');put('Size','w',one(z[1])+' m wide')}for(const k in HAS)if(l[k])put('Marks',k,HAS[k]);if(c.pale>=.05){put('Colour','a',Math.round(c.pale*100)+'% faded');if(c.pale>.3)put('Colour','b','shimmers at night')}
 // the small properties stand with the part they belong to
 if(typeof Drift!=='undefined'){const P=Drift.PROPS,d=Drift.of(s);for(const k of Object.keys(d).filter(k=>P[k]&&Math.abs(d[k])>=.02).sort((x,y)=>Math.abs(d[y])-Math.abs(d[x]))){const w=d[k]<0?P[k][2]:P[k][1];if(w)put(PART[P[k][0]]||'Stem','~'+k,much(d[k])+w.replace(/ to the touch| when they rub together/,''))}}
 const f=food(s);if(f){put('Food','a',FOOD[f.p]);put('Food','b',f.main==='hearty'?'filling':f.main);put('Food','c',f.v>.6?'plenty':f.v<.3?'little':'')}
 if(s.rind){put('Fruit','a','hard rind');if(s.rind.n)put('Fruit','b','holds '+s.rind.n+' cups')}if(s.sap){put('Sap','a','thick');put('Sap','b','burns easily')}if(s.wick)put('Burns','a','slowly, like a wick');if(s.clone)put('Seeds','a','exact copies');return o}
// two that are nearly the same colour are told apart by a word
function touch(s,p){const a=flat(s.look),b=flat(p.look),w=[],d=(x,m,l,q)=>{if(Math.abs(x)>=m)w.push(x>0?l:q)};d(a.hue-b.hue,.8,'bluer','yellower');d(a.lit-b.lit,.006,'lighter','darker');d(a.sat-b.sat,.01,'brighter','duller');const h=h360(a.bloom-b.bloom+180)-180,B=a.bloom;
 return[w.length?'a touch '+w.join(', '):'',Math.abs(h)>=1?'a touch '+(h>0?(B<60?'yellower':B<170?'greener':B<250?'bluer':'redder'):(B<60?'redder':B<170?'yellower':B<250?'greener':'bluer')):'']}
// for the page: [row, [[words, is it new]], what it was]
function sheet(s,p){if(p===s)p=null;const A=facts(s),B=p?facts(p):null,o=[];if(p&&!s.look.odd===!p.look.odd){const[l,f]=touch(s,p),row=s.look.odd?'Skin':'Leaves',fr=s.look.odd?'Top':'Flowers',same=(r,k)=>A.get(r)&&B.get(r)&&A.get(r).get(k)===B.get(r).get(k);if(l&&same(row,'c'))A.get(row).set('t',l);if(f&&same(fr,'c'))A.get(fr).set('t',f)}
 const da=typeof Drift!=='undefined'?Drift.of(s):{},db=p&&typeof Drift!=='undefined'?Drift.of(p):{};
 const moved=p&&A.get('Shape').get('a')!==B.get('Shape').get('a');for(const r of ORDER){const a=A.get(r),b=B&&B.get(r);if(!a&&!b)continue;const v=[],was=[],no=[];for(const[k,t]of a||[]){const q=b&&b.get(k);let n=!!p&&q!==t;if(n&&q!==undefined)was.push(q);else if(p&&!n&&k[0]==='~'){const x=Math.abs(da[k.slice(1)]||0)-Math.abs(db[k.slice(1)]||0);if(Math.abs(x)>=.02){n=true;was.push(x>0?'less':'more')}}v.push([t,n])}
  for(const[k,t]of b||[])if(k!=='t'&&!(a&&a.has(k))&&!(moved&&(k==='n'||k==='p'||k==='c')))no.push(t);if(!a&&!no.length)continue;if(!v.length)v.push(['none',true]);o.push([r,v,[was.length?'was '+(r==='Size'?was.map(q=>parseFloat(q)).join(' x '):was.join(', ')):'',no.length?(a?'no longer ':'was ')+no.join(', '):''].filter(Boolean).join(', ')])}
 return o}
// a rule in as few words as it takes: "When it is pushed, it whips whoever is closest." is "When pushed: whips whoever is closest"
const up=t=>t.charAt(0).toUpperCase()+t.slice(1);
const short=t=>/^Its seed pods open and drop seeds/.test(t)?'Drops seeds':/^Nobody knows yet/.test(t)?'Nothing known yet':up(String(t||'').trim().replace(/\.$/,'').replace(/^(When|In|At|After|Before|While|If|On)\b([^,]*), (?:it|its) /,(m,a,b)=>a+b.replace(/^ it is /,' ')+': ').replace(/^(It|Its) /,'').replace(/^The (\w+) (is|are) /,'$1 ').replace(/^Has got used to/,'Used to').replace(/whatever set it off/g,'what set it off').replace(/, (?:but|and) then it /g,', then ').replace(/, (?:but|and) then /g,', then ').replace(/, (very )?strongly/g,(m,v)=>v?' (very strong)':' (strong)'));
return{sheet,facts,short}})();
