p='works.js';t=open(p).read()
def r(a,b,c=1):
    global t
    assert t.count(a)==c,(t.count(a),a[:70]); t=t.replace(a,b)
def cut(a,b,new):
    global t
    i=t.index(a);j=t.index(b,i);t=t[:i]+new+t[j:]
cut("// Saved: land.ex.works","const Works=","""// Nothing here runs a farm by itself: a hand fills every vessel and a hand empties it, yours or somebody's whose work it is. A basket holds a little and feeds nothing.
// For whoever works here (v = one of Works.list(land), who = {id,x,y}, missing: the player):
//  Works.state(v) 'empty' 'busy' 'ready', or 'keep' for what only keeps things   Works.ready(v) {id,n} or null   Works.stand(v,from) free ground beside it   Works.fit(v.t,id) 0..3 how well it suits
//  Works.put(v,item,n,who) how many went in (item: a food id, or {id,n})   Works.take(v,who,id,n) {id,n} or null
// Saved: land.ex.works={a:[things],u:hours}, G.works={t:hours,by:{food:[vessels it has been through]},hand:[things you carry]}
// A vessel is {t,x,y,v} and, when full, id,n (what went in), w (days worked), t0 (hour it was filled), own (by the player), rd (hour it was ready). A basket is {t,x,y,v,s:[[id,n],...]}
""")
r("basket:{w:1,keep:1,n:48,k:5},chest:{w:2,keep:1,n:200,k:14}","basket:{w:1,keep:1,n:16,k:3},table:{w:2,keep:1,n:24,k:6},chest:{w:2,keep:1,n:60,k:8}")
r("mill:{w:2,slow:1}","mill:{w:2}")
r("done=p=>{const q=look(p);return!!q&&q.done};","done=p=>{const q=look(p);return!!q&&q.done},landOf=p=>list(G.land).includes(p)?G.land:(G.lands||[]).find(l=>list(l).includes(p));")
r("p.x=x;p.y=y;p.f=p.id===undefined?0:p.f;","p.x=x;p.y=y;")
r("// ---- what a vessel would reach for by itself. 0 never. By hand anything goes in; by itself each keeps to what it is good at, and never takes what it has already had","// ---- what suits which vessel: 0 not much, 3 made for it. Anything goes into anything; this only says what a person would think of first")
cut("const fetch=(l,p,t)","const empty=p","")
r("const empty=p=>{delete p.id;delete p.n;delete p.q;p.w=0}","const empty=p=>{for(const k of['id','n','rd','own','t0'])delete p[k];p.w=0}")
cut("// into the basket that has the same","// ---- helpers","")
r("own=2.5;p.by=a.id","own=1.5;p.by=a.id")
r("warm>1?2:1.6:cold?.6:frost?.7:1)","warm>1?1.6:1.35:cold?.7:frost?.75:1)")
r("if(u==='wet'||u==='mist'||/\\bwet\\b|mist/.test(d))o.wet=1;","if(/\\bpop\\b/.test(e)||/throw|lob|drop seeds|bounce/.test(d)||u==='give'||u==='lob')o.drop=1;")
r("// a basket under a plant catches what is ripe, one plant an hour","// a plant that drops or throws what it bears: a basket right beside it catches it, one plant a morning. All others are picked by hand")
r("if(got||!s||i===l.homeI)return;","if(got||!s||i===l.homeI||!gift(s).drop)return;")
cut("const step=(l,h,t)","const run=l","""const step=(l,h,t)=>{for(const p of list(l)){if(p.s||p.id===undefined)continue;const q=look(p);if(q.done){if(!p.rd){p.rd=t;tell('done',l,p,q)}if(p._c)continue}p.w+=h/24*help(l,p)}};
""")
cut("const n=Math.min(240","};\n","const n=Math.min(48,Math.ceil(d/2));for(let k=0;k<n;k++){s.u+=d/n;step(l,d/n,s.u)}s.u=t")
cut("const put=(l,p,id,n)","// what others may take",r"""const put=(p,it,n,who)=>{const l=landOf(p),id=it&&typeof it==='object'?it.id:it;n=Math.floor(n||it&&it.n||1);if(!l||!id)return 0;run(l);if(p.s){n=fill(p,id,n);if(n)tell('put',l,p,{id,n,who});return n}if(p.id!==undefined&&(p.id!==id||p.w>.02||done(p)))return 0;n=Math.min(n,MAX-(p.n||0));if(n<1)return 0;if(p.id===undefined){empty(p);p.id=id;p.n=0;p.t0=now()}if(!who)p.own=1;p.n+=n;tell('put',l,p,{id,n,who});return n};
// a finished thing, or what was put in by mistake just now. Out of a basket: what was laid in last, or so many of one kind
const take=(p,who,id,n)=>{const l=landOf(p);if(!l)return null;run(l);if(p.s){const q=id?p.s.find(q=>q[0]===id):p.s[p.s.length-1];if(!q)return null;const r={id:q[0],n:draw(p,q[0],n||q[1]),who};tell('take',l,p,r);return r}if(p.id===undefined)return null;const q=look(p);if(!q.done&&p.w>.04)return null;const r={id:q.done?q.id:p.id,n:p.n*(q.done?q.n||1:1),back:!q.done,who};if(q.done)learn(p,q.id);empty(p);tell('take',l,p,r);return r};
const ready=p=>{if(p.s)return p.s.length?{id:p.s[p.s.length-1][0],n:p.s[p.s.length-1][1]}:null;const q=look(p);return q&&q.done?{id:q.id,n:p.n*(q.n||1)}:null},state=p=>p.s?'keep':p.id===undefined?'empty':done(p)?'ready':'busy';
// the free ground nearest to somebody from which a hand reaches it
const stand=(p,from)=>{const l=landOf(p),W=w(p);let b=null,bd=1e9;for(let y=p.y-1;y<=p.y+1;y++)for(let x=p.x-1;x<=p.x+W;x++){if(y===p.y&&x>=p.x&&x<p.x+W||!Game.free(l,x,y))continue;const d=(from?Math.hypot(from.x-x-.5,from.y-y-.7):0)+(y<p.y?1.5:0);if(d<bd){bd=d;b={x:x+.5,y:y+.7}}}return b};
""")
r("['press','jug','basket','basket','jar'],['rack','mill','basket','jug'],['oven','chest','basket','jar'],['churn','smoke','basket','jug']","['press','jug','basket','jar'],['rack','mill','jug','basket'],['oven','chest','jar','table'],['churn','smoke','jug','basket']")
r("ground,add,lift,make,put,take,look,done,","ground,add,lift,make,put,take,ready,state,stand,landOf,fill,draw_:draw,look,done,")
r("Food.from.push(stock)}}","Food.from.push(stock);if(Food.keep&&!Food.keep.includes(ids))Food.keep.push(ids)}}")
r("let tt=0,tt2=0;","const ids=()=>[...(G.lands||[]).flatMap(list),...g().hand].flatMap(p=>p.s?p.s.map(q=>q[0]):p.id===undefined?[]:[p.id]);let tt=0,tt2=0;")
r(" tick(l,dt){"," morning(l){for(const b of list(l))if(b.s)pick(l,b)},\n tick(l,dt){")
open(p,'w').write(t)
p='works-draw.js';t=open(p).read()
r("One press: put in, or take out. A longer press: lift the whole thing, with all that is in it","One press: put in, or take out. Kept pressed and swept over others: the same for each. Kept still: lift the whole thing, with all that is in it")
r("const o=of(p),[x,y]=mid(p),m=G.me,t=G.time","const o=of(p),[x,y]=mid(p),m=d&&d.who&&d.who.x!==undefined?d.who:G.me,t=G.time")
cut(" else if(e==='fetch')"," else if(e==='fall')","")
r("m.x,m.y-.9,p,()=>Juice.sound('pick',2))","m.x,m.y-.9,p,m===G.me&&(()=>Juice.sound('pick',2)))")
r("t==='chest'?S('chestF',v):","t==='chest'?S('chestF',v):t==='table'?S('table',v):")
r(" chestB:v=>"," table:v=>mk(38,24,p=>{const W=PLANK;for(const x of[4,31])p.rect(x,9,4,14,W,{nx:x<9?-.2:.2});p.rect(8,15,24,2,W,{z:-1,t:-.7});for(let i=0;i<4;i++)p.rect(1+(i%2),2+i*2,36-(i%3),2,W,{z:4,ny:-.5,t:.5-(i%2)*.25});p.rect(1,10,36,2,W,{z:4,ny:.5,t:-.3});for(const x of[6,32])p.px(x,5,M.iron[1],0,{z:20});p.stroke([[12,4],[19,5],[24,4]],.3,.3,W,{z:12,t:-1})}),\n chestB:v=>")
r(" else if(p.t==='jug'){"," else if(p.t==='table'){GL.sprite(S('table',v),X,Yh,E);if(p.s.length)pile(p,X,Yh-14,z+.4,2)}\n else if(p.t==='jug'){")
cut("const use=p=>{","let press=null;","""// verb: in a sweep only the same again. Gives back what was done: 'put', 'take' or ''
const use=(p,verb)=>{const l=G.land;Works.run(l);const f=food(),h=G.tool==='food'&&f,have=h?G.pantry[f]:0;
 // the hand has food and there is room for it: a whole load goes in
 if(h&&verb!=='take'&&(p.s||p.id===undefined||p.id===f&&p.w<.02&&p.n<Works.MAX)){Wild.sync();const n=Works.put(p,f,have);if(n){Wild.spend(f,n);redo();return'put'}}
 if(verb==='put')return'';if(verb==='take'&&!p.s&&Works.state(p)!=='ready')return'';
 const r=Works.take(p);if(r){keep(r.id,r.n);return'take'}if(verb)return'';
 if(p.id!==undefined&&!p.s){of(p).sq=G.time;snd.bub(p);return''}
 // nothing in the hand, but something in the bag: it is in the hand now, and the next press puts it in
 if(!h&&f){let b=f,bv=-1;for(const id of ids()){const v=p.s?0:Works.fit(p.t,id);if(v>bv){bv=v;b=id}}G.foodSel=b;G.tool='food';Juice.sound('ui',3);redo();of(p).hop=G.time;return''}no(p);return''};
""")
r("press={p,t:0};","press={p,t:0,did:new Set()};")
i=t.index("Works.tick=(l,dt)");j=t.index("return{S,plain")
t=t[:i]+"""const under=()=>{const o=Game.over,T=mouse.down&&o&&Works.thing(o,G.land);return T&&T.p};
Works.tick=(l,dt)=>{tick(l,dt);if(!press)return;const P=press,p=P.p,q=under();P.t+=dt;if(G.deep||UI.open||!Works.list(G.land).includes(p)){press=null;return}
 if(P.verb!==undefined){if(!held()){press=null;return}if(q&&P.verb&&!P.did.has(q)&&Game.reach(clamp(G.me.x,q.x+.5,q.x+Works.w(q)-.5),q.y+.6,3.1)){P.did.add(q);use(q,P.verb)}}
 else if(q&&q!==p){P.did.add(p);P.verb=use(p)}else if(!held()){press=null;use(p)}else if(P.t>.5){press=null;mouse.down=false;keys.e=keys[' ']=0;lift(p)}};
"""+t[j:]
open(p,'w').write(t)
