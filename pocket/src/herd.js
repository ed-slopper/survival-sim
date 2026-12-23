'use strict';
// ---------- the herd: goats, dogs, horses, donkeys, sheep, cows and pigs. They come by themselves when the land can feed them.
// Everything that lasts is plain data in land.ex.herd = {a animals, d dung, s scuffs, n who came when}. Who is ridden is in G.ride.
// Joins the game by wrapping Season's hooks (first in the list, so an animal is found before the plants behind it).
const Herd=(()=>{
// ---- 1 what they are. sz body, w walk, r run, str stride, seat height of the back, up trust needed to carry a grown person (0 never), eat what it likes best first, part how green the land must be, days until born, young, colours, patterns
const K={
 goat:{n:'Goat',w:1.25,r:5.6,str:1.25,seat:15,rad:.75,ht:.9,up:78,big:1.06,eat:'trim berry seed root fruit mush',part:.1,days:4,litter:2,grow:6,col:[5,6,1,2,3],pat:[0,1,2,3,6],W:46,H:36,dung:0,run:11},
 dog:{n:'Dog',w:1.9,r:7.2,str:1.15,seat:12,rad:.6,ht:.7,up:0,eat:'meat fish meal fruit root',part:.12,days:4,litter:3,grow:6,col:[4,1,6,5,3],pat:[0,6,2,1,5],W:42,H:32,dung:1,run:14},
 donkey:{n:'Donkey',w:1.3,r:5.8,str:1.7,seat:25,rad:1,ht:1.4,up:42,eat:'trim root seed fruit',part:.2,days:6,litter:1,grow:8,col:[2,6,7],pat:[5,0,1],W:72,H:56,dung:3,run:26},
 sheep:{n:'Sheep',w:1.1,r:4.8,str:1.2,seat:16,rad:.75,ht:.9,up:0,eat:'trim seed root berry',part:.22,days:4,litter:1,grow:6,col:[5,1,6],pat:[0,5,2],W:46,H:36,dung:0,run:9},
 horse:{n:'Horse',w:1.45,r:9.2,str:2.2,seat:33,rad:1.15,ht:1.7,up:34,eat:'fruit root trim seed',part:.25,days:6,litter:1,grow:9,col:[0,3,1,4,2,5],pat:[1,0,4,5,2],W:84,H:62,dung:3,run:24},
 cow:{n:'Cow',w:.95,r:5,str:1.9,seat:30,rad:1.25,ht:1.4,up:66,eat:'trim seed fruit root',part:.3,days:6,litter:1,grow:9,col:[1,3,6,5],pat:[2,2,3,0,1],W:82,H:56,dung:4,run:12},
 pig:{n:'Pig',w:1,r:4.6,str:1.15,seat:16,rad:.85,ht:.8,up:84,big:1.04,eat:'root mush fruit nut berry seed',part:.34,days:4,litter:3,grow:7,col:[8,1,6],pat:[0,2,3],W:54,H:32,dung:2,run:8}};
const COAT=[['#2a1420','#552824','#86482c','#b56f3c','#dba05e'],['#120e1a','#221b2c','#352c40','#51465a','#7d7082'],['#2a2836','#4c4a5c','#74747f','#a0a0a4','#d0cfc8'],['#3a1620','#74291f','#ab4a26','#d67c3c','#f4b468'],['#5a3420','#94602c','#c8923e','#e8bf68','#fbe6a4'],['#6f6270','#a89a9c','#d8cbbc','#f2e8d2','#fffaec'],['#33221f','#5c4030','#8a6644','#b39064','#dabd8c'],['#222a40','#3c4a66','#5f728c','#8fa3b2','#c6d4d4'],['#7a3c48','#b0666a','#dd9a90','#f2c0ac','#ffe2d0'],['#26352c','#425a40','#6b8456','#9aae72','#ccd6a0'],['#40203c','#6e3c5a','#9c6480','#c898a4','#ecccc8']];
const PALE=COAT[5],DARK=COAT[1],HOOF=['#1a121a','#2e2226','#4a3a38','#6e5a50','#98816e'],SKIN=COAT[8],HORN=['#4a3a34','#7a6450','#ac9470','#d8c49a','#f6ebca'];
// ---- 2 drawing. A pen that measures from the feet, so size and youth are one number. Animals look left
const pen=(p,cx,by,s)=>{const X=x=>cx+x*s,Y=y=>by+y*s,k={s,p,b:(x,y,a,b,m,o)=>p.ball(X(x),Y(y),a*s,b*s,m,o),l:(q,a,b,m,o)=>p.stroke(q.map(v=>[X(v[0]),Y(v[1])]),Math.max(.45,a*s),b?Math.max(.4,b*s):0,m,o),d:(x,y,m,t,o)=>p.px(X(x),Y(y),m,t,o),X,Y};return k};
const POSE={kick0:[[0,0],[.3,0],[-.5,.25],[0,0]],kick1:[[0,0],[.3,0],[2.1,.85],[0,0]],paw:[[-.6,.5],[.3,0],[0,0],[-.3,0]],kickb0:[[0,0],[.3,0],[0,0],[-.5,.25]],kickb1:[[0,0],[.3,0],[0,0],[2.1,.85]]};
const B={ // barrel, chest, rump [x,y,rx,ry]; leg [front x, hind x, top, w0, w1, hoof, step, lift]; neck [x,y,x,y,w0,w1]; head [length,w0,w1,angle]; low: the neck when it eats; up/lie: how far it drops lying down
 horse:{b:[1,-27,15,7.7],c:[-11,-26.8,7.4,8.6],r:[13,-27.2,8.2,8.2],leg:[-11.4,14.4,-21,3.5,1.45,3.2,7.4,8],neck:[-13,-29,-20,-41,6.4,3.7],head:[10.6,3.7,2.3,2.25],low:[-13,-26,-25,-11,5.8,3.4],drop:15},
 cow:{b:[1,-24,16.5,9.4],c:[-12,-23,8,9.6],r:[14.6,-24.6,8.4,8.8],leg:[-12.4,15.4,-17,3.7,1.7,3.4,6.4,5.6],neck:[-14,-27,-23,-31,6.8,4.8],head:[9.6,4.4,3.3,2.2],low:[-14,-24,-25,-10.6,6.4,4.4],drop:12},
 goat:{b:[0,-13.6,9,5.2],c:[-6.4,-13.6,4.8,5.6],r:[7.4,-14,4.8,5.2],leg:[-6.6,8,-10.6,2.1,1,2.1,4,4],neck:[-7.4,-15.6,-11,-22.6,3.4,2.4],head:[6.2,2.7,1.5,2.4],low:[-7.4,-14,-14,-6.4,3.2,2.2],drop:8},
 dog:{b:[0,-10.8,7.2,3.6],c:[-5,-10.8,4,4.5],r:[6,-11.2,3.8,3.9],leg:[-5.4,6.6,-8.6,1.8,1,1.9,3.8,3.8],neck:[-6.4,-12.6,-9,-16.6,3,2.4],head:[6,3,1.35,2.75],low:[-6.4,-11.6,-11.4,-5.4,2.8,2.2],drop:6.6},
 pig:{b:[0,-11.4,12.6,7],c:[-8,-11,6.6,6.8],r:[8.6,-11.6,6.6,6.8],leg:[-8,9.4,-7,2.8,1.5,2.4,3.6,3.2],neck:[-9,-12,-13.6,-12.6,5.8,4.6],head:[7,4.4,2.5,2.65],low:[-9,-10,-14,-7,5.6,4.4],drop:5}};
B.donkey={...B.horse,k:.76};B.sheep=B.goat;
const LEAFQ=()=>M.leaf;
// markings: recolour every coat pixel by where on the body it lies. u along (minus is the head), v up from the feet
const mark=(p,k,m,m2,pat,sd,drop)=>{if(!pat)return;for(let i=0;i<p.m.length;i++){if(p.m[i]!==m)continue;const u=(i%p.w-k.X(0))/k.s,v=((i/p.w|0)-k.Y(0))/k.s-drop,H=k.h;let q=0;
 if(pat===1)q=v>-H*.27;else if(pat===2)q=p.g[i]!==2&&vnoise(u/(H*.27)+sd*7.3+40,v/(H*.24)+sd*3.1+40)>.5;else if(pat===3)q=Math.abs(u-H*.03+Math.sin(v*.5)*.6)<H*.2;
 else if(pat===4){if(v<-H*.42&&vnoise(u/1.9+sd*5+50,v/1.9+60)>.6)p.t[i]+=.95;q=v>-H*.2}else if(pat===5)q=v>-H*.3||p.g[i]===2;else if(pat===6)q=v<-H*(.8-.12*vnoise(u/3+sd*9+20,3))&&p.g[i]!==2||u>H*.62;if(q)p.m[i]=m2}};
const eye=(k,x,y,shut)=>{if(shut)k.d(x,y,'#120c14',0,{z:80});else{k.d(x,y,'#120c14',0,{z:80});if(k.s>.6)k.d(x+1/k.s,y-1/k.s,'#fff4d8',0,{z:79})}};
// the odd things a young one can get from what its parents ate
const odd=(p,k,q,top,x0,x1)=>{if(!q)return;const n=Math.round((x1-x0)/3);if(q==='glow')for(let i=0;i<=n*2;i++){const x=x0+(x1-x0)*i/n/2;k.b(x,top(x)+1.2,1.1,.8,'#b8ffd8',{z:60,e:.95})}
 if(q==='moss')for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n;k.b(x,top(x)+1.6+(i*7%3)*.6,2.6,1.7,i%3?M.moss:M.leaf,{z:50+i%2,t:-.2});if(i%3===1)k.d(x,top(x)-.2,i%2?'#ffd4e0':'#ffe89a',0,{z:80})}
 if(q==='thorn')for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n;k.l([[x,top(x)+2],[x+1.4,top(x)-3.2]],1.2,0,HORN,{z:48,t:.3})}};
