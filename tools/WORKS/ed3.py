p='works.js';t=open(p).read()
def r(a,b,c=1):
    global t
    assert t.count(a)==c,(t.count(a),a[:70]); t=t.replace(a,b)
def cut(a,b,new):
    global t
    i=t.index(a);j=t.index(b,i);t=t[:i]+new+t[j:]
r("//  Works.state(v) 'empty' 'busy' 'ready', or 'keep' for the table","//  Works.state(v) 'empty' 'busy' 'ready' 'buried', or 'keep' for the table")
r("// Saved: land.ex.works","//  Works.give('jar'|'jug'|'pot',who?) puts one into the player's hands (false: they have one already)   Works.had(kind)\n// Saved: land.ex.works")
r("hand:[things you carry]}","hand:[things you carry],got:{kind:1}}")
r("own (by the player), rd","own (by the player), rd")
r("const lift=(l,p)=>{const a=st(l).a,i=a.indexOf(p);if(i<0)return null;","// only an empty one can be lifted: full they are too heavy, so nobody carries water in them\nconst heavy=p=>!!p.bur||(p.s?p.s.length>0:p.id!==undefined);\nconst lift=(l,p)=>{const a=st(l).a,i=a.indexOf(p);if(i<0||heavy(p))return null;")
r("n=Math.floor(n||it&&it.n||1);if(!l||!id)return 0;","n=Math.floor(n||it&&it.n||1);if(!l||!id||p.bur)return 0;")
r("// a finished thing, or what was put in by mistake just now. Off the table","// what was put in by mistake just now comes back whole\nconst undo=p=>{const l=landOf(p);if(!l||p.s||p.id===undefined||done(p))return null;const r={id:p.id,n:p.n,back:1};empty(p);tell('take',l,p,r);return r};\n// a finished thing. Off the table")
r("if(!q.done&&p.w>.04)return null;const r={id:q.done?q.id:p.id,n:p.n*(q.done?q.n||1:1),back:!q.done,who};if(q.done)learn(p,q.id);","if(!q.done)return null;const r={id:q.id,n:p.n*(q.n||1),who};learn(p,q.id);")
r("p.s?'keep':p.id===undefined","p.s?'keep':p.bur?'buried':p.id===undefined")
cut("// ---- some of them stand about","// the one table","""// ---- one thing at a time. The pot lies in the dust near where one woke; the wind lays its rim bare the day after something first grows that can be eaten. The jar and the jug are found or swapped for elsewhere: give()
const had=k=>!!(g().got||{})[k]||[...(G.lands||[]).flatMap(list),...g().hand].some(p=>p.t===k&&!p.bur);
const got=k=>{const w=g();(w.got=w.got||{})[k]=1},give=k=>{if(!T[k]||had(k))return false;got(k);g().hand.push(make(k,k==='jug'?0:1));tell('given',G.land,null,{k});return true};
const eats=l=>{const F_=typeof Food!=='undefined'&&Food.of?s=>Food.of(s):s=>typeof Flora!=='undefined'&&Flora.food&&Flora.food(s.look),n=new Set();for(let i=0;i<l.N;i++)if(l.live[i])n.add(l.live[i]);for(const id of n){const s=SP(id);if(s&&F_(s))return true}return false};
const show=l=>{const s=st(l);if(l.n||s.pot||G.day<8)return;if(s.eday===undefined&&eats(l))s.eday=G.day;if(!(G.day>s.eday||G.day>=15)||had('pot'))return;const o=l.pod||l.home,b=find(l,[o[0]+(l.seed%2?-5:4),o[1]+4]);if(!b)return;s.pot=1;const p=make('pot',0);p.bur=3;clear(l,b);add(l,p,...b)};
// one stroke of the hand
const dig=p=>{const l=landOf(p);if(!l||!p.bur)return 0;p.bur--;if(!p.bur){delete p.bur;got('pot')}tell('dig',l,p,{left:p.bur||0});return 1};
// two tiles of ground near o. Free ground first; where all is overgrown, a few of the commonest plants make room: never the home plant, a tended one or a rare kind
const find=(l,o,no)=>{const weed=i=>{const id=l.live[i];return!id||i!==l.homeI&&!(l._tn&&l._tn.has(i))&&SP(id)&&SP(id).count>5},bare=(X,Y)=>{for(let k=0;k<2;k++){const i=l.I(X+k,Y);if(!weed(i))return false;const was=l.live[i];l.live[i]=0;const ok=ground(l,X+k,Y,1);l.live[i]=was;if(!ok)return false}return true},way=(X,Y)=>[[X,Y+1],[X+1,Y+1],[X-1,Y],[X+2,Y]].some(([x,y])=>Game.free(l,x,y));
 let b=null,bd=1e9;for(const hard of[0,1]){if(b)break;for(let y=-5;y<8;y++)for(let x=-8;x<9;x++){const X=Math.round(o[0])+x,Y=Math.round(o[1])+y,d=Math.hypot(x+1,y*1.3);if(d<bd&&X>1&&Y>1&&l.in(X+3,Y+2)&&!(no&&no(X,Y))&&(hard?bare(X,Y)&&way(X,Y):ground(l,X,Y,2)&&Game.free(l,X,Y+1)&&Game.free(l,X+1,Y+1))&&!(l===G.land&&Math.hypot(G.me.x-X-1,G.me.y-Y-.5)<1.8)){bd=d;b=[X,Y]}}}return b};
const clear=(l,b)=>{for(let k=0;k<2;k++){const i=l.I(b[0]+k,b[1]);if(l.live[i]){l.live[i]=0;l.dirty=true}}l.count()};
""")
i=t.index(" // free ground first. Where all is overgrown");j=t.index("const ids=()=>",i)
t=t[:i]+" const b=find(l,o,h&&((X,Y)=>Math.abs(X+1-h.x-.5)<1.6&&Y<h.y+2));if(b){s.tab=1;clear(l,b);add(l,make('table',0),...b)}};\n"+t[j:]
r("stock,leave,","stock,give,had,dig,undo,heavy,show,")
r("if(!Game.demo&&G.land&&G.land.v3)leave(G.land);","")
r("if(s&&s.v3){leave(s);if(!s.deep&&(bt=(bt+1)%12)===0)board(s)}","if(s&&s.v3&&!s.deep&&(bt=(bt+1)%12)===0){show(s);board(s)}")
r(" tick(l,dt){"," // the old machines that ran by themselves are gone; who has some keeps them. The others help what is near and come without a word\n old:m=>/^(vine|shaker|hollow|planter|rotter|rootling|dreamer)$/.test(m),\n tick(l,dt){")
open(p,'w').write(t)
p='works-draw.js';t=open(p).read()
r("p.ball(19,15.8,8.4,1.9,m||HOLE,{z:18,t:.3});","p.ball(19,15.8,8.4,1.9,m||HOLE,{z:18,t:.3});for(const[x,y]of[[11,15],[12,15],[11,16],[12,16],[13,16],[12,17]])p.px(x,y,HOLE,0,{z:30});p.stroke([[13,17],[14.4,20],[13.4,22.6]],.35,.3,HOLE,{z:22});")
r(" spoon:()=>"," bury:(d,D)=>mk(38,20,p=>{p.ball(19,16,17,3.4,D,{t:-.2});p.ball(19,12-(3-d)*1.6,10.4,3,SOOT,{z:4,t:.9});p.ball(19,11.8-(3-d)*1.6,8.2,1.9,d===3?D:HOLE,{z:9,t:d===3?-.4:0});if(d<3)p.ball(19,14,10.8,4,SOOT,{z:1});p.stroke([[9,12-(3-d)*1.6],[7,8-(3-d)*1.5],[11,5-(3-d)],[17,7-(3-d)]],.7,.6,M.iron,{z:7});for(let i=0;i<9;i++){const x=3+i*4,h=hash2(i,d);p.ball(x,15.6+(i%2)*1.4,3.4+h,2+h*(d===3?1.6:.7),D,{z:12,t:h*.5-.2})}p.ball(28,10.6-(3-d)*1.2,2.6,1.3,D,{z:10})}),\n spoon:()=>")
r(" else if(p.t==='pot'){"," else if(p.t==='pot'&&p.bur){const D=l.L.dirt;GL.sprite(Atlas.get('wk_bury'+p.bur+'_'+l.n%5,()=>A.bury(p.bur,D)),X,Yh+2,E);if(!ghost&&Math.sin(t*.9+id)>.985)Juice.bit({x:X/TS+.3,y:p.y+.9,z:.6,vx:0,vy:0,vz:0,g:0,c:'#fff3c4',w:1,l:.35,e:1})}\n else if(p.t==='pot'){")
r("if(l!==G.land||G.deep","if(!p||l!==G.land||G.deep")
r(" else if(e==='stand')"," else if(e==='dig'){o.sq=t;Juice.sound('dig');Juice.dust(x,y,d.left?9:16,l.L.dirt[1]);if(!d.left){o.hop=t+.1;Juice.sparks(x,y-.5,10,'#ffe08a');Juice.sound('good')}}\n else if(e==='stand')")
r("// verb: in a sweep","// the very same vessel tapped once more: within a third of a second it is one tap, within a second and a half it takes back what was just put in\nlet taps=0,mine={t:-9};\n// verb: in a sweep")
r("const use=(p,verb)=>{const l=G.land;","const use=(p,verb)=>{const o=mine,N=taps;if(p.bur){if(!verb)Works.dig(p);return''}if(!verb&&o.p===p&&G.time-o.t<.35)return'';const did=act(p,verb,!verb&&o.p===p&&o.did==='put'&&N-o.n<=1&&G.time-o.t<1.5);mine={p,t:G.time,did,n:N};return did};\nconst act=(p,verb,back)=>{const l=G.land;")
r(" // the hand has food and there is room for it"," if(back){const r=Works.undo(p);if(r){keep(r.id,r.n);return'take'}}\n // the hand has food and there is room for it")
r("const lift=p=>{Works.lift(G.land,p);","const lift=p=>{if(!Works.lift(G.land,p)){of(p).sq=G.time;return void Juice.sound('no')}")
r("{const l=G.land,W=Works.T[k].w,m=G.me;if(","{const l=G.land,W=Works.T[k].w,m=G.me;if(L()!==l||")
r(" wrap(UI,'pick'"," wrap(Game,'click',function(w,first){if(first)taps++;return w(first)});\n wrap(UI,'pick'")
r("else use(p)}});","else{taps++;use(p)}}});")
r("do(T){const p=T.p;if(held()){","do(T){const p=T.p;if(held()){if(!mouse.down)taps++;")
open(p,'w').write(t)
p='patch.py';t=open(p).read()
r("]\ntext={}",""" ('src/systems.js',"if(m&&!G.known[m]){G.known[m]=1;G.newPart=m;setTimeout(()=>UI.card({kind:'part',part:m}),1500)}","if(m&&!G.known[m]&&!Works.old(m)){G.known[m]=1;G.newPart=m;UI.sig=''}",1),
]\ntext={}""")
open(p,'w').write(t)
