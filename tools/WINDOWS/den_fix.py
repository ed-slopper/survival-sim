# rest_fix: sitting down when you stand still, and one big leaning boulder instead of the sleeping cave
import sys,shutil,os
G=sys.argv[1];D=G+'/src/';H=os.path.dirname(os.path.abspath(__file__));shutil.copy(H+'/rest.js',D+'rest.js')
def edit(f,*e):
    s=open(f,encoding='utf8',newline='').read()
    for a,b in e:
        assert s.count(a)==1,(f,s.count(a),a[:90]);s=s.replace(a,b)
    open(f,'w',encoding='utf8',newline='').write(s)
edit(G+'/index.html',("<script src=src/belt.js></script>","<script src=src/belt.js></script><script src=src/rest.js></script>"))
edit(D+'main.js',
 ("const MODS=()=>[","const MODS=()=>[typeof Rest!=='undefined'&&Rest,"),
 ("*(typeof Stomp!=='undefined'?Stomp.pace():1)","*(typeof Stomp!=='undefined'?Stomp.pace():1)*(typeof Rest!=='undefined'?Rest.held():1)"),
 ("&&!(l.v3&&Start.lying())){const swg","&&!(l.v3&&Start.lying())&&!(typeof Rest!=='undefined'&&Rest.abed())){const swg"),
 ("<.5?'lift':!m.mv","<.5?'lift':typeof Rest!=='undefined'&&Rest.pose()?Rest.pose():!m.mv"),
 ("l.v3?'A dry ledge'","l.v3?'Under the boulder'"))
