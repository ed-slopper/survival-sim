'use strict';
// ---------- art. Every sprite is modelled as a small height surface, then shaded into a five-step ramp.
// That gives matching light, soft inner shadows and a bump map for the lighting engine, all from one drawing.
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16-.5);
class Sculpt{
 constructor(w,h,seed=1){this.w=w;this.h=h;const n=w*h;this.z=new Float32Array(n).fill(-99);this.nx=new Float32Array(n);this.ny=new Float32Array(n);this.t=new Float32Array(n);this.m=new Array(n).fill(null);this.e=new Float32Array(n);this.f=new Uint8Array(n);this.r=new Rng(seed*7919+13)}
 set(x,y,z,nx,ny,m,t=0,e=0,flat=0){x|=0;y|=0;if(x<0||y<0||x>=this.w||y>=this.h)return;const i=y*this.w+x;if(z<this.z[i])return;this.z[i]=z;this.nx[i]=nx;this.ny[i]=ny;this.m[i]=m;this.t[i]=t;this.e[i]=e;this.f[i]=flat}
 has(x,y){return x>=0&&y>=0&&x<this.w&&y<this.h&&this.m[y*this.w+x]!==null}
 cut(x,y){if(x>=0&&y>=0&&x<this.w&&y<this.h){const i=(y|0)*this.w+(x|0);this.m[i]=null;this.z[i]=-99}}
 ball(cx,cy,rx,ry,m,o={}){const z=o.z||0,t=o.t||0,e=o.e||0;for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){const a=(x+.5-cx)/rx,b=(y+.5-cy)/ry,d=a*a+b*b;if(d>1)continue;const nz=Math.sqrt(1-d);this.set(x,y,z+nz*Math.min(rx,ry),a,b,m,t,e)}return this}
 rect(x,y,w,h,m,o={}){for(let b=0;b<h;b++)for(let a=0;a<w;a++)this.set(x+a,y+b,o.z||0,o.nx||0,o.ny===undefined?0:o.ny,m,o.t||0,o.e||0,o.flat||0);return this}
 px(x,y,m,t=0,o={}){this.set(x,y,o.z===undefined?50:o.z,o.nx||0,o.ny||0,m,t,o.e||0,o.flat===undefined?1:o.flat);return this}
 // tapered bent stroke: leaves, stems, limbs
 stroke(pts,w0,w1,m,o={}){const n=pts.length-1;let len=0;for(let i=0;i<n;i++)len+=Math.hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1]);const st=Math.max(4,len*2|0);for(let k=0;k<=st;k++){const u=k/st,q=u*n,i=Math.min(n-1,q|0),f=q-i,x=lerp(pts[i][0],pts[i+1][0],f),y=lerp(pts[i][1],pts[i+1][1],f);let w=o.leaf?Math.sin(Math.PI*Math.pow(u,.75))*w0+.35:lerp(w0,w1,u);const dx=pts[i+1][0]-pts[i][0],dy=pts[i+1][1]-pts[i][1],l=Math.hypot(dx,dy)||1;for(let s=-w;s<=w;s+=.5){const a=s/(w+.01);this.set(x-dy/l*s,y+dx/l*s,(o.z||0)+(1-a*a)*w*.6+u*(o.up||0),-dy/l*a*.8,dx/l*a*.8,m,(o.t||0)+(o.leaf&&Math.abs(s)<.3&&w>1.2?(o.vein===undefined?-.6:o.vein):0)+(o.fade||0)*u,o.e||0)}}return this}
 curve(x0,y0,ang,len,bend,n=7){const p=[[x0,y0]];let a=ang;for(let i=0;i<n;i++){x0+=Math.cos(a)*len/n;y0+=Math.sin(a)*len/n;a+=bend/n;p.push([x0,y0])}return p}
 // shade, outline and hand back two canvases: colour and bumps
 bake(o={}){const{w,h}=this,c=new ImageData(w,h),n=new ImageData(w,h),at=(x,y)=>x<0||y<0||x>=w||y>=h?-99:this.z[y*w+x],on=(x,y)=>this.has(x,y);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,m=this.m[i];if(!m)continue;const nx=this.nx[i],ny=this.ny[i],nz=Math.sqrt(Math.max(.04,1-nx*nx-ny*ny)),z=this.z[i];
   let l=2+this.t[i];if(!this.f[i]){l=(nx*-.42+ny*-.62+nz*.66)*3.1+.55+this.t[i]+BAY[(y&3)*4+(x&3)]*.13;
    let oc=0;for(const[a,b,k]of[[-1,-1,.8],[0,-1,1],[1,-1,.5],[-1,0,.7],[0,-2,.5],[1,0,.3]]){const d=at(x+a,y+b)-z;if(d>1.2&&d<60)oc+=k*Math.min(1,d/5)}l-=oc*.75;
    if(o.line!==0){const bot=!on(x,y+1),rt=!on(x+1,y),lf=!on(x-1,y),tp=!on(x,y-1);if(bot&&y<h-1||rt)l=Math.min(l-1.1,.9);else if(lf)l-=.8;else if(tp)l-=.25}}
   let col;if(typeof m==='string')col=hex(m);else{col=hex(m[clamp(Math.round(l),0,m.length-1)])}
   if(o.line!==0&&!this.f[i]&&(!on(x,y+1)&&y<h-1||!on(x+1,y)||!on(x-1,y)||!on(x,y-1))&&this.e[i]<.3)col=[col[0]*.66,col[1]*.58,col[2]*.68];
   const k=i*4;c.data[k]=col[0];c.data[k+1]=col[1];c.data[k+2]=col[2];c.data[k+3]=255;n.data[k]=(nx*.9*.5+.5)*255;n.data[k+1]=(ny*.9*.5+.5)*255;n.data[k+2]=this.e[i]*255;n.data[k+3]=255}
  return{w,h,c,n}}
}
// ---------- atlas: sprites are packed as they are first needed
const Atlas={W:2048,H:4096,x:0,y:0,row:0,dirty:false,all:{},init(){this.c=document.createElement('canvas');this.n=document.createElement('canvas');for(const k of[this.c,this.n]){k.width=this.W;k.height=this.H}this.cx=this.c.getContext('2d',{willReadFrequently:true});this.nx=this.n.getContext('2d',{willReadFrequently:true})},
 add(name,b){const{w,h}=b;if(this.x+w+1>this.W){this.x=0;this.y+=this.row+1;this.row=0}if(this.y+h>this.H){this.full=true;return this.blank||(this.blank={x:0,y:0,w:1,h:1,name:'blank'})}this.cx.putImageData(b.c,this.x,this.y);this.nx.putImageData(b.n,this.x,this.y);const s={x:this.x,y:this.y,w,h,name,foot:b.foot||0,sh:b.sh};this.x+=w+1;this.row=Math.max(this.row,h);GL.sub(s.x,s.y,b.c,b.n);return this.all[name]=s},
 get(name,make){return this.all[name]||this.add(name,make())},flush(){},
 // when the sheet is full it is wiped between two frames and only what is on screen gets drawn again
 fresh(){if(!this.full)return;this.full=false;this.x=this.y=this.row=0;this.all={};this.cx.clearRect(0,0,this.W,this.H);this.nx.clearRect(0,0,this.W,this.H);this.gen=(this.gen||0)+1;if(typeof UI!=='undefined')UI.sig=''},
 icon(s,size,cv){cv=cv||document.createElement('canvas');const k=Math.max(1,Math.floor(size/Math.max(s.w,s.h)));cv.width=s.w;cv.height=s.h;cv.getContext('2d').drawImage(this.c,s.x,s.y,s.w,s.h,0,0,s.w,s.h);cv.style.width=s.w*k+'px';cv.style.height=s.h*k+'px';return cv}};