// one animal from the side. g = {k,c,c2,p,m,sd,q,x sex,ear}, q = pose, s = size, y = youth 0..1 (1 newborn)
const side=(p,g,q,s,y)=>{const kn=g.k,D=B[kn],sm=kn==='goat'||kn==='sheep',eq=kn==='horse'||kn==='donkey',k=pen(p,p.w/2+(eq?4:kn==='cow'?3:2)*s,p.h-2,s*(D.k||1)),lie=q==='lie'||q==='sleep',wool=kn==='sheep',m=COAT[g.c],m2=COAT[g.c2],mane=eq?(kn==='donkey'?DARK:[DARK,DARK,DARK,PALE,PALE,g.sd>.5?PALE:COAT[2],DARK,DARK,DARK,DARK,DARK][g.c]):DARK,run=q[0]==='r',P=W_POSE[q]||W_POSE.idle,LG=POSE[q]||P.L,st=P.s,sit=q==='sit',squat=q==='squat',dr=lie?D.drop:0,bb=P.b*(D.b[3]/8)+dr,F=D.leg,lw=1-.12*y,hd=1+.34*y,back=q==='balk'||q==='paw';
 k.h=-D.b[1]+D.b[3];const top=x=>D.b[1]-D.b[3]*(kn==='pig'?1:.96)+bb+Math.abs(x)*.03;
 // legs
 const leg=(x,d,fr,far)=>{const fx=x+d[0]*F[6],fy=-d[1]*F[7],ly=F[2]+bb-(fr?0:1),z=far?-7:9,t=far?-1.2:-.1,mx=(x+fx)/2,my=(ly+fy)/2,ml=F[3]>3?1:.62;const pts=fr?[[x,ly],[mx-(d[1]>.1?2:.4)*ml,my+.6],[fx,fy-1.5]]:[[x,ly],[mx-1.8*ml,my-1.6*ml],[mx+(fx-x)*.12+2.1*ml,my+(fy-my)*.36],[fx,fy-1.5]];const kn0=pts.length-2;k.l(pts.slice(0,kn0+1),F[3]*lw,F[4]*1.3,m,{z,t});k.l(pts.slice(kn0),F[4]*1.22,F[4],m,{z:z-.4,t});if(sm||eq||kn==='cow'||kn==='pig')k.l([[fx-.9,fy-.7],[fx+.7,fy-.7]],F[5]*.36+.3,F[5]*.36+.3,HOOF,{z:z+3,t:far?-.4:.3});else k.l([[fx-1.4,fy-.7],[fx+.4,fy-.7]],.8,.8,m,{z:z+3,t:far?-1:.2});if(kn==='horse'&&g.m===3)k.l([[fx,fy-2.6],[fx,fy-4.2]],F[4]+.2,F[4]+.2,PALE,{z:z+2,t:far?-.8:0})};
 if(lie){for(const[x,d]of[[F[0],-1],[F[1],-1]]){k.l([[x+2,F[2]+bb+D.b[3]*.6],[x-F[6]*.7,-3.4],[x-F[6]*.1,-1.4]],F[3]*lw,F[4]*1.1,m,{z:12});}}
 else if(sit||squat){leg(F[0],[0,0],1,0);leg(F[0],[.35,0],1,1);const hx=F[1]-1,hy=sit?-3.4:-5;for(const f of[1,0]){k.l([[hx+f,hy-1.6],[hx-3.6+f,hy+.4],[hx-1+f,-1.8],[hx-3.4+f,-.9]],F[3]*1.35,F[4],m,{z:f?-6:12,t:f?-1:0})}}
 else{leg(F[0]-st*F[6]*.1+1.5*s,LG[1],1,1);leg(F[1]+st*F[6]*.1-1.5*s,LG[3],0,1);leg(F[0]-st*F[6]*.1,LG[0],1,0);leg(F[1]+st*F[6]*.1,LG[2],0,0)}
 // trunk
 const tr=(b,z,o={})=>{let y0=b[1]+bb,x=b[0]+(o.x||0);if(sit||squat){const u=(b[0]-D.c[0])/(D.r[0]-D.c[0]);y0+=u*(sit?4.6:3);x-=u*(sit?2.6:1.6)}k.b(x,y0,b[2]+(o.a||0),b[3]*(o.h||1),o.m||m,{z,t:o.t||0})};
 if(kn!=='pig')k.b(D.b[0],D.b[1]+bb+D.b[3]*.46,D.b[2]*.78,D.b[3]*.62,m,{z:3,t:-.7});tr(D.b,4,{a:st});tr(D.c,7,{x:-st*.7});tr(D.r,7,{x:st*.7});
 if(kn==='horse')k.l([[-9,-33.4+bb],[2,-33+bb],[12,-33.6+bb]],1.8,1.8,m,{z:12,t:.2});if(kn==='cow'){k.l([[-15,-32.4+bb],[0,-33+bb],[16,-33+bb],[21.6,-31+bb]],1.7,1.4,m,{z:12,t:.5});k.l([[-17,-24+bb],[-14,-15.4+bb]],2.6,1.6,m,{z:8,t:-.4});if(g.x===0&&y<.3&&!lie){k.b(9.4,-14.6+bb,4,3,SKIN,{z:7,t:-.3});k.d(8,-11.6+bb,SKIN,1,{z:60});k.d(10.4,-11.6+bb,SKIN,1,{z:60})}}
 if(wool&&y<.8)for(let i=0;i<30;i++){const a=i*2.4,r=Math.sqrt((i+.5)/30),x=Math.cos(a)*r*10.6+.6,yy=-14.4+bb+Math.sin(a)*r*6.6;k.b(x,yy,2.7,2.3,m,{z:9+(1-r)*5+(i%3)*.5,t:-.1})}
 // tail
 const tx=D.r[0]+D.r[2]-1.4-(sit?2:0)+st*.6,ty=D.r[1]-D.r[3]*.45+bb+(sit?5:squat?3:0),tu=q==='dung'||squat;
 if(eq)k.l(tu?[[tx,ty],[tx+4,ty-3],[tx+7,ty+4],[tx+6,ty+13]]:run?[[tx,ty],[tx+5,ty-1.6],[tx+10,ty+2],[tx+12,ty+8]]:[[tx-.6,ty],[tx+2.4,ty+3],[tx+2.4,ty+10],[tx+1.4,Math.min(-1.5,ty+(kn==='donkey'?14:18))]],kn==='donkey'?1.1:1.9,kn==='donkey'?2:1,kn==='donkey'?m:mane,{z:9,t:.2});
 else if(kn==='cow'){k.l(tu?[[tx,ty],[tx+4,ty-2],[tx+5,ty+6]]:[[tx,ty],[tx+1.8,ty+3],[tx+1.6,ty+14]],1,.8,m,{z:9});k.b(tx+(tu?5:1.6),ty+(tu?8:16),1.7,2.6,mane,{z:12,t:.6})}
 else if(kn==='dog'){const w=g.sd*3;k.l(q==='graze'||lie?[[tx,ty+1],[tx+4,ty+3],[tx+6.4,ty+(lie?5:1)]]:[[tx,ty+1],[tx+2.8,ty-.6],[tx+4.6+w*.3,ty-3.4],[tx+4.4-w*.8,ty-5.4]],1.6,.8,m,{z:6})}
 else if(kn==='pig')k.l([[tx+.4,ty+2],[tx+2.6,ty],[tx+3.4,ty+2.4],[tx+1.8,ty+2.6],[tx+3.6,ty+.4]],.6,.45,m,{z:9,t:.4});
 else k.l(wool?[[tx+1,ty+1],[tx+2.4,ty+5]]:[[tx-.4,ty+1.4],[tx+2.2,ty-2.6]],1.6,.7,m,{z:9,t:.3});
 // neck and head
 const eat=q==='graze',slp=q==='sleep',N=eat?D.low:slp?[D.neck[0],D.neck[1],D.low[2]+2,-F[3]*1.4-3-bb,D.neck[4],D.neck[5]]:D.neck,nb=eat?0:bb,lx=run?-2.4*st*(eq?1:.4)-(eq?2:0):0,ly=run?(eq?3.4:1.4)-st:lie?1:0;
 const nx=N[2]+lx,ny=N[3]+nb+ly+(eat&&D.k?0:0);p.rig=2;if(!(kn==='pig'))k.l([[N[0],N[1]+(eat?0:bb)],[(N[0]+nx)/2+(eat?-1:kn==='horse'||sm?-1:0),(N[1]+(eat?0:bb)+ny)/2+(eat?-1:1)],[nx,ny]],N[4]*(1-.12*y),N[5]*hd,m,{z:11});else k.b(-12,ny+.6,6*hd,5.8*hd,m,{z:11});
 const h=pen(p,k.X(nx),k.Y(ny),k.s*hd),a=eat?(kn==='pig'?2.2:sm?2.05:kn==='dog'?2.2:1.95):slp?2.95:run&&eq?2.6:q==='look'?D.head[3]+.18:D.head[3],HL=D.head[0]*(1-.2*y),c=Math.cos(a),n=Math.sin(a),A=(u,v)=>[c*u-n*v,n*u+c*v],eb=back?1:0,EL=(m3,L_,w,ang,z,t)=>h.l([[...A(-.6,1.4)],[A(-.6,1.4)[0]+Math.cos(ang)*L_*.55,A(-.6,1.4)[1]+Math.sin(ang)*L_*.55],[A(-.6,1.4)[0]+Math.cos(ang+(eb?.3:0))*L_,A(-.6,1.4)[1]+Math.sin(ang)*L_]],w,.2,g.q==='leaf'?LEAFQ():m3,{z,t,leaf:g.q==='leaf'?1:0});
 const w0=D.head[1],w1=D.head[2],face=kn==='sheep'?(g.sd>.45?DARK:PALE):m;
 h.b(...A(.2,.1),w0*1.06,w0,face,{z:15});h.l([A(0,0),A(HL*.55,-.2),A(HL,-.1)],w0*.94,w1,face,{z:16});
 if(eq){h.b(...A(1.4,-1.6),w0*.9,w0*.86,face,{z:15.5});h.b(...A(HL,-.1),w1*1.12,w1*1.05,kn==='donkey'||g.c===2||g.c===7?(kn==='donkey'?PALE:DARK):g.c===5?SKIN:COAT[g.c],{z:18,t:kn==='donkey'?0:-.7});h.d(...A(HL+.6,.5),'#1a0f18',0,{z:80});if(kn==='donkey')h.b(...A(2.4,1),1.5,1.4,PALE,{z:19})}
 if(kn==='cow'){h.b(...A(HL+.2,-.2),w1*1.15,w1*1.06,g.c===1||g.sd>.6?['#3a2a34','#5c444c','#86686a','#b08e88','#d8b8a8']:SKIN,{z:20});h.d(...A(HL+1.4,.8),'#24121c',0,{z:80});if((g.x||g.sd>.3)&&y<.6)for(const f of[1,0])h.l([[f*2-1.6,-3.4],[f*2-5,-5.4],[f*2-6.6,-8],[f*2-5.4,g.x?-11.4:-9.8]],g.x?1.6:1.3,.35,HORN,{z:f?8:28,t:f?-1:.2})}
 if(sm){h.b(...A(HL+.1,0),w1,w1*.9,wool?face:PALE,{z:18,t:wool?-.3:-.4});h.d(...A(HL+.7,.3),'#24121c',0,{z:80});if(!wool&&y<.5){if(g.x||g.sd>.4)h.l([A(HL*.7,-1.6),[A(HL*.7,-1.6)[0]+.6,A(HL*.7,-1.6)[1]+4]],1,.2,PALE,{z:14});const L2=g.x?1:.62;for(const f of[1,0])h.l([[f*1.2,-2.6],[1.4+f,-7*L2],[5+f,-9.6*L2],[8.4*L2+f,-7.4*L2]],1.5,.4,HORN,{z:f?8:21,t:f?-1:0})}if(wool){if(g.x&&y<.5)h.l([[0,-2],[3.4,-3.6],[4.6,.4],[1.4,2.4],[-.8,.8]],1.5,.6,HORN,{z:24});for(const[x,v]of[[.6,-2.6],[2.4,-1.2],[-1,-2.4]])h.b(x,v,1.9,1.6,m,{z:22,t:.1})}}
 if(kn==='dog'){h.l([A(1.6,-.5),A(HL,-.6)],1.6,1.2,g.m||g.p===1?PALE:m,{z:17,t:0});h.b(...A(HL+.3,.5),.95,.9,DARK,{z:40});}
 if(kn==='pig'){h.b(...A(HL,0),1.5,2.5,SKIN,{z:22,t:.2});h.d(...A(HL+.8,.6),'#5a2430',0,{z:80});h.d(...A(HL+.8,-.9),'#5a2430',0,{z:80})}
 // white on the face: 1 blaze, 2 star
 if(g.m===1&&!wool&&kn!=='donkey')h.l([A(.4,w0*.8),A(HL*.9,w1*.75)],kn==='horse'?1:1.2,.9,PALE,{z:26,t:.4});if(g.m===2&&!wool)h.b(...A(1,w0*.72),1.3,1.1,PALE,{z:26});
 // ears: forward when content, flat when it will not
 const E=kn==='donkey'?[9.4,1.7]:eq?[4.8,1.5]:kn==='cow'?[5,1.8]:sm?[4.2,1.3]:kn==='pig'?[4.6,2.2]:g.sd>.5?[4.6,1.8]:[4,1.5],ea=eb?(-.12):eq?-1.75:kn==='cow'?.3:sm?.35:kn==='pig'?-2.6:g.sd>.5?1.35:-1.45;
 EL(m,E[0],E[1],ea-.25,9,-.9);EL(m,E[0],E[1],ea,24,kn==='cow'?.8:.1);p.rig=0;
 eye(h,...(eq?A(1.9,1.1):sm?A(1.2,.7):kn==='cow'?A(1.8,1.3):kn==='pig'?A(1.4,1.3):A(1.3,.8)),slp);
 // mane
 if(kn==='horse'||kn==='donkey'){const lo=eat||slp,n0=lo?[N[0]+2,N[1]+(eat?0:bb)-6.4]:[N[0]+4.4,N[1]+bb-4.6],n1=lo?[nx-1.2,ny-3.2*hd]:[nx+3.2,ny-3.4*hd];const cnt=kn==='donkey'?7:9;for(let i=0;i<=cnt;i++){const u=i/cnt,x=lerp(n1[0],n0[0],u),yy=lerp(n1[1],n0[1],u);k.l(kn==='donkey'||y>.4?[[x-.4,yy+1.4],[x+1,yy-1.6]]:lo?[[x-.6,yy],[x+1.4,yy+2.4],[x+2.4,yy+5.4]]:[[x,yy-.4],[x+(run?3.4:.6),yy+(run?.6:3)],[x+(run?6:-.2),yy+(run?1.6:7)]],kn==='donkey'?1.2:1.7,.5,mane,{z:20+i%2,t:.2+(i%2)*.5})}if(kn==='horse'&&y<.5)h.l([A(-1.4,2.6),A(1,2.9),A(3.4,1.9)],1.3,.4,mane,{z:27,t:.4})}
 mark(p,k,m,m2,g.p,g.sd,dr);
 odd(p,k,lie?'':g.q,x=>x<-D.b[2]*.6?top(x)+0:top(x),D.c[0],D.r[0]+2)};
