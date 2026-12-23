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
   const p=rgbOf(v);C[k]=p[0];C[k+1]=p[1];C[k+2]=p[2];C[k+3]=255;N[k]=(this.nx[i]*.45+.5)*255;N[k+1]=117;if(m[i]&&m[i]===M_['#ffc84a'])N[k+2]=210;else if(m[i]&&m[i]===M_['#ffd488'])N[k+2]=130;else if(m[i]&&m[i]===M_['#a6f0e6'])N[k+2]=95;N[k+3]=255}
  return{w:W,h:H,c,n,foot:ground?b-ground:0}}
}