// ---------- materials
const M={leaf:ramp(112,.44,.42),stone:['#4a3a48','#75616a','#a08a84','#c6b29c','#e8d8b8'],stone2:['#43364a','#6b5a6a','#947f7e','#bba794','#dccbac'],mud:['#4a2c2c','#6f4234','#93603f','#b58050','#d3a268'],wood:['#4b2a26','#734129','#a0632f','#c98c45','#ecbd70'],dark:['#1f1626','#2e2236','#433349','#5c485f','#7b6378'],iron:['#33303f','#504d60','#77758a','#a4a5b4','#d6dade'],brass:['#5c3420','#8d5a24','#c48a2e','#ecbc4d','#ffe99a'],cream:['#8a6a5c','#c0a283','#e6d3ac','#f8edcb','#fffbe8'],red:['#6a2433','#9c3440','#cf5247','#ec7f5a','#ffb383'],wool:['#8d86a6','#b9b3cb','#e0dbe6','#f6f1f2','#ffffff'],moss:ramp(94,.4,.38),ice:['#5a79ab','#84aad0','#b3d6ea','#daf1f7','#ffffff'],water:['#1f4a6b','#2f7390','#4fa5b0','#86d3cb','#d6f7e6'],bone:['#8c7468','#bba38c','#dfceb0','#f5ead0','#fffaea'],gold:['#8a4a1c','#c57c22','#f0b437','#ffdc6b','#fff6c0'],glass:['#28506a','#3f86a0','#74c2cc','#b6ebe4','#f2fff4']};
// ---------- plants. A species has a form (its silhouette), colours, and features that come from its genes
const FORMS=['bush','fern','bell','tulip','reed','rosette','cap','star','tree','orb'];
function plantArt(look,stage,v){const big=look.form==='tree',S=stage>=2?(look.giant?1.28:1):stage===1?.66:.4,W=big?52:40,H=big?62:46,p=new Sculpt(W,H,look.seed*31+v*7+1),r=p.r,cx=W/2,by=H-3,L=ramp(look.hue,look.sat||.42,look.lit||.41),L2=ramp(look.hue-14,(look.sat||.42)*.95,(look.lit||.41)*.86),B=ramp(look.bloom,.62,.62),B2=ramp(look.bloom+26,.7,.72),stem=ramp(look.hue-8,.34,.36);
 const tips=[],ge=look.glow?.75:0;
 if(stage===0){p.stroke([[cx,by],[cx,by-5]],.8,.6,stem);p.stroke(p.curve(cx,by-4,-2.7,7,.9),1.9,0,L,{leaf:1,z:2});p.stroke(p.curve(cx,by-4,-.45,7,-.9),1.9,0,L,{leaf:1,z:3});if(look.woolly)p.ball(cx,by-6,1.6,1.4,M.wool,{z:4});return p.bake()}
 const STAMP=[['.a.a.','aabab','.bCb.','abbbc','.c.c.'],['.aa.','abbc','bbcd','.cd.'],['a.b.','abcc','abcd','.cd.']];
 const flower=(x,y,s,z=20)=>{const q=(look.petal||0)%3;if(s<2.5){const g=STAMP[q];x=Math.round(x)-2;y=Math.round(y)-2;g.forEach((row,j)=>[...row].forEach((c,i)=>{if(c==='.')return;const l={a:4,b:3,c:2,d:1,C:0}[c];p.set(x+i,y+j,z+6,0,-.2,c==='C'?B2[4]:B[l],0,c==='C'?ge:ge*.6,1)}));for(let i=1;i<g[0].length-1;i++)if(p.has(x+i,y+g.length))p.set(x+i,y+g.length,z,0,0,L[0],0,0,1);return}if(q===0){for(let i=0;i<5;i++){const a=i/5*TAU+.3;p.ball(x+Math.cos(a)*s,y+Math.sin(a)*s*.85,s*.72,s*.66,B,{z,e:ge*.7})}p.ball(x,y,s*.55,s*.5,B2,{z:z+2,t:.8,e:ge})}else if(q===1){p.ball(x,y,s*1.15,s*1.05,B,{z,e:ge*.7});p.px(x-1,y-1,B,4,{z:z+9,e:ge})}else{p.ball(x-s*.45,y,s*.65,s,B,{z,e:ge*.7});p.ball(x+s*.45,y,s*.65,s,B,{z:z-.4,t:-.4,e:ge*.7});p.ball(x,y-.3,s*.55,s*1.05,B2,{z:z+.8,e:ge})}};
 const f=look.form;
 if(f==='bush'){const n=stage>1?11:6;for(let i=0;i<n;i++){const a=i/n*TAU,d=(i%2?.95:.55),x=cx+Math.cos(a)*9*S*d,y=by-9*S+Math.sin(a)*6.4*S*d;p.ball(x,y,5.6*S,5*S,i%3?L:L2,{z:(y-by)*.55+7+r.range(0,2)})}p.ball(cx,by-10*S,7*S,6.4*S,L,{z:7});
  for(let i=0;i<(stage>1?26:9);i++){const a=r.next()*TAU,d=Math.sqrt(r.next()),x=cx+Math.cos(a)*12*S*d,y=by-10*S+Math.sin(a)*8.5*S*d;if(p.has(x|0,y|0)){const z=p.z[(y|0)*W+(x|0)];p.stroke(p.curve(x,y,r.pick([-2.5,-.7,-1.6]),3.4,.5,3),1.05,0,L,{leaf:1,z:z+.6,t:.5,vein:0});}}for(let i=0;i<4;i++)tips.push([cx+(i-1.5)*6*S,by-(11+((i*7+v*3)%5))*S])}
 else if(f==='fern'){const n=stage>1?9:6;for(let i=0;i<n;i++){const u=i/(n-1)*2-1,a=-Math.PI/2+u*1.25,len=(20-Math.abs(u)*4)*S,q=p.curve(cx+u*2,by,a,len,u*1.25,8);p.stroke(q,.8,.4,stem,{z:4-Math.abs(u)*3});for(let k=2;k<8;k++){const[x,y]=q[k],[x0,y0]=q[k-1],d=Math.atan2(y-y0,x-x0),l=(6.4-k*.62)*S;for(const s of[-1,1])p.stroke(p.curve(x,y,d+s*1.05,l,-s*.5,3),1.15,0,i%2?L:L2,{leaf:1,z:5-Math.abs(u)*3+k*.2,vein:0})}tips.push(q[7])}}
 else if(f==='bell'||f==='tulip'||f==='star'||f==='orb'){const n=stage>1?5:3;for(let i=0;i<6;i++){const u=i/5*2-1;p.stroke(p.curve(cx+u*2,by,-Math.PI/2+u*1.15,(13-Math.abs(u)*2)*S,u*.9),2.4*S,0,i%2?L:L2,{leaf:1,z:4-Math.abs(u)})}
  for(let i=0;i<n;i++){const u=n>1?i/(n-1)*2-1:0,h=(19+((i*5+v*3)%7))*S,bend=f==='bell'?u*1.7+(u===0?.6:0):u*.55,q=p.curve(cx+u*3,by-3,-Math.PI/2+u*.42,h,bend,8);p.stroke(q,.9,.6,stem,{z:6});const[x,y]=q[8];tips.push([x,y]);
   if(stage<2){p.ball(x,y,1.8,2.2,B,{z:12});continue}
   if(f==='bell'){p.ball(x,y+3,3.1,3.5,B,{z:12,e:ge*.6});p.rect(x-3,y+5,7,1,B,{z:17,t:1,e:ge*.6});p.ball(x+.4,y+7,1,1.1,B2,{z:18,e:ge})}
   else if(f==='tulip'){p.ball(x-1.8,y,2.2,3.7,B,{z:12,e:ge*.6});p.ball(x+1.8,y,2.2,3.7,B,{z:11.6,t:-.4,e:ge*.6});p.ball(x,y+.8,2,3.4,B,{z:13,t:.4,e:ge*.6})}
   else if(f==='star')flower(x,y,2.7,14);else p.ball(x,y,3.8,3.8,B,{z:12,e:ge||.12})}}
 else if(f==='reed'){for(let i=0;i<8;i++){const u=i/7*2-1;p.stroke(p.curve(cx+u*3,by,-Math.PI/2+u*.5,(17+((i*5)%7))*S,u*.7),1.5,0,i%2?L:L2,{leaf:1,z:3})}for(let i=0;i<4;i++){const u=i/3*2-1,q=p.curve(cx+u*4,by-2,-Math.PI/2+u*.16,(27+((i*7+v*3)%9))*S,u*.3);p.stroke(q,.7,.6,stem,{z:5});const[x,y]=q[7];tips.push([x,y]);p.ball(x,y+2,1.9*S+.4,5*S,B,{z:9,e:ge*.6});for(let k=0;k<5;k++)p.px(x+r.range(-2,2),y+r.range(-3,5),B,3,{z:12+k*.1,flat:0,e:ge*.6})}}
 else if(f==='rosette'){for(let ring=0;ring<3;ring++){const n=[9,7,4][ring],len=[14,10,6][ring]*S;for(let i=0;i<n;i++){const a=(i+ring*.5)/n*TAU;const x=cx+Math.cos(a)*1.5,y=by-6*S-ring*2*S+Math.sin(a)*1.2;p.stroke([[x,y],[x+Math.cos(a)*len*.55,y+Math.sin(a)*len*.36-1.5],[x+Math.cos(a)*len,y+Math.sin(a)*len*.55-3*S]],2.9*S,0,ring%2?L2:L,{leaf:1,z:ring*4+Math.sin(a)*2,up:2,t:ring*.35,vein:.5});if(ring===0&&i%2)tips.push([x+Math.cos(a)*len,y+Math.sin(a)*len*.5-3])}}if(stage>1){const q=p.curve(cx,by-9*S,-Math.PI/2,13*S,.3);p.stroke(q,.9,.7,stem,{z:12});flower(q[7][0],q[7][1],2.8,20);tips.push(q[7])}}
 else if(f==='cap'){const n=stage>1?4:2;for(let i=0;i<n;i++){const u=[0,-1,1,.4][i],h=[17,10,12,6][i]*S,w=[7.5,5,5.5,3.6][i]*S,x=cx+u*8*S,y=by-h,z=i===3?22:i*2;p.stroke([[x,by-(i?0:1)],[x+u*.8,y]],1.9*S,1.4*S,M.cream,{z:z+2});p.ball(x+u,y,w,w*.62,B,{z:z+6,e:ge*.45});for(let y2=1;y2<4;y2++)for(let k=-w;k<w;k++)if(y2>w*.55){p.cut(x+u+k,y+y2)}for(let k=0;k<4;k++){const a=r.range(-.7,.7)*w;p.ball(x+u+a,y-r.range(.5,w*.4),1.15,.85,B2,{z:z+16,t:.9,e:ge})}p.rect(x+u-w+1,y+Math.max(1,w*.3),w*2-2,1,M.cream,{z:z+15,t:-.8,e:ge*.4});tips.push([x+u,y-w*.6])}}
 else if(f==='tree'){const h=(stage>1?28:18);p.stroke([[cx,by],[cx-1,by-h*.45],[cx+1,by-h]],3.7*S+.6,2*S,M.wood,{z:3});for(const s of[-1,1])p.stroke(p.curve(cx,by-1,s>0?.12:Math.PI-.12,7*S,s*.3),1.7,.5,M.wood,{z:4});p.stroke(p.curve(cx,by-h*.6,-.8,12*S,-.4),1.4,.6,M.wood,{z:2});p.stroke(p.curve(cx-1,by-h*.65,-2.4,12*S,.4),1.4,.6,M.wood,{z:2});
  const n=stage>1?13:7;for(let i=0;i<n;i++){const a=i/n*TAU*1.62,d=.35+.65*(i/n),x=cx+Math.cos(a)*14*S*d,y=by-h-8*S+Math.sin(a)*10*S*d;p.ball(x,y,7.8*S,6.6*S,i%3?L:L2,{z:8+(y-(by-h))*.35+r.range(0,2)})}
  for(let i=0;i<(stage>1?52:16);i++){const a=r.next()*TAU,d=Math.sqrt(r.next()),x=cx+Math.cos(a)*20*S*d,y=by-h-8*S+Math.sin(a)*14*S*d;if(p.has(x|0,y|0)&&y<by-h+7){const z=p.z[(y|0)*W+(x|0)];p.stroke(p.curve(x,y,r.pick([-2.6,-.6,-1.6]),4,.5,3),1.2,0,r.chance(.5)?L:L2,{leaf:1,z:z+.7,t:.55,vein:0});}}for(let i=0;i<6;i++)tips.push([cx+Math.cos(i*2.1)*13*S,by-h-8*S+Math.sin(i*2.1)*8*S])}
 if(stage>1){ // what the genes add
  const top=tips.length?tips:[[cx,by-12]];const each=(n,fn)=>{for(let i=0;i<n;i++){const t=top[(i*3+v)%top.length];fn(t[0]+r.range(-2.5,2.5),t[1]+r.range(-1,4),i)}};
  if(look.flowers&&f==='bush')for(let i=0;i<5;i++)flower(cx+[-8,-1,7,-4,4][i]+r.range(-1,1),by-[13,17,12,7,8][i]+r.range(-1,1),2,26);
  if(look.flowers&&(f==='tree'||f==='fern'))each(f==='tree'?9:5,(x,y)=>flower(x,y,2,26));
  if(look.woolly)for(let i=0;i<9;i++){const t=top[i%top.length],x=t[0]+r.range(-4,4),y=t[1]+r.range(-1,5);p.ball(x,y,3.1*S,2.6*S,M.wool,{z:24+i*.1})}
  if(look.thorn)for(let i=0;i<11;i++){const a=r.next()*TAU,x=cx+Math.cos(a)*9,y=by-13+Math.sin(a)*8;p.stroke([[x,y],[x+Math.cos(a)*4.5,y+Math.sin(a)*4.5]],1,0,M.bone,{z:29,t:.6})}
  if(look.crystal)for(let i=0;i<5;i++){const x=cx+r.range(-11,11),y=by-r.range(1,5);p.stroke([[x,y],[x+r.range(-1.5,1.5),y-r.range(6,11)]],1.9,.3,M.ice,{z:30+i,t:.4,e:.2})}
  if(look.sticky)each(7,(x,y)=>{p.ball(x,y+3,1.5,2,M.gold,{z:30,e:.3});p.px(x-1,y+2,'#fffbe0',0,{z:60,e:.6})});
  if(look.water)each(6,(x,y)=>{p.ball(x,y+3,2.4,2.8,M.water,{z:30});p.px(x-1,y+2,'#ffffff',0,{z:60,e:.3})});
  if(look.curl)for(let i=0;i<4;i++){const s=i%2?1:-1,pts=[];let X=cx+s*9,Y=by-7-i*3.4;for(let k=0;k<17;k++){const a=k*.52,q=(17-k)*.28;pts.push([X+s*k*.36+Math.cos(a)*q*s,Y-k*.35+Math.sin(a)*q])}p.stroke(pts,.75,.5,L,{z:31,t:.7})}
  if(look.pod)each(5,(x,y)=>{p.ball(x,y+2,2.3,3,M.red,{z:30});p.px(x-1,y,M.red,4,{z:60})});
  if(look.ember)each(6,(x,y)=>{p.ball(x,y+4,1.7,1.7,'#ffd27a',{z:30,e:.9});p.px(x,y+3,'#fff6d0',0,{z:60,e:1})});
  if(look.fluff)each(9,(x,y)=>{p.px(x+r.range(-4,4),y-r.range(2,8),'#fffdf0',0,{e:.25});p.ball(x,y,1.9,1.9,M.cream,{z:30,t:1})});
  if(look.glow&&f!=='cap')each(4,(x,y)=>{p.ball(x,y+2,1.5,1.5,B2,{z:33,t:1.4,e:1})});
  if(look.jaw){p.ball(cx,by-17*S,5,3.4,M.red,{z:33});p.ball(cx,by-14*S,4.6,2.6,L,{z:35});for(let k=-4;k<5;k+=2)p.px(cx+k,by-16*S,'#fffbe8',0,{z:70})}
  if(look.rainbow)for(let i=0;i<14;i++){const x=cx+r.range(-11,11),y=by-r.range(8,24);if(p.has(x|0,y|0))p.ball(x,y,1.6,1.4,ramp(i*47,.7,.7),{z:32,e:.35})}
  if(look.clock){p.ball(cx,by-18*S,4.6,4.6,M.brass,{z:33});p.ball(cx,by-18*S,3.3,3.3,M.cream,{z:36,t:.8,e:.3});p.rect(cx,by-21*S,1,3,'#5c3420',{z:70,flat:1});p.rect(cx,by-18*S,2,1,'#5c3420',{z:70,flat:1})}}
 return p.bake()}
