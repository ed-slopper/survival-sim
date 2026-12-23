'use strict';
// ---------- STYLE D, "Storybook ink". Long, stooped, wobbling people out of an old illustrated book, 44 to 56 px, drawn by code.
// Needs only hex/mix/vnoise/hash2 from core.js. StyleD.draw(name,dir,frame) hands back {w,h,ox,oy,data:ImageData}. dir: 'front','back','side' (side walks to the left).
const StyleD=(()=>{
const INK='#24122e';
// a wash: [ink-soaked, shade, colour, thin wash where the paper shows]
const W=(h,p=.3)=>[mix(h,INK,.72),mix(h,'#3c1c52',.46),h,mix(h,'#ffe9b8',p)];
const SK={pale:['#6b3040','#c07a6c','#efb994','#ffe0b8'],rose:['#6b2638','#bf6557','#ee9f7c','#ffd0a4'],tan:['#54243a','#9c5a48','#d0905e','#f2bd84'],brown:['#36162c','#6c3b34','#a0643f','#c98e5a'],deep:['#260f26','#573036','#86523c','#b57c52'],old:['#6a3448','#b27d74','#dcb094','#f8dcb6']};
const C={rust:W('#c4472f'),ox:W('#8e2f3c'),ochre:W('#d9982f'),straw:W('#eac05a'),bottle:W('#2f7253'),moss:W('#7c8c3a'),indigo:W('#4a5aa2'),night:W('#3a3f70'),plum:W('#7d4384'),slate:W('#6c7690'),bone:['#6b5058','#b79f92','#eadcb8','#fff6da'],bark:W('#8a5836'),umber:W('#5e4038',.2),coal:W('#40354c',.18),teal:W('#2f8c8c'),pink:W('#d4778a'),brass:['#5a2c24','#a8691f','#ebb23c','#ffe48c'],steel:['#2a2440','#686a88','#a6aebc','#e4e8e0'],leaf:['#143528','#2d6e38','#58a63e','#a6d858'],glow:['#a04a1c','#f09a2c','#ffd45c','#fff8cc'],white:['#645874','#a79fb8','#dfdce2','#fffdf4']};
class Quill{
 constructor(seed=1,w=88,h=80){this.w=w;this.h=h;this.ox=w>>1;this.oy=h-8;const n=w*h;this.m=new Array(n).fill(null);this.t=new Int8Array(n);this.id=new Int16Array(n);this.k=0;this.s=seed;this.at(0,0)}
 at(x,y,a=0){this.dx=x;this.dy=y;this.a=a;this.ca=Math.cos(a);this.sa=Math.sin(a);return this}
 home(){return this.at(0,0)}
 g(x,y){return[this.dx+x*this.ca-y*this.sa,this.dy+x*this.sa+y*this.ca]}
 // lay a wash. The dark side is a second wash pulled in from the right, its edge broken into pen hatching
 lay(ins,mat,o={}){const{w,h,m,t,id}=this,me=++this.k,sw=o.sw===undefined?2:o.sw,sy=o.sy===undefined?sw*.4:o.sy,L=[];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(ins(x+.5-this.ox,y+.5-this.oy))L.push([x,y]);
  const S=new Set(L.map(([x,y])=>y*w+x)),has=(x,y)=>S.has(Math.round(y)*w+Math.round(x)),base=o.t===undefined?2:o.t;
  // the pen line where this lies over something else: strong right and below, wandering on the left
  if(o.seam!==0)for(const[x,y]of L)for(const[a,c]of[[1,0],[0,1],[-1,0],[0,-1]]){const X=x+a,Y=y+c,i=Y*w+X;if(S.has(i)||!m[i])continue;const n=vnoise(X/3.1+this.s*7,Y/3.1);if((a>0||c>0)&&n>.2||n>.52)t[i]=0;else t[i]=Math.min(t[i],1)}
  for(const[x,y]of L){const i=y*w+x;let v=base;if(!o.flat){if(!has(x+sw,y+sy))v=base-1;else if(sw>1&&!has(x+sw+(o.hw||2),y+sy)&&(x+y)%(o.hatch||3)===0)v=base-1;else if(!has(x-1,y)&&has(x+2,y)&&vnoise(y/4+this.s,me)>.35)v=base+1}m[i]=mat;t[i]=Math.max(0,Math.min(3,v));id[i]=me}
  this.last=me;return this}
 path(pts,s=1){let P=pts.map(p=>this.g(p[0],p[1]));if(s){const q=[],n=P.length;for(let i=0;i<n;i++){const a=P[(i+n-1)%n],b=P[i],c=P[(i+1)%n],d=P[(i+2)%n];for(let k=0;k<6;k++){const u=k/6,f=j=>.5*(2*b[j]+(c[j]-a[j])*u+(2*a[j]-5*b[j]+4*c[j]-d[j])*u*u+(3*b[j]-a[j]-3*c[j]+d[j])*u*u*u);q.push([f(0),f(1)])}}P=q}
  return(x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}}
 shape(pts,mat,o={}){return this.lay(this.path(pts,o.s===undefined?1:o.s),mat,o)}
 limb(pts,r0,r1,mat,o={}){const P=pts.map(p=>this.g(p[0],p[1])),n=P.length-1;return this.lay((x,y)=>{for(let i=0;i<n;i++){const a=P[i],b=P[i+1],dx=b[0]-a[0],dy=b[1]-a[1],u=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1))),r=r0+(r1-r0)*(i+u)/n;if((x-a[0]-dx*u)**2+(y-a[1]-dy*u)**2<=r*r)return true}return false},mat,{sw:1,...o})}
 each(pts,fn,o={}){const f=this.path(pts,o.s===undefined?1:o.s),{w,h,m,id}=this;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(m[i]&&(o.all||id[i]===(o.id||this.last))&&f(x+.5-this.ox,y+.5-this.oy))fn(i,x,y)}return this}
 shade(pts,o={}){return this.each(pts,(i,x,y)=>{if(o.hatch?(x+y)%o.hatch===0:1)this.t[i]=o.set===undefined?Math.max(1,this.t[i]-1):o.set},o)}
 // a pen stroke, one pixel, skipping where the nib lifts. t:0 is ink on whatever is there
 pen(pts,o={}){const P=pts.map(p=>this.g(p[0],p[1]));for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],n=Math.max(1,Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))));for(let k=0;k<=n;k++){const x=Math.floor(a[0]+(b[0]-a[0])*k/n+this.ox),y=Math.floor(a[1]+(b[1]-a[1])*k/n+this.oy),j=y*this.w+x;if(o.gap&&hash2(x+this.s*3,y)<o.gap)continue;if(o.mat){this.m[j]=o.mat;this.t[j]=o.t===undefined?2:o.t;this.id[j]=this.last}else if(this.m[j])this.t[j]=o.t||0}}return this}
 px(l,mat,t=2){for(let i=0;i<l.length;i+=2){const[a,b]=this.g(l[i]+.5,l[i+1]+.5),k=Math.floor(b+this.oy+1e-6)*this.w+Math.floor(a+this.ox+1e-6);if(mat){this.m[k]=mat;this.t[k]=t;this.id[k]=this.last}else if(this.m[k])this.t[k]=t}return this}
 // the outer line: swells on the dark side, thins and breaks into colour on the lit side
 bake(){const{w,h,m,t,s}=this,d=new ImageData(w,h),on=(x,y)=>x>=0&&y>=0&&x<w&&y<h?m[y*w+x]:null,put=(x,y,c)=>{const k=(y*w+x)*4,q=hex(c);d.data[k]=q[0];d.data[k+1]=q[1];d.data[k+2]=q[2];d.data[k+3]=255};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(m[i]){let c=typeof m[i]==='string'?m[i]:m[i][t[i]];if(t[i]===2&&typeof m[i]!=='string'){const v=vnoise(x/4.3+s*5,y/3.7);if(v>.68)c=mix(c,m[i][3],.3);else if(v<.27)c=mix(c,m[i][1],.22)}put(x,y,c);continue}
   const u=on(x,y-1),l=on(x-1,y),r=on(x+1,y),b=on(x,y+1),n=vnoise(x/4+s*9,y/4+s);
   if(u||l){put(x,y,INK);continue}
   if(r||b){const q=r||b;if(typeof q!=='string'){if(n>.7)continue;if(n>.46){put(x,y,mix(q[0],q[1],.5));continue}}put(x,y,INK);continue}
   if(on(x-1,y-1)&&n>.42||on(x-2,y)&&n>.74||on(x,y-2)&&n>.8)put(x,y,INK)}
  return{w,h,ox:this.ox,oy:this.oy,data:d}}
}
// ---------- parts
// long shoe, toe to the left when d<0
const shoe=(p,x,y,d,mat,o={})=>p.shape(d<0?[[x+1.4,y-3],[x-1,y-3],[x-1.6,y-1.8],[x-4.6,y-1.4],[x-5,y],[x+1.6,y]]:[[x-1.4,y-3],[x+1,y-3],[x+1.6,y-1.8],[x+4.6,y-1.4],[x+5,y],[x-1.6,y]],mat,{s:0,sw:1,...o});
const leg=(p,pts,mat,sh,d,o={})=>{const e=pts[pts.length-1];p.limb(pts.map((q,i)=>i===pts.length-1?[q[0],q[1]-2.6]:q),o.r||1.35,o.r1||1.05,mat,{t:o.t});shoe(p,e[0],e[1],d,sh,{t:o.t})};
// wiry hand: a small palm, then fingers as strokes. l: list of finger lines from the palm
const hand=(p,x,y,sk,l=[[[-1,1],[-2,3]],[[0,1],[0,3]],[[1,0],[1,2]]])=>{p.shape([[x-1.2,y-1.4],[x+1.2,y-1.4],[x+1.4,y+1],[x-1.2,y+1]],sk,{s:0,sw:1});for(const f of l)p.pen(f.map(q=>[x+q[0],y+q[1]]),{mat:sk,t:2});if(l.length>1){const f=l[l.length-1];p.pen(f.map(q=>[x+q[0],y+q[1]]),{mat:sk,t:1})}};
// head in three-quarter view looking left. nose: length; the eye is one tired stroke
const head=(p,sk,o={})=>{const n=o.nose===undefined?4:o.nose,d=o.drop||0,c=o.chin||0,w=o.w||0;
 p.shape([[-3-w,-6],[2+w,-6.4],[4+w,-3],[4+w,1],[2.6+w*.6,4+c],[-.6,6+c],[-3-w*.6,5+c],[-3.4-w,2.6],[-3.4-w,-2]],sk,o.young?{sw:1,sy:0}:{sw:2,hw:1});
 p.shape([[-2,-2.4],[-3.4-w,-1.8],[-3.2-w-n,.9+d],[-3-w-n,2+d],[-2.4-w-n*.4,2+d*.5],[-2,1.6]],sk,{s:0,sw:0,sy:1,seam:0,t:3});
 p.px([-3-w,2,-3-w,3,-2,1,-2,0],sk,1).px([-2,2],sk,o.young?1:0);
 if(o.red)p.px([-3-w-n|0,1+d|0,-2-w-n|0,1+d|0],o.red,2);
 // eyes: lid stroke, a bag beneath
 const e=o.ey===undefined?-1:o.ey;if(o.dots)p.px([0,e,0,e+1,-3-w,e,-3-w,e+1],INK);else{p.pen([[-.6,e+.4],[1.6,e+.4],[2.4,e+1.4]],{mat:INK});if(!o.young)p.px([0,e+2,1,e+2],sk,1);p.px([-3-w,e,-4-w,e],INK)}
 if(o.brow)p.pen([[-.4,e-2.2+(o.bup||0)],[2.6,e-1.6]],{mat:o.brow,t:o.bt||1}).px([-3-w,e-2],o.brow,o.bt||1);
 if(o.mouth!==0)p.pen(o.smile?[[-2.6,3.6],[-1,4.4],[1.4,3.2]]:[[-2.6,4],[.6,3.8]],{t:o.young&&!o.dark?1:0});
 if(o.ear!==0){p.shape([[3+w,-1.4],[5.4+w,-2],[5.4+w,1.4],[3.4+w,2]],sk,{sw:1});p.px([4+w,0],sk,1)}
 if(o.lines)p.px([-1,3,2,2,3,3,1,-4,-1,-4],sk,1);if(o.cheek)p.px(o.lines?[1,2,2,2,1,3]:[1,2],o.cheek,2)};
