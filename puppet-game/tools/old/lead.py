import sys
D=sys.argv[1]
def P(p,L):
    s=open(p).read()
    for a,b in L:
        if b in s or ('].filter' in a and 'Mutate' in s.split('].filter')[0]): continue
        if 'drift.js' in b and 'src/drift.js' in s or b.endswith('&&Drift,') and "'&&Drift" in s: continue
        assert s.count(a)==1,(s.count(a),a[:60]); s=s.replace(a,b)
    open(p,'w').write(s)
P(D+'/index.html',[("<script src=src/ui.js>","<script src=src/mutate.js></script><script src=src/ui.js>")])
import os
for f,at in(('habits','<script src=src/mutate.js>'),('odd','<script src=src/genes.js>')):
    if os.path.exists(D+'/src/'+f+'.js') and 'src/'+f+'.js' not in open(D+'/index.html').read(): P(D+'/index.html',[(at,'<script src=src/'+f+'.js></script>'+at)])
m=open(D+'/src/main.js').read()
m=m.replace("typeof Soil!=='undefined'&&Soil,typeof Odd!=='undefined'&&Odd].filter","typeof Soil!=='undefined'&&Soil].filter");open(D+'/src/main.js','w').write(m)
P(D+'/src/main.js',[("typeof Soil!=='undefined'&&Soil].filter","typeof Soil!=='undefined'&&Soil,typeof Odd!=='undefined'&&Odd,typeof Habit!=='undefined'&&Habit,typeof Mutate!=='undefined'&&Mutate].filter"),
("if(x<x0||x>x1||y<y0||y>y1)continue;const s=SP(p.sp),pt=","if(x<x0||x>x1||y<y0||y>y1)continue;if(typeof Mutate!=='undefined'&&Mutate.plot(l,p,t,night))continue;const s=SP(p.sp),pt=")])
# HABITS' picture lines, on top of BODIES' main.js
m=open(D+'/src/main.js').read()
if 'Habit.pose' not in m:
    i=m.index("const pl=(s,i,x,y,st,o={})=>{"); j=m.index('\n',i); q=m[i:j]
    a="X=fx*TS,Y=fy*TS;"; assert q.count(a)==1
    q=q.replace(a,"hb=typeof Habit!=='undefined'&&Habit.pose?Habit.pose(l,i):null,X=fx*TS+(hb?hb.dx:0),Y=fy*TS+(hb?hb.dy:0);if(hb&&hb.hide)return;")
    t="...o,...(A?A.o:null)}" if "...o,...(A?A.o:null)}" in q else "...o}"; assert q.count(t)==1; q=q.replace(t,t[:-1]+",...(hb?hb.o:null)}")
    m=m[:i]+q+m[j:]
    if m.count("b.y*TS-z,")==1: m=m.replace("b.y*TS-z,","b.y*TS-z-(b.hz||0),")
    else: print('hz line?',m.count("b.y*TS-z,"))
    open(D+'/src/main.js','w').write(m)
P(D+'/index.html',[("<script src=data/book.js></script>","<script src=data/book.js></script><script src=data/inventions.js></script>")])

# drift.js straight after habits.js, and Drift after Habit
if os.path.exists(D+'/src/drift.js'):
    P(D+'/index.html',[("<script src=src/habits.js></script>","<script src=src/habits.js></script><script src=src/drift.js></script>")])
    P(D+'/src/main.js',[("typeof Habit!=='undefined'&&Habit,","typeof Habit!=='undefined'&&Habit,typeof Drift!=='undefined'&&Drift,")])
