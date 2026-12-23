// ---------- up and down. One rule: a full-grown plant with a stem that bears you, standing at the foot of a wall, takes you as high as it is, and an arm's length more
const ARM=1.5,STEM=2,GIANT={bough:356,willow:306,pine:452,bottle:318,shroom:326,salt:352,palm:382},DIR=[[0,-1],[1,0],[-1,0],[0,1]];
const isWall=(l,x,y)=>l.in(x,y)&&!!(l.face[y*l.W+x]||l.bank[y*l.W+x]);
// what lies beyond the wall from here in this direction: the first spot to stand on, how much higher it is, how far off the foot was
function beyond(l,x,y,dx,dy,off=2){let k=1;while(k<=off&&!isWall(l,x+dx*k,y+dy*k))k++;if(k>off)return null;const at=k;while(k<40&&isWall(l,x+dx*k,y+dy*k))k++;const X=x+dx*k,Y=y+dy*k;if(!l.in(X,Y))return null;const j=l.I(X,Y);if(l.solid[j]&&!Game.low(l,j)||l.water[j]||l.shut&&l.shut[j])return null;return{x:X,y:Y,rise:l.wall[j]-l.wall[l.I(x,y)],at}}
// how high a plant carries somebody, in tiles. 0: not at all
function bears(l,i){const id=l.live[i];if(!id)return 0;const s0=SP(id);if(!s0||l.age[i]<10||l.age[i]<90&&i!==l.homeI&&l.age[i]<mayAge(s0))return 0;const s=Flora.as?Flora.as(l,i,s0)||s0:s0;if(Flora.shown(l,i,s0)<2||Flora.tier(s.look)<STEM)return 0;return Flora.height(s.look)}
const giants=l=>l.flora&&l.flora.f&&l.flora.f.g||[],tallG=g=>{if(g.log)return 0;const d=(G.day-g.d)*(g.r||1);return d<4?0:(GIANT[g.k]||300)*[0,.72,1,1.24][d<12?0:d<34||!g.old?2:3]/TS};
// other parts add their own holds: GRIP.push((l,x,y,dx,dy,rise)=>tiles), how many tiles up from the foot strong living plant reaches without a gap,
// at the wall whose foot tile is x,y and which lies in direction dx,dy. A vine on the face counts just like a tree beside it
const GRIP=[];
// the plant that would take you up from here, this way
function climbable(l,x,y,dx,dy){let b=null;const X=fl(x),Y=fl(y),put=(px,py,h,g,slow)=>{const B=beyond(l,px,py,dx,dy,g?4:2);if(!B||B.rise<=0||B.rise>h+ARM)return;const d=Math.hypot(px+.5-x,py+.7-y);if(!b||d<b.d)b={...B,px,py,h,d,g,slow}};
 for(let q=-2;q<2;q++)for(let p=-2;p<3;p++)if(l.in(X+p,Y+q)&&l.live[l.I(X+p,Y+q)]&&Math.hypot(X+p+.5-x,Y+q+.7-y)<1.75){const h=bears(l,l.I(X+p,Y+q));if(h)put(X+p,Y+q,h)}
 if(GRIP.length)for(const p of[0,-1,1]){const px=X+(dy?p:0),py=Y+(dx?p:0);if(!l.in(px,py)||isWall(l,px,py))continue;const B=beyond(l,px,py,dx,dy,1);if(!B||B.rise<=0)continue;for(const f of GRIP){const q=f(l,px,py,dx,dy,B.rise),h=q&&q.h||+q||0;if(h+ARM>=B.rise)put(px,py,h,0,q.slow)}}
 for(const g of giants(l))if(Math.hypot(g.x-x,g.y-y)<3.4){const h=tallG(g);if(h)put(fl(g.x),fl(g.y-.1),h,g)}return b}
