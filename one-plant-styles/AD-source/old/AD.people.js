// ============================================================ 1. SKELETON
// Ground point (48,74). Everything hangs on joints; hands and feet are targets and the elbows and knees are solved.
const GX=48,GY=74,V=(x,y)=>[x,y],add=(a,x,y)=>[a[0]+x,a[1]+y];
const ik=(a,b,l1,l2,s)=>{const dx=b[0]-a[0],dy=b[1]-a[1],d=clamp(Math.hypot(dx,dy),.5,l1+l2-.05),q=Math.atan2(dy,dx),k=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));return[a[0]+Math.cos(q+k*s)*l1,a[1]+Math.sin(q+k*s)*l1]};
const BODY={leg:21.8,tor:12.2,neck:2.2,sh:6.2,ch:5.6,wa:4.5,hi:5,belly:0,stoop:0,up:6.6,fo:6.4,lw:5,aw:3.8};
// side walk: x, lift, roll of the foot for the near leg; the far leg is two frames on
const WALK=[[7,0,-.35],[1,0,0],[-6.5,-1.4,.55],[-1.5,-3.6,.45]];
function skel(L,dir,fr){const b={...BODY,...L.body},p=dir==='front'&&fr==null?(L.pose||{}):{},walk=fr!=null,s={b,dir,fr,walk};const side=dir==='side';
 const bob=walk?[0,-1,0,-1][fr]:0,hx=p.hip||0;const hip=V(GX+hx,GY-b.leg+bob),lean=(p.lean||0)+(side?b.stoop*1.1+(walk?.8:0):0);
 const top=V(GX+(p.chest||0)+lean,GY-b.leg-b.tor+bob+(b.stoop*.4));s.hip=hip;s.top=top;s.tS=p.tS||0;s.tH=p.tH||0;
 // cloth space: u across the body (-1..1), v down it (0 shoulder, 1 hip, more = skirt)
 const F=b.flare||2.4,fw=side?[[0,b.sh*.3+1.9],[.25,b.ch*.3+2.4],[.62,3.6+b.belly*.55],[1,3.9+b.belly*.35],[2.6,4.4+F]]:[[0,b.sh-1.1],[.22,b.ch],[.62,b.wa],[1,b.hi],[2.6,b.hi+F]];
 const wd=v=>{for(let i=1;i<fw.length;i++)if(v<=fw[i][0]||i===fw.length-1){const[a,c]=fw[i-1],[d,e]=fw[i];return lerp(c,e,(v-a)/(d-a))}};
 s.T=(u,v)=>{const k=Math.min(v,1),w=wd(v),c=[lerp(top[0],hip[0],k)+(v>1?(p.sway||0)*(v-1)*4+(side&&walk?-(v-1)*1:0):0),v>1?hip[1]+(v-1)*b.tor:lerp(top[1],hip[1],v)],x=u*w+(side?b.belly*.5*Math.sin(clamp(v,0,1.3)/1.3*Math.PI):0);return[c[0]+x,c[1]+x*Math.tan(lerp(s.tS,s.tH,k))+(v<.3?(side?u*u*1.2-1.2:u*u*2.1)*(1-v/.3):0)]};
 s.uv=q=>Fig.pts(q).map(([u,v])=>s.T(u,v));
 s.neck=add(top,0,-.6);s.head=V(Math.round(top[0]+(p.hx||0)+(side?1.2+b.stoop*1.3:b.stoop*(L.turn||1)*.9)),Math.round(top[1]-b.neck+b.stoop*.9+(p.hy||0)+(side?1:0)));
 const lg=(i,sd)=>{const h=side?add(hip,i?-.4:.4,.6):add(hip,sd*b.hi*.5,.6+sd*Math.tan(s.tH)*2),len=b.leg-2.6;let ft,roll=0;if(side){const q=walk?WALK[(fr+(i?2:0))%4]:[i?-1.6:1.4,0,0],kx=b.leg/21;ft=V(GX+q[0]*kx,GY+q[1]*kx);roll=q[2]}else{const t=i?p.fR:p.fL;ft=t?V(GX+t[0],GY+t[1]):V(GX+sd*(b.hi*.62+.3),GY-(walk&&(fr===1&&!i||fr===3&&i)?2.4:0)-(i?.6:0))}
  const an=add(ft,side?-Math.sin(roll):0,-2.6),dl=Math.hypot(an[0]-h[0],an[1]-h[1]),sl=side?Math.max(dl/2+.15,len*.5+.1):dl/2+(i?.08:.02),kn=ik(h,an,sl,sl,side?-1:sd>0?-1:1);return{h,kn,an,ft,roll}};
 s.legL=lg(0,-1);s.legR=lg(1,1);
 // arms. L is the one on the left of the picture; in side view L is near, R is far
 const am=(i,sd)=>{const S=side?add(top,i?.8:-.4,2.2):s.T(sd*1.02,.13);let H=i?p.hR:p.hL,be=(p.el&&p.el[i])||-sd;if(H)H=V(GX+H[0],GY+H[1]);else if(side){const sw=walk?[-4.5,-.5,4.5,.5][fr]*(i?-1:1):0;H=add(S,sw+1,b.up+b.fo-1-Math.abs(sw)*.22);be=1;if(L.carry&&!i)H=add(S,6.4,L.carry)}
  else{const sw=walk?[1.6,0,-1.6,0][fr]*(i?-1:1):0;H=add(S,sd*1.7,b.up+b.fo-1.2+sw);if(L.carry&&(dir==='back'?i:!i))H=add(S,sd*4.4,L.carry+1)}let E=ik(S,H,b.up,b.fo,be);if(!side){const E2=ik(S,H,b.up,b.fo,-be),q=e=>e[1]+(e[0]-S[0])*sd*.75;if(q(E2)>q(E))E=E2}return{S,E,H}};
 s.armL=am(0,-1);s.armR=am(1,1);s.t=side?1:(L.turn||1);return s}

