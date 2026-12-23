'use strict';
// ---------- figure painter: parts are drawn back to front as soft-cornered shapes, each shaded across the light and
// thrown into shadow by whatever lies over it; the outline is coloured by the part it belongs to and by the light.
const HX=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const MX=(a,b,t)=>{a=HX(a);b=HX(b);return'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')};
class Fig{
 constructor(o={}){const w=this.w=o.w||64,h=this.h=o.h||64;this.flip=!!o.flip;this.o=o;this.R=new Array(w*h).fill(null);this.T=new Int8Array(w*h);this.C=new Array(w*h).fill(null);this.last=null;this.dx=o.dx||0;this.dy=o.dy||0}
 // o.short: how many pixels are taken out of the shins, so one drawing serves taller and shorter people
 Y(y){const k=this.o.short||0;return y+this.dy+(y<=43?k:y>=51?0:k*(51-y)/8)}
 X(x){x+=this.dx;return this.flip?this.w-x:x}
 I(x,y){x=Math.floor(x+this.dx);y=Math.floor(this.Y(y));if(this.flip)x=this.w-1-x;return x<0||y<0||x>=this.w||y>=this.h?-1:y*this.w+x}
 // closed outline; a third number of 1 keeps a point sharp
 poly(pts,raw){const n=pts.length,q=[];if(raw)return pts.map(p=>[this.X(p[0]),this.Y(p[1])]);const tan=i=>{const p=pts[i];if(p[2])return[0,0];const a=pts[(i+n-1)%n],b=pts[(i+1)%n];return[(b[0]-a[0])*.42,(b[1]-a[1])*.42]};
  for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n],ta=tan(i),tb=tan((i+1)%n);if(a[2]&&b[2]){q.push(a);continue}for(let k=0;k<6;k++){const t=k/6,t2=t*t,t3=t2*t,h1=2*t3-3*t2+1,h2=t3-2*t2+t,h3=-2*t3+3*t2,h4=t3-t2;q.push([h1*a[0]+h2*ta[0]+h3*b[0]+h4*tb[0],h1*a[1]+h2*ta[1]+h3*b[1]+h4*tb[1]])}}
  return q.map(p=>[this.X(p[0]),this.Y(p[1])])}
 fill(q){const m=new Uint8Array(this.w*this.h);for(let y=0;y<this.h;y++){const c=[];for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length],Y=y+.5;if(a[1]<=Y!==b[1]<=Y)c.push(a[0]+(Y-a[1])/(b[1]-a[1])*(b[0]-a[0]))}c.sort((a,b)=>a-b);for(let k=0;k+1<c.length;k+=2)for(let x=Math.max(0,Math.ceil(c[k]-.5));x<c[k+1]-.5&&x<this.w;x++)m[y*this.w+x]=1}return m}
 put(m,ramp,o={}){const w=this.w,h=this.h,on=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&m[Math.floor(y)*w+Math.floor(x)];const[lx,ly]=o.l||[-1,-.75],b=o.b||0,th=o.th||this.o.th||[.16,.55,.82];
  if(o.sep!==0)for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(m[i]||!this.R[i])continue;if(on(x,y-1)||on(x-1,y))this.T[i]=o.sep===1?Math.max(0,this.T[i]-1):0;else if(on(x+1,y))this.T[i]=Math.max(0,this.T[i]-1)}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!m[i])continue;let t=2;if(!o.flat){let u=0,d=0;while(u<24&&on(x+.5+lx*(u+1),y+.5+ly*(u+1)))u++;while(d<24&&on(x+.5-lx*(d+1),y+.5-ly*(d+1)))d++;const k=(u+.5)/(u+d+1);t=k<th[0]?3:k<th[1]?2:k<th[2]?2:1;if(k<th[0]&&u===0&&u+d>5&&o.hi)t=4;if(k>=th[1]&&k<th[2]&&u+d>7)t=2;if(d===0&&u>3)t=1}this.R[i]=ramp;this.C[i]=null;this.T[i]=Math.max(0,Math.min(4,t+b))}
  this.last=m;return this}
 P(r,pts,o={}){return this.put(this.fill(this.poly(pts,o.raw)),r,o)}
 // limb: joints with a half-width each
 L(r,pts,o={}){const m=new Uint8Array(this.w*this.h);for(let k=0;k+1<pts.length;k++){const[a,b,ra]=pts[k],[c,d,rb]=pts[k+1],A=this.X(a),C=this.X(c),B=this.Y(b),D=this.Y(d),l=(C-A)**2+(D-B)**2||1;for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++){const X=x+.5,Y=y+.5;let t=((X-A)*(C-A)+(Y-B)*(D-B))/l;t=t<0?0:t>1?1:t;if(Math.hypot(X-A-t*(C-A),Y-B-t*(D-B))<=ra+(rb-ra)*t)m[y*this.w+x]=1}}return this.put(m,r,o)}
 E(r,cx,cy,rx,ry,o={}){const m=new Uint8Array(this.w*this.h),X=this.X(cx),Y=this.Y(cy);for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++)if(((x+.5-X)/rx)**2+((y+.5-Y)/ry)**2<=1)m[y*this.w+x]=1;return this.put(m,r,o)}
 // a lock of hair: fat at the root, a point at the end, one band of shine
 K(r,x0,y0,cx,cy,x1,y1,wd,o={}){const m=new Uint8Array(this.w*this.h),U=new Float32Array(this.w*this.h).fill(-1),S=new Float32Array(this.w*this.h);for(let k=0;k<=60;k++){const t=k/60,q=1-t,x=this.X(q*q*x0+2*q*t*cx+t*t*x1),y=this.Y(q*q*y0+2*q*t*cy+t*t*y1),R=Math.max(.5,wd*(t<.35?.72+.28*t/.35:Math.pow(1-(t-.35)/.65,.75)));for(let b=Math.floor(y-R);b<=y+R;b++)for(let a=Math.floor(x-R);a<=x+R;a++){if(a<0||b<0||a>=this.w||b>=this.h||Math.hypot(a+.5-x,b+.5-y)>R)continue;const i=b*this.w+a;m[i]=1;if(U[i]<0)U[i]=t;S[i]=((a+.5-x)*.8+(b+.5-y)*.5)/R}}
  this.put(m,r,{flat:1,sep:o.sep===undefined?1:o.sep});const[ha,hb]=o.band||[.22,.46],bs=o.b||0;for(let i=0;i<m.length;i++)if(m[i]){const t=U[i];let v=2;if(t<.1)v=1;else if(t>ha&&t<hb)v=S[i]>.45?2:S[i]<-.25&&wd>1.7?4:3;else if(S[i]>.35||t>.86)v=1;this.T[i]=Math.max(0,Math.min(4,v+bs))}return this}
 // crease on the last shape: a dark line with a lit edge beside it
 path(pts){const s=new Set;for(let k=0;k+1<pts.length;k++){const[a,b]=pts[k],[c,d]=pts[k+1],n=Math.max(1,Math.ceil(Math.max(Math.abs(c-a),Math.abs(d-b))));for(let j=0;j<=n;j++)s.add(Math.round(a+(c-a)*j/n)+','+Math.round(b+(d-b)*j/n))}return[...s].map(q=>q.split(',').map(Number))}
 F(pts,d=-1,lit=1){const L=this.path(pts),dk=new Set(L.map(([x,y])=>this.I(x,y))),m=this.last;for(const i of dk)if(i>=0&&m[i])this.T[i]=Math.max(0,this.T[i]+d);if(lit)for(const i0 of dk){const i=i0-1;if(i0>=0&&m[i]&&!dk.has(i))this.T[i]=Math.min(4,this.T[i]+1)}return this}
 A(pts,d){const m=this.fill(this.poly(pts));for(let i=0;i<m.length;i++)if(m[i]&&this.last[i])this.T[i]=Math.max(0,Math.min(4,this.T[i]+d));return this}
 // fine line and single pixels: they take part in the outline unless told otherwise
 N(r,pts,t=2,o={}){const s=this.path(pts);for(const[x,y]of s){const i=this.I(x,y);if(i>=0){this.R[i]=r;this.T[i]=t;this.C[i]=o.no?'no':null}}return this}
 px(x,y,r,t=2){return this.N(r,[[x,y],[x,y]],t)}
 // pixel stamp
 D(x,y,rows,map){rows.forEach((s,b)=>[...s].forEach((c,a)=>{if(c==='.'||c===' ')return;const i=this.I(x+a,y+b),v=map[c];if(i<0||!v)return;this.R[i]=v[0];this.T[i]=v[1];this.C[i]=null}));return this}
 // o.line: dark outline all round; o.soft: none, only the last shade kept inside
 done(o={}){const{w,h}=this,out=new Uint8Array(w*h*4),S=(i,c,a=255)=>{const q=HX(c);out[i*4]=q[0];out[i*4+1]=q[1];out[i*4+2]=q[2];out[i*4+3]=a};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(this.R[i]){S(i,this.R[i][this.T[i]]);continue}if(o.soft)continue;const g=(a,b)=>x+a>=0&&y+b>=0&&x+a<w&&y+b<h&&this.R[i+b*w+a]&&this.C[i+b*w+a]!=='no'?this.R[i+b*w+a]:null;const lit=g(1,0)||g(0,1),dk=g(-1,0)||g(0,-1);if(dk)S(i,MX(dk[0],'#1c0f24',.62));else if(lit)S(i,MX(lit[0],'#2a1430',.28))}
  return{w,h,d:out}}
}
// ================= STYLE F, Faceless. No eyes, no mouth, no outline: a person is a posture, a head of hair, two or three blocks of cloth and one fine line.
const F={rust:['#4c1a30','#8e2f36','#c4513c','#e27a4e','#f3a873'],ink:['#1a1430','#282344','#3b3762','#5a5a8a','#8488b0'],plum:['#2c1434','#4d2348','#793b5e','#a65c74','#d08e92'],cream:['#6e5058','#b0907e','#e6d2aa','#f8ecc8','#fffbe6'],moor:['#28122c','#46203a','#6e3a42','#96604e','#c09468'],ochre:['#5a2c22','#94562a','#d09232','#eebc54','#fbe08c'],teal:['#102c40','#1c4c58','#2f7a78','#58a590','#97d0ac'],sage:['#26343a','#435844','#728a58','#a0b070','#cdd296'],bark:['#2a1624','#4a2a2c','#76462f','#a36c42','#cc9c60'],slate:['#20203e','#343c62','#53678c','#8298b0','#b6c8d0'],stone:['#332c48','#5a5470','#8c8698','#bcb6bc','#e6e0dc'],coal:['#130f1e','#211b30','#352d47','#544a66','#81788e'],wine:['#360f28','#661c34','#9c2f3c','#c9554a','#e88c6a'],night:['#141238','#231f5a','#383686','#5a5eb0','#8f97d4'],
 pale:['#8a5058','#c98a78','#f0bd98','#fcdcb8','#fff0d8'],tan:['#5c2c34','#a05c48','#d2915e','#eab47c','#f8d4a0'],dark:['#2a1422','#50282c','#7c4636','#a0664a','#c48c64'],fern:['#0e2c30','#164a38','#247040','#4aa04c','#8cd060'],pink:['#6a1c4c','#a83468','#e06488','#f8a0a8','#ffe0d8'],glow:['#c07018','#f0a830','#ffd860','#fff2a8','#ffffff'],
 brown:['#23121e','#3e2028','#643630','#8c5640','#b88054'],copper:['#4a1826','#84302a','#bc5230','#e07e42','#f6ae68'],silver:['#4a4664','#7c7890','#b4b0bc','#dedad8','#fbf6ee'],sand:['#6a3c2c','#a8703c','#dca858','#f2ce80','#fdeab0']};
