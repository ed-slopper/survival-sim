import sys
f=sys.argv[1]+'/src/village.js';s=open(f,encoding='utf8',newline='').read()
def r(a,b):
    global s
    assert s.count(a)==1,(a[:60],s.count(a));s=s.replace(a,b)
r(" // if nobody was found below by then, one day somebody comes over the hill\n"," // nobody comes by themselves before the third land is open (Family.arrivals sees to that): the first land stays silent\n")
r("if(!s&&G.day>=cfg.hill)G.stat.sleeper=1;const n=","const n=")
r("if(!o&&G.day>=cfg.hill+6)for(","if(!o&&G.lands.length>2)for(")
r("}finally{if(!s)delete G.stat.sleeper}}","}finally{if(!s&&!G.stat.sleeper)delete G.stat.sleeper}}")
r(",kids:4,hill:22}",",kids:4}")
open(f,'w',encoding='utf8',newline='').write(s)
s=open(f,encoding='utf8',newline='').read()
r("sh=share(),kinds=new Map(),r=cfg.near;","sh=share(),kinds=new Map(),r=cfg.near,\n // round the table, and round your first plant if that is not too far to walk: the house does not always stand beside the garden\n g0=l.homeI>0?{x:l.homeI%l.W,y:l.homeI/l.W|0}:h,gd=Math.abs(g0.x-h.x)<36&&Math.abs(g0.y-h.y)<28?g0:h,by=(x,y,d)=>hy(x-h.x,y-h.y)<d||hy(x-gd.x,y-gd.y)<d-6;")
r("for(let y=mx(1,fl(h.y-r*.7));y<mn(l.H-1,h.y+r*.7);y++)for(let x=mx(1,fl(h.x-r));x<mn(l.W-1,h.x+r);x++){const i=y*l.W+x,id=l.live[i];if(!id||l.age[i]<10)continue;",
  "for(let y=mx(1,fl(mn(h.y,gd.y)-r*.7));y<mn(l.H-1,mx(h.y,gd.y)+r*.7);y++)for(let x=mx(1,fl(mn(h.x,gd.x)-r));x<mn(l.W-1,mx(h.x,gd.x)+r);x++){const i=y*l.W+x,id=l.live[i];if(!id||l.age[i]<10||!by(x,y,r))continue;")
r("&&hy(p.i%l.W-h.x,(p.i/l.W|0)-h.y)<r+4)","&&by(p.i%l.W,p.i/l.W|0,r+4))")
r("q.id==='egg'&&hy(q.x-h.x,q.y-h.y)<r)","q.id==='egg'&&by(q.x,q.y,r))")
r("a.tr>10&&hy(a.x-h.x,a.y-h.y)<r&&","a.tr>10&&by(a.x,a.y,r)&&")
open(f,'w',encoding='utf8',newline='').write(s)