// from the front (dir 0) or behind (dir 1). part 1: only what is nearer than somebody on its back
const FR={horse:{w:8,h:36,leg:20,d:8,nw:4,ny:-39,hl:12,hw:3.7,mz:2.7,lw:2.7},cow:{w:10,h:33,leg:15,d:9.4,nw:4.6,ny:-30,hl:9.6,hw:4.1,mz:3.1,lw:3},goat:{w:5.4,h:19,leg:10,d:5.4,nw:2.7,ny:-22,hl:6.4,hw:2.9,mz:1.8,lw:1.5},dog:{w:4.2,h:14.6,leg:8,d:4.4,nw:2.6,ny:-16.6,hl:4,hw:3.5,mz:1.7,lw:1.45},pig:{w:7.4,h:18,leg:6,d:7,nw:5,ny:-13,hl:4,hw:5.4,mz:2.7,lw:2.2}};FR.donkey={...FR.horse,k:.76};FR.sheep={...FR.goat,w:7,d:6.4};
const facing=(p,g,q,s,y,dir,part)=>{const kn=g.k,D=FR[kn],eq=kn==='horse'||kn==='donkey',sm=kn==='goat'||kn==='sheep',wool=kn==='sheep',k=pen(p,p.w/2,p.h-2,s*(D.k||1)),m=COAT[g.c],m2=COAT[g.c2],lie=q==='lie'||q==='sleep'||q==='sit',f=/\d$/.test(q)?+q[q.length-1]:-1,wk=f>=0&&q[0]!=='k',run=q[0]==='r',dr=lie?D.leg*.72:0,bob=wk&&f&1?-1:0,hd=1+.3*y,mane=eq&&kn!=='donkey'&&(g.c===3||g.c===4)?PALE:DARK,eat=q==='graze'||q==='sleep',eb=q==='balk'||q==='paw';k.h=D.h;
 const H=D.h-dr-bob,leg=(x,up,z,t)=>{if(lie)return;k.l([[x,-D.leg-2-bob],[x*.98,-D.leg*.52-up*.6]],D.lw*(1-.1*y)*.92,D.lw*.68,m,{z,t});k.l([[x*.98,-D.leg*.52-up*.6],[x*.96,-1.6-up]],D.lw*.66,D.lw*.52,m,{z:z-.3,t});if(kn!=='dog')k.l([[x-.7,-.8-up],[x+.7,-.8-up]],D.lw*.6,D.lw*.6,HOOF,{z:z+3,t:t+.4})},up=[0,0,0,0];if(wk){const v=run?5:3;up[f&1?(f===1?0:1):0]=f&1?v*D.leg/16:0;up[f&1?(f===1?3:2):2]=f&1?v*D.leg/16:0}if(q==='paw')up[0]=3*D.leg/16;if(q[0]==='k')up[q[4]==='b'?3:2]=4*D.leg/16;
 const W=D.w,chest=(z)=>{k.b(0,-H+D.d*1.02,W*.88,D.d,m,{z,t:-.45});if(wool)for(let i=0;i<14;i++){const a=i*2.4,r=Math.sqrt((i+.5)/14);k.b(Math.cos(a)*r*6,-H+D.d*.9+Math.sin(a)*r*5.6,2.5,2.2,m,{z:z+6+(1-r)*3})}},rump=(z)=>{k.b(0,-H+D.d*.86,W,D.d*1.06,m,{z});if(!wool&&kn!=='pig')k.l([[0,-H+.6],[0,-H+D.d*1.2]],.5,.4,m,{z:z+D.d+1,t:-.8});if(wool)for(let i=0;i<16;i++){const a=i*2.4,r=Math.sqrt((i+.5)/16);k.b(Math.cos(a)*r*6.6,-H+D.d*.8+Math.sin(a)*r*6.2,2.6,2.3,m,{z:z+6+(1-r)*3})}};
 const headAt=(z,bk)=>{p.rig=2;const ny=eat&&!bk?-D.hl-2.4+(q==='sleep'?-1:0):bk&&eat?-H-1:D.ny+dr-bob+(run?1.4:0);if(!(eat&&!bk))k.l([[0,-H+D.d*.7],[0,ny+1]],D.nw*1.25,D.nw,m,{z:z+2});else k.l([[0,-H+D.d*.8],[0,ny]],D.nw*1.2,D.nw,m,{z:z+4});const h=pen(p,k.X(0),k.Y(ny),k.s*hd),hw=D.hw,face=wool?(g.sd>.45?DARK:PALE):m;
  // ears and horns
  for(const e of[-1,1]){const Em=g.q==='leaf'?LEAFQ():m,L=kn==='donkey'?9.6:eq?4.6:kn==='cow'?6:sm?4.4:kn==='pig'?4.4:g.sd>.5?4.4:4.2,ang=eb?.1:eq?-1.35:kn==='cow'?.12:sm?.3:kn==='pig'?-.5:g.sd>.5?.95:-1.15,x0=e*hw*.62,y0=-hw*.55;h.l([[x0,y0],[x0+e*Math.cos(ang)*L*.55,y0+Math.sin(ang)*L*.55],[x0+e*Math.cos(ang+.12)*L,y0+Math.sin(ang)*L]],kn==='donkey'?1.8:kn==='cow'||kn==='pig'?1.9:1.45,.2,Em,{z:z+(eq?9:13),t:e>0?-.4:.1,leaf:g.q==='leaf'?1:0});
   if(kn==='cow'&&(g.x||g.sd>.3))h.l([[e*hw*.5,-hw*.8],[e*(hw+2),-hw-1.6],[e*(hw+(g.x?3:1.6)),-hw-(g.x?6.4:4.4)]],1.3,.3,HORN,{z:z+12});if(kn==='goat'&&y<.5)h.l([[e*1,-2],[e*2,-5.6],[e*(g.x?4.6:3),g.x?-8.6:-6.4]],1.4,.3,HORN,{z:z+12});if(wool&&g.x&&y<.5)h.l([[e*2,-2],[e*5,-3],[e*5.6,1],[e*3.6,2]],1.5,.5,HORN,{z:z+14})}
  h.b(0,0,hw,hw*.96,face,{z:z+8});if(bk){if(eq)h.l([[0,-hw*.9],[0,D.hl*.8]],1.8,1.6,mane,{z:z+13,t:.3})}else{h.l([[0,0],[0,D.hl*.6],[0,D.hl]],hw*.92,D.mz,face,{z:z+10});if(eq)h.b(0,D.hl,D.mz*1.08,D.mz,kn==='donkey'?PALE:DARK,{z:z+13,t:kn==='donkey'?0:.4});else if(kn==='cow')h.b(0,D.hl,D.mz*1.1,D.mz*.9,SKIN,{z:z+13});else if(kn==='pig')h.b(0,D.hl*.9,D.mz,D.mz*.8,SKIN,{z:z+16,t:.2});else if(kn==='goat')h.b(0,D.hl,D.mz,D.mz,PALE,{z:z+12,t:-.2});else if(kn==='dog'){h.b(0,D.hl*.7,D.mz*1.1,D.mz*1.1,g.m||g.p===1?PALE:m,{z:z+13});h.b(0,D.hl*.55,1.05,.8,DARK,{z:z+22})}
   if(kn!=='dog')for(const e of[-1,1])h.d(e*D.mz*.42-.2,D.hl+(kn==='pig'?-.4:.4),'#2a1420',0,{z:80});for(const e of[-1,1]){const ex=e*hw*(eq?.78:.62),ey=eq?2:.6;if(q==='sleep')h.d(ex,ey,'#120c14',0,{z:80});else{h.d(ex,ey,'#120c14',0,{z:80});if(k.s>.6&&!sm)h.d(ex,ey-1/h.s,'#fff0d0',0,{z:79})}}
   if(g.m===1&&!wool&&kn!=='donkey')h.l([[0,-hw*.3],[0,D.hl*.72]],1.1,.8,PALE,{z:z+15,t:.4});if(g.m===2&&!wool)h.b(0,-.4,1.4,1.2,PALE,{z:z+16});if(kn==='goat'&&g.x&&y<.5)h.l([[0,D.hl+1],[0,D.hl+5]],1.1,.2,PALE,{z:z+9});if(kn==='horse'&&y<.5)h.l([[.4,-hw],[-.4,-.6],[.6,1.8]],1.5,.4,mane,{z:z+17,t:.5});if(wool)for(const x of[-1.6,0,1.6])h.b(x,-2.4,1.8,1.5,m,{z:z+16})}
  p.rig=0};
 const legs=(hind,z,t)=>{const j=hind?2:0;for(const e of[0,1])leg((e?1:-1)*W*(hind?.52:.46),up[j+e],z,t)};
 if(dir===0){if(!part){legs(1,-9,-1.3);k.b(0,-H-1.6,W*.9,D.d*.8,m,{z:-4,t:-.5});if(!wool)k.b(0,-H+D.d*.7,W,D.d*.9,m,{z:-3,t:-.3})}chest(3);legs(0,10,0);headAt(12,0)}
 else{if(!part){legs(0,-9,-1.3);headAt(-14,1);k.b(0,-H-1.2,W*.86,D.d*.8,m,{z:-1,t:-.2})}rump(3);legs(1,2,0);const ty=-H+D.d*.3,tu=q==='dung'||q==='squat';if(eq)k.l([[0,ty-1],[tu?4:.6,ty+5],[tu?5:0,ty+D.d*2.1]],kn==='donkey'?1:2,1.3,kn==='donkey'?m:mane,{z:22,t:.3});else if(kn==='cow'){k.l([[0,ty-1],[tu?4:0,ty+5],[tu?4.6:0,ty+13]],1,.9,m,{z:22,t:.3});k.b(tu?4.6:0,ty+15,1.8,2.6,DARK,{z:23,t:.6});if(g.x===0&&y<.3)k.b(0,-D.leg+.6,3.6,2.8,SKIN,{z:1,t:-.4})}else if(kn==='dog')k.l([[0,ty+1],[1.4,ty-3],[-.6,ty-6]],1.5,.8,m,{z:22,t:.3});else if(kn==='pig')k.l([[0,ty],[1.6,ty+1.6],[-.4,ty+2.6],[.8,ty+.6]],.6,.5,m,{z:22,t:.6});else k.l([[0,ty],[.4,ty+(wool?5:-3)]],1.7,1,m,{z:22,t:.4})}
 mark(p,k,m,m2,g.p===3?0:g.p,g.sd,dr);if(!lie)odd(p,k,g.q,()=>-H-(dir?1:3),-W*.6,W*.6)};