// ---------- people
const HAIR=['Short','Swept','Bob','Long','Ponytail','Bun','Curls','Braids','Spiky','Bald'],HATS=['None','Straw hat','Wool cap','Headscarf','Flower crown','Star goggles'],TOPS=['Shirt','Dungarees','Jumper','Coat','Dress'];
const SKINS=['#ffe0c4','#f7c79f','#e2a173','#c07f52','#8f5a3b','#623a29'],flatR=h=>[mix(h,'#3a1f3c',.55),mix(h,'#4a2844',.3),h,mix(h,'#fff2cc',.22),mix(h,'#fffbe8',.45)];
// dir: 0 down, 1 up, 2 side (drawn facing right). f: 0 still, 1-4 walking. pose: '' | 'lift' | 'swing0'..'swing2'
function personArt(k,dir,f,pose=''){const W=24,H=36,p=new Sculpt(W,H,3),x=12,sk=flatR(SKINS[k.skin]),ha=flatR(k.hairC),to=flatR(k.topC),pa=flatR(k.pantC),boot=M.wood,side=dir===2,bob=f===2||f===4?1:0,ey=k.eyeC||'#3b2a3a',body=k.body||0; // body: 0 straight, 1 curvy, 2 broad
 const leg=(lx,up,fw)=>{p.rect(lx+(fw||0),27-up,3,5,pa,{z:1,t:.1});p.rect(lx+(fw||0),32-up,3+(side?1:0),2,boot,{z:2,t:-.2})};
 const st=[0,1,0,-1,0][f];
 if(side){leg(x-1,st<0?1:0,-st*2);leg(x-2,st>0?1:0,st*2)}else{leg(x-4,st>0?2:0);leg(x+1,st<0?2:0)}
 const Y=bob,tw=side?3.6:body===2?5.3:4.6;
 // torso: a small soft barrel, not a ball
 const L0=side?x-3:x-4,R0=side?x+3:x+4;for(let y=0;y<9;y++)for(let X=L0;X<R0;X++){const u=(X+.5-(L0+R0)/2)/((R0-L0)/2);if(y===0&&Math.abs(u)>.8)continue;const wd=body===1&&(y===4||y===5)&&Math.abs(u)>.85;if(wd)continue;p.set(X,18+y+Y,4,u*.62,y<2?-.45:y>6?.3:0,to,.15)}
 if(k.top===1){p.rect(x-3,23+Y,side?6:6,5,pa,{z:7,t:.2});if(dir===0){p.rect(x-3,19+Y,1,4,pa,{z:7});p.rect(x+2,19+Y,1,4,pa,{z:7});p.px(x-3,23+Y,'#ffe08a',0,{z:70});p.px(x+2,23+Y,'#ffe08a',0,{z:70})}}
 if(k.top===2){p.rect(x-4,26+Y,side?7:8,1,to,{z:7,t:1});p.rect(x-2,18+Y,4,1,to,{z:7,t:1})}
 if(k.top===3){p.rect(x-(side?3:5),24+Y,side?7:10,6,to,{z:7,t:-.1});if(dir===0){p.rect(x,19+Y,1,10,to,{z:8,t:-1.2});p.px(x-1,22+Y,'#ffe08a',0,{z:70});p.px(x-1,25+Y,'#ffe08a',0,{z:70})}}
 if(k.top===4){for(let i=0;i<6;i++){const w=(side?3:4)+i*.45;p.rect(x-w|0,24+i+Y,w*2|0,1,to,{z:7,t:i===5?1:0})}if(dir===0)p.px(x,20+Y,'#fff6d6',0,{z:70})}
 // arms
 const arm=(ax,ay,bx,by,z)=>{p.stroke([[ax,ay+Y],[(ax+bx)/2,(ay+by)/2+Y],[bx,by+Y]],1.2,1.1,to,{z,t:.1});p.rect(Math.round(bx)-1,Math.round(by)+Y,2,2,sk,{z:z+2,t:.4})},hang=(ax,sw)=>{for(let y=0;y<7;y++)p.rect(ax,19+y+Y,2,1,y>4+sw?sk:to,{z:6,t:(ax<x?.5:-.7)+(y===0?.4:0),nx:ax<x?-.3:.4});p.rect(ax,26+Y-1+(sw>0?0:sw),2,1+(sw>0?1:0),sk,{z:6,t:.2})};
 if(pose==='lift'){arm(x-5,20,x-5,10,40);arm(x+4,20,x+5,10,40)}
 else if(pose.startsWith('swing')){const n=+pose[5];if(side)arm(x,20,[x-4,x+6,x+7][n],[13,15,24][n],20);else{arm(x-5,20,[x-7,x-3,x+1][n],[14,dir?14:25,24][n],dir?-2:20);arm(x+4,20,[x+4,x+6,x+4][n],[14,20,25][n],dir?-2:20)}}
 else if(side)arm(x,20,x+st*2.5,26,10);else{const g=body===2?1:0;hang(L0-1-g,-st);hang(R0-1+g,st)}
 // head
 const hy=12+Y;p.rect(x-1,17+Y,3,2,sk,{z:4,t:-1});p.ball(x+(side?.5:0),hy,6.1,5.9,sk,{z:12,t:.55});
 // the face is placed pixel by pixel so it stays readable under any hair
 const FZ=60,fp=(X,Yy,c)=>p.set(X,Yy,FZ,0,0,c,0,.06,1),eye=(ex)=>{p.set(ex,hy+1,99,0,0,ey,0,0,1);p.set(ex,hy+2,99,0,0,ey,0,0,1);p.set(ex,hy,99,0,0,mix(ey,k.hairC,.4),0,0,1)};
 if(dir===0){for(let j=0;j<6;j++)for(let i=-4;i<4;i++){if(j===5&&(i<-2||i>1))continue;if(j===4&&(i===-4||i===3))continue;fp(x+i,hy+j-0,sk[j===0?1:j===5?1:i===3?1:i<-1&&j<4?3:2])}eye(x-3);eye(x+2);const bl=mix(sk[2],'#f0645c',.42);p.set(x-4,hy+3,99,0,0,bl,0,0,1);p.set(x-3,hy+3,99,0,0,bl,0,0,1);p.set(x+2,hy+3,99,0,0,bl,0,0,1);p.set(x+3,hy+3,99,0,0,bl,0,0,1);p.set(x-1,hy+4,99,0,0,mix(sk[0],'#8a2c3a',.35),0,0,1);p.set(x,hy+4,99,0,0,mix(sk[0],'#8a2c3a',.35),0,0,1)}
 if(side){for(let j=0;j<6;j++)for(let i=0;i<6;i++){if(j===5&&i>3||j===4&&i>4||j===0&&i<1)continue;fp(x+i,hy+j,sk[j===0||j===5?1:i<2?1:i>3?3:2])}fp(x+6,hy+2,sk[3]);eye(x+3);const bl=mix(sk[2],'#f0645c',.42);p.set(x+3,hy+3,99,0,0,bl,0,0,1);p.set(x+4,hy+3,99,0,0,bl,0,0,1);p.set(x+4,hy+4,99,0,0,mix(sk[0],'#8a2c3a',.35),0,0,1)}
 // hair
 const h=k.hair,Z=22;const cap=(ry=4.6,oy=-3.2)=>{p.ball(x+(side?-.6:0),hy+oy,6.9,ry,ha,{z:Z})};
 if(h!==9){if(dir===1){p.ball(x,hy-.4,6.9,6.4,ha,{z:Z})}else cap();if(side)for(let j=-1;j<3;j++)for(let i=-4;i<(j<1?1:0);i++)p.set(x+i,hy+j,62,-.3,-.1,ha,0);
  if(side){p.ball(x-4,hy+.6,3.4,4.6,ha,{z:Z-1})}else if(dir===0){p.ball(x-6,hy+.2,1.8,3.6,ha,{z:Z-1});p.ball(x+6,hy+.2,1.8,3.6,ha,{z:Z-1})}
  if(dir===0){const fr=[[-4,3],[-1,2],[2,3]];for(const[a,l]of h===1?[[-5,2],[-3,3],[0,3],[3,1]]:fr)p.stroke([[x+a+1,hy-4],[x+a,hy-4+l+.4]],1.5,.4,ha,{z:h===1||l?64:64,t:.3})}
  if(h===2){for(const s of side?[-1]:[-1,1])p.ball(x+s*5.6,hy+3,2.5,4.4,ha,{z:dir===1?Z:Z-2});if(dir===1)p.ball(x,hy+3,6.6,4.4,ha,{z:Z-1})}
  if(h===3){if(dir===1)p.ball(x,hy+7,6.2,9,ha,{z:Z-1});else if(side)p.ball(x-4,hy+7,2.9,8.6,ha,{z:Z-2});else for(const s of[-1,1])p.ball(x+s*5.8,hy+6,2.1,7.4,ha,{z:1})}
  if(h===4){const tx=side?x-7.5:x+(dir===1?0:5);p.ball(tx,hy+2,2.2,2,ha,{z:dir===0?1:Z+4});p.ball(tx-(side?1:0),hy+7,2.2,6,ha,{z:dir===0?1:Z+3});p.px(tx,hy,'#ec7f5a',0,{z:dir===0?1:80})}
  if(h===5){p.ball(x-(side?3:0),hy-7.4,3.4,3,ha,{z:Z+2});}
  if(h===6)for(let i=0;i<11;i++){const a=Math.PI+i/10*Math.PI;p.ball(x+Math.cos(a)*6.5-(side?1:0),hy-1.6+Math.sin(a)*5,2.5,2.4,ha,{z:Z+1+(i%2)})}
  if(h===7){for(const s of side?[-1]:[-1,1])for(let i=0;i<4;i++)p.ball(x+s*(6.2),hy+2+i*2.7,1.7,1.7,ha,{z:dir===1?Z+3:side?Z+3:24,t:i%2?-.3:.3})}
  if(h===8)for(let i=0;i<7;i++){const a=Math.PI*1.08+i/6*Math.PI*.84;p.stroke([[x+Math.cos(a)*4,hy-2+Math.sin(a)*3],[x+Math.cos(a)*9-(side?2:0),hy-2+Math.sin(a)*8]],2,0,ha,{z:Z+3})}}
 const t=k.hat;if(t===1){p.ball(x,hy-3.4,10,2.7,M.gold,{z:62+7,t:-.4});p.ball(x,hy-6,5.4,4,M.gold,{z:62+9});p.rect(x-5,hy-4,10,1,M.red,{z:62+16})}
 if(t===2){p.ball(x,hy-4,7,4.7,flatR(k.hatC||'#cf5247'),{z:62+8});p.rect(x-7,hy-2,14,2,M.wool,{z:62+16,t:-.3});p.ball(x,hy-9,2,2,M.wool,{z:62+17})}
 if(t===3){p.ball(x,hy-3,7.2,4.6,flatR(k.hatC||'#4f86b0'),{z:62+8});for(let i=-5;i<6;i+=3)p.px(x+i,hy-3,'#fff6d6',0,{z:120})}
 if(t===4)for(let i=0;i<7;i++){const a=Math.PI*1.02+i/6*Math.PI*.96;p.ball(x+Math.cos(a)*6.6,hy-1.8+Math.sin(a)*3.6*(dir===1?1.2:1),1.7,1.6,ramp([350,45,280,20,200,330,50][i],.7,.72),{z:62+9})}
 if(t===5){p.rect(x-7,hy-5,14,2,M.wood,{z:62+8});if(dir!==1){p.ball(x-(side?-2:3),hy-4,2.6,2.2,M.glass,{z:62+10,e:.2});if(!side)p.ball(x+3,hy-4,2.6,2.2,M.glass,{z:62+10,e:.2})}}
 return p.bake()}
