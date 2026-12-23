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
sub('src/world.js',("this.seed=seed+=Lands.ver*1e6","this.seed=seed+=(typeof Start==='undefined'?Lands.ver:3)*1e6"))
sub('src/world.js',("vs=this.vaults||[],hs=","vs=(this.vaults||[]).filter(()=>!this.v3),hs="))
sub('src/world.js',("if(this.pod)near(this.pod[0]-2.2,","if(this.v3)near(this.pod[0]-4,this.pod[1]-2,this.pod[0]+4,this.pod[1],1.6,2,.6);else if(this.pod)near(this.pod[0]-2.2,"))
sub('src/main.js',(" pack(a){let s='';"," pack(a){return Start.packed(a,a=>this.pack0(a))},unpack(s,T){return Start.unpacked(s,T,(s,T)=>this.unpack0(s,T))},pack0(a){let s='';"))
sub('src/main.js',("return btoa(s)},unpack(s,T){const b=Uint8Array.from(atob(s)","return btoa(s)},unpack0(s,T){const b=Uint8Array.from(atob(s)"))
# whoever climbs a plant is in front of it, so it does not have to turn clear
sub('src/main.js',("eyeZ:m.y*TS+1","eyeZ:typeof Start!=='undefined'&&Start.climbing()?1e9:m.y*TS+1"))
sub('src/main.js',("this.pack(Uint8Array.from(l.soil,v=>v*255))","this.pack(Start.soilOut(l))"))
sub('src/main.js',("Float32Array.from(this.unpack(q.soil,Uint8Array),v=>v/255)","Float32Array.from(Start.soilIn(l,this.unpack(q.soil,Uint8Array)),v=>(v+.01)/255)"))
sub('src/season.js',("l.wet[i0]>.45&&!l.floor[i0]&&!l.live[i0];","(l.wet[i0]>.45||l.v3&&!l.solid[i0])&&!l.floor[i0]&&!l.live[i0];"))
sub('src/flora.js',("l.solid[i-W]||l.solid[i-2*W]||l.solid[i-3*W]","[i-W,i-2*W,i-3*W].some(j=>l.solid[j]&&!(l.face&&(l.face[j]||l.bank[j])))"))
sub('src/world.js',(" miss(i,s){const c="," miss(i,s){if(this._mp){const m=Start.missFast(this,i,s);if(m>=0)return m}const c="))
sub('src/world.js',("step(boost=1){const{W,N}=this,","step(boost=1){this._mp=this.v3?new Map():null;const{W,N}=this,"))
sub('src/world.js',("this.root[i]=0}}}\n  this.count()}","this.root[i]=0}}}\n  this._mp=null;this.count()}"))
sub('src/world.js',("W=this.W=nu&&Lands.w(n)||L.w,H=this.H=nu&&Lands.h(n)||L.h","big=this.ver>2&&typeof Start!=='undefined',W=this.W=big?Start.SIZE[0]:nu&&Lands.w(n)||L.w,H=this.H=big?Start.SIZE[1]:nu&&Lands.h(n)||L.h"))
sub('src/world.js',("rim(i){const","rim(i){if(this.v3)return false;const"))
sub('src/world.js',("if(this.v3)near(this.pod[0]-4,this.pod[1]-2,this.pod[0]+4,this.pod[1],1.6,2,.6);","if(this.v3){near(this.pod[0]-4,this.pod[1]-2,this.pod[0]+4,this.pod[1],1.6,2,.6);Start.shade(this,g,K)}"))
sub('src/lands.js',("function gen(l,r){","function gen(l,r){if(l.ver>2&&typeof Start!=='undefined')return Start.gen(l,r);"))
sub('src/lands.js',("const art=(l,m)=>{","const art=(l,m)=>{if(m.t==='st_rift'||m.t==='st_dune')return Atlas.get(m.t+m.a[0]+'.'+l.n%5,()=>Start.A[m.t.slice(3)](m.a[0],l.L.dirt));"))
sub('src/forest.js',("me.as=elderAt;","me.as=elderAt;me.elder=elder;"))
sub(M,("MODS=()=>[","MODS=()=>[typeof Start!=='undefined'&&Start,"))
sub(M,("fresh(k){this.demo=false;this.base(k);","fresh(k){this.demo=false;this.base(k);if(typeof Start!=='undefined')Start.fresh();"))
sub(M,("!Homes.mine()&&Math.abs(o.wx-l.pod[0]-4.6)<1.3","!l.v3&&!Homes.mine()&&Math.abs(o.wx-l.pod[0]-4.6)<1.3"))
sub(M,("for(const f of l.faces)if(Math.abs(o.wx-f.x)<1.1","for(const f of l.faces)if(!f.hid&&Math.abs(o.wx-f.x)<1.1"))
sub(M,("if(Math.abs(o.wx-l.stairs[0]-.5)<1.5","if(!l.v3&&Math.abs(o.wx-l.stairs[0]-.5)<1.5"))
sub(M,("if(n(l.gate[0]+.5,l.gate[1],2.2))","if(!l.v3&&n(l.gate[0]+.5,l.gate[1],2.2)"+")"))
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
sub(M,("if(!G.sword){G.sword=1;","if(!G.sword&&G.tools)G.tool='seed';else if(!G.sword){G.sword=1;"))
sub(M,("G.back=[G.me.x,l.stairs[1]+1.4]","G.back=[G.me.x,l.v3?G.me.y:l.stairs[1]+1.4]"))
sub(M,("if(l.awake){const[gx,gy]=l.gate;","if(l.awake&&(l.gate||l.pass)){const[gx,gy]=l.gate||l.pass;"))
sub(M,("130+Math.sin(t*1.6)*10,[1,.86,.55],1.3,0,30)","130+Math.sin(t*1.6)*10,[1,.86,.55],l.v3?.45:1.3,0,30)"))
sub(M,("if(l.sign)l.put(","if(l.sign&&l.gate)l.put("))
sub('src/sitters.js',("if(!k||!l.home)return null;","if(!k||!l.home||l.v3&&!Start.begun())return null;"))
sub('src/lands.js',("const KEEP=l=>[...l.spots","const KEEP=l=>l.v3?[]:[...l.spots"))
sub('src/belief.js',("for(const q of s.books)if(!q.got&&q.land===l.n&&inn(","for(const q of s.books)if((!l.v3||q.b)&&!q.got&&q.land===l.n&&inn("))
sub('src/belief.js',("for(const q of s.books)if(!q.got&&q.land===l.n&&M","for(const q of s.books)if((!l.v3||q.b)&&!q.got&&q.land===l.n&&M"))
# buried places that are still under
sub(V,("for(const v of LV(l)){for(let b=-5;b<=1;b++)","for(const v of LV(l)){if(l.v3)continue;for(let b=-5;b<=1;b++)"))
sub(V,("function drawOn(l,w){if(!l.vaults)return;for(const v of l.vaults){if(","function drawOn(l,w){if(!l.vaults)return;for(const v of l.vaults){if(l.v3||"))
sub(V,("if(!l.vaults||l.deep)return null;for(const v of l.vaults){","if(!l.vaults||l.deep)return null;for(const v of l.vaults){if(l.v3)continue;"))
sub(V,("for(const v of l.vaults){const d=Math.hypot(m.x-v.x-.5,m.y-v.y+1);","for(const v of l.vaults){if(l.v3)continue;const d=Math.hypot(m.x-v.x-.5,m.y-v.y+1);"))
sub('src/lore.js',("l._lo=land(l,1).filter(","l._lo=land(l,1).filter(()=>!l.v3).filter("))
sub('src/why.js',('v3&&Math.hypot(x-l.pod[0],y-l.pod[1])<18||','v3&&(Math.hypot(x-l.pod[0],y-l.pod[1])<18||l.wake&&Math.hypot(x-l.wake[0],y-l.wake[1])<26)||'))
print('START faults',miss);sys.exit(miss>0)