// size in steps, so few drawings are needed
const youth=a=>clamp(1-(G.day+G.hour/24-a.b)/K[a.k].grow),stage=a=>Math.ceil(youth(a)*3),sizeOf=(a,yn=stage(a))=>(a.z||1)*[1,.86,.7,.54][yn];
const bakeOf=(g,q,z,yn,dir=2,part=0)=>{const k=K[g.k],s=z*[1,.86,.7,.54][yn],W=Math.ceil(k.W*(dir<2?.62:1)*Math.max(.62,s)*1.04),H=Math.ceil(k.H*Math.max(.62,s)*1.06);return mk(W,H,p=>dir<2?facing(p,g,q,s,yn/3,dir,part):side(p,g,q,s,yn/3),3)};
let budget=0;const art=(a,q,dir,part)=>{const yn=stage(a),n='b_H'+a.k+a.c+'.'+a.c2+a.p+a.m+a.sd+(a.q||'')+a.x+(a.z||1)+yn+q+dir+(part?'f':'');if(Atlas.all[n])return S(a).last=Atlas.all[n];const l=S(a);if(!part&&budget--<=0&&l.last&&Atlas.all[l.last.name]===l.last&&l.ld===dir)return l.last;l.ld=dir;const s=Atlas.get(n,()=>bakeOf(a,q,a.z||1,yn,dir,part));if(!part)l.last=s;return s};
// ---- 3 state. S(a) holds what need not last
const live=new Map(),S=a=>{let s=live.get(a.id);if(!s)live.set(a.id,s={st:'idle',t:0,wait:rnd()*4,tx:a.x,ty:a.y,ph:0,flip:rnd()<.5,dir:2,mv:0,q:'idle',dg:60+rnd()*200});return s};
const X=l=>{const e=l.ex=l.ex||{};return e.herd=e.herd||{a:[],d:[],s:[],n:{},last:0,id:1}},on=l=>!!l&&!l.deep&&!l.kind&&l===G.land;
const grownUp=a=>youth(a)<=0,big=l=>Math.min(24,5+Math.round((l.part||0)*30)),free=(l,x,y)=>{if(!l.in(x,y))return false;const i=l.I(x,y);return!l.solid[i]&&!l.water[i]&&!l.can[i]};
const spot=(l,x,y,r,f)=>{let b=null,bs=-9;for(let k=0;k<14;k++){const X_=x+(rnd()-.5)*r*2,Y_=y+(rnd()-.5)*r*1.5;if(!free(l,X_,Y_)||!free(l,X_+.8,Y_)||!free(l,X_-.8,Y_))continue;const i=l.I(X_,Y_);if(l.plots.has(i))continue;const v=(f?f(i,X_,Y_):l.green[i])+rnd()*.35;if(v>bs){bs=v;b=[X_,Y_]}}return b};
const make=(l,k,x,y,o={})=>{const q=K[k],h=X(l),c=R.pick(q.col),a={id:l.n*1000+h.id++,k,b:G.day-q.grow-R.int(20),c,c2:0,p:R.pick(q.pat),m:R.int(4),sd:R.int(10)/10,z:R.pick([.94,1,1,1.06]),x,y,tm:+(.15+rnd()*.7).toFixed(2),tr:k==='dog'?22:k==='horse'||k==='donkey'?12:6,fd:0,f1:0,fn:0,...o};a.sex=o.sex===undefined?R.int(2):o.sex;a.c2=o.c2===undefined?(c===5||c===4?R.pick([6,1,3]):5):o.c2;h.a.push(a);return a};
// drawing asks for g.x as the sex: the place is x, so hand over a small copy
const look=a=>{const s=S(a);return s.g||(s.g={id:a.id,k:a.k,b:a.b,c:a.c,c2:a.c2,p:a.p,m:a.m,sd:a.sd,q:a.q||'',x:a.sex,z:a.z})};
const near=(l,x,y,r,f)=>{let b=null,bd=r;for(const a of X(l).a){const s=sizeOf(a),k=K[a.k],d=Math.hypot((x-a.x)/Math.max(.6,k.rad*s),(y-(a.y-k.ht*.45*s))/Math.max(.5,k.ht*.6*s));if(d<bd&&(!f||f(a))){bd=d;b=a}}return b};
const trust=(a,n)=>{a.tr=clamp(a.tr+n*(n>0?1.25-a.tm*.6:.6+a.tm*.8),0,100)};
// ---- voices, made by the game's own synthesizer. Quiet, and quieter far away
const voice=(a,k=1)=>{if(!Juice.ac||!Juice.tone||!G.me)return;const d=Math.hypot(a.x-G.me.x,a.y-G.me.y);if(d>13)return;const v=k*.8/(1+d*d/24),y=1+stage(a)*.28,T=(f,o)=>Juice.tone(f*y*(.96+(a.sd||0)*.09),{...o,v:o.v*v}),N=o=>Juice.noise({...o,v:o.v*v});({
 cow:()=>{T(105,{t:'sawtooth',v:.035,d:1.1,from:.75,to:.7,sl:.3,a:.12});T(210,{t:'triangle',v:.05,d:1,from:.75,to:.7,sl:.3,a:.12})},
 goat:()=>{for(let i=0;i<6;i++)T(370-i*9,{t:'sawtooth',v:.028,d:.08,at:i*.075,to:.9})},sheep:()=>{for(let i=0;i<6;i++)T(290-i*6,{t:'sawtooth',v:.032,d:.09,at:i*.085,to:.92})},
 dog:()=>{for(let i=0;i<2;i++){T(300,{t:'sawtooth',v:.05,d:.1,at:i*.2,from:1.3,to:.55});N({f:900,d:.07,v:.08,at:i*.2})}},
 horse:()=>{for(let i=0;i<9;i++)T(880-i*42,{t:'triangle',v:.045,d:.1,at:i*.075,from:1.08,to:.94})},donkey:()=>{for(let i=0;i<3;i++){T(520,{t:'sawtooth',v:.022,d:.22,at:i*.55,to:.9});T(210,{t:'sawtooth',v:.04,d:.26,at:i*.55+.24,to:.8})}},
 pig:()=>{for(let i=0;i<2;i++){N({f:380,d:.12,v:.16,at:i*.17,ty:'lowpass'});T(95,{t:'sawtooth',v:.04,d:.12,at:i*.17,to:.8})}}})[a.k]()};