const TW={flat:0};
// head: a small egg, lit on the cheek. (x,y) is the chin; it faces left
const egg=(f,s,x,y,o={})=>{f.D(x-3,y-6,o.back?['.2221.','222211','222211','222211','.2211.','..21..']:['.2221.','222211','322211','332211','.3221.','..21..'],{3:[s,3],2:[s,2],1:[s,1]})};
const shoe=(f,r,x,y,k=2)=>{f.P(r,[[x-1.5,y-3,1],[x+1.5,y-3,1],[x+1.6,y,1],[x-1.6-k,y,1],[x-1.6-k,y-1,1],[x-1.5,y-2,1]],{b:-1,raw:1})};
const CAST_F={
man(f){const s=F.tan; // leaning on the spade
 f.N(F.bark,[[22,37],[22,44],[21,45],[21,53]],1);f.N(F.bark,[[20,36],[24,36]],1);f.P(F.stone,[[19,51,1],[23.4,51,1],[23,56],[21,58,1],[19.4,56]],{});
 f.L(F.ink,[[31,40,1.9],[29,48,1.6],[28,56,1.4]],{b:-1});shoe(f,F.bark,28,58);
 f.L(F.ink,[[34,40,2.1],[36.6,48,1.7],[36.4,56,1.4]]);shoe(f,F.bark,36.4,58);
 f.L(F.rust,[[29.4,30.6,1.6],[26,35,1.4]],{b:-1});
 f.P(F.rust,[[28.4,30],[31,28],[35,28.2],[38,30.4],[37.6,36],[37.4,44,1],[29.4,44.6,1],[29.4,37]]);f.F([[33,34],[33,44]],-1,0);
 f.P(F.cream,[[29.8,28.6,1],[34.6,27.6,1],[32.4,31,1]]);f.N(F.bark,[[30,38],[37,38]],1);
 f.L(F.rust,[[36.8,31,1.8],[33,36,1.5],[27,35.8,1.4]]);f.D(22,34,['33','22'],{3:[s,3],2:[s,2]});f.px(24,35,s,2);f.px(24,34,s,3);
 f.L(s,[[32,26,1],[32.4,28.4,1.1]],{b:-1});egg(f,s,31,27);
 f.P(F.brown,[[28,22.6],[29,20],[32.4,18.8],[36,20.4],[36.4,24],[35,26.4,1],[33.4,25,1],[33,22.6,1],[30.4,22]]);f.px(27,22,F.brown,2);
},
woman(f){const s=F.tan; // a seedling cupped in both hands, looking down at it
 f.L(F.ink,[[31.6,44,1.8],[31,50,1.5],[30.6,56,1.3]],{b:-1});shoe(f,F.bark,30.6,58);f.L(F.ink,[[35,44,1.8],[37,50,1.5],[37.6,56,1.3]]);shoe(f,F.bark,37.6,58);
 f.P(F.cream,[[30,31],[32,29],[35,29],[37,31],[36.4,36],[36,39,1],[30.4,39,1]]);
 f.P(F.rust,[[30.4,32,1],[35.6,32,1],[36.4,38],[40,49.4,1],[34,50.6],[28.4,49.6,1],[30.4,39]]);f.F([[34,39],[35,50]],-1,0);f.F([[32,40],[31,49]],-1,0);f.N(F.rust,[[31,31],[31,29]],2);f.N(F.rust,[[35,31],[35,29]],1);f.N(F.wine,[[31,38],[36,38]],1);
 f.L(F.cream,[[36.4,31.6,1.6],[37.6,37,1.4],[31,38.6,1.3]]);f.D(26,38,['333','222'],{3:[s,3],2:[s,2]});f.P(F.bark,[[25.4,35,1],[29.6,35,1],[29,38,1],[26,38,1]],{raw:1});
 f.N(F.fern,[[27,31],[27,34]],1);f.D(23,31,['33...','.322.','..21.'],{3:[F.fern,3],2:[F.fern,2],1:[F.fern,1]});f.px(28,33,F.fern,1);f.px(29,32,F.fern,2);f.D(25,27,['.3.','343','.2.'],{3:[F.pink,3],4:[F.glow,3],2:[F.pink,2]});f.px(27,30,F.fern,1);
 f.L(s,[[33,27.4,1],[33.4,29.4,1.1]],{b:-1});egg(f,s,31.6,28.4);
 f.P(F.copper,[[28.4,24],[29.4,21.6],[33,20.2],[37,22],[37.6,25.6],[36,28,1],[34.6,27,1],[34,24.4,1],[31,23.4]]);f.E(F.copper,38,27.4,2.3,2.2);f.N(F.copper,[[34,27],[34,30]],1);f.px(28,24,F.copper,2);
},
wizard(f){const s=F.pale;
 f.N(F.bark,[[21,19],[21,38],[22,39],[22,57]],1);f.N(F.bark,[[18,20],[21,18]],1);f.N(F.bark,[[17,21],[17,23]],1);f.P(F.glow,[[15.4,24,1],[19,24,1],[19,29,1],[15.4,29,1]],{b:0,raw:1});f.N(F.bark,[[15,23],[18,23]],1);f.N(F.bark,[[15,29],[18,29]],1);f.px(17,26,F.glow,4);f.px(17,27,F.glow,4);
 f.P(F.night,[[28.6,32],[32,29],[36.4,30],[39,35],[39.6,45],[41.6,58,1],[27.4,58,1],[29,46],[27.6,38]]);f.F([[35,40],[36,58]],-1,0);f.F([[32,46],[31,58]],-1,0);f.F([[38,44],[39,58]],-1,0);f.N(F.ochre,[[28,55],[34,55],[40,54]],2);
 f.L(F.night,[[29.4,33,2],[25,36,2],[23.6,35,1.5]],{b:0});f.P(F.night,[[25,36],[29,35],[29.6,41,1],[27,43.4,1]],{b:-1});f.D(21,33,['33','22','22'],{3:[s,3],2:[s,2]});
 egg(f,s,31,29.4);
 f.P(F.silver,[[28,27],[30,28],[33,27,1],[35.6,25,1],[36,32],[34,38],[31,45,1],[29.4,39],[28,33]]);f.F([[33,30],[32,41]],-1,0);
 f.P(F.night,[[23,26,1],[28,22.6],[30,17],[33.6,12.6],[38.6,12.4,1],[36.6,15],[36.4,21],[42.4,24.6,1],[38,25.6],[33,24.6],[28,26]]);f.N(F.ochre,[[30,21],[36,21]],2);
},
shop(f){const s=F.pale; // small head, great round front, pipe
 f.L(F.ink,[[29,50,2.4],[28.6,56,1.8]],{b:-1});shoe(f,F.coal,28.6,58);f.L(F.ink,[[36,50,2.6],[37,56,1.8]]);shoe(f,F.coal,37,58);
 f.L(F.cream,[[41,34,2.5],[44.6,41,2.2],[42,46,1.8]],{b:-1});
 f.P(F.cream,[[27.6,32],[32,29],[38,29.6],[42.4,34],[44,42],[42,49],[36,52.4],[28,52],[22.6,47],[22.4,40],[25,35]]);
 f.P(F.teal,[[24,37.4],[30,36],[36,37],[39.6,42],[39.4,49],[36.6,54,1],[25.4,54,1],[22,48],[21.6,42]]);f.N(F.teal,[[28,36],[30,29]],2);f.N(F.teal,[[36,37],[36,30]],1);f.F([[33,45],[33,54]],-1,0);f.N(F.teal,[[26,45],[36,45]],1);f.N(F.cream,[[39,43],[42,42]],1);
 f.L(F.cream,[[27.6,33.6,2.2],[22.6,37.4,2],[23.6,33.4,1.5]]);f.D(23,29,['33.','322','.22'],{3:[s,3],2:[s,2]});
 f.P(s,[[29,27,1],[35,27,1],[36,31],[32.4,32],[29,31]],{b:-1});
 egg(f,s,31.6,29);f.px(29,28,s,2);f.px(34,28,s,1);f.px(35,27,s,1);
 f.P(F.copper,[[29,27.6],[32,28,1],[34.6,25,1],[35.4,28],[33,31.4],[29.6,30.6]]);
 f.P(F.copper,[[33.6,23.4],[35.6,23],[37,25.6],[35.6,28,1],[34.4,26]],{b:-1});
 f.N(F.bark,[[25,28],[28,27]],1);f.D(23,26,['22','11'],{2:[F.bark,3],1:[F.bark,2]});
 for(const[x,y,t]of[[23,23,3],[24,22,3],[23,20,2],[22,19,2],[23,17,2],[24,15,1]])f.px(x,y,F.silver,t);
},
soldier(f){const s=F.dark; // greatcoat, one sleeve pinned up, very straight
 f.N(F.bark,[[23,41],[23,49],[22,50],[22,57]],1);f.N(F.bark,[[22,40],[25,40]],1);
 f.L(F.coal,[[31,50,1.8],[30,56,1.5]],{b:-1});shoe(f,F.coal,30,58);f.L(F.coal,[[36,50,1.8],[36.4,56,1.5]]);shoe(f,F.coal,36.4,58);
 f.L(F.slate,[[29,31,1.9],[26.6,36,1.7],[25.4,39,1.5]],{b:-1});f.D(24,39,['33','22'],{3:[s,3],2:[s,2]});
 f.P(F.slate,[[28,30.6],[31,28.6],[35.4,28.6],[39,31],[38.4,37],[37.6,40],[41.4,53,1],[34.6,54.4],[27.4,53,1],[29.4,40],[28.6,35]]);f.F([[33,30],[33,54]],-1,0);f.F([[37,42],[39,53]],-1,0);f.N(F.bark,[[29,39],[38,39]],1);f.px(33,39,F.ochre,3);
 f.P(F.slate,[[36.4,30],[39.4,30.6],[40.8,35],[39,38.4,1],[36.6,37,1]],{b:0});f.px(38,37,F.ochre,3);f.N(F.wine,[[30,33],[31,33]],3);f.px(30,34,F.ochre,3);f.px(31,34,F.ochre,2);
 f.P(F.slate,[[29.6,28.8,1],[31,26.6,1],[35.6,26.6,1],[36.8,29.6,1],[33,30.4,1]],{b:1});
 egg(f,s,32,27.4);f.P(F.silver,[[29,25],[31.4,25.8,1],[34,23.6,1],[35.4,24.6],[34.4,27],[31.6,28.8],[29.6,27.4]]);
 f.P(F.slate,[[28.6,21.6],[29.4,19],[33,18.2],[36.6,19.6],[36.4,22.6,1],[29,22,1]],{b:0});f.N(F.coal,[[26,23],[30,22]],2);f.N(F.wine,[[30,21],[36,22]],2);f.px(30,20,F.ochre,3);
},
miner(f){const s=F.dark; // coverall sleeves tied at the waist, pick at rest
 f.L(F.sand,[[31,41,2.3],[28,49,2],[27.4,56,1.6]],{b:-1});shoe(f,F.coal,27.4,58);f.L(F.sand,[[35,41,2.5],[38,49,2.1],[38.4,56,1.6]]);shoe(f,F.coal,38.4,58);
 f.L(s,[[36.4,32,1.5],[41,36.6,1.3],[37.6,41,1.2]],{b:0});
 f.P(F.cream,[[29.4,31],[31.4,30,1],[32,31.6],[34,31.4],[35,29.6,1],[37,31],[36,36],[36,41,1],[30,41,1],[30.4,36]]);f.P(s,[[29,30.4],[31.6,29,1],[31.4,31,1],[29.4,32.4,1]]);f.P(s,[[35,29,1],[37.4,30.6],[37,32.4,1],[35.6,31,1]]);
 f.P(F.sand,[[29.4,39.4,1],[37,39,1],[37.6,42,1],[29,42.6,1]],{flat:1,b:1});f.N(F.sand,[[29,42],[37,42]],1);f.L(F.sand,[[31.6,42,1],[31,48,1]],{flat:1,b:1});f.N(F.sand,[[33,43],[33,47]],1);
 f.L(s,[[30,31.6,1.4],[26,36,1.2],[23.4,38.4,1.1]],{b:0});
 f.N(F.bark,[[22,38],[22,46],[21,47],[21,57]],1);f.N(F.stone,[[15,39],[17,37],[20,36],[24,36],[27,38],[28,40]],3);f.N(F.stone,[[17,38],[20,37],[24,37],[26,38]],1);f.D(21,37,['33','22'],{3:[s,3],2:[s,2]});
 f.L(s,[[33,27,1],[33.4,30.4,1.2]],{b:-1});
 f.E(F.coal,36.4,25,3.4,3.6);egg(f,s,32,28.4);f.P(F.coal,[[33,23,1],[36.6,22,1],[37,28],[34.8,28.6,1],[34.4,25.4]],{});
 f.P(F.wine,[[28.6,23.8],[29.4,21],[33,19.8],[36.8,21.6],[37,24.6,1],[33,23.6]],{});f.P(F.glow,[[28,20.8,1],[30.2,20.6,1],[30.2,23,1],[28,23,1]],{raw:1,b:1});
},
bard(f){const s=F.pale; // fiddle under the chin, bow drawn
 f.L(F.coal,[[31.4,38,1.6],[29.4,47,1.3],[28.6,56,1.2]],{b:-1});shoe(f,F.coal,28.6,58);
 f.P(F.plum,[[33,36],[37.4,37],[39.6,45],[41.4,51,1],[38,49.6,1]],{b:-1});
 f.L(F.coal,[[34,38,1.7],[36.4,47,1.4],[35.4,56,1.2]]);shoe(f,F.coal,35.4,58);
 f.P(F.plum,[[29.4,27],[32,25.4],[35.4,25.6],[37.6,28],[36.6,34],[36,39],[39,48,1],[35,44],[32,40.4,1],[30,40,1],[30.4,33]]);f.N(F.cream,[[31,27],[31,33]],2);f.F([[34,30],[34,40]],-1,0);
 f.L(F.plum,[[31,27.4,1.4],[26.4,30.6,1.2],[22.4,27,1.1]],{b:-1});
 f.P(F.copper,[[31.4,24,1],[31.6,27,1],[27.6,28],[25.4,27],[25.6,24.8],[28,25]],{});f.N(F.bark,[[21,24],[26,26]],1);f.px(20,24,F.bark,2);f.px(27,26,F.bark,1);f.px(29,26,F.bark,1);f.D(21,25,['33','22'],{3:[s,3],2:[s,2]});
 f.L(F.plum,[[37,28.6,1.6],[40.6,33.4,1.4],[37,31.6,1.2]]);f.N(F.cream,[[20,20],[37,30]],3);f.D(35,29,['33','22'],{3:[s,3],2:[s,2]});
 f.L(s,[[32,22.6,1],[33,26,1]],{b:-1});egg(f,s,30.4,24.4);
 f.P(F.coal,[[27.4,20.4],[28.4,17.4],[32,16.2],[35.4,18.4],[35.6,22],[37.4,27,1],[34.4,25],[33,22.4,1],[32.4,20,1],[29.6,19.4]]);f.K(F.coal,34,19,38,21,38.4,26,1.3);
},
granny(f){const s=F.pale;
 f.N(F.bark,[[21,41],[21,57]],1);f.N(F.bark,[[20,43],[21,40],[23,40]],1);
 shoe(f,F.bark,29,58,1);shoe(f,F.bark,35,58,1);
 f.P(F.ink,[[28,44],[35,42],[40,47],[41,56,1],[27,56.4,1],[27.4,50]]);f.F([[33,46],[33,56]],-1,0);f.F([[37,48],[38,56]],-1,0);
 f.L(F.wine,[[28.4,41,1.5],[24.6,43.4,1.3]],{b:-1});f.D(22,42,['33','22'],{3:[s,3],2:[s,2]});
 f.P(F.wine,[[26.4,38],[30,35],[36,35],[40.4,40],[41,47],[43,51,1],[36,49],[30,46],[27.4,43]]);f.F([[34,38],[37,48]],-1,0);f.F([[37,38],[40,49]],-1,0);for(const[x,y]of[[42,52],[40,51],[38,51],[36,50],[34,49],[32,48]])f.px(x,y,F.wine,3);
 f.N(F.bark,[[38,44],[36,49]],3);f.P(F.bark,[[31.6,49.4,1],[39.4,49.4,1],[38,54,1],[33,54,1]],{b:1});f.N(F.bark,[[32,51],[38,51]],1);f.px(34,48,F.sage,3);f.px(35,47,F.sage,4);f.px(36,48,F.sage,3);f.px(37,47,F.ochre,3);
 egg(f,s,27.4,38.4);
 f.P(F.silver,[[24.4,34.6],[25,31.6],[29,30.2],[32.6,32],[32.6,35.6],[31,38,1],[29.8,35.6,1],[28,33.6]]);f.E(F.silver,33.4,31.2,2.3,2.2);
},
child(f){const s=F.dark; // coat too big, a jar of fireflies
 f.L(F.ink,[[31,51,1.4],[30.4,56,1.2]],{b:-1});shoe(f,F.wine,30.4,58,1);f.L(F.ink,[[34.4,51,1.4],[35.4,56,1.2]]);shoe(f,F.wine,35.4,58,1);
 f.P(F.ochre,[[29.4,44],[31.6,42.4],[34.4,42.4],[37,44.4],[37.4,49],[38.4,53,1],[28.6,53,1],[29,48]]);f.F([[33,45],[33,53]],-1,0);
 f.P(F.teal,[[25.4,46,1],[29,46,1],[29,51,1],[25.4,51,1]],{raw:1,b:1});f.N(F.bark,[[25,45],[28,45]],2);f.px(26,48,F.glow,3);f.px(27,49,F.glow,2);f.px(27,47,F.glow,4);
 f.L(F.ochre,[[36,45,1.5],[34.4,49.4,1.4],[30.4,49.6,1.3]]);f.px(29,49,s,3);f.px(29,50,s,2);
 f.P(F.wine,[[29,42],[32,41],[36,42],[36,44.4],[30,44.4]]);f.K(F.wine,35,43,39,44,40.4,49,1.1);
 egg(f,s,31.6,42.6);
 f.E(F.coal,33,37.6,4.6,3.7);f.D(28,37,['.22','322','332','322'],{3:[s,3],2:[s,2]});f.px(37,35,F.coal,3);f.px(31,33,F.coal,3);f.px(28,35,F.coal,2);f.px(38,38,F.coal,1);f.px(35,33,F.coal,2);
},
hunter(f){const s=F.tan; // hood up, longbow taller than the rest
 f.L(F.bark,[[30,44,2.5],[27.6,50,2.1],[27,56,1.8]],{b:-1});shoe(f,F.coal,27,58);f.L(F.bark,[[36.6,44,2.7],[39,50,2.2],[39.4,56,1.8]]);shoe(f,F.coal,39.4,58);
 for(const[x,y]of[[40,22],[42,23],[44,25]]){f.N(F.bark,[[x,y+2],[x-2,y+7]],3);f.px(x,y,F.cream,3);f.px(x,y+1,F.cream,3);f.px(x+1,y,F.cream,2)}
 f.P(F.moor,[[25,33],[30,29],[37,29],[42.4,33],[43,40],[41,48,1],[26,48,1],[25.6,41]],{b:-1});f.P(F.sage,[[28.6,34,1],[36,34,1],[36.4,47.4,1],[27.6,47.4,1]],{b:0});f.N(F.coal,[[28,41],[36,41]],2);f.px(31,41,F.ochre,3);
 f.P(F.moor,[[24,34],[29,29.4],[33,30.4],[31,37],[29,46],[27.6,52,1],[23.6,50,1],[23.6,41]]);f.F([[28,34],[26,50]],-1,0);
 f.P(F.moor,[[33,30.4],[38,29.4],[43,33.4],[44.6,42],[45,52,1],[39.4,54,1],[37.4,44],[36,36]]);f.F([[40,35],[42,53]],-1,0);f.F([[38,34],[39,44]],-1,0);
 f.N(F.cream,[[21,20],[21,57]],2);f.N(F.bark,[[21,19],[18,24],[16,31],[16,45],[18,52],[21,58]],1);f.N(F.bark,[[17,31],[17,45]],2);
 f.L(F.bark,[[25.6,37.4,1.8],[20,38.6,1.4]],{});f.D(16,37,['33','22','22'],{3:[s,3],2:[s,2]});
 egg(f,s,31.6,29);f.P(F.brown,[[28.6,26.6],[31,27.4,1],[34,25,1],[35,28],[32,32],[29.4,30]],{});
 f.P(F.moor,[[28.6,25,1],[28.4,22],[31,19.6],[35.6,19.6],[38.6,23],[38.4,28],[36,32],[32.6,32,1],[34.6,28],[33.4,24.4],[31,23]],{b:0});
},
man_side(f){const s=F.tan;
 f.N(F.bark,[[24,33],[44,24]],1);f.P(F.stone,[[42.6,22,1],[45.4,26,1],[50,23.4],[51,20],[47,20.4]],{});
 f.L(F.ink,[[33,40,1.8],[36,47,1.6],[40.4,53,1.3]],{b:-1});f.P(F.bark,[[39,52,1],[42,53.4,1],[41,58,1],[38,58,1],[39,55.6,1]],{raw:1,b:-1});
 f.L(F.ink,[[32,40,2],[28.6,47,1.7],[25,54,1.4]]);f.P(F.bark,[[23.4,53,1],[26.4,55,1],[26,58,1],[20.4,56.4,1],[20.6,54.6,1]],{raw:1,b:0});
 f.P(F.rust,[[29.6,30.4],[31.6,28.4],[34.4,28.6],[36,31],[35.4,37],[37,44,1],[29.4,44.4,1],[29.4,37]]);f.F([[33,38],[34,44]],-1,0);f.N(F.bark,[[30,38],[35,38]],1);
 f.L(F.rust,[[33.4,31,1.7],[31,36,1.5],[27.4,33.4,1.3]]);f.D(25,31,['33','22'],{3:[s,3],2:[s,2]});f.P(F.cream,[[30.6,28,1],[34,27.6,1],[33,30,1]]);
 f.L(s,[[32,26,1],[32.6,28.4,1.1]],{b:-1});egg(f,s,31,27);f.px(27,24,s,3);
 f.P(F.brown,[[28,22.4],[29.4,19.6],[33,18.8],[36.4,21],[36.4,25],[34.6,26.6,1],[33,25,1],[32,22.6,1],[30,22]]);f.px(37,23,F.brown,1);
},
bard_back(f){const s=F.pale; // the fiddle in its case
 f.L(F.coal,[[31.4,38,1.6],[30.4,47,1.3],[30,56,1.2]]);shoe(f,F.coal,30,58,0);f.L(F.coal,[[34.6,38,1.7],[36,47,1.4],[36.4,55,1.2]],{b:-1});shoe(f,F.coal,36.4,57,0);
 f.L(F.plum,[[29.6,27.4,1.5],[27,33,1.3],[27.4,38.4,1.2]]);f.D(26,39,['33','22'],{3:[s,3],2:[s,2]});f.L(F.plum,[[37,27.4,1.5],[39.4,33,1.3],[38.6,38.4,1.2]],{b:-1});f.D(38,39,['22','11'],{2:[s,2],1:[s,1]});
 f.P(F.plum,[[29,27.4],[32,25.6],[35,25.6],[37.6,27.6],[36.6,34],[36.8,39],[39,51,1],[28,51,1],[30,39],[30,33]]);f.F([[33,41],[33,51]],-2,0);f.F([[36,40],[37,51]],-1,0);
 f.N(F.coal,[[30,27],[34,33]],1);f.L(F.bark,[[38.4,22,1.4],[36,29,1.4]],{b:0});f.E(F.bark,35.4,31.4,2.9,2.7,{sep:0});f.E(F.bark,33.6,37,3.9,3.5,{sep:0});f.px(38,32,F.plum,1);f.px(31,33,F.plum,1);f.N(F.coal,[[31,35],[37,37]],2);f.px(34,36,F.ochre,4);f.px(36,30,F.ochre,3);f.px(37,24,F.ochre,2);
 f.L(s,[[32.6,22,1],[33,25.6,1]],{b:-1});egg(f,s,33,24.4,{back:1});f.P(F.coal,[[29.4,20.6],[31,17],[34,16.2],[37,18.4],[36.8,21.6],[34.6,23.4],[31.4,23.2],[29.6,22.6]]);f.N(F.ochre,[[32,23],[33,23]],3);f.K(F.coal,32.6,23,31,26,32,31,1.2);
},
};
// STYLE_F.draw(name,{flip,short}) -> {w:64,h:64,d:RGBA bytes}; ground line is y=58, middle is x=32
const STYLE_F={names:Object.keys(CAST_F),draw(n,o={}){const f=new Fig(o);CAST_F[n](f);return f.done({soft:true})}};
if(typeof module!=='undefined')module.exports=STYLE_F;