// ============================================================ 2. BODY PARTS
const SK={fair:'#dc9468',rose:'#dd8f6c',tan:'#c37a4e',brown:'#a0603c',deep:'#8e5638',old:'#d99c78'},INK='#2e1626';
const boot=(f,g,m,d,o={})=>{const[x,y]=g.ft,c=Math.cos(g.roll||0),s=Math.sin(g.roll||0),R=P=>P.map(([a,b])=>[x+a*c-b*s,y+a*s+b*c]),k=o.k||1,h=4.4;
 f.paint(f.poly(R((d?[[-2.2,-h],[2.2,-h],[2.4,-2.8],[4.8,-1.8],[5,0],[-2.4,0]]:[[-2.2,-h],[2.2,-h],[2.6,-2],[2.4,.4],[-2.4,.4],[-2.6,-2]]).map(([a,b])=>[a*(d||1)*k,b]))),m,{t:o.t||2.8,v:.4});f.shade(f.poly(R([[-6,-.9],[6,-.9],[6,1.2],[-6,1.2]])),-1.3)};
const leg=(f,s,g,m,o={})=>{const w=s.b.lw;f.paint(f.line([g.h,g.kn,g.an],w,w*.8,w*.68),m,{t:o.t||3,v:.2,n:.18,c:.8});const c=f.last,[x,y]=g.kn;f.pen([[x-w*.1,y+.6],[x+w*.4,y-.4]],1,c);f.pen([[g.an[0]-1.4,g.an[1]-1.6],[g.an[0]+.6,g.an[1]-1]],1,c)};
const HAND={rest:['.44','443','.32'],grip:['454','343','232'],flat:['4443','3332'],fist:['44','33']};
const hand=(f,h,sk,k='rest',fl)=>{let r=HAND[k];if(fl)r=r.map(q=>[...q].reverse().join(''));f.map(Math.round(h[0]-r[0].length/2),Math.round(h[1]-1),r,mat(sk))};
const arm=(f,s,a,sl,sk,o={})=>{const w=s.b.aw,t=o.t||3,ro=sl.roll;if(ro!=null){const e=a.E,m=[lerp(a.E[0],a.H[0],ro),lerp(a.E[1],a.H[1],ro)];f.paint(f.line([e,a.H],w*.74,w*.62),sk,{t,c:.7});f.paint(f.line([a.S,e,m],w+.3,w,w+.2),sl.col,{t,n:.15,c:.8,v:.2})}
 else{f.paint(f.line([a.S,a.E,a.H],w+(sl.w||0)*.4+.4,w+(sl.w||0)*.7,w*.86+(sl.w||0)),sl.col,{t,n:.15,c:.8,v:.2});if(sl.cuff)f.paint(f.line([[lerp(a.E[0],a.H[0],.8),lerp(a.E[1],a.H[1],.8)],a.H],w*.9+(sl.w||0)),sl.cuff,{t,cast:0})}
 const[x,y]=a.E;f.pen([[x-1.2,y-.4],[x+.8,y+.8]],1,f.last);hand(f,a.H,sl.glove||sk,o.hand,o.fl)};

// ---- head. A 9 x 10 box; features are placed for a head turned to the right and mirrored for the left.
function neck(f,s,L){const X=s.head[0]-4,Y=s.head[1]-10,nk=s.neck,back=s.dir==='side'?-.8:0;f.paint(f.line([[nk[0],nk[1]+2.4],[X+(s.t>0?3.8:4.2)+back,Y+8]],(L.face||{}).wide?5.4:(L.face||{}).soft?3.2:3.8),L.skin,{t:2,c:.6})}
// the box is drawn 9 x 10 and squeezed to 8 x 9, so heads stay small on the body
const qx=x=>x<=4?x:x>=5?x-1:4,qy=y=>y<0?1.9+y*1.05:y<3?1.9+y*.367:y;
function head(f,s,L){const sk=L.skin,X=s.head[0]-4,Y=s.head[1]-10,t=s.t,fx=x=>t>0?X+qx(x):X+7-qx(x),e=L.face||{};s.H={X:X-.5,Y:Y+1.9};
 const pt=q=>Fig.pts(q).map(([x,y])=>[t>0?X+qx(x):X+8-qx(x),Y+qy(y)]);s.hp=pt;
 const px=(q,m,tn)=>{for(const p of q.trim().split(' ')){const[x,y,z]=p.split(',').map(Number);f.px(fx(x),Y+Math.round(qy(y)-(y<3?.01:0)),m||sk,z===undefined?tn:z)}};s.hx=px;
 if(s.dir==='back'){f.paint(f.soft(pt('1.4,1 4.5,-.2 7.6,1 8.6,4 7.6,8 4.5,9.4 1.4,8 .4,4')),sk,{t:2.8,round:1});px('0,5,3 8,5,2');return}
 if(s.dir==='side'){f.paint(f.poly(pt('.8,1.8 2.2,-.2 4.4,-1 6.6,-.2 8,2 8,4.4 7.9,6.6 7.4,8.4 6,9.6 4,9 2,7.6 .8,5')),sk,{t:3.4,c:.5});px('8,5,4 9,6,4 8,7,2 7,5,4');px('7,5',INK,1);px('6,3,2 7,3,2',L.brow||L.hair.col,1);if(!L.beard)px('8,8,1 7,8,1.4');px('5,6,4 3,5,2 3,4,4 2,5,3');return}
 const jaw=e.wide?'.8,2 2,.2 4.6,-.9 7.4,.2 8.8,2 9.2,4.4 9,7.6 7,9.8 3.6,10 .8,8.4 0,5':e.soft?'1,1.4 3,0 6,0 8.2,1.4 8.8,4.4 8.2,7.2 6.2,9.5 4.6,9.6 1.8,7.6 .4,4.6':'1,1.4 3,0 6,0 8.2,1.4 8.8,4.4 8.5,7.4 7,9.8 4.4,9.9 1.6,8 .4,4.6';
 f.paint(f.soft(pt(jaw)),sk,{t:3.3,c:.4,cast:1});px('2,8,3 3,9,3 4,9,3 3,8,3.4 7,8,2 6,9,2 7,7,2.6 5,9,2.4');
 px('0,5,3 0,6,2 3,4,2.4 6,4,2.4 2,5,4 4,5,4');
 // eyes: one dark pixel with a soft lash beside it, a brow above, never white
 px('3,5 7,5',INK,1);if(e.lash){px('2,5,3 6,5,3.4');px('2,4,3 8,4,3',INK)}else px('2,5,2 6,5,2.6');
 px(e.kind?'3,3 7,3':'2,3 3,3 6,3 7,3',L.brow||L.hair.col,e.thin?2.4:2);
 // nose: a short lit ridge and its shadow
 px('5,5,4.6 5,6,5 6,6,2 '+(e.big?'4,6,4':''));if(e.red)px('5,5,4 6,6,3 3,6,3.4 7,6,2.8','#d8694e');if(e.blush)px('2,7,3.6 7,7,3','#d9735a');
 if(!e.nomouth){if(e.lip)px('4,8,2.4 6,8,2.2','#b04a44');else px('4,8,1 6,8,1');if(e.smile)px('3,7,2.4 7,7,1.6')}
 if(e.old)px('2,6,2 7,6,2 3,8,2.4');if(e.freck)px('2,6,2.6 7,6,2.4')}

