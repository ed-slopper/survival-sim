'use strict';
// STYLE H, "Ink comic". Flat strong colour on the lit side, spotted black on the other, edges feathered like a brush.
// Every shape is cut from straight lines; a row of each shape runs light > colour > shade > ink, and where the ink begins is the drawing.
const STYLE_H=(()=>{
const W=64,H=84,FY=78,SC=.8,ti=x=>Math.floor((x+.5-32)*SC+32),tj=y=>Math.floor((y+.5-FY)*SC+FY),ix=x=>(x+.5-32)/SC+31.5,iy=y=>(y+.5-FY)/SC+FY-.5,fit=s=>({x0:ti(s.x0)-1,x1:ti(s.x1)+1,y0:tj(s.y0)-1,y1:tj(s.y1)+1,in:(x,y)=>s.in(ix(x),iy(y))});
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const K='#16101f',K2='#33254a'; // ink, and the one faint blue that is allowed inside it
// [light, colour, shade]
const C={red:['#ff7a4d','#e23a2e','#93203a'],gold:['#ffe07a','#f6ab26','#b8611f'],blue:['#5fa0f0','#2b5fc4','#24357f'],teal:['#5fd9b8','#1c9d8c','#17596b'],bone:['#fffaea','#f3dfb8','#b89a86'],plum:['#b878d0','#7b3f9c','#4a2568'],brown:['#c98a50','#8f5330','#56303a'],tan:['#eec07e','#c98a48','#85502f'],grey:['#d9dbe4','#9a9cb4','#5d5b7c'],night:['#4d5790','#2f2f5c','#211b3c'],green:['#a6d64c','#5c9a35','#2f5f3c'],rose:['#ffb0a8','#e8697a','#9c3560']};
const S={pale:['#ffdcb8','#f2b48c','#b86f5c'],tan:['#f5c08a','#d9935c','#955043'],brown:['#d1905e','#a2623f','#663538'],deep:['#a86c4a','#77442f','#452530']};
// ---- shapes: a test for a pixel and a box
const poly=p=>{const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);return{x0:Math.floor(Math.min(...xs)),x1:Math.ceil(Math.max(...xs)),y0:Math.floor(Math.min(...ys)),y1:Math.ceil(Math.max(...ys)),in(x,y){x+=.5;y+=.5;let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[d,e]=p[j];if(b>y!==e>y&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c}}};
const soft=(p,k=4)=>{const o=[],n=p.length;for(let i=0;i<n;i++){const a=p[(i+n-1)%n],b=p[i],c=p[(i+1)%n],d=p[(i+2)%n];for(let s=0;s<k;s++){const t=s/k,f=q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t*t*t);o.push([f(0),f(1)])}}return poly(o)};
const limb=(p,w0,w1=w0)=>{const n=p.length-1,xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),m=Math.max(w0,w1)+1;return{x0:Math.floor(Math.min(...xs)-m),x1:Math.ceil(Math.max(...xs)+m),y0:Math.floor(Math.min(...ys)-m),y1:Math.ceil(Math.max(...ys)+m),in(x,y){x+=.5;y+=.5;for(let i=0;i<n;i++){const[a,b]=p[i],[c,d]=p[i+1],vx=c-a,vy=d-b,t=cl(((x-a)*vx+(y-b)*vy)/(vx*vx+vy*vy||1),0,1),w=w0+(w1-w0)*(i+t)/n;if((x-a-vx*t)**2+(y-b-vy*t)**2<=w*w)return true}return false}}};
const oval=(cx,cy,rx,ry,a=0)=>{const m=Math.max(rx,ry)+1,c=Math.cos(a),s=Math.sin(a);return{x0:Math.floor(cx-m),x1:Math.ceil(cx+m),y0:Math.floor(cy-m),y1:Math.ceil(cy+m),in(x,y){x+=.5-cx;y+=.5-cy;const u=(x*c+y*s)/rx,v=(y*c-x*s)/ry;return u*u+v*v<=1}}};
const box=(x,y,w,h)=>({x0:x,x1:x+w,y0:y,y1:y+h,in:(a,b)=>a>=x&&a<x+w&&b>=y&&b<y+h});
const minus=(a,b)=>({...a,in:(x,y)=>a.in(x,y)&&!b.in(x,y)}),both=(a,b)=>({...a,in:(x,y)=>a.in(x,y)&&b.in(x,y)});
// ---- the page
class Pix{
 constructor(w=W,h=H){this.w=w;this.h=h;this.c=new Array(w*h).fill(null)}
 at(x,y){return x<0||y<0||x>=this.w||y>=this.h?-1:y*this.w+x}
 px(x,y,c){return this.raw(ti(Math.round(x)),tj(Math.round(y)),c)}
 raw(x,y,c){const i=this.at(x,y);if(i>=0)this.c[i]=c;return this}
 // k: how far across each row the colour reaches before the ink. j: feathering of that edge. hi: width of the light on the left
 part(s,c,o={}){s=fit(s);const k=o.k===undefined?.62:o.k,j=o.j===undefined?1:o.j,rows=[],hi=o.hi===undefined?1:o.hi;
  for(let y=s.y0;y<=s.y1;y++)for(let x=s.x0;x<=s.x1;x++)if(this.at(x,y)>=0&&s.in(x,y))(rows[y]=rows[y]||[]).push(x);
  if(o.line!==0)for(const y in rows)for(const x of rows[y])for(const[a,b]of[[1,0],[0,1],[-1,0],[0,-1]])if(!s.in(x+a,+y+b)){const i=this.at(x+a,+y+b);if(i>=0&&this.c[i])this.c[i]=o.lc||K}
  for(const ys in rows){const y=+ys,q=rows[y],a=q[0],n=q[q.length-1]-a+1,f=j?[0,1,-1,0,1,0][((y%6)+6)%6]*j*.6:0,e=a+n*k+f;for(const x of q){let v=x<a+hi&&n>2?c[0]:x<e-Math.max(.6,n*.13)?c[1]:x<e?c[2]:K;if(k>=1)v=x<a+hi&&n>2?c[0]:c[1];this.raw(x,y,v)}}return this}
 // paint or ink laid over what is there already, never past its edge
 over(s,c,only){s=fit(s);for(let y=s.y0;y<=s.y1;y++)for(let x=s.x0;x<=s.x1;x++){const i=this.at(x,y);if(i>=0&&this.c[i]&&s.in(x,y)&&(!only||only.includes(this.c[i])))this.c[i]=c}return this}
 line(x0,y0,x1,y1,c=K){x0=ti(Math.round(x0));x1=ti(Math.round(x1));y0=tj(Math.round(y0));y1=tj(Math.round(y1));const n=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0)));for(let i=0;i<=n;i++)this.raw(Math.round(x0+(x1-x0)*i/(n||1)),Math.round(y0+(y1-y0)*i/(n||1)),c);return this}
 dots(c,...q){for(const[x,y]of q)this.px(x,y,c);return this}
 tall(y,n){for(let k=0;k<n;k++)for(let j=0;j<y;j++)for(let x=0;x<this.w;x++)this.c[j*this.w+x]=this.c[(j+1)*this.w+x];return this}
 done(){const o=this.c.slice();for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++){const i=y*this.w+x;if(this.c[i])continue;const g=(a,b)=>{const j=this.at(x+a,y+b);return j>=0&&this.c[j]};if(g(-1,0)||g(1,0)||g(0,1)||g(0,-1))o[i]=K}return{w:this.w,h:this.h,c:o}}
}
// ---- parts
const leg=(p,a,b,c,r,w=2.4,k=.5)=>p.part(limb([a,b,c],w,w*.78),r,{k});
// sharp boot, toe out: way -1 left, 1 right
const boot=(p,x,y,way,r=C.brown,h=9,w=2.2)=>{const f=q=>q.map(([a,b])=>[x+a*way,y+b]);p.part(poly(f([[-w,-h],[w,-h],[w+.2,-3],[w+4,-.6],[w+4,1],[-w,1]])),r,{k:way<0?.7:.5});p.line(x-w,y-h,x+w-1,y-h,r[0]);p.line(x-w*way,y,x+(w+3)*way,y,K)};
const hand=(p,x,y,s,o={})=>{p.part(poly([[x-2,y-2],[x+1.6,y-2.2],[x+2.2,y+.6],[x+1,y+2.4],[x-1.6,y+2.2],[x-2.4,y]]),s,{k:.8,j:0});if(o.f!==0)p.px(x,y+1,s[2])};
const arm=(p,a,b,c,r,w=2.4,o={})=>p.part(limb([a,b,c],w,w*.8),r,{k:.6,...o});
// head: a cut jaw, half of it in ink. The eye is a line under a brow
const head=(p,x,y,s,o={})=>{const w=o.w||4,h=o.h||5.4,ch=o.chin||0;p.part(poly([[x-w,y-h+1],[x+w,y-h+1],[x+w,y+1],[x+w-1.4+ch,y+h-1.6],[x+1+ch*.5,y+h],[x-1.6,y+h],[x-w+.6,y+h-2.4],[x-w,y]]),s,{k:o.k||.74,j:0,hi:1})};
// the face is stamped, not modelled: ten columns, light from the left, a line for each eye. Swap rows to get another person
const FACE={man:['hsssssd.','hsssssd.','KKKsKKK.','hsssssd.','hKKsKKd.','hshsssd.','hssdssd.','.hssssd.','.hsKKd..','..ssd...'],
 woman:['.hsssd..','hssssd..','hKKsKKd.','hssssd..','hKKsKKd.','hshssd..','hssdsd..','.hsssd..','..rrd...','..sd....'],
 smirk:['hssssd..','hssssd..','hKKsKKd.','hssssd..','hKKsKKd.','dshsdd..','hssdsKd.','.hKKsd..','.hsssd..','..sdd...'],
 patch:['hssssKK.','hKKsKKK.','hsssKKKK','hKKsKKKK','hshssdd.','hssdssd.','.hssssd.','.hsssd..','..ssd...'],
 cool:['.hsssd..','hssssd..','KKKKKKKK','KwbKbbK.','KbbKbbK.','hshssd..','hssdsd..','.hsssd..','.hKKsd..','..ssd...']};
