// ---------- words. Until data/lore/why-talk.js is there, plain labels stand in for them
const w=(path,or)=>{let o=D();for(const k of path.split('.')){if(o==null)return or;o=o[k]}return o===undefined||o===null||o===''?or:o},pick=(a,k)=>Array.isArray(a)?a.length?a[Math.floor(hash2(k*13+5,a.length*7+3)*a.length)%a.length]:'':a||'',
 fill=(t,o)=>String(t||'').replace(/\{(\w+)\}/g,(m,k)=>o[k]===undefined?m:o[k]);
const ASK=[['yes','Yes.'],['no','No.'],['already','I already am.'],['whatfor','What for?']];
const read=n=>!!(st().f[n]&&st().f[n].r),full=n=>{const f=st().f[n];return!!(f&&f.s&&f.p&&f.n)},touch=n=>st().f[n]=st().f[n]||{};
const count=()=>{let c=0;if(st())for(let n=1;n<41;n++)if(full(n))c++;return c},readN=()=>Object.values(st().f).filter(f=>f.r).length;
// has a small lid been opened yet? Everything below waits for this
const box=()=>!!(st()&&st().box);
// ---- 3 reading and marking
function page(n){const q=who(n),f=touch(n),pg=[].concat(q.page||'The page is too wet to read.').slice();
 // number seventeen got further than the others. Somebody answers, if you have done something for no reason that day
 if(n===17&&w('seventeen.yes')){if(f.ink===undefined&&st().idle===G.day)f.ink=G.day;if(f.ink)pg[pg.length-1]+='\n'+w('seventeen.yes')}
 const id='why_'+n;LORE.by[id]={id,k:'note',act:LANDN(n)+1,th:'land',t:'',x:pg,by:q.name||'',paper:pg.join('').length>330||n%3===0?'exercise':'note'};
 if(!f.r)f.r=G.day;Lore.open(id);delete G.lore.seen[id];
 if(n===17&&f.ink){const go=()=>{const e=[...document.querySelectorAll('.lpaper .ltx p')].filter(e=>e.textContent===w('seventeen.yes'))[0];if(e)e.style.cssText='font-family:Georgia,serif;font-style:italic;color:#2b3c66;font-size:1.25em'};go();const m=$('#menu');if(m&&!m._why){m._why=1;m.addEventListener('mousedown',()=>setTimeout(go,0),true)}}
 return id}
const LAB=k=>w('near.mark.'+({stone:0,plant:1,name:2}[k]),{stone:'Set a stone',plant:'Plant ours here',name:'Say the name'}[k]);
const ours=()=>{const s=(typeof curSeed==='function'&&curSeed())||1;return SP(s)?s:1};
function mark(n,k,by){const f=touch(n),l=G.land,a=st().at[n],q=who(n);if(!a||!box())return'';const here=l.n===LANDN(n)&&!G.deep;let t='';
 const puff=j=>{const[dx,dy]=markAt(j);return[a[0]+.5+dx,a[1]+dy]};
 if(k==='stone'&&!f.s){f.s=G.day;if(here){Juice.sound('place',2);Juice.dust(...puff('stone'),9,'#947f7e')}t=q.stone||''}
 if(k==='plant'&&!f.p){f.p=[by?1:ours(),G.day];if(here){Juice.sound('plant');Juice.dust(...puff('plant'),6,'#7a5a4a')}}
 if(k==='name'&&!f.n){f.n=G.day;if(here)Juice.sound('ui',1);t=q.name||''}
 if(by)f.by=by;if(full(n)&&!f.d){f.d=G.day;const c=count(),m=w('marked.'+c);if(m&&!by)t=m;if(c===40&&!st().all)st().all=G.day}
 return t}
