# GRASS into the join, after herd.py: its own patch, then its work in pieces, its pace on this land, and what its uses need
import sys,subprocess,re
g=sys.argv[1];D='/home/user/game-plan/one-plant-next/GRASS/';miss=0
r=subprocess.run([sys.executable,D+'patch.py',g],capture_output=True,text=True)
if r.returncode or 'does not' in r.stdout: print('!! GRASS',r.stdout,r.stderr);miss+=1
def sub(f,*ps):
    global miss
    p=g+'/'+f;t=open(p).read()
    for a,b in ps:
        if t.count(a)!=1: print('!!',f,t.count(a),a[:80]);miss+=1
        else: t=t.replace(a,b)
    open(p,'w').write(t)
M='<script src=src/main.js></script>'
sub('index.html',(M,'<script src=src/grass.js></script>'+M+'<script src=src/tapgo.js></script>'))
sub('src/grass.js',
 ("const grow=(l,b=1)=>{if(!has(l))return;","const grow=(l,b)=>{for(const _ of growG(l,b));};\nconst growG=function*(l,b=1){if(!has(l))return;"),
 (" for(let i=W+1;i<N-W-1;i++){const k=gk[i];if(!k)continue;if(!open(l,i))"," for(let i=W+1;i<N-W-1;i++){if(i%5000===4999)yield;const k=gk[i];if(!k)continue;if(!open(l,i))"),
 ("const step=P.step;P.step=function(b=1){","const seed0=l=>{const w=l._gw||(l._gw=new Uint16Array(l.N));w.set(l.live)},seedG=function*(l,b){const w=l._gw;for(let i=0;i<l.N;i++){if(i%20000===19999)yield;SEEDS}yield;yield*growG(l,b);yield};P.grass0=function(){if(!has(this))return 0;seed0(this);return 1};P.grassG=function(b=1){return seedG(this,b)};\nconst step=P.step;P.step=function(b=1){"),
 # rows where no grass stands cost nothing
 ("let c=0;for(let i=0;i<N;i++){if(gk[i]){w[i]=.4+min(.6,gh[i]/70);if(!this.live[i])c++}else w[i]=0}\n for(let i=W+1;i<N-W-1;i++){if(","const H=this.H,hs=this._grr||(this._grr=new Uint8Array(H));let c=0;for(let y=0;y<H;y++){let v=0;for(let i=y*W,e=i+W;i<e;i++){if(gk[i]){v=1;w[i]=.4+min(.6,gh[i]/70);if(!this.live[i])c++}else w[i]=0}hs[y]=v}\n for(let y=1;y<H-1;y++)if(hs[y]||hs[y-1]||hs[y+1])for(let i=y*W+1,e=i+W-2;i<e;i++){if("))