// ============================================================ 3. HAIR, BEARDS, HATS (all in head-box coordinates)
const plait=(f,P,c,tie)=>{f.paint(f.line(P,3.4,3.2,2.2),c,{t:3,cast:1});const l=f.last,n=P.length-1;for(let i=1;i<7;i++){const u=i/7*n,k=Math.min(n-1,u|0),x=lerp(P[k][0],P[k+1][0],u-k),y=lerp(P[k][1],P[k+1][1],u-k);f.pen([[x-1.4,y+(i%2?.7:-.5)],[x+1.2,y+(i%2?-.5:.7)]],1,l)}const e=P[n];if(tie)f.paint(f.poly([[e[0]-1.4,e[1]-1],[e[0]+1.4,e[1]-1],[e[0]+1.6,e[1]+.6],[e[0]-1.6,e[1]+.6]]),tie,{t:3,cast:0})};
const HAIR={
 tousle(f,s,c){const p=s.hp;if(s.dir==='back'){f.paint(f.soft(p('.2,1 2,-1.4 4.6,-1.8 7.6,-1.2 9.2,1.4 9,5 8,8 6,8.8 4.6,8.2 3,9 1,7.6 0,5')),c,{t:3,round:1});const l=f.last;for(const q of['3,1 2.4,5','5,1 5.4,6','7,2 7.4,6'])f.pen(p(q),1,l);return}
  if(s.dir==='side'){f.paint(f.soft(p('8.2,2.6 8,-.2 5.4,-1.9 2,-1.4 -.2,1 -.5,4.4 .6,7.6 2,7.6 2.6,5 4.4,3.4 6,2.6')),c,{t:3,round:1});const l=f.last;f.pen(p('3,0 2,4'),1,l);f.pen(p('6,0 4.4,2.6'),1,l);return}
  f.paint(f.soft(p('.2,5.4 -.5,2.4 .9,0 3.4,-1.6 6,-1.7 8.4,-.2 9.5,2.4 9,4.6 8.2,2.8 6.4,1.9 5,2.9 3.4,1.9 1.6,3.2')),c,{t:3.1,round:1});const l=f.last;for(const q of['3,-.6 1.6,2','5.6,-.8 5,2.4'])f.pen(p(q),1,l);s.hx('9,3,1',c)},
 plait(f,s,c,o={}){const p=s.hp;if(s.dir==='back'){f.paint(f.soft(p('.4,1 2.4,-1 6.6,-1 8.8,1 9,5 7.6,8 5.4,9 3.4,9 1.2,8 0,5')),c,{t:3,round:1});plait(f,p('4.6,8 4.8,12 4.4,17'),c,o.tie);return}
  if(s.dir==='side'){f.paint(f.soft(p('7.6,1.6 6,-.8 2.4,-1.2 0,1 -.4,4.6 .8,8 2.4,8 2.8,5 4.6,2.8')),c,{t:3,round:1});plait(f,p('1,7.4 -.8,11 -.6,16'),c,o.tie);return}
  f.paint(f.soft(p('.2,6.6 -.7,3 1,-.4 4,-1.2 7.6,-.6 9.3,2 9.2,4.6 8,2.4 5.4,1.6 2.6,2.2 1.2,4 .9,7')),c,{t:3,round:1});f.pen(p('4.6,-.4 3,2.4'),1,f.last);if(o.fall)plait(f,p(o.fall),c,o.tie)},
 curls(f,s,c){const p=s.hp;const q=s.dir==='back'?'0,2 1.6,-1.4 5,-2 8.4,-1 9.6,3 8.8,7 6,8.6 3,8.6 .4,7 -.4,4.6':s.dir==='side'?'8.4,2.4 7.8,-.8 5,-2 1.4,-1.4 -.8,1.6 -.7,5.4 1,8 2.6,7 3,4.4 5,2.6':'.4,6.4 -1,3.6 -.4,.4 2,-1.6 5.4,-2 8.6,-.8 10,2 9.4,5.4 8.4,3 6,1.7 3,2 1.6,3.8';f.paint(f.soft(p(q)),c,{t:2.8,round:1,n:1})},
 side(f,s,c){const p=s.hp;if(s.dir==='back'){f.paint(f.soft(p('-.2,4 1.6,3.4 4.6,4.2 7.6,3.4 9.2,4 8.6,7.4 6.6,8.6 2.6,8.6 .4,7.4')),c,{t:3});return}if(s.dir==='side'){f.paint(f.soft(p('0,3 2.4,2.8 4,4.6 3,7 1.4,8 0,6.6')),c,{t:3});return}f.paint(f.soft(p('-.6,2.8 .8,2.4 1.4,4.4 1,7 -.4,6.4')),c,{t:3.2,cast:.5});f.paint(f.soft(p('8.4,2.6 9.4,3 9.4,6 8.6,6.4')),c,{t:2.4,cast:.5})},
 bun(f,s,c){const p=s.hp;if(s.dir==='back'){f.paint(f.soft(p('.2,1.6 2.4,-.8 6.6,-.8 9,1.6 9,5.4 7,8.6 2.4,8.6 0,5.6')),c,{t:3.2,round:1});f.paint(f.soft(p('2.4,-2.6 4.6,-4 7,-2.6 7,.4 4.6,1.4 2.4,.4')),c,{t:3.4,round:1});return}if(s.dir==='side'){f.paint(f.soft(p('-3.4,3 -2.6,1 -.6,.4 1,2.6 .6,5 -1.6,5.6 -3.2,4.8')),c,{t:3,round:1});f.paint(f.soft(p('7.8,2 6.6,-.8 4.2,-1.8 1.6,-1 -.2,1.6 -.4,4.6 1,7 2.8,6 3.6,3.6 6,2.2')),c,{t:3.3,round:1});return}
  f.paint(f.soft(p('-2,-.6 -.8,-3 1.8,-3.4 3.4,-1.6 2.6,.8 -.6,1.4')),c,{t:3,round:1});f.paint(f.soft(p('.4,6 -.6,3 .6,-.2 4,-1.6 7.6,-1 9.4,1.8 9.2,4.8 7.8,2.6 5.6,1.4 3,2.2 1.6,4')),c,{t:3.4,round:1});const l=f.last;f.pen(p('5,-1 3,1.8'),2,l);f.pen(p('6,-.6 7.4,1.6'),2,l)}};
