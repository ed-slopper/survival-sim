'use strict';
// ---------- STYLE C, "Cozy farm". Small warm people, 28 to 34 px, drawn by code.
// Needs only hex/mix from core.js. StyleC.draw(name,dir,frame) hands back {w,h,ox,oy,data:ImageData}. dir: 'front','back','side' (side walks to the right).
const StyleC=(()=>{
// five tones from one colour: 0 line, 1 shadow, 2 body, 3 lit, 4 glint. Shadows slide to purple-brown, lights to warm yellow.
const T=(h,a=1)=>[mix(h,'#22102c',.70),mix(h,'#4b1f52',.36*a),h,mix(h,'#ffe39a',.26*a),mix(h,'#fff6cf',.55*a)];
const SK={fair:['#7a3340','#cf8068','#f5bb91','#ffd9b0','#fff0d0'],rosy:['#7c2f3c','#cd7362','#f2ab87','#ffcfa8','#ffe9cb'],tan:['#5f2838','#a95f49','#d8925f','#efb27c','#ffd3a0'],brown:['#3d1a2c','#74402f','#a5643f','#c4835a','#e2a878'],deep:['#2a1226','#4f2a2e','#784534','#97604a','#b98262'],old:['#74384a','#c0806f','#e6b596','#f7d3b3','#ffeed8']};
const HA={brown:T('#7a4527'),dark:T('#3f2a35',.8),black:['#15101f','#241a30','#38293f','#5a4560','#8a7088'],red:T('#c4562a'),blond:T('#dfa53f'),grey:T('#a59caa',.8),white:['#6d5f80','#aa9fb8','#dcd6e0','#f4f0ee','#ffffff'],chest:T('#94502c')};
const C={red:T('#c8443c'),brick:T('#a84a35'),cream:['#6f4a4c','#c0a088','#ecdcb8','#fbf2d4','#fffdf0'],denim:T('#4a6798'),navy:T('#36406e'),olive:T('#77803a'),moss:T('#52713c'),teal:T('#2f8583'),brownC:T('#7d5134'),tanC:T('#b98549'),leather:T('#8f5a30'),dkle:T('#573a33'),mustard:T('#dda233'),plum:T('#79407a'),violet:T('#5d489e'),blue:T('#3f64b4'),army:T('#54749a'),rose:T('#cf6c7c'),steel:['#2c2840','#5e5d78','#9698a8','#ccd0d4','#ffffff'],wood:['#3c1e26','#6f4028','#a4693a','#cd9654','#ecc684'],gold:['#6b3420','#b06f22','#eab33c','#ffdd74','#fff6c4'],leaf:['#173a30','#2c6b3a','#4b9c3e','#86c84c','#d0ee80'],clay:T('#c56a3e'),slate:T('#5b6275')};
const EYE='#2a1526';
class Pen{
 constructor(w=64,h=60){this.w=w;this.h=h;this.ox=w>>1;this.oy=h-6;const n=w*h;this.m=new Array(n).fill(null);this.t=new Int8Array(n);this.id=new Int16Array(n);this.k=0;this.dx=0;this.dy=0;this.a=0;this.px0=0;this.py0=0}
 // move the drawing origin to (x,y), tilted by a: heads and arms hang off this
 at(x,y,a=0){this.dx=x;this.dy=y;this.ca=Math.cos(a);this.sa=Math.sin(a);this.a=a;return this}
 home(){return this.at(0,0,0)}
 g(x,y){return this.a?[this.dx+x*this.ca-y*this.sa,this.dy+x*this.sa+y*this.ca]:[this.dx+x,this.dy+y]}
 // paint a set of pixels as one part: soft light rim upper left, shadow lower right, a dark seam where it lies over something else
 lay(ins,mat,o={}){const{w,h,m,t,id}=this,me=++this.k,sw=o.sw===undefined?1:o.sw,sh=o.sh===undefined?sw>>1:o.sh,b=o.t===undefined?2:o.t,L=[];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(ins(x+.5-this.ox,y+.5-this.oy))L.push([x,y]);
  const S=new Set(L.map(([x,y])=>y*w+x)),has=(x,y)=>S.has(y*w+x);
  if(o.seam!==0)for(const[x,y]of L)for(const[a,c]of o.seam===2?[[1,0],[0,1],[-1,0],[0,-1]]:[[1,0],[0,1]]){const i=(y+c)*w+x+a;if(!has(x+a,y+c)&&m[i])t[i]=Math.max(0,Math.min(t[i],o.seamT===undefined?(a<0||c<0?1:t[i]-1<1?0:1):o.seamT))}
  for(const[x,y]of L){const i=y*w+x;let v=b;if(!o.flat){if(!has(x+sw,y+sh)||!has(x,y+1)&&o.bot!==0)v=b-1;else if(!has(x-1,y-1)&&(has(x+1,y)||sw===0)||!has(x-1,y))v=b+(o.lit===undefined?1:o.lit)}m[i]=mat;t[i]=Math.max(0,Math.min(4,v));id[i]=me}
  this.last=me;return this}
 // closed shape; s=1 rounds the corners
 shape(pts,mat,o={}){let P=pts.map(p=>this.g(p[0],p[1]));if(o.s!==0){const q=[],n=P.length;for(let i=0;i<n;i++){const a=P[(i+n-1)%n],b=P[i],c=P[(i+1)%n],d=P[(i+2)%n];for(let k=0;k<6;k++){const u=k/6,f=j=>.5*(2*b[j]+(c[j]-a[j])*u+(2*a[j]-5*b[j]+4*c[j]-d[j])*u*u+(3*b[j]-a[j]-3*c[j]+d[j])*u*u*u);q.push([f(0),f(1)])}}P=q}
  this.poly=(x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c};return o.none?this:this.lay(this.poly,mat,o)}
 // bent sleeve, leg, rope, stick
 limb(pts,r0,r1,mat,o={}){const P=pts.map(p=>this.g(p[0],p[1])),n=P.length-1;return this.lay((x,y)=>{for(let i=0;i<n;i++){const a=P[i],b=P[i+1],dx=b[0]-a[0],dy=b[1]-a[1],u=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1))),q=(i+u)/n,r=r0+(r1-r0)*q;if((x-a[0]-dx*u)**2+(y-a[1]-dy*u)**2<=r*r)return true}return false},mat,o)}
 oval(x,y,rx,ry,mat,o={}){const[c,d]=this.g(x,y);return this.lay((a,b)=>((a-c)/rx)**2+((b-d)/ry)**2<=1,mat,o)}
 // retone inside a shape, only on the last part (or on part ids in o.on)
 tone(pts,d,o={}){const last=this.last;this.shape(pts,null,{none:1,s:o.s});const{w,h,m,t,id}=this;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(m[i]&&(o.all||id[i]===last)&&this.poly(x+.5-this.ox,y+.5-this.oy))t[i]=Math.max(o.min||0,Math.min(4,o.set!==undefined?o.set:t[i]+d))}return this}
 ix(x,y){const[a,b]=this.g(x+.5,y+.5);const X=Math.floor(a+this.ox+1e-6),Y=Math.floor(b+this.oy+1e-6);return X<0||Y<0||X>=this.w||Y>=this.h?-1:Y*this.w+X}
 // single pixels: list of x,y pairs. mat may be null to only change tone
 px(l,mat,t=2){for(let i=0;i<l.length;i+=2){const k=this.ix(l[i],l[i+1]);if(k<0)continue;if(!mat){if(this.m[k])this.t[k]=t;continue}this.m[k]=mat;this.t[k]=t;this.id[k]=++this.k}return this}
 row(x,y,n,mat,t=2){for(let i=0;i<n;i++)this.px([x+i,y],mat,t);return this}
 col(x,y,n,mat,t=2){for(let i=0;i<n;i++)this.px([x,y+i],mat,t);return this}
 // colour it, then a one pixel line outside, tinted by what it surrounds: darker below and right, soft on the lit side
 bake(){const{w,h,m,t}=this,d=new ImageData(w,h),on=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&m[y*w+x],put=(x,y,c)=>{const k=(y*w+x)*4,q=hex(c);d.data[k]=q[0];d.data[k+1]=q[1];d.data[k+2]=q[2];d.data[k+3]=255};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(m[i]){put(x,y,typeof m[i]==='string'?m[i]:m[i][t[i]]);continue}
   const u=on(x,y-1),l=on(x-1,y),r=on(x+1,y),b=on(x,y+1);const q=u||l||r||b;if(!q)continue;const c=typeof q==='string'?q:q[0];put(x,y,u||l?mix(c,'#1d0c26',.35):mix(c,typeof q==='string'?q:q[1],.28))}
  return{w,h,ox:this.ox,oy:this.oy,data:d}}
}
// ---------- parts
const boot=(p,x,y,d,mat,o={})=>{const s=o.s||1; // d: which way the toe points, -1 left, 0 to us, 1 right
 if(d)p.shape(d>0?[[x-2,y-3],[x+1,y-3],[x+1.4,y-1.8],[x+3.4,y-1.2],[x+3.4,y],[x-2,y]]:[[x+2,y-3],[x-1,y-3],[x-1.4,y-1.8],[x-3.4,y-1.2],[x-3.4,y],[x+2,y]],mat,{s:0,...o});
 else p.shape([[x-1.6,y-3],[x+1.6,y-3],[x+2.2,y-1],[x+1.8,y],[x-1.8,y],[x-2.2,y-1]],mat,{s:0,...o})};
