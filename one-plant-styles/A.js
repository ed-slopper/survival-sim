'use strict';
const StyleA=(()=>{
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
 // Natural has no outline. The lit side ends in light, the far side ends in its own deepest colour.
 done(){const{w,h}=this,q=this.clean(),on=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&this.m[y*w+x];let b=0,a=h,l=w,r=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(on(x,y)){b=Math.max(b,y);a=Math.min(a,y);l=Math.min(l,x);r=Math.max(r,x)}
  const cx=this.cx||w>>1,hw=Math.max(cx-l,r-cx)+1,W=hw*2,H=b-a+1,c=new ImageData(W,H),n=new ImageData(W,H);
  for(let y=a;y<=b;y++)for(let x=l;x<=r;x++){const i=y*w+x;if(!this.m[i])continue;let t=q[i];const e=!on(x+1,y),d=!on(x,y+1);if((e||d)&&t>1&&!this.raw)t--;const v=hex(this.m[i][clamp(t,0,5)]),k=((y-a)*W+x-cx+hw)*4;c.data.set([...v,255],k);n.data.set([(this.nx[i]*.45+.5)*255,.46*255,0,255],k)}
  return{w:W,h:H,c,n}}
}
const SK=['#d98f68','#c67e56','#a5603e','#744230','#e0a07c'];
// ---------- parts
const boot=(f,x,y,d,m,w=5.4)=>{ // d -1 toe to the left, 1 to the right, 0 toe to us
 const a=x-w/2,b=x+w/2;f.paint(f.poly(d<0?[[a+.6,y-5],[b-.4,y-5],[b,y],[a-2,y],[a-2.4,y-1.6],[a,y-3]]:d>0?[[a+.4,y-5],[b-.6,y-5],[b,y-3],[b+2.4,y-1.6],[b+2,y],[a,y]]:[[a+.6,y-5],[b-.6,y-5],[b,y-2],[b-.4,y+.6],[a+.4,y+.6],[a,y-2]]),m,{t:2.6,v:.5});f.shade(f.poly([[a-4,y-1],[b+4,y-1],[b+4,y+2],[a-4,y+2]]),-1.6)};
const leg=(f,p,m,w=[7,5.4,4.6],o={})=>{const k=f.paint(f.line(p,...w),m,{t:3,v:.35,n:.3,...o});return k};
const arm=(f,p,m,w=[5,4.2,3.6],o={})=>f.paint(f.line(p,...w),m,{t:3,v:.3,n:.25,...o});
const hand=(f,x,y,s,rows=['45','32'])=>f.map(x,y,rows,mat(s));

const P={};
P.man=f=>{const S=SK[0],red='#c23f2b',jean='#44588a',bt='#6b4028',tee='#d9c8a4',lea='#8a5a30',H='#5c3826';
 // far strap bag behind the hip
 f.paint(f.poly('41,36 48,37 48.5,45 42,46'),'#8c7a48',{t:2.4,v:.5});f.shade(f.poly('41,36 49,37 49,39.5 41,39'),.9);
 boot(f,41.5,63,1,bt);leg(f,'38,39 41,50 41.5,59',jean,[7,5.6,4.8],{t:2.6});f.folds('38,49 43,51','39,57 44,56');
 boot(f,33,64,-1,bt);leg(f,'33.2,39 32.6,50 33.2,60',jean,[7.6,6,5]);f.folds('35,42 31,44','30,51 34,50','31,58 35,57');
 f.paint(f.poly('33.5,23 38,22.5 40,30 39.5,41 32,41 32,30'),tee,{t:3.2,v:.8,n:.2});f.fold('36,28 35.5,38',.8);
 // open overshirt, two panels, the near one swings
 f.paint(f.poly('38,22.5 41,23.4 43.6,26 43,32 42.6,38 44,43 39.6,42.4 38.6,32'),red,{t:2.7,n:.3});f.folds('41,30 40.5,41');
 f.paint(f.poly('34,23 31,24.6 28.8,27.5 29.6,33 30.4,37 28.6,42.6 34.4,43.4 35.2,34 35,27'),red,{t:3.2,n:.3,v:.3});f.folds('31,30 33,37 32,43');
 f.paint(f.line('31,25 41.5,37.5',1.5),lea,{t:3,c:.4});
 // arm to the pocket
 arm(f,'42,26.6 45.4,34 43.4,40',red,[5,4.4,4],{t:2.5});f.folds('43.6,33 47,34.5');
 // near arm bent, thumb under the strap
 arm(f,'30.6,27.4 27.4,34.4',red,[5,4.6]);f.folds('26,32 30,34');f.paint(f.line('27.6,34.6 32.6,30.6',3.2,2.6),S,{t:3.3});hand(f,32,28,S,['.5.','443','32.']);
 f.paint(f.poly('34.4,20 38,20 38.6,24 34,24.4'),S,{t:1.8,c:.6});
 f.map(32,12,['..dedc..','.deedccb','ceddddcb','cdc333bb','c420302a','.44452a.','.43431..','.32213..','..3321..'],mat(S),mat(H))};
P.woman=f=>{const S=SK[2],gr='#8c4468',cr='#e6cf9c',tr='#7a5a3e',bt='#4e3026',H='#3a2028';
 // hoe she leans on
 f.paint(f.line('47.5,16 45.5,64',1.5),'#a8763e',{t:3.4,c:.5});f.paint(f.poly('44,13 49,14 49,17 42,18.6 41,16'),'#8f95a4',{t:3});
 f.paint(f.soft('38,17 40,21 40.6,27 39,31 37,29 37,22'),H,{t:2.4}); // tail of hair over the far shoulder
 boot(f,30.4,63,-1,bt);leg(f,'33,39 30.6,50 30.4,59',tr,[7.2,5.4,4.4],{t:2.9});f.folds('28,50 33,51');
 boot(f,38.6,64,1,bt);leg(f,'38,39 39,50 38.4,60',tr,[7.8,5.8,4.6],{t:2.9});f.folds('36,43 40,45','37,51 41,50');
 // boots reach high
 f.paint(f.poly('28,55 33.2,55.4 33,60 28.2,60'),bt,{t:3,cast:0});f.paint(f.poly('36,55.6 41,55.2 41,60.6 36.2,61'),bt,{t:2.8,cast:0});
 f.paint(f.poly('33.4,23 38,23 41.6,25.4 40.6,31 39.6,35 41.6,40 31,40.6 32.2,35 31,30.6 30,26'),cr,{t:3.1,n:.3,v:.4});f.folds('38.6,28 36.4,34','33,31 35,35');
 // jacket tied round the hips
 f.paint(f.poly('30.6,38 42,37 44.6,50 41,52 38.6,43 34,43 31.4,50.6 28,48.6'),gr,{t:2.8,n:.35,v:.3});f.folds('31.6,41 30.4,49','41.4,40 43,51');f.paint(f.line('31,39 41.6,38',2.4),gr,{t:3.5,c:.6});f.paint(f.line('36.6,40 37.6,45 40,49.6',2.8,2.2),gr,{t:3.4});f.paint(f.line('35.4,40 34.6,46',2.8,2.2),gr,{t:3.7});f.dots(gr,'36,39,5 37,39,4 36,40,2');
 // far arm reaches up the handle
 arm(f,'41,26.6 44.4,32.6 ',cr,[4.8,4.4],{t:2.7});f.paint(f.line('44.6,32 46.4,26.6',3,2.4),S,{t:3});hand(f,45,24,S,['454','343','.21']);
 // near hand on the hip
 arm(f,'31.4,27 26.6,33.4',cr,[4.8,4.4]);f.fold('26,31 30,33');f.paint(f.line('26.4,34 31,37.6',2.8,2.2),S,{t:3.2});hand(f,30,36,S,['43','.2']);
 f.paint(f.poly('34,20 37.4,20 38,24.4 35.6,25.6 33.4,24'),S,{t:2.1,c:.6});
 f.map(31,13,['..cddc..','.cdeedc.','cdedddcb','cd444dcb','c1230dcb','.5444cb.','.24343b.','.31234..','..332...'],mat(S),mat(H))};
P.wizard=f=>{const S=SK[4],co='#3f4596',ho='#3a388a',gy='#b8b0ae',rob='#7a5f7e';
 f.paint(f.line('24,10 25.4,64',1.8),'#7a4f34',{t:3.2,c:.7});f.paint(f.soft('22,5 26,4.5 27.6,8 25.4,11 22.4,10'),'#7a4f34',{t:3});f.paint(f.soft('23.4,6.4 25.6,6.4 25.8,8.6 23.6,8.8'),'#7fd6c8',{t:4,c:.5,cast:0});
 // inner robe and shoes
 boot(f,33.5,64,-1,'#4a3340',5);boot(f,40,63.4,1,'#4a3340',5);
 f.paint(f.poly('33,28 40,28 42,61 31,62'),rob,{t:2.6,v:.6});f.folds('36,44 34.6,62','39,46 39.6,62');
 // great coat hanging from round shoulders
 f.paint(f.poly('38,25 43,27 46,32 46.6,44 49,60 46,61.6 41.6,61 40.6,44 39,34'),co,{t:2.5,n:.35,v:.3});f.folds('43,40 45.6,60','42,46 43,60');
 f.paint(f.poly('35,25 31,26.6 28.4,31 28,44 25.6,60.6 29,62.6 33.6,62 35.6,46 36.6,34'),co,{t:3.1,n:.35,v:.4});f.folds('32,38 30,61','34,44 31.8,61','30,34 31,40');
 f.shade(f.poly('25,59 49,59 49,60.4 25,60.6'),-1,null);
 f.paint(f.line('31,41 43,40',1.8),'#a8743c',{t:3,c:.6});f.paint(f.poly('40,41 45,41 45,47 40.4,47'),'#8a5a30',{t:3});f.shade(f.poly('40,41 45,41 45,43 40,43'),.8);
 // far arm folded into the sleeve
 arm(f,'43.4,30 46,38 41,40.6',co,[5.6,6,5.4],{t:2.4});f.folds('44,36 48,38','42,38 43,42');hand(f,37,39,S,['.44','443']);
 // near arm up to the staff, sleeve falls back
 f.paint(f.poly('30,28 34,30 30.6,38 27.4,41.6 24.6,38 25.6,34.4'),co,{t:3.3,n:.3});f.folds('31,32 27.6,38');f.paint(f.line('26.4,34.4 25.4,31',2.8,2.4),S,{t:3});hand(f,23,28,S,['454','343','232']);
 // beard down to the belt
 f.paint(f.soft('33.4,21 39.4,21 40.6,27 39.6,34 37.6,39.4 35.6,35 33,28'),gy,{t:3.4,n:.3});f.folds('36,27 36.8,36','38.4,26 38.6,33','34.6,25 35.6,31');
 f.map(32,16,['.abbbba.','.b2321b.','.c0302b.','.c45422.','.cd43dc.','ceddddc.','dee1cdcb'],mat(S),mat(gy));
 // the hat, tired
 f.paint(f.poly('33,15 34,8 36.6,4.4 41,3.2 45.4,5.4 46.6,8.8 43.6,7.4 41,8 40.6,11.6 40.6,15.6'),ho,{t:3,n:.3});f.folds('36,9 41,7','35,12 40,11');
 f.paint(f.poly('26.6,17 31,14 41,13.6 47,16.4 48,18.6 42,17.6 33,17.4 28,19'),ho,{t:3.2,v:.8});f.paint(f.poly('33,12.6 41,12.4 41,14.4 32.8,14.6'),'#a8743c',{t:2.8,cast:0});
 f.shade(f.poly('31,17 43,17 43,19 31,19'),-1,f.last&&null)};
P.shop=f=>{const S=SK[4],sh='#dccfb4',ve='#8a3a44',ap='#3f7f80',tr='#5a4a5c',bt='#5a3426';
 boot(f,30,64,-1,bt,6);leg(f,'31,48 30,55 30,60',tr,[10,8,6.4]);f.folds('27,58 33,59');
 boot(f,42.6,63,1,bt,6);leg(f,'41,48 42.6,54 42.6,59',tr,[10,8,6.4],{t:2.5});
 // one big pear: shirt, waistcoat that no longer closes, apron slung under the belly
 f.paint(f.soft('33,23 40,23 46,26 49,33 51.6,42 49,50 37,53 26,51 22,43 24.4,33 27.6,26'),sh,{t:3,ball:[36,38,17,17]});
 f.paint(f.poly('29.6,24.4 33.6,23.4 32.6,31 28.6,42.6 22.4,43.6 24,33.6 26,27.6'),ve,{t:3.1,n:.25});f.fold('30.4,29 26.6,42');
 f.paint(f.poly('40,23.4 45.6,25.8 48.8,33 51.4,43 46.6,44.4 43.4,33'),ve,{t:2.5,n:.25});f.fold('45,30 48.4,43');f.dots('#c9a24a','32,31,4 31,36,4 43,32,3 45,37,3');
 f.folds('35,27 35.6,34');
 f.paint(f.soft('23.6,42.6 30,46 38,46.6 46,45.6 51,42.6 50.6,48 47,53 44.6,58 37,59.4 29.4,58.4 27,53 23.6,48'),ap,{t:3,ball:[34,46,19,14]});f.folds('29,54 28.6,60','35.6,55 35.4,61','42,54 42.6,60','46.6,52 46,59');
 f.paint(f.line('22.8,43.4 30,46 38,46.8 46,45.8 51.4,42.8',1.5),ap,{t:3.4,c:.6,cast:1});
 f.paint(f.poly('43,46 48.4,45 48,54 43.4,54.6'),'#e6dcc4',{t:3.2});f.fold('45.4,47 45.6,54',1);
 // arms: near fist on the hip, far hand flat on the belly
 arm(f,'27.6,28.4 20.6,36',sh,[7.4,7],{t:3.5});f.folds('19.6,34 25,36.4','22,31 26.4,32.6');f.paint(f.line('20.4,37 25,42.4',5.2,3.8),S,{t:3.2});hand(f,24,41,S,['443','332']);
 arm(f,'46.6,28.4 53,36',sh,[7.2,6.8],{t:2.5});f.folds('50,34.6 55.6,36');f.paint(f.line('52,37 43.6,39.6',5,3.4),S,{t:2.9});hand(f,39,38,S,['.4443','43332']);
 f.paint(f.poly('32.6,20 41.4,20 43,24.4 38,28 31.6,25'),S,{t:2.2});f.fold('33,25.6 42,24.6',1);
 f.map(32,12,['..34443..','.3455443.','.45544432','.44444332','b3444332a','c22342231','c51043104','c44543321','.34443322','.dccbccb2','cdb21bcb1','.44433221','..333221.'],mat(S),mat('#6a3a28'))};
P.soldier=f=>{const S=SK[1],co='#5a6a88',dk='#4b4a48',bt='#33262c',W='#c9c0b4';
 f.paint(f.line('49,41 50.4,64',1.7),'#6a3f2a',{t:3.2,c:.6});
 boot(f,33,64,-1,bt);f.paint(f.poly('31,54 35.4,54 35.4,61 31,61'),bt,{t:3});boot(f,41.4,63,1,bt);f.paint(f.poly('39.4,53 43.6,53 43.6,60 39.4,60'),bt,{t:2.6});
 // the greatcoat falls to the shin, one front swings open
 f.paint(f.poly('36,40 44,40 45.4,54 38,55'),'#7c3c34',{t:1.8});
 f.paint(f.poly('38,22 44.4,24.6 45.4,30 43.8,37.6 47,49 48.4,57 43.4,58.4 41,48 38,39'),co,{t:2.5,n:.3});f.folds('43,40 46,57','41,29 40,36');
 f.paint(f.poly('33,22.6 39,22 40,30 39.4,38 39,58.6 33,60 27.6,58.4 29.4,46 30.2,37 28,30 28.4,25.6'),co,{t:3.1,n:.3,v:.4});f.folds('33,40 31.4,59','36,42 35.4,59','30.6,40 29.6,52');
 f.shade(f.poly('27,57 40,57.4 40,58.4 27,58.6'),-.8);
 f.dots('#d9b04c','34,28,4 34,32,4 34,36,3 39,28,4 39,32,4 39,36,3');f.fold('37.6,25 37.6,37',.8);
 f.paint(f.line('29.8,38.4 44,38',2.2),'#7a4628',{t:3,c:.7});f.dots('#d9b04c','36,38,5 37,38,4 36,37,4');
 f.paint(f.poly('32,21.4 40.4,21 43.6,24.6 38.4,27.4 36.6,25 34.6,28 29.6,25'),'#8a3a34',{t:3.1});
 f.dots('#c23f2b','41,29,4 41,30,3');f.dots('#e8c864','42,29,4 42,30,4');f.dots('#5a86c0','43,29,4 43,30,3');f.dots('#e8c864','42,32,5 42,31,3');
 // left sleeve is empty: folded up and pinned at the chest
 f.paint(f.poly('28.6,25.6 32.6,27.6 32,34 29,37 26,35.4 26,29.6'),co,{t:3.6,n:.25});f.fold('27,32 31,33.6');f.paint(f.poly('26.4,34.4 31.8,30.4 33,32.4 29,37.6'),co,{t:2.6});f.dots('#fff0c8','32,31,5 31,32,4');
 arm(f,'43.6,27.4 48,34 48,39',co,[5.6,4.8,4.6],{t:2.7});f.folds('45.6,33 50,34.4');f.paint(f.line('46,38.6 50,38.6',1.6),'#8a3a34',{t:2.6});hand(f,47,40,'#4e3a34',['444','332','.2.']);
 f.paint(f.poly('34,19 38.4,19 39,22.6 36.6,24.6 33.6,22.6'),S,{t:1.6,c:.6});
 f.map(32,10,['..DEDCB..','.DEEEDCB.','CDDDCCCBA','.AABAAAA.','c410302b.','c4454213.','c.3431b..','.edbcde..','.3432 3..'.replace(' ','2'),'..3322...'],mat(S),mat(W),mat('#4a5876'));f.dots('#e8c864','36,12,5')};
P.miner=f=>{const S=SK[0],ov='#a0702e',ti='#4e7486',bt='#4a2e26',H='#b4481f',hm='#e0a82c';
 f.paint(f.line('45,34.4 24.6,10.6',1.8),'#a4672e',{t:3.3,c:.6});f.paint(f.soft('17.4,23.4 19,17 23.6,12 29,8.6 36,7 33.6,9.6 30,12.6 26.8,15.4 22.4,18.4'),'#97a0b4',{t:3.4,cast:0});
 boot(f,31.6,63.6,-1,bt,5.8);leg(f,'33,42 31.4,52 31.6,59',ov,[7.6,6.2,5.4],{n:.3});f.folds('29,51.6 34,52','34,44 31,46');
 boot(f,41.6,64,1,bt,5.8);leg(f,'39,42 41.4,52 41.6,60',ov,[8,6.4,5.4],{t:2.7,n:.3});f.folds('39,52 44,51');f.paint(f.poly('29.4,49.6 33.4,49.6 33,53.6 29.4,53.6'),'#6b8a5c',{t:3,cast:.5});
 f.paint(f.poly('33.4,24 39.4,24 42,26.6 41,31.6 39.8,36 41.4,42 31.4,42 32.8,36 32,31.6 30.8,27'),ti,{t:3.1,n:.25,v:.4});f.folds('39.6,30 37.6,35','33.6,35 35.6,38');
 f.paint(f.poly('31,38.4 41.6,37.6 43.4,43.6 37.4,46 29.6,44'),ov,{t:3.3,n:.35});f.folds('31,41 42.6,40','40,41 41.4,45');f.paint(f.line('37,41.6 39.6,49',2.6,2.2),ov,{t:3.8});f.paint(f.line('35.8,41.6 34.6,47.6',2.6,2.2),ov,{t:3.4});
 // rope and carbide tin
 f.paint(f.poly('29,43 32.4,43.6 32,48.6 28.6,48'),'#7a4a2c',{t:3});
 f.paint(f.line('41.6,27.6 46,34 43,34.6',4.4,4.2,3.2),S,{t:2.7});hand(f,42,32,S,['454','343','.32']);
 f.paint(f.line('31,27.4 27.4,34.4 30.4,40',4.6,4,3),S,{t:3.4});hand(f,30,39,'#8a5a34',['443','332']);f.dots('#5a4450','29,30,3 27,36,2 44,31,2');
 f.paint(f.poly('34.4,20 37.6,20 38.8,25 36.4,27.4 33.8,25'),S,{t:2.2,c:.7});
 f.map(32,12,['..DEDC..','.DEEEDCB','CDEEDDCB','DDDCCCBB','.c2322cb','c420413b','c44543cb','.344321b','.32134cb','..3332c.'],mat(S),mat(H),mat(hm));f.dots('#fff6c8','34,13,5 35,13,5 34,14,5 35,14,5');f.dots(hm,'33,13,2 33,14,2 34,15,1 35,15,1');
 // the plait
 f.paint(f.line('39.4,20 40.4,25 38.8,29.6 39,33.6',2.8,2.8,2.2),H,{t:3.3});for(const y of[23,26,29,32])f.shade(f.line([[38,y+1],[42,y]],.9),-1.3);f.dots('#4e7486','38,33,4 39,33,3')};
P.music=f=>{const S=SK[3],co='#8a3e34',sc='#c78a34',tr='#3f4658',bt='#3a2628',wd='#b06a34',cr='#c9bda4';
 boot(f,31,64,-1,bt,5);leg(f,'34,38 32,50 31.2,60',tr,[6,4.6,4]);f.folds('30,49 35,50','29.6,57 33,58');
 boot(f,40.6,63,1,bt,5);leg(f,'37.6,38 41.8,49 40.6,59',tr,[6,4.6,4],{t:2.5});f.folds('39,49 44,50');
 f.paint(f.poly('34,20 39,20 40.6,40 33,40'),cr,{t:2.9,v:.5});f.fold('36.6,24 36.8,38',.9);
 // long thin coat, hands high on the neck of the lute
 f.paint(f.poly('38,19 42.4,22 43,30 42.6,38 45.4,53.6 41.6,55 39.4,42 38.6,30'),co,{t:2.5,n:.3});f.folds('41,34 43.4,53');
 f.paint(f.poly('35,19.4 31,22.4 30,30 30.6,38 28,54 31.8,55.6 34.6,44 35.4,30'),co,{t:3.2,n:.3});f.folds('32.4,32 30.6,54');
 // lute, slung low across the body
 f.paint(f.soft('26,38 30,34.4 35,35 38,39.4 36,44.6 31,46.4 26.4,43.6'),wd,{t:3.4,round:1});f.shade(f.soft('30.6,38 33,38 33.4,41 31,41.4'),-2.4);f.paint(f.line('37,37 49.4,24.6',2.2),'#5a3426',{t:3,c:.6});f.paint(f.line('48.6,25.4 52,24.6',2.4),'#5a3426',{t:2.6});f.paint(f.line('31,41 47,26.6',.8),'#efe0bc',{t:3.6,c:0,cast:0});
 arm(f,'42,23.4 47.6,31',co,[4.8,4],{t:2.7});f.fold('45,30 49,30');f.paint(f.line('47.6,31 46.6,28.4',2.4),S,{t:3});hand(f,45,26,S,['44.','343','.2.']);
 arm(f,'32,23.6 27.4,32 30.6,38',co,[4.8,4.2,3.6]);f.folds('26,31 30,32');hand(f,31,38,S,['443','.342','.3.2']);
 f.paint(f.poly('35.6,15 39,15 39.4,20 35.4,20'),S,{t:2,c:.5});
 f.paint(f.soft('33,18.6 37,17.6 41,18.4 41.6,21.6 37,23 32.8,22'),sc,{t:3.2,n:.3});f.fold('34,20 40,20.4',1);f.paint(f.poly('33,21 36,21.6 35,31 32,30.4'),sc,{t:3.3});f.dots(sc,'32,31,2 34,31,2');f.folds('34.4,23 33.6,30');
 f.map(34,7,['..cdcb..','.cdddcbb','cddcdcbb','bc333cba','.b20302b','.344332.','.34422..','.32122..','.2332...'],mat(S),mat('#4a2c44'))};
P.gran=f=>{const S=SK[0],sk='#5d5470',bl='#8f4a5c',shw='#3f9484',W='#cfc6c0',ap='#d8c8a4';
 f.paint(f.line('25.6,40 24.6,64',1.6),'#7a4f34',{t:3.2,c:.6});f.paint(f.line('25,40 29,39',1.8),'#7a4f34',{t:3.4});
 boot(f,33,64,-1,'#4a2e30',5);boot(f,40,63.6,1,'#4a2e30',5);
 f.paint(f.poly('32,41 42,40.6 46.6,50 48,60.4 44,61.8 38,61 33,62 28.6,60.8 29.6,50'),sk,{t:2.9,n:.3,v:.4});f.folds('34,50 32,61','38,48 38,61','42,50 43.6,61','45,54 46,60');
 f.paint(f.poly('31.6,43 38.6,43 39,56 37,57.4 31.6,57'),ap,{t:3.2,n:.2,v:.5});f.folds('34.4,45 33.6,57');
 f.paint(f.poly('32,29 41,28 45,33 44,42 31,43 29.6,36'),bl,{t:2.8});
 // shawl, crossed and knotted low
 f.paint(f.soft('34,26.6 41,25.6 46.4,30 48,38 45.4,45 42,40 37,38 34,43 29.4,41 28.6,33'),shw,{t:3.1,n:.4,v:.4});f.folds('42,29 45,41','39,29 40,38','33,30 31.6,40','36,30 34.6,39');f.dots(W,'46,46,3 44,45,3 47,43,2 30,43,4 32,44,3 34,44,3');
 // near arm to the stick, basket on the far one
 arm(f,'32,33 28.6,39',bl,[5.4,4.4],{t:3.3});hand(f,25,38,S,['444','332']);
 f.paint(f.soft('42,46 50,45.4 51,49 49,52.4 43,52.6 41.6,49'),'#b0803e',{t:3.1,round:1});f.shade(f.line('42,49 51,48.6',1),-1);f.paint(f.soft('42.6,44.6 46,43 50,44.6 49,47 43.6,47'),'#5f8a3e',{t:3.4,n:.8});f.dots('#d8604a','44,45,4 47,44,4 49,46,3');
 f.paint(f.line('43,46 45,40 49,45.6',1.1),'#8a5a30',{t:3,c:.3});arm(f,'44.6,33 47,39.4 44.4,42',bl,[5.2,4.6,3.6],{t:2.5});hand(f,43,41,S,['43','32']);
 // head carried forward and low
 f.paint(f.soft('38.6,17.4 42.4,16.6 43.6,19.6 41,21.6 38.4,20.6'),W,{t:2.8,round:1});
 f.map(31,19,['..ddedcb..','.deeedccb.','.dedddccb.','.e44443cb.','.52024dbb.','.554323cb.','544433.21.','.21333..2.','.33222....'],mat(S),mat(W))};
P.child=f=>{const S=SK[1],ju='#c8902e',sh='#4c5f7e',bt='#6b4028',H='#7a4a2c';
 // a stick taller than the child
 f.paint(f.line('48,33 45,64',1.4),'#8a5a34',{t:3.2,c:.4});f.dots('#8a5a34','49,34,4 50,33,4 47,38,3');f.dots('#6a9a3e','50,32,4 51,32,3');
 // far foot scratches the other calf
 f.paint(f.line('38.6,52 41,56.6',3.4,2.8),S,{t:2.7});f.paint(f.line('41,56.6 37.6,60',2.8,2.6),S,{t:2.2});f.paint(f.poly('36,58.4 40,59 40,62.6 36.6,62.6'),bt,{t:2.2});
 f.paint(f.line('34,52 34,60',3.4,2.8),S,{t:3.1});boot(f,34,64,-1,bt,4.4);f.dots('#c8604a','34,55,3');f.paint(f.poly('32.4,57.6 35.8,57.6 35.8,59.6 32.4,59.6'),'#d9c8a4',{t:3,cast:0});
 f.paint(f.poly('31.4,46 40.6,46 41.8,53.4 37.4,54 36.4,50.6 35.8,54.4 31,54'),sh,{t:2.9});f.folds('33.6,48 33,54');
 // jumper two sizes too big
 f.paint(f.poly('33.6,36.6 39,36.4 42,39 42,48.6 37,49.8 30.6,49 31,39.4'),ju,{t:3.2,n:.35,v:.4});f.folds('38,40 36,47','34,43 33,48');f.shade(f.poly('30,47 43,46.6 43,48 30,48.4'),-.8);f.shade(f.poly('30,42 43,41.6 43,42.8 30,43.4'),1);
 arm(f,'41,40 44.8,45 45.6,43',ju,[4.4,3.8,3.2],{t:2.7});f.fold('43,43 46.4,45');hand(f,45,41,S,['44','32']);
 arm(f,'32,40 28.6,45.6 29,50',ju,[4.4,4,3.8],{t:3.3});f.folds('27,45 31,46');hand(f,28,51,S,['43']);
 f.map(32,27,['..dcdd..','.deddcdb','deedcccb','cdedccbb','cd44dcb.','.403302b','.445343.','.34421..','.42132..','..321...'],mat(S),mat(H))};
P.hunter=f=>{const S=SK[2],hd='#7c5a34',hc='#3f6458',fu='#a08468',lea='#6e4630',tr='#5e5044',bt='#3e2a28',B='#4a2a26';
 // quiver behind
 f.paint(f.poly('44,18 49.6,20 46,34 41,32'),lea,{t:2.6});f.paint(f.line('45,20 46.6,13',1),'#c89a5a',{t:3,c:0,under:1});f.paint(f.line('47,21 49.6,15',1),'#c89a5a',{t:3,c:0,under:1});f.dots('#f0e4c8','46,12,5 47,12,3 46,13,4 47,13,2 45,14,4 49,14,5 50,14,3 49,15,4 50,15,3 48,16,3');
 // bow planted, taller than his chest
 f.paint(f.line('25,17 20.4,26 19.6,39 21,53 25.4,63',1.2,2.2,2.6,2.2,1.2),'#9a5e34',{t:3.3,c:.8});f.paint(f.line('25.5,17 25.5,63',1),'#d6c8a8',{t:3,c:0,cast:0});
 boot(f,32,64,-1,bt,6.4);leg(f,'33,42 31.6,52 32,60',tr,[9,7.4,6]);f.folds('29,51 35,52');boot(f,43.6,63,1,bt,6.4);leg(f,'41,42 44,52 43.6,59',tr,[9,7.4,6],{t:2.6});f.folds('41,51 47,52');
 f.paint(f.poly('29,53 35,53 35,61 29,61'),lea,{t:3,cast:0});f.shade(f.line('29,56 35,57',.9),1.2);f.shade(f.line('29,59 35,58',.9),-1);f.paint(f.poly('41,52.6 47,52.6 46.6,60 41,60'),lea,{t:2.6,cast:0});f.shade(f.line('41,56 47,55',.9),1.2);
 // tunic to the thigh
 f.paint(f.poly('31,25 44,24 48,29 47,37 46,41 48.4,48.6 42,50 38,47.6 33,50.6 27.6,49 30,41 28,34 27.6,29'),hd,{t:3,n:.35,v:.3});f.folds('33,42 31.4,50','38,42 38,48','43,42 45,49','42,32 39,38');
 f.paint(f.line('29.6,40.6 46.8,40',2.4),lea,{t:3.2,c:.7});f.dots('#c9a24a','37,40,5 38,40,4 37,41,3 38,41,2');f.paint(f.poly('43,41 47,41 47,46 43.4,46'),lea,{t:2.8});f.paint(f.line('31,28 44,40',1.8),lea,{t:3,c:.4});
 // far arm on the belt
 arm(f,'46.6,29.6 51,36 47,41',hd,[7,6.4,5],{t:2.6});f.folds('48,35 54,36');hand(f,45,40,S,['444','332']);
 // near arm down and out to the grip
 arm(f,'29,30 23.6,35.6',hd,[7,6]);f.folds('22.6,33 27,35');f.paint(f.line('23.4,36 21,39',4.6,3.6),lea,{t:3.2});hand(f,19,38,S,['454','343','232']);
 // fur over the shoulders
 f.paint(f.soft('30,23 37,21.6 45,22.6 49.6,27 49,32 44.6,30.6 41,33 37,31 33,33.4 30,31 25.6,32.4 26,27'),fu,{t:3,n:.9,v:.6});f.shade(f.line('27,31.6 33,32.6 41,32 48,31',1),-.8);
 f.paint(f.soft('32,14 36,11 41,12 43.6,17 43,24 37.6,26 32,24 31,18'),hc,{t:2.6,n:.3,v:.6});
 f.map(33,14,['.11100..','122211a.','20210 1a'.replace(' ','0'),'4454211a','34432 1a'.replace(' ','1'),'cddcdcba','.cb1bcba','.cdccbba','..dcccb.','...bbb..'],mat(S),mat(B))};

// ---------- the same people from other sides, to prove the parts turn
P.manWalk=f=>{const S=SK[0],red='#c23f2b',jean='#44588a',bt='#6b4028',tee='#d9c8a4',lea='#8a5a30',H='#5c3826';
 f.paint(f.line('37.6,28 42,33.6 46,36.6',4.4,4,3.4),red,{t:2});hand(f,46,35,S,['44','32']);
 // back leg pushes off, front heel lands
 f.paint(f.line('34.6,40 33.4,49.6 27.4,56.6',6.8,5.4,4.4),jean,{t:2.2,n:.3});f.fold('31,50 36,51');f.paint(f.poly('24,55.4 27.6,53.6 30,57.4 31.6,61.6 30,63.4 27,60.4'),bt,{t:2.3});
 f.paint(f.line('36.6,40 41,49 44,58',7.4,5.8,4.6),jean,{t:3.1,n:.3});f.folds('38,50 43,48.6','42,57 46,56','37,43 39.6,48');f.paint(f.poly('42,57.6 46.6,56.6 48,59.6 51.6,60 51.4,62.4 43.4,63.8'),bt,{t:2.9});f.shade(f.poly('42,62.4 52,61 52,64 42,65'),-1.4);
 f.paint(f.poly('35.4,23 39.4,23.6 41,30 40.6,41 37,41'),tee,{t:3});
 f.paint(f.poly('33.4,22.8 37.6,22.8 39.4,28 38.8,36 40,42.6 35,43.6 29,42.4 31,35 30.4,28'),red,{t:3,n:.3,v:.4});f.folds('32.6,34 31,42','36,33 36.6,43','33,37 38,34');
 f.paint(f.line('33,24 39.6,36',1.6),lea,{t:3,c:.4});f.paint(f.poly('29,36 36,37 35.4,45 28,43.6'),'#8c7a48',{t:3,v:.6});f.shade(f.poly('28,36 37,36 37,39.4 28,38.6'),.8);
 arm(f,'34.4,26.6 30.4,33.6 32,38',red,[5.2,4.6,4],{t:3.4});f.folds('28.6,33 33,34.6');hand(f,31,39,S,['443','.32']);
 f.paint(f.poly('34.4,19.6 37.6,19.6 38,23.6 34,24'),S,{t:2,c:.6});
 f.map(32,12,['..ddcc..','.deeddc.','deeddddc','cdddd44.','bcdc3405','bccc4545','.bb1343.','..23422.','..12333.'],mat(S),mat(H))};
P.hunterBack=f=>{const hd='#7c5a34',hc='#3f6458',fu='#a08468',lea='#6e4630',tr='#5e5044',bt='#3e2a28',S=SK[2];
 f.paint(f.line('51,17 55.6,26 56.4,39 55,53 50.6,63',1.2,2.2,2.6,2.2,1.2),'#9a5e34',{t:2.8,c:.8});f.paint(f.line('50.5,17 50.5,63',1),'#d6c8a8',{t:3,c:0,cast:0});
 boot(f,32,63,-1,bt,6.4);leg(f,'33,42 31.6,52 32,59',tr,[9,7.4,6]);boot(f,43.4,64,0,bt,6.4);leg(f,'41,42 43.4,52 43.4,60',tr,[9,7.4,6],{t:2.6});
 f.paint(f.poly('29,52.6 35,52.6 35,60 29,60'),lea,{t:3,cast:0});f.shade(f.line('29,56 35,57',.9),1.2);f.paint(f.poly('40.6,53 46.6,53 46.4,61 40.6,61'),lea,{t:2.6,cast:0});f.shade(f.line('41,57 47,56',.9),1.2);
 f.paint(f.poly('31,25 44,24 48,29 47,37 46,41 48.4,49.6 42,50.6 38,49 33,51 27.6,49.6 30,41 28,34 27.6,29'),hd,{t:3,n:.35,v:.3});f.folds('33,42 31.4,50','38,42 38,49','43,42 45,50','36,33 35,40');
 f.paint(f.line('29.4,40.6 46.8,40',2.4),lea,{t:3.2,c:.7});f.paint(f.poly('29,41 33,41 33,46 29.4,46'),lea,{t:3});
 arm(f,'29,30 24.4,37 26.6,42.6',hd,[7,6,4.6],{t:3.3});f.folds('23,35 28,37');hand(f,25,43,S,['44','33','.2']);
 arm(f,'47,30 52,36 54.6,38',hd,[7,5.6,4],{t:2.5});f.fold('49,36 53,33');hand(f,54,37,S,['454','342','232']);
 f.paint(f.soft('30,23 37,21.6 45,22.6 49.6,27 49,32 44.6,33 41,34.6 37,33.4 33,35 30,33 25.6,32.4 26,27'),fu,{t:3,n:.9,v:.6});
 f.paint(f.soft('32,14 36,11 41,12 43.6,17 43.4,24 38,28 32.4,25 31,18'),hc,{t:3,n:.3,v:.7});f.folds('37.6,14 38.4,26','34,17 35,24');
 // quiver rides on the back
 f.paint(f.line('29,37 47,26',1.6),lea,{t:2.4,c:.4});for(const[x,y]of[[45,14],[48,15],[43,16]]){f.paint(f.line([[41.5,26],[x+.5,y+.5]],1),'#c89a5a',{t:3,c:0});f.dots('#f0e4c8',`${x},${y},5 ${x+1},${y},3 ${x},${y+1},4 ${x+1},${y+1},3`)}
 f.paint(f.poly('40.4,21.6 47,23.6 41.6,40.6 36,38.6'),lea,{t:3.4,n:.4});f.shade(f.line('39.4,25.4 46,27.4',1.2),1.2);f.shade(f.line('36.6,36 42,38',1.2),-1)};
const ORDER=['man','woman','wizard','shop','soldier','miner','music','gran','child','hunter'];
return{ORDER,EXTRA:Object.keys(P).filter(k=>!ORDER.includes(k)),draw(n){const f=new Fig(76,68);f.cx=36;P[n](f);return f.done()}}})();