const BEARD={
 tache(f,s,c){const p=s.hp;if(s.dir==='side')f.paint(f.soft(p('6,6.6 9,6 9.6,7 8,8 5.6,8.4')),c,{t:3.4});else f.paint(f.soft(p('.8,7.6 3.2,6.8 5.4,6.5 7.6,6.8 9.4,7.4 8.6,8.8 6.8,8.5 5.4,7.8 3.8,8.7 1.4,8.9')),c,{t:3.4,c:.7,cast:.8})},
 full(f,s,c){const p=s.hp;const q=s.dir==='side'?'3,5.4 4.6,7 8.4,6.4 9,8.6 7.6,12 5,12.4 3,9.4':'.4,4.6 1.6,6.8 3.6,6.8 5.4,6.4 7.6,6.6 9,4.8 9.4,8 8.2,11.4 5.6,13 3,12 .8,9';f.paint(f.soft(p(q)),c,{t:3,n:.4,c:.8});const l=f.last;if(s.dir!=='side'){s.hx('4,8,0 5,8,0 6,8,1',c);f.pen(p('3.4,9.6 4,12'),1,l);f.pen(p('6.4,9.6 6,12'),1,l)}},
 long(f,s,c){const p=s.hp;const q=s.dir==='side'?'3,5 4.6,7 8.6,6.4 9.6,9 9,15 7.4,20 5.4,17 3.4,10':'.2,4.6 1.6,6.8 3.6,6.8 5.4,6.4 7.6,6.6 9.2,4.8 9.8,9 8.8,14 7.2,18 5.8,22 4.2,18.4 1.8,15 .2,9.6';f.paint(f.soft(p(q)),c,{t:3.5,n:.25,c:.7});const l=f.last;for(const k of['3,9.6 4,16','5.4,10.4 5.8,19','7.6,9.6 6.8,16'])f.pen(p(k),2,l);if(s.dir!=='side')s.hx('4,8,1 5,8,1 6,8,1',c)}};
