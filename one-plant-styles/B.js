'use strict';
const StyleB=(()=>{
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
 // Big shapes: flat colour, one hard shadow edge, one lit edge. Balls get a round shadow.
 cel(k,m,o={}){this.paint(k,m,{c:0,cast:1.5,...o});const{w,h}=this,T=o.t===undefined?3:o.t,sh=o.sh===undefined?.64:o.sh;for(let y=0;y<h;y++){let x=0;while(x<w){if(!k[y*w+x]){x++;continue}let r=x;while(r+1<w&&k[y*w+r+1])r++;const n=r-x+1;for(let q=x;q<=r;q++){const i=y*w+q,u=(q-x+.5)/n;this.nx[i]=(u*2-1)*.5;if(o.ball)continue;let v=T;if(n>1&&u>sh)v-=1;if(n>7&&u>.93)v-=.6;if(n>2&&(q===x||y&&!k[i-w]&&u<sh))v+=1;if(o.dark&&y+1<h&&!k[i+w])v-=1;this.t[i]=v}x=r+1}}this.last=k;return k}
 // The line round the figure takes the colour of what it holds: deep on the shadow side, thin and warm on the lit side.
 done(){const{w,h}=this,q=this.clean(),M=(x,y)=>x>=0&&y>=0&&x<w&&y<h?this.m[y*w+x]:null;let b=0,a=h,l=w,r=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(M(x,y)){b=Math.max(b,y);a=Math.min(a,y);l=Math.min(l,x);r=Math.max(r,x)}a=Math.max(0,a-1);b=Math.min(h-1,b+1);l=Math.max(0,l-1);r=Math.min(w-1,r+1);
  const cx=this.cx||w>>1,hw=Math.max(cx-l,r-cx)+1,W=hw*2,H=b-a+1,c=new ImageData(W,H),n=new ImageData(W,H);
  for(let y=a;y<=b;y++)for(let x=l;x<=r;x++){const i=y*w+x,k=((y-a)*W+x-cx+hw)*4;let v;if(this.m[i])v=this.m[i][clamp(q[i],0,5)];else{const up=M(x,y-1),lf=M(x-1,y),rt=M(x+1,y),dn=M(x,y+1);if(up||lf)v=mix((up||lf)[0],'#12081c',.45);else if(rt||dn){const m=rt||dn;v=mix(m[1],m[0],.45)}else continue}
   c.data.set([...hex(v),255],k);n.data.set([(this.nx[i]*.45+.5)*255,.46*255,0,255],k)}
  return{w:W,h:H,c,n}}
}
const SK=['#eaa67c','#d98f62','#b56c46','#82492f','#f0b494'],INK='#2a1626';
const boot=(f,x,y,d,m,s=1)=>{const a=5*s,b=9*s; // a heavy boot, toe to the side d
 f.cel(f.soft(d<0?[[x+a*.7,y-a*1.2],[x+a*.8,y],[x-b*.5,y+.2],[x-b*.8,y-1.6],[x-b*.45,y-a*.75],[x-a*.35,y-a*1.3]]:[[x-a*.7,y-a*1.2],[x-a*.8,y],[x+b*.5,y+.2],[x+b*.8,y-1.6],[x+b*.45,y-a*.75],[x+a*.35,y-a*1.3]]),m,{t:2.6});f.shade(f.poly([[x-b,y-1],[x+b,y-1],[x+b,y+2],[x-b,y+2]]),-2)};
const leg=(f,p,m,w,o)=>f.cel(f.line(p,...w),m,o);
const arm=leg;
const line=(f,s,m,t=1,w=1)=>{const k=f.line(s,w);for(let i=0;i<k.length;i++)if(k[i])f.px(i%f.w,i/f.w|0,m,t)};
const P={};
// a wedge on two sticks, propped on his own shovel
P.man=f=>{f.lean=[[32,.06]];const S=SK[0],red='#cf4630',jean='#3f5a94',bt='#7a4a2c',H='#6a3c26';
 f.cel(f.line('53,30 51.4,56',2),'#c08038',{t:3});f.cel(f.soft('47.6,55 55,55 55.4,60 51.6,65 48,60.6'),'#96a2b6',{t:3.2});
 leg(f,'34,47 34.6,60',jean,[6,4.6]);boot(f,33.6,64,-1,bt,.74);
 leg(f,'39,47 43.6,54 40.6,60.6',jean,[6,4.8,4.2],{t:2.6});boot(f,42,63.6,1,bt,.74);
 f.cel(f.poly('32.4,29 38,29 39,36 32,36'),S,{t:2.3});
 arm(f,'46,37 54,38.6 53,32',red,[6.4,5.4,4.6],{t:2.5});
 f.cel(f.poly('23,35.6 26,33.6 33,33 40,33 48,34 49.6,37 42,49.4 32,50 27.6,43'),red,{t:3,sh:.6});line(f,'33,33.4 36,37.6',red,1);line(f,'39.4,33.4 36.6,37',red,1);line(f,'36.4,38 37,48',red,1.6);line(f,'31,46 28.6,42',red,2);line(f,'42,46 45,41',red,1);
 f.cel(f.line('32,49.6 42,49',2),'#5a3426',{t:2.6});
 arm(f,'25.6,37 18.6,43.6 22,47',red,[6.6,5.6,4.6],{t:3.2});f.cel(f.line('21,46.4 27,50.4',3.6,3.2),S);f.cel(f.soft('25,48 30,47.6 33,50.6 31.4,54.6 27,54.4'),S,{t:3.3});line(f,'28.4,52 31,52.6',S,1);
 // hand hung over the grip like washing
 f.cel(f.soft('49,28 53,26.4 57,28 57.6,32 55.6,34.6 53.4,32 51,34 48.6,31.6'),S,{t:3.2});line(f,'53,30.4 53,33',S,1);line(f,'55.6,31 55.6,33.6',S,1);
 // long jaw, longer nose, a mop
 f.cel(f.soft('27.6,18 35,15.4 39,18 39.4,25 37.6,31 33.6,32 29.6,28.6'),S,{t:3});f.cel(f.soft('26,21.6 28.4,21 29.4,24 27.6,25.4'),S,{t:2.6});
 f.cel(f.soft('35,20 37,19.6 43.6,24.6 42,26.8 36,26'),S,{t:3.6,sh:.75,dark:1});
 line(f,'31.4,22.4 33.6,22.4',INK,1);f.dots(S,'31,23,1 34,23,1');f.dots(INK,'38,21,1');line(f,'30.4,20 34,19.6',H,1.6);line(f,'37,18.6 39.4,19',H,1.6);line(f,'33,29.4 37.4,28.4',S,.6);f.dots(S,'38,27,1');
 f.cel(f.soft('25.6,20 25,14 29,9.6 36,8.6 43,11 45.6,15.6 41,16.4 38.4,18.4 35,16.6 31,18.4 28.4,21.4'),H,{t:3,sh:.7});line(f,'31,12 37,14.6',H,1);line(f,'36,10.4 42,14',H,4.6);f.dots(H,'26,22,2 27,22,2')};
// a cloud on a bell
P.woman=f=>{f.lean=[[36,-.12]];const S=SK[2],ye='#dfa02c',gr='#3f8f6a',bt='#5a3030',H='#4a2238';
 f.cel(f.soft('36,14.4 43,14 49,18 51,24 49.6,31 46.6,36 41,37 33,37 27.4,34 25,28 25.4,21 30,16.4'),H,{t:2.6,ball:[36,25,14,13]});
 boot(f,30,64,-1,bt,.8);boot(f,45,63.4,1,bt,.8);
 // trousers like two bells
 f.cel(f.poly('38,46 45,45 50.6,62 40,62.6 37,52'),ye,{t:2.5});f.cel(f.poly('31,45 40.4,45.6 38.4,54 37,62.6 25,62.6 28.6,53'),ye,{t:3.1});line(f,'31.6,51 30,61',ye,1.4);line(f,'44,52 46,61',ye,1);f.shade(f.poly('24,61 52,61 52,64 24,64'),-.8,null);
 f.cel(f.poly('33.6,37 41,37 43.4,39.4 43,46 31.6,46 31.6,39.6'),gr,{t:3});
 f.cel(f.poly('34,41 41,41 42.4,47 33,47'),ye,{t:3.2});line(f,'34.4,37.4 34.6,41',ye,3,1.4);line(f,'40.4,37.4 40.4,41',ye,2,1.4);f.dots('#fff0c0','34,41,4 40,41,4');line(f,'35.4,44 39.6,44',ye,1);
 // noodle arms, great gloves
 arm(f,'42,40.4 49,43 51,48',gr,[4.4,3.4,3.2],{t:2.6});f.cel(f.soft('48.6,47 53,46.6 54.4,51 51.6,53.6 48.4,51.6'),'#c8693c',{t:3});
 f.cel(f.poly('46,55 54.4,55 55.4,62.6 45,62.6'),'#7fa0b4',{t:3});f.cel(f.line('54.6,60 58.4,54.6',2),'#7fa0b4',{t:3});f.cel(f.line('57,53.6 59.8,55.4',2),'#7fa0b4',{t:3.6});line(f,'47.4,55 48.4,52.6',INK,2);line(f,'53.6,55 53.4,52.6',INK,2);line(f,'47.4,58 53,58','#7fa0b4',1.4);
 arm(f,'32.6,40.6 24.6,45 28.6,48.4',gr,[4.4,3.6,3.2],{t:3.2});f.cel(f.soft('27,46 31.6,46 33.6,49.6 31,53 27.4,51.4'),'#c8693c',{t:3.3});
 f.cel(f.poly('35,33 39,33 39.6,38 37,40 34.6,38'),S,{t:2});
 // the face looks down its nose
 f.cel(f.soft('28.4,22 35,19.6 42,22 42.4,29 38.6,34.4 33.6,35.4 29,31'),S,{t:3.4});
 line(f,'29,24 32.6,23',H,.6,1.5);line(f,'36.6,21.8 41,23.2',H,.6,1.5);line(f,'29.4,26.4 32,26.4',INK,0,1.2);line(f,'37,26.2 40.4,26.2',INK,0,1.2);
 f.cel(f.soft('32.6,25 35,25 36,29.6 33.4,31 30.8,30'),S,{t:4,dark:1});line(f,'32.4,33 38,32.2','#8a2f34',2.6,1.4);
 f.cel(f.soft('28,24 28.4,19 33,16.6 40,17 43.4,21.6 42.4,24.6 38,21 33,21.4'),H,{t:3,cast:1});for(const s of['27,20 30,17','44,19 47,23','45,28 47,32','33,15.8 38,15.4','26.6,27 27,31','42,16 45,17'])line(f,s,H,4);for(const s of['30,19 34,18.4','46,25 48,28','43,33 46,34','40,19 43,23','27.6,23 26.6,26'])line(f,s,H,1);f.dots('#e0563c','43,20,4 44,20,3 43,21,3 44,19,4 45,20,2')};
// a hat, a nose and a beard, all one crooked triangle
P.wizard=f=>{f.lean=[[22,.1],[56,-.05]];const S=SK[4],ro='#5b3f9c',ho='#3d3a92',W='#d5d0dc',go='#d99a34';
 f.cel(f.line('17.4,20 19,64',2.4),'#8a5636',{t:3});f.cel(f.soft('13.4,14 17,11 21.6,13 22,18 18,20.6 14,18.6'),'#8a5636',{t:3});f.cel(f.soft('16,14 19.4,13.6 19.6,17 16.4,17.4'),'#8ff0d4',{t:4.2,cast:0});
 boot(f,31,64,-1,'#8f3d3a',.8);boot(f,42,63.6,1,'#8f3d3a',.8);f.dots('#8f3d3a','23,60,3 24,60,3 49,59,2 50,59,2');
 f.cel(f.soft('30,28 44,28 50,40 54.6,58 49,62.6 36,61.4 24,62.6 20.4,58 26,40'),ro,{t:2.9,sh:.6});line(f,'45,44 48.6,60',ro,1,1.4);line(f,'27,46 24.6,60',ro,1,1.2);f.shade(f.poly('18,59 58,59 58,61 18,61'),.9);for(const p of['24,55','49,52','47,36','28,50'])f.dots(go,p+',4');
 // sleeves meet round the staff
 f.cel(f.poly('29,31 32,37 24,46 15,48 14,42 22,36'),ro,{t:3.4});line(f,'25,38 19,45',ro,1);f.cel(f.soft('15,37 20,36 22,40 19.6,43.6 15.4,42.4'),S,{t:3.2});line(f,'16.4,40 20,40',S,1);
 // beard
 f.cel(f.soft('27,29 36,27 45.6,29 47,37 44.6,45 41,52 37,58 34.6,51 29,45 26,37'),W,{t:3.2,sh:.62});for(const s of['31,38 34.6,49','36.6,40 37,54','42,37 40,48','29.4,33 30.6,41'])line(f,s,W,1.8);line(f,'34,37 36,44',W,5);line(f,'29,36 31.6,45',W,5);
 // cheeks, eyes in the dark of the brim, and the nose
 f.cel(f.soft('30,24 43,24 43.6,29 39,31.6 32,31 29.4,28.6'),S,{t:2});f.dots(INK,'32,26,0 41,26,0 32,25,0 41,25,0');f.dots(W,'31,24,4 32,24,4 33,24,3 40,24,3 41,24,3 42,24,2 30,25,4 43,25,2');
 f.cel(f.soft('26.6,31.6 32,29 37,31 42,29.4 47.4,32 44,34.4 37,33.6 30,34.6'),W,{t:3.8,sh:.6});
 f.cel(f.soft('34.6,24 38,24 41,29.6 39.6,33.6 35.6,34 33,30.6'),'#e8937c',{t:3.3,sh:.68,dark:1});f.dots('#e8937c','35,29,5 35,30,5 36,29,4');
 // the hat has given up standing
 f.cel(f.poly('28,22 30.6,13 34,6.6 40,3.6 47,4.6 52.6,10 53.6,16 50,14 46,10.6 43.4,11.6 45.6,22'),ho,{t:3,sh:.6});line(f,'35,13 40,10',ho,1.4);line(f,'33.6,17 42,15.6',ho,1.4);line(f,'46,7.4 50.4,11.6',ho,4.6);
 f.cel(f.soft('16.6,24.6 25,20.6 36,19.4 48,20.4 57,25.4 56,27.4 46,24.6 36,24 26,25 18,27.4'),ho,{t:3.2,sh:.66});f.cel(f.poly('29,17.6 44.4,17.6 45,20.8 28.4,20.8'),go,{t:3,cast:.6});f.dots(go,'36,18,5 37,18,5 36,19,5 37,19,4')};
// an egg with opinions
P.shop=f=>{f.lean=[[31,.2]];const S=SK[0],sh='#efdcb0',ap='#a83c3a',tr='#4a4258',bt='#6b3c28',H='#40242a';
 boot(f,29,64,-1,bt,.9);boot(f,43,64,1,bt,.9);leg(f,'29,55 29,60',tr,[9,7]);leg(f,'43,55 43,60',tr,[9,7],{t:2.4});
 f.cel(f.soft('36,27 45,28.6 53,35 56.6,44 53.4,53 45,58 36,59.4 27,58 18.6,53 15.4,44 19,35 27,28.6'),sh,{t:3,ball:[36,43,23,18]});
 const eg=f.last;f.cel(f.and(eg,f.poly('10,45.6 24,48.4 36,49.4 48,48.2 62,44.6 60,63 12,63')),ap,{t:3,cast:1,ball:[34,44,23,18]});for(const y of[36,40])f.dots('#8a6a50',`36,${y},2`);
 f.cel(f.poly('44,48 49.6,47 50,56 44.6,57'),'#f0e2c0',{t:3.2});line(f,'47,49.6 47.4,55.6','#f0e2c0',1.6);
 // short arms, folded as far as they go
 arm(f,'20.6,34 14.6,42 22.6,45.4',sh,[8,7,5.6],{t:3.4});line(f,'14.6,38 18.6,39.6',sh,1.6);f.cel(f.soft('22,42 28,40.6 33.4,42.4 33,46 27,48 22.4,47'),S,{t:3.3});line(f,'28.6,44 33,44',S,1);
 arm(f,'51.4,34 57.6,42 50,44.4',sh,[8,7,5.6],{t:2.5});line(f,'54,39.4 58,38',sh,1);f.cel(f.soft('50.6,41 45,39.4 38.6,40.6 38,44 43,46.6 50,46.4'),S,{t:3});line(f,'38.6,42.4 43,42.6',S,1);
 // the head sits on it like a cherry
 f.cel(f.soft('28.6,28 36,29.6 43.6,28 45,32 36,34.6 27.4,32'),sh,{t:3.6});f.cel(f.soft('31,31 36,30.4 41,31 38.6,33.4 36,32.6 33.4,33.6'),'#2f7f7a',{t:3});
 f.cel(f.soft('36,14 40.6,15.4 42.6,20 43.6,26 40,29.6 36,30.4 32,29.6 28.4,26 29.6,20 31.6,15.4'),S,{t:3,ball:[35,21,9,10]});f.cel(f.soft('27,21.6 29.6,21 29.8,25 27.6,25.4'),S,{t:3});f.cel(f.soft('42.6,21 45,21.6 44.6,25.4 42.6,25'),S,{t:2});
 line(f,'31,20.6 34.4,21.6',H,1,1.6);line(f,'37.8,21.6 41,20.4',H,1,1.6);f.dots(INK,'33,23,1 39,23,1');f.dots(S,'32,24,1 33,24,2 39,24,1 40,24,1');
 f.cel(f.soft('34.6,21.6 37.4,21.6 39,25 36,26.8 33,25'),'#e8907a',{t:3.3,dark:1});
 f.cel(f.soft('24,24.6 28,26.4 36,25.6 44,26.4 48,24.4 46,29 40,30.4 36,28.6 32,30.4 26,29.2'),H,{t:3,sh:.62});line(f,'45.4,21 49.4,17.6','#e8b83c',4,1.4);f.dots(INK,'50,17,1');f.dots(H,'30,19,2 41,19,1')};
// a coat rack that won a war
P.soldier=f=>{f.lean=[[33,-.13],[60,.05]];const S=SK[3],co='#4c6690',go='#e0b040',W='#e2dcd8',bt='#33242e',rd='#a83434';
 f.cel(f.line('55,45 56,64',2),'#6a3f2a',{t:3});
 leg(f,'33,54 33,60',bt,[4,3.6]);leg(f,'41,54 41,60',bt,[4,3.6],{t:2.4});boot(f,32.6,64,-1,bt,.9);boot(f,41.6,64,1,bt,.9);
 // the coat hangs from the shoulders as if nobody were in it
 f.cel(f.poly('20,33.6 36,30 52,33 53.6,36 48,41 48.4,57 43,58.4 38,57 33,58.6 25.4,57 25.6,41 19.6,37'),co,{t:3,sh:.62});line(f,'37,34 37,57',co,1);line(f,'29.6,46 28.6,57',co,1.8);line(f,'44,45 45,57',co,1);line(f,'41,48 41,57',co,1);
 for(const y of[37,41,45])f.dots(go,`34,${y},4 39,${y},3`);f.cel(f.line('26,47.6 48,47.4',1.8),'#7a4628',{t:3,cast:1});f.dots(go,'36,47,5 37,47,5 38,47,4 36,48,4 37,48,3');
 // far too many medals
 for(const[x,y,c]of[[41,37,'#d04a3a'],[43,37,'#4a80c8'],[45,37,'#e0b040'],[42,41,'#48a070'],[44,41,'#d04a3a']]){f.dots(c,`${x},${y},4 ${x},${y+1},3`);f.dots(go,`${x},${y+2},5`)}
 // empty sleeve pinned across, other hand on a stick
 f.cel(f.poly('20,36 26.6,37 26,45 30.6,43.6 31,47 22.6,50 19.4,46'),co,{t:3.3});f.dots('#fff6dc','30,45,5 29,45,4');line(f,'21.6,44 25,46',co,1.4);
 arm(f,'51,37 57.6,42 55,46',co,[5.4,4.8,4.4],{t:2.6});f.cel(f.soft('52,43.6 57,43.4 58.4,47 55,49.4 52,47.6'),S,{t:2.9});line(f,'53.4,46.6 57,46.6',S,1);
 // epaulettes
 f.cel(f.soft('18.6,32 23,30.6 28,31.6 28,34.6 19,36'),go,{t:3});for(const x of[19,21,23,25])f.dots(go,`${x},36,4 ${x},37,2`);f.cel(f.soft('45,31.4 50,30.4 54.6,32.6 54,35.6 45.4,34.6'),go,{t:2.4});for(const x of[47,49,51,53])f.dots(go,`${x},36,3 ${x},37,1`);
 f.cel(f.poly('33,26 39,26 40,33 36.6,36 32,33'),S,{t:2.1});f.cel(f.poly('30.6,29.6 34.4,32.6 36.6,36 31,35'),rd,{t:3});f.cel(f.poly('42,29.4 38.6,32.6 36.6,36 42,35'),rd,{t:2.4});
 // face: cheekbones, chin, and a moustache on parade
 f.cel(f.soft('31,13 41,13 42,19 40.6,25 38.4,29.6 33.6,29.6 31.4,25 30,19'),S,{t:3});line(f,'31.6,22 33,25.6',S,1.6);line(f,'40.4,22 39.4,25.6',S,1);
 f.cel(f.soft('34.6,16 37,16 38.6,21 36,22.8 33.4,21.4'),S,{t:3.6,dark:1});line(f,'31.4,17 34,16.4',W,3,1.4);line(f,'38,16.4 41,17',W,3,1.4);line(f,'32,18.6 34,18.6',INK,1);line(f,'38.4,18.6 40,18.6',INK,1);
 f.cel(f.soft('25,19.6 29.6,22.4 36,21.8 42,22.4 47,19.4 45.4,24 40.6,26.2 36,24.8 31.4,26.2 26.6,24.2'),W,{t:3.6,sh:.6});
 f.cel(f.poly('29,13 30,9 26.6,6 36,3 46,6 42.4,9 43,13'),co,{t:3.1});f.cel(f.soft('27.6,14 36,12.4 44.4,14 43,16 36,15 29,16'),bt,{t:3.4,cast:1.4});f.cel(f.line('29.6,11.6 42.6,11.6',1.8),rd,{t:3,cast:0});f.cel(f.soft('34.6,6 37.6,6 38,8.6 36,10 34.2,8.6'),go,{t:3.4})};
// a square with fists
P.miner=f=>{f.lean=[[39,-.13]];const S=SK[4],bl='#3a6f9a',sh='#e8d3a0',bt='#4e3030',H='#d8602a',hm='#efb62e',gl='#a8683a';
 f.cel(f.line('48,42 55,15',2.4),'#a4672e',{t:3});f.cel(f.soft('42,17.6 48,13.4 55,12.6 61.4,16 64.6,22 60,18.8 55,17 49,16.8'),'#94a2ba',{t:3.3});
 boot(f,30,64,-1,bt,1);boot(f,42,64,1,bt,1);leg(f,'31,53 30,60',bl,[9,7]);leg(f,'41,53 42,60',bl,[9,7],{t:2.4});
 f.cel(f.poly('24,37 28,35 44,35 49,37.6 48,55 25,55.6'),sh,{t:3});f.cel(f.poly('26.6,42 46,42 47.6,56 25,56.6'),bl,{t:3.1});line(f,'28.6,36 29.6,43',bl,3.6,2.4);line(f,'44,36 43.4,43',bl,2,2.4);f.dots(hm,'29,43,5 30,43,4 43,43,4 44,43,3');f.cel(f.poly('31.6,45.6 41,45.6 40.4,51.6 32.4,51.6'),bl,{t:3.6});line(f,'32,47.4 40.6,47.4',bl,1.4);line(f,'37,52.6 36.8,56',bl,1);f.cel(f.poly('43,51 47,50.6 47,55 43.4,55'),'#c8503c',{t:3});
 // far fist up on the haft, near fist hanging like an anchor
 arm(f,'48.6,39.6 56,40',sh,[8,6.6],{t:2.6});f.cel(f.line('55,40.6 54.6,33',6.4,5.6),S,{t:2.7});f.cel(f.soft('48,26.6 54,25 58.6,28 58,34.6 52,36 47.6,32.6'),gl,{t:3});line(f,'49,29.4 53,30',gl,1);line(f,'49.4,32 53.4,32.6',gl,1);
 arm(f,'24.6,39.6 18.6,43',sh,[8.4,7.4],{t:3.4});f.cel(f.line('18,44 17,51',7,7.6),S,{t:3.2});line(f,'16,46.6 19,46.4',S,1.6);f.cel(f.soft('11.6,51 17,49.6 22.6,51.4 23,58 19,61.6 13,60.6 10.6,56'),gl,{t:3.3});line(f,'15,57 15,60.4',gl,1);line(f,'18.4,57 18.4,60.6',gl,1);line(f,'12,52.6 22,52.8',gl,1.4);
 // plaits stick out sideways, she does not care
 f.cel(f.line('28,32 21.6,33 18.6,30',3.6,3.6,3),H,{t:3.3});line(f,'24.6,31.4 24.6,34.6',H,1);f.dots('#4aa0a0','20,31,4 20,32,3 21,31,3');f.cel(f.line('44,32 50,34 51.6,38',3.6,3.6,3),H,{t:2.7});line(f,'47.4,31.6 47,35',H,1);f.dots('#4aa0a0','50,36,3 51,36,3 52,36,2');
 f.cel(f.soft('27,26 36,24 45,26 46,33 43,38.4 36,40 29,38.4 26,33'),S,{t:3,ball:[34,31,13,11]});
 f.dots('#8a5040','29,32,3 31,33,3 42,32,2 40,33,3');f.dots(INK,'32,29,1 40,29,1 33,29,1 41,29,1');f.dots(S,'32,30,2 33,30,2 40,30,2 41,30,1');
 f.cel(f.soft('35,28.6 38,28.6 39,32 36.6,33.4 34,32'),'#ec9c84',{t:3.4,dark:1});
 f.cel(f.soft('31,34.4 36,35.4 42,34 41,37 36.6,38 32.4,37'),'#5a1e2c',{t:1.4,cast:0});f.dots('#fff0d8','33,35,4 34,35,4 35,35,5 37,35,4 38,35,4 39,35,3 40,35,3');
 f.cel(f.soft('25,27 26.6,20 32,16 40,16 45.6,20 47,27'),hm,{t:3,ball:[34,22,12,8]});f.cel(f.soft('23,27.6 30,25.4 42,25.4 49,27.8 42,28.6 30,28.6'),hm,{t:3.2});f.cel(f.soft('33,18 39,18 40,22 36,25 32,22'),'#8a94a8',{t:3});f.dots('#fffbe0','35,20,5 36,20,5 37,20,5 35,21,5 36,21,5 37,21,4 36,22,4 36,19,5')};
// a question mark, asking whether anyone is listening
P.music=f=>{const S=SK[4],co='#2f6f78',tr='#4c3a5c',bt='#2c1c2a',sc='#e0483a',H='#5a3a34',wd='#d08a3c';
 leg(f,'34,42 38,52 34,61',tr,[5.4,3.8,3.2]);leg(f,'31.6,42 28.6,52 28,60',tr,[5.6,4,3.4],{t:3.2});line(f,'33.6,59.4 36,59.4','#e8c84c',3,2);line(f,'26.6,59 29.6,59','#e8c84c',4,2);boot(f,26.6,64,-1,bt,.9);boot(f,36.4,63.6,1,bt,.9);
 // tails of the coat, then the long curve of the back
 f.cel(f.poly('28,38 35,40 30,52 26.4,56 23,53'),co,{t:2.6});
 f.cel(f.soft('30,46 24.6,41 22.6,32 25,23.6 31.6,18 39.6,17 41.6,21 37.6,25.6 36.6,32 37.6,40 35.6,46'),co,{t:3.1,sh:.6});line(f,'27,27 26.4,36',co,4.4);line(f,'35,28 33.6,42',co,1);line(f,'25.6,40 30,43',co,1.4);
 // scarf goes over the shoulder and straight down the back, which nothing else here does
 f.cel(f.poly('25,23 29.6,21 28,32 26.6,44 21.6,44 23,32'),sc,{t:3});for(const y of[28,33,38,42])line(f,`${24-(y-28)*.12},${y} ${28.4-(y-28)*.12},${y}`,'#f0dcb0',3.6,1.4);
 // very small guitar, very large hands
 f.cel(f.line('43,39 57,30',2.4),'#6a3a28',{t:3});f.cel(f.line('55.6,31 59,28.4',3.4),'#6a3a28',{t:3.4});f.cel(f.soft('34,41 36,37 40,37.6 42.4,35.6 46,37 46.6,40.6 43.6,42.6 43,46 38.6,48 35,45.6'),wd,{t:3.4,ball:[39,41,9,8]});f.cel(f.soft('40,39.6 42.4,39 43,41.4 41,42.4'),INK,{t:1,cast:0});line(f,'38,43.6 56,31','#fff0d0',4,.6);
 arm(f,'37.6,26.4 46,29 51,33',co,[5,4.4,4],{t:2.7});f.cel(f.soft('50,30.6 53.6,29.6 56.6,32.6 55.4,36.6 53,35.4 51,37.4 49,34.4'),S,{t:3});line(f,'52.6,33 53,35.4',S,1);
 arm(f,'29.6,28 28.6,38 33,42.4',co,[5.6,4.6,4],{t:3.6});line(f,'27.4,37 30.6,36.4',co,1.4);f.cel(f.soft('32,40.6 36,39.6 39,42.6 38,47 36,45 34.4,48 31.6,45.4'),S,{t:3.3});line(f,'35.6,42.6 36,44.6',S,1);
 f.cel(f.soft('31,18.4 38,15.4 44,18 45.6,22.6 42,25 36,24.4 30,24'),sc,{t:3.2});line(f,'35,19.6 43.4,23',sc,1.4);
 // head droops from the end of the neck
 f.cel(f.soft('39.6,9 46,7.6 51,11 51.6,17 49.6,22.6 45.6,24 41.4,20 39,14.6'),S,{t:3});f.cel(f.soft('40.6,13 42.6,12.6 43.4,15.8 41.6,16.8'),S,{t:2.4});
 f.cel(f.soft('48.4,13.4 51.4,14 58.6,12.6 59.6,15 54,18.6 48.4,19'),S,{t:3.7,dark:1,sh:.75});line(f,'45.4,14 48,15',INK,1);f.dots(S,'45,13,1 46,13,1 47,14,1');f.dots(INK,'52,13,1');line(f,'44.6,11 48.4,12.4',H,1,1.3);
 line(f,'46,20.6 48,21.8 51,20.6',S,.4);
 f.cel(f.soft('37,12.6 37.6,7 43,3.6 50,4.6 53.6,9 50,10.4 45,9.6 41.6,12.6 39.6,15.4'),'#8a3e5c',{t:3});f.dots('#8a3e5c','43,3,3 43,2,4 44,2,3')};
// a dome with spectacles
P.gran=f=>{const S=SK[4],sw='#b04a78',sk='#4a5a86',W='#e6e0e6',bg='#3f8a72',go='#e0b040';
 f.cel(f.line('19,46 18,64',1.8),'#8a5636',{t:3});f.cel(f.line('19,46 22.6,44.6',2),'#8a5636',{t:3.4});
 boot(f,32,64,-1,'#a8683a',.7);boot(f,43,64,1,'#a8683a',.7);
 f.cel(f.poly('30,48 48,48 51,61.6 28,62'),sk,{t:3});line(f,'35,53 34,61',sk,1.6);line(f,'41,53 41.6,61',sk,1);line(f,'46,53 47.6,61',sk,1);
 f.cel(f.poly('46,51 57,50 59.6,61.4 45,62.4'),bg,{t:3});f.cel(f.poly('45.6,51 57.4,50 58,54.6 45.6,55.6'),bg,{t:3.6});f.dots(go,'51,54,5 52,54,5 51,55,4 52,55,3');
 // the shawl is most of her
 f.cel(f.soft('27,40 32,34 39,31.6 46,33 51.6,38.4 54,46 53,53.6 48,51.6 43,54.6 38,51.6 33,54.6 28.4,51 25.6,46'),sw,{t:3,ball:[37,45,18,16]});
 for(const s of['34,38 33,50','40,35 41,52','47,37 49.6,50'])line(f,s,sw,1.2);for(const s of['31,43 37,40 44,40.6 51,44'])line(f,s,'#f0cc98',4);for(const x of[29,33,38,43,48,52])f.dots('#f0cc98',`${x},${x%2?55:54},4 ${x},${x%2?56:55},3`);
 line(f,'50,49 53,46 56,49.6',INK,1.4,1.4);f.cel(f.soft('49,45 53,44.4 54.6,47.6 52,49.6 49,48.6'),S,{t:2.8});
 arm(f,'29,45 23.6,47.6',sw,[6,5],{t:3.4});f.cel(f.soft('18,44 22.6,43.4 24.6,47 22,50 18.4,49'),S,{t:3.3});line(f,'19.4,47 22.6,47.4',S,1);
 // head hangs out in front, chin first
 f.cel(f.soft('33,28 38,25.6 42,28.6 41.6,33 37.4,34.4 33.6,32.6'),W,{t:3,ball:[37,29,5,5]});
 f.cel(f.soft('20.6,31 27,28 34,29.6 35.6,36 33,42 26.6,44.6 22,43 20,37'),S,{t:3});
 f.cel(f.soft('20,33 21.6,27.6 28,24.6 35,26.4 38,32 37.4,38 35,37 33,32 28,29.6 23.6,31'),W,{t:3.2});line(f,'25,28.4 31,27',W,5);line(f,'33,29 36,34',W,1.4);line(f,'28,26 34,28.6',W,1.8);
 // spectacles: two moons
 f.cel(f.soft('20,33 24,32.4 25.4,35.6 23,38.4 19.6,37.4'),'#bfe8ee',{t:3.6,cast:0});f.cel(f.soft('27,33 32.4,32.4 33.6,36 31,39 27,38'),'#bfe8ee',{t:3.6,cast:0});for(const s of['19,34 21,32 24.6,32.6 25,36 23,38.6 20,38 19,34','27,34 29,32 32.6,32.6 33.8,36 31.4,39 28,38.4 26.6,36 27,34','25,34.6 27,34.6','33.6,34.6 36,34'])line(f,s,'#6a3a3a',1.6,.9);f.dots(INK,'22,35,1 22,36,1 30,36,1 30,35,1');f.dots('#ffffff','28,34,5 21,34,5');
 f.cel(f.soft('23.4,36 26,36 27,40 24,41.6 21.6,40'),'#ea9a88',{t:3.4,dark:1});line(f,'24,43 29.6,42.4',S,.4);f.dots(S,'30,41,1')};
// somebody else's coat, with a child in it
P.child=f=>{f.lean=[[43,.13]];const S=SK[0],co='#e0a428',bt='#8a3434',ha='#3f7fa0',H='#8a4a28';
 leg(f,'32.6,56 32.6,61','#5a4a6a',[4,3.6]);leg(f,'40,56 40.4,61','#5a4a6a',[4,3.6],{t:2.4});boot(f,32,64,-1,bt,.95);boot(f,41.4,64,1,bt,.95);
 f.cel(f.poly('31,43 41,43 45,48 47.4,58.4 41,59.4 37.6,58 33,59.6 25.6,58.4 27.6,49'),co,{t:3,sh:.6});line(f,'37,47 37.4,58',co,1);f.dots('#6a3a28','35,49,2 35,53,2 39,49,1 39,53,1');f.cel(f.poly('28.6,53 33,53 33,57 28,57'),co,{t:3.5});line(f,'28.6,54 33,54',co,1);f.cel(f.poly('41,53 45,52.6 45.4,56 41.4,56.6'),'#c8503c',{t:2.8});
 f.cel(f.line('29.6,46 24,51 24,58',5.4,5.4,5.6),co,{t:3.4});line(f,'22,52 26,52.6',co,1.4);line(f,'21.4,58 26.4,58.2',co,1.6);
 // the frog was here first
 f.cel(f.line('43,46.6 49,49.6 51,46',5.2,5,4.6),co,{t:2.6});f.cel(f.soft('48,43 53,42 54,45.4 51,47 48,46'),S,{t:3});f.cel(f.soft('47.6,38.6 52,37 56.4,39 56.6,42.6 52,44 47.6,42.6'),'#5fae3a',{t:3.2});f.dots('#5fae3a','48,37,4 49,37,4 48,36,5 54,37,3 55,37,3 54,36,4');f.dots(INK,'49,37,1 55,37,1');line(f,'49,41 55,41','#5fae3a',1);f.dots('#5fae3a','47,44,3 47,45,2 56,44,2 56,45,1');
 f.cel(f.soft('30,41.6 36,43 42.6,41.6 44,45 36,47.4 29,45'),'#c8503c',{t:3.2});line(f,'31,44.6 36,46 42,44.4','#c8503c',1.4);
 f.cel(f.soft('29,31 36,29.6 43,31 44,37 41.6,42 36,44 30.6,42 28,37'),S,{t:3});f.cel(f.soft('26.6,35 28.6,34 29.4,37.6 27.4,38.6'),S,{t:3});
 line(f,'31,35 34,36',H,1,1.2);line(f,'38.6,35.8 41.4,34.6',H,1,1.2);f.dots(INK,'33,37,0 33,38,0 40,37,0 40,38,0');f.dots(S,'35,38,4 36,38,4 37,38,3 35,39,3 36,39,2 37,39,1');f.dots('#c86a50','31,39,3 34,40,3 40,39,2 41,39,2');line(f,'33.6,41.4 39,41',S,.4);f.dots('#fff4e0','35,42,5');
 f.cel(f.soft('30,33 28.6,37 27,34'),H,{t:3});f.cel(f.soft('27.6,34 27,28 31,24 38,23 44,26 45.4,32.6 41,33 35,32.6 30.6,34.6'),ha,{t:3,ball:[34,30,11,9]});f.cel(f.soft('27,34.6 27,31.6 35,30 45,30.8 45.6,33.6 36,33.2'),ha,{t:3.7});for(const x of[29,32,35,38,41,44])f.dots(ha,`${x},${x<33?33:32},2 ${x},${x<33?32:31},2`);f.cel(f.soft('42,20.6 46,20 48,23 45.6,26 42,25'),'#f0dcb0',{t:3.2})};
// a mountain, wearing a small hat about it
P.hunter=f=>{f.S=.81;f.lean=[[26,.16]];const S=SK[2],co='#6a4a34',fu='#c09468',gr='#4a7a3c',bt='#38242c',B='#7a2f1e',lea='#8a5230';
 // one eagle bow, the size of a coat hanger in his fist
 boot(f,31,64,-1,bt,1);boot(f,43,64,1,bt,1);leg(f,'32,52 31,60','#54506a',[9,6.6]);leg(f,'42,52 43,60','#54506a',[9,6.6],{t:2.4});
 f.dots('#f4e8d0','53,14,5 54,14,4 53,15,4 54,15,3 57,16,5 58,16,3 57,17,4 58,17,3 50,16,4 50,17,3');line(f,'53.4,16 50,28','#b88848',3);line(f,'57.4,18 53,28','#b88848',2);f.cel(f.poly('47,19 55,21.6 52,32 45,30'),lea,{t:2.6});
 f.cel(f.soft('12.6,34 17,27 26,24 36,23.4 47,24 56,27 60.6,34 57,42 50,47.4 47,55 36,56.4 26,55 23,47.4 16,42'),gr,{t:3,ball:[33,36,26,22]});
 line(f,'24,47 26,54',gr,1.4);line(f,'31,46 31.6,55',gr,1.6);line(f,'42,46 42,55',gr,1);f.cel(f.line('23.6,48 49.4,47.6',3.6),lea,{t:3});f.cel(f.poly('33,45.6 39.6,45.6 39.6,50.4 33,50.4'),'#e0b040',{t:3.4});f.dots(INK,'35,48,1 36,48,1 37,48,1');
 // arms like hams
 f.cel(f.line('55,34 60.6,43 55.6,50',11,10,7),gr,{t:2.5});line(f,'56,42 64,41',gr,1);f.cel(f.soft('50,48 56,46.6 60.6,50 59.4,56 53,57.4 49.4,53.6'),S,{t:2.9});line(f,'52.6,53 52.8,56.6',S,1);line(f,'55.6,53 55.8,57',S,1);
 f.cel(f.line('17,34 11.6,43 14.6,48',11,10,7),gr,{t:3.4});line(f,'8,41 16,42.6',gr,1.6);
 f.cel(f.line('9.6,29 5,37 4.4,47 7,57 12.6,64',1.4,2.4,2.4,2.4,1.4),'#b4642e',{t:3.3});line(f,'10.5,30 12.5,63','#f0e4c8',3);f.cel(f.soft('3.6,46 9,44.4 15,46 18,50.4 15,55.6 8,56 4,52'),S,{t:3.3});line(f,'5,49 10,49',S,1);line(f,'5.4,52 10.4,52.4',S,1);
 // collar of something that lost
 f.cel(f.soft('19,29 23,22.6 31,20 42,20 50,22.6 54,29 50,33.6 46.6,31.6 43,36 39.6,33.6 36,37.6 32.6,33.6 29,36 26,31.6 22,33.6'),fu,{t:3,sh:.62});for(const s of['24,27 26,31','30,29 31,34','42,30 42,34','47,26 48.6,31'])line(f,s,fu,1.4);for(const s of['22,28 24,24','28,27 29,31'])line(f,s,fu,5);
 // face: brow, nose, beard, nothing else needed
 f.cel(f.soft('30,14 36,12 42.6,14 44,20 42,27 30.6,27 28.6,20'),S,{t:3});f.cel(f.soft('27.6,20 31,22.6 36,21.6 41.6,22.6 45,20 47,27 43,33.6 39.6,34 37,38 33.6,34.6 29,33.6 25.6,27'),B,{t:3,sh:.62});for(const s of['30,27 32,32','36,29 36.6,35','42,27 41,31'])line(f,s,B,1.2);line(f,'28,25 30,30',B,5);line(f,'33,27 34,31',B,5);
 line(f,'30.6,17 42,17',B,1.4,1.8);line(f,'32,19 34,19',INK,1);line(f,'39,19 41,19',INK,1);f.cel(f.soft('35,17.6 38,17.6 40,22.4 36.6,24.4 33,22.6'),S,{t:3.6,dark:1});line(f,'33.6,26 39.6,25.6','#4a1c20',1);
 f.cel(f.soft('29.6,13.6 31,8 36,6 41,7.4 43.6,13'),'#3f6a5c',{t:3});f.cel(f.soft('26.6,14.6 32,12 42,12 47,13.6 42,15.4 32,15.6'),'#3f6a5c',{t:3.3});line(f,'30.6,11.6 42.6,11.4','#e0b040',3,1.2);f.cel(f.line('41,11 47,3.6',2.6,1.4),'#d8503a',{t:3.4})};

// ---------- the same people from other sides
P.manWalk=f=>{const S=SK[0],red='#cf4630',jean='#3f5a94',bt='#7a4a2c',H='#6a3c26';
 arm(f,'39,37 46,42 51,41.6',red,[5.4,5,4.4],{t:2});f.cel(f.soft('50,38.6 55,38.4 57,42 54,45 50,44'),S,{t:2.8});line(f,'53,42 56,42',S,1);
 leg(f,'34.6,48 32,55 25,59',jean,[6,4.8,4],{t:2.2});f.cel(f.soft('21.6,55 25,55.4 28,60 27.4,66 24.4,65 21.6,60'),bt,{t:2.2});
 leg(f,'37,48 43,54 45.6,60',jean,[6.4,5,4.4],{t:3.1});f.cel(f.soft('43,58 48,57 51,59.6 55.6,58 56,60.6 52,64.4 44,64'),bt,{t:3});f.shade(f.line('44,64 52,64 56,60.6',1.4),-1.6);
 f.cel(f.poly('34,28 38.6,28 38.6,36 32.6,36'),S,{t:2.4});
 f.cel(f.soft('28,36 33,32.4 39.6,33.4 44,38 42,44 39.6,49.6 32,50 29,43'),red,{t:3,sh:.62});line(f,'33,46 30.6,41',red,1.6);f.cel(f.line('31.6,49.6 39.8,49.4',2),'#5a3426',{t:2.6});
 arm(f,'33,36.6 25.4,41.6 23,47',red,[6.4,5.4,4.6],{t:3.4});line(f,'25,39.6 28.4,43',red,1.4);f.cel(f.soft('19.6,46.6 24.6,46 27,50 24.6,54 20.4,53'),S,{t:3.3});line(f,'20.4,51 24,51.4',S,1);
 f.cel(f.soft('31,18 38,14.6 43,18 43.6,25 42.6,31.6 38,32.4 33,28.4'),S,{t:3});f.cel(f.soft('32.6,21.6 35.4,21 36.4,24.4 34,25.6'),S,{t:2.6});
 f.cel(f.soft('41,19.6 43.4,19.4 51,24.6 49.4,27 42.6,26'),S,{t:3.6,sh:.75,dark:1});line(f,'39,22.4 41.6,22.4',INK,1);f.dots(S,'39,23,1 40,23,1');line(f,'38,19.8 42,19.4',H,1.6);line(f,'39,29.4 43,28.6',S,.6);
 f.cel(f.soft('28.6,21 27.6,14 32,9.4 39,8.6 46,11 48,15.6 43,16.4 40,18.4 37,18 35,22 32,25.6 29.6,25'),H,{t:3,sh:.7});line(f,'33,12.4 40,14.4',H,1);line(f,'39,10.4 45,13.4',H,4.6);line(f,'31,17 33,21',H,1.4)};
P.hunterBack=f=>{f.S=.81;const S=SK[2],fu='#c09468',gr='#4a7a3c',bt='#38242c',B='#7a2f1e',lea='#8a5230';
 boot(f,31,64,-1,bt,1);boot(f,43,64,1,bt,1);leg(f,'32,52 31,60','#54506a',[9,6.6]);leg(f,'42,52 43,60','#54506a',[9,6.6],{t:2.4});
 f.cel(f.soft('12.6,34 17,27 26,24 36,23.4 47,24 56,27 60.6,34 57,42 50,47.4 47,55 36,56.4 26,55 23,47.4 16,42'),gr,{t:3,ball:[33,36,26,22]});line(f,'24,47 26,54',gr,1.4);line(f,'36,49 36,56',gr,1);line(f,'44,48 44,55',gr,1);f.cel(f.line('23.6,48 49.4,47.6',3.6),lea,{t:3});
 f.cel(f.line('17,34 11.6,43 15,48',11,10,7),gr,{t:3.4});line(f,'8,41 16,42.6',gr,1.6);f.cel(f.soft('10,47 16,46 20,50 18.6,56 13,57 9.6,53'),S,{t:3.2});line(f,'13,53 13,56',S,1);line(f,'16,53 16,56',S,1);
 f.cel(f.line('55,34 61,43 63,48',11,10,7),gr,{t:2.5});line(f,'56,42 65,40.6',gr,1);
 f.cel(f.line('63,29 67.6,37 68.2,47 65.6,57 60,64',1.4,2.4,2.4,2.4,1.4),'#b4642e',{t:3});line(f,'62.4,30.5 60.6,63','#f0e4c8',3);f.cel(f.soft('59,46 64,44.4 69.6,46 72,50.4 69.6,55.6 63,56 59.4,52'),S,{t:2.9});line(f,'61,49.4 66,49.4',S,1);
 f.cel(f.soft('27.6,17 36,12 45,17 46,24 41,28 32,28 27,24'),B,{t:3,sh:.62});line(f,'32,18 31.6,25',B,1.4);line(f,'39,18 40,25',B,1);
 f.cel(f.soft('19,29 23,22.6 30,23.6 36,25 42,23.6 50,22.6 54,29 50,33.6 46.6,32 43,36 39.6,34 36,37.6 32.6,34 29,36 26,32 22,33.6'),fu,{t:3,sh:.62});for(const s of['24,27 26,31','30,29 31,34','42,30 42,34','47,26 48.6,31'])line(f,s,fu,1.4);line(f,'22,28 24,24.6',fu,5);
 f.cel(f.soft('29.6,13.6 31,8 36,6 41,7.4 43.6,13'),'#3f6a5c',{t:3});f.cel(f.soft('25.6,15 32,12 42,12 47.6,14.4 43,18 36,19 30,18.4'),'#3f6a5c',{t:3.3});line(f,'30.4,12.6 43,12.4','#e0b040',3,1.4);f.cel(f.line('41,12 46.4,3.6',2.6,1.4),'#d8503a',{t:3.4});
 // quiver across the back
 for(const[x,y]of[[45,16],[49,17],[52,20]]){line(f,[[x+.5,y],[42,34]],'#c89a5a',3);f.dots('#f4e8d0',`${x},${y},5 ${x+1},${y},3 ${x},${y+1},5 ${x+1},${y+1},3 ${x},${y-1},4`)}
 line(f,'22,46 46,27',lea,1.6,2);f.cel(f.poly('41,25.6 50,30 40,49 32,44.6'),lea,{t:3.2});line(f,'40.4,28.6 48,32.4','#e0b040',3,1.6);line(f,'34,42 41,46',lea,1.4,1.4)};
const ORDER=['man','woman','wizard','shop','soldier','miner','music','gran','child','hunter'];
return{ORDER,EXTRA:Object.keys(P).filter(k=>!ORDER.includes(k)),draw(n){const f=new Fig(76,68);f.cx=36;f.S=.86;P[n](f);return f.done()}}})();
