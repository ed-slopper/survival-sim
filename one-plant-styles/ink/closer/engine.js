const {createCanvas}=require('/opt/node-tools/node_modules/@napi-rs/canvas');
let seed=7; function srand(s){seed=s>>>0}
function R(){seed=(seed+0x6D2B79F5)>>>0;let t=seed;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
const rr=(a,b)=>a+(b-a)*R(), pick=a=>a[Math.floor(R()*a.length)], clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
// tileable noise fields 1024
const N=1024,M=N-1;
function field(cells,oct,s){const o=new Float32Array(N*N);let amp=1,tot=0;
 for(let k=0;k<oct;k++){const c=cells<<k,g=new Float32Array(c*c);let q=s*977+k*31;for(let i=0;i<c*c;i++){q=(Math.imul(q,1664525)+1013904223)>>>0;g[i]=((q^q>>>13)>>>0)/4294967296}
  const st=c/N;for(let y=0;y<N;y++){const fy=y*st,iy=fy|0,ty=fy-iy,uy=ty*ty*(3-2*ty),a=iy*c,b=((iy+1)%c)*c;
   for(let x=0;x<N;x++){const fx=x*st,ix=fx|0,tx=fx-ix,ux=tx*tx*(3-2*tx),j=(ix+1)%c;
    const p=g[a+ix]+(g[a+j]-g[a+ix])*ux,r=g[b+ix]+(g[b+j]-g[b+ix])*ux;o[y*N+x]+=amp*(p+(r-p)*uy)}}
  tot+=amp;amp*=.55}
 // normalise by std
 let m=0;for(const v of o)m+=v;m/=o.length;let sd=0;for(const v of o)sd+=(v-m)**2;sd=Math.sqrt(sd/o.length);
 for(let i=0;i<o.length;i++)o[i]=(o[i]-m)/sd;return o}
const F={big:field(5,4,3),mid:field(22,4,5),dx:field(34,2,11),dy:field(34,2,17),fine:field(256,2,23),paper:field(180,3,29)};
const S=2;const cfg={lw:.72,dry:.42};
class Scene{
 constructor(w,h,bg=null,paper=[.87,.775,.59]){this.w=w;this.h=h;this.W=w*S;this.H=h*S;this.paper=paper;this.c=new Float32Array(this.W*this.H*3);
  for(let i=0;i<this.c.length;i++)this.c[i]=(bg||paper)[i%3]}
 // ops: [{p:[polys], cut?}] ; o: clip,soft,disp,edge,eR,flow,gran,g,knock
 lay(ops,col,d=1,o={}){
  if(!ops.length)return; if(Array.isArray(ops[0]))ops=[{p:ops}];
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(const op of ops)if(!op.cut)for(const p of op.p)for(const q of p){if(q[0]<x0)x0=q[0];if(q[0]>x1)x1=q[0];if(q[1]<y0)y0=q[1];if(q[1]>y1)y1=q[1]}
  if(o.clip){let a=1e9,b=1e9,c=-1e9,e=-1e9;for(const p of o.clip)for(const q of p){a=Math.min(a,q[0]);c=Math.max(c,q[0]);b=Math.min(b,q[1]);e=Math.max(e,q[1])}
   x0=Math.max(x0,a);y0=Math.max(y0,b);x1=Math.min(x1,c);y1=Math.min(y1,e)}
  const soft=(o.soft||0)*S,disp=(o.disp??1)*S,pad=Math.ceil(soft*2+disp*3+3);
  const X0=Math.max(0,Math.floor(x0*S)-pad),Y0=Math.max(0,Math.floor(y0*S)-pad),X1=Math.min(this.W,Math.ceil(x1*S)+pad),Y1=Math.min(this.H,Math.ceil(y1*S)+pad);
  const w=X1-X0,h=Y1-Y0;if(w<=1||h<=1)return;
  const cv=createCanvas(w,h),t=cv.getContext('2d');t.fillStyle='#000';t.fillRect(0,0,w,h);t.setTransform(S,0,0,S,-X0,-Y0);t.fillStyle='#fff';
  if(o.clip){t.beginPath();for(const p of o.clip)trace(t,area(p)<0?p.slice().reverse():p);t.clip()}
  for(const op of ops){t.fillStyle=op.cut?'#000':'#fff';t.globalAlpha=op.a??1;
   for(const p of op.p){t.beginPath();trace(t,p);t.fill()}}
  const im=t.getImageData(0,0,w,h).data;let m=new Float32Array(w*h);for(let i=0,j=0;i<m.length;i++,j+=4)m[i]=im[j]/255;
  if(disp>0){const s=new Float32Array(w*h);const fq=o.dfreq||1;for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const n=((((y+Y0)*fq)&M)*N)+(((x+X0)*fq)&M);
    let u=x+F.dx[n]*disp,v=y+F.dy[n]*disp;const a=u<0?0:u>w-1.01?w-1.01:u,b=v<0?0:v>h-1.01?h-1.01:v,ia=a|0,ib=b|0,fa=a-ia,fb=b-ib,k=ib*w+ia;
    s[i]=(m[k]*(1-fa)+m[k+1]*fa)*(1-fb)+(m[k+w]*(1-fa)+m[k+w+1]*fa)*fb}m=s}
  if(soft>0)m=blur(blur(m,w,h,soft),w,h,soft);
  let B=null;const edge=o.edge||0;if(edge>0)B=blur(m,w,h,Math.max(1,Math.round((o.eR||4)*S)));
  const flow=o.flow??.18,gran=o.gran??.12,g=o.g,kn=o.knock||0,P=o.kcol||this.paper,A=[-Math.log(clamp(col[0],.01,1)),-Math.log(clamp(col[1],.01,1)),-Math.log(clamp(col[2],.01,1))],c=this.c,dry=o.dry||0;
  for(let y=0,i=0;y<h;y++){const yy=y+Y0;for(let x=0;x<w;x++,i++){let a=m[i];if(a<.004)continue;const xx=x+X0,n=(yy&M)*N+(xx&M);let k=(yy*this.W+xx)*3;
    if(kn){const q=a*kn;c[k]+=(P[0]-c[k])*q;c[k+1]+=(P[1]-c[k+1])*q;c[k+2]+=(P[2]-c[k+2])*q}
    let D=a*d;if(B){const e=Math.max(0,1-B[i])*2;D*=1-edge*.45+edge*e*1.25}
    const n2=((yy*3+517)&M)*N+((xx*3+211)&M);
    D*=1+flow*(F.big[n]*.62+F.mid[n]*.16+F.mid[n2]*.17);D*=1+gran*F.paper[n];
    if(dry){D*=clamp(1.1-dry*(F.paper[n]*.6+F.mid[n2]*.5))}
    if(g)D*=g(xx/S,yy/S);if(D<=0)continue;
    c[k]*=Math.exp(-A[0]*D);c[k+1]*=Math.exp(-A[1]*D);c[k+2]*=Math.exp(-A[2]*D)}}
 }
 // opaque veil (mist, gouache light): lerp to colour
 veil(fn,col){const c=this.c;for(let y=0;y<this.H;y++)for(let x=0;x<this.W;x++){const n=(y&M)*N+(x&M);const a=clamp(fn(x/S,y/S,F.big[n],F.mid[n]));if(a<=0)continue;const k=(y*this.W+x)*3;c[k]+=(col[0]-c[k])*a;c[k+1]+=(col[1]-c[k+1])*a;c[k+2]+=(col[2]-c[k+2])*a}}
 glaze(fn,col){const c=this.c,A=col.map(v=>-Math.log(v));for(let y=0;y<this.H;y++)for(let x=0;x<this.W;x++){const n=(y&M)*N+(x&M);const a=fn(x/S,y/S,F.big[n],F.mid[n],F.paper[n]);if(a<=0)continue;const k=(y*this.W+x)*3;for(let j=0;j<3;j++)c[k+j]*=Math.exp(-A[j]*a)}}
 paint(fn){const c=this.c;for(let y=0;y<this.H;y++)for(let x=0;x<this.W;x++){const k=(y*this.W+x)*3,r=fn(x/S,y/S);c[k]=r[0];c[k+1]=r[1];c[k+2]=r[2]}}
 save(f){const cv=createCanvas(this.W,this.H),t=cv.getContext('2d'),im=t.createImageData(this.W,this.H);for(let i=0,j=0;i<this.c.length;i+=3,j+=4){for(let k=0;k<3;k++)im.data[j+k]=clamp(this.c[i+k])*255;im.data[j+3]=255}t.putImageData(im,0,0);require('fs').writeFileSync(f,cv.toBuffer('image/png'))}
}
function area(p){let a=0;for(let i=0,j=p.length-1;i<p.length;j=i++)a+=p[j][0]*p[i][1]-p[i][0]*p[j][1];return a}
function trace(t,p){if(!p.length)return;t.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)t.lineTo(p[i][0],p[i][1]);t.closePath()}
function blur(m,w,h,r){r=Math.max(1,Math.round(r));const o=new Float32Array(w*h),q=new Float32Array(w*h),z=2*r+1;
 for(let y=0;y<h;y++){let s=0,a=y*w;for(let x=-r;x<=r;x++)if(x>=0&&x<w)s+=m[a+x];for(let x=0;x<w;x++){o[a+x]=s/z;if(x-r>=0)s-=m[a+x-r];if(x+r+1<w)s+=m[a+x+r+1]}}
 const s=new Float32Array(w);for(let y=0;y<=r&&y<h;y++)for(let x=0;x<w;x++)s[x]+=o[y*w+x];
 for(let y=0;y<h;y++){for(let x=0;x<w;x++)q[y*w+x]=s[x]/z;if(y-r>=0)for(let x=0;x<w;x++)s[x]-=o[(y-r)*w+x];if(y+r+1<h)for(let x=0;x<w;x++)s[x]+=o[(y+r+1)*w+x]}
 return q}