// a trunk in front of a heap or a vine keeps nobody from it: one goes round it. Up to three tiles from the foot
function climbFar(l,x,y,dx,dy){const C=climbable(l,x,y,dx,dy);if(C)return C;for(let k=1;k<4;k++){const X=x+dx*k,Y=y+dy*k;if(!l.in(X,Y)||isWall(l,X,Y)||l.wall[l.I(X,Y)]!==l.wall[l.I(x,y)])return null;const B=climbable(l,X,Y,dx,dy);if(B&&!B.g)return B}return null}
let cl=null;const climbing=()=>!!cl;
const dismount=l=>{if(typeof Herd!=='undefined'&&Herd.ride)Herd.down(l,1)};
function climb(l,C){dismount(l);const m=G.me,up=C.rise>0;m.go=null;m.vx=m.vy=0;cl={t:0,x0:m.x,y0:m.y,bx:C.px+.5,by:C.py+1.02,x1:C.x+.5,y1:C.y+.8,dx:C.dx,dy:C.dy,r:ab(C.rise),up,i:C.g?-1:l.I(C.px,C.py),d:(.32+ab(C.rise)*.21)*(C.slow||1),l,st:0};Juice.sound('leaf')}
// a slope of mud lets you down anywhere, and only down. So nobody is ever shut out from home
function slide(l,B,dx,dy){dismount(l);const m=G.me;m.go=null;m.vx=m.vy=0;cl={t:0,slide:1,x0:m.x,y0:m.y,x1:B.x+.5,y1:B.y+.8,dx,dy,r:ab(B.rise),d:.22+ab(B.rise)*.065,l,st:0};Juice.sound('dig')}
let push=0,pd=null;
function climbTick(l,dt){const m=G.me;if(cl){if(cl.l!==l||G.deep){cl=null;return}cl.t+=dt;const u=mn(1,cl.t/cl.d),c=cl;let x,y,z=0;m.sw=0;m.mv=false;
  if(c.slide){const e=u*u*(1.4-.4*u);x=lerp(c.x0,c.x1,c.dy?e:u);y=lerp(c.y0,c.y1,e);if(!c.dy)z=Math.sin(u*Math.PI)*.5;if((c.st-=dt)<0){c.st=.06;Juice.dust(x,y,3,l.L.dirt[2])}}
  else{const a=mn(.22,.2/c.d*1.2);if(c.up){if(u<a){const q=smooth(u/a);x=lerp(c.x0,c.bx,q);y=lerp(c.y0,c.by,q)}else{const q=(u-a)/(1-a);if(c.dy<0){x=lerp(c.bx,c.x1,smooth(mx(0,q*3-2)));y=lerp(c.by,c.y1,q)}else{const h=mn(1,q/.72),s=smooth(mx(0,(q-.72)/.28));x=lerp(c.bx,c.x1,s);y=lerp(c.by,c.y1,s);z=c.r*(h-s)}}}
   else{const q=mn(1,u/(1-a));if(c.dy>0){x=lerp(c.x0,c.bx,smooth(mn(1,q*3)));y=lerp(c.y0,c.by,q)}else{const s=smooth(mn(1,q/.28)),h=1-mx(0,(q-.28)/.72);x=lerp(c.x0,c.bx,s);y=lerp(c.y0,c.by,s);z=c.r*mn(s,h)}}
   if((c.st-=dt)<0&&u>a*.8&&u<1-a*.3){c.st=.19;Juice.sound('leaf');Juice.leaves(x,y-z-.5,2,['#2f5530','#4c7a3e','#7aa851','#96bc5c','#b2cf70']);if(c.i>=0)Juice.wob(c.i,1.7)}}
  m.x=x;m.y=y;c.z=z;m.dir=c.dy?1:2;if(c.dx)m.flip=c.dx<0;if(u>=1){cl=null;m.x=c.x1;m.y=c.y1;m.dir=c.slide&&c.dy>0?0:m.dir;Juice.sound('step');Juice.dust(m.x,m.y,c.slide?14:5,l.L.dirt[3]);const i=l.I(m.x,m.y);if(l.solid[i]&&!Game.low(l,i)){const T=nearFree(l,m.x,m.y);if(T)[m.x,m.y]=T}}return}
 if(!l.face||l.deep||Game.busy||UI.open||UI.talking||holding()&&lying()){push=0;return}
 let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),dy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);dx+=Input.ax||0;dy+=Input.ay||0;if(ab(dx)<.4&&ab(dy)<.4){push=0;return}const d=ab(dx)>ab(dy)?[Math.sign(dx),0]:[0,Math.sign(dy)],k=d+'';if(k!==pd){pd=k;push=0}
 // only somebody who is really pressing against it
 const X=fl(m.x+d[0]*.5),Y=fl(m.y+(d[1]>0?.35:d[1]<0?-.5:-.1));if(!m.stuck&&!isWall(l,X,Y)){push=0;return}push+=dt;if(push<.16)return;const C=climbFar(l,m.x,m.y,...d);if(C){push=0;return climb(l,{...C,dx:d[0],dy:d[1]})}
 if(push>.34){push=-.3;down(l,d)}}
