'use strict';
// ---------- family and neighbours. In one sentence each: get close to someone, put food on the table, children come and help. Tap a neighbour, pick a swap.
// Rules only; pictures are in village-draw.js, another look can take that file's place. Loads after family.js, food.js and works.js, before main.js.
// 1 who  2 what there is to do  3 one errand at a time  4 walking  5 the day, seen or not  6 being close, children  7 neighbours  8 swaps  9 joining on
// Only partner and children living at home work on the player's farm. Everybody else has a life of their own.
// Saved: p.vl={f seen while small,d day,n done that day,b carried,w trade,mk what they make,hv goods,as what others asked for,..}, G.vl={d0 day of the first other person,hi 1 once somebody has helped}
const Village=(()=>{
const mn=Math.min,mx=Math.max,hy=Math.hypot,fl=Math.floor,rd=Math.round,r2=v=>rd(v*100)/100;
const KIND=['pick','water','herd','make','cook','dig','build','hunt'];
const cfg={cap:38,share:.2,most:.6,from:7.8,to:17.4,close:5,near:22,child:.6,kids:4};
const v=p=>p.vl||(p.vl={f:{}}),age=p=>Family.age(p),F=()=>typeof Food!=='undefined'?Food:null,W=()=>typeof Works!=='undefined'?Works:null,g=()=>G.vl||(G.vl={});
// what the drawing listens to: (what, somebody's figure, more). Never called for what nobody can see
const on=[],tell=(e,a,o)=>{if(a)for(const f of on)f(e,a,o)};
// ---------- 1 who. Partner and own children under the same roof. Grown children too, until they find a house of their own
let hs=null,hsK='';
const me=()=>Family.me();
const house=()=>{const s=me();if(!s||!G.people)return[];const k=G.day+'|'+G.people.length+'|'+s.id+'|'+s.mate+'|'+s.home;if(hs&&hsK===k)return hs;hsK=k;return hs=G.people.filter(p=>!p.dead&&p.id!==s.id&&p.land===s.land&&(p.id===s.mate||(p.mum===s.id||p.dad===s.id)&&(s.home&&p.home===s.home||age(p)<20)))};
const ours=p=>house().includes(p);
const table=()=>{const f=F();try{return f&&f.table?f.table():null}catch(e){return null}};
const fed=()=>{const f=F();return f&&f.fed?f.fed():1};
// handfuls in a whole day. Grown ones manage about ten, a small child carries one thing
const could=p=>{const a=age(p),h=p.stats&&p.stats.hands||4;return a<3?0:a<8?1:a<12?4:a<20?7:a<68?10+rd((h-4)*.5):6},cap=p=>could(p)?mx(1,rd(could(p)*fed())):0;
// a family takes part of the work and always leaves the rest hanging for you
const share=()=>{let n=0;for(const p of house())n+=could(p)/10;return mn(cfg.most,n*cfg.share)};
// ---------- 2 what there is to do near the house, looked up once an hour
const favs=[];// functions (l,i) -> true: hands off this plant
const mark=(l,i)=>i===l.homeI||l._tn&&l._tn.has(i)||favs.some(f=>f(l,i));
let job=null;
const chores=l=>{const k=l.n+'|'+G.day+'|'+(G.hour|0);if(job&&job.k===k)return job;const o=job={k,ripe:[],dry:[],eggs:[],beasts:[],all:0,beds:0},f=F(),t=table(),hm=P_HOME(me()),h=t||hm||{x:l.home[0],y:l.home[1]},sh=share(),kinds=new Map(),r=cfg.near,
 // round the table, and round your first plant if that is not too far to walk: the house does not always stand beside the garden
 g0=l.homeI>0?{x:l.homeI%l.W,y:l.homeI/l.W|0}:h,gd=Math.abs(g0.x-h.x)<36&&Math.abs(g0.y-h.y)<28?g0:h,by=(x,y,d)=>hy(x-h.x,y-h.y)<d||hy(x-gd.x,y-gd.y)<d-6;
 if(f)for(let y=mx(1,fl(mn(h.y,gd.y)-r*.7));y<mn(l.H-1,mx(h.y,gd.y)+r*.7);y++)for(let x=mx(1,fl(mn(h.x,gd.x)-r));x<mn(l.W-1,mx(h.x,gd.x)+r);x++){const i=y*l.W+x,id=l.live[i];if(!id||l.age[i]<10||!by(x,y,r))continue;const s=SP(id),e=f.of(s);if(!e||e.q||!f.ripe(l,i,s))continue;o.all++;let q=kinds.get(id);if(!q)kinds.set(id,q=[]);q.push(i)}
 // some of every kind stays hanging for you, and the only plant of its kind is left alone
 for(const[id,q]of kinds){q.sort((a,b)=>hash2(a,G.day)-hash2(b,G.day));const n=q.length>1?mn(q.length-1,Math.ceil(q.length*sh)):hash2(q[0],G.day*5)<sh?1:0;if(SP(id).count!==1)for(const i of q.slice(0,n))if(!mark(l,i))o.ripe.push(i)}
 for(const p of l.plots.values())if(!p.wet&&!p.ready&&by(p.i%l.W,p.i/l.W|0,r+4)){o.beds++;if(hash2(p.i,G.day*3)<sh)o.dry.push(p.i)}
 if(Tend.on(l))for(let i=0;i<l.N;i++)if(l.live[i]&&!Tend.today(l,i)&&by(i%l.W,i/l.W|0,r+4)&&hash2(i,G.day*3)<sh)o.dry.push(i)
 if(f&&f.land)for(const q of f.land(l).h||[])if(q.id==='egg'&&by(q.x,q.y,r))o.eggs.push(q);
 for(const a of l.ex&&l.ex.herd&&l.ex.herd.a||[])if(a.fd!==G.day&&a.tr>10&&by(a.x,a.y,r)&&hash2(a.id||a.x*9|0,G.day)<sh+.2)o.beasts.push(a);return o};
const shore=(l,x,y)=>{let b=null,bd=15;for(let Y=mx(1,fl(y)-11);Y<mn(l.H-1,y+12);Y++)for(let X=mx(1,fl(x)-14);X<mn(l.W-1,x+15);X++)if(l.water[Y*l.W+X]){const d=hy(X-x,Y-y);if(d<bd){const s=side(l,X,Y,x,y);if(s){bd=d;b=[s[0],s[1],X+.5,Y+.6]}}}return b};
// where one stands to reach a tile: beside it, on free ground, not on a seedling and not in the player's way
const walk=(l,x,y)=>{if(!l.in(x,y))return false;const i=l.I(x,y);return!l.solid[i]&&!l.water[i]&&(!l.can[i]||!!l.live[i])&&!l.plots.has(i)&&!blocked(l,x,y)};
const side=(l,x,y,fx,fy)=>{let b=null,bd=1e9;for(const[a,c]of[[-1,0],[1,0],[-1,1],[1,1],[0,1],[0,-1]]){const X=fl(x)+a+.5,Y=fl(y)+c+.75;if(!walk(l,X,Y))continue;const d=hy(X-fx,Y-fy)+(c<0?3:0)+(l.live[l.I(X,Y)]?1.2:0)+(G.me&&l===G.land&&!G.deep&&hy(X-G.me.x,Y-G.me.y)<1.2?5:0);if(d<bd){bd=d;b=[X,Y]}}return b};
const total=t=>t?t.has.reduce((n,q)=>n+q[1],0):0,takenBy=new Map();
const free=k=>!takenBy.has(k),claim=(q,k)=>{takenBy.set(k,q);(q.cl=q.cl||[]).push(k)};
// ---------- 3 one errand at a time: a few steps, each a place, a pose, and what the hands do there. a is the figure if somebody can see it, else null
const who=(p,a)=>{if(a)return{id:p.id,x:a.x,y:a.y};const t=table()||{x:-99,y:-99};return{id:p.id,x:t.x,y:t.y,far:1}};
const lay=(p,a,id,n)=>{const b=board(G.land),t=table();return b?W().put(b,id,n,who(p,a))||0:t?t.put(id,n)||0:0},fetch_=(p,a,id,n)=>{const b=board(G.land),t=table();if(b&&b.s.some(q=>q[0]===id)){const r=W().take(b,who(p,a),id,n);return r?r.n:0}return t?t.take(id,n)||0:0};
const bag=(p,id,n)=>{const q=v(p),b=q.b=q.b||{};b[id]=(b[id]||0)+n},shows=p=>{const b=v(p).b;return b?Object.keys(b)[0]:null};
// everything in the arms goes onto the table; what does not fit is laid beside it
const unload=(p,a)=>{const q=v(p),b=q.b,t=table();if(!b)return;delete q.b;for(const id in b){const n=lay(p,a,id,b[id]);if(n<b[id]&&F()&&F().into&&t)F().into(G.land,t.x+.5,t.y+1.6,id,b[id]-n,1);tell('lay',a,{id,n:b[id]})}};
const board=l=>W()&&W().list(l).find(b=>b.t==='table');
const toTable=(l,p,q)=>{q.st.push({at:a=>{const t=table(),b=board(l);if(!t)return null;if(b&&W().stand){const s=W().stand(b,a||{x:t.x,y:t.y+2});if(s)return[s.x,s.y]}return side(l,t.x,t.y,a?a.x:t.x,a?a.y:t.y+2)},get face(){const t=table();return t?[t.x+1,t.y+.4]:[0,0]},t:.7,do:a=>unload(p,a)});return q};
const saw=(a,k)=>a&&watch(k,a.p,a.x,a.y);
// a full table means: enough for today. What is caught up at dawn leaves room, so that there is something to do and to see in the day
let full=20;
const E={
 // what hangs ripe
 pick(l,p,c,x,y){const t=table();if(!t||total(t)>=full)return null;const L=c.ripe.filter(i=>free(i)&&F().ripe(l,i)).sort((a,b)=>hy(a%l.W-x,(a/l.W|0)-y)-hy(b%l.W-x,(b/l.W|0)-y));if(!L.length)return null;const q={k:'pick',st:[]},a0=age(p),n=a0<12?1:a0<20?2:3,i0=L[mn(L.length-1,fl(hash2(p.id,(v(p).n||0)+G.day*9)*4))],D=i=>hy(i%l.W-i0%l.W,(i/l.W|0)-(i0/l.W|0));
  for(const i of L.sort((a,b)=>D(a)-D(b)).slice(0,n)){if(D(i)>7)break;claim(q,i);const s=SP(l.live[i]),e=s&&F().of(s),X=i%l.W+.5,Y=(i/l.W|0)+.6;q.st.push({n:1,at:a=>side(l,X,Y,a?a.x:X,a?a.y:Y+3),face:[X,Y],pose:e&&(e.p==='root'||e.p==='gourd')||s&&Flora.height(s.look)<1.3?'low':'reach',t:1.9,do:a=>{const s=SP(l.live[i]);if(!s||!F().ripe(l,i,s))return;const r=F().crop(l,i);if(!r)return;bag(p,r.id,r.n);tell('pick',a,{i,id:r.id,n:r.n,x:X,y:Y,root:e&&e.p==='root'});saw(a,'pick')}})}return toTable(l,p,q)},
 egg(l,p,c){const t=table();if(!t||total(t)>=22)return null;const h=c.eggs.find(h=>free(h)&&h.n>0);if(!h)return null;const q={k:'herd',st:[]};claim(q,h);q.st.push({n:1,at:()=>[h.x+.6,h.y],face:[h.x,h.y],pose:'low',t:1,do:a=>{const L=F().land(l);if(!L.h.includes(h))return;L.h=L.h.filter(e=>e!==h);bag(p,h.id,h.n);tell('egg',a,{id:h.id});saw(a,'herd')}});return toTable(l,p,q)},
 // a dry bed gets a handful; two trips' worth out of a gourd, if there is one
 water(l,p,c){if(l.rain||typeof Season!=='undefined'&&l.ex&&l.ex.season&&Season.at(l).temp<0)return null;const L=c.dry.filter(i=>free(i)&&Tend.thirsty(l,i));if(!L.length)return null;const i0=L[fl(hash2(p.id,(v(p).n||0)+G.day)*L.length)],X=i0%l.W,Y=i0/l.W|0,s=shore(l,X,Y);if(!s)return null;const q={k:'water',st:[{at:()=>s,face:[s[2],s[3]],pose:'low',t:1.1,do:a=>{q.wet=1;tell('dip',a)}}]},D=i=>hy(i%l.W-X,(i/l.W|0)-Y);
  for(const i of L.sort((a,b)=>D(a)-D(b)).slice(0,G.gourd||!G.tools||G.tools.can?3:2)){claim(q,i);const a_=i%l.W+.5,b_=(i/l.W|0)+.6;q.st.push({n:1,at:a=>side(l,a_,b_,a?a.x:a_,a?a.y:b_),face:[a_,b_],pose:'give',t:1.2,do:a=>{const P=l.plots.get(i);if(P)P.wet=1;Tend.mark(l,i);l.wet[i]=mx(l.wet[i],.6);tell('pour',a,{x:a_,y:b_});saw(a,'water')}})}return q},
 // hungry animals: a bunch of grass. A grown one milks as well
 herd(l,p,c){const b=c.beasts.find(b=>free(b)&&b.fd!==G.day);if(!b)return null;const q={k:'herd',st:[]};claim(q,b);q.st.push({n:1,at:a=>[b.x+(a&&a.x<b.x?-1.1:1.1),b.y+.1],get face(){return[b.x,b.y]},pose:'give',t:1.8,do:a=>{b.f1=b.fd===G.day-1?b.f1:0;b.fd=G.day;b.fn=(b.fn||0)+1;b.tr=mn(100,b.tr+1);tell('feed',a,b);saw(a,'herd');if(age(p)>=13&&/cow|goat|sheep/.test(b.k)&&!b.sex&&b.ml!==G.day&&b.tr>=40&&total(table())<22){b.ml=G.day;bag(p,'milk',b.k==='cow'?2:1)}}});return age(p)>=13?toTable(l,p,q):q},
 // jug, jar and pot. Never what the player put in, unless it has stood ready for a day
 make(l,p){const w=W(),t=table();if(!w||!t||!w.state)return null;const L=w.list(l).filter(x=>x.t!=='table'&&free(x)&&hy(x.x-t.x,x.y-t.y)<cfg.near+6),K=x=>x.t==='pot'?'cook':'make',at=x=>a=>{const s=w.stand(x,a||{x:t.x,y:t.y});return s&&[s.x,s.y]};
  for(const x of L)if(w.state(x)==='ready'&&(!x.own||w.now()-(x.rd||w.now())>24)&&total(t)<20){const q={k:K(x),st:[]};claim(q,x);q.st.push({n:1,at:at(x),face:[x.x+.5,x.y+.5],pose:'low',t:1.2,do:a=>{const r=w.take(x,who(p,a));if(r)bag(p,r.id,r.n);saw(a,q.k)}});return toTable(l,p,q)}
  const sum=total(t);if(sum<7)return null;for(const x of L){if(w.state(x)!=='empty'||x.t!=='pot'&&(sum<12||age(p)<20))continue;const c=t.has.filter(e=>e[1]>=3&&w.fit(x.t,e[0])>1).sort((a,b)=>b[1]*w.fit(x.t,b[0])-a[1]*w.fit(x.t,a[0]))[0];if(!c)continue;const id=c[0],q={k:K(x),st:[]};claim(q,x);let had=0;
   q.st.push({at:()=>side(l,t.x,t.y+.2,x.x,x.y+1),face:[t.x+1,t.y+.4],pose:'give',t:.8,do:a=>{const e=table(),h=e&&e.has.find(z=>z[0]===id);if(!h)return;const n=mn(6,h[1]-1);had=n>0?fetch_(p,a,id,n):0;if(had)bag(p,id,had);tell('lift',a,{id})}},{n:1,at:at(x),face:[x.x+.5,x.y+.5],pose:'stir',t:2.6,do:a=>{const b=v(p).b;if(!had||!b)return;const n=w.put(x,id,had,who(p,a));b[id]-=n;if(b[id]<=0)delete b[id];if(!Object.keys(b).length)delete v(p).b;saw(a,q.k)}});return toTable(l,p,q)}return null},
 // a small one takes one thing from a bush, once a day
 small(l,p,c,x,y){const L=c.ripe.filter(i=>free(i)&&F().ripe(l,i)&&hy(i%l.W-x,(i/l.W|0)-y)<14);if(!L.length)return null;const q=E.pick(l,p,{ripe:L},x,y);if(q)q.gift=1;return q}};
const over=(p,q)=>{for(const k of q.cl||[])if(takenBy.get(k)===q)takenBy.delete(k)};
// what somebody turns to next: what is there, what they have an eye for, a little chance
const next=(l,p,x,y)=>{const a=age(p),q=v(p),c=chores(l);if(a<8)return E.small(l,p,c,x,y);const has=[],add=(k,w)=>{if(w>0)has.push([k,w*(1+(q.f[k==='egg'?'herd':k]||0)*.35)*(.5+hash2(p.id*3+k.length,(q.n||0)*7+G.day))])},t=total(table());
 add('pick',c.ripe.some(i=>free(i)&&F().ripe(l,i))?t<8?3:1.6:0);add('water',c.dry.some(i=>Tend.thirsty(l,i))?2.2:0);add('egg',c.eggs.length?1.8:0);add('herd',c.beasts.some(b=>b.fd!==G.day)?1.2:0);if(a>=13)add('make',1.4+(a>=20?.8:0)+(q.f.cook||0)*.3);has.sort((a,b)=>b[1]-a[1]);for(const[k]of has){const e=E[k](l,p,c,x,y);if(e&&e.st.length)return e}return null};
const count=(p,n)=>{const q=v(p);if(q.d!==G.day){q.d=G.day;q.n=0}q.n+=n||0;return q.n};
// where the hands should be by now. The same clock holds for those one sees and those one does not
const due=p=>cap(p)*clamp((G.hour-cfg.from)/(cfg.to-1.2-cfg.from));
const hand=(l,p)=>{const h=table()||{x:l.home[0],y:l.home[1]},q=next(l,p,h.x,h.y);if(!q)return 0;let n=0;for(const s of q.st){if(s.n)n++;s.do(null)}over(p,q);if(v(p).b)unload(p,null);return n};
const quiet=(l,p,upto)=>{let k=0;while(count(p)<upto&&k++<30){const n=hand(l,p);if(!n)break;count(p,n)}};
// ---------- 4 walking: round what is solid, not over seedlings, rather beside plants than through them. One search a frame at most
const PW=56,PH=44,pc=new Float32Array(PW*PH),pp=new Int16Array(PW*PH),pt=new Float32Array(PW*PH),pd=new Uint8Array(PW*PH),hp=[],DX=[1,-1,0,0,1,1,-1,-1],DY=[0,0,1,-1,1,-1,1,-1];let budget=0;const stats={way:0,wayMs:0,ms:0,day:0};
// the bend in the path: where a cart once stood. People go round it, long after it has gone
const saga=k=>typeof Tales!=='undefined'&&Tales.saga?Tales.saga(k):0,bend=l=>{if(!saga('bend'))return null;const e=l.ex.vl=l.ex.vl||{};if(e.bend===undefined){const f=l.fire&&l.fire[0]>0?l.fire:l.home,s=Family.spot(l,f[0]+5,f[1]+4,3,7);e.bend=s?[r2(s[0]),r2(s[1])]:0}return e.bend||null};
// once the children go round it on one leg, somebody of the village sets a cutting into the bend: of your plant if it grows tall, else of the tallest kind there is. If it dies, another one is set
const benT=l=>{const e=l.ex.vl;return e&&e.bend&&e.bt?l.I(fl(e.bend[0]),fl(e.bend[1])):-1},stands=l=>{const i=benT(l);return i>=0&&l.live[i]===l.ex.vl.bt.id&&l.age[i]>=8};
const tallest=(l,i)=>{const h=SP(l.live[l.homeI]),n=new Map(),big=s=>s&&s.look?Flora.height(s.look):0;if(big(h)>1.8&&l.miss(i,h)<.6)return h.id;for(let k=0;k<l.N;k+=3)if(l.live[k])n.set(l.live[k],1);let b=0,bv=0;for(const id of n.keys()){const s=SP(id),v=big(s)-l.miss(i,s)*2;if(v>bv){bv=v;b=id}}return b||(h?h.id:0)};
const planter=l=>{const o=G.people.filter(p=>p.land===l.n&&p.id!==G.self&&!p.sit&&!p.vis&&!ours(p)&&age(p)>=20&&age(p)<72);return o.length?o[(G.day*7)%o.length]:null};
const bendDay=l=>{if(saga('bend')<3||!bend(l))return;const e=l.ex.vl,b=e.bt=e.bt||{d:G.day+6},i=l.I(fl(e.bend[0]),fl(e.bend[1]));if(b.id&&l.live[i]===b.id){if(l.age[i]<12){l.age[i]++;l.dirty=true}/* somebody waters it */if(stands(l)&&!b.did){b.did=1;Tales.did('tree')}return}if(b.id){delete b.id;b.d=G.day+3}else if(G.day>b.d){b.who=0;setTree(l)}else if(G.day===b.d){const p=planter(l);b.who=p?p.id:0}};
const setTree=(l,a)=>{const e=l.ex.vl,b=e.bt,i=l.I(fl(e.bend[0]),fl(e.bend[1])),id=l.solid[i]||l.water[i]||l.can[i]&&!l.live[i]?0:tallest(l,i);if(!id){e.bend=undefined;return}l.live[i]=id;l.age[i]=3;l.root[i]=255;l.wet[i]=mx(l.wet[i],.6);b.id=id;b.who=0;l.dirty=true;tell('plant',a,{x:fl(e.bend[0])+.5,y:fl(e.bend[1])+.7})};
const way=(l,x0,y0,x1,y1)=>{const bn=bend(l);const ox=fl((x0+x1)/2)-PW/2,oy=fl((y0+y1)/2)-PH/2,I=(x,y)=>(fl(y)-oy)*PW+fl(x)-ox;if(mx(Math.abs(x0-x1)/PW,Math.abs(y0-y1)/PH)>.93)return null;const s=I(x0,y0),e=I(x1,y1);pc.fill(1e9);pd.fill(0);pt.fill(-1);const ex=e%PW,ey=e/PW|0;
 const cost=k=>{if(pt[k]>=0)return pt[k];const x=k%PW+ox,y=(k/PW|0)+oy;let c=0;if(l.in(x,y)){const i=y*l.W+x;c=l.solid[i]||l.water[i]||l.can[i]&&!l.live[i]||blocked(l,x+.5,y+.7)?0:l.plots.has(i)?9:bn&&hy(x+.5-bn[0],y+.7-bn[1])<1.5?14:l.live[i]?l.age[i]<10?5:2.2:l.worn&&l.worn[i]>60?.8:1}return pt[k]=c};
 hp.length=0;const push=(k,f)=>{let i=hp.length;const z=[f,k];hp.push(z);while(i){const j=i-1>>1;if(hp[j][0]<=f)break;hp[i]=hp[j];i=j}hp[i]=z},pop=()=>{const t=hp[0],z=hp.pop();if(hp.length){let i=0;for(;;){let j=i*2+1;if(j>=hp.length)break;if(j+1<hp.length&&hp[j+1][0]<hp[j][0])j++;if(hp[j][0]>=z[0])break;hp[i]=hp[j];i=j}hp[i]=z}return t[1]};
 pc[s]=0;pp[s]=s;push(s,0);let n=0,ok=0;while(hp.length&&n++<1500){const k=pop();if(pd[k])continue;pd[k]=1;if(k===e){ok=1;break}const x=k%PW,y=k/PW|0;for(let d=0;d<8;d++){const a=DX[d],b=DY[d],X=x+a,Y=y+b;if(X<0||Y<0||X>=PW||Y>=PH)continue;const j=k+a+b*PW;if(pd[j])continue;const c=cost(j)||(j===e?1:0);if(!c||a&&b&&(!cost(k+a)||!cost(k+b*PW)))continue;const q=pc[k]+c*(a&&b?1.41:1);if(q<pc[j]){pc[j]=q;pp[j]=k;push(j,q+hy(X-ex,Y-ey)*.8)}}}
 if(!ok)return null;const o=[[x1,y1]];let k=e,ld=0;for(let q=0;k!==s&&q<400;q++){const d=pp[k]-k;if(k!==e&&d!==ld)o.push([k%PW+ox+.5,(k/PW|0)+oy+.7]);ld=d;k=pp[k]}return o.reverse()};
// one stride. True when there
const stride=(a,l,dt)=>{const p=a.vp;if(!p||!p.length){a.mv=0;return true}const[x,y]=p[0],dx=x-a.x,dy=y-a.y,d=hy(dx,dy),ag=Family.age_(a),sp=(ag<13?2.2:ag>=60?1:1.6)*(a.vh?1.3:1)*(1+((a.p.stats&&a.p.stats.spd||4)-4)*.03)*dt;if(d<=sp){a.x=x;a.y=y;p.shift();if(!p.length){a.mv=0;a.step=0;return true}}else{a.x+=dx/d*sp;a.y+=dy/d*sp}
 a.mv=1;a.step+=sp*1.9;if(Math.abs(dx)>Math.abs(dy)*.9){a.dir=2;a.flip=dx<0}else if(Math.abs(dy)>.05)a.dir=dy>0?0:1;return false};
const go=(a,l,x,y)=>{a.vp=null;if(hy(a.x-x,a.y-y)<.12)return a.vp=[];if(budget<=0)return null;budget--;const t=performance.now();a.vp=way(l,a.x,a.y,x,y);stats.way++;stats.wayMs+=performance.now()-t;if(!a.vp)a.vno=(a.vno||0)+1;return a.vp};
const look=(a,x,y)=>{const dx=x-a.x,dy=y-a.y;if(Math.abs(dx)>.35||Math.abs(dy)<.5){a.dir=2;a.flip=dx<0}else a.dir=dy>0?0:1};
// ---------- 5 the day. busy: figures I am moving just now
const busy=new Set();
const working=a=>Family.sl==='work'&&G.hour>=cfg.from&&G.hour<cfg.to&&!a.in&&!a.room&&!a.p.sit&&ours(a.p);
const drop=a=>{const q=a.vk;if(q){a.vk=null;for(let k=a.vi;k<q.st.length;k++){const s=q.st[k];if(s.n)count(a.p,1);s.do(null)}over(a.p,q)}if(v(a.p).b)unload(a.p,null);a.vp=null;a.vs='';a.pose='';a.ld=null;a.vc=null;a.rest=0;busy.delete(a);a.wait=mn(a.wait||0,1)};
// the poses of a second look only need these names: reach, low, give, stir, carry, sit, talk
const POSE={reach:t=>'shake'+(4+(t*2.4|0)%2),low:()=>'low',give:()=>'give',stir:t=>'swing'+(1+(t*2.2|0)%2)};
const act=(a,l,dt)=>{const p=a.p,m=G.me;a.wait=2;
 if(a.vk){const q=a.vk,s=q.st[a.vi];if(!s){over(p,q);a.vk=null;a.vs='';a.ld=null;a.pose='';a.rest=1.2+rnd()*2.4;busy.delete(a);if(q.last&&(q.gift||!g().hi))thanks(a,q.last);return}
  if(!a.vs){const at=s.at(a);if(!at){a.vno=0;if(s.n)count(p,1);a.vi++;if(!s.n)s.do(a);return}if(!go(a,l,at[0],at[1])){if(a.vno>3){a.vno=0;drop(a);a.rest=4}return}a.vno=0;a.vs='go'}
  if(a.vs==='go'){const c=shows(p);a.ld=c?{id:c}:q.wet?{wet:1}:null;a.pose=a.ld?'carry':'';if(m&&a.vp.length&&m.mv&&hy(m.x-a.x,m.y-a.y)<.7){a.mv=0;return}if(stride(a,l,dt)){a.vs='do';a.vt=0;const f=s.face;if(f)look(a,f[0],f[1])}return}
  a.mv=0;const t0=a.vt;a.vt+=dt;a.pose=s.pose?POSE[s.pose](a.vt):a.ld?'carry':'';if(s.pose&&(t0/.62|0)!==(a.vt/.62|0))tell('beat',a,{pose:s.pose,k:q.k,face:s.face});if(a.vt>=s.t){if(s.n)count(p,1);s.do(a);a.vi++;a.vs=''}return}
 // between two errands: catch your breath, a word with somebody, or just look
 if(a.rest>0){a.rest-=dt;if(a.vp&&a.vp.length){a.pose='';if(!stride(a,l,dt))a.rest=mx(a.rest,.5);else if(a.vf){look(a,...a.vf);a.vf=null}return}a.mv=0;if(a.vc)word(a,a.vc);if(a.rest<=0){a.pose='';a.vc=null}return}
 a.pose='';a.mv=0;if(Family.age_(a)<13&&follow(a,l,dt))return;
 if(count(p)<due(p)){const q=next(l,p,a.x,a.y);if(q){a.vk=q;a.vi=0;a.vs='';busy.add(a);return}a.rest=2}
 idle(a,l)};
const word=(a,o)=>{if(Family.act.get(o.id)!==o||o.in||hy(o.x-a.x,o.y-a.y)>2.6){a.vc=null;a.pose='';return}a.pose=(G.time*.32+a.id*.5|0)%2?'talk'+(G.time*6|0)%4:'';look(a,o.x,o.y)};
// nothing to do just now: over to somebody for a word, sit down a little, or a few steps
const idle=(a,l)=>{const h=rnd(),o=Family.near.filter(b=>b!==a&&!b.in&&!b.vk&&!b.mv&&!(b.hold>0)&&!b.p.sit&&hy(b.x-a.x,b.y-a.y)<9);a.rest=4+h*5;if(h<.45&&o.length){const b=o[fl(rnd()*o.length)],s=side(l,b.x,b.y-.5,a.x,a.y);if(s&&go(a,l,s[0],s[1])){a.vc=b;a.vf=[b.x,b.y];b.rest=mx(b.rest||0,6);if(b.vm&&!b.vc)b.vc=a}}else if(h<.62){a.pose='sit';a.dir=0;a.rest=6}else{const s=Family.spot(l,a.x,a.y,3);if(hy(s[0]-a.x,s[1]-a.y)<7)go(a,l,...s)}};
// a child tags along with somebody it likes, now and then you, and does as they do
const liked=a=>{const p=a.p,b=fl(G.hour*1.4),h=hash2(p.id*5+G.day,b);if(h>.72)return null;if(h<.42&&(p.love>=2||ours(p))&&G.me&&!G.deep&&hy(G.me.x-a.x,G.me.y-a.y)<14)return G.me;const o=[P(p.mum),P(p.dad)].filter(q=>q&&q.id!==G.self).map(q=>Family.act.get(q.id)).filter(q=>q&&!q.in&&hy(q.x-a.x,q.y-a.y)<14);return o.length?o[p.id%o.length]:null};
const follow=(a,l,dt)=>{if(a.mim){const t=G.time-a.mim.t;if(t<1.3){a.pose=t>0?POSE[a.mim.k](t):'';a.mv=0;return true}a.mim=null;a.pose=''}const w=liked(a);if(!w){a.vh=0;return false}const d=hy(w.x-a.x,w.y-a.y);if(a.vp&&a.vp.length){if(d<1.4){a.vp=null;a.mv=0;a.vh=0}else stride(a,l,dt);return true}a.vh=0;if(d>2.6){const s=side(l,w.x+(a.id%2?.9:-.9),w.y,a.x,a.y);if(!s||!go(a,l,s[0],s[1]))return budget<=0;a.vh=1;return true}a.mv=0;look(a,w.x,w.y);return count(a.p)>=due(a.p)||hash2(a.id,G.time*.2|0)<.45};
// doing something with a child looking on. What it sees most while it is small it has an eye for later; nobody is told
const DOES={pick:'reach',water:'give',herd:'give',make:'stir',cook:'stir',dig:'low',build:'stir',hunt:'give'};
const watch=(k,p,x,y)=>{if(!G.people||G.deep||!Family.near)return;for(const a of Family.near){if(a.in||a.p===p||a.vk||hy(a.x-x,a.y-y)>6)continue;const n=Family.age_(a);if(n<3||n>=20)continue;const q=v(a.p);if(q.wd!==G.day){q.wd=G.day;q.wn=0}if(q.wn>=5)continue;q.wn++;q.f[k]=r2((q.f[k]||0)+(p?.12:.2));if(!p||p.id===a.p.mum||p.id===a.p.dad)q.of=p?p.id:G.self;if(n<13&&!a.mv&&!(a.hold>0)&&a.vm){a.mim={k:DOES[k]||'give',t:G.time+.45};look(a,x,y);tell('copy',a,{k})}}};
// the very first help, and what a small child brings: into your own hand
const thanks=(a,id)=>{const m=G.me;if(!m||G.deep||hy(m.x-a.x,m.y-a.y)>13)return;a.rest=0;a.vk={k:'gift',st:[{at:()=>{for(const d of a.x<m.x?[-1,1]:[1,-1])if(walk(G.land,m.x+d,m.y+.1))return[m.x+d,m.y+.1];return side(G.land,m.x,m.y-.3,a.x,a.y)},get face(){return[m.x,m.y]},pose:'give',t:1,do:b=>{const t=table();if(!b||!t||hy(m.x-b.x,m.y-b.y)>3)return;const r=fetch_(b.p,b,id,1);if(r){Wild.gain(id,1,b.x,b.y);g().hi=1;tell('gift',b,{id})}}}]};a.vi=0;a.vs='';busy.add(a)};
on.push((e,a,o)=>{if(e==='lay'&&a.vk)a.vk.last=o.id});
// at the table in the evening: a place each, one stays free for you
const SEAT=[[-.75,.55,2,0],[2.75,.55,2,1],[.45,-.28,0,0],[1.55,-.28,0,0],[.4,1.5,1,0]];
const dine=()=>G.hour>=17.4&&G.hour<19.3;
const seat=(p,l)=>{const t=table(),b=board(l),i=house().filter(q=>age(q)>=3).indexOf(p);if(!t||i<0||i>=SEAT.length)return null;const o=b||{x:t.x-1,y:t.y-.9},s=SEAT[i],x=o.x+s[0],y=o.y+s[1];if(!l.in(x,y))return null;const j=l.I(x,y);return l.solid[j]||l.water[j]?null:{x,y,pose:'sit',dir:s[2],flip:!!s[3],din:1}};
// my own figures are moved here instead of by Family. So is everybody else who has some way to go: round things, not into them
// where they sit every evening no common grass keeps standing. Nothing rare, nothing to eat, nothing of yours
const seatsClear=l=>{const b=board(l);if(!b)return;let c=0;for(const[x,y]of[[-1,0],[2,0],[-1,1],[0,1],[1,1],[2,1],[0,-1],[1,-1]]){const X=b.x+x,Y=b.y+y;if(!l.in(X,Y))continue;const i=l.I(X,Y),id=l.live[i];if(id&&!l.solid[i]&&!mark(l,i)&&SP(id).count>5&&!F().of(SP(id))){l.live[i]=0;c++}}if(c){l.dirty=true;l.count&&l.count()}};
const asked=a=>typeof Lore!=='undefined'&&Lore.asking&&Lore.asking(a.p.id);
const before=(l,dt)=>{budget=1;if(l!==G.land||l.deep||l.kind)return;for(const a of Family.near){a.vm=!(a.hold>0)&&working(a)&&!asked(a);if(a.vm)a.wait=2;else if(!(a.hold>0)){if(a.vk||v(a.p).b)drop(a);const k=a.tx*999+a.ty;if(!a.in&&!a.room&&!(a.wait>0)&&hy(a.tx-a.x,a.ty-a.y)>1.5||a.vg&&a.vgo===k){a.vg=1;a.wait=dt*2.5}else a.vg=0}}};
const after=(l,dt)=>{if(l!==G.land||l.deep||l.kind){if(busy.size)for(const a of[...busy])drop(a);return}
 for(const a of[...busy])if(!Family.near.includes(a)||Family.act.get(a.id)!==a)drop(a);
 for(const a of Family.near){if(a.hold>0||a.in)continue;if(a.vm&&working(a))act(a,l,dt);else if(a.vg){const k=a.tx*999+a.ty;if(a.vgo!==k||!a.vp){if(budget<=0){a.vgo=k;a.vp=null;continue}a.vgo=k;if(!go(a,l,a.tx,a.ty)||!a.vp.length){a.vg=0;a.wait=0;a.vgo=NaN;const s=a.go&&Family.spot(l,a.x,a.y,2.5);if(s&&!a.vp){a.tx=s[0];a.ty=s[1]}continue}}a.pose='';if(stride(a,l,dt)){a.vg=0;a.wait=0;a.x=a.tx;a.y=a.ty;a.vp=null}}else life(a,l,dt)}};
let sec=0,blk=-1;
const tick=(l,dt)=>{if(!G.people||!G.self||Game.demo||(sec-=dt)>0)return;sec=1;const L_=G.land,h=house();
 // those nobody looks at keep up with the same clock, also while you are below
 if(h.length&&G.hour>=cfg.from&&G.hour<cfg.to)for(const p of h){const a=l===L_&&Family.where===L_&&Family.act.get(p.id);if(a&&!a.in&&Family.near.includes(a))continue;const n=fl(due(p));if(count(p)<n){quiet(L_,p,n);break}}
 if(l===L_&&!L_.kind&&Family.where===L_){if(!dine())for(const a of Family.near)if(a.go&&a.go.din){const q=Family.goal(a.p,L_,Family.sl,3);a.go=q;a.tx=q.x;a.ty=q.y;a.pose='';a.wait=rnd()*4}
  const b=fl((G.hour-8)/3.1);if(Family.sl==='work'&&b!==blk){blk=b;for(const a of Family.act.values())if(!ours(a.p)&&!a.p.sit&&!(a.hold>0)){const q=Family.goal(a.p,L_,'work',4);a.go=q;a.tx=q.x;a.ty=q.y;a.pose='';a.wait=rnd()*9;if(!Family.near.includes(a)){a.x=q.x;a.y=q.y}}}
  together(L_)}};
// the rest of yesterday for those who were not seen, before the family eats and the plants go on
const finish=l=>{for(const a of[...busy])drop(a);if(!l||l.deep)return;const D=G.day;G.day=D-1;job=null;full=13;try{for(const p of house()){const q=v(p);if(q.d===D)continue;quiet(l,p,cap(p));q.y=q.n}}finally{full=20;G.day=D;hs=null;job=null;takenBy.clear()}};
// ---------- 6 being close. Time side by side, a word, a gift: that is all. Then a heart, and a child comes by itself while there is food on the table
const together=l=>{const m=G.me;if(!m||G.deep||L()!==l)return;for(const a of Family.near){if(a.in||a.p.sit||hy(a.x-m.x,a.y-m.y)>4.2)continue;const p=a.p,q=v(p);if(!p.met)continue;if(q.td!==G.day){q.td=G.day;q.tn=0}if(q.tn<45){q.tn++;p.love=clamp(p.love+.025,0,10);if(q.tn===45&&p.love>2)tell('warm',a)}}};
const mayAsk=p=>{const s=me();return!!s&&Family.suits(p)&&p.love>=cfg.close&&!s.mate&&age(s)>=20&&age(p)>=20};
// at most a handful of children under one roof, and only while everybody there is fed
const cradle=()=>{const s=me(),m=s&&P(s.mate);if(!m||G.baby||m.dead||m.land!==s.land)return;const a=age(s),b=age(m);if(a<20||b<20||a>=52||b>=52)return;const kids=house().filter(p=>p.id!==m.id&&age(p)<20);if(kids.length>=cfg.kids||kids.some(k=>age(k)<3))return;const f=F();if(f&&f.fed&&(f.fed()<.8||!table()||total(table())<1))return;if(rnd()<cfg.child/(1+kids.length*1.5)){G.baby={d:G.day,a:s.id,b:m.id}}};
// ---------- 7 neighbours: each has a trade, a spot by the own door, some goods. It is what they saw most while they were small, what they came with, or what suits them
const FROM=[[/fish|hunt|trap|net|boat|ferry|butcher/,'hunt'],[/cook|bak|inn|kitchen|tea/,'cook'],[/brew|chemist|apoth|heal|nurse|doctor|distil|soap|wine/,'make'],[/herd|goat|cow|shep|bee|hen|vet|wool|weav/,'herd'],[/dig|mine|mason|brick|clay|pott|scav|ruin|bury|grave/,'dig'],[/build|carp|smith|wood|roof|mend|clock|tink|mechan|engin/,'build'],[/water|well|wash|garden|seed/,'water'],[/farm|grow|field|harvest|pick|orchard|forag/,'pick']];
const SUIT={pick:['hands','spd'],water:['heart','str'],herd:['charm','heart'],make:['wits','hands'],cook:['heart','hands'],dig:['str','luck'],build:['str','wits'],hunt:['spd','luck']};
const WORD={pick:'Picker',water:'Gardener',herd:'Herder',make:'Brewer',cook:'Cook',dig:'Digger',build:'Woodcutter',hunt:'Hunter'};
const trade=p=>{const q=v(p);if(q.w||p.vis||age(p)<20)return q.w||'';const cnt={},s=p.stats||{};for(const o of G.people)if(o!==p&&o.land===p.land&&o.vl&&o.vl.w)cnt[o.vl.w]=(cnt[o.vl.w]||0)+1;let b='pick',bv=-9;const came=FROM.find(r=>r[0].test((p.job||'')+' '+(p.arch||''))),top=mx(.01,...KIND.map(k=>q.f[k]||0));for(const k of KIND){const x=(q.f[k]||0)/top*(top>.5?4:0)+(came&&came[1]===k?p.mum?.6:3:0)+((s[SUIT[k][0]]||4)+(s[SUIT[k][1]]||4)-8)*.22-(cnt[k]||0)*.9+hash2(p.id,k.length*7+k.charCodeAt(0))*.8;if(x>bv){bv=x;b=k}}q.w=b;q.why=top>.5&&(q.f[b]||0)>=top*.6?q.of===G.self?'you':q.of?'home':'':'';return b};
const WHY={you:{pick:['You used to let me hold what you picked. That was when it started.','I pick the way you do. From the outside in.'],water:['I was always behind you with wet shoes. Now I have beds of my own to water.'],herd:['You let me feed them when I was small. They still know me.'],make:['You were forever at that jug when I was small. I suppose it got into me.','I used to sit by your jug and listen to it.'],cook:['I learned it standing next to your pot. On a box, at first.'],dig:['I watched you dig every single day. I thought that was what everybody did.'],build:['You let me carry the small logs. I still like carrying logs.'],hunt:['You took me along once and told me to be quiet. I have been good at it since.']},home:['My {o} did the same. I grew up under that bench.','I got it from my {o}. The hands, and the bad back.']};
const line=p=>{if(ours(p)||p.vis)return'';const q=v(p);if(!q.w||!q.why||q.told&&hash2(p.id,G.day)>.2)return'';q.told=1;if(q.why==='you'){const a=WHY.you[q.w];return a[hash2(p.id,3)*a.length|0]}const o=Family.get(q.of),m=o&&o.me;return WHY.home[p.id%2].replace('{o}',m==='he'?'father':m==='she'?'mother':'parent')};
const spotOf=(p,l)=>{const h=P_HOME(p),c=h?[h.x+.5,h.y+2.5]:l.fire&&l.fire[0]>0?[l.fire[0]+3,l.fire[1]+3]:l.home,s=p.id%2?-1:1;for(const a of[2.3,2.9,-2.3,1.4,3.6])if(walk(l,c[0]+a*s,c[1]))return[c[0]+a*s,c[1]];return Family.spot(l,c[0],c[1]+1,3,p.id)};
// morning at the own bench, then out and about, then the bench again or somebody else's door
const goal=(was,p,l,sl)=>{if(l===G.land&&!l.kind&&!l.deep){if(sl==='fire'&&dine()&&ours(p)){const s=seat(p,l);if(s)return s}
  if(sl==='fire'&&!ours(p)&&!p.sit&&G.hour<19.2&&age(p)<72){const s=byLife(p,l,sl);if(s)return s}
  if(sl==='work'&&!ours(p)&&age(p)>=6&&age(p)<20&&hash2(p.id+fl(G.hour/3),G.day)<.3){const s=byLife(p,l,sl);if(s)return s}
  const bt=l.ex.vl&&l.ex.vl.bt;if(sl==='work'&&bt&&bt.who===p.id&&bt.d===G.day&&G.hour>10.5){const s=side(l,l.ex.vl.bend[0],l.ex.vl.bend[1],l.ex.vl.bend[0],l.ex.vl.bend[1]+2);if(s)return{x:s[0],y:s[1],vh:'kneel',plant:G.time}}
  if(p.vis&&(sl==='work'||sl==='home')){const f=l.fire&&l.fire[0]>0?l.fire:l.pod,s=Family.spot(l,f[0]+2.6,f[1]+2.4,2,p.id);return{x:s[0],y:s[1],vw:'sell'}}
  if(sl==='work'&&!ours(p)&&!p.sit&&age(p)>=20&&age(p)<72){const b=fl((G.hour-8)/3.1),h=hash2(p.id*3+b,G.day);if(h<.62||b<=0){const s=spotOf(p,l);return{x:s[0],y:s[1],vw:trade(p)}}if(h<.72){const s=byLife(p,l,sl);if(s)return s}if(h<.86){const o=G.people.filter(q=>q!==p&&q.land===l.n&&q.id!==G.self&&q.home&&q.home!==p.home&&!ours(q)&&age(q)>=20);if(o.length){const q=o[fl(hash2(p.id,G.day+b)*o.length)],s=spotOf(q,l),z=side(l,s[0],s[1],s[0]+(p.id%2?3:-3),s[1]+(p.id%3));if(z)return{x:z[0],y:z[1],vv:q.id}}}const h_=P_HOME(p),c=h_?[h_.x,h_.y]:l.home,s=Family.spot(l,c[0],c[1],11,p.id*17+G.day);if(s&&!l.plots.has(l.I(...s)))return{x:s[0],y:s[1],vo:1}}}return was()};
// a habit out of somebody's life (Tales.life, if the stories are there): where, and what the hands do. [place, what, only at dusk]
const HABIT={blanket:['back','air'],spoons:['back','whit'],rope:['cave','rest'],rooms:['walk','pace'],fox:['door','egg',1],door:['door','try'],parcel:['door','hand'],father:['back','kneel'],soup:['door','taste'],dance:['back','steps'],goat:['walk','pace'],wall:['walk','kneel'],butter:['back','whit'],good:['walk','kneel'],wellman:['walk','pace'],hen:['back','kneel'],dog:['back','kneel']};
const habit=p=>{try{if(typeof Tales==='undefined'||!Tales.shows(p))return null;const L=Tales.life(p);return L&&HABIT[L[0].id]||null}catch(e){return null}};
const HANDS={air:t=>(t*.3|0)%3?'lift':'carry',whit:()=>'sit',rest:()=>'sit',pace:()=>'',egg:t=>'give',try:t=>'shake'+(4+(t*.9|0)%2),hand:t=>(t*.25|0)%2?'give':'',kneel:t=>(t*.3|0)%4?'low':'',taste:t=>(t*.3|0)%3?'swing'+(1+(t*2|0)%2):'',steps:t=>['','lift','','give'][(t*1.6|0)%4]};
const byLife=(p,l,sl)=>{const q=habit(p);if(!q||!!q[2]!==(sl==='fire'))return null;const h=P_HOME(p);let c=q[0]==='cave'?l.mouth&&[l.mouth[0]+1.5,l.mouth[1]+2]:h&&(q[0]==='door'?[h.x+1.6,h.y+2.6]:q[0]==='back'?[h.x+3.2,h.y+1]:[h.x+.5+Math.cos(G.hour*2+p.id)*5,h.y+4+Math.sin(G.hour*2+p.id)*2]);if(!c||h&&hy(c[0]-h.x,c[1]-h.y)>45)return null;const s=Family.spot(l,c[0],c[1],2,p.id);return s?{x:s[0],y:s[1],vh:q[1]}:null};
const BENCH={pick:t=>(t*.35|0)%3?'carry':'',water:t=>(t*.3|0)%3?'low':'give',herd:t=>(t*.3|0)%2?'give':'',make:t=>(t*.25|0)%4?'swing'+(1+(t*1.6|0)%2):'',cook:t=>(t*.25|0)%4?'swing'+(1+(t*2|0)%2):'',dig:t=>(t*.2|0)%3?'low':'',build:t=>(t*.25|0)%4?'swing'+(t*2.6|0)%3:'',hunt:t=>(t*.3|0)%2?'low':'',sell:()=>''};
const life=(a,l,dt)=>{const q=a.go;a.bench=0;if(q&&q.vh&&!a.mv&&hy(a.x-q.x,a.y-q.y)<=.35){const m=G.me,by=m&&!G.deep&&hy(m.x-a.x,m.y-a.y)<3;a.wait=1;if(q.plant){look(a,l.ex.vl.bend[0],l.ex.vl.bend[1]);a.pose='low';a.pt=(a.pt||0)+dt;if(a.pt>3){a.pt=0;q.plant=0;q.vh='rest_';if(l.ex.vl.bt.who===a.id)setTree(l,a)}return}a.pose=q.vh==='rest_'?'':q.vh==='whit'&&by?'':HANDS[q.vh](G.time+a.id*2.1);if(q.vh==='pace'&&rnd()<.004){const s=Family.spot(l,q.x,q.y,2);if(s){q.x=a.tx=s[0];q.y=a.ty=s[1];a.wait=0}}return}if(!q||a.mv||Family.sl!=='work'&&!a.p.vis||hy(a.x-q.x,a.y-q.y)>.35)return;const m=G.me,by=m&&hy(m.x-a.x,m.y-a.y)<2.2;if(q.vw){a.wait=1;a.dir=0;a.bench=q.vw;a.pose=by?'':(BENCH[q.vw]||BENCH.pick)(G.time+a.id*3.3);if(by)look(a,m.x,m.y)}else if(q.vv){const o=Family.act.get(q.vv);if(o&&!o.in&&hy(o.x-a.x,o.y-a.y)<2.6){a.wait=1;word(a,o)}}else if(q.vo){a.wait=1;a.pose=(G.time*.2+a.id|0)%3===1?'low':''}};
// ---------- 8 swaps. No coin, no price. Everybody knows what they like, and remembers what others have lately asked for or taken;
// so they also take what they do not need. Whether one thing ends up in every pocket is left to them
const OTHER={clay:[.55,999],wood:[.5,999],honey:[1.5,999]};
let ii=new Map(),iid=0;
const info=id=>{if(iid!==G.day){iid=G.day;ii.clear()}let o=ii.get(id);if(o)return o;if(OTHER[id])o={b:OTHER[id][0],k:OTHER[id][1]};else if(/^find:/.test(id))o={b:5,k:999,one:1};else{const f=F(),e=f&&f.info?f.info(id):null,pic=e&&f.pic?f.pic(id):'';o={b:r2(.7+(e?e.g:.4)*.9+(e&&e.h?.6:0)),k:/jar|jug|dry|cheese/.test(pic)?90:/nut|pod/.test(pic)?50:/root|gourd/.test(pic)?25:/loaf|bowl/.test(pic)?6:7}}ii.set(id,o);return o};
const like=(p,id)=>{if(id==='wood'||id==='clay')return v(p).w==='build'?.6:0;if(id==='honey')return.5;if(/^find/.test(id))return 0;const f=F();return f&&f.likes?f.likes(p,id):0};
// the rules of a market of any size; the simulation runs the very same ones. q={hv goods,as heard,mk what they make}
const M_=(()=>{const cfg={ask:.9,got:.55,res:.8,keep:12,no:.8,thin:.04,eat:6};
 // use: what it is worth to eat or use, less the more of it there is in the house. pass: what it is worth because somebody else will want it; what spoils is no good for that
 const use=(q,id,I,lk)=>I(id).b*mx(.05,.55+lk(q,id)*.6)/(1+(q.hv[id]||0)*.45),
 pass=(q,id,I)=>{const i=I(id);return i.b*cfg.res*mn(2.6,q.as[id]||0)*(i.k/(i.k+cfg.keep))/(1+(q.hv[id]||0)*cfg.thin)},
 val=(q,id,I,lk)=>mx(use(q,id,I,lk),pass(q,id,I)),hear=(q,id,n)=>{q.as[id]=mn(6,(q.as[id]||0)+n)},
 // two meet: a wants something of b's, and offers what b would take soonest
 meet=(a,b,I,lk,log)=>{let y=0,yv=0;for(const id in b.hv)if(b.hv[id]>1||b.mk!==id){const w=use(a,id,I,lk)-(b.mk===id?0:.2);if(w>yv&&a.mk!==id){yv=w;y=id}}
  // whatever a would like and b has not got is asked for all the same, and remembered
  if(a.want&&!b.hv[a.want])hear(b,a.want,.25);if(!y)return false;hear(b,y,cfg.ask*.5);let x=0,xv=0;for(const id in a.hv){if(id===y||!(a.hv[id]>0))continue;const own=a.mk===id?.25*use(a,id,I,lk)+pass(a,id,I)*.5:val(a,id,I,lk),w=val(b,id,I,lk);if(w<=cfg.no)continue;const s=w-own*.8;if(s>xv||!x){xv=s;x=id}}if(!x)return false;
  const vy=b.mk===y?.55*mx(.3,I(y).b*.5)+pass(b,y,I)*.4:val(b,y,I,lk),vx=val(b,x,I,lk),n=mx(1,mn(4,Math.ceil(vy/mx(.05,vx)-.15)));if(a.hv[x]<n||n*(a.mk===x?.3:1)*val(a,x,I,lk)>yv*1.6)return false;
  const re=pass(b,x,I)>use(b,x,I,lk);a.hv[x]-=n;if(!a.hv[x])delete a.hv[x];b.hv[y]--;if(!b.hv[y])delete b.hv[y];a.hv[y]=(a.hv[y]||0)+1;b.hv[x]=(b.hv[x]||0)+n;hear(a,x,cfg.got);log&&log(x,y,n,re);return true},
 night=(q,I,lk,r)=>{for(const id in q.as)if((q.as[id]*=.9)<.05)delete q.as[id];let c=0,cv=0;for(const id in q.hv){const i=I(id);if(i.k<900&&r()<q.hv[id]/i.k)q.hv[id]--;if(!(q.hv[id]>0)){delete q.hv[id];continue}if(i.k<900||id==='honey'){const w=use(q,id,I,lk)/(1+pass(q,id,I)*cfg.eat);if(w>cv){cv=w;c=id}}}if(c&&--q.hv[c]<1)delete q.hv[c]};
 // once a month they think about what to make: what they have been asked for most, of the things their hands can do
 const choose=(q,can)=>{let b=0,v=0;for(const id of can){const w=(q.as[id]||0)+(id===q.mk?.35:0);if(w>v){v=w;b=id}}return b||q.mk||can[0]};
 return{cfg,use,pass,val,hear,meet,night,choose}})();
const pocket=p=>{const q=v(p);q.hv=q.hv||{};q.as=q.as||{};return q},hide=(o,k,x)=>Object.defineProperty(o,k,{value:x,configurable:true,writable:true,enumerable:false});
// what each makes, always the same kind of thing, out of what grows in this land
const OLD={pick:['redberry','darkberry','goldcap'],water:['sweetroot','fatroot'],hunt:['fowl','venison']};
const edible=l=>{if(l._edD===G.day)return l._ed;const f=F(),n=new Map();if(f)for(let i=0;i<l.N;i++){const id=l.live[i];if(id&&l.age[i]>9)n.set(id,(n.get(id)||0)+1)}hide(l,'_ed',[...new Set([...n].filter(([id,c])=>c>2&&f.of(SP(id))&&!f.of(SP(id)).q).sort((a,b)=>a[0]-b[0]).map(q=>f.key(SP(q[0]))))]);hide(l,'_edD',G.day);return l._ed};
const wares=(p,l)=>{const q=pocket(p),w=trade(p),ok=id=>id&&(OTHER[id]||typeof W_FOOD!=='undefined'&&W_FOOD[id]);if(q.mk&&ok(q.mk)&&(q.mkD||0)>G.day-24-p.id%9)return q.mk;const ed=edible(l),raw=ed.length?ed:OLD.pick,T=(id,x)=>{try{return F()&&F().turn?F().turn(id,x,6).id:id}catch(e){return id}};if(q.mk&&!ok(q.mk))q.mk='';q.mkD=G.day;
 const can=w==='dig'?['clay']:w==='build'?['wood']:w==='hunt'?[...OLD.hunt,...OLD.hunt.map(id=>T(id,'jar'))]:w==='herd'&&W_FOOD.egg?['egg','milk']:w==='make'?raw.slice(0,5).flatMap(id=>[T(id,'jug'),T(id,'jar')]):w==='cook'?raw.slice(0,5).map(id=>T(id,'pot')):w==='water'&&!ed.length?OLD.water:raw;
 const k=(p.id*7)%can.length;return q.mk=M_.choose(q,[can[k],...can.filter((_,i)=>i!==k)])};
const market=(l,ps,log)=>{const lk=(q,id)=>like(q._p,id),qs=ps.map(p=>{const q=pocket(p),m=wares(p,l);if(!p.vis&&(q.hv[m]||0)<7)q.hv[m]=(q.hv[m]||0)+1+(hash2(p.id,G.day)<.6?1:0);if(q.w==='dig'&&rnd()<.05&&!Object.keys(q.hv).some(z=>/^find/.test(z))){const k=Finds.roll();if(k>=0)q.hv['find:'+k]=1}hide(q,'_p',p);return q}).filter(q=>!q._p.vis);
 for(const q of qs){let b=0;q.want=0;for(const o of qs)if(o!==q&&o.mk&&o.mk!==q.mk){const w=info(o.mk).b*(.55+lk(q,o.mk)*.6)/(1+(q.hv[o.mk]||0));if(w>b){b=w;q.want=o.mk}}}
 const x=l.ex.vl=l.ex.vl||{},c=x.c=x.c||{};for(let k=0;k<qs.length*2;k++){const a=qs[R.int(qs.length)],b=qs[R.int(qs.length)];if(a!==b)M_.meet(a,b,info,lk,(x,y,n,re)=>{c[x]=(c[x]||0)+1;log&&log(x,y,n,re)})}
 for(const q of qs)M_.night(q,info,lk,rnd);for(const k in c)if((c[k]*=.88)<.1)delete c[k]};
// what the player has of a thing, and giving or taking it
const have=id=>id==='clay'||id==='wood'?G.inv[id]||0:id==='honey'?G.inv.honey||0:/^find:/.test(id)?0:G.pantry&&G.pantry[id]||0;
const pay=(id,n)=>{if(have(id)<n)return false;if(id==='clay'||id==='wood')G.inv[id]-=n;else if(!Wild.spend(id,n))return false;UI.sig='';return true};
const gain=(id,n,x,y)=>{if(id==='clay'||id==='wood')G.inv[id]=(G.inv[id]||0)+n;else if(/^find:/.test(id))Finds.got(+id.slice(5));else Wild.gain(id,n,x,y);UI.sig=''};
const kind_=p=>{const s=me();return(Family.kin(s,p)?.3:0)+p.love*.035+mn(.15,(v(p).dl||0)*.015)};
// two or three, the same all day until one is taken. First what the player can really do, last one they would like and one has not got
const offers=p=>{const q=pocket(p);if(ours(p)||age(p)<16||p.sit)return[];const have0=['clay','wood','honey',...Object.keys(G.pantry||{})].filter((id,i,a)=>a.indexOf(id)===i&&have(id)>0&&id!==q.mk),k=G.day+'|'+(q.dn||0)+'|'+have0.join();if(q._o&&q._ok===k)return q._o;const lk=(z,id)=>like(p,id),l=Family.land(p.land)||G.land;if(!Object.keys(q.hv).length&&!p.vis&&age(p)>=20)q.hv[wares(p,l)]=2;
 const gives=Object.keys(q.hv).filter(id=>q.hv[id]>0).sort((a,b)=>(b===q.mk)-(a===q.mk)||info(b).b-info(a).b),o=[],soft=mx(.45,1-kind_(p));
 const mk=(y,x)=>{const vx=mx(.12,M_.val(q,x,info,lk)),vy=mx(.35,info(y).b*(y===q.mk?.6:.9)+M_.pass(q,y,info)*.4)*soft;let m=1,n=vy/vx;while(n<.6&&m<mn(3,q.hv[y])){m++;n=vy*m/vx}n=mx(1,Math.ceil(n-.2));return n>6?null:{give:y,n:m,want:x,m:n}};
 const W_=have0.sort((a,b)=>M_.val(q,b,info,lk)*(have(b)>3?1.3:1)-M_.val(q,a,info,lk)*(have(a)>3?1.3:1));
 for(const x of W_){if(o.length>1||!gives.length)break;for(let j=0;j<gives.length;j++){const y=gives[(o.length+j)%gives.length];if(y===x)continue;const e=mk(y,x);if(e&&have(x)>=e.m){o.push(e);break}}}
 if(gives.length){const y=gives[mn(o.length,gives.length-1)],c=[q.want,...edible(l),'wood','clay'].filter(id=>id&&id!==q.mk&&id!==y&&!have(id));c.sort((a,b)=>like(p,b)-like(p,a));for(const x of c){const e=mk(y,x);if(e){o.push(e);break}}}
 hide(q,'_o',o);hide(q,'_ok',k);return o};
// 'no': cannot. 'last': it is the last you have, so ask once. 'done'
const swap=(p,o,sure)=>{const q=pocket(p);if(have(o.want)<o.m||!(q.hv[o.give]>=o.n))return'no';if(have(o.want)===o.m&&!sure)return'last';if(!pay(o.want,o.m))return'no';const a=Family.act.get(p.id),m=G.me;gain(o.give,o.n,a?a.x:m.x,a?a.y:m.y);q.hv[o.give]-=o.n;if(!q.hv[o.give])delete q.hv[o.give];q.hv[o.want]=(q.hv[o.want]||0)+o.m;M_.hear(q,o.give,M_.cfg.ask);q.dn=(q.dn||0)+1;q.dl=(q.dl||0)+1;p.met=1;p.love=clamp(p.love+(p.love<5?.25:.1),0,10);tell('swap',a||null,o);return'done'};
// somebody from far away, for a day, with one odd thing and one good one. Nothing that grows
const visitor=l=>{const old=G.people.filter(p=>p.vis&&G.day-p.vis>0);if(old.length){G.people=G.people.filter(p=>!old.includes(p));for(const p of old){Family.idx.delete(p.id);Family.act.delete(p.id)}Family.left=1;Family.where=null}const n=G.people.filter(p=>p.land===l.n&&p.id!==G.self&&age(p)>=16).length;if(n<4||G.day<(g().nv||0))return;g().nv=G.day+8+R.int(7);const p=Family.newcomer(l.n,{});p.vis=G.day;p.look.seek='none';p.prob=null;const q=pocket(p),k=Finds.roll();if(k>=0)q.hv['find:'+k]=1;else try{q.hv[F().turn(R.pick(['goldcap','frostberry','bluecap','glowberry']),'jar',6).id]=2}catch(e){}q.hv.honey=2;q.mk='';Family.where=null};
// who has a home in a land, grown and to stay
const livesIn=n=>(G.people||[]).filter(p=>p.land===n&&p.id!==G.self&&!p.dead&&!p.vis&&!p.sit&&age(p)>=20&&(h=>h&&h.land===n)(P_HOME(p))).map(p=>p.id);
// a village stays one: slowly, and never more than about forty
const slow=(was,by,lonely)=>{if(typeof Lore!=='undefined'&&Lore.mute&&Lore.mute())return;const s=G.stat.sleeper,o=G.people.some(p=>p.id!==G.self&&!p.sit&&!p.vis);if(o&&!g().d0)g().d0=G.day;
 // nobody comes by themselves before the third land is open (Family.arrivals sees to that): the first land stays silent
 const d=G.day-(g().d0||G.day),q=new Map([...by].filter(([n,ps])=>n!==0||ps.filter(p=>p.id!==G.self&&!p.vis&&!p.sit&&age(p)>=20&&!Family.kin(p,me())).length<=1+d/9));const n=G.people.length;try{was(q,lonely);
 // the first one does not keep you waiting for ever
 if(!o&&G.lands.length>2)for(let k=0;k<60&&G.people.length===n;k++)was(q,lonely)}finally{if(!s&&!G.stat.sleeper)delete G.stat.sleeper}};
// ---------- 9 joining on
const wrap=(o,n,f)=>{const w=o&&o[n];if(!w)return;o[n]=function(...a){return f.call(this,(...b)=>w.apply(this,b.length?b:a),...a)}};
let tied=0;const did={};
const morning=l=>{try{if(l!==G.land||l.deep)return;const t=performance.now();hs=null;cradle();if(house().length)seatsClear(l);bendDay(l);visitor(l);for(const q of G.lands){const ps=G.people.filter(p=>p.land===q.n&&p.id!==G.self&&!p.sit&&age(p)>=20&&!ours(p));if(q.ex&&ps.length)market(q,ps)}
  // children also learn when nobody is looking: from their own people, and from what you did yesterday
  const d=g().did||{},top=Object.keys(d).sort((a,b)=>d[b]-d[a])[0];g().did={};for(const p of G.people){const a=age(p);if(a<3||a>=20||p.id===G.self)continue;const q=v(p);if(q.wd===G.day-1&&q.wn>2)continue;const o=[P(p.mum),P(p.dad)].filter(z=>z&&z.id!==G.self&&!ours(z)&&trade(z));if(top&&(p.mum===G.self||p.dad===G.self)){if(rnd()<.6){q.f[top]=r2((q.f[top]||0)+.3);q.of=G.self}}else if(o.length){const z=R.pick(o);q.f[z.vl.w]=r2((q.f[z.vl.w]||0)+.25);q.of=z.id}}stats.day=performance.now()-t}catch(e){console.warn('village',e)}};
// what you do yourself: counted a little, and seen by whoever small stands near
const mine=k=>{if(!G.me||G.deep||!G.self||Game.demo||G.time-(did[k]||-9)<2)return;did[k]=G.time;const d=g().did=g().did||{};d[k]=(d[k]||0)+1;watch(k,null,G.me.x,G.me.y)};
function init(){takenBy.clear();busy.clear();hs=null;job=null;ii.clear();for(const k in did)delete did[k];if(!tied){tied=1;
 wrap(Family,'goal',goal);wrap(Family,'room',(was,l)=>mn(cfg.cap,was()));wrap(Family,'arrivals',slow);
 wrap(Family,'tick',(w,l,dt)=>{const t=performance.now();before(l,dt);w();after(l,dt);stats.ms=stats.ms*.98+(performance.now()-t)*.02});
 if(typeof Food!=='undefined'&&Food.morning)wrap(Food,'morning',(w,l)=>{try{if(l===G.land)finish(l)}catch(e){console.warn('village',e)}return w()});
 wrap(Family,'talk',(w,p)=>{const r=w();try{const t=line(p);if(t&&r&&!r.prob)r.doing=t}catch(e){}return r});
 wrap(Family,'role',(w,p)=>{const r=w();if(p.vis)return'From far away';if(!p.lore&&!p.sit&&p.vl&&p.vl.w&&age(p)>=20&&!ours(p)&&p.id!==G.self){const s=Family.arch(p).n;return s&&r.includes(s)?r.replace(s,WORD[p.vl.w]):r}return r});
 // the bill for a child and the shop of the old game are gone
 Family.mayRaise=()=>false;Family.swap=()=>null;
 wrap(Family,'ask',(w,p)=>{if(!mayAsk(p))return false;const o=p.love;p.love=mx(8,o);const r=w();if(!r)p.love=o;hs=null;return r});
 if(typeof Works!=='undefined'&&Works.on)Works.on.push((e,l,x,d)=>{if(d&&!d.who&&(e==='put'||e==='take')&&x.t!=='table')mine(x.t==='pot'?'cook':'make')});
 wrap(Juice,'sound',(w,n,k,x)=>{if(x===undefined){const q={dig:'dig',pour:'water',fruit:'pick',chop:'build',reel:'hunt',bow:'hunt'}[n];if(q)mine(q)}return w()})}
 for(const p of G.people||[])if(p.vl){p.vl.f=p.vl.f||{};if(p.vl.b&&G.land)unload(p,null)}}
return{on,cfg,house,ours,could,cap,share,chores,favs,table,total,next,quiet,due,count,finish,way,go,busy,watch,trade,WORD,offers,swap,have,info,like,M:M_,market,pocket,wares,edible,visitor,mayAsk,together,cradle,livesIn,stats,shows,habit,bend,saga,stands,bendDay,dine,seat,v,init,tick,morning,line,ate:(p,id)=>{const a=Family.act&&Family.act.get(p.id);if(a&&!a.in&&Family.near.includes(a))tell('eat',a,{id})}}})();