let after=0;
const look=n=>{const q=who(n),f=st().f[n]||{};if(full(n)&&f.r&&!f.by)return w('near.done','')+(q.stone?'\n'+q.stone:'');return q.lies||w('near.camp','')||'Scrap.'};
function visit(n){if(n===DOOR)return door();const q=who(n),f=touch(n),s=st();if(!f.d1)f.d1=G.day;
 // the first heap is gone through slowly, one thing at a time. After that you know what you are looking for
 const S_=[].concat(w('near.search',[]));if(!s.srch)s.srch=n;let k=s.srch===n&&!f.r&&!f.q?-1:S_.length;
 const go=()=>{k++;if(k===0)return Lore.talk({n:'',say:w('near.scrap','Scrap.'),whole:1,ask:[['Search it',go]]});if(k<=S_.length)return Lore.talk({n:'',say:S_[k-1],whole:1,ask:k<S_.length?[['Go on',go]]:opts()});f.q=1;again(look(n))};
 const opts=()=>{f.q=1;const a=[[f.r?w('near.again','Read it again'):w('near.read','Read the page'),()=>{UI.untalk();page(n);after=n}]];for(const k of['stone','plant','name'])if(!f[k[0]]&&(k!=='name'||f.r))a.push([LAB(k),()=>again(mark(n,k)||look(n))]);return a},
 again=t=>Lore.talk({n:f.r?q.name||'':'',say:t||'...',whole:1,ask:opts()});if(k<0)go();else again(look(n))}
const onHeap=(l,o)=>{for(const n of ofLand(l.n)){const a=st().at[n];if(a&&Math.abs(o.wx-a[0]-.5)<1.7&&o.wy-a[1]-1<.7&&o.wy-a[1]-1>-1.1)return n}return 0};
function hit(o,l){const s=st();if(!s||l.deep||l.kind||l.n>4)return 0;if(l.n===4&&s.at[DOOR]){const a=s.at[DOOR],dy=o.wy-a[1]-1;if(Math.abs(o.wx-a[0]-.5)<1.1&&dy<.3&&dy>-2.9)return DOOR}
 const h=onHeap(l,o);if(h)return h;for(const n of ofLand(l.n)){const a=s.at[n];if(!a)continue;const dx=o.wx-a[0]-.5,dy=o.wy-a[1]-1;if(Math.abs(dx)>7||dy<-4||dy>2)continue;for(const q of campOf(n)){const I=ITEM[q[0]];if(Math.abs(dx-q[1])<Math.min(1.3,I[0]/TS*.45)&&dy<q[2]+.25&&dy>q[2]-Math.min(2.6,I[1]/TS*.9))return n}const f=s.f[n]||{};if(f.s){const q=markAt('stone');if(Math.abs(dx-q[0])<.6&&dy<q[1]-.4&&dy>q[1]-2.2)return n}}return 0}
const dusty=()=>{const t=w('near.before','Scrap. Dusty.').split('. ');return[t[0].replace(/\.$/,''),(t[1]||'').replace(/\.$/,'')]};
function thing(o,l){if(l.kind==='vault')return bedThing(o,l);if(!st()||l.deep||l.kind)return null;const h=homeThing(o,l);if(h)return h;if(l.n>4)return null;const n=box()?hit(o,l):onHeap(l,o);if(!n)return null;const a=st().at[n],f=st().f[n]||{},T={t:'why',own:Why,n,x:a[0]+.5,y:a[1]+2.1};
 if(!box()){const[t,u]=dusty();return{...T,plain:1,name:t,sub:u}}
 return{...T,name:n===DOOR?'A door':f.r&&who(n).name||dusty()[0],sub:n===DOOR?'Look':full(n)?'':'Look closer'}}
// once you have done a few, somebody else has seen, and goes out by themselves
const KEEP={17:1,40:1};
function helpers(){const s=st(),c=count();if(s.job){if(G.day>s.job.d){finish(s.job);s.job=null}return}if(c<5||G.day-(s.hd||0)<2)return;const l=G.land;if(!l||l.n>4)return;if(hash2(G.day,c+9)>clamp(.25+c*.02))return;
 const left=ofLand(l.n).filter(n=>!full(n)&&!KEEP[n]&&s.at[n]);if(!left.length||Object.values(s.f).filter(f=>f.by).length>=16)return;
 const F=(G.people||[]).filter(p=>p.id!==G.self&&p.land===l.n&&!p.sit&&Family.age(p)>=16&&(p.met||p.mum===G.self||p.dad===G.self));if(!F.length)return;const p=F[Math.floor(hash2(G.day,31)*F.length)],n=left[Math.floor(hash2(7,G.day)*left.length)];s.hd=G.day;s.job={n,id:p.id,d:G.day}}
