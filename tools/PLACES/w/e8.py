p='/home/user/game-plan/one-plant-next/PLACES/places.js';t=open(p).read()
def sub(a,b,n=1):
    global t
    assert t.count(a)==n,(t.count(a),a[:80]);t=t.replace(a,b)
sub("y*W+W+x+1])if(s.solid[i]||s.can[i]||s.water[i])return 0;return 1},T_=","y*W+W+x+1])if(s.solid[i]&&!s.hold[i]||s.can[i]||s.water[i])return 0;return 1},T_=")
sub("b=i=>s.solid[i]||s.water[i],","b=i=>s.solid[i]&&!s.hold[i]||s.water[i],")
sub("s.bk=new Uint8Array(s.N);","s.bk=new Uint8Array(s.N);s.hold=new Uint8Array(s.N);for(const q of s.ob)if(q.gone)for(const i of q.solid||[])s.hold[i]=1;")
sub("// once the things one needs stand:","// a hollow nobody can get into is filled\nconst fill=s=>{for(let i=0;i<s.N;i++)if(!s.solid[i]&&!s.can[i]&&!s.water[i]&&!s.see[i]){s.solid[i]=1;s.bk[i]=1}};\n// once the things one needs stand:")
sub("after,eat,","after,eat,fill,")
open(p,'w').write(t)
p='/home/user/game-plan/one-plant-next/PLACES/patch.py';t=open(p).read()
sub("Places.eat(s,v,seed);B.re()}","Places.eat(s,v,seed);B.re();Places.fill(s);B.re()}")
open(p,'w').write(t)