const HAT={
 straw(f,s,c,b){const p=s.hp,B=s.dir==='back';f.paint(f.soft(p('1,0 1.6,-3 4.5,-4.2 7.6,-3 8.2,0')),c,{t:3.2,round:1});f.paint(f.poly(p('.8,-1.4 8.4,-1.4 8.6,.6 .6,.6')),b,{t:3,cast:0});f.paint(f.soft(p(B?'-3.6,2 -1,0 4.5,-.6 10,0 12.6,2 10,3.2 4.5,3.6 -1,3.2':'-3.8,1.6 -1.6,.2 4.5,-.4 10.4,.2 12.6,1.8 10,2 4.5,1.8 -1,2.4')),c,{t:3.6,v:.8,cast:1.2,n:.3});if(!B)f.shade(f.poly(p('0,2 9,2 9,2.8 0,2.8')),-.7,null)},
 wizard(f,s,c,b){const p=s.hp;f.paint(f.soft(p('.4,1 1.8,-4.4 4,-9.4 7,-13 9,-13.4 8.6,-9.6 8,-5 8.8,1')),c,{t:3,n:.25});const l=f.last;f.pen(p('4.4,-6.4 7.4,-7.4'),1,l);f.pen(p('2.6,-3 6,-4'),1,l);f.paint(f.poly(p('.4,-1.4 8.6,-1.6 8.9,.6 .2,.8')),b,{t:3,cast:0});f.paint(f.soft(p('-4.8,2.8 -2,.6 4.5,-.2 10.6,.4 13.8,2.4 13,3.2 9.6,2.4 4.5,1.9 0,2.4 -3.6,3.8')),c,{t:3.4,v:.9,cast:1.2});if(s.dir!=='back')f.shade(f.poly(p('0,2 9,2 9,3.4 0,3.4')),-1,null)},
 kepi(f,s,c,b){const p=s.hp;f.paint(f.poly(p('.6,1.6 1,-2 2,-3.2 7.4,-3.2 8.4,-2 8.6,1.6')),c,{t:3,round:1});f.paint(f.poly(p('.4,-.2 8.8,-.2 8.8,1.4 .4,1.4')),b,{t:3,cast:0});if(s.dir!=='back'){f.paint(f.soft(p('1.6,1.2 6,1 10.6,1.8 10,2.8 6,2.4 2,2.4')),'#3a2c3c',{t:3.4,cast:1.2});s.hx('5,-2,4 6,-2,3','#e0b040')}},
 helmet(f,s,c){const p=s.hp;f.paint(f.soft(p('-.2,1.4 .4,-1.8 2.8,-3.6 6.2,-3.6 8.8,-1.8 9.4,1.4')),c,{t:3,ball:[s.H.X+4.5,s.H.Y+.4,6,5]});f.paint(f.soft(p('-1.4,1.8 1,.6 8,.6 11,1.8 10,2.6 1,2.4')),c,{t:3.4,cast:1.2});if(s.dir!=='back'){f.paint(f.soft(p(s.dir==='side'?'7,-2.4 10,-2.4 10,.6 7,.6':'4,-2.6 7,-2.6 7,.6 4,.6')),'#8a94a8',{t:3});s.hx(s.dir==='side'?'9,-1,5 8,-1,5':'5,-1,5 6,-1,4 5,-2,5','#ffe9a0')}},
 cap(f,s,c){const p=s.hp;f.paint(f.soft(p('-.4,1.6 -.4,-1 2.6,-3 6.6,-2.8 9.4,-1 9.6,1.4 4.5,1')),c,{t:3.1,round:1,n:.3});f.pen(p('4.6,-2.6 4.4,.6'),2,f.last);if(s.dir!=='back')f.paint(f.soft(p(s.dir==='side'?'5,.8 9,.6 11.4,2 10,2.8 6,2.2':'3,1 8,.6 10.8,1.8 9.8,2.8 6,2.2 3.4,2.2')),c,{t:2.6,cast:1.2})},
 knit(f,s,c,b){const p=s.hp;f.paint(f.soft(p('-.2,2 .4,-1.4 3,-3.2 6.4,-3 8.8,-1 9.3,2')),c,{t:3,ball:[s.H.X+4,s.H.Y,6,5]});f.paint(f.poly(p('-.5,.6 9.5,.6 9.5,2.6 -.5,2.6')),b||c,{t:3.4,cast:1});for(const x of[1,3,5,7])s.hx(`${x},1,2 ${x},2,2`,b||c)},
 fur(f,s,c,b){const p=s.hp;f.paint(f.soft(p('0,1.6 .6,-2.4 3.4,-3.8 7,-3.4 9,-1.2 9.4,1.6')),c,{t:2.8,n:.6});f.paint(f.soft(p('-.9,2.8 -.6,0 4.5,-.6 9.8,0 10,2.8 4.5,2')),b,{t:3.2,n:1})}};

