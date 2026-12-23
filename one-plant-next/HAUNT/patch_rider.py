# Rider and animal, seen from the front and from behind:  python3 patch_rider.py <game folder>
# Ridden towards or away from you, the animal turns three quarters: head, blanket, four legs and tail show, and the rider's legs hang on both sides.
# Touches src/herd.js only. Animals nobody sits on keep their pictures; the rules, the seat and the saved data do not change.
import sys
f=sys.argv[1]+'/src/herd.js';t=open(f).read();miss=0
def sub(a,b,n=1):
    global t,miss
    c=t.count(a)
    if c!=n: print('!!',c,'not',n,a[:90]);miss+=1;return
    t=t.replace(a,b)
if 'const CLOTHS=' in t: print('already in');sys.exit(0)
# 1 a slant for everything that is drawn: narrower along the body, and one end lower
sub("let P,CX,BY,Z;const jit","let P,CX,BY,Z,OX=1,OY=0,RD=0;const jit")
sub("P.ball(CX+x*Z,BY+y*Z,a*Z,c*Z,m,{z,t,e})","P.ball(CX+x*Z*OX,BY+(y+x*OY)*Z,a*Z*(1+OX)/2,c*Z,m,{z,t,e})")
sub("P.px(CX+x*Z,BY+y*Z,m,0,{z:80})","P.px(CX+x*Z*OX,BY+(y+x*OY)*Z,m,0,{z:80})")
sub("a.push([CX+q[i]*Z,BY+q[i+1]*Z])","a.push([CX+q[i]*Z*OX,BY+(q[i+1]+q[i]*OY)*Z])")
sub("for(let X=floor(CX+a*Z);X<=CX+e*Z;X++){const x=(X+.5-CX)/Z,[T,L]=line(q,x),o=off(x),","for(let X=floor(CX+a*Z*OX);X<=CX+e*Z*OX;X++){const x=(X+.5-CX)/Z/OX,[T,L]=line(q,x),o=off(x)+x*OY,")
sub("const u=(i%p.w-CX)/Z,v=((i/p.w|0)-BY)/Z-drop,","const u=(i%p.w-CX)/Z/OX,v=((i/p.w|0)-BY)/Z-drop-u*OY,")
# 2 the blanket: never the colour of the coat, a light border, straight edges
sub("const maneOf=g=>","""const CLOTHS=['1e2c4a2a4c72386f984f96b478c4cc','4a1a24782a30a83e3acc6248e8946a','4a34186e5424a07c30cca444eccf74'].map(rp),clothOf=c=>CLOTHS[[2,2,1,0,0,1,0,1,0,1,0][c]];
const cloth=(g,D,F,off)=>{const m=clothOf(g.c),x0=F[0]*.6,x1=F[1]*.62;for(let X=round(CX+x0*Z*OX);X<=round(CX+x1*Z*OX);X++){const x=(X+.5-CX)/Z/OX,[T,L]=line(D,x),o=off(x)+x*OY,A=round(BY+(T+o)*Z)-1,E=round(BY+(T+(L-T)*.7+o)*Z),H=E-A,e=min(X-round(CX+x0*Z*OX),round(CX+x1*Z*OX)-X);
 for(let Y=A;Y<=E;Y++){const v=(Y-A)/H,rim=e<1||Y==E,in_=e==2||Y==E-2;P.set(X,Y,22+(1-v)*3,0,v*1.2-.5,rim?PALE:m,rim?-.5:(in_&&H>7?.9:0)-(v>.75?.5:0)+(v<.12?.5:0))}if(H>9&&e>0&&(X&1))P.set(X,E+1,22,0,.6,PALE,-1.2)}};
const maneOf=g=>""")
sub("const side=(g,q,y)=>{","const side=(g,q,y,only)=>{")
# 3 the side drawing: neck and head can be drawn alone, for what is nearer to you than the rider
sub(" const i=st*F[6]*.1;if(lie)"," if(!only){const i=st*F[6]*.1;if(lie)")
sub("trunk(D,m,F,off);if(cw){","trunk(D,m,F,off);if(RD)cloth(g,D,F,off);if(cw){")
sub("if(!g.x&&y<.3&&!lie)b(9.4","if(!g.x&&y<.3&&!lie&&!RD)b(9.4")
sub(" const x=D.at(-6)+.4,Y=D.at(-5)+off(x)+.6,tu=q=='dung';"," {const x=D.at(-6)+.4,Y=D.at(-5)+off(x)+.6,tu=q=='dung';")
sub(":[x-.4,Y+1.4,x+2.2,Y-2.6],1.6,.7,m,9,.3);",":[x-.4,Y+1.4,x+2.2,Y-2.6],1.6,.7,m,9,.3)}}")
sub("const keep=[CX,BY,Z],a=eat?(pg","const keep=[CX,BY,Z,OX,OY],a=eat?(pg")
sub("CX+=nx*Z;BY+=ny*Z;Z*=hd;","CX+=nx*Z*OX;BY+=(ny+nx*OY)*Z;Z*=hd;if(OY){OX=.9;OY*=.3}")
sub("mane,27,.4);[CX,BY,Z]=keep;","mane,27,.4);[CX,BY,Z,OX,OY]=keep;")
sub("mark(m,COAT[g.c2],g.p,g.sd,dr,HH);if(!lie)odd(g.q,top,F[0],F[1]+3)};","mark(m,COAT[g.c2],g.p,g.sd,dr,HH);if(!lie&&!only)odd(g.q,top,F[0],F[1]+3)};")
# the far pair of legs stands on the other side of the body
sub("const leg=(x,[a,c],fr,far)=>{const X=x+a*F[6],Y=-c*F[7],T=F[2]+o-(fr?0:1),","const leg=(x_,[a,c],fr,far)=>{const w_=OY&&far?F[3]*1.75:0,x=x_+(OY<0||fr?-w_:w_)+(OY>0&&fr?-F[3]*.9:0),X=x+a*F[6],Y=-c*F[7]-w_*.42-(w_?OY*(X-x_)*.6:0),T=F[2]+o-(fr?0:1),")
# 4 baking
sub("let budget=0;const art=(a,q,dir,part)=>{const g=look(a),s=S(a),yn=stage(a),n=s.key+yn+q+dir+(part?'f':''),","""// with somebody on it. part 1: only the neck and head, cut out of the same drawing, so that no line shows where they meet the chest
const mounted=(g,q,z,yn,dir,part)=>{const k=K[g.k],s=z*SZ[yn],v=max(.62,s),sm=/goa|pig|she|dog/.test(g.k),SL=dir==2?0:(sm?.2:.26)*(dir?1:-1),ex=ceil(abs(SL)*24*s*DK(g.k)*k.W/84),bake=only=>mk(ceil(k.W*v*1.04),ceil(k.H*v*1.06)+ex*2,p=>{P=p;Z=s*DK(g.k);BY=p.h-2-ex;CX=p.w/2+(/h|d.n/.test(g.k)&&g.k!='sheep'?4:g.k=='cow'?3:2)*s;OX=SL?sm?1:.82:1;OY=SL;RD=1;try{side(g,q,yn/3,only)}finally{OX=1;OY=RD=0}},3),r=bake(0);r.foot=ex;if(part){const c=r.c.data,h=bake(1).c.data;for(let i=3;i<c.length;i+=4)if(h[i]<9)c[i]=r.n.data[i]=0}return r};
let budget=0;const art=(a,q,dir,part,on_)=>{const g=look(a),s=S(a),yn=stage(a),n=s.key+yn+q+dir+(part?'f':'')+(on_?'R':''),""")
sub("Atlas.get(n,()=>bakeOf(g,q,a.z,yn,dir,part));","Atlas.get(n,()=>(on_?mounted:bakeOf)(g,q,a.z,yn,dir,part));")
sub("s.last&&s.ld==dir&&Atlas","s.last&&s.ld==dir&&!on_&&Atlas")
sub("if(!part){s.last=r;s.ld=dir}return r}","if(!part&&!on_){s.last=r;s.ld=dir}return r}")
# 5 in the game
sub("f=dir==2&&(me?!m.flip:s.flip),go=","f=me?!m.flip:dir==2&&s.flip,go=")
sub("GL.sprite(art(a,q,dir),x,Y+(me?1:0)-u,o);if(me&&dir<2)GL.sprite(art(a,q,dir,1),","GL.sprite(art(a,q,dir,0,me),x,Y+(me?1:0)-u,o);if(me&&dir==0)GL.sprite(art(a,q,dir,1,1),")
# 6 the rider: from the front and behind the standing figure, a leg on each side, shorter on a small animal
sub("personArt=function(k,dir,f,pose,o){if(!/^ride/.test(pose))return pa.apply(this,arguments);","personArt=function(k,dir,f,pose,o){if(!/^ride/.test(pose))return pa.apply(this,arguments);if(/_/.test(pose))return astride(k,dir,pose);")
sub("{const pa=personArt,kept=new Map();","""{const pa=personArt,kept=new Map();const astride=(k,dir,pose)=>{const[,n,len,fl]=pose.match(/(\\d+)_(\\d+)(L|R)/),q=pa(k,dir,0,'',{free:1}),W=q.w,H=q.h,D=q.c.data;let a=H,e=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(D[(y*W+x)*4+3]>9){a=min(a,y);e=max(e,y)}
 const LG=round((e-a+1)*.37),hip=e-LG+1,L=min(LG,+len),W2=W+14,H2=hip+L+4,c=new ImageData(W2,H2),nn=new ImageData(W2,H2),near=(fl=='L')==(dir==0)?1:-1;
 for(let y=0;y<hip+L;y++)for(let x=0;x<W;x++){const u=y-hip,sd=x<W/2?-1:1,sh=u<0||u<6&&abs(x+.5-W/2)>6?0:round(+n*clamp((u+1.5)/4)),v=u<0?y:hip+(L<LG?(u<2?u:round(2+(u-2)*(LG-3)/(L-3))):u),i=(v*W+x)*4;if(v>e||D[i+3]<9)continue;const X=x+7+sd*sh,Y=y+(u<0?0:round(sd*near*1.6*clamp(u/4))),j=(Y*W2+X)*4;for(let b=0;b<4;b++){c.data[j+b]=D[i+b];nn.data[j+b]=q.n.data[i+b]}}
 for(let y=hip;y<H2-1;y++)for(let x=0;x<W2;x++){const j=(y*W2+x)*4,r=W2*4;if(c.data[j+3]<9&&c.data[j-r+3]>9&&c.data[j+r+3]>9)for(let b=0;b<4;b++){c.data[j+b]=c.data[j-r+b];nn.data[j+b]=nn.data[j-r+b]}}
 return{w:W2,h:H2,c,n:nn,foot:L-8+4}};""")
