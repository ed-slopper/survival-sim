# lying down as one move: you walk in under the boulder, sink back onto the ground and roll down onto your back, head to the right. Getting up is the same move backwards.
# And whoever has slept must walk out from under the boulder before they can sleep there again
import sys
D=sys.argv[1]+'/src/'
def edit(f,*rs):
    s=open(D+f,encoding='utf8',newline='').read()
    for a,b in rs:
        assert s.count(a)==1,(f,s.count(a),a[:80]);s=s.replace(a,b)
    open(D+f,'w',encoding='utf8',newline='').write(s)
edit('figures.js',
 # a body seen from the side in its own frame; whoever draws it turns the whole picture. LAY.at says where the parts are for a step of the move
 ("const figure=(k,dir=0,f=0,pose='',o={})=>{","""// the way down, 0 standing to 1 flat on the back: how far the trunk has turned, how far before the hip the feet stand, how high the hip is, and what the arms do. Seen facing right
const LAY=[[0,0,0,1,0],[.16,-10,2.5,.84,.1],[.33,-20,7,.5,.45],[.47,-8,12,.24,.9],[.56,8,13.5,.2,1],[.7,34,14.5,.2,1],[.83,62,16.5,.2,.7],[.93,82,19,.19,.25],[1,90,21,.19,0]],LAYN=24;
const layAt=(L,n)=>{const u=clamp(n/LAYN);let i=1;while(i<LAY.length-1&&u>LAY[i][0])i++;const a=LAY[i-1],b=LAY[i],k=clamp((u-a[0])/(b[0]-a[0])),v=a.map((x,j)=>lerp(x,b[j],k)),leg=L.body.leg,ks=leg/21;return{u,phi:v[1]*Math.PI/180,d:v[2]*ks,h:v[3]*leg,prop:v[4],leg}};
const laid=(k,n)=>{const L=of(k),q=layAt(L,n);return{...q,GX:0,seat:13.5*q.leg/21}};
const layPose=(L,p,n)=>{const q=layAt(L,n),c=Math.cos(q.phi),s=Math.sin(q.phi),ks=q.leg/21,tor=L.body.tor||13,turn=(x,y)=>[c*x-s*y,s*x+c*y],flat=clamp((q.u-.72)/.28),F=e=>{const[x,y]=turn(q.d+e,q.h);return[x/ks,(y-q.leg)/ks,q.phi*(1-flat)]};
 p.fL=F(1.4*(1-flat));p.fR=F(-1.4*(1-flat));p.fL[0]+=.8*flat;p.fR[0]-=.4*flat;
 // one hand goes to the ground behind and carries the weight, the other rests on the knee and then on the belly
 const sh=q.h+tor*Math.cos(q.phi)-2,back_=turn(-4.5,Math.max(2,sh-1)),r=Math.hypot(...back_),m=Math.min(1,12.6/r),down=[1,12];p.aR=[lerp(down[0],back_[0]*m,q.prop),lerp(down[1],back_[1]*m,q.prop)];
 const w=clamp(q.u/.4),f=smooth(flat);p.aL=[lerp(lerp(.6,7.4,w),5,f),lerp(lerp(12.2,9,w),9.2,f)];if(flat>0){p.aR=[lerp(p.aR[0],5.8,f),lerp(p.aR[1],7.6,f)]}
 p.hx=lerp(0,1.3,Math.sin(clamp(q.u)*Math.PI));p.hy=lerp(0,1,Math.sin(clamp(q.u)*Math.PI));p.bend=1};
const figure=(k,dir=0,f=0,pose='',o={})=>{"""),
 ("else if(act==='rest'){act='sit'","else if(act==='lay'){o={...o,lay:n,free:1};fr=null}else if(act==='rest'){act='sit'"),
 ("m=/^([a-z]*)(\\d?)$/.exec(pose||'')","m=/^([a-z]*)(\\d*)$/.exec(pose||'')"),
 (" if(asleep){p.hL=[-3,-b.leg-1.6]"," if(act==='lay')layPose(L,p,o.lay||0);\n if(asleep){p.hL=[-3,-b.leg-1.6]"),
 ("'flick','stomp'].includes(act)","'flick','stomp','lay'].includes(act)"),
 # long clothes follow the legs
 ("s.T=(u,v)=>{const k=Math.min(v,1),","s.T=(u,v)=>{if(p.bend&&v>1&&s.legL){const g=s.legL,d=(v-1)*b.tor,A=Math.hypot(g.kn[0]-hip[0],g.kn[1]-hip[1])||1,o1=d<A,a=o1?hip:g.kn,c=o1?g.kn:g.an,l1=Math.hypot(c[0]-a[0],c[1]-a[1])||1,e=[(c[0]-a[0])/l1,(c[1]-a[1])/l1],t=o1?d:Math.min(d-A,l1),w=wd(v)*.86;return[a[0]+e[0]*t+e[1]*u*w,a[1]+e[1]*t-e[0]*u*w]}const k=Math.min(v,1),"),
 ("s.uv=q=>{const P=Fig.pts(q);if(!lap)","s.uv=q=>{const P=Fig.pts(q);if(!lap&&!p.bend)"),
 ("of,figure,visage,","of,figure,laid,LAYN,visage,"))