// ---------- ruins
// courses of worn stone blocks, each one its own shade with a lit top edge
function blocks(p,x0,y0,w,h,o={}){const r=p.r,bh=o.bh||7,top=o.top||(()=>y0),mats=o.mats||[M.stone,M.stone2];for(let y=y0+h-bh,row=0;y>y0-bh;y-=bh,row++){let x=x0-(row%2?5:0);while(x<x0+w){const bw=8+r.int(6),m=mats[r.next()<.7?0:mats.length-1],t=r.range(-.55,.5),moss=r.chance(o.moss||.08);for(let b=0;b<bh;b++)for(let a=0;a<bw;a++){const X=x+a,Y=y+b;if(X<x0||X>=x0+w||Y<top(X)||Y<y0||Y>=y0+h)continue;const ed=a===0||b===bh-1,cor=(a<2&&b<1)||(a>bw-2&&b<1);if(ed||cor){p.set(X,Y,(o.z||0)-1,0,.1,m,-1.75);continue}const hi=b===0?.75:b>=bh-2?-.45:0,grit=hash2(X*3+(o.k||0),Y*5)>.9?-.5:0;p.set(X,Y,o.z||0,a===1?-.35:a===bw-1?.35:0,b===0?-.5:b>=bh-2?.35:.05,moss&&vnoise(X/2.6+row,Y/2.2)*1.5+b/bh*.9<1?M.moss:m,t+hi+grit+(o.t||0))}x+=bw}}}
const ivy=(p,x,y,len,seed)=>{const r=new Rng(seed+5);for(let k=0;k<len;k++){const X=x+Math.sin(k*.32+seed)*2.4,Y=y+k;if(k%2===0||r.chance(.4)){const s=r.chance(.5)?-1:1;p.stroke(p.curve(X+s*r.range(0,2),Y,s>0?.5:2.6,3.6,.4,3),1.5,0,r.chance(.6)?M.leaf:M.moss,{leaf:1,z:34+r.next(),vein:0,t:.1})}}};
const mound=(p,x0,x1,y,h,seed,m=M.mud)=>{const H=x=>{const u=(x-x0)/(x1-x0);return Math.max(0,(vnoise(x/8+seed*3,seed)*.7+.45)*h*Math.min(1,Math.sin(clamp(u)*Math.PI)*1.7))};for(let x=x0;x<x1;x++){const t=H(x),sl=(H(x+1)-H(x-1))*.5;for(let k=0;k<t+1.5;k++){const Y=Math.round(y-t+k),u=k/(t+1.5);if(Y>=p.h)break;const g=hash2(x*5+seed,Y*3);p.set(x,Y,27+u*4,clamp(-sl*.7,-.6,.6),-.75+u*1.1,m,(k<1?.7:.1)+(g>.93?-1:g<.05?.8:0)-u*.4)}}};
function churchBack(lv){const W=214,H=128,p=new Sculpt(W,H,77),base=H-4,cx=W/2;
 // gable and broken shoulders; each step of repair raises the wall line
 const line=x=>{const d=Math.abs(x-cx),g=base-116+d*.92,sh=base-62;let t=d<46?Math.max(base-112,g):sh;if(lv<3){const br=[26,14,6][lv]||0;const n=vnoise(x/7,3+lv)*br+vnoise(x/19,9)*br*1.4;if(d>=46||x>cx+8||lv<1)t+=n;if(lv===0&&x>cx+14&&d<46)t+=16+vnoise(x/5,1)*12}return t|0};
 blocks(p,4,0,W-8,base,{top:line,bh:8,moss:.12,k:1});
 for(let x=4;x<W-4;x++){const y=line(x);for(let k=0;k<3;k++)p.set(x,y+k,3,0,-.6,M.stone,1.2-k*.7)}
 // buttresses
 for(const bx of[6,56,W-66,W-16]){const t=base-(bx<40||bx>170?50:66)+(lv<1?hash2(bx,2)*14:0);blocks(p,bx,t,10,base-t,{bh:7,z:7,t:.35,k:bx});p.rect(bx-1,t-2,12,3,M.stone,{z:9,ny:-.6,t:1});for(let y=t;y<base;y++)p.set(bx+10,y,6,.6,0,M.stone2,-1.2)}
 const glass=[['#e8735a','#f2b04c','#5fb0a5'],['#6f9be0','#f4cf62','#d9688a'],['#8fce7a','#f0935a','#7f7ddc']];
 const arch=(x,y,w,h,g)=>{for(let b=-w/2;b<h;b++)for(let a=0;a<w;a++){const dx=a+.5-w/2,ins=b>=0||dx*dx+b*b<=w*w/4;if(!ins)continue;const X=x-w/2+a,Y=y+b;if(Y<line(X)+3)continue;const e=b>=0?Math.min(a,w-1-a):(w/2-Math.hypot(dx,b));if(e<1.6){p.set(X,Y,12,dx<0?-.4:.4,-.3,M.stone,1.1);continue}
   if(lv>=g){const lead=(a%5===2)||((b+40)%7===3);const c=glass[(x/9|0)%3][((a/5|0)+((b+40)/7|0))%3];p.set(X,Y,11,0,0,lead?'#4a3440':mix(c,'#fff3cf',.18+hash2(X>>1,Y>>1)*.22),0,lead?0:.36)}
   else{const hole=hash2(a>>1,(b+20)>>1)>.86&&lv>0;p.set(X,Y,11,0,0,hole?'#6f9be0':b>h*.55?'#3b2838':'#2b1f33',0,0,1)}}
  p.rect(x-w/2-2,y+h,w+4,2,M.stone,{z:14,ny:-.5,t:1});p.rect(x-w/2-1,y+h+2,w+2,1,M.stone2,{z:13,t:-1.4})};
 for(const[x,g]of[[34,2],[W-34,3]])arch(x,base-46,17,27,g);arch(cx-26,base-58,15,31,1);arch(cx+26,base-58,15,31,2);
 // rose window
 const ry=base-82;if(lv>0||true){for(let b=-13;b<=13;b++)for(let a=-13;a<=13;a++){const d=Math.hypot(a,b);if(d>13||ry+b<line(cx+a)+3)continue;if(d>10.6)p.set(cx+a,ry+b,13,a/13,b/13,M.stone,1);else if(lv>=1){const an=Math.atan2(b,a),s=Math.floor((an+Math.PI)/TAU*8),ld=Math.abs(((an+Math.PI)/TAU*8)%1-.5)>.42||Math.abs(d-5.4)<.7;p.set(cx+a,ry+b,12,0,0,ld?'#4a3440':mix(['#e8735a','#f2b04c','#6f9be0','#d9688a'][(s+(d>5.4?1:0))%4],'#fff3cf',.2),0,ld?0:.4)}else p.set(cx+a,ry+b,12,0,0,'#2b1f33',0,0,1)}}
 // altar step and shelf where finds are kept
 blocks(p,cx-30,base-13,60,11,{bh:6,z:16,t:.3,k:9});p.rect(cx-32,base-16,64,4,M.stone,{z:19,ny:-.7,t:.9});
 for(const[x,l,s]of[[14,34,1],[66,22,2],[W-52,40,3],[W-20,26,4],[cx-44,18,5]].slice(0,3+lv)){const y=line(x);ivy(p,x,y,l+lv*7,s);ivy(p,x+5,y,l*.6+lv*4,s+20)}
 if(lv>=3){for(let i=0;i<9;i++){p.stroke([[cx-48+i*2,base-62-i*5.6],[cx-44+i*2,base-60-i*5.6]],1.6,1.6,M.wood,{z:30});}p.ball(cx,base-115,4,4,M.brass,{z:40});}
 mound(p,0,64,base+1,8,3);mound(p,W-70,W,base+1,9,8);mound(p,64,cx-34,base+1,4,6);
 return p.bake()}
