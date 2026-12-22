'use strict';
// ---------- people, as the game draws them. Built from ../one-plant-styles/AD-source by build.sh, so change them there. StyleAD.lean is the one dial: -1 plainer .. 0 .. 1 longer and grander.
const StyleAD=(()=>{
// ---------- 1. THE BRUSH. Every person is a stack of cloth, limb and prop shapes. A shape is a mask of pixels; it gets a six-tone ramp
// (0 deep violet shadow .. 5 sunlit) and a rounded light from the upper left, then folds, planes and shadows are cut into it.
const M_={},RGB={};const rgbOf=h=>RGB[h]||(RGB[h]=hex(h).map(Math.round));
const mat=h=>M_[h]||(M_[h]=(()=>{const c=hex(h),l=(c[0]*.3+c[1]*.55+c[2]*.15)/255,s=(q,a)=>{const v=hex(q),m=(v[0]+v[1]+v[2])/3;return rgb(...v.map(x=>m+(x-m)*a))};
 return[mix(s(h,1.2),'#170a24',l>.6?.7:.76),s(mix(h,'#2a1240',l>.6?.5:.55),1.2),s(mix(h,'#3c1a48',.28),1.12),h,mix(h,'#ffdc92',.24),mix(h,'#fff0c2',.48)]})());
class Fig{
 constructor(w,h,xf){this.w=w;this.h=h;const n=w*h;this.m=new Array(n).fill(null);this.t=new Float32Array(n);this.nx=new Float32Array(n);this.keep=new Uint8Array(n);this.L=0;this.last=null;
  this.xf=xf||null;this.k=xf?xf.k:1;this.nk=xf?xf.k*.75:1} // xf {k,ox,oy}: everything k times as large, for the portraits
 static pts(s){return typeof s==='string'?s.trim().split(/\s+/).map(p=>p.split(',').map(Number)):s}
 P(s){const q=this.xf;return q?Fig.pts(s).map(([x,y])=>[(x-q.ox)*q.k,(y-q.oy)*q.k]):Fig.pts(s)}
 new(x0,y0,x1,y1){const k=new Uint8Array(this.w*this.h);k.b=[clamp(Math.floor(x0),0,this.w-1),clamp(Math.floor(y0),0,this.h-1),clamp(Math.ceil(x1),0,this.w-1),clamp(Math.ceil(y1),0,this.h-1)];return k}
 poly(s,raw){const P=raw?s:this.P(s);let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const[x,y]of P){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}const k=this.new(a,b,c,d),[x0,y0,x1,y1]=k.b,w=this.w,X=[];
  for(let y=y0;y<=y1;y++){X.length=0;const Y=y+.5;for(let i=0,j=P.length-1;i<P.length;j=i++){const[p,q]=P[i],[r,t]=P[j];if((q>Y)!==(t>Y))X.push((r-p)*(Y-q)/(t-q)+p)}X.sort((m,n)=>m-n);for(let i=0;i+1<X.length;i+=2)for(let x=Math.max(x0,Math.ceil(X[i]-.5));x<=x1&&x+.5<X[i+1];x++)k[y*w+x]=1}return k}
 // a closed soft curve through the points
 soft(s){const P=this.P(s),n=P.length,o=[];for(let i=0;i<n;i++){const[a,b,c,d]=[P[(i+n-1)%n],P[i],P[(i+1)%n],P[(i+2)%n]];for(let q=0;q<6;q++){const t=q/6,f=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t);o.push([f(0),f(1)])}}return this.poly(o,1)}
 line(s,...W){const P=this.P(s);return this.rib(P,W.map(v=>v*this.k))}
 rib(P,w){if(w.length<2)w=[w[0],w[0]];const n=P.length-1,g=i=>{const u=i/n*(w.length-1),k=Math.min(w.length-2,u|0);return lerp(w[k],w[k+1],u-k)},m=Math.max(...w)/2;let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const[x,y]of P){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}
  const k=this.new(a-m,b-m,c+m,d+m),[x0,y0,x1,y1]=k.b;for(let i=0;i<n;i++){const[p,q]=P[i],[r,t]=P[i+1],dx=r-p,dy=t-q,L=dx*dx+dy*dy||1;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const j=y*this.w+x;if(k[j])continue;const X=x+.5-p,Y=y+.5-q,u=clamp((X*dx+Y*dy)/L);if(Math.hypot(X-dx*u,Y-dy*u)<=g(i+u)/2)k[j]=1}}return k}
 or(...k){const o=this.new(0,0,this.w,this.h);o.b=[0,1,2,3].map(i=>Math[i<2?'min':'max'](...k.map(m=>m.b[i])));for(const m of k)for(let i=0;i<m.length;i++)if(m[i])o[i]=1;return o}
 and(a,b){const o=a.slice();o.b=a.b;for(let i=0;i<o.length;i++)if(!b[i])o[i]=0;return o}
 not(a,b){const o=a.slice();o.b=a.b;for(let i=0;i<o.length;i++)if(b[i])o[i]=0;return o}
 // t tone, c roundness, v lighter above, n uneven cloth, cast shadow on what is below it, ball round light
 paint(k,m,o={}){const{w,h}=this,R=typeof m==='string'?mat(m):m,T=o.t===undefined?3:o.t,c=o.c===undefined?1:o.c,cast=o.cast===undefined?1:o.cast,[bx,by,cx,cy]=k.b,nk=this.nk;this.L++;let y0=h,y1=0;
  for(let y=by;y<=cy;y++)for(let x=bx;x<=cx;x++)if(k[y*w+x]){y0=Math.min(y0,y);y1=y;break}
  if(cast)for(let y=by;y<=Math.min(h-1,cy+1);y++)for(let x=bx;x<=Math.min(w-1,cx+1);x++){const i=y*w+x;if(k[i]||!this.m[i])continue;if(y&&k[i-w]||x&&y&&k[i-w-1]||x&&k[i-1])this.t[i]-=cast}
  for(let y=y0;y<=y1;y++){let x=bx;while(x<=cx){if(!k[y*w+x]){x++;continue}let r=x;while(r+1<=cx&&k[y*w+r+1])r++;const n=r-x+1;for(let q=x;q<=r;q++){const i=y*w+q,u=(q-x+.5)/n;
    let v=n===1?0:n===2?(q===x?.5:-.9):n===3?[.7,0,-1.1][q-x]:n===4?[.6,.6,-.2,-1.2][q-x]:u<.1?.35:u<.4?1:u<.62?.05:u<.84?-1:-1.7;
    if(o.round){if(!k[i-w])v+=.6;if(!k[i+w])v-=.8}
    const g=y1>y0?(y-y0)/(y1-y0):0;v=T+v*c+(o.v||0)*(.5-g)*2;if(o.n)v+=(vnoise(q/2.3/nk+this.L*7,y/3.1/nk+this.L*3)-.5)*2*o.n;
    if(o.ball){let[a,b,rx,ry]=o.ball;if(this.xf){[[a,b]]=this.P([[a,b]]);rx*=this.k;ry*=this.k}const p=(q+.5-a)/rx,s=(y+.5-b)/ry,d=Math.min(.97,p*p+s*s),z=Math.sqrt(1-d),l=-.55*p-.6*s+.58*z;v=T+(l>.9?2:l>.62?1:l>.25?0:l>-.12?-1:-2)}
    this.keep[i]=0;this.m[i]=R;this.t[i]=v;this.nx[i]=(u*2-1)*.55*c}x=r+1}}
  this.last=k;return k}
 // tone change inside a shape (default: the last one)
 shade(k,d,clip){clip=clip===undefined?this.last:clip;const[a,b,c,e]=k.b;for(let y=b;y<=e;y++)for(let x=a;x<=c;x++){const i=y*this.w+x;if(k[i]&&this.m[i]&&(!clip||clip[i]))this.t[i]+=d}return this}
 // another colour inside a shape, light and folds kept
 dye(k,m,clip){const R=typeof m==='string'?mat(m):m;for(let i=0;i<k.length;i++)if(k[i]&&this.m[i]&&(!clip||clip[i]))this.m[i]=R;return this}
 raw(x,y,m,t=3){if(x<0||y<0||x>=this.w||y>=this.h)return this;const i=y*this.w+x;if(!this.m[i])this.nx[i]=0;this.m[i]=typeof m==='string'?mat(m):m;this.t[i]=t;this.keep[i]=1;return this}
 px(x,y,m,t=3){if(!this.xf)return this.raw(x,y,m,t);const q=this.xf,a=(x-q.ox)*q.k,b=(y-q.oy)*q.k,R=typeof m==='string'?mat(m):m;for(let j=Math.round(b);j<Math.round(b+q.k);j++)for(let i=Math.round(a);i<Math.round(a+q.k);i++)this.raw(i,j,R,t);return this}
 dots(m,s){for(const p of s.trim().split(/\s+/)){const[x,y,t]=p.split(',').map(Number);this.px(Math.round(x),Math.round(y),m,t===undefined?3:t)}return this}
 // small hand-set pixel map in one ramp, digits are tones
 map(x0,y0,rows,R){const put=[],k=new Uint8Array(this.w*this.h),w=this.w;rows.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]!=='.'){put.push([x0+i,y0+j,R,+r[i]]);k[(y0+j)*w+x0+i]=1}});if(!this.xf)for(let y=Math.max(1,y0);y<=Math.min(this.h-1,y0+rows.length);y++)for(let x=Math.max(1,x0);x<=Math.min(w-1,x0+rows[0].length);x++){const i=y*w+x;if(!k[i]&&this.m[i]&&(k[i-w]||k[i-w-1]))this.t[i]-=1.1}for(const p of put)this.px(...p);return this}
 // a pen stroke on what is already there: one pixel wide, sets a dark tone
 pen(s,t=1,clip,wd){const l=this.rib(this.P(s),[wd||(this.xf?1.3:1.1)]),[a,b,c,e]=l.b;for(let y=b;y<=e;y++)for(let x=a;x<=c;x++){const i=y*this.w+x;if(l[i]&&this.m[i]&&(!clip||clip[i])){this.t[i]=Math.min(this.t[i],t);this.keep[i]=1}}return this}
 // lonely pixels join their neighbours, so tones sit in clean clusters
 clean(){const{w,h,m,keep}=this,n=w*h,q=new Int8Array(n);for(let i=0;i<n;i++)q[i]=clamp(Math.round(this.t[i]),0,5);for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x,R=m[i];if(!R||keep[i])continue;const N=[];let same=0;for(const j of[i-1,i+1,i-w,i+w])if(m[j]===R){if(q[j]===q[i]){same=1;break}N.push(q[j])}if(same||N.length<3)continue;N.sort();q[i]=N[N.length>>1]}return q}
 // lying down: a quarter turn, head to the right, so the light that came from the left now comes from above
 turned(){const o=new Fig(this.h,this.w);for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++){const i=y*this.w+x,j=x*o.w+(this.h-1-y);o.m[j]=this.m[i];o.t[j]=this.t[i];o.keep[j]=this.keep[i]}return o}
 // Soft drawn line. Shadow side: the deepest colour of what it holds. Lit side: thinner, warmer, and it breaks where light eats it.
 // ground: the row people stand on. The picture always reaches it, so the feet never jump between frames; foot = rows that hang below it
 done(ground){const{w,h}=this,q=this.clean(),m=this.m,M=(x,y)=>x>=0&&y>=0&&x<w&&y<h?m[y*w+x]:null;let b=0,a=h,l=w,r=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(m[y*w+x]){b=Math.max(b,y);a=Math.min(a,y);l=Math.min(l,x);r=Math.max(r,x)}a=Math.max(0,a-1);b=Math.min(h-1,b+1);l=Math.max(0,l-1);r=Math.min(w-1,r+1);if(ground)b=Math.max(b,ground);if(this.xf){a=l=0;b=h-1;r=w-1}
  const cx=this.cx===undefined?(l+r+1)>>1:this.cx,hw=Math.max(cx-l,r+1-cx),W=hw*2,H=b-a+1,c=new ImageData(W,H),n=new ImageData(W,H),C=c.data,N=n.data;
  for(let y=a;y<=b;y++)for(let x=l;x<=r;x++){const i=y*w+x,k=((y-a)*W+x-cx+hw)*4;let v;if(m[i])v=m[i][q[i]];else{const up=M(x,y-1)||M(x-1,y);if(up)v=up.ln||(up.ln=mix(up[0],up[1],.12));else{const d=M(x+1,y)||M(x,y+1);if(!d||vnoise(x/3.3+9,y/3.3+4)>.66)continue;v=d.lt||(d.lt=mix(d[1],d[0],.25))}}
   const p=rgbOf(v);C[k]=p[0];C[k+1]=p[1];C[k+2]=p[2];C[k+3]=255;N[k]=(this.nx[i]*.45+.5)*255;N[k+1]=117;if(m[i]&&m[i]===M_['#ffc84a'])N[k+2]=210;else if(m[i]&&m[i]===M_['#ffd488'])N[k+2]=130;N[k+3]=255}
  return{w:W,h:H,c,n,foot:ground?b-ground:0}}
}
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
  const t=i?p.fR:p.fL;if(seat!=null){if(side){ft=V(hip[0]+LT+(i?1.2:-.6)+(t?t[0]:0),GY)}else{ft=V(GX+sd*(hs+.6),GY+(back?-1.4:.4));knee=V(GX+sd*(hs+1.1),hip[1]+(back?1:2.4))}}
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
const boot=(f,g,m,d,o={})=>{const[x,y]=g.ft,c=Math.cos(g.roll||0),s=Math.sin(g.roll||0),R=P=>P.map(([a,b])=>[x+a*c-b*s,y+a*s+b*c]),k=(o.k||1)*(o.wide||1),h=4.4;if(o.bare){bareFoot(f,R,m,d,k,o);return}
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
 const on=kind==='stripe'?Y%4===1:kind==='wide'?Y%6<3:kind==='pin'?X%3===0:kind==='check'?(X%4===0||Y%4===0):kind==='dots'?(Y%3===0&&(X+(Y%6?2:0))%4===0):kind==='band'?false:0;if(on)f.m[i]=R}};
// ---------- 4. HEAD. A 9 x 10 box; features are placed for a head turned to the right and mirrored for the left.
function neck(f,s,L){const X=s.head[0]-4,nk=s.neck,back=s.dir==='side'?-.8:0,F=L.face||{};f.paint(f.line([[nk[0],nk[1]+2.4],[X+(s.t>0?3.8:4.2)+back,s.head[1]-2]],(F.wide?5.4:F.soft?3.2:3.8)*(L.nk||1)),L.skin,{t:2,c:.6})}
// the box is drawn 9 x 10 and squeezed to 8 x 9, so heads stay small on the body
const qx=x=>x<=4?x:x>=5?x-1:4,qy=y=>y<0?1.9+y*1.05:y<3?1.9+y*.367:y;
const JAW={normal:'1,1.4 3,0 6,0 8.2,1.4 8.8,4.4 8.5,7.4 7,9.8 4.4,9.9 1.6,8 .4,4.6',soft:'1,1.4 3,0 6,0 8.2,1.4 8.8,4.4 8.2,7.2 6.2,9.5 4.6,9.6 1.8,7.6 .4,4.6',wide:'.8,2 2,.2 4.6,-.9 7.4,.2 8.8,2 9.2,4.4 9,7.6 7,9.8 3.6,10 .8,8.4 0,5',round:'1,1.4 3,0 6,0 8.4,1.4 9.2,4.4 9,7.4 7,9.5 4,9.7 1,8 .1,5',long:'1,1.4 3,0 6,0 8.1,1.4 8.5,4.4 8.2,7.6 6.8,10.4 4.8,10.5 2,8.6 .5,4.6'};
const jawOf=e=>JAW[e.jaw]||(e.wide?JAW.wide:e.soft?JAW.soft:JAW.normal);
function head(f,s,L,o={}){if(f.xf)return bigHead(f,s,L,o);const sk=L.skin,X=s.head[0]-4,Y=s.head[1]-10,t=s.t,fx=x=>t>0?X+qx(x):X+7-qx(x),e=L.face||{};s.H={X:X-.5,Y:Y+1.9};
 s.hp=q=>Fig.pts(q).map(([x,y])=>[t>0?X+qx(x):X+8-qx(x),Y+qy(y)]);const pt=s.hp;
 const px=(q,m,tn)=>{for(const p of q.trim().split(' ')){const[x,y,z]=p.split(',').map(Number);f.px(fx(x),Y+Math.round(qy(y)-(y<3?.01:0)),m||sk,z===undefined?tn:z)}};s.hx=px;const br=L.brow||L.hair[1],LID='#5a3038';
 if(s.dir==='back'){f.paint(f.soft(pt('1.4,1 4.5,-.2 7.6,1 8.6,4 7.6,8 4.5,9.4 1.4,8 .4,4')),sk,{t:2.8,round:1});px('0,5,3 8,5,2');return}
 if(s.dir==='side'){f.paint(f.poly(pt('.8,1.8 2.2,-.2 4.4,-1 6.6,-.2 8,2 8,4.4 7.9,6.6 7.4,8.4 6,9.6 4,9 2,7.6 .8,5')),sk,{t:3.4,c:.5});px('8,5,4 9,6,4 8,7,2 7,5,4');if(o.shut)px('6,5,1.6 7,5,1.6');else px('7,5',INK,1);px('6,3,2 7,3,2',br,1);if(e.glass)px('6,4,2 8,5,3 5,5,2','#6a5a58');if(!L.beard||o.mouth)px(o.mouth?'8,8,0 7,8,0':'8,8,1 7,8,1.4');px('5,6,4 3,5,2 3,4,4 2,5,3');if(e.old)px('6,6,2');return}
 f.paint(f.soft(pt(jawOf(e))),sk,{t:3.3,c:.4,cast:1});px('2,8,3 3,9,3 4,9,3 3,8,3.4 7,8,2 6,9,2 7,7,2.6 5,9,2.4');px('0,5,3 0,6,2 3,4,2.4 6,4,2.4 2,5,4 4,5,4');
 // eyes: one dark pixel with a soft lash beside it, a brow above, never white. Shut: a low soft line
 if(o.shut)px('2,5,1.6 3,5,1.2 6,5,1.6 7,5,1.2');else{px('3,5 7,5',INK,1);if(e.lash){px('2,5,3 6,5,3.4');px('2,4,3 8,4,3',INK)}else px('2,5,2 6,5,2.6')}
 px(e.kind?'3,3 7,3':'2,3 3,3 6,3 7,3',br,e.thin?2.4:2);if(e.heavy)px('2,3,1 3,3,1 6,3,1 7,3,1',br);
 // nose: a short lit ridge and its shadow
 px('5,5,4.6 5,6,5 6,6,2 '+(e.big?'4,6,4':''));if(e.red)px('5,5,4 6,6,3 3,6,3.4 7,6,2.8','#d8694e');if(e.blush)px('2,7,3.6 7,7,3','#d9735a');
 if(o.mouth)px('4,8,0 5,8,0 6,8,0');else if(!e.nomouth){if(e.lip)px('4,8,2.4 6,8,2.2','#b04a44');else px('4,8,1 6,8,1');if(e.smile)px('3,7,2.4 7,7,1.6')}
 if(e.old)px('2,6,2 7,6,2 3,8,2.4');if(e.freck)px('2,6,2.6 7,6,2.4');if(e.scar)px('7,6,4.6 7,7,4.8 6,7,4.4','#d98a78');if(e.stub)f.shade(f.poly(pt('.4,6.4 9,6.4 9,10.4 .4,10.4')),-.7,null);
 if(e.patch){px('2,4,1 3,4,1 2,5,1 3,5,1 3,6,1 4,4,1','#40343c');px('5,3,1 6,3,1','#40343c')}
 if(e.glass)px('2,6,2 3,6,2 4,5,3 5,5,3 6,6,2 7,6,2 8,5,3','#7a6a60')}

// ---------- 5. HAIR, BEARDS, HATS (all in head-box coordinates, so they serve the small figure and the portrait)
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
  f.paint(f.soft(p('-2,-.6 -.8,-3 1.8,-3.4 3.4,-1.6 2.6,.8 -.6,1.4')),c,{t:3,round:1});f.paint(f.soft(p('.4,6 -.6,3 .6,-.2 4,-1.6 7.6,-1 9.4,1.8 9.2,4.8 7.8,2.6 5.6,1.4 3,2.2 1.6,4')),c,{t:3.4,round:1});const l=f.last;f.pen(p('5,-1 3,1.8'),2,l);f.pen(p('6,-.6 7.4,1.6'),2,l)},
 // any mix: cap = how it sits on the skull, fall = how it hangs, len = how far down (9 chin, 12 shoulder, 17 long)
 mix(f,s,c,o={}){const p=s.hp,d=s.dir,cap=o.cap||'part',l=o.len||12,D=d==='back'?1:d==='side'?2:0,C=CAPS[cap],t=o.fall,round={t:3,round:1,n:cap==='curl'||cap==='afro'?1:0};
  if(t==='loose'||t==='wavy'){const n=t==='wavy'?.8:.15,w=t==='wavy'?.7:0,h={t:2.9,n,v:.3};
   if(D===1){f.paint(f.soft(p(`.2,2 9,2 ${9.6+w},7 ${9.4},${l} 6.6,${l+1} 4.4,${l+.4} 2,${l+1} -.4,${l} ${-.6-w},7`)),c,h);const k=f.last;for(const x of[2,4.4,6.8])f.pen(p(`${x},4 ${x-.4},${l-.6}`),1,k)}
   else if(D===2){f.paint(f.soft(p(`.2,2 3,2.6 3.2,6 2.2,${l} -1,${l+.6} ${-1.8-w},${l-1} ${-1-w},6`)),c,h);f.pen(p(`.8,4 .2,${l-1}`),1,f.last)}
   else{f.paint(f.soft(p(`.4,2 1.6,4 1.2,7 ${1.6+w},${l-1} .2,${l+.4} ${-1.6-w},${l-.6} -.9,6`)),c,h);f.pen(p(`.2,5 -.2,${l-1}`),1,f.last);f.paint(f.soft(p(`8.6,2 9.6,4 ${9.9+w},8 ${10+w},${l-.8} 8.8,${l+.2} 8,${l-2} 8.8,7`)),c,{...h,t:2.3})}}
  if(t==='locs'){const X=D===1?[-.2,1.4,3,4.6,6.2,7.8,9.4]:D===2?[-1,.3,1.6]:[-1.1,.1,9.3,10.3];for(const x of X){f.paint(f.line(p(`${x},3 ${x+(x<4?-.4:.4)},${(l+3)/2} ${x+(x<4?-.2:.2)},${l+(x*7%3)/2}`),1.7),c,{t:3.1,c:.8});for(let y=5+(x*7%3+3)%3;y<l;y+=3.4)f.pen(p(`${x-.9},${y} ${x+.9},${y+.6}`),2,f.last)}}
  f.paint(f.soft(p(C[D])),c,D&&(t==='loose'||t==='wavy'||t==='locs')?{...round,cast:.3,round:0}:round);const k=f.last;if(cap!=='curl'&&cap!=='afro'&&cap!=='crop'&&cap!=='rows')for(const q of D===1?['3,0 2.4,5','6,0 6.6,5']:D===2?['4,-1 1.4,3']:cap==='fringe'?['3,1 2.8,3','5.6,1 5.8,3']:['5,-1 3,1.8','6.4,-.8 7.8,1.4'])f.pen(p(q),1,k);
  if(cap==='rows')for(const q of D===1?['2,0 2,8','4.5,-.6 4.5,8','7,0 7,8']:D===2?['7,.4 1,4','4.6,-.8 -.2,2.4','7.4,2 2,6']:['2.4,2 1.6,-.4','5,1.6 4.6,-1','7.6,2 7.8,-.4'])f.pen(p(q),D?2:1,k,f.xf?1.3:.8);
  if(t==='plaits')for(const x of D===1?[1,7.6]:D===2?[.4]:[.2,9.2])plait(f,p(`${x},7 ${x+(x<4?-1:1)},${(7+l)/2} ${x+(x<4?-.6:.6)},${l}`),c,o.tie);
  if(t==='pony'){if(D===1)f.paint(f.soft(p(`3.4,2 5.6,2 6.6,6 5.6,${l} 4.2,${l+1.4} 3,${l-1} 2.6,6`)),c,{t:3.2,n:.3});else if(D===2)f.paint(f.soft(p(`.4,1 -1.6,1.4 -3.2,4 -3,${l-1} -1.8,${l+.6} -.8,${l-2} -.2,4`)),c,{t:3.2,n:.3});else f.paint(f.soft(p(`-.4,2 -1.8,3 -2.2,6 -1.2,${l-2} -.4,6`)),c,{t:2.6});if(o.tie&&D)f.paint(f.line(p(D===1?'3.4,2.6 5.8,2.6':'-1.4,.6 -.4,3'),1.5),o.tie,{t:3,cast:0})}
  if(t==='knot'){f.paint(f.soft(p(D===2?'1,-1 .6,-3.4 3,-4.6 5,-3 4.4,-.8':'2.8,-1 2.4,-3.4 4.6,-4.6 6.8,-3.4 6.4,-1')),c,{t:3.2,round:1});if(o.tie)f.paint(f.line(p(D===2?'1,-1 4.4,-1':'2.8,-1.1 6.4,-1.1'),1.2),o.tie,{t:3,cast:0})}},
 none(){},
 stubble(f,s,c){const D=s.dir==='back'?1:s.dir==='side'?2:0;f.paint(f.soft(s.hp(['.4,4 .2,1.6 3,-.4 6.4,-.4 9,1.8 8.8,3.6 6.6,1.6 3,1.4','.4,1 4.5,-.6 8.6,1 8.6,5 6.6,7.4 2.4,7.4 .4,5','7.8,1.6 5,-1 1,0 -.2,4 1.4,7.4 2.8,5 5,2.6'][D]),0),mix(s.skin,c,.5),{t:3,c:.7,cast:0})}};