const snort=a=>{if(Juice.ac&&Juice.noise)Juice.noise({f:700,to:300,d:.22,v:.1,ty:'lowpass'})};
// ---- 4 what goes in
const oddOf=sp=>{if(!sp)return'';const l=sp.look||{},g=(sp.genes||[]).map(q=>q.g);return l.glow||l.ember||g.some(q=>/glow|moon|ember/.test(q))?'glow':g.includes('thorn')||l.thorn?'thorn':/moss/.test(l.form||'')||g.some(q=>/rot|woolly|water/.test(q))?'moss':g.length?'leaf':''};
const ate=(a,id,n=1)=>{const sp=id&&SP(id);if(!sp)return;a.at=id;const o=oddOf(sp);if(o){a.e=a.e||{};a.e[o]=Math.min(9,(a.e[o]||0)+n)}};
const hungry=a=>a.fd!==G.day||a.f1<2;
// what you have that it likes. A thing chosen in your hand comes first, then the bag
const offer=(a,take)=>{const L_=K[a.k].eat.split(' '),pts=n=>14-n*2.4,own=[];if(G.inv.trims&&G.inv.trims.length&&L_.includes('trim'))own.push([L_.indexOf('trim')-(G.tool==='trim'?9:0),'trim']);const s=G.tool==='seed'&&curSeed&&curSeed();if(s&&G.inv.seeds[s]>1&&L_.includes('seed'))own.push([L_.indexOf('seed')-3,'seed']);
 for(const id in G.pantry||{})if(G.pantry[id]>0){const n=L_.indexOf(id==='nut'?'nut':Wild.KIND(id));if(n>=0)own.push([n,id])}if(!own.length)return 0;own.sort((p,q)=>p[0]-q[0]);const w=own[0][1];if(!take)return w;let sp=0;if(w==='trim')sp=G.inv.trims.pop();else if(w==='seed'){sp=s;if(--G.inv.seeds[s]<=0)delete G.inv.seeds[s]}else if(!Wild.spend(w,1))return 0;UI.sig='';if(sp)ate(a,sp,2);return pts(Math.max(0,L_.indexOf(w==='trim'||w==='seed'||w==='nut'?w:Wild.KIND(w))))};
const small=()=>{const k=typeof Family!=='undefined'&&Family.mine&&Family.mine();return!!k&&/child|kid/.test(k.age||'')};
// trust it asks for before it carries you, or 0 for never
const asks=a=>{if(!grownUp(a)||a.tm>.86)return 0;const k=K[a.k],kid=small();if(kid&&/goat|dog|sheep/.test(a.k))return 45;return k.up&&a.z>=(k.big||0)?k.up+(a.tm-.45)*20:0};
const willing=a=>{const n=asks(a);return n>0&&a.tr>=n};
// ---- 5 dung, and what it does. d: [x,y,kind of heap, day, seed]
const lay=(l,x,y,k,sp)=>{const h=X(l),i=l.I(x,y);if(!free(l,x,y)||l.busy[i]||l.plots.has(i))return null;const e={x:+x.toFixed(2),y:+y.toFixed(2),k,d:G.day,s:sp||0,t:G.time};h.d.push(e);if(h.d.length>48)h.d.shift();if(l.live[i]&&l.age[i]<6&&i!==l.homeI&&k>0){l.age[i]=0;l.dirtyCount=1}Soil.feed(l,x,y,1,.015);return e};
const RIPE=[0,.35,.8,1,1,.7,.35],DUNGK=[.022,.018,.03,.034,.045];
const rot=l=>{const h=X(l);for(const e of h.d){const n=G.day-e.d;if(n<1)continue;Soil.feed(l,e.x,e.y,e.k>2?1.35:1.05,DUNGK[e.k]*(RIPE[n]||0));if(n===3||n===4){const i=l.I(e.x,e.y),s=e.s&&SP(e.s);if(s&&!l.live[i]&&!l.busy[i]&&!l.plots.has(i)&&rnd()<.7&&l.canGrow(i,s)&&l.miss(i,s)<.5){l.live[i]=e.s;l.age[i]=0;l.root[i]=140;l.dirtyCount=1;e.s=0}}}h.d=h.d.filter(e=>G.day-e.d<7);h.s=h.s.filter(e=>G.day-e.d<2)};
const dungPic=(k,o)=>Atlas.get('hdung'+k+o,()=>mk(13,9,p=>{const m=[['#1a0f12','#33201c','#4d3324','#694a30','#8a6640'],['#2a1c18','#46321f','#64492c','#84643e','#a88656'],['#4a3c2c','#6c5a3e','#8e7a54','#ae9a6e','#cabb90']][o],b=(x,y,a,c,z=0,t=0)=>p.ball(x,y,a,c,m,{z,t});
 if(k===0)for(const[x,y]of[[3.5,6],[5.6,6.8],[5,4.6],[7.4,5.6],[8.8,6.8],[9.6,5]])b(x,y,.95,.85);else if(k===1){p.stroke([[3.5,6.4],[6,5.4],[8.6,6.2]],1.2,1,m,{});b(6.4,4.8,1.4,1,3)}else if(k===2){b(6.5,6,3,1.6);b(5.4,4.8,1.6,1.2,3);b(7.6,4.9,1.4,1.1,3)}
 else if(k===3)for(const[x,y,z]of[[3.4,6.6,0],[6,7,1],[8.8,6.6,0],[4.8,5,3],[7.6,5,3],[6.2,3.4,5]])b(x,y,1.75,1.45,z);else{b(6.5,5.6,5.6,2.5,0,-.2);b(6.3,5.1,3.9,1.6,2,.1);b(6.2,4.7,2,.8,4,.2)}if(o===1&&k>1)p.stroke([[7,4],[7.8,2.2]],.35,.3,M.moss,{z:12})}));
