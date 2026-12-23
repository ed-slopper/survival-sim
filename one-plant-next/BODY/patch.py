# The plants one can use. Run after JOIN3/join.py (WHY=1), WHY/patch.py and START/patch.py:  python3 patch.py <game folder>
# Copies src/uses.js (the list) and src/use.js (the machine) in. Every change is exact text, counted; where another part may have changed a line first, both forms are given.
import sys,shutil,os
g=sys.argv[1];miss=0;here=os.path.dirname(os.path.abspath(__file__))
def sub(f,*ps):
    global miss
    p=g+'/'+f;t=open(p).read();hit=[(a,b) for a,b in ps if t.count(a)==1]
    if len(hit)!=1: print('!!',f,[t.count(a) for a,b in ps],ps[0][0][:80]);miss+=1;return
    open(p,'w').write(t.replace(*hit[0]))
for n in('use.js','uses.js'): shutil.copy(os.path.join(here,n),g+'/src/'+n)
sub('index.html',('<script src=src/main.js></script>','<script src=src/uses.js></script><script src=src/use.js></script><script src=src/main.js></script>'))
sub('src/main.js',("MODS=()=>[","MODS=()=>[typeof Use!=='undefined'&&Use,"))
# while a plant carries you, walls do not catch you
sub('src/start.js',("if(!l.face||l.deep||Game.busy||UI.open","if(!l.face||l.deep||typeof Use!=='undefined'&&Use.moving()||Game.busy||UI.open"))
# a tall tree takes months. A plant one can use is at hand sooner, though not at once
sub('src/start.js',("young=(l,i,s)=>l.age[i]<100&&","young=(l,i,s)=>l.age[i]<(s.use?24:100)&&"))
# bodies with a shape of their own
O='src/odd.js'
sub(O,("LIST[k].includes(b[k])||k==='plan'&&ARMS.includes(b[k])?b[k]","LIST[k].includes(b[k])||k==='plan'&&!!PLAN[b[k]]?b[k]"))
sub(O,("KEYS.every(k=>LIST[k].includes(b[k])||k==='plan'&&ARMS.includes(b[k]))","KEYS.every(k=>LIST[k].includes(b[k])||k==='plan'&&!!PLAN[b[k]])"))
sub(O,("(k==='plan'&&armed(b)?ARMS:LIST[k]).filter(x=>x!==b[k]);b[k]=r.pick(a)","(k==='plan'&&armed(b)?ARMS:k==='plan'&&!LIST.plan.includes(b.plan)?[]:LIST[k]).filter(x=>x!==b[k]);if(a.length)b[k]=r.pick(a)"))
sub(O,("100+ARMS.indexOf(b.plan):LIST[k].indexOf(b[k]))","100+ARMS.indexOf(b.plan):k==='plan'&&!LIST.plan.includes(b.plan)?b.plan:LIST[k].indexOf(b[k]))"))
# a changed child may be one that can be used, and passes it on
U='src/mutate.js'
sub(U,("...(s.dr?{dr:{...s.dr}}:0)}};","...(s.dr?{dr:{...s.dr}}:0),...(s.use?{use:s.use}:0)}};"))
sub(U,("function child(par,c,kind,ready,now=1){","function child(...a){let s=null;if(typeof Use!=='undefined')s=Use.child(a[0],a[1],a[2],{copy,harden,plain,drift});if(!s)s=child0(...a);return typeof Use!=='undefined'?Use.keep(s,a[0]):s}\nfunction child0(par,c,kind,ready,now=1){"))
sub(U,("function turn(l,p,T,now){","function turn(l,p,T,now){if(typeof Use!=='undefined')Use.spot_=[l,p];"))
sub(U,("function ahead(s,l,i){","function ahead(s,l,i){if(typeof Use!=='undefined')Use.ahead(s,l,i,l.plots.get(i));"))
sub('src/genes.js',("...(L.odd?{body:L.odd}:0),","...(L.odd?{body:L.odd}:0),...(parent.use?{use:parent.use}:0),"))
sub('src/genes.js',("const rulesOf=s=>[...habText(s),","const rulesOf=s=>[...(typeof Use!=='undefined'?Use.tell(s):[]),...habText(s),"))
print('USE faults',miss);sys.exit(miss>0)
