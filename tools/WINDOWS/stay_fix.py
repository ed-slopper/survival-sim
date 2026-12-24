# a plant never leaves the picture: 'sink and hide' only ducks, one that copies a thing keeps standing behind it, nothing leafy opens round you except the crowns of the great wood
import sys
D=sys.argv[1]+'/src/'
def edit(f,*rs):
    s=open(D+f,encoding='utf8',newline='').read()
    for a,b in rs:
        assert s.count(a)==1,(f,s.count(a),a[:70]);s=s.replace(a,b)
    open(D+f,'w',encoding='utf8',newline='').write(s)
edit('habits.js',("if(u>=1){p.hide=true;return p}o.sy=(o.sy||1)*Math.max(.15,1-u*.85);","o.sy=(o.sy||1)*(1-u*.34);o.sx=(o.sx||1)*(1+u*.1);"),
 ("if(m.as||m.f&&!SP(m.f)&&0){p.hide=true;return p}",""),
 ("R.stat(q.i).sank=R.t;R.vis({k:'mound',x:q.x,y:q.y,dur:T+.2});","R.stat(q.i).sank=R.t;"))
edit('gl.js',("(o.see===undefined?s.flex===1&&s.h>=44:o.see)&&z>eyeZ","o.see&&z>eyeZ"))
s=open(D+'main.js',encoding='utf8',newline='').read();assert s.count("{solid:1,sink:3,see:1}")==1
open(D+'main.js','w',encoding='utf8',newline='').write(s.replace("{solid:1,sink:3,see:1}","{solid:1,sink:3}"))
s=open(D+'start.js',encoding='utf8',newline='').read()
a=" if(s.flex===1&&s.h>=20&&!o.flat&&z>my+1&&ab(X-m.x*TS)<s.w/2+3&&Y-(o.lift||0)-s.h<my-9){a[k-1]=2;return}"
assert s.count(a)==1
open(D+'start.js','w',encoding='utf8',newline='').write(s.replace(a," // plants stay whole when you are behind them, always: your outline shows through instead"))