function finish(j){for(const k of['stone','plant','name'])mark(j.n,k,j.id);const s=st();(s.hq=s.hq||[]).push([j.id,j.n,G.day]);if(s.hq.length>6)s.hq.shift()}
// where they stand while they do it, if you happen to pass
function walkers(l){const j=st().job;if(!j||l.deep||l.kind||l.n!==LANDN(j.n)||G.hour<9||G.hour>17.5)return;const a=st().at[j.n],p=Family.act.get(j.id);if(!a||!p||p.in)return;if(!Family.near.includes(p)&&Math.hypot(G.me.x-a[0],G.me.y-a[1])>16)return;const[dx,dy]=markAt('stone'),x=a[0]+.5+dx-.9,y=a[1]+dy+.35;if(Math.hypot(p.x-x,p.y-y)<1.2){p.wait=2;p.dir=2;p.flip=false;if(!j.t)j.t=G.time;if(G.time-j.t>6)mark(j.n,'stone',j.id);if(G.time-j.t>13)mark(j.n,'plant',j.id);if(G.time-j.t>18){finish(j);st().job=null}}else{p.tx=x;p.ty=y;p.wait=0;p.pose=''}}
// ---- 4 the records: the first morning, a day spent doing nothing, a crooked plant that was kept, a stone
function odd(){const S=G.species||[];return S.filter(s=>s.parent>0&&s.day).map(s=>({s,v:(s.rar||0)*1.2+((s.hab||[]).length?1.4:0)+(s.body?1.6:0)+(s.unk?1.5:0)+(s.count>0?1:-1.5)+(s.best>30?.6:0)+hash2(s.id,41)})).sort((a,b)=>b.v-a.v).slice(0,3).map(q=>q.s).sort((a,b)=>a.day-b.day)}
function log(){const s=st();if(!s)return[''];const T=w('log',{}),out=[[0,T.first||'Day 1. One bed, opened. One person, standing. One plant, held.']],O=[].concat(T.odd||'Day {day}. Item: one {plant}, kept.'),Z=[].concat(T.stone||[]);
 for(const d of s.none.slice(-4))out.push([d+.2,fill(pick(T.nothing,d)||'Day {day}. *Nothing.*',{day:d})]);
 odd().forEach((q,i)=>out.push([q.day,fill(O[i%O.length],{day:q.day,plant:q.name})]));
 if(Z.length)Object.keys(s.f).filter(n=>s.f[n].s&&!s.f[n].by).sort((a,b)=>s.f[a].s-s.f[b].s).slice(0,2).forEach((n,i)=>out.push([s.f[n].s+.1,fill(Z[i%Z.length],{day:s.f[n].s,who:who(+n).name||''})]));
 out.sort((a,b)=>a[0]-b[0]);const L_=[T.head,...out.map(q=>q[1]),...[].concat(T.foot||[])].filter(Boolean),pg=[];let cur='',k=0;for(const t of L_){if(k>=4||cur.length+t.length>430){pg.push(cur);cur='';k=0}cur+=(cur?'\n':'')+t;k++}pg.push(cur);return pg}
