// ---------- 2. SKELETON. Ground point (48,74). Everything hangs on joints; hands and feet are targets, elbows and knees are solved.
const GX=48,GY=74,V=(x,y)=>[x,y],add=(a,x,y)=>[a[0]+x,a[1]+y],mid=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k)];
const ik=(a,b,l1,l2,s)=>{const dx=b[0]-a[0],dy=b[1]-a[1],d=clamp(Math.hypot(dx,dy),.5,l1+l2-.05),q=Math.atan2(dy,dx),k=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));return[a[0]+Math.cos(q+k*s)*l1,a[1]+Math.sin(q+k*s)*l1]};
const BODY={leg:21.8,tor:12.2,neck:2.2,sh:6.2,ch:5.6,wa:4.5,hi:5,belly:0,stoop:0,up:6.6,fo:6.4,lw:5,aw:3.8};
// one walking foot over half steps: x, lift, roll. Frames 0..3 use every other row, 0.5 steps give a smoother eight.
const WALK=[[7,0,-.35],[4,0,0],[1,0,0],[-3,-.2,.12],[-6.5,-1.4,.55],[-5.4,-3.2,.6],[-1.5,-3.6,.45],[4,-2,.05]];
const step=fr=>{const u=((fr%4)+4)%4*2,i=u|0,a=WALK[i],b=WALK[(i+1)%8];return a.map((v,k)=>lerp(v,b[k],u-i))};
// p = the pose: hip/chest/lean shifts, tS/tH tilt, fL/fR feet, hL/hR hands from the ground point, aL/aR hands from the shoulder (13 = arm's length), dy = hips lower
function skel(L,dir,fr,p={}){const b={...BODY,...L.body},walk=fr!=null,s={b,dir,fr,walk,p},side=dir==='side',back=dir==='back',ks=b.leg/21,seat=p.seat;
 const ph=walk?fr*Math.PI/2:0,bob=walk?-(1-Math.abs(Math.cos(ph)))*1.1+(p.dy||0):p.dy||0,hx=p.hip||0,hy=seat!=null?seat+1.6:b.leg-bob;
 const hip=V(GX+hx+(seat!=null&&side?-3.4:0),GY-hy),lean=(p.lean||0)+(side?b.stoop*1.1+(walk?.8:0):0);
 const top=V(hip[0]-hx+(p.chest||0)+lean,GY-hy-b.tor+(b.stoop*.4)+Math.abs(p.lean||0)*.3);s.hip=hip;s.top=top;s.tS=p.tS||0;s.tH=p.tH||0;
 // cloth space: u across the body (-1..1), v down it (0 shoulder, 1 hip, more = skirt)
 const F=b.flare||2.4,hi=back&&b.belly?b.hi*.86:b.hi,fw=side?[[0,b.sh*.3+1.9],[.25,b.ch*.3+2.4],[.62,3.6+b.belly*.55],[1,3.9+b.belly*.35],[2.6,4.4+F]]:[[0,b.sh-1.1],[.22,b.ch],[.62,b.wa],[1,hi],[2.6,hi+F]];
 const wd=v=>{for(let i=1;i<fw.length;i++)if(v<=fw[i][0]||i===fw.length-1){const[a,c]=fw[i-1],[d,e]=fw[i];return lerp(c,e,(v-a)/(d-a))}};
 const lap=seat!=null&&side,LT=8.4*ks,drop=seat!=null?(seat+1.6)/b.leg*.86:1;
 const stride=side&&walk?Math.abs(Math.cos(ph))*3.4*ks:0;
 s.T=(u,v)=>{const k=Math.min(v,1),w=wd(v)+(v>1?stride*Math.min(1,v-1):0);if(lap&&v>1){const d=(v-1)*b.tor,a=d<LT?Math.min(1,d/3)*1.57:Math.max(0,1.57-(d-LT)/3);const c=d<LT?[hip[0]+d,hip[1]]:[hip[0]+LT,hip[1]+(d-LT)*.8];return[c[0]+u*w*Math.cos(a)*.8,c[1]-u*w*Math.sin(a)*.62]}
  const c=[lerp(top[0],hip[0],k)+(v>1?(p.sway||0)*(v-1)*4+(side&&walk?-(v-1):0):0),v>1?hip[1]+(v-1)*b.tor*drop:lerp(top[1],hip[1],v)],x=u*w+(side?b.belly*.5*Math.sin(clamp(v,0,1.3)/1.3*Math.PI):0);return[c[0]+x,c[1]+x*Math.tan(lerp(s.tS,s.tH,k))+(v<.3?(side?u*u*1.2-1.2:u*u*2.1)*(1-v/.3):0)]};
 s.uv=q=>{const P=Fig.pts(q);if(!lap)return P.map(([u,v])=>s.T(u,v));const o=[];P.forEach((a,i)=>{o.push(a);const c=P[i+1];if(c&&Math.max(a[1],c[1])>1&&Math.abs(a[1]-c[1])>.2)for(let j=1;j<6;j++)o.push(mid(a,c,j/6))});return o.map(([u,v])=>s.T(u,v))};
 s.neck=add(top,0,-.6);s.head=V(Math.round(top[0]+(p.hx||0)+(side?1.2+b.stoop*1.3:b.stoop*(L.turn||1)*.9)),Math.round(top[1]-b.neck+b.stoop*.9+(p.hy||0)+(side?1:0)));
 const lg=(i,sd)=>{const hs=Math.min(b.hi*.5,3.7),h=side?add(hip,i?-.4:.4,.6):add(hip,sd*hs,.6+sd*Math.tan(s.tH)*2),len=b.leg-2.6;let ft,roll=0,knee;
  const t=i?p.fR:p.fL;if(seat!=null){if(side){ft=V(hip[0]+LT+(i?1.2:-.6)+(t?t[0]:0),GY-(p.fy||0))}else{ft=V(GX+sd*(hs+.6),GY+(back?-1.4:.4)-(p.fy||0));knee=V(GX+sd*(hs+1.1),hip[1]+(back?1:2.4))}}
  else if(side){const q=t?t:walk?step(fr+(i?2:0)):[i?-1.6:1.4,0,0];ft=V(GX+q[0]*ks,GY+(q[1]||0)*ks);roll=q[2]||0}
  else if(t)ft=V(GX+t[0],GY+t[1]);else{const sp=Math.min(b.hi*.62+.3,hs+1.4);if(walk){const q=step(fr+(i?2:0)),d=back?(q[0]+6.5)/13.5:(7-q[0])/13.5;ft=V(GX+sd*sp*.92,GY-d*1.7*ks+q[1]*.62*ks)}else ft=V(GX+sd*sp,GY-(i?.6:0))}
  const an=add(ft,side?-Math.sin(roll):0,-2.6),dl=Math.hypot(an[0]-h[0],an[1]-h[1]),sl=side?Math.max(dl/2+.15,len*.5+.1):dl/2+(i?.08:.02),kn=knee||ik(h,an,sl,sl,side?-1:sd>0?-1:1);return{h,kn,an,ft,roll}};
 s.legL=lg(0,-1);s.legR=lg(1,1);
 // arms. L is the one on the left of the picture; in side view L is near, R is far
 const ka=(b.up+b.fo)/13,am=(i,sd)=>{const S=side?add(top,i?.8:-.4,2.2):s.T(sd*1.02,.13);let H=i?p.hR:p.hL;const A=i?p.aR:p.aL;if(A)H=add(S,A[0]*ka,A[1]*ka);else if(H)H=V(GX+H[0],GY+H[1]);
  else if(side){const sw=walk?-4.5*Math.cos(ph)*(i?-1:1):0;H=add(S,sw+1,b.up+b.fo-1-Math.abs(sw)*.22)}else{const sw=walk?1.6*Math.cos(ph)*(i?-1:1)*(back?-1:1):0;H=add(S,sd*1.7,b.up+b.fo-1.2+sw)}
  const d=Math.hypot(H[0]-S[0],H[1]-S[1]),mx=b.up+b.fo;if(d>mx)H=mid(S,H,mx/d);
  let E=ik(S,H,b.up,b.fo,side?1:-sd);if(!side){const E2=ik(S,H,b.up,b.fo,sd),q=e=>e[1]+(e[0]-S[0])*sd*.75;if(q(E2)>q(E))E=E2}return{S,E,H}};
 s.armL=am(0,-1);s.armR=am(1,1);s.t=side?1:(L.turn||1);return s}