const by=[0,-1,0,-1];
// four walking frames to the left: long scissoring stride, the back heel hanging
const stride=(p,f,mat,sh,o={})=>{const h=o.h||-24,F=[[[-4.5,-13],[-8,0],.12],[[-1.6,-12],[-.6,0],0],[[1,-12],[7,-1.4],-.5],[[-4,-13],[3,-4.6],-.7]];const L=(k,back)=>{const[kn,ft,a]=F[k];p.limb([[0,h],kn,[ft[0],ft[1]-2.6]],1.5,1.05,mat,{t:back?1:2});p.at(ft[0],ft[1],a);shoe(p,0,0,-1,sh,{t:back?1:2});p.home()};L((f+2)%4,1);L(f%4,0)};
const patch=(p,x,y,mat)=>{p.shape([[x,y],[x+3,y-.4],[x+3.2,y+3],[x+.2,y+3]],mat,{s:0,flat:1,seam:0});p.px([x-1|0,y|0,x+3|0,y+3|0,x-1|0,y+2|0],mat,0)};
const WHO={
 man(p,dir,f){const sk=SK.pale,ha=C.bark,co=C.rust,tr=C.night,sc=C.ochre;const y=f==null?0:by[f];
  if(dir==='back'){leg(p,[[-1.8,-22],[-2.6,-11],[-2.6,f===1?-2:0]],tr,C.umber,-1);leg(p,[[1.8,-22],[2.4,-11],[2.8,f===3?-2:0]],tr,C.umber,1);
   p.limb([[-4,y-35],[-6.6,y-28],[-6,y-22]],1.7,1.4,co);hand(p,-6,y-19.6,sk);p.limb([[4,y-35],[6.6,y-28],[6.4,y-22]],1.7,1.4,co);hand(p,6.4,y-19.6,sk);
   p.shape([[-4.6,y-36],[0,y-38],[4.6,y-36],[4.4,y-26],[6.6,y-14],[2,y-12.6],[.4,y-17],[-1.4,y-12.4],[-6,y-13.4],[-4.4,y-26]],co,{sw:3});p.pen([[0,y-34],[.4,y-20]],{gap:.3});p.pen([[-3,y-26],[3,y-26]]);patch(p,2,y-22,C.ox);
   const h=p.at(.4,y-43,.08);h.shape([[-3.4,-4],[3.4,-4],[3.6,2],[1.6,6],[-1.6,6],[-3.6,2]],sk,{});h.px([-5,0,4,0],sk,2);hairMan(h,ha,1);p.home();p.shape([[-4,y-39],[4,y-39],[4.4,y-36.4],[-4.4,y-36.4]],sc,{});p.shape([[1,y-37],[4,y-37],[5,y-27],[2.4,y-26]],sc,{});p.pen([[3,y-29],[5,y-29]]);return}
  if(dir==='side'){stride(p,f||0,tr,C.umber);const w=[2.5,0,-2.5,0][f||0];p.limb([[.4,y-34],[1.6+w,y-28],[-.4+w*2,y-23]],1.5,1.2,co,{t:1});
   p.shape([[-2.6,y-35],[1,y-37.4],[4,y-34],[4.4,y-26],[7.4,y-14],[3,y-13],[-1.6,y-14.6],[-3.4,y-24]],co,{sw:3});p.pen([[-2,y-24],[4,y-24.6]]);p.limb([[1,y-34],[1.2-w,y-27.6],[-1.6-w*2,y-23]],1.7,1.4,co);hand(p,-2-w*2,y-21,sk);
   const h=p.at(-3.4,y-43.4,-.1);head(h,sk,{nose:3.4,brow:ha,smile:1,young:1});hairMan(h,ha);p.home();p.shape([[-5,y-37.6],[1.6,y-38.6],[3,y-35.6],[-3.6,y-34.6]],sc,{});p.shape([[2,y-37],[7,y-36],[11,y-32.6],[9.6,y-31],[6,y-33.6],[2,y-34.4]],sc,{});return}
  leg(p,[[1.4,-22],[2,-11],[4.6,0]],tr,C.umber,1);leg(p,[[-1.4,-22],[-2.8,-11.6],[-1.6,0]],tr,C.umber,-1);p.px([-3,-11,-2,-10],tr,1);
  p.limb([[3.8,y-34],[7.8,y-28],[4.6,y-23]],1.8,1.5,co);
  p.shape([[-4,y-34],[-.6,y-37],[3,y-37],[5.4,y-33],[4.6,y-25],[6.6,y-15],[8,y-12],[3,y-13],[1.4,y-17],[-.4,y-13],[-5.4,y-12.4],[-4.4,y-20],[-3.4,y-27]],co,{sw:3});
  p.pen([[-1.4,y-34],[-.8,y-24],[0,y-17]],{gap:.12});p.px([1,y-29,1,y-25],C.brass,3);p.pen([[2.6,y-24],[5,y-24.4]]);p.shade([[1,y-24],[3,y-24],[5,y-14],[3,y-14]],{hatch:2,s:0});patch(p,-4,y-20,C.ox);
  p.limb([[-3.4,y-33],[-6.6,y-27.4],[-9.6,y-28.6]],1.7,1.4,co);hand(p,-11.4,y-29,sk,[[[-1,0],[-3,-1]],[[-1,1],[-3,0]],[[1,-1],[1,-2]]]);
  p.shape([[-13,y-32.4],[-10,y-32.6],[-10,y-30],[-13,y-30]],C.umber,{s:0});p.pen([[-11.4,y-33],[-11,y-37]],{mat:C.leaf,t:1});p.px([-13,y-38,-14,y-39,-13,y-39,-10,y-39,-9,y-40,-10,y-40],C.leaf,3).px([-12,y-38,-10,y-38],C.leaf,2);
  const h=p.at(-1.4,y-43.8,-.1);head(h,sk,{nose:3.4,brow:ha,smile:1,young:1});hairMan(h,ha);p.home();
  p.shape([[-4,y-37.4],[1,y-37],[4.4,y-38.4],[4.6,y-35.6],[1,y-34],[-4,y-34.6]],sc,{});p.shape([[1.4,y-36.4],[4.2,y-36.4],[6.2,y-28],[5.6,y-23],[3,y-23.4],[3,y-29]],sc,{});p.pen([[3.2,y-26.4],[6,y-26.4]]).px([3,y-23,5,y-23],sc,1)},
 woman(p,dir,f){const sk=SK.tan,ha=C.ox,co=C.bottle,sk2=C.ochre;const y=f==null?0:by[f];
  leg(p,[[1,-16],[1.6,-9],[2.6,0]],C.coal,C.bark,1);leg(p,[[-1.4,-16],[-2.4,-9],[-3.6,0]],C.coal,C.bark,-1);
  if(dir==='back'){p.shape([[-3,y-27],[3,y-27],[6.4,y-10],[4,y-8.4],[1,y-10],[-2,y-8.4],[-6,y-9.6]],sk2,{sw:3});p.pen([[-1,y-22],[-2,y-10]],{gap:.2});p.limb([[-3.4,y-32],[-6.6,y-27],[-5,y-21]],1.4,1.2,co);hand(p,-5,y-19,sk);p.limb([[3.4,y-32],[6,y-27],[5.4,y-21]],1.4,1.2,co);hand(p,5.4,y-19,sk);
   p.shape([[-3.8,y-33.4],[0,y-35],[3.8,y-33.4],[3,y-26],[5,y-19],[-5,y-19],[-3,y-26]],co,{sw:2});p.pen([[-3,y-26],[3,y-26]]);p.shape([[-2,y-41],[2.6,y-41],[2.4,y-30],[1.4,y-23],[-.4,y-22],[-.4,y-30]],ha,{});p.pen([[0,y-34],[1.6,y-32]]);p.pen([[0,y-30],[1.6,y-28]]);p.at(.4,y-41,.1);hatWoman(p);p.home();return}
  // hoe held like a walking pole
  p.limb([[-10,0],[-10.6,y-44]],.6,.6,C.bark);p.shape([[-10,y-46],[-11,y-42.6],[-15.4,y-41],[-15.8,y-42.6]],C.steel,{s:0});
  p.shape([[-2.6,y-27],[3,y-27],[5,y-18],[8,y-9],[4.4,y-7.4],[1.4,y-9.4],[-1.6,y-7.4],[-5.6,y-8.6],[-4.6,y-17]],sk2,{sw:3});p.pen([[-1,y-20],[-2,y-10]],{gap:.2});p.pen([[2,y-19],[3.4,y-9]],{gap:.2});p.px([-5,y-10,-3,y-9,0,y-10,3,y-9,6,y-10],C.ox,2);
  p.limb([[3.2,y-32],[7,y-27],[4,y-22.6]],1.5,1.2,co);
  p.shape([[-3.8,y-32.6],[-.6,y-35],[2.4,y-34.8],[4.4,y-31.6],[3,y-26],[5.6,y-18.6],[1.6,y-19.4],[-.6,y-22],[-4.6,y-18.4],[-2.8,y-26]],co,{sw:2});p.pen([[-1.2,y-32],[-.8,y-23]],{gap:.1});p.pen([[-2.6,y-26],[3,y-25.6]]);hand(p,4,y-21.6,sk,[[[-1,0],[-2,1]]]);
  p.shape([[-3,y-24.6],[1,y-24.4],[1.4,y-12],[-4,y-11.6]],C.bone,{s:0});p.pen([[-2.6,y-19],[0,y-19]],{t:1});p.pen([[-2.6,y-18],[-2.4,y-16],[0,y-16]],{t:1});
  p.shape([[2,y-41],[5.4,y-39],[6.4,y-33],[5.4,y-27.6],[4,y-26],[3.6,y-33]],ha,{sw:1});p.pen([[4,y-35],[6,y-34]]);p.pen([[4,y-31],[6,y-30]]);p.px([4,y-26,5,y-26],C.pink,2);
  p.limb([[-3.2,y-31.6],[-6.6,y-27],[-9.4,y-28.6]],1.5,1.2,co);hand(p,-10.4,y-29,sk,[[[1,-1],[1,-3]],[[-1,1],[-1,2]]]);
  p.limb([[.4,y-37],[.4,y-34]],1.2,1.3,sk,{t:1});const h=p.at(-.6,y-40.8,.04);head(h,sk,{nose:2.4,smile:1,cheek:C.pink,young:1});h.shape([[1,-6],[4.6,-5],[5,1],[3.6,3],[3,-1.4],[0,-3.4],[-3.6,-3],[-3.4,-6]],ha,{s:0,sw:1});h.at(-.2,y-46,.14);hatWoman(p);p.home()},
 wizard(p,dir,f){const sk=SK.old,ro=C.indigo,be=C.white;const y=f==null?0:by[f];const B=dir==='back';
  if(B){leg(p,[[-1,-8],[-2,-4],[-3,0]],C.coal,C.umber,-1);leg(p,[[2,-8],[2,-4],[3,0]],C.coal,C.umber,1);p.limb([[10,0],[10.6,y-20],[9.6,y-40]],.65,.6,C.bark);p.limb([[9.6,y-40],[12.6,y-43],[14.6,y-40.6]],.6,.5,C.bark);lamp(p,14.6,y-39);
   p.limb([[4,y-32],[8,y-28],[9.6,y-26]],2,2.6,ro);hand(p,10.4,y-27,sk,[[[0,1],[0,2]]]);p.shape([[-5,y-32],[-2,y-36.6],[3,y-36],[5.4,y-30],[5.6,y-18],[9,y-4],[5,y-5],[2,y-2.6],[-1,y-5],[-5,y-2.6],[-8,y-5],[-6.4,y-18]],ro,{sw:4});p.pen([[-2,y-28],[-3,y-8]],{gap:.25});p.pen([[2,y-26],[3,y-7]],{gap:.25});p.px([-4,y-14,3,y-18,-1,y-24,5,y-10],C.brass,3);p.at(-1.4,y-38,-.06);p.shape([[-4,-2],[4,-2],[5,4],[2,8],[0,5],[-3,8],[-5,3]],be,{sw:2});hatWiz(p);p.home();return}
  leg(p,[[-1,-8],[-2,-4],[-3.4,0]],C.coal,C.umber,-1);leg(p,[[3,-8],[3.4,-4],[3,0]],C.coal,C.umber,-1);
  p.limb([[-13,0],[-12,y-20],[-13,y-41]],.65,.6,C.bark);p.limb([[-13,y-41],[-16,y-44],[-18,y-41.4]],.6,.5,C.bark);lamp(p,-18,y-39.6);
  // robe hangs from a humped back
  p.shape([[-5.4,y-30],[-2.4,y-34],[2,y-37],[6.6,y-35],[8.4,y-29],[7,y-19],[8.6,y-9],[12.6,y-3.4],[8,y-4.6],[5,y-2.4],[1.6,y-5],[-2,y-2.6],[-6,y-4.4],[-5.4,y-14],[-4.4,y-22]],ro,{sw:4});p.pen([[3,y-22],[4,y-6]],{gap:.22});p.pen([[6,y-20],[7,y-7]],{gap:.22});p.px([4,y-27,6,y-23,5,y-13,0,y-9,8,y-7,-3,y-8],C.brass,3);
  p.limb([[5,y-31],[8.4,y-24],[4,y-20]],2.2,2.8,ro);hand(p,1.6,y-19.6,sk,[[[-1,0],[-3,1]],[[-1,1],[-3,2]]]);
  p.limb([[-3.6,y-29.6],[-7.6,y-24],[-10,y-25]],2,2.8,ro);p.shade([[-11,y-24],[-7,y-24],[-7,y-20],[-11,y-20]]);hand(p,-12,y-26.6,sk,[[[1,-1],[1,-3]],[[-1,1],[-1,2]]]);
  const h=p.at(-3.4,y-35.6,-.12);head(h,sk,{nose:5.4,drop:1.4,brow:be,bt:3,mouth:0,ear:0,lines:1,red:C.pink});h.shape([[-3.6,3],[-1,2.6],[2.4,1],[4.8,-3],[5.2,3],[4,9],[2.6,16],[1.4,23],[.4,17],[-1.4,20],[-2,13],[-4,10],[-4,6]],be,{sw:2});h.pen([[-1,6],[0,14]],{t:1,gap:.2});h.pen([[2,5],[1.6,17]],{t:1,gap:.2});h.pen([[-2.6,3],[-.6,3.4],[1,4.4]],{t:0});hatWiz(p);p.home()},
 shop(p,dir,f){const sk=SK.rose,co=C.ochre,ve=C.ox,tr=C.night;const y=f==null?0:by[f]; // a pear on two sticks
  leg(p,[[3,-17],[3.6,-8],[5,0]],tr,C.umber,1,{r:1.6});leg(p,[[-3,-17],[-3.4,-8],[-3.8,0]],tr,C.umber,-1,{r:1.6});
  p.limb([[6,y-31],[13,y-25],[8.6,y-19]],2.1,1.6,co);
  p.shape([[-4.6,y-33],[0,y-35.4],[5,y-34],[8.4,y-28],[11.4,y-20],[10,y-13],[5,y-10.4],[-3,y-10.4],[-9,y-13],[-11,y-19],[-8,y-28]],ve,{sw:5,hw:4});
  p.shape([[4,y-34.4],[7.4,y-32],[10.6,y-24],[12.4,y-14],[11.4,y-7.6],[7.4,y-9.4],[8.4,y-18],[6.4,y-26]],co,{sw:2});p.shape([[-5,y-33.6],[-3,y-33],[-6.6,y-24],[-8.4,y-14],[-8.4,y-9],[-11.4,y-8.4],[-12.4,y-16],[-9.4,y-26]],co,{sw:1});
  p.shape([[-7.4,y-19],[7,y-19.6],[8,y-12],[6.4,y-6],[0,y-4.6],[-6,y-6],[-8.4,y-12]],C.bone,{s:0,sw:4});p.pen([[-7,y-19],[7,y-19.4]]);p.pen([[-3,y-14],[-3,y-11],[2,y-11],[2,y-14]],{t:1});
  p.px([-2,y-29,-2,y-26,-2,y-23],C.brass,3);p.pen([[-1.4,y-25],[2,y-23],[6,y-24]],{mat:C.brass,t:2});
  hand(p,7.6,y-19,sk,[[[-1,0],[-3,1]],[[-1,1],[-2,2]],[[0,1],[0,3]]]);
  // the keys to everything
  p.limb([[-6.6,y-30],[-12,y-25],[-13.4,y-30.6]],2,1.5,co);const K=C.brass;p.pen([[-15,y-36],[-17,y-34],[-17,y-32],[-15,y-30],[-13,y-31]],{mat:K,t:3});p.pen([[-17,y-31],[-19,y-25]],{mat:K,t:2});p.px([-18,y-26,-17,y-25],K,2);p.pen([[-15,y-30],[-15.6,y-24]],{mat:K,t:3});p.px([-15,y-25,-14,y-26],K,2);hand(p,-13.6,y-34,sk,[[[1,-1],[1,-3]],[[-1,-1],[-1,-2]]]);
  const h=p.at(-1,y-38.4,-.04);h.shape([[-5,1],[4,1],[6,4],[4,7.4],[-3.4,7.6],[-5.6,5]],sk,{sw:2});head(h,sk,{nose:3.6,w:1,brow:C.coal,mouth:0,red:C.rust,cheek:C.pink});h.shape([[-6.4,3.6],[-3,2.4],[-1,3.2],[2,2.4],[5,3],[3,5],[0,4.8],[-3,5.2]],C.coal,{s:0,sw:1});h.shape([[3,-6],[5.4,-5],[6.4,-1],[5.4,1.4],[4,-1]],C.coal,{sw:1});
  h.at(-.2,y-44.4,.16);h.shape([[-3.4,1],[-3,-4],[0,-5.4],[3,-4],[3.4,1]],C.umber,{sw:2});h.shape([[-6,.4],[0,-.6],[6,.4],[5,2],[-5,2]],C.umber,{s:0,sw:1});h.pen([[-3,-.4],[3,-.4]],{mat:C.rust,t:2});p.home()},
 soldier(p,dir,f){const sk=SK.old,co=C.slate,tr=C.ox;const y=4+(f==null?0:by[f]);
  leg(p,[[1.6,-18],[2,-9],[2.4,0]],tr,C.coal,1);leg(p,[[-1.6,-18],[-1.8,-9],[-2,0]],tr,C.coal,-1);
  p.shape([[-7,y-38],[-2,y-40],[3,y-40],[7.4,y-37.4],[6,y-30],[4.4,y-24],[7,y-9],[2,y-8],[.4,y-14],[-1.4,y-7.6],[-6.4,y-9],[-4.4,y-24],[-6,y-31]],co,{sw:3,s:0});p.pen([[.4,y-38],[.2,y-14]],{gap:.08});for(let i=0;i<4;i++)p.px([-3,y-35+i*4,2,y-35+i*4],C.brass,3);p.pen([[-4.6,y-23],[4.6,y-23]],{mat:C.bark,t:1});p.px([0,y-23],C.brass,3);p.shade([[2,y-22],[4,y-22],[6,y-9],[3,y-9]],{hatch:2,s:0});
  // empty sleeve pinned up, medals above it
  p.shape([[4,y-38],[7.6,y-37],[9,y-31],[7.4,y-26.6],[4.6,y-28],[5.4,y-32]],co,{sw:1});p.px([5,y-29],C.brass,3).px([3,y-32,4,y-32],C.rust,2).px([3,y-31],C.brass,3).px([4,y-31],C.bone,3);
  p.shape([[-8,y-38.6],[-4,y-40],[-3.4,y-37.6],[-8,y-36.4]],C.brass,{s:0});p.shape([[3.6,y-40],[8.2,y-38],[8,y-36],[3.8,y-37.6]],C.brass,{s:0});
  p.limb([[-9.4,0],[-9,y-22]],.6,.6,C.umber);p.limb([[-6,y-36.4],[-8.6,y-30],[-8.4,y-25]],1.6,1.3,co);p.px([-9,y-27,-8,y-27],C.rust,2);hand(p,-9,y-23,sk,[[[-1,0],[-1,2]],[[1,0],[1,2]]]);
  p.limb([[0,y-41],[0,y-39]],1.5,1.7,C.rust);const h=p.at(-.2,y-44,.04);head(h,sk,{nose:4,drop:.4,lines:1,brow:C.white,bt:3,mouth:0});h.shape([[-7.4,5],[-6,3],[-2.4,2.6],[0,3.4],[3,3],[5.6,1.4],[4,5],[1,5.4],[-3,5]],C.white,{s:0,sw:1});h.shape([[2.6,-4],[4.8,-3.6],[4.8,1.6],[3.4,1]],C.white,{s:0,sw:1});
  h.at(0,y-49,.12);h.shape([[-4,1],[-4.4,-4],[4.6,-4.6],[4,1]],C.night,{s:0,sw:2});h.shape([[-6.6,1.6],[-4,.2],[4,.2],[4.2,1.8]],C.coal,{s:0,sw:1});h.px([-1,-3,-2,-2,0,-2,-1,-2,-1,-1],C.brass,3);h.pen([[-4,0],[4,0]],{mat:C.brass,t:2});h.shape([[-1,-4],[-2.4,-7],[-1,-9],[1.6,-7],[1,-4]],C.rust,{sw:1});p.home()},
 miner(p,dir,f){const sk=SK.brown,co=C.teal,tr=C.umber,ha=C.coal;const y=1+(f==null?0:by[f]);
  p.limb([[12,y-38],[1,y-17]],.7,.7,C.bark);p.shape([[5,y-43],[11,y-41],[15.4,y-36.4],[17,y-30.6],[13,y-35],[8.6,y-38.4]],C.steel,{sw:1});
  leg(p,[[2.4,-20],[3,-10],[4.6,0]],tr,C.coal,1,{r:1.8,r1:1.4});leg(p,[[-2.4,-20],[-3.6,-10],[-3.6,0]],tr,C.coal,-1,{r:1.8,r1:1.4});patch(p,-5,-12,C.ochre);
  p.limb([[5.4,y-31],[9.4,y-26],[6.4,y-20]],1.9,1.6,co);hand(p,5.6,y-18.4,sk,[[[-1,0],[-2,1]],[[0,1],[0,2]]]);
  p.shape([[-6,y-32.6],[-1,y-35],[3,y-35],[6.8,y-32],[5.6,y-25],[6.4,y-15],[2,y-14],[.4,y-17],[-1,y-13.6],[-6,y-14.6],[-4.6,y-24]],co,{sw:3});p.pen([[-.6,y-32],[-.2,y-18]],{gap:.1});p.shape([[-5.2,y-24.6],[5.6,y-25],[5.8,y-22],[-5.2,y-21.8]],C.bark,{s:0});p.px([0,y-24,1,y-24,0,y-23,1,y-23],C.brass,3);p.pen([[-4,y-29],[-2,y-29]]);p.pen([[2,y-29],[4,y-29]]);patch(p,2,y-20,C.ox);
  // lantern on a very long arm
  p.limb([[-5,y-31],[-9,y-25],[-10.4,y-19]],1.8,1.5,co);hand(p,-10.8,y-17,sk,[[[0,1],[0,2]],[[1,0],[1,2]]]);lamp(p,-10.6,y-13,1);
  p.shape([[-4.6,y-36],[1,y-35.4],[4.8,y-36.4],[4.4,y-32.6],[0,y-31],[-4,y-33]],C.rust,{sw:2});
  p.shape([[1.6,y-41],[5.4,y-41],[7,y-36],[8.4,y-31],[7.4,y-26.6],[5.4,y-27.6],[5.4,y-33]],ha,{sw:1});p.px([6,y-29,7,y-29],C.rust,3);
  const h=p.at(-.6,y-40.6,.05);head(h,sk,{nose:2.6,smile:1,young:1,dark:1});h.px([2,2],sk,1);h.shape([[-3.6,-4],[4.6,-4.4],[5,0],[3.6,1],[2.8,-2.6],[-3.4,-2.6]],ha,{s:0,sw:1});h.at(-.6,y-45,.1);h.shape([[-5,.6],[-4.6,-3.4],[0,-5.6],[4.4,-4],[5.4,.6]],C.straw,{sw:3});h.shape([[-8,1.6],[-5,-.4],[5.6,-.4],[6.4,1.4]],C.straw,{s:0,sw:1});h.shape([[-4.4,-4],[-2.4,-4.4],[-2,-7],[-4.2,-7]],C.bone,{s:0});h.px([-4,-8,-3,-8],C.glow,2).px([-3,-9],C.glow,3).px([-3,-10],C.glow,1);p.home()},
 music(p,dir,f){const sk=SK.deep,ha=C.coal,co=C.plum,tr=C.coal;const y=2+(f==null?0:by[f]);
  if(dir==='side'){stride(p,f||0,tr,C.umber,{h:-27});const w=[1.6,0,-1.6,0][f||0];
   // the case on his back is nearly as tall as he is
   p.shape([[5,y-46],[8,y-46.6],[9,y-41],[8.6,y-37],[12.4,y-33.6],[12,y-29],[13.6,y-24],[13,y-18],[8,y-16.4],[4,y-19],[3.6,y-25],[5,y-29],[3.6,y-34],[6,y-38]],C.bark,{sw:3});p.px([7,y-34,8,y-22],C.brass,3);p.pen([[9,y-30],[12,y-30]]);
   p.shape([[-3.4,y-38],[0,y-41.4],[4,y-39],[5,y-32],[4,y-26],[8,y-18-w],[10.4,y-13+w],[6,y-15],[2,y-21],[-1.4,y-22],[-3.6,y-28]],co,{sw:3});p.pen([[-2.6,y-27],[4,y-27]]);p.limb([[-2,y-39],[2,y-28]],.6,.6,C.bark);
   p.limb([[1,y-37],[-2-w,y-31],[-6,y-34+w*.5]],1.5,1.2,co);hand(p,-7,y-35+w*.5,sk,[[[1,-1],[2,-3]],[[0,-1],[0,-3]]]);
   const h=p.at(-3.4,y-47,-.1);head(h,sk,{nose:2.4,smile:1,young:1,dark:1});curls(h,ha);h.at(-3.4,y-52.4,-.18);hatTop(h);p.home();p.shape([[-6,y-41],[1.6,y-42],[2.4,y-39],[-4,y-37.6]],C.straw,{});p.shape([[1,y-41],[6,y-42],[10,y-40],[13,y-41],[12.6,y-38.6],[9,y-37.6],[5,y-39],[1,y-38.6]],C.straw,{});p.pen([[10,y-41],[10,y-38]]);return}
  leg(p,[[1.4,-28],[3.4,-14],[1.4,0]],tr,C.umber,1);leg(p,[[-1,-28],[-3.6,-15],[-4,0]],tr,C.umber,-1);
  p.shape([[2.6,y-38],[5.4,y-35],[6,y-27],[9.6,y-17],[10,y-11.4],[6,y-14],[2,y-22]],co,{sw:2,t:1});p.limb([[3,y-37.6],[7.4,y-31],[2,y-27]],1.6,1.2,co);
  p.shape([[-3.6,y-37],[-.6,y-40.4],[3,y-40],[4.8,y-36],[4,y-28],[5.6,y-20],[3,y-19.4],[.6,y-25],[-1,y-25.6],[-3.6,y-19],[-5.4,y-18],[-3.8,y-27]],co,{sw:3});p.shape([[-2,y-37.4],[1,y-37.4],[.6,y-26],[-2,y-26]],C.straw,{s:0,sw:1});p.px([-1,y-34,-1,y-31,-1,y-28],C.coal,0);
  const h=p.at(-1.6,y-46,-.06);head(h,sk,{nose:2.4,smile:1,young:1,dark:1});curls(h,ha);h.at(-1.4,y-51.6,-.14);hatTop(h);p.home();
  p.shape([[-4.4,y-39.6],[2,y-40],[3.6,y-38],[1,y-36.4],[-3.6,y-37]],C.rust,{});
  // a long horn, nearly to his knees
  p.limb([[-4.6,y-42.4],[-10.6,y-24]],.6,1,C.brass);p.shape([[-9.4,y-26.4],[-11.6,y-27],[-16.6,y-20.6],[-14,y-18.4],[-9.4,y-18.6]],C.brass,{s:0,sw:2});p.pen([[-16.4,y-20],[-10,y-18.6]],{t:0});
  p.limb([[-3,y-36],[-5.4,y-29.6],[-7.4,y-32]],1.5,1.2,co);hand(p,-7.8,y-33.6,sk,[[[-1,0],[-2,0]],[[-1,-1],[-2,-1]]]);p.limb([[2,y-27],[-7,y-28]],1.2,.9,co);hand(p,-8.6,y-28.6,sk,[[[-1,0],[-2,0]],[[-1,1],[-2,1]]])},
 gran(p,dir,f){const sk=SK.old,sh=C.pink,dr=C.night;const y=f==null?0:by[f]; // folded nearly in two
  leg(p,[[5,-10],[5,-5],[5.4,0]],C.slate,C.umber,-1);leg(p,[[1,-10],[0,-5],[.6,0]],C.slate,C.umber,-1);
  p.shape([[-1,y-21],[6,y-23],[9.4,y-17],[11,y-8],[9.4,y-4.4],[6,y-6],[3,y-4],[0,y-6],[-3.4,y-4.4],[-2.4,y-12]],dr,{sw:3});p.pen([[3,y-14],[3.4,y-6]],{gap:.2});p.pen([[6.4,y-15],[7.4,y-7]],{gap:.2});p.px([-2,y-7,1,y-8,5,y-7,8,y-8],C.bone,2);
  p.limb([[-14,0],[-12.6,y-20]],.6,.6,C.bark);p.limb([[-12.6,y-20],[-11,y-21.6],[-9.6,y-20.4]],.6,.6,C.bark);
  p.shape([[-7,y-26],[-3,y-31],[3,y-33],[8.4,y-29.6],[11,y-22],[10,y-15],[7.4,y-12],[5.4,y-15],[2.4,y-12],[0,y-15.4],[-3,y-13.4],[-5,y-19]],sh,{sw:4,hw:3});p.shade([[0,y-24],[2,y-25],[3,y-13],[1,y-13]],{hatch:2,s:0});p.pen([[-3,y-26],[0,y-22],[1,y-16]],{gap:.15});p.px([4,y-28,7,y-25,4,y-22,8,y-20,5,y-18,-1,y-28,-3,y-22],C.bone,3);p.px([-3,y-13,-2,y-12,0,y-14,3,y-11,5,y-13,8,y-11,10,y-13],sh,1);
  p.limb([[-4,y-22],[-8,y-18],[-11,y-19.6]],1.5,1.2,dr);hand(p,-12.4,y-20.4,sk,[[[1,-1],[1,-2]],[[-1,0],[-1,2]]]);
  // basket of mushrooms in the crook of the other arm
  p.pen([[-4,y-12],[-2,y-17],[2,y-17],[4,y-12]],{mat:C.bark,t:1});p.shape([[-5,y-11.6],[5,y-11.6],[4,y-6],[-4,y-6]],C.straw,{s:0,sw:2});p.pen([[-4,y-9],[4,y-9]],{gap:.4});p.shape([[-4,y-12],[-3,y-14.4],[-.6,y-14],[0,y-12]],C.rust,{});p.shape([[1,y-12],[2,y-14],[4,y-13.4],[4.4,y-12]],C.bone,{});p.px([-3,y-14],C.bone,3);
  const h=p.at(-6.4,y-29.4,-.18);head(h,sk,{nose:4.6,drop:1.4,lines:1,smile:1,ear:0,chin:.4,cheek:C.pink});h.shape([[-3.6,-3],[-3.4,-6.4],[0,-8.6],[4,-7.6],[6.4,-3],[6,3],[3.4,7],[.6,7],[3,3.4],[3.4,-1.6],[.6,-4]],C.ox,{sw:2});h.px([1,-7,4,-5,5,-1,4,3,-1,-6],C.straw,3);h.px([-3,-3,-2,-4,-1,-4,0,-3],C.white,2);p.home();p.shape([[-5.4,y-23.4],[-3,y-24],[-3.4,y-19.6],[-5.8,y-20]],C.ox,{s:0,sw:1})},
 child(p,dir,f){const sk=SK.rose,co=C.moss,tr=C.night;const y=f==null?0:by[f]; // somebody else's coat, and a paper windmill
  leg(p,[[1.4,-9],[2,-5],[3.4,0]],tr,C.ox,1);leg(p,[[-1.4,-9],[-1.8,-5],[-2,0]],tr,C.ox,-1);
  p.limb([[3,y-18],[6,y-13],[5.4,y-7.6]],1.7,1.7,co);
  p.shape([[-3.6,y-18.6],[0,y-20.6],[3.8,y-18.6],[4.4,y-12],[6,y-6],[2,y-5],[-1,y-6],[-5,y-5],[-4,y-12]],co,{sw:3});p.pen([[-.8,y-17],[-.6,y-8]],{gap:.1});p.px([1,y-15,1,y-11],C.brass,3);p.pen([[2,y-9],[4,y-9]]);patch(p,-4,y-10,C.rust);
  p.pen([[-7.4,y-12],[-10.4,y-25]],{mat:C.bark,t:2});p.limb([[-3,y-17.4],[-5.4,y-14],[-7,y-14.4]],1.6,1.5,co);hand(p,-8,y-15,sk,[]);
  for(let i=0;i<4;i++){const a=i*1.571+.4+(f||0)*.4,c=Math.cos(a),s=Math.sin(a);p.shape([[-11.6,y-27],[-11.6+c*5,y-27+s*5],[-11.6+c*3.6-s*3,y-27+s*3.6+c*3]],[C.rust,C.straw,C.teal,C.bone][i],{s:0,sw:1})}p.px([-12,y-27],C.brass,3);
  const h=p.at(-.4,y-26,.08);head(h,sk,{nose:1,smile:1,cheek:C.pink,dots:1,ey:0,young:1});
  h.shape([[-3.6,-4],[4.6,-4],[5,.6],[3.4,.6],[3,-2.4],[1,-2],[0,-3],[-1.6,-2]],C.bark,{s:0,sw:1});h.at(0,y-30.6,.16);h.shape([[-4.6,.6],[-4,-3.4],[0,-6],[4,-4],[5,.6]],C.rust,{sw:2});h.shape([[-5.4,-.8],[5.4,-.8],[5.4,1.6],[-5.4,1.6]],C.straw,{s:0,sw:1});h.pen([[-3,0],[-3,1]],{t:1});h.pen([[0,0],[0,1]],{t:1});h.pen([[3,0],[3,1]],{t:1});h.shape([[-1.6,-6],[0,-8.8],[2.6,-8],[2,-5.4]],C.straw,{sw:1});p.home();
  p.shape([[-4,y-21.6],[4,y-21.4],[4.4,y-18.6],[-4,y-18.6]],C.teal,{});p.shape([[3,y-21],[8,y-21.4],[11,y-18],[9.6,y-16],[7,y-18.4],[3,y-18.6]],C.teal,{});p.pen([[8,y-21],[8,y-18]])},
 hunter(p,dir,f){const sk=SK.tan,fur=C.umber,co=C.bark,tr=C.bottle;const y=3+(f==null?0:by[f]); // a haystack of furs on two thin legs
  p.shape([[8,y-41],[12,y-43],[13,y-28],[9,y-26]],C.ox,{s:0,sw:1});p.pen([[9,y-42],[8.4,y-48]],{mat:C.bone,t:2});p.pen([[11,y-43],[11.6,y-49]],{mat:C.bone,t:2});p.px([8,y-48,7,y-47,9,y-47],C.rust,2).px([11,y-49,12,y-48,10,y-48],C.straw,3);
  leg(p,[[3,-18],[3.6,-9],[5.4,0]],tr,C.coal,1,{r:1.8,r1:1.4});leg(p,[[-3,-18],[-4,-9],[-4.4,0]],tr,C.coal,-1,{r:1.8,r1:1.4});p.pen([[-5,-7],[-3,-6]]);p.pen([[-5,-5],[-3,-4]]);p.pen([[3,-6],[5,-7]]);
  p.limb([[9,y-35],[13,y-27],[10,y-19]],2.6,2,co);hand(p,9.6,y-16.6,sk);
  p.shape([[-9.6,y-36],[-5,y-41],[4,y-41.6],[10,y-37],[9.4,y-28],[11,y-18],[12,y-12],[8.4,y-14],[6.4,y-10.6],[3.4,y-14],[.4,y-11],[-2.4,y-14],[-5.4,y-10.6],[-7,y-14],[-10,y-12],[-8.4,y-24]],co,{sw:4,hw:4});
  for(const[a,b]of[[-6,-30],[-3,-26],[1,-29],[4,-24],[-6,-20],[-1,-18],[3,-17],[6,-21],[6,-31]])p.pen([[a,y+b],[a-1,y+b+2.4]],{t:a>2?0:1});p.pen([[-8,y-25],[8,y-24.4]],{mat:C.ox,t:2});p.px([-1,y-25,0,y-25],C.brass,3);p.limb([[-7,y-38],[7,y-25]],.8,.8,C.ox);
  p.shape([[-10,y-35],[-8,y-40],[-3,y-43],[4,y-43],[9,y-40],[10.6,y-34.6],[7,y-35.6],[5,y-32.4],[2,y-35],[-1,y-31.6],[-4,y-35],[-7,y-32.4]],fur,{sw:3});for(const a of[-7,-4,-1,3,6])p.pen([[a,y-39],[a-1,y-36]],{t:a>1?0:3});
  p.limb([[-13,y-50],[-17,y-41],[-15.6,y-32],[-15.6,y-26],[-17,y-16],[-12.6,y-6]],.7,.7,C.bark,{});p.pen([[-13,y-50],[-12.6,y-6]],{mat:C.bone,t:2});
  p.limb([[-8,y-34],[-11,y-27],[-14.6,y-28.6]],2.5,2,co);hand(p,-16,y-29,sk,[[[1,-1],[1,-3]],[[0,1],[0,3]]]);
  const h=p.at(-1,y-44.6,-.02);head(h,sk,{nose:4,w:.6,brow:C.coal,bt:0,mouth:0,lines:1,ear:0});h.shape([[-4,3],[-1,3],[2,2],[4.6,-2],[5.8,3],[3.6,8],[0,11],[-3,9],[-4.6,6]],C.coal,{sw:2});h.pen([[-3,4],[-1,4.4]],{mat:sk,t:0});h.pen([[-1.4,6],[-1,9]],{t:3,gap:.3});h.pen([[1.6,5],[1,8]],{t:3,gap:.3});
  h.at(-.8,y-49,.08);h.shape([[-5.4,1.4],[-6,-2],[-3,-5.4],[2,-6],[6,-3],[6.6,2],[8,6],[5.6,6.4],[4.6,1.4]],fur,{sw:3});for(const a of[-4,-1,2])h.pen([[a,-4],[a-1,-1.4]],{t:a>1?0:3});h.px([-3,0,-1,0,1,0,3,1],fur,0);h.pen([[4,-4],[9,-7]],{mat:C.rust,t:2});h.pen([[5,-3],[10,-6]],{mat:C.rust,t:1});p.home()}
};
const hairMan=(h,ha,back)=>{if(back){h.shape([[-4.6,.6],[-6.6,-1.6],[-5,-3.6],[-6,-6],[-3.4,-6.4],[-3.4,-9],[-.8,-7.8],[1,-10],[2.4,-7.6],[5,-8],[4.8,-5],[6.8,-3.6],[5,-1.4],[4.6,1],[2.6,2.6],[1.4,.8],[0,3],[-1.6,1],[-3,2.6]],ha,{s:0,sw:2});h.pen([[-1,-6],[-2,0]],{gap:.2});h.pen([[2,-5],[2,0]],{gap:.2});return}
 h.shape([[-4,-3],[-5.6,-5.4],[-3.8,-6.6],[-5,-9.4],[-1.4,-8],[.6,-10.4],[2.4,-8],[6,-9.4],[5.4,-6],[7.6,-4.4],[5.4,-2.6],[5.8,1],[4,-.4],[3.4,-3],[1.4,-4],[-1,-3],[-2,-4.4]],ha,{s:0,sw:2});h.pen([[-2,-6],[-1,-4]],{gap:.1});h.pen([[2,-7],[3,-4]])};
