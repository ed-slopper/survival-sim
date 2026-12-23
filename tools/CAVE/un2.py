t=open('under.js').read().replace('//@@DRAW\n',open('draw.txt').read())
def r(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a[:70]);t=t.replace(a,b)
r("s.gone=[out[0],out[1]];","if(!j){let w=null;const[x0,y0]=at(p.P);for(let y=-5;y<4;y+=.25)for(let x=-5;x<=5;x+=.25){const d=hy(x,y+2);if((!w||d<w[2])&&face(s,x0+x,y0+y,1.1)&&Cave.stand(s,...by(s,x0+x,y0+y+1,1.57)))w=[x0+x,y0+y,d]}s.door=w?[w[0],w[1]]:null}s.gone=[out[0],out[1]];")
r("if(!s.way){const p=s.p0;return null}","if(!s.way){const g=s.door||s.p0;return ab(o.wx-g[0])<1.6&&o.wy>g[1]-2.6&&o.wy<g[1]+.7?{t:'uout',x:g[0],y:g[1]+.5}:null}")
r("X.t==='uway'?pry(s,X.g)","X.t==='uway'?pry(s,X.g):X.t==='uout'?leave(s)")
r("if(s.way){pass(s);return}const u","const u")
r("K_().go(w,...by(w,w.p0[0],w.p0[1]))","K_().go(w,...(w.door?by(w,w.door[0],w.door[1]+1,1.57):by(w,w.p0[0],w.p0[1])))")
r("const keep=[[...out,3.5]","const keep=[[...out,3.5],...(s.door?[[s.door[0],s.door[1]+1,2.5]]:[])")
open('under.js','w').write(t)
def E(f,L):
    t=open(f,encoding='utf8').read()
    for o,n in L:
        assert t.count(o)==1,(f,t.count(o),o[:80]);t=t.replace(o,n)
    open(f,'w',encoding='utf8').write(t)
E('part1.js',[("em:()=>0};","em:()=>0},UN=()=>typeof Under!=='undefined'?Under:null;")])
E('part2.js',[("Juice.sound('stone');return true}\n if(hy(hits","Juice.sound('stone');return true}\n if(UN()&&UN().hard(s,x,y))return true;\n if(hy(hits"),
("s=s||G.deep;if(scene||Space.to||!s)return;","s=s||G.deep;if(scene||Space.to||!s)return;if(s.way!==undefined){UN().leave(s);return}")])
E('part3.js',[("PA.draw(l,w);","PA.draw(l,w);if(UN())UN().draw(l,w);")])
E('part4.js',[("isLit,key(){},","isLit,kit:{space,bite,tiles,go,foot,beside,st,power},key(){},"),
("  if(!l.cave)return null;const[ex,ey]=l.E","  if(!l.cave)return null;if(UN()){const u=UN().find(l,o);if(u)return{...u,own:S,name:'',sub:''}}const[ex,ey]=l.E"),
("if(X.t==='cpit')digPit(l,X.q);","if(X.t[0]==='u'&&UN())UN().act(l,X);else if(X.t==='cpit')digPit(l,X.q);"),
("T_&&T_.t==='csag'){digFloor(l);return true}","T_&&T_.t==='csag'){digFloor(l);return true}if(T_&&/^u/.test(T_.t)){UN().act(l,T_);return true}"),
("if(scene){ride(dt);return}","if(scene){ride(dt);return}if(UN())UN().tick(l,dt);"),
("made.clear();scene=pend=null}","made.clear();scene=pend=null;if(UN())UN().st(G.land)}")])
import shutil;shutil.rmtree('w14u',ignore_errors=True);shutil.copytree('w14s','w14u')
p='w14u/index.html';t=open(p).read();o="<script src=src/haunt.js></script>";assert t.count(o)==1;open(p,'w').write(t.replace(o,"<script src=src/under.js></script>"+o))
p='w14u/src/water.js';t=open(p).read()
r("const oilAt=(s,i)=>","""// opened from below: it comes up right over that place, stronger than one you dig, and runs off a little way to where the ground is lowest
function rise(l,x0,y0,p=1){const s=of(l);if(!s)return null;const ok=(x,y)=>{if(!l.in(x,y))return false;const i=l.I(x,y);return !(l.solid[i]||l.can[i]||l.busy[i]||l.keep[i]||l.plots.has(i)||i===l.homeI||l.floor[i])};let c=null;for(let r=0;r<4&&!c;r++)for(let b=-r;b<=r&&!c;b++)for(let a=-r;a<=r&&!c;a++)if(mx(ab(a),ab(b))===r&&ok(x0+a,y0+b))c=[x0+a,y0+b];if(!c)return null;const[x,y]=c,v=s.vein.find(q=>q.x===x0&&q.y===y0);if(v&&!v.hit)v.hit=G.day||1;if(isSpring(s,x,y))return c;const i=l.I(x,y);s._dug.delete(i);s._up.delete(i);l.water[i]=1;l.live[i]=0;s.sp.push({x,y,p,d:G.day||1,u:1});
 let k=i;const seen=new Set([i]);for(let n=0;n<7;n++){let b=null;for(const[a,d]of N4){const j=k+a+d*l.W;if(seen.has(j)||!ok(j%l.W,j/l.W|0)||l.water[j]||l.live[j]&&l.age[j]>45)continue;const f=fallAt(l,s,k,j)+hash2(j,7)*.12;if(!b||f>b[0])b=[f,j]}if(!b)break;k=b[1];seen.add(k);const g=s._dug.get(k)||{d:0,f:0};g.d=mx(2,g.d);s._dug.set(k,g);l.live[k]=0;l.soil[k]=0;s._s0[k]=0;s._up.delete(k)}
 s._seen=0;silt(l,s);for(const j of s._silt)s._s0[j]=mx(s._s0[j],l.soil[j]);damp(l,s,1,1);wetten(l,s);l.ok=0;l.dirty=true;l.count();return c}
const oilAt=(s,i)=>""")
r("mn(.5,wide*.09);q.p+=","mn(.5,wide*.09);if(!q.u||q.p<t||q.p>.8)q.p+=")
r("if(see(q.x,q.y))jet(l,q,t,night,s);","if(see(q.x,q.y,q.u?5:3)&&!(q.u&&typeof Under!=='undefined'&&Under.well(l,q,t,night)))jet(l,q,t,night,s);")
r("return{K,on,of,scoop,","return{K,on,of,rise,scoop,")
open(p,'w').write(t)
