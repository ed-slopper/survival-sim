# LANDS: ways on foot, the drain, the second land. python3 patch.py <copy of the game>. Every text must be there exactly once, else nothing is written
import sys,os
g=sys.argv[1]+'/';d=os.path.dirname(os.path.abspath(__file__))+'/'
S='src/start.js';W='src/world.js';M='src/main.js'
NEW=('ways.js','drain.js','white.js','quay.js')
R=[
('index.html','<script src=src/main.js></script>',''.join('<script src=src/%s></script>'%f for f in NEW)+'<script src=src/main.js></script>'),
(M,"const MODS=()=>[","const MODS=()=>[typeof Ways!=='undefined'&&Ways,typeof Drain!=='undefined'&&Drain,typeof White!=='undefined'&&White,typeof Quay!=='undefined'&&Quay,"),
# which hand makes a new land, and how big it is
(W,"(typeof Start==='undefined'?Lands.ver:3)*1e6","(typeof Start==='undefined'?Lands.ver:typeof Ways!=='undefined'?Ways.ver(n):3)*1e6"),
(W,"W=this.W=big?Start.SIZE[0]:","SZ=big&&typeof Ways!=='undefined'?Ways.size(n,this.ver):big?Start.SIZE:0,W=this.W=big?SZ[0]:"),
(W,"H=this.H=big?Start.SIZE[1]:","H=this.H=big?SZ[1]:"),
(S,"function gen(l,r){const{W,H,N}=l,k=l.n%5,P=EARTH[k]","function gen(l,r){if(l.ver>3&&typeof Ways!=='undefined'&&Ways.gen(l,r))return;const{W,H,N}=l,k=l.n%5,P=EARTH[k]"),
(S,"const w=l.wall=heights(l),sp=","const w=l.wall=typeof Ways!=='undefined'?Ways.carve(l,heights(l),mid):heights(l),sp="),
(S,"l.start();l.soil0=Uint8Array.from(l.soil,v=>v*255)}\nconst clearAt","l.start();l.soil0=Uint8Array.from(l.soil,v=>v*255);if(typeof Ways!=='undefined')Ways.done(l)}\nconst clearAt"),
(S,"m:TONES.map(T=>","m:(l.tones||TONES).map(T=>"),
(S,"if(l.face)horizon(l,GL.w);","if(l.face)(l.far||horizon)(l,GL.w);"),
(S,"const S={hop:v=>","const S={I_:{ease,leads,clearAt,open,tiles,rock,fallen,dust},hop:v=>"),
# a land that nothing of yours holds has no first plant to bring back
(S,"if(!l.live[l.homeI]&&!G.sprig&&!Game.demo&&l===G.land){","if(!l.live[l.homeI]&&!G.sprig&&!Game.demo&&l===G.land&&!(typeof Drain!=='undefined'&&Drain.hold(l))){"),
(S,"if(!g.live[g.homeI]){g.live","if(!g.live[g.homeI]&&!(typeof Drain!=='undefined'&&Drain.hold(g))){g.live"),
(S,"if(l.plots.has(i)||i===l.homeI||l.can[i]||l.water[i]||(l.solid[i]","if(l.plots.has(i)||i===l.homeI&&!(l.n&&typeof Drain!=='undefined'&&Drain.on())||l.can[i]||l.water[i]||(l.solid[i]"),
# the ways that had a question before
(S,"if(T.t==='pass'){l.awake=true;Game.gate()}else if(T.t==='back')Game.travel(G.lands[l.n-1]);","if(T.t==='pass'){if(!(typeof Ways!=='undefined'&&Ways.pass(l))){l.awake=true;Game.gate()}}else if(T.t==='back'){if(!(typeof Ways!=='undefined'&&Ways.home(l)))Game.travel(G.lands[l.n-1])}"),
# heavy legs
(M,"*Wild.pace()*G.speed*","*Wild.pace()*(typeof Drain!=='undefined'?Drain.step():1)*G.speed*"),
# where water stands after rain
('src/season.js',"+(l.floor[i]?.12:0))*255;","+(l.floor[i]?.12:0)+(l.hollow?l.hollow(x,y):0))*255;"),
# only lands one has been in, and nothing to reach
('src/ui.js',"const n=Math.max(G.lands.length,Math.min(5,G.lands.length+1));","const n=typeof Ways!=='undefined'&&Ways.on()?G.lands.length:Math.max(G.lands.length,Math.min(5,G.lands.length+1));"),
]
T={};bad=0
for f in NEW:
    if os.path.exists(g+'src/'+f):bad+=1;print('FAULT exists already',f)
for f,a,b in R:
    if f not in T:T[f]=open(g+f,encoding='utf8',newline='').read()
    c=T[f].count(a)
    if c!=1:bad+=1;print('FAULT',c,f,a[:80]);continue
    T[f]=T[f].replace(a,b)
if bad:sys.exit('nothing written, faults: %d'%bad)
for f in NEW:T['src/'+f]=open(d+f,encoding='utf8').read()
for f in T:open(g+f,'w',encoding='utf8',newline='').write(T[f])
print(len(R),'replacements,',len(NEW),'new files, 0 faults')