const enter=()=>{if(typeof LORE_ADD!=='function'||typeof LORE==='undefined'||!LORE.by||LORE.by.why_log)return;const e={id:'why_log',main:1,act:5,th:'server',k:'log',room:'last',by:'ALMANAC'};if(LORE.by['why-box'])e.need='why-box';Object.defineProperty(e,'x',{get:log,enumerable:true});Object.defineProperty(e,'t',{get:()=>'The log',enumerable:true});LORE_ADD([e])};
enter();
// ---- 5 being asked straight out. Three times in a life, by different people
function canAsk(k){const s=st();if(!s||!box()||s.said[k])return false;if(k==='room')return true;if(G.day-Math.max(-99,...Object.values(s.said).map(q=>q.d))<6)return false;return readN()>=2||k==='ruth'&&(G.lands||[]).length>3}
const question=k=>({q:pick(w('ask.'+k+'.q',''),1)||'Would you help them, if they asked?',a:ASK.map(([a,t])=>[a,(w('askb',[]).find(q=>q[0]===a)||[a,t])[1]])});
function answer(k,a){const s=st();if(!s||s.said[k])return'';s.said[k]={a,d:G.day,g:G.gen||1,by:G.self};return pick(w('ask.'+k+'.a.'+a,''),G.day)}
const lean_=()=>{const s=st(),A=Object.values(s.said).map(q=>q.a),c=k=>A.filter(a=>a===k).length,n=c('no')+(s.card.s==='taken'||s.card.s==='turned'||s.card.gift?1.5:0),y=c('yes'),al=c('already'),wf=c('whatfor'),m=Math.max(n,y,al,wf);if(!m||y&&y===n)return'neither';return m===n?'refuse':m===y?'help':m===al?'already':'whatfor'};
// years later somebody says it back to you. A year is forty-eight days
function quote(p,peek){const s=st();if(!s||!p||!box())return'';const ks=Object.keys(s.said).filter(k=>G.day-s.said[k].d>=48&&!(s.qd&&s.qd[k+p.id]));if(!ks.length||G.day-(s.ql===undefined?-99:s.ql)<12)return'';const a=Family.age(p),kid=p.mum===G.self||p.dad===G.self,me=Family.me(),role=kid?'child':me&&me.mate===p.id?'mate':'friend';if(a<8)return'';for(const k of ks){const Q=w('quote',[]).filter(q=>[].concat(q.of||[]).includes(s.said[k].a)&&(!q.from||q.from===k)&&(!q.who||q.who==='any'||q.who===role)&&!(s.qs||[]).includes(q.say));if(!Q.length)continue;const q=Q[Math.floor(hash2(p.id,G.day)*Q.length)];if(!peek){(s.qs=s.qs||[]).push(q.say);(s.qd=s.qd||{})[k+p.id]=G.day;s.ql=G.day}return q.say}return''}
// how far along the staircase you are. People talk about the step you are on, once each
const stepN=()=>{const s=st(),r=readN(),A=Object.keys(s.said).length;return count()>=20?10:read(17)?9:s.none.length&&r>9?8:A>1?7:G.lore&&G.lore.seen&&G.lore.seen.why_log?6:r>=14?5:r>=9?4:r>=5&&s.list?3:r>=3?2:r?1:0};
function remark(p){const s=st();if(!box())return'';const a=Family.age(p),h=(s.hq||[]).find(q=>q[0]===p.id);
 if(h){s.hq=s.hq.filter(q=>q!==h);const H=w('help',[]).filter(q=>(q.need||0)<=count()&&!(s.hs||[]).includes(q.id));if(H.length){const q=H[Math.floor(hash2(p.id,h[1])*H.length)];(s.hs=s.hs||[]).push(q.id);return fill(q.say,{name:who(h[1]).name||'',n:h[1]})}}
 if(a<16)return'';const g=stepN();if(!g||hash2(p.id,G.day+3)>.45)return'';const L_=[].concat(p.lore?w('steps.'+p.lore+'.'+g,[]):w('villagers.'+g,[])),said=s.vs=s.vs||{};for(let i=0;i<L_.length;i++){const k=(p.lore||'v')+g+'.'+i;if(!said[k]){said[k]=G.day;return L_[i]}}return''}
const born=()=>{const m=Family.me();return!!(m&&(m.mum||m.dad))};
let ask_=null;
function talkOf(p,t){ask_=null;const s=st();if(!t||!s||!p)return t;const a=Family.age(p);
 // nobody has looked yet, and it is late in the story: a child wants to know. If there are no children, whoever is about
 if(!s.box&&(G.lands||[]).length>3&&s.dq!==G.day){const kids=(G.people||[]).some(q=>q.land===p.land&&q.id!==G.self&&Family.age(q)>=4&&Family.age(q)<14);if(kids?a>=4&&a<14:a>=14){s.dq=G.day;t.doing=w('door.q','What is the little door for?');t.mood='calm';ask_={id:p.id,k:'door'};return t}}
 if(!s.box||p.prob&&!p.prob.till)return t;
 if(p.lore==='bettany'&&born()&&!(s.bd||{})[G.self]&&w('steps.bettany.10')){const m=Family.me(),b=s.bw=s.bw||{};b[G.self]=b[G.self]||G.day;if((G.day-(m.born||0))%48<3||G.day-b[G.self]>12){(s.bd=s.bd||{})[G.self]=G.day;t.doing=w('steps.bettany.10');t.mood='happy';return t}}
 if(a>=4&&a<14&&canAsk('child')&&s.ka!==G.day&&hash2(p.id,G.day)<.6){t.doing=question('child').q;t.mood='calm';s.ka=G.day;ask_={id:p.id,k:'child'};return t}
 const r=remark(p)||(hash2(p.id+3,G.day)<.5?quote(p):'');if(r){t.doing=r;t.mood='calm'}return t}
