'use strict';
// ---------- the people who sit up with a cup, and what came of one kettle.
// Every word of theirs is in data/lore/room-talk.js (global ROOM); the pieces to find are in data/lore/room.js. UI_ below holds only names of things and buttons.
// 1 words  2 state  3 the three, and where they sit  4 talk  5 the kettle  6 the trip and waking  7 the gift  8 later visits  9 the endings  10 drawing and joining on
const Sitters=(()=>{
// ---- 1 words
const UI_={kettle:'Put the kettle on.',cup:['A cup','It has gone cold'],turn:'It is facing your bed',up:'I will sit up.',not:'Not tonight.',take:'Which one is it?',tea:'Sitters\' plant',sit:'Sit down'};
const RM=()=>typeof ROOM!=='undefined'&&ROOM||{},dig=k=>k.split('.').reduce((q,s)=>q&&q[s],RM());
const lst=v=>v===undefined||v===null?[]:Array.isArray(v)?v:[v],W=k=>lst(dig(k)),one=(k,n=0)=>{const a=W(k);return a.length?String(a[Math.abs(n)%a.length]):''};
// ---- 2 state. Plain data in G.sit: f flags {name:day}, who {wenna:person id}, at {wenna:[x,y,n]}, td talked today, k the kettle, trip, gift
const g=()=>G.sit,has=k=>!!(G.sit&&G.sit.f[k]),flag=k=>{const s=g();if(!s.f[k])s.f[k]=G.day};
const reach=()=>Math.max(0,...(G.lands||[]).map(l=>l.n))+1,grown=()=>Family.age(Family.me())>=20,saw=id=>Lore.seen(id);
const DEF={wenna:{n:'Wenna',fam:'Tull',me:'she',age:71,land:1,seed:4107,hair:'#c9c4d6',top:'#4f86b0',wear:{hair:19,top:2,pantC:'#5a4a52',extra:['glasses'],skin:1,body:1},job:'Keeps the notebooks',traits:['patient','curious']},corin:{n:'Corin',fam:'Ashby',me:'he',age:44,land:2,seed:5233,hair:'#5a3424',top:'#6fa05a',wear:{hair:16,top:11,pantC:'#6a4a3a',extra:['scarf'],skin:3,body:0,beard:2},job:'Draws one thing',traits:['stubborn','gloomy']},ruth:{n:'Ruth',fam:'Amory',me:'she',age:58,land:3,seed:6311,hair:'#8a7a70',top:'#8a4a3a',wear:{hair:3,top:13,pantC:'#3f4a5a',extra:[],skin:2,body:4},job:'Keeps the fire in',traits:['careful','honest']}},KEYS_=Object.keys(DEF);
function init(){const s=G.sit=G.sit||{};for(const k of['f','who','at','td','th'])s[k]=s[k]||{};
 // the page was closed in the middle of something: go back to the last thing that can be done by hand
 const k=s.k;if(k&&k.s==='pot')k.s='cup';pot=0;busy=0;hintT=0;fresh=1;if(s.gift&&!SP(s.gift.id))s.gift=null}
// the family and the story are read after this file, so the people are looked up on the first step
let fresh=1;
let sat=0;
function ready(){fresh=0;people();
 // the weather sends everybody indoors, and it is read after this file. These people stay by their fire, so this goes on last
 if(!sat){sat=1;wrap(Family,'goal',(was,p,l,sl,n)=>goal(p,l,sl,was))}Family.where=null;for(const l of G.lands)hold(l)}
// ---- 3 who they are
function look(d){let k=null;for(let i=0;i<60;i++){const q=randomLook(new Rng(d.seed+i*17));if(q.me===d.me||i===59){k=q;break}}Object.assign(k,{me:d.me,hairC:d.hair,topC:d.top,seek:'none',seed:d.seed,hat:0,cape:null,...d.wear});if(d.me==='she')k.beard=0;return k}
function arch(p,k){const d=DEF[k];p.arch='sit_'+k;p.eld=1;Family.folk().set(p.arch,{id:p.arch,n:d.job,job:d.job,look:{},st:{},likes:['food','book'],hates:['mudlings'],sells:null,says:{hi:W('sitters.'+k+'.greet.before'),talk:W('sitters.'+k+'.greet.before')},back:['']})}
function people(){const s=g();for(const k of KEYS_){const d=DEF[k],l=G.lands.find(q=>q.n===d.land);if(!l)continue;let p=s.who[k]&&Family.get(s.who[k]);
  if(!p||p.dead){if(Lore.mute())continue;const r=Family.r;Family.r=new Rng(d.seed);try{p=Family.person({name:d.n,fam:d.fam,me:d.me,age0:d.age,land:d.land,look:look(d),arch:'sit_'+k,traits:d.traits,job:d.job});for(const q of Family.K)p.gen[q]=[5,6];Family.stat(p)}finally{Family.r=r}s.who[k]=p.id;if(Family.where)Family.where=null}
  p.sit=k;arch(p,k);keep(p,k)}}
// they do not marry, move house or grow older while there is still something to write down
function keep(p,k){const d=DEF[k];p.born=G.day;p.age0=d.age;p.prob=null;p.look.seek='none';if(p.mate){const m=Family.get(p.mate);if(m)m.mate=0;p.mate=0}const q=g().k;p.land=q&&/wake|soup/.test(q.s)?q.n:d.land}
function hold(l){const k=KEYS_.find(q=>DEF[q].land===l.n);if(!k||!l.home||l.v3&&!Start.begun()||!g().who[k])return null;const s=g();let a=s.at[k];/* a place worked out while no fire was lit yet lay outside the land */if(!a||a[2]!==l.n||!l.in(a[0],a[1])){a=spot(l,k);if(!a)return null;s.at[k]=a}
 for(let b=-1;b<=1;b++)for(let c=-2;c<=2;c++){const i=l.I(a[0]+c,a[1]+b);if(b<=0&&c||!c&&!b){l.busy[i]=1}if(l.live[i]&&i!==l.homeI)l.live[i]=0}return a}
function spot(l,k){const free=(x,y)=>{if(x<5||y<7||x>l.W-6||y>l.H-5||l.canX&&x>l.canX-4)return 0;for(let b=-2;b<=2;b++)for(let c=-3;c<=3;c++){const i=l.I(x+c,y+b);if(l.solid[i]||l.can[i]||l.water[i]||l.busy[i]||l.keep&&l.keep[i]||l.floor&&l.floor[i]||l.plots.has(i)||l.parts.has(i)||l.need[2][i]>.7)return 0}
  return!((l.vaults||[]).some(q=>Math.hypot(q.x-x,q.y-y)<7)||(G.homes||[]).some(q=>q.land===l.n&&Math.hypot(q.x-x,q.y-y)<6)||Object.values(G.lore.at).some(q=>q[2]===l.n&&Math.hypot(q[0]-x,q[1]-y)<4)||(l.props||[]).some(q=>Math.hypot(q.x-x,q.y-y)<3.4)||Math.hypot(l.pod[0]-x,l.pod[1]-y)<7||l.fire&&Math.hypot(l.fire[0]-x,l.fire[1]-y)<7)};
 for(let t=0;t<900;t++){const a=hash2(DEF[k].seed,t)*TAU,d=8+hash2(t,DEF[k].seed)*(5+t/30),x=Math.round(l.home[0]+Math.cos(a)*d*1.2),y=Math.round(l.home[1]+Math.sin(a)*d);if(free(x,y))return[x,y,l.n]}return null}
const seat=(k)=>{const a=g().at[k];return a&&{x:a[0]+.5-1.75,y:a[1]+.75,pose:'sit',dir:2,flip:false}};
// about one walker in thirty sits up now and then. They look like everybody else
const walker=p=>!p.lore&&!p.sit&&!p.cap&&p.id!==G.self&&p.land>=1&&Family.age(p)>=20&&hash2(p.id*13+5,77)<1/30;
// ---- 4 talk. Once a day each of them has one new thing: first what they make of the last thing that happened, then the next line of their own
const REACT=[['went',()=>has('soup')],['gift',()=>has('cut')],['lunchbox',()=>saw('a4_box17')],['almanac',()=>has('soup')&&saw('rm5-c1')],['second',()=>has('soup')&&g().trip&&G.day-g().trip.d>=2]];
const topics=k=>W('sitters.'+k+'.topics'),heard=k=>topics(k).filter((q,i)=>has(k+'.t'+i)).length;
function upNext(k){for(const[id,f]of REACT)if(f()&&!has(k+'.'+id)&&!(k==='wenna'&&id==='gift')&&W('sitters.'+k+'.react.'+id).length)return{id,say:W('sitters.'+k+'.react.'+id)};
 // Wenna hands over the cutting to anybody who has listened this long
 if(k==='wenna'&&!has('cut')&&heard(k)>=3)return{id:'gift',say:[...W('sitters.wenna.react.gift'),...W('kettle.before.gift')],cut:1};
 const i=topics(k).findIndex(([n],i)=>!has(k+'.t'+i)&&(n==null||Lore.has(n)));return i<0?null:{id:'t'+i,say:[topics(k)[i][1]]}}
const stage=()=>G.lore.end?'end':saw('rm5-tally')?'clock':has('soup')?'after':'before';
const face=(p,m='calm')=>Family.face(p,m,128),tone=p=>Family.pitch(p)*28+170,fill=(t,o={})=>String(t).replace(/\{(\w+)\}/g,(m,k)=>o[k]!==undefined?o[k]:k==='name'?Family.me().name:m);
const speak=(p,say_,o={})=>Lore.talk({n:p.name,sub:p.job||'',face:face(p,o.mood),tone:tone(p),say:lst(say_).map(t=>fill(t)),...o});
// what happens, told plainly, with nobody's face on it
const tell=(say_,o={})=>Lore.talk({say:lst(say_).map(t=>fill(t)),whole:1,tone:0,...o});
// one evening Ruth has a question of her own (src/why.js holds it and remembers the answer)
function quiet(p){if(typeof Why==='undefined'||!Why.canAsk||heard('ruth')<2||s_()===G.day)return false;try{if(!Why.canAsk('ruth'))return false;const q=Why.question('ruth');if(!q||!q.q)return false;speak(p,q.q,{ask:(q.a||[]).slice(0,4).map(([key,label])=>[label,()=>{const r=Why.answer('ruth',key);g().td.ruth=G.day;if(r)speak(p,r);else Lore._.hang(1)}])});return true}catch(e){console.warn(e);return false}}
const s_=()=>g().td.ruth;
function chat(p){const k=p.sit,s=g(),first=!has(k+'.first');p.met=1;p.seenDay=G.day;if(s.k&&s.k.s==='soup')return soup();
 if(k==='ruth'&&!first&&quiet(p))return;
 const hi=first?W('sitters.'+k+'.greet.first'):[one('sitters.'+k+'.greet.'+stage(),G.day)],n=s.td[k]!==G.day&&upNext(k);
 const ask=!first&&has(k+'.second')&&G.hour>=18&&!G.deep?[[UI_.up,()=>{Lore._.hang(1);second(p)}],[UI_.not,()=>Lore._.hang(1)]]:[];
 // it counts as heard when the last line has been reached
 const all=[...hi,...(n?n.say:[])].filter(Boolean);speak(p,all.length?all:['...'],{ask,end:ok=>{if(!ok&&all.length>1)return;flag(k+'.first');if(!n||has(k+'.'+n.id))return;s.td[k]=G.day;flag(k+'.'+n.id);p.love=Math.min(10,p.love+.5);if(n.cut)cutting()}})}
// their plant. It really does nothing
function cutting(){const s=g();if(has('cut'))return;flag('cut');const q=addSpecies({name:UI_.tea,note:one('kettle.before.gift'),rule:'',genes:[],parent:1,rar:0,count:0,best:0,day:G.day,look:{form:'weed',hue:96,bloom:300,seed:4411,petal:1,flowers:0,gen:1,sat:.34,lit:.4},hab:[],ai:false});s.tea=q.id;G.inv.trims.push(q.id);UI.sig='';save();Juice.sound('pick');UI.card({kind:'species',s:q})}
// what everybody else says about it: those who slept have a theory, those who walked have an opinion, or are there for the soup
const mind=p=>{if(!p.lore)return null;const k=p.lore.replace(/^s:/,'');return W('theories.'+k).length?k:/hale/i.test(p.name+' '+p.fam)?'hale':null};
const theory=p=>{const k=mind(p);return k&&(has('soup')||saw('rm5-tally'))?one('theories.'+k,G.day):''};
const opinion=p=>{const a=dig('villagers.'+stage())||[],v=walker(p)?'yes':['no','no','soup','yes'][Math.floor(hash2(p.id,31)*4)],b=a.filter(q=>q.view===v);return b.length?b[Math.floor(hash2(p.id,G.day)*b.length)].say:''};
function said(p,t){const s=g();if(!s||!t||p.sit||p.id===G.self||Family.age(p)<20||p.prob&&!p.prob.till||!KEYS_.some(k=>has(k+'.first'))&&!has('soup'))return t;const last=s.th[p.id];
 if(last===G.day||G.day-last<6||hash2(p.id*3+1,G.day)>(mind(p)||walker(p)?.6:.28))return t;const w=theory(p)||(p.lore?'':opinion(p));if(w){t.doing=w;s.th[p.id]=G.day}return t}
// ---- 5 the kettle. G.sit.k.s: cold, pot, cup, wake, rest, slept, soup, done
let pot=0,busy=0,hintT=0;
const sour=s=>s&&s.dr?Math.max(s.dr.sour||0,s.dr.bitter||0):0,line=()=>{let b=null,v=.2;for(const s of G.species)if(s.id!==g().tea&&s.parent!==g().tea&&!s.gift&&sour(s)>v&&!s.gone){v=sour(s);b=s}return b};
// the small box beside a sleeper comes first (src/why.js). Until it has been opened nobody puts a kettle on
const boxed=()=>{try{return typeof Why==='undefined'||!Why.box||!!Why.box()}catch(e){return true}};
const due=()=>{const s=g();return boxed()&&!s.trip&&!s.k&&grown()&&!Family.me().dead&&(saw('a4_box17')&&reach()>=4||reach()>=5)};
// nobody has a sour one: then one has come up by itself, near the Ward door, or near the fire if the Ward is far behind you
function patch(l){const s=g();if(s.patch&&SP(s.patch.id)||line()||!l||l.deep||l.kind)return;const v=l.n===3&&(l.vaults||[]).find(q=>q.ward||q.th==='hospital'),c=v?[v.x,v.y+2]:l.fire?[l.fire[0]|0,(l.fire[1]|0)+3]:[l.home[0],l.home[1]+3];if(l.n<3)return;
 const par=[...G.species].reverse().find(q=>q.count>0&&!q.gift&&q.id!==s.tea&&q.parent!==s.tea&&!(q.hab||[]).length)||G.species[0],q=JSON.parse(JSON.stringify(par));delete q.id;Object.assign(q,{name:'Sour '+String(par.name).replace(/^(Sour|Bitter) /,'').split(' ').slice(-2).join(' '),parent:par.id,count:0,best:0,day:G.day,dr:{...(par.dr||{}),sour:.62,bitter:.44}});q.look.seed=(q.look.seed||1)+37;const put=addSpecies(q);let n=0;
 for(let r=0;r<7&&n<4;r++)for(let b=-r;b<=r&&n<4;b++)for(let a=-r;a<=r&&n<4;a++){if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;const x=c[0]+a,y=c[1]+b;if(!l.in(x,y))continue;const i=l.I(x,y);if(l.solid[i]||l.water[i]||l.can[i]||l.busy[i]||l.keep&&l.keep[i]||l.floor&&l.floor[i]||l.live[i]||l.plots.has(i)||l.parts.has(i))continue;l.live[i]=put.id;l.age[i]=12;l.root[i]=220;n++}
 l.dirty=true;s.patch={id:put.id,n:l.n}}
const evening=()=>G.hour>=18.2&&G.hour<23.3;
function cold(l){const s=g();if(!has('cut'))cutting();let p=[...G.people].filter(q=>q.id!==G.self&&!q.sit&&!q.dead&&Family.age(q)>=20&&(q.cap||q.lore)).sort((a,b)=>(b.capDay||0)-(a.capDay||0))[0]||G.people.find(q=>q.id!==G.self&&!q.sit&&!q.dead&&Family.age(q)>=20&&q.land===l.n)||null;
 if(!p){const r=Family.r;Family.r=new Rng(G.day*31+9);try{p=Family.newcomer(l.n,{})}finally{Family.r=r}}
 s.k={s:'cold',p:p.id,from:p.land,n:l.n,d:G.day};p.land=l.n;Family.where=null}
const kn=()=>g()&&g().k,here=l=>{const k=kn();return k&&!l.deep&&!l.kind&&k.n===l.n&&l.fire};
// the young ones are indoors before anybody lights anything
const young=(x,y,l)=>{const k=kn();if(!k||!here(l)||!/pot|cup|cold/.test(k.s)||k.s==='cold'&&!evening())return false;return Math.hypot(x-l.fire[0],y-l.fire[1])<8};
function clear(cx,cy){for(const a of Family.act.values())if(Family.age(a.p)<20&&Math.hypot(a.x-cx,a.y-cy)<9){a.in=1;a.mv=0;a.go={x:a.x,y:a.y,in:1};a.tx=a.x;a.ty=a.y}}
function kettle(p){const k=kn(),l=G.land;if(!k||k.s!=='cold')return;const s=line()||G.species[0];k.s='pot';k.sp=s.id;pot=0;save();clear(l.fire[0],l.fire[1]);Juice.sound('pour');Juice.sound('fire',1);Lore._.hang(1)}
// ten past four in the morning. The clock runs from six to six, so this is still the same night
const night=()=>{G.hour=4+10/60;Family.where=null},light=()=>{if(Game.fade>0)Game.fadeTo(0,1.6)};
function kettleTick(l,dt){const s=g(),k=s.k;
 if(!k){if(l.deep||l.kind)return;if(due()){if(!line())patch(l);if(l.fire&&evening()&&!UI.open&&!UI.talking&&!Game.busy){const t=typeof Season!=='undefined'&&Season.at(l)?.temp;s.wait=s.wait||G.day;if(t===undefined||t<11||G.day-s.wait>=3)cold(l)}}return}
 if(/cold|pot|cup/.test(k.s)&&!l.deep&&!l.kind&&k.n!==l.n&&evening()&&l.fire){const p=Family.get(k.p);k.n=l.n;k.s='cold';if(p&&!p.dead)p.land=l.n;else{s.k=null;return}Family.where=null}
  // nobody makes conversation over it
 if(/cold|pot|cup|wake|soup/.test(k.s)&&typeof Wild!=='undefined')Wild.saidT=Math.max(Wild.saidT||0,4);
 if(k.s==='cold'){const p=Family.get(k.p);if(!p||p.dead)s.k=null;return}
 if(k.s==='pot'){pot+=dt;if(here(l)){clear(l.fire[0],l.fire[1]);if(rnd()<dt*7)Juice.bit({x:l.fire[0]+(rnd()-.5)*.4,y:l.fire[1]+.2,z:1.7,vx:(rnd()-.5)*.2,vy:0,vz:.6,g:-.1,c:'#efe6dc',w:2,l:1.4})}if(pot>7&&!Game.busy&&!UI.open){k.s='cup';Game.busy=true;Game.fadeTo(1,.9,()=>{night();Game.fadeTo(0,1.2,()=>{Game.busy=false;save();tell(W('kettle.during').slice(0,1))})})}return}
}
function home(k){const p=Family.get(k.p);if(p&&k.from!==undefined&&G.lands.some(l=>l.n===k.from))p.land=k.from}
const save=()=>{if(Game.save&&!Game.manual)Game.save()};
// ---- 6 in, and out again
function drink(){const k=kn(),l=G.land;if(!k||k.s!=='cup'||busy||!grown())return;clear(l.fire[0],l.fire[1]);if(G.hour<4||G.hour>=5)night();Juice.sound('pour');
 // by the second line it has been drunk, whether or not you read to the end
 tell(W('kettle.during').slice(1),{end:()=>go(1,r=>{const s=g(),m=G.me;home(k);s.trip={d:G.day,n:1};k.s='wake';G.hour=4+11/60;gift(typeof r.gift==='number'?r.gift:-1);snow(l);turn(l);Lore.saw('rm-went',1);G.hp=G.maxHp;UI.hearts();m.x=l.fire[0]+.2;m.y=l.fire[1]+2.2;m.vx=m.vy=0;m.go=null;m.dir=1;people();Family.where=null;light();save();wake()})})}
// Trip.start({kind:'first'|'again',at,gifts:[{sp,n,id,x}],visit,ended,onEnd}) calls onEnd({gift:0..2}). Whatever goes wrong in there, you wake up
function go(first,cb){if(busy)return;busy=1;UI.untalk();if(UI.open)UI.menu(null);G.me.sit=0;let over=0;const done=r=>{if(over)return;over=1;busy=0;Game.paused=false;r={...(r&&typeof r==='object'?r:{})};if(!(r.gift>=0&&r.gift<o.gifts.length))r.gift=undefined;cb(r)};
 const s=g(),n=(s.trip?s.trip.n:0)+1,l=G.land,o={kind:first?'first':'again',at:first&&l.fire?[l.fire[0],l.fire[1]]:[G.me.x,G.me.y],visit:n,gifts:first?gifts().map(q=>({...q,sp:{...make(q.i),id:'gift'+q.i}})):[],ended:G.lore.end?G.lore.end.k:'',onEnd:done};
 try{if(typeof Trip!=='undefined'&&Trip.start&&Trip.start(o)!==false)return}catch(e){console.warn('trip',e);if(over)return}
 short(o)}
// a few lines of it, for a game without src/trip.js
function short(o){Game.paused=true;const s=el('div','story lsit');document.body.append(s);const st_=a=>(dig('trip.staff')||[]).filter(q=>q.at===a)[0]?.x||'',b=dig('trip.back')||[],q=b.length?b[(o.visit-2+b.length)%b.length]:null,L=(o.kind==='first'?[W('trip.steam')[0],st_('arrive'),st_('leave')]:q?[q.moved,...q.say]:[]).filter(Boolean);let i=-1,t=0;const out=r=>{clearTimeout(t);s.remove();o.onEnd(r)},nx=()=>{clearTimeout(t);i++;if(i>=L.length)return out({});s.innerHTML='';s.append(el('p','',esc(L[i])));if(Juice.tone&&Juice.note)Juice.tone(Juice.note(i*2),{t:'triangle',v:.09,d:2,r:1});
  if(i===L.length-1&&o.gifts.length){s.onclick=null;for(const q of o.gifts){const b=el('button','go',esc(q.n));b.style.cssText='width:auto;min-width:220px;margin:6px auto';b.onclick=e=>{e.stopPropagation();out({gift:q.i})};s.append(b)}return}t=setTimeout(nx,4200)};s.onclick=nx;short.nx=nx;nx()}
function snow(l){try{const s=typeof Season!=='undefined'&&Season.state&&Season.state(l);if(s&&s.f)s.f.push({k:'snow',t:s.T+.2,p:.3,d:9,o:6,s:.7,q:-6,a:.2,n:7,c:1})}catch(e){}}
// one plant in the garden, the biggest near the first, and it has turned
function turn(l){const s=g(),[hx,hy]=l.home,W_=l.W;let b=-1,bv=-1;for(let y=hy-8;y<=hy+8;y++)for(let x=hx-11;x<=hx+11;x++){if(!l.in(x,y))continue;const i=l.I(x,y);if(!l.live[i]||l.age[i]<10)continue;const q=SP(l.live[i]);if(!q||Flora.shown&&Flora.shown(l,i,q)<2)continue;const v=(Flora.height?Flora.height(q.look):1)+(i===l.homeI?-.5:0)-Math.hypot(x-hx,y-hy)*.12;if(v>bv){bv=v;b=i}}if(b<0&&l.live[l.homeI])b=l.homeI;if(b>=0)s.turn={i:b,n:l.n,id:l.live[b],to:l.pod[0]<b%W_+.5?-1:1}}
function wake(){const s=g(),k=s.k;tell(W('kettle.after.wake'),{end:()=>{if(k.s!=='wake')return;if(!s.gift)return setTimeout(pick,0);unfold()}})}
function unfold(){const k=kn();if(k.s!=='wake')return;k.s='soup';show();save()}
function pick(){tell(UI_.take,{ask:gifts().map(q=>[q.n,()=>{gift(q.i);Lore._.hang(1);unfold()}])})}
// they have come, all three, with a pot. Then you sleep until the day after
const who=k=>Family.get(g().who[k]);
function soup(){const k=kn();if(!k||k.s!=='soup')return;tell(W('kettle.after.sitters'),{end:ok=>{if(!ok||k.s!=='soup')return;k.s='bed';flag('soup');G.hp=G.maxHp;UI.hearts();Juice.sound('eat');for(const q of KEYS_){const p=who(q);if(p){p.met=1;p.love=Math.min(10,p.love+1);flag(q+'.first')}}bed()}})}
function bed(){const k=kn(),l=G.land;if(!k||k.s!=='bed'||Game.busy)return;Game.busy=true;G.me.go=null;Juice.sound('sleep');Game.nights(2,1.4,()=>{if(G.deep)Game.toTop();k.s='up';G.hp=G.maxHp;UI.hearts();G.me.x=l.pod[0];G.me.y=l.pod[1]+1.2;G.me.dir=0;people();Family.where=null;save();setTimeout(()=>Game.fadeTo(0,1.6,()=>{Game.busy=false;Juice.sound('morning')}),Game.manual?0:400)})}
function up(){const k=kn();tell(W('kettle.after.nextday'),{end:()=>{if(k.s==='up'){k.s='done';k.dn=G.day;save()}}})}
// ---- 7 the gift. Its first half fills up, its second waits until it is full, and no seed ever waits for that by itself
// what each folded thing turns out to do: [waits for, takes in, then when it is full: does, to, and then, to, how much]
const GIFT={hinge:['passer-by','the cause','swap places','own kind','open','plants around',2],lake:['watered','water','wet','plants around','drop nectar','ground',3],thursday:['dawn','light','grow','plants around','play a note','people',2],stair:['passer-by','the cause','bounce','people','light','ground',2],lamp:['dusk','light','light','plants around','warm','people',3],aunt:['animal near','the cause','lure','animals','put to sleep','animals',2],arch:['gust','the cause','slow','people','light','ground',2],knot:['touched','the cause','tie a thread','own kind','grow','own kind',2],door:['passer-by','the cause','swap places','animals','play a note','people',2],weather:['rain','water','mist','plants around','wet','ground',3],seed:['dry spell','ground','wake the ground','ground','wet','plants around',2],nothing:['night','light','close','plants around','play a note','people',1]};
const BODY={hinge:['ladder','bone','spirals','squares','half and half','held stones'],lake:['bowl','glass','cups','ribbons','glowing veins','dew'],thursday:['wheel','striped','moons','coins','dawn','drifting leaves'],stair:['spiral stair','white bark','plumes','feathers','silver','mist'],lamp:['cage','glass','paper lamps','coins','dusk','small lights'],aunt:['umbrella','braid','bells','lace','rose','threads'],arch:['arch','bone','trumpets','split leaves','gold edge','held stones'],knot:['knot','vine','tassels','curls','stripes','threads'],door:['bridge','striped','stars','squares','ink','small lights'],weather:['cloud','strings','bells','ribbons','frost','mist'],seed:['towers','coral','berries','star leaves','rainbow','seed fluff'],nothing:['curtain','glass','no flowers','lace','silver','nothing']};
const HUE={hinge:84,lake:188,thursday:52,stair:210,lamp:262,aunt:340,arch:36,knot:120,door:280,weather:200,seed:20,nothing:160};
// three of the twelve, always the same three in one family's story
const gifts=()=>{const s=g(),all=(dig('trip.gifts')||[]).filter(q=>GIFT[q.id]);if(!s.offer||s.offer.some(id=>!GIFT[id])){const r=new Rng((G.lands[0].seed||1)*13+7),a=(all.length>=3?all.map(q=>q.id):Object.keys(GIFT));s.offer=[];while(s.offer.length<3)s.offer.push(a.splice(r.int(a.length),1)[0])}return s.offer.map((id,i)=>{const w=all.find(q=>q.id===id)||{n:id,x:''};return{i,id,n:w.n,x:w.x}})};
const habit=id=>{const[a,b,c,d,e,f,m]=GIFT[id];return[{on:a,to:b,do:'store and let go',amt:1,cost:'no seeds'},{on:'full',to:d,do:c,amt:m,then:{do:e,to:f}}]};
function make(i){const q=gifts()[i],k=kn(),par=SP(k&&k.sp)||G.species[0],n=BODY[q.id],seed=(G.lands[0].seed%997)*10+i,b={plan:n[0],stem:n[1],top:n[2],leaf:n[3],skin:n[4],extra:n[5],size:'head',seed},ok=typeof Odd!=='undefined'&&Odd.ok(b),hab=typeof Habit!=='undefined'?habit(q.id).filter(Habit.ok):[];
 return{name:q.n,note:q.x,rule:hab.map(Habit.say).join(' '),genes:[],parent:par.id,rar:3,count:0,best:0,day:G.day,look:{...par.look,hue:HUE[q.id],bloom:(HUE[q.id]+150)%360,seed,gen:(par.look.gen||0)+1,flowers:1,odd:ok?b:undefined},hab,...(ok?{body:b}:{}),gift:q.id,ai:false}}
function gift(i){const s=g();if(s.gift||!(i>=0&&i<3))return false;const q=addSpecies(make(i));s.gift={i,k:q.gift,id:q.id,d:G.day,shown:0};if(typeof Mutate!=='undefined'&&Mutate.enlist)try{Mutate.enlist(q)}catch(e){}G.inv.trims.push(q.id,q.id);UI.sig='';return true}
function show(){const s=g();if(!s.gift||s.gift.shown)return;s.gift.shown=1;const q=SP(s.gift.id);if(q){Juice.sound('reveal',2);UI.card({kind:'species',s:q})}}
// if every last one has died, the Sitters kept a cutting
function guard(){const s=g();if(!s.gift||!s.gift.shown)return;const q=SP(s.gift.id),k=s.gift.id;if(!q||q.gift!==s.gift.k){const n=addSpecies(make(s.gift.i));s.gift.id=n.id;G.inv.trims.push(n.id);return}q.rar=3;if(s.gift.d>=G.day-2||G.inv.trims.includes(k)||s.gift.back>G.day-6)return;for(const l of G.lands){for(let i=0;i<l.N;i++)if(l.live[i]===k)return;for(const p of l.plots.values())if(p.sp===k)return}s.gift.back=G.day;G.inv.trims.push(k);UI.sig=''}
// ---- 8 again, at most once in a season
const SEASON=12;
function second(p){const s=g(),t=s.trip;if(!t||busy||!grown())return;const a=s.at[p.sit];if(a)clear(a[0],a[1]);Juice.sound('pour');
 if(G.day-t.d<SEASON){G.hour=Math.min(23.4,G.hour+1.5);tell(W('kettle.after.headache'));return}
 go(0,()=>{t.d=G.day;t.n++;G.hour=Math.min(23.9,G.hour+1/60);light();save()})}
// ---- 9 the choice and the endings. Called from src/lore.js
const TALLY={stop:188,turn:205,teach:0},tally=k=>g()&&saw('rm5-tally')&&k in TALLY?String(TALLY[k]):'';
// what the drawer does, put in before the last line; and the empty chair, after everything
const ending=(k,L)=>{const a=W('endings.'+k).map(t=>fill(t));if(!a.length||!L.length)return L;const up=n=>G.people.some(p=>p.lore===n&&!p.dead);return[...L.slice(0,-1),...a,L[L.length-1],...(up('marit')&&up('bettany')?W('endings.last'):[])]};
const chair=()=>g()&&g().trip?W('endings.chair'):[];
// ---- 10 what stands there, what is under the hand
const A=(k,f)=>()=>Atlas.get('sit_'+k,f);
const ART={fire:A('fire',()=>mk(26,16,p=>{for(let i=0;i<9;i++){const a=i/9*TAU;p.ball(13+Math.cos(a)*9.4,9+Math.sin(a)*4.6,2.7,2.2,M.stone,{z:3+Math.sin(a)*4})}p.stroke([[7,11],[18,7]],1.6,1.4,M.wood,{z:3});p.stroke([[8,7],[18,11]],1.6,1.4,M.wood,{z:4})})),
 flask:A('flask',()=>mk(16,16,p=>{p.rect(2,4,6,11,'#4f6b4a',{z:4,t:.1});p.rect(3,1,4,4,'#c9c4b6',{z:6,t:.5});p.rect(10,10,5,5,M.cream,{z:4,t:.3});p.rect(11,10,3,1,'#5a3a28',{z:6,flat:1})})),
 stool:A('stool',()=>mk(18,11,p=>{p.rect(3,5,2,6,M.wood,{z:1,t:-.5});p.rect(13,5,2,6,M.wood,{z:1,t:-.5});p.rect(1,2,16,4,M.wood,{z:4,t:.3})})),
 wenna:A('wenna',()=>mk(30,30,p=>{p.rect(1,14,28,15,M.wood,{z:3,t:-.3});p.rect(3,17,24,1,'#4a2f22',{z:5,flat:1});p.rect(3,23,24,1,'#4a2f22',{z:5,flat:1});const C=['#8a4a3a','#4f6b7a','#c8a24a','#5f7a4a','#6a5078'];for(let i=0;i<8;i++)p.rect(4+(i%2),12-i*1.4|0,i%3?12:10,2,C[i%5],{z:8+i,t:.2});for(let i=0;i<5;i++)p.rect(17+i*2,6+i%2,2,8,C[(i+2)%5],{z:8,t:.1});p.rect(6,19,9,3,M.cream,{z:6,t:.2})})),
 corin:A('corin',()=>mk(46,38,p=>{for(const x of[3,41])p.rect(x,4,3,34,M.wood,{z:2,t:-.4});p.rect(1,3,44,25,M.wood,{z:4,t:-.1});for(let i=0;i<8;i++){const x=3+i%4*10+(i%3),y=5+(i>>2)*11+(i%2);p.rect(x,y,9,9,M.cream,{z:7,t:.3});p.stroke([[x+2,y+7],[x+4,y+2],[x+7,y+3+i%3],[x+3,y+5]],.7,.6,'#3b3440',{z:9,flat:1});if(i===5){p.rect(x+1,y+3,7,4,'#6a7886',{z:10,flat:1});p.rect(x+3,y+4,2,2,'#c9473a',{z:11,flat:1})}}})),
 ruth:A('ruth',()=>mk(24,34,p=>{p.rect(10,8,3,26,M.wood,{z:2,t:-.3});p.stroke([[11,9],[17,6],[18,10]],1.3,1,M.iron||'#3a3a44',{z:4});p.rect(14,10,8,10,M.iron||'#3a3a44',{z:6,t:0});p.rect(15,12,6,6,'#ffd27a',{z:9,flat:1,e:.9});p.rect(1,25,13,8,M.wood,{z:6,t:.1});p.rect(1,25,13,2,M.wood,{z:8,t:.8});p.rect(6,27,3,3,M.brass,{z:9})})),
 pot:A('pot',()=>mk(22,20,p=>{p.ball(10,12,7.4,6.4,'#4a5058',{z:4,t:.1});p.rect(6,5,8,2,'#6a727c',{z:8,t:.5});p.ball(10,4,1.6,1.4,M.brass,{z:9});p.stroke([[16,12],[19,9],[20,6]],1.6,1.1,'#4a5058',{z:6});p.stroke([[4,8],[5,1],[15,1],[16,8]],.8,.8,'#2f343a',{z:2})})),
 cup:A('cup',()=>mk(11,9,p=>{p.rect(1,2,7,6,M.cream,{z:4,t:.3});p.rect(2,2,5,1,'#4a3524',{z:6,flat:1});p.stroke([[8,3],[10,4],[8,6]],.8,.7,M.cream,{z:3})})),
 rug:A('rug',()=>mk(22,17,p=>{p.ball(11,9,9.6,7.4,'#8f5a4a',{z:5,t:.1});for(let i=0;i<4;i++)p.stroke([[3+i*2,4+i*3],[18-i,5+i*3]],.8,.8,'#d8b98a',{z:9,flat:1});for(let i=0;i<7;i++)p.rect(3+i*2.4|0,15,1,2,'#d8b98a',{z:8,flat:1})})),
 bowl:A('bowl',()=>mk(12,8,p=>{p.ball(6,4,5.2,3.4,M.wood,{z:4,t:.2});p.rect(2,2,8,2,'#c98a3e',{z:8,flat:1})})),
 sign:A('sign',()=>mk(13,14,p=>{p.ball(6.5,6,5.8,5.2,M.cream,{t:1});p.stroke([[4,10],[2.6,13]],1.4,.4,M.cream,{t:.6});p.stroke([[4,5],[5.6,7],[7.2,5],[9,7]],.8,.8,'#3f6a8a',{z:30,flat:1})}))};
const put=(s,x,y,o={})=>GL.sprite(s,x*TS,y*TS,{sink:0,...o});
function draw(l,w){if(!G.sit||l.deep||l.kind)return;const t=w.t,n=w.night||0,s=g(),see=(x,y)=>x>w.x0-4&&x<w.x1+4&&y>w.y0-3&&y<w.y1+5;
 for(const k of KEYS_){const a=s.at[k];if(!a||a[2]!==l.n||!see(a[0],a[1]))continue;const x=a[0]+.5,y=a[1]+.75;
  put(ART[k](),x+(k==='corin'?.1:k==='wenna'?1.2:1.5),y-1,{solid:1});put(ART.stool(),x-1.75,y-.02,{z:(y-.3)*TS});put(ART.stool(),x+1.8,y+.02,{z:(y-.3)*TS});put(ART.flask(),x-.75,y+.55);
  put(ART.fire(),x,y+.3);put(prop('fire',(t*9|0)%4),x,y+.1,{s:.62,glow:1,z:(y+.32)*TS});const f=1+Math.sin(t*9)*.05+Math.sin(t*15.7)*.04;GL.light(x*TS,(y-.3)*TS,96*f,[1,.58,.26],(.3+.5*n)*f,0,14);if(k==='ruth')GL.light((x+2)*TS,(y-1.6)*TS,50,[1,.8,.5],.25+.45*n,0,16)}
 const k=s.k;if(k&&here(l)&&see(l.fire[0],l.fire[1])){const[fx,fy]=l.fire,a=Family.act.get(k.p);
  if((k.s==='cold'&&evening()||k.s==='pot'||k.s==='cup'&&G.hour<6)&&a&&!a.in&&Math.hypot(a.x-fx,a.y-fy)<4){put(ART.rug(),a.x+(a.flip?-.1:.1)+(k.s==='cold'?Math.sin(t*31)*.012:0),a.y+.12,{z:a.y*TS+3});if(k.s==='cold')put(ART.sign(),a.x+.6,a.y-2.5+Math.sin(t*2)*.07,{flat:1,z:(a.y+3)*TS})}
  if(k.s==='pot'||k.s==='cup'||k.s==='wake'){put(ART.pot(),fx,fy-(k.s==='pot'?.25:-.55)+0,k.s==='pot'?{z:fy*TS+6}:{});}
  if(k.s==='cup'){const c=cupAt(l);put(ART.cup(),c[0],c[1]);GL.light(c[0]*TS,(c[1]-.3)*TS,26,[1,.9,.7],.35+.15*Math.sin(t*2.4)+n*.3,0,6)}
  if(k.s==='wake'||k.s==='soup'){const b=Family.act.get(s.who.corin||s.who.wenna);if(b&&!b.in){put(ART.bowl(),b.x+(b.flip?-.62:.62),b.y-.35,{z:b.y*TS+4});if(k.s==='soup')put(ART.sign(),b.x+.6,b.y-2.5+Math.sin(t*2)*.07,{flat:1,z:(b.y+3)*TS})}}}}
const cupAt=l=>[l.fire[0]-1.25,l.fire[1]+.95];
function thing(o,l){if(!G.sit||l.deep||l.kind||busy)return null;const s=g(),k=s.k;
 if(k&&here(l)){if(k.s==='cup'){const c=cupAt(l);if(Math.abs(o.wx-c[0])<.6&&Math.abs(o.wy-c[1]+.3)<.6){const w=UI_.cup;return{t:'sit',own:me,q:'cup',x:c[0],y:c[1]+.4,name:w[0],sub:w[1]||''}}}
  if(k.s==='cold'&&evening()){const a=Family.act.get(k.p);if(a&&!a.in&&Math.abs(o.wx-a.x)<.9&&o.wy<a.y+.4&&o.wy>a.y-2.6)return{t:'person',own:me,q:'cold',a,p:a.p,x:a.x,y:a.y,name:a.p.name,sub:Family.role(a.p)}}}
 const u=s.turn;if(u&&u.n===l.n&&l.live[u.i]===u.id&&(!k||k.s!=='done'||G.day-k.dn<2)){const x=u.i%l.W+.5,y=(u.i/l.W|0)+.9,h=Math.min(4,Flora.height?Flora.height(SP(u.id).look):1.5);if(Math.abs(o.wx-x)<.8&&o.wy<y+.2&&o.wy>y-h){return{t:'sit',own:me,q:'turn',x,y,name:SP(u.id).name,sub:UI_.turn}}}
 if(Family.where===l)for(const a of Family.near){if(a.in||!a.p.sit)continue;if(Math.hypot(o.wx-a.x,(o.wy-(a.y-1.2))*.62)<.95)return{t:'person',own:me,q:'sit',a,p:a.p,x:a.x,y:a.y,name:a.p.met?a.p.name:'Somebody',sub:a.p.met?a.p.job:UI_.sit}}
 return null}
function act(T){if(busy)return;if(T.q==='cup')return drink();if(T.q==='turn'){Juice.rustle&&Juice.rustle(g().turn.i,1);return Juice.sound('shake',0)}
 const a=T.a,p=T.p;a.hold=60;a.mv=0;a.say=G.time;Juice.sound('talk',Family.pitch(p));if(T.q==='cold')return speak(p,W('kettle.before.cold'),{sub:Family.role(p),mood:'worried',end:ok=>ok&&setTimeout(()=>tell(W('kettle.before.fire'),{ask:[[UI_.kettle,()=>kettle(p)]]}),0)});
 chat(p)}
function morning(l){const s=g();if(!s)return;const k=s.k;people();
 if(s.turn&&G.day-(s.trip?s.trip.d:0)>6)s.turn=null;guard();for(const q of G.lands)hold(q);if(due()&&l&&!line())patch(l);Family.where=null}
function tick(l,dt){const s=g();if(!s||!G.people||!G.self||typeof Lore==='undefined')return;if(busy)return;if(fresh)ready();
 if((hintT-=dt)<0){hintT=1;if(KEYS_.some(k=>!s.who[k]&&G.lands.some(q=>q.n===DEF[k].land)))people();if(!l.deep&&!l.kind&&KEYS_.some(k=>DEF[k].land===l.n&&!s.at[k]))hold(l);
  for(const a of Family.near||[]){const q=a.go;if(q&&q.pose&&!a.pose&&!a.mv&&!a.in&&(a.p.sit||s.k&&a.p.id===s.k.p)&&Math.hypot(a.x-q.x,a.y-q.y)<.3){a.pose=q.pose;a.dir=q.dir||0;a.flip=!!q.flip}}
  const k=s.k;if(k&&!UI.open&&!UI.talking&&!Game.busy){if(k.s==='wake')wake();else if(k.s==='bed')bed();else if(k.s==='up')up();else if(k.s==='soup')show()}}
 kettleTick(l,dt)}
function goal(p,l,sl,was){const s=G.sit;if(!s||!l||l.kind)return was();const k=s.k;
 if(k&&here(l)){const[fx,fy]=l.fire;if(p.id===k.p&&(k.s==='cold'&&evening()||k.s==='pot'||k.s==='cup'&&G.hour<6))return{x:fx-2.3,y:fy+.3,pose:'sit',dir:2,flip:false};if(p.sit&&/wake|soup/.test(k.s)){const q={wenna:[2.3,.3,2,1],corin:[-1.5,-1.15,0,0],ruth:[1.5,-1.15,0,0]}[p.sit];return{x:fx+q[0],y:fy+q[1],pose:'sit',dir:q[2],flip:!!q[3]}}}
 if(p.sit&&DEF[p.sit].land===l.n){const q=seat(p.sit);if(q)return q}
 const r=was();if(Family.age(p)<20&&!r.in&&young(r.x,r.y,l))return{...r,in:1};return r}
const wrap=(o,k,f)=>{const q=o[k];if(q)o[k]=function(...a){return f((...b)=>q.apply(o,b.length?b:a),...a)}};
function join(){if(typeof Family==='undefined')return;
 wrap(Family,'talk',(was,p)=>said(p,was(p)));
 wrap(Family,'fireLine',(was,id,o)=>{const p=Family.get(id);if(G.sit&&p&&!p.sit&&Family.age(p)>=20&&(has('soup')||saw('rm5-tally'))&&rnd()<.22){const w=theory(p)||(p.lore?'':opinion(p));if(w)return w}return was(id,o)});
 if(typeof Habit!=='undefined'&&Habit.pose)wrap(Habit,'pose',(was,l,i)=>{const r=was(l,i),u=G.sit&&G.sit.turn;if(!u||u.i!==i||u.n!==l.n||l.live[i]!==u.id)return r;const q=r||{dx:0,dy:0,hide:false,o:{}};q.o.flip=u.to<0;q.o.jolt=(q.o.jolt||0)+u.to*3;return q})}
join();
const me={init,morning,tick,draw,thing,do:act,tally,ending,chair,SEASON,
 get state(){return G.sit},_:{W,GIFT,DEF,gifts,make,habit,gift,due,line,patch,cold,kettle,drink,wake,soup,bed,second,short,walker,upNext,guard,cupAt,get busy(){return busy}}};
return me})();
if(typeof module!=='undefined')module.exports=Sitters;
