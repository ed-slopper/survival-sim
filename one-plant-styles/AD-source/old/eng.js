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
