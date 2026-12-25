import sys
p=sys.argv[1]+'/src/habits.js';s=open(p).read()
a="for(const[i,a]of q.A)if(!l.live[i]||Math.abs";assert s.count(a)==1
open(p,'w').write(s.replace(a,"for(const[i,a]of q.A)if(!l.live[i]||a.s!==SP(l.live[i])||Math.abs"))
