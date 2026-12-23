'use strict';
const StyleAD=(()=>{
// ---------- the brush. Every person is a stack of cloth, limb and prop shapes. A shape is a mask of pixels; it gets a six-tone ramp
// (0 deep violet shadow .. 5 sunlit) and a rounded light from the upper left, then folds, planes and shadows are cut into it.
const M_={};const mat=h=>M_[h]||(M_[h]=(()=>{const c=hex(h),l=(c[0]*.3+c[1]*.55+c[2]*.15)/255,s=(q,a)=>{const v=hex(q),m=(v[0]+v[1]+v[2])/3;return rgb(...v.map(x=>m+(x-m)*a))};
 return[mix(s(h,1.2),'#170a24',l>.6?.7:.76),s(mix(h,'#2a1240',l>.6?.5:.55),1.2),s(mix(h,'#3c1a48',.28),1.12),h,mix(h,'#ffdc92',.24),mix(h,'#fff0c2',.48)]})());
class Fig{
 constructor(w,h){this.w=w;this.h=h;const n=w*h;this.m=new Array(n).fill(null);this.t=new Float32Array(n);this.nx=new Float32Array(n);this.lay=new Int16Array(n);this.keep=new Uint8Array(n);this.L=0;this.last=null}
 mask(f){const k=new Uint8Array(this.w*this.h);for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++)if(f(x+.5,y+.5))k[y*this.w+x]=1;return k}
 static pts(s){return typeof s==='string'?s.trim().split(/\s+/).map(p=>p.split(',').map(Number)):s}
 // everything above a line can lean: heads tilt, shoulders slope, hats sag. lean = [[line y, how much], ...]
 bend(x,y){for(const[a,k]of this.lean||[])if(y<a)x+=(a-y)*k;return[x,y]}
 P(s){const k=this.S||1;return Fig.pts(s).map(([x,y])=>{[x,y]=this.bend(x,y);return[36+(x-36)*k,64+(y-64)*k]})}
 poly(s,raw){const P=raw?s:this.P(s);return this.mask((x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[d,e]=P[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c})}
 // a closed soft curve through the points
 soft(s){const P=this.P(s),n=P.length,o=[];for(let i=0;i<n;i++){const[a,b,c,d]=[P[(i+n-1)%n],P[i],P[(i+1)%n],P[(i+2)%n]];for(let q=0;q<6;q++){const t=q/6,f=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t);o.push([f(0),f(1)])}}return this.poly(o,1)}
 line(s,...w){const P=this.P(s);if(this.S)w=w.map(v=>v>1.7?v*(this.S*.5+.5):v);if(w.length<2)w=[w[0],w[0]];const n=P.length-1,W=i=>{const u=i/n*(w.length-1),k=Math.min(w.length-2,u|0);return lerp(w[k],w[k+1],u-k)};
  return this.mask((x,y)=>{for(let i=0;i<n;i++){const[a,b]=P[i],[c,d]=P[i+1],u=clamp(((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2||1));if(Math.hypot(x-a-(c-a)*u,y-b-(d-b)*u)<=W(i+u)/2)return true}return false})}
 or(...k){return k[0].map((_,i)=>k.some(m=>m[i])?1:0)}
 and(a,b){return a.map((v,i)=>v&&b[i]?1:0)}
 not(a,b){return a.map((v,i)=>v&&!b[i]?1:0)}
 paint(k,m,o={}){const{w,h}=this,R=typeof m==='string'?mat(m):m,T=o.t===undefined?3:o.t,c=o.c===undefined?1:o.c,cast=o.cast===undefined?1:o.cast;this.L++;let y0=h,y1=0;for(let i=0;i<k.length;i++)if(k[i]){const y=i/w|0;y0=Math.min(y0,y);y1=Math.max(y1,y)}
  if(cast&&!o.under)for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(k[i]||!this.m[i])continue;if(y&&k[i-w]||x&&y&&k[i-w-1]||x&&k[i-1])this.t[i]-=cast;else if(o.deep&&y>1&&(k[i-2*w]||x&&k[i-2*w-1]))this.t[i]-=cast*.8}
  for(let y=0;y<h;y++){let x=0;while(x<w){if(!k[y*w+x]){x++;continue}let r=x;while(r+1<w&&k[y*w+r+1])r++;const n=r-x+1;for(let q=x;q<=r;q++){const i=y*w+q;if(o.under&&this.m[i])continue;const u=(q-x+.5)/n;
    let v=n===1?0:n===2?(q===x?.5:-.9):n===3?[.7,0,-1.1][q-x]:n===4?[.6,.6,-.2,-1.2][q-x]:u<.1?.35:u<.4?1:u<.62?.05:u<.84?-1:-1.7;
    if(o.round){if(!k[i-w])v+=.6;if(!k[i+w])v-=.8}
    const g=y1>y0?(y-y0)/(y1-y0):0;v=T+v*c+(o.v||0)*(.5-g)*2;if(o.n)v+=(vnoise(q/2.3+this.L*7,y/3.1+this.L*3)-.5)*2*o.n;
    if(o.ball){const[a,b,rx,ry]=this.S?[...this.P([[o.ball[0],o.ball[1]]])[0],o.ball[2]*this.S,o.ball[3]*this.S]:o.ball;let p=(x-x+q+.5-a)/rx,s=(y+.5-b)/ry,d=Math.min(.97,p*p+s*s);const z=Math.sqrt(1-d),l=-.55*p-.6*s+.58*z;v=T+(l>.9?2:l>.62?1:l>.25?0:l>-.12?-1:-2)}
    this.keep[i]=0;this.m[i]=R;this.t[i]=v;this.nx[i]=(u*2-1)*.55*c;this.lay[i]=this.L}x=r+1}}
  this.last=k;return k}
 // tone change inside a shape (default: the last one)
 shade(k,d,clip){clip=clip===undefined?this.last:clip;for(let i=0;i<k.length;i++)if(k[i]&&this.m[i]&&(!clip||clip[i]))this.t[i]+=d;return this}
 // a crease: a dark valley with a lit ridge on its left side
 fold(s,d=1.2,wd=1,clip){const l=this.line(s,wd);this.shade(l,-d,clip);const r=new Uint8Array(l.length);for(let i=0;i+1<l.length;i++)if(l[i+1]&&!l[i])r[i]=1;return this.shade(r,d*.5,clip)}
 folds(...a){for(const s of a)this.fold(s);return this}
 px(x,y,m,t=3){if(x<0||y<0||x>=this.w||y>=this.h)return this;const i=y*this.w+x;if(!this.m[i])this.nx[i]=0;this.m[i]=typeof m==='string'?mat(m):m;this.t[i]=t;this.lay[i]=this.L;this.keep[i]=1;return this}
 dots(m,s){for(const p of s.trim().split(/\s+/)){let[x,y,t]=p.split(',').map(Number);[x,y]=this.bend(x,y);x=Math.round(x);if(this.S){x=Math.floor(36+(x+.5-36)*this.S);y=Math.floor(64+(y+.5-64)*this.S)}this.px(x,y,m,t===undefined?3:t)}return this}
 // small hand-set pixel maps: a letter picks a ramp, its tone comes from the order given.  '0-5' first ramp, 'a-f' second, 'A-F' third, 'u-z' fourth
 map(x0,y0,rows,...R){this.L++;const S=['012345','abcdef','ABCDEF','uvwxyz'],k=new Uint8Array(this.w*this.h),put=[];rows.forEach((r,j)=>{for(let i=0;i<r.length;i++){const ch=r[i];if(ch==='.'||ch===' ')continue;const q=S.findIndex(s=>s.includes(ch));put.push([x0+i,y0+j,R[q],S[q].indexOf(ch)]);k[(y0+j)*this.w+x0+i]=1}});
  for(let y=1;y<this.h;y++)for(let x=1;x<this.w;x++){const i=y*this.w+x;if(!k[i]&&this.m[i]&&(k[i-this.w]||k[i-this.w-1]))this.t[i]-=1.1}for(const p of put)this.px(...p);this.last=k;return this}
 hole(k){for(let i=0;i<k.length;i++)if(k[i])this.m[i]=null;return this}
 // lonely pixels join their neighbours, so tones sit in clean clusters
 clean(lim){const{w,h}=this,q=Array.from(this.t,v=>clamp(Math.round(v),0,5));for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(!this.m[i]||this.keep[i])continue;const N=[i-1,i+1,i-w,i+w].filter(j=>this.m[j]===this.m[i]);if(N.length<3||N.some(j=>q[j]===q[i]))continue;const s=N.map(j=>q[j]).sort();q[i]=s[s.length>>1]}return q}
 // Soft drawn line. Shadow side: the deepest colour of what it holds. Lit side: thinner, warmer, and it breaks where light eats it.
 done(){const{w,h}=this,q=this.clean(),M=(x,y)=>x>=0&&y>=0&&x<w&&y<h?this.m[y*w+x]:null;let b=0,a=h,l=w,r=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(M(x,y)){b=Math.max(b,y);a=Math.min(a,y);l=Math.min(l,x);r=Math.max(r,x)}a=Math.max(0,a-1);b=Math.min(h-1,b+1);l=Math.max(0,l-1);r=Math.min(w-1,r+1);
  const cx=this.cx,hw=Math.max(cx-l,r-cx)+1,W=hw*2,H=b-a+1,c=new ImageData(W,H),n=new ImageData(W,H);
  for(let y=a;y<=b;y++)for(let x=l;x<=r;x++){const i=y*w+x,k=((y-a)*W+x-cx+hw)*4;let v;if(this.m[i])v=this.m[i][clamp(q[i],0,5)];else{const up=M(x,y-1),lf=M(x-1,y),rt=M(x+1,y),dn=M(x,y+1);if(up||lf)v=mix((up||lf)[0],(up||lf)[1],.12);else if(rt||dn){if(vnoise(x/3.3+9,y/3.3+4)>.66)continue;v=mix((rt||dn)[1],(rt||dn)[0],.25)}else continue}
   c.data.set([...hex(v),255],k);n.data.set([(this.nx[i]*.45+.5)*255,.46*255,0,255],k)}
  return{w:W,h:H,c,n}}
 // a pen stroke on what is already there: one pixel wide, sets a dark tone
 pen(s,t=1,clip){const l=this.line(s,1.1);for(let i=0;i<l.length;i++)if(l[i]&&this.m[i]&&(!clip||clip[i])){this.t[i]=Math.min(this.t[i],t);this.keep[i]=1}return this}
}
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
// ============================================================ 6. THE PEOPLE. Only choices from here on: body, skin, hair, face, clothes, props, stance.
const WHO={
 man:{body:{},skin:SK.fair,turn:1,hair:{k:'tousle',col:'#6a4028'},face:{smile:1},legs:'#46588c',boots:'#7a4a2c',sleeve:{col:'#c4442e'},carry:9,
  pose:{hip:-1,chest:.4,tS:-.06,tH:.08,fL:[-3.4,0],fR:[5,-.6],hL:[-9.4,-28.4],hR:[8.4,-19.6],sway:.4},
  under(f,s){W_.shirt(f,s,'#e2d0a4')},over(f,s){W_.coat(f,s,'#c4442e',{len:1.45,gap:.36});W_.strap(f,s,'#8a5a30','#94804a');W_.scarf(f,s,'#d8982e')},propL(f,s,h){PROP.pot(f,[h[0]-1,h[1]-.6])},hL:'flat'},
 woman:{body:{sh:5.7,ch:5,wa:3.9,hi:5.1,leg:22,tor:11.8,neck:1.4,aw:3.7,lw:5.2},skin:'#cc8456',turn:1,hair:{k:'plait',col:'#5c2630',tie:'#e0b040',fall:'10,6 10.6,11 9.4,16.6'},face:{smile:1,soft:1,lash:1,lip:1,thin:1,blush:1,kind:1},hat:['straw','#dcae4c','#b8433a'],legs:'#7c5a3c',boots:'#5a3428',bh:7.4,sleeve:{col:'#ecdcb2',roll:.12},carry:9,
  pose:{hip:1.2,chest:-.2,tS:.06,tH:-.1,fL:[-4.8,-.4],fR:[3.6,0],hL:[-11,-30],hR:[6,-20.6],hx:-.4},
  under(f,s){W_.shirt(f,s,'#ecdcb2',{neck:SK.tan})},over(f,s){W_.vest(f,s,'#3f8060');W_.tied(f,s,'#8c4468')},back(f,s,h){PROP.hoe(f,h)},hL:'grip'},
 wizard:{body:{sh:6,ch:5.8,wa:5.2,hi:5.6,leg:20.8,tor:12.8,flare:4.2,stoop:.4},skin:SK.old,turn:-1,hair:{k:'side',col:'#d8d2d2'},brow:'#d8d2d2',beard:['long','#d8d2d2'],face:{old:1,nomouth:1},hat:['wizard','#454a9c','#a8743c'],legs:'#4a3a54',boots:'#6a4030',sleeve:{col:'#4a4fa0',w:1.8},carry:7,
  pose:{hip:.4,fL:[-3,0],fR:[4,-.5],hL:[-12,-27],hR:[4.6,-23],sway:.4,tS:-.05},
  under(f,s){W_.skirt(f,s,'#7a5580',2.36)},over(f,s){W_.coat(f,s,'#4a4fa0',{len:2.36,gap:.24,wide:1.14,trim:1});W_.belt(f,s,'#a8743c',.92)},back(f,s,h){PROP.staff(f,h)},hL:'grip',hR:'flat'},
 shop:{body:{sh:7.2,ch:8.8,wa:12.8,hi:12,leg:19.4,tor:15,belly:8,lw:7,aw:5,flare:.4,neck:2,up:7.4,fo:7},skin:SK.rose,turn:-1,hair:{k:'side',col:'#5a3428'},beard:['tache','#5a3428'],face:{wide:1,red:1,nomouth:1,kind:1},legs:'#554868',boots:'#6a4030',sleeve:{col:'#ead9b0',roll:.05},
  pose:{fL:[-5,0],fR:[5.6,-.6],hL:[-12.4,-21],hR:[7,-24],tS:.05},
  under(f,s){W_.shirt(f,s,'#ead9b0',{len:1.04})},over(f,s){W_.vest(f,s,'#8e3440');W_.apron(f,s,'#3f8482',.84,1.5,{w:.9});if(s.dir==='front'){f.paint(f.poly([[53,53.6],[57,53],[57.4,60],[53.6,60.6]]),'#ead9b0',{t:3.3});f.pen([[55,55],[55.4,59.6]],2,f.last)}},hL:'fist',hR:'flat'},
 soldier:{body:{sh:6.8,ch:5.8,wa:4.8,hi:5.2,leg:21.8,tor:12.6,flare:3.4},skin:SK.old,turn:1,hair:{k:'side',col:'#e2dcd6'},brow:'#e2dcd6',beard:['tache','#e2dcd6'],face:{old:1,nomouth:1},hat:['kepi','#3f4c78','#b03a34'],legs:'#8e3a40',boots:'#3c2a34',bh:6.6,sleeve:{col:'#62749c',cuff:'#b03a34'},carry:11,
  pose:{hip:.6,fL:[-3,0],fR:[4.4,-.5],hL:[-11.6,-24],hR:[7,-20],sway:-.4,tS:.05,tH:-.04},
  under(){},over(f,s){W_.coat(f,s,'#62749c',{len:2.1,gap:0,but:'#e0b040',but2:1,collar:'#b03a34'});W_.belt(f,s,'#7a4628',.88,'#e8c050');
   if(s.dir==='front'){const q=(u,v,c,t)=>{const[x,y]=s.T(u,v);f.px(x|0,y|0,c,t)};q(.6,.26,'#c8402f',4);q(.6,.34,'#e8c050',5)}},
  // his other sleeve is empty: folded up and pinned
  noarm(f,s,a){const[x,y]=a.S;f.paint(f.line([[x,y],[x+(s.dir==='back'?-1:1),y+6.4]],5,5.4),'#62749c',{t:2.7,n:.2});f.paint(f.poly([[x-1.8,y+7.4],[x+3.4,y+8.4],[x+1.8,y+2.8],[x-2,y+3.4]]),'#62749c',{t:3.2});f.px(x|0,y+4|0,'#fff0c8',5)},back(f,s,h){PROP.cane(f,h)},hL:'fist'},
 miner:{body:{sh:6.6,ch:5.8,wa:4.7,hi:5.6,leg:21.4,tor:12,lw:5.8,aw:4.8},skin:SK.brown,turn:1,hair:{k:'plait',col:'#3e2430',tie:'#c4442e',fall:'.2,6.6 -1.2,11 -.4,16.4'},face:{soft:1,lash:1,smile:1},hat:['helmet','#e0a430'],legs:'#a87434',boots:'#4a2e2a',bh:5.6,patch:1,sleeve:{col:'#35827e',roll:.02},carry:11,
  pose:{hip:-1,chest:.2,tS:-.06,tH:.08,fL:[-3.4,0],fR:[5,-.5],hL:[-10.8,-21],hR:[8.6,-29],hx:-.4},
  under(f,s){W_.shirt(f,s,'#35827e')},over(f,s){const z=s.dir==='back';if(!z)f.paint(f.poly(s.uv('-.62,.3 .66,.3 .8,.95 -.78,.95')),'#a87434',{t:3.2});for(const k of[-.52,.56])f.paint(f.line(s.uv(z?`${k},0 0,.6 ${-k*.2},.9`:`${k},0 ${k},.34`),1.6),'#a87434',{t:3,c:.4});W_.belt(f,s,'#7a4628',.92,'#e8c050');if(!z)for(const k of[-.5,.56]){const[x,y]=s.T(k,.34);f.px(x|0,y|0,'#e8c050',5)}W_.scarf(f,s,'#c4442e',{short:1})},
  propL(f,s,h){PROP.lantern(f,h)},hL:'fist',hR:'grip',backR(f,s,h){PROP.pick(f,h)}},
 music:{body:{sh:6,ch:5,wa:4.1,hi:4.5,leg:24.6,tor:12.6,lw:4.7,aw:3.9,up:7,fo:6.8},skin:SK.deep,turn:-1,hair:{k:'curls',col:'#34202e'},face:{smile:1},hat:['cap','#6a5a4c'],legs:'#3e4a68',boots:'#4a2e2a',sleeve:{col:'#8a3f5e'},
  pose:{hip:1,chest:0,tS:.07,tH:-.08,fL:[-5,-.4],fR:[3,0],hL:[-3,-25.4],hR:[11.4,-32.6],sway:.5},
  under(f,s){W_.shirt(f,s,'#e2d0a4')},over(f,s){W_.coat(f,s,'#8a3f5e',{len:1.8,gap:.34,flap:.1});W_.scarf(f,s,'#d8982e')},mid(f,s){if(s.dir==='front'&&!s.walk)PROP.guitar(f,[44,51],[58.6,42]);else{const z=s.dir==='side',[x,y]=s.T(z?-1.2:0,.5);PROP.guitar(f,[x-1,y+4],[x+(z?-3:5),y-8])}},hL:'flat',hR:'grip'},
 gran:{body:{sh:5.6,ch:6,wa:6.2,hi:6.6,leg:17,tor:11.8,stoop:1.2,flare:2,neck:2,up:5.8,fo:5.6},skin:SK.old,turn:-1,hair:{k:'bun',col:'#e0d8d4'},brow:'#a89a9a',face:{old:1,smile:1,blush:1,soft:1,kind:1},legs:'#54486a',boots:'#6a4030',sleeve:{col:'#54609a'},carry:7,
  pose:{fL:[-3,0],fR:[3.6,-.4],hL:[-11,-21],hR:[8.6,-19],hip:.6},
  under(f,s){W_.shirt(f,s,'#54609a');W_.skirt(f,s,'#54609a',2.05)},over(f,s){W_.apron(f,s,'#e6d6ac',.84,1.8,{w:.62})},late(f,s){W_.shawl(f,s,'#c05a74',{edge:'#f0dcb4'})},back(f,s,h){PROP.cane(f,h)},propR(f,s,h){PROP.basket(f,h)},hL:'fist',hR:'fist'},
 child:{body:{sh:4.7,ch:4.6,wa:4.7,hi:4.4,leg:13.6,tor:9.4,neck:2,up:4.6,fo:4.4,lw:4.4,aw:3.8,flare:1},skin:SK.fair,turn:-1,hair:{k:'tousle',col:'#8a5230'},face:{smile:1,soft:1,blush:1,freck:1},legs:'#46588c',shorts:SK.fair,boots:'#7a4a2c',sleeve:{col:'#d8982e',w:.5},carry:3,
  pose:{hip:.4,fL:[-2.6,0],fR:[3.8,-.6],hL:[-8.6,-16],hR:[5.6,-11.4],tS:-.05},
  under(f,s){W_.shirt(f,s,'#d8982e',{len:1.2});f.shade(f.line(s.uv('-1,.56 1,.56'),1.2),1.2)},over(f,s){W_.scarf(f,s,'#3c8a88')},back(f,s,h){PROP.stick(f,h)},hL:'fist'},
 hunter:{body:{sh:8.8,ch:8,wa:7,hi:7,leg:21,tor:13.8,lw:6.8,aw:6,flare:1.8,up:7.4,fo:7},skin:SK.tan,turn:-1,hair:{k:'tousle',col:'#5e3626'},beard:['full','#5e3626'],face:{wide:1,nomouth:1,kind:1},hat:['fur','#7a5638','#b08a5c'],legs:'#5a5068',boots:'#5a3828',bh:8,sleeve:{col:'#8a6034',w:.4},carry:8,
  pose:{hip:-.6,fL:[-4.4,0],fR:[6.2,-.6],hL:[-14,-26],hR:[11.4,-19.6],tS:.04},
  under(){},over(f,s){W_.coat(f,s,'#8a6034',{len:1.62,gap:0,rag:.25,wide:1.06});W_.belt(f,s,'#5e3626',.92,'#e8c050');W_.strap(f,s,'#5e3626')},late(f,s){W_.fur(f,s,'#c09a6c');if(s.dir==='back')PROP.quiver(f,s,-1)},behind(f,s){if(s.dir!=='back')PROP.quiver(f,s,s.dir==='side'?-1.2:1)},back(f,s,h){PROP.bow(f,h,s.dir==='back'?1:-1)},hL:'grip',hR:'fist'}};