const CAPS={
 part:['.2,5.4 -.6,2.4 .8,-.2 3.6,-1.4 6.4,-1.2 8.8,.2 9.5,2.6 9.1,5 8.3,3 6.6,2.2 4.4,1.6 2.4,2.4 1.2,3.8','.4,1 2.4,-1 6.6,-1 8.8,1 9,5 7.6,8.2 4.5,8.8 1.4,8.2 0,5','7.8,2.2 6.4,-.8 2.6,-1.4 0,1 -.4,4.6 .8,8 2.4,7.6 2.9,5 4.6,3'],
 middle:['.2,6 -.6,2.6 1,-.2 4.5,-1.3 8,-.2 9.5,2.6 9,6 8.2,3.4 6.6,1.4 4.8,.6 3,1.4 1.4,3.6','.4,1 2.4,-1 6.6,-1 8.8,1 9,5 7.6,8.2 4.5,8.8 1.4,8.2 0,5','6.8,1 5.4,-1.2 2.4,-1.3 0,1 -.4,4.6 .8,8 2.4,8 2.9,5 5,3.4'],
 fringe:['.2,6.6 -.6,2.4 1,-.4 4.5,-1.5 8,-.4 9.6,2.4 9.2,6.4 8.4,3.2 4.5,3 1.2,3.3','.4,1 2.4,-1.2 6.6,-1.2 9,1 9.2,5 7.8,8.4 4.5,9 1.2,8.4 -.2,5','8.6,3 7.8,.2 5.4,-1.6 2,-1.4 -.2,1 -.6,4.6 .6,8.2 2.4,8 3,5 6,3'],
 crop:['.4,4.4 -.1,2 1.4,0 4.5,-.9 7.8,0 9,2.2 8.8,4.4 8.2,2.2 4.5,1.2 1.2,2.4','.6,1.2 2.4,-.5 6.6,-.5 8.6,1.2 8.8,4.4 7.4,7 4.5,7.4 1.6,7 .2,4.4','7.9,1.8 6,-.7 2.4,-.9 .2,1 0,4 .9,6.8 2.2,6.4 2.9,4.4 5,2.4'],
 rows:['.4,4.4 -.1,2 1.4,0 4.5,-.9 7.8,0 9,2.2 8.8,4.4 8.2,2 4.5,1 1.2,2.2','.4,1 2.4,-.8 6.6,-.8 8.8,1 9,5 7.6,8.2 4.5,8.6 1.4,8.2 0,5','7.9,1.6 6,-.7 2.4,-.9 .1,1 -.2,4 .8,7.8 2.3,7.4 2.9,4.6 5,2.4'],
 curl:['.4,6.4 -1,3.6 -.4,.4 2,-1.6 5.4,-2 8.6,-.8 10,2 9.4,5.4 8.4,3 6,1.7 3,2 1.6,3.8','0,2 1.6,-1.4 5,-2 8.4,-1 9.6,3 8.8,7 6,8.6 3,8.6 .4,7 -.4,4.6','8.4,2.4 7.8,-.8 5,-2 1.4,-1.4 -.8,1.6 -.7,5.4 1,8 2.6,7 3,4.4 5,2.6'],
 afro:['.2,6.6 -1.8,4.4 -1.6,.4 1.2,-2.8 5,-3.6 8.6,-2.4 10.8,.8 10.4,5 9,6.4 8.4,3 6,1.6 3,1.8 1.4,3.8','-1,4 -1.4,0 1.6,-3 5,-3.4 8.6,-2.4 10.6,1 10,5.4 7,8.4 2.6,8.4 -.2,6.6','8.6,2 8.2,-1.4 5,-3.4 1,-2.8 -1.8,.2 -2,4.6 .2,7.8 2.6,6.8 3.2,4.2 5.4,2.4'],
 thin:['.2,6 -.5,3 .6,1.2 2,1 2.2,2 1.2,4','.2,3 2,2 4.6,2.6 7.4,2 9,3 8.6,7.2 6.6,8.4 2.4,8.4 .4,7.2','3.4,1.6 1,1 -.2,2.6 -.2,5 .8,7.6 2.4,7.2 3.2,4.6']};
const BEARD={
 tache(f,s,c){const p=s.hp;if(s.dir==='side')f.paint(f.soft(p('6,6.6 9,6 9.6,7 8,8 5.6,8.4')),c,{t:3.4});else f.paint(f.soft(p('.8,7.6 3.2,6.8 5.4,6.5 7.6,6.8 9.4,7.4 8.6,8.8 6.8,8.5 5.4,7.8 3.8,8.7 1.4,8.9')),c,{t:3.4,c:.7,cast:.8})},
 full(f,s,c){const p=s.hp;const q=s.dir==='side'?'3,5.4 4.6,7 8.4,6.4 9,8.6 7.6,12 5,12.4 3,9.4':'.4,4.6 1.6,6.8 3.6,6.8 5.4,6.4 7.6,6.6 9,4.8 9.4,8 8.2,11.4 5.6,13 3,12 .8,9';f.paint(f.soft(p(q)),c,{t:3,n:.4,c:.8});const l=f.last;if(s.dir!=='side'){s.hx('4,8,0 5,8,0 6,8,1',c);f.pen(p('3.4,9.6 4,12'),1,l);f.pen(p('6.4,9.6 6,12'),1,l)}},
 long(f,s,c){const p=s.hp;const q=s.dir==='side'?'3,5 4.6,7 8.6,6.4 9.6,9 9,15 7.4,20 5.4,17 3.4,10':'.2,4.6 1.6,6.8 3.6,6.8 5.4,6.4 7.6,6.6 9.2,4.8 9.8,9 8.8,14 7.2,18 5.8,22 4.2,18.4 1.8,15 .2,9.6';f.paint(f.soft(p(q)),c,{t:3.5,n:.25,c:.7});const l=f.last;for(const k of['3,9.6 4,16','5.4,10.4 5.8,19','7.6,9.6 6.8,16'])f.pen(p(k),2,l);if(s.dir!=='side')s.hx('4,8,1 5,8,1 6,8,1',c)},
 goat(f,s,c){const p=s.hp;f.paint(f.soft(p(s.dir==='side'?'6.4,8.4 8.4,8.2 8.6,10 7.6,12 6,11 5.8,9.4':'3.6,8.9 5.2,8.6 6.8,8.9 6.6,11 5.2,12 3.8,11')),c,{t:3});if(s.dir!=='side')s.hx('3,7,2 7,7,1.6',c)},
 short(f,s,c){const p=s.hp;f.paint(f.soft(p(s.dir==='side'?'3,5 4.4,7 8.2,6.6 8.6,8.6 7.4,10.6 5,10.4 3,8.4':'.4,4.8 1.4,7 3.4,7 5.2,6.6 7.4,6.8 8.9,5 9,8 7.4,10.4 5.2,10.9 3,10.2 .8,8.2')),c,{t:2.9,n:.3,c:.8});if(s.dir!=='side')s.hx('4,8,0 5,8,0 6,8,1',c)},
 mutton(f,s,c){const p=s.hp;if(s.dir==='side')f.paint(f.soft(p('2.6,4 4,5 6,7 8,6.8 7.6,8 5,8.8 3,7.4')),c,{t:3,n:.4});else{f.paint(f.soft(p('0,4.4 1.4,5.4 2.4,8 1.8,9 .4,7.6')),c,{t:3.2,n:.4});f.paint(f.soft(p('9.2,4.4 8.2,5.4 7.6,8 8.2,9 9.2,7.4')),c,{t:2.6,n:.4})}},
 round(f,s,c){const p=s.hp;f.paint(f.soft(p(s.dir==='side'?'2.8,4.6 4.6,7 8.6,6.4 9.8,9.4 8.6,13.6 5.4,14 2.8,10':'0,4.4 1.6,6.8 3.6,6.8 5.4,6.4 7.6,6.6 9.4,4.6 10.4,8.4 9.4,13 5.4,14.8 1.4,13.2 -.8,8.6')),c,{t:3,n:.9,c:.8});if(s.dir!=='side')s.hx('4,8,0 5,8,0 6,8,1',c)},
 braid(f,s,c,o){BEARD.short(f,s,c);plait(f,s.hp(s.dir==='side'?'7,10 7,13 6.6,16':'5.2,10 5.2,13 5,16'),c,o&&o.tie||'#c8963c')}};
const HAT={
 straw(f,s,c,b){const p=s.hp,B=s.dir==='back';f.paint(f.soft(p('1,0 1.6,-3 4.5,-4.2 7.6,-3 8.2,0')),c,{t:3.2,round:1});f.paint(f.poly(p('.8,-1.4 8.4,-1.4 8.6,.6 .6,.6')),b,{t:3,cast:0});f.paint(f.soft(p(B?'-3.6,2 -1,0 4.5,-.6 10,0 12.6,2 10,3.2 4.5,3.6 -1,3.2':'-3.8,1.6 -1.6,.2 4.5,-.4 10.4,.2 12.6,1.8 10,2 4.5,1.8 -1,2.4')),c,{t:3.6,v:.8,cast:1.2,n:.3});if(!B)f.shade(f.poly(p('0,2 9,2 9,2.8 0,2.8')),-.7,null)},
 wizard(f,s,c,b){const p=s.hp;f.paint(f.soft(p('.4,1 1.8,-4.4 4,-9.4 7,-13 9,-13.4 8.6,-9.6 8,-5 8.8,1')),c,{t:3,n:.25});const l=f.last;f.pen(p('4.4,-6.4 7.4,-7.4'),1,l);f.pen(p('2.6,-3 6,-4'),1,l);f.paint(f.poly(p('.4,-1.4 8.6,-1.6 8.9,.6 .2,.8')),b,{t:3,cast:0});f.paint(f.soft(p('-4.8,2.8 -2,.6 4.5,-.2 10.6,.4 13.8,2.4 13,3.2 9.6,2.4 4.5,1.9 0,2.4 -3.6,3.8')),c,{t:3.4,v:.9,cast:1.2});if(s.dir!=='back')f.shade(f.poly(p('0,2 9,2 9,3.4 0,3.4')),-1,null)},
 kepi(f,s,c,b){const p=s.hp;f.paint(f.poly(p('.6,1.6 1,-2 2,-3.2 7.4,-3.2 8.4,-2 8.6,1.6')),c,{t:3,round:1});f.paint(f.poly(p('.4,-.2 8.8,-.2 8.8,1.4 .4,1.4')),b,{t:3,cast:0});if(s.dir!=='back'){f.paint(f.soft(p('1.6,1.2 6,1 10.6,1.8 10,2.8 6,2.4 2,2.4')),'#3a2c3c',{t:3.4,cast:1.2});s.hx('5,-2,4 6,-2,3','#e0b040')}},
 helmet(f,s,c){const p=s.hp;f.paint(f.soft(p('-.2,1.4 .4,-1.8 2.8,-3.6 6.2,-3.6 8.8,-1.8 9.4,1.4')),c,{t:3,ball:[s.H.X+4.5,s.H.Y+.4,6,5]});f.paint(f.soft(p('-1.4,1.8 1,.6 8,.6 11,1.8 10,2.6 1,2.4')),c,{t:3.4,cast:1.2});if(s.dir!=='back'){f.paint(f.soft(p(s.dir==='side'?'7,-2.4 10,-2.4 10,.6 7,.6':'4,-2.6 7,-2.6 7,.6 4,.6')),'#8a94a8',{t:3});s.hx(s.dir==='side'?'9,-1,5 8,-1,5':'5,-1,5 6,-1,4 5,-2,5','#ffe9a0')}},
 cap(f,s,c){const p=s.hp;f.paint(f.soft(p('-.4,1.6 -.4,-1 2.6,-3 6.6,-2.8 9.4,-1 9.6,1.4 4.5,1')),c,{t:3.1,round:1,n:.3});f.pen(p('4.6,-2.6 4.4,.6'),2,f.last);if(s.dir!=='back')f.paint(f.soft(p(s.dir==='side'?'5,.8 9,.6 11.4,2 10,2.8 6,2.2':'3,1 8,.6 10.8,1.8 9.8,2.8 6,2.2 3.4,2.2')),c,{t:2.6,cast:1.2})},
 knit(f,s,c,b){const p=s.hp;f.paint(f.soft(p('-.2,2 .4,-1.4 3,-3.2 6.4,-3 8.8,-1 9.3,2')),c,{t:3,ball:[s.H.X+4,s.H.Y,6,5]});f.paint(f.poly(p('-.5,.6 9.5,.6 9.5,2.6 -.5,2.6')),b||c,{t:3.4,cast:1});for(const x of[1,3,5,7])s.hx(`${x},1,2 ${x},2,2`,b||c)},
 fur(f,s,c,b){const p=s.hp;f.paint(f.soft(p('0,1.6 .6,-2.4 3.4,-3.8 7,-3.4 9,-1.2 9.4,1.6')),c,{t:2.8,n:.6});f.paint(f.soft(p('-.9,2.8 -.6,0 4.5,-.6 9.8,0 10,2.8 4.5,2')),b,{t:3.2,n:1})},
 brim(f,s,c,b){const p=s.hp,B=s.dir==='back';f.paint(f.soft(p('.8,.6 1,-2.8 2.8,-4.6 4.6,-3.9 6.6,-4.6 8.4,-2.8 8.8,.6')),c,{t:3,n:.2});f.pen(p('4.6,-3.8 4.5,-1.6'),1,f.last);f.paint(f.poly(p('.7,-1.2 8.7,-1.2 8.9,.7 .6,.7')),b||'#5a3a30',{t:3,cast:0});f.paint(f.soft(p(B?'-2.8,1.8 0,0 4.5,-.4 9,0 11.8,1.8 9,2.8 4.5,3 0,2.8':'-3,1.8 -.6,.3 4.5,-.2 9.6,.4 12,2 9.4,2.4 4.5,1.9 -.6,2.5')),c,{t:3.4,v:.8,cast:1.2});if(!B)f.shade(f.poly(p('0,2 9,2 9,2.8 0,2.8')),-.7,null)},
 bucket(f,s,c){const p=s.hp;f.paint(f.soft(p('.4,1 1.4,-2.8 4.5,-3.4 7.8,-2.8 9,1')),c,{t:3,n:.2});f.paint(f.poly(p('.3,-.2 9.1,-.2 10.8,2.6 -1.4,2.6')),c,{t:2.6,cast:1.2});f.pen(p('-.6,1.6 10.2,1.6'),2,f.last)},
 kerchief(f,s,c,b){const p=s.hp,D=s.dir;if(D==='back'){f.paint(f.soft(p('.2,3 .6,-.6 4.5,-2.2 8.4,-.6 9.2,3 7,6 4.6,7.6 2.2,6')),c,{t:3,round:1});f.paint(f.poly(p('3.6,6 5.6,6 6.4,10 4.8,9 3,10')),c,{t:2.6})}else if(D==='side'){f.paint(f.soft(p('8.2,2 7,-1 4,-2.2 1,-1.4 -.6,1.4 0,4.4 1.4,5.4 4,3.6')),c,{t:3.1,round:1});f.paint(f.poly(p('.4,4 -2,5 -2.8,8 -1,7.4 1,5.6')),c,{t:2.6})}else f.paint(f.soft(p('-.2,3.8 -.6,1.4 1,-1.4 4.6,-2.4 8.2,-1.4 9.8,1.4 9.4,3.6 7.4,2.2 4.6,1.6 1.8,2.4')),c,{t:3.2,round:1});if(b)pattern(f,f.last,['dots',b]);const k=f.last;if(D!=='back')f.pen(p('2,-1 1,2'),2,k)},
 wrap(f,s,c,b){const p=s.hp;f.paint(f.soft(p(s.dir==='side'?'8.4,2 8,-1.4 5,-4.4 1,-4 -1.8,-1 -1.4,3 1,5 4,3.4':'-.4,3 -1.2,-.6 .8,-3.8 4.6,-5 8.4,-3.8 10.4,-.6 9.6,3 7,1.8 4.6,1.6 2,1.9')),c,{t:3.1,round:1});const k=f.last;for(const q of['-.6,1.4 4,-1.4 9.6,-1.8','-.8,-.6 3.4,-3 8,-3.4','2,1.8 6,-.4 9.8,.6'])f.pen(p(q),1,k);if(b)f.paint(f.line(p('0,1.6 4.6,.4 9.2,1.6'),1.3),b,{t:3,cast:0})},
 scarfhead(f,s,c){const p=s.hp,D=s.dir;if(D==='back'){f.paint(f.soft(p('-.4,3 .8,-1 4.5,-2.2 8.2,-1 9.6,3 9.4,8 11,12 4.5,13.4 -2,12 -.6,8')),c,{t:3,n:.2});f.pen(p('2,3 1.4,11'),1,f.last);f.pen(p('7,3 7.8,11'),1,f.last);return}const O=f.soft(p(D==='side'?'8.4,2 7,-1.2 4,-2.2 .8,-1.2 -1,2 -1,7 -2.6,12 3,13.6 8,12.4 8,9.4 6,9.4':'-.4,3 .8,-1 4.5,-2.2 8.4,-1 9.9,3 9.8,8 11,12 5,13.8 -1.4,12.4 -.6,8')),I=f.soft(p(D==='side'?'8.6,2 6,2.4 4.6,4.6 5,8 6.4,9.4 10,9.6 10,3':'1.4,3.4 3,2 5,1.6 7.2,2.2 8.6,4.4 8.2,7.2 6.4,9.4 4,9.4 1.8,7.4 1.2,5.4'));f.paint(f.not(O,I),c,{t:3.1,n:.2});const k=f.last;f.pen(p('1,10.4 5,11.4 9.4,10'),1,k);f.pen(p('0,12 5,12.8'),2,k)},
 hood(f,s,c){const p=s.hp,D=s.dir;if(D==='back'){f.paint(f.soft(p('-.8,4 .4,-1 4.5,-2.8 8.8,-1 10,4 9.4,9.6 4.5,11 0,9.6')),c,{t:3,round:1});f.pen(p('4.5,-2 4.6,9'),2,f.last);return}const O=f.soft(p(D==='side'?'8.6,1.6 7,-1.6 3.6,-2.8 0,-1.2 -1.8,3 -1,9 2,11.4 6.4,11':'-.8,4 .4,-1 4.4,-2.8 8.8,-1.2 10.3,3.8 9.8,9.4 5,11.2 0,10')),I=f.soft(p(D==='side'?'8.8,1.8 6,2 4.4,5 5,8.6 6.6,10.4 11,11 11,3':'1.2,3.8 2.6,1.6 5,.8 7.4,1.6 8.7,4 8.4,7.8 6.6,10 3.8,10 1.6,8'));f.paint(f.not(O,I),c,{t:3,n:.2})},
 flap(f,s,c,b){const p=s.hp,D=s.dir;f.paint(f.soft(p('0,1.6 .6,-2 3.4,-3.4 6.6,-3.4 8.8,-2 9.4,1.6')),c,{t:3,n:.3});if(D!=='back'){f.paint(f.soft(p(D==='side'?'5.4,1.8 5.6,-1.4 8.4,-1.4 9,1.8':'2,1.8 2.2,-1.2 7.2,-1.2 7.6,1.8')),b,{t:3.2,n:.9});f.paint(f.soft(p(D==='side'?'1.6,1 4,1 4.2,6 3,8.4 1.4,6':'-.9,1 .9,1 1,5.4 .2,7.8 -1.2,5.6')),b,{t:3,n:.9});if(!D.startsWith('s'))f.paint(f.soft(p('8.6,1 10.1,1 10.4,5.4 9.4,7.6 8.8,5.4')),b,{t:2.6,n:.9})}else f.paint(f.soft(p('-.6,1 9.8,1 9.6,6 4.5,7.6 -.4,6')),b,{t:3,n:.9})},
 beret(f,s,c){const p=s.hp;f.paint(f.soft(p('0,1.4 -2,.4 -1.6,-2 2,-3.4 6.6,-3 9.4,-.8 9.2,1.6 4.6,.9')),c,{t:3,round:1,n:.2})},
 bill(f,s,c,b){const p=s.hp,D=s.dir;f.paint(f.soft(p('0,1.6 .2,-1.2 2.6,-2.9 6.4,-2.9 8.8,-1.2 9.2,1.6')),c,{t:3,round:1});if(D==='back')f.paint(f.poly(p('3,.4 6,.4 5.6,1.8 3.4,1.8')),L_DARK,{t:2,cast:0});else f.paint(f.soft(p(D==='side'?'6,.8 9,.6 12.6,2 12,2.8 7,2.2':'2.6,1.2 6,.6 10.6,1.6 10.4,2.8 6.6,2.5 3,2.6')),b||c,{t:3,cast:1.2})},
 band(f,s,c){f.paint(f.poly(s.hp('-.4,.4 9.4,.2 9.4,2.2 -.4,2.4')),c,{t:3.2,cast:.6});if(s.dir!=='front')f.paint(f.poly(s.hp(s.dir==='side'?'0,1 -2.4,3 -2,6 0,3':'4,2 6,2 6.6,6 4.6,5')),c,{t:2.6})}};