// curves
function spline(p,closed=false,step=3){const o=[],n=p.length,g=i=>closed?p[(i+n)%n]:p[clamp(i,0,n-1)];
 for(let i=0;i<(closed?n:n-1);i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),L=Math.max(1,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/step));
  for(let k=0;k<L;k++){const t=k/L,t2=t*t,t3=t2*t;o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3)))}}
 if(!closed)o.push(p[n-1].slice());return o}
function n1(){const a=rr(0,99),b=rr(0,99),c=rr(0,99);return x=>Math.sin(x+a)*.5+Math.sin(x*2.3+b)*.3+Math.sin(x*5.1+c)*.2}
function wob(p,amp=1,freq=.05,closed=false){const a=n1(),b=n1();let s=0;const n=p.length;return p.map((q,i)=>{if(i)s+=Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]);const e=closed?Math.min(1,i/8,(n-i)/8):1;return[q[0]+a(s*freq)*amp*e,q[1]+b(s*freq)*amp*e]})}
const circ=(x,y,a,b=a,n=22,rot=0)=>{const o=[],c=Math.cos(rot),s=Math.sin(rot);for(let i=0;i<n;i++){const t=i/n*6.2832,u=Math.cos(t)*a,v=Math.sin(t)*b;o.push([x+u*c-v*s,y+u*s+v*c])}return o};
// organic blob
const blob=(x,y,a,b=a,j=.15,n=18,rot=0)=>{const f=n1(),g=n1();return spline(circ(x,y,1,1,n).map((q,i)=>{const t=i/n*6.283,e=Math.sin(t/2),k=1+j*(f(t*1.3)*e+g(6.283-t)*(1-e));const u=(q[0]-x)*a*k,v=(q[1]-y)*b*k;return[x+u*Math.cos(rot)-v*Math.sin(rot),y+u*Math.sin(rot)+v*Math.cos(rot)]}),true,3)};
// the pen: uneven width stroke polygon
function stroke(p,w=1,o={}){w*=o.raw?1:cfg.lw; // p dense points
 const n=p.length;if(n<2)return[];const f=n1(),h=n1(),tp=o.taper??.22,mn=o.min??.25,L=[],Q=[];let s=0,ja=n1(),jb=n1(),sh=(o.shake??.28);
 for(let i=0;i<n;i++){const a=p[Math.max(0,i-1)],b=p[Math.min(n-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;if(i)s+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);
  const t=i/(n-1);let e=Math.min(1,(t+.02)/tp,(1-t+.02)/tp);if(o.flat)e=1;const ww=w*.5*(mn+(1-mn)*Math.sqrt(e))*(1+.42*f(s*.07)+.22*h(s*.35))*(o.pr?o.pr(t):1);
  const x=p[i][0]+ja(s*.22)*sh,y=p[i][1]+jb(s*.22)*sh;L.push([x-dy*ww,y+dx*ww]);Q.push([x+dy*ww,y-dx*ww])}
 return L.concat(Q.reverse())}
const INK=[.25,.15,.09];
class Ink{constructor(sc){this.sc=sc;this.ops=[];this.cur=null}
 add(p){if(!this.cur){this.cur={p:[]};this.ops.push(this.cur)}if(p.length)this.cur.p.push(p);return this}
 line(p,w=1,o){return this.add(stroke(p,w,o))}
 // a contour in several hand strokes, with gaps & restating
 contour(p,w=1.2,o={}){const seg=o.seg||60,n=p.length;let i=0;while(i<n-2){let L=Math.floor(rr(.5,1.5)*seg);let j=Math.min(n,i+L);if(n-j<6)j=n;this.line(p.slice(i,j),w*rr(.75,1.25),{taper:.15,...o});
   if(R()<(o.re??.25)){const d=rr(-1,1)*w*.9;this.line(p.slice(i,j).map(q=>[q[0]+d,q[1]+d*.6]),w*.45,o)}
   i=j-(R()<(o.gap??.25)?-Math.floor(rr(1,4)):1)}return this}
 loop(p,w,o){return this.contour(p.concat([p[0]]),w,o)}
 cut(p){this.ops.push({cut:1,p:Array.isArray(p[0][0])?p:[p]});this.cur=null;return this}
 // hatching along a direction field
 hatch(clip,dir,sp,len,w,gate,o={}){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of clip)for(const q of p){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}
  const ops=[];const al=o.along||Math.max(sp*2.2,len*.7);const th0=typeof dir==='number'?dir:null;const f=typeof dir==='number'?()=>dir:dir;
  for(let y=y0;y<y1;y+=sp)for(let x=x0;x<x1;x+=al){let px=x+rr(-.5,.5)*al,py=y+rr(-.35,.35)*sp;if(!gate||gate(px,py)>R()){if(!inside(clip,px,py))continue;let L=len*rr(.55,1.3),a=[[px,py]],b=[],u=px,v=py;for(let s=0;s<L/2;s+=2){const t=f(u,v);u+=Math.cos(t)*2;v+=Math.sin(t)*2;a.push([u,v])}u=px;v=py;for(let s=0;s<L/2;s+=2){const t=f(u,v);u-=Math.cos(t)*2;v-=Math.sin(t)*2;b.push([u,v])}
    ops.push(stroke(b.reverse().concat(a),w*rr(.6,1.2),{taper:.4,min:.1}))}}
  if(o.now!==false){this.flush();this.sc.lay([{p:ops}],o.col||INK,o.d||.9,{clip,disp:.25,flow:.15,gran:.2,dry:.25})}else for(const p of ops)this.add(p);return this}
 flush(o={}){if(this.ops.length)this.sc.lay(this.ops,o.col||INK,o.d||1.05,{disp:.3,flow:.18,gran:.15,dry:cfg.dry,...o});this.ops=[];this.cur=null;return this}}
function inside(ps,x,y){let c=false;for(const p of ps)for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
const ns=(f,x,y)=>{x*=1;const X=Math.floor(x),Y=Math.floor(y),a=x-X,b=y-Y,g=(i,j)=>f[(j&M)*N+(i&M)];return(g(X,Y)*(1-a)+g(X+1,Y)*a)*(1-b)+(g(X,Y+1)*(1-a)+g(X+1,Y+1)*a)*b};
module.exports={cfg,ns,srand,R,rr,pick,clamp,ss,F,N,M,S,Scene,Ink,INK,spline,wob,circ,blob,stroke,inside,n1,createCanvas,blur};
