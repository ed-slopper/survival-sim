'use strict';
// STYLE G, "Wrapped and weathered". People of a dug-up world: ponchos, scarves over the mouth, goggles, bedrolls, road-sign armour.
// Every figure is stacked from cloth shapes. A pixel stores (ramp, level), so a scarf can darken the coat under it and wool can carry a knit.
const STYLE_G=(()=>{
const W=64,H=76,FY=70,SC=.86,ti=x=>Math.floor((x+.5-32)*SC+32),tj=y=>Math.floor((y+.5-FY)*SC+FY),ix=x=>(x+.5-32)/SC+31.5,iy=y=>(y+.5-FY)/SC+FY-.5; // canvas, and the line the feet stand on
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),st=a=>'#'+a.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join(''),mx=(a,b,t)=>{a=hx(a);b=hx(b);return st(a.map((v,i)=>v+(b[i]-v)*t))};
const cl=(v,a,b)=>v<a?a:v>b?b:v,rnd=(x,y)=>{let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
// five steps: shadows fall to purple-brown, lights rise to warm straw
const R=h=>[mx(h,'#24102e',.72),mx(h,'#421645',.4),h,st(hx(h).map((v,i)=>v*1.13+[24,18,4][i])),mx(h,'#fff0c0',.55)];
const C={straw:R('#c9973f'),mustard:R('#c98a2b'),rust:R('#c4522a'),brick:R('#b23530'),wine:R('#8a2b4c'),plum:R('#6d3f8a'),navy:R('#34509a'),teal:R('#23898a'),sage:R('#6d9a45'),moss:R('#4f7a2c'),olive:R('#75703a'),oat:R('#cfb184'),wool:R('#e2d2b0'),fur:R('#a37a50'),bark:R('#7a4c30'),boot:R('#5e3a2c'),tan:R('#a96f3f'),grey:R('#8b8494'),iron:R('#7b7f90'),brass:R('#d99b32'),sign:R('#f0b92e'),stop:R('#d3402f'),white:R('#efe6d6'),sky:R('#6ea5b8'),pink:R('#cf7780'),leaf:R('#6fae3a'),glow:['#e08a2a','#f7b23c','#ffd862','#fff0a6','#fffde6'],dark:['#1a0e22','#23142b','#301d38','#432a48','#5d3d5c']};
const SK={pale:R('#eab389'),tan:R('#cf8e5d'),brown:R('#9c6040'),deep:R('#734330'),rose:R('#e8a583')};
// ---- shapes: a test for a pixel and a box
const poly=p=>{const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);return{x0:Math.floor(Math.min(...xs)),x1:Math.ceil(Math.max(...xs)),y0:Math.floor(Math.min(...ys)),y1:Math.ceil(Math.max(...ys)),in(x,y){x+=.5;y+=.5;let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[d,e]=p[j];if(b>y!==e>y&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c}}};
const soft=(p,k=4)=>{const o=[],n=p.length;for(let i=0;i<n;i++){const a=p[(i+n-1)%n],b=p[i],c=p[(i+1)%n],d=p[(i+2)%n];for(let s=0;s<k;s++){const t=s/k,f=q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t*t*t);o.push([f(0),f(1)])}}return poly(o)};
const limb=(p,w0,w1=w0)=>{const n=p.length-1,xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),m=Math.max(w0,w1)+1;return{x0:Math.floor(Math.min(...xs)-m),x1:Math.ceil(Math.max(...xs)+m),y0:Math.floor(Math.min(...ys)-m),y1:Math.ceil(Math.max(...ys)+m),in(x,y){x+=.5;y+=.5;for(let i=0;i<n;i++){const[a,b]=p[i],[c,d]=p[i+1],vx=c-a,vy=d-b,t=cl(((x-a)*vx+(y-b)*vy)/(vx*vx+vy*vy||1),0,1),w=w0+(w1-w0)*(i+t)/n;if((x-a-vx*t)**2+(y-b-vy*t)**2<=w*w)return true}return false}}};
const oval=(cx,cy,rx,ry,a=0)=>{const m=Math.max(rx,ry)+1,c=Math.cos(a),s=Math.sin(a);return{x0:Math.floor(cx-m),x1:Math.ceil(cx+m),y0:Math.floor(cy-m),y1:Math.ceil(cy+m),in(x,y){x+=.5-cx;y+=.5-cy;const u=(x*c+y*s)/rx,v=(y*c-x*s)/ry;return u*u+v*v<=1}}};
const box=(x,y,w,h)=>({x0:x,x1:x+w,y0:y,y1:y+h,in:(a,b)=>a>=x&&a<x+w&&b>=y&&b<y+h});
const minus=(a,b)=>({...a,in:(x,y)=>a.in(x,y)&&!b.in(x,y)}),both=(a,b)=>({...a,in:(x,y)=>a.in(x,y)&&b.in(x,y)});
// ---- the page
class Pix{
 constructor(w=W,h=H){this.w=w;this.h=h;this.r=new Array(w*h).fill(null);this.l=new Int8Array(w*h)}
 at(x,y){return x<0||y<0||x>=this.w||y>=this.h?-1:y*this.w+x}
 raw(x,y,r,l){const i=this.at(x,y);if(i>=0){this.r[i]=r;this.l[i]=l}return this}
 get(x,y){return this.r[this.at(ti(x),tj(y))]}
 px(x,y,r,l=2){x=ti(x|0);y=tj(y|0);const i=this.at(x|0,y|0);if(i>=0){this.r[i]=r;this.l[i]=l}return this}
 add(x,y,d){x=ti(x|0);y=tj(y|0);const i=this.at(x|0,y|0);if(i>=0&&this.r[i])this.l[i]=cl(this.l[i]+d,0,4);return this}
 // one piece of cloth, skin or metal. t tone, sh shadow width, hi rim light, tex (x,y,level)=>level, cast: how hard it darkens what lies behind
 part(s0,r,o={}){const s={x0:ti(s0.x0)-1,x1:ti(s0.x1)+1,y0:tj(s0.y0)-1,y1:tj(s0.y1)+1,in:(x,y)=>s0.in(ix(x),iy(y))};const sh=o.sh===undefined?2:o.sh,t=o.t||0,m=[];for(let y=s.y0;y<=s.y1;y++)for(let x=s.x0;x<=s.x1;x++)if(this.at(x,y)>=0&&s.in(x,y))m.push([x,y]);
  if(o.cast!==0)for(const[x,y]of m)for(const[a,b]of[[1,0],[0,1],[1,1]])if(!s.in(x+a,y+b)){const i=this.at(x+a,y+b);if(i>=0&&this.r[i]&&!this.mark?.has(i)){this.l[i]=Math.max(0,this.l[i]-(o.cast||1));(this.mark=this.mark||new Set).add(i)}}this.mark=null;
  const row={};for(const[x,y]of m){const q=row[y]||(row[y]=[x,x]);q[1]=x}const big=o.form!==0&&s.x1-s.x0>=10;
  for(const[x,y]of m){let l=2+t;let d=0;for(let k=1;k<=sh;k++)if(!s.in(x+k,y+(k>>1))||!s.in(x+(k>>1),y+k)){d=sh-k+1;break}
   if(d)l-=d>=sh&&sh>1?1:1;else if(o.hi!==0&&(!s.in(x-1,y)||!s.in(x,y-1)))l+=1;if(d===sh&&sh>2&&!s.in(x+1,y))l-=1;
   if(big){const[a,b]=row[y],u=(x-a)/(b-a+1),wv=Math.sin(y*.45)*.05;if(b-a>6){if(u<.3+wv)l+=1;else if(u>.74+wv&&d<2)l-=1}}
   if(o.tex)l=o.tex(Math.round(ix(x)),Math.round(iy(y)),l,s);let q=r;if(Array.isArray(l)&&l.length===2){q=l[0];l=l[1]}this.raw(x,y,q,cl(Math.round(l),0,4))}return this}
 line(x0,y0,x1,y1,r,l=2){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))|0;for(let i=0;i<=n;i++)this.px(Math.round(x0+(x1-x0)*i/(n||1)),Math.round(y0+(y1-y0)*i/(n||1)),r,l);return this}
 fold(x0,y0,x1,y1,d=-1,lit=1){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))|0;for(let i=0;i<=n;i++){const x=Math.round(x0+(x1-x0)*i/(n||1)),y=Math.round(y0+(y1-y0)*i/(n||1));this.add(x,y,d);if(lit&&d<0&&i>0&&i<n)this.add(x-1,y,1)}return this}
 art(x,y,rows,key){rows.forEach((q,j)=>[...q].forEach((c,i)=>{const k=key[c];if(k)this.px(x+i,y+j,k[0],k[1])}));return this}
 // longer legs without redrawing: everything above y rises by n, and row y repeats
 tall(y,n){y=tj(y);n=Math.round(n*SC);for(let k=0;k<n;k++)for(let j=0;j<y;j++)for(let x=0;x<this.w;x++){const a=j*this.w+x,b=a+this.w;this.r[a]=this.r[b];this.l[a]=this.l[b]}return this}
 // outline only outside, its colour borrowed from the cloth: warm and light where the sun hits, near black underneath
 done(){const out=[];for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++){const i=y*this.w+x;if(this.r[i]){out.push(this.r[i][this.l[i]]);continue}const g=(a,b)=>{const j=this.at(x+a,y+b);return j>=0&&this.r[j]?this.r[j]:null},L=g(-1,0),T=g(0,-1),Rt=g(1,0),B=g(0,1),n=L||T||Rt||B;out.push(!n?null:n===C.glow?'#8a4420':L||T?mx(n[0],'#1c0d26',.55):mx(n[0],n[1],.35))}return{w:this.w,h:this.h,c:out}}
}
// ---- textures
const knit=(x,y,l)=>l+(y%3===0&&(x+(y%2))%2?-1:0),weave=(x,y,l)=>l+(rnd(x>>1,y*3)>.965?-1:0),shag=(x,y,l)=>l+((x*2+y*3+(rnd(x>>1,y)*3|0))%5<2?-1:rnd(x,y)>.8?1:0),rib=(x,y,l)=>l+(x%3===0?-1:0);
const bands=(f,list)=>(x,y,l)=>{const d=f(x,y);for(const[a,b,r,t=0]of list)if(d>=a&&d<b)return[r,l+t];return weave(x,y,l)};
const zig=(f,a,r,base=weave)=>(x,y,l)=>{const d=Math.round(f(x,y)),z=(x&3)===0?0:(x&3)===2?2:1;return d===a+z?[r,l+1]:base(x,y,l)};
// ---- parts everyone shares
const leg=(p,a,b,c,r,w=2.7,o={})=>p.part(limb([a,b,c],w,w*.86),r,{sh:2,tex:weave,...o});
// a boot seen from the front quarter: way -1 toe to the left, 1 to the right
const boot=(p,x,y,way,r=C.boot,o={})=>{const w=way||-1,s=o.s||1,hgt=o.h||6;p.part(poly([[x-2.6*s,y-hgt],[x+2.6*s,y-hgt],[x+2.7*s,y-2],[x+2.7*s,y],[x-2.7*s,y],[x-2.7*s,y-2]].map(q=>[w<0?q[0]:2*x-q[0],q[1]])),r,{sh:2});p.part(soft([[x-w*1.5,y-3.2],[x+w*3,y-3],[x+w*4.6*s,y-1],[x+w*4.6*s,y],[x-w*2.4,y]]),r,{sh:1,cast:0});for(let a=-2;a<=2;a++)p.px(x+a,y-hgt,o.cuff||C.oat,a<1?3:2);for(let a=-5;a<=5;a++)if(p.get(x+a,y-1)===r)p.px(x+a,y-1,r,0)};
const glove=(p,x,y,r=C.tan,way=1)=>{p.part(oval(x,y,2.2,2.3),r,{sh:1});p.px(x-way*2,y-1,r,3)};
const stripe=(p,a,b,r,w,o={})=>p.part(limb([a,b],w),r,{sh:1,...o});
const fray=(p,pts,r,seed=1)=>{for(let i=0;i<pts.length-1;i++){const[a,b]=pts[i],[c,d]=pts[i+1],n=Math.abs(c-a);for(let k=0;k<n;k++){const x=Math.round(a+(c-a)*k/n),y=Math.round(b+(d-b)*k/n);if((x+seed)%2===0){const q=rnd(x,seed)>.55?2:1;for(let j=0;j<q;j++)if(!p.r[p.at(x,y+j)]||1)p.px(x,y+j,r,j?1:2)}}}};
const roll=(p,a,b,r,w,strap=C.boot)=>{p.part(limb([a,b],w),r,{sh:3,tex:(x,y,l)=>l+(((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/40%4<1?-.6:0)});p.part(oval(b[0],b[1],w*.72,w*.92),r,{sh:0,hi:0,t:-1,cast:0});p.px(b[0]|0,b[1]|0,r,3);p.px((b[0]|0)+1,(b[1]|0)-1,r,0);p.px((b[0]|0)-1,(b[1]|0)+1,r,0);for(const t of[.22,.68]){const x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;p.line(x,y-w,x+.6,y+w-1,strap,2);}};
const lantern=(p,x,y)=>{p.line(x,y-4,x,y-3,C.iron,1);p.px(x-1,y-2,C.brass,3).px(x,y-2,C.brass,2).px(x+1,y-2,C.brass,1);for(let j=-1;j<3;j++)for(let i=-2;i<=2;i++)p.px(x+i,y+j,Math.abs(i)===2?C.brass:C.glow,Math.abs(i)===2?(i<0?3:1):j===0||j===1?(i===0?4:3):2);p.line(x-2,y+3,x+2,y+3,C.brass,1)};
const mug=(p,x,y,r=C.sky)=>{p.part(box(x-2,y-2,5,5),r,{sh:1});p.line(x-2,y-2,x+2,y-2,r,4);p.px(x-1,y-2,C.bark,1).px(x,y-2,C.bark,1).px(x+1,y-2,C.bark,1);p.px(x-3,y-1,r,3).px(x-3,y,r,2)};
const steam=(p,x,y)=>{for(const[a,b,l]of[[0,0,3],[0,-1,3],[1,-2,2],[1,-3,3],[0,-4,2],[0,-5,3],[1,-7,2]])p.px(x+a,y+b,C.white,l)};
const pouch=(p,x,y,r=C.tan,w=4,h=4)=>{p.part(box(x,y,w,h),r,{sh:1});for(let a=0;a<w;a++)p.px(x+a,y+1,r,1);p.px(x+(w>>1),y+1,C.brass,4)};
const sprout=(p,x,y,s=1)=>{p.line(x,y,x,y-3*s,C.moss,2);p.px(x-1,y-3*s,C.leaf,3).px(x-2,y-4*s,C.leaf,4).px(x-1,y-4*s,C.leaf,3).px(x+1,y-4*s,C.leaf,2).px(x+2,y-5*s,C.leaf,3).px(x+1,y-5*s,C.leaf,3)};
const goggles=(p,x,y,w=3,r=C.brass,g=C.sky)=>{for(const s of[-1,1]){const X=x+(s<0?-w:1);p.part(box(X,y,w,3),r,{sh:0,hi:0,t:s<0?1:0,cast:0});for(let a=1;a<w;a++)p.px(X+a-1+(s<0?0:0),y+1,g,a===1?4:2)}p.px(x,y+1,r,1)};
// a face mostly in the shade of a hat: skin two steps down, a lit nose or cheek, and a glint where the eyes are
const face=(p,x,y,sk,o={})=>{const rx=o.rx||4.3,ry=o.ry||4.8;p.part(oval(x,y,rx,ry),sk,{sh:2,hi:0,t:o.t===undefined?-1:o.t});if(o.eyes!==0)for(const s of[-1,1]){const e=Math.round(x+s*2+(o.look||0)-.5);p.px(e,y,C.dark,0);if(o.glint!==0)p.px(e,y-(o.gy||0),o.g||C.wool,4)}if(o.nose!==0){const n=Math.round(x+(o.look||0)-.5);p.px(n,y+1,sk,o.t===undefined?2:3);p.px(n,y+2,sk,1)}};

// =================== the ten ===================
const who={
 gardener(p){ // weight on his right leg, trowel hanging, a seedling in a jar on his hip
  roll(p,[22,36],[43,32],C.navy,3.9);
  leg(p,[35,52],[39,59],[40,66],C.olive);boot(p,40,FY-1,1,C.teal);leg(p,[29,52],[27,60],[27,66],C.olive,2.9);boot(p,27,FY,-1,C.teal);
  p.part(limb([[39,44],[45,49],[45,53]],2.2),C.oat,{});glove(p,45,54);p.line(45,56,46,58,C.bark,2);p.part(poly([[44.2,58],[48.5,57.5],[48.4,62],[47,65],[45,62]]),C.iron,{sh:1,t:1});
  const hem=x=>54-(x-18)*.26+Math.sin(x*.7)*1.1;
  p.part(soft([[27,33],[36,32],[41,37],[46,47],[44,49],[38,51],[31,53],[24,55],[18,55],[17,52],[21,41]]),C.rust,{sh:4,tex:bands((x,y)=>hem(x)-y,[[2.4,4.4,C.wool],[5.6,6.6,C.navy]])});
  fray(p,[[18,55],[25,55],[31,53],[38,51],[45,49]],C.oat,1);p.fold(28,40,25,53);p.fold(35,40,37,50);p.fold(32,43,31,48,-1,0);
  p.part(limb([[37,34],[41,38],[41,45]],2.3,1.9),C.teal,{sh:2,tex:(x,y,l)=>y===43||y===44?[C.wool,l]:l});fray(p,[[39,47],[43,47]],C.teal,0);
  face(p,32,28,SK.tan,{look:-.5});
  p.part(soft([[25,31],[28,30.5],[32,32],[37,30],[39.5,32],[38,36.5],[32,38],[26,36.5]]),C.teal,{sh:3,tex:knit});p.fold(27,34,37,34,-1,0);
  p.part(soft([[26,25],[27.5,19],[31,17.5],[34,18.5],[36.5,17.5],[38,23.5]]),C.tan,{sh:3,tex:weave});p.line(27,23,38,22,C.wine,2);p.line(27,24,38,23,C.wine,1);
  p.part(oval(32,25,11,2.7,-.13),C.tan,{sh:1});for(let x=24;x<41;x++)p.add(x,Math.round(26.8-(x-32)*.13),-1);
  p.line(37,21,40,16,C.white,3);p.line(38,21,41,17,C.white,2);
  p.part(oval(20,46,2.3,2.3),C.tan,{sh:1});p.part(box(15,48,9,8),C.sky,{sh:1,t:1,form:0});p.line(15,48,23,48,C.brass,4);p.line(15,49,23,49,C.brass,1);for(let x=16;x<23;x++){p.px(x,53,C.bark,2).px(x,54,C.bark,1)}p.px(16,50,C.white,4).px(16,51,C.white,4);p.line(19,52,19,50,C.moss,1);p.px(18,51,C.leaf,4).px(17,50,C.leaf,4).px(20,51,C.leaf,3).px(21,50,C.leaf,3).px(20,50,C.leaf,2);
  p.tall(61,3);
 },
 gardenerW(p){ // hood down, goggles pushed up, braid, long patched coat swinging, holding up a seedling
  leg(p,[31,52],[28,60],[27,66],C.wine,2.5);boot(p,27,FY-1,-1,C.tan,{h:7});leg(p,[35,52],[37,60],[37,66],C.wine,2.6);boot(p,37,FY,1,C.tan,{h:7});
  p.part(limb([[27,40],[22,45],[21,50]],2.6,2.2),C.sage,{tex:weave});glove(p,21,51,C.bark);
  p.part(poly([[17,52],[24,52],[23.4,59],[17.6,59]]),C.iron,{sh:2});p.line(17,53,24,53,C.iron,4);p.line(17,55,13,52,C.iron,2);p.line(17,56,13,53,C.iron,1);p.px(12,51,C.iron,3).px(12,52,C.iron,3).px(12,53,C.iron,1);
  p.part(soft([[28,36],[37,35],[40,41],[40,49],[45,60],[41,63],[36,60],[33,49],[29,61],[24,61],[27,50],[26,42]]),C.sage,{sh:3,tex:weave});
  p.part(poly([[31,40],[35,40],[36,52],[33,51],[30,52]]),C.oat,{sh:1,t:-.3});p.fold(38,50,41,61);p.fold(28,50,27,59);
  p.line(27,49,40,48,C.bark,2);p.line(27,50,40,49,C.bark,1);p.px(33,49,C.brass,4).px(34,49,C.brass,3).px(33,50,C.brass,2);pouch(p,36,50,C.tan,4,4);
  p.part(box(38,55,4,4),C.rust,{sh:0,cast:0});p.px(38,55,C.wool,4).px(41,55,C.wool,4).px(38,58,C.wool,4).px(41,58,C.wool,4);p.part(box(27,54,3,3),C.navy,{sh:0,cast:0});
  p.part(soft([[24,36],[29,33],[37,33],[41,36],[39,40],[33,41.5],[26,40]]),C.mustard,{sh:3,tex:knit});
  p.part(limb([[38,40],[44,43],[46,37]],2.6,2.1),C.sage,{tex:weave});p.px(43,43,C.oat,3).px(44,44,C.oat,2);
  p.part(poly([[43,29],[49,29],[48.4,35],[43.6,35]]),C.stop,{sh:2});p.line(43,31,48,31,C.wool,3);glove(p,45,36,C.bark);sprout(p,46,28,1.4);p.px(44,28,C.bark,1).px(45,28,C.bark,2).px(47,28,C.bark,1);
  p.part(soft([[26,24],[29,19],[34,18.4],[38,22],[38.5,29],[36,33],[28,33],[25.5,29]]),C.bark,{sh:3});
  face(p,32.4,28,SK.tan,{t:0,eyes:0,nose:0,rx:4.5,ry:4.9,form:0});p.line(30,26,31,26,C.bark,0);p.line(34,26,35,26,C.bark,0);for(const x of[31,34])p.px(x,27,C.dark,0).px(x,28,C.dark,1);p.px(33,29,SK.tan,3).px(33,30,SK.tan,1);p.px(29,30,C.pink,3).px(30,30,C.pink,3).px(35,30,C.pink,2);p.px(32,31,C.brick,1).px(33,31,C.brick,1);
  p.part(soft([[26,27],[27,21],[31,18],[36,19],[39,25],[37,24.6],[34,22.6],[30,24],[28,28]]),C.bark,{sh:1,tex:(x,y,l)=>l+((x+y)%4===0?1:0)});
  goggles(p,32,20,4);p.line(26,22,28,21,C.boot,1);p.line(37,21,38,22,C.boot,1);
  p.part(limb([[27,31],[25,36],[27,42]],2.3,1.4),C.bark,{sh:1,tex:(x,y,l)=>l+((x+y)%3===0?-1:0)});p.line(26,41,28,41,C.stop,3);p.px(27,43,C.bark,2);
  p.tall(62,3);
 },
 wizard(p){ // a walking tent of blankets with a street lamp for a staff
  p.line(49,12,49,FY-1,C.iron,2);p.line(50,14,50,FY-1,C.iron,0);p.line(49,12,46,9,C.iron,2);p.line(45,9,43,10,C.iron,2);
  boot(p,28,FY,-1);boot(p,36,FY-1,1);
  const hem=x=>66+Math.sin(x*.55)*1.4;
  p.part(soft([[27,34],[37,34],[42,42],[45,56],[47,66],[42,68],[35,66],[29,68],[22,67],[16,68],[18,56],[22,42]]),C.plum,{sh:5,tex:bands((x,y)=>hem(x)-y,[[1.5,2.6,C.mustard],[4,5,C.mustard,-.6]])});
  fray(p,[[17,67],[23,67],[29,67],[35,66],[42,67],[46,66]],C.plum,1);p.fold(27,48,24,65);p.fold(34,50,35,65);p.fold(39,46,42,64);p.fold(30,54,30,62,-1,0);
  for(const[x,y]of[[21,58],[26,60],[38,58],[32,57],[42,60]])p.px(x,y,C.glow,2);
  p.part(soft([[24,38],[32,36],[41,37],[46,46],[42,49],[33,52],[24,50],[19,47]]),C.rust,{sh:4,tex:zig((x,y)=>(48-Math.abs(x-32)*.12+(x-32)*-.05)-y,1,C.wool)});fray(p,[[20,48],[26,51],[33,52],[42,49],[46,47]],C.oat,0);p.fold(27,41,25,49);p.fold(39,41,41,47);
  p.part(limb([[41,42],[46,44],[48,42]],2.6,2.2),C.rust,{});glove(p,49,42,C.boot);
  p.part(limb([[24,42],[20,49],[25,53]],2.7,2.4),C.plum,{sh:2});glove(p,26,53,C.boot);p.part(box(24,55,7,5),C.wine,{sh:1});p.line(24,55,24,59,C.brass,3);p.line(25,59,30,59,C.wool,3);p.px(27,57,C.brass,4);
  face(p,31,28,SK.pale,{t:-1,look:-.6,rx:4.6});
  p.part(soft([[26,29],[29,31],[31,30],[34,31],[36.6,28.5],[37,35],[35,42],[31,48],[29,42],[25.5,36]]),C.white,{sh:3,tex:(x,y,l)=>l+((x+(y>>2))%3===0?-1:0)});p.px(30,32,SK.pale,1).px(31,32,SK.pale,1);p.px(30,29,SK.pale,3).px(30,30,SK.pale,2);
  p.part(soft([[23,27],[25,20],[29,14],[33,8],[39,4],[43,5],[45,9],[41,9.5],[39,13],[39,20],[40,26]]),C.plum,{sh:4,tex:weave});p.fold(30,14,37,18);p.fold(29,18,36,21,-1,0);p.part(box(33,15,4,4),C.teal,{sh:0,cast:0,t:0});p.px(33,15,C.wool,4).px(36,18,C.wool,4).px(36,15,C.wool,4).px(33,18,C.wool,4);
  p.part(soft([[19,28],[25,24],[32,23.4],[39,24],[45,26],[40,28],[32,26.8],[24,29]]),C.plum,{sh:1,t:.4});for(let x=24;x<41;x++)p.px(x,Math.round(23.4+Math.abs(x-32)*.07),C.mustard,x<33?3:2);p.px(28,27,C.white,3).px(29,27,C.white,2).px(33,27,C.white,2);
  p.line(44,8,45,9,C.brass,3);lantern(p,43,15);
 },
 shopkeeper(p){ // shop on his back: awning, pans, lamp. Fur collar, apron, tea
  p.part(box(20,18,25,24),C.bark,{sh:2,tex:(x,y,l)=>l+(y%4===0?-1:0)});
  p.part(poly([[15,15],[20,6],[45,6],[50,15],[50,17],[15,17]]),C.stop,{sh:1,form:0,tex:(x,y,l)=>Math.floor((x-32.5)/(3.6+(y-6)*.14)+40)%2?[C.wool,l]:l});for(let x=15;x<50;x++){const wq=Math.floor((x-32.5)/5+40)%2,m=((x-32.5)/5+40)%1;if(m>.15&&m<.85)p.px(x,18,wq?C.wool:C.stop,2);p.add(x,17,-1)}
  p.line(48,18,48,21,C.iron,2);p.part(oval(48,25,3.4,3.6),C.iron,{sh:1});p.part(oval(48,25,1.6,1.8),C.iron,{sh:0,t:-1,cast:0,hi:0});p.line(17,18,17,20,C.boot,2);lantern(p,17,24);p.line(22,20,22,23,C.straw,2);p.part(oval(22,25,1.6,2.4),C.mustard,{sh:1});
  boot(p,25,FY,-1,C.boot,{s:1.2});boot(p,41,FY-1,1,C.boot,{s:1.2});
  p.part(limb([[26,58],[25,65]],4.2,3.4),C.olive,{});p.part(limb([[39,58],[41,64]],4.2,3.4),C.olive,{});
  p.part(soft([[24,36],[32,34],[41,35],[47,42],[50,52],[48,60],[40,63],[31,64],[21,62],[15,58],[15,49],[18,41]]),C.moss,{sh:5,tex:weave});
  p.part(soft([[25,42],[33,41],[41,43],[43,52],[42,62],[33,66],[22,64],[20,53]]),C.oat,{sh:4,tex:weave});p.fold(24,52,40,53,-1);p.fold(26,56,24,63);p.fold(37,56,38,63);p.part(box(27,56,9,5),C.oat,{sh:1,t:.2});p.line(27,56,35,56,C.oat,4);p.px(29,55,C.iron,4).px(29,54,C.iron,3).px(31,55,C.brass,3).px(31,54,C.brass,4).px(31,53,C.brass,4).px(33,55,C.stop,3);
  p.part(limb([[45,43],[52,49],[45,55]],3.9,2.9),C.moss,{tex:weave});glove(p,43,55,SK.tan);
  p.part(limb([[20,43],[12,48],[12,42]],3.9,2.6),C.moss,{tex:weave});p.part(box(12,47,3,3),C.rust,{sh:0,cast:0});
  mug(p,11,36,C.sky);glove(p,12,40,SK.tan);steam(p,11,32);
  face(p,31,30,SK.tan,{t:0,rx:6,ry:6,eyes:0,nose:0});p.line(26,28,28,28,C.bark,1);p.line(33,28,35,28,C.bark,1);p.px(28,30,C.dark,0).px(33,30,C.dark,0);p.part(oval(30.5,31.6,1.8,1.6),SK.rose,{sh:1});p.px(26,32,C.pink,2).px(27,32,C.pink,2).px(34,32,C.pink,2);
  p.part(soft([[23,34],[27,33],[30.5,34],[34,33],[38,33],[35,37],[30.5,36],[26,37]]),C.bark,{sh:1,t:.4});
  p.part(soft([[21,37],[25,35],[30.5,38],[37,35],[43,36],[44,40],[38,43],[31,43.6],[23,42],[19,40]]),C.fur,{sh:3,tex:shag});
  p.part(soft([[24,27],[26,20],[32,18],[37,20],[38,27],[31,26]]),C.wine,{sh:3,tex:knit});p.part(soft([[23,26],[31,24.4],[39,25.6],[39,28.4],[31,27],[23,29]]),C.wine,{sh:1,t:.5,tex:rib});p.part(oval(33,17,2.3,2.2),C.wool,{sh:1,tex:shag});
 },
 soldier(p){ // greatcoat, a no-entry sign on the shoulder, a peg leg, both hands on a sign-post spear
  p.line(47,12,47,FY,C.bark,2);p.line(48,12,48,FY,C.bark,0);p.part(poly([[47.5,3],[51,9],[49.6,14],[45.6,14],[44,9]]),C.iron,{sh:2,t:1});p.line(45,15,49,15,C.stop,3);p.line(45,16,49,16,C.stop,1);p.line(49,17,51,21,C.stop,2);p.line(50,17,52,20,C.stop,1);
  p.line(38,58,40,FY,C.bark,3);p.line(39,58,41,FY,C.bark,1);p.line(39,FY,42,FY,C.iron,2);leg(p,[29,56],[28,62],[28,66],C.navy,3);boot(p,28,FY,-1,C.dark,{h:8,cuff:C.grey});
  p.part(poly([[25,36],[32,34],[40,37],[42,46],[42,52],[45,63],[37,64.5],[33,62],[32,64],[22,65],[23,52],[23,42]]),C.navy,{sh:3,tex:weave});p.line(33,42,33,62,C.navy,0);p.part(poly([[23,59],[33,59],[33,62],[32,64],[22,65]]),C.navy,{sh:1,t:-1,cast:0,form:0});for(let y=42;y<60;y+=1)p.add(32,y,1);p.fold(40,48,42,63);p.fold(25,50,24,63);p.line(23,51,43,50,C.boot,2);p.line(23,52,43,51,C.boot,1);p.part(box(30,50,4,3),C.brass,{sh:1,t:1,cast:0});pouch(p,24,52,C.tan,4,5);pouch(p,37,51,C.tan,4,4);
  for(const y of[43,46])p.px(30,y,C.brass,4).px(35,y,C.brass,3);p.part(box(41,57,4,4),C.sage,{sh:0,cast:0});p.px(41,57,C.wool,4).px(44,60,C.wool,3);
  p.part(limb([[40,40],[45,46],[47,43]],3,2.4),C.navy,{tex:weave});glove(p,48,42,C.bark);p.part(limb([[25,40],[28,47],[36,48],[45,48]],3,2.3),C.navy,{sh:2,tex:weave});p.line(39,46,39,50,C.oat,3);glove(p,47,48,C.bark);
  face(p,31,28,SK.pale,{t:-.4,look:-.6,rx:4.6,ry:5,glint:0});p.px(29,28,C.wool,4).px(28,28,C.dark,0);p.part(box(32,26,4,3),C.dark,{sh:0,hi:0,t:-1,cast:0});p.line(27,25,35,28,C.dark,0);
  p.part(soft([[25.5,30],[30,31],[36,30],[36.5,34],[34,39],[31,40.5],[27,38]]),C.grey,{sh:2,t:1,tex:(x,y,l)=>l+((x+y)%3===0?-1:0)});p.line(27,31,34,31,C.white,3);p.px(26,32,C.white,3).px(35,32,C.white,2);
  p.part(soft([[25,25],[26,19.6],[31,17.6],[36,19.4],[38,25]]),C.olive,{sh:3,tex:weave});p.part(soft([[24,23],[31,22],[38.6,23],[39,31],[36.4,32],[36,26],[27,26],[26,32],[23.4,30]]),C.fur,{sh:1,tex:shag,t:.4});p.part(oval(31,21,1.8,1.8),C.stop,{sh:1,cast:0});
  p.part(oval(21.5,40,6,6),C.stop,{sh:2});p.line(18,40,25,40,C.white,4);p.line(18,41,25,41,C.white,3);p.px(21,35,C.iron,4).px(21,45,C.iron,1);p.line(24,45,27,47,C.boot,1);
  p.tall(66,2);
 },
 miner(p){ // hard hat lamp, dust scarf, pick over the shoulder, jacket tied at the waist, coil of rope
  p.line(40,40,22,20,C.bark,2);p.line(41,40,23,20,C.bark,1);p.line(40,41,22,21,C.bark,0);p.part(soft([[14,27],[17,20],[22,16],[29,13],[25,19],[20,22]]),C.iron,{sh:1,t:1});
  leg(p,[28,54],[25,60],[24,66],C.navy,3.3);boot(p,24,FY,-1,C.boot,{h:7,s:1.1});leg(p,[37,54],[40,60],[40,65],C.navy,3.3);boot(p,41,FY-1,1,C.boot,{h:7,s:1.1});p.part(box(22,58,5,3),C.tan,{sh:1});p.part(box(38,58,5,3),C.tan,{sh:1});
  p.part(soft([[25,37],[32,35],[40,37],[42,43],[39,53],[27,54],[23,43]]),C.sky,{sh:4,tex:(x,y,l)=>y%5===1?[C.white,l]:l});p.fold(30,46,28,53);
  p.part(soft([[24,50],[32,52],[41,50],[42,54],[32,56.5],[24,55]]),C.rust,{sh:2});p.part(limb([[31,54],[29,59],[30,62]],1.9,1.5),C.rust,{sh:1});p.part(limb([[33,54],[35,57],[34,60]],1.8,1.4),C.rust,{sh:1});p.part(oval(32,54,2.2,1.8),C.rust,{sh:1});p.line(29,63,31,62,C.oat,3);
  p.part(minus(oval(41,53,5,5.6),oval(41,53,2.2,2.8)),C.wool,{sh:2,tex:(x,y,l)=>l+((x+y)%3===0?-1:0)});
  p.part(limb([[26,40],[20,46],[25,51]],3,2.4),C.sky,{sh:2,tex:(x,y,l)=>y%5===1?[C.white,l]:l});glove(p,26,51,C.tan);
  p.part(limb([[39,40],[45,43],[41,38]],3,2.4),C.sky,{sh:2,tex:(x,y,l)=>y%5===1?[C.white,l]:l});glove(p,40,38,C.tan);
  face(p,32,28,SK.brown,{t:0,rx:4.6,ry:5,eyes:0,nose:0,form:0});for(const x of[29,30,33,34])p.px(x,27,C.dark,0);p.px(30,28,C.dark,0).px(34,28,C.dark,0);p.px(29,28,C.oat,3).px(33,28,C.oat,3);p.px(31,29,SK.brown,4).px(31,30,SK.brown,3);
  p.part(limb([[27,24],[26,30],[25.4,33]],1.8,1.4),C.dark,{sh:1,t:.4});p.part(limb([[37,24],[38,30],[37,34]],1.8,1.4),C.dark,{sh:1});
  p.part(soft([[25,32],[29,31],[32,32],[37,31],[39,34],[36,38],[32,41],[28,38]]),C.stop,{sh:3,tex:(x,y,l)=>(x%4===1&&y%3===0)?[C.wool,4]:l});
  p.part(soft([[25,25],[26,19],[32,16.6],[38,19],[39,25]]),C.sign,{sh:3});p.line(32,17,32,21,C.sign,4);p.part(soft([[22,26],[32,23.6],[41,25],[40,26.8],[32,26],[24,27.8]]),C.sign,{sh:1});p.part(oval(31.5,21.6,2.6,2.5),C.iron,{sh:1});p.part(box(30,20,4,4),C.glow,{sh:0,hi:0,t:2,cast:0});
  p.tall(63,2);
 },
 musician(p){ // all legs and scarf, playing a lute made from a biscuit tin
  leg(p,[35,48],[39,58],[37,66],C.wine,2,{});boot(p,37,FY-1,1,C.boot,{s:.9,h:7});leg(p,[31,48],[28,58],[28,66],C.wine,2.1);boot(p,28,FY,-1,C.boot,{s:.9,h:7});for(const y of[52,56])p.px(30,y,C.wool,3).px(36,y,C.wool,2);
  p.part(soft([[28,29],[35,28],[39,34],[39,44],[43,56],[45,63],[41,61],[38,55],[34,47],[30,55],[25,60],[26,48],[26,36]]),C.teal,{sh:3,tex:weave});p.fold(38,46,42,59);p.fold(29,44,27,56);fray(p,[[41,61],[45,63]],C.teal,1);p.part(box(38,50,3,4),C.mustard,{sh:0,cast:0});
  p.part(poly([[31,32],[34,32],[34,46],[31,46]]),C.oat,{sh:1,t:-.4,cast:0});
  p.part(limb([[37,33],[45,36],[47,31]],2.3,1.9),C.teal,{tex:weave});
  p.line(36,41,50,28,C.bark,3);p.line(36,42,50,29,C.bark,2);p.line(37,42,51,29,C.bark,0);p.part(poly([[49,28],[52,24],[55,26],[52,30]]),C.bark,{sh:1});p.px(51,24,C.brass,4).px(54,28,C.brass,3).px(55,26,C.brass,3);
  p.part(oval(31,46,7.4,6.2,-.6),C.stop,{sh:3});p.part(oval(31,46,5.4,4.4,-.6),C.straw,{sh:1,hi:0,t:.6,cast:0});p.part(oval(32,45,1.8,1.7),C.dark,{sh:0,hi:0,cast:0});p.line(28,49,50,27,C.white,3);
  glove(p,47,31,SK.pale);p.part(limb([[27,33],[21,41],[28,45]],2.4,1.9),C.teal,{tex:weave});glove(p,29,45,SK.pale);
  face(p,31,22,SK.pale,{t:-.3,look:-.8,rx:3.8,ry:5,glint:0});p.px(28,22,C.dark,0).px(29,22,C.dark,0).px(32,22,C.dark,0).px(33,22,C.dark,0);p.px(29,24,SK.pale,3).px(29,23,SK.pale,3);
  p.part(limb([[35,19],[36,24],[35,28]],1.8,1.2),C.rust,{sh:1});
  p.part(soft([[26,26],[31,27.4],[36,25],[38,29],[34,32],[28,32],[25,30]]),C.mustard,{sh:2,tex:(x,y,l)=>((x+y)>>1)%3===0?[C.brick,l]:l});
  p.part(limb([[27,30],[21,34],[17,42],[13,45]],2.5,2),C.mustard,{sh:1,tex:(x,y,l)=>((x+y*2)>>1)%4===0?[C.brick,l]:l});fray(p,[[11,46],[16,47]],C.mustard,1);
  p.part(soft([[25,18],[27,11],[32,9],[36,12],[37,17]]),C.moss,{sh:3,tex:weave});p.part(oval(31,18,9,2.2,.16),C.moss,{sh:1,t:.3});p.line(26,16,36,17,C.brick,2);p.line(27,15,21,7,C.stop,3);p.line(26,15,20,8,C.stop,2);p.line(27,16,22,7,C.stop,1);p.px(20,6,C.stop,4);
 },
 grandmother(p){ // a small round mountain of shawls, basket on the arm, tea in both hands
  boot(p,27,FY,-1,C.boot,{h:4});boot(p,36,FY,1,C.boot,{h:4});
  p.part(soft([[25,48],[38,48],[42,58],[44,66],[38,68],[31,67],[24,68],[18,66],[21,56]]),C.wine,{sh:4,tex:(x,y,l)=>(x%5===2&&y%4===(x%2?1:3))?[C.pink,3]:l});p.fold(27,58,25,66);p.fold(35,58,36,66);
  p.part(soft([[26,54],[36,54],[38,63],[31,65],[24,63]]),C.wool,{sh:2,tex:weave});for(let x=25;x<38;x+=2)p.px(x,63,C.sky,2);
  p.part(soft([[25,40],[33,38],[42,41],[47,49],[46,55],[40,57],[32,59],[23,57],[16,54],[18,47]]),C.sage,{sh:4,tex:(x,y,l)=>{const a=(x+y)%8,b=(x-y+80)%8;return a===0||b===0?[C.wool,l-.4]:knit(x,y,l)}});fray(p,[[17,55],[24,58],[32,59],[40,57],[46,55]],C.sage,0);
  p.part(soft([[23,41],[32,39],[41,42],[44,47],[38,50],[31,51],[22,49],[19,46]]),C.rust,{sh:3,tex:knit});fray(p,[[20,48],[31,51],[38,50],[43,48]],C.mustard,1);
  p.part(limb([[42,50],[47,54]],2.6),C.rust,{sh:1,tex:knit});p.line(43,56,45,53,C.straw,1);p.line(50,53,52,56,C.straw,2);p.line(46,52,49,52,C.straw,3);p.part(poly([[42,57],[53,57],[51.6,64],[43.6,64]]),C.straw,{sh:2,tex:(x,y,l)=>l+((x+y)%2?-1:0)});p.line(42,57,52,57,C.straw,4);p.part(oval(45,55.6,2,1.9),C.stop,{sh:1});p.part(oval(49,55.4,2.2,2),C.mustard,{sh:1});p.px(47,54,C.leaf,3).px(47,53,C.leaf,4).px(51,55,C.leaf,3);
  mug(p,29,51,C.sky);p.part(oval(26,52.5,2,2),SK.rose,{sh:1});p.part(oval(33,52.5,2,2),SK.rose,{sh:1});steam(p,29,46);
  face(p,29,37,SK.rose,{t:0,rx:5,ry:4.8,look:-.8,glint:0});p.line(25,38,27,38,C.dark,1);p.line(30,38,32,38,C.dark,1);p.px(25,35,C.white,2).px(31,35,C.white,2);p.px(28,38,SK.rose,3).px(28,39,SK.rose,3).px(25,39,C.pink,2).px(31,39,C.pink,2);p.line(27,41,29,41,C.brick,0);p.px(30,40,SK.rose,1).px(26,40,SK.rose,1);
  p.part(minus(soft([[23,37],[24,31],[29,28],[35,30],[38,36],[37,42],[31,45],[25,43]]),oval(28.6,37.6,4.6,4.9)),C.stop,{sh:3,tex:(x,y,l)=>(x%4===0&&y%4===(x%8?0:2))?[C.wool,4]:l});p.part(poly([[27,43],[31,43],[33,48],[29,46.4],[26,48]]),C.stop,{sh:1});p.px(26,33,C.white,3).px(27,33,C.white,4).px(28,32,C.white,3).px(29,33,C.white,3).px(30,33,C.white,2);
 },
 child(p){ // someone else's jumper, a bobble hat, a scarf far too long, a pinwheel
  leg(p,[31,58],[30,63],[29,66],C.navy,2.1);boot(p,29,FY,-1,C.stop,{h:5,s:.9});leg(p,[35,58],[38,61],[40,64],C.navy,2.1);boot(p,41,FY-2,1,C.stop,{h:5,s:.9});
  p.part(soft([[28,46],[37,46],[40,53],[40,60],[33,62],[26,61],[26,53]]),C.mustard,{sh:3,tex:(x,y,l)=>y>=52&&y<=54?((x+y)%2?[C.wool,l]:[C.brick,l]):knit(x,y,l)});for(let x=26;x<40;x++)if(x%2)p.add(x,60,-1);
  p.part(limb([[28,48],[24,53],[24,57]],2.4,2.2),C.mustard,{tex:knit});p.px(24,59,SK.brown,2).px(23,59,SK.brown,3).px(24,60,SK.brown,1);
  p.line(43,40,44,52,C.bark,3);const V=(x,y,r)=>{p.px(x,y,r,3)};for(const[a,b,r]of[[-1,0,C.stop],[-2,0,C.stop],[-2,1,C.stop],[0,-1,C.sign],[0,-2,C.sign],[-1,-2,C.sign],[1,0,C.sky],[2,0,C.sky],[2,-1,C.sky],[0,1,C.leaf],[0,2,C.leaf],[1,2,C.leaf],[-3,1,C.stop],[-1,-3,C.sign],[3,-1,C.sky],[1,3,C.leaf],[-3,0,C.stop],[0,-3,C.sign],[3,0,C.sky],[0,3,C.leaf]])V(43+a,37+b,r);p.px(43,37,C.white,4);
  p.part(limb([[37,49],[42,53],[43,50]],2.4,2),C.mustard,{tex:knit});p.px(44,48,SK.brown,3).px(43,48,SK.brown,3).px(45,49,SK.brown,2).px(43,49,SK.brown,2).px(44,49,SK.brown,2);
  face(p,32,40,SK.brown,{t:0,rx:5,ry:4.8,look:.6,glint:0});for(const x of[30,34]){p.px(x,40,C.dark,0);p.px(x,41,C.dark,0)}p.px(32,42,SK.brown,3);p.px(29,42,C.pink,1).px(35,42,C.pink,1);
  p.part(soft([[26,43],[32,44.4],[37,43],[39,46],[35,49],[28,49],[25,46]]),C.teal,{sh:2,tex:(x,y,l)=>x%4===0?[C.wool,l]:l});p.part(limb([[28,47],[25,54],[21,60],[16,62]],2,1.8),C.teal,{sh:1,tex:(x,y,l)=>y%4===0?[C.wool,l]:l});fray(p,[[14,64],[18,65]],C.teal,0);
  p.part(soft([[26,37],[27,31],[32,28.4],[37,31],[38,37]]),C.brick,{sh:3,tex:knit});p.part(soft([[25,36],[32,34.6],[39,36],[39,39],[32,37.6],[25,39]]),C.wool,{sh:1,tex:rib});p.part(oval(33,27,2.4,2.3),C.wool,{sh:1,tex:shag});p.px(27,40,C.bark,1).px(27,41,C.bark,1).px(28,39,C.bark,1).px(37,40,C.bark,0).px(37,41,C.bark,0);
 },
 hunter(p){ // shoulders like a doorway, fur over a striped blanket, bow in the fist, hood up
  p.line(18,33,17,36,C.bark,1);for(const[x,y,r]of[[40,18,C.wool],[43,17,C.stop],[46,19,C.wool]]){p.line(x,y,x-2,y+12,C.bark,2);p.line(x-1,y,x-1,y+3,r,3);p.line(x+1,y,x,y+3,r,2)}p.part(limb([[43,28],[39,42]],3.6),C.boot,{});p.line(41,26,46,28,C.brass,3);
  leg(p,[28,54],[25,61],[25,66],C.bark,3.6);boot(p,25,FY,-1,C.boot,{h:8,s:1.2,cuff:C.fur});leg(p,[38,54],[42,60],[42,65],C.bark,3.6);boot(p,42,FY-1,1,C.boot,{h:8,s:1.2,cuff:C.fur});
  p.part(soft([[24,38],[41,38],[44,46],[42,59],[36,57],[32,60],[27,57],[22,60],[21,47]]),C.moss,{sh:4,tex:weave});p.fold(28,50,26,58);p.fold(38,50,39,57);p.line(22,50,43,50,C.boot,2);p.line(22,51,43,51,C.boot,1);p.part(box(30,49,4,4),C.brass,{sh:1,t:.6});p.part(limb([[24,52],[23,57]],1.6,1),C.fur,{sh:1,tex:shag});pouch(p,36,52,C.tan,5,5);p.line(28,53,28,58,C.iron,3);
  p.part(limb([[43,42],[48,49],[45,55]],3.9,3),C.moss,{tex:weave});p.part(box(43,51,6,3),C.tan,{sh:1});glove(p,45,56,SK.deep);
  p.part(soft([[20,38],[31,34],[43,35],[50,41],[47,48],[37,47],[24,51],[15,50],[15,43]]),C.brick,{sh:4,tex:bands((x,y)=>y-(49-(x-15)*.12+Math.sin(x*.5)*.6),[[-3.4,-2,C.wool],[-5.4,-4.4,C.mustard],[-8.4,-7,C.navy]])});fray(p,[[15,51],[24,51],[37,48],[47,48]],C.oat,1);p.fold(25,40,22,49);p.fold(42,39,45,46);
  p.part(soft([[19,39],[24,33],[32,35],[40,32],[46,37],[44,41],[38,41],[32,43],[25,42]]),C.fur,{sh:3,tex:shag});
  // bow, held upright in front of him
  p.part(minus(oval(18,46,8,22),oval(20.2,46,8,21.2)),C.bark,{sh:1,t:.6});p.line(18,24,18,68,C.wool,3);p.part(limb([[20,46],[14,48]],3.2,2.4),C.moss,{sh:2});glove(p,11,46,SK.deep);p.px(10,43,C.stop,3).px(10,49,C.stop,2);
  face(p,31.5,28,SK.deep,{t:-.4,look:-.6,rx:4.8,ry:5.2,glint:0});p.line(28,26,30,27,C.dark,0);p.line(33,27,35,26,C.dark,0);p.px(29,28,C.wool,4).px(34,28,C.wool,4).px(28,28,C.dark,0).px(33,28,C.dark,0);p.px(31,29,SK.deep,3).px(31,30,SK.deep,3);
  p.part(soft([[26,29],[29,32],[31,31],[34,32],[37,29],[37,35],[32,39],[27,36]]),C.dark,{sh:2,t:.7,tex:(x,y,l)=>l+((x+y)%3===0?-1:0)});
  p.part(minus(soft([[24,31],[24,22],[29,16.6],[34,15.6],[38,20],[40,27],[39,33],[36,35],[36,27],[31,23],[27,27],[27,35]]),oval(31.4,29,4.4,5)),C.olive,{sh:3,tex:weave});for(let k=0;k<11;k++){const a=Math.PI*(1.02+k*.096);p.px(31.4+Math.cos(a)*5.3,28.4+Math.sin(a)*6,C.fur,k<5?4:k%2?3:1)}
  p.tall(64,2);
 },
};
// ---- walking and turning: the same parts, hung on four frames
const ST=[{a:7,b:-7,up:0,la:0,lb:-2},{a:0,b:1,up:1,la:0,lb:-4},{a:-7,b:7,up:0,la:-2,lb:0},{a:1,b:0,up:1,la:-4,lb:0}];
const bootS=(p,x,y,r=C.boot)=>{p.part(poly([[x-2.4,y-6],[x+2.4,y-6],[x+2.4,y-3],[x+5.4,y-1.6],[x+5.4,y],[x-2.6,y]]),r,{sh:1});p.line(x-2,y-6,x+1,y-6,C.oat,3);p.line(x-2,y-1,x+4,y-1,r,0)};
const side={
 gardenerW(p,f){const s=ST[f],u=-s.up,k=f%2?0:1;
  leg(p,[32,53+u],[34+s.b*.5,59+u],[31+s.b,66+s.lb],C.wine,2.5,{t:-1});bootS(p,31+s.b,FY+s.lb,C.tan);
  p.part(limb([[33,41+u],[36-s.a*.6,47+u],[38-s.a*.9,50+u]],2.3),C.sage,{t:-1});
  leg(p,[32,53+u],[34+s.a*.5,59+u],[31+s.a,66+s.la],C.wine,2.6);bootS(p,31+s.a,FY+s.la,C.tan);
  p.part(soft([[29,36+u],[35,36+u],[37,43+u],[37,49+u],[39+k,56+u],[31,57+u],[23-k*2,58+u],[27,50+u],[27,42+u]]),C.sage,{sh:3,tex:weave});p.fold(31,50+u,27,57+u);p.fold(35,50+u,36,56+u);p.line(27,50+u,37,50+u,C.bark,2);p.line(27,51+u,37,51+u,C.bark,1);pouch(p,29,51+u,C.tan,5,5);p.part(box(33,52+u,3,3),C.rust,{sh:0,cast:0});
  roll(p,[24,37+u],[25,47+u],C.navy,3.6);
  p.part(soft([[27,35+u],[32,33+u],[38,34+u],[39,38+u],[33,41+u],[27,40+u]]),C.mustard,{sh:3,tex:knit});p.part(limb([[27,38+u],[21,40+u+k],[16,38+u+k*2]],2.2,1.6),C.mustard,{sh:1,tex:knit});
  p.part(limb([[32,40+u],[31+s.b*.6,46+u],[34+s.b*.9,51+u]],2.6,2.2),C.sage,{sh:2,tex:weave});glove(p,34+s.b*.9,52+u,C.bark);
  p.part(soft([[27,24+u],[31,19+u],[36,20+u],[38,25+u],[37,31+u],[33,34+u],[28,32+u]]),C.bark,{sh:2});
  p.part(soft([[32,24+u],[37,24+u],[38,28+u],[38.9,29.6+u],[38,30.4+u],[37.6,33+u],[34,33.6+u],[31,30+u]]),SK.tan,{sh:0,hi:0,form:0});p.px(36,28+u,C.dark,0).px(36,29+u,C.dark,1).px(35,26+u,C.bark,0).px(36,26+u,C.bark,0).px(37,32+u,C.brick,1);p.px(34,31+u,C.pink,3).px(35,31+u,C.pink,3);
  p.part(soft([[27,28+u],[28,21+u],[33,18+u],[38,21+u],[38.6,25+u],[34,24+u],[32,29+u],[29,32+u]]),C.bark,{sh:1,tex:(x,y,l)=>l+((x+y)%4===0?1:0)});p.part(box(35,20+u,4,3),C.brass,{sh:0,t:1,cast:0});p.px(37,21+u,C.sky,4).px(38,21+u,C.sky,3);p.line(28,23+u,34,21+u,C.boot,1);
  p.part(limb([[28,30+u],[24,35+u],[22-k,41+u]],2.2,1.2),C.bark,{sh:1,tex:(x,y,l)=>l+((x+y)%3===0?-1:0)});p.line(21-k,40+u,23-k,40+u,C.stop,3);p.tall(60,3);},
};
const back={
 hunter(p,f=1){const s=ST[f],u=-s.up;p.line(12,26+u,12,64+u,C.wool,3);p.part(minus(oval(12,45+u,9,21),oval(9.6,45+u,9,20)),C.bark,{sh:1,t:.6});leg(p,[28,54],[26,61],[26,66+s.la],C.bark,3.6);boot(p,26,FY+s.la,-1,C.boot,{h:8,s:1.05,cuff:C.fur});leg(p,[38,54],[39,60],[40,65+s.lb],C.bark,3.6);boot(p,40,FY+s.lb,1,C.boot,{h:8,s:1.05,cuff:C.fur});
  p.part(limb([[20,44+u],[16,51+u],[18,56+u]],3.8,3),C.moss,{});glove(p,18,57+u,SK.deep);p.part(limb([[44,44+u],[48,51+u],[46,56+u]],3.8,3),C.moss,{});glove(p,46,57+u,SK.deep);
  p.part(soft([[21,37+u],[32,34+u],[43,37+u],[48,45+u],[47,55+u],[42,62+u],[32,60+u],[22,63+u],[17,55+u],[16,46+u]]),C.brick,{sh:5,tex:bands((x,y)=>y-(61+u+Math.sin(x*.5)*.8),[[-4,-2.4,C.wool],[-6.4,-5.4,C.mustard],[-10,-8.4,C.navy],[-15,-14,C.wool,-.5]])});fray(p,[[21,62+u],[32,60+u],[42,62+u]],C.oat,1);p.fold(26,46+u,24,61+u);p.fold(37,46+u,39,60+u);p.fold(31,50+u,31,59+u);
  for(const[x,y,r]of[[41,19,C.wool],[44,18,C.stop],[46,21,C.wool]]){p.line(x,y+u,x-3,y+12+u,C.bark,2);p.line(x-1,y+u,x-2,y+3+u,r,3);p.line(x+1,y+u,x,y+3+u,r,2)}p.part(limb([[42,31+u],[33,51+u]],3.7),C.boot,{sh:3});p.line(39,30+u,45,33+u,C.brass,3);p.line(33,48+u,38,50+u,C.brass,2);
  p.part(soft([[19,39+u],[24,34+u],[32,36+u],[40,33+u],[46,38+u],[43,42+u],[32,44+u],[22,43+u]]),C.fur,{sh:3,tex:shag});
  p.part(soft([[24,33+u],[24,23+u],[29,17+u],[34,16+u],[39,21+u],[40,31+u],[36,38+u],[32,41+u],[27,38+u]]),C.olive,{sh:4,tex:weave});p.fold(32,19+u,32,38+u);p.fold(28,30+u,30,38+u,-1,0);p.part(box(34,25+u,4,4),C.rust,{sh:0,cast:0});p.px(34,25+u,C.wool,4).px(37,28+u,C.wool,3);},
};
const list=['gardener','gardenerW','wizard','shopkeeper','soldier','miner','musician','grandmother','child','hunter'];
const draw=(id,view='front',f=0)=>{const p=new Pix();(view==='side'?side:view==='back'?back:who)[id](p,f);return p.done()};
return{W,H,FY,list,draw,side:Object.keys(side),back:Object.keys(back)}})();
if(typeof module!=='undefined')module.exports=STYLE_G;