// from the brink: by the plant that stands below if one does, else sliding
function down(l,d){const m=G.me,x=fl(m.x),y=fl(m.y-.05),B=beyond(l,x,y,d[0],d[1],1);if(!B||B.rise>=0)return false;for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){const X=B.x+p,Y=B.y+q;if(!l.in(X,Y))continue;let h=bears(l,l.I(X,Y));if(!h&&!l.solid[l.I(X,Y)])for(const f of GRIP){const q=f(l,X,Y,-d[0],-d[1],-B.rise);h=mx(h,q&&q.h||+q||0)};if(h&&h+ARM>=-B.rise){const f=nearFree(l,X+.5,Y+1);if(f){climb(l,{x:fl(f[0]),y:fl(f[1]),rise:B.rise,px:X,py:Y,dx:d[0],dy:d[1]});return true}}}slide(l,B,...d);return true}
const nearFree=(l,x,y)=>{const z=l.wall[l.I(x,y)];for(let r=0;r<4;r++)for(let q=-r;q<=r;q++)for(let p=-r;p<=r;p++){if(mx(ab(p),ab(q))!==r)continue;const X=fl(x)+p,Y=fl(y)+q;if(l.in(X,Y)&&Game.free(l,X,Y)&&l.wall[l.I(X,Y)]===z)return[X+.5,Y+.8]}return null};
// for the mouse, the key and the pad: which way up or down there is right here
const wayHere=(l,ox,oy)=>{const m=G.me;for(const d of DIR){if(ox!==undefined&&(d[0]?Math.sign(ox-m.x)!==d[0]:Math.sign(oy-m.y)!==d[1]))continue;const C=climbFar(l,m.x,m.y,...d);if(C)return{...C,dx:d[0],dy:d[1]}}return null};
// some of the leaves close over whoever climbs: while somebody is in a plant, its picture is drawn once more in front, only a few clusters of it
const zOf=()=>mx(G.me.y+3.2,(cl.by||0)+.4)*TS;let into=null;
const cover=(n,mk)=>{const b=mk();if(!b||!b.c||!b.n)return b;if(!b.cut&&b.sc)Leaves.cut(b,1);const{w,h}=b,c=b.c.data,d=b.n.data;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=(y*w+x)*4;if(d[k+3]===255||vnoise(x/5.5+3,y/4.2)*.8+vnoise(x/2,y/2)*.2<.5)c[k]=c[k+1]=c[k+2]=c[k+3]=d[k]=d[k+1]=d[k+2]=d[k+3]=0}return b};
function weave(on){if(on===!!into)return;if(!on){if(GL.sprite===into.mine)GL.sprite=into.s;if(Atlas.get===into.got)Atlas.get=into.g;into=null;return}
 const w=into={s:GL.sprite,g:Atlas.get,mk:{}};Atlas.get=w.got=function(n,mk){if(n[0]==='p')w.mk[n]=mk;return w.g.call(this,n,mk)};
 GL.sprite=w.mine=function(s,X,Y,o){const r=w.s.call(this,s,X,Y,o);if(cl&&cl.i>=0&&s&&s.h>=36&&ab(X-cl.bx*TS)<15&&ab(Y-(cl.by-.4)*TS)<17&&w.mk[s.name]&&!(o&&(o.canopy||o.flat))){const n='p0stf_'+s.name,f=w.g.call(Atlas,n,()=>cover(n,w.mk[s.name]));if(f)w.s.call(this,f,X,Y,{...o,z:zOf()+2})}return r}}