const L_DARK='#40343c';
// ---------- 6. CLOTHES in cloth space, so they fit thin, fat, old and small. Each is (f, skeleton, colour, options)
const W_={
 seat(f,s,c){f.paint(f.poly(s.uv('-.92,.8 .92,.8 .94,1.16 .5,1.3 0,1.2 -.5,1.3 -.94,1.16')),c,{t:2.9,c:.8})},
 shirt(f,s,c,o={}){const l=o.len||1.08;if(s.b.belly&&s.dir!=='side'){const[x,y]=s.T(0,.62),w=s.b.wa;f.paint(f.soft(s.uv('-.45,-.04 .45,-.04 .98,.03 1.03,.3 1.04,.6 1.02,.9 .8,1.12 0,1.2 -.8,1.12 -1.02,.9 -1.04,.6 -1.03,.3 -.98,.03')),c,{t:3,ball:[x-1,y-1,w*1.12,s.b.tor*.72]});if(o.pat)pattern(f,f.last,o.pat);return}f.paint(f.poly(s.uv(`-.5,-.04 .5,-.04 1,.03 1.04,.3 1,.62 1.02,1 1,${l} 0,${l+.05} -1.02,${l} -1,.62 -1.04,.3 -1,.03`)),c,{t:3.1,c:.8,n:.2,v:.3});const k=f.last;f.pen(s.uv('.62,.42 .3,.62'),2,k);f.pen(s.uv('-.6,.74 -.2,.86'),2,k);if(o.pat)pattern(f,k,o.pat);if(o.neck&&s.dir==='front')f.paint(f.poly(s.uv('-.42,-.06 .5,-.06 .12,.2')),o.neck,{t:2.2,cast:0,c:.4});f.last=k},
 // jacket, coat or robe. gap: how far it hangs open; len: 1.1 jacket, 1.6 coat, 2.2 greatcoat
 coat(f,s,c,o={}){const l=o.len||1.2,g=o.gap===undefined?.3:o.gap,B=s.dir==='back',z=s.dir==='side',o0=z?.72:.12*s.t,W=o.wide||1.1,k=u=>o.rag?(vnoise(u*3+9,l*7)-.5)*o.rag:0,fl=o.flap||0,L=[];
  if(B||!g){f.paint(f.poly(s.uv(`-.5,-.08 .5,-.08 ${W},.02 ${W},.3 ${W-.02},.65 ${W+.02},1 ${W+.02},${l} .55,${l+.06+k(1)} 0,${l+k(2)} -.55,${l+.07+k(3)} -${W+.02},${l} -${W+.02},1 -${W-.02},.65 -${W},.3 -${W},.02`)),c,{t:3,n:.22,v:.35,c:.85});L.push(f.last)}
  else{f.paint(f.poly(s.uv(`${o0+.1},-.08 .5,-.08 ${W},.02 ${W},.3 ${W-.02},.65 ${W+.04},1 ${W+.04+fl},${l} ${(o0+W)/2+fl},${l+.07+k(1)} ${o0+g+fl},${l-.03} ${o0+g*.8},1 ${o0+g*.5},.5`)),c,{t:2.7,n:.22,v:.3,c:.7});L.push(f.last);
   f.paint(f.poly(s.uv(`${o0-.1},-.08 -.5,-.08 -${W},.02 -${W},.3 -${W-.02},.65 -${W+.04},1 -${W+.04},${l} ${(o0-W)/2},${l+.07+k(3)} ${o0-g},${l} ${o0-g*.8},1 ${o0-g*.5},.5`)),c,{t:3.2,n:.22,v:.35,c:.8});L.push(f.last)}
  const all=f.or(...L);if(l>1.25){for(const u of[-.62,-.2,.4,.75])f.pen(s.uv(`${u},${1.12+Math.abs(u)*.1} ${u*1.12},${l-.06}`),1,all)}else{f.pen(s.uv('.8,.45 .5,.66'),1,all);f.pen(s.uv('-.8,.6 -.5,.78'),1,all)}
  if(o.pat)pattern(f,all,o.pat);if(o.fur){f.paint(f.line(s.uv(`-${W+.04},${l} 0,${l+.06} ${W+.04},${l}`),2.4),o.fur,{t:3.2,n:1})}if(o.patch){const[x,y]=s.T(-.55,l>1.4?1.3:.7);f.paint(f.poly([[x-1.6,y-1.6],[x+1.5,y-1.7],[x+1.6,y+1.6],[x-1.5,y+1.8]]),o.patch,{t:3.1,c:.4,cast:0})}if(B)f.pen(s.uv(`0,.2 .04,${Math.min(l,1)}`),2,all);else if(!g)f.pen(s.uv(`${o0},.1 ${o0+.04},${l}`),1,all);
  if(o.but&&!B&&!z)for(let i=0;i<4;i++)for(const u of o.but2?[-.3,.34]:[o0-.18]){const[x,y]=s.T(u,.24+i*.18);f.px(x|0,y|0,o.but,4)}f.last=all;
  if(o.medal&&s.dir==='front'){const q=(u,v,c,t)=>{const[x,y]=s.T(u,v);f.px(x|0,y|0,c,t)};q(.6,.26,'#c8402f',4);q(.6,.34,'#e8c050',5)}if(o.trim)f.shade(f.poly(s.uv(`-1.6,${l-.1} 1.6,${l-.1} 1.6,${l+.2} -1.6,${l+.2}`)),1,all);
  if(o.collar){if(B)f.paint(f.poly(s.uv('-.62,-.12 .62,-.12 .6,.08 -.6,.08')),o.collar,{t:3.2});else{f.paint(f.poly(s.uv(`-.7,-.12 ${o0-.05},-.06 ${o0-.05},.24 -.5,.14`)),o.collar,{t:3.5,c:.5});f.paint(f.poly(s.uv(`.7,-.12 ${o0+.05},-.06 ${o0+.1},.24 .62,.14`)),o.collar,{t:2.6,c:.5})}}},
 vest(f,s,c){if(s.dir!=='front'){f.paint(f.poly(s.uv('-.8,0 .7,0 .84,.3 1,.6 1.02,1.02 -1.02,1.02 -1,.6 -.86,.3')),c,{t:3});return}f.paint(f.poly(s.uv('.36,-.04 .8,0 .9,.3 1.02,.62 1.04,1 .55,1.06 .3,.7')),c,{t:2.7});f.paint(f.poly(s.uv('-.3,-.04 -.8,0 -.9,.3 -1.02,.62 -1.04,1 -.4,1.06 -.2,.7')),c,{t:3.2})},
 belt(f,s,c,v=.86,b){if(typeof v==='object')[v,b]=[v.v||.86,v.but];f.paint(f.line(s.uv(`-1.04,${v} 0,${v+.03} 1.04,${v}`),2),c,{t:3,c:.7});if(b&&s.dir!=='back'){const[x,y]=s.T(s.dir==='side'?.6:.12*s.t,v+.02);f.px(x|0,y|0,b,5).px((x|0)+1,y|0,b,4)}},
 strap(f,s,c,bag){if(typeof bag==='object')bag=bag.bag;const k=s.dir==='back'?-1:1;f.paint(f.line(s.uv(`${-.62*k},0 ${.95*k},.98`),1.4),c,{t:3,c:.4});if(bag){const[x,y]=s.T(s.dir==='side'?-.5:1.15*k,1.06);f.paint(f.poly([[x-2.6,y-1.6],[x+2.6,y-1.4],[x+2.8,y+4],[x-2.2,y+4.4]]),bag,{t:2.8,v:.4});f.pen([[x-2.4,y+.8],[x+2.6,y+.8]],1,f.last)}},
 skirt(f,s,c,l=2.2){let o={};if(typeof l==='object'){o=l;l=l.len||2.2}f.paint(f.poly(s.uv(`-.96,.78 .96,.78 1.06,1.1 1.1,${l} .5,${l+.07} 0,${l} -.55,${l+.08} -1.1,${l} -1.06,1.1`)),c,{t:2.9,n:.2,v:.35});const k=f.last;if(o.pat)pattern(f,k,o.pat);if(o.hem)f.dye(f.poly(s.uv(`-1.4,${l-.16} 1.4,${l-.16} 1.4,${l+.2} -1.4,${l+.2}`)),o.hem,k);if(o.patch){const[x,y]=s.T(.45,Math.min(1.7,l-.3));f.paint(f.poly([[x-1.6,y-1.6],[x+1.7,y-1.4],[x+1.6,y+1.8],[x-1.6,y+1.6]]),o.patch,{t:3,c:.4,cast:0})}for(const u of[-.6,-.1,.35,.75])f.pen(s.uv(`${u*.8},1.1 ${u*1.05},${l-.05}`),1,k)},
 apron(f,s,c,v0=.8,l=1.8,o={}){if(typeof v0==='object'){o=v0;v0=o.top||.8;l=o.len||1.8}if(s.b.belly&&s.dir==='front'){const[x,y]=s.T(0,.7);f.paint(f.soft(s.uv('-.86,.84 -.5,.95 .1,.99 .6,.95 .86,.82 .9,1.2 .84,1.7 .4,1.78 -.4,1.8 -.84,1.72 -.92,1.2')),c,{t:3.1,c:.7,v:.7,n:.15});const k=f.last;for(const q of['-.5,1.25 -.55,1.68','.02,1.3 0,1.7','.5,1.2 .56,1.66'])f.pen(s.uv(q),1,k);f.paint(f.line(s.uv('-1.04,.81 -.5,.96 .1,1 .6,.96 1.04,.79'),1.4),c,{t:3.6,c:.6});if(o.cloth){const[x,y]=s.T(.46,1.12);f.paint(f.poly([[x-2,y-2.6],[x+2,y-3],[x+2.4,y+4],[x-1.4,y+4.4]]),o.cloth,{t:3.3});f.pen([[x,y-1.4],[x+.4,y+3.2]],2,f.last)}return}if(s.dir==='back'){f.paint(f.line(s.uv(`-1.02,${v0+.05} 1.02,${v0+.05}`),1.4),c,{t:3});return}const z=s.dir==='side'?.35:0,w=o.w||.72;f.paint(f.soft(s.uv(`${-w+z},${v0} 0,${v0+.03} ${w+z*.7},${v0} ${w*1.12+z*.8},${(v0+l)/2} ${w+z*.7},${l} 0,${l+.05} ${-w+z},${l} ${-w*1.1+z},${(v0+l)/2}`)),c,{t:3.3,n:.15,v:.6});const k=f.last;f.pen(s.uv(`-.3,${v0+.35} -.34,${l-.06}`),2,k);f.pen(s.uv(`.3,${v0+.3} .36,${l-.1}`),2,k);if(o.cloth&&s.dir==='front'){const[x,y]=s.T(.45,1.16);f.paint(f.poly([[x-2,y-2],[x+1.8,y-2.6],[x+2.2,y+4.6],[x-1.4,y+5]]),o.cloth,{t:3.3})}f.paint(f.line(s.uv(`-1,${v0+.02} 0,${v0+.05} 1,${v0+.02}`),1.3),c,{t:2.4,cast:.6})},
 tied(f,s,c){f.paint(f.poly(s.uv('-1.04,.86 1.04,.84 1.14,1.2 1.16,1.66 .5,1.6 .3,1.24 -.3,1.24 -.55,1.56 -1.18,1.56 -1.12,1.2')),c,{t:3,n:.15,v:.3});const k=f.last;f.pen(s.uv('-.8,1.1 -.86,1.5'),1,k);f.pen(s.uv('.76,1.1 .84,1.58'),1,k);f.paint(f.line(s.uv('-1.04,.9 1.04,.9'),2),c,{t:3.4,cast:.6});if(s.dir==='front'){f.paint(f.line(s.uv('.1,1 .3,1.36 .24,1.7'),2.4,1.8),c,{t:3.4});f.paint(f.line(s.uv('-.05,1 -.24,1.5'),2.4,1.8),c,{t:3.7})}},
 scarf(f,s,c,o={}){if(o.pat&&!o.in){W_.scarf(f,s,c,{...o,in:1});return}const[x,y]=s.neck;f.paint(f.soft([[x-4.8,y-.4],[x-2,y-1.6],[x+2.4,y-1.6],[x+4.8,y-.2],[x+4.4,y+2.2],[x,y+3.2],[x-4.6,y+2]]),c,{t:3.2,n:.2});f.pen([[x-3.6,y+.6],[x+.4,y+1.6],[x+3.6,y+.4]],1,f.last);if(!o.short&&s.dir!=='side'){const X=x+(s.dir==='back'?2:-2*s.t);f.paint(f.poly([[X-1.6,y+2],[X+1.6,y+2],[X+1.8,y+10],[X-1.6,y+9.4]]),c,{t:3.3});f.pen([[X-1.6,y+7.6],[X+1.8,y+7.8]],1,f.last)}},
 shawl(f,s,c,o={}){f.paint(f.soft(s.uv('-.5,-.14 .5,-.14 1.14,.06 1.36,.5 1.24,.86 .8,.7 .3,.92 0,1.02 -.4,.86 -.9,.74 -1.28,.8 -1.36,.44 -1.12,.06')),c,{t:3.1,n:.25,v:.4});const k=f.last;for(const q of['-.7,.1 -.95,.68','-.1,.12 -.2,.8','.5,.1 .75,.66'])f.pen(s.uv(q),1,k);if(o.edge)for(const[x,y]of s.uv('-1.1,.8 -.7,.8 -.3,.92 .1,1 .5,.86 .95,.78 1.24,.88'))f.px(x|0,y|0,o.edge,4)},
 fur(f,s,c){f.paint(f.soft(s.uv('-.5,-.2 .5,-.2 1.2,-.02 1.42,.34 1.05,.42 .7,.34 .35,.5 0,.36 -.35,.5 -.7,.36 -1.1,.46 -1.42,.32 -1.2,-.02')),c,{t:3.1,n:1,v:.5})},
 // trousers of the wide sort, long pinafore, jumper, cardigan, hood, poncho, cape, dungarees, wrap jacket
 jumper(f,s,c,o={}){W_.shirt(f,s,c,{len:1.18,...o});const k=f.last;if(o.pat)pattern(f,k,o.pat);if(o.rib!==0)for(let u=-.9;u<1;u+=.3)f.pen(s.uv(`${u},1.04 ${u},1.24`),2,k);if(o.knit)for(const v of[.3,.5,.7])f.shade(f.line(s.uv(`-1,${v} 1,${v}`),.9),-.6,k);if(o.roll)f.paint(f.line(s.uv('-.5,-.06 0,.03 .5,-.06'),2.6),c,{t:3.5,c:.6});if(o.patch){const[x,y]=s.T(-.45,.7);f.paint(f.poly([[x-1.4,y-1.4],[x+1.6,y-1.6],[x+1.7,y+1.6],[x-1.5,y+1.5]]),o.patch,{t:3.1,c:.4,cast:0})}},
 cardigan(f,s,c,o={}){W_.coat(f,s,c,{len:1.4,gap:.3,...o});const k=f.last;if(s.dir==='front')for(const v of[.55,.75,.95]){const[x,y]=s.T(.34*s.t,v);f.px(x|0,y|0,o.but||'#e6d6ac',4)}},
 pinafore(f,s,c,o={}){const z=s.dir==='side',l=o.len||2.1;W_.skirt(f,s,c,l);if(s.dir==='back'){for(const k of[-.55,.55])f.paint(f.line(s.uv(`${k},0 ${-k*.6},.85`),1.8),c,{t:3,c:.4});return}f.paint(f.poly(s.uv(z?'-.1,.3 .9,.28 1,.9 -.9,.9':'-.62,.26 .62,.26 .9,.9 -.9,.9')),c,{t:3.1});for(const k of z?[.2]:[-.52,.52])f.paint(f.line(s.uv(`${k},-.02 ${k},.32`),1.8),c,{t:3.2,c:.4})},
 bib(f,s,c,o={}){const z=s.dir==='back';if(!z)f.paint(f.poly(s.uv('-.62,.3 .66,.3 .8,.95 -.78,.95')),c,{t:3.2});for(const k of[-.52,.56])f.paint(f.line(s.uv(z?`${k},0 0,.6 ${-k*.2},.9`:`${k},0 ${k},.34`),1.6),c,{t:3,c:.4});if(z)f.paint(f.poly(s.uv('-.9,.8 .9,.8 1,1.1 -1,1.1')),c,{t:3});if(o.belt)W_.belt(f,s,o.belt,.92,o.but);if(!z)for(const k of[-.5,.56]){const[x,y]=s.T(k,.34);f.px(x|0,y|0,o.but||'#e8c050',5)}},
 braces(f,s,c){const z=s.dir==='back';for(const k of[-.52,.56])f.paint(f.line(s.uv(z?`${k},0 0,.5 ${k*.6},.95`:`${k},0 ${k*.95},.95`),1.3),c,{t:3,c:.4,cast:.6})},
 wrapj(f,s,c,o={}){const l=o.len||1.25;f.paint(f.poly(s.uv(`-.5,-.06 .5,-.06 1.08,.02 1.08,.3 1.05,.65 1.08,1 1.1,${l} 0,${l+.05} -1.1,${l} -1.08,1 -1.05,.65 -1.08,.3 -1.08,.02`)),c,{t:3,n:.2,v:.35});const k=f.last;if(s.dir!=='back')f.paint(f.line(s.uv(s.t>0?'-.45,-.08 .5,.8':'.45,-.08 -.5,.8'),1.8),o.edge||c,{t:3.6,c:.5,cast:.8});W_.belt(f,s,o.sash||c,.88)},
 poncho(f,s,c,o={}){f.paint(f.poly(s.uv('-.5,-.12 .5,-.12 1.2,.06 1.62,.62 1.5,.86 .7,1.12 0,1.26 -.7,1.14 -1.5,.88 -1.62,.62 -1.2,.06')),c,{t:3.1,n:.2,v:.4});const k=f.last;if(o.band)f.dye(f.line(s.uv('-1.6,.66 -.7,.92 0,1.04 .7,.9 1.6,.64'),1.7),o.band,k);for(const q of['-.6,.2 -.9,.9','.05,.3 .05,1.1','.6,.2 .95,.85'])f.pen(s.uv(q),1,k)},
 cape(f,s,c,o={}){const l=o.len||1.5;if(s.dir==='front'){f.paint(f.poly(s.uv(`-.4,-.12 -1.2,.02 -1.5,.6 -1.6,${l} -1.05,${l+.05} -.86,.7 -.3,.1`)),c,{t:3.1,n:.2,v:.3});f.paint(f.poly(s.uv(`.4,-.12 1.2,.02 1.5,.6 1.6,${l} 1.05,${l+.05} .86,.7 .3,.1`)),c,{t:2.6,n:.2,v:.3});const[x,y]=s.T(0,.06);f.px(x|0,y|0,o.pin||'#e0b040',5);return}
  f.paint(f.poly(s.uv(s.dir==='side'?`.3,-.12 -.9,0 -1.3,.6 -1.6,${l} .1,${l+.06} .5,.6`:`-.5,-.12 .5,-.12 1.2,.02 1.42,.6 1.55,${l} 0,${l+.08} -1.55,${l} -1.42,.6 -1.2,.02`)),c,{t:3,n:.2,v:.35});const k=f.last;for(const q of s.dir==='side'?[`-.5,.2 -.8,${l}`]:[`-.6,.2 -.8,${l}`,`.05,.3 0,${l}`,`.6,.2 .8,${l}`])f.pen(s.uv(q),1,k)},
 hoodback(f,s,c){const[x,y]=s.neck;if(s.dir==='back')f.paint(f.soft([[x-4.6,y-1],[x,y-2],[x+4.6,y-1],[x+3.4,y+4.6],[x,y+6.4],[x-3.4,y+4.6]]),c,{t:3.2,round:1});else if(s.dir==='side')f.paint(f.soft([[x-5.4,y],[x-1,y-1.6],[x+2.6,y],[x-.6,y+2.6],[x-4.6,y+4]]),c,{t:3.1,round:1});else{f.paint(f.soft([[x-5,y],[x-3,y-1.6],[x+3,y-1.6],[x+5,y],[x+3,y+2.4],[x,y+3.2],[x-3,y+2.4]]),c,{t:3,round:1});f.paint(f.soft([[x-2.2,y-1],[x+2.2,y-1],[x+1.2,y+1],[x,y+1.8],[x-1.2,y+1]]),c,{t:1.4,cast:0})}},
 kerch(f,s,c){const[x,y]=s.neck;f.paint(f.soft([[x-4,y-.6],[x,y-1.4],[x+4,y-.6],[x+2.4,y+1.8],[x+(s.dir==='side'?2:0),y+5],[x-2.4,y+1.8]]),c,{t:3.2,n:.2})},
 tie(f,s,c){if(s.dir!=='front')return;f.paint(f.poly(s.uv('-.1,.02 .2,.02 .24,.6 .04,.74 -.14,.6')),c,{t:3})},
 toolbelt(f,s,c){W_.belt(f,s,c,.92);for(const u of s.dir==='side'?[-.1]:[-.8,.62]){const[x,y]=s.T(u,1.02);f.paint(f.poly([[x-1.8,y],[x+1.8,y],[x+1.5,y+4],[x-1.5,y+4]]),c,{t:2.7});f.px(x|0,y-1|0,'#aab0be',4)}},
 // a baby asleep in a cloth on the chest
 baby(f,s,c,o={}){const z=s.dir==='side';f.paint(f.line(s.uv(s.dir==='back'?'.7,0 -.9,.8':z?'-.4,0 .3,.8':'-.75,0 .9,.75'),2.2),c,{t:3,c:.5});if(s.dir==='back'){f.paint(f.line(s.uv('-.7,0 .9,.8'),2.2),c,{t:3,c:.5});return}const[x,y]=s.T(z?.9:.1,.48);
  f.paint(f.soft([[x-2,y-6],[x+1,y-6.4],[x+2.8,y-4.4],[x+2.4,y-1.6],[x-1.8,y-1.6],[x-3,y-4]]),o.skin||s.skin,{t:3.5,round:1});f.shade(f.poly([[x-3,y-7],[x+3,y-7],[x+3,y-4.9],[x-3,y-4.9]]),0,null);f.dye(f.poly([[x-3.4,y-7],[x+3.4,y-7],[x+3,y-4.7],[x-3,y-4.4]]),o.hat||'#e6d6ac');if(!z){f.pen([[x-1.4,y-3.2],[x-.4,y-3.2]],1.4);f.pen([[x+1,y-3.2],[x+2,y-3.2]],1.4)}
  f.paint(f.soft([[x-4.4,y-1.6],[x-1,y-2.2],[x+3.6,y-2],[x+4.6,y+1.4],[x+2.6,y+4.8],[x-2,y+5],[x-4.6,y+2]]),c,{t:3.2,round:1,n:.2});f.pen([[x-3,y+1],[x+3,y+2.6]],1,f.last)}};