p=g+'/src/grass.js';t=open(p).read()
a=t.index(" for(let i=0;i<this.N;i++)if(this.live[i]&&!w[i]");b=t.index("\n",a);body=t[a:b]
inner=body.strip()[len("for(let i=0;i<this.N;i++)"):].replace('this','l')
assert t.count('SEEDS}')==1
t=t.replace('SEEDS}',inner+'}');n=t.count('this.v3?.09:0');m=t.count('l.v3?.09:0')
if n!=1 or m!=1: print('!! pace',n,m);miss+=1
K=sys.argv[2] if len(sys.argv)>2 else '-.2'
H9='gh[i]>70?.85'
if t.count(H9)!=2: print('!! stand',t.count(H9));miss+=1
t=t.replace('this.gh[i]>70?.85','this.gh[i]>(this.v3?14:70)?(this.v3?.985:.85)').replace('l.gh[i]>70?.85','l.gh[i]>(l.v3?14:70)?(l.v3?.985:.85)')
t=t.replace('this.v3?.09:0','this.v3?'+K+':0').replace('l.v3?.09:0','l.v3?'+K+':0');open(p,'w').write(t)
# grass is life too: it holds water and feeds the earth beside it, a little less than a plant does
sub('src/water.js',("const id=l.live[i];if(id){const g=mn(1,.15+l.age[i]*.03)*(rot[id-1]||1);","const id=l.live[i]||(l.gk&&l.gk[i]?-1:0);if(id){const g=id<0?.75:mn(1,.15+l.age[i]*.03)*(rot[id-1]||1);"))
# what the uses for animals need
sub('src/use.js',
 ("const folk=(c,k,r)=>","const herdOf=(c,r)=>typeof Herd!=='undefined'&&c.l===G.land?Herd.land(c.l).a.filter(a=>hy(a.x-c.x,a.y-c.y)<r).sort((a,b)=>hy(a.x-c.x,a.y-c.y)-hy(b.x-c.x,b.y-c.y)):[],kind_=(a,n)=>{a.tr=mn(100,a.tr+n);Juice.heart(a.x,a.y-1)};\nconst folk=(c,k,r)=>"),
 ("fire(c){if(!toMe(c,3))return false;buf.hid=","fire(c){if(c.a.who==='animal'){const a=herdOf(c,3.5);for(const q of a)q.nap=G.time+val(c,'t',30);if(a.length)c.R.fog(c.x,c.y,1.4,4);return a.length>0}if(!toMe(c,3))return false;buf.hid="),
 ("rest:60,fire(c){if(G.hp>=G.maxHp)return false;","rest:60,fire(c){if(c.a.who==='animal'){const a=herdOf(c,3)[0];if(!a||a.fu===G.day)return false;a.fu=a.fd=G.day;a.fn=mn(4,(a.fn||0)+1);kind_(a,1);return true}if(G.hp>=G.maxHp)return false;"),
 ("rest:20,fire(c){const a=plants(c,mx(1.7,val(c,'r',2))).slice(0,4);","rest:20,fire(c){if(c.a.who==='animal'){const a=herdOf(c,val(c,'r',3)+1),q=a[0],w=q&&a.find(b=>b!==q&&b.k===q.k);if(!w||q.pd===G.day)return false;q.pal=w.id;w.pal=q.id;q.pd=w.pd=G.day;kind_(q,1);kind_(w,1);return true}const a=plants(c,mx(1.7,val(c,'r',2))).slice(0,4);"),
 ("rest:20,fire(c){if(!c.me)return false;const t=G.time+val(c,'t',40)","rest:20,fire(c){if(c.a.who==='animal'){const a=herdOf(c,3)[0];if(!a||a.bu===G.day)return false;a.bu=G.day;if(c.a.gift==='fast')a.en=1;if(c.a.gift==='warm')a.ga=mn(1,(a.ga||.45)+.05);kind_(a,c.a.gift==='quiet'?3:1);return true}if(!c.me)return false;const t=G.time+val(c,'t',40)"),
 ("need:c=>c.a.what==='seeds'?(c.m.s||[]).length>0:c.m.n>0","need:c=>c.a.what==='food'?c.m.hd!==G.day:c.a.what==='seeds'?(c.m.s||[]).length>0:c.m.n>0"),
 ("fire(c){const m=c.m;if(c.fol||!['use','cut'","fire(c){const m=c.m;if(c.a.what==='food'){if(m.hd===G.day)return false;m.hd=G.day;G.inv.hay=mn(99,(G.inv.hay||0)+mx(1,rd(val(c,'n',4))));if(!G.inv.hk)G.inv.hk=1;Juice.sound('snip');UI.sig='';return true}if(c.fol||!['use','cut'"))
# its animals are felt by plants like the others
sub('src/habits.js',("for(const b of l.beasts)add('beast',b,b.mv);","for(const b of l.beasts)add('beast',b,b.mv);if(typeof Herd!=='undefined'&&l===G.land)for(const a of Herd.land(l).a){if(a.love===undefined)Object.defineProperties(a,{love:{value:0,writable:true},wait:{value:0,writable:true}});add('beast',a,Herd.state(a).mv)}"))
u=open(D+'uses-grass.js').read();rows=u[u.index('[')+1:u.rindex(']')].strip().rstrip(',')
p=g+'/src/uses.js';t=open(p).read();i=t.rindex(']');q=t[:i].rstrip().rstrip(',');open(p,'w').write(q+',\n'+rows+'\n'+t[i:])
print('GRASS faults',miss)