function choices(p,show,bye){const q=ask_;if(!q||q.id!==p.id)return null;ask_=null;if(q.k==='door')return w('door.a',[['Shall we look?','']]).map(([l,r])=>Family.btn(l,()=>{found('asked');show([[r||'...']],'calm',[bye])}));
 return question('child').a.map(([k,l])=>Family.btn(l,()=>{const r=answer('child',k);show([[r||'...']],'calm',[bye])}))}
// the end has one more line, by what you have said over the years
let ends=0;
function endings(){if(ends||typeof LORE==='undefined'||!LORE.fix||!LORE.fix.ends)return;const F=LORE.fix.ends;ends=1;for(const k of['stop','turn','teach'])if(Array.isArray(F[k])){const base=F[k];Object.defineProperty(F,k,{configurable:true,enumerable:true,get(){if(!box())return base;const g=lean_(),t=w('end.'+k+'.'+g,'')||w('endmore.'+g+'.'+k,'');return t?base.concat([t]):base}})}}
// after the end the evening question still comes. Tonight you may ask it back
function radio(l){const s=st(),E=G.lore&&G.lore.end;if(!E||!box()||s.back||G.deep||G.hour<18||G.hour>20||G.day<=E.d||s.rd!==undefined&&G.day-s.rd<4||UI.open||UI.talking||Game.paused||UI.showing)return;s.rd=G.day;const f=face(),T=(say_,ask)=>Lore.talk({n:'The radio',face:f,say:say_,tone:380,slow:27,ask}),A=[].concat(w('radio.ans',['...'])),go=i=>T(A[i],i+1<A.length?[['...',()=>go(i+1)]]:undefined);
 T(w('radio.ask','Anything green?'),[['Yes.',()=>{Lore._.hang(1);UI.untalk()}],[w('radio.back','And up there?'),()=>{s.back=G.day;go(0)}]])}
const face=()=>{try{const a=artOf(Atlas.get('lore_ph1',()=>Lore._.ART.radio()),64);a.className='lph';return a}catch(e){return el('canvas')}};
// for the room: the shelf of people, and the card with you on it
const shelf=()=>{const c=count(),all=box()&&c===40,s=st()||{},B=[].concat(w('born',[]));return{n:c,all,new:all&&!s.shown,people:all?Array.from({length:40},(_,i)=>{const q=who(i+1);return{n:i+1,name:q.name||'',age:q.age,job:q.job||'',year:q.year,reason:q.reason||''}}):[],surprise:all&&!s.shown?[].concat(w('shelf.surprise',[])):[],me:st()&&born()?{born:true,card:'none',line:B[2]||B[0]||'',lines:B}:{born:false,card:'chosen',line:''}}};
const shelfSeen=()=>{if(box()&&count()===40)st().shown=G.day};
const CARD={take:'taken',turn:'turned',back:'shelf',gift:'',quiet:'',leave:''};
function card(k){const s=st();if(!s||!box())return{state:'shelf',lines:[],ask:[]};const c=s.card;let L_=[];if(k&&k in CARD){L_=[].concat(k==='gift'?w('card.back',[]):k==='back'?w('card.putback',[]):w('card.'+k,[]));if(CARD[k])c.s=CARD[k];if(k==='gift')c.gift=G.day;if(k==='quiet')c.q=G.day;if(k!=='leave')c.d=G.day}
 else L_=born()?[]:c.q?[].concat(w('card.later',[])):[pick(w('shelf.before',[]),G.day)].filter(Boolean);
 const lab=(k,t)=>[k,t],a=born()?[]:c.s==='shelf'?[lab('take','Take it'),lab('turn','Turn it face down')]:[lab('back','Put it back')];if(!born()&&c.d&&!c.q)a.push(lab('quiet','Please stop being pleased'));if(a.length)a.push(lab('leave','Leave it'));return{state:c.s,lines:L_,ask:a}}
