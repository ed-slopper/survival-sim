# START's lines. Run after JOIN3/join.py (WHY=1) and WHY/patch.py:  python3 patch.py <game folder>
# Copies src/start.js in as well. Every change is exact text, counted; where another part may have changed a line first, both forms are given.
import sys,shutil,os
g=sys.argv[1];miss=0
def sub(f,*ps):
    global miss
    p=g+'/'+f;t=open(p).read();hit=[(a,b) for a,b in ps if t.count(a)==1]
    if len(hit)!=1: print('!!',f,[t.count(a) for a,b in ps],ps[0][0][:80]);miss+=1;return
    open(p,'w').write(t.replace(*hit[0]))
M='src/main.js';V='src/vaults.js'
shutil.copy(os.path.join(os.path.dirname(os.path.abspath(__file__)),'start.js'),g+'/src/start.js')
sub('index.html',('<script src=src/main.js></script>','<script src=src/start.js></script><script src=src/main.js></script>'))
sub('src/world.js',("this.seed=seed+=Lands.ver*1e6","this.seed=seed+=(n||typeof Start==='undefined'?Lands.ver:3)*1e6"))
sub('src/world.js',("vs=this.vaults||[],hs=","vs=(this.vaults||[]).filter(v=>typeof Start==='undefined'||!Start.hid(this,'vault'+v.id)),hs="))
sub('src/world.js',("if(this.pod)near(this.pod[0]-2.2,","if(this.v3)near(this.pod[0]-4,this.pod[1]-2,this.pod[0]+4,this.pod[1],1.6,2,.6);else if(this.pod)near(this.pod[0]-2.2,"))
sub('src/lands.js',("function gen(l,r){","function gen(l,r){if(l.ver>2&&!l.n&&typeof Start!=='undefined')return Start.gen(l,r);"))
sub('src/lands.js',("const art=(l,m)=>{","const art=(l,m)=>{if(m.t==='st_rift')return Atlas.get(m.t+m.a[0],()=>Start.A.rift(m.a[0],l.L.dirt));"))
sub(M,("MODS=()=>[","MODS=()=>[typeof Start!=='undefined'&&Start,"))
sub(M,("fresh(k){this.demo=false;this.base(k);","fresh(k){this.demo=false;this.base(k);if(typeof Start!=='undefined')Start.fresh();"))
sub(M,("!Homes.mine()&&Math.abs(o.wx-l.pod[0]-4.6)<1.3","!l.v3&&!Homes.mine()&&Math.abs(o.wx-l.pod[0]-4.6)<1.3"))
sub(M,("for(const f of l.faces)if(Math.abs(o.wx-f.x)<1.1","for(const f of l.faces)if(!f.hid&&Math.abs(o.wx-f.x)<1.1"))
sub(M,("if(Math.abs(o.wx-l.stairs[0]-.5)<1.5","if(!(l.v3&&Start.hid(l,'stairs'))&&Math.abs(o.wx-l.stairs[0]-.5)<1.5"))
sub(M,("if(n(l.gate[0]+.5,l.gate[1],2.2))","if(!(l.v3&&Start.hid(l,'gate'))&&n(l.gate[0]+.5,l.gate[1],2.2)"+")"))
sub(M,("Math.abs(o.wx-l.pod[0])<2.6&&","Math.abs(o.wx-l.pod[0])<(l.v3?3:2.6)&&"))
sub(M,("&&o.wy>l.pod[1]-1.7&&","&&o.wy>l.pod[1]-(l.v3?3:1.7)&&"),("&&o.wy>l.pod[1]-3.6&&","&&o.wy>l.pod[1]-(l.v3?3:3.6)&&"))
# the plant is carried like anything else that is carried
sub(M,("arms=typeof Homes!=='undefined'&&Homes.hold||","arms=typeof Start!=='undefined'&&Start.hold()||typeof Homes!=='undefined'&&Homes.hold||"))
sub(M,("if(!this.demo&&!(this.busy&&this.fade>.9)){const swg","if(!this.demo&&!(this.busy&&this.fade>.9)&&!(l.v3&&Start.lying())){const swg"))
# no home sprite in the new land: the ledge is drawn by start.js. The fire is drawn once there is one
t=open(g+'/'+M).read()
a="const[px,py]=l.pod,[fx,fy]=l.fire;GL.sprite(dryArt(l,'";i=t.find(a);j=t.find("GL.sprite(prop('fire',(t*9|0)%4),fx*TS,fy*TS",i)
if t.count(a)!=1 or j<0: print('!! home sprite');miss+=1
else:
    k=i+len("const[px,py]=l.pod,[fx,fy]=l.fire;");t=t[:k]+"if(!l.v3){"+t[k:j]+"}if(!l.v3||fx>0){"+t[j:]
    e="c:'#ffb35a',w:1,l:1.1,e:1});";q=t.find(e,k)
    if q<0: print('!! fire end');miss+=1
    else: t=t[:q+len(e)]+"}"+t[q+len(e):]
    open(g+'/'+M,'w').write(t)
sub(M,("for(const r of l.relics)if(!r.got){const b=","for(const r of l.relics)if(!r.got&&!r.jar){const b="))
sub(M,("G.me={x:G.land.pod[0],y:G.land.pod[1]+1.2,","G.me={x:G.sprig&&G.land.wake?G.land.wake[0]:G.land.pod[0],y:G.sprig&&G.land.wake?G.land.wake[1]+1:G.land.pod[1]+1.2,"))
sub(M,("pod:()=>['Your ship','Sleep until morning']","pod:()=>[l.v3?'A dry ledge':'Your ship','Sleep until morning']"),("pod:()=>['A dry ledge','Sleep until morning']","pod:()=>[l.v3?'A dry ledge':'Your bedroll','Sleep until morning']"),("pod:()=>['Your bedroll','Sleep until morning']","pod:()=>[l.v3?'A dry ledge':'Your bedroll','Sleep until morning']"))
# buried places that are still under
sub(V,("for(const v of LV(l)){for(let b=-5;b<=1;b++)","for(const v of LV(l)){if(l.v3&&Start.hid(l,'vault'+v.id))continue;for(let b=-5;b<=1;b++)"))
sub(V,("function drawOn(l,w){if(!l.vaults)return;for(const v of l.vaults){if(","function drawOn(l,w){if(!l.vaults)return;for(const v of l.vaults){if(l.v3&&Start.hid(l,'vault'+v.id)||"))
sub(V,("if(!l.vaults||l.deep)return null;for(const v of l.vaults){","if(!l.vaults||l.deep)return null;for(const v of l.vaults){if(l.v3&&Start.hid(l,'vault'+v.id))continue;"))
sub('src/lore.js',("l._lo=land(l,1).filter(","l._lo=land(l,1).filter(e=>!l.v3||Start.lore(l,e)).filter("))
sub('src/why.js',('v3&&Math.hypot(x-l.pod[0],y-l.pod[1])<18||','v3&&(Math.hypot(x-l.pod[0],y-l.pod[1])<18||l.wake&&Math.hypot(x-l.wake[0],y-l.wake[1])<26)||'))
print('START faults',miss);sys.exit(miss>0)
