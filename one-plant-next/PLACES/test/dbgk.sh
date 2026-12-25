bash mk.sh; python3 - <<'P'
import re
p='game/src/vaults.js';t=open(p).read()
i=t.index('function make(v,seed)');seg=t[i:i+60000];n=[0]
def f(m):n[0]+=1;return "return(globalThis.WHY='n%d',null)"%n[0]
t=t[:i]+re.sub(r'return null\b(?!\})',f,seg)+t[i+60000:];open(p,'w').write(t)
p='game/src/ruins.js';t=open(p).read()
t=t.replace("if(!q||Math.hypot(q.x-x,q.y-y)>9)return false;","if(!q||Math.hypot(q.x-x,q.y-y)>9){globalThis.W2=[x,y,s.rooms[s.rm[s.I(x,y)]-1]&&s.rooms[s.rm[s.I(x,y)]-1].c,s.ob.filter(p=>p.job&&p.x===x&&p.y===y).map(p=>p.t).join()].join();return false}");open(p,'w').write(t)
P
python3 - <<'P'
p='game/src/vaults.js';t=open(p).read()
a="return s.doors.every(d=>d.why==='short'||open.has(d))&&"
assert a in t
t=t.replace(a,"{const D=s.doors.filter(d=>!(d.why==='short'||open.has(d))).map(d=>d.A.c+d.Z.c),O=s.ob.filter(q=>!(!q.job||q.opt||q.job==='post'||at(q))).map(q=>q.t+'@'+s.rooms[q.rm].c);if(D.length||O.length)globalThis.W2='shut '+D+' far '+O}"+a)
t=t.replace("if(!PZ[q[1]](R,d,by[q[3]]))","if(!PZ[q[1]](R,d,by[q[3]])&&(globalThis.W2=q[1],1))").replace("if(R.puz!=='mirror'&&!PZ[R.puz](R,d))","if(R.puz!=='mirror'&&!PZ[R.puz](R,d)&&(globalThis.W2=R.puz,1))")
open(p,'w').write(t)
P
