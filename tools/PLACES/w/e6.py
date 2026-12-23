p='/home/user/game-plan/one-plant-next/PLACES/places.js';t=open(p).read()
def sub(a,b,n=1):
    global t
    assert t.count(a)==n,(t.count(a),a[:80]);t=t.replace(a,b)
sub("   if(ok(R))break}","   if(ok(R)||(clear(s,R),ok(R)))break}")
sub("// once the things one needs stand:","""// what lies across the way from door to door is taken away again, two tiles wide, where that costs least
function clear(s,R){const W=s.W,b=i=>s.solid[i]||s.water[i],T_=R.mouth.map(m=>[clamp(fl(m[0]),R.x,R.x+R.w-2),clamp(fl(m[1]),R.y,R.y+R.h-2)]);if(R===s.by.S)T_.push([fl(s.stair[0]),fl(s.stair[1])]);if(T_.length<2)return;const D=new Map(),P=new Map(),Q=[],k=(x,y)=>y*W+x,c=(x,y)=>1+[k(x,y),k(x+1,y),k(x,y+1),k(x+1,y+1)].reduce((n,i)=>n+(s.can[i]?14:b(i)?5:0),0);D.set(k(...T_[0]),0);Q.push(k(...T_[0]));
 for(let h=0;h<Q.length&&h<90000;h++){const i=Q[h],x=i%W,y=i/W|0;for(const[a,e]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+e;if(X<R.x||Y<R.y||X>R.x+R.w-2||Y>R.y+R.h-2)continue;const j=k(X,Y),v=D.get(i)+c(X,Y);if(!D.has(j)||v<D.get(j)-.01){D.set(j,v);P.set(j,i);Q.push(j)}}}
 for(const t of T_)for(let i=k(...t);i!==undefined;i=P.get(i))for(const j of[i,i+1,i+W,i+W+1])if(s.solid[j]||s.water[j]){s.solid[j]=s.can[j]=s.water[j]=s.bk[j]=s.led[j]=s.wild[j]=0}}
// once the things one needs stand:""")
sub("cut:(u,v)=>Math.min(u,1-u)<.12*(1-v*1.9)","cut:(u,v)=>Math.min(u,1-u)<.12*(v*2.6-1.6)")
open(p,'w').write(t)