const scuffPic=(v,g)=>Atlas.get('hscuf'+v+(g?'g':''),()=>mk(12,8,p=>{const d=g?'#2c4426':'#3e2530',e=g?'#8a6a48':'#d8ae80';for(let i=0;i<3+v%2;i++){const y=2+i*1.6+(v*i%2)*.4;p.stroke([[2+i%2,y],[9-(v+i)%3,y+.6]],.5,.35,d,{flat:1,z:2});p.px(9.6-(v+i)%3,y+.6,e,0)}},v+2,{line:0}));
// earth thrown out behind
const dirt=(l,a,n,far)=>{const s=S(a),k=s.flip?-1:1,x=a.x+k*K[a.k].rad*.55*sizeOf(a),i=l.in(x,a.y)?l.I(x,a.y):0,g=l.green[i]>.35;for(let j=0;j<n;j++)Juice.bit({x:x+(rnd()-.5)*.2,y:a.y+(rnd()-.5)*.12,z:.06,vx:k*(1.4+rnd()*far),vy:(rnd()-.5)*.9,vz:1.2+rnd()*2.6,g:9,c:g&&rnd()<.45?l.L.grass[1+R.int(3)]:l.L.dirt[1+R.int(3)],w:rnd()<.5?2:1,l:.55+rnd()*.5})};
const scuff=(l,a)=>{const h=X(l),s=S(a),x=a.x+(s.flip?-1:1)*K[a.k].rad*.6;h.s.push({x:+(x+(rnd()-.5)*.3).toFixed(2),y:+(a.y+(rnd()-.5)*.16).toFixed(2),f:s.flip?1:0,v:R.int(4),d:G.day});if(h.s.length>40)h.s.shift()};
// ---- 6 living. One small set of moods, each a few lines
const set=(a,st,wait=0)=>{const s=S(a);s.st=st;s.t=0;s.wait=wait;s.n=0;s.mv=0;return s};
const go=(l,a,x,y,sp,dt)=>{const s=S(a),dx=x-a.x,dy=y-a.y,d=Math.hypot(dx,dy);if(d<.18)return true;const A=Math.atan2(dy,dx);for(const o of[0,.6,-.6,1.2,-1.2,2,-2]){const q=A+o*(s.side||1),c=Math.cos(q),n=Math.sin(q);if(!free(l,a.x+c*.7,a.y+n*.45)||blocked(l,a.x+c*.6,a.y+n*.4))continue;const e=Math.min(d,sp*dt);a.x+=c*e;a.y+=n*e*.86;if(o)s.side=Math.sign(o)*(s.side||1);s.dir=Math.abs(c)>.5?2:n>0?0:1;if(Math.abs(c)>.2)s.flip=c>0;s.mv=1;s.sp=sp;s.ph+=e/(K[a.k].str*sizeOf(a)*.52);return false}s.side=-(s.side||1);return true};
const flee=(a,x,y,n=1.2)=>{const s=set(a,'flee',n);s.a=Math.atan2(a.y-y,a.x-x)+(rnd()-.5)*.6};
const wake=a=>S(a).st==='rest'&&set(a,'idle',1);
const tickOne=(l,a,dt)=>{const s=S(a),k=K[a.k],m=G.me,h=G.hour,dark=h>21||h<5.2,dx=m.x-a.x,dy=m.y-a.y,d=Math.hypot(dx,dy),v=ride?9:Math.hypot(m.vx||0,m.vy||0),yn=stage(a);s.t+=dt;s.mv=0;if(!free(l,a.x,a.y)){const p=spot(l,a.x,a.y,2+s.t);if(p){a.x=p[0];a.y=p[1]}}
 const bait=d<7&&!ride&&(G.tool==='seed'||G.tool==='trim'||G.tool==='hand')&&hungry(a)&&offer(a);
 // somebody coming fast is a worry until it knows you; somebody quiet is company
 if(d<4.5&&!dark){if(v<1.2)trust(a,a.tr<32?dt*.22:0);else if(v>3.4&&d<1.7&&!bait&&a.tr<18+a.tm*30&&s.st!=='flee'&&s.st!=='dung'){if(!(s.sc>G.time)){trust(a,-1.2);s.sc=G.time+8}flee(a,m.x,m.y,.7+a.tm*.8);const mum=yn&&X(l).a.find(b=>b.id===a.mu);if(mum&&Math.hypot(mum.x-a.x,mum.y-a.y)<5){trust(mum,-2);mum.gd=G.time}}}
 if(s.st==='flee'){s.wait-=dt;go(l,a,a.x+Math.cos(s.a)*3,a.y+Math.sin(s.a)*3,k.r*(yn?.8:.72),dt);if(s.wait<0)set(a,'idle',1);return}
 if(s.st==='dung'){if(s.t>1.1&&!s.n){s.n=1;const x=a.x+(s.flip?-1:1)*k.rad*(s.dir===2?.75:.1)*sizeOf(a),y=a.y+(s.dir===1?.35:s.dir===0?-.2:.06),e=lay(l,x,y,k.dung,a.at);if(e&&a.at)a.at=0}if(s.t>2){set(a,'kick');s.k=a.k==='dog'?2+R.int(3):1+R.int(2);s.dir=2}return}
 if(s.st==='kick'){const T=a.k==='dog'?.3:.55,n=s.t/T|0;s.q2='kick'+(n%2?'b':'')+(s.t%T<T*.4?0:1);if(s.n!==n+1&&s.t%T>=T*.4){s.n=n+1;dirt(l,a,a.k==='dog'?11:5,a.k==='dog'?3.6:1.4);scuff(l,a);if(d<9)Juice.sound('step',l.live[l.I(a.x,a.y)]?1:0,a.x,a.y)}if(s.t>T*s.k){set(a,'idle',1+rnd()*2)}return}
 if((s.dg-=dt)<0&&s.st!=='rest'){s.dg=170+rnd()*190;set(a,'dung');return}
 // a mother steps between you and her young one
 if(a.gd&&G.time-a.gd<3){s.flip=dx>0;s.dir=2;s.q2='balk';s.st='idle';s.wait=1;return}
 if(s.st==='side'){if(go(l,a,s.tx,s.ty,k.w*1.3,dt)||s.t>1.6){set(a,'idle',2);if(a.k==='dog')s.st='sit',s.wait=5}return}if(s.st==='sit'){s.wait-=dt;s.flip=dx>0;s.dir=2;if(s.wait<0||d>5)set(a,'idle',1);return}
 if(bait&&(a.tr>14||v<3.6)&&!dark){if(d>1.35)go(l,a,m.x+(a.x>m.x?1:-1)*1,m.y+.1,k.w*(a.tr>40?2.2:1.3),dt);else{s.flip=dx>0;s.dir=2;s.st='idle';s.wait=1}return}
 if(dark||a.nap>G.time){if(s.st!=='rest'){if(dark&&a.k==='dog'&&l.fire&&Math.hypot(l.fire[0]-a.x,l.fire[1]-a.y)>2.6&&s.t<14&&s.home!==G.day){go(l,a,l.fire[0]+1.8+a.sd,l.fire[1]+1,k.w,dt);return}s.home=G.day;if((s.wait-=dt)<0)set(a,'rest')}return}if(s.st==='rest'){set(a,'idle',rnd()*4)}
 if(s.st==='go'){const r=s.run||k.w;if(go(l,a,s.tx,s.ty,r*(yn?1.15:1),dt)||s.t>12){s.run=0;set(a,l.green[l.I(a.x,a.y)]>.2&&a.k!=='dog'?'graze':'idle',3+rnd()*6)}return}
 s.wait-=dt;if(s.st==='graze'&&rnd()<dt*.5){const i=l.I(a.x+(s.flip?.7:-.7)*k.rad,a.y);if(l.live[i]){if(d<14)Juice.wob(i,.5);if(rnd()<.3){ate(a,l.live[i],.2);if(l.age[i]>14&&i!==l.homeI&&!l.root[i])l.age[i]-=2}}}
 if(s.wait>0)return;
 // where next: the mother, the friend it stands with, you, the herd, water, shade, or simply better grass
 const H=X(l).a,mum=yn&&H.find(b=>b.id===a.mu),pal=a.pal&&G.day-(a.pd||0)<=1&&H.find(b=>b.id===a.pal),lead=H.find(b=>b.k===a.k&&!stage(b));let x=a.x,y=a.y,r=6;if(mum){x=mum.x;y=mum.y+.3;r=1.6}else if(pal){x=pal.x+(a.id<pal.id?1.3:-1.3);y=pal.y;r=.5}else if(a.k==='dog'&&a.tr>30&&d<30||a.tr>70&&d<12&&rnd()<.4){x=m.x;y=m.y;r=a.k==='dog'?3:4;if(d>6)s.run=k.r*.55}else if(rnd()<.12&&l.pond){x=l.pond[0];y=l.pond[1];r=9}else if(lead&&lead!==a){x=lead.x;y=lead.y;r=4.5}else if(rnd()<.35){x=lerp(a.x,l.home[0],.4);y=lerp(a.y,l.home[1],.4)}
 const hot=h>11.5&&h<15,p=spot(l,x,y,r,hot?(i=>l.green[i]*.6+(l.need[3][i]||0)):null);if(rnd()<.22&&!mum){if(rnd()<.3&&hot){a.nap=G.time+20+rnd()*20;set(a,'rest');return}set(a,'idle',2+rnd()*4);if(rnd()<.3)voice(a);return}if(p){const z=set(a,'go');z.tx=p[0];z.ty=p[1];if(yn&&rnd()<.35)z.run=k.r*.6}else s.wait=1};
const poseOf=(a,t)=>{const s=S(a);if(s.mv){const f=((s.ph|0)%4+4)%4;return(s.sp>K[a.k].w*2.1?'run':'walk')+f}if(s.st==='dung')return a.k==='dog'?'squat':'dung';if(s.st==='kick')return s.q2||'kick0';if(a.gd&&G.time-a.gd<3)return'balk';if(s.st==='rest')return a.nap>G.time?'lie':'sleep';if(s.st==='sit')return'sit';if(s.st==='graze')return s.t%7<5.4?'graze':'idle';return s.st==='idle'&&a.tr<25&&Math.hypot(G.me.x-a.x,G.me.y-a.y)<4?'look':'idle'};
// ---- 7 mornings: who comes, who is born
const mixOf=(a,b)=>{const ch=p=>rnd()<p,k=K[a.k],o={c:ch(.5)?a.c:b.c,c2:ch(.5)?a.c2:b.c2,p:ch(.5)?a.p:b.p,m:ch(.6)?(ch(.5)?a.m:b.m):R.int(4),sd:ch(.5)?a.sd:b.sd,z:clamp(+((a.z+b.z)/2+(rnd()-.5)*.09).toFixed(2),.86,1.16),tm:clamp(+((a.tm+b.tm)/2+(rnd()-.5)*.24).toFixed(2),.05,.95)};if(ch(.1))o.c=ch(.4)?R.pick([7,9,10]):R.int(9);if(ch(.12))o.p=R.pick(k.pat);if(ch(.3))o.sd=R.int(10)/10;if(o.c2===o.c)o.c2=o.c===5?6:5;o.z=Math.round(o.z*25)/25;
 const e={};for(const w of[a,b]){for(const n in w.e||{})e[n]=(e[n]||0)+w.e[n];if(w.q)e[w.q]=(e[w.q]||0)+7}const q=Object.keys(e).sort((x,y)=>e[y]-e[x])[0];o.q=q&&ch(Math.min(.7,e[q]*.055))?q:'';return o};
const edge=l=>{const W=l.W,H=l.H,m=G.me;for(let t=0;t<200;t++){const v=R.int(3),x=v===0?3.5:v===1?W-3.5:4+rnd()*(W-8),y=v===2?H-4.5:6+rnd()*(H-12);if(free(l,x,y)&&free(l,x+1,y)&&free(l,x-1,y)&&Math.hypot(x-m.x,y-m.y)>17)return[x,y]}return null};
const come=(l,k)=>{const p=edge(l);if(!p)return false;const n=k==='dog'?2:/horse|cow|donkey|pig/.test(k)?2:3;for(let i=0;i<n;i++){const a=make(l,k,p[0]+(rnd()-.5)*2,p[1]+(rnd()-.5)*1.4,{sex:i%2});if(k==='horse'&&!i)a.tm=Math.min(a.tm,.5);const to=spot(l,l.home[0]+(rnd()-.5)*14,l.home[1]+4+rnd()*6,5),s=set(a,'go');if(to){s.tx=to[0];s.ty=to[1];s.t=-60}}X(l).n[k]=G.day;return true};
const suits=(l,k)=>{const s=l.part||0;if(s<K[k].part)return false;const wet=l.pond||l.water.some(v=>v);if(k==='cow'||k==='horse')return!!wet;if(k==='pig'){let n=0;for(let i=0;i<l.N;i+=7)if(l.live[i]&&/tree|oak|birch|pine|fir|palm/.test((SP(l.live[i])||{look:{}}).look.form||''))n++;return n>1||s>.42}return k!=='dog'||G.day>3};
const morning=l=>{if(!on(l))return;const h=X(l);for(const e of h.a){S(e).g=null}rot(l);
 for(let n=0;n<Math.min(5,h.a.length);n++){const a=R.pick(h.a);lay(l,a.x+(rnd()-.5)*4,a.y+(rnd()-.5)*3,K[a.k].dung,a.at);if(a.at&&rnd()<.5)a.at=0}
 // young ones: two grown ones that both ate well within two days
 for(const f of[...h.a]){if(f.pg&&G.day>=f.pg&&f.pf){const k=K[f.k],n=Math.min(Math.max(1,big(l)+2-h.a.length),k.litter>1?1+R.int(k.litter):1);for(let i=0;i<n;i++){const p=spot(l,f.x,f.y,1.6)||[f.x+.8,f.y+.2],y=make(l,f.k,p[0],p[1],{...mixOf(f,f.pf),b:G.day+G.hour/24,mu:f.id,tr:Math.max(10,f.tr*.6)});y.b=G.day}f.pg=0;f.pf=0;f.rest=G.day+7}}
 const fed=a=>a.fn>=2&&G.day-a.fd<=2&&grownUp(a);if(h.a.length<big(l))for(const f of h.a){if(f.sex||f.pg||f.rest>G.day||!fed(f))continue;const m=h.a.find(b=>b.k===f.k&&b.sex&&fed(b));if(!m)continue;f.pg=G.day+K[f.k].days;f.pf={k:m.k,c:m.c,c2:m.c2,p:m.p,m:m.m,sd:m.sd,z:m.z,tm:m.tm,q:m.q,e:m.e};f.pal=m.id;m.pal=f.id;f.pd=m.pd=G.day;f.fn=m.fn=0}
 for(const a of h.a)if(G.day-a.fd>2)a.fn=0;
 // one new kind at a time, some days apart
 if(G.day-(h.last||0)>=2&&h.a.length<big(l)&&rnd()<.75){const o=Object.keys(K).filter(k=>!h.n[k]&&suits(l,k));if(o.length&&come(l,o[0]))h.last=G.day}};
