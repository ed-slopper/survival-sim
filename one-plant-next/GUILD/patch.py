# patch.py <game folder>: puts guild.js in. Runs last: after join, WHY, START and WATER
import sys,shutil,os
g=sys.argv[1];miss=0
def sub(f,a,b,n=1):
    global miss
    p=g+'/'+f;t=open(p).read();c=t.count(a)
    if c!=n: print('!!',f,c,'instead of',n,a[:80]);miss+=1;return
    open(p,'w').write(t.replace(a,b))
shutil.copy(os.path.join(os.path.dirname(os.path.abspath(__file__)),'guild.js'),g+'/src/guild.js')
sub('index.html','<script src=src/main.js></script>','<script src=src/guild.js></script><script src=src/main.js></script>')
sub('src/main.js',"typeof Odd!=='undefined'&&Odd,typeof Habit","typeof Guild!=='undefined'&&Guild,typeof Odd!=='undefined'&&Odd,typeof Habit")
# knots on the roots: a new small property. In older lands it never turns up
sub('src/drift.js',"deep:['The roots are','deep','shallow','Deep','Shallow',1]};","deep:['The roots are','deep','shallow','Deep','Shallow',1],knotty:['The roots are','knotted','','Knotted','',1]};")
sub('src/drift.js',"loud:[-4,0,.01]};","loud:[-4,0,.01],knotty:[7,.05,-.04]};")
# which property shifts, and which way, leans with the place. The same number of throws, so older lands fall as before
sub('src/drift.js',"let t=0;for(const p of KEYS)t+=P[p][5];let x=r.next()*t;for(const p of KEYS)if((x-=P[p][5])<=0){k=p;break}","const pw=p=>P[p][5]*(typeof Guild!=='undefined'?Guild.lean(p,c,dr[p]||0):p==='knotty'?0:1);let t=0;for(const p of KEYS)t+=pw(p);let x=r.next()*t;for(const p of KEYS)if((x-=pw(p))<=0){k=p;break}")
sub('src/drift.js',"*(r.next()<.5?-1:1);if(!P[k][2]","*(r.next()<(typeof Guild!=='undefined'?1-Guild.up(k,c):.5)?-1:1);if(!P[k][2]")
sub('src/drift.js',"const say=!e?p[0]","const wy=typeof Guild!=='undefined'&&c&&c.gd?Guild.why(k,v,e,c,r):'',say=wy?wy:!e?p[0]")
# a seed knows who stands round it
sub('src/mutate.js',"const cx=(l,i)=>{const c=l.ctx(i);","const cx=(l,i)=>{const c=l.ctx(i);if(typeof Guild!=='undefined'){const g=Guild.around(l,i);if(g)c.gd=g}")
sub('src/habits.js',"cool:n[2]>.4?.5:1};","cool:n[2]>.4?.5:1};if(ctx&&ctx.gd&&typeof Guild!=='undefined')Guild.tilt(T,ctx.gd);")
# the small local model: the place in words, a few plain principles, and moments that belong there
sub('src/ai.js',"c={need:c.need,edge:c.edge,day:c.day||G.day,want:c.want};","c={need:c.need,edge:c.edge,day:c.day||G.day,want:c.want,...(c.gd?{gd:c.gd}:0)};")
sub('src/ai.js',"suit=pack.filter(x=>this.SUIT[pl].test(x)&&","suit=pack.filter(x=>(c.gd&&c.gd.k&&typeof Guild!=='undefined'?Guild.suits(c,x):this.SUIT[pl].test(x))&&")
sub('src/ai.js',"const o={ground:this.WORDS[pl],","const o={ground:this.WORDS[pl]+(typeof Guild!=='undefined'?Guild.words(c):''),")
sub('src/ai.js',"{role:'system',content:this.SYS2}","{role:'system',content:this.SYS2+(typeof Guild!=='undefined'?Guild.SAY:'')}")
sub('src/ai.js',"this.q(this.WORDS[this.place(c)],parent.name,opts)","this.q(this.WORDS[this.place(c)]+(typeof Guild!=='undefined'?Guild.words(c):''),parent.name,opts)")
sub('src/ai.js',"if(t.c.want)r.want=t.c.want;this.store()","if(t.c.want)r.want=t.c.want;if(t.c.gd&&t.c.gd.k)r.gd=t.c.gd.k;this.store()")
sub('src/ai.js',"const v=(r.place===p?4:0)+","const v=(r.place===p?4:0)+(c.gd&&c.gd.k&&r.gd===c.gd.k?2.5:0)+")
print('GUILD faults',miss);sys.exit(miss>0)