s=open(D+'rest.js',encoding='utf8',newline='').read()
i=s.index("const lieAt=");j=s.index("function tick(l,dt)")
s=s[:i]+"""// ---- the bed. q: how far down you are, 0 standing to 1 flat. The feet stand still until you sit, then they slide out to the left; the head comes to lie on the right
const DOWNT=1.55,UPT=1.35,ease=x=>x*x*(3-2*x),lieAt=l=>[l.pod[0],l.pod[1]+.62],look=()=>{const k=Family.mine();return[k,(G.self||0)+'_'+(k.v||0)+(k.age||'')+(k.yr||'')+(k.ad||'')]};
// where you stand before you go down: so far to the left that the whole body ends up in the middle
const footAt=l=>{const[x,y]=lieAt(l),q=StyleAD.laid(Family.mine(),0);return[x-(q.seat+7)/TS,y]};
// draws you going down (or up) from the standing place x,y in tiles
function body(x,y,q,shut){const[k,id]=look(),N=StyleAD.LAYN,n=Math.round(clamp(q)*N),g=StyleAD.laid(k,n),flat=n===N,br=flat&&shut?Math.sin(G.time*1.7)>0?1:0:0,s=Atlas.get('lay'+id+n+(shut?'z':''),()=>personArt(k,2,0,'lay'+n,{shut:shut?1:0}));
 const fx=x*TS,fy=y*TS,hx=fx+Math.min(g.d,g.seat),hy=fy-g.h,c=Math.cos(g.phi),w=Math.sin(g.phi),up=g.leg+(s.foot||0);
 GL.sprite(s,hx-w*up,hy+c*up-(s.foot||0),{flip:1,rot:g.phi,sink:0,z:fy+2,gy:fy+1,flat:g.phi>.5?1:0,sx:1+br*.03})}
"""+s[j:]
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
i=s.index("  if(bed.s===0){const k=");j=s.index(" if(!open_(l)||inp()||taken(l))")
s=s[:i]+"""  if(bed.s===0){const[x,y]=footAt(l),k=Math.min(1,bed.t/bed.w);m.x=bed.x+(x-bed.x)*k;m.y=bed.y+(y-bed.y)*k;m.dir=2;m.flip=k<1&&x<bed.x;if(bed.t>bed.w+DOWNT+.35){bed.s=1;bed.was.call(Game)}}
  else if(bed.s===1){if(!Game.busy){bed.s=2;bed.t=0;G.slept=1;[m.x,m.y]=footAt(l)}}
  else{if(inp())bed.t+=dt*1.4;if(bed.t>UPT+.5){const k=Math.min(1,(bed.t-UPT-.5)/.3);m.y=footAt(l)[1]+k*(l.pod[1]+1.2-footAt(l)[1]);m.dir=0;m.flip=false;if(k>=1)bed=null}}return}
 if(G.slept&&out(l,m))G.slept=0;
"""+s[j:]
r("const abed=()=>!!bed&&!(bed.s===2&&bed.t>1.5)","// out from under the boulder: a few steps are enough\nconst out=(l,m)=>!l.pod||Math.hypot(m.x-l.pod[0],(m.y-l.pod[1]-.6)*1.2)>4;\nconst abed=()=>!!bed&&!(bed.s===2&&bed.t>UPT+.5)")
i=s.index("function draw(l)");j=s.index("const sleep=Game.sleep")
s=s[:i]+"""function draw(l){if(!bed||bed.l!==l||G.deep||!abed())return;const m=G.me,t=bed.t,[X,Y]=footAt(l);
 if(bed.s===0&&t<bed.w){const[k,id]=look(),f=1+(Math.floor(t*8)&3);return GL.sprite(Atlas.get('me2_'+f+'bed'+id,()=>personArt(k,2,f,'')),m.x*TS,m.y*TS+1,{flip:m.flip,z:m.y*TS+1,sink:0})}
 body(X,Y,bed.s===0?ease(clamp((t-bed.w)/DOWNT)):bed.s===1?1:1-ease(clamp((t-.5)/UPT)),bed.s===1||bed.s===0&&t>bed.w+DOWNT||bed.s===2&&t<.3)}
"""+s[j:]
r("rise();const m=G.me;m.go=null;m.mv=0;bed={l,t:0,s:0,x:m.x,y:m.y,was:sleep}","const m=G.me;if(G.slept&&!out(l,m))return;rise();m.go=null;m.mv=0;const[fx,fy]=footAt(l);bed={l,t:0,s:0,x:m.x,y:m.y,w:clamp(Math.hypot(m.x-fx,m.y-fy)/3.4,.12,1.1),was:sleep}")
r("return{tick,draw,","return{tick,draw,body,")
open(D+'rest.js','w',encoding='utf8',newline='').write(s)
# the very first waking uses the same move
s=open(D+'start.js',encoding='utf8',newline='').read()
i=s.index("  if(lying()){const u=G.time-lie,s=sprite(");j=s.index("\n",i)
print(s[i:j][-200:])
s=s[:i]+"  if(lying()){const u=G.time-lie;Rest.body(m.x,m.y,1-clamp((u-2.2)/1.5)*clamp((u-2.2)/1.5)*(3-2*clamp((u-2.2)/1.5)),u<2)}"+s[j:]
open(D+'start.js','w',encoding='utf8',newline='').write(s)
s=open(D+'rest.js',encoding='utf8',newline='').read()
r("flat:g.phi>.5?1:0,sx:1+br*.03})}","flat:g.phi>.5?1:0,sx:1+br*.03});\n // where the hands are, for what they hold\n const a=w*13-8;return[hx+w*a-c*4,hy-c*a-w*3]}")
r("bed.s=1;bed.was.call(Game)}}","bed.s=1;G.slept=1;bed.was.call(Game)}}")
r("bed.t=0;G.slept=1;[m.x","bed.t=0;[m.x")
open(D+'rest.js','w',encoding='utf8',newline='').write(s)
s=open(D+'start.js',encoding='utf8',newline='').read()
r("  if(lying()){const u=G.time-lie;Rest.body(","  let hnd=null;if(lying()){const u=G.time-lie;hnd=Rest.body(")
r("L_?m.x*TS+(dn?3:0):m.x*TS+(m.dir===2?7*f:0),L_?m.y*TS-(dn?3:9):(m.y-.72)*TS+b","L_?hnd[0]:m.x*TS+(m.dir===2?7*f:0),L_?hnd[1]:(m.y-.72)*TS+b")
r(",dn=L_&&G.time-lie<2.7;",";")
open(D+'start.js','w',encoding='utf8',newline='').write(s)
# the small phone edition has no rest.js: there one simply lies and then sits
s=open(D+'start.js',encoding='utf8',newline='').read()
r("hnd=Rest.body(","hnd=typeof Rest==='undefined'?(GL.sprite(sprite('lie'+(u<2.1?0:1),()=>personArt(Family.mine(),0,0,u<2.1?'sleep':'sit')),m.x*TS+(u<2.1?-20:0),m.y*TS,{rot:u<2.1?Math.PI/2:0,sink:0,z:m.y*TS+1,flat:1}),[m.x*TS,m.y*TS-6]):Rest.body(")
open(D+'start.js','w',encoding='utf8',newline='').write(s)