const hand=(p,x,y,sk,th=-1)=>{p.shape([[x-1,y-1],[x+1,y-1],[x+1,y+1],[x-1,y+1]],sk,{s:0,flat:1,seam:1});p.px([x,y],sk,1).px([x-1,y-1],sk,3);if(th)p.px([x+(th>0?1:-2),y-1],sk,2)};
// a face turned a little to one side. l=-1 looks left. Eyes are two dark pixels tall, no whites
const face=(p,sk,l=-1,o={})=>{const w=o.w||4.6,j=o.jaw||2.4,b=o.chin||5;
 p.shape([[-w,-4],[-w,1.2],[-w+.6,3],[-j+l*.4,b],[j+l*.4,b],[w-.6,3],[w,1.2],[w,-4],[0,-6]],sk,{sw:1,s:0,lit:0,bot:0});
 const e=l<0?[-3,1]:[-2,2],n=l<0?-1:0;                       // eye columns, nose column
 p.px([l<0?w-.5|0:-w,3,l<0?w-1.5|0:-w+1,4],sk,1);
 if(!o.shut){const E=o.eye||EYE;p.px([e[0],0,e[1],0,e[0],1,e[1],1],E)}else p.px([e[0],1,e[0]-1,1,e[1],1,e[1]+1,1],sk,0);
 if(o.brow)p.px(o.old?[e[0]-1,-2,e[0],-2,e[1],-2,e[1]+1,-2]:[e[0]-1,-1,e[0],-2,e[1],-2,e[1]+1,-1],o.brow,o.bt===undefined?1:o.bt);
 p.px([n+(l<0?-1:1),1],sk,3).px([n+(l<0?-1:1),2],sk,o.nose||3).px([n+(l<0?0:0),2],sk,1);
 if(o.cheek)p.px([e[0]-(l<0?0:1),2,e[1]+(l<0?1:0),2],o.cheek);
 if(o.mouth!==0){const x=n+(o.mx||0);p.px(o.smile?[x-1,3,x,4,x+1,3]:[x-1,4,x,4],sk,o.smile?1:1)}
 if(o.lip)p.px([n-1,3,n,3],o.lip)};
const neck=(p,x,y,sk,w=1.5)=>p.shape([[x-w,y-3],[x+w,y-3],[x+w+.4,y+1.5],[x-w-.4,y+1.5]],sk,{s:0,flat:1,t:1});
const by=[0,-1,0,-1]; // the body lifts between steps
// legs seen from the front or back; f=null stands with the weight on one hip
const legsF=(p,mat,bt,o={})=>{const f=o.f,y=o.top||-12,a=o.a||[-2.4,-3.2],b=o.b||[2.2,3],r=o.r||2.1;let ya=0,yb=0;if(f===1)ya=-2;if(f===3)yb=-2;
 p.limb([[b[0],y],[b[0]+.3,y/2],[b[1],-3+yb]],r,r*.86,mat,{sw:1});boot(p,b[1],yb,o.db===undefined?0:o.db,bt);
 p.limb([[a[0],y],[a[0]-.4,y/2],[a[1],-3+ya]],r,r*.86,mat,{sw:1});boot(p,a[1],ya,o.da===undefined?0:o.da,bt)};
// legs from the side, walking right. Four frames: reach, pass, reach, pass
const legsS=(p,mat,bt,f,o={})=>{const y=o.top||-12,r=o.r||2,F=[[[3.4,-6.5],[4.6,-1]],[[1,-6],[.4,0]],[[-.6,-6],[-4.4,-1]],[[2.8,-7],[-1,-3]]];const L=(k,sh)=>{const[kn,ft]=F[k],fy=Math.min(0,ft[1]+(k===0?1:0));p.limb([[0,y],kn,[ft[0],fy-2.6]],r,r*.85,mat,{t:sh?1:2});const t=k===2?1:0;p.at(ft[0],fy,k===0?-.25:k===2?.5:k===3?.5:0);boot(p,0,0,1,bt,{t:sh?1:2});p.home()};
 L((f+2)%4,1);return()=>L(f%4,0)};
