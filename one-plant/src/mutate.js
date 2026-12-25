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
const GIVES={soil:'It is turning into good soil.',water:'It keeps the ground damp.',light:'It gives a little light at night.',shelter:'Whatever grows beside it is safer.',clue:'You can see what it was missing.',seed:'It left some seeds behind.'};
const dudArt=(d,v)=>{if(OD()&&has(Odd,'dud'))return Odd.dud(d.id,Odd.DUDS&&Odd.DUDS[d.id]&&Odd.DUDS[d.id].gives==='light'&&d.day?G.day-d.day>1?3:v:v,(SP(d.sp)||G.species[0]).look);return Atlas.get('mudud_'+d.id,()=>mk(24,20,p=>{const m=['#33232e','#584049','#836660','#ab8b78','#d2b498'],k=Object.keys(PLAIN).indexOf(d.id);if(k===0){p.stroke(p.curve(4,18,-.5,16,.7),1.1,.6,m,{});for(const x of[8,12,17])p.stroke(p.curve(x,15,.4,5,.4),1.6,0,m,{leaf:1,z:3})}else if(k===1){p.stroke([[12,19],[11,12]],1,.8,m,{});for(const a of[-2.5,-1.9,-1.2,-.6])p.stroke(p.curve(11,12,a,8,.6),1.7,.2,m,{leaf:1,z:4})}else if(k===2){p.stroke([[12,19],[12,12]],1,1,m,{});p.ball(12,10,7,3.6,m,{z:3});p.ball(12,9,5,2,M.ice||m,{z:8})}else if(k===3){for(const[x,h]of[[8,8],[12,12],[16,7]]){p.stroke([[x,19],[x+1,19-h]],.8,.5,m,{});p.px(x+1,18-h,'#fff3b8',0,{e:1,z:9})}}else if(k===4){p.stroke([[12,19],[7,13],[13,8],[17,12],[10,15],[8,8]],1.1,.8,m,{z:4})}else{p.stroke([[12,19],[12,11]],1,.8,m,{});for(const a of[-2.9,-2.2,-.9,-.2])p.stroke(p.curve(12,10,a,7,-.5),1.8,.3,m,{leaf:1,z:4})}}))};
function fail(l,p,quiet){const m=S(),D=DUDS(),ks=Object.keys(D),c=cx(l,p.i),want=c.wet>.3?'water':c.dark>.35?'light':c.poor?'soil':'';
 // the ground has a say in how it goes wrong, and one you have not seen yet comes sooner
 const w=ks.map(k=>(m.duds[k]?1:2.2)*(D[k].gives===want?1.8:1));let q=rnd()*w.reduce((a,b)=>a+b,0),id=ks[0];for(let k=0;k<ks.length;k++)if((q-=w[k])<=0){id=ks[k];break}
 const a=l.ex=l.ex||{},o=a.duds=duds(l).filter(d=>d.i!==p.i);o.push({i:p.i,id,day:G.day,sp:p.sp});if(o.length>40)o.shift();const fresh=!m.duds[id];m.duds[id]=(m.duds[id]||0)+1;l.plots.delete(p.i);
 const x=p.i%l.W+.5,y=(p.i/l.W|0)+.9,g=D[id].gives;Soil.feed(l,x,y-.4,g==='soil'?2:1.2,g==='soil'?.24:.1);if(g==='seed'&&!quiet)for(let k=0;k<3;k++)Drops.add('seed',x,y-.3,{id:p.sp});give_(l,o[o.length-1]);return fresh?id:0}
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
function small(par,c,r=R){
 if(DR()&&has(Drift,'evolve')){let h=null;try{h=Drift.evolve(par,c,r)}catch(e){}if(h&&dgr(h)<=allowed()&&sane(h)>0){const s=copy(par,r);if(par.did)s.did={...par.did};s.hab=[h,...(s.hab||[]).filter(q=>q.on!==h.on||q.do!==h.do)].slice(0,3);drift(s,par,c,r);s.fate='new';s.grew=1;delete s.unk;delete s.nq;s.rar=1;s.name=plain(r);s.rule=has(HB(),'say')?Habit.say(h):'';harden(s,c,.2);return s}}
 if(DR()&&!(par.hab&&par.hab.length&&r.chance(.2))){const s=copy(par,r),d=drift(s,par,c,r);if(d){if(par.did)s.did={...par.did};if(r.chance(.5))harden(s,c,.14);s.base=base(par);s.name=nameSmall(par,[d.adj||'Other']);s.fam=par.fam||par.id;s.fate='small';s.tw=d.say||'';return s}}
 return small_(par,c,r)}