function wallPiece(kind,v,lv=0){ // side walls run away from us, so we see their worn tops; 'front' pieces face us
 if(kind==='side'){const H=34+(v%3)*5+lv*3,p=new Sculpt(18,H,v+40);blocks(p,2,14,14,H-16,{bh:7,moss:.16,k:v*9});for(let y=0;y<17;y++)for(let x=2;x<16;x++){const j=hash2(x>>2,(y>>2)+v*5);p.set(x,y,4,x<4?-.4:x>13?.4:0,-.75,M.stone,.75+(j-.5)*1.1-(y%8===0||((x+(y>>3)*5)%9===0)?1.2:0))}if(v%2)ivy(p,5+(v%7),9,H-16,v);return p.bake()}
 const h=[20,34,48,27][v%4]+lv*3,p=new Sculpt(18,h+6,v+60),top=x=>4+vnoise(x/4,v)*7;blocks(p,1,0,16,h+3,{top,bh:7,moss:.15,k:v*7});for(let x=1;x<17;x++)for(let k=0;k<4;k++)p.set(x,(top(x)|0)+k,3,0,-.7,M.stone,1.2-k*.4);if(v%2)ivy(p,4+(v*3%8),top(5),h*.7,v);mound(p,-2,20,h+4,5,v);return p.bake()}
function buriedWindow(v){const p=new Sculpt(44,40,v+90),cx=22;blocks(p,3,2,38,34,{top:x=>4+Math.abs(x-cx)*.35+vnoise(x/5,v)*5,bh:8,k:v,moss:.1});for(let x=3;x<41;x++)p.set(x,(4+Math.abs(x-cx)*.35+vnoise(x/5,v)*5)|0,3,0,-.7,M.stone,1.3);for(let b=-9;b<20;b++)for(let a=-9;a<9;a++){if(b<0&&a*a+b*b>81)continue;const e=b<0?9-Math.hypot(a+.5,b):Math.min(a+9,8-a);p.set(cx+a,18+b,10,0,-.2,e<2?M.stone:'#231a2c',e<2?1.2:0,0,e<2?0:1)}for(let b=0;b<18;b+=6)p.rect(cx-7,17+b,14,1,M.wood,{z:12,t:-1});p.rect(cx,11,1,24,M.wood,{z:12,t:-1});mound(p,0,44,38,11,v+3);if(v%2)ivy(p,7,8,20,v);return p.bake()}
function podArt(lv){const W=84,H=70,p=new Sculpt(W,H,5),cx=42,cy=36,C=['#6b5463','#9a8180','#cdb69c','#eedfbd','#fffbe6'];p.ball(cx,cy,34,27,C,{});
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!p.has(x,y))continue;const i=y*W+x,a=(x+.5-cx)/34,b=(y+.5-cy)/27;const band=b>.16+a*a*.12&&b<.36+a*a*.12;if(band){p.m[i]=M.red;p.t[i]=-.1}const s=Math.abs(b+.32-a*a*.14)<.02||Math.abs(a*1.02-.34*Math.sqrt(Math.max(0,1-b*b)))<.013||Math.abs(a*1.02+.34*Math.sqrt(Math.max(0,1-b*b)))<.013;if(s)p.t[i]-=1.3;if(hash2(x>>1,y>>1)>.965)p.t[i]-=.6}
 for(const x of[cx-16,cx+16]){p.ball(x,cy-9,7,7,M.brass,{z:30});p.ball(x,cy-9,5,5,['#d98b34','#f0b04a','#ffd878','#fff0b0','#fffbe0'],{z:36,t:.8,e:.8});p.rect(x,cy-14,1,10,M.brass,{z:60,t:-.6});p.rect(x-5,cy-9,10,1,M.brass,{z:60,t:-.6})}
 for(let y=cy-4;y<cy+27;y++)for(let x=cx-7;x<cx+7;x++){const d=y<cy+3?Math.hypot(x+.5-cx,(y-cy-3)):Math.abs(x+.5-cx);if(d>7)continue;p.set(x,y,40,0,0,d>5.2?M.brass:['#b9682c','#e69a40','#ffc864','#ffe7a0','#fff7d6'],d>5.2?(x<cx?.8:-.6):(y-cy)*.05,d>5.2?0:.6)}
 p.stroke([[cx+22,cy-20],[cx+27,cy-31]],.8,.6,M.iron,{z:20});p.ball(cx+27,cy-32,2.2,2.2,M.red,{z:30,e:.8,t:1});
 for(const[x,y]of[[cx-29,cy+4],[cx+29,cy+5],[cx-24,cy-15]])p.ball(x,y,1.2,1.2,M.brass,{z:40});
 mound(p,2,30,H-6,9,4);mound(p,54,82,H-6,11,7);mound(p,26,58,H-3,3,9);ivy(p,12,34,18+lv*3,2);if(lv)ivy(p,70,28,24,6);return p.bake()}