// worn over the arms, so drawn after them
const LATE={shawl:1,fur:1,poncho:1,cape:1,hoodback:1,baby:1};
// ---------- 7. PROPS. Plain working things: held at a hand, worn on the back, or carried in both arms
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
 pickup(f,h){const[x,y]=h,X=x+6,Y=y-15;f.paint(f.line([[x-3,y+7],[x,y],[X,Y]],1.7),'#a4672e',{t:3.2,c:.5});f.paint(f.soft([[X-7.6,Y-2],[X-3,Y-3.4],[X+1.4,Y-2.8],[X+5.4,Y+.6],[X+7.4,Y+5.6],[X+3.8,Y+2.4],[X,Y+.6],[X-3.6,Y-.6]]),'#97a0b4',{t:3.4})},
 guitar(f,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy),u=[dx/n,dy/n],v=[-u[1],u[0]],q=(i,j)=>[a[0]+u[0]*i+v[0]*j,a[1]+u[1]*i+v[1]*j];f.paint(f.line([q(2,0),q(n+3,0)],2),'#5a3426',{t:3,c:.5});f.paint(f.line([q(n+2.6,0),q(n+5.4,0)],2.8),'#5a3426',{t:2.6});f.paint(f.soft([q(5,0),q(4,3.2),q(1,3),q(-1,2.8),q(-4,4.8),q(-7.6,3.4),q(-8.6,0),q(-7.6,-3.4),q(-4,-4.8),q(-1,-2.8),q(1,-3),q(4,-3.2)]),'#c07a34',{t:3.2,round:1});f.paint(f.soft([q(1.6,-1.3),q(1.6,1.3),q(-.8,1.3),q(-.8,-1.3)]),'#4a2820',{t:1,cast:0,c:0});f.paint(f.line([q(-5,0),q(n+2,0)],.75),'#d8b888',{t:3.4,c:0,cast:0})},
 // any long tool along a line from handle end A to working end B
 tool(f,kind,A,B,flip=1){const dx=B[0]-A[0],dy=B[1]-A[1],n=Math.hypot(dx,dy)||1,u=[dx/n,dy/n],v=[-u[1]*flip,u[0]*flip],q=(i,j)=>[B[0]+u[0]*i+v[0]*j,B[1]+u[1]*i+v[1]*j],w='#a4672e',st='#97a0b4';
  f.paint(kind==='rod'?f.line([A,B],1.7,1.5,.9):f.line([A,q(kind==='spade'||kind==='fork'?-5:0,0)],1.7),w,{t:3.2,c:.5});
  if(kind==='spade'){f.paint(f.line([[A[0]+v[0]*2,A[1]+v[1]*2],[A[0]-v[0]*2,A[1]-v[1]*2]],1.6),w,{t:3.4,c:.4});f.paint(f.poly([q(-6.6,-2.4),q(-6.6,2.4),q(-1.6,2.6),q(.8,0),q(-1.6,-2.6)]),st,{t:3.3})}
  else if(kind==='hoe')f.paint(f.poly([q(-1.6,-1),q(1,-1),q(1.4,3),q(-.4,6.6),q(-3,5.4)]),st,{t:3.3});
  else if(kind==='pick')f.paint(f.soft([q(-2.6,-7.6),q(0,-3.4),q(1,0),q(0,3.4),q(-2.6,7.6),q(-2,3),q(-1.4,0),q(-2,-3)]),st,{t:3.4});
  else if(kind==='axe')f.paint(f.poly([q(-3.4,.4),q(-4.8,4.6),q(1,4.6),q(-.2,.4),q(-.2,-1.4),q(-3,-1.4)]),st,{t:3.4});
  else if(kind==='rake'){f.paint(f.line([q(0,-4),q(0,4)],1.6),w,{t:2.8});for(const j of[-3.6,-1.2,1.2,3.6])f.paint(f.line([q(0,j),q(2.4,j)],1),st,{t:3,c:0})}
  else if(kind==='fork'){f.paint(f.line([q(-5,-2.2),q(-5,2.2)],1.2),st,{t:3});for(const j of[-2.2,0,2.2])f.paint(f.line([q(-5,j),q(1,j)],1),st,{t:3.6,c:0})}
  else if(kind==='broom'){f.paint(f.poly([q(-5,-1),q(-5,1),q(1.6,3),q(1.6,-3)]),'#d8a848',{t:3.2,n:.6})}
  else if(kind==='rod'){f.paint(f.line([q(0,0),q(0,.01)],1),'#e6d6ac',{t:4,c:0})}},
 bucket(f,h,c='#8a94a8'){const[x,y]=h;f.paint(f.line([[x-3,y+4],[x,y],[x+3,y+4]],1),'#5a4a50',{t:2.6,c:0});f.paint(f.poly([[x-3.4,y+4],[x+3.4,y+4],[x+2.6,y+10],[x-2.6,y+10]]),c,{t:3.1});f.pen([[x-3,y+5.6],[x+3,y+5.6]],1.6,f.last)},
 can(f,h,o={}){const[x,y]=h,a=o.tilt||0,c=Math.cos(a),s=Math.sin(a),d=o.dir||1,q=(i,j)=>[x+d*(i*c-j*s),y+i*s+j*c],m='#5a8a96';f.paint(f.line([q(-3,3),q(-1.4,0),q(2,.4),q(3,3)],1.2),m,{t:2.4,c:0});f.paint(f.line([q(2.6,7.4),q(7.6,2.6)],1.5),m,{t:3,c:.4});f.paint(f.line([q(6.8,1.4),q(8.8,3.4)],1.8),m,{t:3.6,c:.3});f.paint(f.poly([q(-3.2,3),q(3.2,3),q(3.4,9),q(-3.4,9)]),m,{t:3.1});if(o.drops){const[a1,b1]=q(8.6,3);for(let i=0;i<5;i++){const yy=b1+2+((i*5+o.drops*4)%13),xx=a1+d*(1+i%3*1.4);if(yy<GY)f.raw(Math.round(xx),Math.round(yy),'#a8dcf0',i%2?4:3)}}},
 book(f,h){const[x,y]=h;f.paint(f.poly([[x-3,y-3.6],[x+2.4,y-4],[x+2.6,y+1.6],[x-2.8,y+2]]),'#8e3440',{t:3});f.paint(f.line([[x+2.4,y-3.4],[x+2.6,y+1.4]],1),'#f0e4c8',{t:4,c:0})},
 cup(f,h){const[x,y]=h;f.paint(f.poly([[x-1.8,y-3.4],[x+1.8,y-3.4],[x+1.5,y+.4],[x-1.5,y+.4]]),'#d8c8a8',{t:3.3});f.pen([[x-1,y-2.8],[x+1,y-2.8]],1.4,f.last)},
 bag(f,h,c='#7a5638'){const[x,y]=h;f.paint(f.line([[x-2,y+4],[x,y],[x+2,y+4]],1),c,{t:2,c:0});f.paint(f.soft([[x-3.8,y+4.4],[x+3.8,y+4.4],[x+4.2,y+10],[x,y+10.8],[x-4.2,y+10]]),c,{t:3,n:.2});f.pen([[x-3,y+6],[x+3,y+6]],1,f.last)},
 crutch(f,h){f.paint(f.line([[h[0]-.6,h[1]-8],h,[h[0],GY]],1.5),'#a4672e',{t:3.2,c:.4});f.paint(f.line([[h[0]-2.6,h[1]-8.4],[h[0]+1.6,h[1]-8.4]],1.8),'#8a5836',{t:3.2})},
 // big things held in both arms: x,y is the middle of the underside
 load(f,x,y,kind){if(kind==='sack'){f.paint(f.soft([[x-5,y],[x-5.6,y-5],[x-2,y-8.6],[x+3,y-8.4],[x+5.6,y-4.6],[x+5,y]]),'#c8a878',{t:3,n:.3,round:1});f.pen([[x-1.4,y-8],[x+2,y-6.6]],1,f.last)}else if(kind==='logs'){for(const[a,b]of[[-3,-1.8],[2.6,-1.8],[-.2,-5]]){f.paint(f.line([[x+a,y+b],[x+a+.01,y+b]],5),'#8a5a34',{t:2.8});f.paint(f.line([[x+a,y+b],[x+a+.01,y+b]],2.6),'#d8a868',{t:3.4,cast:0})}}
  else{f.paint(f.soft([[x-5,y-7],[x-2,y-9.4],[x+2,y-9.2],[x+5,y-7]]),kind==='bread'?'#c88a44':'#6f9a44',{t:3.3,n:.9});if(kind!=='bread')f.dots('#d8663a',`${x-3|0},${y-8|0},4 ${x+1|0},${y-8|0},4 ${x+3|0},${y-7|0},3`);f.paint(f.poly([[x-5.6,y-6.6],[x+5.6,y-6.6],[x+5.2,y],[x-5.2,y]]),'#a87440',{t:3.1});f.pen([[x-5,y-3.4],[x+5,y-3.4]],1,f.last)}},
 pack(f,s){const c='#8a6a3c';if(s.dir==='back'){f.paint(f.soft(s.uv('-.8,.12 0,.02 .8,.12 .94,.7 .7,1.02 -.7,1.02 -.94,.7')),c,{t:3.1,n:.2,round:1});const k=f.last;f.pen(s.uv('-.8,.4 .8,.4'),1,k);f.paint(f.line(s.uv('-.9,0 .9,0'),3.4),'#a85a4a',{t:3,round:1})}else if(s.dir==='side'){const[x,y]=s.T(-1,.1);f.paint(f.soft([[x+1,y],[x-4.4,y+1],[x-5,y+8],[x-3,y+11],[x+1.4,y+10.6]]),c,{t:3,round:1});f.pen([[x-4.4,y+4],[x+.6,y+3.6]],1,f.last);f.paint(f.line([[x-2.4,y-1],[x-2.4,y-1.01]],4),'#a85a4a',{t:3})}else for(const k of[-.6,.6])f.paint(f.line(s.uv(`${k},0 ${k*1.1},.5 ${k*1.5},.66`),1.5),'#6a4a30',{t:3,c:.4})},
 bowback(f,s){const[x,y]=s.T(0,.5);if(s.dir==='side'){const X=x-5.4;f.paint(f.line([[X+3,y-15],[X-.6,y-8],[X-1.4,y],[X-.6,y+8],[X+3,y+15]],1.1,1.9,2.1,1.9,1.1),'#a4602e',{t:3.2,c:.7});return}const k=s.dir==='back'?1:-1;f.paint(f.line([[x+k*10,y-13],[x+k*5.4,y-9],[x-k*1.6,y+1],[x-k*7,y+7],[x-k*11,y+13]].map(([a,b],i)=>[a+(i===2?k*-2.6:0),b-(i===2?2.4:0)]),1.1,1.9,2.2,1.9,1.1),'#a4602e',{t:3.2,c:.7});if(k>0)f.paint(f.line([[x+10,y-12.6],[x-10.6,y+12.6]],.9),'#e0d2b0',{t:3.4,c:0,cast:0})}};
// ---------- 8. THE LARGE FACE for the talk box. Same head box and the same hair, hats and beards; only the features are drawn finer.
function bigHead(f,s,L,o){const sk=L.skin,X=s.head[0]-4,Y=s.head[1]-10,t=s.t,M=o.mood,glad=M==='happy'||M==='love',e={...L.face,...(glad?{smile:1}:M==='love'?{blush:1}:{})},my=y=>y<0?1.3+y*1.1:y<3?1.3+y*.567:y,mx=x=>t>0?X+x*.94:X+8.46-x*.94;s.H={X,Y:Y+1.3};
 const pt=s.hp=q=>Fig.pts(q).map(([x,y])=>[mx(x),Y+my(y)]);s.hx=(q,m,tn)=>{for(const p of q.trim().split(' ')){const[x,y,z]=p.split(',').map(Number);const c=f.k;f.paint(f.line([[mx(x+.5),Y+my(y)+.5],[mx(x+.5)+.01,Y+my(y)+.5]],1.05),m||sk,{t:z===undefined?tn:z,c:0,cast:0})}};
 const br=L.brow||L.hair[1],ln=(q,m,tn,w)=>{const k=f.rib(f.P(pt(q)),[w]);f.paint(k,m,{t:tn,c:0,cast:0});for(let i=0;i<k.length;i++)if(k[i])f.keep[i]=1},warm=mix(sk,'#d8503c',.34);
 f.paint(f.soft(pt('-.5,4.5 .6,4.2 1.2,5.4 .9,7 .1,7.2 -.6,6')),sk,{t:2.9,c:.6});ln('.1,5 .3,6.4',sk,1.4,1.1);
 f.paint(f.soft(pt(jawOf(e))),sk,{t:3.25,c:.42,cast:1});const F=f.last;
 f.shade(f.soft(pt('1.9,4.3 4.2,4.1 4.3,6 2,6.2')),-.45,F);f.shade(f.soft(pt('6,4.1 8.2,4.3 8.1,6 6.1,6')),-.35,F);f.shade(f.soft(pt('1.4,8.2 4.6,9.4 8.4,7.8 7.4,10.6 3.4,10.6')),-.5,F);f.shade(f.soft(pt('1.3,6.2 3.4,6.3 3.2,7.6 1.6,7.4')),.4,F);
 if(e.blush||e.red)for(const q of['1.5,6.4 3.2,6.4 3.1,7.7 1.8,7.6','6.9,6.4 8.3,6.3 8.1,7.5 7,7.6'])f.dye(f.soft(pt(q)),warm,F);if(e.stub)f.dye(f.soft(pt('.6,6.8 3.4,7.6 5.2,7.4 8.8,6.6 8.6,10.6 1,10.6')),mix(sk,br,.26),F);
 // eyes
 const ex=e.ex||0,ey=e.ey||0,es=e.es||0,mw=e.mw||1,nl=e.nl||0;[[3-ex,0],[7.05+ex*.7,1]].forEach(([x,far])=>{const[[a,b]]=f.P(pt(`${x},${5.2+ey}`)),cx=Math.round(a),cy=Math.round(b),d=t>0?1:-1;if(e.patch&&!far){f.paint(f.soft(pt('1.6,4 4.3,4 4.3,6.2 3,6.8 1.7,6.2')),'#40343c',{t:3});ln('4,4.4 8.6,2.6',"#40343c",1.4,1.4);ln('1.8,4.4 .2,4',"#40343c",1.4,1.4);return}
  if(o.shut){for(let i=-2;i<=2;i++)f.raw(cx+i,cy+(Math.abs(i)<2?1:0),sk,.4);return}
  if(L.ad&&(L.ad.nighteyes||L.ad.glareeyes)){const N=L.ad.nighteyes,G=L.ad.glareeyes,top=N?-3:-2,lo=es===1&&!N?0:1,x0=-1,ir=mat(N?mix(e.eye||'#4a3230','#1c1026',.25):G?mix(e.eye||'#4a3230','#a8ccd0',.4):e.eye||'#4a3230');for(let i=-2;i<=(far?1:2);i++)f.raw(cx+(far?-i*d:i),cy+top,INK,1.6);for(let j=top+1;j<=lo;j++)for(let i=x0;i<=1;i++)f.raw(cx+i,cy+j,j>=lo?ir:mat(INK),j>=lo?3:1);f.raw(cx-1,cy+top+1,'#f0e4d4',4.4);if(N)f.raw(cx,cy+top+1,'#8a7a9a',3);
   if(G){const c='#c4e2e4';f.raw(cx+1,cy-1,c,4.4);f.raw(cx+1,cy,c,3.6);if(lo>0)f.raw(cx+1,cy+1,c,3);f.raw(cx+2,cy,c,2.8)}for(let i=x0;i<=1;i++)f.raw(cx+i,cy+lo+1,sk,2.2);if(e.lash)f.raw(cx+(far?d:-d)*3,cy+top,INK,1.6);return}
  const w=far?1:2;for(let i=-2;i<=w;i++)f.raw(cx+(far?-i*d*1:i*1)*1,cy-2,INK,1.6);for(let j=-1;j<=(es===1?0:1);j++)for(let i=-1;i<=1;i++)f.raw(cx+i,cy+j,j===(es===1?0:1)?mat(e.eye||'#4a3230'):mat(INK),j===(es===1?0:1)?2.4:1);f.raw(cx-1,cy-1,'#e8d8c8',4);for(let i=-1;i<=1;i++)f.raw(cx+i,cy+(es===1?1:2),sk,es===2?2.8:2.2);
  const out=far?d:-d;f.raw(cx+out*2,cy-1,e.lash?INK:sk,e.lash?1.4:2);f.raw(cx+out*2,cy,sk,2.6);if(es===3){f.raw(cx+out*2,cy-2,sk,3);f.raw(cx+out*2,cy-1,INK,1.6);f.raw(cx+out*3,cy,sk,2)}if(es===2)for(let i=-1;i<=1;i++)f.raw(cx+i,cy-3,sk,2.4);if(e.lash)f.raw(cx+out*3,cy-2,INK,1.6)});
 const bw=e.heavy?2.8:e.thin?1.2:1.9;const tilt=M==='sad'||M==='worried'?.62:M==='angry'?-.75:0,by=q=>Fig.pts(q).map(([x,y])=>{const w=clamp(x<5?(x-1.7)/2.4:(8.2-x)/2);return[x+(x<5?-ex:ex*.7),y+ey+(es===2?-.35:0)-tilt*w+tilt*.5*(1-w)+(glad?-.25:0)-(L.ad&&L.ad.nighteyes?.4:0)]});ln(by(e.kind?'1.7,3.7 2.8,3.1 4,3.3':e.arch?'1.7,3.6 3.1,2.8 4.1,3.4':'1.7,3.5 2.9,3.1 4.1,3.4'),br,2,bw);ln(by(e.kind?'6.2,3.3 7.3,3.1 8.2,3.7':e.arch?'6.1,3.4 7.1,2.8 8.2,3.6':'6.1,3.4 7.2,3.1 8.2,3.5'),br,1.6,bw);
 // nose
 const no=q=>Fig.pts(q).map(([x,y])=>[x,y+(y>6?nl:0)]),mo=q=>Fig.pts(q).map(([x,y])=>[5.3+(x-5.3)*mw,y+nl*.4]);
 const nw=e.big?.45:0;ln(no('5.3,4.7 5.6,6.2'),sk,4.3,1.3);ln(no(`6.2,5.2 ${6.5+nw},6.6`),sk,2,1.3);f.paint(f.soft(pt(no(`${4.8-nw},6 6.1,5.9 ${6.5+nw},6.8 5.7,7.2 ${4.7-nw},6.9`))),e.red?warm:sk,{t:3.7,c:.5,cast:0});ln(no(`${4.7-nw},7.2 5.6,7.45 ${6.4+nw},7.1`),sk,1.3,1.1);
 // mouth
 if(o.mouth){f.paint(f.soft(pt(mo('4.1,8.1 5.3,7.95 6.5,8.1 6.1,8.9 4.6,8.9'))),'#8a3a3c',{t:1.6,cast:0,c:.3});ln(mo('4.6,9.2 6,9.2'),e.lip?'#b04a44':sk,2.4,1.1)}else if(!e.nomouth){ln(mo(glad?'3.3,7.7 4.3,8.55 5.4,8.8 6.5,8.4 7.2,7.7':M==='sad'?'3.9,8.8 5.2,8.3 6.6,8.8':M==='angry'?'4,8.7 5.3,8.35 6.6,8.6':M==='worried'?'4.3,8.55 5.3,8.3 6.2,8.55':e.smile?'3.7,8 4.5,8.45 5.8,8.5 6.8,8':'4,8.3 5.3,8.25 6.6,8.35'),mix(sk,'#7a2c34',.5),1.1,1.15);if(e.lip){ln(mo('4.4,8 5.2,7.85 6.1,8'),"#b04a44",2.6,1.1);ln(mo('4.5,8.9 6,8.9'),"#b04a44",3,1.5)}else ln(mo('4.7,9 5.9,9'),sk,2.1,1.1);if(e.smile&&!tilt)ln(mo(glad?'2.9,7.2 3,8':'3.3,7.5 3.4,8.1'),sk,2,1.1)}
 if(e.old){ln('2,6.6 3.3,6.8',sk,2,1.1);ln('3.6,7.2 3,8.4',sk,1.9,1.1);ln('6.9,7.2 7.4,8.2',sk,1.8,1.1);ln('2.8,2.4 6.4,2.2',sk,2.3,1.1);ln('1.2,4.8 1.5,5.6',sk,2,1.1);ln('6.6,6.7 7.7,6.6',sk,1.9,1.1)}
 if(e.freck)for(const[x,y]of[[2.2,6.6],[3,7],[3.6,6.4],[6.9,6.7],[7.5,6.4],[7.6,7.1]]){const[[a,b]]=f.P(pt(`${x},${y}`));f.raw(Math.round(a),Math.round(b),mix(sk,'#8a3c28',.4),2.8)}
 if(e.scar){ln('7.3,5.9 7.7,7 7.4,8',mix(sk,'#f0b8a0',.5),4,1.2)}
 if(e.glass){const g='#6a4a44';for(const x of[3,7]){const q=[];for(let i=0;i<=10;i++)q.push([x+Math.cos(i/10*6.29)*1.5,5.25+Math.sin(i/10*6.29)*1.35]);ln(q,g,2.6,1.1)}ln('4.4,5 5.6,5',g,2.6,1.1);ln('1.5,5 .2,4.8',g,2.4,1.1)}}
// ---------- 9. PUTTING ONE TOGETHER, in the same order for everybody
const KIND={staff:'pole',cane:'pole',stick:'pole',crutch:'pole',hoe:'tool',spade:'tool',pick:'tool',axe:'tool',rake:'tool',fork:'tool',broom:'tool',rod:'tool',lantern:'hang',bucket:'hang',basket:'hang',bag:'hang',can:'hang',pot:'small',book:'small',cup:'small',bow:'slung',guitar:'slung',quiver:'back',pack:'back'};
const HOLD={pole:'grip',tool:'grip',hang:'fist',small:'flat',slung:'grip'};
// lean: -1 closer to A (plain, natural) .. 0 .. +1 closer to D (longer limbs, bigger coats and hats). Faces never change.
const LONG={coat:1,cardigan:1,wrapj:1,cape:1,skirt:1};
function leaned(L,a){const b={...BODY,...L.body},H=b.leg+b.tor,q={...L};const fit=l=>Math.min(l,1+(b.leg-1.2)/b.tor);if(a){const m=k=>1+k*a;b.leg*=m(.12);b.up*=m(.1);b.fo*=m(.1);b.neck*=m(.12);b.tor*=m(.02);b.lw*=m(-.05);b.aw*=m(-.04);b.flare=(b.flare||2.4)*m(.3);if(b.belly){b.wa*=m(.1);b.hi*=m(.08);b.belly*=m(.12)}if(b.sh>7.6)b.sh*=m(.09);
  const r=(b.leg+b.tor)/H;q.sleeve={...L.sleeve};if(L.sleeve.roll==null)q.sleeve.w=Math.max(-.3,(L.sleeve.w||0)+.55*a);if(L.pose){const P={...L.pose};for(const h of['hL','hR'])if(P[h])P[h]=[P[h][0]*m(.05),P[h][1]*r];P.tS=(P.tS||0)*m(.6);P.tH=(P.tH||0)*m(.6);P.hip=(P.hip||0)*m(.6);q.pose=P}
  if(L.play)q.play=L.play.map(([x,y])=>[x,GY-(GY-y)*r]);q.hatK=m(.32);q.brimK=m(.16)}
 q.wear=(L.wear||[]).map(([k,c,o])=>{o=o?{...o}:{};if(LONG[k]&&o.len){if(a&&(o.len>1.2||a>0))o.len=1+(o.len-1)*(1+.32*a);o.len=fit(o.len)}if(a&&(k==='coat'||k==='cardigan'))o.wide=(o.wide||1.1)+.07*a;return[k,c,o]});q.body=b;return q}
const DIG={spade:[ // G top hand, T tip, dy knees bent, lean; from the ground point
  {G:[6,-29],T:[12,-5],lean:.5},{G:[8.5,-23],T:[12.5,2],lean:2.4,dy:1.4},{G:[4,-20],T:[12,2.4],lean:1.4,dy:2.6},{G:[4,-22],T:[17,-11],lean:.2,dy:.6,soil:1}],
 swing:[{G:[3,-36],T:[-8,-51],lean:-.8},{G:[10,-30],T:[19,-25],lean:1.4},{G:[8,-19],T:[16,-1],lean:3,dy:2.4},{G:[4.5,-19],T:[12.5,-1],lean:1.4,dy:1.6}],
 spadeF:[{G:[-3,-28],T:[1,-6]},{G:[-2,-23],T:[1,1],dy:1.2},{G:[-2,-20],T:[1,1.4],dy:2.4},{G:[-5,-22],T:[5,-9],soil:1}],
 swingF:[{G:[-2,-37],T:[-6,-52]},{G:[-2,-28],T:[9,-33]},{G:[-3,-20],T:[1,1],dy:2.4},{G:[-3,-20],T:[0,-1],dy:1.6}]};