// ---- 8 on its back
let ride=null,tied=0,over=0;const RS={v:0,en:1,st:0,balk:0,go:0,aim:0,jp:null,no:0};
const rider=()=>ride&&G.me?ride:null;
const up=a=>{const m=G.me,s=S(a);wake(a);ride=a;G.ride={n:G.land.n,id:a.id};m.x=a.x;m.y=a.y;m.vx=m.vy=0;m.go=null;m.sit=0;m.dir=2;m.flip=!s.flip;Object.assign(RS,{v:0,en:a.en===undefined?1:a.en,st:0,balk:0,go:0,jp:null,no:0,lx:a.x,ly:a.y});Juice.sound('plant');for(const n in keys)keys[n]=0};
const down=(l,stay)=>{const a=ride,m=G.me;ride=null;G.ride=0;m.hz=0;RS.jp=null;if(!a)return;a.en=RS.en;set(a,RS.en<.4?'graze':'idle',5);S(a).flip=!m.flip;if(stay||!l)return;for(const[x,y]of[[m.flip?.9:-.9,.15],[m.flip?-.9:.9,.15],[0,.6],[0,-.6],[1.4,.3],[-1.4,.3]])if(Game.free(l,Math.floor(m.x+x),Math.floor(m.y+y))){m.x+=x;m.y+=y;break}m.go=null;m.vx=m.vy=0;Juice.sound('plant')};
const seat=a=>{const b=B[a.k],s=S(a);return K[a.k].seat*sizeOf(a)-(W_POSE[RS.q]?W_POSE[RS.q].b:0)*b.b[3]/8+(RS.jp?Math.sin(RS.jp.t*Math.PI)*13:RS.h||0)};
const tickRide=(l,dt)=>{const a=ride,m=G.me,k=K[a.k],s=S(a);if(!X(l).a.includes(a)){ride=null;G.ride=0;m.hz=0;return}if(Math.hypot(m.x-RS.lx,m.y-RS.ly)>3&&!RS.jp){a.x=RS.lx;a.y=RS.ly;down(l,1);return}
 const mv=Math.hypot(m.x-RS.lx,m.y-RS.ly);a.x=RS.lx=m.x;a.y=RS.ly=m.y;const want=m.mv||m.go,A=m.aim||0;let da=Math.abs((A-RS.aim+Math.PI*3)%TAU-Math.PI);RS.aim=A;
 if(RS.balk>0){RS.balk-=dt;RS.v=0;if((RS.balk*2|0)!==((RS.balk+dt)*2|0)){dirt(l,a,3,.8);Juice.sound('step',0)}if(RS.balk<=0&&RS.no>1&&a.tr<(asks(a)||50)+4){trust(a,-3);down(l)}return}
 const tired=RS.en<.06||RS.st&&RS.en<.4;RS.st=tired;RS.go=want?da>.9?0:RS.go+dt:0;if(da>.9)RS.v*=a.k==='horse'?.5:.7;const top=tired?k.w*1.7:RS.go>.9&&!keys.shift?k.r:k.r*.55;RS.v=want?Math.min(top,RS.v+(k.r*.9)*dt)+(RS.v>top?(top-RS.v)*0:0):Math.max(0,RS.v-dt*14);RS.en=clamp(RS.en+(RS.v>k.r*.7?-dt/k.run*(1.1-a.z*.1):want?dt/70:dt/26));
 if(want&&mv>0){const u=Math.floor(s.ph);s.ph+=mv/(k.str*sizeOf(a)*.52);if(Math.floor(s.ph)!==u&&u%2===0){const i=l.I(m.x,m.y);Juice.sound('dig0');if(Juice.noise&&Juice.ac)Juice.noise({f:l.live[i]?300:520,d:.05,v:.07+RS.v*.006,ty:'lowpass'});if(RS.v>5)dirt(l,a,2,1)}
  RS.no=Math.max(0,RS.no-dt*.02);if(RS.v<6)trust(a,a.tr<90?dt*.035:0);
  // it has a will of its own: worn out, hungry, or not sure of you
  if(rnd()<dt*(tired?.09:0)+dt*(a.tr<(asks(a)||0)+8?.02:0)+dt*(G.day-a.fd>2?.01:0)){RS.balk=1.4+rnd()*1.6;RS.no++;m.go=null;snort(a);if(tired)trust(a,-1)}
  // low things are jumped: a ditch, a stone, a gap one step wide
  if(!RS.jp&&RS.v>4.4&&a.k!=='cow'&&a.k!=='pig'){const c=Math.cos(A),n=Math.sin(A),bad=(x,y)=>!l.in(x,y)||l.solid[l.I(x,y)]||l.water[l.I(x,y)]||l.can[l.I(x,y)];const x1=m.x+c*.85,y1=m.y+n*.85;if(l.in(x1,y1)&&bad(x1,y1)){const i=l.I(x1,y1),low=l.water[i]||Game.low(l,i);if(low)for(const r of[1.9,2.4,2.9]){const x=m.x+c*r,y=m.y+n*r;if(!bad(x,y)&&!bad(x+.3,y)&&!bad(x-.3,y)&&!blocked(l,x,y)&&Game.free(l,Math.floor(x),Math.floor(y))){RS.jp={x0:m.x,y0:m.y,x,y,t:0,d:.2+r*.1};Juice.sound('swing');break}}}}}
 RS.q=RS.jp?'run0':want&&mv>0?(RS.v>k.r*.6?'run':'walk')+((s.ph|0)%4+4)%4:RS.t>6&&RS.en<.75?'graze':'idle';RS.t=want?0:(RS.t||0)+dt};
// ---- 9 the hand: feed, get up, stroke
const act=a=>{const l=G.land,m=G.me,s=S(a),y=a.y-K[a.k].ht*sizeOf(a);wake(a);s.flip=m.x>a.x;s.dir=2;if(hungry(a)&&offer(a)){const n=offer(a,1);if(n){if(a.fd!==G.day)a.f1=0;a.f1++;a.fn=(G.day-a.fd>2?0:a.fn||0)+1;a.fd=G.day;trust(a,n);if(ride!==a)set(a,'graze',2.4).t=0;Juice.sound('eat');for(let i=0;i<5;i++)Juice.bit({x:a.x+(s.flip?1:-1)*K[a.k].rad*.8,y:a.y,z:.7,vx:(rnd()-.5),vy:0,vz:.6,g:6,c:l.L.grass[2],w:1,l:.6});if(rnd()<.3)voice(a,.7);return}}
 if(willing(a)){if(a.no>G.time){s.st='idle';a.gd=G.time-1.6;snort(a);return}up(a);return}
 if(a.tr<12+a.tm*14){flee(a,m.x,m.y,.5);trust(a,.4);return}
 if(a.st!==G.day){a.st=G.day;trust(a,5);Juice.sound('pet',0);voice(a,.6);set(a,a.k==='dog'?'sit':'idle',3);return}
 // it knows what you want, and it is not that kind of animal
 const p=spot(l,a.x+(a.x>m.x?1.2:-1.2),a.y,.6);if(p){s.tx=p[0];s.ty=p[1];const z=set(a,'side');z.tx=p[0];z.ty=p[1]}};
const heap=(l,x,y)=>X(l).d.find(e=>Math.hypot(e.x-x,e.y-y)<.5),digs=()=>/^(shovel|hand)$/.test(G.tool||'');
const thing=(o,l)=>{if(!o||!on(l)||!G.me||Game.demo)return null;const m=G.me;if(ride){if(!over&&Math.hypot(o.wx-m.x,(o.wy-m.y+.5)*.9)<1.35)return{t:'herd',own:Herd,off:1,x:m.x,y:m.y,name:K[ride.k].n,sub:'Down'};return null}
 if(Wild.has(G.tool)||G.tool==='blade')return null;const a=near(l,o.wx,o.wy,1);if(a){const f=hungry(a)&&offer(a);return{t:'herd',own:Herd,a,x:a.x,y:a.y,name:K[a.k].n,sub:f?'Feed':willing(a)?'Ride':a.tr>12+a.tm*14?'Stroke':''}}
 if(digs()){if(G.muck){const i=l.I(o.wx,o.wy);if(free(l,o.wx,o.wy)&&!l.busy[i]&&!l.plots.has(i)&&Math.hypot(o.wx-m.x,o.wy-m.y)<2.4)return{t:'herd',own:Herd,put:1,x:o.wx,y:o.wy,name:'Dung',sub:'Lay'}}else{const e=heap(l,o.wx,o.wy);if(e)return{t:'herd',own:Herd,e,x:e.x,y:e.y,name:'Dung',sub:'Lift'}}}return null};
const doIt=T=>{const l=G.land,m=G.me;if(T.off)return down(l);if(T.a)return act(T.a);if(T.e){const h=X(l);h.d=h.d.filter(q=>q!==T.e);G.muck=T.e;m.sw=.2;Juice.sound('dig');Juice.dust(T.x,T.y,3,'#4d3324');return}if(T.put&&G.muck){const e=G.muck;G.muck=0;m.sw=.2;e.x=+T.x.toFixed(2);e.y=+T.y.toFixed(2);X(l).d.push(e);Soil.feed(l,e.x,e.y,1,.02);Juice.sound('plant');Juice.dust(T.x,T.y,4,'#4d3324')}};
// ---- 10 joining the game
const init=()=>{live.clear();ride=null;if(!G.land)return;tie();for(const l of G.lands)if(!l.deep){const h=X(l);h.a=(h.a||[]).filter(a=>K[a.k]);h.d=h.d||[];h.s=h.s||[];h.n=h.n||{}}
 if(G.ride&&G.ride.n===G.land.n&&G.me){const a=X(G.land).a.find(q=>q.id===G.ride.id);if(a){const m=G.me;if(free(G.land,a.x,a.y)){m.x=a.x;m.y=a.y}else{a.x=m.x;a.y=m.y}const e=a.en;up(a);RS.en=e===undefined?1:e}else G.ride=0}else G.ride=0};