// ---------- small things, one function each. PROPS[name](variant) returns a baked sprite
const mk=(w,h,fn,s=1,o)=>{const p=new Sculpt(w,h,s);fn(p,p.r);return p.bake(o)};
const PROPS={
 rock:v=>mk(24,20,(p,r)=>{const w=[9,6,10,5][v%4];p.ball(12,14,w,w*.66,M.stone2,{});p.ball(12-w*.35,12,w*.62,w*.5,M.stone,{z:2});p.ball(12+w*.4,15,w*.5,w*.42,M.stone2,{z:1.5});if(v%2)for(let i=0;i<7;i++)p.ball(12+r.range(-w,w)*.7,9+r.range(0,3),1.8,1.1,M.moss,{z:14})},v+3),
 pebbles:v=>mk(18,9,(p,r)=>{for(let i=0;i<4;i++)p.ball(3+i*4,5+r.range(-1,1.5),r.range(1.4,2.4),1.5,M.stone2,{z:i})},v+9),
 crate:v=>mk(22,24,p=>{p.rect(2,8,18,14,M.wood,{z:3,t:0});p.rect(2,2,18,7,M.wood,{z:3,ny:-.7,t:.6});for(let x=2;x<20;x+=6)p.rect(x,3,1,19,M.wood,{z:4,t:-1.4});for(const y of[2,8,20])p.rect(1,y,20,2,M.wood,{z:8,ny:-.4,t:.7});p.rect(1,2,2,20,M.wood,{z:8,nx:-.4,t:.3});p.rect(19,2,2,20,M.wood,{z:8,nx:.5,t:-.3})}),
 hollow:v=>mk(26,26,p=>{p.ball(13,20,10,5,M.wood,{});p.rect(4,10,18,11,M.wood,{z:3});for(let x=5;x<22;x+=3)p.rect(x,11,1,10,M.wood,{z:4,t:-1});for(let y=10;y<21;y++){p.set(4,y,5,-.8,0,M.wood,.3);p.set(21,y,5,.8,0,M.wood,-.6)}p.ball(13,10,9.5,4.6,M.wood,{z:6,t:.6});p.ball(13,10,7,3.1,M.dark,{z:12,t:-1.5});for(let i=0;i<8;i++)p.ball(4+i*2.6,8+((i*7)%4),2.3,1.9,M.wool,{z:18+i*.1})},6),
 fire:v=>mk(26,30,(p,r)=>{for(let i=0;i<9;i++){const a=i/9*TAU;p.ball(13+Math.cos(a)*9,24+Math.sin(a)*3.7,2.9,2.4,M.stone2,{z:Math.sin(a)*4})}p.stroke([[7,24],[19,20]],1.7,1.4,M.wood,{z:3});p.stroke([[19,24],[8,20]],1.7,1.4,M.wood,{z:4});const f=(x,y,w,h,c,z)=>{for(let k=0;k<h;k++){const u=k/h,ww=w*(1-u)*(.75+.4*Math.sin(u*5+v*2.1+x));p.rect(x-ww+Math.sin(k*.45+v*1.9)*u*3,y-k,Math.max(1,ww*2),1,c,{z,flat:1,e:1})}};f(13,23,5.4,19,'#f0632e',20);f(12+(v%2),23,4,14,'#ffa53a',22);f(13,23,2.6,9,'#ffe487',24);for(let i=0;i<3;i++)p.px(13+r.range(-5,5),3+r.range(0,8),'#ffb84a',0,{e:1})},v+1),
 face:v=>mk(34,46,p=>{ // the listeners: carved heads with an empty bowl
  p.ball(17,18,12,15,M.stone,{});p.rect(6,18,22,18,M.stone,{z:7});p.ball(17,35,14,6,M.stone2,{z:9});p.rect(9,13,6,2,M.stone,{z:17,t:1,ny:-.5});p.rect(19,13,6,2,M.stone,{z:17,t:1,ny:-.5});for(const x of[10,20]){p.rect(x,16,4,3,'#2b1f33',{z:18,flat:1});p.px(x+1,17,v?'#ffd878':'#4a3a52',0,{z:70,e:v?1:0})}p.stroke([[17,15],[17,22]],1.5,2.2,M.stone,{z:15,t:.5});p.rect(13,26,8,1,'#43303f',{z:20,flat:1});p.px(12,25,'#43303f',0);p.px(21,25,'#43303f',0);p.ball(17,38,9,4.2,M.stone,{z:26});p.ball(17,36,7,2.4,M.dark,{z:34,t:-1.4});for(let i=0;i<6;i++)p.ball(7+i*1.6,6+Math.abs(i-3),2.2,1.5,M.moss,{z:24});ivy(p,27,14,16,3);mound(p,0,34,45,5,2)},8),
 sign:v=>mk(26,26,p=>{p.rect(12,12,3,13,M.wood,{z:1,t:-.4});p.rect(2,3,22,12,M.wood,{z:4,t:.2});p.rect(2,3,22,1,M.wood,{z:6,t:1.4});p.rect(2,9,22,1,M.wood,{z:5,t:-1});for(const y of[6,11])p.rect(5,y,14-(y%4),1,'#5a3424',{z:70,flat:1})}),
 deadtree:v=>mk(56,64,(p,r)=>{const T=['#3b2a38','#5b4348','#80655a','#a78a70','#cbb090'];const go=(x,y,a,l,w,d)=>{const q=p.curve(x,y,a,l,r.range(-.5,.5));p.stroke(q,w,w*.6,T,{z:6-d});if(d<4){const e=q[q.length-1];go(e[0],e[1],a-r.range(.3,.75),l*.72,w*.6,d+1);go(e[0],e[1],a+r.range(.3,.75),l*.7,w*.58,d+1)}};go(28,61,-Math.PI/2,18,4.4,0);for(const s of[-1,1])p.stroke(p.curve(28,59,s>0?.15:Math.PI-.15,10,s*.2),2,.5,T,{z:8});p.ball(29,46,1.8,2.4,M.dark,{z:20,t:-1})},v+21),
 column:v=>mk(22,52,p=>{const h=[44,26,34][v%3];for(let y=50-h;y<50;y++)for(let a=-7;a<7;a++){const n=(a+.5)/7;p.set(11+a,y,Math.sqrt(1-n*n)*7,n,0,M.stone,((a+20)%4===0?-.9:.15)+(y%13===0?-1.2:0))}for(let a=-7;a<7;a++)for(let k=0;k<vnoise(a/3,v)*8;k++)p.cut(11+a,50-h+k);p.rect(2,45,18,5,M.stone,{z:9,ny:-.2,t:.5});if(v===0)p.rect(1,5,20,5,M.stone,{z:9,ny:-.4,t:.8});if(v%2)ivy(p,6,50-h+8,18,v);mound(p,-2,24,51,5,v)},v+2),
 lamp:v=>mk(16,50,p=>{p.rect(7,14,2,34,M.iron,{z:2});p.rect(5,45,6,4,M.iron,{z:4});p.rect(4,5,8,9,v?['#d98b34','#f0b04a','#ffd878','#fff0b0','#fffbe0']:M.dark,{z:4,t:1,e:v?.9:0});p.rect(3,3,10,2,M.iron,{z:7,t:.6});p.rect(3,14,10,2,M.iron,{z:7});p.rect(4,5,1,9,M.iron,{z:8});p.rect(11,5,1,9,M.iron,{z:8});p.ball(8,2,2,2,M.iron,{z:8})}),
 glint:v=>mk(18,12,p=>{for(let i=0;i<3;i++)p.stroke([[4+i*4,9],[6+i*4,5+i%2]],.8,.4,M.dark,{z:3,t:-.5});p.ball(9,8,7,3,M.mud,{t:.2});p.px(8,5,'#fff3b0',0,{e:.8});p.px(8,4,'#fff3b0',0,{e:.8});p.px(8,6,'#fff3b0',0,{e:.8});p.px(7,5,'#fff3b0',0,{e:.6});p.px(9,5,'#fff3b0',0,{e:.6})}),
 clay:v=>mk(26,26,(p,r)=>{const m=v>3?M.stone2:M.mud;p.ball(13,17,11,8.5,m,{});p.ball(8,12,6,5.4,m,{z:3});p.ball(17,11,5.6,6,m,{z:2.5});for(let i=0;i<5;i++)p.stroke(p.curve(r.range(5,20),r.range(8,18),r.range(0,3),5,1,4),.4,.3,M.dark,{z:16,t:.4});if(v%4===1){p.px(9,13,'#ffe99a',0,{e:.7});p.px(10,12,'#ffe99a',0,{e:.7})}if(v%4===2)p.ball(17,14,2.4,2,M.brass,{z:18});if(v%4===3)p.ball(8,15,2.6,1.6,M.bone,{z:18})},v+6),
 ladder:v=>mk(20,20,p=>{p.ball(10,11,9,7,M.dark,{t:-1.6});for(let i=0;i<9;i++){const a=i/9*TAU;p.ball(10+Math.cos(a)*8.6,11+Math.sin(a)*6.6,2,1.7,M.stone2,{z:9})}p.rect(6,2,1,14,M.wood,{z:20,t:.8});p.rect(13,2,1,14,M.wood,{z:20,t:.3});for(let y=4;y<16;y+=4)p.rect(6,y,8,1,M.wood,{z:21,t:1})}),
 chest:v=>mk(24,22,p=>{p.rect(3,9,18,11,M.wood,{z:3});p.ball(12,9,9.6,v?3:5.5,M.wood,{z:5,t:.4});p.rect(3,9,18,1,M.brass,{z:12});for(const x of[4,18])p.rect(x,5,2,15,M.brass,{z:11});p.ball(12,11,2.2,2.4,M.brass,{z:14,t:.6});if(v){p.rect(5,7,14,3,'#fff0b0',{z:16,flat:1,e:1})}}),
 // living machines, all grown rather than built
 dewcap:v=>mk(28,34,p=>{p.stroke([[14,31],[13,16]],2.4,1.6,M.leaf,{z:2});p.stroke(p.curve(14,29,-2.7,10,.8),2,0,M.leaf,{leaf:1,z:4});p.stroke(p.curve(14,29,-.4,10,-.8),2,0,M.leaf,{leaf:1,z:4});p.ball(14,11,12,6,M.water,{z:8});p.ball(14,9,8.4,2.7,M.glass,{z:18,t:.4,e:.15});for(const x of[5,11,18,23])p.ball(x,17+x%3,1.5,2.1,M.water,{z:20,t:.7})}),
 vine:v=>mk(16,16,p=>{for(let i=-1;i<17;i++){const y=8+Math.sin(i*TAU/16)*1.2;p.ball(i,y,1.6,3.4,M.leaf,{z:1,t:-.5});}for(let i=0;i<3;i++){const x=2+i*5.4;p.stroke([[x,5],[x+3,8],[x,11]],1,.8,M.moss,{z:8,t:1.3})}},1,{line:0}),
 shaker:v=>mk(28,34,p=>{p.stroke(p.curve(14,31,-1.6,16,.7),2.6,1.7,M.wood,{z:2});for(let i=0;i<5;i++)p.stroke(p.curve(18,15,-2.9+i*.62,11,.5),2.1,0,i%2?M.leaf:M.moss,{leaf:1,z:5+i*.3});for(const[x,y]of[[8,19],[23,20],[16,23]]){p.ball(x,y,3,3.7,M.red,{z:12});p.px(x-1,y-2,M.red,4)}}),
 planter:v=>mk(30,24,p=>{p.ball(15,15,12,7,M.gold,{t:-.5});p.ball(9,14,4.5,5,M.gold,{z:5});p.ball(21,14,4.5,5,M.gold,{z:5});p.ball(15,11,4,2.6,M.dark,{z:14,t:-1.4});for(const s of[-1,1])p.stroke(p.curve(15+s*9,17,s>0?.2:2.94,8,s*1.1),1.6,.6,M.leaf,{z:8});for(const x of[8,20])p.px(x,12,'#fffbe0',0,{e:.5})}),
 rotter:v=>mk(28,28,p=>{p.ball(14,19,11,7.6,ramp(285,.3,.4),{});p.ball(14,13,9,4.6,ramp(285,.34,.48),{z:7});p.ball(14,12.5,6.2,2.5,M.dark,{z:14,t:-1.4});for(let i=0;i<5;i++)p.ball(6+i*4,8+((i*3)%4),1.8,1.7,ramp(75,.6,.6),{z:16,e:.35})}),
 lantern:v=>mk(26,40,p=>{const q=p.curve(12,38,-1.9,30,1.9);p.stroke(q,1.8,1,M.leaf,{z:2});p.stroke(p.curve(12,36,-2.7,9,.7),2,0,M.leaf,{leaf:1,z:3});p.stroke(p.curve(12,36,-.5,9,-.7),2,0,M.leaf,{leaf:1,z:3});const[x,y]=q[7];p.ball(x+1,y+6,5.2,6,['#d98b34','#f2b04a','#ffd878','#fff0b0','#fffbe0'],{z:9,t:.7,e:.95});p.ball(x+1,y+1,3.4,1.8,M.leaf,{z:16})}),
 thornguard:v=>mk(30,34,p=>{p.ball(15,24,9,7,M.leaf,{t:-.3});p.stroke(p.curve(15,20,-1.57,12,0),2.4,2,M.leaf,{z:4});p.ball(15,9,6.6,5,M.red,{z:9});p.ball(15,12,5.4,2.4,M.dark,{z:16,t:-1.2});for(let k=-4;k<5;k+=2)p.rect(15+k,10,1,2,'#fffbe8',{z:70,flat:1});for(let i=0;i<8;i++){const a=i/8*TAU;p.stroke([[15+Math.cos(a)*8,24+Math.sin(a)*5],[15+Math.cos(a)*13,24+Math.sin(a)*8]],1.2,0,M.bone,{z:12})}}),
 dreamer:v=>mk(36,40,p=>{for(let i=0;i<7;i++){const a=Math.PI+i/6*Math.PI;p.stroke([[18,34],[18+Math.cos(a)*10,32+Math.sin(a)*6],[18+Math.cos(a)*16,33+Math.sin(a)*14]],3,0,i%2?ramp(270,.35,.45):ramp(250,.35,.4),{leaf:1,z:4})}p.ball(18,20,9.5,11,ramp(290,.4,.66),{z:10,e:.35});p.ball(18,21,5.5,6.8,['#ff9fce','#ffc1da','#ffe0e6','#fff4ee','#ffffff'],{z:20,t:.5,e:.9})}),
 hive:v=>mk(26,30,p=>{for(let i=0;i<5;i++)p.ball(13,8+i*4.3,[6,8.5,10,9.4,7][i],3.6,M.gold,{z:i*.5});p.ball(13,19,2.8,2.6,M.dark,{z:16,t:-1.4})}),
 pot:v=>mk(20,26,p=>{p.ball(10,19,7.5,6.4,M.red,{});p.rect(4,11,12,3,M.red,{z:9,t:.6});p.ball(10,11,5,1.7,M.dark,{z:14,t:-1})}),
 beam:v=>mk(20,50,p=>{for(let y=0;y<48;y++)for(let a=-3;a<3;a++)p.set(10+a,y,3-Math.abs(a),a/3,0,'#fff6d0',0,1,1)}),
 marker:v=>mk(18,18,p=>{for(const[x,y,a,b]of[[1,1,1,1],[16,1,-1,1],[1,16,1,-1],[16,16,-1,-1]])for(let i=0;i<4;i++){p.px(x+a*i,y,'#fff6d6',0,{e:.6});p.px(x,y+b*i,'#fff6d6',0,{e:.6})}},1,{line:0}),
 arrow:v=>mk(12,12,p=>{p.stroke([[1,6],[9,6]],1.2,1.2,'#fff6d6',{z:1,e:.7});p.stroke([[6,2],[10,6],[6,10]],1.2,1,'#fff6d6',{z:2,e:.7})},1,{line:0}),
 drop:v=>mk(9,12,p=>{p.ball(4.5,7.5,3.6,3.7,M.water,{t:.5,e:.3});p.stroke([[4.5,5],[4.5,1]],2,0,M.water,{z:3,t:.8,e:.3});p.px(3,6,'#ffffff',0,{e:.6})}),
 bubble:v=>mk(20,20,p=>{p.ball(10,8,9,7.4,M.cream,{t:1.2});p.stroke([[8,14],[6,19]],2,0,M.cream,{z:-1,t:1})}),
 heart:v=>mk(11,11,p=>{p.ball(3.6,4,3,3,M.red,{t:.6});p.ball(7.4,4,3,3,M.red,{t:.4});p.stroke([[5.5,4],[5.5,10]],4,0,M.red,{z:.5,t:.3});p.px(3,3,'#fff0e0',0)},1),
 bed:v=>mk(30,40,p=>{p.rect(4,4,22,32,M.wood,{z:1});p.ball(15,11,8,4,M.wool,{z:6});p.rect(5,15,20,20,M.red,{z:5,t:.2});p.rect(5,15,20,3,M.wool,{z:8})})
};
// the same drawing with every vine and tuft gone dry, for a land where almost nothing lives yet
const DRYL=ramp(38,.36,.46),dryArt=(l,key,fn)=>l.deep||!(l.pop<8)?Atlas.get(key,fn):Atlas.get(key+'_dry',()=>{const a=M.leaf,b=M.moss;M.leaf=DRYL;if(b)M.moss=DRYL;try{return fn()}finally{M.leaf=a;if(b)M.moss=b}});
const prop=(n,v=0)=>Atlas.get(n+v,()=>PROPS[n](v));
// ---------- animals: two poses each, all built from the same few round shapes
const BEASTS={
 bee:(p,f)=>{p.ball(8,8,3.6,2.9,M.gold,{});p.rect(7,6,1,5,'#4a2c2c',{z:30,flat:1});p.rect(10,6,1,5,'#4a2c2c',{z:30,flat:1});p.ball(6.5,f?3:5,2.6,2,M.glass,{z:12,t:1});p.px(4,7,'#2b1f33',0)},
 bird:(p,f)=>{const m=ramp(205,.5,.6);p.ball(12,14,5.4,4.8,m,{});p.ball(8,9,4,3.7,m,{z:3});p.ball(12,16,3.8,2.8,M.cream,{z:4});p.stroke([[16,13],[21,f?9:12]],1.7,.5,m,{z:2});p.stroke(f?[[12,12],[16,5]]:[[11,12],[17,15]],2.6,.5,m,{z:9,t:-.5});p.stroke([[4,10],[1,11]],1.1,0,M.gold,{z:9});p.px(7,8,'#2b1f33',0);for(const x of[11,13])p.rect(x,18,1,3,M.gold,{z:1})},
 rabbit:(p,f)=>{const m=['#7c5a4c','#a67f62','#d0ab82','#ebd2a8','#fff0d0'],h=f?-1:0;p.ball(15,17+h,6.6,5.2,m,{});p.ball(8,13+h,4.4,4,m,{z:4});p.stroke([[8,10+h],[7,2+h]],1.6,.9,m,{z:6});p.stroke([[10,10+h],[11,3+h]],1.6,.9,m,{z:5,t:-.5});p.ball(21,17+h,2.3,2.2,M.wool,{z:4});p.px(6,12+h,'#2b1f33',0);p.px(4,14+h,'#ec7f5a',0);p.ball(11,21,2.5,1.4,m,{z:5});p.ball(18,21,3,1.5,m,{z:5})},
 fox:(p,f)=>{const m=['#7a2f2a','#ad4a2c','#e07b35','#f6a552','#ffd08a'];p.ball(17,16,7,4.6,m,{});p.ball(8,12,4.6,4,m,{z:4});p.stroke([[23,15],[28,f?10:12],[31,f?7:10]],2.6,1.6,m,{z:3});p.ball(31,f?7:10,2,1.8,M.wool,{z:7});p.stroke([[6,10],[5,5]],1.7,0,m,{z:7});p.stroke([[10,9],[11,5]],1.7,0,m,{z:6});p.ball(5,14,2.6,1.7,M.cream,{z:8});p.px(3,13,'#2b1f33',0);p.px(7,11,'#2b1f33',0);for(const[x,d]of[[12,f],[15,1-f],[20,f],[22,1-f]])p.rect(x+d,19,2,4,M.dark,{z:1,t:.6})},
 deer:(p,f)=>{const m=['#6f4434','#9a6442','#c58d58','#e4b87c','#fbe0ac'];p.ball(20,22,8.6,5.4,m,{});p.stroke([[13,20],[10,12]],3,2.4,m,{z:3});p.ball(8,10,4.2,3.2,m,{z:6});p.stroke([[10,8],[14,5]],1.6,0,m,{z:7});for(const s of[-1,1]){p.stroke([[9,7],[9+s*3,2]],.9,.6,M.bone,{z:8});p.stroke([[9+s*2,4],[9+s*5,3]],.7,.4,M.bone,{z:8})}p.px(7,9,'#2b1f33',0);p.px(4,10,'#2b1f33',0);for(const[x,y]of[[18,19],[22,18],[25,20],[20,22]])p.px(x,y,'#fff3d6',0);p.ball(28,20,1.8,2,M.wool,{z:5});for(const[x,d]of[[14,f],[17,1-f],[23,1-f],[26,f]])p.rect(x+d,26,2,7,m,{z:1,t:-.5})},
 turtle:(p,f)=>{p.ball(14,13,9,6.4,ramp(150,.36,.42),{z:4});for(const[x,y]of[[10,11],[15,9],[18,13],[13,14]])p.ball(x,y,2.4,1.8,ramp(88,.42,.56),{z:14});const s=ramp(78,.4,.58);p.ball(4+(f?-1:0),12,3.3,2.8,s,{z:2});p.px(3+(f?-1:0),11,'#2b1f33',0);for(const x of[8,19])p.ball(x+(f?1:0),18,2.6,1.7,s,{z:1})},
 owl:(p,f)=>{const m=['#55404c','#7c6160','#a88a74','#cfb48f','#efdcb4'];p.ball(11,13,7,7.6,m,{});p.ball(11,16,4.6,4.4,M.cream,{z:3});for(const x of[7.5,14.5]){p.ball(x,9,3.3,3.3,M.cream,{z:8});p.ball(x,9,1.7,f?0.6:1.8,['#ffb42e'],{z:14,e:.7});if(!f)p.px(x,9,'#2b1f33',0)}p.stroke([[11,10],[11,13]],1.2,0,M.gold,{z:15});p.stroke([[5,5],[4,1]],1.4,0,m,{z:8});p.stroke([[17,5],[18,1]],1.4,0,m,{z:8})},
 frog:(p,f)=>{const m=ramp(105,.5,.5);p.ball(10,11+(f?-1:0),6.6,4.4,m,{});p.ball(10,13+(f?-1:0),4.4,2.4,M.cream,{z:3});for(const x of[6,14]){p.ball(x,6+(f?-1:0),2.3,2.2,m,{z:5});p.px(x,6+(f?-1:0),'#2b1f33',0)}for(const x of[4,16])p.ball(x,14,2.4,1.4,m,{z:4})}
};
const BSIZE={bee:[16,16],bird:[24,22],rabbit:[26,24],fox:[36,25],deer:[34,34],turtle:[26,22],owl:[22,23],frog:[20,17]};
const beast=(n,f)=>Atlas.get('b_'+n+f,()=>mk(BSIZE[n][0],BSIZE[n][1],p=>BEASTS[n](p,f)));
// ---------- mudlings: the old mud, walking. kinds: 0 blob, 1 hopper, 2 shell, 3 spitter, 4 the mud king
function mudArt(k,f){const s=[1,.85,1.15,1,2.3][k],W=34*Math.max(1,s*.95)|0,H=32*Math.max(1,s*.95)|0;return mk(W,H,(p,r)=>{const cx=W/2,by=H-2,m=k===3?ramp(330,.28,.42):k===1?ramp(16,.4,.5):M.mud,sq=f?1.12:.94;p.ball(cx,by-7*s/sq,10*s*sq,8*s/sq,m,{});p.ball(cx-2*s,by-12*s/sq,6.4*s,5.6*s,m,{z:3});for(let i=0;i<5;i++)p.ball(cx+(i-2)*4.4*s,by-1,3*s,1.8*s,m,{z:5,t:-.3});for(const x of[-3.4,2.4]){p.ball(cx+x*s,by-11*s/sq,2*s,2.3*s,'#fff1b8',{z:22,e:.9});p.rect(cx+x*s,by-12*s/sq,Math.max(1,s),Math.max(2,2*s),'#3a1f2c',{z:80,flat:1})}
 if(k===2){for(let i=0;i<5;i++)p.ball(cx+(i-2)*4*s,by-15*s-(2-Math.abs(i-2))*2,3.4*s,3*s,M.stone,{z:26})}if(k===1)for(const x of[-5,4])p.stroke([[cx+x,by-14],[cx+x*1.7,by-20]],1.5,.5,m,{z:10});if(k===3)p.ball(cx-1,by-6,2.6,2,M.dark,{z:24,t:-1.2});if(k===4){for(let i=0;i<5;i++)p.stroke([[cx+(i-2)*8,by-34],[cx+(i-2)*10,by-44-(i%2)*5]],3,.4,M.brass,{z:40,t:.4});p.rect(cx-20,by-36,40,4,M.brass,{z:42,t:.5});for(let i=0;i<6;i++)p.ball(cx+r.range(-18,18),by-r.range(4,20),3,2.4,M.stone2,{z:34})}},k*3+1)}