function build(L0,dir='front',fr=null,act,o={}){const big=act==='portrait',L=leaned(L0,o.lean===undefined?api.lean:o.lean);act=act||(fr==null?'idle':'walk');if(big)dir='front';
 const side=dir==='side',back=dir==='back',front=dir==='front',ph=(act==='walk'||act==='carry'||act==='lift')?fr:null,moving=ph!=null,F=(fr||0)%4|0,b=L.body,ka=(b.up+b.fo)/13,kh=(b.leg+b.tor)/34,asleep=act==='sleep',gone=L.missing||{};
 const still=front&&!moving&&(act==='idle'||act==='talk'||act==='blink'),p=still?{...L.pose}:{},lay={first:[],body:[],L:[],R:[],top:[]},hn={L:'rest',R:'rest'},shut=asleep||act==='blink'||o.shut;if(o.free&&still){if(L.hand){delete p.hL;delete p.aL}if(L.off||L.hand==='guitar'){delete p.hR;delete p.aR}}let mouth=act==='talk'&&(F===1||F===2)||o.mouth;
 // 'main' is the person's right hand: left in the picture from the front, right from behind, near when seen from the side
 const M=back?'R':'L',O=back?'L':'R',sdOf=a=>a==='L'?-1:1;let main=L.hand,off=gone.arm?null:L.off;const slung=[];const drop=asleep||big||['dig','water','carry','sit','lift','swing'].includes(act)||o.free;
 for(const i of L.back||[])slung.push(i);let toolIn=null;for(const i of[main,off])if(KIND[i]==='tool')toolIn=toolIn||i;
 if(!still||big){if(KIND[main]==='slung'){slung.push(main);main=null}if(KIND[off]==='slung'){slung.push(off);off=null}}
 if(drop){main=off=null}
 if(side&&off&&KIND[off]==='hang'&&KIND[main]!=='hang')[main,off]=[off,main];
 const jobs=[];
 if(o.free)hn.L=hn.R='rest';const hold=(it,a)=>{const k=KIND[it],sd=sdOf(a),A='a'+a,H='h'+a,far=side&&a==='R';hn[a]=L['h'+(a===M?'L':'R')+'x']||HOLD[k];
  if(still&&!big&&(p[H]||p[A])){const lyr=k==='hang'||k==='small'?a:'first';if(it==='guitar'){jobs.push(['body',s=>PROP.guitar(f,...(L.play||[[44,51],[58.6,42]]))]);return}
   jobs.push([lyr,s=>{const h=s['arm'+a].H;if(it==='pick'){if(sd>0)PROP.pickup(f,h);else PROP.tool(f,it,[h[0]+2.4,h[1]+7],[h[0]-4.6,h[1]-15],1)}else if(it==='bow')PROP.bow(f,h,sd);else if(it==='hoe'||k!=='tool')PROP[it](f,it==='pot'?[h[0]-1,h[1]-.6]:h);else if(it==='spade'||it==='fork')PROP.tool(f,it,[h[0]+.4,h[1]-6*kh],[h[0]-.6,GY+(it==='fork'?0:.6)]);else if(it==='axe')PROP.tool(f,it,[h[0]+.6,h[1]-2],[h[0]-.6,GY-3],-sd);else PROP.tool(f,it,[h[0]-.4,GY],[h[0]+(it==='rod'?2:.6),GY-(it==='rod'?54:46)*Math.min(1,kh+.06)],-sd)}]);return}
  if(k==='pole'){p[A]=side?[9.4,6.4]:[sd*4.8,7.6];jobs.push([side?a:'first',s=>{const h=s['arm'+a].H;PROP[it](f,h)}])}
  else if(k==='hang'){const sw=moving?-Math.cos(ph*Math.PI/2)*1.6:0;p[A]=side?[2+sw,12.3]:[sd*2.6,12.1];jobs.push([a,s=>PROP[it](f,s['arm'+a].H)])}
  else if(k==='small'){p[A]=side?[6.4,8.6]:[sd*3.4,8.6];jobs.push([back?'first':a,s=>{const h=s['arm'+a].H;PROP[it](f,h)}])}
  else if(k==='tool'){if(side){p[A]=[4.8,7];jobs.push([far?'first':'L',s=>{const q=s['arm'+a];PROP.tool(f,it,add(q.H,3.4*ka,4.4*ka),add(q.S,-11*ka,-12.4*ka),it==='pick'?1:-1)}])}
   else if(back){p[A]=[sd*.6,5.4];hn[a]='none';jobs.push(['L',s=>{const q=s['arm'+a];PROP.tool(f,it,add(q.S,-sd*.6,2),add(q.S,sd*5.4*ka,-13*ka),-sd)}])}
   else{p[A]=[-sd*1,7.2];const ln=s=>{const q=s['arm'+a];return[add(q.H,-sd*1.6,4.6*ka),add(q.S,sd*4.8*ka,-13*ka)]};jobs.push(['first',s=>PROP.tool(f,it,...ln(s),-sd)],[a,s=>{const q=s['arm'+a],[A1,B1]=ln(s),k=clamp((A1[1]-q.S[1])/(A1[1]-B1[1]));f.paint(f.line([A1,mid(A1,B1,k)],1.7),'#a4672e',{t:3.2,c:.5})}])}}};
 if(main)hold(main,M);if(off)hold(off,O);
 if(still&&!big){if(L.hL&&!(o.free&&L.hand))hn.L=L.hL;if(L.hR&&!off&&!(o.free&&L.off))hn.R=L.hR}
 // things on the back
 if(!asleep&&act!=='sit')for(const it of slung){if(it==='quiver')jobs.push([back?'top':'first',s=>PROP.quiver(f,s,side?-1.05:back?-1:1)]);else if(it==='pack')jobs.push([back?'top':'body',s=>PROP.pack(f,s)]);else if(it==='bow')jobs.push([back?'top':'first',s=>PROP.bowback(f,s)]);
  else if(it==='guitar')jobs.push([back?'top':side?'top':'first',s=>{const[x,y]=s.T(side?-1.2:0,.5);PROP.guitar(f,[x+(front?1:-1),y+4],[x+(side?-3:front?-6.4:5),y-(front?11:8)])}],[front?'body':'none',s=>W_.strap(f,s,'#6a4a30')])}
 // ---- actions
 if(act==='talk'&&!off&&!gone.arm&&F>1){const a=side?'L':O;if(!(side&&main)){p['a'+a]=side?[7.4,F===2?6:7.2]:[sdOf(a)*(back?1:5.6),F===2?6:7.2];delete p['h'+a];hn[a]=back?'none':'open'}}
 if(act==='dig'){const it=o.tool||toolIn||'spade',sp=it==='spade'||it==='fork',q=DIG[(sp?'spade':'swing')+(side?'':'F')][F],z=([x,y])=>[x*kh*(back?-1:1),y*kh+(y>0?0:0)];p.dy=(q.dy||0);p.lean=q.lean||0;const G=z(q.G),T=z(q.T),U=T[0]-G[0],R=T[1]-G[1],h1=[G[0]+U*.06,G[1]+R*.06],h2=[G[0]+U*(sp?.5:.3),G[1]+R*(sp?.5:.3)];
  if(side){p.hR=sp?h1:h2;p.hL=sp?h2:h1;p.fL=[-3.6,0];p.fR=sp&&F===2?[6.4,-2.6]:[5.4,0]}else{p.hL=back?h2:h1;p.hR=back?h1:h2;p.fL=[-4.6,0];p.fR=[4.8,-.4]}hn.L=hn.R=back?'none':'grip';
  jobs.push([back?'first':'body',s=>{const A=[GX+G[0]-U*.06,GY+G[1]-R*.06],B=[GX+T[0],GY+T[1]];PROP.tool(f,it,A,B,side?(it==='pick'?1:F===0?-1:1)*1:1);if(q.soil){f.paint(f.soft([[B[0]-4,B[1]-1.6],[B[0]-1,B[1]-4],[B[0]+2,B[1]-1.6],[B[0]-.6,B[1]+.6]]),'#7a4a30',{t:3,n:.8})}
   if(B[1]>GY-1){const w=f.w;for(let y=GY+1;y<f.h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(Math.abs(x-B[0])<7)f.m[i]=null}f.paint(f.soft([[B[0]-4,GY+.6],[B[0]-1,GY-1.6],[B[0]+3,GY-1.4],[B[0]+4.4,GY+.8]]),'#7a4a30',{t:2.8,n:.8})}}])}
 if(act==='water'){const tl=[.05,.4,.55,.55][F];p['a'+M]=side?[7.4,7.4]:[sdOf(M)*5.4,8];hn[M]='fist';p.lean=side?.8:0;jobs.push([back?'first':M,s=>PROP.can(f,s['arm'+M].H,{tilt:tl,dir:side?1:sdOf(M),drops:F>1?F-1:0})])}
 if(act==='lift'){if(side){p.aL=[3.6,-11.6];p.aR=[5.4,-11.2]}else{p.aL=[1.2,-12.2];p.aR=[-1.2,-12.2]}hn.L=hn.R='open'}
 if(act==='swing'){const q=(side?[[-5,-8],[9.6,-4.4],[8.4,6]]:[[5,-9.4],[3,4],[-3,8.6]])[F%3];p['a'+M]=side?q:[q[0]*sdOf(M),q[1]];hn[M]='fist';p.lean=side?[-.6,.8,1.4][F%3]:0;if(side){p.fL=[-3.6,0];p.fR=[4.8,0]}}
 if(act==='carry'){const ld=o.load||L.load||'crate',y=-(b.leg+b.tor)+13.2*ka;if(side){p.aL=[7,10.4];p.aR=[8.4,10.4];hn.L='flat';jobs.push(['body',s=>ld!=='none'&&PROP.load(f,s.armL.S[0]+8.6,s.armL.S[1]+11.4*ka,ld)])}else{p.hL=[-4.6,y];p.hR=[4.8,y];hn.L=hn.R=back?'none':'flat';jobs.push([back?'first':'body',s=>ld!=='none'&&PROP.load(f,s.top[0],GY+y+1,ld)])}}
 if(act==='sit'){p.seat=o.seat===undefined?Math.min(8,b.leg*.42):o.seat;const k=L.sitHold;if(side){p.aL=[5.2,9.6];p.aR=[6.4,9.4]}else if(back){p.aL=[-.6,9];p.aR=[.6,9];hn.L=hn.R='none'}else{p.hL=[-4.2,-p.seat-2.4];p.hR=[4.4,-p.seat-2.2]}if(k&&KIND[k]==='small'&&!back){jobs.push([side?'L':'L',s=>PROP[k](f,s.armL.H)]);if(!side)p.hL=[-2.6,-p.seat-6]}}
 if(asleep){p.hL=[-3,-b.leg-1.6];p.hR=[1.6,-b.leg-3.4];p.fL=[-2.6,0];p.fR=[2.8,0]}
 if(big){delete p.hL;delete p.hR;p.tS=(L.pose&&L.pose.tS||0)*.6}
 if(gone.leg&&!side&&!p.fL){}
 const s=skel(L,dir,ph,p);s.skin=L.skin;s.L=L;s.play=0;
 const xf=big?{k:2.7,ox:s.head[0]+.2-32/2.7,oy:s.head[1]-42/2.7}:null,f=big?new Fig(64,64,xf):new Fig(112,84);if(big)f.cx=32;else f.cx=GX;
 for(const[l,fn]of jobs)if(lay[l])lay[l].push(fn);const run=l=>{for(const fn of lay[l])fn(s)};
 const sk=L.skin,mA=s['arm'+M],oA=s['arm'+O];
 if(asleep&&!o.bare){const[x,y]=s.head;f.paint(f.soft([[x-9.6,y-8],[x-8,y-10],[x,y-10.6],[x+8,y-10],[x+9.6,y-8],[x+9.6,y],[x+8,y+2],[x-8,y+2],[x-9.6,y]]),'#d8ccb4',{t:3.2,round:1,c:.3})}
 run('first');
 const late=(L.wear||[]).filter(w=>LATE[w[0]]),wear=(L.wear||[]).filter(w=>!LATE[w[0]]&&!(asleep&&!o.bare&&((w[2]&&w[2].len||0)>1.3||w[0]==='apron'||w[0]==='tied')&&w[0]!=='coat')).map(w=>asleep&&!o.bare&&w[0]==='coat'?[w[0],w[1],{...w[2],len:1.1}]:w),put=w=>W_[w[0]](f,s,w[1],w[2]||{});
 if(L.hair[2]&&L.hair[2].behind)0;
 const behind=back&&(act==='carry'||act==='sit'||act==='dig');
 if(side){run('R');if(!gone.arm)arm(f,s,s.armR,L.sleeve,sk,{t:2,hand:hn.R})}
 if(behind){arm(f,s,s.armL,L.sleeve,sk,{t:3,hand:'none'});if(!gone.arm||M==='R')arm(f,s,s.armR,L.sleeve,sk,{t:2.7,hand:'none'})}
 if(asleep&&!o.bare){neck(f,s,L);wear.forEach(put)}else if(!big){const lg=(g,t,d,off)=>{if(off&&gone.leg){const k=mid(g.kn,g.an,.2);f.paint(f.line([k,[g.ft[0],g.ft[1]-1]],1.8),gone.leg===1?'#a4672e':gone.leg,{t:3.2,c:.5});f.paint(f.line([[g.ft[0]-1,g.ft[1]-.4],[g.ft[0]+1.4*(d||1),g.ft[1]-.4]],1.8),'#40343c',{t:2.6});f.paint(f.line([g.h,g.kn,k],b.lw,b.lw*.86,b.lw*.8),L.legs||L.shorts||'#5a5068',{t});return}
  if(L.shorts){f.paint(f.line([g.h,g.kn,g.an],b.lw*.92,b.lw*.78,b.lw*.68),L.shorts,{t,c:.7});boot(f,g,L.boots,d,{t:t-.2,bare:L.bare,wide:L.wideft,k:b.leg<16?.86:1});f.paint(f.line([add(g.an,0,-1.6),g.an],b.lw*.78),L.socks||'#e6d6ac',{t,cast:0});if(L.legs)f.paint(f.line([g.h,mid(g.h,g.kn,.9)],b.lw+.6,b.lw+.8),L.legs,{t})}
  else if(L.bare){const u=clamp((L.bh-2.6)/Math.max(4,g.an[1]-g.kn[1])),w=b.lw*.7,q=mid(g.an,g.kn,u);boot(f,g,L.boots,d,{t:t-.1,bare:L.bare,wide:L.wideft,k:b.leg<16?.86:1});f.paint(f.line([q,add(g.an,0,1)],w,w*.8),L.skin,{t:t+.35,c:.7,cast:0});leg(f,s,{...g,an:q},L.legs,{t,wide:1});if(L.legs)f.paint(f.line([add(q,0,-1),add(q,0,.4)],b.lw+.6),L.legs,{t:t+.4,c:.6})}
  else{boot(f,g,L.boots,d,{t:t-.2,bare:L.bare,wide:L.wideft,k:b.lw>6.5?1.12:b.leg<16?.86:1});leg(f,s,g,L.legs,{t,wide:L.widelegs});if(L.bh){const u=clamp((L.bh-2.6)/Math.max(4,g.an[1]-g.kn[1]));f.paint(f.line([mid(g.an,g.kn,u),g.an],b.lw*.84,b.lw*.76),L.boots,{t:t-.1,cast:0})}}};
 const lap=act==='sit',lA=[s.legR,2.5,side?1:back?0:1,!back],lB=[s.legL,3,side?1:back?0:-1,back];
 if(lap&&!back){W_.seat(f,s,L.legs||'#5a5068');neck(f,s,L);wear.forEach(put)}
 lg(...lA);lg(...lB);if(L.patch&&front){const[x,y]=s.legL.kn;f.paint(f.poly([[x-2,y-1.6],[x+1.4,y-1.6],[x+1.4,y+1.8],[x-2,y+1.8]]),L.patch,{t:3.1,cast:0,c:.4})}
 if(lap&&!back){const w=wear.filter(w=>LONG[w[0]]&&(w[2].len||0)>1.35||w[0]==='apron'||w[0]==='pinafore');if(w.length)w.forEach(put)}
 else{if(L.legs)W_.seat(f,s,L.legs);neck(f,s,L);wear.forEach(put)}}else{neck(f,s,L);wear.forEach(put)}
 run('body');
 const pinned=a=>{const[x,y]=a.S,c=L.sleeve.col;f.paint(f.line([[x,y],[x+(back?-1:1),y+6.4]],5,5.4),c,{t:2.7,n:.2});f.paint(f.poly([[x-1.8,y+7.4],[x+3.4,y+8.4],[x+1.8,y+2.8],[x-2,y+3.4]]),c,{t:3.2});f.px(x|0,y+4|0,'#fff0c8',5)};
 if(side){run('L');arm(f,s,s.armL,L.sleeve,sk,{hand:hn.L})}
 else if(!behind){const go=(a,A,isM)=>{if(gone.arm&&!isM){pinned(A);return}if(!(back&&L.hand&&KIND[L.hand]==='tool'&&isM))run(a);arm(f,s,A,L.sleeve,sk,{t:isM?(back?2.7:3.1):(back?3:2.6),hand:hn[a],fl:!isM})};go(O,oA,0);go(M,mA,1)}
 else{run('L');run('R')}
 late.forEach(put);if(back){if(KIND[L.hand]==='tool'&&!behind)run('R');if(KIND[L.hand]==='tool'&&!behind)run('L')}run('top');
 if(L.ad&&big)chestOn(f,s,L);head(f,s,L,{shut,mouth,mood:o.mood});s.hk=1;if(L.ad&&!L.face.patch||L.ad&&!L.ad.nighteyes)headOn(f,s,L,{shut});const hc=L.hair;HAIR[hc[0]](f,s,hc[1],hc[2]||{});if(L.beard&&!back)BEARD[L.beard[0]](f,s,L.beard[1],L.beard[2]);if(L.beard&&mouth&&!back)s.hx(side?'8,8,0':'4,8,0 5,8,0 6,8,0','#7a2c34');
 if(L.ad){earsOn(f,s,L);if(big)chestHand(f,s,L)}
 if(L.pipe&&!back&&!asleep)pipe(f,s);if(L.earring&&dir!=='back')s.hx(side?'3,7,5':'0,7,5','#e8c050');
 if(L.hat&&!asleep&&!o.nohat){const hp=s.hp,K=L.hatK||1,B=L.brimK||1;if(K!==1)s.hp=q=>hp(Fig.pts(q).map(([x,y])=>[Math.abs(x-4.6)>5.4?4.6+(x-4.6)*B:x,y<0?y*K:y]));HAT[L.hat[0]](f,s,...L.hat.slice(1));s.hp=hp}if(L.gog&&!asleep){const hp=s.hp;s.hp=q=>hp(Fig.pts(q).map(([x,y])=>[x,y-2.4]));HAT.goggles(f,s);s.hp=hp}
 // a patched quilt over them, flat, with the body showing through as a soft ridge
 if(asleep&&!o.bare){const c=o.blanket||'#8a5a6a',Q=[c,mix(c,'#ecdcb2',.3),mix(c,'#c89038',.45),mix(c,'#3e5a78',.4)],w=Math.round(Math.max(b.hi,b.sh)+3.4),y=Math.round(GY-b.leg-b.tor*.5),e=GY+2;f.paint(f.poly([[GX-w,y+1],[GX-w+1,y],[GX+w-1,y],[GX+w,y+1],[GX+w,e-1],[GX+w-1,e],[GX-w+1,e],[GX-w,e-1]]),c,{t:2.9,n:.12,c:.12});const k=f.last;
  for(let j=0;j*4<e-y;j++)for(let i=0;i*4<w*2;i++)f.dye(f.poly([[GX-w+i*4,y+j*4],[GX-w+i*4+4,y+j*4],[GX-w+i*4+4,y+j*4+4],[GX-w+i*4,y+j*4+4]]),Q[hash2(i*3+(o.quilt||1),j*5+2)*4|0],k);
  const r=w*.62;f.shade(f.soft([[GX-r,y+2],[GX,y],[GX+r*.6,y+3],[GX+r*.5,GY-b.leg*.5],[GX+r*.5,GY-2],[GX,GY],[GX-r*.6,GY-2],[GX-r*.7,GY-b.leg*.5]]),.75,k);f.shade(f.line([[GX+r*.8,y+4],[GX+r*.7,GY-b.leg*.5],[GX+r*.7,GY-1]],2.4),-.7,k);f.shade(f.line([[GX+.6,GY-b.leg*.62],[GX+.4,GY-3]],1.2),-.8,k);f.shade(f.line([[GX+w-.6,y],[GX+w-.6,e]],1.2),-.8,k);
  f.paint(f.line([[GX-w+1,y+.6],[GX+w-1,y+.6]],2.2),'#ecdcb2',{t:3.1,c:.2,cast:.6})}
 return f}
// ---------- 10. THE TEN, as plain data. wear: [garment, colour, options], from the skin outwards
const SK={fair:'#dc9468',rose:'#dd8f6c',tan:'#c37a4e',brown:'#a0603c',deep:'#8e5638',old:'#d99c78'};
const WHO={
 man:{body:{},skin:SK.fair,turn:1,hair:['tousle','#6a4028'],face:{smile:1},legs:'#46588c',boots:'#7a4a2c',sleeve:{col:'#c4442e'},hand:'pot',hL:'flat',
  pose:{hip:-1,chest:.4,tS:-.06,tH:.08,fL:[-3.4,0],fR:[5,-.6],hL:[-9.4,-28.4],hR:[8.4,-19.6],sway:.4},
  wear:[['shirt','#e2d0a4'],['coat','#c4442e',{len:1.45,gap:.36}],['strap','#8a5a30',{bag:'#94804a'}],['scarf','#d8982e']]},
 woman:{body:{sh:5.7,ch:5,wa:3.9,hi:5.1,leg:22,tor:11.8,neck:1.4,aw:3.7,lw:5.2},skin:'#cc8456',turn:1,hair:['plait','#5c2630',{tie:'#e0b040',fall:'10,6 10.6,11 9.4,16.6'}],face:{smile:1,soft:1,lash:1,lip:1,thin:1,blush:1,kind:1},hat:['straw','#dcae4c','#b8433a'],legs:'#7c5a3c',boots:'#5a3428',bh:7.4,sleeve:{col:'#ecdcb2',roll:.12},hand:'hoe',hL:'grip',
  pose:{hip:1.2,chest:-.2,tS:.06,tH:-.1,fL:[-4.8,-.4],fR:[3.6,0],hL:[-11,-30],hR:[6,-20.6],hx:-.4},
  wear:[['shirt','#ecdcb2',{neck:SK.tan}],['vest','#3f8060'],['tied','#8c4468']]},
 wizard:{body:{sh:6,ch:5.8,wa:5.2,hi:5.6,leg:20.8,tor:12.8,flare:4.2,stoop:.4},skin:SK.old,turn:-1,hair:['side','#d8d2d2'],brow:'#d8d2d2',beard:['long','#d8d2d2'],face:{old:1,nomouth:1},hat:['wizard','#454a9c','#a8743c'],legs:'#4a3a54',boots:'#6a4030',sleeve:{col:'#4a4fa0',w:1.8},hand:'staff',hL:'grip',hR:'flat',
  pose:{hip:.4,fL:[-3,0],fR:[4,-.5],hL:[-12,-27],hR:[4.6,-23],sway:.4,tS:-.05},
  wear:[['skirt','#7a5580',{len:2.36}],['coat','#4a4fa0',{len:2.36,gap:.24,wide:1.14,trim:1}],['belt','#a8743c',{v:.92}]]},
 shop:{body:{sh:7.2,ch:8.8,wa:12.8,hi:12,leg:19.4,tor:15,belly:8,lw:7,aw:5,flare:.4,neck:2,up:7.4,fo:7},skin:SK.rose,turn:-1,hair:['side','#5a3428'],beard:['tache','#5a3428'],face:{wide:1,red:1,nomouth:1,kind:1},legs:'#554868',boots:'#6a4030',sleeve:{col:'#ead9b0',roll:.05},hL:'fist',hR:'flat',load:'bread',
  pose:{fL:[-5,0],fR:[5.6,-.6],hL:[-12.4,-21],hR:[7,-24],tS:.05},
  wear:[['shirt','#ead9b0',{len:1.04}],['vest','#8e3440'],['apron','#3f8482',{top:.84,len:1.5,w:.9,cloth:'#ead9b0'}]]},
 soldier:{body:{sh:6.8,ch:5.8,wa:4.8,hi:5.2,leg:21.8,tor:12.6,flare:3.4},skin:SK.old,turn:1,hair:['side','#e2dcd6'],brow:'#e2dcd6',beard:['tache','#e2dcd6'],face:{old:1,nomouth:1},hat:['kepi','#3f4c78','#b03a34'],legs:'#8e3a40',boots:'#3c2a34',bh:6.6,sleeve:{col:'#62749c',cuff:'#b03a34'},hand:'cane',hL:'fist',missing:{arm:1},
  pose:{hip:.6,fL:[-3,0],fR:[4.4,-.5],hL:[-11.6,-24],hR:[7,-20],sway:-.4,tS:.05,tH:-.04},
  wear:[['coat','#62749c',{len:2.1,gap:0,but:'#e0b040',but2:1,collar:'#b03a34',medal:1}],['belt','#7a4628',{v:.88,but:'#e8c050'}]]},
 miner:{body:{sh:6.6,ch:5.8,wa:4.7,hi:5.6,leg:21.4,tor:12,lw:5.8,aw:4.8},skin:SK.brown,turn:1,hair:['plait','#3e2430',{tie:'#c4442e',fall:'.2,6.6 -1.2,11 -.4,16.4'}],face:{soft:1,lash:1,smile:1},hat:['helmet','#e0a430'],legs:'#a87434',boots:'#4a2e2a',bh:5.6,patch:'#5f8a78',sleeve:{col:'#35827e',roll:.02},hand:'lantern',off:'pick',hL:'fist',hR:'grip',
  pose:{hip:-1,chest:.2,tS:-.06,tH:.08,fL:[-3.4,0],fR:[5,-.5],hL:[-10.8,-21],hR:[8.6,-29],hx:-.4},
  wear:[['shirt','#35827e'],['bib','#a87434',{belt:'#7a4628',but:'#e8c050'}],['scarf','#c4442e',{short:1}]]},
 music:{body:{sh:6,ch:5,wa:4.1,hi:4.5,leg:24.6,tor:12.6,lw:4.7,aw:3.9,up:7,fo:6.8},skin:SK.deep,turn:-1,hair:['curls','#34202e'],face:{smile:1},hat:['cap','#6a5a4c'],legs:'#3e4a68',boots:'#4a2e2a',sleeve:{col:'#8a3f5e'},hand:'guitar',hL:'flat',hR:'grip',play:[[44,51],[58.6,42]],
  pose:{hip:1,chest:0,tS:.07,tH:-.08,fL:[-5,-.4],fR:[3,0],hL:[-3,-25.4],hR:[11.4,-32.6],sway:.5},
  wear:[['shirt','#e2d0a4'],['coat','#8a3f5e',{len:1.8,gap:.34,flap:.1}],['scarf','#d8982e']]},
 gran:{body:{sh:5.6,ch:6,wa:6.2,hi:6.6,leg:17,tor:11.8,stoop:1.2,flare:2,neck:2,up:5.8,fo:5.6},skin:SK.old,turn:-1,hair:['bun','#e0d8d4'],brow:'#a89a9a',face:{old:1,smile:1,blush:1,soft:1,kind:1},legs:'#54486a',boots:'#6a4030',sleeve:{col:'#54609a'},hand:'cane',off:'basket',hL:'fist',hR:'fist',
  pose:{fL:[-3,0],fR:[3.6,-.4],hL:[-11,-21],hR:[8.6,-19],hip:.6},
  wear:[['shirt','#54609a'],['skirt','#54609a',{len:2.05}],['apron','#e6d6ac',{top:.84,len:1.8,w:.62}],['shawl','#c05a74',{edge:'#f0dcb4'}]]},
 child:{body:{sh:4.7,ch:4.6,wa:4.7,hi:4.4,leg:13.6,tor:9.4,neck:2,up:4.6,fo:4.4,lw:4.4,aw:3.8,flare:1},skin:SK.fair,turn:-1,hair:['tousle','#8a5230'],face:{smile:1,soft:1,blush:1,freck:1},legs:'#46588c',shorts:SK.fair,boots:'#7a4a2c',sleeve:{col:'#d8982e',w:.5},hand:'stick',hL:'fist',
  pose:{hip:.4,fL:[-2.6,0],fR:[3.8,-.6],hL:[-8.6,-16],hR:[5.6,-11.4],tS:-.05},
  wear:[['shirt','#d8982e',{len:1.2}],['scarf','#3c8a88']]},
 hunter:{body:{sh:8.8,ch:8,wa:7,hi:7,leg:21,tor:13.8,lw:6.8,aw:6,flare:1.8,up:7.4,fo:7},skin:SK.tan,turn:-1,hair:['tousle','#5e3626'],beard:['full','#5e3626'],face:{wide:1,nomouth:1,kind:1},hat:['fur','#7a5638','#b08a5c'],legs:'#5a5068',boots:'#5a3828',bh:8,sleeve:{col:'#8a6034',w:.4},hand:'bow',back:['quiver'],hL:'grip',hR:'fist',
  pose:{hip:-.6,fL:[-4.4,0],fR:[6.2,-.6],hL:[-14,-26],hR:[11.4,-19.6],tS:.04},
  wear:[['coat','#8a6034',{len:1.62,gap:0,rag:.25,wide:1.06}],['belt','#5e3626',{v:.92,but:'#e8c050'}],['strap','#5e3626'],['fur','#c09a6c']]}};
