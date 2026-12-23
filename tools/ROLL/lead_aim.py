# lead_aim.py <copy> <share>: the player's place is read once at .25 s; in <share> of the attacks it is where the present walk leads
import sys,re
p=sys.argv[1]+'/src/habits.js';s=open(p).read()
a=re.search(r"for\(const me of\[true,false\]\)this\.q\.push\(\{t:this\.t\+\(me\?\.\d+:wd\*\.72\),f:\(\)=>\{for\(const q of T\)if\(q\.o&&\(q\.m&&q\.m\.k==='me'\)===me\)\{q\.lx=q\.o\.x;q\.ly=q\.o\.y;q\.lt=this\.t\}\}\}\)",s)
assert a
b="const A0=T.map(q=>q.o?[q.o.x,q.o.y]:null),far=rnd()<"+sys.argv[2]+";for(const me of[true,false])this.q.push({t:this.t+(me?.25:wd*.72),f:()=>{T.forEach((q,n)=>{if(!q.o||(q.m&&q.m.k==='me')!==me)return;q.lx=q.o.x;q.ly=q.o.y;q.lt=this.t;if(me&&far&&A0[n]){const k=(wd-.25+.15)/.25,dx=(q.o.x-A0[n][0])*k,dy=(q.o.y-A0[n][1])*k,d=Math.hypot(dx,dy),c=d>3?3/d:1;q.lx+=dx*c;q.ly+=dy*c}})}})"
s=s[:a.start()]+b+s[a.end():];open(p,'w').write(s)