// ============================================================ 4. CLOTHES (in cloth space, so they fit thin, fat, old and small)
const W_={
 seat(f,s,c){f.paint(f.poly(s.uv('-.92,.8 .92,.8 .94,1.16 .5,1.3 0,1.2 -.5,1.3 -.94,1.16')),c,{t:2.9,c:.8})},
 shirt(f,s,c,o={}){const l=o.len||1.08;if(s.b.belly&&s.dir!=='side'){const[x,y]=s.T(0,.62),w=s.b.wa;f.paint(f.soft(s.uv('-.45,-.04 .45,-.04 .98,.03 1.03,.3 1.04,.6 1.02,.9 .8,1.12 0,1.2 -.8,1.12 -1.02,.9 -1.04,.6 -1.03,.3 -.98,.03')),c,{t:3,ball:[x-1,y-1,w*1.12,s.b.tor*.72]});return}f.paint(f.poly(s.uv(`-.5,-.04 .5,-.04 1,.03 1.04,.3 1,.62 1.02,1 1,${l} 0,${l+.05} -1.02,${l} -1,.62 -1.04,.3 -1,.03`)),c,{t:3.1,c:.8,n:.2,v:.3});const k=f.last;f.pen(s.uv('.62,.42 .3,.62'),2,k);f.pen(s.uv('-.6,.74 -.2,.86'),2,k);if(o.neck&&s.dir==='front')f.paint(f.poly(s.uv('-.42,-.06 .5,-.06 .12,.2')),o.neck,{t:2.2,cast:0,c:.4});f.last=k},
 // jacket, coat or robe. gap: how far it hangs open; len: 1.1 jacket, 1.6 coat, 2.2 greatcoat
 coat(f,s,c,o={}){const l=o.len||1.2,g=o.gap===undefined?.3:o.gap,B=s.dir==='back',z=s.dir==='side',o0=z?.72:.12*s.t,W=o.wide||1.1,k=u=>o.rag?(vnoise(u*3+9,l*7)-.5)*o.rag:0,fl=o.flap||0,L=[];
  if(B||!g){f.paint(f.poly(s.uv(`-.5,-.08 .5,-.08 ${W},.02 ${W},.3 ${W-.02},.65 ${W+.02},1 ${W+.02},${l} .55,${l+.06+k(1)} 0,${l+k(2)} -.55,${l+.07+k(3)} -${W+.02},${l} -${W+.02},1 -${W-.02},.65 -${W},.3 -${W},.02`)),c,{t:3,n:.22,v:.35,c:.85});L.push(f.last)}
  else{f.paint(f.poly(s.uv(`${o0+.1},-.08 .5,-.08 ${W},.02 ${W},.3 ${W-.02},.65 ${W+.04},1 ${W+.04+fl},${l} ${(o0+W)/2+fl},${l+.07+k(1)} ${o0+g+fl},${l-.03} ${o0+g*.8},1 ${o0+g*.5},.5`)),c,{t:2.7,n:.22,v:.3,c:.7});L.push(f.last);
   f.paint(f.poly(s.uv(`${o0-.1},-.08 -.5,-.08 -${W},.02 -${W},.3 -${W-.02},.65 -${W+.04},1 -${W+.04},${l} ${(o0-W)/2},${l+.07+k(3)} ${o0-g},${l} ${o0-g*.8},1 ${o0-g*.5},.5`)),c,{t:3.2,n:.22,v:.35,c:.8});L.push(f.last)}
  const all=f.or(...L);if(l>1.25){for(const u of[-.62,-.2,.4,.75])f.pen(s.uv(`${u},${1.12+Math.abs(u)*.1} ${u*1.12},${l-.06}`),1,all)}else{f.pen(s.uv('.8,.45 .5,.66'),1,all);f.pen(s.uv('-.8,.6 -.5,.78'),1,all)}
  if(B)f.pen(s.uv(`0,.2 .04,${Math.min(l,1)}`),2,all);else if(!g)f.pen(s.uv(`${o0},.1 ${o0+.04},${l}`),1,all);
  if(o.but&&!B&&!z)for(let i=0;i<4;i++)for(const u of o.but2?[-.3,.34]:[o0-.18]){const[x,y]=s.T(u,.24+i*.18);f.px(x|0,y|0,o.but,4)}
  if(o.trim)f.shade(f.poly(s.uv(`-1.6,${l-.1} 1.6,${l-.1} 1.6,${l+.2} -1.6,${l+.2}`)),1,all);
  if(o.collar){if(B)f.paint(f.poly(s.uv('-.62,-.12 .62,-.12 .6,.08 -.6,.08')),o.collar,{t:3.2});else{f.paint(f.poly(s.uv(`-.7,-.12 ${o0-.05},-.06 ${o0-.05},.24 -.5,.14`)),o.collar,{t:3.5,c:.5});f.paint(f.poly(s.uv(`.7,-.12 ${o0+.05},-.06 ${o0+.1},.24 .62,.14`)),o.collar,{t:2.6,c:.5})}}},
 vest(f,s,c){if(s.dir!=='front'){f.paint(f.poly(s.uv('-.8,0 .7,0 .84,.3 1,.6 1.02,1.02 -1.02,1.02 -1,.6 -.86,.3')),c,{t:3});return}f.paint(f.poly(s.uv('.36,-.04 .8,0 .9,.3 1.02,.62 1.04,1 .55,1.06 .3,.7')),c,{t:2.7});f.paint(f.poly(s.uv('-.3,-.04 -.8,0 -.9,.3 -1.02,.62 -1.04,1 -.4,1.06 -.2,.7')),c,{t:3.2})},
 belt(f,s,c,v=.86,b){f.paint(f.line(s.uv(`-1.04,${v} 0,${v+.03} 1.04,${v}`),2),c,{t:3,c:.7});if(b&&s.dir!=='back'){const[x,y]=s.T(s.dir==='side'?.6:.12*s.t,v+.02);f.px(x|0,y|0,b,5).px((x|0)+1,y|0,b,4)}},
 strap(f,s,c,bag){const k=s.dir==='back'?-1:1;f.paint(f.line(s.uv(`${-.62*k},0 ${.95*k},.98`),1.4),c,{t:3,c:.4});if(bag){const[x,y]=s.T(s.dir==='side'?-.5:1.15*k,1.06);f.paint(f.poly([[x-2.6,y-1.6],[x+2.6,y-1.4],[x+2.8,y+4],[x-2.2,y+4.4]]),bag,{t:2.8,v:.4});f.pen([[x-2.4,y+.8],[x+2.6,y+.8]],1,f.last)}},
 skirt(f,s,c,l=2.2){f.paint(f.poly(s.uv(`-.96,.78 .96,.78 1.06,1.1 1.1,${l} .5,${l+.07} 0,${l} -.55,${l+.08} -1.1,${l} -1.06,1.1`)),c,{t:2.9,n:.2,v:.35});const k=f.last;for(const u of[-.6,-.1,.35,.75])f.pen(s.uv(`${u*.8},1.1 ${u*1.05},${l-.05}`),1,k)},
 apron(f,s,c,v0=.8,l=1.8,o={}){if(s.b.belly&&s.dir==='front'){const[x,y]=s.T(0,.7);f.paint(f.soft(s.uv('-.86,.84 -.5,.95 .1,.99 .6,.95 .86,.82 .9,1.2 .84,1.7 .4,1.78 -.4,1.8 -.84,1.72 -.92,1.2')),c,{t:3.1,c:.7,v:.7,n:.15});const k=f.last;for(const q of['-.5,1.25 -.55,1.68','.02,1.3 0,1.7','.5,1.2 .56,1.66'])f.pen(s.uv(q),1,k);f.paint(f.line(s.uv('-1.04,.81 -.5,.96 .1,1 .6,.96 1.04,.79'),1.4),c,{t:3.6,c:.6});return}if(s.dir==='back'){f.paint(f.line(s.uv(`-1.02,${v0+.05} 1.02,${v0+.05}`),1.4),c,{t:3});return}const z=s.dir==='side'?.35:0,w=o.w||.72;f.paint(f.soft(s.uv(`${-w+z},${v0} 0,${v0+.03} ${w+z*.7},${v0} ${w*1.12+z*.8},${(v0+l)/2} ${w+z*.7},${l} 0,${l+.05} ${-w+z},${l} ${-w*1.1+z},${(v0+l)/2}`)),c,{t:3.3,n:.15,v:.6});const k=f.last;f.pen(s.uv(`-.3,${v0+.35} -.34,${l-.06}`),2,k);f.pen(s.uv(`.3,${v0+.3} .36,${l-.1}`),2,k);f.paint(f.line(s.uv(`-1,${v0+.02} 0,${v0+.05} 1,${v0+.02}`),1.3),c,{t:2.4,cast:.6})},
 tied(f,s,c){f.paint(f.poly(s.uv('-1.04,.86 1.04,.84 1.14,1.2 1.16,1.66 .5,1.6 .3,1.24 -.3,1.24 -.55,1.56 -1.18,1.56 -1.12,1.2')),c,{t:3,n:.15,v:.3});const k=f.last;f.pen(s.uv('-.8,1.1 -.86,1.5'),1,k);f.pen(s.uv('.76,1.1 .84,1.58'),1,k);f.paint(f.line(s.uv('-1.04,.9 1.04,.9'),2),c,{t:3.4,cast:.6});if(s.dir==='front'){f.paint(f.line(s.uv('.1,1 .3,1.36 .24,1.7'),2.4,1.8),c,{t:3.4});f.paint(f.line(s.uv('-.05,1 -.24,1.5'),2.4,1.8),c,{t:3.7})}},
 scarf(f,s,c,o={}){const[x,y]=s.neck;f.paint(f.soft([[x-4.8,y-.4],[x-2,y-1.6],[x+2.4,y-1.6],[x+4.8,y-.2],[x+4.4,y+2.2],[x,y+3.2],[x-4.6,y+2]]),c,{t:3.2,n:.2});f.pen([[x-3.6,y+.6],[x+.4,y+1.6],[x+3.6,y+.4]],1,f.last);if(!o.short&&s.dir!=='side'){const X=x+(s.dir==='back'?2:-2*s.t);f.paint(f.poly([[X-1.6,y+2],[X+1.6,y+2],[X+1.8,y+10],[X-1.6,y+9.4]]),c,{t:3.3});f.pen([[X-1.6,y+7.6],[X+1.8,y+7.8]],1,f.last)}},
 shawl(f,s,c,o={}){f.paint(f.soft(s.uv('-.5,-.14 .5,-.14 1.14,.06 1.36,.5 1.24,.86 .8,.7 .3,.92 0,1.02 -.4,.86 -.9,.74 -1.28,.8 -1.36,.44 -1.12,.06')),c,{t:3.1,n:.25,v:.4});const k=f.last;for(const q of['-.7,.1 -.95,.68','-.1,.12 -.2,.8','.5,.1 .75,.66'])f.pen(s.uv(q),1,k);if(o.edge)for(const[x,y]of s.uv('-1.1,.8 -.7,.8 -.3,.92 .1,1 .5,.86 .95,.78 1.24,.88'))f.px(x|0,y|0,o.edge,4)},
 fur(f,s,c){f.paint(f.soft(s.uv('-.5,-.2 .5,-.2 1.2,-.02 1.42,.34 1.05,.42 .7,.34 .35,.5 0,.36 -.35,.5 -.7,.36 -1.1,.46 -1.42,.32 -1.2,-.02')),c,{t:3.1,n:1,v:.5})}};