// ---------- 11. MAKING SOMEBODY UP. person(seed, {age, sex:'f'|'m', build, trade, skin, hair, lost:'arm'|'leg', scar, glasses, baby}) -> a description
// The same seed and wishes always give the same person. Anything left out is chosen.
const SKINS=['#ecb690','#e4a47e','#dc9468','#dd8f6c','#d49a68','#cc8456','#c37a4e','#b57048','#a0603c','#8e5638','#7e4c36','#6e4434'];
const HAIRC={black:'#34242e',dark:'#4a2c2c',brown:'#6a4028',chestnut:'#8a5230',auburn:'#7e3826',red:'#b8582c',sandy:'#b08850',blond:'#d4a858',grey:'#a49ca0',white:'#e0d8d4'};
const CLOTH=['#c4442e','#8a3f5e','#4a4fa0','#62749c','#3f8060','#35827e','#8a6034','#b5762e','#7a5580','#54609a','#8e3440','#66704a','#a4563a','#3e5a78','#6e5a4a','#a08048','#b9576a','#47707a','#7d6a9a','#c89038','#94684e','#5a7a8a'],PALE=['#ecdcb2','#e2d0a4','#d8c8b0','#cdd2c8','#dcc498','#c9b8a4','#dfcfc4'],LEGC=['#46588c','#3e4a68','#554868','#7c5a3c','#5a5068','#6a5a4c','#8a7350','#4a5a54','#6e4a44','#7a6a5a'],ACC=['#d8982e','#c4442e','#3c8a88','#e0a430','#b8433a','#c05a74','#6a8ab0','#e6d6ac','#8a5a9a'],BOOTC=['#7a4a2c','#5a3428','#4a2e2a','#6a4030','#3c2a34','#8a5a34'];
const TRADES=['gardener','farmer','miner','fisher','baker','carpenter','smith','weaver','shepherd','healer','scholar','musician','hunter','guard','porter','cook','potter','sweeper','walker','walker','idler','idler'];
const FIGURE={average:{},lanky:{sh:5.8,ch:4.8,wa:3.9,hi:4.3,leg:23.8,tor:12.6,neck:2.6,lw:4.6,aw:3.6,up:7,fo:6.8},heavy:{sh:7,ch:7.8,wa:8.8,hi:8.6,leg:20,tor:13.6,belly:4,lw:6.6,aw:5,flare:1,neck:1.8,up:7,fo:6.8},stout:{sh:6.8,ch:6.8,wa:6.8,hi:6.8,leg:19.6,tor:12.6,lw:6,aw:4.6,neck:1.8},broad:{sh:8.4,ch:7.4,wa:6.2,hi:6,leg:21,tor:13.4,lw:6.2,aw:5.4,up:7.2,fo:6.9},short:{sh:5.8,ch:5.4,wa:4.8,hi:5.2,leg:17.6,tor:11.6,lw:5,aw:4,up:6,fo:5.8,neck:1.8},tall:{sh:6.8,ch:5.8,wa:4.8,hi:5.1,leg:23.6,tor:13.2,neck:2.4,lw:5.2,aw:4.2,up:7.1,fo:6.9}};
function person(seed,w={}){let q=Math.imul(seed+1,2654435761)>>>0;const R=()=>{q=q+1831565813|0;let t=Math.imul(q^q>>>15,1|q);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},pick=a=>a[R()*a.length|0],odds=p=>R()<p,span=(a,b)=>a+(b-a)*R();for(let i=0;i<4;i++)R();
 const far=(a,...o)=>{for(let i=0;i<14;i++){const c=pick(a),x=hex(c);if(o.every(d=>{const y=hex(d);return Math.abs(x[0]-y[0])+Math.abs(x[1]-y[1])+Math.abs(x[2]-y[2])>95}))return c}return pick(a)};
 const age=w.age||pick([8,15,21,24,27,30,33,36,41,45,50,55,62,68,74]),sex=w.sex||pick(['f','m']),fem=sex==='f',kid=age<13,teen=age>=13&&age<18,old=age>=62,kind=w.build||pick(['average','average','lanky','heavy','stout','broad','short','tall']),trade=kid?'child':teen&&odds(.5)?'idler':w.trade||pick(TRADES);
 // body
 const b={...FIGURE[kind]};if(kid){const u=clamp((age-4)/9);Object.assign(b,{sh:lerp(4.1,5.2,u),ch:lerp(4.2,4.8,u),wa:lerp(4.3,4.4,u),hi:lerp(4.1,4.6,u),leg:lerp(9.6,16.6,u),tor:lerp(8,10.6,u),neck:1.8,up:lerp(3.9,5.4,u),fo:lerp(3.7,5.2,u),lw:4.4,aw:3.6,flare:1.4,belly:0})}else{const d={...BODY,...b};if(fem){d.sh-=.7;d.ch-=.5;d.wa-=.5;d.hi+=.25;d.aw-=.3;d.leg-=.3;d.tor-=.5}if(teen){d.sh*=.9;d.ch*=.92;d.leg*=.94;d.tor*=.94;d.belly=0;d.lw*=.92}if(old){d.leg*=.95;d.stoop=+span(.1,.9).toFixed(2);d.sh*=.96}d.leg*=span(.97,1.03);Object.assign(b,d)}
 // skin, hair, face
 const si=w.skin===undefined?R()*SKINS.length|0:w.skin,skin=typeof si==='string'?si:SKINS[si],dk=typeof si==='number'&&si>6,HC=HAIRC,hc0=w.hair||(old?pick([HC.white,HC.grey,HC.white]):dk?pick([HC.black,HC.black,HC.dark,HC.brown]):si>3?pick([HC.black,HC.dark,HC.brown,HC.chestnut]):pick([HC.dark,HC.brown,HC.chestnut,HC.auburn,HC.red,HC.sandy,HC.blond])),near=(a,b)=>{const x=hex(a),y=hex(b);return Math.abs(x[0]-y[0])+Math.abs(x[1]-y[1])+Math.abs(x[2]-y[2])},hc=w.hair||near(hc0,skin)>115?hc0:HC.black,grey=!old&&age>44&&odds(.5)?mix(hc,'#a49ca0',.55):hc;
 const face={jaw:fem?pick(['soft','soft','round','normal']):pick(['normal','normal','wide','long','round']),smile:odds(.55)?1:0,kind:odds(.4)?1:0,blush:odds(kid?.6:.25)?1:0,big:!kid&&odds(.3)?1:0};Object.assign(face,{ex:span(-.28,.28),ey:span(-.25,.3),es:kid?pick([0,2]):pick([0,0,1,2,3]),mw:span(.75,1.2),nl:kid?-.3:span(-.35,.4),eye:pick(['#4a3230','#5a3c28','#3a4a5a','#4a5a48','#4a3230'])});if(odds(.3))face.arch=1;if(kid)face.jaw=pick(['soft','round']);if(fem){face.lash=1;face.thin=odds(.5)?1:0;face.lip=!kid&&odds(.5)?1:0}else if(odds(.3)&&!kid)face.heavy=1;if(old)face.old=1;if(si<4&&odds(.3))face.freck=1;if(w.glasses||!kid&&odds(old?.25:.09))face.glass=1;if(w.scar||!kid&&odds(.04))face.scar=1;if(w.patch)face.patch=1;
 let hair;const tie=pick(ACC);{const curlP=dk?.6:.2;const LONGH=()=>odds(curlP)?pick([['mix',{cap:'curl',fall:'wavy',len:span(10,14)}],['mix',{cap:'afro'}],['mix',{cap:'rows',fall:'plaits',len:span(12,17),tie}],['mix',{cap:'middle',fall:'locs',len:span(11,17)}],['mix',{cap:'curl',fall:'knot',tie}],['mix',{cap:'rows',fall:'pony',len:span(10,14),tie}]]):pick([['mix',{cap:'part',fall:'loose',len:span(9,18)}],['mix',{cap:'middle',fall:'wavy',len:span(10,17)}],['mix',{cap:'fringe',fall:'loose',len:span(8,10)}],['mix',{cap:'fringe',fall:'pony',len:span(9,15),tie}],['mix',{cap:'part',fall:'pony',len:span(9,15),tie}],['mix',{cap:'middle',fall:'plaits',len:span(12,18),tie}],['mix',{cap:'part',fall:'knot',tie}],['plait',{tie,fall:pick(['10,6 10.6,11 9.4,16.6','.2,6.6 -1.2,11 -.4,16.4'])}],['bun',{}],['mix',{cap:'crop'}]]);
  const SHORT=()=>odds(curlP)?pick([['curls',{}],['mix',{cap:'afro'}],['stubble',{}],['mix',{cap:'crop'}],['mix',{cap:'middle',fall:'locs',len:span(8,14)}],['mix',{cap:'rows'}]]):pick([['tousle',{}],['mix',{cap:'crop'}],['mix',{cap:'part'}],['mix',{cap:'fringe'}],['mix',{cap:'middle',fall:'loose',len:span(8,11)}],['stubble',{}],['mix',{cap:'part',fall:'pony',len:span(8,11)}],['curls',{}]]);
  let h=fem?LONGH():SHORT();if(old&&fem&&odds(.5))h=pick([['bun',{}],['mix',{cap:'crop'}],['mix',{cap:'curl'}],['mix',{cap:'part',fall:'loose',len:9}]]);if(!fem&&age>40&&odds(.4))h=pick([['side',{}],['mix',{cap:'thin'}],['none',{}],['side',{}]]);if(kid&&h[0]==='stubble')h=['tousle',{}];hair=[h[0],grey,h[1]]}
 let beard;if(!fem&&age>20&&odds(age>40?.65:.42)){const k=pick(age>58?['long','full','tache','round','full','short']:['short','full','tache','goat','short','mutton','round','braid']);beard=[k,mix(grey,'#2a1a20',old?0:.12),{tie}];if(k!=='mutton'&&k!=='goat')face.nomouth=k==='tache'?1:0}else if(!fem&&age>19&&odds(.3))face.stub=1;
 // clothes
 const main=pick(CLOTH),pale=pick(PALE),low=far(LEGC,main),acc=far(ACC,main,skin),second=far(CLOTH,main,low),boots=pick(BOOTC),leather=pick(['#7a4a2c','#8a5a30','#6a4a34']),wear=[],L={seed,age,sex,trade,body:b,skin,turn:odds(.5)?1:-1,hair,face,legs:low,boots,bh:odds(.4)?span(5.4,8):0,sleeve:{col:main}};if(beard)L.beard=beard;if(old)L.brow=mix(grey,'#8a7a7c',.4);if(L.widelegs=!kid&&odds(.18)?1:0)L.bh=0;
 const patt=c=>odds(.3)?[pick(['stripe','wide','check','pin','dots']),mix(c,pick(['#ecdcb2','#2a1a30']),.4)]:undefined,add_=(...a)=>wear.push(a),big=b.belly>2;const bareNeck=odds(.35)?skin:undefined;
 const skirtOK=fem&&!kid&&odds(.45)||kid&&fem&&odds(.3),kneeLen=1+(b.leg*.52)/b.tor,longLen=1+(b.leg*.82)/b.tor;
 const tops={
  shirt(){const c=odds(.55)?pale:main;L.sleeve={col:c,pat:0};if(odds(.45))L.sleeve.roll=span(0,.5);add_('shirt',c,{neck:bareNeck,pat:patt(c)});if(!skirtOK&&odds(.35))add_('vest',c===main?second:main);else if(odds(.25))add_('braces',leather)},
  jumper(){L.sleeve={col:main,w:.5};const p=patt(main);if(p&&p[0]!=='dots')L.sleeve.pat=p;add_('jumper',main,{pat:p,knit:odds(.4)?1:0,roll:odds(.4)?1:0,patch:odds(.22)?second:undefined})},
  tee(){L.sleeve={col:main,roll:-.35};add_('shirt',main,{pat:patt(main),neck:bareNeck})},
  coat(){L.sleeve={col:main,w:span(0,.8),cuff:odds(.25)?acc:undefined};add_('shirt',far([...PALE,...CLOTH],main));add_('coat',main,{len:pick([1.2,1.45,1.7,Math.min(2,longLen)]),gap:pick([.2,.3,.36,0]),collar:odds(.35)?mix(main,'#2a1a30',.35):undefined,but:odds(.5)?'#e0c068':undefined,patch:odds(.2)?second:undefined,fur:odds(.1)?'#d8c4a0':undefined,rag:odds(.15)?.2:0,trim:odds(.15)?1:0})},
  cardigan(){L.sleeve={col:main,w:.5};add_('shirt',pale,{pat:patt(pale)});add_('cardigan',main,{len:span(1.2,1.7),patch:odds(.2)?second:undefined})},
  hoodie(){L.sleeve={col:main,w:.6};add_('jumper',main,{rib:1,patch:odds(.2)?second:undefined});add_('hoodback',main)},
  wrapj(){L.sleeve={col:main,w:.8};add_('wrapj',main,{len:span(1.2,1.7),edge:acc,sash:second})},
  bib(){const c=odds(.6)?main:pale;L.sleeve={col:c,roll:odds(.5)?span(0,.4):undefined};add_('shirt',c,{pat:patt(c)});add_('bib',low,{belt:odds(.4)?leather:undefined});if(odds(.3))L.patch=second},
  poncho(){L.sleeve={col:pale};add_('shirt',pale);add_('poncho',main,{band:acc})},
  dress(){L.sleeve={col:main,roll:odds(.5)?span(-.3,.4):undefined};const p=patt(main);add_('shirt',main,{pat:p,neck:bareNeck});add_('skirt',main,{len:odds(.5)?kneeLen:longLen,pat:p,hem:odds(.3)?acc:undefined,patch:odds(.2)?second:undefined});if(odds(.5))add_('belt',odds(.5)?acc:leather,{v:.86})},
  pinafore(){L.sleeve={col:pale,roll:odds(.4)?.1:undefined};add_('shirt',pale,{pat:patt(pale)});add_('pinafore',main,{len:kneeLen+.1})},
  skirt(){const c=odds(.5)?pale:second;L.sleeve={col:c,roll:odds(.4)?.1:undefined};add_('shirt',c,{neck:bareNeck,pat:patt(c)});add_('skirt',main,{len:odds(.5)?kneeLen:longLen,pat:patt(main),hem:odds(.3)?acc:undefined,patch:odds(.2)?second:undefined});if(odds(.4))add_('vest',far(CLOTH,main,c));else if(odds(.4))add_('belt',leather)}};
 const top=skirtOK?pick(['dress','dress','skirt','skirt','pinafore']):pick(kid?['shirt','jumper','tee','hoodie','bib','jumper']:trade==='smith'?['shirt','tee']:['shirt','shirt','jumper','tee','coat','coat','coat','cardigan','hoodie','wrapj','bib','bib','poncho']);tops[top]();
 const longTop=wear.some(x=>(x[2]&&x[2].len||0)>1.5);if(kid&&!skirtOK&&odds(.4)){L.shorts=skin;L.bh=0}
 // work: things for it, and things to carry
 const say={gardener:[['hoe','rake','spade','can'],['pot','basket']],farmer:[['fork','hoe','rake','bucket'],['sack']],miner:[['pick'],['lantern']],fisher:[['rod'],['bucket']],carpenter:[['axe'],[]],shepherd:[['staff','stick'],[]],healer:[['basket','bag'],[]],scholar:[['book'],[]],musician:[['guitar'],[]],hunter:[['bow'],[]],guard:[['staff','lantern'],[]],porter:[[null],[]],baker:[['basket',null],[]],cook:[[null,'cup'],[]],potter:[['pot'],[]],sweeper:[['broom'],[]],weaver:[['basket',null],[]],smith:[[null],[]],walker:[['stick',null,'bag'],[]],idler:[[null,null,'cup','bag','book'],[]],child:[[null,null,'stick','pot','bucket','basket'],[]]}[trade];
 let hand=pick(say[0]),offh=say[1].length&&odds(.35)?pick(say[1]):null;if(offh==='sack')offh=null;if(old&&!hand&&odds(.4))hand='cane';if(old&&KIND[hand]==='hang'&&odds(.4)){offh=hand;hand='cane'}const back=[];if(trade==='hunter')back.push('quiver');if(trade==='porter'||trade==='walker'&&odds(.5))back.push('pack');
 const ap={baker:'#ecdcb2',cook:'#dcd0c0',smith:'#7a4a34',potter:'#9a8468',weaver:0,healer:'#e2d0a4'}[trade];if(ap&&!longTop||ap&&skirtOK)add_('apron',ap,{top:.84,len:Math.min(1.75,longLen),w:big?.9:.68,cloth:big&&odds(.5)?acc:undefined});if((trade==='carpenter'||trade==='miner')&&!skirtOK)add_('toolbelt',leather);
 if(!kid&&!back.includes('pack')&&odds(.22))add_('strap',leather,{bag:odds(.7)?pick(['#94804a','#7a5a40','#6a7060']):undefined});if(odds(.3)&&top!=='poncho')add_(odds(.55)?'scarf':'kerch',acc,{short:odds(.4)?1:0});else if(fem&&!kid&&(old?odds(.4):odds(.08)))add_('shawl',acc,{edge:odds(.5)?'#f0dcb4':undefined});else if(!kid&&odds(.07))add_('cape',second,{len:Math.min(1.9,longLen)});else if(!kid&&!skirtOK&&odds(.06)&&top!=='poncho')add_('fur','#b89468');
 if(w.baby)add_('baby',acc===main?second:acc,{skin,hat:pale});if(odds(.16)&&L.sleeve.roll==null)L.sleeve.glove=leather;
 // hats
 const HT={gardener:['straw','straw','bucket','kerchief'],farmer:['straw','cap','kerchief','brim'],miner:['helmet'],fisher:['knit','bucket','bill'],shepherd:['brim','cap','flap'],hunter:['fur','brim','flap'],guard:['kepi','knit'],baker:['kerchief','cap'],cook:['kerchief','wrap','beret'],smith:['band','kerchief'],carpenter:['bill','cap','helmet'],walker:['brim','knit','bill','hood'],porter:['cap','knit','bill'],musician:['cap','beret','brim'],child:['knit','cap','bill','straw'],healer:['wrap','scarfhead','kerchief'],weaver:['wrap','scarfhead'],scholar:['beret','scarfhead']}[trade]||['cap','knit','beret','brim','scarfhead','wrap'];
 if(odds(trade==='miner'?.95:.46)){let h=pick(HT);if(!fem&&(h==='scarfhead'||h==='wrap'&&odds(.6)))h='cap';if(!fem&&h==='kerchief')h='band';const hcol=h==='straw'?pick(['#dcae4c','#c89a50','#e0c078']):h==='helmet'?pick(['#e0a430','#c8553a','#d8d0c0']):h==='fur'?'#7a5638':h==='kepi'?'#3f4c78':far([...CLOTH,...LEGC],main,hc),h2=h==='fur'||h==='flap'?pick(['#b08a5c','#d8c4a0']):h==='kerchief'||h==='wrap'?(odds(.4)?pale:undefined):h==='kepi'?'#b03a34':h==='bill'?undefined:acc;L.hat=[h,hcol,h2];const o=L.hair[2];if(h==='scarfhead'||h==='hood')L.hair=['none',L.hair[1]];else if(o&&(o.cap==='afro'||o.cap==='curl'))L.hair=['mix',L.hair[1],{...o,cap:'part',fall:o.fall==='knot'||!o.fall?'wavy':o.fall,len:o.len||9}];else if(o&&o.fall==='knot')L.hair=['mix',L.hair[1],{cap:'part',fall:'loose',len:8.5}];else if(L.hair[0]==='bun')L.hair=['mix',L.hair[1],{cap:'part',fall:'loose',len:8.5}]}
 // hurts, seldom
 const lost=w.lost||(!kid&&odds(.035)?pick(['arm','leg']):null);if(lost){L.missing={[lost]:lost==='leg'?pick(['#8a94a8','#a4672e']):1};if(lost==='leg'&&!hand&&odds(.5))hand='crutch';if(lost==='arm'){offh=null;if(hand==='guitar')hand=null}}
 if(hand)L.hand=hand;if(offh)L.off=offh;if(back.length)L.back=back;L.wear=wear;L.load=trade==='baker'?'bread':trade==='farmer'||trade==='porter'?'sack':trade==='carpenter'?'logs':'crate';
 L.pose=stance(L,{hand,offh,kid,skirtOK,big,lost},{odds,span,pick});return L}

function stance(L,{hand,offh,kid,skirtOK,big,lost},{odds,span,pick}){const b=L.body,wear=L.wear;
 // how they stand
 const H=b.leg+b.tor,ka=(b.up+b.fo)/13,sp=Math.min(b.hi*.62+.3,4.8),lead=odds(.5)?1:-1,P={hip:span(-1,1),tS:span(-.05,.05),tH:span(-.07,.07),sway:span(-.4,.4),fL:[-sp-(lead<0?span(0,1.2):0),0],fR:[sp+(lead>0?span(0,1.2):0),-.5],hx:pick([0,0,-.4,.4])},k=KIND[hand];
 if(kid||skirtOK){P.fL[0]=-sp*.86;P.fR[0]=sp*.86}
 if(k==='pole')P.hL=[-b.sh-4.6*ka,-H+(hand==='cane'||hand==='crutch'?13:9.6)*ka];else if(k==='tool')P.hL=[-b.sh-4*ka,hand==='pick'?-H+13*ka:-H+span(6,9)*ka];else if(k==='hang')P.aL=[-2,12.4];else if(k==='small')P.hL=[-b.sh-3.2*ka,-H+span(5.4,7)*ka];else if(hand==='bow')P.hL=[-b.sh-5*ka,-H+9*ka];else if(hand==='guitar'){P.hL=[-3,-H+11*ka];P.hR=[b.sh+4.6*ka,-H+4.6*ka];L.play=[[GX-4,GY-H+13.6],[GX+b.sh+3.6,GY-H+5.4]]}
 const free=(sd,A)=>{const r=pick(['down','down','down','hip','front','strap','pocket']);if(r==='hip'){P['h'+A]=[sd*(b.hi+(big?-3:.9)),-b.leg-(big?4:.6)];L['h'+A]='flat'}else if(r==='front'){P['h'+A]=[sd*1.4,-b.leg-2.4];L['h'+A]='flat'}else if(r==='strap'&&wear.some(x=>x[0]==='strap'||x[0]==='braces'||x[0]==='bib')){P['h'+A]=[sd*2.4,-H+5.6*ka];L['h'+A]='fist'}else if(r==='pocket'&&!kid){P['h'+A]=[sd*(b.hi*.86),-b.leg+1.6];L['h'+A]='none'}else P['a'+A]=[sd*span(1.2,2.4),12.2]};
 if(!hand)free(-1,'L');if(!offh&&!P.hR&&lost!=='arm')free(1,'R');else if(offh){if(KIND[offh]==='tool')P.hR=[b.sh+3.6*ka,-H+7*ka];else P.aR=KIND[offh]==='small'?[-.6,8]:[2.2,12.4]}
 return P}
// ---------- 11b. PARTS THE GAME ASKS FOR: its extra haircuts, hats and small things
Object.assign(CAPS,{
 slick:['.6,3.6 .2,1.4 1.8,-.6 4.6,-1.3 7.6,-.6 9,1.4 8.7,3.6 7.6,1.2 4.8,.2 2,1.2','.4,1 2.4,-1 6.6,-1 8.8,1 9,5 7.4,8.4 4.5,9 1.6,8.4 0,5','7.6,1 5.8,-1.2 2.4,-1.2 .1,1 -.3,4.4 .4,8 2,8 2.6,5 4.6,2.4'],
 shag:['.2,7.4 -1,4 -.4,.4 2,-1.6 5.6,-1.9 8.8,-.6 10,2.6 9.6,7 8.6,4 7,2.8 5.4,3.4 3.6,2.4 1.6,3.8','.2,1 2.2,-1.4 6.8,-1.4 9.2,1 9.6,5.4 8.4,9.4 6.4,8.6 4.6,9.8 2.6,8.8 .6,9.4 -.4,5','8.6,2.8 7.8,-.2 5.2,-1.9 1.8,-1.4 -.6,1.4 -.9,5 .2,9.2 1.8,8.4 2.8,8.8 3.2,5.4 6,3']});