// ---------- 3. LIMBS
const INK='#2e1626';
const boot=(f,g,m,d,o={})=>{const[x,y]=g.ft,c=Math.cos(g.roll||0),s=Math.sin(g.roll||0),R=P=>P.map(([a,b])=>[x+a*c-b*s,y+a*s+b*c]),k=(o.k||1)*(o.wide||1),h=4.4;if(f.shoe&&!o.bare){shoeOn(f,g,f.shoe,d,o);return}if(o.bare){bareFoot(f,R,m,d,k,o);return}
 f.paint(f.poly(R((d?[[-2.2,-h],[2.2,-h],[2.4,-2.8],[4.8,-1.8],[5,0],[-2.4,0]]:[[-2.2,-h],[2.2,-h],[2.6,-2],[2.4,.4],[-2.4,.4],[-2.6,-2]]).map(([a,b])=>[a*(d||1)*k,b]))),m,{t:o.t||2.8,v:.4});f.shade(f.poly(R([[-6,-.9],[6,-.9],[6,1.2],[-6,1.2]])),-1.3)};
// no boots: an ankle, a heel, a low arch and a line of toes. sole 2 is dark and thick
const bareFoot=(f,R,m,d,k,o)=>{const D=d||1;f.paint(f.poly(R((d?[[-1.5,-4.4],[1.5,-4.4],[2,-2.6],[4.6,-1.4],[5,0],[-2,0]]:[[-1.5,-4.4],[1.5,-4.4],[2.2,-1.6],[2.2,.4],[-2.2,.4],[-2.2,-1.6]]).map(([a,b])=>[a*D*(b>-3?k:1),b]))),m,{t:(o.t||2.8)+.4,v:.3,c:.7});const l=f.last;if(o.bare===2)f.shade(f.poly(R([[-8,-.9],[8,-.9],[8,1.2],[-8,1.2]])),-1.9,l);if(d)f.pen(R([[3.2*D*k,-1.3],[3*D*k,-.3]]),1.6,l)};
const leg=(f,s,g,m,o={})=>{const w=s.b.lw*(o.w||1);f.paint(f.line([g.h,g.kn,g.an],w,w*.8,w*(o.wide?.95:.68)),m,{t:o.t||3,v:.2,n:.18,c:.8});const c=f.last,[x,y]=g.kn;f.pen([[x-w*.1,y+.6],[x+w*.4,y-.4]],1,c);f.pen([[g.an[0]-1.4,g.an[1]-1.6],[g.an[0]+.6,g.an[1]-1]],1,c)};
const HAND={rest:['.44','443','.32'],grip:['454','343','232'],flat:['4443','3332'],fist:['44','33'],open:['.4.','443','343'],none:null};
const hand=(f,h,sk,k='rest',fl)=>{let r=HAND[k];if(!r)return;if(fl)r=r.map(q=>[...q].reverse().join(''));f.map(Math.round(h[0]-r[0].length/2),Math.round(h[1]-1),r,mat(sk))};
// sleeve: {col, roll: bare from here (0 elbow .. 1 hand, negative = short sleeve), w: extra width, cuff, glove, pat}
const arm=(f,s,a,sl,sk,o={})=>{const w=s.b.aw,t=o.t||3,ro=sl.roll;if(ro!=null){const e=a.E,m=ro>=0?mid(a.E,a.H,ro):mid(a.E,a.S,-ro);f.paint(f.line([ro>=0?e:a.S,e,a.H],w*(ro>=0?.74:.84),w*.74,w*.62),sk,{t,c:.7});f.paint(ro>=0?f.line([a.S,e,m],w+.3,w,w+.2):f.line([a.S,m],w+.4,w+.6),sl.col,{t,n:.15,c:.8,v:.2})}
 else{f.paint(f.line([a.S,a.E,a.H],w+(sl.w||0)*.4+.4,w+(sl.w||0)*.7,w*.86+(sl.w||0)),sl.col,{t,n:.15,c:.8,v:.2});if(sl.pat)pattern(f,f.last,sl.pat);if(sl.cuff)f.paint(f.line([mid(a.E,a.H,.8),a.H],w*.9+(sl.w||0)),sl.cuff,{t,cast:0})}
 const[x,y]=a.E;f.pen([[x-1.2,y-.4],[x+.8,y+.8]],1,f.last);if(!f.xf){const L=s.L;if(L&&L.ad){armOn(f,a,L,sl,t);handOn(f,a.H,L,sl.glove||sk,o.hand||'rest',o.fl)}else hand(f,a.H,sl.glove||sk,o.hand,o.fl)}};
// woven patterns: pat = [kind, colour]. They only recolour, so the folds stay
const pattern=(f,k,[kind,c])=>{const R=mat(c),w=f.w,K=Math.max(1,Math.round(f.k)),[a,b,x1,y1]=k.b;for(let y=b;y<=y1;y++)for(let x=a;x<=x1;x++){const i=y*w+x;if(!k[i]||!f.m[i])continue;const X=((f.xf?x+Math.round(f.xf.ox*f.xf.k):x)/K|0)+400,Y=((f.xf?y+Math.round(f.xf.oy*f.xf.k):y)/K|0)+400;
 const on=kind==='bars'?X%4<2:kind==='stripe'?Y%4===1:kind==='wide'?Y%6<3:kind==='pin'?X%3===0:kind==='check'?(X%4===0||Y%4===0):kind==='dots'?(Y%3===0&&(X+(Y%6?2:0))%4===0):kind==='band'?false:0;if(on)f.m[i]=R}};