const hatWoman=p=>{p.shape([[-4,1],[-3.6,-3.4],[-1,-5.6],[3,-5],[4.4,1]],C.straw,{sw:2});p.shape([[-10,2.4],[-7,-.2],[-3.6,.4],[4,.4],[8,-1],[11,2],[6,3],[0,2.2],[-6,3.4]],C.straw,{s:0,sw:1,sy:1});p.pen([[-3.8,-.6],[4,-.6]],{mat:C.rust,t:2});p.pen([[-7,1.6],[-4,1.4]],{t:1});p.pen([[4,1.4],[8,1]],{t:1});p.px([-3,-2,-4,-3,-2,-3],C.pink,3).px([-3,-3],C.brass,2)};
const hatWiz=h=>{h.shape([[-4.6,-3.4],[-3.4,-8],[-3,-12],[0,-16],[5,-18.4],[10,-16.6],[13,-12],[11.6,-9.6],[9.4,-13],[6,-13.4],[4,-10.6],[4.6,-7],[5.6,-3.4]],C.indigo,{sw:2});h.pen([[-1,-13],[3,-11.4]]);h.pen([[4,-17],[5.4,-14]]);h.pen([[-2.6,-9],[1,-8]]);h.shape([[-10,-1.4],[-7,-4],[-3,-4],[4,-4.4],[8,-5],[11.4,-1.6],[7,-2],[1,-2],[-5,-1.4]],C.indigo,{s:0,sw:1});h.pen([[-4,-4.6],[5,-5]],{mat:C.brass,t:2});h.px([0,-7,3,-9,-1,-11,6,-16],C.brass,3);h.px([12,-10],C.brass,3)};
const hatTop=h=>{h.shape([[-3.2,1],[-4,-3],[-4,-5.2],[4.4,-6.2],[3.8,-3],[3.4,1]],C.night,{s:0,sw:2});h.shape([[-6.6,1.4],[-4,-.2],[4,-.2],[6.6,.6],[4,1.4]],C.night,{s:0,sw:1});h.pen([[-3.6,-.8],[3.6,-.8]],{mat:C.rust,t:2});h.pen([[-3,-4],[0,-3.4]])};
const curls=(h,ha)=>h.shape([[-3.6,-3],[-3,-6],[4,-6.4],[6.4,-4],[6.8,0],[5.4,3.6],[4,3],[3.8,-1],[2.4,-3.4],[0,-3]],ha,{s:0,sw:1});
const lamp=(p,x,y,big)=>{p.pen([[x,y-3],[x,y-1]],{mat:C.steel,t:1});p.shape([[x-2,y-1.4],[x+2,y-1.4],[x+2.4,y+3.6],[x-2.4,y+3.6]],C.glow,{s:0,sw:1});p.pen([[x-2,y-2],[x+1.4,y-2]],{mat:C.umber,t:1});p.pen([[x-2.4,y+4],[x+1.8,y+4]],{mat:C.umber,t:1});p.px([x-1|0,y|0,x-1|0,y+1|0],C.glow,3)};
const ORDER=['man','woman','wizard','shop','soldier','miner','music','gran','child','hunter'];
return{ORDER,draw(n,dir='front',f=null){const p=new Quill(ORDER.indexOf(n)+1);WHO[n](p,dir,f);return p.bake()}}})();