const stamp=(p,x,y,s,rows,o={})=>{const k={h:s[0],s:s[1],d:s[2],K,w:C.bone[0],b:'#3a3f7c',r:C.red[1]};x=ti(x);y=tj(y)+(o.y||0);rows.forEach((q,j)=>{for(let i=0;i<q.length;i++){const c=q[i];if(c==='.')continue;p.raw(x+i,y+j,k[c])}});for(let j=0;j<rows.length;j++){const q=rows[j].replace(/\.+$/,'').length;p.raw(x+q,y+j,K);const l=rows[j].search(/[^.]/);if(l>0)p.raw(x+l-1,y+j,K)}};
const neck=(p,x,y,s,h=4)=>p.part(poly([[x-1.8,y-h],[x+2,y-h],[x+2.4,y+1],[x-2.2,y+1]]),[s[1],s[2],K],{k:.5,j:0});

const who={
 gardener(p){ // shovel on the shoulder, hip out, hand in pocket
  p.line(19,18,43,43,C.tan[0]);p.line(20,18,44,43,C.tan[2]);p.part(poly([[11,14],[15,9],[21,12],[22,17],[20,20],[15,19]]),C.grey,{k:.7});p.line(14,12,19,17,C.grey[0]);
  leg(p,[31,50],[28,61],[24,71],C.night,2.8,.55);boot(p,23,FY-1,-1,C.tan);leg(p,[36,50],[38,62],[38,71],C.night,2.8,.5);boot(p,38,FY,1,C.tan);
  p.part(poly([[24,36],[30,33.5],[38,35],[43,38],[41,45],[39,52],[28.6,51],[28,45]]),C.red,{k:.66});p.over(poly([[31,34],[36,34.6],[34,41]]),C.bone[1]);p.line(34,42,34,50,C.red[2]);p.line(29,51,38,52,K);p.dots(C.gold[0],[33,51],[34,51]);
  arm(p,[27,38],[21,45],[27,51],S.tan,2);p.part(limb([[27,37],[22.6,43]],2.9,2.8),C.red,{k:.75});p.line(20,45,24,46,C.red[0]);
  neck(p,33,34,S.tan);stamp(p,28,22,S.tan,FACE.man);
  p.part(poly([[26.6,27],[26,21],[29,16],[36,14],[43,14.6],[40,18],[41,23],[39,29],[37.4,24],[34,21.6],[30,23.4],[28.4,24]]),C.brown,{k:.6});p.line(30,18,36,16,C.brown[0]);p.line(32,20,38,18,C.brown[2]);
  arm(p,[40,39],[46,46],[41,41],S.tan,2);p.part(limb([[39.6,38],[44.6,43.6]],2.9,2.7),C.red,{k:.4});hand(p,40,40,S.tan);
 },
 gardenerW(p){ // yellow oilskin with the collar up, blowing open; red can
  leg(p,[31,54],[28,64],[26,71],C.night,2.2,.6);boot(p,25,FY,-1,C.teal,12,2.3);leg(p,[36,54],[39,64],[41,70],C.night,2.2,.4);boot(p,42,FY-1,1,C.teal,12,2.3);
  p.part(poly([[27,36],[37,35],[40,40],[38,48],[42,58],[47,66],[39,65],[35,58],[31,63],[24,67],[15,65],[23,57],[28,47],[26,41]]),C.gold,{k:.64});
  p.over(poly([[33,40],[36,40],[36,48],[39,66],[33,66],[32,52]]),K);p.over(poly([[30,38],[35,37],[34.6,46],[32,46]]),C.bone[1],[...C.gold,K]);p.line(28,48,38,47,K);p.dots(C.red[0],[33,47]);p.line(24,63,29,52,C.gold[2]);p.line(20,63,26,53,C.gold[0]);
  arm(p,[28,39],[21,45],[28,49],C.gold,2.5,{k:.7});hand(p,28,49,S.brown);
  arm(p,[38,39],[43,46],[45,53],C.gold,2.4,{k:.5});hand(p,45.4,55,S.brown);p.line(41,58,44,56,C.red[0]);p.line(48,58,45,56,C.red[2]);p.part(poly([[40,59],[49,59],[50,68],[40,68]]),C.red,{k:.6});p.line(49,64,53,59,C.red[1]);p.line(50,65,54,59,C.red[2]);p.line(52,57,55,59,C.red[0]);
  p.part(poly([[25,36],[27,30],[31,36],[36,35],[40,30],[41,37],[35,41]]),C.gold,{k:.6});
  neck(p,33,36,S.brown);stamp(p,29,24,S.brown,FACE.woman);
  p.part(poly([[25,34],[25.6,24],[30,19],[36,19],[41,23],[42.4,35],[38.4,32],[38,26],[33,22.6],[30.4,24.6],[29,33]]),[C.blue[0],K2,K],{k:.55,hi:0});p.line(28,23,31,21,C.blue[0]);p.line(27,25,27,30,C.blue[1]);
  p.part(poly([[38,22],[45,17],[44,22],[40,25]]),C.green,{k:.8,j:0});
 },
 wizard(p){ // one long bend from hem to hat; night sky inside the ink
  p.part(poly([[27,38],[36,36],[42,42],[43,54],[48,68],[53,77],[40,78],[28,77],[14,78],[21,66],[25,52]]),C.blue,{k:.46});p.dots(C.bone[0],[38,60],[42,68],[36,71],[45,73],[39,50]);p.dots(C.gold[0],[41,63],[34,65],[47,76],[40,74]);p.line(17,77,26,55,C.blue[0]);p.line(24,76,29,57,C.blue[2]);p.line(31,76,32,62,K);
  p.part(poly([[23,50],[40,49],[40,53],[23,54]]),C.gold,{k:.6});p.part(poly([[27,53],[31,53],[29,68],[26,66]]),C.gold,{k:.7});
  p.part(poly([[38,40],[43,41],[50,47],[52,60],[46,63],[42,52]]),C.blue,{k:.35});hand(p,49,62,S.pale);p.line(48,34,49,77,C.brown[1]);p.line(49,34,50,77,K);p.part(poly([[45,34],[49,27],[53,33],[51,38],[47,39]]),C.teal,{k:.6});p.line(47,33,49,30,C.teal[0]);
  p.part(poly([[29,39],[26,46],[14,39],[8,46],[12,53],[24,53],[31,47]]),C.blue,{k:.7});p.over(poly([[8,45],[14,39],[15,43],[12,52]]),K);hand(p,12,40,S.pale);
  p.dots(C.gold[0],[11,34],[11,33],[10,34],[12,34],[11,35]);p.dots(C.gold[1],[11,31],[8,34],[14,34],[11,32],[9,34],[13,34]);p.dots(C.bone[0],[11,34]);
  head(p,33,29,S.pale,{w:4.4,h:5});p.line(29,29,30,29);p.line(34,29,35,29);p.line(28,27,31,28,C.bone[0]);p.line(33,28,36,27,C.bone[1]);p.dots(S.pale[0],[31,29],[31,30],[30,31],[31,31]);p.dots(S.pale[2],[32,31],[32,30]);
  p.part(poly([[28,33],[32,32],[37,31],[38,37],[36,45],[31,55],[29,46],[27,38]]),C.bone,{k:.6});p.line(31,36,31,48,C.bone[2]);p.line(33,35,33,44,K);
  p.part(poly([[25,26],[27,18],[27,10],[31,3],[40,1],[46,6],[40,6.4],[37,10],[39,18],[42,26]]),C.blue,{k:.5});p.line(29,16,37,13,K);p.line(28,17,33,16,C.blue[0]);
  p.part(poly([[17,29],[25,23.4],[34,22],[43,22.4],[50,18.6],[45,26],[34,26.6],[25,27.6]]),C.blue,{k:.55});p.part(poly([[26,21],[40,19.4],[41,23],[26,25]]),C.gold,{k:.6,j:0});
 },
 shopkeeper(p){ // a wall of a man on tiny feet, flicking a coin
  p.part(poly([[24,63],[32,64],[31,74],[27,74]]),C.night,{k:.6});p.part(poly([[34,64],[43,62],[39,74],[35,74]]),C.night,{k:.4});boot(p,28,FY,-1,C.brown,4,2);boot(p,37,FY,1,C.brown,4,2);
  p.part(poly([[18,39],[25,33],[38,33],[46,39],[50,50],[49,60],[43,67],[31,69],[20,67],[14,60],[13,50]]),C.bone,{k:.72});
  p.part(poly([[21,37],[28,35],[32,48],[37,35],[43,37],[47,50],[46,61],[40,66.6],[32,68],[22,66],[17,60],[16,50]]),C.red,{k:.7});p.over(poly([[27,34],[38,34],[32,48]]),C.bone[1]);p.over(poly([[35,36],[38,34],[32,48],[32,45]]),C.bone[2]);p.line(32,49,31,67,K);p.dots(C.gold[0],[30,52],[30,57],[29,62]);p.line(22,58,29,60,C.gold[1]);p.line(22,57,24,55,C.gold[1]);p.over(poly([[36,56],[43,54],[43,57],[36,59]]),C.gold[2]);
  arm(p,[44,41],[51.4,50],[45,57],C.bone,3.8,{k:.6});p.line(49,54,52,49,K);hand(p,43.6,57,S.pale);
  arm(p,[19,41],[9,48],[8,38],C.bone,3.9,{k:.7});p.line(7,43,12,43,C.red[1]);p.line(7,44,12,44,C.red[2]);hand(p,8,36,S.pale);p.dots(C.gold[0],[8,29],[9,29],[8,28],[9,28]);p.dots(C.gold[1],[10,28],[10,29],[9,30],[8,30]);p.dots(C.bone[0],[8,28]);
  head(p,32,27,S.pale,{w:5.8,h:7.4,k:.84});p.part(poly([[26,31],[38,31],[40,35],[32,37],[25,35]]),S.pale,{k:.7});p.part(poly([[27,35],[32,37],[37,35],[38,39],[32,38],[26,39]]),C.teal,{k:.6,j:0});
  p.line(28,25,30,25);p.line(34,25,36,25);p.line(27,23,30,23.4);p.part(poly([[31,25.4],[33.4,25.6],[34,29],[30,29]]),S.pale,{k:.7,j:0});p.dots(C.rose[1],[27,28],[28,28]);
  p.part(poly([[24,27],[27,29],[32,29],[37,29],[41,27],[39,31],[34,32],[32,31],[30,32],[26,31]]),[K2,K,K],{k:1,hi:0,line:0});
  p.part(poly([[27,21],[28,15],[32,13.4],[36,15],[38,21]]),C.night,{k:.5});p.part(poly([[23,21.4],[26,20],[38,20],[42,21],[39,23],[26,23]]),C.night,{k:.6,j:0});p.line(28,19,36,19,C.red[1]);
 },
 soldier(p){ // coat worn as a cape, straight as a flagpole, one good eye
  p.part(poly([[24,35],[39,35],[45,42],[48,58],[50,68],[42,70],[32,67],[22,70],[13,67],[16,56],[18,42]]),C.teal,{k:.42});p.over(poly([[26,38],[39,38],[43,69],[21,69]]),K);p.over(poly([[21,69],[25,46],[26,46],[24,69]]),C.red[1]);p.over(poly([[41,66],[40,44],[42,44],[44,69]]),C.red[2]);
  leg(p,[30,52],[29,62],[29,70],C.bone,2.4,.6);leg(p,[35,52],[36,62],[36,70],C.bone,2.4,.4);boot(p,29,FY,-1,C.night,14,2.4);boot(p,36,FY,1,C.night,14,2.4);
  p.part(poly([[26,37],[38,37],[39,45],[37,54],[28,54],[26,45]]),C.red,{k:.6});for(const y of[40,43,46,49])p.dots(C.gold[0],[31,y],[34,y]);p.line(27,51,37,51,C.bone[1]);p.dots(C.gold[0],[32,51]);p.dots(C.gold[0],[28,41],[29,41]);p.dots(C.blue[0],[28,42],[29,42]);p.dots(C.bone[0],[28,43]);
  p.part(poly([[17,42],[20,37],[27,34],[29,37],[25,42]]),C.gold,{k:.7});p.part(poly([[37,37],[39,34],[45,37],[47,42],[40,42]]),C.gold,{k:.35});for(const x of[18,20,22])p.line(x,42,x,44,C.gold[1]);for(const x of[42,44])p.line(x,42,x,44,C.gold[2]);
  arm(p,[22,43],[19,51],[27,55],C.red,2.3,{k:.7});p.line(28,55,26,77,C.brown[1]);p.line(29,55,27,77,K);p.part(poly([[24,53],[30,52],[31,55],[25,56]]),C.gold,{k:.7,j:0});hand(p,28,56,C.bone);
  neck(p,33,35,S.tan,3);p.part(poly([[29,34],[36,33.6],[37,37],[28,37]]),C.red,{k:.6,j:0});stamp(p,28,22,S.tan,FACE.patch);
  p.part(poly([[26,32],[28,29.6],[32,30],[36,29.4],[39,31.4],[35,32],[32,31.6],[29,32]]),C.bone,{k:.8,j:0});
  p.part(poly([[25,20],[26,15],[34,13],[41,14],[40,21]]),C.teal,{k:.5});p.part(poly([[25,18.6],[40,18.6],[40,21.6],[26,21.6]]),C.red,{k:.6,j:0});p.dots(C.gold[0],[32,16],[31,17],[32,17],[33,17],[32,18]);p.part(poly([[23,24],[27,21.4],[37,21.4],[36,23]]),[K2,K,K],{k:1,hi:0,line:0});p.line(25,23,28,22,C.grey[1]);
 },
 miner(p){ // leaning on the pick, lamp lit, dungarees with one strap down
  p.line(18,38,17,77,C.tan[1]);p.line(19,38,18,77,C.brown[2]);p.part(poly([[8,76],[12,71.6],[18,70],[24,71.6],[28,76],[23,74.4],[18,74],[13,74.6]]),C.grey,{k:.7,j:0});
  leg(p,[32,53],[30,63],[29,71],C.blue,3,.55);boot(p,28,FY,-1,C.brown,8,2.7);leg(p,[38,53],[42,62],[43,70],C.blue,3,.45);boot(p,43,FY-1,1,C.brown,8,2.7);p.dots(C.gold[1],[29,62],[30,62],[29,63]);
  p.part(poly([[27,38],[33,35],[40,37],[44,40],[41,47],[41,55],[30,55],[30,47]]),C.bone,{k:.7});p.part(poly([[31,44],[40,44],[42,55],[36,58],[29,55]]),C.blue,{k:.58});p.line(32,43,31,37,C.blue[1]);p.line(33,43,32,37,C.blue[2]);p.over(box(33,46,5,4),C.blue[2]);p.line(33,46,37,46,C.blue[0]);p.part(limb([[40,48],[45,53],[43,58]],1.1,1),C.blue,{k:.6,j:0});p.dots(C.gold[0],[32,44]);
  arm(p,[29,40],[23,45],[18,38],S.tan,2.5,{k:.72});p.part(limb([[29.4,39.6],[25.6,42.4]],3.1,3),C.bone,{k:.8,j:0});hand(p,18,36.6,C.tan);
  arm(p,[42,41],[49,48],[42,52],S.tan,2.5,{k:.5});p.part(limb([[41.6,40.6],[45,44.4]],3.1,3),C.bone,{k:.45,j:0});hand(p,42,52.4,C.tan);
  neck(p,35,36,S.tan);p.part(poly([[29,36],[34,37.6],[39,36],[38,40],[34,41],[30,39]]),C.red,{k:.6,j:0});stamp(p,29,24,S.tan,FACE.smirk);
  p.part(poly([[38,25],[42,28],[46,36],[44,42],[41,36],[38,33]]),C.red,{k:.6});p.line(28,27,28,31,C.red[1]);
  p.part(poly([[28,26],[29,19],[33,16.4],[38,17],[41,21],[41,26]]),C.gold,{k:.62});p.part(poly([[24,27],[29,24.4],[40,24.4],[43,26.6],[30,27]]),C.gold,{k:.6,j:0});p.line(35,17,36,22,C.gold[0]);p.part(box(31,19,4,4),C.bone,{k:1,hi:4});p.px(34,22,C.gold[1]);
 },
 musician(p){ // bent like a question mark behind a saxophone
  leg(p,[36,48],[31,60],[35,72],C.plum,2,.6);leg(p,[39,48],[43,60],[44,71],C.plum,2,.4);const shoe=(x,y,w)=>{p.part(poly([[x-2*w,y-4],[x+2*w,y-4],[x+8*w,y],[x+8*w,y+1],[x-2.4*w,y+1]]),C.bone,{k:w<0?1:.6,j:0});p.line(x+4*w,y,x+8*w,y,K)};shoe(34,FY,-1);shoe(45,FY,1);
  p.part(poly([[33,26],[40,24],[46,29],[47,38],[45,46],[49,57],[42,56],[39,52],[35,57],[29,55],[32,46],[32,36]]),C.plum,{k:.5});p.line(36,29,35,45,K);p.over(poly([[33,27],[38,25],[35,38]]),C.bone[1]);p.line(35,28,34,37,C.red[1]);p.line(36,28,35,37,C.red[2]);p.line(33,44,38,45,C.plum[2]);p.line(40,31,41,52,K2);p.line(43,31,44,53,K2);
  // sax
  p.line(28,20,25,22,C.gold[0]);p.line(25,22,26,26,C.gold[1]);p.part(limb([[26,25],[29,36],[30,47]],1.5,2),C.gold,{k:.62,j:0});p.part(limb([[30,47],[27,52],[21,50]],2.2,2.6),C.gold,{k:.8,j:0});p.part(poly([[23,53],[18,51],[13,41],[22,42]]),C.gold,{k:.6});p.line(12,41,22,42,C.gold[0]);p.line(14,42,21,43,C.gold[2]);for(const y of[31,35,40,44])p.dots(C.bone[0],[27+(y-28)*.14,y]);
  arm(p,[35,29],[24,33],[28,31],C.plum,2.2,{k:.7});hand(p,29,31,S.deep);arm(p,[43,31],[43,42],[33,41],C.plum,2.3,{k:.55});hand(p,31,41,S.deep);
  neck(p,37,25,S.deep,4);stamp(p,29,13,S.deep,FACE.cool,{y:2});
  p.part(poly([[29,12],[30,5],[39,4],[40,11]]),C.plum,{k:.5});p.part(poly([[29.6,9.6],[40,8.4],[40,11.4],[29.4,12.4]]),C.red,{k:.6,j:0});p.part(poly([[24,15],[28,11.6],[41,10.4],[46,11],[42,13.6],[30,15]]),C.plum,{k:.5,j:0});
  p.dots(C.bone[0],[12,33],[12,34],[12,35],[12,36],[13,33],[14,34],[11,37],[10,37]);p.dots(C.bone[0],[19,30],[19,31],[19,32],[18,33],[20,30]);
 },
 grandmother(p){ // four foot ten of fur coat, dark glasses, and a handbag that has seen action
  leg(p,[28,66],[28,70],[27,74],S.pale,1.5,.7);leg(p,[36,66],[37,70],[38,74],S.pale,1.5,.6);p.part(poly([[23,75],[30,74],[30,79],[22,79]]),C.rose,{k:.8,j:0});p.part(poly([[35,74],[41,75],[43,79],[35,79]]),C.rose,{k:.5,j:0});
  const F=[];for(let i=0;i<=14;i++){const x=16+i*2.3;F.push([x,68+(i%2?2.4:-.6)-Math.abs(i-7)*.15])}
  p.part(poly([[24,46],[39,46],[44,54],...F.reverse(),[19,56]]),C.plum,{k:.6});for(const[x,y]of[[22,58],[25,54],[27,61],[23,64],[29,56],[30,65],[33,60],[26,66],[32,52],[20,63]]){p.dots(C.plum[2],[x,y],[x+1,y+1]);p.px(x,y-1,C.plum[0])}for(const[x,y]of[[38,56],[41,62],[37,65]])p.dots(C.plum[1],[x,y],[x+1,y+1]);
  p.part(poly([[17,50],[22,43],[31,46],[40,42],[47,50],[43,53],[39,52],[37,56],[32,53],[28,56],[25,52],[21,54]]),C.bone,{k:.6});p.line(24,48,27,51,C.bone[2]);p.line(31,48,31,51,C.bone[2]);
  arm(p,[43,51],[49,54],[50,48],C.plum,2.8,{k:.6});hand(p,50,45,S.pale);p.line(51,46,54,50,C.brown[1]);p.line(49,47,46,50,C.brown[1]);p.part(poly([[44.6,51],[55,51],[57,60],[43.6,60]]),C.red,{k:.7});p.line(46,54,55,54,C.red[2]);p.part(box(49,53,4,3),C.gold,{k:.7,j:0});
  p.line(13,50,12,77,C.brown[1]);p.line(14,50,13,77,K);p.line(13,49,9,49,C.brown[0]);p.line(9,50,9,51,C.brown[1]);arm(p,[21,52],[15,58],[12,53],C.plum,2.8,{k:.7});hand(p,12,51,S.pale);
  stamp(p,26,33,S.pale,['hssssssd.','hsssssdd.','KKKKKKKKd','KwbKKbbKd','KbbKsbbKd','hKKshKKd.','rsshdssr.','rsssssd..','hsKKKsd..','.hsssd...','..sdd...'],{y:1});
  p.part(minus(poly([[24,40],[24,33],[28,28],[34,28],[39,33],[39,41],[35,46],[32,48],[28,45.6]]),poly([[24.6,35],[28,32],[34,32],[37.6,35],[37.4,41],[33,46.4],[28,46.4],[24.8,42]])),C.red,{k:.55,j:0});p.dots(C.bone[0],[27,31],[31,30],[35,31],[25,36],[37,35]);p.line(27,33,30,32,C.bone[0]);p.line(27,34,29,33,C.bone[1]);p.line(31,32,35,33,C.bone[1]);
 },
 child(p){ // cap sideways, somebody's old jacket, plaster on the knee, catapult ready
  p.part(limb([[29,63],[28,70],[27,74]],1.8,1.5),S.tan,{k:.7});p.part(limb([[35,63],[38,69],[39,73]],1.8,1.5),S.tan,{k:.55});p.dots(C.bone[0],[27,69],[28,69],[28,70]);const sn=(x,y,w)=>{p.part(poly([[x-2*w,y-5],[x+2*w,y-5],[x+6*w,y-1],[x+6*w,y+1],[x-2.4*w,y+1]]),C.red,{k:.7,j:0});p.line(x-2*w,y,x+5*w,y,C.bone[0]);p.dots(C.bone[0],[x+w*2,y-3])};sn(26,FY,-1);sn(40,FY-1,1);
  p.part(poly([[26,60],[37,60],[39,67],[33,67],[32,64],[31,67],[25,67]]),C.night,{k:.6});
  p.part(poly([[27,48],[37,48],[40,52],[39,63],[32,62],[25,63],[24,52]]),C.green,{k:.62});p.over(poly([[30,49],[35,49],[35,61],[31,61]]),C.bone[1]);for(const y of[51,54,57,60])p.over(box(30,y,5,1),C.blue[1],[C.bone[1]]);p.over(poly([[34,49],[36,49],[36,62],[34,62]]),K);p.dots(C.gold[0],[28,54]);
  arm(p,[26,51],[20,56],[25,61],C.green,2.4,{k:.7});arm(p,[38,51],[44,53],[46,47],C.green,2.4,{k:.55});hand(p,46.4,45,S.tan);p.line(46,42,46,40,C.brown[0]);p.line(46,40,43,36,C.brown[0]);p.line(46,40,49,36,C.brown[1]);p.line(43,35,41,40,C.red[0]);p.line(49,35,42,41,C.red[1]);
  p.part(poly([[27,46],[36,46],[37,49],[32,50.6],[27,49]]),C.red,{k:.6,j:0});stamp(p,27,35,S.tan,['hsssssd.','hKssKKd.','hsssssd.','hsKssKd.','hsKssKd.','hsshssd.','rssdssr.','.hsssKd.','.hKKKd..','..ssd...']);
  p.part(poly([[25,41],[24,35],[28,33],[36,33],[39,36],[38.4,42],[37.4,36.6],[32,35.4],[29,36.6],[27,36]]),C.brown,{k:.6});p.dots(C.brown[1],[24,42],[39,43]);
  p.part(poly([[26,35],[27,29],[32,27],[37,29],[38,34]]),C.gold,{k:.6});p.line(32,27,31,34,C.gold[2]);p.part(poly([[24,36],[27,32.6],[18,33],[15,36]]),C.gold,{k:.8,j:0});p.px(32,26,C.red[1]);
 },
 hunter(p){ // a door with a beard. Feet planted, bow taller than he is
  p.line(15,14,15,77,C.bone[1]);p.part(minus(oval(15,46,10,33),oval(18,46,10.4,32)),C.tan,{k:.6,j:0});
  leg(p,[28,54],[24,64],[21,72],C.brown,3.6,.55);boot(p,20,FY,-1,C.night,10,3.2);leg(p,[37,54],[42,64],[44,72],C.brown,3.6,.45);boot(p,45,FY,1,C.night,10,3.2);
  for(const[x,y,c]of[[41,17,C.red],[45,18,C.bone],[48,21,C.red]]){p.line(x,y,x-4,y+14,C.tan[1]);p.line(x-1,y,x-2,y+3,c[0]);p.line(x+1,y,x,y+3,c[1])}
  p.part(poly([[21,36],[43,36],[44,44],[40,58],[25,58],[21,45]]),C.green,{k:.6});p.part(poly([[25,53],[40,53],[40,57],[25,57]]),C.brown,{k:.6});p.part(box(30,53,5,4),C.gold,{k:.7,j:0});p.line(24,40,40,53,K);p.line(24,39,40,52,C.brown[0]);p.part(poly([[25,57],[30,57],[28,68],[25,64]]),C.brown,{k:.6});
  arm(p,[45,41],[53,50],[46,56],C.green,3.6,{k:.45});p.part(limb([[49,54],[47,56]],3,2.8),C.brown,{k:.6,j:0});hand(p,44,56,S.tan);
  arm(p,[19,41],[14,50],[12,45],C.green,3.6,{k:.7});
  p.part(poly([[10,40],[14,33],[22,32],[28,34],[32,38],[37,34],[43,32],[51,35],[55,42],[50,43],[48,47],[44,44],[40,47],[36,43],[32,46],[28,43],[25,48],[21,44],[17,47],[15,43]]),C.tan,{k:.55});for(const[x,y]of[[15,38],[20,37],[24,40],[18,41],[28,40]]){p.dots(C.brown[1],[x,y],[x+1,y+1])}p.dots(C.brown[1],[44,37],[48,40],[40,39]);
p.part(limb([[14,50],[9,47]],3,2.8),C.brown,{k:.75,j:0});hand(p,7,46,S.tan);p.dots(C.red[1],[6,41],[6,42],[6,51]);
  stamp(p,28,23,S.tan,FACE.man);
  p.part(poly([[26,28],[27.6,32],[31,31.8],[34,32.2],[37,31],[39,28],[38.6,35],[35,39],[32,42],[29,39],[26,34]]),C.red,{k:.58});p.line(30,32,34,32,K);p.line(30,34,30,38,C.red[2]);
  p.part(poly([[26,21],[28,13],[33,14],[37,12],[39,21]]),C.brown,{k:.5});p.part(poly([[26,18],[39,18],[39,21],[26,21]]),C.gold,{k:.6,j:0});p.part(poly([[16,20],[25,21],[32,20.6],[40,20.6],[50,17],[42,24],[32,24.6],[23,24.4]]),C.brown,{k:.55,j:0});p.line(38,18,45,8,C.bone[0]);p.line(39,18,46,9,C.bone[2]);p.line(45,8,46,8,C.red[1]);
 },
};
const ST=[{a:9,b:-9,up:0,la:0,lb:-3},{a:0,b:2,up:1,la:0,lb:-6},{a:-9,b:9,up:0,la:-3,lb:0},{a:2,b:0,up:1,la:-6,lb:0}];
const side={
 gardenerW(p,f){const s=ST[f],u=-s.up,q=f%2;
  const L=(d,l,far)=>{p.part(limb([[33,54+u],[35+d*.45,63+u],[33+d,70+l]],2.2,1.8),C.night,{k:far?.2:.6});const x=33+d,y=FY+l;p.part(poly([[x-2.4,y-11],[x+2.2,y-11],[x+2,y-3],[x+6.6,y-1],[x+6.6,y+1],[x-2.6,y+1]]),far?[C.teal[1],C.teal[2],K]:C.teal,{k:.6})};
  L(s.b,s.lb,1);
  L(s.a,s.la,0);
  p.part(poly([[29,36+u],[36,35+u],[38,41+u],[37,48+u],[40,57+u],[34,60+u],[26,62+u],[14-q*2,64+u-q*2],[22,56+u],[28,47+u],[27,41+u]]),C.gold,{k:.66});p.line(18-q,61+u,27,52+u,C.gold[0]);p.line(25,61+u,30,50+u,C.gold[2]);p.line(28,47+u,37,48+u,K);
  p.part(limb([[33,40+u],[32-s.a*.5,47+u],[35-s.a*.8,52+u]],2.5,2),C.gold,{k:.66});p.part(poly([[33-s.a*.8,51+u],[37-s.a*.8,51+u],[37-s.a*.8,55+u],[34-s.a*.8,55+u]]),S.brown,{k:.8,j:0});
  p.part(poly([[27,37+u],[28,30+u],[33,35+u],[38,32+u],[39,37+u],[33,40+u]]),C.gold,{k:.62});
  p.part(poly([[31,22+u],[38,22+u],[38.4,27+u],[40,30+u],[38.4,31+u],[38,34+u],[34,35+u],[31,31+u]]),S.brown,{k:1});p.line(36,27+u,38,27+u);p.line(36,25+u,38,25+u);p.line(37,32+u,38,32+u,C.red[1]);p.over(poly([[31,30+u],[34,31+u],[36,35+u],[32,35+u]]),S.brown[2]);
  p.part(poly([[25-q,34+u],[26,24+u],[30,19+u],[36,19+u],[39,23+u],[35,25+u],[34,31+u],[31,30+u],[30,35+u]]),[C.blue[0],K2,K],{k:.6,hi:0});p.line(28,24+u,31,21+u,C.blue[0]);p.line(27,26+u,27,31+u,C.blue[1]);p.part(poly([[30,21+u],[24,16+u],[24,21+u],[28,24+u]]),C.green,{k:.8,j:0});},
};
const back={
 gardener(p,f){const s=ST[f],u=-s.up;const a=s.la<0||s.a<0?s.la:0,b=s.lb;
  leg(p,[31,50+u],[30,62+u],[29,71+a],C.night,2.8,.55);boot(p,29,FY+a,-1,C.tan,9,2.2);leg(p,[36,50+u],[37,62+u],[38,71+b],C.night,2.8,.5);boot(p,38,FY+b,1,C.tan,9,2.2);
  arm(p,[27,38+u],[22,46+u],[23+(f===0?1:0),53+u],S.tan,2);p.part(limb([[27,37+u],[23,44+u]],2.9,2.8),C.red,{k:.75});hand(p,23,54+u,S.tan);
  p.part(poly([[25,36+u],[30,33.5+u],[37,33.5+u],[42,37+u],[40,45+u],[39,52+u],[29,52+u],[28,45+u]]),C.red,{k:.62});p.line(29,35+u,35,51+u,C.brown[2]);p.line(37,35+u,32,51+u,C.brown[2]);p.line(29,52+u,38,52+u,K);p.line(28,41+u,30,49+u,C.red[2]);
  neck(p,33,34+u,S.tan,4);p.part(poly([[29,24+u],[37.4,24+u],[37,31+u],[30,31+u]]),S.tan,{k:.7,j:0});
  p.part(poly([[28,28+u],[27,21+u],[30,16+u],[36,14+u],[43,15+u],[40,18+u],[41,22+u],[39,29+u],[36,31+u],[33,30+u],[30,31+u]]),C.brown,{k:.55});p.line(31,18+u,37,16+u,C.brown[0]);p.line(31,22+u,31,28+u,C.brown[2]);
  p.line(47,46+u,21,20+u,C.tan[0]);p.line(48,46+u,22,20+u,C.tan[2]);p.part(poly([[12,16+u],[16,11+u],[22,14+u],[23,19+u],[21,22+u],[16,21+u]]),C.grey,{k:.7});p.line(15,14+u,20,19+u,C.grey[0]);
  arm(p,[40,39+u],[47,45+u],[42,41+u],S.tan,2);p.part(limb([[39.6,38+u],[45,43+u]],2.9,2.7),C.red,{k:.4});hand(p,42,41+u,S.tan);},
};
const list=['gardener','gardenerW','wizard','shopkeeper','soldier','miner','musician','grandmother','child','hunter'];
const draw=(id,view='front',f=0)=>{const p=new Pix();(view==='side'?side:view==='back'?back:who)[id](p,f);return p.done()};
return{W,H,FY,list,draw,side:Object.keys(side),back:Object.keys(back)}})();
if(typeof module!=='undefined')module.exports=STYLE_H;