edit(D+'start.js',
 (" shelf:[226,62,"," den:[190,108,[[3,88],[20,46],[52,15],[96,5],[152,14],[176,36],[180,70],[187,94]],10],\n shelf:[226,62,"),
 ("const A={\n","""// where you sleep: one great block that has tipped over and leans on a smaller stone. Under it a low, dry, crooked corner
function den(v,D,flip){const W=190,H=108,q=new Sculpt(W,H,v+3),G_=H-4,F=x=>flip?W-1-x:x,K=[mix(D[0],'#3a2c3c',.5),mix(D[1],'#5c4a52',.45),mix(D[2],'#8c7468',.4),mix(D[3],'#b89a80',.35),mix(D[4],'#e2c8a0',.3)];
 // a block: its corners going round, and the flat faces it was broken into [middle x, y, tilt x, tilt y, height]
 const block=(P,Q,z0,s,tone,shade)=>{const n=P.length;let x0=1e9,x1=0,y0=1e9,y1=0;for(const[x,y]of P){x0=mn(x0,x);x1=mx(x1,x);y0=mn(y0,y);y1=mx(y1,y)}
  for(let y=y0-2|0;y<=y1+2;y++)for(let x=x0-2|0;x<=x1+2;x++){const X=x+rough(y,s,6)*3+rough(x+y,s+2,3)*1.2,Y=y+rough(x,s+1,7)*4+rough(x-y,s+4,3)*1.2;let e=1e9,ex=0,ey=0,in_=false;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],u=clamp(((X-a[0])*dx+(Y-a[1])*dy)/(dx*dx+dy*dy)),vx=X-a[0]-dx*u,vy=Y-a[1]-dy*u,d=Math.hypot(vx,vy);if((a[1]>Y)!==(b[1]>Y)&&X<dx*(Y-a[1])/dy+a[0])in_=!in_;if(d<e){e=d;ex=vx/(d+.01);ey=vy/(d+.01)}}if(!in_)continue;
   let h=1e9,nx=0,ny=0,k=0,h2=1e9;Q.forEach((f,i)=>{const t=f[4]-(X-f[0])*f[2]-(Y-f[1])*f[3];if(t<h){h2=h;h=t;nx=f[2];ny=f[3];k=i}else h2=mn(h2,t)});const rim=e*6+3;if(rim<h){nx=lerp(-ex,nx,.35)*.8;ny=lerp(-ey,ny,.35)*.8}
   const g=hash2(x*3+s,y*5),c=vnoise(X/13+s,Y/9),j=ab(vnoise(X/21+s*3,Y/8+X/40)-.5),cr=j<.012&&e>3,ar=h2-h<1.1&&rim>h;q.set(F(x),y,z0+mn(h,rim)*.5,flip?-nx:nx,ny,K,tone+(c-.5)*1.1+(vnoise(X/3,Y/2.4+s)-.5)*.7+(k&1?-.35:.25)+(ar?.9:0)-(cr?1.5:0)+(e<1.6&&ey>.4?.9:0)-(e<3&&ey<-.4?.9:0)+(g>.97?.6:g<.03?-.6:0)+(shade?shade(x,y):0))}};
 // the corner under it: stone at the back that gets a little light from the front. Its floor is left open, so the ground there is the same cracked earth as everywhere
 for(let x=60;x<140;x++){const f=G_-15-rough(x,v+6,9)*7-rough(x,v+2,3)*3;for(let y=62;y<f;y++)q.set(F(x),y,1,0,0,K,-2.5+clamp((y-62)/36)*.9+(vnoise(x/7,y/5+v)-.5)*.9-(f-y<2?.8:0))}
 const w=(hash2(v,3)-.5)*6;
 block([[128,G_],[121,84],[132,62],[158,57],[180,70],[188,94],[180,G_+1]],[[146,66,-.15,-.8,24],[130,88,-.7,.1,20],[156,90,.0,.25,27],[178,88,.75,.1,20]],12,v+21,-.1);
 block([[11,G_],[3,86],[20,44],[52,13],[96,2],[152,12],[177,35],[172,50],[146,58],[112,72+w*.4],[82,93],[70,G_-1],[40,G_+1]],[[96,10,.03,-1,30],[24,66,-.75,-.1,30],[70,52,-.22,.2,39],[122,40,.3,.12,38],[162,34,.85,-.1,26],[52,92,.05,.55,30]],30,v+7,.05,(x,y)=>x>80&&y>30?-clamp((y-(70-(x-80)*.24)+16)/16)*1.3:0);
 for(const[x,r]of[[8,3.4],[52,2.6],[182,3],[116,2.2],[171,4]])q.ball(F(x+hash2(v,x)*4),G_-r*.3,r+1.4,r*.8+.6,K,{z:70,t:-.15});
 for(let x=0;x<W;x++){let y=H-1;while(y>H-22&&!q.has(x,y))y--;for(let j=0;j<2;j++)if(q.has(x,y-j)&&hash2((x>>1)*3+v,j*7)>.45+j*.3)q.m[(y-j)*W+x]=0}return q.bake({line:0})}
// the foot of the stone at the back, a dark line that throws the same soft shade on the ground as everything that stands
const denFoot=()=>{const p=new Sculpt(76,3,1),d=['#1a1018','#241720','#2c1c26','#35242e','#40303a'];for(let x=0;x<76;x++)for(let y=0;y<3;y++)if(y===(hash2(x>>2,5)*3|0)&&hash2(x>>1,y)>.3)p.set(x,y,1,0,0,d,-.5);return p.bake({line:0})};
const A={
"""),
 ("tiles('ledge',l.seed%3,side<0,0,(a,b)=>{const x=px+rd(side*2.375)+a","tiles('den',l.seed%3,side<0,0,(a,b)=>{const x=px+a"),
 ("sprite('ledge'+q+(l.side<0?1:0)+l.seed%3,()=>rock('ledge',l.seed%3,D,l.side<0,1)),(px+(l.side<0?-1:1)*2.375)*TS","sprite('den'+q+(l.side<0?1:0)+l.seed%3,()=>den(l.seed%3,D,l.side<0)),px*TS"),
 ("  if(l.n===0&&see(...l.wake)){","  GL.nest=[px,py+1.4,1];if(see(px,py))GL.sprite(sprite('denfoot',denFoot),(px+(l.side<0?-.3:.3))*TS,(py+1)*TS-13,{sink:0,band:20,z:(py-.7)*TS-1,gy:(py+1)*TS-14});\n  if(l.n===0&&see(...l.wake)){"))
