'use strict';
// The herd. Saved in land.ex.herd = {a animals, d dung, s scuffs, n who came when}, G.ride, G.muck (dung in hand)
// Wraps Season's hooks, to come before the plants
const Herd=(()=>{
const{sin,cos,hypot,atan2,abs,min,max,floor,round,ceil,sqrt,PI}=Math;
// 1 kinds: walk, run, seat, reach, trust to ride (0 never), food, green needed, birth, litter, growing, colours, patterns, w, h, dung, breath
const K={};for(const r of`horse 1.45 9.2 33 1.15 34 fruit,root,trim,seed .25 6 1 9 _031425 _10452 84 62 3 24
donkey 1.3 5.8 25 1 42 trim,root,seed,fruit .2 6 1 8 _267 _501 72 56 3 26
cow .95 5 30 1.25 66 trim,seed,fruit,root .3 6 1 9 _1365 _22301 82 56 4 12
goat 1.25 5.6 15 .75 78 trim,berry,seed,root,fruit,mush .1 4 2 6 _56123 _01236 46 36 0 11
sheep 1.1 4.8 16 .75 0 trim,seed,root,berry .22 4 1 6 _516 _052 46 36 0 9
pig 1 4.6 16 .85 84 root,mush,fruit,nut,berry,seed .34 4 3 7 _816 _023 54 32 2 8
dog 1.9 7.2 12 .6 0 meat,fish,meal,fruit,root .12 4 3 6 _41653 _06215 42 32 1 14`.split('\n')){const[n,w,r_,seat,rad,up,eat,part,days,litter,grow,c,p,W,H,dung,run]=r.split(' ').map(v=>isNaN(v)?v:+v),L=v=>[...v.slice(1)].map(Number);K[n]={n:n[0].toUpperCase()+n.slice(1),w,r:r_,seat,rad,up,eat:eat.split(','),part,days,litter,grow,col:L(c),pat:L(p),W,H,dung,run,ht:H/38}}
const KN=Object.keys(K),is=g=>KN.map(k=>k==g.k),rp=s=>s.match(/.{6}/g).map(c=>'#'+c);
const COAT=['2a142055282486482cb56f3cdba05e','120e1a221b2c352c4051465a7d7082','2a28364c4a5c74747fa0a0a4d0cfc8','3a162074291fab4a26d67c3cf4b468','5a342094602cc8923ee8bf68fbe6a4','6f6270a89a9cd8cbbcf2e8d2fffaec','33221f5c40308a6644b39064dabd8c','222a403c4a665f728c8fa3b2c6d4d4','7a3c48b0666add9a90f2c0acffe2d0','26352c425a406b84569aae72ccd6a0','40203c6e3c5a9c6480c898a4ecccc8'].map(rp),PALE=COAT[5],DARK=COAT[1],SKIN=COAT[8],HOOF=rp('1a121a2e22264a3a386e5a5098816e'),HORN=rp('4a3a347a6450ac9470d8c49af6ebca'),INK='#120c14';
// 2 drawing. b ball, l stroke, d dot, measured from the feet, looking left
let P,CX,BY,Z,OX=1,OY=0,RD=0;const jit=()=>rnd()-.5,snd=(...a)=>Juice.sound(...a);const b=(x,y,a,c,m,z=0,t=0,e=0)=>P.ball(CX+x*Z*OX,BY+(y+x*OY)*Z,a*Z*(1+OX)/2,c*Z,m,{z,t,e}),d=(x,y,m=INK)=>P.px(CX+x*Z*OX,BY+(y+x*OY)*Z,m,0,{z:80}),
l=(q,w,v,m,z=0,t=0,leaf=0)=>{const a=[];for(let i=0;i<q.length;i+=2)a.push([CX+q[i]*Z*OX,BY+(q[i+1]+q[i]*OY)*Z]);P.stroke(a,max(.45,w*Z),v?max(.4,v*Z):0,m,{z,t,leaf})},
puff=(n,x,y,rx,ry,s,m,z)=>{for(let i=0;i<n;i++){const a=i*2.4,r=sqrt((i+.5)/n);b(x+cos(a)*r*rx,y+sin(a)*r*ry,s,s*.87,m,z+(1-r)*4)}},
eye=(x,y,shut,o,m)=>{d(x,y,m==DARK&&!shut?'#ffc860':INK);if(!shut&&Z>.6)d(x+o/Z,y-1/Z,m==DARK?INK:'#fff4d8')};
const KICK=[[[0,0],[.3,0],[-.5,.25],[0,0]],[[0,0],[.3,0],[2.1,.85],[0,0]]],PAW=[[-.6,.5],[.3,0],[0,0],[-.3,0]];
// back and belly line (x, top, bottom), height, leg (2 x, top, 3 widths, step, lift), neck, head, eating, lying down
const B={horse:[[-18.6,-30,-27,-16.4,-33.4,-21.4,-9,-35.8,-18.2,1,-33.4,-18.4,9.6,-34.9,-20.2,16.6,-34,-21.4,20.6,-31,-23.6,21.6,-28.4,-26],35,[-11.6,15,-22,3.7,1.7,1.15,7.4,8],[-12,-28,-20,-41,7.4,4],[10.6,3.7,2.2,2.25],[-25,-11],15],
cow:[[-19.6,-29,-23,-17,-32.2,-16.4,-9,-33.2,-13.4,1,-32.9,-13.2,10,-33.1,-14.8,15.6,-34.6,-16.4,19,-32.8,-18.4,22.6,-31.4,-21.4,23.2,-28,-25],34,[-12.4,16,-18,3.9,1.9,1.4,6.4,5.6],[-14,-26.6,-23,-31,6.8,4.4],[9.6,4.2,3.2,2.2],[-25,-10.6],12],
goat:[[-10.6,-16.4,-13,-8.8,-18.6,-9.4,-4,-18.9,-7.8,2,-19.2,-8,7,-20.4,-9.6,10.4,-19,-11.4,11.6,-16.4,-14],20,[-6.4,8,-11,2.1,1.15,.8,4,4],[-7,-15,-11,-22.6,3.7,2.3],[6.4,2.6,1.45,2.4],[-14,-6.4],8],
dog:[[-9.8,-15,-12,-7.8,-17.4,-7.4,-4,-17.4,-6.4,1.6,-16.2,-9.4,5.6,-16.6,-11.8,8.6,-15.8,-11.4,9.8,-14,-12.6],16,[-5.4,7,-10.4,2,1,.75,3.8,3.8],[-6,-14.2,-9.6,-19.4,3.4,2.2],[7,2.9,1.2,2.8],[-11.8,-5.4],8.2],
pig:[[-14,-14,-8.6,-11,-16.8,-5,-4,-18.4,-4.2,4,-18.6,-4.4,10,-17.4,-5.4,13.8,-14.8,-7.4,15.2,-12.2,-9.6],18,[-8,9.8,-8,2.9,1.5,1.1,3.6,3.2],[-9,-11.4,-13.6,-12.4,6.4,4.6],[6.4,4.3,2.4,2.65],[-14,-7],5]};B.donkey=B.horse;B.sheep=B.goat;const DK=k=>k=='donkey'?.76:1;
const line=(q,x)=>{let i=0;const N=q.length-3;while(i<N-3&&x>q[i+3])i+=3;const h=q[i+3]-q[i],u=clamp((x-q[i])/h),w=u*u,z=w*u;return[1,2].map(k=>{const s=j=>{const a=max(0,j-3),b=min(N,j+3);return(q[b+k]-q[a+k])/(q[b]-q[a])*h};return(2*z-3*w+1)*q[i+k]+(z-2*w+u)*s(i)+(3*w-2*z)*q[i+3+k]+(z-w)*s(i+3)})};
const trunk=(q,m,F,off)=>{const a=q[0],e=q[q.length-3],g=(x,r)=>Math.exp(-x*x/r/r);for(let X=floor(CX+a*Z*OX);X<=CX+e*Z*OX;X++){const x=(X+.5-CX)/Z/OX,[T,L]=line(q,x),o=off(x)+x*OY,h=(L-T)/2,n=h*.7,nx=x<a+n?(x-a)/n-1:x>e-n?1-(e-x)/n:0,t=.5*g(x-F[0]+1,F[3])+.5*g(x-F[1]+1,F[3]*1.2)-.35*g(x-F[0]-F[3]*2,F[3]*.8);for(let Y=round(BY+(T+o)*Z);Y<BY+(L+o)*Z;Y++){const v=clamp((Y+.5-BY)/Z-o-T,0,2*h)/h-1;P.set(X,Y,4+(1-v*v)*h*.6*Z,nx*.6,v*.86,m,t*(1-v*v))}}};
const mark=(m,m2,pat,sd,drop,H)=>{const p=P;if(pat)for(let i=0;i<p.m.length;i++){if(p.m[i]!=m)continue;const u=(i%p.w-CX)/Z/OX,v=((i/p.w|0)-BY)/Z-drop-u*OY,h=p.g[i]==2;let q=0;
 if(pat==1)q=v>-H*.27;else if(pat==2)q=!h&&vnoise(u/(H*.27)+sd*7.3+40,v/(H*.24)+sd*3.1+40)>.5;else if(pat==3)q=abs(u-H*.03+sin(v*.5)*.6)<H*.2;
 else if(pat==4){if(v<-H*.42&&vnoise(u/1.9+sd*5+50,v/1.9+60)>.6)p.t[i]+=.95;q=v>-H*.2}else if(pat==5)q=v>-H*.3||h;else q=v<-H*(.8-.12*vnoise(u/3+sd*9+20,3))&&!h||u>H*.62;if(q)p.m[i]=m2}};
const odd=(q,top,x0,x1)=>{if(q&&q!='leaf')for(let i=0,n=round((x1-x0)/(q=='glow'?1.5:3));i<=n;i++){const x=x0+(x1-x0)*i/n,y=top(x);if(q=='glow')b(x,y+1.2,1.1,.8,'#b8ffd8',60,0,.95);else if(q=='moss'){b(x,y+1.6+i*7%3*.6,2.6,1.7,i%3?M.moss:M.leaf,50+i%2,-.2);if(i%3==1)d(x,y-.2,i%2?'#ffd4e0':'#ffe89a')}else l([x,y+2,x+1.4,y-3.2],1.2,0,HORN,48,.3)}};
const CLOTHS=['1e2c4a2a4c72386f984f96b478c4cc','4a1a24782a30a83e3acc6248e8946a','4a34186e5424a07c30cca444eccf74'].map(rp),clothOf=c=>CLOTHS[[2,2,1,0,0,1,0,1,0,1,0][c]];
const cloth=(g,D,F,off)=>{const m=clothOf(g.c),x0=F[0]*.6,x1=F[1]*.62;for(let X=round(CX+x0*Z*OX);X<=round(CX+x1*Z*OX);X++){const x=(X+.5-CX)/Z/OX,[T,L]=line(D,x),o=off(x)+x*OY,A=round(BY+(T+o)*Z)-1,E=round(BY+(T+(L-T)*.7+o)*Z),H=E-A,e=min(X-round(CX+x0*Z*OX),round(CX+x1*Z*OX)-X);
 for(let Y=A;Y<=E;Y++){const v=(Y-A)/H,rim=e<1||Y==E,in_=e==2||Y==E-2;P.set(X,Y,22+(1-v)*3,0,v*1.2-.5,rim?PALE:m,rim?-.5:(in_&&H>7?.9:0)-(v>.75?.5:0)+(v<.12?.5:0))}if(H>9&&e>0&&(X&1))P.set(X,E+1,22,0,.6,PALE,-1.2)}};
const maneOf=g=>g.k=='horse'&&(g.c==3||g.c==4||g.c==5&&g.sd>.5)?PALE:DARK;
const side=(g,q,y,only)=>{const[hs,dk,cw,gt,sh,pg,dg]=is(g),eq=hs||dk,sm=gt||sh,[D,HH,F,N,A_,lo,drop]=B[g.k],m=COAT[g.c],mane=maneOf(g),lie=q=='lie'||q=='sleep',slp=q=='sleep',eat=q=='graze',run=q[0]=='r',sit=q=='sit',sq=q=='squat',eb=q=='balk'||q=='paw',W=W_POSE[q]||W_POSE.idle,st=W.s,dr=lie?drop:0,o=W.b*HH/36+dr,lw=1-.12*y,hd=1+.5*y,old=y<.5,
 off=x=>o+(sit||sq?clamp((x-F[0])/(F[1]-F[0]),0,1.2)*(sit?4.6:3):0),top=x=>line(D,x)[0]+off(x),ki=q[0]=='k'&&KICK[+q.slice(-1)],G4=ki?q[4]=='b'?[ki[0],ki[1],ki[3],ki[2]]:ki:q=='paw'?PAW:W.L;
 const leg=(x_,[a,c],fr,far)=>{const w_=OY&&far?F[3]*1.75:0,x=x_+(OY<0||fr?-w_:w_)+(OY>0&&fr?-F[3]*.9:0),X=x+a*F[6],Y=-c*F[7]-w_*.42-(w_?OY*(X-x_)*.6:0),T=F[2]+o-(fr?0:1),z=far?-7:5,t=far?-1.2:-.1,mx=(x+X)/2,my=(T+Y)/2,e=F[3]>3?1:.6,kx=fr?mx-(c>.1?2:.4)*e:mx+(X-x)*.12+2.1*e,ky=fr?my+.6:my+(Y-my)*.36;
  l(fr?[x,T,kx,ky]:[x,T,mx-1.8*e,my-1.6*e,kx,ky],F[3]*lw*(fr?1:1.2),F[4],m,z,t);l([kx,ky,X,Y-1.2],F[4],F[5],m,z,t);const f=dg?1:.7;l([X-f*1.4,Y-.7,X+f*.6,Y-.7],F[5]*.8,F[5]*.8,dg?m:HOOF,z+3,far?-.6:.2);if(hs&&g.m==3)l([X,Y-2.6,X,Y-4.2],F[5]+.3,F[5]+.3,PALE,z+2,far?-.8:0)};
 if(!only){const i=st*F[6]*.1;if(lie)for(const x of[F[0],F[1]])l([x+2,F[2]+o+F[3]*1.4,x-F[6]*.7,-3,x+F[6]*.2,-1.3],F[3]*lw,F[4],m,6);
 else if(sit||sq){leg(F[0],[0,0],1);leg(F[0],[.35,0],1,1);const h=sit?-3.4:-5;for(const f of[1,0]){const x=F[1]-1+f;l([x,h-1.6,x-3.6,h+.4,x-1,-1.8,x-3.4,-.9],F[3]*1.35,F[4],m,f?-6:6,-f)}}
 else{leg(F[0]-i+1.5,G4[1],1,1);leg(F[1]+i-1.5,G4[3],0,1);leg(F[0]-i,G4[0],1);leg(F[1]+i,G4[2])}
 trunk(D,m,F,off);if(RD)cloth(g,D,F,off);if(cw){l([-18,o-25,-14.6,o-15.6],2.4,1.4,m,5,-.3);if(!g.x&&y<.3&&!lie&&!RD)b(9.4,o-14+g.w*.4,3.5+g.w*.5,2.5+g.w*.5,SKIN,3,-.3)}
 if(sh&&y<.8)puff(30,.6,o-14.4,10+g.w*.6,6+g.w*.6,2.4+g.w*.3,m,9);
 {const x=D.at(-6)+.4,Y=D.at(-5)+off(x)+.6,tu=q=='dung';
 if(eq)l(tu?[x,Y,x+4,Y-3,x+7,Y+4,x+6,Y+13]:run?[x,Y,x+5,Y-1.6,x+10,Y+2,x+12,Y+8]:[x-.6,Y,x+2.4,Y+3,x+2.4,Y+10,x+1.4,min(-1.5,Y+(dk?14:18))],dk?1.1:1.9,dk?2:1,dk?m:mane,9,.2);
 else if(cw){l(tu?[x,Y,x+4,Y-2,x+5,Y+6]:[x,Y,x+1.8,Y+3,x+1.6,Y+14],1,.8,m,9);b(x+(tu?5:1.6),Y+(tu?8:16),1.7,2.6,mane,12,.6)}
 else if(dg)l(eat||lie?[x,Y,x+3.4,Y+2,x+6,Y+(lie?5:1)]:g.sd>.5?[x,Y,x+3,Y+1.6,x+5.4,Y+.4,x+6.6,Y-2.4]:[x-.4,Y,x+2.4,Y-2.4,x+1.4,Y-5,x-1.4,Y-4.6],g.sd>.5?1.5:1.9,g.sd>.5?.6:1.2,m,9,.2);
 else if(pg)l([x+.4,Y+2,x+2.6,Y,x+3.4,Y+2.4,x+1.8,Y+2.6,x+3.6,Y+.4],.6,.45,m,9,.4);else l(sh?[x+1,Y+1,x+2.4,Y+5]:[x-.4,Y+1.4,x+2.2,Y-2.6],1.6,.7,m,9,.3)}}
 const n0=N[1]+(eat?N[4]*.3:o),nx=(eat?lo[0]:slp?lo[0]+2:N[2])+(run?-2.4*st*(eq?1:.4)-(eq?2:0):0),ny=eat?lo[1]:slp?-F[3]*1.4-3:N[3]+o+(run?(eq?3.4:1.4)-st:lie?1:0);
 P.rig=2;l([N[0],n0,(N[0]+nx)/2+(eat||!cw&&!dg?-1:0),(n0+ny)/2+(eat?-1:1),nx,ny],N[4]*(1-.12*y),N[5]*hd,m,4.6);
 const keep=[CX,BY,Z,OX,OY],a=eat?(pg||dg?2.2:sm?2.05:1.95):slp?2.95:run&&eq?2.6:A_[3]+(q=='look'?.18:0),h=A_[0]*(1-.2*y),w=A_[1],v=A_[2],c=cos(a),n=sin(a),A=(...q)=>{const r=[];for(let i=0;i<q.length;i+=2)r.push(c*q[i]-n*q[i+1],n*q[i]+c*q[i+1]);return r},face=sh?g.sd>.45?DARK:PALE:m;CX+=nx*Z*OX;BY+=(ny+nx*OY)*Z;Z*=hd;if(OY){OX=.9;OY*=.3}
 b(...A(.2,.1),w*1.06,w,face,15);l(A(0,0,h*.55,-.2,h,-.1),w*(dg?.6:.94),v,face,16);
 if(eq){b(...A(1.4,-1.6),w*.9,w*.86,face,15.5);b(...A(h,-.1),v*1.12,v*1.05,dk?PALE:g.c==2||g.c==7?DARK:g.c==5?SKIN:m,18,dk?0:-.7);if(dk)b(...A(2.4,1),1.5,1.4,PALE,19)}
 if(cw){b(...A(h+.2,-.2),v*1.15,v*1.06,g.c==1||g.sd>.6?COAT[10]:SKIN,20);if((g.x||g.sd>.3)&&y<.6)for(const f of[1,0])l([f*2-1.6,-3.4,f*2-5,-5.4,f*2-6.6,-8,f*2-5.4,g.x?-11:-8.8],1.5,.35,HORN,f?8:28,-f)}
 if(sm)b(...A(h+.1,0),v,v*.9,sh?face:PALE,18,-.4);if(gt&&old){const[X,T]=A(h*.7,-1.6),L=g.x?1:.62;if(g.x||g.sd>.4)l([X,T,X+1,T+4.6],1.2,.3,PALE,17,-1);for(const f of[1,0])l([f-.2,-1.4,.6+f,-5.6*L,3.4+f,-8.4*L,7*L+f,-7.4*L],1.35,.4,HORN,f?8:21,-f)}
 if(sh){if(g.x&&old)l([0,-2,3.4,-3.6,4.6,.4,1.4,2.4,-.8,.8],1.5,.6,HORN,24);puff(3,.7,-2.2,1.6,.8,1.9,m,20)}
 if(dg){l(A(1.8,-.7,h,-.6),1.55,1.15,g.m||g.p==1?PALE:m,17);b(...A(h+.3,.4),1.05,.95,INK,40)}else if(pg){l(A(h*.5,-.2,h+.6,-.2),2.5,2,m,17);l(A(h+1,-1.9,h+1,1.7),.85,.85,SKIN,24,.7);d(...A(h+1.2,.2),'#7a2c3c')}else d(...A(h+.8,.5));
 if(!sh&&!dk&&g.m==1)l(A(.4,w*.8,h*.9,v*.75),1.1,.9,PALE,26,.4);if(!sh&&g.m==2)b(...A(1,w*.72),1.3,1.1,PALE,26);
 const[L,ew,ea]=dk?[9.4,1.7,-1.75]:hs?[4.8,1.5,-1.75]:cw?[5,1.8,.3]:sm?[4.2,1.3,.35]:pg?[4.6,2.2,-2.6]:g.sd>.5?[4.6,1.8,1.35]:[4,1.5,-1.45],[ex,ey]=A(-.6,1.4),lf=g.q=='leaf';for(const f of[1,0]){const a=(eb?-.12:ea)-f*.25,u=a+(eb?.3:0);l([ex,ey,ex+cos(a)*L*.55,ey+sin(a)*L*.55,ex+cos(u)*L,ey+sin(a)*L],ew,.2,lf?M.leaf:m,f?9:24,f?-.9:cw?.8:.1,lf)}
 P.rig=0;eye(...(eq?A(1.9,1.1):sm?A(1.9,.7):cw?A(2,1.3):A(1.7,pg?1.6:1)),slp,1,face);if(hs&&old)l(A(-1.4,2.6,1,2.9,3.4,1.9),1.3,.4,mane,27,.4);[CX,BY,Z,OX,OY]=keep;
 if(eq){const u=eat||slp,x0=N[0]+(u?2:4.4),y0=u?n0-9.3+(eat?0:2.9):N[1]+o-4.6,x1=nx+(u?-1.2:3.2),y1=ny-3.3*hd;for(let i=0;i<9;i++){const x=lerp(x1,x0,i/8),T=lerp(y1,y0,i/8);l(dk||!old?[x-.4,T+1.4,x+1,T-1.6]:u?[x-.6,T,x+1.4,T+2.4,x+2.4,T+5.4]:run?[x,T-.4,x+3.4,T+.6,x+6,T+1.6]:[x,T-.4,x+.6,T+3,x-.2,T+7],dk?1.2:1.7,.5,mane,20+i%2,.2+i%2*.5)}}
 mark(m,COAT[g.c2],g.p,g.sd,dr,HH);if(!lie&&!only)odd(g.q,top,F[0],F[1]+3)};
// front (dir 0), behind (dir 1); part 1 is nearer than the rider. Width, height, leg, depth, neck, top, head, width, muzzle, leg width
const FR={horse:[8,36,20,8,4,-39,12,3.7,2.7,2.7],cow:[10,33,15,9.4,4.6,-30,9.6,4.1,3.1,3],goat:[5.4,19,10,5.4,2.7,-22,6.4,2.9,1.8,1.5],sheep:[7,19,10,6.4,2.7,-22,6.4,2.9,1.8,1.5],dog:[4,16.6,10,4.4,2.6,-18.6,4,3.5,1.7,1.45],pig:[7.4,18,6,7,5,-13,4,5.4,2.7,2.2]};FR.donkey=FR.horse;
const facing=(g,q,y,dir,part)=>{const[hs,dk,cw,gt,sh,pg,dg]=is(g),eq=hs||dk,sm=gt||sh,[W,h0,LG,D,nw,ny0,hl,hw,mz,lw]=FR[g.k],m=COAT[g.c],mane=maneOf(g),slp=q=='sleep',lie=slp||q=='lie'||q=='sit',f=/^[wr].*\d$/.test(q)?+q.slice(-1):-1,run=q[0]=='r',dr=lie?LG*.72:0,bob=f&1&&f>0?1:0,H=h0-dr+bob,old=y<.5,eat=slp||q=='graze',eb=q=='balk'||q=='paw',up=[0,0,0,0],v=LG/16;
 if(bob)up[f==1?1:0]=up[f==1?3:2]=(run?5:3)*v;if(q=='paw')up[0]=3*v;
 const legs=(j,z,t)=>{if(!lie)for(const e of[0,1]){const x=(e?1:-1)*W*(j?.52:.46),u=up[j+e],n=-LG*.52-u*.6;l([x,-LG-2,x*.98,n],lw*.92,lw*.68,m,z,t);l([x*.98,n,x*.96,-1.6-u],lw*.66,lw*.52,m,z-.3,t);if(!dg)l([x-.7,-.8-u,x+.7,-.8-u],lw*.6,lw*.6,HOOF,z+3,t+.4)}};
 const head=(z,bk)=>{P.rig=2;const ny=eat?bk?-H-1:-hl-2.4:ny0+dr-bob+run*1.4,keep=[CX,BY,Z],face=sh&&!bk?g.sd>.45?DARK:PALE:m;l([0,-H+D*.75,0,ny+1],nw*1.2,nw,m,z+3);BY+=ny*Z;Z*=1+.42*y;
  const[L,ang,ew]=dk?[9.6,-1.35,1.8]:hs?[4.6,-1.35,1.45]:cw?[6,.12,1.9]:sm?[4.4,.3,1.45]:pg?[4.4,-.5,1.9]:[4.3,g.sd>.5?.95:-1.15,1.45],lf=g.q=='leaf',a=eb?.1:ang;
  for(const e of[-1,1]){const x=e*hw*.62,Y=-hw*.55;l([x,Y,x+e*cos(a)*L*.55,Y+sin(a)*L*.55,x+e*cos(a+.12)*L,Y+sin(a)*L],ew,.2,lf?M.leaf:m,z+(eq?9:13),e>0?-.4:.1,lf);
   if(cw&&(g.x||g.sd>.3))l([e*hw*.5,-hw*.8,e*(hw+2),-hw-1.6,e*(hw+(g.x?3:1.6)),-hw-(g.x?6.4:4.4)],1.3,.3,HORN,z+12);if(old&&gt)l([e,-2,e*2,-5.6,e*(g.x?4.6:3),g.x?-8.6:-6.4],1.4,.3,HORN,z+12);if(old&&sh&&g.x)l([e*2,-2,e*5,-3,e*5.6,1,e*3.6,2],1.5,.5,HORN,z+14)}
  b(0,0,hw,hw*.96,face,z+8);if(bk){if(eq)l([0,-hw*.9,0,hl*.8],1.8,1.6,mane,z+13,.3)}else{l([0,0,0,hl*.6,0,hl],hw*.92,mz,face,z+10);
   b(0,pg?hl*.9:dg?hl*.7:hl,mz*1.08,mz*(cw||pg?.85:1),cw||pg?SKIN:hs?DARK:dg?g.m||g.p==1?PALE:m:sh?face:PALE,z+(pg?16:13),hs?.4:0);if(dg)b(0,hl*.55,1.05,.8,DARK,z+22);
   for(const e of[-1,1]){if(!dg)d(e*mz*.42-.2,hl+(pg?-.4:.4));eye(e*hw*(eq?.78:.62),eq?2:.6,slp||sm&&!sh,0,face)}
   if(!sh&&!dk&&g.m==1)l([0,-hw*.3,0,hl*.72],1.1,.8,PALE,z+15,.4);if(!sh&&g.m==2)b(0,-.4,1.4,1.2,PALE,z+16);if(old&&gt&&g.x)l([0,hl+1,0,hl+5],1.1,.2,PALE,z+9);if(old&&hs)l([.4,-hw,-.4,-.6,.6,1.8],1.5,.4,mane,z+17,.5);if(sh)puff(3,0,-2.4,1.8,.5,1.8,m,z+14)}
  P.rig=0;[CX,BY,Z]=keep};
 if(!part){legs(dir?0:2,-9,-1.3);if(dir)head(-14,1);b(0,-H-1.4,W*.88,D*.8,m,-4,-.4);if(!dir&&!sh)b(0,-H+D*.7,W,D*.9,m,-3,-.3)}
 if(dir){const Y=-H+D*.3,x=q=='dung'?4:0;b(0,-H+D*.86,W,D*1.06,m,3);if(sh)puff(16,0,-H+D*.8,6.6,6.2,2.6,m,9);else if(!pg)l([0,-H+.6,0,-H+D*1.2],.5,.4,m,D+4,-.8);legs(2,2,0);
  if(eq)l([0,Y-1,x+.6,Y+5,x,Y+D*2.1],dk?1:2,1.3,dk?m:mane,22,.3);else if(cw){l([0,Y-1,x,Y+5,x,Y+13],1,.9,m,22,.3);b(x,Y+15,1.8,2.6,DARK,23,.6);if(!g.x&&y<.3)b(0,.6-LG,3.6,2.8,SKIN,1,-.4)}else if(pg)l([0,Y,1.6,Y+1.6,-.4,Y+2.6,.8,Y+.6],.6,.5,m,22,.6);else l([0,Y+1,1,Y+(sh?5:-3),dg?-.6:.5,Y+(sh?6:dg?-6:-3)],1.6,.8,m,22,.3)}
 else{b(0,-H+D*1.02,W*.88,D,m,3,-.45);if(sh)puff(14,0,-H+D*.9,6,5.6,2.5,m,9);legs(0,10,0);head(12)}
 mark(m,COAT[g.c2],g.p==3?0:g.p,g.sd,dr,h0);if(!lie)odd(g.q,()=>-H-(dir?1:3),-W*.6,W*.6)};
const SZ=[1,.86,.7,.54],youth=a=>clamp(1-(G.day+G.hour/24-a.b)/K[a.k].grow),stage=a=>ceil(youth(a)*3),sz=a=>(a.z||1)*SZ[stage(a)];
const bakeOf=(g,q,z,yn,dir=2,part=0)=>{const k=K[g.k],s=z*SZ[yn],v=max(.62,s);return mk(ceil(k.W*(dir<2?.62:1)*v*1.04),ceil(k.H*v*1.06),p=>{P=p;Z=s*DK(g.k);BY=p.h-2;CX=p.w/2+(dir<2?0:/h|d.n/.test(g.k)&&g.k!='sheep'?4:g.k=='cow'?3:2)*s;dir<2?facing(g,q,yn/3,dir,part):side(g,q,yn/3)},3)};
// with somebody on it. part 1: only the neck and head, cut out of the same drawing, so that no line shows where they meet the chest
const mounted=(g,q,z,yn,dir,part)=>{const k=K[g.k],s=z*SZ[yn],v=max(.62,s),sm=/goa|pig|she|dog/.test(g.k),SL=dir==2?0:(sm?.2:.26)*(dir?1:-1),ex=ceil(abs(SL)*24*s*DK(g.k)*k.W/84),bake=only=>mk(ceil(k.W*v*1.04),ceil(k.H*v*1.06)+ex*2,p=>{P=p;Z=s*DK(g.k);BY=p.h-2-ex;CX=p.w/2+(/h|d.n/.test(g.k)&&g.k!='sheep'?4:g.k=='cow'?3:2)*s;OX=SL?sm?1:.82:1;OY=SL;RD=1;try{side(g,q,yn/3,only)}finally{OX=1;OY=RD=0}},3),r=bake(0);r.foot=ex;if(part){const c=r.c.data,h=bake(1).c.data;for(let i=3;i<c.length;i+=4)if(h[i]<9)c[i]=r.n.data[i]=0}return r};
let budget=0;const art=(a,q,dir,part,on_)=>{const g=look(a),s=S(a),yn=stage(a),n=s.key+yn+q+dir+(part?'f':'')+(on_?'R':''),w=Atlas.all[n];if(!w&&!part&&budget--<=0&&s.last&&s.ld==dir&&!on_&&Atlas.all[s.last.name]==s.last)return s.last;const r=w||Atlas.get(n,()=>(on_?mounted:bakeOf)(g,q,a.z,yn,dir,part));if(!part&&!on_){s.last=r;s.ld=dir}return r};
// 3 state. S(a) need not last
const live=new Map(),S=a=>{let s=live.get(a.id);if(!s)live.set(a.id,s={st:'idle',t:0,wait:rnd()*4,ph:0,flip:rnd()<.5,dir:2,mv:0,dg:60+rnd()*200});return s};
const look=a=>{const s=S(a);if(!s.g){const{k,c,c2,p,m,sd,z}=a,g=s.g={k,c,c2,p,m,sd,q:a.q||'',x:a.sex,z,w:a.w==null?1:a.w};s.key='b_H'+Object.values(g).join()}return s.g};
const X=l=>{const e=l.ex=l.ex||{};return e.herd=e.herd||{a:[],d:[],s:[],n:{},last:0,id:1}},on=l=>!!l&&!l.deep&&!l.kind&&l==G.land,dist=(a,b)=>hypot(a.x-b.x,a.y-b.y);
const big=l=>min(24,5+round((l.part||0)*30)),wet=(l,i)=>l.water[i]||l.can[i],free=(l,x,y)=>l.in(x,y)&&!l.solid[l.I(x,y)]&&!wet(l,l.I(x,y));
const tender=(l,x,y)=>{const i=l.I(x,y);return l.plots.has(i)||!!l.live[i]&&l.age[i]<12&&(l.part||0)<.02||!!(l._tn&&l._tn.has(i)&&l.age[i]<25)},young=(l,x,y)=>{for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)if(l.in(x+a,y+b)&&tender(l,x+a,y+b))return true;return false};
const spot=(l,x,y,r,f)=>{let g=null,bs=-9;for(let k=0;k<14;k++){const u=x+jit()*r*2,w=y+jit()*r*1.5;if(!free(l,u,w)||!free(l,u+.8,w)||!free(l,u-.8,w))continue;const i=l.I(u,w),v=(f?f(i):typeof Grass=='undefined'?l.green[i]:Grass.lure(l,i))+rnd()*.35;if(!l.plots.has(i)&&v>bs){bs=v;g=[u,w]}}return g};
const make=(l,k,x,y,o={})=>{const q=K[k],h=X(l),c=R.pick(q.col),a={id:l.n*1000+h.id++,k,b:G.day-q.grow-R.int(20),c,c2:c==5||c==4?R.pick([6,1,3]):5,p:R.pick(q.pat),m:R.int(4),sd:R.int(10)/10,z:R.pick([.94,1,1,1.06]),x,y,tm:round(15+rnd()*70)/100,tr:k=='dog'?22:/ho|do/.test(k)?12:6,fd:0,f1:0,fn:0,sex:R.int(2),...o};h.a.push(a);return a};
const near=(l,x,y)=>{let r=null,bd=1;for(const a of X(l).a){const s=sz(a),k=K[a.k],e=hypot((x-a.x)/max(.6,k.rad*s),(y-a.y+k.ht*.45*s)/max(.5,k.ht*.6*s));if(e<bd){bd=e;r=a}}return r};
const trust=(a,n)=>{a.tr=clamp(a.tr+n*(n>0?1.25-a.tm*.6:.6+a.tm*.8),0,100)};
const SAY={cow:[105,.045,1.1,1,0,.75,.7],goat:[370,.028,.08,6,.075,1,.9],sheep:[290,.032,.09,6,.085,1,.92],dog:[300,.06,.1,2,.2,1.3,.55],horse:[880,.045,.1,9,.075,1.08,.94],donkey:[380,.035,.28,3,.5,1.4,.55],pig:[95,.06,.12,2,.17,1,.8]};
const voice=(a,k=1)=>{const q=dist(a,G.me),[f,v,len,n,gap,from,to]=SAY[a.k];if(Juice.ac&&q<13)for(let i=0;i<n;i++)Juice.tone(f*(1-i*.035)*(1+stage(a)*.28)*(.96+a.sd*.09),{t:a.k=='horse'?'triangle':'sawtooth',v:v*k*.8/(1+q*q/24),d:len,at:i*gap,from,to,sl:len*.3})},hush=(f,d,v,to)=>{if(Juice.ac)Juice.noise({f,d,v,to,ty:'lowpass'})};
// 4 food
const ate=(a,id,n)=>{const sp=id&&SP(id);if(!sp)return;a.at=id;const l=sp.look||{},g=(sp.genes||[]).map(q=>q.g).join(),o=l.glow||l.ember||/glow|moon|ember/.test(g)?'glow':l.thorn||/thorn/.test(g)?'thorn':/moss/.test(l.form)||/rot|woolly|water/.test(g)?'moss':g?'leaf':'';if(o){a.e=a.e||{};a.e[o]=min(9,(a.e[o]||0)+n)}};
const hungry=a=>a.fd!=G.day||a.f1<2;
const offer=(a,take)=>{const E=K[a.k].eat,at=w=>E.indexOf(w),I=G.inv,own=[],s=G.tool=='seed'&&curSeed();if(at('trim')>=0&&typeof Grass!='undefined'&&Grass.give())own.push([G.tool=='hay'?-9:3,'hay']);if(I.trims&&I.trims.length&&at('trim')>=0)own.push([at('trim')-(G.tool=='trim'?9:0),'trim']);if(s&&I.seeds[s]>1&&at('seed')>=0)own.push([at('seed')-3,'seed']);
 for(const id in G.pantry||{}){const n=at(Wild.KIND(id)||id);if(G.pantry[id]>0&&n>=0)own.push([n,id])}if(!own.length)return 0;own.sort((p,q)=>p[0]-q[0]);const[n,w]=own[0];if(!take)return w;if(w=='hay')Grass.give(1);else if(w=='trim')ate(a,I.trims.pop(),2);else if(w=='seed'){I.seeds[s]--;ate(a,s,2)}else if(!Wild.spend(w,1))return 0;UI.sig='';return 14-max(0,n)*2.4};
const asks=a=>{if(youth(a)>0||a.tm>.86)return 0;const f=typeof Family!='undefined'&&Family.mine&&Family.mine();if(f&&/child|kid/.test(f.age||'')&&/goa|dog|she/.test(a.k))return 45;const u=K[a.k].up;return u&&(!/goa|pig/.test(a.k)||a.z>1.04)?u+(a.tm-.45)*20:0},willing=a=>{const n=asks(a);return n>0&&a.tr>=n};
// 5 dung: x, y, kind, day, seed inside
const r2=v=>round(v*100)/100,RIPE=[0,.35,.8,1,1,.7,.35],RICH=[.022,.018,.03,.034,.045];
const lay=(l,x,y,k,s)=>{const h=X(l),i=l.I(x,y);if(!free(l,x,y)||l.busy[i]||Herd.young(l,x,y))return;h.d.push({x:r2(x),y:r2(y),k,d:G.day,s:s||0});if(h.d.length>48)h.d.shift();Soil.feed(l,x,y,1,.015);return 1};
const rot=l=>{const h=X(l);for(const e of h.d){const n=G.day-e.d,i=l.I(e.x,e.y),s=e.s&&SP(e.s);if(n)Soil.feed(l,e.x,e.y,e.k>2?1.35:1.05,RICH[e.k]*(RIPE[n]||0));if(!Tend.on(l)&&s&&(n==3||n==4)&&!l.live[i]&&!l.busy[i]&&!l.plots.has(i)&&rnd()<.7&&l.canGrow(i,s)&&l.miss(i,s)<.5){l.live[i]=e.s;l.age[i]=0;l.root[i]=140;l.dirtyCount=1;e.s=0}}h.d=h.d.filter(e=>G.day-e.d<7);h.s=h.s.filter(e=>G.day-e.d<2)};
const HEAP=[[[3.5,6,1],[5.6,6.8,1],[5,4.6,1],[7.4,5.6,1],[8.8,6.8,1],[9.6,5,1]],[[4,6.3,1.3],[6,5.6,1.4],[8.4,6.2,1.2],[6.6,4.7,1.2]],[[6.5,6,3],[5.4,4.8,1.6],[7.6,4.9,1.4]],[[3.4,6.6,1.8],[6,7,1.8],[8.8,6.6,1.8],[4.8,5,1.8],[7.6,5,1.8],[6.2,3.4,1.8]],[[6.5,5.6,5.4],[6.3,5.1,3.8],[6.2,4.7,2]]];
const dungPic=(k,o)=>Atlas.get('hdung'+k+o,()=>mk(13,9,p=>{const m=rp(['1a0f1233201c4d3324694a308a6640','2a1c1846321f64492c84643ea88656','4a3c2c6c5a3e8e7a54ae9a6ecabb90'][o]);HEAP[k].forEach(([x,y,r],i)=>p.ball(x,y,r,k==4?r*.44:r*.85,m,{z:i}));if(o==1&&k>1)p.stroke([[7,4],[7.8,2.2]],.35,.3,M.moss,{z:12})}));
const scuffPic=(v,g)=>Atlas.get('hscuf'+v+g,()=>mk(12,8,p=>{for(let i=0;i<3+v%2;i++){const y=2+i*1.6+v*i%2*.4,x=9-(v+i)%3;p.stroke([[2+i%2,y],[x,y+.6]],.5,.35,g?'#33502c':'#8a4a34',{flat:1,z:2});p.px(x+.6,y+.6,g?'#8a6a48':'#d8ae80')}},v+2,{line:0}));
const back=a=>S(a).flip?-1:1,lush=(l,x,y)=>l.in(x,y)&&l.green[l.I(x,y)]>.35?1:0;
const dirt=(l,a,n,far)=>{const k=back(a),x=a.x+k*K[a.k].rad*.55*sz(a),g=lush(l,x,a.y);Juice.dust(x,a.y,n>>2,l.L.dirt[3]);while(n--){const u=rnd()*.35,v=k*(.5+far*.5+rnd()),w=1.8+far*.5+rnd()*.6;Juice.bit({x:x+v*u,y:a.y+jit()*.12,z:.06+w*u-4.5*u*u,vx:v,vy:jit()*.7,vz:w-9*u,g:9,c:(g&&rnd()<.2?l.L.grass:l.L.dirt)[1+R.int(3)],w:rnd()<.4?3:2,l:.5+rnd()*.5})}};
const scuff=(l,a)=>{const h=X(l);h.s.push({x:r2(a.x+back(a)*K[a.k].rad*.6+rnd()*.3-.15),y:r2(a.y+rnd()*.16-.08),f:S(a).flip?1:0,v:R.int(4),d:G.day});if(h.s.length>40)h.s.shift()};
// 6 living
const set=(a,st,wait=0)=>Object.assign(S(a),{st,wait,t:0,n:0,mv:0}),face=(a,m)=>{const s=S(a);s.flip=m.x>a.x;s.dir=2},wake=a=>{a.nap=0;if(S(a).st=='rest')set(a,'idle',1)};
const go=(l,a,x,y,sp,dt)=>{const s=S(a),dx=x-a.x,dy=y-a.y,D=hypot(dx,dy);if(D<.18)return 1;for(const o of[0,.6,-.6,1.2,-1.2,2,-2]){const q=atan2(dy,dx)+o*(s.side||1),c=cos(q),n=sin(q);if(!free(l,a.x+c*.7,a.y+n*.45)||tender(l,a.x+c*.5,a.y+n*.4)&&!tender(l,a.x,a.y)||blocked(l,a.x+c*.6,a.y+n*.4))continue;const e=min(D,sp*dt);a.x+=c*e;a.y+=n*e*.86;if(o)s.side=Math.sign(o)*(s.side||1);s.dir=abs(c)>.5?2:n>0?0:1;if(abs(c)>.2)s.flip=c>0;s.mv=1;s.sp=sp;s.ph+=e*46/(K[a.k].W*sz(a)*.52);return 0}s.side=-(s.side||1);return 1};
const flee=(a,m,n)=>{set(a,'flee',n).a=atan2(a.y-m.y,a.x-m.x)+jit()*.6};
const live1=(l,a,dt)=>{const s=S(a),k=K[a.k],m=G.me,h=G.hour,dark=h>21||h<5.2,D=dist(m,a),v=ride?9:hypot(m.vx||0,m.vy||0),yn=stage(a),H=X(l).a,mum=yn&&H.find(b=>b.id==a.mu),dog=a.k=='dog',st=s.st;s.t+=dt;s.mv=0;if(!free(l,a.x,a.y)){const p=spot(l,a.x,a.y,2+s.t);if(p)[a.x,a.y]=p}
 const bait=D<7&&!ride&&/seed|trim|hand|hay/.test(G.tool)&&hungry(a)&&offer(a);if(D<4.5&&!dark){if(v<1.2&&a.tr<32)trust(a,dt*.22);else if(v>3.4&&D<1.7&&!bait&&a.tr<18+a.tm*30&&st!='flee'&&st!='dung'){if(!(s.sc>G.time)){trust(a,-1.2);s.sc=G.time+8}flee(a,m,.7+a.tm*.8);if(mum&&dist(mum,a)<5){trust(mum,-2);S(mum).gd=G.time+3}return}}
 if(st=='flee'){go(l,a,a.x+cos(s.a)*3,a.y+sin(s.a)*3,k.r*.75,dt);if((s.wait-=dt)<0)set(a,'idle',1);return}
 if(st=='dung'){if(s.t>1.1&&!s.n){s.n=1;if(lay(l,a.x+back(a)*k.rad*(s.dir==2?.75:.1)*sz(a),a.y+(s.dir==1?.35:.06),k.dung,a.at))a.at=0}if(s.t>2){set(a,'kick').k=dog?2+R.int(3):1+R.int(2);s.dir=2}return}
 if(st=='kick'){const T=dog?.3:.55,n=floor(s.t/T),u=s.t%T>T*.4;s.q2='kick'+(n%2?'b':'')+(u?1:0);if(s.n!=n+1&&u){s.n=n+1;dirt(l,a,dog?18:7,dog?3.8:1.5);scuff(l,a);if(D<9)snd('step',0)}if(s.t>T*s.k)set(a,'idle',1+rnd()*2);return}
 if((s.dg-=dt)<0&&st!='rest'){s.dg=170+rnd()*190;set(a,'dung');return}
 if(s.gd>G.time){face(a,m);return}
 if(st=='side'){if(go(l,a,s.tx,s.ty,k.w*1.3,dt)||s.t>1.6)set(a,dog?'sit':'idle',4);return}if(st=='sit'){face(a,m);if((s.wait-=dt)<0||D>5)set(a,'idle',1);return}
 if(bait&&(a.tr>14||v<3.6)&&!dark){if(D>1.35)go(l,a,m.x+(a.x>m.x?1:-1),m.y+.1,k.w*(a.tr>40?2.2:1.3),dt);else{face(a,m);s.st='idle';s.wait=1}return}
 if(dark||a.nap>G.time){const f=l.fire;if(st!='rest'&&!(dog&&dark&&f&&s.t<14&&!go(l,a,f[0]+1.8+a.sd,f[1]+1,k.w,dt))&&(s.wait-=dt)<0)set(a,'rest');return}if(st=='rest')set(a,'idle',rnd()*4);
 if(st=='go'){if(go(l,a,s.tx,s.ty,s.run||k.w,dt)||s.t>12){s.run=0;set(a,lush(l,a.x,a.y)&&!dog?'graze':'idle',3+rnd()*6)}return}
 s.wait-=dt;if(st=='graze'&&rnd()<dt*.5){const i=l.I(a.x-back(a)*.7*k.rad,a.y);if(!(typeof Grass!='undefined'&&Grass.bite(l,i,a))&&l.live[i]){if(D<14)Juice.wob(i,.5);if(rnd()<.3){ate(a,l.live[i],.2);if(l.age[i]>60&&i!=l.homeI&&!l.root[i]&&!(l._tn&&l._tn.has(i)))l.age[i]-=2}}}
 if(s.wait>0)return;
 const pal=G.day-(a.pd||-9)<=1&&H.find(b=>b.id==a.pal),lead=H.find(b=>b.k==a.k&&!stage(b)),hot=h>11.5&&h<15,q=rnd();let x=a.x,y=a.y,r=6;if(mum){x=mum.x;y=mum.y+.3;r=1.6}else if(pal){x=pal.x+(a.id<pal.id?1.3:-1.3);y=pal.y;r=.5}else if(dog&&a.tr>30&&D<30||a.tr>70&&D<12&&q<.4){x=m.x;y=m.y;r=3;if(D>6)s.run=k.r*.55}else if(q<.52&&q>.4&&l.pond){[x,y]=l.pond;r=9}else if(lead&&lead!=a){x=lead.x;y=lead.y;r=4.5}else if(q<.35){x=lerp(x,l.home[0],.4);y=lerp(y,l.home[1],.4)}
 if(!mum&&rnd()<.22){if(hot&&rnd()<.3){a.nap=G.time+20+rnd()*20;set(a,'rest')}else{set(a,'idle',2+rnd()*4);if(rnd()<.3)voice(a)}return}const p=spot(l,x,y,r,hot?i=>l.green[i]*.6+(l.need[3][i]||0):0);if(p){set(a,'go');[s.tx,s.ty]=p;if(yn&&rnd()<.35)s.run=k.r*.6}else s.wait=1};
const step4=s=>((s.ph|0)%4+4)%4,poseOf=a=>{const s=S(a),t=s.st;return s.mv?(s.sp>K[a.k].w*2.1?'run':'walk')+step4(s):t=='dung'?a.k=='dog'?'squat':t:t=='kick'?s.q2||'kick0':s.gd>G.time?'balk':t=='rest'?a.nap>G.time?'lie':'sleep':t=='sit'?t:t=='graze'?s.t%7<5.4?t:'idle':a.tr<25&&dist(G.me,a)<4?'look':'idle'};
// 7 mornings: births and newcomers
const mixOf=(a,b)=>{const ch=p=>rnd()<p,o={},e={};for(const n of['c','c2','p','m','sd'])o[n]=(ch(.5)?a:b)[n];const mid=(n,w)=>(a[n]+b[n])/2+jit()*w;o.z=round(clamp(mid('z',.09),.86,1.16)*25)/25;o.tm=r2(clamp(mid('tm',.24),.05,.95));if(ch(.3))o.m=R.int(4);if(ch(.1))o.c=ch(.4)?R.pick([7,9,10]):R.int(9);if(ch(.12))o.p=R.pick(K[a.k].pat);if(ch(.3))o.sd=R.int(10)/10;if(o.c2==o.c)o.c2=o.c==5?6:5;
 for(const w of[a,b]){for(const n in w.e)e[n]=(e[n]||0)+w.e[n];if(w.q)e[w.q]=(e[w.q]||0)+7}const q=Object.keys(e).sort((x,y)=>e[y]-e[x])[0];o.q=q&&ch(min(.7,e[q]*.055))?q:'';return o};
const come=(l,k)=>{const W=l.W,H=l.H;for(let t=0;t<900;t++){const v=R.int(3),u=l.v3?rnd()*TAU:0,x=l.v3?l.home[0]+cos(u)*(24+rnd()*44):v?v>1?4+rnd()*(W-8):W-3.5:3.5,y=l.v3?l.home[1]+sin(u)*(20+rnd()*30):v>1?H-4.5:6+rnd()*(H-12);if(l.v3&&(!l.in(x,y)||l.wall[l.I(x,y)]!==l.wall[l.homeI]))continue;if(!free(l,x,y)||!free(l,x+1,y)||!free(l,x-1,y)||dist(G.me,{x,y})<17)continue;for(let i=0;i<(/goa|she/.test(k)?3:2);i++){const a=make(l,k,x+rnd()-.5,y,{sex:i%2}),to=spot(l,l.home[0]+jit()*14,l.home[1]+4+rnd()*6,5);if(!i)a.tm=min(a.tm,.5);if(to){const s=set(a,'go');[s.tx,s.ty]=to;s.t=-60}}X(l).n[k]=G.day;return true}return false};
const suits=(l,k)=>l.part>=K[k].part&&(k=='dog'?G.day>3:!/cow|hor/.test(k)||!!l.pond||l.water.some(v=>v));
const morning=l=>{if(!on(l))return;const h=X(l),room=()=>big(l)-h.a.length;rot(l);for(let n=min(5,h.a.length);n--;){const a=R.pick(h.a);if(lay(l,a.x+jit()*4,a.y+jit()*3,K[a.k].dung,a.at))a.at=0}
 for(const f of[...h.a])if(f.pf&&G.day>=f.pg){for(let i=min(max(1,room()+2),1+R.int(K[f.k].litter));i--;){const p=spot(l,f.x,f.y,1.6)||[f.x+.8,f.y];make(l,f.k,...p,{...mixOf(f,f.pf),b:G.day,mu:f.id,tr:max(10,f.tr*.6)})}f.pf=0;f.rest=G.day+7}
 const fed=a=>a.fn>=2&&G.day-a.fd<=2&&youth(a)<=0;if(room()>0)for(const f of h.a){const m=!f.sex&&!f.pf&&!(f.rest>G.day)&&fed(f)&&h.a.find(b=>b.k==f.k&&b.sex&&fed(b));if(!m)continue;f.pg=G.day+K[f.k].days;f.pf={...m,pf:0};f.pal=m.id;m.pal=f.id;f.pd=m.pd=G.day;f.fn=m.fn=0}
 if(G.day-(h.last||0)>1&&room()>0&&rnd()<.75){const k=['goat','dog','donkey','sheep','horse','cow','pig'].find(k=>!h.n[k]&&suits(l,k));if(k&&Start.oneNew(l)&&come(l,k))h.last=G.day}};
// 8 riding
let ride=null,tied=0,over=0;const RS={};
const up=a=>{const m=G.me;wake(a);ride=a;G.ride={n:G.land.n,id:a.id};m.x=a.x;m.y=a.y;m.vx=m.vy=m.sit=0;m.go=null;m.dir=2;m.flip=!S(a).flip;Object.assign(RS,{v:0,en:a.en==null?1:a.en,st:0,balk:0,go:0,no:0,t:0,aim:0,jp:null,lx:a.x,ly:a.y,q:'idle'});snd('plant')};
const down=(l,stay)=>{const a=ride,m=G.me;ride=RS.jp=null;G.ride=m.hz=0;if(!a)return;set(a,RS.en<.4?'graze':'idle',5).flip=!m.flip;if(stay)return;const f=m.flip?.9:-.9;for(const[x,y]of[[f,.15],[-f,.15],[0,.6],[0,-.6],[1.4,.3],[-1.4,.3]])if(Game.free(l,floor(m.x+x),floor(m.y+y))){m.x+=x;m.y+=y;break}m.go=null;m.vx=m.vy=0;snd('plant')};
const hop=()=>RS.jp?sin(RS.jp.t*PI)*13:0;
const carry=(l,dt)=>{const a=ride,m=G.me,k=K[a.k],s=S(a),J=RS.jp;if(!X(l).a.includes(a))return down(l,1);if(J){J.t=min(1,J.t+dt/J.d);m.x=lerp(J.x0,J.x,J.t);m.y=lerp(J.y0,J.y,J.t);if(J.t>=1){RS.jp=null;Juice.dust(m.x,m.y,6,l.L.dirt[2])}}
 const mv=hypot(m.x-RS.lx,m.y-RS.ly);if(mv>3)return down(l,1);a.x=RS.lx=m.x;a.y=RS.ly=m.y;const want=m.mv||m.go,A=m.aim||0,turn=abs((A-RS.aim+PI*3)%TAU-PI)>.9,ask=asks(a)||50;RS.aim=A;
 if(RS.balk>0){const n=RS.balk*2|0;RS.balk-=dt;RS.v=0;if((RS.balk*2|0)!=n)dirt(l,a,3,.8);if(RS.balk<=0&&RS.no>1&&a.tr<ask+4){trust(a,-3);down(l)}return}
 const tired=RS.st=RS.en<(RS.st?.4:.06);RS.go=want&&!turn?RS.go+dt:0;if(turn)RS.v*=.6;const top=tired?k.w*1.7:RS.go>.9&&!keys.shift?k.r:k.r*.55;RS.v=want?min(top,RS.v+k.r*.9*dt):max(0,RS.v-dt*14);a.en=RS.en=clamp(RS.en+(RS.v>k.r*.7?-dt/k.run:want?dt/70:dt/26));
 if(want&&mv){const u=floor(s.ph);s.ph+=mv*46/(k.W*sz(a)*.52);if(floor(s.ph)!=u&&u%2==0){hush(l.live[l.I(m.x,m.y)]?300:520,.05,.07+RS.v*.006);if(RS.v>5)dirt(l,a,2,1)}if(a.tr<90)trust(a,dt*.035);
  if(rnd()<dt*((tired?.09:0)+(a.tr<ask+8?.02:0)+(G.day-a.fd>2?.01:0))){RS.balk=1.4+rnd()*1.6;RS.no++;m.go=null;hush(700,.22,.1,300)}
  if(!J&&RS.v>4.4&&!/cow|pig/.test(a.k)){const c=cos(A),n=sin(A),x1=m.x+c*.85,y1=m.y+n*.85,i=l.in(x1,y1)&&l.I(x1,y1);if(i&&(l.water[i]||l.solid[i]&&(Game.low(l,i)||Boulder.has(l,i))))for(const r of[1.9,2.4,2.9]){const x=m.x+c*r,y=m.y+n*r;if(free(l,x,y)&&free(l,x+.3,y)&&free(l,x-.3,y)&&Game.free(l,floor(x),floor(y))){RS.jp={x0:m.x,y0:m.y,x,y,t:0,d:.2+r*.1};snd('swing');break}}}}
 RS.t=want?0:RS.t+dt;RS.q=RS.jp?'run0':want&&mv?(RS.v>k.r*.6?'run':'walk')+step4(s):RS.t>6&&RS.en<.75?'graze':'idle'};
// 9 the hand: feed, get up, stroke
const act=a=>{const l=G.land,m=G.me,s=S(a);wake(a);face(a,m);const n=hungry(a)&&offer(a)&&offer(a,1);if(n){if(a.fd!=G.day)a.f1=0;a.f1++;a.fn=(G.day-a.fd>2?0:a.fn)+1;a.fd=G.day;trust(a,n);set(a,'graze',2.4);snd('eat');if(rnd()<.3)voice(a,.7);return}
 if(willing(a))return up(a);if(a.tr<12+a.tm*14){flee(a,m,.5);return trust(a,.4)}if(a.st!=G.day){a.st=G.day;trust(a,5);snd('pet',0);voice(a,.6);set(a,a.k=='dog'?'sit':'idle',3);return}
 const p=spot(l,a.x-back(a)*1.2,a.y,.6);if(p){set(a,'side');[s.tx,s.ty]=p}};
const digs=()=>/^(shovel|hand)$/.test(G.tool||'');
const thing=(o,l)=>{const m=G.me;if(!o||!on(l)||!m||Game.demo)return null;const T=(name,sub,x,y,q)=>({t:'herd',own:Herd,name,sub,x,y,...q}),x=o.wx,y=o.wy;if(ride)return!over&&hypot(x-m.x,(y-m.y+.5)*.9)<1.35?T(K[ride.k].n,'Down',m.x,m.y,{off:1}):null;if(Wild.has(G.tool)||G.tool=='blade')return null;
 const a=near(l,x,y);if(a)return T(K[a.k].n,hungry(a)&&offer(a)?'Feed':willing(a)?'Ride':a.tr>12+a.tm*14?'Stroke':'',a.x,a.y,{a});if(!digs())return null;
 if(G.muck)return free(l,x,y)&&!l.busy[l.I(x,y)]&&!l.plots.has(l.I(x,y))&&dist(m,{x,y})<2.4?T('Dung','Lay',x,y,{put:1}):null;const e=X(l).d.find(e=>dist(e,{x,y})<.5);return e?T('Dung','Lift',e.x,e.y,{e}):null};
const doIt=T=>{const l=G.land,h=X(l),e=T.e||G.muck;if(T.off)return down(l);if(T.a)return act(T.a);if(!e)return;G.me.sw=.2;snd(T.e?'dig':'plant');Juice.dust(T.x,T.y,4,'#4d3324');if(T.e){h.d=h.d.filter(q=>q!=e);G.muck=e}else{G.muck=0;e.x=r2(T.x);e.y=r2(T.y);h.d.push(e);Soil.feed(l,e.x,e.y,1,.02)}};
// 10 joining the game
const init=()=>{const l=G.land;live.clear();ride=null;if(!l)return;tie();const a=G.ride&&G.ride.n==l.n&&G.me&&X(l).a.find(q=>q.id==G.ride.id);G.ride=0;if(a){if(!free(l,a.x,a.y)){a.x=G.me.x;a.y=G.me.y}up(a)}};
const wrap=(o,n,f)=>{const w=o[n];o[n]=function(...a){return f.call(this,(...b)=>w&&w.apply(this,b.length?b:a),...a)}};
const tie=()=>{if(tied)return;tied=1;wrap(Game,'move',(w,l,m)=>ride&&m==G.me&&RS.jp?0:w());wrap(Game,'chill',w=>ride?1:w());wrap(Game,'click',w=>{over=1;try{return w()}finally{over=0}});
 wrap(Foes,'swing',w=>{const r=w(),m=G.me,l=G.land,a=on(L())&&!ride&&near(l,m.x+cos(m.aim)*1.1,m.y-.3+sin(m.aim)*.9);if(a){voice(a);for(const b of X(l).a)if(b.k==a.k&&dist(a,b)<6){trust(b,a==b?-22:-6);flee(b,m,2)}}return r});
 wrap(Game,'draw',function(w){if(!ride||this.shot||this.demo)return w();const m=G.me,k=GL.scale,sw=m.sw,at=(v,n)=>(v/k-n/2)*.06/TS;m.sw=0;this.shot=[m.x+at(mouse.x,GL.w),m.y-.8-(m.hz||0)/TS+at(mouse.y,GL.h)];try{return w()}finally{this.shot=null;m.sw=sw}})};
// sitting astride, made from the sitting pose
{const pa=personArt,kept=new Map();const astride=(k,dir,pose)=>{const[,n,len,fl]=pose.match(/(\d+)_(\d+)(L|R)/),q=pa(k,dir,0,'',{free:1}),W=q.w,H=q.h,D=q.c.data;let a=H,e=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(D[(y*W+x)*4+3]>9){a=min(a,y);e=max(e,y)}
 const LG=round((e-a+1)*.37),hip=e-LG+1,L=min(LG,+len),W2=W+14,H2=hip+L+4,c=new ImageData(W2,H2),nn=new ImageData(W2,H2),near=(fl=='L')==(dir==0)?1:-1;
 for(let y=0;y<hip+L;y++)for(let x=0;x<W;x++){const u=y-hip,sd=x<W/2?-1:1,sh=u<0||u<6&&abs(x+.5-W/2)>6?0:round(+n*clamp((u+1.5)/4)),v=u<0?y:hip+(L<LG?(u<2?u:round(2+(u-2)*(LG-3)/(L-3))):u),i=(v*W+x)*4;if(v>e||D[i+3]<9)continue;const X=x+7+sd*sh,Y=y+(u<0?0:round(sd*near*1.6*clamp(u/4))),j=(Y*W2+X)*4;for(let b=0;b<4;b++){c.data[j+b]=D[i+b];nn.data[j+b]=q.n.data[i+b]}}
 for(let y=hip;y<H2-1;y++)for(let x=0;x<W2;x++){const j=(y*W2+x)*4,r=W2*4;if(c.data[j+3]<9&&c.data[j-r+3]>9&&c.data[j+r+3]>9)for(let b=0;b<4;b++){c.data[j+b]=c.data[j-r+b];nn.data[j+b]=nn.data[j-r+b]}}
 return{w:W2,h:H2,c,n:nn,foot:L-8+4}};personArt=function(k,dir,f,pose,o){if(!/^ride/.test(pose))return pa.apply(this,arguments);if(/_/.test(pose))return astride(k,dir,pose);const n=+pose.slice(4),key=JSON.stringify([k,dir,n]);let r=kept.get(key);if(r)return r;const q=pa(k,dir,0,'sit',{free:1}),W=q.w,H=q.h,cut=H-6,c=new ImageData(W,H),nn=new ImageData(W,H);
 for(let y=0;y<H;y++){const v=y<cut-5?y+5:max(y,cut),s=dir<2?round(n*clamp((v-H+11)/4)):0;for(let x=0;x<W;x++){const L=x<W/2,u=L?x+s:x-s,i=(v*W+u)*4,j=(y*W+x)*4;if(s&&L!=u<W/2||q.c.data[i+3]<9)continue;for(let e=0;e<4;e++){c.data[j+e]=q.c.data[i+e];nn.data[j+e]=q.n.data[i+e]}}}
 r={w:W,h:H,c,n:nn,foot:q.foot||0};if(kept.size>12)kept.clear();kept.set(key,r);return r}}
const rpose=(a,dir,fl)=>dir==2?'ride2':'ride'+max(2,round(FR[a.k][0]*DK(a.k)*sz(a)*(/goa|pig/.test(a.k)?.4:.55)))+'_'+max(6,round(K[a.k].seat*sz(a)-6))+(fl?'R':'L');wrap(Wild,'pose',w=>ride?rpose(ride,G.me.dir,!G.me.flip):w()||(G.muck&&digs()?'carry':''));
wrap(Wild,'pace',w=>ride?max(RS.balk>0?0:.12,RS.v/5.1)/(G.speed||1)*(1-.12*clamp(Season.depth?Season.depth(G.land,G.me.x,G.me.y):0)):w());
wrap(Wild,'block',(w,l,x,y)=>ride&&l==G.land&&(l.water[l.I(x,y)]||l.can[l.I(x,y)]&&!l.live[l.I(x,y)])?true:w()||false);
wrap(Juice,'sound',(w,n)=>ride&&n=='step'?0:w());
let fr=0,wt=0;const tick=(l,dt)=>{if(!tied)init();if(ride&&(l!=G.land||l.deep||Game.busy))return down(l,1);if(!on(l))return;const h=X(l),m=G.me;if(ride)carry(l,dt);if(ride)m.hz=K[ride.k].seat*sz(ride)-(W_POSE[RS.q]?W_POSE[RS.q].b:0)*B[ride.k][1]/36+hop()-9;
 fr++;h.a.forEach((a,i)=>{if(a!=ride)if(abs(a.x-m.x)<26&&abs(a.y-m.y)<18)live1(l,a,dt);else if((fr+i)%8==0)live1(l,a,min(.3,dt*8))});
 if(fr%3==0)for(const a of h.a)if(a!=ride&&!S(a).mv)for(const b of h.a){if(a==b)continue;const x=a.x-b.x,y=(a.y-b.y)*1.6,r=(K[a.k].rad*sz(a)+K[b.k].rad*sz(b))*.62,e=hypot(x,y);if(e<r){const f=(r-e)*.12/(e||1),nx=a.x+(x||.1)*f,ny=a.y+(y||.1)*f*.6;if(free(l,nx,ny)){a.x=nx;a.y=ny}}}
 if(l.rain&&(wt+=dt)>4){wt=0;h.d=h.d.filter(e=>G.day==e.d||rnd()>.03||(Soil.feed(l,e.x,e.y,1.9,RICH[e.k]*1.6),0))}};
const draw=(l,v)=>{if(!on(l)||Game.demo)return;const h=X(l),m=G.me,t=G.time,see=(e,p)=>e.x>v.x0-p&&e.x<v.x1+p&&e.y>v.y0-p&&e.y<v.y1+p;budget=2;
 for(const e of h.s)if(see(e,1))GL.sprite(scuffPic(e.v,lush(l,e.x,e.y)),e.x*TS,e.y*TS+3,{flat:1,sink:0,z:-1e6+e.y,flip:!!e.f,a:G.day-e.d?.4:.8});
 for(const e of h.d)if(see(e,1)){const n=G.day-e.d,x=e.x*TS,y=e.y*TS;GL.sprite(dungPic(e.k,n<1?0:n<4?1:2),x,y+2,{flat:1,sink:0,z:y-6,a:n>5?.7:1});if(n>0&&n<5&&v.night<.6&&!l.rain)for(let i=0;i<3;i++){const w=t*(.32+i*.13)+e.x*9+i*2.4,r=4+sin(w*2.3+i)*3;GL.sprite(Atlas.get('hdot',()=>mk(2,2,p=>p.rect(0,0,2,2,'#140e18',{flat:1}),1,{line:0})),x+cos(w)*r*1.3,y+sin(w)*r*.6,{s:.8,sink:0,flat:1,z:y-5})}}
 let tc=0;for(const a of h.a)if(see(a,5)){const s=S(a),me=a==ride,q=me?RS.balk>0?(t*4|0)&1?'paw':'balk':RS.q:poseOf(a),dir=me?m.dir:s.mv||/^(graze|idle)/.test(q)?s.dir:2,x=a.x*TS,Y=a.y*TS,u=me?hop():0,f=me?!m.flip:dir==2&&s.flip,go=me?RS.v>.3:s.mv,o={flip:f,z:me?Y+.5:Y,gy:Y,sink:u?0:1,sy:go?1:1+sin(t*1.7+a.id)*.008,glow:a.q=='glow'?.4+.6*v.night:0,mul:a.co};
  GL.sprite(art(a,q,dir,0,me),x,Y+(me?1:0)-u,o);if(me&&dir==0)GL.sprite(art(a,q,dir,1,1),x,Y+1-u,{...o,z:Y+1.5});if(a.q=='glow')GL.light(x,Y-K[a.k].ht*TS*sz(a),46,[.6,1,.78],.2+.5*v.night,0,14);if(go&&GL.touch&&tc++<7)GL.touch(x,Y-1,5+K[a.k].rad*4,.8,f?.6:-.6,0)}
 if(G.muck&&!ride)GL.sprite(dungPic(G.muck.k,G.day>G.muck.d?1:0),m.x*TS+(m.dir==2?m.flip?-8:8:0),m.y*TS-13,{sink:0,flat:1,z:m.y*TS+(m.dir==1?-1:3)})};
for(const[n,f]of Object.entries({init,morning,tick,draw}))wrap(Season,n,(w,...a)=>{const r=w();try{f(...a)}catch(e){console.warn('herd',e)}return r});wrap(Season,'thing',(w,o,l)=>thing(o,l)||w()||null);
const rig=(a,q,dir,fl,who)=>{const o={flip:fl},r=[[art(a,q,dir,0,1),0,1,o],[personArt(who,dir,0,rpose(a,dir,fl),{free:1}),0,1-(K[a.k].seat*sz(a)-(W_POSE[q]?W_POSE[q].b:0)*B[a.k][1]/36-9),{flip:!fl&&dir==2}]];if(dir==0)r.push([art(a,q,dir,1,1),0,1,o]);return r};
return{young,K,rig,bakeOf,do:doIt,act,make,come,land:X,up,down,state:S,get ride(){return ride},RS,willing,set}})();
