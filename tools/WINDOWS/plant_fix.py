# plants never turn see-through any more (you show as an outline behind them); the first plant can be stamped out like any other
import sys
D=sys.argv[1]+'/src/'
def edit(f,*rs):
    s=open(D+f,encoding='utf8',newline='').read()
    for a,b in rs:
        assert s.count(a)==1,(f,s.count(a),a[:70]);s=s.replace(a,b)
    open(D+f,'w',encoding='utf8',newline='').write(s)
edit('main.js',("see:!this.demo&&Flora.height(s.look)>2.3&&Flora.hides(s,fx,fy,m)?1:0,","see:0,"),
 ("const pl=(s,i,x,y,st,o={})=>{","const pl=(s,i,x,y,st,o={})=>{if(typeof Stomp!=='undefined'&&Stomp.under(l,i))return;"))