Object.assign(HAIR,{
 // short at the sides, long on top
 under(f,s,c){HAIR.stubble(f,s,c);const D=s.dir;f.paint(f.soft(s.hp(D==='back'?'1.2,2.6 1.4,-.4 4.6,-1.8 7.8,-.4 8,2.6 4.6,3.6':D==='side'?'8.4,2 8,-.6 5,-2 1.6,-1 .4,1.6 2.4,2.6 5.4,2':'1,2.6 1,-.2 3.6,-1.8 6.6,-1.7 9,0 9,2.6 7,1.6 4.6,2 2.4,1.4')),c,{t:3.1,round:1});if(D!=='back')f.pen(s.hp('3.6,-1 2.6,1.4'),1,f.last)},
 hawk(f,s,c){HAIR.stubble(f,s,c);const D=s.dir;f.paint(f.soft(s.hp(D==='side'?'7.8,1.8 8.6,-1.6 6.8,-3.6 4.4,-4 1.6,-3 -.4,-.6 -.6,3 .6,5 1.6,2 4,.2':D==='back'?'3.2,6 3,0 3.4,-3.4 4.7,-4.4 6,-3.4 6.2,0 5.8,6':'3.4,2.2 3,-1 3.6,-3.6 4.8,-4.6 6,-3.6 6.4,-1 6,2.2')),c,{t:3.2,n:.8});f.pen(s.hp(D==='side'?'3.4,-3 3.6,.4':'4.7,-3.4 4.7,.8'),1,f.last)},
 spike(f,s,c){const p=s.hp,D=s.dir;f.paint(f.poly(p(D==='back'?'0,4 -.8,1 .8,1 .6,-2 2.6,-.8 3.6,-3.4 5,-1.2 7,-3 7.4,-.6 9.6,-.8 9,1.8 9.8,4 8,8 4.6,8.8 1.4,8':D==='side'?'8.6,2.4 9.2,-.4 7.4,-.8 7.4,-3 5.2,-1.4 3.6,-3.4 2.4,-1 0,-2 .2,.6 -1.6,1.6 -.4,3.4 -1,5.6 .8,7.8 2,7.6 2.8,5 4.8,3':'.4,5 -1,3 .2,1.8 -.8,-.6 1.6,-.6 2.2,-3 4,-1.4 5.6,-3.6 6.6,-1.2 9,-2.2 8.8,.2 10.4,1.2 9.4,2.6 9.2,4.8 8.2,2.8 6.8,1.6 5.8,3 4.4,1.6 3,3 2,2.2')),c,{t:3.1,round:1});const l=f.last;f.pen(p('3.6,-1 3,1.4'),1,l);f.pen(p('6.6,-1 6.2,1.2'),1,l)}});
Object.assign(HAT,{
 topper(f,s,c,b){const p=s.hp,B=s.dir==='back';f.paint(f.poly(p('.9,.6 .7,-4 .2,-7.6 3,-8.4 6.6,-8 9,-8.6 8.6,-4 8.7,.6')),c,{t:3,n:.2});f.pen(p('6.4,-7.4 6,-4.6 7,-3'),1,f.last);f.paint(f.poly(p('.8,-1.6 8.7,-1.6 8.8,.6 .7,.6')),b,{t:3,cast:0});f.paint(f.soft(p(B?'-1.8,1.4 1,.2 4.5,-.1 8.4,.2 11,1.4 8.6,2.4 4.5,2.6 .8,2.4':'-2,1.2 .4,.3 4.5,0 9,.4 11,1.4 8.8,2.1 4.5,1.8 .2,2.2')),c,{t:3.4,v:.7,cast:1.2})},
 flowers(f,s){const p=s.hp,D=s.dir;f.paint(f.line(p(D==='back'?'-.3,2.6 4.5,3.2 9.5,2.6':'-.3,2.2 4.5,.6 9.5,2.2'),1.5),'#5f8a3c',{t:3,cast:.8});const C=['#d8485a','#e8b84a','#ecdcb2','#c25a8a'];[-.2,2,4.6,7.2,9.3].forEach((x,i)=>{const y=(D==='back'?2.9:1.2)+Math.abs(x-4.5)*(D==='back'?-.05:.22);f.paint(f.line(p(`${x},${y} ${x+.02},${y}`),2.7),C[i%4],{t:3.4,cast:.5,round:1})})},
 goggles(f,s){const p=s.hp,D=s.dir;f.paint(f.line(p(D==='back'?'-.2,2.4 9.4,2.4':'-.2,1.6 9.4,1.4'),1.6),'#5a3a30',{t:3,cast:.8});if(D==='back')return;for(const x of D==='side'?[7.4]:[2.8,6.6]){f.paint(f.line(p(`${x},.9 ${x+.02},.9`),3.4),'#b8863c',{t:3,cast:.7});f.paint(f.line(p(`${x},.9 ${x+.02},.9`),1.8),'#8ecad0',{t:4,cast:0})}}});
Object.assign(W_,{
 necklace(f,s,c,o={}){if(s.dir==='back')return;for(const[u,v]of s.dir==='side'?[[.5,.1],[.62,.24]]:[[-.36,.06],[-.2,.18],[.2,.18],[.36,.06]]){const[x,y]=s.T(u,v);f.px(x|0,y|0,c,3)}const[x,y]=s.T(s.dir==='side'?.7:0,.3);f.px(x|0,y|0,o.gem||'#5aa8a0',5);f.px(x|0,(y|0)+1,o.gem||'#5aa8a0',3)},
 bandolier(f,s,c){W_.strap(f,s,c);const k=s.dir==='back'?-1:1;for(let i=1;i<6;i++){const u=i/6,[x,y]=s.T(lerp(-.62,.95,u)*k,u*.98);f.px(x|0,y|0,'#d8b45a',i%2?5:3)}},
 // things on the arm that is on the left of the picture from the front
 bandage(f,s){const a=s.dir==='back'?s.armR:s.armL;f.paint(f.line([mid(a.E,a.H,.25),mid(a.E,a.H,.75)],s.b.aw*.86),'#e8dcc4',{t:3.2,cast:0,c:.6});const[x,y]=mid(a.E,a.H,.5);f.pen([[x-1.4,y],[x+1.4,y+.6]],2,f.last)},
 armplate(f,s){const a=s.dir==='back'?s.armR:s.armL,[x,y]=a.S;f.paint(f.soft([[x-3.4,y+3.4],[x-3.2,y-.8],[x,y-2.6],[x+2.6,y-1],[x+2.8,y+3],[x,y+4]]),'#8f98aa',{t:3.2,round:1});f.pen([[x-2.6,y+1.6],[x+2,y+1.8]],1,f.last)},
 tattoo(f,s,c){const a=s.dir==='back'?s.armR:s.armL,q=mid(a.E,a.H,.45);for(const[i,j]of[[0,-1],[-1,0],[1,0],[0,1]])f.dye(f.line([[q[0]+i,q[1]+j],[q[0]+i+.01,q[1]+j]],1),c)}});
Object.assign(LATE,{necklace:1,bandage:1,armplate:1,tattoo:1});
const pipe=(f,s)=>{const p=s.hp,z=s.dir==='side';f.paint(f.line(p(z?'8,8.2 10.6,9':'6.2,8.3 9,9.2'),1),'#4a2e2a',{t:3,c:0});f.paint(f.poly(p(z?'10,7.6 12,7.6 11.8,10 10.2,10':'8.4,7.8 10.4,7.8 10.2,10.2 8.6,10.2')),'#7a4a2c',{t:3.2})};
// ---------- 11c. A BABY, wrapped. The same drawing serves both sizes
function babe(L,big,o={}){const xf=big?{k:3.5,ox:GX-9.2,oy:GY-19.4}:null,f=big?new Fig(64,64,xf):new Fig(112,84),x=GX,sk=L.skin,c=L.cloth,sh=o.shut;f.cx=big?32:GX;
 f.paint(f.soft([[x-5.6,GY-9],[x,GY-11],[x+5.6,GY-9],[x+7,GY-4],[x+4.6,GY-.2],[x,GY+.6],[x-4.6,GY-.2],[x-7,GY-4]]),c,{t:3,round:1,n:.2});const w=f.last;
 f.paint(f.soft([[x-5.8,GY-11.6],[x-4,GY-16.4],[x,GY-17.8],[x+4,GY-16.4],[x+5.8,GY-11.6],[x+4,GY-7],[x,GY-5.8],[x-4,GY-7]]),mix(c,'#fff0d0',.25),{t:3,round:1});
 f.paint(f.soft([[x-4.3,GY-11.4],[x-3,GY-14.8],[x,GY-15.8],[x+3,GY-14.8],[x+4.3,GY-11.4],[x+3,GY-8],[x,GY-7.2],[x-3,GY-8]]),sk,{t:3.5,c:.5,cast:0});const F=f.last;
 f.dye(f.and(f.soft([[x-3,GY-16],[x,GY-17],[x+3,GY-16],[x+2,GY-14.2],[x,GY-13.4],[x-2,GY-14.2]]),F),L.hair[1],F);f.shade(f.soft([[x+1.6,GY-15],[x+5,GY-13],[x+4,GY-8],[x+1.8,GY-8]]),-.5,F);
 const warm=mix(sk,'#d8503c',.3);if(big){for(const d of[-1,1]){f.dye(f.line([[x+d*2.7,GY-9.7],[x+d*2.7+.01,GY-9.7]],1.8),warm,F);const[[a,b]]=f.P([[x+d*1.75,GY-11.2]]),A=Math.round(a),B=Math.round(b);if(sh||o.mood==='happy'||o.mood==='love')for(let i=-2;i<=2;i++)f.raw(A+i,B+(Math.abs(i)<2?(sh?1:-1):0),INK,1.4);else{for(let j=-2;j<=2;j++)for(let i=-1;i<=1;i++)f.raw(A+i,B+j,j<2?INK:(L.face.eye||'#4a3230'),j<2?1:2.6);f.raw(A-1,B-1,'#f0e4d4',5)}for(let i=-2;i<=1;i++)f.raw(A+i,B-6,L.hair[1],2.4)}
   const m=(q,t,wd)=>{const k=f.rib(f.P(q),[wd]);f.paint(k,sk,{t,c:0,cast:0})};m([[x-.3,GY-9.9],[x+.3,GY-9.9]],4.5,2);m([[x-.4,GY-9.5],[x+.5,GY-9.5]],2,1.2);const up=o.mood==='sad'||o.mood==='worried'||o.mood==='angry'?-1:1;m([[x-1,GY-8.6],[x,GY-8.6+.35*up],[x+1,GY-8.6]],1,1.3)}
 else{const X=x|0;if(sh){f.raw(X-2,GY-11,sk,1.5);f.raw(X+2,GY-11,sk,1.5)}else{f.raw(X-2,GY-11,INK,1);f.raw(X+2,GY-11,INK,1)}f.raw(X-3,GY-10,warm,3.2);f.raw(X+3,GY-10,warm,2.8);f.raw(X,GY-10,sk,4.6);f.raw(X,GY-9,sk,1.6)}
 f.pen([[x-5.4,GY-7],[x-1,GY-4.4],[x+4.6,GY-2]],1,w);f.pen([[x+5,GY-7],[x+1.6,GY-4.6]],1,w);return f}
// ---------- 11d. FROM THE GAME. of(k): the game's own look of a person (skin, hair, hairC, top, hat, body, face, nose, extra, seed, age ...)
// -> a description. Only stored things are read, so the same person looks the same for ever, in old saves too.
const TRAITS={ex:[-.28,.28],ey:[-.25,.3],mw:[.76,1.2],nl:[-.2,.2],ht:[.955,1.045],wd:[.95,1.06],ch:[0,1]};
const rollOf=n=>{let q=Math.imul(n+1,2654435761)>>>0;const R=()=>{q=q+1831565813|0;let t=Math.imul(q^q>>>15,1|q);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};R();R();const o={R,pick:a=>a[R()*a.length|0],odds:p=>R()<p,span:(a,b)=>a+(b-a)*R()};return o};
const seedOf=k=>k.seed||((k.skin||0)*31+(k.face||0)*11+(k.nose||0)*101+(k.hairC?parseInt(k.hairC.slice(1),16)%9973:7)+1);
const toneOf=k=>k.tone!==undefined&&k.tone>>1===(k.skin||0)?k.tone:(k.skin||0)*2+(seedOf(k)>>1&1);
// small measures nobody names but everybody sees: how far apart the eyes sit, how wide the mouth is, how tall they grow. Passed on to children
const traits=k=>{if(k.fx)return k.fx;const r=rollOf(seedOf(k)*3+11),o={};for(const q in TRAITS)o[q]=+r.span(...TRAITS[q]).toFixed(3);return o};
const mixTraits=(a,b,r)=>{const A=traits(a),B=traits(b),o={};for(const q in TRAITS)o[q]=+(r.chance(.4)?A[q]:r.chance(.67)?B[q]:(A[q]+B[q])/2).toFixed(3);return o};
const farFrom=(a,b)=>{const x=hex(a),y=hex(b);return Math.abs(x[0]-y[0])+Math.abs(x[1]-y[1])+Math.abs(x[2]-y[2])};
const hairSafe=(h,skin)=>{for(const t of[0,.25,.42,.6,.75]){const c=t?mix(h,'#6a3a18',t):h;if(farFrom(c,skin)>95)return c}return mix(h,'#2c1a24',.7)};
const BODK=['average','stout','broad','heavy','lanky','tall'],FJ=['normal','wide','round','long','soft','wide','long','round'],FE=[0,1,2,3,0,3,1,3];
const JOBHAND={farmhand:['fork','hoe'],digger:['spade'],farmer:['hoe','rake'],gardener:['rake','can','hoe'],forester:['axe'],carpenter:['axe'],ploughwoman:['hoe'],tracker:['stick'],messenger:['bag'],runner:['bag'],potter:['pot'],beekeeper:['bucket'],cook:['cup'],clerk:['book'],teacher:['book'],copyist:['book'],mapmaker:['book'],sketcher:['book'],judge:['book'],checker:['book'],healer:['basket'],hunter:['bow'],archer:['bow'],lamplighter:['lantern'],gravekeeper:['spade'],guard:['staff'],gatekeeper:['staff'],housekeeper:['broom'],collector:['basket'],stonecutter:['pick'],surveyor:['staff'],hermit:['stick'],shopkeeper:['basket'],weaver:['basket'],taster:['basket'],storyteller:['cup'],fisher:['rod']};
function hairFor(k,hc,fem,kid,r,tie){const w=k.hair||0,M=(cap,fall,len)=>['mix',hc,{cap,fall,len,tie}];switch(w){
 case 1:return['tousle',hc,{}];case 2:return M(r.odds(.5)?'fringe':'part','loose',9.4);case 3:return M(r.odds(.6)?'part':'middle',r.odds(.4)?'wavy':'loose',r.span(13,17));case 4:return M(r.odds(.3)?'fringe':'part','pony',r.span(12,15));case 5:return['bun',hc,{}];
 case 6:return fem?M('curl','wavy',r.span(9,13)):['curls',hc,{}];case 7:return M(r.odds(.4)?'rows':'middle','plaits',r.span(12,16));case 8:return['spike',hc,{}];case 9:return['none',hc,{}];case 10:return['under',hc,{}];case 11:return['stubble',hc,{}];case 12:return['hawk',hc,{}];
 case 13:return M('middle','locs',r.span(10,15));case 14:return M('slick','pony',r.span(8,10));case 15:return M('slick','knot');case 16:return['mix',hc,{cap:'shag'}];case 17:return fem?M('rows','plaits',r.span(11,15)):M('rows');case 18:return M('afro');
 case 19:return['plait',hc,{tie,fall:r.odds(.5)?'10,6 10.6,11 9.4,16.6':'.2,6.6 -1.2,11 -.4,16.4'}];case 20:return kid?M('crop'):r.odds(.5)?['side',hc,{}]:M('thin');case 21:return['mix',hc,{cap:'slick'}];case 22:return M('shag','wavy',r.span(12,15));case 23:return M('middle','loose',r.span(8,9.4))}
 return M('crop')}
const DESC=new Map(),FIELDS=['skin','tone','hair','hairC','eyeC','top','topC','pantC','hat','hatC','body','me','face','brow','nose','beard','cape','seed','age','yr','job'];
const sigOf=k=>FIELDS.map(q=>k[q]).join()+'|'+(k.extra||[]).join()+'|'+(k.fx?Object.values(k.fx).join():'')+(k.adapt||k.from?'|'+(k.adapt||[]).join()+'|'+(k.from||''):'');
function of(k){const sig=sigOf(k);let L=DESC.get(sig);if(L)return L;L=describe(k);if(DESC.size>700)DESC.clear();DESC.set(sig,L);L.sig=sig;return L}
function describe(k){const S=seedOf(k),r=rollOf(S),{pick,odds,span}=r,T=traits(k),X=new Set(k.extra||[]),age=k.age||'adult',baby=age==='baby',kid=age==='child'||age==='kid',teen=age==='teen',old=age==='elder'||X.has('wrinkles'),fem=k.me==='she'||k.me!=='he'&&(S&3)===1;
 const skin=SKINS[clamp(toneOf(k),0,11)],hr=k.hairC||'#4a2c2c',hc=hairSafe(age==='elder'?mix(hr,'#d6d0d2',.8):hr,skin),main=k.topC||'#a83e30',low=k.pantC||'#46588c';
 if(baby)return{baby:1,skin,hair:['tousle',hc,{}],cloth:mix(pick(['#e6d6ac','#c9a0a0','#9ab8b0','#d8b870','#a8b0cc']),main,.25),face:{eye:k.eyeC||'#4a3230'}};
 // body
 const kind=BODK[k.body||0],b={...FIGURE[kind]};
 if(kid){const u=clamp(((k.yr||8)-3)/9);Object.assign(b,{sh:lerp(4.1,5.3,u),ch:lerp(4.2,4.9,u),wa:lerp(4.3,4.5,u),hi:lerp(4.1,4.7,u),leg:lerp(9.4,17,u),tor:lerp(8,10.8,u),neck:1.8,up:lerp(3.9,5.5,u),fo:lerp(3.7,5.3,u),lw:4.4,aw:3.6,flare:1.4,belly:0});if(kind==='heavy'||kind==='stout'){b.wa+=.7;b.hi+=.5;b.ch+=.4}}
 else{const d={...BODY,...b};if(k.body===4){d.leg-=1.6;d.sh+=.3}if(fem){d.sh-=.7;d.ch-=.5;d.wa-=.5;d.hi+=.25;d.aw-=.3;d.leg-=.3;d.tor-=.5}d.wa*=T.wd;d.hi*=T.wd;if(teen){d.sh*=.9;d.ch*=.92;d.leg*=.94;d.tor*=.94;d.belly=0;if(kind==='heavy'){d.wa=6.2;d.hi=6.2;d.ch=6}d.lw*=.92}if(age==='elder'){d.leg*=.95;d.stoop=.3+.5*T.ch;d.sh*=.96}Object.assign(b,d)}
 b.leg*=T.ht;b.tor*=1+(T.ht-1)*.5;
 // face
 const fi=k.face||0,ns=k.nose||0,bw=k.brow||0;let jaw=FJ[fi];if(fem&&jaw==='wide')jaw='normal';if(kid)jaw=jaw==='round'||jaw==='wide'?'round':'soft';
 const face={jaw,es:FE[fi],ex:T.ex,ey:T.ey,mw:T.mw,nl:kid?-.3:clamp([-.3,-.05,.12,.3,.05][ns]+T.nl*.4,-.36,.42),eye:k.eyeC||'#4a3230',smile:(S>>2)%9<5?1:0,kind:(S>>3)%5<2?1:0,blush:kid?(S>>4)%5<3?1:0:(S>>4)%4===0?1:0};if(!kid&&ns>2)face.big=1;
 if(bw===1&&!kid)face.heavy=1;if(bw===2)face.arch=1;if(bw===3||fem&&bw===0&&S&1)face.thin=1;if(fem){face.lash=1;if(!kid&&(S>>5)&1)face.lip=1}if(old)face.old=1;if(X.has('freckles'))face.freck=1;if(X.has('glasses'))face.glass=1;if(X.has('scar'))face.scar=1;if(X.has('eyepatch'))face.patch=1;
 const acc=[k.hatC,...ACC.slice(S%9),...ACC].find(c=>c&&farFrom(c,main)>95&&farFrom(c,skin)>70)||'#d8982e',pale=pick(PALE),second=[...CLOTH.slice(S%11),...CLOTH].find(c=>farFrom(c,main)>95&&farFrom(c,low)>80),leather=pick(['#7a4a2c','#8a5a30','#6a4a34']);
 const L={seed:S,body:b,skin,turn:S&1?1:-1,face,legs:low,boots:pick(BOOTC),bh:odds(.4)?span(5.4,8):0,sleeve:{col:main},hair:hairFor(k,hc,fem,kid,r,acc)};
 const bd=kid||teen||fem&&k.me==='she'?0:k.beard||0;if(bd===1)face.stub=1;else if(bd){const q=['','','tache','short',odds(.3)?'round':'full','long','goat'][bd];L.beard=[q,mix(hc,'#2a1a20',old?0:.12),{tie:acc}];if(q==='tache')face.nomouth=1}if(old)L.brow=mix(hc,'#8a7a7c',.4);
 // clothes
 const wear=[],add_=(...a)=>wear.push(a),big=(b.belly||0)>2,knee=1+(b.leg*.52)/b.tor,long_=1+(b.leg*.84)/b.tor,patt=(c,p)=>odds(p)?[pick(['stripe','wide','check','pin','dots']),mix(c,pick(['#ecdcb2','#2a1a30']),.4)]:undefined,bare=odds(.35)?skin:undefined;let top=X.has('robe')?8:k.top||0,skirt=0;
 if(kid&&[3,6,8,9].includes(top))top=2;
 switch(top){
  case 0:add_('shirt',main,{neck:bare,pat:patt(main,.35)});if(odds(.25)&&!X.has('apron'))add_('braces',leather);break;
  case 1:L.sleeve.roll=odds(.5)?span(0,.4):undefined;add_('shirt',main,{pat:patt(main,.4)});add_('bib',low,{belt:odds(.4)?leather:undefined});if(odds(.3))L.patch=second;break;
  case 2:{const p=patt(main,.4);L.sleeve.w=.5;if(p&&p[0]!=='dots')L.sleeve.pat=p;add_('jumper',main,{pat:p,knit:odds(.4)?1:0,roll:odds(.4)?1:0,patch:odds(.15)?second:undefined});break}
  case 3:L.sleeve.w=span(.1,.6);add_('shirt',pale);add_('coat',main,{len:span(1.35,1.6),gap:pick([.2,.3,.36]),collar:odds(.4)?mix(main,'#2a1a30',.35):undefined,but:odds(.5)?'#e0c068':undefined});break;
  case 4:{const p=patt(main,.45),l=X.has('gown')?long_+.1:kid?knee:odds(.5)?knee:long_;skirt=1;L.sleeve.roll=odds(.5)?span(-.3,.4):undefined;add_('shirt',main,{pat:p,neck:bare});add_('skirt',main,{len:l,pat:p,hem:odds(.35)?acc:undefined});if(odds(.6))add_('belt',odds(.5)?acc:leather,{v:.86});break}
  case 5:L.sleeve={col:pale,roll:odds(.4)?span(0,.4):undefined};add_('shirt',pale,{neck:bare});add_('vest',main);break;
  case 6:L.sleeve.w=span(.3,.8);L.sleeve.cuff=odds(.3)?acc:undefined;add_('shirt',pale);add_('coat',main,{len:Math.min(1.98,long_),gap:pick([.2,.28,.3]),collar:odds(.5)?mix(main,'#2a1a30',.35):undefined,but:odds(.4)?'#e0c068':undefined,trim:odds(.3)?1:0});break;
  case 7:skirt=fem?1:0;add_('shirt',main,{neck:bare});add_('skirt',main,{len:1.5,hem:odds(.5)?acc:undefined});add_('belt',leather,{v:.88});break;
  case 8:skirt=1;L.sleeve.w=1.4;add_('skirt',mix(main,second,.6),{len:long_+.12});add_('coat',main,{len:long_+.12,gap:.24,wide:1.12,trim:1});add_('belt',acc,{v:.92});break;
  case 9:L.sleeve.w=.2;add_('shirt',pale);add_('coat',main,{len:1.16,gap:pick([.2,.3]),collar:mix(main,'#1a1020',.3)});break;
  case 10:L.sleeve.col=pale;add_('shirt',pale);add_('poncho',main,{band:acc});break;
  case 11:L.sleeve.roll=span(-.05,.25);add_('shirt',main,{neck:bare,pat:patt(main,.35)});if(odds(.3)&&!X.has('apron'))add_('braces',leather);break;
  case 12:L.sleeve.roll=-.9;add_('shirt',main,{neck:skin,pat:patt(main,.2)});break;
  case 13:L.sleeve.w=.7;add_('wrapj',main,{len:span(1.2,1.5),edge:acc,sash:second});break;
  default:L.sleeve.w=span(.1,.6);add_('shirt',pale);add_('coat',main,{len:1.28,gap:.28,patch:second})}
 if(kid&&!skirt&&S%5<2){L.shorts=skin;L.bh=0}if(skirt)L.bh=Math.min(L.bh,5);
 // things worn over
 if(X.has('apron'))add_('apron',pick(['#ecdcb2','#dcd0c0','#9a8468','#7a4a34']),{top:.84,len:Math.min(1.75,long_),w:big?.9:.68});if(X.has('toolbelt'))add_('toolbelt',leather);if(X.has('satchel')||X.has('bag'))add_('strap',leather,{bag:pick(['#94804a','#7a5a40','#6a7060'])});if(X.has('bandolier'))add_('bandolier','#5a3428');
 if(X.has('necklace'))add_('necklace',pick(['#e8c050','#d8d0c0','#b8703a']),{gem:pick(['#5aa8a0','#c8503a','#7a6ac0'])});if(X.has('scarf'))add_('scarf',acc,{short:odds(.4)?1:0});if(X.has('shawl'))add_('shawl',acc,{edge:odds(.6)?'#f0dcb4':undefined});if(k.cape||X.has('cape'))add_('cape',k.cape||second,{len:Math.min(1.9,long_)});
 for(const q of['bandage','armplate'])if(X.has(q))add_(q,'#fff',{});if(X.has('tattoo')&&L.sleeve.roll!=null)add_('tattoo','#3a5a70',{});if(X.has('gloves')&&L.sleeve.roll==null)L.sleeve.glove=leather;if(X.has('pipe')&&!kid&&!teen)L.pipe=1;if(X.has('earring'))L.earring=1;
 // hats
 const HN=[null,'straw','knit',fem?'scarfhead':'kerchief','flowers','goggles','wizard','brim','cap','hood','kerchief','helmet','fur','topper','flap','kepi'][k.hat||0],c=k.hatC||'#7a5a40',dk=mix(c,'#2a1a30',.45);
 if(HN){L.hat=[HN,HN==='straw'?'#dcae4c':HN==='fur'?'#7a5638':HN==='helmet'&&farFrom(c,hc)<90?'#e0a430':c,HN==='straw'?c:HN==='fur'?'#b08a5c':HN==='flap'?'#d8c4a0':HN==='kepi'?(farFrom(c,'#b03a34')>90?'#b03a34':'#e0b040'):HN==='wizard'?'#a8743c':HN==='knit'?mix(c,'#ecdcb2',.35):HN==='kerchief'?undefined:dk]}
 else if(X.has('goggles'))L.hat=['goggles'];if(L.hat&&L.hat[0]!=='goggles'&&X.has('goggles'))L.gog=1;
 if(HN&&!['goggles','flowers'].includes(HN)){const o=L.hair[2]||{},w=L.hair[0];if(HN==='scarfhead'||HN==='hood')L.hair=['none',hc,{}];else if(o.cap==='afro'||o.cap==='curl'||o.cap==='shag')L.hair=['mix',hc,{...o,cap:'part',fall:o.fall==='knot'||!o.fall?(fem||o.cap==='afro'?'wavy':undefined):o.fall,len:o.len||9}];else if(o.fall==='knot'||w==='bun')L.hair=['mix',hc,{cap:'part',fall:'loose',len:8.5}];else if(w==='hawk'||w==='under')L.hair=['stubble',hc,{}];else if(w==='spike')L.hair=['tousle',hc,{}]}
 // hurts, only if they are written down
 const lost=X.has('onearm')?'arm':X.has('oneleg')?'leg':null;if(lost)L.missing={[lost]:lost==='leg'?'#a4672e':1};
 // what they hold when their hands have nothing else to do
 let hand=X.has('staff')?(old&&k.hat!==6&&S&1?'cane':'staff'):X.has('bow')?'bow':null,offh=null;for(const q of['lantern','book'])if(X.has(q)){if(hand)offh=q;else hand=q}if(!hand&&!kid&&JOBHAND[k.job]&&(S>>6)%10<6){hand=JOBHAND[k.job][(S>>4)%JOBHAND[k.job].length];if(hand==='bow'&&lost)hand=null}if(!hand&&age==='elder'&&(S>>5)%5<2)hand='cane';if(lost==='arm')offh=null;if(lost==='leg'&&!hand)hand='crutch';
 const back=[];if(X.has('bow')||hand==='bow')back.push('quiver');if(X.has('backpack'))back.push('pack');if(hand)L.hand=hand;if(offh)L.off=offh;if(back.length)L.back=back;L.wear=wear;
 if(k.from)fromOn(L,k);if(k.adapt)adaptOn(L,k);
 L.pose=stance(L,{hand,offh,kid,skirtOK:skirt,big,lost},r);return L}