edit(D+'quay.js',("I_.tiles('ledge',l.seed%3,false,0,(a,b)=>{const x=px+2+a","I_.tiles('den',l.seed%3,false,0,(a,b)=>{const x=px+a"))
# the ground where you sleep is always dry and cracked, never one of the smooth patches
edit(D+'gl.js',("uniform float indoor;","uniform float indoor;uniform vec3 nest;"),
 ("float dry=smoothstep(.44,.56,fbm(t*.23+31.));","float dry=max(smoothstep(.44,.56,fbm(t*.23+31.)),nest.z*(1.-smoothstep(5.,8.5,length((t-nest.xy)*vec2(1.,1.35))+(n-.5)*3.)));"),
 ("gl.uniform1f(p.u.damp,e.damp||0);","gl.uniform1f(p.u.damp,e.damp||0);if(p.u.nest)gl.uniform3fv(p.u.nest,GL.nest||[0,0,0]);GL.nest=null;"))
# the axe: held in both hands by the figure itself, over the shoulder and forward, no loose picture beside the body
edit(D+'chop.js',
 ("return s?s.t<.14?'swing0':s.t<.24?'swing1':'swing2':''","return s?(s.log||s.st?'hew':'chop')+(s.t<.06?0:s.t<.15?1:s.t<.2?2:s.t<.36?3:4):''"),
 ("if(t0<.17&&s.t>=.17)","if(t0<.21&&s.t>=.21)"),("if(s.t>.36)this.sw=null","if(s.t>.46)this.sw=null"),
 ("G.me.sw=.34;","G.me.sw=.46;"))
s=open(D+'chop.js',encoding='utf8',newline='').read();assert s.count('m.sw=.36;')==2;s=s.replace('m.sw=.36;','m.sw=.46;')
k="  if(this.sw&&G.tool==='axe'&&G.gear.axe&&!Game.demo&&!(Game.busy&&Game.fade>.9)&&!m.sit)this.drawAxe(t)},";assert s.count(k)==1;s=s.replace(k,"  },")
a=s.index(" drawAxe(t){");m="GL.sprite(axe(an,ed),x,y+24,{z,sink:0,flat:1})},";e=s.index(m,a)+len(m);s=s[:a]+s[e:].lstrip('\r\n')
open(D+'chop.js','w',encoding='utf8',newline='').write(s)
edit(D+'figures.js',
 ("function build(L0,dir='front'","""// the axe. chop: into a trunk before you, hew: down on what lies there. G the end of the handle, T the head; F the same seen from the front
const AXE={chop:[{G:[4,-25],T:[-1,-41],lean:-.4},{G:[1,-33],T:[-13,-42],lean:-1.6},{G:[7,-32],T:[19,-43],lean:.8},{G:[5,-22],T:[20,-13],lean:2.6,dy:1.2},{G:[4,-23],T:[18,-17],lean:1.4,dy:.6}],
 hew:[{G:[4,-25],T:[-1,-41],lean:-.4},{G:[1,-34],T:[-11,-46],lean:-1.6},{G:[7,-32],T:[19,-43],lean:1},{G:[5,-18],T:[17,-4],lean:3.2,dy:2.8},{G:[4,-20],T:[16,-8],lean:2,dy:1.6}],
 F:[{G:[-1,-27],T:[1,-43]},{G:[-1,-36],T:[1,-52]},{G:[-1,-33],T:[1,-42]},{G:[-1,-22],T:[1,-5],dy:2.6},{G:[-1,-23],T:[1,-8],dy:1.4}]};
function build(L0,dir='front'"""),
 ("q=DIG[(sp?'spade':'swing')+(side?'':'F')][F]","q=o.axe?(side?AXE[o.axe]:AXE.F)[fr||0]:DIG[(sp?'spade':'swing')+(side?'':'F')][F]"),
 ("side?(it==='pick'?1:F===0?-1:1)*1:1)","side?(it==='pick'||o.axe?1:F===0?-1:1)*1:1)"),
 ("else if(act==='cup')o={...o,cup:n};","else if(act==='cup')o={...o,cup:n};else if(act==='chop'||act==='hew'){o={...o,axe:act,tool:'axe'};act='dig';fr=n}"))