// ============================================================ 5. PROPS (held at a hand, or worn on the back). Plain working things.
const rod=(f,h,top,dx,c)=>f.paint(f.line([[h[0]+dx,GY-top],h,[h[0]-dx*.7,GY]],1.7),c,{t:3.2,c:.5});
const PROP={
 hoe(f,h){rod(f,h,44,.6,'#9a6434');const x=h[0]+.6,y=GY-44;f.paint(f.poly([[x-1.4,y-1.6],[x+1.4,y-1.6],[x+1.2,y+.8],[x-4,y+3.4],[x-6.4,y+2.4],[x-5,y]]),'#97a0b4',{t:3.3})},
 lantern(f,h){const[x,y]=h;f.paint(f.line([[x,y+1],[x,y+3]],1),'#4a3a44',{t:2,c:0});f.paint(f.poly([[x-2,y+3],[x+2,y+3],[x+2.8,y+4.6],[x+2.6,y+9.6],[x-2.6,y+9.6],[x-2.8,y+4.6]]),'#5a4450',{t:2.4});f.paint(f.poly([[x-1.8,y+4.8],[x+1.8,y+4.8],[x+1.8,y+8.6],[x-1.8,y+8.6]]),'#ffc84a',{t:4.3,c:.5,cast:0})},
 staff(f,h){rod(f,h,49,-.8,'#8a5836');const x=h[0]-.8,y=GY-49;f.paint(f.soft([[x-1.8,y+3],[x-2.2,y],[x,y-2],[x+2.2,y],[x+1.8,y+3]]),'#8a5836',{t:3.2,round:1})},
 cane(f,h){f.paint(f.line([h,[h[0]+.4,GY]],1.6),'#7a4830',{t:3.1,c:.5});f.paint(f.line([[h[0]-1.8,h[1]-.6],[h[0]+1.4,h[1]-.6]],1.6),'#7a4830',{t:3.4,c:.4})},
 stick(f,h){f.paint(f.line([[h[0]+.8,h[1]-9],h,[h[0]-.6,GY]],1.4),'#94602e',{t:3.2,c:.4})},
 pot(f,h){const[x,y]=h,g='#5f9a3c';f.paint(f.poly([[x-2.8,y-4.4],[x+2.8,y-4.4],[x+2,y],[x-2,y]]),'#b8623a',{t:3.1});f.shade(f.poly([[x-4,y-5],[x+4,y-5],[x+4,y-3.4],[x-4,y-3.4]]),.8);f.paint(f.line([[x,y-4],[x+.4,y-9]],1.1),g,{t:2.6,c:0});f.paint(f.soft([[x,y-8.6],[x-2.4,y-11.4],[x-4.6,y-10.6],[x-3,y-8.4]]),g,{t:3.6});f.paint(f.soft([[x+.6,y-9],[x+2.4,y-12.4],[x+4.6,y-11.8],[x+3.4,y-9.2]]),g,{t:3})},
 basket(f,h){const[x,y]=h;f.paint(f.not(f.line([[x,y+4],[x,y+4.01]],8.4),f.or(f.line([[x,y+4],[x,y+4.01]],6),f.poly([[x-6,y+5],[x+6,y+5],[x+6,y+10],[x-6,y+10]]))),'#94602e',{t:3,c:.3});f.paint(f.soft([[x-4.6,y+4.6],[x-1,y+3],[x+3,y+3.2],[x+4.6,y+5],[x,y+6.6]]),'#5f9a3c',{t:3.4,n:.8});f.dots('#d8553a',`${x-2|0},${y+4|0},4 ${x+2|0},${y+4|0},4`);f.paint(f.soft([[x-5.4,y+5.4],[x+5.4,y+5.4],[x+4.6,y+10],[x,y+10.6],[x-4.4,y+10]]),'#b88242',{t:3.2,round:1});f.pen([[x-4.6,y+7.6],[x+4.6,y+7.6]],1,f.last)},
 bow(f,h,sd=-1){const[x,y]=h,a=y-22,b=Math.min(GY,y+22),X=Math.floor(x-sd*3.6)+.5;f.paint(f.line([[x-sd*3.6,a],[x-sd*.2,a+8],[x+sd*.6,y],[x-sd*.2,b-8],[x-sd*3.6,b]],1.2,2.1,2.4,2.1,1.2),'#a4602e',{t:3.2,c:.7});f.paint(f.line([[X,a+1],[X,b-1]],1),'#e0d2b0',{t:3.4,c:0,cast:0})},
 quiver(f,s,k=1){const[x,y]=s.T(k*.75,.1),q=(a,b)=>[x+k*a,y+b];for(const[a,b]of[[1.6,-8.4],[3.8,-7.4],[5,-5]]){f.paint(f.line([q(0,2),q(a,b)],1),'#c89a5a',{t:3,c:0});const[X,Y]=q(a,b).map(Math.floor);f.dots('#d8c4a0',`${X},${Y},4 ${X},${Y-1},5 ${X+1},${Y},2`)}f.paint(f.poly([q(-1.8,-3),q(3.6,-1),q(-2,15),q(-6.4,13)]),'#7a4a30',{t:3});f.shade(f.line([q(-2.2,-.6),q(3,1.2)],1.1),1.2)},
 pick(f,h){const[x,y]=h,X=x+6,Y=y-15;f.paint(f.line([[x-3,y+7],[x,y],[X,Y]],1.7),'#a4672e',{t:3.2,c:.5});f.paint(f.soft([[X-7.6,Y-2],[X-3,Y-3.4],[X+1.4,Y-2.8],[X+5.4,Y+.6],[X+7.4,Y+5.6],[X+3.8,Y+2.4],[X,Y+.6],[X-3.6,Y-.6]]),'#97a0b4',{t:3.4})},
 guitar(f,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy),u=[dx/n,dy/n],v=[-u[1],u[0]],q=(i,j)=>[a[0]+u[0]*i+v[0]*j,a[1]+u[1]*i+v[1]*j];f.paint(f.line([q(2,0),q(n+3,0)],2),'#5a3426',{t:3,c:.5});f.paint(f.line([q(n+2.6,0),q(n+5.4,0)],2.8),'#5a3426',{t:2.6});f.paint(f.soft([q(5,0),q(4,3.2),q(1,3),q(-1,2.8),q(-4,4.8),q(-7.6,3.4),q(-8.6,0),q(-7.6,-3.4),q(-4,-4.8),q(-1,-2.8),q(1,-3),q(4,-3.2)]),'#c07a34',{t:3.2,round:1});f.paint(f.soft([q(1.6,-1.3),q(1.6,1.3),q(-.8,1.3),q(-.8,-1.3)]),'#4a2820',{t:1,cast:0,c:0});f.paint(f.line([q(-5,0),q(n+2,0)],.75),'#d8b888',{t:3.4,c:0,cast:0})}};