// ============================================================ 7. PUTTING ONE TOGETHER, in the same order for everybody
function build(L,dir='front',fr=null){const f=new Fig(96,80);f.cx=GX;const s=skel(L,dir,fr),side=dir==='side',back=dir==='back',sk=L.skin,idle=dir==='front'&&!s.walk;
 // the hand that carries the big thing is on the picture's left from the front, on the right from behind
 const main=back?s.armR:s.armL,oth=back?s.armL:s.armR,has=idle||L.carry;
 if(L.behind)L.behind(f,s);if(L.back&&has)L.back(f,s,main.H);if(L.backR&&idle)L.backR(f,s,oth.H);
 if(side&&!L.noarm)arm(f,s,s.armR,L.sleeve,sk,{t:2});
 const lg=(g,t,d)=>{if(L.shorts){f.paint(f.line([g.h,g.kn,g.an],4,3.4,3),L.shorts,{t,c:.7});boot(f,g,L.boots,d,{t:t-.2,k:.86});f.paint(f.line([add(g.an,0,-1.6),g.an],3.4),'#e6d6ac',{t,cast:0});f.paint(f.line([g.h,[lerp(g.h[0],g.kn[0],.9),lerp(g.h[1],g.kn[1],.9)]],5,5.2),L.legs,{t})}else{boot(f,g,L.boots,d,{t:t-.2,k:s.b.lw>6.5?1.12:1});leg(f,s,g,L.legs,{t});if(L.bh){const u=clamp((L.bh-2.6)/(g.an[1]-g.kn[1]));f.paint(f.line([[lerp(g.an[0],g.kn[0],u),lerp(g.an[1],g.kn[1],u)],g.an],s.b.lw*.84,s.b.lw*.76),L.boots,{t:t-.1,cast:0})}}};
 lg(s.legR,2.5,side?1:back?0:1);lg(s.legL,3,side?1:back?0:-1);if(L.patch&&dir==='front'){const[x,y]=s.legL.kn;f.paint(f.poly([[x-2,y-1.6],[x+1.4,y-1.6],[x+1.4,y+1.8],[x-2,y+1.8]]),'#5f8a78',{t:3.1,cast:0,c:.4})}
 if(L.legs)W_.seat(f,s,L.legs);neck(f,s,L);L.under(f,s);L.over(f,s);if(L.mid&&!back&&!side)L.mid(f,s);
 const far=()=>L.noarm?L.noarm(f,s,oth):arm(f,s,oth,L.sleeve,sk,{t:back?3:2.6,hand:idle?L.hR:'rest',fl:1}),near=()=>{if(L.propL&&has)L.propL(f,s,main.H);arm(f,s,main,L.sleeve,sk,{t:back?2.7:3.1,hand:has?L.hL:'rest'})};
 if(!side){far();if(L.propR&&!back)L.propR(f,s,oth.H)}near();
 if(L.late)L.late(f,s);if(L.mid&&(back||side))L.mid(f,s);
 head(f,s,L);HAIR[L.hair.k](f,s,L.hair.col,L.hair);if(L.beard&&!back)BEARD[L.beard[0]](f,s,L.beard[1]);if(L.hat)HAT[L.hat[0]](f,s,...L.hat.slice(1));
 return f}
const ORDER=['man','woman','wizard','shop','soldier','miner','music','gran','child','hunter'];
// draw('man'), draw('man','side',0..3), draw('man','back',0..3), draw('manWalk'), draw('hunterBack'). Side faces right.
const draw=(n,dir,fr)=>{const m=typeof n==='string'&&/^(.*?)(Walk|Back)$/.exec(n);if(m){n=m[1];dir=m[2]==='Walk'?'side':'back';if(m[2]==='Walk')fr=fr||0}return build(typeof n==='object'?n:WHO[n],dir||'front',fr===undefined?null:fr).done()};
return{ORDER,EXTRA:['manWalk','hunterBack'],WHO,draw}})();
