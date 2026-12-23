# WHY's own lines. Run after join.py (WHY=1):  python3 patch.py <game folder>
import sys
g=sys.argv[1];miss=0
def sub(f,a,b):
    global miss
    p=g+'/'+f;t=open(p).read();c=t.count(a)
    if c!=1: print('!!',f,c,a[:80]);miss+=1;return
    open(p,'w').write(t.replace(a,b))
M='src/main.js'
# Why has to be asked first, or the vault's own label wins over the lid
sub(M,"typeof Belief!=='undefined'&&Belief,typeof Why!=='undefined'&&Why,","typeof Belief!=='undefined'&&Belief,")
sub(M,"MODS=()=>[","MODS=()=>[typeof Why!=='undefined'&&Why,")
sub('src/family.js',"'Had a plant.'","'One plant.'")
sub(M,"if(G.deep)this.toTop();const l=G.land;G.me.x=l.pod[0];G.me.y=l.pod[1]+1.2;G.hp=G.maxHp;Seeds.skip(l,((6.6-G.hour)+24)%24);G.hour=6.6;while((l.st||0)<STEPS){l.step();l.st=(l.st||0)+1}this.newDay();UI.hearts();say('You wake in your own bed. There is mud on the floor that is not yours');",
"UI.untalk();let t=null;try{t=localStorage.getItem('oneplant')}catch(e){}if(t){const sv=this.read(t)||this.load();if(!sv)return location.reload();this.begin(sv);this.cam=null;GL.land=null}else{if(G.deep)this.toTop();G.me.x=G.land.pod[0];G.me.y=G.land.pod[1]+1.2}Foes.list=[];Foes.shots=[];Drops.list=[];G.hp=G.maxHp;this.svT=60;UI.sig='';UI.hearts();")
sub(M,"descend(d){if(this.busy)return;this.busy=true;","descend(d){if(this.busy)return;if(!G.deep)this.save();this.busy=true;")
sub(M,"dryArt(l,'pod'+(l.part>.05?1:0),()=>podArt(l.part>.05?1:0),px,py,4),px*TS,py*TS+3,{sink:1,solid:1,band:18,z:py*TS+3,gy:py*TS-7});lit(px-1,py-1.6,50,[1,.75,.36],.6,0,20);lit(px+1,py-1.6,50,[1,.75,.36],.6,0,20);lit(px,py+.5,84,[1,.7,.34],.9,0,18);",
"dryArt(l,'bedroll'+(l.part>.05?1:0),()=>Why.homeArt(l.part>.05?1:0,l.L.dirt),px,py,4),px*TS,py*TS+8,{sink:0,z:py*TS-4,gy:py*TS-4});")
sub(M,"o.wy>l.pod[1]-3.6&&o.wy<l.pod[1]+.5)return{t:'pod'","o.wy>l.pod[1]-1.7&&o.wy<l.pod[1]+.6)return{t:'pod'")
V='src/vaults.js'
sub(V,"if(n==='capsule'){drawCap(s,q,li,t);continue}","if(n==='capsule'){if(typeof Why==='undefined'||!Why.broken(s))drawCap(s,q,li,t);continue}")
sub(V,"function arrive(s){","function arrive(s){if(!Game.manual)Game.save();")
sub('src/ui.js',"el('button','go','Land')","el('button','go','Begin')")
# a fault in trip.js, found while testing: the reply buttons did not take the mouse, and the fourth reply had no key
sub('src/trip.js',"md=e=>{mm(e);","md=e=>{if(e.target&&e.target.closest&&e.target.closest('#tripask'))return;mm(e);")
sub('src/trip.js',"if(k>='1'&&k<='3')K.num=+k","if(k>='1'&&k<='4')K.num=+k")
print('faults',miss);sys.exit(miss>0)
