import re
p='/home/user/game-plan/one-plant-next/PLACES/places.js';t=open(p).read()
i=t.index(" const ok=()=>{const see=");j=t.index(" const spare=");
t=t[:i]+""" const ok=R=>!!inside(s,R);
"""+t[j:]
t=t.replace("if(ok())break}\n  // what nobody could get to is mud. The shortest ways between the doors stay free of furniture\n  ok();for(","if(ok(R))break}\n  // what nobody could get to is mud\n  const see=inside(s,R);if(see)for(")
t=t.replace("!kp[i]&&!s.sw2[i]&&!s.sw2[i-1]&&!s.sw2[i-W]&&!s.sw2[i-W-1]","!kp[i]&&!see.at[i]&&!see.at[i-1]&&!see.at[i-W]&&!see.at[i-W-1]")
i=t.index("\n if(ok()){const o=[];");j=t.index("\n",i+5)
t=t[:i]+"}\n"+t[j+1:]
t=t.replace("function eat(s,v,seed){","""// from the first door of a room, two tiles wide, without leaving the room: null if some door cannot be reached
function inside(s,R,to=[]){const W=s.W,at=new Uint8Array(s.N),pv=new Int32Array(s.N).fill(-1),f=(x,y)=>{if(x<R.x||y<R.y||x+1>=R.x+R.w||y+1>=R.y+R.h)return 0;for(const i of[y*W+x,y*W+x+1,y*W+W+x,y*W+W+x+1])if(s.solid[i]||s.can[i]||s.water[i])return 0;return 1},T_=R.mouth.map(m=>[m[0],m[1],2]).concat(R===s.by.S?[[fl(s.stair[0]),fl(s.stair[1]),2]]:[],to);
 const by=(x,y,n,g)=>{let b=-1,bd=99;for(let c=-n;c<=1;c++)for(let a=-n;a<=1;a++){const X=x+a,Y=y+c,d=Math.abs(a+.5)+Math.abs(c+.5);if(s.in(X,Y)&&f(X,Y)&&(!g||at[Y*W+X])&&d<bd){bd=d;b=Y*W+X}}return b};if(!T_.length)return{at,ends:[],pv};
 const q=[by(...T_[0],0)];if(q[0]<0)return null;at[q[0]]=1;for(let h=0;h<q.length;h++)for(const d of[1,-1,W,-W]){const j=q[h]+d;if(!at[j]&&f(j%W,j/W|0)){at[j]=1;pv[j]=q[h];q.push(j)}}const ends=T_.map(t=>by(...t,1));return ends.some(e=>e<0)?null:{at,pv,ends}}
// once the things one needs stand: the shortest ways to them stay free of furniture
function lanes(s){if(!s.bk)return true;for(const R of s.rooms){const n=inside(s,R,s.ob.filter(q=>q.rm===R.id&&q.job&&!q.wl&&!/seat|post|puff/.test(q.job)).map(q=>[fl(q.x),fl(q.y-.5),2+((q.w||1)>>1)]));if(!n)return false;for(let e of n.ends)for(;e>=0;e=n.pv[e])for(const j of[e,e+1,e+s.W,e+s.W+1])s.kp[j]=1}return true}
// a chest that ended up walled in was never there
function prune(s){if(!s.bk)return;for(const q of s.ob.slice())if(q.job==='chest'&&q.id!=='side'&&!inside(s,s.rooms[q.rm],[[fl(q.x),fl(q.y-.5),2+((q.w||1)>>1)]])&&inside(s,s.rooms[q.rm])){for(const i of q.solid||[])s.solid[i]=0;s.ob.splice(s.ob.indexOf(q),1)}}
function eat(s,v,seed){""",1)
t=t.replace("R===s.by.O&&Math.abs(x-R.cx)<3&&y>=R.y+1&&y<=R.y+4;","R===s.by.O&&Math.abs(x-R.cx)<3&&y>=R.y+1&&y<=R.y+4||R.c==='P'&&Math.abs(x-R.cx)<3&&y>=R.y+1&&y<=R.y+4;")
t=t.replace("after,eat,","after,eat,lanes,prune,")
open(p,'w').write(t)
p='/home/user/game-plan/one-plant-next/PLACES/patch.py';t=open(p).read()
if 'Places.lanes' not in t:
  t=t.replace("W='src/water.js'\n","""sub(V," if(!walkable(s))return null"," if("+P+"1)Places.prune(s);if(!walkable(s))return null")
sub(V,"res(by.O.cx-2,by.O.y+3,4,1)}","res(by.O.cx-2,by.O.y+3,4,1)}if("+P+"PL&&!Places.lanes(s))return null;")
W='src/water.js'
""",1)
open(p,'w').write(t)