// the player has seen one of them do something. It is written down once, in its own page
function saw(s,line){s=s&&s.id>0?SP(s.id):null;if(!s||!line)return false;const a=s.saw||(s.saw=[]);if(a.includes(line))return false;a.push(line);if(a.length>5)a.shift();return true}
// Some abilities nobody can explain yet. The page fills in once the player has stood near and seen it happen
function hide(s,r){if(!s.unk&&!danger(s)&&r.chance(.25))s.unk=1;if(s.unk&&s.note){s.nq=s.note;s.note=''}return s}
function reveal(s){if(!s||!s.unk)return false;const K=JSON.stringify(s.hab[0]);for(const q of G.species)if(q.unk&&JSON.stringify(q.hab[0])===K){delete q.unk;if(q.nq){q.note=q.nq;delete q.nq}}say(s.name+'. '+Habit.say(s.hab[0]));UI.sig='';return true}
function watch(){const P=has(HB(),'Run')&&Habit.Run.prototype;if(!P||P.run.mu)return;const f=P.run;P.run=function(a,d,T,k,c,dep,ch,h){const q=f.apply(this,arguments);try{const s=a.s&&a.s.unk&&this.K.fx&&!this.now&&!c.tame&&!(Game.demo||Game.fade>.5)&&SP(a.s.id);if(s&&s.unk&&h===s.hab[0]&&Math.abs(a.x-G.me.x)<9&&Math.abs(a.y-G.me.y)<6)reveal(s)}catch(e){}return q};P.run.mu=1}
const soft=()=>{if(typeof Weather!=='undefined')Weather.soft=!!G.softSky};
function small_(par,c,r=R){const s=copy(par,r),L=s.look,o=[],hard=[0,1,2,3,4].some(k=>c.need[k]-need0(k)-speciesPower(par,k,c)>.02);const add=(w,f)=>o.push([w,f]);let tw='',ad=[];
 add(hard?0:3,()=>{const h=L.bloom+r.pick([-1,1])*r.range(70,150);L.bloom=(h+360)%360;const n=colw(L.bloom);tw=n+' flowers.';ad=[n]});
 add(hard?7:0,()=>{const k=harden(s,c,.2);tw='Stands '+(k<0?'hard ground':TRT[k])+' a little better.';ad=[HARD[Math.max(0,k)]]});
 if(!danger(par))add(2,()=>{s.tr=s.tr||{};s.tr.spread=+Math.min(.6,(s.tr.spread||0)+.15).toFixed(2);tw='Spreads a little faster.';ad=['Running','Wandering']});
 add(1.6,()=>{s.tr=s.tr||{};s.tr.seeds=+Math.min(1.6,(s.tr.seeds||0)+.4).toFixed(2);tw='Bears a little more seed.';ad=['Heavy','Full']});
 if(s.genes.length){add(1.5,()=>{const q=r.pick(s.genes);q.n=Math.min(5,(q.n||1)+1);tw=GENES[q.g].name+', and stronger than its parent.';ad=['Strong','Great']});add(1.2,()=>{const q=r.pick(s.genes);q.when=r.pick(WHENS.filter(w=>w!==q.when));tw=ruleText(q);ad=[WN[q.when]]})}
 if(s.hab&&s.hab.length&&HB()){add(3,()=>{const k=r.int(s.hab.length),h=s.hab[k],ai=typeof Muse!=='undefined'&&has(Muse,'near')?museNear(par,c):null,m=ai||((h.amt||1)<3&&r.chance(.5)?{...h,amt:(h.amt||1)+1}:has(Habit,'near')?Habit.near(h,r,{...c,danger:allowed()}):null);if(m&&ok(m)){const like=q=>(q.on===m.on)+(q.do===m.do)+(q.to===m.to);s.hab[ai?s.hab.reduce((b,q,j)=>like(q)>like(s.hab[b])?j:b,0):k]=m;tw=Habit.say(m);ad=m.amt>(h.amt||1)?['Strong','Great']:['Other','Late']}});if(s.hab.length>1)add(.5,()=>{const h=s.hab.splice(r.int(s.hab.length-1),1)[0];tw='Has lost a habit its parent had.';ad=['Plain','Quiet']})}
 if(s.body&&has(OD(),'near'))add(2.5,()=>{s.body=Odd.near(s.body,r);L.odd=s.body;tw='Not quite the same shape.';ad=['Bent','Low','Broad']});
 for(let t=0;t<4&&!tw;t++){let q=r.next()*o.reduce((a,b)=>a+b[0],0);for(const[w,f]of o)if((q-=w)<=0){f();break}}if(!tw){L.bloom=(L.bloom+90)%360;tw=colw(L.bloom)+' flowers.';ad=[colw(L.bloom)]}
 if(L.bloom===par.look.bloom)L.bloom=(L.bloom+r.pick([-1,1])*r.range(22,40)+360)%360;L.hue=clamp(L.hue+r.pick([-1,1])*r.range(7,15),58,200);L.lit=clamp((L.lit||.41)+r.pick([-.035,.035]),.34,.5);
 s.base=base(par);s.name=nameSmall(par,ad);s.fam=par.fam||par.id;s.fate='small';s.tw=tw;return s}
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
function ahead(s,l,i){if(typeof Use!=='undefined')Use.ahead(s,l,i,l.plots.get(i));const c=cx(l,i),w=wants();if(w){c.want=w===guard?'mud':'people';c.bold=1}try{Muse.ahead(s,c)}catch(e){console.warn(e)}}
function warm(l,dt){if(typeof Muse!=='undefined'&&has(Muse,'can')&&Muse.can()&&has(Muse,'invent'))return;if(job){let done=1;try{done=Habit.slice(job.t[0],job.t[1])}catch(e){}if(!done&&job.n++<90)return;const j=job;job=null;const q=done&&judge(j.c,j.t[0],j.t[1]);if(q)j.w[j.k].push(q);return}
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
// one of the old abilities, answering the ground
function gene(par,c,kind,r=R){const d=Muse.take(par,c),s=makeSpecies(par,d);s.k=++S().k+'k';if(s.body&&has(OD(),'near')){s.body=Odd.near(s.body,r);s.look.odd=s.body}harden(s,c,.35);if(par.dr)s.dr={...par.dr};drift(s,par,c,r);s.fate=kind;s.g=d.g;return s}
function child(...a){let s=null;if(typeof Use!=='undefined')s=Use.child(a[0],a[1],a[2],{copy,harden,plain,drift});if(!s)s=child0(...a);return typeof Use!=='undefined'?Use.keep(s,a[0]):s}
function child0(par,c,kind,ready,now=1){if(kind==='small')return small(par,c);const bad=[0,1,2,3,4].reduce((m,k)=>Math.max(m,c.need[k]-need0(k)-speciesPower(par,k,c)),0);
 if(kind==='wild'||due()||!R.chance(bad>.3?.5:.33)){const s=invent(par,c,kind,R,ready,now);if(s)return s}
 const s=gene(par,c,kind);if(kind==='wild'){const d=Muse.take(s,c),t=makeSpecies({...s,id:par.id},d);Object.assign(t,{k:s.k,note:s.note,name:s.name,fate:'wild',g:d.g,rar:3});return t}return s}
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
function enlist(s,wild){if(s.id>0)return s;const par=SP(s.parent)||SP(1);if(s.fate==='small'){const f=kids(s.fam);if(f.length>=STRAINS){const n=census(),q=quiet(f.filter(k=>k.id!==par.id&&G.day-k.day>2),n);if(q&&n[q[0].id]<(wild?160:40))return put(s,q[0].id);return null}}
 else{const g=sig(s),tw=G.species.find(q=>q.parent===s.parent&&(g?sig(q)===g&&q.fate!=='small':q.rule===s.rule&&!q.hab&&q.fate!=='small'));if(tw)return tw}
 if(G.species.length>=CAP){const q=quiet(G.species,census());if(q)return put(s,q[0].id)}return put(s)}
// a small change that the family already has: it comes up as one of them
const cousin=(l,i,par)=>{const f=par.fam||par.id,o=[SP(f),...kids(f)].filter(s=>s&&s.id!==par.id&&l.miss(i,s)<=l.miss(i,par)+.02);return o.length?R.pick(o):par};
// a changed child bears its first seed about a day sooner, so a line you care for moves on faster than a wild one
const early=(l,i)=>{try{if(Seeds.of&&Seeds.bears(l,i)){const sd=Seeds.of(l);sd[i]=sd[i]&~7|2}}catch(e){}};
// ---------- the second morning
function turn(l,p,T,now){if(typeof Use!=='undefined')Use.spot_=[l,p];const s=SP(p.sp),c=cx(l,p.i),k=p.hk||OUT[roll(l,p,s)],first=!S().shown&&!now;if(T&&!(k==='small'&&first))p.hk||(T[k]=(T[k]||0)+1);const x=p.i%l.W+.5,y=(p.i/l.W|0)+.9;
 if(k==='fail'){const id=fail(l,p);if(id&&T)T.new_=id;return}
 if(k==='same'||k==='small'&&!first&&!now){let q=s;if(k==='small'){const n=small(s,c);q=enlist(n)||cousin(l,p.i,s);if(q===n)q.nk=1}l.plots.delete(p.i);Plant.settle(p,q);if(k==='small'&&q!==s)early(l,p.i);if(k==='small'&&q!==s)(l.fresh_=l.fresh_||[]).push([p.i,G.day]);for(let n=0;n<2;n++)Drops.add('seed',x,y-.4,{id:q.nk?q.id:p.sp});return}
 S().shown=1;const q=child(s,c,k,stock.get(p),now||p.held||k==='small'?1:0);
 // the idea is not ready. It stays closed for one more night, never a second one
 if(q.hold){p.hk=k;p.held=(p.held||0)+1;p.need=p.days+1;if(T)T.slow=1;return}p.mut={kind:k,rar:k==='small'?0:q.rar,s:q};p.need=p.days+(k==='wild'&&!now&&!p.held?1:0);p.ready=p.days>=p.need;if(T&&!p.ready)T.slow=1}
function day(l,p,T){if(p.ready)return;if(p.mut){if(p.days>=p.need)p.ready=true;return}if(p.days>=(l.v3?p.need:Math.min(2,p.need)))turn(l,p,T)}
const N1=['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten'],num=n=>N1[n]||''+n;
function tell(T){const a=[];if(T.small)a.push(num(T.small)+(T.small>1?' came up a little different':' came up a little different'));if(T.fail)a.push((a.length?num(T.fail).toLowerCase():num(T.fail))+' failed');if(!a.length&&!T.slow)return;const s=a.length?a.join(', ')+'. ':'';return(s+(T.slow?'One bud is taking its time.':'')).trim()}
// ---------- the moment a bud opens. The colour is there from the start; nothing is spun or drawn out
const TIME={small:[.35,.95],new:[.55,1.55],wild:[.95,2.75]};
function open(l,p){const x=p.i%l.W+.5,y=(p.i/l.W|0)+.9;if(!p.mut){p.sure=1;turn(l,p,null,1)}if(!p.mut.s){p.mut.s=makeSpecies(SP(p.sp),p.mut);p.mut.kind='new';p.mut.s.g=p.mut.g}p.opening=G.time;p.step=-1;G.me.go=null;Juice.sound('rise',0);if(p.mut.kind==='wild')Juice.shake(.8)}
function tick(l,p){const k=p.mut.kind,[A,Z]=TIME[k]||TIME.new,t=G.time-p.opening,x=p.i%l.W+.5,y=(p.i/l.W|0)+.9,s=p.mut.s,c=seedRamp(s)[3],W=k==='wild';
 if(t<A){if(rnd()<(W?.9:.5)){const a=rnd()*TAU,d=(W?2.6:1.3)*(.6+rnd()*.5);Juice.bit({x:x+Math.cos(a)*d,y:y+Math.sin(a)*d*.6,z:.4,vx:-Math.cos(a)*d*2.2,vy:-Math.sin(a)*d*1.3,vz:.6,g:0,c,w:W?2:1,l:.42,e:1})}return}
 const st=Math.min(2,((t-A)/((Z-A)/2.6))|0);if(st>p.step){p.step=st;Juice.sound('rise',1+st*(W?2:1));Juice.leaves(x,y-.3-st*.3,4+st*4,leafRamp(s));
  if(W){Juice.ring(x,y-.4,c);Juice.shake(.7+st*.6);for(let b=-4;b<5;b++)for(let a=-5;a<6;a++){const d=Math.hypot(a,b);if(d>st*1.7+.5&&d<=st*1.7+2.3){const j=p.i+a+b*l.W;if(l.live[j])Juice.rustle(j,a<0?-2:2)}}}}
 if(t>=Z){l.plots.delete(p.i);const q=enlist(s)||SP(s.parent);if(q===s)q.nk=1;Plant.settle(p,q);if(s.g)know(s.g);G.stat.mut=(G.stat.mut||0)+1;const r=W?3:k==='new'?1:0;Juice.stop(W?.14:.07);Juice.shake(W?3.4:1.6);Juice.sparks(x,y-.7,W?70:k==='new'?34:14,c);Juice.leaves(x,y-.6,W?22:12,seedRamp(q));Juice.flash(x,y-.5,c,W?7:k==='new'?5:3);Juice.sound('reveal',r);for(let n=l.v3?rnd()<.5?2:3:0;n<3;n++)Drops.add('seed',x,y-.5,{id:q.nk?q.id:p.sp});hint(5);if(s.body&&has(OD(),'act'))Odd.act(l,p.i,'open');
}}
let show=null;
// what it is stays its own secret until one of them stands grown before you
function unveil(l,i,q){if(q.hab&&q.hab.length&&has(HB(),'show'))show={l,i,s:q,t:G.time+.5};const x=i%l.W+.5,y=(i/l.W|0)+.9;Juice.sparks(x,y-.7,q.fate==='wild'?30:14,seedRamp(q)[3]);Juice.leaves(x,y-.6,8,seedRamp(q));Juice.sound('reveal',q.fate==='wild'?2:0);UI.card({kind:'species',s:q})}
// ---------- drawing. The bud shows a rim of the colour inside it; a wild one comes up as a curled crook
const budArt=(kind,s)=>{const L=leafRamp(s),B=seedRamp(s);return kind==='wild'?mk(46,40,q=>{
  // a clump of rolled fronds, each a different height, turned different ways. The colour sits in the roll
  const crook=(x0,h,d,R,z)=>{const cx=x0+d*R*.9,cy=38-h,o=[[x0,38],[x0-d*1.2,38-h*.35],[x0-d*1.4,38-h*.7]];for(let k=0;k<=22;k++){const a=(d>0?Math.PI:0)+d*k*.36,r=R*(1-k/27);o.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}q.stroke(o,1.7,.7,L,{z});for(let k=1;k<o.length-9;k++){const[x,y]=o[k],a=k<3?(k%2?Math.PI*.5+d*1.9:Math.PI*.5-d*1.9):Math.atan2(y-cy,x-cx);q.stroke(q.curve(x,y,a,k<3?5:3.4,d*.7),1,0,k%3?L:B,{leaf:1,z:z-2,e:k%3?0:.2})}for(let k=o.length-8;k<o.length;k++)q.px(o[k][0],o[k][1],B,2+(k&1),{z:z+9,e:.45})};
  crook(24,25,1,7,8);crook(20,16,-1,5.5,12);crook(29,11,1,4.2,16);for(const a of[-2.9,-.25])q.stroke(q.curve(24,38,a,11,a<-1?.45:-.45),1.6,0,L,{leaf:1,z:20})}):mk(30,34,q=>{q.stroke(q.curve(14,32,-1.62,15,.22),.95,.8,L,{t:-.5});q.stroke(q.curve(14,32,-2.75,10,.7),1.5,0,L,{leaf:1,z:3});q.stroke(q.curve(14,31,-.5,8,-.6),1.3,0,L,{leaf:1,z:3});q.stroke(q.curve(14.4,25,-2.5,6,.5),1.1,0,L,{leaf:1,z:4,t:-.4});
  // petals already parting at the tips
  const x=15.6,y=18.5;for(const[a,w,b,n,z]of[[-2.5,1.9,.95,12,5],[-.6,1.9,-.95,12,5],[-1.98,2.2,.12,14,8],[-1.12,2.2,-.12,13,9]])q.stroke(q.curve(x,y,a,n,b),w,0,B,{leaf:1,z,e:kind==='new'?.28:.05});for(const[a,b]of[[-2.7,1.2],[-.45,-1.2],[-1.57,0]])q.stroke(q.curve(x,y+.6,a,5,b),1.2,0,L,{leaf:1,z:13,t:-.3})})};
function plot(l,p,t,night=0){if(!p.mut||!p.mut.s)return false;const s=p.mut.s,k=p.mut.kind,W=k==='wild',x=p.i%l.W,y=p.i/l.W|0,X=(x+.5)*TS,Y=(y+.86)*TS,c=hex(seedRamp(s)[3]).map(v=>v/255);
 if(p.opening){const[A,Z]=TIME[k]||TIME.new,o=t-p.opening;if(o>=A){const u=(o-A)/((Z-A)/2.6),st=Math.min(2,u|0),f=clamp((u-st)*2.4),pop=1+Math.sin(f*Math.PI)*.14*(1-f*.3),g=.55+.45*smooth(clamp(f*1.6));GL.sprite(plantSprite(s,st,1),X,Y+2,{sx:g*(2-pop),sy:g*pop,em:Math.max(0,.55-f*.5),sink:2});GL.light(X,Y-12-st*8,(W?84:52)+st*(W?16:8),c,(W?.85:.6)*(1.1-f*.5),0,20);return true}
  GL.sprite(Atlas.get('mubud'+k+s.k,()=>budArt(k,s)),X+Math.sin(o*46)*(.4+o*1.1),Y+1,{sink:1,em:Math.min(.5,o*.6)});GL.light(X,Y-10,42+o*(W?36:30),c,.55+o*.4,0,18);return true}
 const fl=hash2(x,y)>.5;const sh=p.ready?Math.max(0,Math.sin(t*1.7+x)-.86)*7*Math.sin(t*38):0,sl=W&&!p.ready?.8:1;GL.sprite(Atlas.get('mubud'+k+s.k,()=>budArt(k,s)),X+sh,Y+1,{flip:fl,sink:1,sx:sl,sy:sl,em:.03+.03*Math.sin(t*1.6+x)});const pu=.75+.25*Math.sin(t*(W?1.1:2)+x);GL.light(X,Y-9,W?62:36,c,(W?1:.6)*pu*(p.ready?1:.6),0,16);
 if(rnd()<(W?.09:.04))Juice.bit({x:x+.5+(rnd()-.5)*(W?1.4:.7),y:y+.8,z:.4,vx:0,vy:0,vz:.7,g:-.1,c:seedRamp(s)[3],w:1,l:1,e:1});if(!p.wet&&!p.ready)Bag.thirst(p,X,Y,t,22);return true}
function draw(l,e){if(l.deep)return;for(const d of duds(l)){const x=d.i%l.W,y=d.i/l.W|0;if(x<e.x0||x>e.x1||y<e.y0||y>e.y1)continue;const left=DUDDAYS-(G.day-d.day),sp=dudArt(d,d.i%3);if(!sp)continue;GL.sprite(sp,(x+.5)*TS,(y+.88)*TS,{sink:left<2?2:1,flip:hash2(x,y)>.5,sy:left<2?.86:1,mul:left<2?[.82,.76,.72]:null});if((DUDS()[d.id]||{}).gives==='light'){const n=e.night||0;GL.light((x+.5)*TS,(y+.4)*TS,58,[1,.86,.5],.15+.85*n,0,12)}}
 const f=l.fresh_;if(f&&f.length){l.fresh_=f.filter(q=>q[1]===G.day&&l.live[q[0]]);for(const[i]of l.fresh_){const x=i%l.W,y=i/l.W|0;if(x<e.x0||x>e.x1||y<e.y0||y>e.y1||!SP(l.live[i]))continue;if(rnd()<.05)Juice.bit({x:x+.5+(rnd()-.5)*.9,y:y+.9,z:.3+rnd()*.8,vx:0,vy:0,vz:.4,g:0,c:seedRamp(SP(l.live[i]))[4],w:1,l:.9,e:1})}}}
// ---------- what your hand sees. A strip of colour: how the next seed here is likely to turn out
const COLS=['#8fae62','#cfe08a','#8b6a55','#ffc94a','#e28bff'];
const bar=o=>'<span class=mubar>'+o.map((v,k)=>`<i style="width:${v.toFixed(1)}%;background:${COLS[k]}"></i>`).join('')+'</span><span class=mukey><span>alike</span><span>fails</span><span>new</span></span>';
function hover(){const o=Game.over;if(!o||UI.talking||Game.paused||UI.open||G.time-Game.ht<.3||performance.now()-mouse.moved>6000)return;const l=L();if(l.deep||Game.thing(o))return;const i=o.i,p=l.plots.get(i);
 if(p&&p.kind==='seed'){if(p.mut)UI.near('A strange bud',p.need-p.days>1?'It is taking its time':'Not open yet. '+(p.wet?'Watered':'Thirsty'));return}if(p||l.parts.get(i))return;
 const d=dudAt(l,i);if(d){const D=DUDS()[d.id]||{n:'It failed',line:''};UI.near(D.n,esc(D.line||'')+'<br>'+(GIVES[D.gives]||'')+' The next seed here does better.');return}
 const s=l.live[i]&&SP(l.live[i]);if(s){if(Plant.grown(i)&&!Seeds.ripe(l,i)&&(s.hab&&s.hab.length||s.tw))UI.near(s.name,(danger(s)?'<b style="color:#ff9a78">Dangerous.</b> ':'')+esc(s.hab&&s.hab.length?habText(s)[0]||'':s.tw));return}
 if((G.tool==='seed'||G.tool==='charm')&&!$('#hint').className&&S().first&&curSeed()&&Plant.canPlot(i)&&Game.reach(o.x+.5,o.y+.7,9)){const q=SP(curSeed());UI.near(Pouch.from(q)+' seeds',bar(odds(l,i,q)))}}
// Old woods hide what grows under them. A plant that can hurt keeps its place in the open air between the trunks, so it is always seen before it acts
const bold=new WeakMap(),isBold=s=>{const h=s&&s.hab;if(!h||!h.length)return false;let v=bold.get(h);if(v===undefined)bold.set(h,v=danger(s)>0);return v};
function stand(){if(typeof Forest==='undefined'||!Forest.shown||Forest.shown.mu)return;const f=Forest.shown;Forest.shown=function(l,i,s){const q=f.call(this,l,i,s);if(q!==-1||!isBold(s)||l.solid[i]||l.water[i])return q;return l.age[i]<4?0:l.age[i]<10?1:2};Forest.shown.mu=1}
function init(){stand();watch();soft();S();if(!document.getElementById('mucss')){const e=el('style');e.id='mucss';e.textContent='#bar .slot canvas{max-width:44px;max-height:44px;object-fit:contain}.mubar{display:flex;width:190px;height:9px;margin:5px auto 2px;box-shadow:0 0 0 2px #2a163899}.mubar i{display:block;height:100%}.mukey{display:flex;justify-content:space-between;width:190px;margin:0 auto;font-size:.82em;opacity:.85}.mutree{padding:4px}.mufam{display:flex;align-items:center;flex-wrap:wrap;gap:6px;position:relative;margin-bottom:7px}.mufam::before{content:"";position:absolute;left:-13px;top:-12px;width:10px;height:44px;border:solid #8a6a5088;border-width:0 0 2px 2px}.mufam.root::before{display:none}.mutree .cell{cursor:pointer;overflow:hidden;place-items:end center}.mutree .cell.big{width:76px;min-height:76px;padding-bottom:9px}.mutree .cell.sm{width:46px;min-height:46px;padding-bottom:6px}.mutree .cell.off{opacity:.55}.mutabs{display:flex;gap:8px;margin-bottom:8px;flex-wrap:wrap;align-items:center}.mudud{display:flex;flex-wrap:wrap;gap:9px}.mudud .cell{width:76px;min-height:76px;overflow:hidden}.mudud .cell canvas,.mutree .cell canvas{max-width:92%;max-height:64px;object-fit:contain}.mutree .cell.sm canvas{max-height:34px}.mutree .cell.sel,.mudud .cell.sel{background-color:#fff3d0;outline:3px solid #b8402f;outline-offset:-1px}';document.head.append(e)}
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
return{unveil,stray,creep,reveal,soft,ahead,saw,wants,sharp,guard,warm,cx,danger,dgr,guns,hurtYou,hurtFolk,canHurt,sore,tools,handOf,budArt,taught,init,morning,morningG,draw,plot,odds,day,turn,tell,open,tick2:tick,child,small,invent,gene,enlist,fail,dudAt,duds,DUDS,GIVES,ground,kids,S,dudArt,
 clear(l,i){if(l.ex&&l.ex.duds)l.ex.duds=l.ex.duds.filter(d=>d.i!==i)},
 tick(l,dt){regrow(dt||0);if(!l.deep&&l.plots)warm(l,dt||0);if(show&&G.time>show.t){const q=show;show=null;if(l===q.l&&l.live[q.i]===q.s.id)try{Habit.show(q.l,q.i,q.s)}catch(e){}}}}})();
