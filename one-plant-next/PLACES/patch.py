# PLACES' own lines. Run on a COPY of the game:  python3 patch.py <game folder>
import sys,shutil,os
g=sys.argv[1];miss=0;here=os.path.dirname(os.path.abspath(__file__))
if os.path.realpath(g).endswith('/game-plan/one-plant'): sys.exit('not the live game')
def sub(f,a,b):
    global miss
    p=g+'/'+f;t=open(p).read();c=t.count(a)
    if c!=1: print('!!',f,c,a[:90]);miss+=1;return
    open(p,'w').write(t.replace(a,b))
for f in('places.js','places-draw.js'): shutil.copy(here+'/'+f,g+'/src/'+f)
P="typeof Places!=='undefined'&&"
R='src/ruins.js'
sub(R,"function plan(v,r,flip,K){if(v.th==='cinema')return cinema(v,r,flip,K);","function plan(v,r,flip,K,own){if(!own&&"+P+"Places.has(v))return Places.plan(v,r,flip,K,(a,b,c,d)=>plan(a,b,c,d,1));if(v.th==='cinema')return cinema(v,r,flip,K);")
sub(R,"n=Math.max(n,o.ord+1);v.ord=n;","n=Math.max(n,o.ord+1);v.ord=n;v.pl=1;")
sub(R,"plug(by.F&&D(by.L,by.F));","plug(by.F&&D(by.L,by.F));for(const[a,b]of s.plan2.mud||[])plug(D(by[a],by[b]));")
sub(R,"function hint(s,d){","function hint(s,d){if(d.push)return Places.push(s,d);")
sub(R,"if(v.pow||OWN[v.th])s.pw=null;s.name=' '}","if(v.pow||OWN[v.th])s.pw=null;s.name=' ';if("+P+"1)Places.after(s,B)}")
sub(R,"function solve(s,R,film){R.done=1;","function solve(s,R,film){if("+P+"1)Places.solved(s,R);R.done=1;")
sub(R,"function swap(s,q,n,v,t,k){if(!is(s))return null;","function swap(s,q,n,v,t,k){if(!is(s))return null;if("+P+"Places.is(s)){const p=Places.D.swap(s,q,n,t);if(p)return p}")
V='src/vaults.js'
sub(V,"{if(!join(by[j[0]],by[j[1]],'',j[2]))return null}","{const d=join(by[j[0]],by[j[1]],j[3]?'short':'',j[2]);if(!d)return null;if(j[3]){d.push=j[3];d.from=by[j[1]]}}")
sub(V,"d.open=d.why==='short'?!!v.done:","d.open=d.push?!!(v.push&&v.push[d.push]):d.why==='short'?!!v.done:")
sub(V,"s.cls[i]===2?3:s.water[i]?4:1","s.cls[i]===2?3:s.water[i]||s.dry&&s.dry[i]?4:1")
sub(V," // ---- order of work:"," if("+P+"PL){Places.eat(s,v,seed);B.re();Places.fill(s);B.re()}\n // ---- order of work:")
sub(V,"if(N4)Ruins.puzzles(PZ,{B,s,pc,res,spot});","if(N4)Ruins.puzzles(PZ,{B,s,pc,res,spot});if("+P+"1)Places.puzzles(PZ,{B,s,res});")
sub(V," return{s,id,P:P_,w,h,X0,Y0,k,bt,dR:near("," const bd=s.bk?Places.px.edge(s,k,w,h,X0,Y0,near,P_.seed):null;return{s,id,P:P_,w,h,X0,Y0,k,bt,bd,dR:near(")
sub(V,"near([0,1,1,1,1]),dF:","near([0,1,1,1,1,1,1]),dF:")
sub(V,"const c=o?(s.cls[i]===2?3","const c=o?(s.bk&&s.bk[i]?5:s.led&&s.led[i]?6:s.cls[i]===2?3")
sub(V,"else if(q===4){let up=0;","else if(q===4){if(s.wild&&s.wild[ty*W+(x>>4)]){cd[p+3]=0;continue}let up=0;")
sub(V,"  if(q===1||q===3){if(q===3){","  if(q>4)mul=Places.px.mud(J,i,x,y,o,q,S_,T);else if(J.bd&&q===0)mul=Places.px.rock(J,i,x,y,o,S_,T,cap);else if(q===1||q===3){if(q===3&&J.bd)mul=Places.px.step(o,x,y,S_,sd);else if(q===3){")
sub(V,"if(S_.ru)Dress.wall(o,x,b,hh,S_,T,y);","if(S_.ru)Dress.wall(o,x,b,hh,S_,T,y);if(J.bd)Places.px.wall(s,o,x,y,b,hh,T,sd);")
sub('src/dress.js'," if(!ru.lv||sw>.7)return 0;const n="," if(s.v.pl&&s.bk){Places.px.floor(o,x,y,ru,s);return 0}if(!ru.lv||sw>.7)return 0;const n=")
sub('src/dress.js',"if(sw>.35&&sw<.62&&ru.lv","if(!s.bk&&sw>.35&&sw<.62&&ru.lv")
sub('src/dress.js',"F=new Float32Array(N).fill(99),o=[]","F=new Float32Array(N).fill(999),o=[]")
sub('src/dress.js',"F[j]>90)","F[j]>900)")
sub('src/ui.js',"$('#greent').textContent=G.deep?G.land.name:","$('#greent').textContent=G.deep?(G.deep.v&&G.deep.v.ver>3?'':G.land.name):")
sub(V," if(!walkable(s))return null"," if("+P+"1)Places.prune(s);if(!walkable(s))return null")
sub(V,"res(by.O.cx-2,by.O.y+3,4,1)}","res(by.O.cx-2,by.O.y+3,4,1)}if("+P+"PL&&!Places.lanes(s))return null;")
W='src/water.js'
sub(W," springAt:(l,x,y)=>"," raise(l,x,y){if(!on(l))return null;const s=of(l),d=q=>Math.hypot(q.x-x,q.y-y),v=s&&s.vein.filter(q=>q.k==='w'&&!q.hit).sort((a,b)=>d(a)-d(b))[0];if(!v)return null;strike(l,s,v,v.x,v.y);return[v.x,v.y]},\n springAt:(l,x,y)=>")
sub('src/main.js',"typeof Vaults!=='undefined'&&Vaults,","typeof Vaults!=='undefined'&&Vaults,"+P+"Places,")
sub('index.html',"<script src=src/ruins.js></script>","<script src=src/ruins.js></script><script src=src/places.js></script><script src=src/places-draw.js></script>")
print('faults',miss);sys.exit(miss>0)