sub("wrap(Wild,'pose',w=>ride?'ride'+max(2,round(FR[ride.k][0]*DK(ride.k)*sz(ride)-3)):","const rpose=(a,dir,fl)=>dir==2?'ride2':'ride'+max(2,round(FR[a.k][0]*DK(a.k)*sz(a)*(/goa|pig/.test(a.k)?.4:.55)))+'_'+max(6,round(K[a.k].seat*sz(a)-6))+(fl?'R':'L');wrap(Wild,'pose',w=>ride?rpose(ride,G.me.dir,!G.me.flip):")
# for looking at it: everything rider and animal are made of, as [picture, x, y, options]
sub("return{young,K,bakeOf,","const rig=(a,q,dir,fl,who)=>{const o={flip:fl},r=[[art(a,q,dir,0,1),0,1,o],[personArt(who,dir,0,rpose(a,dir,fl),{free:1}),0,1-(K[a.k].seat*sz(a)-(W_POSE[q]?W_POSE[q].b:0)*B[a.k][1]/36-9),{flip:!fl&&dir==2}]];if(dir==0)r.push([art(a,q,dir,1,1),0,1,o]);return r};\nreturn{young,K,rig,bakeOf,")
print('RIDER faults',miss)
if miss: sys.exit(1)
open(f,'w').write(t)
