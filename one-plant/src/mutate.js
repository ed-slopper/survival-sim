'use strict';
// ---------- what comes up. A seed is rolled on its second morning, so the ground, the parent, the company and the watering all count.
// Many come up the same, some a little different, many fail, a few can do something nobody has seen. Muse (ai.js) and Habit (habits.js) invent, Odd (odd.js) gives the body, this file decides how often and keeps the list short.
// G.mu = {run failures in a row, hn harsh seeds since an invention, wn since a wild one, first, duds:{id:n}, out:[same,small,fail,new,wild], gone, k}
const Mutate=(()=>{
const OUT=['same','small','fail','new','wild'],CAP=80,STRAINS=5,DUDDAYS=3;
const ODDS={easy:[40,31,18,6,1],poor:[29,29,21,10,3],harsh:[19,28,26,15,6],old:[14,25,28,19,9]};
const has=(o,k)=>o&&typeof o[k]==='function',HB=()=>typeof Habit!=='undefined'?Habit:null,OD=()=>typeof Odd!=='undefined'?Odd:null;
const S=()=>{const m=G.mu||(G.mu={});m.duds=m.duds||{};m.out=m.out||[0,0,0,0,0];for(const k of['run','hn','wn','gone','k'])m[k]=m[k]||0;return m};
// what the weather did here lately counts as hard ground, and colours what wakes
const cx=(l,i)=>{const c=l.ctx(i);if(typeof Guild!=='undefined'){const g=Guild.around(l,i);if(g)c.gd=g}if(typeof Season!=='undefined'&&Season.hard){const q=Season.hard(l,i);if(q&&q.v>.2&&q.k){c.hard=Math.max(c.hard,q.v);c.wx=q.k}}return c},WX={lightning:['lit','warmed'],fire:['warmed','by fire'],frost:['frost'],snow:['frost'],hail:['pushed','hurt'],flood:['rain','watered','by water'],drought:['dry spell']};
const ground=c=>c.old?'old':c.hard>=.45?'harsh':c.poor?'poor':'easy';
const duds=l=>l.ex?l.ex.duds||[]:[],dudAt=(l,i)=>duds(l).find(d=>d.i===i);
// ---------- failed plants: what is left standing, and what it is good for
const PLAIN={flop:{n:'Fallen over',line:'It came up and lay straight down again.',gives:'soil'},husk:{n:'Empty husk',line:'All coat and nobody in it.',gives:'shelter'},cup:{n:'Rain cup',line:'It only ever learned to hold water.',gives:'water'},wick:{n:'Pale wick',line:'No leaves. It glows a little, for a night or two.',gives:'light'},knot:{n:'Tied stem',line:'It grew round itself until it stopped.',gives:'clue'},burst:{n:'Burst pod',line:'It skipped the plant and went to seed.',gives:'seed'}};
const DUDS=()=>OD()&&Odd.DUDS||PLAIN;
const GIVES={soil:'It is turning into good soil.',water:'It keeps the ground damp.',light:'It gives a little light at night.',shelter:'Whatever grows beside it is safer.',clue:'You can see what it was missing.',seed:'It is turning into good soil.'};
const dudArt=(d,v)=>{if(OD()&&has(Odd,'dud'))return Odd.dud(d.id,Odd.DUDS&&Odd.DUDS[d.id]&&Odd.DUDS[d.id].gives==='light'&&d.day?G.day-d.day>1?3:v:v,(SP(d.sp)||G.species[0]).look);return Atlas.get('mudud_'+d.id,()=>mk(24,20,p=>{const m=['#33232e','#584049','#836660','#ab8b78','#d2b498'],k=Object.keys(PLAIN).indexOf(d.id);if(k===0){p.stroke(p.curve(4,18,-.5,16,.7),1.1,.6,m,{});for(const x of[8,12,17])p.stroke(p.curve(x,15,.4,5,.4),1.6,0,m,{leaf:1,z:3})}else if(k===1){p.stroke([[12,19],[11,12]],1,.8,m,{});for(const a of[-2.5,-1.9,-1.2,-.6])p.stroke(p.curve(11,12,a,8,.6),1.7,.2,m,{leaf:1,z:4})}else if(k===2){p.stroke([[12,19],[12,12]],1,1,m,{});p.ball(12,10,7,3.6,m,{z:3});p.ball(12,9,5,2,M.ice||m,{z:8})}else if(k===3){for(const[x,h]of[[8,8],[12,12],[16,7]]){p.stroke([[x,19],[x+1,19-h]],.8,.5,m,{});p.px(x+1,18-h,'#fff3b8',0,{e:1,z:9})}}else if(k===4){p.stroke([[12,19],[7,13],[13,8],[17,12],[10,15],[8,8]],1.1,.8,m,{z:4})}else{p.stroke([[12,19],[12,11]],1,.8,m,{});for(const a of[-2.9,-2.2,-.9,-.2])p.stroke(p.curve(12,10,a,7,-.5),1.8,.3,m,{leaf:1,z:4})}}))};
// how a seedling goes wrong: the plain ways
const SAD=['husk','sleeper','half dead','one leaf','flat','early autumn','leaner','flop','knot'];
function fail(l,p,quiet){const m=S(),D=DUDS(),ks=SAD.filter(k=>D[k]).length?SAD.filter(k=>D[k]):Object.keys(D),c=cx(l,p.i),want=c.wet>.3?'water':c.dark>.35?'light':c.poor?'soil':'';
 // the ground has a say in how it goes wrong, and one you have not seen yet comes sooner
 const w=ks.map(k=>(m.duds[k]?1:2.2)*(D[k].gives===want?1.8:1));let q=rnd()*w.reduce((a,b)=>a+b,0),id=ks[0];for(let k=0;k<ks.length;k++)if((q-=w[k])<=0){id=ks[k];break}
 const a=l.ex=l.ex||{},o=a.duds=duds(l).filter(d=>d.i!==p.i);o.push({i:p.i,id,day:G.day,sp:p.sp});if(o.length>40)o.shift();const fresh=!m.duds[id];m.duds[id]=(m.duds[id]||0)+1;l.plots.delete(p.i);
 const x=p.i%l.W+.5,y=(p.i/l.W|0)+.9,g=D[id].gives;Soil.feed(l,x,y-.4,g==='soil'?2:1.2,g==='soil'?.24:.1);give_(l,o[o.length-1]);return fresh?id:0}
function give_(l,d){const D=DUDS()[d.id];if(!D)return;const X=d.i%l.W,Y=d.i/l.W|0;for(let b=-2;b<3;b++)for(let a=-2;a<3;a++){if(!l.in(X+a,Y+b)||Math.hypot(a,b)>2.4)continue;const i=l.I(X+a,Y+b);if(D.gives==='water'){l.wet[i]=Math.max(l.wet[i],.7);const q=l.plots.get(i);if(q)q.wet=1}else if(D.gives==='shelter'&&l.live[i])l.root[i]=Math.max(l.root[i],60)}}
// a failure close by teaches the ground something
const taught=(l,i)=>{let n=0;const x=i%l.W,y=i/l.W|0;for(const d of duds(l))if(Math.hypot(d.i%l.W-x,(d.i/l.W|0)-y)<1.6)n=Math.max(n,DUDS()[d.id]&&/clue|shelter/.test(DUDS()[d.id].gives)?2:1);return n};
// ---------- the odds, in percent. Everything here is something the player chose
function odds(l,i,s,p){const c=cx(l,i),o=ODDS[ground(c)].slice(),miss=l.miss(i,s);
 const k=clamp((luckNow()+geneSum(s,'luck')*.6-1)*.12,0,.4),t=(o[0]+o[2]*.6)*k;o[0]*=1-k;o[2]*=1-k*.6;o[3]+=t*.8;o[4]+=t*.2;     // luck
 o[2]*=1.5+Math.min(.8,miss);                                                                                                        // a parent that can bear the place fails less there
 if(s.hab&&s.hab.length){o[3]*=1.15;o[4]*=1.5}                                                                                      // strange parents, strange children
 const near=new Set();let odd=0;for(let b=-2;b<3;b++)for(let a=-2;a<3;a++){const j=i+a+b*l.W,id=l.live[j];if(id&&id!==s.id){near.add(id);if(SP(id)&&SP(id).hab&&SP(id).hab.length)odd=1}}
 const n=Math.min(3,near.size);o[1]+=2*n;o[3]+=n;if(odd){o[3]+=3;o[4]+=1.5}                                                     // company
 const g=Math.max(taught(l,i),p&&p.tg||0);if(g){o[2]*=g>1?.45:.65;o[3]*=1.2}                                                                             // where one failed
 if(p&&p.kind==='seed'){if(p.dryN)o[2]*=1+.35*p.dryN;else if(p.days>1)o[2]*=.85}                                                    // care
 if(miss>.5){o[1]+=o[0]*.6;o[2]+=o[0]*.4;o[0]=0}                                                                                    // the same again could not live here
 const q=o.reduce((a,b)=>a+b,0);return o.map(v=>v/q*100)}
function roll(l,p,s){const m=S(),c=cx(l,p.i),o=odds(l,p.i,s,p),g=ground(c),w=g==='easy'?0:g==='poor'?.5:1;let k=0,x=rnd()*100;while(k<4&&(x-=o[k])>0)k++;
 if(!m.first)k=g==='harsh'||g==='old'?3:1;
 if(p.sure)k=rnd()*(o[3]+o[4])<o[4]*1.4?4:3;
 if(k===2&&m.run>=2+(o[2]>25?1:0))k=rnd()<.7?1:0;
 m.hn+=w;m.wn+=w;if(k<4&&m.wn>=(m.out[4]?20:11)&&m.first)k=4;else if(k<3&&m.hn>=8&&m.first)k=3;if(k>2)m.hn=0;if(k===4)m.wn=0;
 m.run=k===2?m.run+1:0;m.out[k]++;m.first=1;if(k>2){G.dry=0}else if(k!==1)G.dry=(G.dry||0)+1;return k}
// ---------- the child
const need0=k=>k===0||k===4?.5:.16;
// how far a plant can get used to a place in one generation
function harden(s,c,top){const t=s.tr=s.tr||{},n=t.need=(t.need||[0,0,0,0,0]).slice();let b=-1,bv=.02;for(let k=0;k<5;k++){const v=c.need[k]-need0(k)-speciesPower(s,k,c);if(v>bv){bv=v;b=k}if(v>0&&top>.3)n[k]=+Math.min(.8,n[k]+Math.min(top,v+.04)).toFixed(2)}if(b>=0&&top<=.3)n[b]=+Math.min(.8,n[b]+Math.min(top,bv+.04)).toFixed(2);if(!n.some(Boolean))delete t.need;return b}
const copy=(s,r)=>{const L={...s.look,seed:r.int(9999),gen:(s.look.gen||0)+1};return{id:-1,k:++S().k+'k',name:s.name,body:'',rule:s.rule,genes:s.genes.map(q=>({...q})),parent:s.id,rar:s.rar,count:0,best:0,day:G.day||1,look:L,...(s.hab&&s.hab.length?{hab:s.hab.slice()}:0),...(s.unk?{unk:1,...(s.nq?{nq:s.nq}:0)}:0),...(s.tr?{tr:{...s.tr}}:0),...(s.body&&typeof s.body==='object'?{body:s.body}:0),...(s.dr?{dr:{...s.dr}}:0),...(s.use?{use:s.use}:0)}};
const COLW=[[14,'Red'],[42,'Orange'],[66,'Yellow'],[170,'Green'],[200,'Teal'],[250,'Blue'],[292,'Violet'],[345,'Pink'],[361,'Red']],colw=h=>COLW.find(q=>((h%360)+360)%360<q[0])[1];
const HARD=['Dry','Salt','Frost','Shade','Stone'],WN={always:'Constant','at dawn':'Dawn','at night':'Night','in rain':'Rain','in frost':'Winter','in strong wind':'Wind','in midday sun':'Noon','when touched':'Shy'};
const taken=n=>G.species.some(s=>s.name===n);
const base=s=>s.base||s.name;
function nameSmall(s,words){const b=base(s);for(const w of[...words,'Low','Broad','Grey','Late','Early','Tall','Bent'])if(!taken(w+' '+b))return w+' '+b;return b+' '+(2+S().k)}
const museNear=(par,c)=>{try{const d=Muse.near(par,c),h=d&&(d.hab?d.hab[0]:d.on?d:null);return h&&ok(h)?h:null}catch(e){return null}};
// a near copy: one thing differs, and a shade of colour so you can tell it from its parent in the grass
const DR=()=>typeof Drift!=='undefined'&&Drift.child?Drift:null;
// most changes are this: a stem a little more hollow, a leaf a little more sour. Nobody has decided what it is for
function drift(s,par,c,r){if(!DR())return null;try{const d=Drift.child(par,c,r);if(!d||!d.dr)return null;s.dr=d.dr;if(d.look)Object.assign(s.look,d.look);return d}catch(e){console.warn(e);return null}}
// ---------- one step. A child is its parent with one thing about it a little different: first the colour, then a leaf more, a little taller, a second flower.
// Only a line that has grown tall over many generations turns into the next bigger kind of plant, a sprout into an herb, an herb into a bush, a bush into a tree
const PLAINF=['fern','bell','tulip','reed','wheat','aloe','bush','berrybush','bramble','sunface','bigleaf','bamboo','vine','thornbush','tree','birch','willow','pine','blossom','oak','palm'],FN={tree:'small tree',bush:'bush',fern:'fern',bell:'bellflower',tulip:'tulip',reed:'reed'};
const LV=[[-1,'yellower','Golden'],[1,'greener','Green']];
function step(s,par,c,r,big){const L=s.look,P=par.look,o=[],add=(w,f)=>o.push([w,f]),gen=P.gen||0,t=P.tall||0,n=P.leaf||0,b=P.buds||0;let tw='',ad='';
 add(gen<1?5:2.2,()=>{const d=r.pick([-1,1]),h=((L.bloom+d*r.range(10,18))%360+360)%360;tw=d>0?(L.bloom<60?'Its flowers are a little more yellow.':L.bloom<170?'Its flowers are a little greener.':L.bloom<250?'Its flowers are a little bluer.':'Its flowers are a little redder.'):(L.bloom<60?'Its flowers are a little redder.':L.bloom<170?'Its flowers are a little more yellow.':L.bloom<250?'Its flowers are a little greener.':'Its flowers are a little bluer.');L.bloom=h;ad=/red/.test(tw)?'Red':/yellow/.test(tw)?'Yellow':/green/.test(tw)?'Green':'Blue'});
 add(gen<1?5:2.2,()=>{const q=r.int(4),lit=L.lit||.41;if(q<2){const d=q||lit<.36?1:-1;L.lit=clamp(lit+d*r.range(.022,.032),.34,.5);tw=d>0?'Its leaves are a little lighter.':'Its leaves are a little darker.';ad=d>0?'Light':'Dark'}else{const d=q>2&&L.hue<150||L.hue<76?1:-1;L.hue=clamp(L.hue+d*r.range(6,10),70,160);tw=d>0?'Its leaves are a little bluer.':'Its leaves are a little more yellow.';ad=d>0?'Grey':'Golden'}});
 if(gen>0&&!s.body){if(n<4)add(2.6,()=>{L.leaf=n+1;tw='It has grown one more leaf.';ad='Leafy'});if(n>0)add(.4,()=>{L.leaf=n-1;tw='It has one leaf less.';ad='Sparse'});
  if(t<6)add(2.6,()=>{L.tall=t+1;tw='It grows a little taller.';ad='Tall'});if(t>0)add(.5,()=>{L.tall=t-1;tw='It stays a little shorter.';ad='Low'});if(b<2&&gen>1)add(1.1,()=>{L.buds=b+1;tw=b?'It bears one more flower.':'It bears a second flower.';ad='Flowery'});
  if(t>=4)add(1.6,()=>{let f='';for(let k=0;k<40&&!f;k++){const q=Flora.pick(null,c,{...P,gen:9},r);if(q!==P.form&&PLAINF.includes(q)&&Flora.tier({form:q})===Flora.tier(P)+1)f=q}if(!f)return;L.form=f;L.tall=L.leaf=L.buds=0;const w=FN[f]||(Flora.F[f]&&Flora.F[f].n||f).toLowerCase();tw='After all that growing it has become '+(/^[aeiou]/.test(w)?'an ':'a ')+w+'.';ad='Great'})}
 for(let k=0;k<6&&!tw;k++){let q=r.next()*o.reduce((a,b)=>a+b[0],0);for(const[w,f]of o)if((q-=w)<=0){f();break}}
 if(big){const one=tw;if(big>1||r.chance(.5)){const p2={...par,look:{...L,gen:P.gen||1}};const sg=()=>[L.bloom,L.lit,L.hue,L.leaf||0,L.tall||0,L.buds||0,L.form].join(),keep={...L};for(let k=0;k<6;k++){const q=step(s,p2,c,r,0),K=['leaf','tall','buds','bloom','lit','hue'].filter(x=>(L[x]||0)!==(P[x]||0)).length;if(K>1&&L.form===P.form)return{tw:one+' '+q.tw,ad:q.ad};for(const x in L)delete L[x];Object.assign(L,keep)}}return{tw:one,ad}}return{tw,ad}}
// and now and then something you cannot see: the stem a little more hollow, a leaf a little sour, or better used to the ground it stands on
function within(s,par,c,r){if(DR()&&r.chance(.4))try{const d=Drift.child(par,c,r);if(d&&d.dr)s.dr=d.dr}catch(e){}if(par.did)s.did={...par.did};if(r.chance(.45))harden(s,c,.14)}
const GENTLE=/^(wet|warm|light|feed ground|lure|open|close|drop seeds|play a note|repeat a note|bounce)$/;
function small(par,c,r=R){const s=copy(par,r),q=step(s,par,c,r);within(s,par,c,r);
 // what a line has done for long enough becomes a habit, as long as it is a mild one
 if(DR()&&has(Drift,'evolve')){let h=null;try{h=Drift.evolve(par,c,r)}catch(e){}if(h&&GENTLE.test(h.do)&&h.on!=='by fire'&&!dgr(h)&&sane(h)>0){s.hab=[h,...(s.hab||[]).filter(q=>q.on!==h.on||q.do!==h.do)].slice(0,2);s.fate='new';s.grew=1;delete s.unk;delete s.nq;s.rar=1;s.name=plain(r);s.rule=Habit.say(h);s.tw=q.tw;return s}}
 s.base=base(par);s.name=nameSmall(par,[q.ad||'Other']);s.fam=par.fam||par.id;s.fate='small';s.tw=q.tw;return s}
// two that look and do the same are the same kind
const alike=(a,b)=>{const p=a.look,q=b.look,d=(x,y)=>Math.abs((((p[x]===undefined?y:p[x])-(q[x]===undefined?y:q[x]))%360+540)%360-180),n=k=>(p[k]||0)===(q[k]||0),set=s=>(s.genes||[]).map(g=>g.g).sort().join()+'|'+(s.use?s.use.id:'')+'|'+sig(s);return p.form===q.form&&n('tall')&&n('leaf')&&n('buds')&&(p.odd?JSON.stringify(p.odd):'')===(q.odd?JSON.stringify(q.odd):'')&&d('hue',108)<4&&d('bloom',38)<8&&Math.abs((p.lit||.41)-(q.lit||.41))<.016&&Math.abs((p.pale||0)-(q.pale||0))<.1&&set(a)===set(b)};
// the player has seen one of them do something. It is written down once, in its own page
function saw(s,line){s=s&&s.id>0?SP(s.id):null;if(!s||!line)return false;const a=s.saw||(s.saw=[]);if(a.includes(line))return false;a.push(line);if(a.length>5)a.shift();return true}
// Some abilities nobody can explain yet. The page fills in once the player has stood near and seen it happen
function hide(s,r){if(!s.unk&&!danger(s)&&r.chance(.25))s.unk=1;if(s.unk&&s.note){s.nq=s.note;s.note=''}return s}
function reveal(s){if(!s||!s.unk)return false;const K=JSON.stringify(s.hab[0]);for(const q of G.species)if(q.unk&&JSON.stringify(q.hab[0])===K){delete q.unk;if(q.nq){q.note=q.nq;delete q.nq}}say(s.name+'. '+Habit.say(s.hab[0]));UI.sig='';return true}
function watch(){const P=has(HB(),'Run')&&Habit.Run.prototype;if(!P||P.run.mu)return;const f=P.run;P.run=function(a,d,T,k,c,dep,ch,h){const q=f.apply(this,arguments);try{const s=a.s&&a.s.unk&&this.K.fx&&!this.now&&!c.tame&&!(Game.demo||Game.fade>.5)&&SP(a.s.id);if(s&&s.unk&&h===s.hab[0]&&Math.abs(a.x-G.me.x)<9&&Math.abs(a.y-G.me.y)<6)reveal(s)}catch(e){}return q};P.run.mu=1}
const soft=()=>{if(typeof Weather!=='undefined')Weather.soft=!!G.softSky};
// ---------- inventions
const ok=h=>{try{if(has(HB(),'ok')&&!Habit.ok(h))return false;return true}catch(e){return false}},sane=(a,b)=>{try{if(!ok(a)||b&&!ok(b))return-1;if(!has(HB(),'try'))return 1;const t=Habit.try(a,b);return!t?-1:t.bad?/^(nothing|never)$/.test(t.bad)&&R.chance(.08)?.3:-1:1+(t.score||0)}catch(e){return-1}};
const sig=s=>has(HB(),'sig')&&s.hab?s.hab.map(h=>Habit.sig(h)).join('/'):'';
const NA=['Widow','Tinker','Candle','Drover','Thimble','Kettle','Sexton','Lodger','Ferry','Copper','Harrow','Lantern','Chapel','Miller','Saddle','Winter','Button','Parson','Cellar','Ribbon','Tallow','Weaver','Pewter','Orchard'],NB=['wort','bell','cap','foot','reed','comb','lace','bane','thread','sorrel','stool','crook','vetch','fan','ladder','sedge'];
const plain=r=>{for(let k=0;k<60;k++){const n=r.pick(NA)+' '+r.pick(NB);if(!taken(n.replace(/ (.)/,(m,a)=>' '+a.toUpperCase())))return n.replace(/ (.)/,(m,a)=>' '+a.toUpperCase())}return'Nameless '+S().k};
// ---------- danger. None in the first days, then more with every week. The first plant that can hurt comes about day 6 to 10
const dgr=h=>{try{return has(HB(),'danger')?Habit.danger(h)||0:0}catch(e){return 0}},danger=s=>s&&s.hab?s.hab.reduce((a,h)=>Math.max(a,dgr(h)),0):0;
const allowed=()=>{const d=G.day||1;return d<5?0:d<9?1:d<14?2:3},due=()=>has(HB(),'danger')&&G.day>=6&&!G.species.some(danger);
// a garden needs both: something that minds people, and something that minds mud. Whichever is missing comes next
const TOP=/^(people|the cause|whoever is closest)$/,WHEN=/^(passer-by|touched|pushed)$/;
const sharp=h=>dgr(h)&&TOP.test(h.to)&&WHEN.test(h.on),guard=h=>dgr(h)&&h.on==='mud near';
const have=f=>{let n=0;for(const s of G.species||[])if(s.count>0&&s.hab&&s.hab.some(f))n++;return n},stair=(d,...a)=>a.filter(v=>d>=v).length;
function wants(){if(!has(HB(),'danger')||!allowed())return null;const d=G.day;return (have(h=>sharp(h)&&h.on==='passer-by')<stair(d,8,16)||have(sharp)<stair(d,8,14,22))?sharp:have(guard)<stair(d,9,15,23)?guard:null}
const mood=(c,wild,r)=>{const A=allowed();return{...c,danger:wild?A:Math.min(2,A),bold:A&&(due()||r.chance(wild?.75:.4))?1:0}};
// one idea, tried out in the little test garden. That costs a few frames, so ideas are gathered while the seed is still in the ground
function think(par,c,wild,r){const H=HB();let a,b;try{a=H.random(r,wild?{...c,chain:1,wild:1}:c,par);if(a&&c.want){const q=c.want==='mud'?{...a,on:'mud near',to:'mud creatures'}:{...a,on:'passer-by',to:'people'};if(ok(q)&&dgr(q))a=q}else if(a&&c.wx&&WX[c.wx]&&r.chance(.5)){const q={...a,on:r.pick(WX[c.wx])};if(ok(q))a=q}b=wild?H.random(r,{...c,wild:1},par):null}catch(e){return null}return a?[a,b]:null}
function judge(c,a,b,late){const v=sane(a,b);if(v<=0||due()&&!late&&!dgr(a)&&!(b&&dgr(b)))return null;return[(c.wx&&(WX[c.wx]||[]).includes(a.on)?1.5:0)+v,b?[a,b]:[a]]}
const idea=(par,c,wild,r,late)=>{const t=think(par,c,wild,r);return t&&judge(c,t[0],t[1],late)};
const stock=new WeakMap();let wt=0,job=null;
function ahead(s,l,i){if(typeof Use!=='undefined')Use.ahead(s,l,i,l.plots.get(i));const c=cx(l,i);try{Muse.ahead(s,c)}catch(e){console.warn(e)}}
// nothing is invented ahead any more: a child is only ever a step away from its parent
function warm(l,dt){return;if(typeof Muse!=='undefined'&&has(Muse,'can')&&Muse.can()&&has(Muse,'invent'))return;if(job){let done=1;try{done=Habit.slice(job.t[0],job.t[1])}catch(e){}if(!done&&job.n++<90)return;const j=job;job=null;const q=done&&judge(j.c,j.t[0],j.t[1]);if(q)j.w[j.k].push(q);return}
 if((wt-=dt)>0||!has(HB(),'random')||!has(HB(),'slice')&&wt>-4&&Math.hypot(G.me.vx||0,G.me.vy||0)>.3)return;wt=has(HB(),'slice')?.5:1.6;for(const p of l.plots.values()){if(p.kind!=='seed'||p.mut||p.ready)continue;let w=stock.get(p);if(!w)stock.set(p,w={n:0,new:[],wild:[]});if(w.n>4)continue;const k=w.n++%5>2?'wild':'new',s=SP(p.sp);if(!s)continue;const W=k==='wild',c=mood(cx(l,p.i),W,R),t=think(s,c,W,R);if(!t)return;if(has(HB(),'slice')){job={w,k,c,t,n:0};return}const q=judge(c,t[0],t[1]);if(q)w[k].push(q);return}}
function invent(par,c0,kind,r=R,ready,now=1){const H=HB();if(!H)return null;const wild=kind==='wild',c=mood(c0,wild,r),old=new Set((G.species||[]).map(sig).filter(Boolean));let d=null;
 const wt_=wants();if(wt_)c.want=wt_===guard?'mud':'people';if(wt_)c.bold=1;
 if(typeof Muse!=='undefined'&&has(Muse,'invent'))try{d=Muse.invent(par,c,kind,now?1:0)}catch(e){console.warn(e)}if(d&&d.hold&&!now)return d;
 let hs=d&&(Array.isArray(d.hab)?d.hab:d.hab?[d.hab]:d.h?[d.h]:null);if(hs&&(!hs.length||sane(hs[0],hs[1])<0||hs.some(h=>dgr(h)>Math.max(1,c.danger))||due()&&!hs.some(dgr)||wt_&&!hs.some(wt_)))hs=null;
 if(!hs&&has(H,'random')){d=null;const fit=q=>q[1].every(h=>dgr(h)<=c.danger)&&(!due()||q[1].some(dgr)),list=(!c.want&&ready&&ready[kind]||[]).filter(fit);for(let t=0;t<6&&!list.length;t++){const q=idea(par,c,wild,r,t>3);if(q)list.push(q)}for(const q of list)if(H.sig&&old.has(H.sig(q[1][0])))q[0]--;list.sort((a,b)=>b[0]-a[0]);if(list.length){hs=list[0][1];if(typeof Muse!=='undefined'&&has(Muse,'words'))try{d={...Muse.words(hs[0])}}catch(e){}}}
 if(!hs)return null;const s=copy(par,r),L=s.look,keep=s.hab||[];
 // what the parent could do comes along. Three habits are as many as one plant can keep
 const same=keep.findIndex(h=>h.on===hs[0].on&&h.do===hs[0].do&&h.to===hs[0].to);if(same>=0){keep[same]={...hs[0],amt:Math.min(3,Math.max(keep[same].amt||1,hs[0].amt||1)+1)};hs=hs.slice(1)}
 s.hab=[...hs,...keep].slice(0,3);
 const B=OD();if(B&&(wild||s.body||r.chance(.45))){let b=d&&d.body&&typeof d.body==='object'?d.body:null;if(!b&&!wild&&s.body&&has(B,'near'))b=B.near(s.body,r);if(!b&&has(B,'random'))b=B.random(r,s.hab);if(b){s.body=b;L.odd=b}}
 if(!s.body||wild){const f=Flora.pick('sweet',c,par.look,r,d&&d.form);if(f)L.form=f}
 L.bloom=d&&d.bloom!==undefined?d.bloom:(L.bloom+r.range(60,200))%360;L.petal=r.int(3);L.flowers=1;L.hue=clamp(L.hue+r.range(-34,40),58,200);L.sat=clamp((L.sat||.42)+r.range(-.04,.1),.3,.6);L.lit=clamp((L.lit||.41)+r.range(-.04,.05),.34,.5);
 const dg=danger(s);if(dg){s.tr=s.tr||{};s.tr.spread=dg>1?-.8:-.5}harden(s,c,.6);s.name=d&&d.name&&!taken(d.name)?d.name:plain(r);s.note=d&&(d.note||d.words)||'';s.rule=has(H,'say')?H.say(s.hab[0]):'';s.fate=kind;s.rar=wild?3:Math.max(1,Math.min(2,(s.hab[0].then||s.hab.length>1?1:0)+((s.hab[0].amt||1)>1?1:0)+1));if(d&&d.ai)s.ai=1;try{if(!dgr(s.hab[0])&&has(H,'try')&&/^(nothing|never)$/.test(H.try(hs[0],hs[1]).bad||''))s.unk=1}catch(e){}drift(s,par,c,r);delete s.fam;delete s.base;return hide(s,r)}
// a plain ability, answering the ground. Only a line that has already changed a few times finds one, and at most two on one plant
const READY=3;
function gene(par,c,kind,r=R){let d=null;for(let k=0;k<8&&!d;k++){const q=Muse.take(par,c);if(q&&CALM.includes(q.g))d=q}if(!d){d=rollGene(par,c);Muse.book(d)}d.when='always';const s=makeSpecies(par,d);s.k=++S().k+'k';s.look=copy(par,r).look;const q=step(s,par,c,r);if(par.body&&typeof par.body==='object'){s.body=par.body;s.look.odd=par.body}harden(s,c,.35);if(par.dr)s.dr={...par.dr};within(s,par,c,r);s.fate='new';s.g=d.g;s.tw=q.tw;return s}
function child(...a){const[par,c,kind]=a,r=R,old=(par.look.gen||0)>=READY;let s=null;if(kind!=='small'&&old){if(typeof Use!=='undefined')s=Use.child(par,c,kind,{copy,harden,plain,within,step});if(!s&&(par.genes||[]).length<2&&r.chance(.3))s=gene(par,c,kind,r)}
 // most of the time even a big night is only a step or two
 if(!s){if(kind==='small')s=small(par,c,r);else{s=copy(par,r);const q=step(s,par,c,r,kind==='wild'?2:1);within(s,par,c,r);s.name=plain(r);s.fate='new';s.rar=par.rar||0;s.tw=q.tw}}
 return typeof Use!=='undefined'?Use.keep(s,par):s}
// ---------- keeping the list short. A quiet strain goes back into its family, and its number is used again
const swap=(a,b)=>v=>v===a?b:v;
function census(){const n=new Uint32Array(G.species.length+2);for(const l of G.lands)for(let i=0;i<l.N;i++)if(l.live[i])n[l.live[i]]++;return n}
function move(a,b){const f=swap(a,b);for(const l of G.lands){for(let i=0;i<l.N;i++)if(l.live[i]===a)l.live[i]=b;for(const p of l.plots.values()){p.sp=f(p.sp);if(p.mut&&p.mut.s){p.mut.s.parent=f(p.mut.s.parent);if(p.mut.s.fam)p.mut.s.fam=f(p.mut.s.fam)}}for(const q of l.lie||[])q[0]=f(q[0]);for(const p of l.parts.values()){if(p.buf&&p.buf[a]){p.buf[b]=(p.buf[b]||0)+p.buf[a];delete p.buf[a]}for(const t of p.items||[])t.id=f(t.id)}for(const h of l.helpers||[])if(h.hold)h.hold=f(h.hold);if(l.flora&&l.flora.f)for(const g of l.flora.f.g||[])g.sp=f(g.sp);for(const d of duds(l))d.sp=f(d.sp)}
 const v=G.inv.seeds;if(v[a]){v[b]=(v[b]||0)+v[a];delete v[a]}G.inv.trims=G.inv.trims.map(f);if(G.seedSel===a)G.seedSel=b;for(const d of Drops.list)if(d.k==='seed'||d.k==='trim')d.id=f(d.id);for(const s of G.species){s.parent=f(s.parent);if(s.fam===a){if(b===s.id)delete s.fam;else s.fam=b}}
 delete (S().sh||{})[a];for(const k of['sd'+a,'sg'+a+'_1','sg'+a+'_2'])delete Atlas.all[k];if(typeof UI!=='undefined')UI.sig=''}
function put(s,at){s.day=G.day;for(const k in s.look)if(typeof s.look[k]==='number')s.look[k]=+s.look[k].toFixed(3);if(at){const o=SP(at),to=o.fam&&o.fam!==at&&SP(o.fam)?o.fam:SP(o.parent)&&o.parent!==at?o.parent:1;move(at,to);if(s.parent===at)s.parent=to;if(s.fam===at)s.fam=to;s.id=at;G.species[at-1]=s;S().gone++}else addSpecies(s);if(s.fate==='small'&&!s.fam)s.fam=s.parent;s.nk=2;return s}
const kids=f=>G.species.filter(s=>s.fam===f&&s.id!==f);
function quiet(list,n){let b=null,bv=1e9;for(const s of list){if(s.id===1||G.day-(s.day||0)<4&&list.length>8)continue;const v=n[s.id]+(s.rar||0)*40+(s.hab&&s.hab.length?70:0)+(s.fam?0:40)+(s.id===G.seedSel?60:0)+(s.look.eat?60:0);if(v<bv){bv=v;b=s}}return b?[b,bv]:null}
// give a finished child its place among the kinds. May answer with one that already exists
function enlist(s,wild){if(s.id>0)return s;const par=SP(s.parent)||SP(1),same=G.species.find(q=>q.id!==par.id&&alike(q,s));if(same)return same;if(alike(par,s))return null;if(s.fate==='small'){const f=kids(s.fam);if(f.length>=STRAINS){const n=census(),q=quiet(f.filter(k=>k.id!==par.id&&G.day-k.day>2),n);if(q&&n[q[0].id]<(wild?160:40))return put(s,q[0].id);return null}}
 else{const g=sig(s),tw=g&&s.grew&&G.species.find(q=>q.parent===s.parent&&sig(q)===g&&q.fate!=='small');if(tw)return tw}
 if(G.species.length>=CAP){const q=quiet(G.species,census());if(q)return put(s,q[0].id)}return put(s)}
// a small change that the family already has: it comes up as one of them
const cousin=(l,i,par)=>{const f=par.fam||par.id,o=[SP(f),...kids(f)].filter(s=>s&&s.id!==par.id&&l.miss(i,s)<=l.miss(i,par)+.02);return o.length?R.pick(o):par};
// a changed child bears its first seed about a day sooner, so a line you care for moves on faster than a wild one
const early=(l,i)=>{try{if(Seeds.of&&Seeds.bears(l,i)){const sd=Seeds.of(l);sd[i]=sd[i]&~7|2}}catch(e){}};
// ---------- the second morning
function turn(l,p,T,now){if(typeof Use!=='undefined')Use.spot_=[l,p];const s=SP(p.sp),c=cx(l,p.i),k=p.hk||OUT[roll(l,p,s)],first=!S().shown&&!now;if(T&&!(k==='small'&&first))p.hk||(T[k]=(T[k]||0)+1);const x=p.i%l.W+.5,y=(p.i/l.W|0)+.9;
 if(k==='fail'){const id=fail(l,p);if(id&&T)T.new_=id;return}
 if(k==='same'||k==='small'&&!first&&!now){let q=s;if(k==='small'){const n=small(s,c);q=enlist(n)||cousin(l,p.i,s);if(q===n)q.nk=1}l.plots.delete(p.i);Plant.settle(p,q);if(k==='small'&&q!==s)early(l,p.i);if(k==='small'&&q!==s)(l.fresh_=l.fresh_||[]).push([p.i,G.day]);return}
 S().shown=1;const q=child(s,c,k,stock.get(p),now||p.held||k==='small'?1:0);
 // the idea is not ready. It stays closed for one more night, never a second one
 if(q.hold){p.hk=k;p.held=(p.held||0)+1;p.need=p.days+1;return}p.mut={kind:k,rar:k==='small'?0:q.rar,s:q};p.need=p.days+(k==='wild'&&!now&&!p.held?1:0);if(p.days>=p.need)rise(l,p)}
function day(l,p,T){if(p.mut){if(p.days>=p.need||p.ready)rise(l,p);return}if(p.days>=(l.v3?p.need:Math.min(2,p.need)))turn(l,p,T)}
const N1=['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten'],num=n=>N1[n]||''+n;
function tell(T){const a=[];if(T.small)a.push(num(T.small)+(T.small>1?' came up a little different':' came up a little different'));if(T.fail)a.push((a.length?num(T.fail).toLowerCase():num(T.fail))+' failed');return a.length?a.join(', ')+'.':undefined}
// ---------- a changed child simply comes up as what it is, and grows on from there. Nothing to open, and touching it changes nothing about its looks
function rise(l,p){if(!p.mut){p.sure=1;turn(l,p,null,1);if(!p.mut||l.plots.get(p.i)!==p)return}if(!p.mut.s){p.mut.s=makeSpecies(SP(p.sp),p.mut);p.mut.kind='new';p.mut.s.g=p.mut.g}
 const s=p.mut.s,x=p.i%l.W+.5,y=(p.i/l.W|0)+.9;l.plots.delete(p.i);const q=enlist(s)||SP(s.parent);if(q===s)q.nk=1;const here=G.land;try{G.land=l;Plant.settle(p,q)}finally{G.land=here}if(s.g)know(s.g);G.stat.mut=(G.stat.mut||0)+1;(l.fresh_=l.fresh_||[]).push([p.i,G.day]);if(s.body&&l===here&&has(OD(),'act'))Odd.act(l,p.i,'open')}
let show=null;
// what it does stays its own secret until you go up to a grown one and touch it. How it looks is never hidden
function unveil(l,i,q){const x=i%l.W+.5,y=(i/l.W|0)+.9;Juice.sparks(x,y-.7,q.fate==='wild'?30:14,seedRamp(q)[3]);Juice.leaves(x,y-.6,8,seedRamp(q));Juice.sound('reveal',q.fate==='wild'?2:0);UI.card({kind:'species',s:q})}
// ---------- drawing
function draw(l,e){if(l.deep)return;for(const d of duds(l)){const x=d.i%l.W,y=d.i/l.W|0;if(x<e.x0||x>e.x1||y<e.y0||y>e.y1)continue;const left=DUDDAYS-(G.day-d.day),sp=dudArt(d,d.i%3);if(!sp)continue;GL.sprite(sp,(x+.5)*TS,(y+.88)*TS,{sink:left<2?2:1,flip:hash2(x,y)>.5,sy:left<2?.86:1,mul:left<2?[.82,.76,.72]:null});if((DUDS()[d.id]||{}).gives==='light'){const n=e.night||0;GL.light((x+.5)*TS,(y+.4)*TS,58,[1,.86,.5],.15+.85*n,0,12)}}
 const f=l.fresh_;if(f&&f.length){l.fresh_=f.filter(q=>q[1]===G.day&&l.live[q[0]]);for(const[i]of l.fresh_){const x=i%l.W,y=i/l.W|0;if(x<e.x0||x>e.x1||y<e.y0||y>e.y1||!SP(l.live[i]))continue;if(rnd()<.05)Juice.bit({x:x+.5+(rnd()-.5)*.9,y:y+.9,z:.3+rnd()*.8,vx:0,vy:0,vz:.4,g:0,c:seedRamp(SP(l.live[i]))[4],w:1,l:.9,e:1})}}}
// ---------- what your hand sees. A strip of colour: how the next seed here is likely to turn out
const COLS=['#8fae62','#cfe08a','#8b6a55','#ffc94a','#e28bff'];
const bar=o=>'<span class=mubar>'+o.map((v,k)=>`<i style="width:${v.toFixed(1)}%;background:${COLS[k]}"></i>`).join('')+'</span><span class=mukey><span>alike</span><span>fails</span><span>new</span></span>';
function hover(){const o=Game.over;if(!o||UI.talking||Game.paused||UI.open||G.time-Game.ht<.3||performance.now()-mouse.moved>6000)return;const l=L();if(l.deep||Game.thing(o))return;const i=o.i,p=l.plots.get(i);
 if(p||l.parts.get(i))return;
 const d=dudAt(l,i);if(d){const D=DUDS()[d.id]||{n:'It failed',line:''};UI.near(D.n,esc(D.line||'')+'<br>'+(GIVES[D.gives]||'')+' The next seed here does better.');return}
 const s=l.live[i]&&SP(l.live[i]);if(s){if(!s.nk&&Plant.grown(i)&&!Seeds.ripe(l,i)&&(s.hab&&s.hab.length||s.tw))UI.near(s.name,(danger(s)?'<b style="color:#ff9a78">Dangerous.</b> ':'')+esc(s.hab&&s.hab.length?habText(s)[0]||'':s.tw));return}
 if((G.tool==='seed'||G.tool==='charm')&&!$('#hint').className&&S().first&&curSeed()&&Plant.canPlot(i)&&Game.reach(o.x+.5,o.y+.7,9)){const q=SP(curSeed());UI.near(Pouch.from(q)+' seeds',bar(odds(l,i,q)))}}
// Old woods hide what grows under them. A plant that can hurt keeps its place in the open air between the trunks, so it is always seen before it acts
const bold=new WeakMap(),isBold=s=>{const h=s&&s.hab;if(!h||!h.length)return false;let v=bold.get(h);if(v===undefined)bold.set(h,v=danger(s)>0);return v};
function stand(){if(typeof Forest==='undefined'||!Forest.shown||Forest.shown.mu)return;const f=Forest.shown;Forest.shown=function(l,i,s){const q=f.call(this,l,i,s);if(q!==-1||!isBold(s)||l.solid[i]||l.water[i])return q;return l.age[i]<4?0:l.age[i]<10?1:2};Forest.shown.mu=1}
function init(){for(const l of G.lands||[])if(l.plots)for(const p of[...l.plots.values()])if(p.kind==='seed'&&p.ready)rise(l,p); // buds from before, still closed
 stand();watch();soft();S();if(!document.getElementById('mucss')){const e=el('style');e.id='mucss';e.textContent='#bar .slot canvas{max-width:44px;max-height:44px;object-fit:contain}.mubar{display:flex;width:190px;height:9px;margin:5px auto 2px;box-shadow:0 0 0 2px #2a163899}.mubar i{display:block;height:100%}.mukey{display:flex;justify-content:space-between;width:190px;margin:0 auto;font-size:.82em;opacity:.85}.mutree{padding:4px}.mufam{display:flex;align-items:center;flex-wrap:wrap;gap:6px;position:relative;margin-bottom:7px}.mufam::before{content:"";position:absolute;left:-13px;top:-12px;width:10px;height:44px;border:solid #8a6a5088;border-width:0 0 2px 2px}.mufam.root::before{display:none}.mutree .cell{cursor:pointer;overflow:hidden;place-items:end center}.mutree .cell.big{width:76px;min-height:76px;padding-bottom:9px}.mutree .cell.sm{width:46px;min-height:46px;padding-bottom:6px}.mutree .cell.off{opacity:.55}.mutabs{display:flex;gap:8px;margin-bottom:8px;flex-wrap:wrap;align-items:center}.mudud{display:flex;flex-wrap:wrap;gap:9px}.mudud .cell{width:76px;min-height:76px;overflow:hidden}.mudud .cell canvas,.mutree .cell canvas{max-width:92%;max-height:64px;object-fit:contain}.mutree .cell.sm canvas{max-height:34px}.mutree .cell.sel,.mudud .cell.sel{background-color:#fff3d0;outline:3px solid #b8402f;outline-offset:-1px}';document.head.append(e)}
 for(const s of G.species){if(typeof s.body==='string'){s.note=s.body;delete s.body}if(s.body)s.look.odd=s.body;delete s.gene;if(s.fam&&!SP(s.fam))delete s.fam}if(G.species.length>1||G.stat.mut)S().first=S().shown=1;
 if(!Game.muH){Game.muH=1;const h=Game.hover;Game.hover=function(){const r=h.call(this);hover();return r};const ck=Game.click;Game.click=function(f){if(/^hp\d/.test(G.tool)){if(this.over&&!UI.open)fire(this.over,f);return}return ck.call(this,f)};
  if(typeof Family!=='undefined'&&Family.talk){const tk=Family.talk;Family.talk=function(p){const T=tk.call(this,p),q=sore(p);if(q&&T)T.doing=DRY[q.k%DRY.length].replace('{p}',q.n);return T};const go=Family.goal;if(go)Family.goal=function(p,l,sl,n){const q=sore(p);if(!q)return go.call(this,p,l,sl,n);let g=go.call(this,p,l,q.d===G.day?'night':sl,n);for(let k=1;k<5&&g&&!g.in&&q.sp;k++){let hit=0;for(let b=-3;b<4&&!hit;b++)for(let a=-3;a<4;a++){const X=(g.x|0)+a,Y=(g.y|0)+b;if(l.in(X,Y)&&l.live&&l.live[l.I(X,Y)]===q.sp){hit=1;break}}if(!hit)break;g=go.call(this,p,l,sl,n+k)}return g}}if(typeof Ships!=='undefined'){const mk0=Ships.make;Ships.make=function(){for(let t=0;t<9;t++){const o=mk0.call(this);if(!o||o.k!=='kinds'||o.n<=CAP-4)return o}return mk0.call(this)}}}}
// ---------- plants that hurt. Habit decides what they do, this decides how much of it lands
const dayhits=()=>G.day<16?2:3;
function hurtYou(d,x,y,s){const m=S(),me=G.me;if(Game.busy||Game.paused||UI.open||G.time-(me.hurt===undefined?-9:me.hurt)<2.5)return false;const h=m.hd&&m.hd[0]===G.day?m.hd:(m.hd=[G.day,0]),soft=G.hp<=1||h[1]>=dayhits()||s&&s.day===G.day;
 if(soft){me.hurt=G.time;const a=Math.atan2(me.y-y,me.x-x);me.vx=Math.cos(a)*7;me.vy=Math.sin(a)*7;Juice.shake(1.6);Juice.sound('squish');return false}h[1]++;Foes.ouch(1,x,y);return true}
const canHurt=p=>!G.folkSafe&&!!p&&!(S().fd&&S().fd[0]===G.day&&S().fd[1]>2)&&typeof Family!=='undefined'&&Family.age(p)>=20&&!(p.sore&&G.day-p.sore.d<1)&&p.id!==G.self;
const DOWN=['{n} sits down rather suddenly','{n} has been hit. {n} is looking for who did it','{n} goes home to lie down'],DRY=['I met your {p}. We did not get on.','I have a bruise the shape of a pea pod. I measured it.','Your {p} and I have agreed to use different paths.','It was a good shot. I would rather it had been at somebody else.','I am sitting down today. The {p} knows why.','I had walked past it for nine days. On the tenth it had an opinion.'];
function hurtFolk(p,s,x,y){if(!canHurt(p))return false;const fd=S().fd&&S().fd[0]===G.day?S().fd:(S().fd=[G.day,0]);fd[1]++;p.sore={d:G.day,sp:s&&s.id||0,n:s&&s.name||'plant',k:R.int(DRY.length)};const a=Family.act&&Family.act.get(p.id);if(a){a.wait=3.2;a.go=null;a.tx=a.x;a.ty=a.y;Juice.dust(a.x,a.y,12,'#b89878');Juice.sparks(a.x,a.y-1,5,'#ffe9b0')}Juice.sound('hit',0);say(R.pick(DOWN).replace(/\{n\}/g,p.name));return true}
const sore=p=>p&&p.sore&&G.day-p.sore.d<=1?p.sore:null;
let gc=null;const guns=l=>{if(gc&&gc.l===l&&gc.d===G.day&&G.time-gc.t<20&&gc.t<=G.time)return gc.n;const D=G.species.map(danger);let n=0;if(D.some(Boolean)&&l.live)for(let i=0;i<l.N;i++)if(l.live[i]&&D[l.live[i]-1])n++;gc={l,d:G.day,t:G.time,n};return n};
// they do not take the garden over: past a few dozen, the young ones nobody planted come up as their tamer kin
function thin(l){const D=G.species.map(danger),o=[];if(!D.some(Boolean))return;for(let i=0;i<l.N;i++){const id=l.live[i];if(id&&D[id-1])o.push(i)}const D0=l.pod||l.home,by={};for(const i of o)by[l.live[i]]=(by[l.live[i]]||0)+1;let n=o.length-Math.min(80,24+(l.pop||0)/90|0);const calm=id=>{let q=SP(id),k=0;while(q&&danger(q)&&k++<40)q=SP(q.parent);return q?q.id:1};for(const i of o)if(i!==l.homeI&&Math.hypot(i%l.W+.5-D0[0],(i/l.W|0)+.5-D0[1])<3.5){by[l.live[i]]--;l.live[i]=calm(l.live[i]);n--}
 const near_=o.filter(i=>{const q=l.live[i]&&SP(l.live[i]);return q&&q.hab&&q.hab.some(h=>sharp(h)&&h.on==='passer-by')}).sort((a,b)=>l.age[a]-l.age[b]);for(const i of near_.slice(0,Math.max(0,near_.length-Math.min(26,8+(l.pop||0)/200|0)))){if(l.root[i]>200||i===l.homeI)continue;l.live[i]=calm(l.live[i]);n--}
 for(const i of o.sort((a,b)=>l.age[a]-l.age[b])){if(n<1)break;const id=l.live[i];if(l.root[i]>120||i===l.homeI||!D[id-1]||by[id]<4)continue;by[id]--;l.live[i]=calm(id);n--}l.count()}
// ---------- a cutting that can be used in the hand. Shots grow back in water, good soil or light, whichever it wants
const handOf=s=>{if(!s||!s.hab||!has(HB(),'hand'))return null;for(const h of s.hab){const H=Habit.hand(h);if(H)return{h,...H}}return null};
const shots=(id,H)=>{const a=S().sh||(S().sh={});if(a[id]===undefined)a[id]=H.max;return Math.floor(a[id])};
const GROW={water:'It fills again near water',soil:'It fills again on dark soil',light:'It fills again in daylight'};
function tools(){const o=[];if(!G.inv||!G.inv.trims.length)return o;for(const id of new Set([...G.inv.trims].reverse())){const s=SP(id),H=handOf(s);if(!H)continue;const n=shots(id,H);o.push({k:'hp'+id,ic:plantSprite(s,2,1),t:s.name+(n?'':'. '+(GROW[H.grow]||'')),n,low:n<1});if(o.length>1)break}return o}
function fire(o,first){const id=+G.tool.slice(2),s=SP(id),H=handOf(s),m=G.me;if(!H||!o)return;if(first){const T=Game.thing(o);if(T&&Game.reach(T.x,T.y,2.6)){Game.act(o);return}}if(!first||m.sw>0)return;if(shots(id,H)<1){Juice.sound('no');say(GROW[H.grow]||'Empty');return}Game.face(o.wx,o.wy);if(Habit.use(s,H.h,o.wx,o.wy)!==false){S().sh[id]--;m.sw=.24;m.swT=G.time;UI.sig=''}}
function regrow(dt){const a=S().sh;if(!a)return;const l=L(),m=G.me;for(const id of Object.keys(a)){if(!G.inv.trims.includes(+id)){delete a[id];continue}const H=handOf(SP(+id));if(!H||a[id]>=H.max)continue;const i=l.I(m.x,m.y);let g=0;if(H.grow==='water')g=l.rain||l.wet&&l.wet[i]>.5?1:0;else if(H.grow==='soil')g=!l.deep&&l.soil[i]>=.75?1:0;else g=!l.deep&&G.hour>7&&G.hour<19?.6:0;a[id]=Math.min(H.max,a[id]+dt*(g?g/6:1/45))}}
// ---------- what the garden does by itself. Now and then a patch of seedlings nobody planted comes up a little changed.
// Lines that have already changed are more restless, and where a change suits the ground the patch is larger
function stray(l){const D=DR();if(!D||l.deep||G.day<4||!l.live)return 0;const n=G.day<15?G.day%2:Math.min(3,1+(l.pop||0)/1200|0),Y=[];for(let i=0;i<l.N;i++){const id=l.live[i];if(id&&l.age[i]>0&&l.age[i]<9&&i!==l.homeI&&!l.can[i]&&!(l.root[i]>120)&&!l.plots.has(i))Y.push(i)}if(!Y.length)return 0;let made=0;
 for(let k=0;k<n;k++){let b=-1,bv=-1;for(let t=0;t<14;t++){const i=Y[(rnd()*Y.length)|0],s=SP(l.live[i]);if(!s)continue;const v=(1+Math.min(8,s.look.gen||0))*(s.dr?1.5:1)*(1.2-Math.min(1,l.miss(i,s)))*rnd();if(v>bv){bv=v;b=i}}if(b<0)continue;
  const par=SP(l.live[b]);let c;try{c=small(par,cx(l,b))}catch(e){console.warn(e);continue}const m0=l.miss(b,par),q=enlist(c,1);if(!q||q===par||!(q.id>0))continue;const m1=l.miss(b,q),size=Math.round(4+rnd()*5+(m1<m0-.01?6:m1>m0+.01?-3:0)),x=b%l.W,y=b/l.W|0;let left=size;l.live[b]=q.id;l.age[b]=Math.max(l.age[b],9);
  for(let d=1;d<5&&left>0;d++)for(let v=-d;v<=d&&left>0;v++)for(let u=-d;u<=d&&left>0;u++){if(Math.max(Math.abs(u),Math.abs(v))!==d||!l.in(x+u,y+v))continue;const j=l.I(x+u,y+v);if(l.live[j]===par.id&&j!==l.homeI&&!(l.root[j]>120)&&l.age[j]<40){l.live[j]=q.id;left--}}
  (l.fresh_=l.fresh_||[]).push([b,G.day]);made++}
 S().stray=(S().stray||0)+made;if(made)l.count();return made}
// A changed line that suits the ground at least as well as the plant it came from takes the edge of its patch a little further every night; one that suits it less gives ground
function creep(l){if(!DR()||l.deep||!l.live)return 0;let n=0;const ch=[],{W,N}=l,par=s=>s&&s.parent>0?SP(s.parent):null;for(let i=0;i<N;i++){const a=l.live[i];if(!a||i===l.homeI||l.can[i]||l.root[i]>120||l.age[i]<6)continue;const j=i+[1,-1,W,-W][(rnd()*4)|0];if(j<0||j>=N)continue;const b=l.live[j];if(!b||b===a||l.age[j]<9)continue;const A=SP(a),B=SP(b);if(!A||!B||!B.dr)continue;let up=0,q=B;for(let k=0;k<6&&(q=par(q));k++)if(q===A){up=1;break}if(!up||danger(B)>danger(A))continue;const d=l.miss(i,A)-l.miss(i,B);if(rnd()<(d>.01?.6:d>-.01?.35:.04))ch.push(i,b)}
 for(let k=0;k<ch.length;k+=2){l.live[ch[k]]=ch[k+1];n++}if(n)l.count();return n}
function morning(l){for(const _ of morningG(l));}
function*morningG(l){stray(l);yield;creep(l);yield;for(const id in S().sh||{}){const H=handOf(SP(+id));if(H)S().sh[id]=H.max}thin(l);yield;const a=duds(l);if(!a.length)return;l.ex.duds=a.filter(d=>{if(l.live[d.i]||l.plots.has(d.i)||l.busy[d.i])return false;if(G.day-d.day<DUDDAYS){give_(l,d);return true}Soil.feed(l,d.i%l.W+.5,(d.i/l.W|0)+.5,1.3,.12);return false})}
return{unveil,stray,creep,reveal,soft,ahead,saw,wants,sharp,guard,warm,cx,danger,dgr,guns,hurtYou,hurtFolk,canHurt,sore,tools,handOf,taught,init,morning,morningG,draw,odds,day,turn,tell,open:rise,child,small,invent,gene,enlist,fail,dudAt,duds,DUDS,GIVES,ground,kids,S,dudArt,
 clear(l,i){if(l.ex&&l.ex.duds)l.ex.duds=l.ex.duds.filter(d=>d.i!==i)},
 tick(l,dt){regrow(dt||0);if(!l.deep&&l.plots)warm(l,dt||0);if(show&&G.time>show.t){const q=show;show=null;if(l===q.l&&l.live[q.i]===q.s.id)try{Habit.show(q.l,q.i,q.s)}catch(e){}}}}})();