const mud=(k,f)=>Atlas.get('m'+k+f,()=>mudArt(k,f));
// ---------- rootlings: little walking plants
const rootling=(job,f)=>Atlas.get('r'+job+f,()=>mk(20,26,p=>{const b=f===1||f===3?1:0,m=['#8a5a48','#b98863','#e0b98a','#f6dcb0','#fff4d8'];for(const[x,k]of[[6,f===1],[12,f===3]])p.stroke([[x+1,19],[x+(x<9?-1:2),24-(k?2:0)]],1.4,.9,m,{z:1,t:-.5});p.ball(10,15-b,5.8,5.6,m,{z:3});p.rect(7,14-b,1,2,'#3a1f2c',{z:80,flat:1});p.rect(12,14-b,1,2,'#3a1f2c',{z:80,flat:1});p.px(6,17-b,'#f0907c',0);p.px(13,17-b,'#f0907c',0);const h=[ramp(195,.5,.5),ramp(105,.5,.46),ramp(38,.65,.55),ramp(350,.55,.55)][job%4];for(let i=0;i<5;i++)p.stroke(p.curve(10,10-b,-2.75+i*.6,7.5,(i-2)*.35),1.9,0,h,{leaf:1,z:9+(i%2)})}));
// ---------- icons for the toolbar and finds
const ICON={
 shovel:p=>{p.stroke([[4,3],[11,10]],1.1,1.1,M.wood,{});p.stroke([[2,5],[6,1]],1,1,M.wood,{z:2});p.ball(13.5,12.5,4,4,M.iron,{z:3});p.stroke([[13,12],[17,16]],3,0,M.iron,{z:4})},
 can:p=>{p.ball(8,12,5.6,5,M.water,{});p.ball(8,8,5,2,M.water,{z:4,t:1});p.stroke([[13,12],[18,6]],1.3,1,M.water,{z:3});p.ball(18,5.5,1.9,1.5,M.water,{z:6});p.stroke([[4,8],[8,2],[12,8]],.9,.9,M.water,{z:6,t:.5})},
 snips:p=>{p.stroke([[3,3],[12,13]],1.3,1.1,M.iron,{});p.stroke([[16,3],[7,13]],1.3,1.1,M.iron,{z:2,t:.4});p.ball(5.5,15,3,2.8,M.red,{z:3});p.ball(13.5,15,3,2.8,M.red,{z:3});p.cut(5,15);p.cut(13,15)},
 blade:(p,v)=>{const m=[M.iron,M.brass,M.leaf,M.ice][v||0];p.stroke([[7,12],[17,1]],1.8,.4,m,{});p.stroke([[4,9],[10,15]],1.1,1.1,M.brass,{z:3});p.stroke([[6,13],[2,17]],1.2,1.2,M.wood,{z:2})},
 seed:(p,v)=>{const m=v===undefined?M.wood:v;p.ball(6,12,3,3.9,m,{});p.ball(12,13,3,3.7,m,{z:2,t:.2});p.ball(9,6.5,2.9,3.8,m,{z:3,t:.4});p.px(8,5,'#fff6d6',0)},
 trim:(p,v)=>{const m=v||M.leaf;p.stroke([[9,17],[9,7]],1,.8,M.moss,{});p.stroke(p.curve(9,11,-2.7,8,.7),2.3,0,m,{leaf:1,z:2});p.stroke(p.curve(9,10,-.5,8,-.7),2.3,0,m,{leaf:1,z:2});p.stroke(p.curve(9,8,-1.6,7,.2),2.1,0,m,{leaf:1,z:3})},
 soil:p=>{p.ball(9,13,7.5,4.4,M.mud,{t:-.6});p.ball(9,10,4.6,3.6,M.mud,{z:3,t:-.4});p.px(7,9,'#e8d8b8',0);p.px(11,12,'#e8d8b8',0)},
 clay:p=>{p.ball(9,11,6.8,5.6,M.red,{t:-.5});p.ball(6,8,3.2,2.6,M.red,{z:4})},
 honey:p=>{p.ball(9,11,5.6,5.8,M.gold,{e:.15});p.rect(5,3,8,3,M.wood,{z:9})},
 bloom:(p,v)=>{const m=v||M.red;for(let i=0;i<5;i++){const a=i/5*TAU-1.57;p.ball(9+Math.cos(a)*4.3,8+Math.sin(a)*4.1,3.3,3.1,m,{})}p.ball(9,8,2.4,2.2,M.gold,{z:6});p.stroke([[9,12],[8,18]],.9,.7,M.moss,{z:-2})},
 feather:p=>{p.stroke([[4,16],[9,9],[15,2]],3,0,ramp(205,.5,.62),{leaf:1})},egg:p=>{p.ball(9,10,5.3,6.8,M.cream,{});for(const[x,y]of[[7,8],[11,12],[8,13]])p.px(x,y,'#a07f62',0)},
 root:p=>{p.ball(9,8,5,5.4,['#8a5a48','#b98863','#e0b98a','#f6dcb0','#fff4d8'],{});p.stroke([[9,12],[6,18]],1.3,.4,M.wood,{});p.stroke([[10,12],[13,17]],1.2,.4,M.wood,{});p.stroke(p.curve(9,4,-2.4,5,.5),1.6,0,M.leaf,{leaf:1,z:7});p.stroke(p.curve(9,4,-.7,5,-.5),1.6,0,M.leaf,{leaf:1,z:7})},
 journal:p=>{p.rect(3,2,13,15,M.red,{});p.rect(5,4,10,12,M.cream,{z:3,t:.7});p.rect(3,2,3,15,M.red,{z:6,t:-.5});for(let y=6;y<14;y+=2)p.rect(8,y,5,1,'#b99a78',{z:70,flat:1})},
 // finds: two lost worlds in the same ground
 coin:(p,v)=>{p.ball(9,9,6.6,6.6,v?M.iron:M.brass,{});p.ball(9,9,3.8,3.8,v?M.iron:M.brass,{z:7,t:-.7});p.px(9,8,'#fff6d6',0)},key:(p,v)=>{p.ball(5.5,5.5,4,4,M.brass,{});p.ball(5.5,5.5,1.6,1.6,M.dark,{z:9,t:-1});p.stroke([[8,8],[16,16]],1.1,1.1,M.brass,{z:1});p.stroke([[13,13],[16,11]],.9,.9,M.brass,{z:2})},
 bell2:p=>{p.ball(9,7,5,5.2,M.brass,{});p.rect(3,11,13,3,M.brass,{z:4,t:.4});p.ball(9,15.5,1.7,1.6,M.brass,{z:3})},tile:(p,v)=>{const m=[M.water,M.red,M.gold,M.ice][v||0];p.rect(2,2,14,14,m,{});p.rect(2,2,14,1,m,{z:3,t:1.6});for(let i=0;i<4;i++)p.ball(9+Math.cos(i*1.57)*3.6,9+Math.sin(i*1.57)*3.6,2.2,2.2,M.cream,{z:4});p.ball(9,9,1.6,1.6,M.gold,{z:8})},
 watch:(p,v)=>{p.rect(6,0,6,18,M.dark,{});p.rect(3,4,12,10,M.iron,{z:3});p.rect(5,6,8,6,'#9fe0b0',{z:8,flat:1,e:.5});p.rect(6,8,2,1,'#2e4a3a',{z:70,flat:1});p.rect(10,8,2,1,'#2e4a3a',{z:70,flat:1})},phone:p=>{p.rect(4,1,10,16,M.dark,{t:.6});p.rect(5,3,8,11,'#3f5f8a',{z:4,flat:1,e:.25});p.stroke([[6,4],[11,12]],.4,.4,'#cfe6ff',{z:9});p.px(9,15,'#9fa5b4',0)},
 chip:p=>{for(let i=0;i<4;i++){p.rect(1,3+i*4,17,1,M.brass,{z:1});p.rect(3+i*4,1,1,17,M.brass,{z:1})}p.rect(3,3,13,13,M.dark,{z:4,t:.4});p.rect(6,6,7,7,M.iron,{z:7})},gear:(p,v)=>{for(let i=0;i<8;i++){const a=i/8*TAU;p.rect(9+Math.cos(a)*6-1,9+Math.sin(a)*6-1,3,3,M.brass,{z:1})}p.ball(9,9,6,6,M.brass,{z:1});p.ball(9,9,2,2,M.dark,{z:9,t:-1})},
 mask:p=>{p.ball(9,9,6,7.6,M.bone,{});for(const x of[5,11])p.rect(x,7,3,2,'#2b1f33',{z:70,flat:1});p.stroke([[9,8],[9,12]],1,1.4,M.bone,{z:9});p.rect(7,14,5,1,'#8c5a4a',{z:70,flat:1})},map:p=>{p.rect(2,3,15,12,M.bone,{});p.stroke([[4,12],[8,8],[11,10],[14,5]],.4,.4,M.red,{z:9});p.px(14,5,'#cf5247',0);p.rect(7,3,1,12,M.bone,{z:4,t:-1});p.rect(12,3,1,12,M.bone,{z:4,t:-1})},
 lens:p=>{p.ball(9,8,6.4,6.4,M.brass,{});p.ball(9,8,4.4,4.4,M.glass,{z:8,e:.3,t:.4});p.stroke([[12,12],[16,17]],1.3,1.3,M.wood,{z:1})},book:p=>{p.rect(3,3,13,13,ramp(260,.35,.4),{});p.rect(4,14,12,2,M.cream,{z:4});p.ball(10,8,2.6,2.6,M.brass,{z:7})},
 cup:p=>{p.ball(9,7,5.4,6,M.brass,{});p.ball(9,3.6,4.8,1.6,M.dark,{z:9,t:-.6});p.rect(8,12,2,3,M.brass,{z:1});p.rect(5,15,8,2,M.brass,{z:3})},doll:p=>{p.ball(9,5,3.6,3.6,M.bone,{z:3});p.ball(9,13,4.4,5,M.red,{});p.px(8,5,'#2b1f33',0);p.px(10,5,'#2b1f33',0)},
 star:p=>{for(let i=0;i<5;i++){const a=i/5*TAU-1.57;p.stroke([[9,9],[9+Math.cos(a)*8,9+Math.sin(a)*8]],2.9,0,M.gold,{e:.4})}},horn:p=>{p.stroke([[3,15],[9,13],[13,8],[15,2]],3,.6,M.bone,{})},wheel:p=>{p.ball(9,9,7.6,7.6,M.wood,{});p.ball(9,9,5.4,5.4,M.dark,{z:8,t:-1});for(let i=0;i<6;i++)p.stroke([[9,9],[9+Math.cos(i*1.05)*6,9+Math.sin(i*1.05)*6]],.8,.8,M.wood,{z:14});p.ball(9,9,2,2,M.wood,{z:16})}
};
const icon=(n,v)=>Atlas.get('i_'+n+(v===undefined?'':typeof v==='object'?v[2]:v),()=>mk(20,20,p=>ICON[n](p,v)));