// ---------- ten people. Each is a short recipe of parts and a pose
const WHO={
 man(p,dir,f){const sk=SK.fair,ha=HA.brown,sh=C.red,tr=C.brownC,bt=C.dkle;const b=1+(f==null?0:by[f]);
  if(dir==='side'){const near=legsS(p,tr,bt,f||0);const y=b;const sw=[2.6,0,-2.6,0][f||0];
   p.limb([[-.5,y-19],[-1-sw*.6,y-15.5],[.4-sw,y-13]],1.5,1.2,sh,{t:1});hand(p,.6-sw,y-12,sk,0);near();
   p.shape([[-3,y-21],[1.8,y-21.5],[3.2,y-17.5],[2.7,y-11],[-2.8,y-11],[-3.4,y-15]],sh,{sw:1});p.row(-3,y-12,6,C.dkle,1);p.limb([[-.5,y-21],[1.6,y-16.5],[1.2,y-12]],.6,.6,C.leather,{flat:1,t:1,seam:0});
   neck(p,.2,y-21,sk);headMan(p.at(1,y-26,.04),sk,ha,'side');p.home();
   p.limb([[-.8,y-19.4],[-.6+sw*.5,y-16],[1+sw,y-13.6]],1.8,1.35,sh);hand(p,1.4+sw,y-12.4,sk,0);return}
  if(dir==='back'){legsF(p,tr,bt,{f});const y=b,sw=[1,0,-1,0][f||0];p.limb([[-3.8,y-19],[-5.4,y-15.5],[-5.2,y-12.5+sw]],1.7,1.4,sh);hand(p,-5.2,y-11+sw,sk,0);p.limb([[3.8,y-19],[5.4,y-15.5],[5.2,y-12.5-sw]],1.7,1.4,sh);hand(p,5.2,y-11-sw,sk,0);
   p.shape([[-4,y-20.4],[0,y-21.6],[4,y-20.4],[4.4,y-17],[3.4,y-11],[-3.4,y-11],[-4.4,y-17]],sh,{sw:2,s:0});p.limb([[-2.6,y-21],[1.6,y-11]],.55,.55,C.leather,{flat:1,t:1,seam:0});p.limb([[2.6,y-21],[-1.6,y-11]],.55,.55,C.leather,{flat:1,t:1,seam:0});p.row(-3,y-12,6,C.dkle,1);
   neck(p,0,y-21,sk);headMan(p.at(0,y-26,0),sk,ha,'back');p.home();return}
  // front: weight on his right hip, thumb hooked in a pocket, a seedling pot held against his ribs
  legsF(p,tr,bt,{f,a:[-1.8,-2.6],b:[2.6,4.6],db:1,r:1.8,top:-11});p.px([3,-6,4,-6],tr,1);
  const y=b;p.limb([[4,y-19.4],[6.8,y-16],[4.6,y-12.8]],1.7,1.35,sh);p.px([5,y-13],sk,2);
  p.shape([[-4.4,y-19.4],[-1.4,y-21],[2,y-21.2],[4.6,y-20.4],[4.2,y-16],[3.6,y-11],[-3,y-11],[-3.8,y-15]],sh,{sw:2,s:0});
  p.px([-1,y-21,0,y-21,1,y-21,0,y-20],sk,1).px([0,y-19,0,y-17],C.cream,2).px([1,y-18,1,y-16,0,y-15,1,y-14],sh,1).px([-3,y-13,-2,y-12],sh,1);
  p.limb([[-3.2,y-20],[-2.8,y-11]],.5,.5,C.leather,{flat:1,t:1,seam:0});p.limb([[3.6,y-20.4],[2.8,y-11]],.5,.5,C.leather,{flat:1,t:1,seam:0});p.row(-3,y-12,7,C.dkle,1);p.px([0,y-12],C.gold,3);
  // seedling
  p.limb([[-4.6,y-19],[-6.6,y-15.6],[-5,y-13.4]],1.7,1.4,sh);p.shape([[-7.6,y-17],[-2.6,y-17],[-3.6,y-12.4],[-6.6,y-12.4]],C.clay,{s:0});p.row(-8,y-18,6,C.clay,3);p.px([-3,y-18],C.clay,1);
  p.col(-6,y-21,3,C.leaf,1);p.px([-7,y-22,-8,y-22,-8,y-23],C.leaf,3).px([-5,y-22,-4,y-23,-4,y-22],C.leaf,2);hand(p,-3.4,y-14,sk,0);
  neck(p,.3,y-21,sk);headMan(p.at(.4,y-26,-.06),sk,ha,'front');p.home()},
 woman(p,dir,f){const sk=SK.tan,ha=HA.chest,to=C.cream,ov=C.teal,bt=C.leather;const y=f==null?0:by[f];
  if(dir==='back'){legsF(p,ov,bt,{f,a:[-2,-2.4],b:[2,2.4],r:2.1});p.limb([[-3.2,y-18.6],[-5,y-15.4],[-5,y-12.4]],1.4,1.1,to);hand(p,-5,y-11,sk,0);p.limb([[3.2,y-18.6],[5,y-15.4],[5,y-12.4]],1.4,1.1,to);hand(p,5,y-11,sk,0);
   p.shape([[-3.4,y-19.6],[3.4,y-19.6],[3,y-15],[3.6,y-11],[-3.6,y-11],[-3,y-15]],to,{s:0});p.shape([[-3,y-15.6],[3,y-15.6],[3.8,y-10],[-3.8,y-10]],ov,{s:0});p.limb([[-2,y-20],[1.6,y-15]],.5,.5,ov,{flat:1});p.limb([[2,y-20],[-1.6,y-15]],.5,.5,ov,{flat:1});headWoman(p.at(0,y-25,0),sk,ha,'back');p.home();return}
  // she leans on the leg away from us, can in one hand, other wrist at her hip
  legsF(p,ov,bt,{f,a:[-1.8,-4],b:[1.8,2.2],da:-1,r:1.8});p.px([-4,-4,-3,-4,1,-4,2,-4],ov,3);
  p.limb([[2.8,y-18.6],[6,y-15.4],[3.8,y-12.4]],1.4,1.15,to);p.px([4,y-12],sk,2);
  p.shape([[-3.6,y-18.8],[-1,y-20],[1.6,y-20],[3.6,y-19.4],[2.8,y-15],[3.6,y-11],[-3,y-11],[-2.6,y-15]],to,{s:0});
  p.shape([[-2,y-17.6],[1.8,y-17.8],[2.6,y-15],[3.8,y-10],[-3.4,y-10],[-2.4,y-15]],ov,{s:0,sw:2});p.limb([[-2,y-19.8],[-1.4,y-17]],.5,.5,ov,{flat:1});p.limb([[2.2,y-20],[1.4,y-17]],.5,.5,ov,{flat:1});p.px([-2,y-17,1,y-17],C.gold,3);p.row(-1,y-15,2,ov,1).px([-1,y-14,0,y-14],ov,3);
  p.px([-1,y-20,0,y-20],sk,1);
  p.limb([[-3.4,y-18],[-5.4,y-14.6],[-6.4,y-11.4]],1.4,1.05,to);hand(p,-6.6,y-10,sk,1);
  // watering can
  p.limb([[-9,y-8.4],[-7,y-10],[-4.6,y-8]],.5,.5,C.steel,{flat:1,t:1,seam:0});p.shape([[-9.4,y-8],[-4.6,y-8],[-4.2,y-3],[-9.8,y-3]],C.steel,{s:0,sw:1});p.limb([[-9.6,y-4.6],[-12.4,y-8]],.7,.6,C.steel);p.px([-14,y-9,-13,y-9,-13,y-10],C.steel,3);hand(p,-6.6,y-10,sk,1);
  neck(p,.1,y-20,sk,1.2);headWoman(p.at(-.2,y-25,.07),sk,ha,'front');p.home()},
 wizard(p,dir,f){const sk=SK.old,ro=C.violet,be=HA.white;const y=1+(f==null?0:by[f]); // stooped, robe trailing, beard to the belt, hat with a broken point
  boot(p,-2.6,0,-1,C.dkle);boot(p,2.4,0,0,C.dkle);
  p.shape([[-4,y-19],[0,y-21],[4.2,y-20],[5.6,y-14],[6.4,y-7],[8.6,-1.4],[5,-1],[2,-2],[-1,-1.2],[-5.4,-2],[-5,y-8],[-5.2,y-14]],ro,{sw:3});
  p.tone([[1,y-10],[2.4,y-10],[3.6,-1],[1.6,-1]],-1,{s:0}).tone([[-3.4,y-9],[-2.4,y-9],[-3,-1],[-4,-1]],-1,{s:0}).tone([[5,y-11],[6,y-11],[7.4,0],[6,0]],-1,{s:0});p.px([-1,-3,0,-3,1,-3,2,-4,3,-3,4,-3,5,-3,6,-3,7,-3,-2,-3,-3,-4,-4,-4,-5,-4],C.gold,2);
  p.row(-4,y-11,9,C.leather,2);p.px([1,y-10,1,y-9,2,y-8],C.leather,1).px([4,y-10,5,y-10,4,y-9,5,y-9],C.brick,2).px([4,y-11,5,y-11],C.brick,3);
  p.limb([[4.6,y-18.6],[7.4,y-15],[4.4,y-12.6]],1.9,2.3,ro);hand(p,3,y-12.6,sk,0);
  // staff and the sleeve that holds it
  p.limb([[-10.4,0],[-9.8,y-14],[-11,y-23]],.7,.7,C.wood);p.limb([[-11,y-23],[-13.4,y-26],[-12.4,y-29.4],[-9.6,y-30],[-8.6,y-28]],.7,.6,C.wood);p.shape([[-12,y-28],[-9,y-28],[-9,y-25],[-12,y-25]],['#1d5a74','#2f9cae','#69dcd6','#b8fbe6','#ffffff'],{s:0});p.px([-12,y-28],C.cream,4);
  p.limb([[-3.8,y-18.8],[-6.2,y-16],[-7.8,y-15.6]],1.9,2.5,ro);p.px([-8,y-13,-7,y-13],ro,1);hand(p,-9.6,y-16.4,sk,0);
  const h=p.at(-.6,y-23.6,.06);face(h,sk,-1,{brow:be,bt:3,old:1,mouth:0});h.px([-3,-3,1,-3],sk,1);
  h.shape([[-5,1.6],[-3.4,2.6],[-1,2.4],[2,2.6],[4.8,1],[5.2,4],[3.8,8],[1.6,12],[-.8,14.6],[-1.8,11],[-4,8],[-5.4,4.4]],be,{sw:2});h.px([-3,5,-3,6,-2,8,0,6,0,7,0,8,1,10,-1,11,2,5,2,6],be,1).px([-2,5,-1,7,1,4],be,4).px([-2,3,-1,3,0,3],be,4).px([-1,4,0,4],sk,0);
  h.px([-1,1,-2,1],sk,3).px([-2,2,-1,2],sk,2).px([4,-2,4,-1,4,0,-5,0,-5,1],be,2);
  h.shape([[-5,-3.4],[-4.4,-7],[-1.6,-11],[1.6,-13.4],[5.4,-13.4],[8.4,-10.6],[8.6,-8.6],[6,-10],[3.6,-9.4],[4.6,-6.4],[5.2,-3.4]],ro,{sw:2});h.tone([[1.6,-12],[3.4,-9],[2.4,-8.6],[.6,-10.4]],-1);
  h.shape([[-9,-2.6],[-6,-4.2],[0,-4.6],[6,-4],[9.6,-1.8],[6,-1.8],[0,-2.4],[-6,-1.6]],ro,{sw:0,sh:1});h.px([-4,-5,-3,-5,-2,-5,-1,-5,0,-5,1,-5,2,-5,3,-5,4,-5],C.gold,2).px([-1,-8,0,-8],C.gold,3).px([8,-8],C.gold,4);p.home()},
 shop(p,dir,f){const sk=SK.rosy,ha=HA.dark,sh=T('#5289a6'),ap=C.cream,tr=C.navy;const y=f==null?0:by[f];
  legsF(p,tr,C.dkle,{f,top:-9,a:[-3,-3.8],b:[3,4],r:2.7,da:-1,db:1});
  if(dir==='back'){p.limb([[-7,y-18],[-9.4,y-14],[-8.4,y-10.6]],2.3,1.7,sh);hand(p,-8.4,y-9,sk,0);p.limb([[7,y-18],[9.4,y-14],[8.4,y-10.6]],2.3,1.7,sh);hand(p,8.4,y-9,sk,0);p.shape([[-5,y-20.6],[0,y-21.6],[5,y-20.6],[8,y-15],[8.4,y-9],[5,y-6],[-5,y-6],[-8.4,y-9],[-8,y-15]],sh,{sw:3});p.row(-8,y-12,16,ap,2);p.px([-2,y-13,-3,y-13,1,y-13,2,y-13,-1,y-11,0,y-10,-2,y-10,-2,y-9,1,y-9],ap,3);
   const h=p.at(0,y-25,0);h.shape([[-5,-4],[-5,2],[-3,5],[3,5],[5,2],[5,-4],[0,-6.4]],sk,{});h.shape([[-5.4,-2],[-5,2.4],[-2,4],[2,4],[5,2.4],[5.4,-2],[3,-1],[-3,-1]],ha,{});h.tone([[-2,-5],[1,-5],[0,-3],[-2,-3]],1);p.home();return}
  // rests one forearm on his belly, a loaf under the other arm
  p.limb([[7,y-17.6],[9.8,y-13.6],[7,y-10.6]],2.3,1.8,sh);
  p.shape([[-5.6,y-19.6],[-1,y-21],[4,y-21],[7,y-19],[8.4,y-14],[8,y-9],[5,y-5.8],[-3,y-5.6],[-7.4,y-8],[-8.6,y-12.6],[-7.4,y-17]],sh,{sw:3});
  p.shape([[-4.4,y-17],[3.4,y-17.4],[5.4,y-13],[6.2,y-8],[4,y-4.2],[-3.4,y-4],[-7,y-7],[-7,y-12]],ap,{sw:2});p.limb([[-3.8,y-17],[-2.6,y-21]],.5,.5,ap,{flat:1,t:1,seam:0});p.limb([[3,y-17],[3.4,y-21]],.5,.5,ap,{flat:1,t:1,seam:0});
  p.tone([[-6,y-7.4],[0,y-5.8],[5.4,y-7.6],[4,y-4],[-3,y-4]],-1);p.px([-2,y-8,-1,y-8,0,y-8,1,y-8,2,y-8,-2,y-7,2,y-7],ap,1).px([-4,y-15,-5,y-13,-5,y-12],ap,4).px([3,y-7,4,y-8],C.brick,2);
  p.limb([[-6.4,y-12],[-10.6,y-27]],1.75,1.6,['#6b3420','#a8602a','#dc9440','#f6c56c','#ffe9a8'],{});p.px([-10,y-26,-11,y-25,-9,y-23,-10,y-22,-9,y-20,-10,y-19],C.clay,1);
  p.limb([[-6.6,y-17.8],[-9.4,y-14.6],[-9,y-11]],2.3,1.9,sh);p.px([-10,y-10,-9,y-10,-8,y-10,-9,y-9,-8,y-9],sk,2).px([-8,y-9],sk,1);
  p.limb([[8.6,y-11.6],[4.6,y-10.6]],1.9,1.6,sh);p.shape([[2,y-12.2],[4.4,y-12],[4.4,y-9.2],[1.6,y-9.6]],sk,{s:0});p.px([1,y-11],sk,3);
  const h=p.at(-.4,y-24.6,-.03);face(h,sk,-1,{w:5.2,jaw:3.6,chin:5.6,mouth:0,cheek:'#e2785f'});h.row(-4,-2,2,ha,2);h.row(1,-2,2,ha,2);h.row(-3,5,6,sk,1);h.px([-1,1,-2,1,-2,2],sk,3).px([0,2],sk,1);h.px([-4,3,-3,3,-2,3,-1,3,0,3,1,3,2,3,-5,4,-4,4,2,4,3,4],ha,2).px([-3,3,-2,3],ha,3); 
  h.px([-3,-5,-2,-6,-1,-6],sk,4);h.shape([[3.4,-4],[5.6,-3.4],[5.8,1],[4.4,1.4],[4,-1]],ha,{s:0});h.px([-6,-1,-6,0,-6,-2],ha,2).px([-3,-6,-2,-7,-1,-7,0,-7,1,-7,2,-6],ha,2).px([5,1,5,2],sk,2);p.home()},
 soldier(p,dir,f){const sk=SK.old,ha=HA.grey,co=C.army;const y=1+(f==null?0:by[f]); // upright from habit, one stiff leg, coat over his shoulders, cane
  legsF(p,T('#7d7f8c'),C.dkle,{f,a:[-1.8,-2.2],b:[2.4,4.4],db:1,r:1.8,top:-10});
  p.limb([[4.6,y-20],[6.4,y-16],[6,y-12]],1.7,1.5,co);
  p.shape([[-4.6,y-20],[-1,y-21.8],[2,y-21.8],[5.2,y-20.4],[4.8,y-15],[5.4,y-7],[6,y-4],[1,y-4.6],[.4,y-8],[-1,y-4.4],[-5,y-4.6],[-4.2,y-10],[-4.2,y-15]],co,{s:0,sw:2});
  p.limb([[.4,y-20],[.2,y-5]],.5,.5,co,{flat:1,t:0,seam:0});p.px([-1,y-18,-1,y-16,-1,y-14],C.gold,3).px([-1,y-21,-2,y-20,0,y-20,1,y-20,-3,y-19,2,y-19],co,3).px([-1,y-20,0,y-21],C.cream,2);p.row(-4,y-12,9,C.leather,1);p.px([0,y-12],C.gold,3);
  p.px([2,y-17,3,y-17],C.red,2).px([4,y-17],C.gold,3).px([2,y-16],C.gold,3).px([3,y-16],C.steel,3);p.px([3,y-9,4,y-9,-3,y-9,-2,y-9],co,1);
  p.limb([[-6.4,0],[-6.2,y-11.6]],.6,.6,C.wood);p.px([-8,y-12,-7,y-13,-6,y-13],C.wood,3);p.limb([[-4.4,y-19],[-6.8,y-16],[-6.4,y-13.6]],1.75,1.4,co);p.px([-6,y-18,-5,y-19],C.gold,2);hand(p,-6.4,y-12.4,sk,0);hand(p,6,y-10.6,sk,0);
  neck(p,.2,y-21.4,sk);const h=p.at(0,y-26.4,0);face(h,sk,-1,{w:4.4,jaw:2.8,brow:HA.white,bt:2,old:1,mouth:0});h.px([1,-1,1,1,1,2,2,3],sk,1).px([-1,1,-2,1,-2,2],sk,3).px([-4,2,3,2],sk,1).px([-1,4],sk,0);h.px([-4,3,-3,3,-2,3,-1,3,0,3,1,3,-5,4,2,4],HA.white,3).px([1,3,2,4],HA.white,1);
  h.px([4,-2,4,-1,4,0,3,-2,-5,-1,-5,-2],ha,2);
  h.shape([[-5.4,-3],[-6,-6],[-2,-7.8],[3,-7.6],[6.2,-5.6],[5.4,-2.6],[0,-3.6]],co,{s:0,sw:2});h.px([-6,-2,-5,-2,-4,-3,-3,-3,-2,-3,-1,-3],C.dkle,1).px([-2,-5],C.gold,4).px([-2,-4],C.gold,2);p.home()},
 miner(p,dir,f){const sk=SK.brown,ha=HA.black,sh=C.slate,ov=C.tanC;const y=1+(f==null?0:by[f]);
  if(dir==='back'){legsF(p,ov,C.dkle,{f,r:2.4});p.limb([[4.4,y-18.6],[6.2,y-15],[5.8,y-11.8]],1.8,1.5,sh);hand(p,5.8,y-10.4,sk,0);
   p.shape([[-4.4,y-19.8],[4.4,y-19.8],[4.4,y-15],[4,y-10.4],[-4,y-10.4],[-4.4,y-15]],sh,{s:0,sw:2});p.shape([[-4,y-14],[4,y-14],[4.2,y-9.6],[-4.2,y-9.6]],ov,{s:0});p.shape([[-3.6,y-20],[3.6,y-20],[4.2,y-13],[3,y-11.6],[-3,y-11.6],[-4.2,y-13]],C.leather,{s:0,sw:2});p.row(-3,y-17,7,C.leather,1);p.px([-2,y-16,2,y-16,-2,y-15,2,y-15],C.gold,2);p.limb([[-4,y-21.4],[4,y-21.4]],1.4,1.4,C.brick);p.px([-2,y-22,-2,y-21,2,y-22,2,y-21],C.brick,1);
   const h=p.at(0,y-26,.05);h.shape([[-4.6,-4],[-4.6,2],[-2,4.6],[2,4.6],[4.6,2],[4.6,-4]],ha,{});h.shape([[-1.6,2],[1.6,2],[1.2,8],[0,10],[-1.2,8]],ha,{});h.px([-1,5,0,5],C.brick,3);h.shape([[-5.6,-1.4],[-5.4,-5],[-2,-7.6],[2,-7.6],[5.4,-5],[5.6,-1.4]],C.mustard,{sw:2});h.row(-6,-2,13,C.mustard,3);p.home();
   p.limb([[-9.4,y-24.6],[-4.4,y-13]],.8,.8,C.wood);p.limb([[-13,y-21.6],[-10.6,y-25.4],[-6,y-26.8]],.7,1,C.steel);p.limb([[-4.4,y-18.8],[-7,y-16.4],[-5.6,y-14.6]],1.8,1.5,sh);hand(p,-5.4,y-15.4,sk,0);return}
  // boots planted, pick over her shoulder, fist on the hip
  legsF(p,ov,C.dkle,{f,a:[-2.8,-4.4],b:[2.6,3.4],da:-1,r:2.4});p.px([-5,-5,-4,-6,-4,-5],C.leather,2).px([3,-6,4,-6,3,-5],ov,1);
  p.limb([[13,y-24.8],[4,y-15]],.8,.8,C.wood);p.limb([[8.4,y-27.6],[12.4,y-26],[14.8,y-22]],.6,1.1,C.steel,{sw:1});p.limb([[14.8,y-22],[14.6,y-20]],.8,.5,C.steel);
  p.limb([[-4.4,y-19],[-8,y-15.6],[-4.6,y-12.4]],1.8,1.5,sh);
  p.shape([[-4.6,y-19.6],[-1,y-21],[2,y-21],[4.8,y-20],[4.2,y-15],[4.4,y-10],[-3.8,y-10],[-3.8,y-15]],sh,{s:0,sw:2});p.shape([[-3.6,y-13.6],[4,y-13.8],[4.6,y-9],[-4.2,y-9]],ov,{s:0,sw:2});p.row(-4,y-13,8,C.dkle,1);p.px([-2,y-12,-2,y-11],C.steel,3).px([2,y-11,2,y-10,3,y-10],ov,1);
  p.shape([[-3.6,y-20.6],[3.6,y-21],[3.4,y-18.6],[.6,y-17],[-2.4,y-17.8]],C.brick,{s:0});p.px([-1,y-18,1,y-19],C.brick,1).px([-2,y-20],C.brick,4);
  hand(p,-4.6,y-11.4,sk,0);p.limb([[4.8,y-19],[7.6,y-15.4],[6.4,y-17.6]],1.8,1.4,sh);p.shape([[5,y-19],[7.6,y-19],[7.6,y-16.6],[5,y-16.6]],sk,{s:0});p.px([6,y-18,6,y-17],sk,1);
  const h=p.at(-.2,y-25.6,-.05);h.shape([[2,-3],[5.4,-2],[5.4,3],[4,7],[2.6,8],[2,4]],ha,{});h.px([4,5,3,5],C.brick,3);face(h,sk,-1,{smile:1,cheek:'#bd6c48'});h.px([-4,3,2,3],sk,1).px([-2,1,-2,0,0,0],sk,3);h.shape([[-5,-4],[4.8,-4],[4.8,1],[3.4,-1.8],[0,-2.6],[-3,-2],[-4.8,1]],ha,{s:0});
  h.shape([[-5.4,-3],[-5.2,-5.8],[-2,-8.4],[2,-8.4],[5,-6],[5.6,-3]],C.mustard,{sw:2});h.row(-7,-3,13,C.mustard,3);h.row(-5,-2,10,ha,0);h.oval(-2,-5.4,1.7,1.7,C.steel,{});h.px([-3,-6,-2,-6,-3,-5],C.cream,4);p.home()},
 music(p,dir,f){const sk=SK.deep,ha=HA.black,co=C.plum,tr=C.dkle;const y=2+(f==null?0:by[f]); // longest legs of all, head bowed to the fiddle
  legsF(p,C.navy,C.dkle,{f,top:-15,a:[-1.6,-3.6],b:[1.4,1.6],da:-1,r:1.65});
  p.limb([[2.8,y-22.6],[6.8,y-19.6],[5.4,y-16]],1.4,1.1,co);
  p.shape([[-3.2,y-23.4],[0,y-24.6],[3,y-24],[3.2,y-19],[3.6,y-13],[5.4,y-7.4],[2.6,y-8.4],[1.2,y-12],[-.6,y-12.4],[-1.8,y-8],[-4.2,y-7],[-3.2,y-13],[-2.8,y-18]],co,{s:0,sw:2});
  p.shape([[-1.4,y-23.4],[1.4,y-23.6],[1,y-13],[-1.4,y-13]],C.mustard,{s:0,seam:1});p.px([0,y-20,0,y-18,0,y-16],C.dkle,0).px([-1,y-23,0,y-23],C.cream,3);
  neck(p,-.2,y-24,sk,1.3);const h=p.at(-1,y-29,-.16);face(h,sk,-1,{w:4.1,jaw:1.8,chin:5.2,shut:1,brow:ha,bt:0,smile:1});h.px([-1,4,0,5,-1,5],ha,2);h.shape([[-4.4,-2],[-5.4,-4.6],[-4,-7.4],[-.6,-8.8],[3,-8.2],[5.6,-5.4],[5.8,-1.6],[4.8,2],[4,-1.4],[2,-3],[-1,-3.4]],ha,{sw:2});h.px([-3,-6,-1,-7,1,-6,3,-6,-1,-5,3,-4,4,-3],ha,3).px([-2,-4,0,-5,2,-5,4,-1],ha,1);p.home();
  // fiddle on the shoulder, bow drawn long
  const vi=['#4a1a22','#9c4322','#d9752c','#f6a94a','#ffdf90'];p.shape([[-1.4,y-24],[-1.8,y-20.4],[-4,y-19.8],[-5,y-21],[-6.6,y-20.2],[-8.4,y-21],[-8.6,y-23.6],[-6.8,y-24.6],[-5,y-23.8],[-4,y-25]],vi,{s:0,seam:2});p.px([-5,y-23,-5,y-22,-3,y-22],C.dkle,0).px([-7,y-23,-3,y-24],vi,4);
  p.limb([[-8.4,y-22.4],[-13,y-23.6]],.6,.6,C.dkle,{t:2});p.px([-14,y-25,-14,y-24],C.dkle,2);
  p.limb([[-2.8,y-19.6],[-7,y-17],[-11,y-20.6]],1.4,1.1,co);hand(p,-11.4,y-22,sk,0);
  p.limb([[-7,y-28],[6.6,y-14.6]],.45,.45,C.cream,{flat:1,t:3,seam:0});hand(p,5.6,y-15,sk,0)},
 gran(p,dir,f){const sk=SK.old,ha=HA.white,dr=C.blue,sw=C.rose;const y=f==null?0:by[f]; // bent forward, shawl, stick, bun
  boot(p,-3,0,-1,C.dkle);boot(p,1.6,0,-1,C.dkle);
  p.shape([[-3,y-12],[3.4,y-13],[6,y-7],[6.8,-1.6],[2,-1],[-5.6,-1.4],[-5,y-6]],dr,{s:0,sw:2});p.tone([[2,y-10],[3,y-10],[4,0],[2.4,0]],-1,{s:0});p.px([-4,-3,-2,-3,0,-3,2,-3,4,-3,6,-3],C.cream,2);p.shape([[-4.4,y-10],[1,y-10],[1.6,-3.6],[-4.8,-3.6]],C.cream,{s:0});p.px([-3,-5,-2,-5,-1,-5],C.cream,1);
  p.limb([[-8.6,0],[-8,y-9.6]],.6,.6,C.wood);p.px([-9,y-11,-8,y-11,-7,y-10],C.wood,3);
  p.shape([[-4.4,y-15.8],[-1,y-18],[3,y-18],[5.6,y-15],[6.4,y-10],[3,y-8.4],[.4,y-7],[-2,y-9],[-5.4,y-10]],sw,{sw:2});p.tone([[-1,y-15],[1,y-14],[1,y-7],[-1,y-9]],-1);p.px([-2,y-13,2,y-12,4,y-14,3,y-10,-4,y-12],C.cream,2);p.px([-4,y-9,-2,y-8,0,y-6,2,y-7,4,y-8],sw,1);
  p.limb([[-4,y-13.6],[-6,y-11.4],[-7,y-11]],1.3,1.1,dr);hand(p,-8,y-10.4,sk,0);p.px([-1,y-11,0,y-11,0,y-10],sk,2);
  const h=p.at(-3,y-18.8,-.14);h.shape([[2.6,-6.4],[4.6,-9],[7.6,-8.4],[8.4,-5.4],[6.4,-3],[3.6,-3]],ha,{sw:2});face(h,sk,-1,{w:4.4,jaw:2.4,chin:4.6,smile:1,cheek:'#e58d78'});h.px([-4,3,3,3],sk,1);
  h.shape([[-4.8,.6],[-5.2,-3],[-3,-6],[1,-6.8],[4.4,-5],[5,-1],[4.4,1.6],[3.6,-1],[1.6,-3],[-1,-3.8],[-3.4,-2.2]],ha,{sw:2});h.px([0,-5,1,-4,2,-5,3,-3,-3,-4],ha,1);
  h.px([-3,0,-3,1,1,0,1,1],EYE).px([-2,1,-1,0,0,1,2,2,-4,2],C.gold,2).px([-1,1,-2,2],sk,3).px([-1,2],sk,1);p.home()},
 child(p,dir,f){const sk=SK.rosy,ha=HA.red,sh=C.moss,tr=C.denim;const y=f==null?0:by[f]; // up on one toe, hugging a frog jar, scarf flying
  legsF(p,tr,C.brick,{f,top:-8,a:[-1.8,-2.6],b:[1.6,3],da:-1,db:1,r:1.7});p.px([2,-4,3,-4],tr,3).px([-3,-4,-2,-4],C.mustard,2);
  p.limb([[2.6,y-13],[4.6,y-10.6],[2.6,y-8.6]],1.3,1.1,sh);p.shape([[-3,y-13.4],[2.8,y-13.6],[3,y-9],[3.4,y-6.4],[-3.2,y-6.4],[-3,y-9]],sh,{s:0});p.px([-3,y-7,-1,y-7,1,y-7,3,y-7],C.cream,2);
  p.limb([[-2.8,y-12.8],[-4.6,y-10.4],[-3.4,y-8.6]],1.3,1.1,sh);p.shape([[-3,y-11.6],[1.4,y-11.6],[1.8,y-7],[-3.4,y-7]],['#2b4c62','#5f9fae','#9bd6d2','#d0f4e6','#ffffff'],{s:0,seam:2});p.row(-3,y-12,5,C.gold,3);p.px([-1,y-8,-2,y-8,0,y-8,-1,y-9],C.leaf,2).px([-2,y-9,0,y-9],C.leaf,4);hand(p,-3,y-8,sk,0);hand(p,2,y-8,sk,0);
  p.shape([[2,y-14.6],[5,y-15],[8,y-13.6],[9,y-10.6],[7,y-11.4],[5,y-11.6],[2.6,y-12.4]],C.teal,{s:0});p.px([8,y-11,6,y-13],C.cream,2);
  const h=p.at(0,y-18.6,.1);face(h,sk,-1,{w:4.5,jaw:2.4,chin:4.4,smile:1,cheek:'#e67e62',brow:ha,bt:1});h.px([-4,1,0,1,3,2],sk,1);
  h.shape([[-5,.4],[-5.8,-3],[-4.4,-5.4],[-4.8,-7.6],[-2.2,-6.8],[-.4,-9.4],[1,-7.2],[3.8,-8],[4,-5.8],[6.4,-4.4],[5.2,-2],[5.4,1.4],[4,1],[3.4,-1.6],[1.4,-1.8],[.4,-3],[-1.4,-1.6],[-2.4,-3],[-3.8,-1.4]],ha,{s:0,sw:2});h.px([-3,-5,-2,-6,0,-6,-4,-3],ha,4).px([1,-4,2,-5,3,-3,-1,-4],ha,1);p.home();p.row(-3,y-14,6,C.teal,2);p.row(-2,y-13,5,C.teal,1);p.px([-3,y-14,-2,y-14],C.teal,3)},
 hunter(p,dir,f){const sk=SK.tan,ha=HA.black,co=C.moss,fur=HA.chest;const y=1+(f==null?0:by[f]); // a barn door of a man
  p.shape([[6,y-22],[9.6,y-24],[10.4,y-14],[7,y-12]],C.leather,{s:0});p.px([7,y-26,7,y-25,9,y-27,9,y-26,8,y-25,10,y-25],C.cream,3).px([7,y-24,9,y-25],C.brick,2);
  legsF(p,C.brownC,C.dkle,{f,a:[-3.2,-5.4],b:[3.2,4],da:-1,r:2.7});p.px([-6,-4,-5,-4,-4,-4,3,-4,4,-4,5,-4],fur,2);
  p.limb([[7.4,y-19.4],[9.4,y-15],[7.6,y-10.6]],2.4,1.9,co);hand(p,7.6,y-9,sk,-1);
  p.shape([[-7.8,y-19],[-4,y-21.4],[3.6,y-21.8],[7.8,y-20],[7.2,y-14],[5.8,y-6.6],[2,y-7.4],[-5,y-6.8],[-6,y-13]],co,{sw:3,s:0});p.row(-6,y-11,12,C.leather,2);p.px([-1,y-11,-2,y-11],C.gold,3).px([-5,y-10,-5,y-9,-4,y-10,-4,y-9,-4,y-8],C.leather,1).px([0,y-9,1,y-8,3,y-9],co,1);p.limb([[-5.6,y-20],[5,y-11.4]],.8,.8,C.leather,{flat:1,t:1,seam:0});
  p.shape([[-7.6,y-20],[-4,y-22.8],[4,y-23],[7.6,y-21],[6.6,y-18.6],[4,y-19.4],[1,y-17.4],[-1.6,y-18.6],[-4,y-17.4],[-6.4,y-18]],fur,{s:0});p.px([-5,y-19,-2,y-20,2,y-19,5,y-20,-3,y-21],fur,3).px([-4,y-19,0,y-19,4,y-21],fur,1);
  // bow, taller than his chest, held out as a staff
  p.limb([[-9,y-29],[-12.4,y-23],[-11.4,y-16.6],[-12.4,y-10],[-9,y-3.4]],.6,.6,C.wood,{sw:0});p.limb([[-9,y-29],[-9,y-3.4]],.4,.4,C.cream,{flat:1,t:2,seam:0});
  p.limb([[-7.4,y-18.8],[-9.8,y-15],[-11,y-15.6]],2.3,1.8,co);p.px([-11,y-15,-10,y-15],C.leather,1);p.shape([[-13.4,y-18],[-10.6,y-18],[-10.6,y-15],[-13.4,y-15]],sk,{s:0});p.px([-12,y-17,-12,y-16],sk,1);
  neck(p,0,y-21,sk,2);const h=p.at(-.6,y-26,.04);face(h,sk,-1,{w:4.8,jaw:3,brow:ha,bt:0,mouth:0});h.shape([[-5,1],[-3,3],[-2,2.6],[.6,2.6],[2,3],[4.8,.4],[4.8,4],[2.6,7.4],[-1,8.4],[-3.8,6.4]],ha,{sw:2});h.px([-1,4,0,4],sk,1).px([-2,5,0,6,2,5],ha,3);h.px([-1,1,-2,1,-2,2],sk,3);
  h.shape([[-4.8,-1.4],[-5.6,-4.4],[-3.4,-7.4],[1,-8],[4.8,-6.4],[5.8,-3],[5.6,2],[4.4,1],[4,-2.4],[1,-4],[-2,-3.6]],ha,{sw:2});h.px([-3,-6,-1,-7,0,-6,2,-6],ha,3).px([1,-5,3,-4],ha,1);h.px([-1,-2,1,-3],sk,1).px([2,-1,2,2],sk,3);p.home()}
};
const headMan=(h,sk,ha,dir)=>{
 if(dir==='back'){h.shape([[-4,-2],[4,-2],[4,2],[2,3.4],[1.8,6],[-1.8,6],[-2,3.4],[-4,2]],sk,{s:0,t:2,bot:0});h.px([-2,4,-1,4,0,4,1,4],sk,1);h.shape([[-5.4,-1],[-6,-4],[-4.6,-6],[-5,-8],[-2,-7.6],[0,-9.2],[2,-8.2],[4.4,-8.8],[4.8,-6.4],[6.4,-5],[5.4,-1],[4,1.6],[3,.8],[1.6,2.8],[0,1.4],[-1.6,2.8],[-2.8,1],[-4,1.8]],ha,{s:0,sw:2});h.px([-4,-4,-3,-5,-3,-6,-1,-7,0,-7,-1,-6,2,-7],ha,3).px([1,-5,0,-4,1,-3,0,-2,-2,-1,3,-3,2,-1,-2,-2],ha,1);h.px([-6,0,5,0],sk,2);return}
 if(dir==='side'){h.shape([[-3,-4],[4,-4],[4,-.6],[5.2,1.4],[4,2.2],[3.8,4],[2,5],[-1,4],[-3,2]],sk,{s:0,lit:0});h.px([2,0,2,1],EYE).px([2,-2,3,-2],ha,1).px([3,3],sk,1).px([-1,0,-1,1],sk,1).px([0,3,1,4],sk,1);h.shape([[4.8,-2.6],[4.6,-6],[2,-8.2],[-2,-8.4],[-5,-6.4],[-6,-2.6],[-5,1.4],[-3,3.4],[-2,1],[-.6,-1],[.6,-1.6],[2,-3.4]],ha,{s:0,sw:1});h.px([-2,-6,-1,-7,0,-7,1,-6,-3,-5],ha,3).px([-3,-2,-4,0,0,-4,-2,-3],ha,1);return}
 face(h,sk,-1,{});h.px([-4,-1,-3,-1],ha,1).px([1,-1,2,-1],ha,1);h.px([-3,3,-2,5,-1,5,0,5,1,5,2,4,3,3],sk,1); // stubble
 h.shape([[-4.4,-.4],[-5.6,-2],[-6,-4.6],[-4.6,-6],[-5,-8],[-2.4,-7.6],[-.6,-9.2],[1.6,-8.2],[4,-9],[4.6,-7],[6.8,-5.8],[5.8,-3.6],[6,-1],[5,1.6],[4,.8],[3.8,-2],[2.6,-3.4],[1.4,-1.8],[-.2,-3.4],[-2.4,-1.8],[-3.2,-3.4]],ha,{s:0,sw:2});h.px([-4,-4,-4,-5,-3,-5,-3,-6,-1,-7,0,-7,2,-7,-1,-6],ha,3).px([-3,-7],ha,4).px([0,-5,1,-6,3,-5,4,-4,0,-4],ha,1);h.px([4,1,4,2],sk,2)};
