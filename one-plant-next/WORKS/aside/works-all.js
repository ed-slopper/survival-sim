'use strict';
// ---------- making things: a vessel stands in the yard, something goes in, time passes, something else comes out.
// Rules only. Nothing here draws or makes a sound: works-draw.js listens through Works.on. Loads after food.js (if there is one) and grass.js, before main.js.
// Nothing here runs a farm by itself: a hand fills every vessel and a hand empties it, yours or somebody's whose work it is. A basket holds a little and feeds nothing.
// For whoever works here (v = one of Works.list(land), who = {id,x,y}, missing: the player):
//  Works.state(v) 'empty' 'busy' 'ready', or 'keep' for what only keeps things   Works.ready(v) {id,n} or null   Works.stand(v,from) free ground beside it   Works.fit(v.t,id) 0..3 how well it suits
//  Works.put(v,item,n,who) how many went in (item: a food id, or {id,n})   Works.take(v,who,id,n) {id,n} or null
// Saved: land.ex.works={a:[things],u:hours}, G.works={t:hours,by:{food:[vessels it has been through]},hand:[things you carry]}
// A vessel is {t,x,y,v} and, when full, id,n (what went in), w (days worked), t0 (hour it was filled), own (by the player), rd (hour it was ready). A basket is {t,x,y,v,s:[[id,n],...]}
const Works=(()=>{
const T={jug:{w:1},jar:{w:1},press:{w:2},rack:{w:2},mill:{w:2},oven:{w:2},churn:{w:2},smoke:{w:2},basket:{w:1,keep:1,n:16,k:3},table:{w:2,keep:1,n:24,k:6},chest:{w:2,keep:1,n:60,k:8}};
const MAX=12,on=[],heat=[],tell=(e,l,p,d)=>{for(const f of on)f(e,l,p,d)};
const g=()=>G.works||(G.works={t:0,by:{},hand:[]}),st=l=>{const e=l.ex||(l.ex={});return e.works||(e.works={a:[],u:now()})},list=l=>l&&l.ex&&l.ex.works?l.ex.works.a:[];
// hours since the beginning. The day turns at six in the morning; it never runs backwards
const now=()=>{const w=g(),t=G.day*24+(G.hour+18)%24;if(t>w.t||w.t-t>30)w.t=t;return w.t};
// ---- a small stand-in until the food rules are there
const Stand=(()=>{const W={jug:['wine',2.5,'#8c2f55'],jar:['jam',1.5,''],press:['juice',.12,''],rack:['dried',1,''],mill:['flour',.3,'#f3e3c0'],oven:['pie',.2,'#d99a4e'],churn:['butter',.3,'#ffe08a'],smoke:['smoked',.8,'#a8552e']},ON={fruit:'#e0863c',berry:'#b8405a',meat:'#b9504a',fish:'#8fb0bf',root:'#e6b45c',mush:'#b98a50',honey:'#ffc64a'},C={apple:'#e8b04a',pear:'#d8cf5a',plum:'#8a3f86',grape:'#7a3a94',bramble:'#4e2a5e',berry:'#cf4058',pumpkin:'#e88a2e',grain:'#e8c868',nut:'#a86e3e',orange:'#f0942e'};
 const root=id=>id.replace(/^x_[a-z]+_/,''),how=id=>(/^x_([a-z]+)_/.exec(id)||[])[1],base=id=>typeof W_FOOD!=='undefined'&&W_FOOD[id]||['Fruit','fruit'];
 const tint=id=>{const r=root(id),h=how(id),c=C[r]||(C[r]=ON[base(r)[1]]||'#d8804a');return h==='wine'?mix(c,'#5a1838',.45):h==='flour'?'#f3e3c0':h==='dried'?mix(c,'#5a3020',.4):h==='smoked'?mix(c,'#4a2018',.45):c};
 const draw=(h,c)=>p=>{const m=[.52,.74,1,1.2,1.42].map(k=>k<=1?mix('#241018',c,k):mix(c,'#fff4d0',k-1)),cr=M.cream;if(h==='juice'||h==='wine'){p.ball(10,12.5,6.4,5.6,h==='wine'?M.moss:M.glass,{});p.ball(10,13,5,4.2,m,{z:6});p.rect(7,4,6,4,h==='wine'?M.moss:M.glass,{z:3,nx:-.3});p.rect(6,3,8,2,M.wood,{z:8})}else if(h==='jam'){p.rect(4,7,12,11,m,{z:2,nx:-.3});p.rect(3,3,14,4,cr,{z:6});p.rect(3,6,14,1,M.red,{z:9});p.px(6,9,'#fff4e0',0);p.px(6,10,'#fff4e0',0)}else if(h==='flour'){p.ball(10,13,7,5,cr,{});p.ball(10,8,4.4,3,m,{z:4});p.rect(6,9,8,1,M.wood,{z:9})}else if(h==='pie'){p.ball(10,13,8,4,M.wood,{});p.ball(10,10.5,7,3.8,m,{z:3});p.stroke([[5,10],[15,11]],.6,.6,cr,{z:9});p.stroke([[8,7.4],[12,13.6]],.6,.6,cr,{z:9})}else if(h==='butter'){p.rect(3,9,14,7,m,{z:2,ny:.2});p.rect(3,7,14,2,m,{z:3,t:1})}else for(const[x,y]of[[6,8],[13,7],[9.6,12],[5.6,15],[14,14]])p.ball(x,y,3.3,2.2,m,{z:y*.3,t:h==='smoked'?-.2:.1})};
 const known=id=>{const h=how(id);if(h&&typeof W_FOOD!=='undefined'&&!W_FOOD[id]){const b=base(root(id)),q=h[0].toUpperCase()+h.slice(1);W_FOOD[id]=[b[0]+' '+h,'fruit',3,0,1,1,0,draw(h,tint(id))];ICON['f_'+id]=W_FOOD[id][7]}return id};
 return{turn(id,t,d){const h=how(id),o=W[t]||W.jar,out=known(h==='wine'&&t==='jug'?id:'x_'+(h==='juice'&&t==='jug'?'wine':o[0])+'_'+root(id)),u=d/o[1];return u<1?{id,n:1,done:false,stage:u}:{id:out,n:1,done:true,stage:1}},takes:()=>true,name:id=>(known(id),W_FOOD[id]?W_FOOD[id][0]:id),icon:id=>Wild.icon(known(id)),tint,taste:id=>/grain|root/.test(root(id))?'mealy':/nut|seed/.test(root(id))?'oily':'sweet',good:()=>.5,likes:()=>0}})();
const F=()=>typeof Food!=='undefined'&&Food.turn?Food:Stand,kind=id=>Wild.KIND(id),taste=id=>F().taste(id);
const look=p=>p.id===undefined?null:F().turn(p.id,p.t,p.w,1),done=p=>{const q=look(p);return!!q&&q.done},landOf=p=>list(G.land).includes(p)?G.land:(G.lands||[]).find(l=>list(l).includes(p));
// ---- where things stand
const w=p=>T[p.t].w,at=(l,x,y)=>{x=Math.floor(x);y=Math.floor(y);for(const p of list(l))if(y===p.y&&x>=p.x&&x<p.x+w(p))return p;return null};
const near=(a,b)=>a!==b&&Math.abs(a.y-b.y)<2&&a.x<=b.x+w(b)&&b.x<=a.x+w(a);
const ground=(l,x,y,W)=>{for(let k=0;k<W;k++){if(!l.in(x+k,y))return false;const i=l.I(x+k,y);if(l.solid[i]||l.water[i]||l.can[i]||l.live[i]||l.busy[i]||l.keep&&l.keep[i]||l.plots.has(i)||l.parts.has(i)||i===l.homeI||at(l,x+k,y))return false}return true};
const mark=(l,p,b)=>{for(let k=0;k<w(p);k++)l.busy[l.I(p.x+k,p.y)]=b;l._wks=null};
const add=(l,p,x,y)=>{run(l);p.x=x;p.y=y;st(l).a.push(p);mark(l,p,1);tell('stand',l,p,ties(l).get(p));return p};
const lift=(l,p)=>{const a=st(l).a,i=a.indexOf(p);if(i<0)return null;run(l);a.splice(i,1);mark(l,p,0);g().hand.push(p);tell('lift',l,p);return p};
const make=(t,v=0)=>T[t].keep?{t,v,s:[]}:{t,v};
// who stands beside whom, worked out once after each change
const ties=l=>{if(l._wks)return l._wks;const m=new Map(),a=list(l);for(const p of a)m.set(p,a.filter(q=>near(p,q)));return l._wks=m};
// ---- baskets
const count=b=>b.s.reduce((n,q)=>n+q[1],0),room=(b,id)=>{const o=T[b.t],q=b.s.find(q=>q[0]===id);return!q&&b.s.length>=o.k?0:Math.max(0,o.n-count(b))};
const fill=(b,id,n)=>{n=Math.min(n,room(b,id));if(n>0){const q=b.s.find(q=>q[0]===id);if(q)q[1]+=n;else b.s.push([id,n])}return Math.max(0,n)};
const draw=(b,id,n)=>{const q=b.s.find(q=>q[0]===id);if(!q)return 0;n=Math.min(n,q[1]);q[1]-=n;if(!q[1])b.s.splice(b.s.indexOf(q),1);return n};
// ---- what suits which vessel: 0 not much, 3 made for it. Anything goes into anything; this only says what a person would think of first
const FIT={press:(k,s,b)=>b?0:k==='fruit'||k==='berry'?s==='mealy'?0:s==='oily'?2:3:0,mill:(k,s,b)=>s==='mealy'&&k!=='meat'&&k!=='fish'?b?b==='rack'?2:0:3:0,jug:(k,s,b)=>b==='press'?3:b?0:k==='honey'?2:k==='fruit'||k==='berry'?1:0,
 jar:(k,s,b)=>b==='rack'?0:b?0:k==='fruit'||k==='berry'||k==='root'||k==='mush'?2:0,rack:(k,s,b)=>b?0:k==='mush'||k==='leaf'?3:1,churn:(k,s,b)=>!b&&k==='milk'?3:0,oven:(k,s,b)=>b==='mill'?3:b?0:k==='root'||k==='meat'||k==='fish'||k==='egg'?2:k==='fruit'?1:0,smoke:(k,s,b)=>b?0:k==='meat'||k==='fish'?3:0};
const by=id=>g().by[id]||[],fit=(t,id)=>{const b=by(id);if(!FIT[t]||b.includes(t))return 0;return FIT[t](/^milk/.test(id)?'milk':/^egg/.test(id)?'egg':kind(id),taste(id),b[b.length-1])};
const empty=p=>{for(const k of['id','n','rd','own','t0'])delete p[k];p.w=0};
const learn=(p,out)=>{const o=g().by;if(out!==p.id&&!o[out])o[out]=[...by(p.id),p.t].slice(-8)};
// ---- helpers: what a plant gives because of what it became
const gift=s=>{if(!s)return{};if(s._gf)return s._gf;const o={},u=s.use&&s.use.v,d=(s.hab||[]).map(h=>h.do).join(),e=(s.genes||[]).map(q=>q.g).join();if(u==='warm'||/warm|steam|wake the ground/.test(d)||/ember|woolly/.test(e))o.warm=1;if(u==='cool'||/cool|freezing/.test(d))o.cold=1;if(/\bpop\b/.test(e)||/throw|lob|drop seeds|bounce/.test(d)||u==='give'||u==='lob')o.drop=1;Object.defineProperty(s,'_gf',{value:o,enumerable:false,configurable:true});return o};
const around=(l,p,r,f)=>{for(let y=p.y-r;y<=p.y+r;y++)for(let x=p.x-r;x<p.x+w(p)+r;x++)if(l.in(x,y)){const i=l.I(x,y),id=l.live[i];if(id)f(i,SP(id),x,y)}};
const BEAST={donkey:1,horse:1,cow:1};
// how fast it goes just now: 1 is plain
const help=(l,p)=>{if(p._ht>G.time&&p._h!==undefined)return p._h;let warm=0,cold=0,own=1;around(l,p,2,(i,s)=>{const o=gift(s);if(o.warm&&l.age[i]>4)warm++;if(o.cold&&l.age[i]>4)cold++});
 const F_=l.fire;if(F_&&F_[0]>0&&Math.hypot(F_[0]-p.x-w(p)/2,F_[1]-p.y)<3.5)warm++;for(const f of heat)warm+=f(l,p.x+w(p)/2,p.y+.5)||0;if(p.t==='mill'){p.by=0;if(typeof Herd!=='undefined'){const a=(l.ex&&l.ex.herd&&l.ex.herd.a||[]).filter(a=>BEAST[a.k]&&a.tr>30&&Math.hypot(a.x-p.x-1,a.y-p.y)<5)[0];if(a){own=1.5;p.by=a.id}}}
 let frost=0;try{frost=typeof Season!=='undefined'&&Season.at(l).temp<0}catch(e){}const h=own*(warm?warm>1?1.6:1.35:cold?.7:frost?.75:1);Object.defineProperty(p,'_ht',{value:G.time+2+Math.random(),writable:true,configurable:true,enumerable:false});Object.defineProperty(p,'_h',{value:h,writable:true,configurable:true,enumerable:false});Object.defineProperty(p,'_c',{value:cold,writable:true,configurable:true,enumerable:false});return h};
// the land's own way of picking, but caught before it falls
const pluck=(l,i)=>{const o=[],A=Drops.add,q={};for(const k of['sound','leaves','rustle','wob']){q[k]=Juice[k];Juice[k]=()=>{}}Drops.add=(k,x,y,d)=>{if(k==='fruit')o.push(d.id)};try{Flora.gather(l,i)}catch(e){console.warn(e)}finally{Drops.add=A;Object.assign(Juice,q)}return o.length?[o[0],o.length]:null};
// a plant that drops or throws what it bears: a basket right beside it catches it, one plant a morning. All others are picked by hand
const pick=(l,b)=>{let got=0;around(l,b,1,(i,s)=>{if(got||!s||i===l.homeI||!gift(s).drop)return;let c=null;const F_=typeof Food!=='undefined'&&Food;if(F_&&F_.crop){if(F_.ripe(l,i)&&(c=F_.crop(l,i)))c=[c.id,c.n]}else if(typeof Flora!=='undefined'&&Flora.gather)c=pluck(l,i)
  if(c){const n=fill(b,c[0],c[1]);got=1;tell('fall',l,b,{i,id:c[0],n});if(n<c[1]&&l===G.land&&!l.deep)Drops.add('fruit',b.x+.5,b.y+1,{id:c[0]})}})};
// ---- time. Everything is reckoned from the hour it was last looked at, so it goes on while you sleep, travel or are below
const step=(l,h,t)=>{for(const p of list(l)){if(p.s||p.id===undefined)continue;const q=look(p);if(q.done){if(!p.rd){p.rd=t;tell('done',l,p,q)}if(p._c)continue}p.w+=h/24*help(l,p)}};
const run=l=>{if(!l||!l.ex||!l.ex.works)return;const s=l.ex.works,t=now();let d=t-s.u;if(!(d>.03)){if(d<-1)s.u=t;return}if(!s.a.length){s.u=t;return}const n=Math.min(48,Math.ceil(d/2));for(let k=0;k<n;k++){s.u+=d/n;step(l,d/n,s.u)}s.u=t};
// ---- hands. Each says what happened, and never loses anything
const put=(p,it,n,who)=>{const l=landOf(p),id=it&&typeof it==='object'?it.id:it;n=Math.floor(n||it&&it.n||1);if(!l||!id)return 0;run(l);if(p.s){n=fill(p,id,n);if(n)tell('put',l,p,{id,n,who});return n}if(p.id!==undefined&&(p.id!==id||p.w>.02||done(p)))return 0;n=Math.min(n,MAX-(p.n||0));if(n<1)return 0;if(p.id===undefined){empty(p);p.id=id;p.n=0;p.t0=now()}if(!who)p.own=1;p.n+=n;tell('put',l,p,{id,n,who});return n};
// a finished thing, or what was put in by mistake just now. Out of a basket: what was laid in last, or so many of one kind
const take=(p,who,id,n)=>{const l=landOf(p);if(!l)return null;run(l);if(p.s){const q=id?p.s.find(q=>q[0]===id):p.s[p.s.length-1];if(!q)return null;const r={id:q[0],n:draw(p,q[0],n||q[1]),who};tell('take',l,p,r);return r}if(p.id===undefined)return null;const q=look(p);if(!q.done&&p.w>.04)return null;const r={id:q.done?q.id:p.id,n:p.n*(q.done?q.n||1:1),back:!q.done,who};if(q.done)learn(p,q.id);empty(p);tell('take',l,p,r);return r};
const ready=p=>{if(p.s)return p.s.length?{id:p.s[p.s.length-1][0],n:p.s[p.s.length-1][1]}:null;const q=look(p);return q&&q.done?{id:q.id,n:p.n*(q.n||1)}:null},state=p=>p.s?'keep':p.id===undefined?'empty':done(p)?'ready':'busy';
// the free ground nearest to somebody from which a hand reaches it
const stand=(p,from)=>{const l=landOf(p),W=w(p);let b=null,bd=1e9;for(let y=p.y-1;y<=p.y+1;y++)for(let x=p.x-1;x<=p.x+W;x++){if(y===p.y&&x>=p.x&&x<p.x+W||!Game.free(l,x,y))continue;const d=(from?Math.hypot(from.x-x-.5,from.y-y-.7):0)+(y<p.y?1.5:0);if(d<bd){bd=d;b={x:x+.5,y:y+.7}}}return b};
// what others may take or lay in: villagers, animals
const stock=l=>{const o=[];for(const b of list(l))if(b.s)for(const[id,n]of b.s)o.push({x:b.x+w(b)/2,y:b.y+.9,id,n,table:b.t==='table'?1:0,take:(k=1)=>{const m=draw(b,id,k);if(m)tell('eaten',l,b,{id,n:m});return m}});return o};
const basket=(l,x,y,id,n)=>{let m=0;for(const b of list(l))if(b.s&&m<n&&Math.hypot(b.x+w(b)/2-x,b.y+.5-y)<3.2){const k=fill(b,id,n-m);if(k){m+=k;tell('fall',l,b,{id,n:k,x,y})}}return m};
// ---- some of them stand about in the land already, left by somebody
const LEFT=[['press','jug','basket','jar'],['rack','mill','jug','basket'],['oven','chest','jar','basket'],['churn','smoke','jug','basket']];
const leave=l=>{const s=st(l);if(s.left)return;s.left=1;const r=new Rng(l.seed*31+7),o=l.pod||[l.homeI%l.W,l.homeI/l.W|0];LEFT[l.n%4].forEach((t,k)=>{for(let q=0;q<400;q++){const a=r.next()*TAU,d=5+k*2+q*.05,x=Math.round(o[0]+Math.cos(a)*d*1.5),y=Math.round(o[1]+3+Math.sin(a)*d*.8);if(l.in(x-1,y-1)&&l.in(x+3,y+1)&&ground(l,x,y,T[t].w)&&!blocked(l,x+.5,y+1.5)&&!l.solid[l.I(x,y+1)]){const p=make(t,r.int(3));p.x=x;p.y=y;p.old=1;s.a.push(p);mark(l,p,1);break}}})};
// the one table of the family: it stands before the own door, or by the fire, once somebody lives with you
const board=l=>{const s=st(l);if(s.tab||typeof Food==='undefined'||!Food.home||!Food.home().length)return;const me=(G.people||[]).find(p=>p.id===G.self),h=(G.homes||[]).find(h=>h.land===l.n&&me&&h.id===me.home),o=h?[h.x+.5,h.y+3]:l.fire&&l.fire[0]>0?[l.fire[0]+2,l.fire[1]+3]:[l.pod[0]+3,l.pod[1]+3];if([...(G.lands||[]).flatMap(list),...g().hand].some(p=>p.t==='table')){s.tab=1;return}
 let b=null,bd=1e9;for(let y=-5;y<8;y++)for(let x=-8;x<9;x++){const X=Math.round(o[0])+x,Y=Math.round(o[1])+y,d=Math.hypot(x+1,y*1.3);if(d<bd&&X>1&&Y>1&&l.in(X+3,Y+2)&&!(h&&Math.abs(X+1-h.x-.5)<1.6&&Y<h.y+2)&&ground(l,X,Y,2)&&Game.free(l,X,Y)&&Game.free(l,X+1,Y)&&Game.free(l,X,Y+1)&&Game.free(l,X+1,Y+1)&&!(l===G.land&&Math.hypot(G.me.x-X-1,G.me.y-Y-.5)<1.8)){bd=d;b=[X,Y]}}if(b){s.tab=1;add(l,make('table',0),...b)}};
const ids=()=>[...(G.lands||[]).flatMap(list),...g().hand].flatMap(p=>p.s?p.s.map(q=>q[0]):p.id===undefined?[]:[p.id]);let tt=0,tt2=0,bt=0;
return{T,MAX,on,heat,F,Stand,now,list,at,near,ties:(l,p)=>ties(l).get(p)||[],ground,add,lift,make,put,take,ready,state,stand,landOf,fill,draw_:draw,look,done,count,room,fit,help,gift,run,stock,basket,leave,by,w,hand:()=>g().hand,
 init(){g();for(const l of G.lands||[])if(l.ex&&l.ex.works){l._wks=null;for(const p of l.ex.works.a)mark(l,p,1)}if(!Game.demo&&G.land&&G.land.v3)leave(G.land);if(typeof Food!=='undefined'){Food.basket=basket;if(Food.from&&!Food.from.includes(stock))Food.from.push(stock);if(Food.keep&&!Food.keep.includes(ids))Food.keep.push(ids)}},
 morning(l){for(const b of list(l))if(b.s)pick(l,b)},
 tick(l,dt){if((tt-=dt)>0)return;tt=.4;const s=G.land;if(s&&s.v3){leave(s);if(!s.deep&&(bt=(bt+1)%12)===0)board(s)}for(const q of G.lands||[])if(q===s||(tt2=(tt2+1)%9)===0)run(q);if(s&&!s.deep&&l===s)for(const d of Drops.list)if(d.k==='fruit'&&!d.fly&&d.z<.3&&!d.dead)for(const b of list(s))if(b.s&&Math.abs(d.x-b.x-w(b)/2)<w(b)/2+.35&&Math.abs(d.y-b.y-.6)<.75&&fill(b,d.id,1)){d.dead=1;tell('fall',s,b,{id:d.id,n:1,x:d.x,y:d.y});break}},
 block(l,x,y){return!l.deep&&!!list(l).length&&!!at(l,x,y)}}})();