function climber(l){weave(!!cl&&!cl.slide);if(!cl)return;const m=G.me,s=cl.slide?0:1,f=fl(cl.t*7)%4+1,k=cl.slide?(cl.dy?(cl.dy>0?0:1):2):cl.dy?1:2;const lk=Family.mine(),F=cl.slide?0:f,P=cl.slide?'sit':'lift';GL.sprite(Atlas.get('stc'+(G.self||0)+'_'+(lk.v||0)+(lk.age||'')+(lk.yr||'')+(lk.ad||'')+k+F+P,()=>personArt(lk,k,F,P)),m.x*TS,(m.y-(cl.z||0))*TS+(s&&f%2?-1:0),{flip:k===2&&m.flip,sink:0,flat:1,z:zOf()})}
// only where the wall meets the ground. The great shade is cast by the light itself
const shade=(l,g,K)=>{if(!l.face)return;const{W,N,wall:w,face:F,bank:B}=l;for(let i=W;i<N-W;i++){if(F[i]||B[i])continue;const v=F[i-W]?190:B[i+1]&&w[i+1]>w[i]||B[i-1]&&w[i-1]>w[i]||B[i+W]&&w[i+W]>w[i]?170:0;if(v>g[i]){g[i]=v;K[i]=2}}};
// for measuring only: which ways up stand open today, and what there is of gourds
function ways(l){const o={shelf:0,mouth:0,rim:0,out:0,low:99},W=l.W;if(!l.face)return o;if(!l._out){const m=l._out=new Uint8Array(l.N),q=[l.I(l.pass[0],l.pass[1]+1)];m[q[0]]=1;for(let h=0;h<q.length;h++)for(const d of[1,-1,W,-W]){const j=q[h]+d;if(!m[j]&&!l.solid[j]){m[j]=1;q.push(j)}}}
 const see=(x,y,h)=>{for(const[a,b]of DIR){const B=beyond(l,x,y,a,b,2);if(!B||B.rise<=0)continue;o.low=mn(o.low,mx(0,B.rise-h-ARM));if(B.rise>h+ARM)continue;o.shelf++;if(Math.hypot(B.x-l.mouth[0],B.y-l.mouth[1])<17&&l.wall[l.I(B.x,B.y)]===LEDGE)o.mouth++;if(l.wall[l.I(B.x,B.y)]>=PLAIN)o.rim++;if(l._out[l.I(B.x,B.y)])o.out++}};
 for(let i=W*3;i<l.N-W*3;i++)if(l.live[i]&&(isWall(l,i%W,(i/W|0)-1)||isWall(l,i%W,(i/W|0)-2)||isWall(l,i%W-1,i/W|0)||isWall(l,i%W+1,i/W|0)||isWall(l,i%W-2,i/W|0)||isWall(l,i%W+2,i/W|0)||isWall(l,i%W,(i/W|0)+1)||isWall(l,i%W,(i/W|0)+2))){const h=bears(l,i);if(h)see(i%W,i/W|0,h)}for(const g of giants(l)){const h=tallG(g);if(h)see(fl(g.x),fl(g.y-.1),h)}
 const x=st(l);o.kinds=G.species.length;o.rinds=G.species.filter(s=>s.rind&&s.count>0).length;o.gourds=(x.g||[]).length;o.dry=(x.g||[]).filter(g=>lies(l,g)).length;return o}