const headWoman=(h,sk,ha,dir)=>{const sc=C.brick;
 if(dir==='back'){h.shape([[-5,-3],[-3,-6.8],[2,-7],[5,-4],[5.2,1],[3.6,4],[-3.6,4],[-5.2,1]],ha,{sw:2});h.shape([[-5,-3],[-3,-6.8],[2,-7],[5,-4],[5,-1.6],[0,0],[-5,-1.6]],sc,{sw:2});h.shape([[-1.6,2],[1.8,2],[2.4,7],[.6,11],[-1,8]],ha,{});h.px([0,4,0,6,-1,5],ha,3);h.row(-1,2,3,sc,3);return}
 h.shape([[2.6,0],[5.4,0],[6.4,4],[5.4,8.6],[3.4,10],[3.2,6],[2,3]],ha,{sw:1});h.px([4,3,4,5,5,6,4,8],ha,3).px([3,4,5,4],ha,1);
 face(h,sk,-1,{w:4.3,jaw:1.9,brow:ha,bt:1,cheek:'#dd7f58'});h.px([-1,4,-2,4],'#b0483f');
 h.shape([[-4.4,1.4],[-5.4,-2],[-4,-5],[0,-6.4],[4,-5],[5.4,-1],[5,2.6],[3.8,2.4],[3.4,-1],[1.4,-2.8],[-1.2,-2.6],[-3.4,-1.4]],ha,{s:0,sw:1});h.px([-3,-3,-2,-4,-4,-1],ha,3).px([0,-3,1,-3],ha,1);
 h.shape([[-5.2,-3.6],[-3.6,-6.8],[.4,-8],[4.2,-6.4],[5.8,-2.6],[4.6,-2.2],[2,-4.6],[-1.6,-4.8],[-4.2,-2.8]],sc,{s:0,sw:1});h.px([-3,-6,0,-6,2,-7,3,-5],C.cream,3).px([6,-3,7,-4,7,-3,6,-2,7,-1],sc,2)};
const ORDER=['man','woman','wizard','shop','soldier','miner','music','gran','child','hunter'];
return{ORDER,draw(n,dir='front',f=null){const p=new Pen();WHO[n](p.home(),dir,f);return p.bake()}}})();