// the one door the game uses. dir 0 front, 1 back, 2 side facing right. f: 0 still, 1 to 4 a step. pose: '' or a name from ACT
const DIRN=['front','back','side'];
// same person, sized to a cell that others can use again: 32, 48, 64 .. wide and 56 or 72 high, feet at the bottom in the middle
function cell(s,kid){const W=Math.max(kid?32:48,Math.ceil(s.w/16)*16),H=s.h<=56&&kid?56:s.h<=72?72:Math.ceil(s.h/8)*8;const c=new ImageData(W,H),n=new ImageData(W,H),ox=(W-s.w)>>1,oy=H-s.h;for(let y=0;y<s.h;y++){const a=y*s.w*4,b=((y+oy)*W+ox)*4;c.data.set(s.c.data.subarray(a,a+s.w*4),b);n.data.set(s.n.data.subarray(a,a+s.w*4),b)}return{w:W,h:H,c,n,foot:s.foot||0,sh:kid?18:26}}
const figure=(k,dir=0,f=0,pose='',o={})=>{const L=of(k);if(L.baby){if(pose==='bed')return head_(babe(L,0,{shut:1}).done(GY+1),12);const s=babe(L,0,{shut:pose==='sleep'||pose==='bed'||pose==='blink'}).done(GY+1);return cell(s,1)}
 const kid=k.age==='child'||k.age==='kid',D=DIRN[dir]||'front',m=/^([a-z]*)(\d?)$/.exec(pose||''),n=+m[2]||0;let act=m[1],fr=f?f-1:null;if(!act)act=f?'walk':'idle';else if(act==='carry'||act==='lift'){}else fr=n;
 if(act==='bow')act='idle';if(act==='sleep')return{...draw_(L,'front',null,'idle',{shut:1,free:1}),sh:0};
 if(act==='bed'){const s=build(L,'front',null,'sleep',{bare:1}).done(GY+1),y=GY-(L.body.leg+L.body.tor+(L.body.neck||2)),n=s.h-1-(s.foot||0)-(GY+1-y)-1;return head_(s,n)}
 if(act==='carry')o={load:'none',...o};if(o.free&&act==='walk'||o.free&&act==='idle')o={...o,free:1};
 return cell(draw_(L,D,fr,act,o),kid)};
// only a sleeping head, for a bed that brings its own blanket: 32 x 24, the crown on the first row
function head_(s,rows){const W=32,H=24,c=new ImageData(W,H),n=new ImageData(W,H),o=(s.w-W)>>1;for(let y=0;y<Math.min(H,rows,s.h);y++)for(let x=0;x<W;x++){const q=x+o;if(q<0||q>=s.w)continue;const a=(y*s.w+q)*4,b=(y*W+x)*4;for(let i=0;i<4;i++){c.data[b+i]=s.c.data[a+i];n.data[b+i]=s.n.data[a+i]}}return{w:W,h:H,c,n,foot:0,sh:0}}
const draw_=(L,D,fr,act,o)=>build(L,D,fr,act,o).done(GY+1);
const visage=(k,mood='calm',o={})=>{const L=of(k);return L.baby?babe(L,1,{mood,...o}).done():build(L,'front',null,'portrait',{mood,...o}).done()};
// ---------- 11e. WHAT THE LAND DID TO THEM. k.adapt = names from ADAPT in data/life.js. Laid over a finished person and it uses no dice,
// so with the signs taken away the very same person is left. u: how far it has come in (a small child shows less)
const TIPC=sk=>mix(sk,'#4f9434',.72);const AD_AT={softfur:12,glowmarks:5,saltskin:4,greenthumb:3,longears:3,glareeyes:3,nighteyes:3,luckymole:3,rootsense:5,toughsole:7,icefeet:5,longstride:7,stonebones:5,lightbones:5,diggerhands:7,gripfingers:7,deeplungs:12,waterhump:9};
const GLOWC='#ffd488';
function adaptOn(L,k){const age=k.age||'adult',y=age==='child'||age==='kid'?k.yr||8:age==='teen'?15:30,b=L.body,S=L.seed,A={};let n=0;for(const a of k.adapt||[])if(AD_AT[a]!==undefined&&y>=AD_AT[a]){A[a]=1;n++}if(!n)return;const u=y<13?.55:y<20?.85:1;L.ad=A;
 if(A.longstride){b.leg*=1+.15*u;b.tor*=1-.02*u;b.lw*=.97}
 if(A.stonebones){b.sh+=1.2*u;b.ch+=1.5*u;b.wa+=1.6*u;b.hi+=1.2*u;b.aw+=1*u;b.lw+=1.3*u;b.leg*=1-.06*u;b.neck*=.85;L.nk=1.22}
 if(A.lightbones){b.sh-=.9*u;b.ch-=.9*u;b.wa-=.7*u;b.hi-=.6*u;b.aw-=.6*u;b.lw-=.9*u;b.neck*=1.12;b.belly*=.6;L.nk=.82}
 if(A.stonebones&&A.lightbones)L.nk=1;
 if(A.deeplungs)b.ch+=.5*u;if(A.waterhump){b.sh+=.35*u;b.ch+=.35*u}
 if(A.rootsense||A.toughsole)L.bare=A.toughsole?2:1;if(A.icefeet)L.wideft=1+.36*u;
 if(L.bare){L.boots=L.skin;L.bh=b.leg*.42;L.socks=L.skin}
 L.handK=A.diggerhands?'big':A.gripfingers?'long':null;if(A.greenthumb)L.tips=TIPC(L.skin);
 {const c=hex(L.skin);L.downC=c[0]+c[1]+c[2]<330?mix(L.skin,'#e8d8c0',.5):mix(farFrom(L.hair[1],L.skin)>150?L.hair[1]:'#7a4a30',L.skin,.52)};L.saltC=mix(L.skin,'#fff4e6',farFrom(L.skin,'#fff4e6')>330?.46:.55);L.moleAt=S%2}
// ---- hands
const HANDS={big:{rest:['.4444','44443','44433','.332.'],grip:['4543','3443','2332'],flat:['44443','33332','.222.'],fist:['444','443','332'],open:['4.4.4','44443','.4433','.333.']},long:{rest:['.44','443','.43','.3.'],grip:['4543','3432','2.21'],flat:['44443','33332'],fist:['444','332'],open:['4.4.4','4.4.3','.443.','.33..']}};
function handOn(f,h,L,m,k,fl){let r=L.handK&&HANDS[L.handK][k]||HAND[k];if(!r)return;if(fl)r=r.map(q=>[...q].reverse().join(''));const x=Math.round(h[0]-r[0].length/2),y=Math.round(h[1]-1);f.map(x,y,r,mat(m));if(m!==L.skin)return;
 const A=L.ad;if(A.saltskin){for(const[i,j]of[[1,0],[1,1],[2,1]])if(r[j]&&+r[j][i])f.raw(x+i,y+j,L.saltC,4)}
 if(A.glowmarks&&r[0][1]&&r[0][1]!=='.')f.raw(x+1,y,GLOWC,3.4);
 if(L.tips){const j=k==='open'?0:r.length-1;for(let i=0;i<r[j].length;i++)if(r[j][i]!=='.')f.raw(x+i,y+j,L.tips,+r[j][i]+.6);const t=fl?r[0].length-1:0;for(let q=0;q<r.length-1;q++)if(r[q][t]!=='.'){f.raw(x+t,y+q,L.tips,3.6);break}}}
// fine hair along the forearm, or at the cuff when the sleeve is down
function armOn(f,a,L,sl,t){if(!L.ad.softfur||sl.glove)return;const ro=sl.roll,p=ro==null?.86:Math.max(0,ro)+.12,c=L.downC,w=f.w;const k=f.line([mid(a.E,a.H,p),mid(a.E,a.H,.97)],ro==null?3:3.4);for(let y=k.b[1];y<=k.b[3];y++)for(let x=k.b[0];x<=k.b[2];x++){const i=y*w+x;if(!k[i])continue;const edge=!k[i-1]||!k[i+1];if(edge?(y&1)===0||ro==null:(x+y*2)%4===0)f.raw(x,y,c,edge?3.4:2.8)}}
// ---- the head. s.hx sets points in head-box numbers, small and large alike
function headOn(f,s,L,o){const A=L.ad,D=s.dir,big=!!f.xf;if(D==='back')return;const side=D==='side';if(big){faceOn(f,s,L,o);return}
 if(A.saltskin)s.hx(side?'6,6,4 5,7,4 6,2,4':'2,7,4 3,7,4 8,4,4 6,2,4',L.saltC);
 if(A.glowmarks)s.hx(side?'6,7,3.6 4,7,3':'2,7,3.6 8,7,3',GLOWC);
 if(!o.shut){if(A.nighteyes)s.hx(side?'7,4,1':'3,4,1 7,4,1',INK);if(A.glareeyes)s.hx(side?'6,5,4':'2,5,4 6,5,4','#bcdce0')}
 if(A.luckymole)s.hx(side?'6,7,.6':L.moleAt?'7,7,.6':'3,7,.6','#4a2428')}
function earsOn(f,s,L){if(!L.ad.longears||s.dir==='back')return;const h=L.hat&&L.hat[0];if(['scarfhead','hood','flap','helmet','fur'].includes(h))return;const sk=L.skin,z=L.body.up<6?.76:1,p=q=>s.hp(Fig.pts(q).map(([x,y])=>{const c=x<5?.6:9;return[c+(x-c)*z,5+(y-5)*z]}));
 if(f.xf){f.paint(f.soft(p('.9,4.3 .1,3.7 -1.5,2.1 -1.15,4 -.5,6 .3,7.2 1,6.6')),sk,{t:3.3,c:.7});f.paint(f.soft(p('.4,4.8 -.8,3.3 -.5,4.8 .3,6.2')),mix(sk,'#a8443c',.22),{t:2.2,c:.3,cast:0});f.paint(f.soft(p('8.9,4.5 9.3,3.9 10.2,2.7 10.1,4.3 9.5,6.2 8.8,6.4')),sk,{t:2.5,c:.5});return}
 if(s.dir==='side')s.hx('3,5,3 2,5,2.4 2,4,4 1,3,4 3,6,2',sk);else s.hx('0,5,3.4 0,6,2.4 -1,4,4 -1,5,3 9,5,2.6 9,4,3',sk)}
// ---- the large face
function faceOn(f,s,L,o){const A=L.ad,p=s.hp,sk=L.skin,F=null,dot=(q,m,t)=>{for(const w of q.split(' ')){const[x,y,z]=w.split(',').map(Number),[[a,b]]=f.P(p(`${x},${y}`));f.raw(Math.round(a),Math.round(b),m,z===undefined?t:z)}};
 if(A.saltskin){const on=f.soft(p(jawOf(L.face)));for(const q of['1.3,6 2.5,6.5 2.9,7.6 2.1,8.2 1.3,7.4','6.1,1.9 7.6,1.7 8.3,2.8 7.2,3 6.4,2.7','7.4,6.4 8.4,5.8 8.3,7.6 7.6,7.9','3.6,9 4.8,9.3 4.6,10 3.7,9.8']){const k=f.soft(p(q));f.dye(k,L.saltC,on);f.shade(k,.25,on)}dot('3.2,6.6 1.6,5.7 7,3.4 5.9,2.3 7,6.9 3.1,8.4 8,8.2 5.2,9.3',L.saltC,3.6)}
 if(A.glowmarks){for(const[x,y]of[[1.8,6.2],[2.7,6.9],[3.6,6.3],[2,7.5],[3.3,7.6],[7,6.5],[7.8,6.1],[7.9,7.1],[7.2,3],[2.6,2.6]]){const[[a,b]]=f.P(p(`${x},${y}`)),X=Math.round(a),Y=Math.round(b);f.raw(X,Y,GLOWC,4.6);f.raw(X,Y+1,sk,2.2)}}
 if(A.luckymole){const[[a,b]]=f.P(p(L.moleAt?'7.2,7.35':'2.7,7.5')),X=Math.round(a),Y=Math.round(b);f.raw(X,Y,'#4a2428',2);f.raw(X+1,Y,'#4a2428',1.4);f.raw(X,Y+1,'#4a2428',1.2);f.raw(X+1,Y+1,sk,2)}}
// at the collar of the portrait: down on the neck, and for hands worth seeing, one resting on the chest
function chestOn(f,s,L){const A=L.ad;if(A.softfur){const y=Math.round((s.neck[1]+.6-f.xf.oy)*f.k),c=L.downC,w=f.w,R=mat(L.skin);for(let j=y-9;j<y+7;j++)for(let x=0;x<w;x++){const i=j*w+x;if(j<0||j>=f.h||f.m[i]!==R)continue;const low=j>y-5;if(low&&hash2(x,j)<(j>y-1?.36:.14))f.raw(x,j,c,2.6+(x&1))}}}
function chestHand(f,s,L){const A=L.ad;if(!(L.tips||L.handK||A.softfur)||L.missing&&L.missing.arm)return;const g=L.sleeve.glove;if(g)return;const big=L.handK==='big',long=L.handK==='long',kid=L.body.up<6,q=f.k,O=f.xf,T=(x,y)=>[x/q+O.ox,y/q+O.oy],Z=big?1.2:kid?.85:1,X=A.softfur?36:43,Y=A.softfur?56:61,sk=L.skin,at=(x,y)=>T(X+x*Z,Y+y*Z);
 f.paint(f.line([A.softfur?T(63,64):T(60,70),at(6,4)],11.5*Z/q,9.5*Z/q),A.softfur||L.sleeve.roll!=null&&L.sleeve.roll<.6?sk:L.sleeve.col,{t:3,c:.8});if(A.softfur){const k=f.last,w=f.w;for(let j=k.b[1];j<=k.b[3];j++)for(let x=k.b[0];x<=k.b[2];x++){const i=j*w+x;if(!k[i])continue;if((x+j*3)%8<2)f.raw(x,j,L.downC,3);if(!k[i-w]&&x%3){f.raw(x,j,L.downC,3);if(x%3===1)f.raw(x,j-1,L.downC,3.4)}}f.paint(f.line([T(66,56),T(58,74)],10*Z/q),L.sleeve.col,{t:3,c:.8})}
 const palm=f.soft([[-5.4,-4.6],[-1,-6],[4,-4],[6.6,0],[6,4.6],[1,5.6],[-4.6,3],[-6.4,-.6]].map(([x,y])=>at(x,y)));f.paint(palm,sk,{t:3.3,c:.55});
 const w=(big?3.7:long?2.7:3)*Z/q,l=long?1.42:big?1:1.05,tip=L.tips;
 [[-5,2.1,-13,.6],[-5.6,-.8,-14.6,-3.2],[-4.4,-3.2,-13,-7],[-2,-4.6,-9.2,-9.6]].reverse().forEach(([x,y,a,b],i)=>{const e=[x+(a-x)*l,y+(b-y)*l],m=[x+(e[0]-x)*.5,y+(e[1]-y)*.5-.7];f.paint(f.line([at(x+1,y),at(...m),at(...e)],w,w,w*(long?.92:.86)),sk,{t:3.3,c:.75,cast:.45});if(tip)f.dye(f.line([at(x+(e[0]-x)*.74,y+(e[1]-y)*.74-.3),at(...e)],w*1.15),tip,f.last);if(big||long){const[a1,b1]=f.P([at(e[0]+.4,e[1]-.2)])[0];f.raw(Math.round(a1),Math.round(b1),tip?mix(tip,'#fff2d0',.4):mix(sk,'#fff0dc',.5),4)}});
 f.paint(f.line([at(2.4,-3.6),at(-.6,-8.2),at(-3.4,-11.6)],w*1.12,w*1.08,w*.9),sk,{t:3.4,c:.75});if(tip)f.dye(f.line([at(-1.2,-9),at(-3.4,-11.6)],w*1.25),tip,f.last);
 if(A.saltskin){f.dye(f.soft([[-2,-3],[2,-2.6],[3,1],[-.6,2],[-3,0]].map(([x,y])=>at(x,y))),L.saltC,palm)}
 if(A.glowmarks)for(const[x,y]of[[0,-1],[3,1.4]]){const[a,b]=f.P([at(x,y)])[0];f.raw(Math.round(a),Math.round(b),GLOWC,4.4)}}
// ---- where they grew up, lightly, in the cloth and the weather on the face. Only people made after this was written carry k.from
const FROMC={salt:['#e8dcc8',.13],cold:['#4a5a78',.1],dark:['#2c2444',.17],dry:['#c89a62',.15],deep:['#5e5668',.14],wind:['#8a94a0',.1]};
function fromOn(L,k){const c=FROMC[k.from];if(!c||L.baby)return;const S=L.seed,z=h=>h&&h!==L.skin?mix(h,c[0],c[1]):h,kid=k.age==='child'||k.age==='kid';if(L.legs)L.legs=z(L.legs);if(L.sleeve.col)L.sleeve={...L.sleeve,col:z(L.sleeve.col)};L.wear=L.wear.map(([a,h,o])=>['necklace','bandage','armplate','tattoo'].includes(a)?[a,h,o]:[a,typeof h==='string'?z(h):h,o]);
 const neck=L.wear.some(w=>['scarf','shawl','cape','poncho'].includes(w[0])),acc=ACC[S%ACC.length];if(k.from==='cold'){L.face.blush=1;if(!neck&&S%3<2)L.wear.push(['scarf',z(acc),{short:1}]);if(!kid&&L.sleeve.roll==null&&S%5<2&&!L.sleeve.glove)L.sleeve.glove='#6a4a34'}
 if(k.from==='wind'){L.face.blush=1;if(!neck&&S%2)L.wear.push(['scarf',z(acc),{short:1}])}if((k.from==='dry'||k.from==='salt')&&L.sleeve.roll==null&&!L.wear.some(w=>w[0]==='coat')&&S%2)L.sleeve.roll=.15}
// ---------- 12. THE DOOR. who = a name from WHO, or a description (from person() or by hand). Side faces right; mirror it for left.
// draw(who, dir, frame, act, options): dir front|side|back; act idle|walk|carry|dig|water|sit|talk|blink|sleep
const ORDER=['man','woman','wizard','shop','soldier','miner','music','gran','child','hunter'],ACTS={idle:1,walk:4,carry:4,dig:4,water:4,sit:1,talk:4,blink:1,sleep:1};
const api={ORDER,ACTS,EXTRA:['manWalk','hunterBack'],WHO,SK,lean:0,person,HAIR,HAT,BEARD,W_,PROP,CAPS,SKINS,of,figure,visage,mixTraits,toneOf,
 draw(n,dir,fr,act,o={}){const m=typeof n==='string'&&!WHO[n]&&/^(.*?)(Walk|Back)$/.exec(n);if(m){n=m[1];dir=m[2]==='Walk'?'side':'back';if(m[2]==='Walk')fr=fr||0}const L=typeof n==='object'?n:WHO[n],f=build(L,dir||'front',fr===undefined?null:fr,act,o);
  if(act==='sleep'){if(dir==='side'){const g=f.turned();return g.done()}return f.done()}return f.done(GY+1)},
 // head and shoulders, 64 x 64. options: mouth (open), shut (eyes)
 portrait(n,o={}){return build(typeof n==='object'?n:WHO[n],'front',null,'portrait',o).done()}};
return api})();