// Game, personArt and the like exist only once everything is loaded
const tie=()=>{if(tied)return;tied=1;const mv=Game.move,dr=Game.draw,ch=Game.chill,cl=Game.click,br=Game.bring,sw=Foes.swing;
 Game.move=function(l,m,x,y){if(ride&&m===G.me&&RS.jp){return}return mv.call(this,l,m,x,y)};
 Game.chill=function(l,m){return ride?1:ch.call(this,l,m)};
 Game.click=function(f){over=1;try{return cl.call(this,f)}finally{over=0}};
 // whoever you rode last and stands near comes along to the next land
 if(br)Game.bring=function(l){const w=G.lands.find(q=>q!==l&&X(q).a.some(a=>a.id===G.rode)),a=w&&X(w).a.find(q=>q.id===G.rode);if(a&&Math.hypot(a.x-G.me.x,a.y-G.me.y)<14){X(w).a=X(w).a.filter(q=>q!==a);live.delete(a.id);a.x=l.pod[0]+2.4;a.y=l.pod[1]+1.6;a.id=l.n*1000+X(l).id++;G.rode=a.id;X(l).a.push(a);X(l).n[a.k]=G.day}return br.call(this,l)};
 Foes.swing=function(){const r=sw.apply(this,arguments),m=G.me;if(on(L())&&!ride){const a=near(G.land,m.x+Math.cos(m.aim)*1.1,m.y-.3+Math.sin(m.aim)*.9,1);if(a){trust(a,-22);flee(a,m.x,m.y,2.4);voice(a);S(a).hit=G.time;for(const b of X(G.land).a)if(b!==a&&b.k===a.k&&Math.hypot(b.x-a.x,b.y-a.y)<6){trust(b,-6);flee(b,m.x,m.y,1.6)}}}return r};
 // you stay in the middle of the picture, however high you sit
 Game.draw=function(dt){if(!ride||this.shot||this.demo)return dr.call(this,dt);const m=G.me,k=GL.scale,w=m.sw;m.sw=0;this.shot=[m.x+(mouse.x/k-GL.w/2)*.06/TS,m.y-.8-(m.hz||0)/TS+(mouse.y/k-GL.h/2)*.06/TS];try{return dr.call(this,dt)}finally{this.shot=null;m.sw=w}}};
// somebody sitting astride, made from the sitting pose: longer shins, and from the front the legs go apart round the back
{const pa=personArt,kept=new Map();personArt=function(k,dir,f,pose,o){if(typeof pose!=='string'||!pose.startsWith('ride'))return pa.apply(this,arguments);const n=+pose.slice(4),key=JSON.stringify([k,dir,n]);let b=kept.get(key);if(b)return b;const q=pa(k,dir,0,'sit',{free:1}),W=q.w,H=q.h,add_=5,cut=H-6,c=new ImageData(W,H),nn=new ImageData(W,H),mid=W/2;
  for(let y=0;y<H;y++){const from=y<cut-add_?y+add_:y<cut?cut:y,sp=dir<2?Math.round(n*clamp((from-(H-11))/4)):0;for(let x=0;x<W;x++){let X_=x;if(sp){if(x<mid)X_=x+sp;else X_=x-sp;if((x<mid)!==(X_<mid))continue}const i=(from*W+X_)*4,j=(y*W+x)*4;if(X_<0||X_>=W||q.c.data[i+3]<9)continue;for(let e=0;e<4;e++){c.data[j+e]=q.c.data[i+e];nn.data[j+e]=q.n.data[i+e]}}}
  b={w:W,h:H,c,n:nn,foot:q.foot||0};if(kept.size>12)kept.clear();kept.set(key,b);return b}}
{const p0=Wild.pose,w0=Wild.pace;Wild.pose=function(){if(ride)return'ride'+Math.max(2,Math.round(FR[ride.k].w*(B[ride.k].k||1)*sizeOf(ride)-3));return p0.apply(this,arguments)||(G.muck&&digs()?'carry':'')};
 // speed is the animal's, and snow that stops you hardly slows its long legs
 Wild.pace=function(){if(!ride)return w0.apply(this,arguments);const l=G.land,dp=typeof Season!=='undefined'&&Season.depth?Season.depth(l,G.me.x,G.me.y):0;return Math.max(RS.balk>0?0:.12,RS.v/5.1)/(G.speed||1)*(1-.12*clamp(dp))};
 const wb=Wild.block;Wild.block=function(l,x,y){return ride&&l===G.land&&(l.water[l.I(x,y)]||l.can[l.I(x,y)]&&!l.live[l.I(x,y)])?true:wb?wb.call(this,l,x,y):false};
 const js=Juice.sound;Juice.sound=function(n){if(ride&&n==='step'||n==='dig0')return;return js.apply(this,arguments)}}
const tick=(l,dt)=>{if(!tied)init();if(ride&&(l!==G.land||l.deep||Game.busy)){down(null,1);return}if(!on(l))return;const h=X(l),m=G.me;if(RS.jp&&ride){const j=RS.jp;j.t=Math.min(1,j.t+dt/j.d);m.x=lerp(j.x0,j.x,j.t);m.y=lerp(j.y0,j.y,j.t);if(j.t>=1){RS.jp=null;RS.lx=m.x;RS.ly=m.y;Juice.dust(m.x,m.y,6,l.L.dirt[2])}}if(ride){tickRide(l,dt);if(ride){m.hz=seat(ride)-9;G.rode=ride.id;RS.sv=(RS.sv||0)+dt;ride.en=RS.en}}
 tick.f=(tick.f||0)+1;for(let i=0;i<h.a.length;i++){const a=h.a[i];if(a===ride)continue;const far=Math.abs(a.x-m.x)>26||Math.abs(a.y-m.y)>18;if(!far)tickOne(l,a,dt);else if((tick.f+i)%8===0)tickOne(l,a,Math.min(.3,dt*8))}
 // give each other room
 if(tick.f%3===0)for(const a of h.a){if(a===ride||S(a).mv)continue;for(const b of h.a){if(a===b)continue;const x=a.x-b.x,y=(a.y-b.y)*1.6,r=(K[a.k].rad*sizeOf(a)+K[b.k].rad*sizeOf(b))*.62,d=Math.hypot(x,y);if(d<r){const e=(r-d)*.12,nx=a.x+(x||rnd()-.5)/(d||1)*e,ny=a.y+(y||rnd()-.5)/(d||1)*e*.6;if(free(l,nx,ny)){a.x=nx;a.y=ny}}}}
 for(const w of Wild.shots||[])for(const a of h.a)if(!w.hd&&Math.hypot(w.x-a.x,w.y-a.y+.4)<1.1){w.hd=1;trust(a,-8);flee(a,m.x,m.y,2)}
 if(l.rain&&(tick.r=(tick.r||0)+dt)>4){tick.r=0;for(const e of h.d)if(G.day-e.d>0&&rnd()<.03){Soil.feed(l,e.x,e.y,1.9,DUNGK[e.k]*1.6);e.d=-99}h.d=h.d.filter(e=>e.d>-99)}};
const dot=c=>Atlas.get('hdot'+c,()=>{const p=new Sculpt(2,2);p.rect(0,0,2,2,c,{flat:1});return p.bake({line:0})});
const draw=(l,v)=>{if(!on(l)||Game.demo)return;const h=X(l),m=G.me,t=G.time,see=(x,y,p)=>x>v.x0-p&&x<v.x1+p&&y>v.y0-p&&y<v.y1+p;budget=2;
 for(const e of h.s)if(see(e.x,e.y,1))GL.sprite(scuffPic(e.v,l.green[l.I(e.x,e.y)]>.35),e.x*TS,e.y*TS+3,{flat:1,sink:0,z:-1e6+e.y,flip:!!e.f,a:G.day-e.d?.5:.95});
 for(const e of h.d)if(see(e.x,e.y,1)){const n=G.day-e.d,s=n<1?0:n<4?1:2;GL.sprite(dungPic(e.k,s),e.x*TS,e.y*TS+2,{flat:1,sink:0,z:e.y*TS-6,a:n>5?.7:1});if(n>0&&n<5&&v.night<.6&&!l.rain)for(let i=0;i<(e.k>1?3:2);i++){const w=t*(.32+i*.13)+e.x*9+i*2.4,r=4+Math.sin(w*2.3+i)*3;GL.sprite(dot('#140e18'),e.x*TS+Math.cos(w)*r*1.3,e.y*TS+Math.sin(w)*r*.6,{s:.8,sink:0,flat:1,z:e.y*TS-5})}}
 let tc=0;for(const a of h.a){if(!see(a.x,a.y,5))continue;const s=S(a),g=look(a),me=a===ride,q=me?(RS.balk>0?((t*4|0)&1?'paw':'balk'):RS.q||'idle'):poseOf(a,t),dir=me?m.dir:/^(lie|sleep|sit|squat|kick|dung|balk|look)/.test(q)?2:s.dir,lift=me?RS.jp?Math.sin(RS.jp.t*Math.PI)*13:0:0,Y=a.y*TS,f=dir===2&&(me?!m.flip:s.flip),z=me?m.y*TS+.5:Y,br=s.mv||me&&RS.v>.3?0:Math.sin(t*1.7+a.id)*.008,sz=sizeOf(a),hit=t-(s.hit||-9);
  const o={flip:f,z,gy:Y,sink:lift?0:1,sy:1+br,flash:hit<.08?.4:0,see:!me&&Flora.hides?0:0,glow:g.q==='glow'?.4+.6*v.night:0};GL.sprite(art(g,q,dir),a.x*TS,Y+(me?1:0)-lift,o);if(me&&dir<2)GL.sprite(art(g,q,dir,1),a.x*TS,Y+1-lift,{...o,z:m.y*TS+1.5});
  if(g.q==='glow')GL.light(a.x*TS,Y-K[a.k].ht*TS*sz,46,[.6,1,.78],.2+.5*v.night,0,14);if((s.mv||me)&&GL.touch&&tc++<7)GL.touch(a.x*TS,Y-1,5+K[a.k].rad*4*sz,.8,f?.6:-.6,0)}
 if(G.muck&&!ride)GL.sprite(dungPic(G.muck.k,G.day-G.muck.d>0?1:0),m.x*TS+(m.dir===2?m.flip?-8:8:0),m.y*TS-13,{sink:0,flat:1,z:m.y*TS+(m.dir===1?-1:3)})};
// laid over Season's own hooks, so the list of parts in main.js stays as it is
for(const[n,f]of Object.entries({init,morning,tick,draw}))if(typeof Season!=='undefined'){const w=Season[n];Season[n]=function(...a){const r=w&&w.apply(this,a);try{f(...a)}catch(e){console.warn('herd',e)}return r}}
if(typeof Season!=='undefined'){const w=Season.thing;Season.thing=function(o,l){return thing(o,l)||(w?w.call(this,o,l):null)}}
return{K,COAT,bakeOf,do:doIt,act,make,come,mixOf,land:X,up,down,morning,state:S,look,get ride(){return ride},RS,willing,asks,trust,lay,set}})();

