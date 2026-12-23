p='food-draw.js';t=open(p).read()
def r(a,b,n=1):
    global t
    assert t.count(a)==n,(t.count(a),a);t=t.replace(a,b)
a=t.index(" const ids=Object.keys(x.s)");b=t.index(" if(w.night>.35")
t=t[:a]+" const ids=x.k||[],own=typeof Homes!=='undefined'&&Homes.mine();let hn=0;if(ids.length)for(const h of G.homes||[]){if(h.land!==l.n||h===own)continue;hn++;if(h.x<w.x0-3||h.x>w.x1+3||h.y<w.y0-2||h.y>w.y1+3||hash2(h.id,G.day/3|0)>.35+(x.e||0)*.6)continue;const X=(h.x+1.45)*TS,Y=(h.y+1.35)*TS,n=2+hash2(h.id,G.day)*4|0;for(let i=0;i<n;i++)GL.sprite(bit(ids[(i%2?hn:hn+1)%ids.length]),X-6+(i%3)*6,Y-5-(i/3|0)*3,{z:Y+i*.1,sink:0,flat:1});GL.sprite(BASK(),X,Y,{z:Y+1,sink:2,solid:1})}\n"+t[b:]
r("if(!x||x.f===undefined||!s.pl)return r;","if(!x||!s.pl)return r;const tb=h===Homes.mine()&&Food.table(),ids=tb?tb.has.map(q=>q[0]):x.k||[];if(!ids.length)return r;")
r(",ids=Object.keys(x.s).filter(k=>x.s[k]>0).sort((a,b)=>x.s[b]-x.s[a]),n=Math.min(4,Math.ceil(ids.reduce((n,k)=>n+x.s[k],0)/((x.nd||1)*2.2)))",",n=Math.min(4,tb?ids.length:2+(h.id&1))")
r("p.stroke(q,.75,.45,c,{z,t});for(let i=1;i<6;i+=1.6)p.ball(q[i|0][0],q[i|0][1],s*.52,s*.52,c,{z:z+.6,t})","p.stroke(q,1.15,.6,c,{z,t:t+.4});for(let i=1;i<6;i+=1.6)p.ball(q[i|0][0],q[i|0][1],s*.66,s*.6,c,{z:z+.6,t:t+.5})")
r("if(e.sm)p.stroke([[3,3],[5,1.6]],.5,.4,WICK,{z:50});","")
a=t.index("heap(p,c){");b=t.index("\n loaf(p,c)");t=t[:a].rstrip(', ')+","+t[b:]
a=t.index(" dry(p,c){");b=t.index("meat(p,c){");t=t[:a]+" "+t[b:]
r("(e.sg?e.sg.length:0)+(G.foods.k[id]&&G.foods.k[id].x||'')","(e.sg?e.sg.length:0)")
open(p,'w').write(t)
p='patch.py';t=open(p).read()
if "UI.menu('Bag')})};" in t:
    i=t.index("('src/bag.js',\"UI.menu('Bag')");j=t.index("('src/family.js'");t=t[:i]+t[j:]
r(",lay:G.deep?null:()=>Food.lay(id)})",'})')
r("a village that lives from its stores, what food turns into","the family table, what food turns into")
open(p,'w').write(t)
